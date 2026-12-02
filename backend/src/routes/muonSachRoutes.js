const express = require('express');
const router = express.Router();
const muonSachController = require('../controllers/muonSachController');
const { verifyToken, isStaff } = require('../middlewares/authMiddleware');

router.post('/dang-ky', verifyToken, muonSachController.dangKyMuon);
router.post('/muon-truc-tiep', verifyToken, isStaff, muonSachController.muonTrucTiep);
router.get('/cua-toi', verifyToken, muonSachController.getPhieuCuaToi);
router.get('/', verifyToken, isStaff, muonSachController.getAllPhieuMuon);

router.put('/:id/duyet', verifyToken, isStaff, muonSachController.duyetPhieu);
router.put('/:id/tuchoi', verifyToken, isStaff, muonSachController.tuChoiPhieu);
router.put('/:id/huy', verifyToken, muonSachController.huyPhieu);
router.put('/:id/giao-sach', verifyToken, isStaff, muonSachController.giaoSach);
router.put('/:id/gia-han', verifyToken, muonSachController.giaHanSach);
router.put('/:id/tra-sach', verifyToken, isStaff, muonSachController.traSach);
router.post('/:id/bao-mat', verifyToken, muonSachController.baoMatSach);
router.put('/:id/thanh-toan-phat', verifyToken, isStaff, muonSachController.thanhToanPhat);

module.exports = router;
