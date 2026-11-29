/**
 * KHO LÕI NGỮ PHÁP TIẾNG HÀN — các mẫu TOPIK sơ cấp, viết tay để tra ngay không tốn AI. Cùng định
 * dạng với kho tiếng Anh/Trung: `vd[].en` là câu ngoại ngữ (tiếng Hàn), `vd[].py` là phiên âm
 * Romaja (Revised Romanization, theo cách đọc), `vd[].vi` là nghĩa.
 *
 * `id` bắt đầu bằng `ko-`. KHÔNG đổi id của mục đã có: tiến độ luyện và ví dụ thêm lưu theo id.
 */
const NHOM_KO = [
    { key: 'ko-co-ban', ten: 'Câu cơ bản' },
    { key: 'ko-tro-tu', ten: 'Trợ từ' },
    { key: 'ko-duoi-cau', ten: 'Đuôi câu & thì' },
    { key: 'ko-mau-cau', ten: 'Mẫu câu thường dùng' },
];

const v = (en, py, vi) => ({ en, py, vi });

const MUC_KO = [
    // ── Câu cơ bản ──
    {
        id: 'ko-imnida', nhom: 'ko-co-ban', ten: 'N입니다 / N이에요', tuKhoa: 'imnida ieyo yeyo la danh tu anida',
        congThuc: [
            { nhan: 'Trang trọng', ct: 'N + 입니다 ／ N + 입니까?' },
            { nhan: 'Thân mật lịch sự', ct: 'N + 이에요 (có patchim) ／ 예요 (không patchim)' },
            { nhan: 'Phủ định', ct: 'N + 이/가 아닙니다 ／ 아니에요' },
        ],
        dung: ['Nói "là" để giới thiệu, xác định người hay vật.'],
        vd: [
            v('저는 학생입니다.', 'jeoneun haksaengimnida.', 'Tôi là học sinh.'),
            v('저는 회사원이에요.', 'jeoneun hoesawonieyo.', 'Tôi là nhân viên công ty.'),
            v('이것은 책이 아닙니다.', 'igeoseun chaegi animnida.', 'Đây không phải là sách.'),
        ],
        luuY: '친구 không có patchim nên là 친구예요; 학생 có patchim nên là 학생이에요.',
    },
    {
        id: 'ko-iss-eops', nhom: 'ko-co-ban', ten: '있어요 / 없어요', tuKhoa: 'isseoyo eopseoyo co khong co o',
        congThuc: [
            { nhan: 'Có / ở', ct: 'N + 이/가 있어요' },
            { nhan: 'Không có', ct: 'N + 이/가 없어요' },
            { nhan: 'Ở đâu', ct: 'Nơi + 에 있어요' },
        ],
        dung: ['Nói có hay không có cái gì, hoặc cái gì ở đâu.'],
        vd: [
            v('저는 동생이 있어요.', 'jeoneun dongsaengi isseoyo.', 'Tôi có em.'),
            v('시간이 없어요.', 'sigani eopseoyo.', 'Tôi không có thời gian.'),
            v('화장실이 어디에 있어요?', 'hwajangsiri eodie isseoyo?', 'Nhà vệ sinh ở đâu ạ?'),
        ],
        luuY: '',
    },
    // ── Trợ từ ──
    {
        id: 'ko-eun-i', nhom: 'ko-tro-tu', ten: '은/는 và 이/가', tuKhoa: 'eun neun i ga chu de chu ngu tro tu',
        congThuc: [
            { nhan: 'Chủ đề', ct: 'N + 은 (có patchim) ／ 는 (không patchim)' },
            { nhan: 'Chủ ngữ', ct: 'N + 이 (có patchim) ／ 가 (không patchim)' },
        ],
        dung: ['은/는 nêu điều đang nói tới hoặc để so sánh; 이/가 chỉ ra chủ ngữ, thông tin mới.'],
        vd: [
            v('저는 베트남 사람이에요.', 'jeoneun beteunam saramieyo.', 'Tôi là người Việt Nam.'),
            v('날씨가 좋아요.', 'nalssiga joayo.', 'Thời tiết đẹp.'),
            v('누가 왔어요?', 'nuga wasseoyo?', 'Ai đã đến vậy?'),
        ],
        luuY: 'Từ để hỏi làm chủ ngữ (누가, 뭐가) luôn đi với 이/가.',
    },
    {
        id: 'ko-eul-reul', nhom: 'ko-tro-tu', ten: '을/를 (tân ngữ)', tuKhoa: 'eul reul tan ngu tro tu',
        congThuc: [{ nhan: 'Tân ngữ', ct: 'N + 을 (có patchim) ／ 를 (không patchim) + V' }],
        dung: ['Đánh dấu cái bị hành động tác động tới.'],
        vd: [
            v('저는 밥을 먹어요.', 'jeoneun babeul meogeoyo.', 'Tôi ăn cơm.'),
            v('커피를 마셔요.', 'keopireul masyeoyo.', 'Tôi uống cà phê.'),
            v('한국어를 공부해요.', 'hangugeoreul gongbuhaeyo.', 'Tôi học tiếng Hàn.'),
        ],
        luuY: 'Patchim của từ trước nối sang 을: 밥을 đọc "ba-bưl".',
    },
    {
        id: 'ko-e-eseo', nhom: 'ko-tro-tu', ten: '에 và 에서', tuKhoa: 'e eseo noi chon thoi gian dia diem',
        congThuc: [
            { nhan: 'Nơi đến / thời gian / tồn tại', ct: 'N + 에' },
            { nhan: 'Nơi diễn ra hành động', ct: 'N + 에서' },
        ],
        dung: ['에 cho nơi đến, thời điểm, chỗ tồn tại; 에서 cho nơi một hành động xảy ra.'],
        vd: [
            v('학교에 가요.', 'hakgyoe gayo.', 'Tôi đi đến trường.'),
            v('도서관에서 공부해요.', 'doseogwaneseo gongbuhaeyo.', 'Tôi học ở thư viện.'),
            v('일곱 시에 일어나요.', 'ilgop sie ireonayo.', 'Tôi dậy lúc 7 giờ.'),
        ],
        luuY: '',
    },
    // ── Đuôi câu & thì ──
    {
        id: 'ko-ayo', nhom: 'ko-duoi-cau', ten: 'Đuôi 아요/어요/해요 (hiện tại)', tuKhoa: 'ayo eoyo haeyo hien tai duoi cau',
        congThuc: [
            { nhan: 'Gốc có ㅏ, ㅗ', ct: 'gốc + 아요 (가다 → 가요)' },
            { nhan: 'Gốc khác', ct: 'gốc + 어요 (먹다 → 먹어요)' },
            { nhan: '하다', ct: '하다 → 해요' },
        ],
        dung: ['Đuôi câu thân mật lịch sự, dùng hằng ngày cho hiện tại (và cả tương lai gần).'],
        vd: [
            v('매일 운동해요.', 'maeil undonghaeyo.', 'Ngày nào tôi cũng tập thể dục.'),
            v('저는 서울에 살아요.', 'jeoneun seoure sarayo.', 'Tôi sống ở Seoul.'),
            v('김치를 먹어요.', 'gimchireul meogeoyo.', 'Tôi ăn kimchi.'),
        ],
        luuY: 'Lên giọng ở cuối là câu hỏi: 먹어요? = Bạn ăn không?',
    },
    {
        id: 'ko-qua-khu', nhom: 'ko-duoi-cau', ten: 'Quá khứ 았어요/었어요/했어요', tuKhoa: 'asseoyo eosseoyo haesseoyo qua khu',
        congThuc: [
            { nhan: 'Gốc có ㅏ, ㅗ', ct: 'gốc + 았어요 (보다 → 봤어요)' },
            { nhan: 'Gốc khác', ct: 'gốc + 었어요 (먹다 → 먹었어요)' },
            { nhan: '하다', ct: '했어요' },
        ],
        dung: ['Việc đã xảy ra.'],
        vd: [
            v('어제 영화를 봤어요.', 'eoje yeonghwareul bwasseoyo.', 'Hôm qua tôi đã xem phim.'),
            v('점심을 먹었어요.', 'jeomsimeul meogeosseoyo.', 'Tôi đã ăn trưa.'),
            v('주말에 청소했어요.', 'jumare cheongsohaesseoyo.', 'Cuối tuần tôi đã dọn dẹp.'),
        ],
        luuY: '',
    },
    {
        id: 'ko-tuong-lai', nhom: 'ko-duoi-cau', ten: 'Tương lai -(으)ㄹ 거예요', tuKhoa: 'eul geoyeyo tuong lai du dinh',
        congThuc: [
            { nhan: 'Gốc không patchim', ct: 'gốc + ㄹ 거예요 (가다 → 갈 거예요)' },
            { nhan: 'Gốc có patchim', ct: 'gốc + 을 거예요 (먹다 → 먹을 거예요)' },
        ],
        dung: ['Dự định, kế hoạch, hoặc phỏng đoán về tương lai.'],
        vd: [
            v('내일 친구를 만날 거예요.', 'naeil chingureul mannal geoyeyo.', 'Ngày mai tôi sẽ gặp bạn.'),
            v('다음 달에 한국에 갈 거예요.', 'daeum dare hanguge gal geoyeyo.', 'Tháng sau tôi sẽ đi Hàn Quốc.'),
            v('저녁에 뭐 할 거예요?', 'jeonyeoge mwo hal geoyeyo?', 'Tối nay bạn sẽ làm gì?'),
        ],
        luuY: '',
    },
    {
        id: 'ko-phu-dinh', nhom: 'ko-duoi-cau', ten: 'Phủ định 안 / -지 않아요', tuKhoa: 'an ji anayo phu dinh khong',
        congThuc: [
            { nhan: 'Ngắn', ct: '안 + V/A' },
            { nhan: 'Dài', ct: 'gốc + 지 않아요' },
        ],
        dung: ['Nói không làm gì / không như thế nào.'],
        vd: [
            v('저는 술을 안 마셔요.', 'jeoneun sureul an masyeoyo.', 'Tôi không uống rượu.'),
            v('오늘은 춥지 않아요.', 'oneureun chupji anayo.', 'Hôm nay không lạnh.'),
            v('아침을 안 먹었어요.', 'achimeul an meogeosseoyo.', 'Tôi đã không ăn sáng.'),
        ],
        luuY: 'Với động từ dạng N + 하다, 안 đứng trước 하다: 공부 안 해요, không nói 안 공부해요.',
    },
    // ── Mẫu câu thường dùng ──
    {
        id: 'ko-go-sipeo', nhom: 'ko-mau-cau', ten: '-고 싶어요 (muốn)', tuKhoa: 'go sipeoyo muon mong muon',
        congThuc: [{ nhan: 'Muốn', ct: 'gốc động từ + 고 싶어요' }],
        dung: ['Nói mong muốn của bản thân, hoặc hỏi người nghe.'],
        vd: [
            v('한국에 가고 싶어요.', 'hanguge gago sipeoyo.', 'Tôi muốn đi Hàn Quốc.'),
            v('뭐 먹고 싶어요?', 'mwo meokgo sipeoyo?', 'Bạn muốn ăn gì?'),
            v('오늘은 쉬고 싶어요.', 'oneureun swigo sipeoyo.', 'Hôm nay tôi muốn nghỉ ngơi.'),
        ],
        luuY: 'Người thứ ba muốn thì dùng -고 싶어해요.',
    },
    {
        id: 'ko-juseyo', nhom: 'ko-mau-cau', ten: '주세요 / -아/어 주세요', tuKhoa: 'juseyo a eo juseyo nho xin cho',
        congThuc: [
            { nhan: 'Xin cái gì', ct: 'N + 주세요' },
            { nhan: 'Nhờ làm gì', ct: 'gốc + 아/어 주세요' },
        ],
        dung: ['Xin đồ vật, hoặc nhờ người khác làm gì một cách lịch sự.'],
        vd: [
            v('물 좀 주세요.', 'mul jom juseyo.', 'Cho tôi xin chút nước.'),
            v('천천히 말해 주세요.', 'cheoncheonhi malhae juseyo.', 'Xin hãy nói chậm lại.'),
            v('문을 열어 주세요.', 'muneul yeoreo juseyo.', 'Làm ơn mở cửa giúp tôi.'),
        ],
        luuY: '좀 làm câu nhờ nhẹ nhàng hơn.',
    },
    {
        id: 'ko-ly-do', nhom: 'ko-mau-cau', ten: 'Lý do -아서/어서 và -(으)니까', tuKhoa: 'aseo eoseo nikka vi nen ly do',
        congThuc: [
            { nhan: 'Lý do (trần thuật)', ct: 'gốc + 아서/어서, kết quả' },
            { nhan: 'Lý do + đề nghị/mệnh lệnh', ct: 'gốc + (으)니까, đề nghị' },
        ],
        dung: ['Nối lý do với kết quả.'],
        vd: [
            v('배가 고파서 밥을 먹었어요.', 'baega gopaseo babeul meogeosseoyo.', 'Vì đói nên tôi đã ăn cơm.'),
            v('비가 오니까 우산을 가져가세요.', 'biga onikka usaneul gajeogaseyo.', 'Trời mưa nên hãy mang ô theo.'),
        ],
        luuY: 'Không chia quá khứ trước -아서 (먹어서, không 먹었어서); câu sau là đề nghị/mệnh lệnh thì dùng -(으)니까.',
    },
];

module.exports = { NHOM_KO, MUC_KO };
