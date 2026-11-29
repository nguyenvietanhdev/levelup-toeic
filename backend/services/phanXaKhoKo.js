/**
 * KHO CÂU PHẢN XẠ TIẾNG HÀN — nhìn câu tiếng Việt, nói/gõ câu tiếng Hàn.
 *
 * Cùng định dạng kho tiếng Anh/Trung: `en` là câu tiếng Hàn (Hangul), `py` là phiên âm Romaja
 * (Revised Romanization, theo cách đọc), `chap` là cách nói khác cũng đúng (hay gặp nhất: bỏ chủ
 * ngữ 저는, đuôi trang trọng -ㅂ니다, phủ định dài/ngắn).
 *
 * Bốn khung lấy từ lỗi người Việt hay mắc: chọn sai trợ từ (은/는, 이/가, 을/를, 에/에서), động từ
 * giữa câu như tiếng Việt, chia sai thì, đặt sai 안, thiếu mẫu câu giao tiếp.
 *
 * `id` bắt đầu bằng `ko-` và là khoá lưu tiến độ — KHÔNG đổi id của câu đã có.
 */
const c = (id, vi, en, py, chap = []) => ({ id, vi, en, py, chap });

const KHUNG_KO = [
    {
        key: 'ko-tro-tu', ten: 'Trợ từ & trật tự câu', icon: 'fa-arrow-down-short-wide',
        moTa: '은/는 chủ đề, 이/가 chủ ngữ, 을/를 tân ngữ, 에 nơi đến/thời gian, 에서 nơi hành động. Động từ ở CUỐI câu.',
        cau: [
            c('ko-tt1', 'Tôi ăn cơm.', '저는 밥을 먹어요.', 'jeoneun babeul meogeoyo.', ['밥을 먹어요.', '저는 밥을 먹습니다.']),
            c('ko-tt2', 'Tôi học tiếng Hàn ở thư viện.', '저는 도서관에서 한국어를 공부해요.', 'jeoneun doseogwaneseo hangugeoreul gongbuhaeyo.',
                ['도서관에서 한국어를 공부해요.']),
            c('ko-tt3', 'Tôi đi đến trường.', '저는 학교에 가요.', 'jeoneun hakgyoe gayo.', ['학교에 가요.']),
            c('ko-tt4', 'Tôi dậy lúc 7 giờ.', '저는 일곱 시에 일어나요.', 'jeoneun ilgop sie ireonayo.',
                ['일곱 시에 일어나요.', '저는 7시에 일어나요.', '7시에 일어나요.']),
            c('ko-tt5', 'Thời tiết đẹp.', '날씨가 좋아요.', 'nalssiga joayo.'),
            c('ko-tt6', 'Tôi có em gái.', '저는 여동생이 있어요.', 'jeoneun yeodongsaengi isseoyo.', ['여동생이 있어요.']),
            c('ko-tt7', 'Tôi uống cà phê.', '저는 커피를 마셔요.', 'jeoneun keopireul masyeoyo.', ['커피를 마셔요.']),
            c('ko-tt8', 'Ai đến vậy?', '누가 왔어요?', 'nuga wasseoyo?'),
            c('ko-tt9', 'Tôi gặp bạn ở quán cà phê.', '저는 카페에서 친구를 만나요.', 'jeoneun kapeeseo chingureul mannayo.', ['카페에서 친구를 만나요.']),
            c('ko-tt10', 'Tôi sống ở Seoul.', '저는 서울에 살아요.', 'jeoneun seoure sarayo.', ['서울에 살아요.', '저는 서울에서 살아요.']),
            c('ko-tt11', 'Sách ở trên bàn.', '책이 책상 위에 있어요.', 'chaegi chaeksang wie isseoyo.', ['책상 위에 책이 있어요.']),
            c('ko-tt12', 'Tôi làm việc ở công ty.', '저는 회사에서 일해요.', 'jeoneun hoesaeseo ilhaeyo.', ['회사에서 일해요.']),
        ],
    },
    {
        key: 'ko-thi', ten: 'Thì của động từ', icon: 'fa-clock-rotate-left',
        moTa: 'Hiện tại -아요/어요, quá khứ -았어요/었어요, tương lai -(으)ㄹ 거예요, đang làm -고 있어요.',
        cau: [
            c('ko-th1', 'Hôm qua tôi đã xem phim.', '어제 영화를 봤어요.', 'eoje yeonghwareul bwasseoyo.', ['저는 어제 영화를 봤어요.']),
            c('ko-th2', 'Tôi đã ăn trưa rồi.', '점심을 먹었어요.', 'jeomsimeul meogeosseoyo.', ['점심 먹었어요.', '벌써 점심을 먹었어요.']),
            c('ko-th3', 'Cuối tuần tôi đã dọn dẹp.', '주말에 청소했어요.', 'jumare cheongsohaesseoyo.', ['저는 주말에 청소했어요.']),
            c('ko-th4', 'Ngày mai tôi sẽ gặp bạn.', '내일 친구를 만날 거예요.', 'naeil chingureul mannal geoyeyo.', ['저는 내일 친구를 만날 거예요.']),
            c('ko-th5', 'Tháng sau tôi sẽ đi Hàn Quốc.', '다음 달에 한국에 갈 거예요.', 'daeum dare hanguge gal geoyeyo.', ['저는 다음 달에 한국에 갈 거예요.']),
            c('ko-th6', 'Tối nay bạn sẽ làm gì?', '오늘 저녁에 뭐 할 거예요?', 'oneul jeonyeoge mwo hal geoyeyo?', ['저녁에 뭐 할 거예요?']),
            c('ko-th7', 'Ngày nào tôi cũng tập thể dục.', '저는 매일 운동해요.', 'jeoneun maeil undonghaeyo.', ['매일 운동해요.']),
            c('ko-th8', 'Hôm qua trời lạnh.', '어제는 추웠어요.', 'eojeneun chuwosseoyo.', ['어제 추웠어요.', '어제는 날씨가 추웠어요.']),
            c('ko-th9', 'Món ăn này ngon.', '이 음식은 맛있어요.', 'i eumsigeun masisseoyo.', ['이 음식 맛있어요.']),
            c('ko-th10', 'Năm ngoái tôi đã đi Busan.', '작년에 부산에 갔어요.', 'jangnyeone busane gasseoyo.', ['저는 작년에 부산에 갔어요.']),
            c('ko-th11', 'Bây giờ tôi đang học bài.', '지금 공부하고 있어요.', 'jigeum gongbuhago isseoyo.', ['저는 지금 공부하고 있어요.']),
            c('ko-th12', 'Tôi sẽ đi ngủ sớm.', '일찍 잘 거예요.', 'iljjik jal geoyeyo.', ['저는 일찍 잘 거예요.']),
        ],
    },
    {
        key: 'ko-phu-dinh', ten: 'Phủ định & mong muốn', icon: 'fa-ban',
        moTa: '안 + V / gốc + 지 않아요; không có: 없어요; muốn: gốc + 고 싶어요.',
        cau: [
            c('ko-pd1', 'Tôi không uống rượu.', '저는 술을 안 마셔요.', 'jeoneun sureul an masyeoyo.',
                ['술을 안 마셔요.', '저는 술을 마시지 않아요.', '술을 마시지 않아요.']),
            c('ko-pd2', 'Hôm nay không lạnh.', '오늘은 춥지 않아요.', 'oneureun chupji anayo.', ['오늘은 안 추워요.', '오늘 안 추워요.']),
            c('ko-pd3', 'Tôi đã không ăn sáng.', '아침을 안 먹었어요.', 'achimeul an meogeosseoyo.', ['아침을 먹지 않았어요.', '저는 아침을 안 먹었어요.']),
            c('ko-pd4', 'Tôi không có thời gian.', '시간이 없어요.', 'sigani eopseoyo.', ['저는 시간이 없어요.']),
            c('ko-pd5', 'Tôi không biết.', '몰라요.', 'mollayo.', ['잘 몰라요.', '모르겠어요.']),
            c('ko-pd6', 'Tôi muốn đi Hàn Quốc.', '한국에 가고 싶어요.', 'hanguge gago sipeoyo.', ['저는 한국에 가고 싶어요.']),
            c('ko-pd7', 'Bạn muốn ăn gì?', '뭐 먹고 싶어요?', 'mwo meokgo sipeoyo?', ['무엇을 먹고 싶어요?', '뭘 먹고 싶어요?']),
            c('ko-pd8', 'Hôm nay tôi muốn nghỉ ngơi.', '오늘은 쉬고 싶어요.', 'oneureun swigo sipeoyo.', ['오늘 쉬고 싶어요.']),
            c('ko-pd9', 'Tôi không muốn đi.', '가고 싶지 않아요.', 'gago sipji anayo.', ['저는 가고 싶지 않아요.']),
            c('ko-pd10', 'Tôi không học tiếng Anh.', '저는 영어를 공부하지 않아요.', 'jeoneun yeongeoreul gongbuhaji anayo.',
                ['영어를 공부하지 않아요.', '저는 영어 공부 안 해요.', '영어 공부 안 해요.']),
            c('ko-pd11', 'Ở đây không có nhà vệ sinh.', '여기에 화장실이 없어요.', 'yeogie hwajangsiri eopseoyo.', ['여기 화장실이 없어요.']),
            c('ko-pd12', 'Tôi muốn mua cái này.', '이거 사고 싶어요.', 'igeo sago sipeoyo.', ['이것을 사고 싶어요.', '저는 이거 사고 싶어요.']),
        ],
    },
    {
        key: 'ko-giao-tiep', ten: 'Mẫu câu giao tiếp', icon: 'fa-comments',
        moTa: 'Học nguyên cụm: chào hỏi, cảm ơn, xin lỗi, hỏi giá (얼마예요?), nhờ (주세요).',
        cau: [
            c('ko-gt1', 'Xin chào.', '안녕하세요.', 'annyeonghaseyo.'),
            c('ko-gt2', 'Cảm ơn.', '감사합니다.', 'gamsahamnida.', ['고맙습니다.']),
            c('ko-gt3', 'Cái này bao nhiêu tiền?', '이거 얼마예요?', 'igeo eolmayeyo?', ['이것은 얼마예요?', '얼마예요?']),
            c('ko-gt4', 'Cho tôi xin chút nước.', '물 좀 주세요.', 'mul jom juseyo.', ['물 주세요.']),
            c('ko-gt5', 'Nhà vệ sinh ở đâu ạ?', '화장실이 어디예요?', 'hwajangsiri eodiyeyo?', ['화장실이 어디에 있어요?', '화장실 어디예요?']),
            c('ko-gt6', 'Rất vui được gặp bạn.', '만나서 반갑습니다.', 'mannaseo bangapseumnida.', ['만나서 반가워요.']),
            c('ko-gt7', 'Xin hãy nói chậm lại.', '천천히 말해 주세요.', 'cheoncheonhi malhae juseyo.'),
            c('ko-gt8', 'Tôi là người Việt Nam.', '저는 베트남 사람이에요.', 'jeoneun beteunam saramieyo.', ['베트남 사람이에요.', '저는 베트남 사람입니다.']),
            c('ko-gt9', 'Bạn tên là gì?', '이름이 뭐예요?', 'ireumi mwoyeyo?', ['이름이 무엇입니까?']),
            c('ko-gt10', 'Xin lỗi.', '죄송합니다.', 'joesonghamnida.', ['미안합니다.', '미안해요.', '죄송해요.']),
            c('ko-gt11', 'Hẹn gặp lại.', '또 만나요.', 'tto mannayo.', ['다음에 또 만나요.']),
            c('ko-gt12', 'Làm ơn giúp tôi.', '좀 도와주세요.', 'jom dowajuseyo.', ['도와주세요.']),
        ],
    },
];

