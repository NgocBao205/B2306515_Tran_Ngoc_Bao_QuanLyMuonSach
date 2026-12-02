const express = require('express');
const router = express.Router();
const docGiaController = require('../controllers/docGiaController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.get('/yeu-thich', verifyToken, docGiaController.getSachYeuThich);
router.post('/yeu-thich/:sachId', verifyToken, docGiaController.toggleYeuThich);

router.get('/', verifyToken, isStaff, docGiaController.getAllDocGia);
router.get('/:id', verifyToken, isStaff, docGiaController.getDocGiaById);
router.put('/:id/trang-thai', verifyToken, isStaff, docGiaController.updateTrangThaiDocGia);

module.exports = router;
