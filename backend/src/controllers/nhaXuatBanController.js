const NhaXuatBan = require('../models/NhaXuatBan');
const Sach = require('../models/Sach');
const { generateCode } = require('../utils/generateCode');
const { escapeRegex } = require('../utils/escapeRegex');

// GET /api/nhaxuatban
exports.getAllNXB = async (req, res) => {
  try {
    const { search } = req.query;
    const safeSearch = search ? escapeRegex(search) : '';
    const filter = safeSearch
      ? {
          $or: [
            { TenNXB: { $regex: safeSearch, $options: 'i' } },
            { MaNXB: { $regex: safeSearch, $options: 'i' } }
          ]
        }
      : {};

    const list = await NhaXuatBan.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách nhà xuất bản.', error: error.message });
  }
};

// POST /api/nhaxuatban
exports.createNXB = async (req, res) => {
  try {
    const { MaNXB, TenNXB, DiaChi } = req.body;
    if (!TenNXB) {
      return res.status(400).json({ message: 'Tên nhà xuất bản là bắt buộc.' });
    }

    const code = MaNXB || (await generateCode(NhaXuatBan, 'MaNXB', 'NXB'));
    const existing = await NhaXuatBan.findOne({ MaNXB: code });
    if (existing) {
      return res.status(400).json({ message: 'Mã nhà xuất bản đã tồn tại.' });
    }

    const nxb = await NhaXuatBan.create({ MaNXB: code, TenNXB, DiaChi: DiaChi || '' });
    res.status(201).json({ message: 'Thêm nhà xuất bản thành công.', data: nxb });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm nhà xuất bản.', error: error.message });
  }
};

// PUT /api/nhaxuatban/:id
exports.updateNXB = async (req, res) => {
  try {
    const { TenNXB, DiaChi } = req.body;
    const nxb = await NhaXuatBan.findByIdAndUpdate(
      req.params.id,
      { TenNXB, DiaChi },
      { new: true, runValidators: true }
    );
    if (!nxb) {
      return res.status(404).json({ message: 'Không tìm thấy nhà xuất bản.' });
    }
    res.json({ message: 'Cập nhật nhà xuất bản thành công.', data: nxb });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật nhà xuất bản.', error: error.message });
  }
};

// DELETE /api/nhaxuatban/:id
exports.deleteNXB = async (req, res) => {
  try {
    const linkedBook = await Sach.findOne({ MaNXB: req.params.id });
    if (linkedBook) {
      return res.status(400).json({ message: 'Không thể xóa nhà xuất bản đang có sách liên kết.' });
    }

    const deleted = await NhaXuatBan.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy nhà xuất bản.' });
    }
    res.json({ message: 'Xóa nhà xuất bản thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa nhà xuất bản.', error: error.message });
  }
};
