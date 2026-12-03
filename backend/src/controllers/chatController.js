// Proxy chuyển tiếp yêu cầu chat sang Python AI Service (port 8000)
exports.chatWithAI = async (req, res) => {
  try {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000/chat';
    const authHeader = req.headers.authorization || '';
    const token = req.user && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    const response = await fetch(aiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: req.body.message || '',
        history: req.body.history || [],
        userId: req.user?.id || null,
        token
      })
    });

    if (!response.ok) {
      return res.status(502).json({
        reply: 'Dịch vụ Trợ lý AI hiện không phản hồi. Vui lòng thử lại sau.',
        books: [],
        borrowAction: { shouldBorrow: false, bookId: null, bookTitle: null }
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(502).json({
      reply: 'Không thể kết nối tới Trợ lý AI (port 8000).',
      books: [],
      borrowAction: { shouldBorrow: false, bookId: null, bookTitle: null }
    });
  }
};
