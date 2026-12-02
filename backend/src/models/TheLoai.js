const mongoose = require('mongoose');

const theLoaiSchema = new mongoose.Schema(
  {
    MaTheLoai: { type: String, required: true, unique: true, trim: true },
    TenTheLoai: { type: String, required: true, unique: true, trim: true },
    MoTa: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('TheLoai', theLoaiSchema);
