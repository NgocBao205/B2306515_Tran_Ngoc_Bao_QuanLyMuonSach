const Sach = require('../models/Sach');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');
const { generateCode } = require('../utils/generateCode');
const { escapeRegex } = require('../utils/escapeRegex');

// GET /api/sach
exports.getAllSach = async (req, res) => {
  try {
    const { search, maNXB, theLoai, namXuatBan, chiConSach, sort = 'newest', page = 1, limit = 12 } = req.query;
    const filter = {};

    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { TenSach: { $regex: safeSearch, $options: 'i' } },
        { MaSach: { $regex: safeSearch, $options: 'i' } },
        { NguonGocTacGia: { $regex: safeSearch, $options: 'i' } }
      ];
    }
    if (maNXB) filter.MaNXB = maNXB;
    if (theLoai) filter.TheLoai = theLoai;
    if (namXuatBan) filter.NamXuatBan = Number(namXuatBan);
    if (chiConSach === 'true') filter.SoQuyenKhaDung = { $gt: 0 };

    let sortOption = { createdAt: -1 };
    if (sort === 'name_asc') sortOption = { TenSach: 1 };
    else if (sort === 'available_desc') sortOption = { SoQuyenKhaDung: -1, createdAt: -1 };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Sach.find(filter)
        .populate('MaNXB', 'MaNXB TenNXB')
        .populate('TheLoai', 'MaTheLoai TenTheLoai')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Sach.countDocuments(filter)
    ]);

    res.json({
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách sách.', error: error.message });
  }
};

// GET /api/sach/:id
exports.getSachById = async (req, res) => {
  try {
    const sach = await Sach.findById(req.params.id)
      .populate('MaNXB', 'MaNXB TenNXB DiaChi')
      .populate('TheLoai', 'MaTheLoai TenTheLoai');
    if (!sach) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }
    res.json(sach);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy chi tiết sách.', error: error.message });
  }
};

// POST /api/sach
exports.createSach = async (req, res) => {
  try {
    const { MaSach, TenSach, DonGia, SoQuyen = 1, NamXuatBan, MaNXB, NguonGocTacGia, TheLoai, AnhBia, MoTa } = req.body;
    if (!TenSach || DonGia === undefined || !MaNXB || !TheLoai) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ Tên sách, Đơn giá, Thể loại và Nhà xuất bản.' });
    }

    const code = MaSach || (await generateCode(Sach, 'MaSach', 'S'));
    const existing = await Sach.findOne({ MaSach: code });
    if (existing) {
      return res.status(400).json({ message: 'Mã sách đã tồn tại.' });
    }

    const quantity = Math.max(0, Number(SoQuyen));
    const banSaoList = [];
    for (let i = 1; i <= quantity; i++) {
      banSaoList.push({
        MaBanSao: `${code}-${String(i).padStart(2, '0')}`,
        TinhTrangVatLy: 'Moi',
        TrangThaiLuuThong: 'SanSang',
        GhiChuVatLy: ''
      });
    }

    const sach = await Sach.create({
      MaSach: code,
      TenSach,
      DonGia: Number(DonGia),
      SoQuyen: quantity,
      SoQuyenKhaDung: quantity,
      NamXuatBan: NamXuatBan ? Number(NamXuatBan) : undefined,
      MaNXB,
      NguonGocTacGia: NguonGocTacGia || '',
      TheLoai,
      AnhBia: AnhBia || '',
      MoTa: MoTa || '',
      BanSao: banSaoList
    });

    res.status(201).json({ message: 'Thêm đầu sách mới thành công.', data: sach });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm đầu sách.', error: error.message });
  }
};

// PUT /api/sach/:id
exports.updateSach = async (req, res) => {
  try {
    const { TenSach, DonGia, NamXuatBan, MaNXB, NguonGocTacGia, TheLoai, AnhBia, MoTa } = req.body;
    const sach = await Sach.findByIdAndUpdate(
      req.params.id,
      { TenSach, DonGia, NamXuatBan, MaNXB, NguonGocTacGia, TheLoai, AnhBia, MoTa },
      { new: true, runValidators: true }
    );
    if (!sach) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }
    res.json({ message: 'Cập nhật đầu sách thành công.', data: sach });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật đầu sách.', error: error.message });
  }
};

// DELETE /api/sach/:id
exports.deleteSach = async (req, res) => {
  try {
    const activeBorrow = await TheoDoiMuonSach.findOne({
      MaSach: req.params.id,
      TrangThai: { $in: ['ChoDuyet', 'DaDuyet', 'DangMuon', 'QuaHan'] }
    });
    if (activeBorrow) {
      return res.status(400).json({ message: 'Không thể xóa sách đang có phiếu mượn chưa hoàn tất.' });
    }

    const deleted = await Sach.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }
    res.json({ message: 'Xóa đầu sách thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa đầu sách.', error: error.message });
  }
};

// POST /api/sach/:id/bansao
exports.addBanSao = async (req, res) => {
  try {
    const { soLuongThem = 1, TinhTrangVatLy = 'Moi', GhiChuVatLy = '' } = req.body;
    const sach = await Sach.findById(req.params.id);
    if (!sach) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }

    const count = Math.max(1, Number(soLuongThem));
    const currentLength = sach.BanSao.length;

    for (let i = 1; i <= count; i++) {
      const nextIndex = currentLength + i;
      sach.BanSao.push({
        MaBanSao: `${sach.MaSach}-${String(nextIndex).padStart(2, '0')}`,
        TinhTrangVatLy,
        TrangThaiLuuThong: 'SanSang',
        GhiChuVatLy
      });
    }

    await sach.save();
    res.status(201).json({ message: `Đã nhập thêm ${count} bản sao mới.`, data: sach });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi nhập thêm bản sao.', error: error.message });
  }
};

// PUT /api/sach/:id/bansao/:maBanSao
exports.updateBanSao = async (req, res) => {
  try {
    const { TinhTrangVatLy, TrangThaiLuuThong, GhiChuVatLy } = req.body;
    const sach = await Sach.findById(req.params.id);
    if (!sach) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }

    const banSao = sach.BanSao.find((bs) => bs.MaBanSao === req.params.maBanSao);
    if (!banSao) {
      return res.status(404).json({ message: 'Không tìm thấy mã bản sao.' });
    }

    if (TinhTrangVatLy) banSao.TinhTrangVatLy = TinhTrangVatLy;
    if (TrangThaiLuuThong) banSao.TrangThaiLuuThong = TrangThaiLuuThong;
    if (GhiChuVatLy !== undefined) banSao.GhiChuVatLy = GhiChuVatLy;

    await sach.save();
    res.json({ message: 'Cập nhật bản sao thành công.', data: sach });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật bản sao.', error: error.message });
  }
};