/** Thẻ quy tắc hiện khi người học sai nhiều ở một khung: ý chính + ví dụ sai/đúng. */
const QUY_TAC_KO = {
    'ko-tro-tu': {
        y: [
            '은/는 chủ đề, 이/가 chủ ngữ, 을/를 tân ngữ — chọn theo patchim của từ đứng trước.',
            '에: nơi đến, thời gian, nơi tồn tại; 에서: nơi một hành động diễn ra.',
            'Động từ luôn đứng CUỐI câu: 저는 밥을 먹어요.',
        ],
        vd: [
            { sai: '도서관에 공부해요.', dung: '도서관에서 공부해요.' },
            { sai: '저는 우유을 마셔요.', dung: '저는 우유를 마셔요.' },
            { sai: '누구는 전화했어요?', dung: '누가 전화했어요?' },
        ],
    },
    'ko-thi': {
        y: [
            'Hiện tại: gốc + 아요/어요 (하다 → 해요).',
            'Quá khứ: gốc + 았어요/었어요 (하다 → 했어요).',
            'Tương lai: gốc + (으)ㄹ 거예요; đang làm: gốc + 고 있어요.',
        ],
        vd: [
            { sai: '지난주에 축구를 해요.', dung: '지난주에 축구를 했어요.' },
            { sai: '다음 주에 영화를 봤어요.', dung: '다음 주에 영화를 볼 거예요.' },
            { sai: '저는 매일 요리하요.', dung: '저는 매일 요리해요.' },
        ],
    },
    'ko-phu-dinh': {
        y: [
            'Phủ định ngắn: 안 + V; dài: gốc + 지 않아요.',
            'Động từ dạng N + 하다: 안 đứng trước 하다 (공부 안 해요). Không có: 없어요, không nói 안 있어요.',
            'Muốn: gốc + 고 싶어요; không muốn: gốc + 고 싶지 않아요.',
        ],
        vd: [
            { sai: '저는 안 공부해요.', dung: '저는 공부 안 해요.' },
            { sai: '일본에 가 싶어요.', dung: '일본에 가고 싶어요.' },
            { sai: '돈이 안 있어요.', dung: '돈이 없어요.' },
        ],
    },
    'ko-giao-tiep': {
        y: [
            'Chào và cảm ơn lịch sự: 안녕하세요, 감사합니다.',
            'Xin hoặc nhờ: N + 주세요, gốc + 아/어 주세요; thêm 좀 cho nhẹ nhàng.',
            'Hỏi giá: 얼마예요?; hỏi chỗ: 어디예요? (danh từ không patchim + 예요).',
        ],
        vd: [
            { sai: '커피 주어요.', dung: '커피 주세요.' },
            { sai: '이 가방 얼마이에요?', dung: '이 가방 얼마예요?' },
            { sai: '은행이 어디이에요?', dung: '은행이 어디예요?' },
        ],
    },
};

module.exports = { KHUNG_KO, QUY_TAC_KO };
