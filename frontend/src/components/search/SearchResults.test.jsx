/**
 * Thanh tìm kiếm: dòng "Phân tích ngữ pháp kèm nghĩa" LUÔN đứng đầu khi đang gõ (kể cả khi không
 * có từ nào khớp), kết quả từ vựng vẫn hiện bên dưới như cũ; bấm vào thì mở bảng phân tích.
 */
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';

const api = vi.hoisted(() => ({ search: vi.fn() }));
const pt = vi.hoisted(() => ({ phanTich: vi.fn(), lichSu: vi.fn(), xoaLichSu: vi.fn() }));
const loa = vi.hoisted(() => ({ speakWord: vi.fn() }));
const nguPhap = vi.hoisted(() => ({ moNguPhap: vi.fn() }));
vi.mock('@api/vocabulary.js', () => ({ VocabularyAPI: api, getVocabLang: () => 'en' }));
vi.mock('@api/favorites.js', () => ({ FavoritesAPI: { list: async () => ({ success: true, data: [] }), add: vi.fn(), remove: vi.fn() } }));
vi.mock('@api/phanTichCau.js', () => ({ PhanTichAPI: pt }));
vi.mock('@game/gameLogic.js', () => ({ GameLogic: loa }));
vi.mock('@lib/nguPhapLienKet.js', () => nguPhap);
vi.mock('@ui/Modal.jsx', () => ({ Modal: { show: vi.fn(), close: vi.fn() } }));
vi.mock('@components/vocab/topic/topicSelector.js', () => ({ TopicSelector: { getCurrentTopic: () => ({ name: 'TOEIC' }) } }));
vi.mock('@lib/utils.js', () => ({ Utils: { debounce: (fn) => fn } }));

import SearchResults from './SearchResults.jsx';

const KQ = {
    lang: 'en', tenNgonNgu: 'Tiếng Anh', text: 'What are you doing?', conLuot: 29,
    ketQua: {
        nghia: 'Bạn đang làm gì vậy?',
        cauTruc: 'Câu hỏi thì hiện tại tiếp diễn',
        thanhPhan: [{ cum: 'are you', vaiTro: 'Trợ động từ + Chủ ngữ', nghia: 'bạn' }],
        nguPhap: [{ ten: 'Thì hiện tại tiếp diễn', trich: 'are you doing', congThuc: 'be + V-ing', giaiThich: 'Việc đang diễn ra.' }],
        luuY: ['Đảo be lên trước chủ ngữ.'],
    },
};

