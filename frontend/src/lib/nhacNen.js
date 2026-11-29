/**
 * KHO NHẠC NỀN TỰ CHỌN — file nhạc người dùng tải từ máy lên, lưu NGAY TRONG TRÌNH DUYỆT
 * (IndexedDB), không đưa lên server: chỉ chính họ nghe, không có vấn đề bản quyền, không tốn dung
 * lượng server. Mỗi máy / trình duyệt có kho riêng.
 *
 * Lựa chọn (localStorage): `mac-dinh` = bản nhạc có sẵn của app; `tron` = phát lần lượt ngẫu nhiên
 * các bài của người dùng; hoặc id một bài cụ thể (lặp lại).
 */

const TEN_DB = 'levelup-nhac-nen';
const KHO = 'bai';
const KHOA_CHON = 'levelup.nhacNen.chon';

export const MAC_DINH = 'mac-dinh';
export const TRON = 'tron';
export const TOI_DA_MB_MOI_BAI = 25;
export const TOI_DA_BAI = 30;
const DUOI_NHAC = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i;

/** IndexedDB có dùng được không (chế độ riêng tư, môi trường test có thể không có). */
export const coKho = () => typeof indexedDB !== 'undefined';

function moDb() {
    return new Promise((ok, loi) => {
        const r = indexedDB.open(TEN_DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(KHO, { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => loi(r.error);
    });
}

async function lam(cheDo, fn) {
    const db = await moDb();
    try {
        return await new Promise((ok, loi) => {
            const gd = db.transaction(KHO, cheDo);
            const kq = fn(gd.objectStore(KHO));
            gd.oncomplete = () => ok(kq?.result ?? kq);
            gd.onerror = () => loi(gd.error);
            gd.onabort = () => loi(gd.error);
        });
    } finally {
        db.close();
    }
}

/** Danh sách bài (không kèm dữ liệu nhạc), cũ trước mới sau. */
export async function dsBai() {
    if (!coKho()) return [];
    const ds = await lam('readonly', (kho) => kho.getAll());
    return (ds || [])
        .map(({ id, ten, kichThuoc, them }) => ({ id, ten, kichThuoc, them }))
        .sort((a, b) => a.them - b.them);
}

/** Dữ liệu nhạc của một bài (Blob), không có thì null. */
export async function layNhac(id) {
    if (!coKho() || !id) return null;
    const d = await lam('readonly', (kho) => kho.get(id));
    return d?.blob || null;
}

/** File có phải nhạc không (thuần): theo loại MIME, thiếu thì theo đuôi file. */
export const laFileNhac = (f) => !!f && (String(f.type || '').startsWith('audio/') || DUOI_NHAC.test(String(f.name || '')));

/** Tên hiển thị từ tên file (thuần): bỏ đuôi, gọn khoảng trắng, tối đa 80 ký tự. */
export const tenTuFile = (ten) => String(ten || 'Bài nhạc').replace(/\.[^.]+$/, '').replace(/[_\s]+/g, ' ').trim().slice(0, 80) || 'Bài nhạc';

const taoId = () => (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/**
 * Thêm các file nhạc. Trả `{ them: số bài đã thêm, loi: [lý do bỏ qua từng file] }`.
 */
export async function themBai(files) {
    if (!coKho()) return { them: 0, loi: ['Trình duyệt này không cho lưu nhạc (chế độ riêng tư?).'] };
    const hienCo = (await dsBai()).length;
    const loi = [];
    const nhan = [];
    for (const f of Array.from(files || [])) {
        if (!laFileNhac(f)) { loi.push(`${f.name}: không phải file nhạc`); continue; }
        if (f.size > TOI_DA_MB_MOI_BAI * 1024 * 1024) { loi.push(`${f.name}: lớn hơn ${TOI_DA_MB_MOI_BAI} MB`); continue; }
        if (hienCo + nhan.length >= TOI_DA_BAI) { loi.push(`${f.name}: đã đủ ${TOI_DA_BAI} bài`); continue; }
        nhan.push({ id: taoId(), ten: tenTuFile(f.name), kichThuoc: f.size, them: Date.now() + nhan.length, blob: f });
    }
    if (nhan.length) await lam('readwrite', (kho) => nhan.forEach((b) => kho.put(b)));
    return { them: nhan.length, loi };
}

/** Xoá một bài; đang được chọn thì quay về nhạc mặc định. */
export async function xoaBai(id) {
    if (!coKho()) return;
    await lam('readwrite', (kho) => kho.delete(id));
    if (docChon() === id) ghiChon(MAC_DINH);
}

export function docChon() {
    try { return localStorage.getItem(KHOA_CHON) || MAC_DINH; } catch { return MAC_DINH; }
}
export function ghiChon(v) {
    try { localStorage.setItem(KHOA_CHON, v || MAC_DINH); } catch { /* không lưu được thì thôi */ }
}

/**
 * Lựa chọn kế tiếp khi bấm "Đổi nhạc" (thuần): mặc định → bài 1 → bài 2 → … → trộn (khi có từ 2
 * bài) → mặc định. Lựa chọn hiện tại không còn (bài đã xoá) thì bắt đầu lại từ đầu vòng.
 */
export function chonKeTiep(hienTai, ids) {
    const vong = [MAC_DINH, ...ids, ...(ids.length >= 2 ? [TRON] : [])];
    const i = vong.indexOf(hienTai);
    return vong[(i + 1) % vong.length];
}

/** Một bài ngẫu nhiên khác bài vừa phát (thuần). */
export function baiNgauNhien(ids, truoc, ngauNhien = Math.random) {
    const ung = ids.length > 1 ? ids.filter((x) => x !== truoc) : ids;
    return ung.length ? ung[Math.floor(ngauNhien() * ung.length) % ung.length] : null;
}
