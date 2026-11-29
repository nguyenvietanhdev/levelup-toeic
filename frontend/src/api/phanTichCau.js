import { Http } from './http.js';

/** Phân tích ngữ pháp kèm nghĩa (dòng đầu thanh tìm kiếm). */
function unwrap(res) {
    if (res && res.success === false) {
        throw new Error(res.error || res.message || 'Không thực hiện được');
    }
    // HAI lớp `.data` như mọi API khác: Http bọc { success, data: <phản hồi server> }.
    const inner = res?.data;
    if (inner && typeof inner === 'object' && 'success' in inner) {
        if (inner.success === false) throw new Error(inner.message || 'Không thực hiện được');
        return inner.data ?? null;
    }
    return inner ?? res;
}

export const PhanTichAPI = {
    /** `{ lang, tenNgonNgu, text, ketQua: { nghia, cauTruc, thanhPhan, nguPhap, luuY }, tuCache, conLuot }`. */
    async phanTich(text, lang) {
        return unwrap(await Http.post('/phan-tich-cau', { text, lang }));
    },
    /** Các câu đã phân tích gần đây: `[{ id, text, lang, nghia, luc }]`. Không gọi AI. */
    async lichSu() {
        return unwrap(await Http.get('/phan-tich-cau/lich-su'));
    },
    /** Xoá một câu khỏi lịch sử (`id`) hoặc toàn bộ (không truyền). */
    async xoaLichSu(id) {
        return unwrap(await Http.delete(id ? `/phan-tich-cau/lich-su/${encodeURIComponent(id)}` : '/phan-tich-cau/lich-su'));
    },
};
