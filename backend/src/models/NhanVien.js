const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const nhanVienSchema = new mongoose.Schema({
  MSNV: { type: String, required: true, unique: true, trim: true },
  HoTenNV: { type: String, required: true, trim: true },
  Password: { type: String, required: true, select: false },
  ChucVu: {
    type: String,
    enum: ['QuanLy', 'ThuThu'],
    default: 'ThuThu'
  },
  DiaChi: { type: String, default: '', trim: true },
  SoDienThoai: { type: String, required: true, trim: true }
}, { timestamps: true });

// Tự động mã hóa mật khẩu trước khi lưu
nhanVienSchema.pre('save', async function () {
  if (!this.isModified('Password')) return;
  const salt = await bcrypt.genSalt(10);
  this.Password = await bcrypt.hash(this.Password, salt);
});

module.exports = mongoose.model('NhanVien', nhanVienSchema);