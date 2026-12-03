const express = require('express');
const Joi = require('joi');
const router = express.Router();
const sachController = require('../controllers/sachController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');

const bookSchema = Joi.object({
  TenSach: Joi.string().trim().min(1).max(200).required(),
  DonGia: Joi.number().min(0).required(),
  SoQuyen: Joi.number().integer().min(0).optional(),
  NamXuatBan: Joi.number().integer().min(1900).max(2100).allow(null, '').optional(),
  AnhBia: Joi.string().uri().allow('', null).optional()
});

const updateBookSchema = Joi.object({
  TenSach: Joi.string().trim().min(1).max(200).optional(),
  DonGia: Joi.number().min(0).optional(),
  SoQuyen: Joi.number().integer().min(0).optional(),
  NamXuatBan: Joi.number().integer().min(1900).max(2100).allow(null, '').optional(),
  AnhBia: Joi.string().uri().allow('', null).optional()
});

router.get('/', sachController.getAllSach);
router.get('/:id', sachController.getSachById);
router.post('/', verifyToken, isStaff, validate(bookSchema), sachController.createSach);
router.put('/:id', verifyToken, isStaff, validate(updateBookSchema), sachController.updateSach);
router.delete('/:id', verifyToken, isStaff, sachController.deleteSach);

router.post('/:id/bansao', verifyToken, isStaff, sachController.addBanSao);
router.put('/:id/bansao/:maBanSao', verifyToken, isStaff, sachController.updateBanSao);

module.exports = router;
