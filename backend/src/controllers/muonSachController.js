const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');
const Sach = require('../models/Sach');
const DocGia = require('../models/DocGia');

const FINE_PER_DAY = 5000;

// POST /api/muonsach/dang-ky
exports.dangKyMuon = async (req, res) => {
  try {
    const { maSach } = req.body;
    const maDocGia = req.user.id;

    if (!maSach) {
      return res.status(400).json({ message: 'Vui lòng chọn đầu sách cần mượn.' });
    }

    const [docGia, sach] = await Promise.all([
      DocGia.findById(maDocGia),
      Sach.findById(maSach)
    ]);

    if (!docGia) {
      return res.status(404).json({ message: 'Không tìm thấy thông tin độc giả.' });
    }
    if (docGia.TrangThaiTaiKhoan !== 'HoatDong') {
      return res.status(403).json({ message: 'Tài khoản của bạn hiện không ở trạng thái hoạt động.' });
    }
    if (docGia.TongNoPhat > 0) {
      return res.status(403).json({ message: 'Vui lòng thanh toán nợ phạt trước khi mượn sách mới.' });
    }
    if (docGia.SoSachDangMuon >= 3) {
      return res.status(400).json({ message: 'Bạn đã đạt giới hạn tối đa 3 quyển sách đang mượn/đặt chỗ.' });
    }

    if (!sach) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }
    if (sach.SoQuyenKhaDung <= 0) {
      return res.status(400).json({ message: 'Đầu sách này hiện đã hết bản sao sẵn sàng.' });
    }

    const duplicate = await TheoDoiMuonSach.findOne({
      MaDocGia: maDocGia,
      MaSach: maSach,
      TrangThai: { $in: ['ChoDuyet', 'DaDuyet', 'DangMuon', 'QuaHan'] }
    });
    if (duplicate) {
      return res.status(400).json({ message: 'Bạn đã có phiếu mượn hoặc yêu cầu đang xử lý cho sách này.' });
    }

    const phieu = await TheoDoiMuonSach.create({
      MaDocGia: maDocGia,
      MaSach: maSach,
      TrangThai: 'ChoDuyet'
    });

    docGia.SoSachDangMuon += 1;
    await docGia.save();

    res.status(201).json({ message: 'Đăng ký mượn sách thành công, vui lòng chờ thủ thư duyệt.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi đăng ký mượn sách.', error: error.message });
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
        return {
          ...item,
          soNgayTre,
          tienPhatTamTinh: soNgayTre * FINE_PER_DAY
        };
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
    const { trangThai } = req.query;
    const filter = trangThai ? { TrangThai: trangThai } : {};

    const list = await TheoDoiMuonSach.find(filter)
      .populate('MaDocGia', 'MaDocGia HoLot Ten DienThoai TrangThaiTaiKhoan TongNoPhat')
      .populate('MaSach', 'MaSach TenSach DonGia SoQuyenKhaDung')
      .populate('MSNV', 'MSNV HoTenNV')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách phiếu mượn.', error: error.message });
  }
};

// PUT /api/muonsach/:id/duyet
exports.duyetPhieu = async (req, res) => {
  try {
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    if (phieu.TrangThai !== 'ChoDuyet') {
      return res.status(400).json({ message: 'Chỉ có thể duyệt phiếu đang ở trạng thái Chờ duyệt.' });
    }

    const sach = await Sach.findById(phieu.MaSach);
    if (!sach) return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });

    const banSaoSanSang = sach.BanSao.find((bs) => bs.TrangThaiLuuThong === 'SanSang');
    if (!banSaoSanSang) {
      return res.status(400).json({ message: 'Không còn bản sao nào sẵn sàng để gán.' });
    }

    banSaoSanSang.TrangThaiLuuThong = 'DaDatCho';
    await sach.save();

    phieu.TrangThai = 'DaDuyet';
    phieu.MaBanSao = banSaoSanSang.MaBanSao;
    phieu.MSNV = req.user.id;
    phieu.HanLaySach = new Date(Date.now() + 48 * 60 * 60 * 1000);
    await phieu.save();

    res.json({ message: 'Duyệt phiếu mượn thành công.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi duyệt phiếu mượn.', error: error.message });
  }
};

