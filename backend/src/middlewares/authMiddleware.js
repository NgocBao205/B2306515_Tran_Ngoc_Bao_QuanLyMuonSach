const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, userType: 'DocGia' | 'NhanVien' }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
  }
};

const isStaff = (req, res, next) => {
  if (!req.user || req.user.userType !== 'NhanVien') {
    return res.status(403).json({ message: 'Chỉ nhân viên thư viện mới có quyền thực hiện.' });
  }
  if (!['ThuThu', 'QuanLy'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Không đủ quyền truy cập.' });
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (!req.user || req.user.userType !== 'NhanVien' || req.user.role !== 'QuanLy') {
    return res.status(403).json({ message: 'Chỉ Quản lý mới có quyền thực hiện thao tác này.' });
  }
  next();
};

const optionalVerifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
};

module.exports = { verifyToken, isStaff, isAdmin, optionalVerifyToken };
