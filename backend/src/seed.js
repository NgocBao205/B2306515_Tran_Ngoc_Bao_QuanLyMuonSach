require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const NhanVien = require('./models/NhanVien');
const DocGia = require('./models/DocGia');
const NhaXuatBan = require('./models/NhaXuatBan');
const Sach = require('./models/Sach');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      NhanVien.deleteMany({}),
      DocGia.deleteMany({}),
      NhaXuatBan.deleteMany({}),
      Sach.deleteMany({})
    ]);

    await NhanVien.create({
      MSNV: 'NV001',
      HoTenNV: 'Nguyễn Quản Lý',
      Password: '123456',
      ChucVu: 'QuanLy',
      DiaChi: 'Quận Ninh Kiều, Cần Thơ',
      SoDienThoai: '0901000001'
    });

    await DocGia.create({
      MaDocGia: 'DG001',
      HoLot: 'Trần Văn',
      Ten: 'An',
      NgaySinh: new Date('2003-05-15'),
      Phai: 'Nam',
      DiaChi: 'Đường 3/2, Cần Thơ',
      DienThoai: '0912000001',
      Password: '123456'
    });

    const nxb = await NhaXuatBan.create({
      MaNXB: 'NXB001',
      TenNXB: 'Nhà Xuất Bản Trẻ',
      DiaChi: '161B Lý Chính Thắng, TP.HCM'
    });

    await Sach.create({
      MaSach: 'S001',
      TenSach: 'Lập Trình Fullstack Với MEVN',
      DonGia: 150000,
      NamXuatBan: 2025,
      MaNXB: nxb._id,
      NguonGocTacGia: 'Lê Minh Tuấn',
      BanSao: [
        { MaBanSao: 'S001-01', TinhTrangVatLy: 'Moi', TrangThaiLuuThong: 'SanSang' },
        { MaBanSao: 'S001-02', TinhTrangVatLy: 'Tot', TrangThaiLuuThong: 'SanSang' },
        { MaBanSao: 'S001-03', TinhTrangVatLy: 'Moi', TrangThaiLuuThong: 'SanSang' }
      ]
    });

    console.log('Khởi tạo dữ liệu mẫu thành công!');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi nạp dữ liệu mẫu:', error);
    process.exit(1);
  }
};

seedData();