// Tiện ích chung cho các khuôn Toán 11 · Chương V (Bài 16, Bài 17, Ôn tập chương V).
// Mỗi vị trí câu một dòng số ngẫu nhiên riêng (stream), chống trùng theo bộ số (_mkey).
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const R = String.raw;

// ---------- Số ngẫu nhiên ----------
let seeds = [], cur = 0;
export function seedAll(s0) { seeds = Array.from({ length: 64 }, (_, i) => (s0 + i * 7919) % 2147483648); }
export function stream(i) { cur = i; }
export const rnd = () => { seeds[cur] = (seeds[cur] * 1103515245 + 12345) % 2147483648; return seeds[cur] / 2147483648; };
export const pick = (a) => a[Math.floor(rnd() * a.length)];
export const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
export const intNZ = (lo, hi) => { let v = 0; while (v === 0) v = int(lo, hi); return v; };

// ---------- Số, phân số, chữ ----------
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const TF = (b) => (b ? 'Đúng' : 'Sai');
export const dn = (x) => { const s = String(Math.round(x * 1e6) / 1e6); return s.replace('.', '{,}'); };
export const dot = (x) => String(Math.round(x * 1e6) / 1e6);
export const comma = (x) => dot(x).replace('.', ',');
export const par = (v) => (v < 0 ? `(${dn(v)})` : `${dn(v)}`);
export const sgn = (c) => (c < 0 ? `- ${dn(-c)}` : `+ ${dn(c)}`);
export const Q = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return [p / g, q / g]; };
export const fr = ([p, q]) => (q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\dfrac{${Math.abs(p)}}{${q}}`);
export const fv = ([p, q]) => p / q;
export const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
// đa thức: [[hệ số, phần biến]], bỏ hạng tử 0, hệ số ±1 không hiện
export function poly(ts) {
  let s = '';
  for (const [c, v] of ts) {
    if (c === 0) continue;
    const first = s === '';
    const a = Math.abs(c);
    s += (c < 0 ? (first ? '-' : ' - ') : (first ? '' : ' + ')) + (a === 1 && v ? '' : dn(a)) + v;
  }
  return s || '0';
}
// x → x0 (số âm đặt trong ngoặc khi có dấu một bên)
export const pt = (x0, side = '') => (side && x0 < 0 ? `(${x0})^{${side}}` : side ? `${x0}^{${side}}` : `${x0}`);
export const LIM = (v, to) => R`\lim\limits_{${v} \to ${to}}`;
export const Lx = (x0, side = '') => LIM('x', pt(x0, side));
export const LxInf = (s) => LIM('x', s > 0 ? R`+\infty` : R`-\infty`);
export const INF = (s) => (s > 0 ? R`+\infty` : R`-\infty`);

// ---------- Trắc nghiệm ----------
export function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
// phương án số / phân số [p,q]; target: biểu thức JS tính đáp số độc lập
export function numQ(correct, wrongs, idx, target, unit = '') {
  const lab = (v) => (Array.isArray(v) ? [`$${fr(v)}$${unit}`, fv(v)] : [`$${dn(v)}$${unit}`, v]);
  const c = lab(correct), w = wrongs.map(lab);
  if (w.some((x) => !Number.isFinite(x[1]) || Math.abs(x[1] - c[1]) < 1e-9)) return null;
  if (new Set(w.map((x) => Math.round(x[1] * 1e9))).size !== 3) return null;
  const o = place(c, w, idx); if (!o) return null;
  const plainInt = !unit && !c[0].includes('dfrac');
  return { options: o.map((x) => x[0]), answer: idx,
    verify: plainInt ? `(()=>{const t=${target};return Math.round(t*1e6)/1e6;})()` : `(()=>{const t=${target};return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-t)<1e-6);})()` };
}

// verify chọn chỉ số; nếu phương án đúng là một số thì trả về giá trị số đó (quy ước của bộ kiểm tra)
export function idxVerify(labels, idxExpr) {
  const nums = labels.map((l) => { const m = /^\$(-?\d+(?:\{,\}\d+)?)\$$/.exec(l); return m ? Number(m[1].replace('{,}', '.')) : null; });
  return `(()=>{const i=${idxExpr};const v=${JSON.stringify(nums)};return (i>=0&&v[i]!==null)?v[i]:i;})()`;
}

// ---------- Hình ----------
export const HEAD = (W, H) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Times New Roman" font-size="18"><rect width="${W}" height="${H}" fill="#fff"/>` +
  `<defs><marker id="ar" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="#000"/></marker></defs>`;
