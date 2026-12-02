const express = require('express');
const router = express.Router();
const nhanVienController = require('../controllers/nhanVienController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, isAdmin, nhanVienController.getAllNhanVien);
router.post('/', verifyToken, isAdmin, nhanVienController.createNhanVien);
router.put('/:id', verifyToken, isAdmin, nhanVienController.updateNhanVien);
router.delete('/:id', verifyToken, isAdmin, nhanVienController.deleteNhanVien);

module.exports = router;
