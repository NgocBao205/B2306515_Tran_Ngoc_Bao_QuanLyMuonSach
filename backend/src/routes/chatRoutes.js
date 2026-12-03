const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { optionalVerifyToken } = require('../middlewares/authMiddleware');

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { reply: 'Bạn đã gửi quá nhiều tin nhắn, vui lòng thử lại sau 15 phút.', books: [] }
});

router.post('/', chatLimiter, optionalVerifyToken, chatController.chatWithAI);

module.exports = router;