// Hệ trục: xr, yr theo đơn vị; lưới mỗi bước; nhãn số nguyên
export function axes({ W = 440, H = 340, xr, yr, pad = 32, grid = true, xstep = 1, ystep = 1, xlab = 'x', ylab = 'y', skipX = [], skipY = [], xfmt = String, yfmt = String, noTickX = false, noTickY = false }) {
  const sx = (x) => pad + ((x - xr[0]) / (xr[1] - xr[0])) * (W - 2 * pad);
  const sy = (y) => H - pad - ((y - yr[0]) / (yr[1] - yr[0])) * (H - 2 * pad);
  const f = (v) => v.toFixed(1);
  let g = HEAD(W, H);
  const x0 = Math.min(Math.max(0, xr[0]), xr[1]), y0 = Math.min(Math.max(0, yr[0]), yr[1]);
  if (grid) {
    for (let x = Math.ceil(xr[0] / xstep) * xstep; x <= xr[1] + 1e-9; x += xstep) g += `<line x1="${f(sx(x))}" y1="${f(sy(yr[0]))}" x2="${f(sx(x))}" y2="${f(sy(yr[1]))}" stroke="#e6e6e6" stroke-width="1"/>`;
    for (let y = Math.ceil(yr[0] / ystep) * ystep; y <= yr[1] + 1e-9; y += ystep) g += `<line x1="${f(sx(xr[0]))}" y1="${f(sy(y))}" x2="${f(sx(xr[1]))}" y2="${f(sy(y))}" stroke="#e6e6e6" stroke-width="1"/>`;
  }
  g += `<line x1="${f(sx(xr[0]))}" y1="${f(sy(y0))}" x2="${f(sx(xr[1]) + 14)}" y2="${f(sy(y0))}" stroke="#000" stroke-width="1.5" marker-end="url(#ar)"/>`;
  g += `<line x1="${f(sx(x0))}" y1="${f(sy(yr[0]))}" x2="${f(sx(x0))}" y2="${f(sy(yr[1]) - 14)}" stroke="#000" stroke-width="1.5" marker-end="url(#ar)"/>`;
  g += `<text x="${f(sx(xr[1]) + 8)}" y="${f(sy(y0) + 20)}" font-style="italic">${xlab}</text>`;
  g += `<text x="${f(sx(x0) + 8)}" y="${f(sy(yr[1]) - 4)}" font-style="italic">${ylab}</text>`;
  if (x0 === 0 && y0 === 0) g += `<text x="${f(sx(0) - 15)}" y="${f(sy(0) + 17)}" font-style="italic">O</text>`;
  if (!noTickX) for (let x = Math.ceil(xr[0] / xstep) * xstep; x <= xr[1] + 1e-9; x += xstep) {
    if (Math.abs(x) < 1e-9 || skipX.includes(x)) continue;
    g += `<line x1="${f(sx(x))}" y1="${f(sy(y0) - 3)}" x2="${f(sx(x))}" y2="${f(sy(y0) + 3)}" stroke="#000"/>`;
    g += `<text x="${f(sx(x))}" y="${f(sy(y0) + 18)}" text-anchor="middle" font-size="14">${xfmt(x)}</text>`;
  }
  if (!noTickY) for (let y = Math.ceil(yr[0] / ystep) * ystep; y <= yr[1] + 1e-9; y += ystep) {
    if (Math.abs(y) < 1e-9 || skipY.includes(y)) continue;
    g += `<line x1="${f(sx(x0) - 3)}" y1="${f(sy(y))}" x2="${f(sx(x0) + 3)}" y2="${f(sy(y))}" stroke="#000"/>`;
    g += `<text x="${f(sx(x0) - 6)}" y="${f(sy(y) + 5)}" text-anchor="end" font-size="14">${yfmt(y)}</text>`;
  }
  g += `<clipPath id="khung"><rect x="${f(sx(xr[0]))}" y="${f(sy(yr[1]))}" width="${f(sx(xr[1]) - sx(xr[0]))}" height="${f(sy(yr[0]) - sy(yr[1]))}"/></clipPath>`;
  const curve = (fn, a, b, color = '#c0392b', n = 400) => {
    const pts = [];
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = fn(x); if (Number.isFinite(y)) pts.push(`${f(sx(x))},${f(sy(Math.max(Math.min(y, yr[1] + 40), yr[0] - 40)))}`); }
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.2" clip-path="url(#khung)"/>`;
  };
  const dotF = (x, y) => `<circle cx="${f(sx(x))}" cy="${f(sy(y))}" r="4.5" fill="#c0392b"/>`;
  const dotO = (x, y) => `<circle cx="${f(sx(x))}" cy="${f(sy(y))}" r="4.5" fill="#fff" stroke="#c0392b" stroke-width="2"/>`;
  const dash = (x1, y1, x2, y2, color = '#555') => `<line x1="${f(sx(x1))}" y1="${f(sy(y1))}" x2="${f(sx(x2))}" y2="${f(sy(y2))}" stroke="${color}" stroke-width="1.3" stroke-dasharray="6 4"/>`;
  const text = (x, y, s, dx = 0, dy = 0, extra = '') => `<text x="${f(sx(x) + dx)}" y="${f(sy(y) + dy)}" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ${extra}>${s}</text>`;
  return { g, sx, sy, curve, dotF, dotO, dash, text, end: '</svg>\n' };
}

