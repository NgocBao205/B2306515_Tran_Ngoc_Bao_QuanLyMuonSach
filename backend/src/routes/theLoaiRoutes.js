const express = require('express');
const router = express.Router();
const theLoaiController = require('../controllers/theLoaiController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.get('/', theLoaiController.getAllTheLoai);
router.post('/', verifyToken, isStaff, theLoaiController.createTheLoai);
router.put('/:id', verifyToken, isStaff, theLoaiController.updateTheLoai);
router.delete('/:id', verifyToken, isStaff, theLoaiController.deleteTheLoai);

module.exports = router;
