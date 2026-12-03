const mongoose = require('mongoose');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');
const Sach = require('../models/Sach');
const DocGia = require('../models/DocGia');

const FINE_PER_DAY = 5000;

/**
 * Thực thi thao tác đa bảng trong MongoDB Transaction.
 * Fallback chạy trực tiếp nếu MongoDB standalone chưa bật Replica Set.
 */
const runInTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    if (err.code === 20 || (err.message && err.message.includes('Transaction numbers are only allowed'))) {
      return await work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// POST /api/muonsach/dang-ky
exports.dangKyMuon = async (req, res) => {
  try {
    const { maSach } = req.body;
    const maDocGia = req.user.id;
    if (!maSach) {
      return res.status(400).json({ message: 'Vui lòng chọn đầu sách cần mượn.' });
    }

    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const [docGia, sach] = await Promise.all([
        DocGia.findById(maDocGia, null, opt),
        Sach.findById(maSach, null, opt)
      ]);

      if (!docGia) throw httpError(404, 'Không tìm thấy thông tin độc giả.');
      if (docGia.TrangThaiTaiKhoan !== 'HoatDong') {
        throw httpError(403, 'Tài khoản của bạn hiện không ở trạng thái hoạt động.');
      }
      if (docGia.TongNoPhat > 0) {
        throw httpError(403, 'Vui lòng thanh toán nợ phạt trước khi mượn sách mới.');
      }
      if (docGia.SoSachDangMuon >= 3) {
        throw httpError(400, 'Bạn đã đạt giới hạn tối đa 3 quyển sách đang mượn/đặt chỗ.');
      }

      if (!sach) throw httpError(404, 'Không tìm thấy đầu sách.');
      if (sach.SoQuyenKhaDung <= 0) {
        throw httpError(400, 'Đầu sách này hiện đã hết bản sao sẵn sàng.');
      }

      const duplicate = await TheoDoiMuonSach.findOne(
        {
          MaDocGia: maDocGia,
          MaSach: maSach,
          TrangThai: { $in: ['ChoDuyet', 'DaDuyet', 'DangMuon', 'QuaHan'] }
        },
        null,
        opt
      );
      if (duplicate) {
        throw httpError(400, 'Bạn đã có phiếu mượn hoặc yêu cầu đang xử lý cho sách này.');
      }

      const [created] = await TheoDoiMuonSach.create(
        [{ MaDocGia: maDocGia, MaSach: maSach, TrangThai: 'ChoDuyet' }],
        opt
      );

      docGia.SoSachDangMuon += 1;
      await docGia.save(opt);
      return created;
    });

    res.status(201).json({ message: 'Đăng ký mượn sách thành công, vui lòng chờ thủ thư duyệt.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi đăng ký mượn sách.' });
  }
};

