/**
 * KHO LÕI NGỮ PHÁP TIẾNG NHẬT — các mẫu JLPT N5–N4, viết tay để tra ngay không tốn AI. Cùng định
 * dạng với kho tiếng Anh/Trung: `vd[].en` là câu ngoại ngữ (tiếng Nhật), `vd[].py` là cách đọc
 * bằng hiragana (katakana giữ nguyên), `vd[].vi` là nghĩa.
 *
 * `id` bắt đầu bằng `ja-`. KHÔNG đổi id của mục đã có: tiến độ luyện và ví dụ thêm lưu theo id.
 */
const NHOM_JA = [
    { key: 'ja-co-ban', ten: 'Câu cơ bản' },
    { key: 'ja-tro-tu', ten: 'Trợ từ' },
    { key: 'ja-dong-tu', ten: 'Thể động từ' },
    { key: 'ja-mau-cau', ten: 'Mẫu câu thường dùng' },
];

const v = (en, py, vi) => ({ en, py, vi });

const MUC_JA = [
    // ── Câu cơ bản ──
    {
        id: 'ja-desu', nhom: 'ja-co-ban', ten: 'N は N です', tuKhoa: 'desu wa la cau danh tu dewa arimasen',
        congThuc: [
            { nhan: 'Khẳng định', ct: 'N1 は N2 です' },
            { nhan: 'Phủ định', ct: 'N1 は N2 ではありません（じゃないです）' },
            { nhan: 'Câu hỏi', ct: 'N1 は N2 ですか' },
        ],
        dung: ['Nói N1 là N2: giới thiệu, xác định người hay vật.'],
        vd: [
            v('私は学生です。', 'わたしはがくせいです。', 'Tôi là học sinh.'),
            v('田中さんは先生ではありません。', 'たなかさんはせんせいではありません。', 'Anh Tanaka không phải giáo viên.'),
            v('これは本ですか。', 'これはほんですか。', 'Đây là quyển sách phải không?'),
        ],
        luuY: 'は làm trợ từ đọc là "wa", không đọc "ha".',
    },
    {
        id: 'ja-tinh-tu', nhom: 'ja-co-ban', ten: 'Tính từ い và な', tuKhoa: 'tinh tu i na adjective kunai',
        congThuc: [
            { nhan: 'Tính từ い', ct: 'Aい です ／ Aくないです' },
            { nhan: 'Tính từ な', ct: 'Aな です ／ A ではありません' },
            { nhan: 'Bổ nghĩa danh từ', ct: 'Aい + N ／ Aな + な + N' },
        ],
        dung: ['Miêu tả tính chất. Hai loại tính từ chia phủ định khác nhau.'],
        vd: [
            v('このかばんは高いです。', 'このかばんはたかいです。', 'Cái túi này đắt.'),
            v('今日は寒くないです。', 'きょうはさむくないです。', 'Hôm nay không lạnh.'),
            v('この部屋は静かです。', 'このへやはしずかです。', 'Căn phòng này yên tĩnh.'),
        ],
        luuY: 'いい (tốt) chia phủ định là よくない, không phải いくない.',
    },
    {
        id: 'ja-aru-iru', nhom: 'ja-co-ban', ten: 'あります và います', tuKhoa: 'arimasu imasu co o ton tai',
        congThuc: [
            { nhan: 'Vật, đồ đạc', ct: 'Nơi chốn に N が あります' },
            { nhan: 'Người, động vật', ct: 'Nơi chốn に N が います' },
        ],
        dung: ['Nói ở đâu có gì / có ai.'],
        vd: [
            v('机の上に本があります。', 'つくえのうえにほんがあります。', 'Trên bàn có quyển sách.'),
            v('公園に子どもがいます。', 'こうえんにこどもがいます。', 'Ở công viên có trẻ con.'),
        ],
        luuY: 'Người và con vật dùng います; đồ vật, cây cối dùng あります.',
    },
    // ── Trợ từ ──
    {
        id: 'ja-wa-ga', nhom: 'ja-tro-tu', ten: 'は và が', tuKhoa: 'wa ga chu de chu ngu tro tu',
        congThuc: [
            { nhan: 'Chủ đề (đã biết)', ct: 'N は ...' },
            { nhan: 'Chủ ngữ mới / nhấn mạnh', ct: 'N が ...' },
            { nhan: 'Đối tượng của 好き、分かる…', ct: 'N が 好きです' },
        ],
        dung: ['は nêu điều đang nói tới; が chỉ ra "chính ai/cái gì", hay dùng trả lời câu hỏi だれ／なに.'],
        vd: [
            v('私は日本人です。', 'わたしはにほんじんです。', 'Tôi là người Nhật.'),
            v('だれが来ましたか。', 'だれがきましたか。', 'Ai đã đến vậy?'),
            v('猫が好きです。', 'ねこがすきです。', 'Tôi thích mèo.'),
        ],
        luuY: 'Từ để hỏi (だれ、なに) làm chủ ngữ luôn đi với が, không đi với は.',
    },
    {
        id: 'ja-wo-ni-de', nhom: 'ja-tro-tu', ten: 'を, に, で', tuKhoa: 'wo o ni de tan ngu dia diem thoi gian phuong tien',
        congThuc: [
            { nhan: 'Tân ngữ', ct: 'N を V' },
            { nhan: 'Thời điểm / nơi đến', ct: 'Giờ に V ／ Nơi に 行きます' },
            { nhan: 'Nơi diễn ra / phương tiện', ct: 'Nơi で V ／ Xe で 行きます' },
        ],
        dung: ['を chỉ cái bị tác động; に chỉ thời điểm, đích đến; で chỉ nơi hành động xảy ra hoặc cách làm.'],
        vd: [
            v('パンを食べます。', 'パンをたべます。', 'Tôi ăn bánh mì.'),
            v('七時に起きます。', 'しちじにおきます。', 'Tôi dậy lúc 7 giờ.'),
            v('図書館で勉強します。', 'としょかんでべんきょうします。', 'Tôi học ở thư viện.'),
            v('バスで行きます。', 'バスでいきます。', 'Tôi đi bằng xe buýt.'),
        ],
        luuY: 'を đọc là "o". Nơi TỒN TẠI dùng に (家にいます), nơi HÀNH ĐỘNG dùng で (家で食べます).',
    },
    {
        id: 'ja-kara-kedo', nhom: 'ja-tro-tu', ten: 'から (vì) và けど (nhưng)', tuKhoa: 'kara kedo vi nhung ly do',
        congThuc: [
            { nhan: 'Lý do', ct: 'Câu lý do + から、kết quả' },
            { nhan: 'Đối lập', ct: 'Câu 1 + けど、câu 2' },
        ],
        dung: ['Nối hai vế câu: から nêu lý do, けど nêu điều trái ngược.'],
        vd: [
            v('時間がありませんから、タクシーで行きます。', 'じかんがありませんから、タクシーでいきます。', 'Vì không có thời gian nên tôi đi taxi.'),
            v('高いですけど、おいしいです。', 'たかいですけど、おいしいです。', 'Đắt nhưng ngon.'),
        ],
        luuY: 'から đứng SAU vế lý do (khác tiếng Việt "vì" đứng trước).',
    },
    // ── Thể động từ ──
    {
        id: 'ja-masu', nhom: 'ja-dong-tu', ten: 'Thể ます', tuKhoa: 'masu masen mashita lich su dong tu',
        congThuc: [
            { nhan: 'Hiện tại / tương lai', ct: 'V-ます ／ V-ません' },
            { nhan: 'Quá khứ', ct: 'V-ました ／ V-ませんでした' },
        ],
        dung: ['Cách nói lịch sự cơ bản của động từ.'],
        vd: [
            v('毎日コーヒーを飲みます。', 'まいにちコーヒーをのみます。', 'Ngày nào tôi cũng uống cà phê.'),
            v('昨日テレビを見ませんでした。', 'きのうテレビをみませんでした。', 'Hôm qua tôi đã không xem TV.'),
            v('日本へ行きました。', 'にほんへいきました。', 'Tôi đã đi Nhật.'),
        ],
        luuY: 'Đuôi ます/です đọc lướt chữ u: "mas", "des".',
    },
    {
        id: 'ja-te-kudasai', nhom: 'ja-dong-tu', ten: 'Thể て + ください', tuKhoa: 'te kudasai nho hay lam on',
        congThuc: [{ nhan: 'Nhờ / đề nghị', ct: 'V-て ください' }],
        dung: ['Nhờ hoặc đề nghị người khác làm gì một cách lịch sự.'],
        vd: [
            v('ちょっと待ってください。', 'ちょっとまってください。', 'Xin đợi một chút.'),
            v('ここに名前を書いてください。', 'ここになまえをかいてください。', 'Hãy viết tên vào đây.'),
        ],
        luuY: 'Nhóm 1 đổi đuôi khi sang thể て: 書く→書いて, 飲む→飲んで, 待つ→待って; riêng 行く→行って.',
    },
    {
        id: 'ja-te-iru', nhom: 'ja-dong-tu', ten: 'V-ている', tuKhoa: 'te iru dang trang thai tiep dien',
        congThuc: [{ nhan: 'Đang làm / trạng thái', ct: 'V-て います' }],
        dung: ['Hành động đang diễn ra, hoặc trạng thái kéo dài (đang sống ở, đã kết hôn…).'],
        vd: [
            v('今、雨が降っています。', 'いま、あめがふっています。', 'Bây giờ trời đang mưa.'),
            v('兄は東京に住んでいます。', 'あにはとうきょうにすんでいます。', 'Anh trai tôi sống ở Tokyo.'),
            v('私は結婚しています。', 'わたしはけっこんしています。', 'Tôi đã kết hôn.'),
        ],
        luuY: '結婚しています là "đang ở trạng thái đã kết hôn", không phải "đang làm đám cưới".',
    },
    {
        id: 'ja-nai-de', nhom: 'ja-dong-tu', ten: 'V-ないでください', tuKhoa: 'naide kudasai dung cam',
        congThuc: [{ nhan: 'Đề nghị đừng làm', ct: 'V-ない でください' }],
        dung: ['Nhờ người khác đừng làm gì.'],
        vd: [
            v('ここでたばこを吸わないでください。', 'ここでたばこをすわないでください。', 'Xin đừng hút thuốc ở đây.'),
            v('心配しないでください。', 'しんぱいしないでください。', 'Đừng lo lắng.'),
        ],
        luuY: '',
    },
    // ── Mẫu câu thường dùng ──
    {
        id: 'ja-tai', nhom: 'ja-mau-cau', ten: 'V-たい (muốn)', tuKhoa: 'tai muon mong muon',
        congThuc: [
            { nhan: 'Muốn', ct: 'V(bỏ ます) + たいです' },
            { nhan: 'Không muốn', ct: 'V(bỏ ます) + たくないです' },
        ],
        dung: ['Nói mong muốn của bản thân, hoặc hỏi mong muốn của người nghe.'],
        vd: [
            v('日本へ行きたいです。', 'にほんへいきたいです。', 'Tôi muốn đi Nhật.'),
            v('何を食べたいですか。', 'なにをたべたいですか。', 'Bạn muốn ăn gì?'),
            v('今日は何もしたくないです。', 'きょうはなにもしたくないです。', 'Hôm nay tôi không muốn làm gì cả.'),
        ],
        luuY: 'Không dùng たい để nói mong muốn của người thứ ba.',
    },
    {
        id: 'ja-ta-koto', nhom: 'ja-mau-cau', ten: 'V-たことがあります (đã từng)', tuKhoa: 'ta koto ga arimasu da tung kinh nghiem',
        congThuc: [{ nhan: 'Kinh nghiệm', ct: 'V-た ことが あります' }],
        dung: ['Nói đã từng làm gì (trải nghiệm), không nói thời điểm cụ thể.'],
        vd: [
            v('富士山に登ったことがあります。', 'ふじさんにのぼったことがあります。', 'Tôi đã từng leo núi Phú Sĩ.'),
            v('すしを食べたことがありますか。', 'すしをたべたことがありますか。', 'Bạn đã từng ăn sushi chưa?'),
        ],
        luuY: '',
    },
    {
        id: 'ja-te-mo-ii', nhom: 'ja-mau-cau', ten: 'V-てもいい / V-てはいけない', tuKhoa: 'te mo ii te wa ikenai duoc phep cam',
        congThuc: [
            { nhan: 'Được phép', ct: 'V-て も いいです' },
            { nhan: 'Không được', ct: 'V-て は いけません' },
        ],
        dung: ['Xin phép, cho phép, hoặc cấm làm gì.'],
        vd: [
            v('写真を撮ってもいいですか。', 'しゃしんをとってもいいですか。', 'Tôi chụp ảnh có được không?'),
            v('ここで写真を撮ってはいけません。', 'ここでしゃしんをとってはいけません。', 'Không được chụp ảnh ở đây.'),
        ],
        luuY: 'ては đọc là "te wa".',
    },
];

module.exports = { NHOM_JA, MUC_JA };
