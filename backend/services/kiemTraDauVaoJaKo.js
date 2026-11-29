/**
 * BỘ ĐỀ TEST ĐẦU VÀO TIẾNG NHẬT (mục tiêu JLPT) VÀ TIẾNG HÀN (mục tiêu TOPIK) — cùng cấu trúc bộ
 * đề tiếng Trung trong `kiemTraDauVao.js`: mỗi khung Phản xạ câu hỏi theo 3 mức (chọn → tự gõ →
 * nói), cộng 3 câu nghe. Đáp án đúng luôn là `lua[0]` (server trộn trước khi gửi); lựa chọn sai là
 * lỗi người Việt hay mắc. Câu tự gõ/nói lấy id trong kho Phản xạ (`phanXaKhoJa.js`, `phanXaKhoKo.js`).
 */

const TRAC_NGHIEM_JA = {
    'ja-tro-tu': {
        1: [
            { id: 'jtt-t1', hoi: 'Chọn câu đúng: "Tôi học ở thư viện."', lua: ['図書館で勉強します。', '図書館に勉強します。', '図書館を勉強します。', '図書館が勉強します。'] },
            { id: 'jtt-t2', hoi: 'Điền trợ từ: "パン___食べます。" (Tôi ăn bánh mì.)', lua: ['を', 'が', 'で', 'に'] },
        ],
        2: [
            { id: 'jtt-t3', hoi: 'Chọn câu đúng: "Ai đã đến vậy?"', lua: ['だれが来ましたか。', 'だれは来ましたか。', 'だれを来ましたか。', 'だれで来ましたか。'] },
            { id: 'jtt-t4', hoi: 'Chọn câu đúng: "Trong phòng có con mèo."', lua: ['部屋に猫がいます。', '部屋に猫があります。', '部屋で猫がいます。', '部屋は猫をいます。'] },
        ],
    },
    'ja-thi': {
        1: [
            { id: 'jth-t1', hoi: 'Chọn câu đúng: "Hôm qua tôi đã đi siêu thị."', lua: ['昨日スーパーへ行きました。', '昨日スーパーへ行きます。', '昨日スーパーへ行きません。', '昨日スーパーへ行くました。'] },
            { id: 'jth-t2', hoi: 'Chọn cách nói đúng: "không đắt"', lua: ['高くないです', '高いじゃないです', '高いないです', '高くです'] },
        ],
        2: [
            { id: 'jth-t3', hoi: 'Chọn câu đúng: "Hôm qua trời nóng."', lua: ['昨日は暑かったです。', '昨日は暑いでした。', '昨日は暑かったでした。', '昨日は暑いです。'] },
            { id: 'jth-t4', hoi: 'Chọn câu đúng: "Hôm qua tôi đã không làm bài tập."', lua: ['昨日宿題をしませんでした。', '昨日宿題をしません。', '昨日宿題をしないでした。', '昨日宿題をしましたません。'] },
        ],
    },
    'ja-the-te': {
        1: [
            { id: 'jte-t1', hoi: 'Chọn câu đúng: "Xin hãy đợi."', lua: ['待ってください。', '待つてください。', '待ちてください。', '待ってくださいます。'] },
            { id: 'jte-t2', hoi: 'Chọn câu đúng: "Tôi đang ăn cơm."', lua: ['ご飯を食べています。', 'ご飯を食べます。', 'ご飯を食べてください。', 'ご飯を食べたいです。'] },
        ],
        2: [
            { id: 'jte-t3', hoi: 'Chọn câu đúng: "Xin đừng chạm vào."', lua: ['触らないでください。', '触ってないでください。', '触るないでください。', '触りないでください。'] },
            { id: 'jte-t4', hoi: 'Chọn câu đúng: "Tôi vào được không?"', lua: ['入ってもいいですか。', '入ってはいけますか。', '入ってくださいか。', '入るもいいですか。'] },
        ],
    },
    'ja-giao-tiep': {
        1: [
            { id: 'jgt-t1', hoi: 'Bạn muốn hỏi giá một món đồ. Câu nào đúng?', lua: ['これはいくらですか。', 'これはいくつですか。', 'これはどこですか。', 'これはだれですか。'] },
            { id: 'jgt-t2', hoi: 'Người khác nói "ありがとうございます". Bạn đáp:', lua: ['どういたしまして。', 'すみません。', 'いただきます。', 'おやすみなさい。'] },
        ],
        2: [
            { id: 'jgt-t3', hoi: 'Nói "Tôi muốn uống cà phê":', lua: ['コーヒーが飲みたいです。', 'コーヒーを飲むたいです。', 'コーヒーが飲みますたい。', 'コーヒーを飲みたいでした。'] },
            { id: 'jgt-t4', hoi: 'Hỏi đường đến nhà ga một cách lịch sự:', lua: ['すみません、駅はどこですか。', 'すみません、駅はだれですか。', 'すみません、駅をどこですか。', 'すみません、駅はいくらですか。'] },
        ],
    },
};

