import readingData from "./data/reading.json";
import kanjiData from "./data/kanji.json";
import affixData from "./data/affix.json";
import contextData from "./data/context.json";
import synonymData from "./data/synonym.json";
import usageData from "./data/usage.json";
import grammarData from "./data/grammar.json";
import starData from "./data/star.json";
import clozeData from "./data/cloze.json";
import shortData from "./data/short.json";
import mediumData from "./data/medium.json";
import abData from "./data/ab.json";
import longData from "./data/long.json";
import infoData from "./data/info.json";
import n1ReadingData from "./data/n1/reading.json";
import n1ContextData from "./data/n1/context.json";
import n1SynonymData from "./data/n1/synonym.json";
import n1UsageData from "./data/n1/usage.json";
import n1GrammarData from "./data/n1/grammar.json";
import n1StarData from "./data/n1/star.json";
import n1ClozeData from "./data/n1/cloze.json";
import n1ShortData from "./data/n1/short.json";
import n1MediumData from "./data/n1/medium.json";
import n1Medium2Data from "./data/n1/medium2.json";
import n1AbData from "./data/n1/ab.json";
import n1LongData from "./data/n1/long.json";
import n1InfoData from "./data/n1/info.json";
import { uniqueQuestions } from "./lib/quiz.js";

// Số câu tối đa mỗi lượt chơi (trò trắc nghiệm 4 đáp án)
export const ROUND_SIZE = 10;
// Hái sao (mondai 8) trong đề thi thật có 5 câu nên mỗi lượt cũng lấy 5 câu
export const STAR_ROUND_SIZE = 5;
// Các trò đọc hiểu (mondai 9-14): mỗi lượt chơi gồm bấy nhiêu bài đọc (mỗi bài có nhiều câu hỏi)
export const PASSAGE_ROUND_SIZE = 1;

// ===== Cấp độ =====
// home / exam: đường dẫn trang chủ và trang thi thử của cấp độ đó.
// N2 giữ nguyên các đường dẫn cũ ("/", "/thi-thu", "/dien-tu", ...) để link đã lưu vẫn dùng được;
// mọi đường dẫn của N1 đều nằm dưới "/n1".
export const LEVELS = [
  { id: "n2", label: "N2", home: "/", exam: "/thi-thu", subtitle: "Tổng hợp GẦN đầy đủ đề thi JLPT N2 từ 2010-2026" },
  { id: "n1", label: "N1", home: "/n1", exam: "/n1/thi-thu", subtitle: "Luyện thi JLPT N1 theo 13 mondai" },
];
export const getLevel = (id) => LEVELS.find((l) => l.id === id) ?? LEVELS[0];
export const levelOfPath = (pathname) => (pathname === "/n1" || pathname.startsWith("/n1/") ? "n1" : "n2");

