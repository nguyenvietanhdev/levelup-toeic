/**
 * Dịch máy qua server (dự phòng cuối). Chỗ dễ hỏng: Google ở server hỏng mà không chuyển sang AI;
 * cùng một dòng dịch lại tốn tiền; AI dùng không trần; mã ngôn ngữ lạ lọt vào URL.
 */
jest.mock('../config/openai', () => ({ chatCompletion: jest.fn() }));
const { chatCompletion } = require('../config/openai');
const D = require('../services/dichMay');

const googleOk = (text) => jest.fn().mockResolvedValue({ ok: true, json: async () => [[[text, 'x']], null, 'zh-TW'] });
const googleHong = () => jest.fn().mockResolvedValue({ ok: false, status: 429 });

beforeEach(() => {
    D._datLai();
    chatCompletion.mockReset().mockResolvedValue({ success: true, content: 'em yêu ai' });
});

test('Google từ server dịch được: trả bản dịch, lần sau lấy từ cache', async () => {
    const f = googleOk('em yêu ai');
    const r = await D.dichQuaServer('u1', { q: '你愛著誰', sl: 'auto', tl: 'vi' }, { fetchFn: f });
    expect(r).toMatchObject({ translated: 'em yêu ai', sourceLang: 'zh-TW', nguon: 'google-server' });
    const r2 = await D.dichQuaServer('u2', { q: '你愛著誰', sl: 'auto', tl: 'vi' }, { fetchFn: f });
    expect(r2.tuCache).toBe(true);
    expect(f).toHaveBeenCalledTimes(1);
    expect(chatCompletion).not.toHaveBeenCalled();
});

test('Google ở server cũng hỏng: chuyển sang AI', async () => {
    const r = await D.dichQuaServer('u1', { q: '你愛著誰' }, { fetchFn: googleHong() });
    expect(r).toMatchObject({ translated: 'em yêu ai', nguon: 'ai' });
    expect(chatCompletion.mock.calls[0][0][0].content).toMatch(/Vietnamese/);
});

test('AI có trần lượt mỗi người mỗi ngày; lỗi AI không tính lượt', async () => {
    const f = googleHong();
    chatCompletion.mockResolvedValueOnce({ success: false });
    expect((await D.dichQuaServer('u1', { q: 'câu 0' }, { fetchFn: f })).ma).toBe(503);
    for (let i = 1; i <= D.AI_MOI_NGAY; i += 1) {
        expect((await D.dichQuaServer('u1', { q: `câu ${i}` }, { fetchFn: f })).nguon).toBe('ai');
    }
    expect((await D.dichQuaServer('u1', { q: 'câu thừa' }, { fetchFn: f })).ma).toBe(429);
    expect((await D.dichQuaServer('u2', { q: 'câu thừa' }, { fetchFn: f })).nguon).toBe('ai');
});

test('đầu vào không hợp lệ: rỗng, mã ngôn ngữ lạ', async () => {
    expect((await D.dichQuaServer('u1', { q: ' ' })).ma).toBe(400);
    expect((await D.dichQuaServer('u1', { q: 'hi', tl: 'vi&x=1' })).ma).toBe(400);
});
