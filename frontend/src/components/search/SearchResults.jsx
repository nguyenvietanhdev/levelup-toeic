import { useState, useEffect, useRef, useCallback } from 'react';
import { Utils } from '@lib/utils.js';
import { Modal } from '@ui/Modal.jsx';
import { GameLogic } from '@game/gameLogic.js';
import { TopicSelector } from '@components/vocab/topic/topicSelector.js';
import { VocabularyAPI } from '@api/vocabulary.js';
import { FavoritesAPI } from '@api/favorites.js';
import BangPhanTich from './BangPhanTich.jsx';
import { PhanTichAPI } from '@api/phanTichCau.js';
import { layNgonNgu } from '@lib/ngonNgu.js';

function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

export default function SearchResults() {
    const [results, setResults] = useState([]);
    const [query, setQuery] = useState('');
    const [visible, setVisible] = useState(false);
    const [favorites, setFavorites] = useState(new Set());
    // Câu đang mở bảng "Phân tích ngữ pháp kèm nghĩa" (null = đóng).
    const [phanTich, setPhanTich] = useState(null);
    // Các câu đã phân tích gần đây (theo tài khoản) — hiện khi bấm vào ô tìm kiếm mà chưa gõ gì.
    const [lichSu, setLichSu] = useState([]);
    const [xemLichSu, setXemLichSu] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const input = document.getElementById('search-input');
        if (!input) return;

        const handleInput = Utils.debounce(async (e) => {
            const q = e.target.value.trim();
            setQuery(q);
            if (!q) { setVisible(false); setResults([]); moLichSu(); return; }
            setXemLichSu(false);
            // Hiện NGAY: dòng "Phân tích ngữ pháp kèm nghĩa" luôn có, không chờ kết quả từ vựng.
            setVisible(true);

            const res = await VocabularyAPI.search(q, 20).catch(() => null);
            setResults(res?.success ? (res.data || []) : []);
        }, 300);

        // Bấm vào ô khi chưa gõ gì: hiện các câu đã phân tích gần đây.
        const handleFocus = () => { if (!input.value.trim()) moLichSu(); };
        input.addEventListener('input', handleInput);
        input.addEventListener('focus', handleFocus);
        return () => {
            input.removeEventListener('input', handleInput);
            input.removeEventListener('focus', handleFocus);
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    /** Tải và hiện lịch sử phân tích (lỗi / chưa đăng nhập / rỗng thì thôi, không báo). */
    function moLichSu() {
        PhanTichAPI.lichSu()
            .then((ds) => {
                const input = document.getElementById('search-input');
                if (input?.value.trim()) return; // người dùng đã gõ trong lúc chờ
                setLichSu(Array.isArray(ds) ? ds : []);
                setXemLichSu(Array.isArray(ds) && ds.length > 0);
            })
            .catch(() => setXemLichSu(false));
    }

    const xoaMot = async (e, id) => {
        e.stopPropagation();
        setLichSu((ds) => {
            const con = ds.filter((d) => d.id !== id);
            if (!con.length) setXemLichSu(false);
            return con;
        });
        await PhanTichAPI.xoaLichSu(id).catch(() => {});
    };
    const xoaHet = async (e) => {
        e.stopPropagation();
        setLichSu([]);
        setXemLichSu(false);
        await PhanTichAPI.xoaLichSu().catch(() => {});
    };

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target) && e.target.id !== 'search-input') {
                setVisible(false);
                setXemLichSu(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    useEffect(() => {
        window._reactClearSearch = () => { setVisible(false); setResults([]); setXemLichSu(false); };
        return () => { delete window._reactClearSearch; };
    }, []);

    useEffect(() => {
        FavoritesAPI.list().then(res => {
            if (res.success && res.data) {
                setFavorites(new Set(res.data.map(w => w.en?.toLowerCase())));
            }
        });
    }, []);

    const toggleFavorite = useCallback(async (e, word) => {
        e.stopPropagation();
        const key = word.en?.toLowerCase();
        const isFav = favorites.has(key);
        setFavorites(prev => {
            const next = new Set(prev);
            isFav ? next.delete(key) : next.add(key);
            return next;
        });
        if (isFav) {
            await FavoritesAPI.remove(word.en);
        } else {
            await FavoritesAPI.add(word);
        }
    }, [favorites]);

    const bangPhanTich = phanTich && <BangPhanTich text={phanTich} onDong={() => setPhanTich(null)} />;

    if (!query && xemLichSu && lichSu.length) {
        return (
            <>
                <div id="search-results" className="search-results active" ref={ref}>
                    <div className="search-results-header">
                        <span className="search-topic-badge"><i className="fas fa-clock-rotate-left"></i> Phân tích gần đây</span>
                        <button type="button" className="search-lich-su-xoa-het" onClick={xoaHet}>Xoá hết</button>
                    </div>
                    {lichSu.map((d) => (
                        <div
                            key={d.id}
                            role="button"
                            tabIndex={0}
                            className="search-result-item search-lich-su"
                            onClick={() => { setXemLichSu(false); setPhanTich(d.text); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') { setXemLichSu(false); setPhanTich(d.text); } }}
                        >
                            <i className="fas fa-diagram-project"></i>
                            <span>
                                <strong>{layNgonNgu(d.lang).co || ''} {d.text}</strong>
                                {d.nghia && <small>{d.nghia}</small>}
                            </span>
                            <button type="button" className="search-lich-su-xoa" aria-label={`Xoá khỏi lịch sử: ${d.text}`} onClick={(e) => xoaMot(e, d.id)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                    ))}
                </div>
                {bangPhanTich}
            </>
        );
    }

    if (!visible || !query) {
        return <><div id="search-results" className="search-results"></div>{bangPhanTich}</>;
    }

    const moPhanTich = () => {
        setVisible(false);
        setPhanTich(query);
    };

    const highlight = (text, q) => {
        if (!q || !text) return text;
        const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    };

    const speak = (e, en) => {
        e.stopPropagation();
        if (en) GameLogic.speakWord(en);
    };

    const showWordDetail = (word) => {
        setVisible(false);
        const input = document.getElementById('search-input');
        if (input) input.value = '';
        window._reactClearSearch?.();

        Modal.show({
            title: word.en,
            content: `
                <div class="word-detail">
                    ${word.image ? `
                        <img src="${escapeHtml(word.image)}" class="word-detail-image" alt="${escapeHtml(word.en)}"
                             class="js-hide-on-error">
                    ` : ''}

                    <div class="word-detail-phonetic">${escapeHtml(word.phonetic || '')}</div>

                    <div class="word-detail-type">
                        ${word.type ? `<span class="badge">${escapeHtml(word.type)}</span>` : ''}
                        ${word.part ? `<span class="badge">${escapeHtml(word.part)}</span>` : ''}
                        ${word.source ? `<span class="badge badge-source"><i class="fas fa-folder"></i> ${escapeHtml(word.source)}</span>` : ''}
                    </div>

                    <div class="word-detail-meaning">
                        <h4>Nghĩa tiếng Việt:</h4>
                        <p>${escapeHtml(word.vn || '')}</p>
                    </div>

                    ${word.synonyms ? `
                        <div class="word-detail-synonyms">
                            <h4>Từ đồng nghĩa:</h4>
                            <p>${escapeHtml(word.synonyms)}</p>
                        </div>
                    ` : ''}

                    <button class="btn btn-primary btn-block" id="play-pronunciation-btn">
                        <i class="fas fa-volume-up"></i> Phát âm
                    </button>
                </div>
            `,
            buttons: [
                { text: 'Đóng', className: 'btn-secondary', onClick: () => Modal.close() },
            ],
        });

        setTimeout(() => {
            document.getElementById('play-pronunciation-btn')
                ?.addEventListener('click', () => GameLogic.speakWord(word.en));
        }, 100);
    };

    const topicName = TopicSelector?.getCurrentTopic?.()?.name || 'Từ vựng';

    return (
        <div id="search-results" className="search-results active" ref={ref}>
            {/* Gợi ý ĐẦU TIÊN, luôn có khi đang gõ: phân tích ngữ pháp + nghĩa của chính nội dung đã gõ. */}
            <button type="button" className="search-result-item search-phan-tich" onClick={moPhanTich}>
                <i className="fas fa-diagram-project"></i>
                <span>
                    <strong>Phân tích ngữ pháp kèm nghĩa</strong>
                    <small>«{query}»</small>
                </span>
            </button>

            {results.length > 0 && (
                <div className="search-results-header">
                    <span className="search-topic-badge">
                        <i className="fas fa-book"></i> {topicName}
                    </span>
                    <span className="search-count">{results.length} kết quả</span>
                </div>
            )}

            {results.map((word, i) => {
                const isFav = favorites.has(word.en?.toLowerCase());
                return (
                    <div key={i} className="search-result-item" onClick={() => showWordDetail(word)}>
                        <div className="search-result-word">
                            <span className="search-result-en" dangerouslySetInnerHTML={{ __html: highlight(word.en, query) }} />
                            {word.phonetic && <span className="search-result-phonetic">{word.phonetic}</span>}
                        </div>
                        <div className="search-result-vn" dangerouslySetInnerHTML={{ __html: highlight(word.vn, query) }} />
                        <div className="search-result-meta">
                            {word.type && <span className="search-result-type">{word.type}</span>}
                            {word.part && <span className="search-result-part">{word.part}</span>}
                            {word.source && <span className="search-result-source"><i className="fas fa-folder"></i> {word.source}</span>}
                        </div>
                        <div className="search-result-actions">
                            <button
                                className={`search-result-fav-btn${isFav ? ' active' : ''}`}
                                title={isFav ? 'Bỏ yêu thích' : 'Yêu thích'}
                                onClick={(e) => toggleFavorite(e, word)}
                            >
                                <i className={isFav ? 'fas fa-star' : 'far fa-star'}></i>
                            </button>
                            <button
                                className="search-result-speak-btn"
                                title="Phát âm"
                                onClick={(e) => speak(e, word.en)}
                            >
                                <i className="fas fa-volume-up"></i>
                            </button>
                        </div>
                    </div>
                );
            })}
            {bangPhanTich}
        </div>
    );
}