const NGHE_JA = {
    1: [
        { id: 'jng1', doc: 'いくらですか。', hoi: 'Bạn vừa nghe câu nào?', lua: ['Bao nhiêu tiền?', 'Mấy giờ rồi?', 'Bạn tên là gì?', 'Bạn ở đâu?'] },
        { id: 'jng2', doc: 'また明日。', hoi: 'Bạn vừa nghe câu nào?', lua: ['Hẹn gặp lại ngày mai.', 'Hôm qua tôi gặp bạn.', 'Ngày mai tôi bận.', 'Hôm nay gặp nhau nhé.'] },
        { id: 'jng3', doc: '私はベトナム人です。', hoi: 'Bạn vừa nghe câu nào?', lua: ['Tôi là người Việt Nam.', 'Tôi sống ở Việt Nam.', 'Tôi đi Việt Nam.', 'Tôi không phải người Việt Nam.'] },
    ],
    2: [
        { id: 'jng4', doc: '昨日は会社へ行きませんでした。', hoi: 'Bạn vừa nghe câu nào?', lua: ['Hôm qua tôi không đi làm.', 'Ngày mai tôi không đi làm.', 'Hôm qua tôi đi làm muộn.', 'Hôm nay tôi không đi làm.'] },
        { id: 'jng5', doc: 'ゆっくり話してください。', hoi: 'Bạn vừa nghe câu nào?', lua: ['Xin hãy nói chậm lại.', 'Xin hãy nói to hơn.', 'Bạn nói nhanh quá.', 'Xin hãy nói lại một lần nữa.'] },
        { id: 'jng6', doc: '銀行で働いています。', hoi: 'Bạn vừa nghe câu nào?', lua: ['Tôi làm việc ở ngân hàng.', 'Tôi đi ngân hàng.', 'Ngân hàng ở gần nhà tôi.', 'Tôi muốn mở tài khoản ngân hàng.'] },
    ],
};

const CAU_THEO_MUC_JA = {
    'ja-tro-tu': { 1: ['ja-tt1', 'ja-tt7', 'ja-tt11'], 2: ['ja-tt2', 'ja-tt4', 'ja-tt10'] },
    'ja-thi': { 1: ['ja-th5', 'ja-th6', 'ja-th9'], 2: ['ja-th3', 'ja-th7', 'ja-th10'] },
    'ja-the-te': { 1: ['ja-te1', 'ja-te7', 'ja-te12'], 2: ['ja-te4', 'ja-te8', 'ja-te9'] },
    'ja-giao-tiep': { 1: ['ja-gt2', 'ja-gt3', 'ja-gt8'], 2: ['ja-gt1', 'ja-gt6', 'ja-gt11'] },
};

const TRAC_NGHIEM_KO = {
    'ko-tro-tu': {
        1: [
            { id: 'ktt-t1', hoi: 'Chọn câu đúng: "Tôi học ở thư viện."', lua: ['도서관에서 공부해요.', '도서관에 공부해요.', '도서관을 공부해요.', '도서관이 공부해요.'] },
            { id: 'ktt-t2', hoi: 'Điền trợ từ: "커피___ 마셔요." (Tôi uống cà phê.)', lua: ['를', '을', '가', '에'] },
        ],
        2: [
            { id: 'ktt-t3', hoi: 'Chọn câu đúng: "Ai đã gọi điện vậy?"', lua: ['누가 전화했어요?', '누구는 전화했어요?', '누구를 전화했어요?', '누구가 전화했어요?'] },
            { id: 'ktt-t4', hoi: 'Điền trợ từ: "책___ 있어요." (Có quyển sách.)', lua: ['이', '가', '을', '는'] },
        ],
    },
    'ko-thi': {
        1: [
            { id: 'kth-t1', hoi: 'Chọn câu đúng: "Hôm qua tôi đã xem phim."', lua: ['어제 영화를 봤어요.', '어제 영화를 봐요.', '어제 영화를 볼 거예요.', '어제 영화를 보고 싶어요.'] },
            { id: 'kth-t2', hoi: 'Chọn dạng hiện tại đúng của 먹다:', lua: ['먹어요', '먹아요', '먹해요', '먹요'] },
        ],
        2: [
            { id: 'kth-t3', hoi: 'Chọn câu đúng: "Ngày mai tôi sẽ đi Busan."', lua: ['내일 부산에 갈 거예요.', '내일 부산에 갔어요.', '내일 부산에 가 거예요.', '내일 부산에 가을 거예요.'] },
            { id: 'kth-t4', hoi: 'Chọn dạng quá khứ đúng của 공부하다:', lua: ['공부했어요', '공부하았어요', '공부했요', '공부해었어요'] },
        ],
    },
    'ko-phu-dinh': {
        1: [
            { id: 'kpd-t1', hoi: 'Chọn câu đúng: "Tôi không uống rượu."', lua: ['저는 술을 안 마셔요.', '저는 안 술을 마셔요.', '저는 술을 마셔 안 요.', '저는 술을 안 마시요.'] },
            { id: 'kpd-t2', hoi: 'Chọn câu đúng: "Tôi không có thời gian."', lua: ['시간이 없어요.', '시간이 안 있어요.', '시간이 있지 안 해요.', '시간이 없해요.'] },
        ],
        2: [
            { id: 'kpd-t3', hoi: 'Chọn câu đúng: "Tôi không học bài."', lua: ['저는 공부 안 해요.', '저는 안 공부해요.', '저는 공부해 안 요.', '저는 공부 없어요.'] },
            { id: 'kpd-t4', hoi: 'Chọn câu đúng: "Tôi muốn đi Hàn Quốc."', lua: ['한국에 가고 싶어요.', '한국에 가 싶어요.', '한국에 가고 싶해요.', '한국에 갈 싶어요.'] },
        ],
    },
    'ko-giao-tiep': {
        1: [
            { id: 'kgt-t1', hoi: 'Bạn muốn hỏi giá một món đồ. Câu nào đúng?', lua: ['이거 얼마예요?', '이거 어디예요?', '이거 누구예요?', '이거 언제예요?'] },
            { id: 'kgt-t2', hoi: 'Người khác nói "감사합니다". Bạn đáp:', lua: ['아니에요.', '안녕히 가세요.', '잘 먹겠습니다.', '죄송합니다.'] },
        ],
        2: [
            { id: 'kgt-t3', hoi: 'Xin nước một cách lịch sự:', lua: ['물 좀 주세요.', '물 좀 줘라.', '물 주어요.', '물 좀 주었어요.'] },
            { id: 'kgt-t4', hoi: 'Nhờ người khác nói chậm lại:', lua: ['천천히 말해 주세요.', '천천히 말하 주세요.', '말해 천천히 주세요.', '천천히 말했어 주세요.'] },
        ],
    },
};

