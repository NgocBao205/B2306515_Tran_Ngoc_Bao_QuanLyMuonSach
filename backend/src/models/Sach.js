const mongoose = require('mongoose');

const banSaoSchema = new mongoose.Schema({
  MaBanSao: { type: String, required: true, trim: true }, // VD: S001-01, S001-02
  TinhTrangVatLy: {
    type: String,
    enum: ['Moi', 'Tot', 'RachNhe', 'HuHongNang', 'DaMat'],
    default: 'Moi'
  },
  TrangThaiLuuThong: {
    type: String,
    enum: ['SanSang', 'DaDatCho', 'DangMuon', 'BaoTri', 'NgungLuuThong'],
    default: 'SanSang'
  },
  GhiChuVatLy: { type: String, default: '' }
}, { _id: false });

const sachSchema = new mongoose.Schema({
  MaSach: { type: String, required: true, unique: true, trim: true },
  TenSach: { type: String, required: true, trim: true },
  DonGia: { type: Number, required: true, min: 0 },
  SoQuyen: { type: Number, default: 0, min: 0 },
  SoQuyenKhaDung: { type: Number, default: 0, min: 0 },
  NamXuatBan: { type: Number },
  MaNXB: { type: mongoose.Schema.Types.ObjectId, ref: 'NhaXuatBan', required: true },
  NguonGocTacGia: { type: String, default: '', trim: true },
  TheLoai: { type: mongoose.Schema.Types.ObjectId, ref: 'TheLoai', required: true },
  luotThich: { type: Number, default: 0, min: 0 },
  AnhBia: { type: String, default: '', trim: true },
  MoTa: { type: String, default: '', trim: true },
  BanSao: [banSaoSchema]
}, { timestamps: true });

// Tự động đồng bộ số lượng quyển từ danh sách bản sao vật lý
sachSchema.pre('save', function () {
  const list = this.BanSao || [];
  this.SoQuyen = list.filter(
    (item) => item.TrangThaiLuuThong !== 'NgungLuuThong'
  ).length;

  this.SoQuyenKhaDung = list.filter(
    (item) => item.TrangThaiLuuThong === 'SanSang'
  ).length;
});

module.exports = mongoose.model('Sach', sachSchema);