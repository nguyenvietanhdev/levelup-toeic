import { useEffect, useRef, useState } from 'react';
import { GameLogic } from '@game/gameLogic.js';
import { useAuth } from '@components/auth/AuthContext.jsx';
import { Notification } from '@ui/Toaster.jsx';
import { NguPhapAPI } from '@api/nguPhap.js';
import { getVocabLang } from '@api/vocabulary.js';
import LuyenNguPhap from './LuyenNguPhap.jsx';
import LichSuNguPhap from './LichSuNguPhap.jsx';
import { bcp47, nhanDienChuViet, MA_NGON_NGU, layNgonNgu, ngonNguHoc, tenVietGiuaCau } from '@lib/ngonNgu.js';

const CHO_GO_MS = 250;
const KHOA_LANG = 'levelup.nguPhap.lang';

/** Giọng đọc theo ngôn ngữ của câu: câu có chữ Hán đọc giọng Trung. */
const phat = (text) => {
    if (!text) return;
    try {
        GameLogic.stopSpeaking?.();
        // Giọng theo chữ viết của câu (sổ ngôn ngữ): chữ Hán → Trung; về sau Kana → Nhật, Hangul → Hàn.
        GameLogic.speakWord(text, bcp47(nhanDienChuViet(text) || 'en'));
    } catch { /* không đọc được thì thôi */ }
};

/** Ngôn ngữ mở đầu: lần chọn trước ở màn này, không có thì theo ngôn ngữ đang học từ vựng. */
function langBanDau() {
    try {
        const daChon = localStorage.getItem(KHOA_LANG);
        if (LANG_NGU_PHAP.includes(daChon)) return daChon;
    } catch { /* không đọc được thì theo từ vựng */ }
    const dangHoc = ngonNguHoc(getVocabLang());
    return LANG_NGU_PHAP.includes(dangHoc) ? dangHoc : 'en';
}

/** Ngôn ngữ có Công thức ngữ pháp: cờ `coNguPhap` trong sổ ngôn ngữ (độc lập với việc mở cho phần học). */
const LANG_NGU_PHAP = MA_NGON_NGU.filter((m) => layNgonNgu(m).coNguPhap);
/** Gợi ý ô tìm theo ngôn ngữ (ví dụ chủ điểm có trong kho lõi). */
const GOI_Y = {
    en: 'Tìm: hien tai don, bị động, used to…',
    zh: 'Tìm: 了, ba, so sánh, lượng từ…',
    ja: 'Tìm: は và が, ください, thể て, たい…',
    ko: 'Tìm: 은/는, 고 싶어요, quá khứ, 주세요…',
};
const NGON_NGU = Object.fromEntries(LANG_NGU_PHAP.map((ma) => [ma, {
    ten: layNgonNgu(ma).tenViet,
    goiY: GOI_Y[ma] || 'Tìm chủ điểm ngữ pháp…',
    khongPhai: tenVietGiuaCau(ma),
}]));

/** Một câu ví dụ, bấm loa để nghe. Câu tiếng Trung có thêm dòng pinyin. */
function ViDu({ v }) {
    return (
        <li>
            <button type="button" className="np-loa" aria-label={`Nghe: ${v.en}`} onClick={() => phat(v.en)}>
                <i className="fas fa-volume-high"></i>
            </button>
            <span>
                {v.en}
                {v.py && <small className="np-pinyin">{v.py}</small>}
                <small>{v.vi}</small>
            </span>
        </li>
    );
}

