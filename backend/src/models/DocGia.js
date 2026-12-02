const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const docGiaSchema = new mongoose.Schema({
  MaDocGia: { type: String, required: true, unique: true, trim: true },
  HoLot: { type: String, required: true, trim: true },
  Ten: { type: String, required: true, trim: true },
  NgaySinh: { type: Date },
  Phai: { type: String, enum: ['Nam', 'Nữ', 'Khác'], default: 'Nam' },
  DiaChi: { type: String, default: '', trim: true },
  DienThoai: { type: String, required: true, unique: true, trim: true },
  Password: { type: String, required: true, select: false },
  TrangThaiTaiKhoan: {
    type: String,
    enum: ['HoatDong', 'CanhBao', 'BiKhoa'],
    default: 'HoatDong'
  },
  SoSachDangMuon: { type: Number, default: 0, min: 0 },
  TongNoPhat: { type: Number, default: 0, min: 0 },
  sachYeuThich: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sach' }]
}, { timestamps: true });

// Tự động mã hóa mật khẩu trước khi lưu
docGiaSchema.pre('save', async function () {
  if (!this.isModified('Password')) return;
  const salt = await bcrypt.genSalt(10);
  this.Password = await bcrypt.hash(this.Password, salt);
});

module.exports = mongoose.model('DocGia', docGiaSchema);