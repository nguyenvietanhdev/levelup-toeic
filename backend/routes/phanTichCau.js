// ===================================
// PHÂN TÍCH NGỮ PHÁP KÈM NGHĨA — dòng gợi ý đầu thanh tìm kiếm (mọi ngôn ngữ trong sổ)
// ===================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const mongoose = require('mongoose');
const { phanTich, lichSu, xoaLichSu } = require('../services/phanTichCau');

router.use(protect);

/** Các câu đã phân tích gần đây (thanh tìm kiếm khi chưa gõ gì). Không gọi AI. */
router.get('/lich-su', async (req, res, next) => {
    try { res.json({ success: true, data: await lichSu(req.user.id) }); } catch (err) { next(err); }
});

/** Xoá toàn bộ lịch sử phân tích của mình. */
router.delete('/lich-su', async (req, res, next) => {
    try { res.json({ success: true, data: await xoaLichSu(req.user.id) }); } catch (err) { next(err); }
});

/** Xoá một câu khỏi lịch sử. */
router.delete('/lich-su/:id', async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: 'Mã không hợp lệ.' });
        res.json({ success: true, data: await xoaLichSu(req.user.id, req.params.id) });
    } catch (err) { next(err); }
});

/** Phân tích một từ / cụm / câu: dùng kết quả đã lưu nếu có, không thì hỏi AI (tính một lượt). */
router.post('/', async (req, res, next) => {
    try {
        const r = await phanTich(req.user.id, { text: req.body?.text, lang: req.body?.lang });
        if (r.loi) return res.status(r.ma || 400).json({ success: false, message: r.loi });
        res.json({ success: true, data: r });
    } catch (err) { next(err); }
});

module.exports = router;
