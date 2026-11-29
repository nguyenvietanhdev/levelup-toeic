import { useCallback, useEffect, useRef, useState } from 'react';
import {
    dsBai, themBai, xoaBai, layNhac, docChon, ghiChon, coKho, MAC_DINH, TRON, TOI_DA_MB_MOI_BAI, TOI_DA_BAI,
} from '@lib/nhacNen.js';
import { dangPhatBgm, stopPracticeBgm, startPracticeBgm } from '@game/uiSounds.js';

const mb = (b) => `${(b / 1024 / 1024).toFixed(1)} MB`;

/**
 * Chọn nhạc nền luyện tập: nhạc mặc định, một bài của bạn, hoặc trộn các bài của bạn. Nhạc tải từ
 * máy lên được lưu ngay trong trình duyệt này (không lên server).
 */
export default function QuanLyNhacNen() {
    const [ds, setDs] = useState([]);
    const [chon, setChon] = useState(docChon);
    const [bao, setBao] = useState('');
    const [dang, setDang] = useState(false);
    const [ngheThu, setNgheThu] = useState(null); // id đang nghe thử
    const audio = useRef(null);
    const oFile = useRef(null);

    const tai = useCallback(() => dsBai().then(setDs).catch(() => setDs([])), []);
    useEffect(() => { tai(); }, [tai]);
    useEffect(() => () => { audio.current?.pause(); }, []);

    const doiChon = (v) => {
        ghiChon(v);
        setChon(v);
        // Đang luyện mà có nhạc: phát ngay bài vừa chọn.
        if (dangPhatBgm()) { stopPracticeBgm(); startPracticeBgm(0.25); }
    };

    const them = async (e) => {
        const files = e.target.files;
        if (!files?.length) return;
        setDang(true);
        setBao('');
        try {
            const r = await themBai(files);
            await tai();
            setBao([r.them ? `Đã thêm ${r.them} bài.` : '', ...r.loi].filter(Boolean).join(' · '));
        } catch {
            setBao('Không lưu được nhạc vào trình duyệt.');
        } finally {
            setDang(false);
            if (oFile.current) oFile.current.value = '';
        }
    };

    const xoa = async (id) => {
        if (ngheThu === id) { audio.current?.pause(); setNgheThu(null); }
        await xoaBai(id);
        setChon(docChon());
        await tai();
    };

    const nghe = async (id) => {
        audio.current?.pause();
        if (ngheThu === id) { setNgheThu(null); return; }
        const blob = await layNhac(id);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = new Audio(url);
        a.volume = 0.5;
        a.onended = () => { setNgheThu(null); URL.revokeObjectURL(url); };
        audio.current = a;
        setNgheThu(id);
        a.play().catch(() => setNgheThu(null));
    };

    if (!coKho()) return <p className="setting-hint">Trình duyệt này không cho lưu nhạc (chế độ riêng tư?) — dùng nhạc mặc định.</p>;
    const tong = ds.reduce((s, b) => s + (b.kichThuoc || 0), 0);

    return (
        <div className="nhac-nen" role="radiogroup" aria-label="Chọn nhạc nền">
            <label className="nhac-nen-dong">
                <input type="radio" name="nhac-nen" checked={chon === MAC_DINH} onChange={() => doiChon(MAC_DINH)} />
                <span>Nhạc mặc định</span>
            </label>
            {ds.length >= 2 && (
                <label className="nhac-nen-dong">
                    <input type="radio" name="nhac-nen" checked={chon === TRON} onChange={() => doiChon(TRON)} />
                    <span><i className="fas fa-shuffle"></i> Trộn các bài của tôi</span>
                </label>
            )}
            {ds.map((b) => (
                <div key={b.id} className="nhac-nen-dong">
                    <label>
                        <input type="radio" name="nhac-nen" checked={chon === b.id} onChange={() => doiChon(b.id)} />
                        <span>{b.ten} <small>({mb(b.kichThuoc)})</small></span>
                    </label>
                    <button type="button" className="icon-btn" aria-label={`${ngheThu === b.id ? 'Dừng' : 'Nghe thử'} ${b.ten}`} onClick={() => nghe(b.id)}>
                        <i className={`fas ${ngheThu === b.id ? 'fa-stop' : 'fa-play'}`}></i>
                    </button>
                    <button type="button" className="icon-btn" aria-label={`Xoá ${b.ten}`} onClick={() => xoa(b.id)}>
                        <i className="fas fa-trash"></i>
                    </button>
                </div>
            ))}
            <div className="nhac-nen-them">
                <input ref={oFile} type="file" accept="audio/*" multiple hidden id="nhac-nen-file" onChange={them} />
                <label htmlFor="nhac-nen-file" className={`btn btn-secondary${dang ? ' disabled' : ''}`}>
                    <i className={`fas ${dang ? 'fa-spinner fa-spin' : 'fa-plus'}`}></i> Thêm nhạc từ máy
                </label>
                <small>
                    {ds.length}/{TOI_DA_BAI} bài · {mb(tong)} · tối đa {TOI_DA_MB_MOI_BAI} MB mỗi bài. Lưu trong trình duyệt này, không gửi lên server.
                </small>
            </div>
            {bao && <p className="setting-hint" role="status">{bao}</p>}
        </div>
    );
}