const NGHE_KO = {
    1: [
        { id: 'kng1', doc: '얼마예요?', hoi: 'Bạn vừa nghe câu nào?', lua: ['Bao nhiêu tiền?', 'Mấy giờ rồi?', 'Bạn tên là gì?', 'Bạn ở đâu?'] },
        { id: 'kng2', doc: '내일 봐요.', hoi: 'Bạn vừa nghe câu nào?', lua: ['Hẹn gặp lại ngày mai.', 'Hôm qua tôi gặp bạn.', 'Ngày mai tôi bận.', 'Hôm nay gặp nhau nhé.'] },
        { id: 'kng3', doc: '저는 베트남 사람이에요.', hoi: 'Bạn vừa nghe câu nào?', lua: ['Tôi là người Việt Nam.', 'Tôi sống ở Việt Nam.', 'Tôi đi Việt Nam.', 'Tôi không phải người Việt Nam.'] },
    ],
    2: [
        { id: 'kng4', doc: '어제 회사에 안 갔어요.', hoi: 'Bạn vừa nghe câu nào?', lua: ['Hôm qua tôi không đi làm.', 'Ngày mai tôi không đi làm.', 'Hôm qua tôi đi làm muộn.', 'Hôm nay tôi không đi làm.'] },
        { id: 'kng5', doc: '천천히 말해 주세요.', hoi: 'Bạn vừa nghe câu nào?', lua: ['Xin hãy nói chậm lại.', 'Xin hãy nói to hơn.', 'Bạn nói nhanh quá.', 'Xin hãy nói lại một lần nữa.'] },
        { id: 'kng6', doc: '은행에서 일해요.', hoi: 'Bạn vừa nghe câu nào?', lua: ['Tôi làm việc ở ngân hàng.', 'Tôi đi ngân hàng.', 'Ngân hàng ở gần nhà tôi.', 'Tôi muốn mở tài khoản ngân hàng.'] },
    ],
};

const CAU_THEO_MUC_KO = {
    'ko-tro-tu': { 1: ['ko-tt3', 'ko-tt5', 'ko-tt7'], 2: ['ko-tt2', 'ko-tt9', 'ko-tt11'] },
    'ko-thi': { 1: ['ko-th2', 'ko-th7', 'ko-th9'], 2: ['ko-th4', 'ko-th5', 'ko-th10'] },
    'ko-phu-dinh': { 1: ['ko-pd4', 'ko-pd5', 'ko-pd6'], 2: ['ko-pd1', 'ko-pd3', 'ko-pd10'] },
    'ko-giao-tiep': { 1: ['ko-gt2', 'ko-gt3', 'ko-gt4'], 2: ['ko-gt5', 'ko-gt7', 'ko-gt8'] },
};

module.exports = { TRAC_NGHIEM_JA, NGHE_JA, CAU_THEO_MUC_JA, TRAC_NGHIEM_KO, NGHE_KO, CAU_THEO_MUC_KO };
