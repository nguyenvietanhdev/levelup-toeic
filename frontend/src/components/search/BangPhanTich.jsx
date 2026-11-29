import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PhanTichAPI } from '@api/phanTichCau.js';
import { getVocabLang } from '@api/vocabulary.js';
import { GameLogic } from '@game/gameLogic.js';
import { bcp47, ngonNguHoc, layNgonNgu } from '@lib/ngonNgu.js';
import { moNguPhap } from '@lib/nguPhapLienKet.js';

/**
 * Bảng "Phân tích ngữ pháp kèm nghĩa" mở từ dòng đầu thanh tìm kiếm: nghĩa cả câu, cấu trúc, từng
 * thành phần (vai trò + nghĩa + phiên âm), các điểm ngữ pháp (mở được Công thức ngữ pháp), lưu ý.
 * Ngôn ngữ do server nhận theo chữ viết; chữ Latin thì theo ngôn ngữ đang học.
 */
export default function BangPhanTich({ text, onDong }) {
    const [kq, setKq] = useState(null);
    const [loi, setLoi] = useState('');

    useEffect(() => {
        let huy = false;
        setKq(null);
        setLoi('');
        PhanTichAPI.phanTich(text, ngonNguHoc(getVocabLang()))
            .then((d) => { if (!huy) setKq(d); })
            .catch((e) => { if (!huy) setLoi(e.message || 'Không phân tích được, hãy thử lại.'); });
        return () => { huy = true; };
    }, [text]);

    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') onDong(); };
        window.addEventListener('keydown', esc);
        return () => window.removeEventListener('keydown', esc);
    }, [onDong]);

    const lang = kq?.lang;
    const nghe = (s) => { try { GameLogic.speakWord(s, bcp47(lang)); } catch { /* bỏ qua */ } };
    const r = kq?.ketQua;

    return createPortal(
        <div className="pt-nen" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onDong(); }}>
            <div className="pt-hop" role="dialog" aria-modal="true" aria-label="Phân tích ngữ pháp kèm nghĩa">
                <div className="pt-dau">
                    <h3><i className="fas fa-diagram-project"></i> Phân tích ngữ pháp kèm nghĩa</h3>
                    <button type="button" className="icon-btn" aria-label="Đóng" onClick={onDong}><i className="fas fa-times"></i></button>
                </div>
                <div className="pt-cau">
                    <strong lang={lang ? bcp47(lang) : undefined}>{text}</strong>
                    {r && (
                        <button type="button" className="np-loa" aria-label={`Nghe: ${text}`} onClick={() => nghe(text)}>
                            <i className="fas fa-volume-high"></i>
                        </button>
                    )}
                    {kq?.tenNgonNgu && <span className="pt-the">{kq.tenNgonNgu}</span>}
                </div>

                {!r && !loi && <p className="px-mo-ta"><i className="fas fa-spinner fa-spin"></i> Đang phân tích…</p>}
                {loi && <p className="px-mo-ta pa-loi" role="alert">{loi}</p>}

                {r && (
                    <div className="pt-than">
                        <section>
                            <h4>Nghĩa</h4>
                            <p className="pt-nghia">{r.nghia}</p>
                        </section>
                        {r.cauTruc && (
                            <section>
                                <h4>Cấu trúc câu</h4>
                                <p><code>{r.cauTruc}</code></p>
                            </section>
                        )}
                        {r.thanhPhan?.length > 0 && (
                            <section>
                                <h4>Từng thành phần</h4>
                                <ul className="pt-thanh-phan">
                                    {r.thanhPhan.map((t, i) => (
                                        <li key={`${t.cum}${i}`}>
                                            <button type="button" className="np-loa" aria-label={`Nghe: ${t.cum}`} onClick={() => nghe(t.cum)}>
                                                <i className="fas fa-volume-low"></i>
                                            </button>
                                            <span className="pt-cum" lang={bcp47(lang)}>{t.cum}</span>
                                            {t.phienAm && <small className="pt-phien-am">{t.phienAm}</small>}
                                            {t.vaiTro && <span className="pt-vai-tro">{t.vaiTro}</span>}
                                            <span className="pt-nghia-cum">{t.nghia}</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                        {r.nguPhap?.length > 0 && (
                            <section>
                                <h4>Ngữ pháp dùng trong câu</h4>
                                {r.nguPhap.map((g, i) => (
                                    <div key={`${g.ten}${i}`} className="pt-ngu-phap">
                                        <div className="pt-ngu-phap-dau">
                                            <strong>{g.ten}</strong>
                                            {layNgonNgu(lang).coNguPhap && (
                                                <button type="button" className="lt-ke-hoach-link" onClick={() => { onDong(); moNguPhap({ q: g.ten, lang }); }}>
                                                    Xem công thức <i className="fas fa-arrow-right"></i>
                                                </button>
                                            )}
                                        </div>
                                        {g.trich && <p className="pt-trich" lang={bcp47(lang)}>« {g.trich} »</p>}
                                        {g.congThuc && <p><code>{g.congThuc}</code></p>}
                                        <p>{g.giaiThich}</p>
                                    </div>
                                ))}
                            </section>
                        )}
                        {r.luuY?.length > 0 && (
                            <section>
                                <h4><i className="fas fa-lightbulb"></i> Lưu ý</h4>
                                <ul className="np-dung">{r.luuY.map((m) => <li key={m}>{m}</li>)}</ul>
                            </section>
                        )}
                        <p className="px-goi-y">
                            Phân tích do AI tạo, nên đối chiếu khi cần độ chính xác cao.
                            {kq.conLuot != null && ` Còn ${kq.conLuot} lượt hôm nay (câu đã có người phân tích thì không tính lượt).`}
                        </p>
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}
