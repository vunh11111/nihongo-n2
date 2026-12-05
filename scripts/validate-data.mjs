// Kiểm tra dữ liệu trước khi build: chạy bằng `npm run validate` (tự chạy khi `npm run build`)
// Lỗi  -> build thất bại. Cảnh báo (câu trùng) -> chỉ in ra, không làm build thất bại.
import { readFileSync } from "node:fs";

// Các loại dữ liệu (kind), xếp theo thứ tự mondai:
//   reading  (1)  answer = reading, vùng [ ] là chữ Hán (word)
//   kanji    (2)  answer = word, vùng [ ] là hiragana (reading)
//   affix    (3)  answer là tiền tố/hậu tố; điền answer vào [ ] thì câu phải chứa word
//   (mondai 1-3 bắt buộc có "han_viet" - Hán Việt của word, viết IN HOA, tách riêng khỏi "meaning")
//   context  (4)  điền từ vào chỗ trống [ ]
//                 + bắt buộc "choice_meanings" = { đáp án: nghĩa } đủ 4 đáp án; "han_viet" có thể không có (từ không phải Hán Việt)
//   synonym  (5)  [từ gạch chân] + 4 đáp án là từ/cụm từ đồng nghĩa; word = từ gạch chân
//                 + bắt buộc "choice_meanings" như mondai 4 ("explanation" chỉ còn là ghi chú về từ gạch chân)
//   usage    (6)  sentence là "[từ]", 4 đáp án là 4 câu; word = từ cần dùng
//   grammar  (7)  điền mẫu ngữ pháp vào chỗ trống [ ]
//                 + bắt buộc "choice_meanings" như mondai 4 (nghĩa/cách dùng của đủ 4 đáp án; "explanation" chỉ còn là ghi chú về mẫu đúng)
//   star     (8)  Hái sao: before + 4 mảnh `pieces` theo thứ tự đúng + after
//   cloze    (9)  bài đọc có chỗ trống [1], [2]... + câu hỏi tương ứng
//   short (10), medium (11), ab (12), long (13), info (14): bài đọc + các câu hỏi
//
// N1 (src/data/n1/): 13 mondai, dùng lại các loại ở trên:
//   reading (1), context (2), synonym (3), usage (4), grammar (5), star (6), cloze (7), short (8),
//   medium = Trung văn 1 (9), medium2 = Trung văn 2 (10), ab = So sánh A-B (11), long (12), info (13)
//   Các bài đọc của N1 phải có đúng số câu hỏi quy định (perSet): đục lỗ 5, trung văn 1: 3, trung văn 2: 4,
//   so sánh A-B: 3, trường văn: 4, tìm thông tin: 2. Đoản văn không giới hạn số câu.
//   File N1 để mảng rỗng [] là hợp lệ (chưa có dữ liệu).
const FILES = [
  { file: "src/data/reading.json", kind: "reading" },
  { file: "src/data/kanji.json", kind: "kanji" },
  { file: "src/data/affix.json", kind: "affix" },
  { file: "src/data/context.json", kind: "context" },
  { file: "src/data/synonym.json", kind: "synonym" },
  { file: "src/data/usage.json", kind: "usage" },
  { file: "src/data/grammar.json", kind: "grammar" },
  { file: "src/data/star.json", kind: "star" },
  { file: "src/data/cloze.json", kind: "cloze" },
  { file: "src/data/short.json", kind: "short" },
  { file: "src/data/medium.json", kind: "medium" },
  { file: "src/data/ab.json", kind: "ab" },
  { file: "src/data/long.json", kind: "long" },
  { file: "src/data/info.json", kind: "info" },

  // ----- N1 -----
  { file: "src/data/n1/reading.json", kind: "reading" },
  { file: "src/data/n1/context.json", kind: "context" },
  { file: "src/data/n1/synonym.json", kind: "synonym" },
  { file: "src/data/n1/usage.json", kind: "usage" },
  { file: "src/data/n1/grammar.json", kind: "grammar" },
  { file: "src/data/n1/star.json", kind: "star" },
  { file: "src/data/n1/cloze.json", kind: "cloze", perSet: 5 },
  { file: "src/data/n1/short.json", kind: "short" },
  { file: "src/data/n1/medium.json", kind: "medium", perSet: 3 },
  { file: "src/data/n1/medium2.json", kind: "medium2", perSet: 4 },
  { file: "src/data/n1/ab.json", kind: "ab", perSet: [2, 3]},
  { file: "src/data/n1/long.json", kind: "long", perSet: 4 },
  { file: "src/data/n1/info.json", kind: "info", perSet: 2 },
];

