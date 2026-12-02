const express = require('express');
const router = express.Router();
const thongKeController = require('../controllers/thongKeController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.get('/tong-quan', verifyToken, isStaff, thongKeController.getTongQuan);

module.exports = router;
