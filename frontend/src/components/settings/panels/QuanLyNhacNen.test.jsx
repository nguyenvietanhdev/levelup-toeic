/** Khung chọn nhạc nền trong Cài đặt: chọn bài, thêm file từ máy, xoá, có "Trộn" khi đủ 2 bài. */
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const lib = vi.hoisted(() => ({
    ds: [], chon: 'mac-dinh',
    themBai: vi.fn(), xoaBai: vi.fn(), layNhac: vi.fn(),
}));
vi.mock('@lib/nhacNen.js', () => ({
    MAC_DINH: 'mac-dinh', TRON: 'tron', TOI_DA_MB_MOI_BAI: 25, TOI_DA_BAI: 30,
    coKho: () => true,
    dsBai: async () => lib.ds,
    themBai: lib.themBai, xoaBai: lib.xoaBai, layNhac: lib.layNhac,
    docChon: () => lib.chon,
    ghiChon: (v) => { lib.chon = v; },
}));
const bgm = vi.hoisted(() => ({ dangPhatBgm: vi.fn(() => false), stopPracticeBgm: vi.fn(), startPracticeBgm: vi.fn() }));
vi.mock('@game/uiSounds.js', () => bgm);

import QuanLyNhacNen from './QuanLyNhacNen.jsx';

beforeEach(() => {
    lib.ds = [{ id: 'a', ten: 'Lofi', kichThuoc: 3 * 1024 * 1024 }, { id: 'b', ten: 'Piano', kichThuoc: 1024 * 1024 }];
    lib.chon = 'mac-dinh';
    lib.themBai.mockReset().mockImplementation(async () => { lib.ds = [...lib.ds, { id: 'c', ten: 'Mưa', kichThuoc: 1 }]; return { them: 1, loi: ['x.png: không phải file nhạc'] }; });
    lib.xoaBai.mockReset().mockImplementation(async (id) => { lib.ds = lib.ds.filter((b) => b.id !== id); });
    bgm.dangPhatBgm.mockReturnValue(false);
    bgm.stopPracticeBgm.mockClear();
    bgm.startPracticeBgm.mockClear();
});

describe('chọn nhạc nền', () => {
    test('liệt kê nhạc mặc định, Trộn (đủ 2 bài) và các bài của bạn; chọn bài thì lưu lại', async () => {
        render(<QuanLyNhacNen />);
        expect(await screen.findByText(/Lofi/)).toBeTruthy();
        expect(screen.getByText(/Trộn các bài của tôi/)).toBeTruthy();
        expect(screen.getByLabelText('Nhạc mặc định').checked).toBe(true);
        fireEvent.click(screen.getByRole('radio', { name: /Piano/ }));
        expect(lib.chon).toBe('b');
    });

    test('đang luyện mà có nhạc: chọn bài khác thì phát ngay', async () => {
        bgm.dangPhatBgm.mockReturnValue(true);
        render(<QuanLyNhacNen />);
        fireEvent.click(await screen.findByRole('radio', { name: /Lofi/ }));
        expect(bgm.stopPracticeBgm).toHaveBeenCalled();
        expect(bgm.startPracticeBgm).toHaveBeenCalled();
    });

    test('thêm file từ máy: báo số bài thêm và file bị bỏ qua', async () => {
        const { container } = render(<QuanLyNhacNen />);
        await screen.findByText(/Lofi/);
        const f = new File(['x'], 'Mưa.mp3', { type: 'audio/mpeg' });
        fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [f] } });
        await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Đã thêm 1 bài.*không phải file nhạc/));
        expect(await screen.findByText(/Mưa/)).toBeTruthy();
    });

    test('xoá bài', async () => {
        render(<QuanLyNhacNen />);
        fireEvent.click(await screen.findByRole('button', { name: 'Xoá Piano' }));
        await waitFor(() => expect(screen.queryByText(/Piano/)).toBeNull());
        expect(lib.xoaBai).toHaveBeenCalledWith('b');
    });
});