/** Công thức, cách dùng, ví dụ: dùng chung cho mục đã có và bản nháp. */
function NoiDungMuc({ m }) {
    return (
        <>
            <dl className="np-cong-thuc">
                {m.congThuc.map((c) => (
                    <div key={`${c.nhan}${c.ct}`}>
                        <dt>{c.nhan}</dt>
                        <dd><code>{c.ct}</code></dd>
                    </div>
                ))}
            </dl>
            <h4>Khi nào dùng</h4>
            <ul className="np-dung">{m.dung.map((d) => <li key={d}>{d}</li>)}</ul>
            <h4>Ví dụ</h4>
            <ul className="np-vi-du">{m.vd.map((v) => <ViDu key={v.en} v={v} />)}</ul>
            {m.viDuThem?.length > 0 && (
                <>
                    <h4 className="np-ai-tieu-de"><i className="fas fa-wand-magic-sparkles"></i> Ví dụ do AI thêm</h4>
                    <ul className="np-vi-du">{m.viDuThem.map((v) => <ViDu key={v.en} v={v} />)}</ul>
                </>
            )}
            {m.luuY && <p className="np-luu-y"><i className="fas fa-triangle-exclamation"></i> {m.luuY}</p>}
            {m.nguon === 'ai' && <p className="px-goi-y">Nội dung này do AI tạo và chưa được người soát, nên đối chiếu khi cần độ chính xác cao.</p>}
        </>
    );
}

/** Một mục ngữ pháp, bấm tiêu đề để mở. */
function TheMuc({ m, mo, onDoi, onThemViDu, onLuyen, onBaoSai, dangThem, hetLuot }) {
    // Ẩn với mọi người nên hỏi lại một bước, ngay tại chỗ.
    const [hoiBao, setHoiBao] = useState(false);
    return (
        <article className={`np-the ${mo ? 'is-mo' : ''}`} data-np-id={m.id}>
            <button type="button" className="np-dau" aria-expanded={mo} onClick={onDoi}>
                <strong>{m.ten}</strong>
                {m.luyen?.denHan && <span className="np-nhan-on"><i className="fas fa-clock"></i> Đến hạn ôn</span>}
                {!m.luyen?.denHan && m.luyen?.daThuoc && <span className="np-nhan-thuoc"><i className="fas fa-check"></i> Đã thuộc</span>}
                {m.nguon === 'ai' && <span className="np-nhan-ai"><i className="fas fa-wand-magic-sparkles"></i> AI tạo</span>}
                <i className={`fas fa-chevron-${mo ? 'up' : 'down'}`}></i>
            </button>
            {mo && (
                <div className="np-than">
                    <NoiDungMuc m={m} />
                    <div className="px-nut">
                        <button type="button" className="btn btn-primary" onClick={onLuyen}>
                            <i className="fas fa-dumbbell"></i> {m.luyen?.denHan ? 'Ôn lại công thức này' : 'Luyện công thức này'}
                        </button>
                        <button type="button" className="btn btn-secondary" disabled={dangThem || hetLuot} onClick={onThemViDu}>
                            <i className="fas fa-wand-magic-sparkles"></i> {dangThem ? 'Đang tạo…' : 'Thêm ví dụ bằng AI'}
                        </button>
                    </div>
                    {m.nguon === 'ai' && (
                        <p className="px-goi-y">
                            {hoiBao ? (
                                <>
                                    Ẩn mục này khỏi thư viện cho mọi người?{' '}
                                    <button type="button" className="lt-ke-hoach-link np-bao-sai" onClick={onBaoSai}>Có, nội dung sai</button>{' '}
                                    <button type="button" className="lt-ke-hoach-link" onClick={() => setHoiBao(false)}>Không</button>
                                </>
                            ) : (
                                <button type="button" className="lt-ke-hoach-link np-bao-sai" onClick={() => setHoiBao(true)}>
                                    <i className="fas fa-flag"></i> Mục này sai?
                                </button>
                            )}
                        </p>
                    )}
                </div>
            )}
        </article>
    );
}

/**
 * Phần tra cứu của Công thức ngữ pháp, dùng chung cho màn riêng và ngăn mở trong lúc luyện tập.
 * Tra nhanh, không cần gõ dấu.
 *
 * Tìm không thấy thì nhấn Enter hoặc bấm nút để AI tra. AI nhận ra câu tra là cách gọi khác
 * của mục đã có thì mở mục đó; chủ điểm thật sự mới thì soạn nháp và HỎI người học có thêm
 * vào thư viện chung không. Không gọi AI khi đang gõ: "hien ta" chưa xong mà gọi là tốn lượt.
 */