// Danh sách trò chơi N2, xếp theo thứ tự các mondai trong đề JLPT N2 (trang chủ hiển thị đúng thứ tự này).
// Muốn thêm trò mới: thêm 1 mục vào đây (đúng vị trí mong muốn).
//
// kind:
//   "quiz"    = trắc nghiệm 4 đáp án cho từng câu (QuizGame)
//   "star"    = xếp mảnh vào 4 ô (StarGame)
//   "reading" = bài đọc + nhiều câu hỏi (ReadingGame)
// Các cờ tùy chọn:
//   fillBlank   : (quiz) hiện chỗ trống, trả lời xong thì điền đáp án vào câu
//   longChoices : (quiz) đáp án là cả câu dài nên xếp 1 cột
//   cloze       : (reading) bài đọc có các chỗ trống [1], [2], ... tương ứng với các câu hỏi
//   unit        : đơn vị hiển thị số lượng dữ liệu ở trang chủ (mặc định "câu")
const RAW_GAMES_N2 = [
  {
    id: "reading",
    kind: "quiz",
    mondai: 1,
    path: "/chon-cach-doc",
    icon: "読",
    title: "Chọn cách đọc",
    desc: "Cho câu có chữ Hán, chọn phiên âm hiragana đúng của từ được gạch chân.",
    prompt: "Chọn cách đọc đúng của từ được gạch chân",
    roundSize: ROUND_SIZE,
    questions: readingData,
  },
  {
    id: "kanji",
    kind: "quiz",
    mondai: 2,
    path: "/chon-han-tu",
    icon: "漢",
    title: "Chọn chữ Hán",
    desc: "Cho phiên âm hiragana trong câu, chọn chữ Hán đúng của từ được gạch chân.",
    prompt: "Chọn chữ Hán đúng của từ được gạch chân",
    roundSize: ROUND_SIZE,
    questions: kanjiData,
  },
  {
    id: "affix",
    kind: "quiz",
    mondai: 3,
    path: "/tien-to-hau-to",
    icon: "接",
    title: "Tiền tố / Hậu tố",
    desc: "Chọn tiền tố hoặc hậu tố thích hợp điền vào chỗ trống.",
    prompt: "Chọn tiền tố / hậu tố thích hợp điền vào chỗ trống",
    roundSize: ROUND_SIZE,
    fillBlank: true,
    questions: affixData,
  },
  {
    id: "context",
    kind: "quiz",
    mondai: 4,
    path: "/dien-tu",
    icon: "語",
    title: "Điền từ",
    desc: "Chọn từ vựng thích hợp nhất với ngữ cảnh để điền vào chỗ trống.",
    prompt: "Chọn từ thích hợp nhất điền vào chỗ trống",
    roundSize: ROUND_SIZE,
    fillBlank: true,
    questions: contextData,
  },
  {
    id: "synonym",
    kind: "quiz",
    mondai: 5,
    path: "/dong-nghia",
    icon: "類",
    title: "Từ đồng nghĩa",
    desc: "Chọn từ hoặc cụm từ có nghĩa gần nhất với từ được gạch chân.",
    prompt: "Chọn từ / cụm từ có nghĩa gần nhất với từ được gạch chân",
    roundSize: ROUND_SIZE,
    questions: synonymData,
  },
  {
    id: "usage",
    kind: "quiz",
    mondai: 6,
    path: "/cach-dung-tu",
    icon: "用",
    title: "Cách dùng từ",
    desc: "Cho một từ, chọn câu dùng từ đó đúng cách nhất trong 4 câu.",
    prompt: "Chọn câu dùng từ này đúng cách nhất",
    roundSize: ROUND_SIZE,
    longChoices: true,
    keepOrder: true, 
    questions: usageData,
  },
  {
    id: "grammar",
    kind: "quiz",
    mondai: 7,
    path: "/ngu-phap",
    icon: "文",
    title: "Ngữ pháp",
    desc: "Chọn mẫu ngữ pháp thích hợp điền vào chỗ trống.",
    prompt: "Chọn mẫu ngữ pháp thích hợp điền vào chỗ trống",
    roundSize: ROUND_SIZE,
    fillBlank: true,
    questions: grammarData,
  },
  {
    id: "star",
    kind: "star",
    mondai: 8,
    path: "/hai-sao",
    icon: "★",
    title: "Hái sao",
    desc: "Xếp 4 mảnh vào 4 ô trống thành câu đúng, mảnh nằm ở ô ★ là đáp án.",
    prompt: "Xếp 4 mảnh vào các ô trống để thành câu hoàn chỉnh",
    roundSize: STAR_ROUND_SIZE,
    questions: starData,
  },
  {
    id: "cloze",
    kind: "reading",
    mondai: 9,
    path: "/duc-lo",
    icon: "空",
    title: "Đục lỗ",
    desc: "Đọc đoạn văn có các chỗ trống, chọn từ / mẫu câu thích hợp cho từng chỗ.",
    prompt: "Chọn đáp án thích hợp nhất cho từng chỗ trống trong đoạn văn",
    roundSize: PASSAGE_ROUND_SIZE,
    cloze: true,
    unit: "bài",
    questions: clozeData,
  },
  {
    id: "short",
    kind: "reading",
    mondai: 10,
    path: "/doan-van",
    icon: "短",
    title: "Đoản văn",
    desc: "Đọc đoạn văn ngắn (khoảng 200 chữ) rồi trả lời câu hỏi nội dung.",
    prompt: "Đọc đoạn văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: shortData,
  },
  {
    id: "medium",
    kind: "reading",
    mondai: 11,
    path: "/trung-van",
    icon: "中",
    title: "Trung văn",
    desc: "Đọc bài văn cỡ vừa (khoảng 500 chữ) rồi trả lời các câu hỏi nội dung.",
    prompt: "Đọc bài văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: mediumData,
  },
  {
    id: "ab",
    kind: "reading",
    mondai: 12,
    path: "/a-va-b",
    icon: "合",
    title: "A và B",
    desc: "Đọc hai bài viết A và B về cùng một chủ đề, so sánh và tổng hợp ý kiến.",
    prompt: "Đọc hai bài viết A và B rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: abData,
  },
  {
    id: "long",
    kind: "reading",
    mondai: 13,
    path: "/truong-van",
    icon: "長",
    title: "Trường văn",
    desc: "Đọc bài văn dài (khoảng 1000 chữ), nắm bắt chủ trương, ý kiến của tác giả.",
    prompt: "Đọc bài văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: longData,
  },
  {
    id: "info",
    kind: "reading",
    mondai: 14,
    path: "/tim-thong-tin",
    icon: "検",
    title: "Tìm thông tin",
    desc: "Đọc tài liệu thông tin (thông báo, bảng giá, lịch...) và chọn đáp án phù hợp với điều kiện cho trước.",
    prompt: "Đọc tài liệu rồi chọn đáp án phù hợp với điều kiện của câu hỏi",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: infoData,
  },
];

