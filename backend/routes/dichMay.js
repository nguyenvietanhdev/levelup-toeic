// ===================================
// DỊCH MÁY QUA SERVER — dự phòng khi Google và MyMemory ở trình duyệt đều hỏng (lib/dichMay.js)
// ===================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { dichQuaServer } = require('../services/dichMay');

router.use(protect);

router.post('/', async (req, res, next) => {
    try {
        const r = await dichQuaServer(req.user.id, { q: req.body?.q, sl: req.body?.sl, tl: req.body?.tl });
        if (r.loi) return res.status(r.ma || 400).json({ success: false, message: r.loi });
        res.json({ success: true, data: r });
    } catch (err) { next(err); }
});

module.exports = router;
