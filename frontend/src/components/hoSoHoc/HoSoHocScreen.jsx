import { useCallback, useEffect, useRef, useState } from 'react';
import { useGame } from '@game/GameContext.jsx';
import { GameLogic } from '@game/gameLogic.js';
import { useAuth } from '@components/auth/AuthContext.jsx';
import { Notification } from '@ui/Toaster.jsx';
import { HoSoHocAPI } from '@api/hoSoHoc.js';
import { isSpeechSupported, speechLangFor } from '@lib/speechInput.js';
import { moNguPhap, NGU_PHAP_THEO_KHUNG } from '@lib/nguPhapLienKet.js';
import { useGhiAm } from '../conversation/useGhiAm.js';
import PanelToeic from './PanelToeic.jsx';
import PanelBang from './PanelBang.jsx';
import { useHoiKhiThoat } from '../ai/aiExitGuard.js';
import { getVocabLang } from '@api/vocabulary.js';
import { bcp47, chuanMa } from '@lib/ngonNgu.js';

/** Chỉ mục tiêu đã có đủ nội dung mới chọn được, để không hứa lộ trình chưa tồn tại. */
const MUC_TIEU = [
    { key: 'giao-tiep', ten: 'Giao tiếp', icon: 'fa-comments', moTa: 'Nói được câu tự nhiên trong đời sống hằng ngày.' },
    { key: 'toeic', ten: 'TOEIC', icon: 'fa-file-lines', moTa: 'Theo dõi điểm từng Part, dự đoán điểm thi.' },
    { key: 'ielts', ten: 'IELTS', icon: 'fa-graduation-cap', moTa: 'Band Viết, Nói theo tiêu chí IELTS, đủ 4 kỹ năng. Cần học tiếng Anh.' },
    { key: 'hsk', ten: 'HSK', icon: 'fa-language', moTa: '4 kỹ năng theo tiêu chí HSK. Cần học tiếng Trung.' },
    { key: 'jlpt', ten: 'JLPT', icon: 'fa-torii-gate', moTa: 'Nền tảng câu tiếng Nhật: trợ từ, thì, thể て, giao tiếp. Cần học tiếng Nhật.' },
    { key: 'topik', ten: 'TOPIK', icon: 'fa-language', moTa: 'Nền tảng câu tiếng Hàn: trợ từ, thì, phủ định, giao tiếp. Cần học tiếng Hàn.' },
];

/**
 * Mục tiêu có phần "nền tảng câu" từ test đầu vào của một ngôn ngữ (khớp MUC_TIEU_NEN_TANG ở
 * backend/services/hoSoHoc.js), kèm lời mời làm test.
 */
const NEN_TANG = {
    hsk: { lang: 'zh', moTa: 'Làm bài test tiếng Trung khoảng 8 phút: trật tự câu, 了/过/没, lượng từ, mẫu câu giao tiếp và nghe. Hệ thống tìm chỗ bạn đang vướng và thêm bài luyện vào lộ trình HSK.' },
    jlpt: { lang: 'ja', moTa: 'Làm bài test tiếng Nhật khoảng 8 phút: trợ từ は/が/を/に/で, thì lịch sự, thể て, mẫu câu giao tiếp và nghe. Hệ thống tìm chỗ bạn đang vướng để bạn luyện đúng chỗ.' },
    topik: { lang: 'ko', moTa: 'Làm bài test tiếng Hàn khoảng 8 phút: trợ từ 은/는·이/가·을/를, thì, phủ định, mẫu câu giao tiếp và nghe. Hệ thống tìm chỗ bạn đang vướng để bạn luyện đúng chỗ.' },
};

/** Chọn mục tiêu. Mục chưa có nội dung ghi "Sắp có" và không bấm được. */
function LuoiMucTieu({ dangChon, dang, onChon }) {
    return (
        <div className="hs-muc-tieu">
            {MUC_TIEU.map((m) => (
                <button
                    key={m.key}
                    type="button"
                    className={`hs-muc ${m.khoa ? 'is-khoa' : ''} ${dangChon === m.key ? 'is-chon' : ''}`}
                    aria-pressed={dangChon === m.key}
                    disabled={!!m.khoa || dang}
                    onClick={() => onChon(m.key)}
                >
                    <i className={`fas ${m.icon}`}></i>
                    <strong>{m.ten}</strong>
                    <small>{m.moTa}</small>
                </button>
            ))}
        </div>
    );
}

const NHAN_MUC = { yeu: 'Cần luyện', 'dang-len': 'Đang lên', vung: 'Vững', 'chua-du': 'Chưa đủ dữ liệu' };

