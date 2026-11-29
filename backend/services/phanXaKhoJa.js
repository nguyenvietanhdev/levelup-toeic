/**
 * KHO CÂU PHẢN XẠ TIẾNG NHẬT — nhìn câu tiếng Việt, nói/gõ câu tiếng Nhật.
 *
 * Cùng định dạng kho tiếng Anh/Trung: `en` là câu tiếng Nhật (kanji + kana), `py` là cách đọc
 * bằng hiragana, `chap` là cách nói khác cũng đúng (hay gặp nhất: bỏ chủ ngữ 私は, dùng に thay
 * へ) — so sau khi bỏ dấu câu và khoảng trắng.
 *
 * Bốn khung lấy từ lỗi người Việt hay mắc: chọn sai trợ từ, đặt động từ giữa câu như tiếng Việt,
 * chia sai thì / tính từ, sai thể て, thiếu mẫu câu giao tiếp.
 *
 * `id` bắt đầu bằng `ja-` và là khoá lưu tiến độ — KHÔNG đổi id của câu đã có.
 */
const c = (id, vi, en, py, chap = []) => ({ id, vi, en, py, chap });

const KHUNG_JA = [
    {
        key: 'ja-tro-tu', ten: 'Trợ từ & trật tự câu', icon: 'fa-arrow-down-short-wide',
        moTa: 'は chủ đề, が chủ ngữ, を tân ngữ, に thời điểm/nơi đến, で nơi hành động. Động từ ở CUỐI câu.',
        cau: [
            c('ja-tt1', 'Tôi ăn bánh mì.', '私はパンを食べます。', 'わたしはパンをたべます。', ['パンを食べます。']),
            c('ja-tt2', 'Tôi học tiếng Nhật ở thư viện.', '私は図書館で日本語を勉強します。', 'わたしはとしょかんでにほんごをべんきょうします。',
                ['図書館で日本語を勉強します。']),
            c('ja-tt3', 'Tôi dậy lúc 6 giờ.', '私は六時に起きます。', 'わたしはろくじにおきます。',
                ['六時に起きます。', '私は6時に起きます。', '6時に起きます。']),
            c('ja-tt4', 'Tôi đi Tokyo bằng tàu điện.', '私は電車で東京へ行きます。', 'わたしはでんしゃでとうきょうへいきます。',
                ['電車で東京へ行きます。', '私は電車で東京に行きます。', '電車で東京に行きます。']),
            c('ja-tt5', 'Ở công viên có con chó.', '公園に犬がいます。', 'こうえんにいぬがいます。'),
            c('ja-tt6', 'Trên bàn có quyển sách.', '机の上に本があります。', 'つくえのうえにほんがあります。'),
            c('ja-tt7', 'Tôi thích mèo.', '私は猫が好きです。', 'わたしはねこがすきです。', ['猫が好きです。']),
            c('ja-tt8', 'Ai đã đến vậy?', 'だれが来ましたか。', 'だれがきましたか。', ['誰が来ましたか。']),
            c('ja-tt9', 'Tôi gặp bạn ở nhà ga.', '私は駅で友達に会います。', 'わたしはえきでともだちにあいます。', ['駅で友達に会います。']),
            c('ja-tt10', 'Tôi về nhà lúc 7 giờ tối.', '私は夜七時に家に帰ります。', 'わたしはよるしちじにいえにかえります。',
                ['夜七時に家に帰ります。', '私は夜7時に家に帰ります。', '夜7時に家に帰ります。']),
            c('ja-tt11', 'Tôi uống cà phê.', '私はコーヒーを飲みます。', 'わたしはコーヒーをのみます。', ['コーヒーを飲みます。']),
            c('ja-tt12', 'Tôi làm việc ở công ty.', '私は会社で働いています。', 'わたしはかいしゃではたらいています。',
                ['会社で働いています。', '私は会社で働きます。', '会社で働きます。']),
        ],
    },
    {
        key: 'ja-thi', ten: 'Lịch sự & thì', icon: 'fa-clock-rotate-left',
        moTa: 'V-ます / V-ません / V-ました / V-ませんでした. Tính từ い: 高くないです, 高かったです.',
        cau: [
            c('ja-th1', 'Hôm qua tôi đã xem phim.', '昨日映画を見ました。', 'きのうえいがをみました。', ['私は昨日映画を見ました。']),
            c('ja-th2', 'Hôm nay tôi không đi học.', '今日は学校へ行きません。', 'きょうはがっこうへいきません。', ['今日は学校に行きません。']),
            c('ja-th3', 'Hôm qua tôi đã không ăn sáng.', '昨日は朝ご飯を食べませんでした。', 'きのうはあさごはんをたべませんでした。',
                ['昨日朝ご飯を食べませんでした。', '昨日は朝ごはんを食べませんでした。']),
            c('ja-th4', 'Tuần sau tôi sẽ đi Kyoto.', '来週京都へ行きます。', 'らいしゅうきょうとへいきます。',
                ['来週京都に行きます。', '私は来週京都へ行きます。', '私は来週京都に行きます。']),
            c('ja-th5', 'Thời tiết hôm nay đẹp.', '今日はいい天気です。', 'きょうはいいてんきです。'),
            c('ja-th6', 'Cái túi này đắt.', 'このかばんは高いです。', 'このかばんはたかいです。'),
            c('ja-th7', 'Hôm qua trời lạnh.', '昨日は寒かったです。', 'きのうはさむかったです。'),
            c('ja-th8', 'Bài kiểm tra không khó.', 'テストは難しくないです。', 'テストはむずかしくないです。', ['テストは難しくありません。']),
            c('ja-th9', 'Tôi là sinh viên.', '私は学生です。', 'わたしはがくせいです。', ['学生です。']),
            c('ja-th10', 'Anh ấy không phải giáo viên.', '彼は先生ではありません。', 'かれはせんせいではありません。',
                ['彼は先生じゃないです。', '彼は先生じゃありません。']),
            c('ja-th11', 'Cuối tuần bạn làm gì?', '週末は何をしますか。', 'しゅうまつはなにをしますか。', ['週末何をしますか。']),
            c('ja-th12', 'Bữa tiệc hôm qua rất vui.', '昨日のパーティーはとても楽しかったです。', 'きのうのパーティーはとてもたのしかったです。'),
        ],
    },
    {
        key: 'ja-the-te', ten: 'Thể て', icon: 'fa-hand-point-right',
        moTa: 'Nhờ: V-てください. Đang làm: V-ています. Được phép: V-てもいいです. Đừng: V-ないでください.',
        cau: [
            c('ja-te1', 'Xin đợi một chút.', 'ちょっと待ってください。', 'ちょっとまってください。', ['少し待ってください。']),
            c('ja-te2', 'Hãy viết tên vào đây.', 'ここに名前を書いてください。', 'ここになまえをかいてください。'),
            c('ja-te3', 'Xin hãy nói chậm lại.', 'ゆっくり話してください。', 'ゆっくりはなしてください。', ['もっとゆっくり話してください。']),
            c('ja-te4', 'Bây giờ trời đang mưa.', '今、雨が降っています。', 'いま、あめがふっています。'),
            c('ja-te5', 'Tôi đang đọc sách.', '私は本を読んでいます。', 'わたしはほんをよんでいます。', ['本を読んでいます。']),
            c('ja-te6', 'Anh trai tôi sống ở Osaka.', '兄は大阪に住んでいます。', 'あにはおおさかにすんでいます。'),
            c('ja-te7', 'Cho tôi xem cái đó.', 'それを見せてください。', 'それをみせてください。'),
            c('ja-te8', 'Đừng hút thuốc ở đây.', 'ここでたばこを吸わないでください。', 'ここでたばこをすわないでください。'),
            c('ja-te9', 'Tôi chụp ảnh được không?', '写真を撮ってもいいですか。', 'しゃしんをとってもいいですか。'),
            c('ja-te10', 'Không được nói chuyện ở đây.', 'ここで話してはいけません。', 'ここではなしてはいけません。'),
            c('ja-te11', 'Tôi tắm rồi đi ngủ.', 'シャワーを浴びて寝ます。', 'シャワーをあびてねます。'),
            c('ja-te12', 'Hãy mở cửa sổ.', '窓を開けてください。', 'まどをあけてください。'),
        ],
    },
    {
        key: 'ja-giao-tiep', ten: 'Mẫu câu giao tiếp', icon: 'fa-comments',
        moTa: 'Học nguyên cụm: chào hỏi, cảm ơn, hỏi giá, hỏi đường, muốn làm gì (V-たいです).',
        cau: [
            c('ja-gt1', 'Xin lỗi, nhà vệ sinh ở đâu ạ?', 'すみません、トイレはどこですか。', 'すみません、トイレはどこですか。',
                ['すみません、お手洗いはどこですか。', 'トイレはどこですか。']),
            c('ja-gt2', 'Cái này bao nhiêu tiền?', 'これはいくらですか。', 'これはいくらですか。'),
            c('ja-gt3', 'Cho tôi cái này.', 'これをください。', 'これをください。', ['これください。']),
            c('ja-gt4', 'Rất vui được gặp bạn.', 'はじめまして。', 'はじめまして。', ['はじめまして、よろしくお願いします。']),
            c('ja-gt5', 'Cảm ơn rất nhiều.', 'どうもありがとうございます。', 'どうもありがとうございます。', ['ありがとうございます。', '本当にありがとうございます。']),
            c('ja-gt6', 'Tôi muốn đi Nhật.', '日本へ行きたいです。', 'にほんへいきたいです。', ['日本に行きたいです。', '私は日本へ行きたいです。', '私は日本に行きたいです。']),
            c('ja-gt7', 'Bạn có thích món ăn Nhật không?', '日本料理が好きですか。', 'にほんりょうりがすきですか。'),
            c('ja-gt8', 'Tôi không hiểu.', '分かりません。', 'わかりません。', ['わかりません。']),
            c('ja-gt9', 'Hẹn gặp lại ngày mai.', 'また明日。', 'またあした。', ['また明日会いましょう。', 'じゃ、また明日。']),
            c('ja-gt10', 'Bạn tên là gì?', 'お名前は何ですか。', 'おなまえはなんですか。', ['名前は何ですか。']),
            c('ja-gt11', 'Tôi đến từ Việt Nam.', 'ベトナムから来ました。', 'ベトナムからきました。', ['私はベトナムから来ました。']),
            c('ja-gt12', 'Cùng đi nhé?', '一緒に行きませんか。', 'いっしょにいきませんか。', ['一緒に行きましょう。']),
        ],
    },
];