function moTrang() {
    document.body.innerHTML = '<input id="search-input" />';
    render(<SearchResults />);
    return document.getElementById('search-input');
}
async function go(input, value) {
    await act(async () => {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

beforeEach(() => {
    api.search.mockReset().mockResolvedValue({ success: true, data: [] });
    pt.phanTich.mockReset().mockResolvedValue(KQ);
    pt.lichSu.mockReset().mockResolvedValue([]);
    pt.xoaLichSu.mockReset().mockResolvedValue({ daXoa: 1 });
    nguPhap.moNguPhap.mockClear();
});

describe('thanh tìm kiếm', () => {
    test('không có từ nào khớp: vẫn hiện dòng "Phân tích ngữ pháp kèm nghĩa" kèm nội dung đã gõ', async () => {
        const input = moTrang();
        await go(input, 'What are you doing?');
        const dong = await screen.findByRole('button', { name: /Phân tích ngữ pháp kèm nghĩa/ });
        expect(dong.textContent).toMatch(/What are you doing\?/);
        expect(screen.queryByText(/kết quả/)).toBeNull();
    });

    test('có từ khớp: dòng phân tích đứng ĐẦU, kết quả từ vựng hiện bên dưới như cũ', async () => {
        api.search.mockResolvedValue({ success: true, data: [{ en: 'arrange', vn: 'sắp xếp' }] });
        const input = moTrang();
        await go(input, 'arr');
        await screen.findByText(/1 kết quả/);
        const box = document.getElementById('search-results');
        expect(box.firstElementChild.textContent).toMatch(/Phân tích ngữ pháp kèm nghĩa/);
        expect(box.textContent).toMatch(/sắp xếp/);
    });

    test('bấm dòng phân tích: mở bảng với nghĩa, thành phần, ngữ pháp; mở được Công thức ngữ pháp', async () => {
        const input = moTrang();
        await go(input, 'What are you doing?');
        fireEvent.click(await screen.findByRole('button', { name: /Phân tích ngữ pháp kèm nghĩa/ }));
        expect(await screen.findByText('Bạn đang làm gì vậy?')).toBeTruthy();
        expect(pt.phanTich).toHaveBeenCalledWith('What are you doing?', 'en');
        expect(screen.getByText('Trợ động từ + Chủ ngữ')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: /Xem công thức/ }));
        expect(nguPhap.moNguPhap).toHaveBeenCalledWith({ q: 'Thì hiện tại tiếp diễn', lang: 'en' });
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    test('lỗi (hết lượt) hiện trong bảng', async () => {
        pt.phanTich.mockRejectedValue(new Error('Hôm nay bạn đã dùng hết 30 lượt phân tích bằng AI.'));
        const input = moTrang();
        await go(input, 'hello');
        fireEvent.click(await screen.findByRole('button', { name: /Phân tích ngữ pháp kèm nghĩa/ }));
        expect((await screen.findByRole('alert')).textContent).toMatch(/hết 30 lượt/);
    });
});

describe('lịch sử phân tích (theo tài khoản)', () => {
    const LS = [
        { id: 'a', text: 'What are you doing?', lang: 'en', nghia: 'Bạn đang làm gì vậy?' },
        { id: 'b', text: '你好', lang: 'zh', nghia: 'Xin chào' },
    ];
    async function moO(input) {
        await act(async () => { input.dispatchEvent(new Event('focus')); });
    }

    test('bấm vào ô khi chưa gõ: hiện các câu đã phân tích kèm nghĩa; bấm câu thì mở bảng phân tích', async () => {
        pt.lichSu.mockResolvedValue(LS);
        const input = moTrang();
        await moO(input);
        expect(await screen.findByText('Phân tích gần đây')).toBeTruthy();
        expect(screen.getByText('Bạn đang làm gì vậy?')).toBeTruthy();
        fireEvent.click(screen.getByText(/你好/));
        await waitFor(() => expect(pt.phanTich).toHaveBeenCalledWith('你好', 'en'));
        expect(await screen.findByRole('dialog')).toBeTruthy();
    });

    test('bắt đầu gõ: lịch sử ẩn, quay về gợi ý thường', async () => {
        pt.lichSu.mockResolvedValue(LS);
        const input = moTrang();
        await moO(input);
        await screen.findByText('Phân tích gần đây');
        await go(input, 'arr');
        expect(screen.queryByText('Phân tích gần đây')).toBeNull();
        expect(await screen.findByRole('button', { name: /Phân tích ngữ pháp kèm nghĩa/ })).toBeTruthy();
    });

    test('xoá một câu và xoá hết', async () => {
        pt.lichSu.mockResolvedValue(LS);
        const input = moTrang();
        await moO(input);
        fireEvent.click(await screen.findByRole('button', { name: 'Xoá khỏi lịch sử: 你好' }));
        expect(pt.xoaLichSu).toHaveBeenCalledWith('b');
        expect(screen.queryByText(/你好/)).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Xoá hết' }));
        expect(pt.xoaLichSu).toHaveBeenLastCalledWith();
        await waitFor(() => expect(screen.queryByText('Phân tích gần đây')).toBeNull());
    });

    test('chưa có lịch sử (hoặc chưa đăng nhập): không hiện gì', async () => {
        pt.lichSu.mockRejectedValue(new Error('401'));
        const input = moTrang();
        await moO(input);
        await new Promise((r) => setTimeout(r, 0));
        expect(screen.queryByText('Phân tích gần đây')).toBeNull();
    });
});

