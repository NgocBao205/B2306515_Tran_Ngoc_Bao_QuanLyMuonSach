const express = require('express');
const router = express.Router();
const sachController = require('../controllers/sachController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.get('/', sachController.getAllSach);
router.get('/:id', sachController.getSachById);
router.post('/', verifyToken, isStaff, sachController.createSach);
router.put('/:id', verifyToken, isStaff, sachController.updateSach);
router.delete('/:id', verifyToken, isStaff, sachController.deleteSach);

router.post('/:id/bansao', verifyToken, isStaff, sachController.addBanSao);
router.put('/:id/bansao/:maBanSao', verifyToken, isStaff, sachController.updateBanSao);

module.exports = router;