// Danh sách trò chơi N1: 13 mondai. id có tiền tố "n1-" để không trùng với N2.
// Cấu trúc dữ liệu giống N2 (xem README), thư mục dữ liệu: src/data/n1/.
//   m7 Đục lỗ: mỗi bài 5 chỗ trống | m9 Trung văn 1: 3 câu/bài | m10 Trung văn 2: 4 câu/bài
//   m11 So sánh A-B: 3 câu/bài | m12 Trường văn: 4 câu/bài | m13 Tìm thông tin: 2 câu/bài
const RAW_GAMES_N1 = [
  {
    id: "n1-reading",
    kind: "quiz",
    mondai: 1,
    path: "/n1/cach-doc-kanji",
    icon: "読",
    title: "Cách đọc Kanji",
    desc: "Cho câu có chữ Hán, chọn phiên âm hiragana đúng của từ được gạch chân.",
    prompt: "Chọn cách đọc đúng của từ được gạch chân",
    roundSize: ROUND_SIZE,
    questions: n1ReadingData,
  },
  {
    id: "n1-context",
    kind: "quiz",
    mondai: 2,
    path: "/n1/dien-tu",
    icon: "語",
    title: "Điền từ",
    desc: "Chọn từ vựng thích hợp nhất với ngữ cảnh để điền vào chỗ trống.",
    prompt: "Chọn từ thích hợp nhất điền vào chỗ trống",
    roundSize: ROUND_SIZE,
    fillBlank: true,
    questions: n1ContextData,
  },
  {
    id: "n1-synonym",
    kind: "quiz",
    mondai: 3,
    path: "/n1/dong-nghia",
    icon: "類",
    title: "Từ đồng nghĩa",
    desc: "Chọn từ hoặc cụm từ có nghĩa gần nhất với từ được gạch chân.",
    prompt: "Chọn từ / cụm từ có nghĩa gần nhất với từ được gạch chân",
    roundSize: ROUND_SIZE,
    questions: n1SynonymData,
  },
  {
    id: "n1-usage",
    kind: "quiz",
    mondai: 4,
    path: "/n1/cach-dung-tu",
    icon: "用",
    title: "Cách dùng từ",
    desc: "Cho một từ, chọn câu dùng từ đó đúng cách nhất trong 4 câu.",
    prompt: "Chọn câu dùng từ này đúng cách nhất",
    roundSize: ROUND_SIZE,
    longChoices: true,
    keepOrder: true,
    questions: n1UsageData,
  },
  {
    id: "n1-grammar",
    kind: "quiz",
    mondai: 5,
    path: "/n1/ngu-phap",
    icon: "文",
    title: "Ngữ pháp",
    desc: "Chọn mẫu ngữ pháp thích hợp điền vào chỗ trống.",
    prompt: "Chọn mẫu ngữ pháp thích hợp điền vào chỗ trống",
    roundSize: ROUND_SIZE,
    fillBlank: true,
    questions: n1GrammarData,
  },
  {
    id: "n1-star",
    kind: "star",
    mondai: 6,
    path: "/n1/hai-sao",
    icon: "★",
    title: "Hái sao",
    desc: "Xếp 4 mảnh vào 4 ô trống thành câu đúng, mảnh nằm ở ô ★ là đáp án.",
    prompt: "Xếp 4 mảnh vào các ô trống để thành câu hoàn chỉnh",
    roundSize: STAR_ROUND_SIZE,
    questions: n1StarData,
  },
  {
    id: "n1-cloze",
    kind: "reading",
    mondai: 7,
    path: "/n1/duc-lo",
    icon: "空",
    title: "Đục lỗ",
    desc: "Đọc đoạn văn có các chỗ trống, chọn từ / mẫu câu thích hợp cho từng chỗ (5 chỗ trống mỗi bài).",
    prompt: "Chọn đáp án thích hợp nhất cho từng chỗ trống trong đoạn văn",
    roundSize: PASSAGE_ROUND_SIZE,
    cloze: true,
    unit: "bài",
    questions: n1ClozeData,
  },
  {
    id: "n1-short",
    kind: "reading",
    mondai: 8,
    path: "/n1/doan-van",
    icon: "短",
    title: "Đoản văn",
    desc: "Đọc đoạn văn ngắn rồi trả lời câu hỏi nội dung.",
    prompt: "Đọc đoạn văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: n1ShortData,
  },
  {
    id: "n1-medium",
    kind: "reading",
    mondai: 9,
    path: "/n1/trung-van-1",
    icon: "中",
    title: "Trung văn 1",
    desc: "Đọc bài văn cỡ vừa rồi trả lời 3 câu hỏi nội dung của mỗi bài.",
    prompt: "Đọc bài văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: n1MediumData,
  },
  {
    id: "n1-medium2",
    kind: "reading",
    mondai: 10,
    path: "/n1/trung-van-2",
    icon: "章",
    title: "Trung văn 2",
    desc: "Đọc bài văn cỡ vừa rồi trả lời 4 câu hỏi nội dung của mỗi bài.",
    prompt: "Đọc bài văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: n1Medium2Data,
  },
  {
    id: "n1-ab",
    kind: "reading",
    mondai: 11,
    path: "/n1/so-sanh-a-b",
    icon: "合",
    title: "So sánh A-B",
    desc: "Đọc hai bài viết A và B về cùng một chủ đề, so sánh và tổng hợp ý kiến (3 câu hỏi mỗi bài).",
    prompt: "Đọc hai bài viết A và B rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: n1AbData,
  },
  {
    id: "n1-long",
    kind: "reading",
    mondai: 12,
    path: "/n1/truong-van",
    icon: "長",
    title: "Trường văn",
    desc: "Đọc bài văn dài, nắm bắt chủ trương, ý kiến của tác giả (4 câu hỏi mỗi bài).",
    prompt: "Đọc bài văn rồi chọn đáp án đúng",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: n1LongData,
  },
  {
    id: "n1-info",
    kind: "reading",
    mondai: 13,
    path: "/n1/tim-thong-tin",
    icon: "検",
    title: "Tìm thông tin",
    desc: "Đọc tài liệu thông tin (thông báo, bảng giá, lịch...) và chọn đáp án phù hợp với điều kiện cho trước (2 câu hỏi mỗi bài).",
    prompt: "Đọc tài liệu rồi chọn đáp án phù hợp với điều kiện của câu hỏi",
    roundSize: PASSAGE_ROUND_SIZE,
    unit: "bài",
    questions: n1InfoData,
  },
];

// Loại các câu / bài trùng nội dung ngay từ đầu (một lần duy nhất), để mọi nơi dùng GAMES
// (chơi luyện tập, thi thử, số lượng ở trang chủ) đều thấy cùng một bộ dữ liệu không trùng.
// game.kind là "quiz" / "star" / "reading", đúng với các kind mà uniqueQuestions hiểu
// (riêng "reading" ở đây là loại bài đọc, không liên quan trò có id "reading").
// Mỗi trò có thêm trường level ("n2" / "n1").
export const GAMES = [
  ...RAW_GAMES_N2.map((g) => ({ ...g, level: "n2" })),
  ...RAW_GAMES_N1.map((g) => ({ ...g, level: "n1" })),
].map((g) => ({ ...g, questions: uniqueQuestions(g.questions, g.kind) }));

// Các trò của một cấp độ (đúng thứ tự mondai). Mảng được tạo sẵn một lần nên dùng trong render an toàn.
const GAMES_BY_LEVEL = Object.fromEntries(LEVELS.map((l) => [l.id, GAMES.filter((g) => g.level === l.id)]));
export const gamesOf = (levelId) => GAMES_BY_LEVEL[levelId] ?? [];
