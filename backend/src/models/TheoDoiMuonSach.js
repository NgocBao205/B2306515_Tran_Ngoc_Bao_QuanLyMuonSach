const mongoose = require('mongoose');

const theoDoiMuonSachSchema = new mongoose.Schema({
  MaDocGia: { type: mongoose.Schema.Types.ObjectId, ref: 'DocGia', required: true },
  MaSach: { type: mongoose.Schema.Types.ObjectId, ref: 'Sach', required: true },
  MaBanSao: { type: String, default: null },
  MSNV: { type: mongoose.Schema.Types.ObjectId, ref: 'NhanVien', default: null },

  TrangThai: {
    type: String,
    enum: [
      'ChoDuyet',
      'DaDuyet',
      'DangMuon',
      'QuaHan',
      'DaTra',
      'TraTre',
      'HuHong',
      'MatSach',
      'TuChoi',
      'DaHuy'
    ],
    default: 'ChoDuyet'
  },

  NgayDangKy: { type: Date, default: Date.now },
  HanLaySach: { type: Date, default: null },
  NgayMuon: { type: Date, default: null },
  HanTra: { type: Date, default: null },
  NgayTra: { type: Date, default: null },

  SoLanGiaHan: { type: Number, default: 0, max: 2 },
  LichSuGiaHan: [{
    NgayGiaHan: { type: Date, default: Date.now },
    HanTraCu: Date,
    HanTraMoi: Date
  }],

  SuCo: {
    LoaiSuCo: {
      type: String,
      enum: ['KhongCo', 'QuaHan', 'RachNhe', 'HuHongNang', 'MatSach', 'QuaHanVaHuHong'],
      default: 'KhongCo'
    },
    MoTa: { type: String, default: '' },
    TienPhat: { type: Number, default: 0, min: 0 },
    DaThanhToanPhat: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('TheoDoiMuonSach', theoDoiMuonSachSchema);