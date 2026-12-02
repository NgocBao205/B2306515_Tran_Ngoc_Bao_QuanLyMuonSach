const cron = require('node-cron');
const TheoDoiMuonSach = require('../models/TheoDoiMuonSach');
const Sach = require('../models/Sach');
const DocGia = require('../models/DocGia');

const khoiTaoCronJobs = () => {
  // Chạy mỗi ngày lúc 00:05 sáng
  cron.schedule('5 0 * * *', async () => {
    try {
      const hienTai = new Date();

      // 1. Quét các phiếu đang mượn nhưng đã quá hạn trả
      const phieuQuaHan = await TheoDoiMuonSach.find({
        TrangThai: 'DangMuon',
        HanTra: { $lt: hienTai }
      });

      for (const phieu of phieuQuaHan) {
        phieu.TrangThai = 'QuaHan';
        phieu.SuCo.LoaiSuCo = 'QuaHan';
        phieu.SuCo.MoTa = 'Hệ thống tự động ghi nhận quá hạn trả sách.';
        await phieu.save();

        await DocGia.findByIdAndUpdate(phieu.MaDocGia, {
          TrangThaiTaiKhoan: 'BiKhoa'
        });
      }

      // 2. Quét các phiếu đã duyệt nhưng độc giả không đến nhận sách đúng hạn
      const phieuQuaHanLay = await TheoDoiMuonSach.find({
        TrangThai: 'DaDuyet',
        HanLaySach: { $lt: hienTai }
      });

      for (const phieu of phieuQuaHanLay) {
        phieu.TrangThai = 'DaHuy';
        await phieu.save();

        const sach = await Sach.findById(phieu.MaSach);
        if (sach && phieu.MaBanSao) {
          const banSao = sach.BanSao.find((bs) => bs.MaBanSao === phieu.MaBanSao);
          if (banSao) {
            banSao.TrangThaiLuuThong = 'SanSang';
            await sach.save();
          }
        }

        await DocGia.findOneAndUpdate(
          { _id: phieu.MaDocGia, SoSachDangMuon: { $gt: 0 } },
          { $inc: { SoSachDangMuon: -1 } }
        );
      }
    } catch (error) {
      console.error('Lỗi cronJob:', error.message);
    }
  });
};

module.exports = khoiTaoCronJobs;
