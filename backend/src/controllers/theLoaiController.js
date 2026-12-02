const TheLoai = require('../models/TheLoai');
const Sach = require('../models/Sach');
const { generateCode } = require('../utils/generateCode');

// GET /api/theloai
exports.getAllTheLoai = async (req, res) => {
  try {
    const list = await TheLoai.find().sort({ MaTheLoai: 1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách thể loại.', error: error.message });
  }
};

// POST /api/theloai
exports.createTheLoai = async (req, res) => {
  try {
    const { MaTheLoai, TenTheLoai, MoTa } = req.body;
    if (!TenTheLoai) {
      return res.status(400).json({ message: 'Tên thể loại là bắt buộc.' });
    }

    const code = MaTheLoai || (await generateCode(TheLoai, 'MaTheLoai', 'TL'));
    const existing = await TheLoai.findOne({ $or: [{ MaTheLoai: code }, { TenTheLoai }] });
    if (existing) {
      return res.status(400).json({ message: 'Mã hoặc tên thể loại đã tồn tại.' });
    }

    const theLoai = await TheLoai.create({
      MaTheLoai: code,
      TenTheLoai,
      MoTa: MoTa || ''
    });
    res.status(201).json({ message: 'Thêm thể loại thành công.', data: theLoai });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm thể loại.', error: error.message });
  }
};

// PUT /api/theloai/:id
exports.updateTheLoai = async (req, res) => {
  try {
    const { TenTheLoai, MoTa } = req.body;
    const theLoai = await TheLoai.findByIdAndUpdate(
      req.params.id,
      { TenTheLoai, MoTa },
      { new: true, runValidators: true }
    );
    if (!theLoai) {
      return res.status(404).json({ message: 'Không tìm thấy thể loại.' });
    }
    res.json({ message: 'Cập nhật thể loại thành công.', data: theLoai });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật thể loại.', error: error.message });
  }
};

// DELETE /api/theloai/:id
exports.deleteTheLoai = async (req, res) => {
  try {
    const linkedBook = await Sach.findOne({ TheLoai: req.params.id });
    if (linkedBook) {
      return res.status(400).json({ message: 'Không thể xóa thể loại đang có sách liên kết.' });
    }

    const deleted = await TheLoai.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy thể loại.' });
    }
    res.json({ message: 'Xóa thể loại thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa thể loại.', error: error.message });
  }
};