export default function NguPhapTra({ active, dich = null }) {
    const { isLoggedIn } = useAuth();
    const [lang, setLang] = useState(langBanDau);
    const [q, setQ] = useState('');
    const [nhomChon, setNhomChon] = useState('');
    const [data, setData] = useState(null);
    const [mo, setMo] = useState('');
    const [dangHoi, setDangHoi] = useState(false);
    const [dangThem, setDangThem] = useState('');
    const [dangLuu, setDangLuu] = useState(false);
    const [bao, setBao] = useState('');
    const [nhap, setNhap] = useState(null);
    const [luyen, setLuyen] = useState(null);
    const [lanTai, setLanTai] = useState(0);
    const [nganHang, setNganHang] = useState(null);
    const [dangMoRong, setDangMoRong] = useState(false);
    const [baoMoRong, setBaoMoRong] = useState('');
    const [xemLichSu, setXemLichSu] = useState(false);
    const lanTra = useRef(0);
    const khung = useRef(null);
    const oTim = useRef(null);
    const cuonDen = useRef('');

    // Được mở từ một lỗi hoặc một câu sai: đưa thẳng tới đúng mục, không bắt người học tìm.
    useEffect(() => {
        if (!dich?.lan) return;
        // Mục trong kho tiếng Trung có id `zh-…`; mở tới một mục hay một nhóm thì chuyển đúng ngôn ngữ của nó.
        const theoId = /^([a-z]{2})-/.exec(String(dich.id || ''))?.[1];
        if (LANG_NGU_PHAP.includes(dich.lang)) setLang(dich.lang);
        else if (dich.id) setLang(LANG_NGU_PHAP.includes(theoId) ? theoId : 'en');
        setQ(dich.q || '');
        setNhomChon(dich.nhom || '');
        setMo(dich.id || '');
        setLuyen(null); // mở từ một lỗi: đưa về đúng mục, không kẹt ở bài luyện cũ
        cuonDen.current = dich.id || '';
        if (!dich.id && !dich.nhom) oTim.current?.focus();
    }, [dich]);

    useEffect(() => {
        if (!active || !isLoggedIn) return undefined;
        const t = setTimeout(() => {
            // Gõ nhanh: phản hồi của lần tra cũ về sau không được đè kết quả mới.
            lanTra.current += 1;
            const lan = lanTra.current;
            NguPhapAPI.tim(q.trim(), lang)
                .then((d) => { if (lan === lanTra.current) setData(d); })
                .catch((e) => { if (lan === lanTra.current) Notification.error(e.message); });
        }, CHO_GO_MS);
        return () => clearTimeout(t);
    }, [active, isLoggedIn, q, lanTai, lang]);

    // Ngân hàng câu của kiểm tra tổng hợp: đọc lại khi đổi ngôn ngữ hoặc vừa luyện xong.
    useEffect(() => {
        if (!active || !isLoggedIn) return undefined;
        let huy = false;
        setBaoMoRong('');
        NguPhapAPI.thongKeTongHop(lang)
            .then((d) => { if (!huy) setNganHang(d); })
            .catch(() => { if (!huy) setNganHang(null); });
        return () => { huy = true; };
    }, [active, isLoggedIn, lang, lanTai]);

    // Đổi câu tra hay ngôn ngữ: thông báo và bản nháp của câu cũ không còn liên quan.
    useEffect(() => { setBao(''); setNhap(null); }, [q, lang]);

    const doiLang = (moi) => {
        if (moi === lang) return;
        try { localStorage.setItem(KHOA_LANG, moi); } catch { /* chỉ là nhớ lựa chọn */ }
        setLang(moi);
        setData(null);
        setNhomChon('');
        setMo('');
    };

    useEffect(() => {
        if (!cuonDen.current || !data) return;
        const el = khung.current?.querySelector(`[data-np-id="${CSS.escape(cuonDen.current)}"]`);
        if (el) {
            el.scrollIntoView({ block: 'start' });
            cuonDen.current = '';
        }
    }, [data, mo]);

    const tatCa = data?.muc || [];
    const soDenHan = tatCa.filter((m) => m.luyen?.denHan).length;
    const muc = tatCa.filter((m) => {
        if (nhomChon === 'den-han') return m.luyen?.denHan;
        return !nhomChon || m.nhom === nhomChon;
    });
    const conLuot = data?.conLuot ?? 0;
    const cauTra = q.trim();
    // Chủ điểm tiếng Trung có thể chỉ là một chữ Hán (了, 把).
    // Một chữ Hán / kana / Hangul đã là một chủ điểm (了, は, 는).
    const duDaiDeHoi = cauTra.length >= 2 || !!nhanDienChuViet(cauTra);

    /** Đưa một mục lên đầu danh sách và mở nó. */
    const moMuc = (m, luot) => {
        setNhomChon('');
        setMo(m.id);
        setData((d) => ({
            ...d,
            conLuot: luot ?? d?.conLuot,
            muc: [m, ...(d?.muc || []).filter((x) => x.id !== m.id)],
        }));
    };

    const hoiAI = async () => {
        if (dangHoi || !duDaiDeHoi) return;
        setDangHoi(true);
        setBao('');
        setNhap(null);
        try {
            const r = await NguPhapAPI.hoi(cauTra, lang);
            if (r.ketQua === 'da-co') {
                setBao(`"${cauTra}" chính là chủ điểm "${r.muc.ten}" đã có trong thư viện.`);
                moMuc(r.muc, r.conLuot);
            } else if (r.ketQua === 'ban-nhap') {
                setNhap(r.nhap);
                setData((d) => ({ ...d, conLuot: r.conLuot }));
            } else {
                setBao(`Đây có vẻ không phải chủ điểm ngữ pháp ${NGON_NGU[lang].khongPhai}. Hãy thử gõ cụ thể hơn.`);
                setData((d) => ({ ...d, conLuot: r.conLuot }));
            }
        } catch (e) {
            setBao(e.message);
        } finally {
            setDangHoi(false);
        }
    };

    /** Enter: có mục đúng tên thì mở; chỉ khớp tình cờ trong nội dung hoặc không có thì để AI tra. */
    const guiTim = async (e) => {
        e.preventDefault();
        if (!cauTra || dangHoi) return;
        // Enter ngay sau khi gõ: kết quả trên màn có thể là của câu tra trước.
        let ds = tatCa;
        try {
            lanTra.current += 1;
            const moi = await NguPhapAPI.tim(cauTra, lang);
            setData(moi);
            ds = moi.muc;
        } catch { /* giữ kết quả đang có */ }
        const dungTen = ds.find((m) => m.khopTen);
        if (dungTen) setMo(dungTen.id);
        else hoiAI();
    };

    const themVaoThuVien = async () => {
        if (!nhap || dangLuu) return;
        setDangLuu(true);
        try {
            const r = await NguPhapAPI.themVaoThuVien(nhap.id);
            setNhap(null);
            setBao(r.daCo ? `Chủ điểm "${r.muc.ten}" vừa được thêm trước đó, mình mở mục đó cho bạn.` : `Đã thêm "${r.muc.ten}" vào thư viện.`);
            moMuc(r.muc, r.conLuot);
        } catch (e) {
            setBao(e.message);
        } finally {
            setDangLuu(false);
        }
    };

    const baoSaiMuc = async (m) => {
        try {
            await NguPhapAPI.baoSaiMuc(m.id);
            setMo('');
            setData((d) => ({ ...d, muc: d.muc.filter((x) => x.id !== m.id) }));
            setBao(`Cảm ơn bạn. Mục "${m.ten}" đã được ẩn; bạn có thể tra lại để AI soạn bản mới.`);
        } catch (e) {
            Notification.error(e.message);
        }
    };

    const moKiemTra = () => setLuyen({ id: `tong-hop:${lang}`, ten: 'Kiểm tra ngữ pháp tổng hợp', lang, tongHop: true });

    /** Từ tổng kết kiểm tra: mở luyện riêng chủ điểm còn yếu. */
    const luyenMuc = (id) => {
        const m = tatCa.find((x) => x.id === id);
        if (m) { setLuyen(m); return; }
        setLuyen(null);
        setQ('');
        setNhomChon('');
        setMo(id);
        cuonDen.current = id;
    };

    /** AI soạn thêm câu cho chủ điểm đang ít câu nhất. Tốn một lượt AI. */
    const moRongNganHang = async () => {
        if (dangMoRong) return;
        setDangMoRong(true);
        setBaoMoRong('');
        try {
            const r = await NguPhapAPI.moRong(lang);
            setNganHang(r.nganHang);
            setData((d) => (d ? { ...d, conLuot: r.conLuot } : d));
            setBaoMoRong(`Đã thêm ${r.them} câu cho chủ điểm "${r.tenMuc}".`);
        } catch (e) {
            setBaoMoRong(e.message);
        } finally {
            setDangMoRong(false);
        }
    };

    const themViDu = async (m) => {
        if (dangThem) return;
        setDangThem(m.id);
        try {
            const r = await NguPhapAPI.themViDu(m.id);
            if (r.daDu) Notification.info('Mục này đã đủ ví dụ.');
            setData((d) => ({
                ...d,
                conLuot: r.conLuot,
                muc: d.muc.map((x) => (x.id === m.id ? { ...x, viDuThem: r.viDuThem } : x)),
            }));
        } catch (e) {
            Notification.error(e.message);
        } finally {
            setDangThem('');
        }
    };

    return (
            <div className="px-wrap" ref={khung}>
                {!isLoggedIn && <p className="px-mo-ta">Đăng nhập để tra cứu công thức ngữ pháp.</p>}

                {isLoggedIn && luyen && (
                    <LuyenNguPhap muc={luyen} onThoat={() => setLuyen(null)} onXong={() => setLanTai((n) => n + 1)} onLuyenMuc={luyenMuc}>
                        {!luyen.tongHop && <NoiDungMuc m={luyen} />}
                    </LuyenNguPhap>
                )}

                {isLoggedIn && !luyen && xemLichSu && <LichSuNguPhap lang={lang} onThoat={() => setXemLichSu(false)} />}

                {isLoggedIn && !luyen && !xemLichSu && (
                    <>
                        <div className="np-lang" role="group" aria-label="Ngôn ngữ">
                            {Object.entries(NGON_NGU).map(([k, n]) => (
                                <button key={k} type="button" className={lang === k ? 'is-chon' : ''} aria-pressed={lang === k} onClick={() => doiLang(k)}>
                                    {n.ten}
                                </button>
                            ))}
                        </div>
                        <form className="np-tim" onSubmit={guiTim}>
                            <i className="fas fa-magnifying-glass"></i>
                            <input
                                ref={oTim}
                                value={q}
                                maxLength={80}
                                autoComplete="off"
                                aria-label="Tìm công thức ngữ pháp"
                                placeholder={NGON_NGU[lang].goiY}
                                onChange={(e) => setQ(e.target.value)}
                            />
                            {q && (
                                <button type="button" className="np-xoa" aria-label="Xoá nội dung tìm" onClick={() => setQ('')}>
                                    <i className="fas fa-xmark"></i>
                                </button>
                            )}
                        </form>

                        <div className="np-nhom">
                            <button type="button" className={!nhomChon ? 'is-chon' : ''} onClick={() => setNhomChon('')}>Tất cả</button>
                            {soDenHan > 0 && (
                                <button type="button" className={nhomChon === 'den-han' ? 'is-chon' : ''} onClick={() => setNhomChon('den-han')}>
                                    Đến hạn ôn ({soDenHan})
                                </button>
                            )}
                            {data?.nhom?.map((n) => (
                                <button key={n.key} type="button" className={nhomChon === n.key ? 'is-chon' : ''} onClick={() => setNhomChon(n.key)}>
                                    {n.ten}
                                </button>
                            ))}
                        </div>

                        {!cauTra && (
                            <section className="np-tong-hop" aria-label="Kiểm tra ngữ pháp tổng hợp">
                                <strong><i className="fas fa-list-check"></i> Kiểm tra tổng hợp</strong>
                                <p className="px-goi-y">
                                    {nganHang
                                        ? `Trộn câu từ mọi chủ điểm, không tốn lượt AI. Ngân hàng: ${nganHang.soCau} câu · ${nganHang.soChuDiem}/${nganHang.tongChuDiem} chủ điểm.`
                                        : 'Trộn câu từ mọi chủ điểm, không tốn lượt AI.'}
                                </p>
                                <div className="px-nut">
                                    <button type="button" className="btn btn-primary" disabled={!nganHang?.duMo} onClick={moKiemTra}>
                                        <i className="fas fa-play"></i> Bắt đầu kiểm tra
                                    </button>
                                    <button type="button" className="btn btn-secondary" disabled={dangMoRong || conLuot <= 0} onClick={moRongNganHang}
                                        title="AI soạn thêm câu cho chủ điểm đang ít câu nhất (tốn 1 lượt AI)">
                                        <i className="fas fa-wand-magic-sparkles"></i> {dangMoRong ? 'AI đang soạn…' : 'Mở rộng ngân hàng câu'}
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={() => setXemLichSu(true)}>
                                        <i className="fas fa-clock-rotate-left"></i> Lịch sử
                                    </button>
                                </div>
                                {nganHang && !nganHang.duMo && <p className="px-goi-y">Cần ít nhất vài câu trong ngân hàng: luyện vài công thức hoặc bấm Mở rộng.</p>}
                                {baoMoRong && <p className="px-goi-y" role="status">{baoMoRong}</p>}
                            </section>
                        )}

                        {!data && <p className="px-mo-ta"><i className="fas fa-spinner fa-spin"></i> Đang tải…</p>}
                        {bao && <p className="np-bao" role="status">{bao}</p>}

                        {nhap && (
                            <section className="np-nhap" aria-label="Bản nháp do AI soạn">
                                <p className="np-nhap-hoi">
                                    Chưa có trong thư viện. AI đã soạn mục <strong>{nhap.ten}</strong> cho bạn. Có thêm vào thư viện để lần sau tra được ngay không?
                                </p>
                                <div className="px-nut">
                                    <button type="button" className="btn btn-primary" disabled={dangLuu} onClick={themVaoThuVien}>
                                        <i className="fas fa-plus"></i> {dangLuu ? 'Đang thêm…' : 'Thêm vào thư viện'}
                                    </button>
                                    <button type="button" className="btn btn-secondary" disabled={dangLuu} onClick={() => setNhap(null)}>Không thêm</button>
                                </div>
                                <div className="np-than np-nhap-than">
                                    <h3>{nhap.ten} <span className="np-nhan-ai"><i className="fas fa-wand-magic-sparkles"></i> AI tạo</span></h3>
                                    <NoiDungMuc m={nhap} />
                                </div>
                            </section>
                        )}

                        {data && !muc.length && !nhap && <p className="px-mo-ta">{cauTra ? 'Không tìm thấy mục phù hợp trong thư viện.' : 'Nhóm này chưa có mục nào.'}</p>}

                        <div className="np-ds">
                            {muc.map((m) => (
                                <TheMuc
                                    key={m.id}
                                    m={m}
                                    mo={mo === m.id}
                                    onDoi={() => setMo((x) => (x === m.id ? '' : m.id))}
                                    onThemViDu={() => themViDu(m)}
                                    onLuyen={() => setLuyen(m)}
                                    onBaoSai={() => baoSaiMuc(m)}
                                    dangThem={dangThem === m.id}
                                    hetLuot={conLuot <= 0}
                                />
                            ))}
                        </div>

                        {data && duDaiDeHoi && !nhap && (
                            <div className="np-hoi">
                                <p>{tatCa.some((m) => m.khopTen) ? 'Chưa đúng điều bạn cần?' : `Chưa thấy mục đúng tên. Nhấn Enter hoặc bấm nút để AI tra "${cauTra}".`}</p>
                                <button type="button" className="btn btn-primary" disabled={dangHoi || conLuot <= 0} onClick={hoiAI}>
                                    <i className="fas fa-wand-magic-sparkles"></i> {dangHoi ? 'AI đang tra…' : 'Tra bằng AI'}
                                </button>
                            </div>
                        )}

                        {data && <p className="px-goi-y">Còn {conLuot} lượt AI hôm nay. Nội dung đã có thì lấy lại miễn phí.</p>}
                    </>
                )}
            </div>
    );
}
