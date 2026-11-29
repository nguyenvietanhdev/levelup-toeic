/**
 * Phân tích ngữ pháp kèm nghĩa (thanh tìm kiếm). Chỗ dễ hỏng: câu tiếng Nhật/Hàn phân tích theo
 * tiếng Anh; hỏi AI lại câu đã có; AI trả rác vẫn lưu; hết lượt vẫn gọi AI; gõ tiếng Việt cũng tốn lượt.
 */
jest.mock('../config/openai', () => ({ chatCompletion: jest.fn() }));
jest.mock('../models/PhanTichCau', () => ({ findOneAndUpdate: jest.fn(), updateOne: jest.fn() }));
jest.mock('../models/PhanTichLuot', () => ({ findOneAndUpdate: jest.fn(), updateOne: jest.fn(), findOne: jest.fn() }));
jest.mock('../models/PhatAmTra', () => ({}));
jest.mock('../models/PhanTichLichSu', () => ({ updateOne: jest.fn(), find: jest.fn(), deleteMany: jest.fn() }));
jest.mock('../models/PhatAmLuot', () => ({}));

const { chatCompletion } = require('../config/openai');
const Cache = require('../models/PhanTichCau');
const Luot = require('../models/PhanTichLuot');
const LichSu = require('../models/PhanTichLichSu');
const P = require('../services/phanTichCau');

const lean = (v) => ({ lean: () => Promise.resolve(v) });
const KQ = {
    nghia: 'Bạn đang làm gì vậy?',
    cauTruc: 'Câu hỏi thì hiện tại tiếp diễn: Wh + be + S + V-ing',
    thanhPhan: [{ cum: 'What', vaiTro: 'Từ để hỏi', nghia: 'cái gì' }, { cum: 'are you', vaiTro: 'Trợ động từ + Chủ ngữ', nghia: 'bạn' }, { cum: 'doing', vaiTro: 'Động từ', nghia: 'đang làm' }],
    nguPhap: [{ ten: 'Thì hiện tại tiếp diễn', trich: 'are you doing', congThuc: 'be + V-ing', giaiThich: 'Việc đang diễn ra.' }],
    luuY: ['Câu hỏi đảo be lên trước chủ ngữ.'],
};

beforeEach(() => {
    jest.clearAllMocks();
    Cache.findOneAndUpdate.mockReturnValue(lean(null));
    Cache.updateOne.mockReturnValue(Promise.resolve({}));
    Luot.findOneAndUpdate.mockResolvedValue({ so: 1 });
    Luot.updateOne.mockReturnValue(Promise.resolve({}));
    Luot.findOne.mockReturnValue({ select: () => lean({ so: 1 }) });
    chatCompletion.mockResolvedValue({ success: true, content: JSON.stringify(KQ) });
    LichSu.updateOne.mockResolvedValue({});
    LichSu.find.mockImplementation(() => ({ sort: () => ({ skip: () => ({ select: () => lean([]) }), limit: () => lean([]) }) }));
    LichSu.deleteMany.mockResolvedValue({ deletedCount: 0 });
});

test('câu mới: hỏi AI một lần, lưu kho chung, trả nghĩa + cấu trúc + thành phần + ngữ pháp', async () => {
    const r = await P.phanTich('u1', { text: 'What are you doing?', lang: 'en' });
    expect(r).toMatchObject({ lang: 'en', tuCache: false, conLuot: P.LUOT_MOI_NGAY - 1 });
    expect(r.ketQua.nguPhap[0].ten).toBe('Thì hiện tại tiếp diễn');
    expect(r.ketQua.thanhPhan).toHaveLength(3);
    expect(Cache.updateOne).toHaveBeenCalledWith({ khoa: 'en:what are you doing' }, expect.anything(), { upsert: true });
});

test('câu đã có: dùng lại, không gọi AI, không trừ lượt', async () => {
    Cache.findOneAndUpdate.mockReturnValue(lean({ ketQua: KQ }));
    const r = await P.phanTich('u1', { text: 'what are you doing', lang: 'en' });
    expect(r.tuCache).toBe(true);
    expect(chatCompletion).not.toHaveBeenCalled();
    expect(Luot.findOneAndUpdate).not.toHaveBeenCalled();
});

test('chữ Nhật / Hàn: phân tích theo đúng ngôn ngữ, xin phiên âm từng thành phần', async () => {
    await P.phanTich('u1', { text: '日本語を勉強しています', lang: 'en' });
    const sys = chatCompletion.mock.calls[0][0][0].content;
    expect(sys).toMatch(/Japanese teacher/);
    expect(sys).toMatch(/reading in hiragana/);
    chatCompletion.mockClear();
    const r = await P.phanTich('u1', { text: '한국어를 공부해요', lang: 'en' });
    expect(r.lang).toBe('ko');
    expect(chatCompletion.mock.calls[0][0][0].content).toMatch(/Revised Romanization/);
});

