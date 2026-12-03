require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./src/config/db');
const khoiTaoCronJobs = require('./src/jobs/cronJobs');

const authRoutes = require('./src/routes/authRoutes');
const nhaXuatBanRoutes = require('./src/routes/nhaXuatBanRoutes');
const theLoaiRoutes = require('./src/routes/theLoaiRoutes');
const sachRoutes = require('./src/routes/sachRoutes');
const docGiaRoutes = require('./src/routes/docGiaRoutes');
const nhanVienRoutes = require('./src/routes/nhanVienRoutes');
const muonSachRoutes = require('./src/routes/muonSachRoutes');
const thongKeRoutes = require('./src/routes/thongKeRoutes');
const chatRoutes = require('./src/routes/chatRoutes');

const app = express();
connectDB();
khoiTaoCronJobs();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Hệ thống Đăng ký Mượn Sách Online đang hoạt động!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/nhaxuatban', nhaXuatBanRoutes);
app.use('/api/theloai', theLoaiRoutes);
app.use('/api/sach', sachRoutes);
app.use('/api/docgia', docGiaRoutes);
app.use('/api/nhanvien', nhanVienRoutes);
app.use('/api/muonsach', muonSachRoutes);
app.use('/api/thong-ke', thongKeRoutes);
app.use('/api/chat', chatRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
