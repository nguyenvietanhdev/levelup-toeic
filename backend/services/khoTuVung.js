/**
 * Kho từ vựng CHUNG của một ngôn ngữ — tên kho lấy từ sổ ngôn ngữ (config/ngonNgu.json), thay cho
 * các ternary `lang === 'zh' ? VocabularyZh : Vocabulary` rải ở nhiều nơi. Thêm ngôn ngữ có kho
 * riêng: khai `kho` + `truongDauMuc` trong sổ và thêm model vào `NAP`.
 *
 * Nạp model LƯỜI (khi gọi): test giả lập model bằng jest.mock vẫn nhận đúng bản giả.
 */
const { layNgonNgu, chuanMa, MA_NGON_NGU } = require('../config/ngonNgu');

/**
 * Mã dùng để chọn kho: mọi ngôn ngữ ĐÃ KHAI và CÓ KHO (kể cả chưa mở cho người học) — admin phải
 * nhập được kho tiếng Nhật/Hàn TRƯỚC khi bật. Chuẩn về mặc định như chuanMa thì `?lang=ja` lúc chưa
 * bật sẽ ghi thẳng vào kho tiếng Anh. Người học không tự chọn được ngôn ngữ chưa mở (locThietLap).
 */
const maKho = (lang) => (MA_NGON_NGU.includes(lang) && layNgonNgu(lang).kho ? lang : chuanMa(lang));

const NAP = {
    Vocabulary: () => require('../models/Vocabulary'),
    VocabularyZh: () => require('../models/VocabularyZh'),
    VocabularyJa: () => require('../models/VocabularyJa'),
    VocabularyKo: () => require('../models/VocabularyKo'),
    VocabularyBi: () => require('../models/VocabularyBi'),
};

/**
 * Model kho chung của `lang`. `coBi`: nhận 'bi' là kho song ngữ Trung–Anh (chỉ nơi nào vốn phân
 * biệt kho song ngữ); không thì 'bi' và mã lạ/chưa mở chuẩn về ngôn ngữ mặc định như trước.
 */
function khoTuVung(lang, { coBi = false } = {}) {
    if (coBi && lang === 'bi') return NAP.VocabularyBi();
    const n = layNgonNgu(maKho(lang));
    // Ngôn ngữ đã mở mà chưa khai kho (hoặc chưa thêm model vào NAP): báo rõ, đừng để lỗi khó hiểu.
    if (!n.kho || !NAP[n.kho]) throw new Error(`Ngôn ngữ "${n.ma}" chưa có kho từ vựng (khai "kho" trong config/ngonNgu.json và thêm model vào NAP).`);
    return NAP[n.kho]();
}

/** Trường lưu mặt chữ chính của từ trong kho của `lang` ('en' | 'zh' | 'ja' | 'ko'). */
const truongDauMuc = (lang) => layNgonNgu(maKho(lang)).truongDauMuc;

module.exports = { khoTuVung, truongDauMuc };