test('gõ tiếng Việt / rỗng / quá dài: báo lỗi, không tốn lượt', async () => {
    expect((await P.phanTich('u1', { text: 'bạn đang làm gì' })).ma).toBe(400);
    expect((await P.phanTich('u1', { text: '  ' })).ma).toBe(400);
    expect((await P.phanTich('u1', { text: 'a'.repeat(P.TOI_DA_KY_TU + 5) })).ma).toBe(400);
    expect(chatCompletion).not.toHaveBeenCalled();
});

test('hết lượt: 429, không gọi AI; AI trả rác: trả lượt, không lưu', async () => {
    Luot.findOneAndUpdate.mockResolvedValueOnce(null);
    expect((await P.phanTich('u1', { text: 'hello' })).ma).toBe(429);
    expect(chatCompletion).not.toHaveBeenCalled();
    chatCompletion.mockResolvedValue({ success: true, content: 'rác' });
    expect((await P.phanTich('u1', { text: 'hello' })).ma).toBe(503);
    expect(Luot.updateOne).toHaveBeenCalled();
    expect(Cache.updateOne).not.toHaveBeenCalled();
});

test('làm sạch: thiếu nghĩa thì bỏ; cắt danh sách; bỏ mục rỗng', () => {
    expect(P.chuanHoaKetQua({ cauTruc: 'x' })).toBeNull();
    const r = P.chuanHoaKetQua({ nghia: 'n', thanhPhan: [{ cum: '' }, ...Array.from({ length: 30 }, (_, i) => ({ cum: `w${i}`, nghia: 'x' }))], nguPhap: [{ ten: 'a' }], luuY: ['', 'm'] });
    expect(r.thanhPhan).toHaveLength(16);
    expect(r.nguPhap).toEqual([]);
    expect(r.luuY).toEqual(['m']);
});

describe('lịch sử phân tích theo tài khoản', () => {
    test('phân tích (mới hoặc từ kho chung) đều ghi vào lịch sử của người dùng kèm nghĩa ngắn', async () => {
        await P.phanTich('u1', { text: 'What are you doing?', lang: 'en' });
        expect(LichSu.updateOne).toHaveBeenCalledWith(
            { userId: 'u1', khoa: 'en:what are you doing' },
            { $set: { lang: 'en', text: 'What are you doing?', nghia: 'Bạn đang làm gì vậy?' } },
            { upsert: true },
        );
        LichSu.updateOne.mockClear();
        Cache.findOneAndUpdate.mockReturnValue(lean({ ketQua: KQ }));
        await P.phanTich('u2', { text: 'what are you doing', lang: 'en' });
        expect(LichSu.updateOne.mock.calls[0][0]).toEqual({ userId: 'u2', khoa: 'en:what are you doing' });
    });
    test('quá trần thì xoá các câu cũ nhất', async () => {
        LichSu.find.mockImplementation(() => ({ sort: () => ({ skip: (n) => { expect(n).toBe(P.TOI_DA_LICH_SU); return { select: () => lean([{ _id: 'cu1' }]) }; } }) }));
        await P.phanTich('u1', { text: 'hello', lang: 'en' });
        expect(LichSu.deleteMany).toHaveBeenCalledWith({ _id: { $in: ['cu1'] } });
    });
    test('lỗi ghi lịch sử không làm hỏng kết quả phân tích', async () => {
        LichSu.updateOne.mockRejectedValue(new Error('DB lỗi'));
        const r = await P.phanTich('u1', { text: 'hello', lang: 'en' });
        expect(r.ketQua.nghia).toBe('Bạn đang làm gì vậy?');
    });
    test('đọc lịch sử: mới nhất trước, tối đa vài câu; xoá một câu / toàn bộ chỉ trong tài khoản đó', async () => {
        const d = { _id: 'x1', text: 'hello', lang: 'en', nghia: 'xin chào', updatedAt: new Date(0) };
        LichSu.find.mockImplementation((loc) => { expect(loc).toEqual({ userId: 'u1' }); return { sort: (s) => { expect(s).toEqual({ updatedAt: -1 }); return { limit: (n) => { expect(n).toBe(P.HIEN_LICH_SU); return lean([d]); } }; } }; });
        expect(await P.lichSu('u1')).toEqual([{ id: 'x1', text: 'hello', lang: 'en', nghia: 'xin chào', luc: d.updatedAt }]);
        await P.xoaLichSu('u1', 'x1');
        expect(LichSu.deleteMany).toHaveBeenCalledWith({ userId: 'u1', _id: 'x1' });
        await P.xoaLichSu('u1');
        expect(LichSu.deleteMany).toHaveBeenLastCalledWith({ userId: 'u1' });
    });
});

