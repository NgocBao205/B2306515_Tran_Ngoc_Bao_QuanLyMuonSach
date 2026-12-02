const NhanVien = require('../models/NhanVien');
const { generateCode } = require('../utils/generateCode');

// GET /api/nhanvien
exports.getAllNhanVien = async (req, res) => {
  try {
    const list = await NhanVien.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách nhân viên.', error: error.message });
  }
};

// POST /api/nhanvien
exports.createNhanVien = async (req, res) => {
  try {
    const { MSNV, HoTenNV, Password, ChucVu, DiaChi, SoDienThoai } = req.body;
    if (!HoTenNV || !Password || !SoDienThoai) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, mật khẩu và số điện thoại.' });
    }

    const code = MSNV || (await generateCode(NhanVien, 'MSNV', 'NV'));
    const existing = await NhanVien.findOne({ $or: [{ MSNV: code }, { SoDienThoai }] });
    if (existing) {
      return res.status(400).json({ message: 'Mã nhân viên hoặc số điện thoại đã tồn tại.' });
    }

    const nv = await NhanVien.create({
      MSNV: code,
      HoTenNV,
      Password,
      ChucVu: ChucVu || 'ThuThu',
      DiaChi: DiaChi || '',
      SoDienThoai
    });

    const nvObj = nv.toObject();
    delete nvObj.Password;
    res.status(201).json({ message: 'Thêm nhân viên thành công.', data: nvObj });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm nhân viên.', error: error.message });
  }
};

// PUT /api/nhanvien/:id
exports.updateNhanVien = async (req, res) => {
  try {
    const { HoTenNV, ChucVu, DiaChi, SoDienThoai, Password } = req.body;
    const nv = await NhanVien.findById(req.params.id);
    if (!nv) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên.' });
    }

    if (HoTenNV) nv.HoTenNV = HoTenNV;
    if (ChucVu) nv.ChucVu = ChucVu;
    if (DiaChi !== undefined) nv.DiaChi = DiaChi;
    if (SoDienThoai) nv.SoDienThoai = SoDienThoai;
    if (Password) nv.Password = Password;

    await nv.save();
    const nvObj = nv.toObject();
    delete nvObj.Password;
    res.json({ message: 'Cập nhật nhân viên thành công.', data: nvObj });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật nhân viên.', error: error.message });
  }
};

// DELETE /api/nhanvien/:id
exports.deleteNhanVien = async (req, res) => {
  try {
    if (req.user && req.user.id === req.params.id) {
      return res.status(400).json({ message: 'Không thể tự xóa tài khoản đang đăng nhập.' });
    }

    const deleted = await NhanVien.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên.' });
    }
    res.json({ message: 'Xóa nhân viên thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa nhân viên.', error: error.message });
  }
};