// PUT /api/muonsach/:id/tuchoi
exports.tuChoiPhieu = async (req, res) => {
  try {
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    if (phieu.TrangThai !== 'ChoDuyet') {
      return res.status(400).json({ message: 'Chỉ có thể từ chối phiếu đang ở trạng thái Chờ duyệt.' });
    }

    phieu.TrangThai = 'TuChoi';
    phieu.MSNV = req.user.id;
    if (req.body.lyDo) {
      phieu.SuCo.MoTa = req.body.lyDo;
    }
    await phieu.save();

    await DocGia.findOneAndUpdate(
      { _id: phieu.MaDocGia, SoSachDangMuon: { $gt: 0 } },
      { $inc: { SoSachDangMuon: -1 } }
    );

    res.json({ message: 'Đã từ chối phiếu mượn.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi từ chối phiếu mượn.', error: error.message });
  }
};

// PUT /api/muonsach/:id/huy
exports.huyPhieu = async (req, res) => {
  try {
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });

    if (req.user.userType === 'DocGia' && phieu.MaDocGia.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền hủy phiếu của người khác.' });
    }

    if (!['ChoDuyet', 'DaDuyet'].includes(phieu.TrangThai)) {
      return res.status(400).json({ message: 'Chỉ có thể hủy phiếu khi đang Chờ duyệt hoặc Đã duyệt.' });
    }

    if (phieu.TrangThai === 'DaDuyet' && phieu.MaBanSao) {
      const sach = await Sach.findById(phieu.MaSach);
      if (sach) {
        const banSao = sach.BanSao.find((bs) => bs.MaBanSao === phieu.MaBanSao);
        if (banSao) {
          banSao.TrangThaiLuuThong = 'SanSang';
          await sach.save();
        }
      }
    }

    phieu.TrangThai = 'DaHuy';
    await phieu.save();

    await DocGia.findOneAndUpdate(
      { _id: phieu.MaDocGia, SoSachDangMuon: { $gt: 0 } },
      { $inc: { SoSachDangMuon: -1 } }
    );

    res.json({ message: 'Đã hủy phiếu mượn thành công.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hủy phiếu mượn.', error: error.message });
  }
};

