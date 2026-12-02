const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.post('/docgia/register', authController.registerDocGia);
router.post('/docgia/login', authController.loginDocGia);
router.post('/nhanvien/login', authController.loginNhanVien);
router.get('/me', verifyToken, authController.getMe);
router.put('/profile', verifyToken, authController.updateProfile);

module.exports = router;
