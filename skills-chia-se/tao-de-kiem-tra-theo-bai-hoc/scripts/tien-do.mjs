#!/usr/bin/env node
// Tiến độ ra đề theo bài: bài nào đã có đề trên web, bài nào đang soạn, bài nào chưa làm.
//   node <SKILL>/scripts/tien-do.mjs                 tóm tắt mọi lớp + các bài nên làm tiếp
//   node <SKILL>/scripts/tien-do.mjs --lop 12        danh sách đầy đủ của Toán 12
//   node <SKILL>/scripts/tien-do.mjs --danh-dau 12 11 [--ghi-chu "..."]   ghi tay: Toán 12 Bài 11 đã có đề
//   node <SKILL>/scripts/tien-do.mjs --bo-danh-dau 12 11                  xóa ghi chú đã làm
//   (ôn tập chương: thay số bài bằng on-tap-IV, ví dụ --danh-dau 8 on-tap-IV)
// Mỗi bài (Ôn tập chương tính là 1 bài) có 3 đề mức độ 1, 2, 3; bài đã có bộ 20 đề kiểu cũ cũng tính là đã có đề.
// Nguồn: sổ de-thi/theo-bai-tien-do.json (công cụ tải lên tự ghi), file đề trong de-thi/ và danh sách dùng
// chung <skill lam-de-kiem-tra-theo-bai-hoc>/tai-lieu/bai-da-co-de.md. Bản để đọc: de-thi/TIEN-DO-DE-THEO-BAI.md.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const GRADES = ['6', '7', '8', '9', '10', '11', '12'];
const deThi = () => resolve(process.cwd(), 'de-thi');
const bookPath = () => resolve(deThi(), 'theo-bai-tien-do.json');

export function loadCatalog() {
  return JSON.parse(readFileSync(resolve(skillDir, 'tai-lieu', 'muc-luc-sgk.json'), 'utf8'));
}

// Tra một bài: { grade, no, lesson: "Bài 12. Tích phân", chapter: "Chương IV. ..." } hoặc null.
export function findLesson(catalog, grade, no) {
  for (const c of catalog[String(grade)] || []) {
    for (const [n, name] of c.bai) if (n === Number(no)) return { grade: Number(grade), no: n, lesson: `Bài ${n}. ${name}`, chapter: c.chuong };
  }
  return null;
}

// Ôn tập chương: một "bài" riêng đứng sau bài cuối của chương; khóa trong sổ tiến độ là "on-tap-IV".
// Tên hiển thị trên web: "Ôn tập chương IV" (thầy Đức chọn, 27/11/2026).
export const romanOf = (chuong) => /^Chương ([IVXL]+)\./.exec(chuong)?.[1] ?? null;
export function findReview(catalog, grade, roman) {
  for (const c of catalog[String(grade)] || []) {
    if (romanOf(c.chuong) === String(roman).toUpperCase())
      return { grade: Number(grade), key: `on-tap-${romanOf(c.chuong)}`, no: c.bai[c.bai.length - 1][0], lesson: `Ôn tập chương ${romanOf(c.chuong)}`, chapter: c.chuong };
  }
  return null;
}
// Tra theo tên hiển thị (topic): "Bài 12. Tích phân", "Ôn tập Chương IV. Nguyên hàm và tích phân" (bộ 3 đề)
// hoặc "Ôn tập chương IV" (bộ 20 đề kiểu cũ).
export function findTopic(catalog, grade, topic) {
  const b = /^Bài (\d+)\./.exec(topic ?? '');
  if (b) { const l = findLesson(catalog, grade, b[1]); return l && { ...l, key: String(l.no) }; }
  const r = /^Ôn tập ([Cc])hương ([IVXL]+)(?:\.|$)/.exec(topic ?? '');
  if (!r) return null;
  const v = findReview(catalog, grade, r[2]);
  return v && r[1] === 'C' ? { ...v, lesson: `Ôn tập ${v.chapter}` } : v;
}

// Tên file gợi ý: bai-12-tich-phan
export function lessonSlug(no, name) {
  const s = name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-');
  return `bai-${String(no).padStart(2, '0')}-${s}`;
}

export function loadBook() {
  if (!existsSync(bookPath())) return {};
  try { return JSON.parse(readFileSync(bookPath(), 'utf8')); } catch { return {}; }
}

export function saveBook(book) {
  mkdirSync(deThi(), { recursive: true });
  writeFileSync(bookPath(), JSON.stringify(book, null, 2) + '\n', 'utf8');
  writeFileSync(resolve(deThi(), 'TIEN-DO-DE-THEO-BAI.md'), markdown(loadCatalog(), book), 'utf8');
}