const REQUIRED = {
  reading: ["id", "sentence", "word", "reading", "answer", "choices", "meaning"],
  kanji: ["id", "sentence", "word", "reading", "answer", "choices", "meaning"],
  affix: ["id", "sentence", "word", "reading", "answer", "choices", "meaning"],
  context: ["id", "sentence", "answer", "choices", "meaning"],
  synonym: ["id", "sentence", "word", "answer", "choices", "meaning"],
  usage: ["id", "sentence", "word", "answer", "choices", "meaning"],
  grammar: ["id", "sentence", "answer", "choices", "meaning", "grammar"],
  star: ["id", "pieces", "meaning"],
};
const SET_KINDS = new Set(["cloze", "short", "medium", "medium2", "ab", "long", "info"]);

// Chấp nhận cả dấu half-width [ ] lẫn full-width ［ ］ để đánh dấu phần cần hỏi
const MARK_TEST = /[\[［].+[\]］]/;
const MARK_CAPTURE = /[\[［](.+?)[\]］]/;
const MARK_REPLACE = /[\[［].+?[\]］]/;

const errors = [];
const warnings = [];

// Hán Việt (mondai 1-3) là trường riêng "han_viet" viết IN HOA, không ghi lẫn trong "meaning".
// Các mondai khác chưa bắt buộc, nhưng nếu đã có han_viet thì cũng phải đúng định dạng.
const HAN_VIET_REQUIRED = new Set(["reading", "kanji", "affix"]);
// Mondai 4 không bắt buộc (từ katakana / thuần Nhật không có Hán Việt) nhưng cũng không được ghi lẫn trong "meaning"
const HAN_VIET_SEPARATE = new Set([...HAN_VIET_REQUIRED, "context"]);
function checkHanViet(q, at, kind) {
  const required = HAN_VIET_REQUIRED.has(kind);
  if (required && (q.han_viet === undefined || q.han_viet === "")) errors.push(`${at}: thiếu trường "han_viet"`);
  if (q.han_viet !== undefined && q.han_viet !== "") {
    if (typeof q.han_viet !== "string") errors.push(`${at}: "han_viet" phải là chuỗi`);
    else if (q.han_viet !== q.han_viet.trim().toUpperCase())
      errors.push(`${at}: "han_viet" phải viết IN HOA và không có khoảng trắng thừa (đang là "${q.han_viet}")`);
  }
  if (HAN_VIET_SEPARATE.has(kind) && /Hán Việt/i.test(q.meaning ?? ""))
    errors.push(`${at}: "meaning" không được ghi lẫn "Hán Việt" - hãy để trong trường "han_viet" (có thể chạy: node scripts/${kind === "context" ? "migrate-context" : "migrate-hanviet"}.mjs)`);
}

// Giải nghĩa từng đáp án (mondai 4, 5, 7): choice_meanings = { đáp án: nghĩa } phải có đủ và chỉ có 4 đáp án trong choices.
// Các mondai khác chưa bắt buộc, nhưng nếu đã có thì cũng phải đúng định dạng.
const CHOICE_MEANINGS_REQUIRED = new Set(["context", "synonym", "grammar"]);
function checkChoiceMeanings(q, at, kind) {
  const cm = q.choice_meanings;
  if (cm === undefined) {
    if (CHOICE_MEANINGS_REQUIRED.has(kind)) errors.push(`${at}: thiếu trường "choice_meanings"`);
    return;
  }
  if (typeof cm !== "object" || cm === null || Array.isArray(cm)) {
    errors.push(`${at}: "choice_meanings" phải là object dạng { "đáp án": "nghĩa" }`);
    return;
  }
  if (Array.isArray(q.choices)) {
    const missing = q.choices.filter((c) => !Object.hasOwn(cm, c));
    const extra = Object.keys(cm).filter((k) => !q.choices.includes(k));
    if (missing.length) errors.push(`${at}: choice_meanings thiếu nghĩa cho: ${missing.join(", ")}`);
    if (extra.length) errors.push(`${at}: choice_meanings có khóa không nằm trong choices: ${extra.join(", ")}`);
  }
  for (const [k, v] of Object.entries(cm))
    if (typeof v !== "string" || v.trim() === "") errors.push(`${at}: choice_meanings["${k}"] phải là chuỗi không rỗng`);
  if (q.base_form !== undefined && (typeof q.base_form !== "string" || q.base_form === ""))
    errors.push(`${at}: "base_form" phải là chuỗi không rỗng`);
  // "explanation" giờ chỉ dành cho ghi chú riêng, không được quay lại kiểu liệt kê "(đáp án đúng/sai)" trong 1 chuỗi
  if (typeof q.explanation === "string" && /\(đáp án (đúng|sai)\)/.test(q.explanation)) {
    const hint = kind === "grammar" ? "" : ` (có thể chạy: node scripts/${kind === "synonym" ? "migrate-synonym" : "migrate-context"}.mjs)`;
    errors.push(`${at}: "explanation" không được liệt kê "(đáp án đúng/sai)" - hãy để trong "choice_meanings"${hint}`);
  }
}

