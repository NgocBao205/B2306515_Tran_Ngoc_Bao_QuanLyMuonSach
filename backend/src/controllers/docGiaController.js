const DocGia = require('../models/DocGia');
const Sach = require('../models/Sach');
const { escapeRegex } = require('../utils/escapeRegex');

// GET /api/docgia
exports.getAllDocGia = async (req, res) => {
  try {
    const { search, trangThai } = req.query;
    const filter = {};

    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { MaDocGia: { $regex: safeSearch, $options: 'i' } },
        { HoLot: { $regex: safeSearch, $options: 'i' } },
        { Ten: { $regex: safeSearch, $options: 'i' } },
        { DienThoai: { $regex: safeSearch, $options: 'i' } }
      ];
    }
    if (trangThai) {
      filter.TrangThaiTaiKhoan = trangThai;
    }

    const list = await DocGia.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách độc giả.', error: error.message });
  }
};

// GET /api/docgia/:id
exports.getDocGiaById = async (req, res) => {
  try {
    const docGia = await DocGia.findById(req.params.id);
    if (!docGia) {
      return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    }
    res.json(docGia);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy thông tin độc giả.', error: error.message });
  }
};

// PUT /api/docgia/:id/trang-thai
exports.updateTrangThaiDocGia = async (req, res) => {
  try {
    const { TrangThaiTaiKhoan } = req.body;
    if (!['HoatDong', 'CanhBao', 'BiKhoa'].includes(TrangThaiTaiKhoan)) {
      return res.status(400).json({ message: 'Trạng thái tài khoản không hợp lệ.' });
    }

    const docGia = await DocGia.findByIdAndUpdate(
      req.params.id,
      { TrangThaiTaiKhoan },
      { new: true }
    );
    if (!docGia) {
      return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    }

    res.json({ message: 'Cập nhật trạng thái tài khoản thành công.', data: docGia });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái độc giả.', error: error.message });
  }
};

// POST /api/docgia/yeu-thich/:sachId
exports.toggleYeuThich = async (req, res) => {
  try {
    if (req.user.userType !== 'DocGia') {
      return res.status(403).json({ message: 'Chỉ độc giả mới có thể yêu thích sách.' });
    }
    const { sachId } = req.params;
    const [docGia, sach] = await Promise.all([
      DocGia.findById(req.user.id),
      Sach.findById(sachId)
    ]);
    if (!docGia) return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    if (!sach) return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });

    const alreadyLiked = docGia.sachYeuThich.some((id) => id.toString() === sachId);
    if (alreadyLiked) {
      await DocGia.findByIdAndUpdate(req.user.id, { $pull: { sachYeuThich: sachId } });
      sach.luotThich = Math.max(0, (sach.luotThich || 0) - 1);
      await sach.save();
      return res.json({ liked: false, luotThich: sach.luotThich });
    } else {
      await DocGia.findByIdAndUpdate(req.user.id, { $addToSet: { sachYeuThich: sachId } });
      sach.luotThich = (sach.luotThich || 0) + 1;
      await sach.save();
      return res.json({ liked: true, luotThich: sach.luotThich });
    }
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật yêu thích.', error: error.message });
  }
};

// GET /api/docgia/yeu-thich
exports.getSachYeuThich = async (req, res) => {
  try {
    if (req.user.userType !== 'DocGia') {
      return res.status(403).json({ message: 'Chỉ độc giả mới có thể xem danh sách yêu thích.' });
    }
    const docGia = await DocGia.findById(req.user.id).populate({
      path: 'sachYeuThich',
      populate: [
        { path: 'MaNXB', select: 'MaNXB TenNXB' },
        { path: 'TheLoai', select: 'MaTheLoai TenTheLoai' }
      ]
    });
    if (!docGia) return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    res.json(docGia.sachYeuThich || []);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách yêu thích.', error: error.message });
  }
};
