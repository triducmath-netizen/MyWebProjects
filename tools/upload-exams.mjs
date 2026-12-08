#!/usr/bin/env node
// Tải đề luyện tập lên ngân hàng đề (sau khi đã kiểm tra).
//   node tools/upload-exams.mjs de-thi/toan-6/so-nguyen-*.json
//   node tools/upload-exams.mjs --tags-only <file.json> ...   (chỉ ghi nhãn câu cho đề đã có trên web)
// Nhãn câu cho báo cáo tuần: muc (NB/TH/VD/VDC), dang, kien_thuc, nang_luc (TD/MH/GQ/GT/CC).
// Câu không ghi nang_luc: suy ra từ muc (+ MH nếu thuc_te, + CC nếu bam_may), giống gợi ý trên trang giáo viên.
// Hình của câu hỏi (trường image / explanation_image) được đổi sang PNG rồi gửi kèm.
// Đọc SUPABASE_URL, EXAM_IMPORT_TOKEN (và tuỳ chọn EXAM_IMPORT_FUNCTION = tên đường dẫn hàm) từ file .env.local ở thư mục gốc (không đưa lên Git).
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { checkFiles, figureToPng } from './check-exams.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Trong một git worktree, .env.local nằm ở bản checkout chính: tìm thêm ở đó.
let envPath = resolve(root, '.env.local');
if (!existsSync(envPath)) {
  try {
    const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8' }).trim();
    const alt = resolve(dirname(common), '.env.local');
    if (existsSync(alt)) envPath = alt;
  } catch { /* không phải git: bỏ qua */ }
}
if (!existsSync(envPath)) { console.error('Thiếu file .env.local (SUPABASE_URL, EXAM_IMPORT_TOKEN).'); process.exit(2); }
const env = Object.fromEntries(readFileSync(envPath, 'utf8').split(/\r?\n/)
  .filter((l) => /^\s*[A-Z_]+\s*=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
const url = env.SUPABASE_URL;
const token = env.EXAM_IMPORT_TOKEN;
if (!url || !token) { console.error('.env.local cần SUPABASE_URL và EXAM_IMPORT_TOKEN'); process.exit(2); }

// --partial: cho phép tải lên chương chưa đủ 10 đề (từng đề vẫn phải đạt kiểm tra).
const partial = process.argv.includes('--partial');
const tagsOnly = process.argv.includes('--tags-only');
const files = process.argv.slice(2).filter((a) => a !== '--partial' && a !== '--tags-only');
if (!files.length) { console.error('Cách dùng: node tools/upload-exams.mjs [--partial] <file.json> [...]'); process.exit(2); }

const { errors, exams } = checkFiles(files, { partial });
if (errors.length) {
  for (const e of errors) console.log(`LỖI   ${e}`);
  console.error(`\nKhông tải lên: còn ${errors.length} lỗi. Chạy tools/check-exams.mjs để xem chi tiết.`);
  process.exit(1);
}

// Hình SVG/PNG → PNG base64 (hàm import-exams lưu vào kho ảnh).
const png64 = (dir, rel) => (rel ? figureToPng(resolve(dir, rel)).toString('base64') : undefined);

// Nhãn năng lực (CT GDPT 2018): TD tư duy – lập luận, MH mô hình hoá, GQ giải quyết vấn đề, GT giao tiếp, CC công cụ.
const NL_BY_MUC = { NB: ['GT'], TH: ['TD', 'GT'], VD: ['GQ', 'TD'], VDC: ['GQ', 'TD'] };
const NL_BY_KIND = { mcq: ['TD'], tf: ['TD', 'GT'], short: ['GQ'] };
function tags(q) {
  const muc = ['NB', 'TH', 'VD', 'VDC'].includes(q.muc) ? q.muc : undefined;
  let nl = Array.isArray(q.nang_luc) && q.nang_luc.length ? q.nang_luc : [...(NL_BY_MUC[muc] || NL_BY_KIND[q.kind] || ['GQ'])];
  if (!q.nang_luc?.length) { if (q.thuc_te) nl.push('MH'); if (q.bam_may) nl.push('CC'); }
  nl = [...new Set(nl)].filter((c) => ['TD', 'MH', 'GQ', 'GT', 'CC'].includes(c));
  return { muc, dang: q.dang || undefined, kien_thuc: q.kien_thuc || undefined, nang_luc: nl };
}

// Gửi đi phần dữ liệu cần thiết (bỏ trường verify, _file).
const payload = exams.map((e) => ({
  slug: e.slug, title: e.title, grade: e.grade, topic: e.topic, level: e.level,
  time_limit_min: e.time_limit_min, description: e.description ?? null, sort_order: e.sort_order ?? 0,
  questions: e.questions.map((q) => ({
    kind: q.kind, prompt: q.prompt, options: q.kind === 'short' ? undefined : q.options,
    points: q.points, answer: q.answer, explanation: q.explanation,
    image_png: tagsOnly ? undefined : png64(e._dir, q.image),
    explanation_image_png: tagsOnly ? undefined : png64(e._dir, q.explanation_image),
    ...tags(q),
  })),
}));

let ok = 0, fail = 0;
for (let i = 0; i < payload.length; i += 10) {
  const batch = payload.slice(i, i + 10);
  const res = await fetch(`${url}/functions/v1/${env.EXAM_IMPORT_FUNCTION || 'import-exams'}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-import-token': token, ...(env.SUPABASE_PUBLISHABLE_KEY ? { apikey: env.SUPABASE_PUBLISHABLE_KEY } : {}) },
    body: JSON.stringify({ exams: batch, ...(tagsOnly ? { tags_only: true } : {}) }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) { console.error(`Lỗi máy chủ (${res.status}): ${out.error ?? JSON.stringify(out)}`); process.exit(1); }
  for (const r of out.results) {
    let good = r.status === 'created' || r.status === 'updated' || r.status === 'tagged';
    const sent = batch.find((x) => x.slug === r.slug);
    const want = sent ? sent.questions.reduce((n, q) => n + (q.image_png ? 1 : 0) + (q.explanation_image_png ? 1 : 0), 0) : 0;
    if (good && want && !tagsOnly && r.images !== want) { good = false; console.log(`THIẾU HÌNH  ${r.slug}: gửi ${want} hình, máy chủ lưu ${r.images ?? 0}`); }
    good ? ok++ : fail++;
    console.log(`${good ? 'OK  ' : 'BỎ QUA'}  ${r.slug}: ${r.status}${r.reason ? ' — ' + r.reason : ''}${r.questions ? ` (${r.questions} câu)` : ''}`);
  }
}
console.log(`\nĐã tải ${ok} đề, ${fail} đề không tải.`);
process.exit(fail ? 1 : 0);
