const express = require('express');
const Joi = require('joi');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { message: 'Quá nhiều yêu cầu xác thực, vui lòng thử lại sau 15 phút.' }
});

const profileSchema = Joi.object({
  HoLot: Joi.string().trim().min(2).max(50).optional(),
  Ten: Joi.string().trim().min(1).max(30).optional(),
  Phai: Joi.string().valid('Nam', 'Nữ', 'Khác').optional(),
  NgaySinh: Joi.date().max('now').allow(null, '').optional(),
  DiaChi: Joi.string().trim().max(200).allow('', null).optional(),
  currentPassword: Joi.string().allow('', null).optional(),
  newPassword: Joi.string().min(8).allow('', null).optional()
});

router.post('/docgia/register', authLimiter, authController.registerDocGia);
router.post('/docgia/login', authLimiter, authController.loginDocGia);
router.post('/nhanvien/login', authLimiter, authController.loginNhanVien);
router.get('/me', verifyToken, authController.getMe);
router.put('/profile', verifyToken, validate(profileSchema), authController.updateProfile);

module.exports = router;