// Kiểm tra 4 đáp án: đủ 4 cái, khác nhau, answer nằm trong đó
function checkChoices(q, at) {
  if (!Array.isArray(q.choices) || q.choices.length !== 4) errors.push(`${at}: cần đúng 4 đáp án trong choices`);
  else {
    if (q.choices.some((c) => typeof c !== "string" || c === "")) errors.push(`${at}: mỗi đáp án phải là chuỗi không rỗng`);
    if (new Set(q.choices).size !== 4) errors.push(`${at}: các đáp án bị trùng nhau`);
    if (!q.choices.includes(q.answer)) errors.push(`${at}: answer phải nằm trong choices`);
  }
}

for (const { file, kind, perSet } of FILES) {
  const list = JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));
  const ids = new Set();
  const seen = new Map(); // để cảnh báo dữ liệu trùng nội dung

  list.forEach((q, i) => {
    const at = `${file} #${i + 1} (${q.id ?? "không có id"})`;
    if (q.id === undefined || q.id === "") errors.push(`${at}: thiếu trường "id"`);
    if (ids.has(q.id)) errors.push(`${at}: id bị trùng`);
    ids.add(q.id);

    let key;
    if (SET_KINDS.has(kind)) {
      validateSet(q, at, kind, perSet);
      key = (q.passages ?? []).map((p) => p?.text).join("|");
    } else if (kind === "star") {
      for (const f of REQUIRED.star) if (q[f] === undefined || q[f] === "") errors.push(`${at}: thiếu trường "${f}"`);
      validateStar(q, at);
      key = `${q.before ?? ""}|${(q.pieces ?? []).join("|")}|${q.after ?? ""}`;
    } else {
      for (const f of REQUIRED[kind]) if (q[f] === undefined || q[f] === "") errors.push(`${at}: thiếu trường "${f}"`);
      validateQuiz(q, at, kind);
      key = q.sentence ?? "";
    }
    seen.set(key, [...(seen.get(key) ?? []), q.id]);
  });

  const dup = [...seen.values()].filter((v) => v.length > 1);
  if (dup.length)
    warnings.push(`${file}: ${dup.length} nhóm dữ liệu trùng nội dung (vd: ${dup.slice(0, 3).map((v) => v.join(" = ")).join("; ")}${dup.length > 3 ? "; ..." : ""})`);

  console.log(`${file}: ${list.length} ${SET_KINDS.has(kind) ? "bài" : "câu"}`);
}

// Trò trắc nghiệm 4 đáp án cho từng câu (mondai 1-7)
function validateQuiz(q, at, kind) {
  checkHanViet(q, at, kind);
  checkChoiceMeanings(q, at, kind);
  if (!MARK_TEST.test(q.sentence ?? "")) errors.push(`${at}: sentence cần đánh dấu phần cần hỏi bằng [ ] hoặc ［ ］`);
  checkChoices(q, at);
  const m = (q.sentence ?? "").match(MARK_CAPTURE);

  if (kind === "reading" || kind === "kanji") {
    const answerField = kind === "reading" ? "reading" : "word";
    const expectedTarget = kind === "reading" ? q.word : q.reading;
    if (q.answer !== q[answerField]) errors.push(`${at}: answer phải trùng với "${answerField}"`);
    if (m && m[1] !== expectedTarget) errors.push(`${at}: phần trong dấu ngoặc ("${m[1]}") phải là "${expectedTarget}"`);
  } else if (kind === "affix") {
    if (!["prefix", "suffix"].includes(q.type)) errors.push(`${at}: type phải là "prefix" hoặc "suffix"`);
    const filled = (q.sentence ?? "").replace(MARK_REPLACE, q.answer ?? "");
    if (q.word && !filled.includes(q.word)) errors.push(`${at}: điền answer vào chỗ trống thì câu phải chứa từ "${q.word}"`);
    // tiền tố thì đứng đầu từ, hậu tố thì đứng cuối từ
    if (q.type === "prefix" && q.word && !q.word.startsWith(q.answer)) errors.push(`${at}: type là "prefix" nhưng từ "${q.word}" không bắt đầu bằng "${q.answer}" (có phải là "suffix"?)`);
    if (q.type === "suffix" && q.word && !q.word.endsWith(q.answer)) errors.push(`${at}: type là "suffix" nhưng từ "${q.word}" không kết thúc bằng "${q.answer}" (có phải là "prefix"?)`);
  } else if (kind === "synonym" || kind === "usage") {
    // phần trong dấu ngoặc phải đúng là từ được hỏi (word)
    if (m && m[1] !== q.word) errors.push(`${at}: phần trong dấu ngoặc ("${m[1]}") phải trùng với "word" ("${q.word}")`);
  }
  // context, grammar: chỉ cần các kiểm tra chung ở trên
}