/** Thẻ quy tắc hiện khi người học sai nhiều ở một khung: ý chính + ví dụ sai/đúng. */
const QUY_TAC_JA = {
    'ja-tro-tu': {
        y: [
            'は nêu chủ đề (đọc "wa"); が nêu chủ ngữ mới — từ để hỏi làm chủ ngữ luôn đi với が.',
            'を chỉ tân ngữ (đọc "o"); に chỉ thời điểm, nơi đến, nơi tồn tại; で chỉ nơi diễn ra hành động, phương tiện.',
            'Động từ luôn đứng CUỐI câu: 私はパンを食べます.',
        ],
        vd: [
            { sai: '図書館に勉強します。', dung: '図書館で勉強します。' },
            { sai: 'だれは窓を開けましたか。', dung: 'だれが窓を開けましたか。' },
            { sai: '私は飲みます水を。', dung: '私は水を飲みます。' },
        ],
    },
    'ja-thi': {
        y: [
            'Lịch sự: V-ます / V-ません; quá khứ: V-ました / V-ませんでした.',
            'Tính từ い: 高いです → 高くないです, 高かったです. Tính từ な / danh từ: 静かです → 静かではありません, 静かでした.',
            'Tương lai cũng dùng V-ます, thêm từ chỉ thời gian: 来週行きます.',
        ],
        vd: [
            { sai: '先週テニスをします。', dung: '先週テニスをしました。' },
            { sai: '先週は暑いでした。', dung: '先週は暑かったです。' },
            { sai: 'この本は高いじゃないです。', dung: 'この本は高くないです。' },
        ],
    },
    'ja-the-te': {
        y: [
            'Nhờ: V-てください; đừng: V-ないでください.',
            'Đang làm hoặc trạng thái kéo dài: V-ています.',
            'Nhóm 1 đổi đuôi: 書く→書いて, 読む→読んで, 待つ→待って, 話す→話して; riêng 行く→行って.',
        ],
        vd: [
            { sai: '待つてください。', dung: '待ってください。' },
            { sai: '今、弟は寝ます。', dung: '今、弟は寝ています。' },
            { sai: 'ここで吸うないでください。', dung: 'ここで吸わないでください。' },
        ],
    },
    'ja-giao-tiep': {
        y: [
            'Học nguyên cụm câu chào hỏi, cảm ơn, xin lỗi — không dịch từng chữ từ tiếng Việt.',
            'Câu hỏi lịch sự kết thúc bằng ですか / ますか; xin cái gì: N をください.',
            'Muốn làm gì: V (bỏ ます) + たいです.',
        ],
        vd: [
            { sai: 'このりんごはいくらです。', dung: 'このりんごはいくらですか。' },
            { sai: 'すしを食べるたいです。', dung: 'すしを食べたいです。' },
            { sai: '駅はどこにですか。', dung: '駅はどこですか。' },
        ],
    },
};

module.exports = { KHUNG_JA, QUY_TAC_JA };