const dungPhat = () => {
    try { GameLogic.stopSpeaking?.(); } catch { /* chưa phát gì */ }
};
/** Đọc bằng giọng của ngôn ngữ bài test, không để máy đoán theo mặt chữ. */
const phat = (text, lang = 'en') => {
    if (!text) return;
    dungPhat();
    try { GameLogic.speakWord(text, bcp47(lang)); } catch { /* không đọc được thì thôi */ }
};

const TEN_NGON_NGU = { en: 'tiếng Anh', zh: 'tiếng Trung', ja: 'tiếng Nhật', ko: 'tiếng Hàn' };
const KY_NGHE = ['nghe', 'zh-nghe', 'ja-nghe', 'ko-nghe'];

/**
 * Kết quả test và chẩn đoán — dùng chung cho hồ sơ Giao tiếp (tiếng Anh) và nền tảng câu
 * tiếng Trung của mục tiêu HSK. `kq` = `{ trinhDo, soVoiTruoc, kyNang, chanDoan }`.
 */
function KetQuaTest({ kq, canXem, dang, onLuyen, onLamLai, onLoTrinh }) {
    const soVoi = kq.soVoiTruoc;
    return (
        <>
            <div className="px-so">
                <div><strong>{kq.trinhDo.nhan}</strong><span>Trình độ ước lượng</span></div>
                <div><strong>{kq.trinhDo.diem}/100</strong><span>Điểm chung</span></div>
                <div>
                    <strong>{soVoi ? `${soVoi.chenh >= 0 ? '+' : ''}${soVoi.chenh}` : '—'}</strong>
                    <span>{soVoi ? `So với lần trước (${soVoi.soKyNang} kỹ năng chung)` : 'So với lần test trước'}</span>
                </div>
            </div>

            <h3 className="hs-tieu-de">Kỹ năng</h3>
            <ul className="hs-ky-nang">
                {kq.kyNang.map((k) => (
                    <li key={k.key}>
                        <div className="hs-ky-nang-dau">
                            <span><i className={`fas ${k.icon}`}></i> {k.ten}</span>
                            <span className={`hs-nhan is-${k.muc}`}>{NHAN_MUC[k.muc]}</span>
                        </div>
                        {k.duDuLieu && <div className="hs-thanh"><span className={`is-${k.muc}`} style={{ width: `${k.diem}%` }}></span></div>}
                    </li>
                ))}
            </ul>

            {kq.chanDoan?.length > 0 && (
                <>
                    <h3 className="hs-tieu-de">Chẩn đoán</h3>
                    <ul className="px-sai-ds">
                        {kq.chanDoan.map((c) => (
                            <li key={c.kyNang}>
                                <strong>{c.ten}:</strong> {c.nhan}
                                <small>{c.viec}</small>
                                {!KY_NGHE.includes(c.kyNang) && (
                                    <button type="button" className="lt-ke-hoach-link" onClick={() => onLuyen(c.kyNang)}>
                                        Luyện khung này
                                    </button>
                                )}
                                {NGU_PHAP_THEO_KHUNG[c.kyNang] && (
                                    <button type="button" className="lt-ke-hoach-link" onClick={() => moNguPhap(NGU_PHAP_THEO_KHUNG[c.kyNang])}>
                                        Xem công thức
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {canXem?.length > 0 && (
                <>
                    <h3 className="hs-tieu-de">Câu cần xem lại</h3>
                    <ul className="px-sai-ds">
                        {canXem.map((c) => (
                            <li key={c.de}>
                                {c.dapAn}
                                {c.pinyin && <small className="px-pinyin">{c.pinyin}</small>}
                                <small>{c.de}</small>
                                {c.cuaBan && <small>{c.daNoi ? 'Máy nghe được' : 'Bạn gõ'}: {c.cuaBan}</small>}
                            </li>
                        ))}
                    </ul>
                </>
            )}

            <p className="px-goi-y">Đây là ước lượng ban đầu từ 15 câu và sẽ chính xác dần khi bạn luyện. Bộ nhận giọng nói đôi khi nghe nhầm nên điểm nói có thể thấp hơn thực tế.</p>
            <div className="px-nut">
                <button type="button" className="btn btn-primary" onClick={onLoTrinh}>
                    <i className="fas fa-route"></i> Xem lộ trình hôm nay
                </button>
                <button type="button" className="btn btn-secondary" disabled={dang} onClick={onLamLai}>Làm lại test</button>
            </div>
        </>
    );
}

/** Lời mời làm test lần đầu. */
function MoiLamTest({ moTa, coMic, dang, onBatDau }) {
    return (
        <>
            <p className="px-mo-ta">{moTa}</p>
            <p className="px-goi-y">
                {coMic
                    ? 'Bài test có phần nói, hãy chuẩn bị micro. Không tiện nói thì chuyển sang gõ ở từng câu.'
                    : 'Trình duyệt này chưa nhận được giọng nói nên phần nói sẽ đổi thành gõ, và kỹ năng Nói chưa được đánh giá. Muốn đánh giá cả phần nói, hãy mở bằng Chrome hoặc Edge.'}
            </p>
            <div className="px-nut">
                <button type="button" className="btn btn-primary" disabled={dang} onClick={onBatDau}>
                    <i className="fas fa-play"></i> Bắt đầu test
                </button>
            </div>
        </>
    );
}

/**
 * Mục tiêu & bài test: chọn mục tiêu → test đầu vào (chọn, gõ, nói, nghe) → chẩn đoán.
 * Đáp án chỉ về client khi đã nộp xong cả bài, và trong lúc test không báo đúng/sai để
 * câu trước không ảnh hưởng tâm lý câu sau.
 */
export default function HoSoHocScreen({ active }) {
    const { showScreen } = useGame();
    const { isLoggedIn } = useAuth();
    const coMic = isSpeechSupported();
    // Ngôn ngữ của bài test đang làm: nghe micro, đọc câu nghe và lời nhắc đều theo nó.
    const [langTest, setLangTest] = useState(chuanMa(getVocabLang()));
    const ghi = useGhiAm(speechLangFor(langTest));

    const [hoSo, setHoSo] = useState(null);
    const [pha, setPha] = useState('hoSo'); // hoSo | test
    const [buoiId, setBuoiId] = useState('');
    const [cau, setCau] = useState(null);
    const [nhap, setNhap] = useState('');
    const [goThay, setGoThay] = useState(false);
    const [dang, setDang] = useState(false);
    const [baoMic, setBaoMic] = useState('');
    const [loiTest, setLoiTest] = useState('');
    const [canXem, setCanXem] = useState(null);
    const oNhap = useRef(null);

    const dangGhi = ghi.trangThai === 'ghi';

    useHoiKhiThoat('ho-so-hoc-screen', pha === 'test', {
        tieuDe: 'Thoát bài test?',
        noiDung: 'Bài test chưa xong sẽ không được lưu và phải làm lại từ đầu. Bạn có chắc chắn muốn thoát?',
    });

    useEffect(() => {
        if (active) return undefined;
        dungPhat();
        ghi.lamLai();
        setPha('hoSo');
        setCau(null);
        setCanXem(null);
        return undefined;
    }, [active, ghi.lamLai]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!active || !isLoggedIn || pha !== 'hoSo') return undefined;
        let huy = false;
        HoSoHocAPI.get()
            .then((d) => { if (!huy) setHoSo(d); })
            .catch((e) => { if (!huy) Notification.error(e.message); });
        return () => { huy = true; };
    }, [active, isLoggedIn, pha]);

    // Câu mới: xoá trạng thái câu trước; câu nghe tự phát; câu gõ đặt sẵn con trỏ.
    useEffect(() => {
        if (!cau) return;
        setNhap('');
        setGoThay(false);
        setBaoMic('');
        ghi.lamLai();
        if (cau.loai === 'nghe') phat(cau.doc, cau.lang);
        if (cau.loai === 'go') oNhap.current?.focus();
    }, [cau]); // eslint-disable-line react-hooks/exhaustive-deps

    /** Đổi mục tiêu không xoá gì: hồ sơ của mục tiêu kia vẫn còn khi đổi lại. */
    const doiMucTieu = async (mucTieu, diemMucTieu) => {
        if (dang) return;
        setDang(true);
        try {
            setHoSo(await HoSoHocAPI.datMucTieu(mucTieu, diemMucTieu));
            setCanXem(null);
        } catch (e) {
            Notification.error(e.message);
        } finally {
            setDang(false);
        }
    };

    /** `lang`: 'en' = test Giao tiếp (đặt mục tiêu Giao tiếp); 'zh' / 'ja' / 'ko' = nền tảng câu cho HSK / JLPT / TOPIK. */
    const moTest = async (lang = 'en') => {
        if (dang) return;
        setDang(true);
        setLoiTest('');
        try {
            if (lang === 'en') await HoSoHocAPI.datMucTieu('giao-tiep');
            const r = await HoSoHocAPI.moTest(coMic, lang);
            setLangTest(r.lang || lang);
            setBuoiId(r.id);
            setCau(r.cau);
            setCanXem(null);
            setPha('test');
        } catch (e) {
            Notification.error(e.message);
        } finally {
            setDang(false);
        }
    };

    const nop = useCallback(async (body) => {
        if (dang || !cau) return;
        setDang(true);
        dungPhat();
        try {
            const r = await HoSoHocAPI.traLoi(buoiId, { i: cau.i, ...body });
            if (r.xong) {
                setHoSo(r.hoSo);
                setCanXem(r.canXem || []);
                setCau(null);
                setPha('hoSo');
            } else {
                setCau(r.cau);
            }
        } catch (e) {
            // Server có thể đã giữ chỗ câu này nên không gửi lại được: báo và cho mở lại bài.
            setLoiTest(e.message);
        } finally {
            setDang(false);
        }
    }, [dang, cau, buoiId]);

    // Micro dừng hẳn (đã chờ nốt phần chữ cuối) → nộp luôn câu vừa nói.
    useEffect(() => {
        if (ghi.trangThai !== 'xong') return;
        const chu = (ghi.chu || '').trim();
        const conLoi = !!ghi.loi;
        ghi.xongGui();
        if (pha !== 'test' || dang) return;
        if (chu) nop({ traLoi: chu, cach: 'noi' });
        else if (!conLoi) setBaoMic('Chưa nghe rõ — thử nói lại, hoặc chuyển sang gõ.');
    }, [ghi.trangThai]); // eslint-disable-line react-hooks/exhaustive-deps

    const bamMic = () => {
        if (dangGhi) { ghi.dung(); return; }
        if (ghi.trangThai === 'nghi') {
            setBaoMic('');
            ghi.batDau();
        }
    };

    const guiGo = (e) => {
        e.preventDefault();
        const chu = nhap.trim();
        if (chu) nop({ traLoi: chu, cach: 'go' });
    };

    /** Mở thẳng Phản xạ câu ở khung này; thẻ quy tắc tự hiện nếu cần. */
    const luyenKhung = (khung) => {
        try { sessionStorage.setItem('levelup.phanXa.khung', khung); } catch { /* mở tổng quan */ }
        showScreen('phan-xa-screen');
    };

    const canNoi = cau?.loai === 'noi' && !goThay;
    const canGo = cau?.loai === 'go' || (cau?.loai === 'noi' && goThay);

    return (
        <div id="ho-so-hoc-screen" className={`screen ${active ? 'active' : ''}`}>
            <div className="screen-header">
                <button className="back-btn-screen icon-btn" onClick={() => showScreen('home-screen')}>
                    <i className="fas fa-arrow-left"></i>
                </button>
                <h2><i className="fas fa-bullseye"></i> Mục tiêu &amp; bài test</h2>
            </div>

            <div className="px-wrap">
                {!isLoggedIn && <p className="px-mo-ta">Đăng nhập để lập hồ sơ và lộ trình riêng.</p>}

                {isLoggedIn && pha === 'hoSo' && hoSo && (
                    <>
                        <h3 className="hs-tieu-de hs-tieu-de-dau">{hoSo.mucTieu ? 'Mục tiêu đang theo' : 'Bạn muốn học để làm gì?'}</h3>
                        <LuoiMucTieu dangChon={hoSo.mucTieu} dang={dang} onChon={doiMucTieu} />
                    </>
                )}

                {isLoggedIn && pha === 'hoSo' && ['ielts', 'hsk'].includes(hoSo?.mucTieu) && (
                    <PanelBang bang={hoSo.bang} dang={dang} onDatDiem={(d) => doiMucTieu(hoSo.mucTieu, d)} />
                )}

                {isLoggedIn && pha === 'hoSo' && NEN_TANG[hoSo?.mucTieu] && hoSo.nenTang && (
                    <>
                        <h3 className="hs-tieu-de">Nền tảng câu {TEN_NGON_NGU[NEN_TANG[hoSo.mucTieu].lang]}</h3>
                        {hoSo.nenTang.testNgay ? (
                            <KetQuaTest
                                kq={hoSo.nenTang}
                                canXem={canXem}
                                dang={dang}
                                onLuyen={luyenKhung}
                                onLamLai={() => moTest(NEN_TANG[hoSo.mucTieu].lang)}
                                onLoTrinh={() => showScreen('lo-trinh-screen')}
                            />
                        ) : (
                            <MoiLamTest
                                moTa={NEN_TANG[hoSo.mucTieu].moTa}
                                coMic={coMic}
                                dang={dang}
                                onBatDau={() => moTest(NEN_TANG[hoSo.mucTieu].lang)}
                            />
                        )}
                    </>
                )}

                {isLoggedIn && pha === 'hoSo' && hoSo?.mucTieu === 'toeic' && (
                    <PanelToeic toeic={hoSo.toeic} dang={dang} onDatDiem={(d) => doiMucTieu('toeic', d)} />
                )}

                {isLoggedIn && pha === 'hoSo' && hoSo?.mucTieu === 'giao-tiep' && !hoSo.testNgay && (
                    <MoiLamTest
                        moTa="Làm bài test khoảng 8 phút. Hệ thống sẽ tìm ra chỗ bạn đang vướng và sắp lộ trình theo đó."
                        coMic={coMic}
                        dang={dang}
                        onBatDau={() => moTest('en')}
                    />
                )}

                {isLoggedIn && pha === 'hoSo' && hoSo?.mucTieu === 'giao-tiep' && hoSo.testNgay && (
                    <KetQuaTest
                        kq={hoSo}
                        canXem={canXem}
                        dang={dang}
                        onLuyen={luyenKhung}
                        onLamLai={() => moTest('en')}
                        onLoTrinh={() => showScreen('lo-trinh-screen')}
                    />
                )}

                {pha === 'test' && cau && (
                    <>
                        <div className="px-dau"><span>Câu {cau.i + 1}/{cau.tong} · {cau.tenKyNang}</span></div>
                        <div className="px-gio" aria-hidden="true"><span style={{ width: `${(cau.i / cau.tong) * 100}%` }}></span></div>

                        {loiTest ? (
                            <>
                                <p className="px-mo-ta">{loiTest}</p>
                                <div className="px-nut">
                                    <button type="button" className="btn btn-primary" disabled={dang} onClick={() => moTest(langTest)}>Làm lại từ đầu</button>
                                </div>
                            </>
                        ) : (
                            <>
                                {cau.loai === 'nghe' && (
                                    <div className="px-nut hs-nghe">
                                        <button type="button" className="btn btn-secondary" onClick={() => phat(cau.doc, cau.lang)}>
                                            <i className="fas fa-volume-high"></i> Nghe lại
                                        </button>
                                    </div>
                                )}
                                <p className="px-vi">{cau.vi || cau.hoi}</p>

                                {cau.lua && (
                                    <div className="hs-lua">
                                        {cau.lua.map((x) => (
                                            <button key={x} type="button" className="btn btn-secondary" disabled={dang} onClick={() => nop({ chon: x })}>{x}</button>
                                        ))}
                                    </div>
                                )}

                                {canNoi && (
                                    <div className="hs-noi">
                                        <button
                                            type="button"
                                            className={`px-mic ${dangGhi ? 'is-ghi' : ''}`}
                                            disabled={dang}
                                            aria-label={dangGhi ? 'Dừng nói' : 'Bắt đầu nói'}
                                            onClick={bamMic}
                                        >
                                            <i className={`fas ${dangGhi ? 'fa-stop' : 'fa-microphone'}`}></i>
                                        </button>
                                        <p className="px-goi-y">{dangGhi ? (ghi.chu || 'Đang nghe… chạm để dừng.') : `Chạm micro, nói câu ${TEN_NGON_NGU[langTest]}, chạm lần nữa để nộp.`}</p>
                                        {(ghi.loi || baoMic) && <p className="px-goi-y">{ghi.loi || baoMic}</p>}
                                    </div>
                                )}

                                {canGo && (
                                    <form className="px-nhap" onSubmit={guiGo}>
                                        <input
                                            ref={oNhap}
                                            value={nhap}
                                            disabled={dang}
                                            maxLength={200}
                                            autoComplete="off"
                                            placeholder={langTest === 'zh' ? 'Gõ câu tiếng Trung (chữ Hán)…' : `Gõ câu ${TEN_NGON_NGU[langTest] || 'tiếng Anh'}…`}
                                            onChange={(e) => setNhap(e.target.value)}
                                        />
                                        <button type="submit" className="btn btn-primary" disabled={dang || !nhap.trim()}>Gửi</button>
                                    </form>
                                )}

                                {(canNoi || canGo) && (
                                    <div className="px-nut">
                                        {canNoi && (
                                            <button type="button" className="btn btn-secondary" disabled={dang || dangGhi} onClick={() => setGoThay(true)}>
                                                Không tiện nói — gõ thay
                                            </button>
                                        )}
                                        {/* Câu nói mà chưa biết cũng là bằng chứng cho kỹ năng Nói; câu đã chuyển sang gõ thì không. */}
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            disabled={dang || dangGhi}
                                            onClick={() => nop({ traLoi: '', cach: canNoi ? 'noi' : 'go' })}
                                        >
                                            Chưa biết
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
