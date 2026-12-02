const Sach = require('../models/Sach');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');

// GET /api/thong-ke/tong-quan
exports.getTongQuan = async (req, res) => {
  try {
    const [totalBooks, statusCounts, overdueBorrows] = await Promise.all([
      Sach.countDocuments(),
      TheoDoiMuonSach.aggregate([
        { $group: { _id: '$TrangThai', count: { $sum: 1 } } }
      ]),
      TheoDoiMuonSach.find({ TrangThai: 'QuaHan' })
        .populate('MaDocGia', 'MaDocGia HoLot Ten DienThoai')
        .populate('MaSach', 'MaSach TenSach')
        .sort({ HanTra: 1 })
        .limit(20)
    ]);

    const counts = {};
    for (const item of statusCounts) {
      counts[item._id] = item.count;
    }

    res.json({
      totalBooks,
      counts: {
        ChoDuyet: counts.ChoDuyet || 0,
        DaDuyet: counts.DaDuyet || 0,
        DangMuon: counts.DangMuon || 0,
        QuaHan: counts.QuaHan || 0
      },
      overdueBorrows
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy thống kê tổng quan.', error: error.message });
  }
};
