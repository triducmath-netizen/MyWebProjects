// Ghi bộ 3 đề ôn tập (mỗi mức một đề) cho bộ thứ `bo` của một lớp, kèm tự kiểm tra các phương án có đơn vị.
// Chép file này vào de-thi/sinh-de-chung/ cùng lib-de.mjs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

// Phương án đúng có đơn vị ($35^\circ$, $8$ cm, $55\%$): công cụ kiểm tra không so được với verify (sẽ cảnh báo).
// Hàm này tự so (sai là dừng), rồi bỏ verify khỏi câu đó.
export function tuKiemDonVi(levels) {
  const plain = (o) => o.replace(/\$/g, '').replace(/\^\\circ|\\%|%| cm| m\b| kg| km/g, '').replace(/\{,\}/g, '.').trim();
  for (const [lv, qs] of Object.entries(levels)) qs.forEach((q, i) => {
    if (q.kind !== 'mcq' || q.verify == null) return;
    const opt = q.options[q.answer], raw = opt.replace(/\$/g, '').replace(/\{,\}/g, '.').trim();
    if (/^-?\d+(\.\d+)?$/.test(raw)) return; // phương án thuần số: công cụ kiểm tra tự so
    const v = new Function('gcd', `return (${q.verify})`)(gcd);
    if (!(Math.abs(v - Number(plain(opt))) < 1e-9)) throw new Error(`${lv} câu ${i + 1}: verify = ${v} nhưng phương án đúng = ${opt}`);
    console.log(`  ✓ ${lv} câu ${i + 1}: ${opt} = ${v}`);
    delete q.verify;
  });
}

// Câu trắc nghiệm có phương án không phải số (phân số, biểu thức, mệnh đề): tự kiểm bằng một điều kiện trong bộ sinh.
//   chk(điều_kiện_đúng, 'mô tả') — sai là dừng.
export function chk(cond, msg) { if (!cond) throw new Error('Tự kiểm sai: ' + msg); console.log('  ✓ ' + msg); }

// Gắn nhãn cho phiếu điểm tuần (bắt buộc với mọi câu): muc NB|TH|VD|VDC; dang = dạng bài; kien_thuc = kiến thức – kĩ năng.
//   nhan(mc(...), 'TH', 'Tìm x trong đẳng thức chứa giá trị tuyệt đối', 'Giá trị tuyệt đối của số thực', { thuc_te: true, bam_may: true })
export function nhan(q, muc, dang, kien_thuc, o = {}) {
  Object.assign(q, { muc, dang, kien_thuc });
  if (o.thuc_te) q.thuc_te = true;
  if (o.bam_may) q.bam_may = true;
  if (o.nang_luc) q.nang_luc = o.nang_luc;
  return q;
}

// Ghi file. bo = 1 → slug …-01, file on-tap-hk1-<mức>.json, Đề 1–3; bo = 2 → …-02, on-tap-hk1-02-<mức>.json, Đề 4–6; …
export function ghiBoDe({ outDir, grade, hk = 1, bo = 1, figDir, figs = {}, levels, desc }) {
  const base = `on-tap-hk${hk}`, tag = bo === 1 ? '' : `-${String(bo).padStart(2, '0')}`;
  const topic = `Ôn tập học kì ${hk === 1 ? 'I' : 'II'}`;
  const thieu = Object.entries(levels).flatMap(([lv, qs]) => qs.map((q, i) => (!q.muc || !q.dang || !q.kien_thuc ? `${lv} câu ${i + 1}` : null)).filter(Boolean));
  if (thieu.length) throw new Error('Thiếu nhãn muc/dang/kien_thuc: ' + thieu.join(', '));
  tuKiemDonVi(levels);
  if (figDir) {
    mkdirSync(resolve(outDir, figDir), { recursive: true });
    for (const [k, svg] of Object.entries(figs)) writeFileSync(resolve(outDir, figDir, `${k}.svg`), svg);
  }
  const num = { tb: 1, kha: 2, gioi: 3 };
  for (const [lv, qs] of Object.entries(levels)) {
    const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
    const exam = { slug: `toan${grade}-${base}-${lv}-${String(bo).padStart(2, '0')}`, title: `${topic} — Đề ${num[lv] + 3 * (bo - 1)}`, level: lv, sort_order: bo, time_limit_min: 90, description: desc[lv], questions: qs };
    const file = resolve(outDir, `${base}${tag}-${lv}.json`);
    writeFileSync(file, JSON.stringify({ grade, topic, exams: [exam] }, null, 2) + '\n');
    console.log(`toán ${grade} ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')} → ${file}`);
  }
}
