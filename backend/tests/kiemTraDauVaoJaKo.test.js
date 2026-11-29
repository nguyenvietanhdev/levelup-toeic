/** Bộ đề test đầu vào tiếng Nhật / Hàn: câu tự gõ trỏ đúng kho Phản xạ, trắc nghiệm hợp lệ, đủ 15 câu. */
const { BO_DE } = require('../services/kiemTraDauVao');
const { THEO_ID } = require('../services/phanXaKho');
const { KHUNG_JA, KHUNG_KO } = require('../services/phanXaKho');
const { coChuViet } = require('../config/ngonNgu');

describe.each([['ja', KHUNG_JA], ['ko', KHUNG_KO]])('bộ đề %s', (ma, khung) => {
    const bo = BO_DE[ma];
    test('15 câu: 4 khung × (chọn, gõ, nói) + 3 câu nghe; kỹ năng Nghe/Nói mang tiền tố mã', () => {
        expect(bo.keHoach).toHaveLength(15);
        expect(bo.kyNghe).toBe(`${ma}-nghe`);
        expect(bo.kyNoi).toBe(`${ma}-noi`);
        expect(new Set(bo.keHoach.map((k) => k.kyNang))).toEqual(new Set([...khung.map((k) => k.key), `${ma}-nghe`]));
    });
    test('câu tự gõ/nói trỏ đúng câu trong kho Phản xạ của ngôn ngữ đó', () => {
        for (const k of khung) {
            for (const muc of [1, 2]) {
                for (const id of bo.cauTheoMuc[k.key][muc]) {
                    expect([id, THEO_ID.get(id)?.lang, THEO_ID.get(id)?.khung]).toEqual([id, ma, k.key]);
                }
            }
        }
    });
    test('trắc nghiệm và câu nghe: 4 lựa chọn khác nhau, id không trùng, câu nghe viết đúng hệ chữ', () => {
        const ids = new Set();
        const tatCa = [...Object.values(bo.tracNghiem).flatMap((m) => [...m[1], ...m[2]]), ...bo.nghe[1], ...bo.nghe[2]];
        for (const q of tatCa) {
            expect(ids.has(q.id)).toBe(false);
            ids.add(q.id);
            expect(new Set(q.lua).size).toBe(4);
            if (q.doc) expect([q.id, coChuViet(q.doc, ma)]).toEqual([q.id, true]);
        }
        for (const k of khung) expect(bo.tracNghiem[k.key][1].length + bo.tracNghiem[k.key][2].length).toBe(4);
    });
});