// PUT /api/muonsach/:id/giao-sach
exports.giaoSach = async (req, res) => {
  try {
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    if (phieu.TrangThai !== 'DaDuyet') {
      return res.status(400).json({ message: 'Phiếu phải ở trạng thái Đã duyệt trước khi giao sách.' });
    }

    const sach = await Sach.findById(phieu.MaSach);
    if (!sach) return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });

    const banSao = sach.BanSao.find((bs) => bs.MaBanSao === phieu.MaBanSao);
    if (banSao) {
      banSao.TrangThaiLuuThong = 'DangMuon';
      await sach.save();
    }

    const ngayMuon = new Date();
    const hanTra = new Date(ngayMuon.getTime() + 14 * 24 * 60 * 60 * 1000);

    phieu.TrangThai = 'DangMuon';
    phieu.NgayMuon = ngayMuon;
    phieu.HanTra = hanTra;
    phieu.MSNV = req.user.id;
    await phieu.save();

    res.json({ message: 'Xác nhận giao sách thành công.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xác nhận giao sách.', error: error.message });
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

    phieu.LichSuGiaHan.push({
      NgayGiaHan: new Date(),
      HanTraCu: hanTraCu,
      HanTraMoi: hanTraMoi
    });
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
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });

    if (!['DangMuon', 'QuaHan'].includes(phieu.TrangThai)) {
      return res.status(400).json({ message: 'Phiếu không ở trạng thái đang mượn hoặc quá hạn.' });
    }

    const sach = await Sach.findById(phieu.MaSach);
    if (!sach) return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });

    const ngayTra = new Date();
    const hanTra = new Date(phieu.HanTra);
    let soNgayTre = 0;
    if (ngayTra > hanTra) {
      soNgayTre = Math.ceil((ngayTra - hanTra) / (1000 * 60 * 60 * 24));
    }
    const tienPhatTre = soNgayTre * FINE_PER_DAY;

    let tienPhatHuHong = 0;
    let trangThaiPhieu = soNgayTre > 0 ? 'TraTre' : 'DaTra';
    let loaiSuCo = soNgayTre > 0 ? 'QuaHan' : 'KhongCo';

    const banSao = sach.BanSao.find((bs) => bs.MaBanSao === phieu.MaBanSao);

    if (tinhTrang === 'rachNhe') {
      tienPhatHuHong = Math.round(sach.DonGia * 0.2);
      trangThaiPhieu = 'HuHong';
      loaiSuCo = 'RachNhe';
      if (banSao) {
        banSao.TinhTrangVatLy = 'RachNhe';
        banSao.TrangThaiLuuThong = 'BaoTri';
        banSao.GhiChuVatLy = moTa || 'Rách nhẹ khi trả sách';
      }
    } else if (tinhTrang === 'huHongNang') {
      tienPhatHuHong = Math.round(sach.DonGia);
      trangThaiPhieu = 'HuHong';
      loaiSuCo = 'HuHongNang';
      if (banSao) {
        banSao.TinhTrangVatLy = 'HuHongNang';
        banSao.TrangThaiLuuThong = 'NgungLuuThong';
        banSao.GhiChuVatLy = moTa || 'Hư hỏng nặng khi trả sách';
      }
    } else {
      if (banSao) {
        banSao.TrangThaiLuuThong = 'SanSang';
      }
    }

    await sach.save();

    const tongTienPhat = tienPhatTre + tienPhatHuHong;
    phieu.TrangThai = trangThaiPhieu;
    phieu.NgayTra = ngayTra;
    phieu.MSNV = req.user.id;
    phieu.SuCo = {
      LoaiSuCo: loaiSuCo,
      MoTa: moTa || (soNgayTre > 0 ? `Trả trễ ${soNgayTre} ngày.` : ''),
      TienPhat: tongTienPhat,
      DaThanhToanPhat: tongTienPhat === 0
    };
    await phieu.save();

    const docGia = await DocGia.findById(phieu.MaDocGia);
    if (docGia) {
      docGia.SoSachDangMuon = Math.max(0, docGia.SoSachDangMuon - 1);
      if (tongTienPhat > 0) {
        docGia.TongNoPhat += tongTienPhat;
      }
      await docGia.save();
    }

    res.json({ message: 'Nghiệm thu trả sách thành công.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi nghiệm thu trả sách.', error: error.message });
  }
};

// POST /api/muonsach/:id/bao-mat
exports.baoMatSach = async (req, res) => {
  try {
    const { moTa = 'Độc giả làm mất sách.' } = req.body;
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });

    if (req.user.userType === 'DocGia' && phieu.MaDocGia.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền thao tác trên phiếu của người khác.' });
    }

    if (!['DangMuon', 'QuaHan'].includes(phieu.TrangThai)) {
      return res.status(400).json({ message: 'Chỉ có thể báo mất sách khi đang mượn hoặc quá hạn.' });
    }

    const sach = await Sach.findById(phieu.MaSach);
    if (!sach) return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });

    const banSao = sach.BanSao.find((bs) => bs.MaBanSao === phieu.MaBanSao);
    if (banSao) {
      banSao.TinhTrangVatLy = 'DaMat';
      banSao.TrangThaiLuuThong = 'NgungLuuThong';
      banSao.GhiChuVatLy = moTa;
      await sach.save();
    }

    const tienPhat = Math.round(sach.DonGia * 1.2);
    phieu.TrangThai = 'MatSach';
    phieu.NgayTra = new Date();
    phieu.SuCo = {
      LoaiSuCo: 'MatSach',
      MoTa: moTa,
      TienPhat: tienPhat,
      DaThanhToanPhat: false
    };
    await phieu.save();

    const docGia = await DocGia.findById(phieu.MaDocGia);
    if (docGia) {
      docGia.SoSachDangMuon = Math.max(0, docGia.SoSachDangMuon - 1);
      docGia.TongNoPhat += tienPhat;
      await docGia.save();
    }

    res.json({ message: 'Đã lập biên bản mất sách.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi báo mất sách.', error: error.message });
  }
};

