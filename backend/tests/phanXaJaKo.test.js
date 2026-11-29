/** Kho Phản xạ câu tiếng Nhật / Hàn: đúng định dạng, đúng hệ chữ, có phiên âm, chấm được cách nói khác. */
const { KHUNG_JA, QUY_TAC_JA } = require('../services/phanXaKhoJa');
const { KHUNG_KO, QUY_TAC_KO } = require('../services/phanXaKhoKo');
const { TAT_CA, QUY_TAC } = require('../services/phanXaKho');
const { coChuViet } = require('../config/ngonNgu');

describe.each([['ja', KHUNG_JA, QUY_TAC_JA], ['ko', KHUNG_KO, QUY_TAC_KO]])('kho %s', (ma, khung, quyTac) => {
    test('4 khung × 12 câu; id duy nhất có tiền tố mã; câu đúng hệ chữ, có phiên âm và nghĩa Việt', () => {
        expect(khung).toHaveLength(4);
        const ids = new Set();
        for (const k of khung) {
            expect(k.key.startsWith(`${ma}-`)).toBe(true);
            expect(k.cau).toHaveLength(12);
            for (const c of k.cau) {
                expect(c.id.startsWith(`${ma}-`)).toBe(true);
                expect(ids.has(c.id)).toBe(false);
                ids.add(c.id);
                expect([c.id, coChuViet(c.en, ma)]).toEqual([c.id, true]);
                for (const x of c.chap) expect([c.id, x, coChuViet(x, ma)]).toEqual([c.id, x, true]);
                expect(c.vi && c.py).toBeTruthy();
            }
        }
    });
    test('mỗi khung có thẻ quy tắc (3 ý, ví dụ sai/đúng) và được đăng ký chung', () => {
        for (const k of khung) {
            expect(quyTac[k.key].y.length).toBeGreaterThanOrEqual(3);
            expect(quyTac[k.key].vd.length).toBeGreaterThanOrEqual(3);
            expect(QUY_TAC[k.key]).toBe(quyTac[k.key]);
        }
        expect(TAT_CA.filter((c) => c.lang === ma)).toHaveLength(48);
    });
});

describe('hồ sơ kỹ năng có các khung Nhật/Hàn', () => {
    test('kỹ năng ja/ko gồm 4 khung + Nghe + Nói', () => {
        const { TEN_KY_NANG } = require('../services/hoSoHoc');
        for (const k of [...KHUNG_JA, ...KHUNG_KO]) expect(TEN_KY_NANG.get(k.key)).toBe(k.ten);
        expect(TEN_KY_NANG.get('ja-nghe')).toBeTruthy();
    });
});
