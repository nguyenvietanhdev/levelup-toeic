/**
 * Nhạc nền tự chọn. Chỗ dễ hỏng: nhận file không phải nhạc; vòng "Đổi nhạc" kẹt khi bài đang chọn
 * đã bị xoá; trộn bài phát lại đúng bài vừa xong; bộ phát bật hai bản chồng nhau, hoặc bài người
 * dùng không đọc được thì im luôn thay vì lùi về nhạc mặc định.
 */
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { chonKeTiep, baiNgauNhien, laFileNhac, tenTuFile, MAC_DINH, TRON } from './nhacNen.js';

describe('logic thuần', () => {
    test('nhận file nhạc theo MIME hoặc đuôi file', () => {
        expect(laFileNhac({ type: 'audio/mpeg', name: 'a.mp3' })).toBe(true);
        expect(laFileNhac({ type: '', name: 'lofi.M4A' })).toBe(true);
        expect(laFileNhac({ type: 'image/png', name: 'a.png' })).toBe(false);
    });
    test('tên hiển thị từ tên file', () => {
        expect(tenTuFile('lofi_chill_beat.mp3')).toBe('lofi chill beat');
        expect(tenTuFile('')).toBe('Bài nhạc');
    });
    test('vòng Đổi nhạc: mặc định → từng bài → trộn → mặc định; lựa chọn đã mất thì quay về đầu', () => {
        expect(chonKeTiep(MAC_DINH, ['a', 'b'])).toBe('a');
        expect(chonKeTiep('a', ['a', 'b'])).toBe('b');
        expect(chonKeTiep('b', ['a', 'b'])).toBe(TRON);
        expect(chonKeTiep(TRON, ['a', 'b'])).toBe(MAC_DINH);
        expect(chonKeTiep('a', ['a'])).toBe(MAC_DINH); // 1 bài: không có "trộn"
        expect(chonKeTiep('da-xoa', ['a'])).toBe(MAC_DINH);
        expect(chonKeTiep(MAC_DINH, [])).toBe(MAC_DINH);
    });
    test('trộn: không phát lại đúng bài vừa xong (khi có bài khác)', () => {
        for (let i = 0; i < 20; i += 1) expect(baiNgauNhien(['a', 'b', 'c'], 'b')).not.toBe('b');
        expect(baiNgauNhien(['a'], 'a')).toBe('a');
        expect(baiNgauNhien([], null)).toBeNull();
    });
});

describe('bộ phát nhạc nền (uiSounds)', () => {
    const kho = vi.hoisted(() => ({ chon: 'mac-dinh', ds: [], blob: null }));
    vi.mock('@lib/nhacNen.js', async (goc) => {
        const that = await goc();
        return {
            ...that,
            docChon: () => kho.chon,
            ghiChon: (v) => { kho.chon = v; },
            dsBai: async () => kho.ds,
            layNhac: async () => kho.blob,
        };
    });
    vi.mock('@game/state.js', () => ({ GameState: { state: { settings: {} } } }));
    vi.mock('@game/config.js', () => ({ Config: { sounds: { making: '/assets/sounds/makingtask.mp3' } } }));

    let phat = [];
    beforeEach(async () => {
        phat = [];
        globalThis.Audio = vi.fn(function Audio(src) {
            this.src = src; this.loop = false; this.volume = 1; this.currentTime = 0;
            this.play = () => { phat.push(this); return Promise.resolve(); };
            this.pause = vi.fn();
        });
        globalThis.URL.createObjectURL = vi.fn(() => 'blob:bai-cua-toi');
        globalThis.URL.revokeObjectURL = vi.fn();
        Object.assign(kho, { chon: 'mac-dinh', ds: [], blob: null });
        const { stopPracticeBgm } = await import('@game/uiSounds.js');
        stopPracticeBgm();
    });
    const doi = () => new Promise((r) => setTimeout(r, 0));

    test('mặc định: nhạc có sẵn, lặp; gọi bật hai lần liền không tạo hai bản', async () => {
        const { startPracticeBgm } = await import('@game/uiSounds.js');
        startPracticeBgm(0.25);
        startPracticeBgm(0.25);
        await doi(); await doi();
        expect(phat).toHaveLength(1);
        expect(phat[0].src).toMatch(/makingtask\.mp3/);
        expect(phat[0].loop).toBe(true);
        expect(phat[0].volume).toBe(0.25);
    });

    test('chọn một bài của bạn: phát bài đó, lặp; tắt thì thu hồi URL tạm', async () => {
        Object.assign(kho, { chon: 'a', ds: [{ id: 'a', ten: 'Lofi' }], blob: new Blob(['x']) });
        const { startPracticeBgm, stopPracticeBgm } = await import('@game/uiSounds.js');
        startPracticeBgm(0.25);
        await doi(); await doi();
        expect(phat[0].src).toBe('blob:bai-cua-toi');
        expect(phat[0].loop).toBe(true);
        stopPracticeBgm();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:bai-cua-toi');
    });

    test('bài đã chọn không đọc được: lùi về nhạc mặc định, không im', async () => {
        Object.assign(kho, { chon: 'da-xoa', blob: null });
        const { startPracticeBgm } = await import('@game/uiSounds.js');
        startPracticeBgm(0.25);
        await doi(); await doi();
        expect(phat[0].src).toMatch(/makingtask\.mp3/);
    });

    test('Đổi nhạc khi đang phát: lưu lựa chọn kế tiếp và phát ngay bài mới', async () => {
        Object.assign(kho, { ds: [{ id: 'a', ten: 'Lofi' }], blob: new Blob(['x']) });
        const { startPracticeBgm, doiNhacNen } = await import('@game/uiSounds.js');
        startPracticeBgm(0.25);
        await doi(); await doi();
        const r = await doiNhacNen();
        await doi(); await doi();
        expect(r).toMatchObject({ chon: 'a', ten: 'Lofi', soBai: 1 });
        expect(kho.chon).toBe('a');
        expect(phat.at(-1).src).toBe('blob:bai-cua-toi');
        expect(phat[0].pause).toHaveBeenCalled();
    });
});