// GET /api/muonsach/cua-toi
exports.getPhieuCuaToi = async (req, res) => {
  try {
    const list = await TheoDoiMuonSach.find({ MaDocGia: req.user.id })
      .populate('MaSach', 'MaSach TenSach DonGia NguonGocTacGia')
      .populate('MSNV', 'MSNV HoTenNV')
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const enriched = list.map((item) => {
      if (['DangMuon', 'QuaHan'].includes(item.TrangThai) && item.HanTra && now > new Date(item.HanTra)) {
        const soNgayTre = Math.ceil((now - new Date(item.HanTra)) / (1000 * 60 * 60 * 24));
        return { ...item, soNgayTre, tienPhatTamTinh: soNgayTre * FINE_PER_DAY };
      }
      return item;
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy lịch sử mượn sách.', error: error.message });
  }
};

// GET /api/muonsach
exports.getAllPhieuMuon = async (req, res) => {
  try {
    const { trangThai, search } = req.query;
    const filter = trangThai ? { TrangThai: trangThai } : {};

    let list = await TheoDoiMuonSach.find(filter)
      .populate('MaDocGia', 'MaDocGia HoLot Ten DienThoai TrangThaiTaiKhoan TongNoPhat')
      .populate('MaSach', 'MaSach TenSach DonGia SoQuyenKhaDung')
      .populate('MSNV', 'MSNV HoTenNV')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const kw = search.trim().toLowerCase();
      list = list.filter((item) => {
        const readerName = `${item.MaDocGia?.HoLot || ''} ${item.MaDocGia?.Ten || ''}`.toLowerCase();
        const phone = (item.MaDocGia?.DienThoai || '').toLowerCase();
        const bookName = (item.MaSach?.TenSach || '').toLowerCase();
        const copyCode = (item.MaBanSao || '').toLowerCase();
        return readerName.includes(kw) || phone.includes(kw) || bookName.includes(kw) || copyCode.includes(kw);
      });
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách phiếu mượn.', error: error.message });
  }
};

// PUT /api/muonsach/:id/duyet
exports.duyetPhieu = async (req, res) => {
  try {
    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');
      if (p.TrangThai !== 'ChoDuyet') {
        throw httpError(400, 'Chỉ có thể duyệt phiếu đang ở trạng thái Chờ duyệt.');
      }

      const sach = await Sach.findById(p.MaSach, null, opt);
      if (!sach) throw httpError(404, 'Không tìm thấy đầu sách.');

      const banSaoSanSang = sach.BanSao.find((bs) => bs.TrangThaiLuuThong === 'SanSang');
      if (!banSaoSanSang) {
        throw httpError(400, 'Không còn bản sao nào sẵn sàng để gán.');
      }

      banSaoSanSang.TrangThaiLuuThong = 'DaDatCho';
      await sach.save(opt);

      p.TrangThai = 'DaDuyet';
      p.MaBanSao = banSaoSanSang.MaBanSao;
      p.MSNV = req.user.id;
      p.HanLaySach = new Date(Date.now() + 48 * 60 * 60 * 1000);
      await p.save(opt);
      return p;
    });

    res.json({ message: 'Duyệt phiếu mượn thành công.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi duyệt phiếu mượn.' });
  }
};

// PUT /api/muonsach/:id/tuchoi
exports.tuChoiPhieu = async (req, res) => {
  try {
    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');
      if (p.TrangThai !== 'ChoDuyet') {
        throw httpError(400, 'Chỉ có thể từ chối phiếu đang ở trạng thái Chờ duyệt.');
      }

      p.TrangThai = 'TuChoi';
      p.MSNV = req.user.id;
      if (req.body.lyDo) p.SuCo.MoTa = req.body.lyDo;
      await p.save(opt);

      await DocGia.findOneAndUpdate(
        { _id: p.MaDocGia, SoSachDangMuon: { $gt: 0 } },
        { $inc: { SoSachDangMuon: -1 } },
        opt
      );
      return p;
    });

    res.json({ message: 'Đã từ chối phiếu mượn.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi từ chối phiếu mượn.' });
  }
};

// PUT /api/muonsach/:id/huy
exports.huyPhieu = async (req, res) => {
  try {
    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');

      if (req.user.userType === 'DocGia' && p.MaDocGia.toString() !== req.user.id) {
        throw httpError(403, 'Bạn không có quyền hủy phiếu của người khác.');
      }
      if (!['ChoDuyet', 'DaDuyet'].includes(p.TrangThai)) {
        throw httpError(400, 'Chỉ có thể hủy phiếu khi đang Chờ duyệt hoặc Đã duyệt.');
      }

      if (p.TrangThai === 'DaDuyet' && p.MaBanSao) {
        const sach = await Sach.findById(p.MaSach, null, opt);
        if (sach) {
          const banSao = sach.BanSao.find((bs) => bs.MaBanSao === p.MaBanSao);
          if (banSao) {
            banSao.TrangThaiLuuThong = 'SanSang';
            await sach.save(opt);
          }
        }
      }

      p.TrangThai = 'DaHuy';
      await p.save(opt);

      await DocGia.findOneAndUpdate(
        { _id: p.MaDocGia, SoSachDangMuon: { $gt: 0 } },
        { $inc: { SoSachDangMuon: -1 } },
        opt
      );
      return p;
    });

    res.json({ message: 'Đã hủy phiếu mượn thành công.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi hủy phiếu mượn.' });
  }
};

