/**
 * Âm hiệu ứng GIAO DIỆN (không phải phản hồi đúng/sai lúc luyện tập).
 *
 * Utils.playSound cố tình KHÔNG kiểm cài đặt âm thanh — nó là lớp phát thô, và
 * âm phản hồi đúng/sai phải kêu kể cả khi người dùng tắt nhạc nền. Còn âm giao
 * diện thì ngược lại: tắt tiếng là phải im. Nên chỗ kiểm cài đặt nằm ở đây,
 * một lần, thay vì lặp `settings?.soundEnabled !== false` ở từng nơi gọi.
 */
import { GameState } from '@game/state.js';
import { Config } from '@game/config.js';
import { Utils } from '@lib/utils.js';

/** Phát một âm giao diện theo tên key trong Config.sounds. */
export function playSfx(name, volume = 0.5) {
    const s = GameState.state?.settings;
    if (s?.soundEnabled === false || s?.soundEffects === false) return;
    const url = Config.sounds?.[name];
    if (url) Utils.playSound(url, volume, { ignoreSettings: true });
}

// Âm bấm nút phải RẤT nhỏ và ngắn, vì nó kêu nhiều nhất trong app.
const CLICK_VOLUME = 0.22;

/**
 * Gắn MỘT listener ở document cho tiếng bấm nút, thay vì rắc onClick khắp nơi.
 *
 * Bỏ qua ba trường hợp:
 *  - đang ở màn luyện tập / làm bài: mỗi lần chọn đáp án đã có âm đúng/sai rồi,
 *    chồng thêm tiếng click là ồn và làm loãng tín hiệu quan trọng hơn;
 *  - nút bị disabled: bấm không ăn thì cũng không nên kêu;
 *  - ô nhập, thẻ chọn màu, thanh trượt: không phải "nút".
 *
 * @returns {function} gỡ listener
 */
// ── NHẠC NỀN LÚC LUYỆN TẬP ─────────────────────────────────────────────────
// Một instance DUY NHẤT, lặp vô hạn. Không đi qua Utils.playSound vì hàm đó
// nhân bản audio cho mỗi lần gọi — âm ngắn chồng nhau thì được, nhưng nhạc nền
// mà nhân bản là hai bản chạy song song lệch pha, và không còn tay cầm nào để
// tắt riêng nó (stopAllSounds tắt sạch cả âm đúng/sai).
let _bgm = null;
/** URL tạm (object URL) của bài người dùng đang phát — thu hồi khi tắt để không rò bộ nhớ. */
let _bgmUrl = null;
/** Bài đang phát: 'mac-dinh' hoặc id bài người dùng. */
let _bgmBai = null;
let _bgmVolume = 0.5;
/** Mỗi lần bật/đổi/tắt tăng một: lời gọi bất đồng bộ cũ (đọc IndexedDB) về muộn thì bỏ. */
let _bgmLuot = 0;
/** Đang đọc bài để phát (chưa có `_bgm`): chặn bật trùng trong lúc chờ. */
let _dangMo = false;

function _donBgm() {
    if (_bgm) { _bgm.onended = null; _bgm.pause(); _bgm.currentTime = 0; }
    if (_bgmUrl) { try { URL.revokeObjectURL(_bgmUrl); } catch { /* bỏ qua */ } }
    _bgm = null;
    _bgmUrl = null;
    _bgmBai = null;
}

/**
 * Phát theo lựa chọn (lib/nhacNen.js): nhạc mặc định, một bài của người dùng (lặp lại), hoặc trộn
 * các bài của người dùng (hết bài thì sang bài ngẫu nhiên khác). Không đọc được bài (đã xoá, trình
 * duyệt chặn IndexedDB) thì lùi về nhạc mặc định.
 */
