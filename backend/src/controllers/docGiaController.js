const DocGia = require('../models/DocGia');

// GET /api/docgia
exports.getAllDocGia = async (req, res) => {
  try {
    const { search, trangThai } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { MaDocGia: { $regex: search, $options: 'i' } },
        { HoLot: { $regex: search, $options: 'i' } },
        { Ten: { $regex: search, $options: 'i' } },
        { DienThoai: { $regex: search, $options: 'i' } }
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