// PUT /api/muonsach/:id/giao-sach
exports.giaoSach = async (req, res) => {
  try {
    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');
      if (p.TrangThai !== 'DaDuyet') {
        throw httpError(400, 'Phiếu phải ở trạng thái Đã duyệt trước khi giao sách.');
      }

      const sach = await Sach.findById(p.MaSach, null, opt);
      if (!sach) throw httpError(404, 'Không tìm thấy đầu sách.');

      const banSao = sach.BanSao.find((bs) => bs.MaBanSao === p.MaBanSao);
      if (banSao) {
        banSao.TrangThaiLuuThong = 'DangMuon';
        await sach.save(opt);
      }

      const ngayMuon = new Date();
      const hanTra = new Date(ngayMuon.getTime() + 14 * 24 * 60 * 60 * 1000);

      p.TrangThai = 'DangMuon';
      p.NgayMuon = ngayMuon;
      p.HanTra = hanTra;
      p.MSNV = req.user.id;
      await p.save(opt);
      return p;
    });

    res.json({ message: 'Xác nhận giao sách thành công.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi xác nhận giao sách.' });
  }
};

// PUT /api/muonsach/:id/gia-han
exports.giaHanSach = async (req, res) => {
  try {
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });

    if (req.user.userType === 'DocGia' && phieu.MaDocGia.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền gia hạn phiếu của người khác.' });
    }
    if (phieu.TrangThai !== 'DangMuon') {
      return res.status(400).json({ message: 'Chỉ được gia hạn khi sách đang ở trạng thái Đang mượn.' });
    }
    if (new Date() > new Date(phieu.HanTra)) {
      return res.status(400).json({ message: 'Phiếu đã quá hạn trả, không thể gia hạn.' });
    }
    if (phieu.SoLanGiaHan >= 2) {
      return res.status(400).json({ message: 'Mỗi phiếu chỉ được gia hạn tối đa 2 lần.' });
    }

    const sach = await Sach.findById(phieu.MaSach);
    const hasPendingQueue = await TheoDoiMuonSach.exists({
      MaSach: phieu.MaSach,
      TrangThai: 'ChoDuyet'
    });
    if (sach && sach.SoQuyenKhaDung === 0 && hasPendingQueue) {
      return res.status(400).json({
        message: 'Không thể gia hạn vì sách đã hết bản sao sẵn sàng và đang có độc giả khác chờ duyệt.'
      });
    }

    const hanTraCu = new Date(phieu.HanTra);
    const hanTraMoi = new Date(hanTraCu.getTime() + 7 * 24 * 60 * 60 * 1000);

    phieu.LichSuGiaHan.push({ NgayGiaHan: new Date(), HanTraCu: hanTraCu, HanTraMoi: hanTraMoi });
    phieu.HanTra = hanTraMoi;
    phieu.SoLanGiaHan += 1;
    await phieu.save();

    res.json({ message: 'Gia hạn sách thành công (+7 ngày).', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi gia hạn sách.', error: error.message });
  }
};

