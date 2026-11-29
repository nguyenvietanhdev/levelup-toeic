const mongoose = require('mongoose');

/**
 * Kết quả Phân tích ngữ pháp kèm nghĩa (thanh tìm kiếm) đã hỏi AI, dùng lại cho mọi người: cùng một câu cùng ngôn ngữ thì phân tích
 * không đổi — hỏi lại là trả tiền cho cùng một câu mãi. `khoa` = mã ngôn ngữ + câu đã chuẩn hoá.
 */
const phanTichCauSchema = new mongoose.Schema(
    {
        khoa: { type: String, required: true },
        lang: { type: String, required: true },
        text: { type: String, required: true },
        ketQua: { type: mongoose.Schema.Types.Mixed, required: true },
        luotXem: { type: Number, default: 1 },
    },
    { timestamps: true, collection: 'phan_tich_cau' },
);

phanTichCauSchema.index({ khoa: 1 }, { unique: true });

module.exports = mongoose.model('PhanTichCau', phanTichCauSchema);
