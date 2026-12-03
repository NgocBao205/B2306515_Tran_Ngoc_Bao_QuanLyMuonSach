const express = require('express');
const Joi = require('joi');
const router = express.Router();
const nhanVienController = require('../controllers/nhanVienController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');

const createStaffSchema = Joi.object({
  HoTenNV: Joi.string().trim().min(2).max(80).required(),
  SoDienThoai: Joi.string().trim().pattern(/^(0[3|5|7|8|9])+([0-9]{8})$/).required(),
  Password: Joi.string().min(6).required(),
  ChucVu: Joi.string().valid('QuanLy', 'ThuThu').optional(),
  DiaChi: Joi.string().trim().max(200).allow('', null).optional()
});

const updateStaffSchema = Joi.object({
  HoTenNV: Joi.string().trim().min(2).max(80).optional(),
  SoDienThoai: Joi.string().trim().pattern(/^(0[3|5|7|8|9])+([0-9]{8})$/).optional(),
  Password: Joi.string().min(6).allow('', null).optional(),
  ChucVu: Joi.string().valid('QuanLy', 'ThuThu').optional(),
  DiaChi: Joi.string().trim().max(200).allow('', null).optional()
});

router.get('/', verifyToken, isAdmin, nhanVienController.getAllNhanVien);
router.post('/', verifyToken, isAdmin, validate(createStaffSchema), nhanVienController.createNhanVien);
router.put('/:id', verifyToken, isAdmin, validate(updateStaffSchema), nhanVienController.updateNhanVien);
router.delete('/:id', verifyToken, isAdmin, nhanVienController.deleteNhanVien);

module.exports = router;