// Trò Hái sao (mondai 8)
function validateStar(q, at) {
  for (const f of ["before", "after"])
    if (typeof q[f] !== "string") errors.push(`${at}: "${f}" phải là chuỗi (có thể để trống "")`);
  if (!Array.isArray(q.pieces) || q.pieces.length !== 4) errors.push(`${at}: pieces cần đúng 4 mảnh`);
  else {
    if (q.pieces.some((p) => typeof p !== "string" || p === "")) errors.push(`${at}: mỗi mảnh trong pieces phải là chuỗi không rỗng`);
    if (new Set(q.pieces).size !== 4) errors.push(`${at}: các mảnh trong pieces bị trùng nhau`);
  }
  if (!Number.isInteger(q.starIndex) || q.starIndex < 0 || q.starIndex > 3)
    errors.push(`${at}: starIndex phải là số nguyên từ 0 đến 3 (0 = ô thứ nhất)`);
}

// Các trò đọc hiểu (mondai 9-14): 1 bài đọc (passages) + nhiều câu hỏi (questions)
function validateSet(q, at, kind, perSet) {
  if (!Array.isArray(q.passages) || q.passages.length === 0) {
    errors.push(`${at}: cần mảng passages có ít nhất 1 đoạn`);
  } else {
    q.passages.forEach((p, i) => {
      if (typeof p?.text !== "string" || p.text.trim() === "") errors.push(`${at}: passages[${i}] thiếu "text"`);
    });
    if (kind === "ab") {
      const labels = q.passages.map((p) => p?.label);
      if (q.passages.length !== 2 || labels[0] !== "A" || labels[1] !== "B")
        errors.push(`${at}: trò "A và B" cần đúng 2 đoạn với label lần lượt là "A" và "B"`);
    } else if (q.passages.length !== 1) {
      errors.push(`${at}: kind "${kind}" chỉ có 1 đoạn trong passages`);
    }
  }
  if (q.translation !== undefined && typeof q.translation !== "string") errors.push(`${at}: translation phải là chuỗi`);

  if (!Array.isArray(q.questions) || q.questions.length === 0) {
    errors.push(`${at}: cần mảng questions có ít nhất 1 câu hỏi`);
    return;
  }
  if (perSet !== undefined) {
  const allowed = Array.isArray(perSet) ? perSet : [perSet];
  if (!allowed.includes(q.questions.length))
    errors.push(`${at}: mỗi bài cần có ${allowed.join(" hoặc ")} câu hỏi (đang có ${q.questions.length})`);
}
  const qids = new Set();
  q.questions.forEach((sub, i) => {
    const sat = `${at} › câu ${i + 1} (${sub.id ?? "không có id"})`;
    if (sub.id === undefined || sub.id === "") errors.push(`${sat}: thiếu trường "id"`);
    if (qids.has(sub.id)) errors.push(`${sat}: id bị trùng trong cùng bài`);
    qids.add(sub.id);
    if (sub.answer === undefined || sub.answer === "") errors.push(`${sat}: thiếu trường "answer"`);
    if (kind !== "cloze" && !sub.prompt) errors.push(`${sat}: thiếu trường "prompt" (nội dung câu hỏi)`);
    checkChoices(sub, sat);
  });

  // Đục lỗ: bài đọc phải có đủ các chỗ trống [1]..[n], mỗi số đúng 1 lần, n = số câu hỏi
  if (kind === "cloze") {
    const text = (q.passages ?? []).map((p) => p?.text ?? "").join("\n");
    const nums = [...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
    const expected = q.questions.map((_, i) => i + 1);
    if (nums.length !== expected.length || !expected.every((n) => nums.filter((x) => x === n).length === 1))
      errors.push(`${at}: chỗ trống trong bài đọc phải là [1] đến [${expected.length}], mỗi số đúng 1 lần (đang có: ${nums.join(", ") || "không có"})`);
  }
}

if (warnings.length) console.warn("\nCảnh báo (không làm build thất bại):\n- " + warnings.join("\n- "));

if (errors.length) {
  console.error("\nDữ liệu có lỗi:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("Dữ liệu hợp lệ.");