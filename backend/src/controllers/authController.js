const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const DocGia = require('../models/DocGia');
const NhanVien = require('../models/NhanVien');
const { generateCode } = require('../utils/generateCode');

const registerSchema = Joi.object({
  HoLot: Joi.string().trim().min(2).max(50).pattern(/^[a-zA-ZÀ-ỹ\s]+$/).required(),
  Ten: Joi.string().trim().min(1).max(30).pattern(/^[a-zA-ZÀ-ỹ\s]+$/).required(),
  DienThoai: Joi.string().trim().pattern(/^(0[3|5|7|8|9])+([0-9]{8})$/).required(),
  Password: Joi.string().min(8).required(),
  NgaySinh: Joi.date().max('now').allow(null, '').optional(),
  Phai: Joi.string().valid('Nam', 'Nữ', 'Khác').allow('', null).optional(),
  DiaChi: Joi.string().trim().max(200).allow('', null).optional()
});

const signToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/docgia/register
exports.registerDocGia = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { HoLot, Ten, NgaySinh, Phai, DiaChi, DienThoai, Password } = value;

    const existing = await DocGia.findOne({ DienThoai });
    if (existing) {
      return res.status(400).json({ message: 'Số điện thoại đã được đăng ký.' });
    }

    const MaDocGia = await generateCode(DocGia, 'MaDocGia', 'DG');
    const docGia = await DocGia.create({
      MaDocGia,
      HoLot,
      Ten,
      NgaySinh: NgaySinh || null,
      Phai: Phai || 'Nam',
      DiaChi: DiaChi || '',
      DienThoai,
      Password
    });

    const token = signToken({ id: docGia._id, role: 'DocGia', userType: 'DocGia' });
    const docGiaObj = docGia.toObject();
    delete docGiaObj.Password;

    res.status(201).json({
      message: 'Đăng ký tài khoản độc giả thành công.',
      token,
      user: docGiaObj
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi đăng ký.', error: error.message });
  }
};

// POST /api/auth/docgia/login
exports.loginDocGia = async (req, res) => {
  try {
    const { DienThoai, Password } = req.body;
    if (!DienThoai || !Password) {
      return res.status(400).json({ message: 'Vui lòng nhập số điện thoại và mật khẩu.' });
    }

    const docGia = await DocGia.findOne({ DienThoai }).select('+Password');
    if (!docGia) {
      return res.status(401).json({ message: 'Số điện thoại hoặc mật khẩu không đúng.' });
    }

    const isMatch = await bcrypt.compare(Password, docGia.Password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Số điện thoại hoặc mật khẩu không đúng.' });
    }

    const token = signToken({ id: docGia._id, role: 'DocGia', userType: 'DocGia' });
    const docGiaObj = docGia.toObject();
    delete docGiaObj.Password;

    res.json({
      message: 'Đăng nhập thành công.',
      token,
      user: docGiaObj
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi đăng nhập.', error: error.message });
  }
};

// POST /api/auth/nhanvien/login
exports.loginNhanVien = async (req, res) => {
  try {
    const { MSNV, Password } = req.body;

    if (!MSNV || !Password) {
      return res.status(400).json({ message: 'Vui lòng nhập mã số nhân viên và mật khẩu.' });
    }

    const nhanVien = await NhanVien.findOne({
      MSNV: MSNV.trim().toUpperCase()
    }).select('+Password');

    if (!nhanVien) {
      return res.status(401).json({ message: 'Thông tin đăng nhập không đúng.' });
    }

    const isMatch = await bcrypt.compare(Password, nhanVien.Password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Thông tin đăng nhập không đúng.' });
    }

    const token = signToken({ id: nhanVien._id, role: nhanVien.ChucVu, userType: 'NhanVien' });
    const nhanVienObj = nhanVien.toObject();
    delete nhanVienObj.Password;

    res.json({
      message: 'Đăng nhập nhân viên thành công.',
      token,
      user: nhanVienObj
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi đăng nhập.', error: error.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    if (req.user.userType === 'DocGia') {
      const docGia = await DocGia.findById(req.user.id);
      if (!docGia) return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
      return res.json({ user: docGia, userType: 'DocGia' });
    }
    const nhanVien = await NhanVien.findById(req.user.id);
    if (!nhanVien) return res.status(404).json({ message: 'Không tìm thấy nhân viên.' });
    return res.json({ user: nhanVien, userType: 'NhanVien' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy thông tin tài khoản.', error: error.message });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    if (req.user.userType !== 'DocGia') {
      return res.status(403).json({ message: 'Chỉ độc giả mới có thể cập nhật hồ sơ tại đây.' });
    }
    const { HoLot, Ten, NgaySinh, Phai, DiaChi, currentPassword, newPassword } = req.body;
    const docGia = await DocGia.findById(req.user.id).select('+Password');
    if (!docGia) return res.status(404).json({ message: 'Không tìm thấy độc giả.' });

    if (HoLot) docGia.HoLot = HoLot;
    if (Ten) docGia.Ten = Ten;
    if (NgaySinh !== undefined) docGia.NgaySinh = NgaySinh || null;
    if (Phai) docGia.Phai = Phai;
    if (DiaChi !== undefined) docGia.DiaChi = DiaChi;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Vui lòng nhập mật khẩu hiện tại.' });
      }
      const isMatch = await bcrypt.compare(currentPassword, docGia.Password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng.' });
      }
      docGia.Password = newPassword;
    }

    await docGia.save();
    const userObj = docGia.toObject();
    delete userObj.Password;
    res.json({ message: 'Cập nhật hồ sơ thành công.', user: userObj });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật hồ sơ.', error: error.message });
  }
};