// PUT /api/muonsach/:id/tra-sach
exports.traSach = async (req, res) => {
  try {
    const { tinhTrang = 'nguyenVen', moTa = '' } = req.body;

    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');
      if (!['DangMuon', 'QuaHan'].includes(p.TrangThai)) {
        throw httpError(400, 'Phiếu không ở trạng thái đang mượn hoặc quá hạn.');
      }

      const sach = await Sach.findById(p.MaSach, null, opt);
      if (!sach) throw httpError(404, 'Không tìm thấy đầu sách.');

      const ngayTra = new Date();
      const hanTra = new Date(p.HanTra);
      let soNgayTre = 0;
      if (ngayTra > hanTra) {
        soNgayTre = Math.ceil((ngayTra - hanTra) / (1000 * 60 * 60 * 24));
      }
      const tienPhatTre = soNgayTre * FINE_PER_DAY;

      let tienPhatHuHong = 0;
      let trangThaiPhieu = soNgayTre > 0 ? 'TraTre' : 'DaTra';
      let loaiSuCo = soNgayTre > 0 ? 'QuaHan' : 'KhongCo';

      const banSao = sach.BanSao.find((bs) => bs.MaBanSao === p.MaBanSao);
      const ghiChuTre = soNgayTre > 0 ? `Trả trễ ${soNgayTre} ngày (phạt ${tienPhatTre.toLocaleString('vi-VN')}đ). ` : '';

      if (tinhTrang === 'rachNhe') {
        tienPhatHuHong = Math.round(sach.DonGia * 0.2);
        trangThaiPhieu = 'HuHong';
        loaiSuCo = soNgayTre > 0 ? 'QuaHanVaHuHong' : 'RachNhe';
        if (banSao) {
          banSao.TinhTrangVatLy = 'RachNhe';
          banSao.TrangThaiLuuThong = 'BaoTri';
          banSao.GhiChuVatLy = moTa || 'Rách nhẹ khi trả sách';
        }
      } else if (tinhTrang === 'huHongNang') {
        tienPhatHuHong = Math.round(sach.DonGia);
        trangThaiPhieu = 'HuHong';
        loaiSuCo = soNgayTre > 0 ? 'QuaHanVaHuHong' : 'HuHongNang';
        if (banSao) {
          banSao.TinhTrangVatLy = 'HuHongNang';
          banSao.TrangThaiLuuThong = 'NgungLuuThong';
          banSao.GhiChuVatLy = moTa || 'Hư hỏng nặng khi trả sách';
        }
      } else if (banSao) {
        banSao.TrangThaiLuuThong = 'SanSang';
      }

      await sach.save(opt);

      const tongTienPhat = tienPhatTre + tienPhatHuHong;
      p.TrangThai = trangThaiPhieu;
      p.NgayTra = ngayTra;
      p.MSNV = req.user.id;
      p.SuCo = {
        LoaiSuCo: loaiSuCo,
        MoTa: `${ghiChuTre}${moTa}`.trim(),
        TienPhat: tongTienPhat,
        DaThanhToanPhat: tongTienPhat === 0
      };
      await p.save(opt);

      const docGia = await DocGia.findById(p.MaDocGia, null, opt);
      if (docGia) {
        docGia.SoSachDangMuon = Math.max(0, docGia.SoSachDangMuon - 1);
        if (tongTienPhat > 0) docGia.TongNoPhat += tongTienPhat;
        await docGia.save(opt);
      }
      return p;
    });

    res.json({ message: 'Nghiệm thu trả sách thành công.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi nghiệm thu trả sách.' });
  }
};

// POST /api/muonsach/:id/bao-mat
exports.baoMatSach = async (req, res) => {
  try {
    const { moTa = 'Độc giả làm mất sách.' } = req.body;

    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');

      if (req.user.userType === 'DocGia' && p.MaDocGia.toString() !== req.user.id) {
        throw httpError(403, 'Bạn không có quyền thao tác trên phiếu của người khác.');
      }
      if (!['DangMuon', 'QuaHan'].includes(p.TrangThai)) {
        throw httpError(400, 'Chỉ có thể báo mất sách khi đang mượn hoặc quá hạn.');
      }

      const sach = await Sach.findById(p.MaSach, null, opt);
      if (!sach) throw httpError(404, 'Không tìm thấy đầu sách.');

      const banSao = sach.BanSao.find((bs) => bs.MaBanSao === p.MaBanSao);
      if (banSao) {
        banSao.TinhTrangVatLy = 'DaMat';
        banSao.TrangThaiLuuThong = 'NgungLuuThong';
        banSao.GhiChuVatLy = moTa;
        await sach.save(opt);
      }

      const tienPhat = Math.round(sach.DonGia * 1.2);
      p.TrangThai = 'MatSach';
      p.NgayTra = new Date();
      p.SuCo = {
        LoaiSuCo: 'MatSach',
        MoTa: moTa,
        TienPhat: tienPhat,
        DaThanhToanPhat: false
      };
      await p.save(opt);

      const docGia = await DocGia.findById(p.MaDocGia, null, opt);
      if (docGia) {
        docGia.SoSachDangMuon = Math.max(0, docGia.SoSachDangMuon - 1);
        docGia.TongNoPhat += tienPhat;
        await docGia.save(opt);
      }
      return p;
    });

    res.json({ message: 'Đã lập biên bản mất sách.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi báo mất sách.' });
  }
};

