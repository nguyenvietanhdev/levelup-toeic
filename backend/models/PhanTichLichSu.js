const mongoose = require('mongoose');

/**
 * Lịch sử Phân tích ngữ pháp kèm nghĩa của từng người (thanh tìm kiếm: bấm vào khi chưa gõ thì
 * hiện các câu đã phân tích). Chỉ lưu câu + nghĩa ngắn để hiển thị; nội dung phân tích đầy đủ nằm
 * ở kho chung PhanTichCau (`khoa`), mở lại không tốn lượt AI. Mỗi người giữ tối đa vài chục câu.
 */
const phanTichLichSuSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        khoa: { type: String, required: true },
        lang: { type: String, required: true },
        text: { type: String, required: true },
        nghia: { type: String, default: '' },
    },
    { timestamps: true, collection: 'phan_tich_lich_su' },
);

phanTichLichSuSchema.index({ userId: 1, khoa: 1 }, { unique: true });
phanTichLichSuSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('PhanTichLichSu', phanTichLichSuSchema);