// PUT /api/muonsach/:id/thanh-toan-phat
exports.thanhToanPhat = async (req, res) => {
  try {
    const phieu = await TheoDoiMuonSach.findById(req.params.id);
    if (!phieu) return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });

    if (phieu.SuCo.DaThanhToanPhat) {
      return res.status(400).json({ message: 'Phiếu này không có công nợ phạt chưa thanh toán.' });
    }

    const tienPhat = phieu.SuCo.TienPhat || 0;
    phieu.SuCo.DaThanhToanPhat = true;
    await phieu.save();

    const docGia = await DocGia.findById(phieu.MaDocGia);
    if (docGia) {
      docGia.TongNoPhat = Math.max(0, docGia.TongNoPhat - tienPhat);
      const hasOverdue = await TheoDoiMuonSach.exists({
        MaDocGia: docGia._id,
        TrangThai: 'QuaHan'
      });
      if (docGia.TongNoPhat === 0 && !hasOverdue && docGia.TrangThaiTaiKhoan === 'BiKhoa') {
        docGia.TrangThaiTaiKhoan = 'HoatDong';
      }
      await docGia.save();
    }

    res.json({ message: 'Xác nhận thanh toán phạt thành công.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thanh toán phạt.', error: error.message });
  }
};

// POST /api/muonsach/muon-truc-tiep
exports.muonTrucTiep = async (req, res) => {
  try {
    const { maDocGia, maSach } = req.body;
    if (!maDocGia || !maSach) {
      return res.status(400).json({ message: 'Vui lòng chọn độc giả và đầu sách.' });
    }

    const [docGia, sach] = await Promise.all([
      DocGia.findById(maDocGia),
      Sach.findById(maSach)
    ]);

    if (!docGia) return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    if (docGia.TrangThaiTaiKhoan !== 'HoatDong') {
      return res.status(403).json({ message: 'Tài khoản độc giả không ở trạng thái hoạt động.' });
    }
    if (docGia.TongNoPhat > 0) {
      return res.status(403).json({ message: 'Độc giả còn nợ phạt chưa thanh toán.' });
    }
    if (docGia.SoSachDangMuon >= 3) {
      return res.status(400).json({ message: 'Độc giả đã đạt giới hạn tối đa 3 quyển.' });
    }

    if (!sach) return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    const banSao = sach.BanSao.find((bs) => bs.TrangThaiLuuThong === 'SanSang');
    if (!banSao) {
      return res.status(400).json({ message: 'Đầu sách hiện không còn bản sao sẵn sàng.' });
    }

    banSao.TrangThaiLuuThong = 'DangMuon';
    await sach.save();

    const ngayMuon = new Date();
    const hanTra = new Date(ngayMuon.getTime() + 14 * 24 * 60 * 60 * 1000);

    const phieu = await TheoDoiMuonSach.create({
      MaDocGia: maDocGia,
      MaSach: maSach,
      MaBanSao: banSao.MaBanSao,
      MSNV: req.user.id,
      TrangThai: 'DangMuon',
      NgayDangKy: ngayMuon,
      NgayMuon: ngayMuon,
      HanTra: hanTra
    });

    docGia.SoSachDangMuon += 1;
    await docGia.save();

    res.status(201).json({ message: 'Tạo phiếu mượn tại quầy thành công.', data: phieu });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo phiếu mượn tại quầy.', error: error.message });
  }
};
