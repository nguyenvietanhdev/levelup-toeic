// ===================================
// PHÂN TÍCH NGỮ PHÁP KÈM NGHĨA — dòng gợi ý đầu thanh tìm kiếm (mọi ngôn ngữ trong sổ)
// ===================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { phanTich } = require('../services/phanTichCau');

router.use(protect);

/** Phân tích một từ / cụm / câu: dùng kết quả đã lưu nếu có, không thì hỏi AI (tính một lượt). */
router.post('/', async (req, res, next) => {
    try {
        const r = await phanTich(req.user.id, { text: req.body?.text, lang: req.body?.lang });
        if (r.loi) return res.status(r.ma || 400).json({ success: false, message: r.loi });
        res.json({ success: true, data: r });
    } catch (err) { next(err); }
});

module.exports = router;