async function _phatTheoChon(luot) {
    const { docChon, dsBai, layNhac, baiNgauNhien, TRON, MAC_DINH } = await import('@lib/nhacNen.js');
    const chon = docChon();
    let id = null;
    let blob = null;
    try {
        if (chon === TRON) {
            id = baiNgauNhien((await dsBai()).map((b) => b.id), _bgmBai);
        } else if (chon !== MAC_DINH) {
            id = chon;
        }
        if (id) blob = await layNhac(id);
    } catch { blob = null; }
    if (luot !== _bgmLuot) return; // đã tắt hoặc đã đổi bài trong lúc chờ

    const url = blob ? URL.createObjectURL(blob) : Config.sounds?.making;
    if (!url) return;
    const audio = new Audio(url);
    audio.volume = _bgmVolume;
    // Một bài (hoặc nhạc mặc định) thì lặp; trộn thì hết bài sang bài khác.
    audio.loop = !(blob && chon === TRON);
    if (!audio.loop) {
        audio.onended = () => {
            if (_bgm !== audio) return;
            const l = ++_bgmLuot;
            const truoc = _bgmBai;
            _donBgm();
            _bgmBai = truoc; // để lần bốc sau tránh lặp đúng bài vừa phát
            _dangMo = true;
            _phatTheoChon(l).finally(() => { if (l === _bgmLuot) _dangMo = false; });
        };
    }
    _bgm = audio;
    _bgmUrl = blob ? url : null;
    _bgmBai = blob ? id : MAC_DINH;
    // Trình duyệt chặn autoplay thì bỏ qua, không để lại tay cầm chết.
    audio.play().catch(() => { if (_bgm === audio) _donBgm(); });
}

/**
 * Bật nhạc nền luyện tập. Gọi lại khi đang chạy là no-op, nên bắt đầu bộ mới
 * giữa chừng không tạo bản thứ hai.
 */
export function startPracticeBgm(volume = 0.5) {
    if (GameState.state?.settings?.practiceSoundEnabled === false) return;
    if (_bgm || _dangMo) return;
    _bgmVolume = volume;
    _dangMo = true;
    const luot = ++_bgmLuot;
    _phatTheoChon(luot).finally(() => { if (luot === _bgmLuot) _dangMo = false; });
}

/** Tắt nhạc nền. Gọi khi không chạy là no-op. */
export function stopPracticeBgm() {
    _bgmLuot += 1; // huỷ lời gọi đang chờ
    _dangMo = false;
    _donBgm();
}

/** Nhạc nền có đang phát không. */
export const dangPhatBgm = () => !!_bgm;

/**
 * Đổi sang lựa chọn kế tiếp (mặc định → bài 1 → … → trộn → mặc định), lưu lại, và phát ngay nếu
 * nhạc đang chạy. Trả `{ chon, ten }` để báo cho người dùng.
 */
export async function doiNhacNen() {
    const { docChon, ghiChon, dsBai, chonKeTiep, TRON, MAC_DINH } = await import('@lib/nhacNen.js');
    const ds = await dsBai().catch(() => []);
    const chon = chonKeTiep(docChon(), ds.map((b) => b.id));
    ghiChon(chon);
    const ten = chon === MAC_DINH ? 'Nhạc mặc định' : chon === TRON ? 'Trộn các bài của bạn' : (ds.find((b) => b.id === chon)?.ten || 'Bài của bạn');
    if (_bgm || _dangMo) {
        const vol = _bgm ? _bgm.volume : _bgmVolume;
        stopPracticeBgm();
        startPracticeBgm(vol);
    }
    return { chon, ten, soBai: ds.length };
}

export function initUiClickSound() {
    const onClick = (e) => {
        const btn = e.target?.closest?.('button, .btn, .toeic-nav-btn');
        if (!btn || btn.disabled) return;
        // Trong lúc làm bài/luyện tập thì im — nhường chỗ cho âm đúng/sai.
        const screen = GameState.state?.session?.currentScreen;
        if (screen === 'practice-screen' || screen === 'toeic-test-screen') return;
        playSfx('click', CLICK_VOLUME);
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
}