// PUT /api/muonsach/:id/thanh-toan-phat
exports.thanhToanPhat = async (req, res) => {
  try {
    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const p = await TheoDoiMuonSach.findById(req.params.id, null, opt);
      if (!p) throw httpError(404, 'Không tìm thấy phiếu mượn.');
      if (p.SuCo.DaThanhToanPhat) {
        throw httpError(400, 'Phiếu này không có công nợ phạt chưa thanh toán.');
      }

      const tienPhat = p.SuCo.TienPhat || 0;
      p.SuCo.DaThanhToanPhat = true;
      await p.save(opt);

      const docGia = await DocGia.findById(p.MaDocGia, null, opt);
      if (docGia) {
        docGia.TongNoPhat = Math.max(0, docGia.TongNoPhat - tienPhat);
        const hasOverdue = await TheoDoiMuonSach.exists({
          MaDocGia: docGia._id,
          TrangThai: 'QuaHan'
        });
        if (
          docGia.TongNoPhat === 0 &&
          !hasOverdue &&
          ['BiKhoa', 'CanhBao'].includes(docGia.TrangThaiTaiKhoan)
        ) {
          docGia.TrangThaiTaiKhoan = 'HoatDong';
        }
        await docGia.save(opt);
      }
      return p;
    });

    res.json({ message: 'Xác nhận thanh toán phạt thành công.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi thanh toán phạt.' });
  }
};

// POST /api/muonsach/muon-truc-tiep
exports.muonTrucTiep = async (req, res) => {
  try {
    const { maDocGia, maSach } = req.body;
    if (!maDocGia || !maSach) {
      return res.status(400).json({ message: 'Vui lòng chọn độc giả và đầu sách.' });
    }

    const phieu = await runInTransaction(async (session) => {
      const opt = session ? { session } : {};
      const [docGia, sach] = await Promise.all([
        DocGia.findById(maDocGia, null, opt),
        Sach.findById(maSach, null, opt)
      ]);

      if (!docGia) throw httpError(404, 'Không tìm thấy độc giả.');
      if (docGia.TrangThaiTaiKhoan !== 'HoatDong') {
        throw httpError(403, 'Tài khoản độc giả không ở trạng thái hoạt động.');
      }
      if (docGia.TongNoPhat > 0) {
        throw httpError(403, 'Độc giả còn nợ phạt chưa thanh toán.');
      }
      if (docGia.SoSachDangMuon >= 3) {
        throw httpError(400, 'Độc giả đã đạt giới hạn tối đa 3 quyển.');
      }

      if (!sach) throw httpError(404, 'Không tìm thấy đầu sách.');
      const banSao = sach.BanSao.find((bs) => bs.TrangThaiLuuThong === 'SanSang');
      if (!banSao) {
        throw httpError(400, 'Đầu sách hiện không còn bản sao sẵn sàng.');
      }

      banSao.TrangThaiLuuThong = 'DangMuon';
      await sach.save(opt);

      const ngayMuon = new Date();
      const hanTra = new Date(ngayMuon.getTime() + 14 * 24 * 60 * 60 * 1000);

      const [created] = await TheoDoiMuonSach.create(
        [
          {
            MaDocGia: maDocGia,
            MaSach: maSach,
            MaBanSao: banSao.MaBanSao,
            MSNV: req.user.id,
            TrangThai: 'DangMuon',
            NgayDangKy: ngayMuon,
            NgayMuon: ngayMuon,
            HanTra: hanTra
          }
        ],
        opt
      );

      docGia.SoSachDangMuon += 1;
      await docGia.save(opt);
      return created;
    });

    res.status(201).json({ message: 'Tạo phiếu mượn tại quầy thành công.', data: phieu });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Lỗi tạo phiếu mượn tại quầy.' });
  }
};
