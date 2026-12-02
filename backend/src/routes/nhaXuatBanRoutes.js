const express = require('express');
const router = express.Router();
const nhaXuatBanController = require('../controllers/nhaXuatBanController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.get('/', nhaXuatBanController.getAllNXB);
router.post('/', verifyToken, isStaff, nhaXuatBanController.createNXB);
router.put('/:id', verifyToken, isStaff, nhaXuatBanController.updateNXB);
router.delete('/:id', verifyToken, isStaff, nhaXuatBanController.deleteNXB);

module.exports = router;