// Ghi một bài là đã có đề trên web. key: số bài ("12") hoặc ôn tập chương ("on-tap-IV").
export function markDone(grade, key, info = {}) {
  const book = loadBook();
  book[String(grade)] ??= {};
  book[String(grade)][String(key)] = { trang_thai: 'da-tai', ngay: new Date().toISOString().slice(0, 10), ...info };
  saveBook(book);
}

// File đề đang có trong de-thi/toan-<lớp>/theo-bai/ (đã soạn nhưng có thể chưa tải).
function draftFiles(grade) {
  const dir = resolve(deThi(), `toan-${grade}`, 'theo-bai');
  if (!existsSync(dir)) return new Map();
  const m = new Map();
  const nhap = resolve(dir, '_nhap');
  // Phần nháp (đề gốc, phần của subagent) trước; file đã gộp ghi đè lên.
  for (const [d, rel] of [[nhap, `de-thi/toan-${grade}/theo-bai/_nhap`], [dir, `de-thi/toan-${grade}/theo-bai`]]) {
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d)) {
      const k = /^bai-(\d+)-.*\.json$/.exec(f), r = /^on-tap-chuong-([ivxl]+)[-.].*json$/.exec(f);
      if (k) m.set(String(Number(k[1])), `${rel}/${f}`);
      else if (r) m.set(`on-tap-${r[1].toUpperCase()}`, `${rel}/${f}`);
    }
  }
  // Bộ 3 đề: de-thi/toan-<lớp>/bai-NN-<slug>-{tb,kha,gioi}.json, on-tap-chuong-<số>-{tb,kha,gioi}.json
  const root = resolve(deThi(), `toan-${grade}`);
  const sets = new Map();
  for (const f of existsSync(root) ? readdirSync(root) : []) {
    const k = /^(?:bai-(\d+)-.*|on-tap-chuong-(\d+))-(tb|kha|gioi)\.json$/.exec(f);
    if (!k) continue;
    const key = k[1] ? String(Number(k[1])) : `on-tap-${ROMAN[Number(k[2])]}`;
    if (!sets.has(key)) sets.set(key, { base: f.replace(/-(tb|kha|gioi)\.json$/, ''), n: 0 });
    sets.get(key).n++;
  }
  for (const [key, s] of sets) m.set(key, `de-thi/toan-${grade}/${s.base}-*.json, ${s.n}/3 đề`);
  return m;
}
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// Danh sách dùng chung giữa hai tài khoản: | Toán 8 | Bài 9. … | đã có đề trên web (…) |
export function sharedList(catalog) {
  const m = new Map();
  const p = [resolve(homedir(), '.claude/skills/lam-de-kiem-tra-theo-bai-hoc/tai-lieu/bai-da-co-de.md'), resolve(skillDir, 'tai-lieu/bai-da-co-de.md')].find(existsSync);
  if (!p) return m;
  for (const l of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const r = /^\|\s*Toán (\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/.exec(l);
    if (!r) continue;
    const t = findTopic(catalog, r[1], r[2]);
    if (t) m.set(`${r[1]}:${t.key}`, r[3]);
    else console.log(`WARN  bai-da-co-de.md: không khớp mục lục SGK: Toán ${r[1]} · ${r[2]}`);
  }
  return m;
}

export function status(catalog, book) {
  const out = [];
  const shared = sharedList(catalog);
  for (const g of GRADES) {
    const drafts = draftFiles(g);
    for (const c of catalog[g] || []) {
      const row = (key, no, lesson, suggest) => {
        const note = shared.get(`${g}:${key}`);
        const rec = book[g]?.[key] ?? (/^đã có đề/.test(note ?? '') ? { ngay: /\((\d[\d/]+)/.exec(note)?.[1] ?? '', ghi_chu: 'theo danh sách dùng chung' } : null);
        out.push({ grade: Number(g), key, no, lesson, chapter: c.chuong,
          state: rec ? 'da-tai' : drafts.has(key) || note ? 'dang-soan' : 'chua-lam', rec, note, file: drafts.get(key) ?? null, suggest });
      };
      for (const [n, name] of c.bai) row(String(n), n, `Bài ${n}. ${name}`, `de-thi/toan-${g}/${lessonSlug(n, name)}`);
      const rv = romanOf(c.chuong); // ôn tập chương, đứng sau bài cuối của chương
      if (rv) row(`on-tap-${rv}`, c.bai[c.bai.length - 1][0], `Ôn tập ${c.chuong}`, `de-thi/toan-${g}/on-tap-chuong-${ROMAN.indexOf(rv)}`);
    }
  }
  return out;
}

const MARK = { 'da-tai': '✅ đã có đề', 'dang-soan': '✏️ đã/đang soạn', 'chua-lam': '⬜ chưa làm' };

function markdown(catalog, book) {
  const rows = status(catalog, book);
  const lines = ['# Tiến độ đề theo bài (3 đề/bài: mức độ 1, 2, 3)', '',
    'File này do `scripts/tien-do.mjs` sinh ra — không sửa tay. Ghi tay bằng `--danh-dau` / `--bo-danh-dau`.', ''];
  for (const g of GRADES) {
    const list = rows.filter((r) => r.grade === Number(g));
    const done = list.filter((r) => r.state === 'da-tai').length;
    lines.push(`## Toán ${g} — ${done}/${list.length} bài có đề`, '', '| Bài | Chương | Trạng thái |', '|---|---|---|');
    for (const r of list) {
      const extra = r.rec ? ` (${r.rec.ngay}${r.rec.so_de ? `, ${r.rec.so_de} đề` : ''}${r.rec.ghi_chu ? `, ${r.rec.ghi_chu}` : ''})` : '';
      lines.push(`| ${r.lesson} | ${r.chapter} | ${MARK[r.state]}${extra} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

if (process.argv[1]?.endsWith('tien-do.mjs')) {
  const args = process.argv.slice(2);
  const catalog = loadCatalog();
  const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };

  if (args.includes('--danh-dau') || args.includes('--bo-danh-dau')) {
    const k = args.includes('--danh-dau') ? '--danh-dau' : '--bo-danh-dau';
    const i = args.indexOf(k);
    const [g, n] = [args[i + 1], args[i + 2]]; // n: số bài, hoặc on-tap-IV
    const rv = /^on-tap-([ivxl]+)$/i.exec(n ?? '');
    const l = rv ? findReview(catalog, g, rv[1]) : findLesson(catalog, g, n);
    if (!l) { console.error(`Không có Toán ${g} ${rv ? 'Ôn tập chương ' + rv[1] : 'Bài ' + n} trong mục lục.`); process.exit(2); }
    const key = rv ? l.key : String(l.no);
    if (k === '--danh-dau') { markDone(g, key, { ghi_chu: arg('--ghi-chu') ?? 'ghi tay' }); console.log(`Đã ghi: Toán ${g} · ${l.lesson} — đã có đề.`); }
    else { const b = loadBook(); delete b[g]?.[key]; saveBook(b); console.log(`Đã xóa ghi chú: Toán ${g} · ${l.lesson}.`); }
    process.exit(0);
  }

  const rows = status(catalog, loadBook());
  const g = arg('--lop');
  if (g) {
    let chap = null;
    for (const r of rows.filter((x) => x.grade === Number(g))) {
      if (r.chapter !== chap) { chap = r.chapter; console.log(`\n${chap}`); }
      console.log(`  ${MARK[r.state].padEnd(14)} ${r.lesson}${r.state === 'dang-soan' ? `  [${r.note ?? r.file}]` : r.state === 'chua-lam' ? `  → ${r.suggest}-{tb,kha,gioi}.json` : ''}`);
    }
    process.exit(0);
  }
  console.log('Tiến độ đề theo bài (3 đề/bài):');
  for (const gr of GRADES) {
    const list = rows.filter((r) => r.grade === Number(gr));
    const c = (s) => list.filter((r) => r.state === s).length;
    console.log(`  Toán ${gr.padEnd(2)}: ${c('da-tai')} có đề · ${c('dang-soan')} đã/đang soạn, chưa tải · ${c('chua-lam')} chưa làm (tổng ${list.length})`);
  }
  const draft = rows.filter((r) => r.state === 'dang-soan');
  if (draft.length) {
    console.log('\nĐã hoặc đang soạn, chưa tải lên (không làm lại):');
    for (const gr of GRADES) {
      const l = draft.filter((r) => r.grade === Number(gr));
      if (l.length) console.log(`  Toán ${gr}: ${l.map((r) => /^(Bài \d+|Ôn tập Chương [IVXL]+)/.exec(r.lesson)[0]).join(', ')}`);
    }
    console.log('  (xem file và ghi chú: --lop <lớp>)');
  }
  console.log('\nBài chưa làm đầu tiên của mỗi lớp:');
  for (const gr of GRADES) {
    const next = rows.filter((r) => r.grade === Number(gr) && r.state === 'chua-lam').slice(0, 3);
    if (next.length) console.log(`  Toán ${gr}: ${next.map((r) => r.lesson).join(' | ')}`);
  }
}