// ---------- Sinh 20 đề ----------
export const PTS = { mcq: 0.25, tf: 1, short: 0.5 };
export const MCQ_BASE = [0, 1, 2, 3, 2, 0, 3, 1, 0, 2, 3, 1];
export const PATTERNS = [[1, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map((p) => p.map(Boolean));

// cfg: { META, T (22 hàm (n,key,F)), hinhDir, hinhRel, head, slugBase, titleBase, desc, out1, out2, seed }
export function build(cfg) {
  seedAll(cfg.seed);
  mkdirSync(cfg.hinhDir, { recursive: true });
  const seen = new Set(), shortSeen = cfg.META.map(() => new Set());
  // Câu đã có ở đề các bài khác (cfg.avoid: các file .json) thì bỏ, để đề ôn tập không trùng nguyên văn.
  // Khoá so sánh giống check-lesson-exams.mjs: lời dẫn + phương án, bỏ khác biệt cách viết LaTeX.
  const norm = (s) => String(s ?? '').replace(/\\displaystyle|\\,|\\left|\\right|[\s{}]/g, '');
  const avKey = (x) => norm(x.prompt) + '|' + norm((x.options || []).join('|'));
  const avoid = new Set((cfg.avoid ?? []).flatMap((p) => JSON.parse(readFileSync(p, 'utf8')).exams.flatMap((e) => e.questions.map(avKey))));
  const exams = [];
  for (let n = 1; n <= 20; n++) {
    const nn = String(n).padStart(2, '0');
    const qs = cfg.META.map(([kind, muc, thuc_te, bam_may], i) => {
      const file = `de-${nn}-cau-${i + 1}.svg`;
      const F = { rel: `${cfg.hinhRel}/${file}`, write: (svg) => writeFileSync(resolve(cfg.hinhDir, file), svg) };
      for (let tries = 0; tries < 20000; tries++) {
        const key = kind === 'mcq' ? (MCQ_BASE[i] + n - 1) % 4 : kind === 'tf' ? PATTERNS[(n * 3 + (i - 12) * 5) % PATTERNS.length] : null;
        stream(i + 1);
        const q = cfg.T[i](n, key, F); if (!q) continue;
        const k = `${i}|` + (q._mkey ?? q.prompt.replace(/\s+/g, ''));
        if (seen.has(k)) continue;
        if (avoid.has(avKey(q))) continue;
        if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 15000) continue;
        seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
        if (q._fig) q._fig();
        return { kind, muc, thuc_te, bam_may, prompt: q.prompt, ...(q.image ? { image: q.image } : {}),
          ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
      }
      throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
    });
    exams.push({ slug: `${cfg.slugBase}-${nn}`, title: `${cfg.titleBase} — Đề ${n}`, sort_order: n, time_limit_min: 90, description: cfg.desc, questions: qs });
  }
  writeFileSync(cfg.out1, JSON.stringify({ ...cfg.head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
  writeFileSync(cfg.out2, JSON.stringify({ ...cfg.head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
  console.log(`Đã sinh ${exams.length} đề (${exams.length * cfg.META.length} câu): ${cfg.out1}, ${cfg.out2}`);
}
