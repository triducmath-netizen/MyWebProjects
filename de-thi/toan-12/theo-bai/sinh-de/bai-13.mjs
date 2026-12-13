#!/usr/bin/env node
// Sinh 20 đề cho Toán 12 · Bài 13. Ứng dụng hình học của tích phân (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-12/theo-bai/sinh-de/bai-13.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-12/theo-bai/hinh/bai-13/. Khuôn xuất ra (T13) để đề ôn tập chương IV dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { idxVerify, R, pick, int, rnd, TF, dn, dot, comma, Q, fr, fv, isInt, poly, place, numQ, axes, HEAD, build } from './chung-12.mjs';

// ---------- Tiện ích ----------
export const SIMP = 'const I=(f,a,b,n=20000)=>{const h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h);return s*h/3;};const J=(g,a,b)=>I(u=>g(u*u)*2*u,Math.sqrt(a),Math.sqrt(b));';
export const piL = ([p, q]) => (q === 1 ? (p === 1 ? R`\pi` : R`${p}\pi`) : R`\dfrac{${p === 1 ? '' : p}\pi}{${q}}`);
// trắc nghiệm có nhãn tự do: c, w = [nhãn, giá trị]; target: biểu thức JS tính độc lập đáp số
export function choose(c, w, idx, target) {
  if (w.some((x) => !Number.isFinite(x[1]) || Math.abs(x[1] - c[1]) < 1e-7)) return null;
  if (new Set(w.map((x) => Math.round(x[1] * 1e7))).size !== 3) return null;
  const o = place(c, w, idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${SIMP}const t=${target};return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-t)<1e-5);})()`) };
}
const I = (f, a, b, n = 20000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
const INT = (a, b) => R`\displaystyle\int_{${a}}^{${b}}`;
const fq = (x) => fr(Q(Math.round(x * 3600), 3600)); // số hữu tỉ mẫu nhỏ → phân số
// tô miền giữa hai đồ thị trên [a;b]
export function fill(ax, f, g, a, b, color = '#f9d3b4', n = 200) {
  const up = [], dn2 = [];
  for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; up.push(`${ax.sx(x).toFixed(1)},${ax.sy(f(x)).toFixed(1)}`); dn2.push(`${ax.sx(x).toFixed(1)},${ax.sy(g(x)).toFixed(1)}`); }
  return `<polygon points="${[...up, ...dn2.reverse()].join(' ')}" fill="${color}" stroke="none"/>`;
}
export const overlay = (ax) => (ax.g.match(/<text[^>]*>[^<]*<\/text>/g) || []).join('');
const lab = (ax, x, y, s, dx = 0, dy = 0, extra = '') => ax.text(x, y, s, dx, dy, `font-style="italic" ${extra}`);
export const stepFor = (r) => (r <= 8 ? 1 : r <= 16 ? 2 : r <= 40 ? 5 : r <= 80 ? 10 : 20);
// Hình chung: fills [[trên, dưới, a, b, màu]], curves [[f, a, b, màu]], vlines [[x, y1, y2]], dashes [[x1,y1,x2,y2]], labels [[x, y, chữ, dx, dy, màu, anchor]]
export function plot(F, { xr, yr, xstep = 1, ystep = 1, W = 440, H = 330, fills = [], curves = [], vlines = [], dashes = [], labels = [], dots = [], ...rest }) {
  const ax = axes({ W, H, xr, yr, xstep, ystep, ...rest });
  let g = ax.g;
  for (const [t, b, a1, b1, col] of fills) g += fill(ax, t, b, a1, b1, col);
  for (const [x, y1, y2] of vlines) g += `<line x1="${ax.sx(x).toFixed(1)}" y1="${ax.sy(y1).toFixed(1)}" x2="${ax.sx(x).toFixed(1)}" y2="${ax.sy(y2).toFixed(1)}" stroke="#c0392b" stroke-width="1.3"/>`;
  for (const [x1, y1, x2, y2] of dashes) g += ax.dash(x1, y1, x2, y2);
  for (const [f, a1, b1, col] of curves) g += ax.curve(f, a1, b1, col);
  g += overlay(ax);
  for (const [x, y] of dots) g += ax.dotF(x, y);
  for (const [x, y, t, dx = 0, dy = 0, col, anc] of labels) g += lab(ax, x, y, t, dx, dy, (col ? `fill="${col}" ` : '') + (anc ? `text-anchor="${anc}"` : ''));
  F.write(g + ax.end);
}
const sup = (s) => s.replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/-/g, '−');

export const T13 = [];
// 1. Diện tích dưới parabol y = ax² + b (NB, bấm máy được)
T13[0] = (n, idx, F) => {
  const a = int(1, 4), b = int(1, 6), c = int(1, 3);
  const cor = Q(a * c ** 3 + 3 * b * c, 3);
  const q = numQ(cor, [Q(a * c ** 3, 3), Q(a * c ** 3 + 2 * b * c, 2), a * c ** 3 + b * c], idx, `(()=>{${SIMP}return I(x=>${a}*x*x+${b},0,${c});})()`);
  const f = (x) => a * x * x + b, top = f(c + 0.6) + 0.5;
  const fig = () => plot(F, { xr: [-1, c + 2.6], yr: [-1, top], ystep: stepFor(top), fills: [[f, () => 0, 0, c]], vlines: [[c, 0, f(c)]], curves: [[f, -1, c + 0.6]],
    labels: [[c + 0.6, f(c + 0.6), sup('y = ' + poly([[a, 'x^2'], [b, '']])), 6, 6]] });
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${a},${b},${c}`,
    prompt: R`Diện tích hình phẳng (phần tô màu trong hình bên) giới hạn bởi đồ thị hàm số $y = ${poly([[a, 'x^2'], [b, '']])}$, trục hoành và hai đường thẳng $x = 0$, $x = ${c}$ bằng`,
    explanation: R`Vì $${poly([[a, 'x^2'], [b, '']])} > 0$ nên $S = ${INT(0, c)} (${poly([[a, 'x^2'], [b, '']])})dx = \left(${a === 1 ? '' : R`\dfrac{${a}}{3}`}${a === 1 ? R`\dfrac{x^3}{3}` : 'x^3'} + ${b === 1 ? '' : b}x\right)\Big|_0^{${c}} = ${fr(cor)}$. Phương án $${fr(Q(a * c ** 3, 3))}$ quên phần $${b === 1 ? '' : b}x$ trong nguyên hàm.` };
};
// 2. Thể tích khối tròn xoay của y = √(px) (NB, bấm máy được)
T13[1] = (n, idx, F) => {
  const p = int(1, 6), c = int(1, 4), v = Q(p * c * c, 2);
  const f = p === 1 ? R`\sqrt{x}` : R`\sqrt{${p}x}`;
  const q = choose([`$${piL(v)}$`, Math.PI * fv(v)], [[`$${fr(v)}$`, fv(v)], [`$${piL(Q(p * c * c))}$`, Math.PI * p * c * c], [`$${piL(Q(p * c * c, 3))}$`, Math.PI * p * c * c / 3]], idx,
    `Math.PI*I(x=>Math.pow(Math.sqrt(${p}*x),2),0,${c})`);
  const g = (x) => Math.sqrt(p * Math.max(x, 0)), top = g(c + 0.8) + 0.6;
  const fig = () => plot(F, { xr: [-1, c + 2.8], yr: [-1, top], ystep: stepFor(top), fills: [[g, () => 0, 0, c]], vlines: [[c, 0, g(c)]], curves: [[g, 0, c + 0.8]],
    labels: [[c + 0.8, g(c + 0.8), p === 1 ? 'y = √x' : `y = √${p}x`, 6, 6]] });
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${p},${c}`,
    prompt: R`Thể tích khối tròn xoay tạo thành khi quay hình phẳng (phần tô màu trong hình bên) giới hạn bởi đồ thị hàm số $y = ${f}$, trục hoành và hai đường thẳng $x = 0$, $x = ${c}$ quanh trục $Ox$ bằng`,
    explanation: R`$V = \pi${INT(0, c)} \left(${f}\right)^2 dx = \pi${INT(0, c)} ${p === 1 ? '' : p}x\,dx = \pi \cdot \dfrac{${p === 1 ? '' : p}x^2}{2}\Big|_0^{${c}} = ${piL(v)}$. Phương án $${fr(v)}$ quên nhân $\pi$.` };
};
// 3. Diện tích giữa parabol y = ax² và đường thẳng y = at² (NB, bấm máy được)
T13[2] = (n, idx, F) => {
  const a = int(1, 5), t = int(1, 4), k = a * t * t;
  const cor = Q(4 * a * t ** 3, 3);
  const q = numQ(cor, [Q(2 * a * t ** 3, 3), Q(8 * a * t ** 3, 3), 2 * a * t ** 3], idx, `(()=>{${SIMP}return I(x=>Math.abs(${k}-${a}*x*x),-${t},${t});})()`);
  const f = (x) => a * x * x, X = t + 0.5, top = f(X) + 0.3 * k + 0.5;
  const st3 = stepFor(top), sk3 = []; for (let y = st3; y <= top; y += st3) if (Math.abs(y - k) < 0.07 * top) sk3.push(y);
  const fig = () => plot(F, { xr: [-t - 2.2, t + 2.6], yr: [-0.12 * top, top], ystep: st3, skipY: sk3, fills: [[() => k, f, -t, t]], curves: [[f, -X, X], [() => k, -t - 2, t + 2, '#1f4fa8']],
    labels: [[X, f(X), sup('y = ' + poly([[a, 'x^2']])), 6, 6], [-t - 2, k, `y = ${k}`, 0, -8, '#1f4fa8']] });
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${a},${t}`,
    prompt: R`Diện tích hình phẳng (phần tô màu trong hình bên) giới hạn bởi parabol $y = ${poly([[a, 'x^2']])}$ và đường thẳng $y = ${k}$ bằng`,
    explanation: R`Hoành độ giao điểm: $${poly([[a, 'x^2']])} = ${k}$ ⇔ $x = \pm ${t}$. Trên $[-${t}; ${t}]$ có $${k} \ge ${poly([[a, 'x^2']])}$ nên $S = ${INT(-t, t)} (${k} - ${poly([[a, 'x^2']])})dx = \left(${poly([[k, 'x']])} -${a === 1 ? '' : R`\dfrac{${a}}{3}`}${a === 1 ? R`\dfrac{x^3}{3}` : 'x^3'}\right)\Big|_{-${t}}^{${t}} = ${fr(cor)}$. Phương án $${fr(Q(2 * a * t ** 3, 3))}$ chỉ tính nửa hình (từ $0$ đến $${t}$).` };
};
// 4. Công thức thể tích khối tròn xoay (NB)
T13[3] = (n, idx, F) => {
  const k = int(1, 6), p = int(0, 3), qq = int(p + 1, 4), m = pick([1, 2]);
  const f = poly([[m, 'x^2'], [k, '']]), fj = `(x=>${m}*x*x+${k})`;
  const V = Math.PI * I((x) => (m * x * x + k) ** 2, p, qq), U = V / Math.PI, W = Math.PI * I((x) => m * x * x + k, p, qq), Z = Math.PI * I((x) => m * m * x ** 4 + k * k, p, qq);
  const L = (pre, body) => `$V = ${pre}${INT(p, qq)} ${body}\\,dx$`;
  const q = choose([L(R`\pi`, R`(${f})^2`), V], [[L('', R`(${f})^2`), U], [L(R`\pi`, R`(${f})`), W], [L(R`\pi`, R`(${poly([[m * m, 'x^4'], [k * k, '']])})`), Z]], idx,
    `Math.PI*I(x=>Math.pow(${fj}(x),2),${p},${qq})`);
  const g = (x) => m * x * x + k, top = g(qq + 0.6) + 0.5;
  const fig = () => plot(F, { xr: [-1, qq + 2.6], yr: [-1, top], ystep: stepFor(top), fills: [[g, () => 0, p, qq]], vlines: [[p, 0, g(p)], [qq, 0, g(qq)]], curves: [[g, -1, qq + 0.6]],
    labels: [[qq + 0.6, g(qq + 0.6), sup('y = ' + f), 6, 6], [p + (qq - p) / 2, g(p + (qq - p) / 2) / 2, '(H)', 0, 6, '#333', 'middle']] });
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${m},${k},${p},${qq}`,
    prompt: R`Cho hình phẳng $(H)$ (phần tô màu trong hình bên) giới hạn bởi đồ thị hàm số $y = ${f}$, trục hoành và hai đường thẳng $x = ${p}$, $x = ${qq}$. Thể tích $V$ của khối tròn xoay tạo thành khi quay $(H)$ quanh trục $Ox$ là`,
    explanation: R`Hàm số $y = ${f}$ liên tục, không âm trên $[${p}; ${qq}]$ nên $V = \pi${INT(p, qq)} (${f})^2dx$. Chú ý $(${f})^2 \ne ${poly([[m * m, 'x^4'], [k * k, '']])}$ (thiếu hạng tử $${2 * m * k}x^2$).` };
};
// 5. Đọc dấu trên đồ thị để chọn công thức diện tích (NB, hình)
function signFig(F, f, a, b, c) {
  // đồ thị vẽ đến xe (sau c một đoạn), khoảng trống bên phải để ghi nhãn
  const x0 = Math.min(a - 1, -1);
  let xe = c + 0.8; for (let x = c; x <= c + 0.8; x += 0.02) if (Math.abs(f(x)) > 6) { xe = x; break; }
  let lo = 0, hi = 0; for (let x = x0; x <= xe; x += 0.02) { lo = Math.min(lo, f(x)); hi = Math.max(hi, f(x)); }
  const yr = [Math.max(Math.floor(lo) - 1, -7), Math.min(Math.ceil(hi) + 1, 7)], xr = [x0, Math.max(xe + 1.7, 1)];
  const ax = axes({ W: 440, H: 330, xr, yr });
  let g = ax.g + fill(ax, (x) => Math.max(f(x), 0), (x) => Math.min(f(x), 0), a, c);
  g += `<line x1="${ax.sx(a)}" y1="${ax.sy(0)}" x2="${ax.sx(a)}" y2="${ax.sy(f(a))}" stroke="#c0392b" stroke-width="1.3"/>`;
  g += `<line x1="${ax.sx(c)}" y1="${ax.sy(0)}" x2="${ax.sx(c)}" y2="${ax.sy(f(c))}" stroke="#c0392b" stroke-width="1.3"/>`;
  g += ax.curve(f, x0, xe) + overlay(ax);
  const nearY = xe < 0 && xe > -1.6; // nhãn bên phải sẽ đè trục tung → ghi bên trái
  g += lab(ax, xe, Math.max(Math.min(f(xe), yr[1] - 0.4), yr[0] + 0.4), 'y = f(x)', nearY ? -8 : 8, 5, nearY ? 'text-anchor="end"' : '');
  F.write(g + ax.end);
}
T13[4] = (n, idx, F) => {
  const a = int(-3, 0), b = a + int(1, 2), c = b + int(1, 2), s = pick([1, -1]);
  const e = a - pick([1, 2]), m = pick([0.5, 1]);
  const f = (x) => s * m * (x - e) * (b - x);
  let mx = 0; for (let x = a; x <= c; x += 0.05) mx = Math.max(mx, Math.abs(f(x)));
  if (mx > 6 || mx < 1) return null;
  const I1 = I(f, a, b), I2 = I(f, b, c);
  const J = (u, v) => R`${INT(u, v)} f(x)\,dx`;
  const L1 = [`$S = ${J(a, b)} - ${J(b, c)}$`, I1 - I2], L2 = [`$S = ${J(b, c)} - ${J(a, b)}$`, I2 - I1], L3 = [`$S = ${J(a, c)}$`, I1 + I2], L4 = [`$S = -${J(a, c)}$`, -I1 - I2];
  const q = choose(s > 0 ? L1 : L2, [s > 0 ? L2 : L1, L3, L4], idx, `I(x=>Math.abs(${s * m}*(x-(${e}))*(${b}-x)),${a},${c})`);
  return q && { ...q, image: F.rel, _fig: () => signFig(F, f, a, b, c), _mkey: `${a},${b},${c},${s},${m},${e}`,
    prompt: R`Cho hàm số $y = f(x)$ liên tục trên $\mathbb{R}$ và có đồ thị như hình bên. Diện tích $S$ của hình phẳng được tô màu (giới hạn bởi đồ thị, trục hoành và hai đường thẳng $x = ${a}$, $x = ${c}$) là`,
    explanation: R`Từ đồ thị: $f(x) ${s > 0 ? R`\ge` : R`\le`} 0$ trên $[${a}; ${b}]$ và $f(x) ${s > 0 ? R`\le` : R`\ge`} 0$ trên $[${b}; ${c}]$. Do đó $S = ${INT(a, c)} |f(x)|dx = ${s > 0 ? `${J(a, b)} - ${J(b, c)}` : `${J(b, c)} - ${J(a, b)}`}$. Phương án $${J(a, c)}$ sai vì $f(x)$ đổi dấu trên $[${a}; ${c}]$.` };
};
// 6. Thể tích vật thể theo diện tích mặt cắt (NB)
T13[5] = (n, idx) => {
  const a = int(1, 6), b = int(1, 6), h = int(1, 4), sq = true;
  const cor = Q(a * h * h + 2 * b * h, 2);
  const sec = sq ? R`hình vuông có cạnh bằng $\sqrt{${poly([[a, 'x'], [b, '']])}}$` : R`hình chữ nhật có hai cạnh bằng $1$ và $${poly([[a, 'x'], [b, '']])}$`;
  const q = numQ(cor, [a * h * h + b * h, Q(a * h * h + 2 * b, 2), Q(a * h, 2) ], idx, `(()=>{${SIMP}return I(x=>${sq ? `Math.pow(Math.sqrt(${a}*x+${b}),2)` : `1*(${a}*x+${b})`},0,${h});})()`);
  return q && { ...q, _mkey: `${a},${b},${h}`,
    prompt: R`Một vật thể nằm giữa hai mặt phẳng $x = 0$ và $x = ${h}$. Khi cắt vật thể bởi mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x$ $(0 \le x \le ${h})$ thì được mặt cắt là ${sec}. Thể tích của vật thể đó bằng`,
    explanation: R`Diện tích mặt cắt $S(x) = ${poly([[a, 'x'], [b, '']])}$. Thể tích $V = ${INT(0, h)} (${poly([[a, 'x'], [b, '']])})dx = \left(${a % 2 === 0 ? (a === 2 ? '' : a / 2) + 'x^2' : R`\dfrac{${a === 1 ? '' : a}x^2}{2}`} + ${b === 1 ? '' : b}x\right)\Big|_0^{${h}} = ${fr(cor)}$.` };
};
// 7. Diện tích với hàm ẩn và đường thẳng y = −k (TH)
T13[6] = (n, idx) => {
  const p = int(-2, 2), d = int(2, 5), qq = p + d, m = int(3, 15), k = int(1, 4);
  const cor = m + k * d;
  const q = numQ(cor, [m - k * d, m + k, k * d], idx, `(()=>{${SIMP}const f=x=>${m / d}+0.5*(x-(${p + d / 2}))**2-${d * d / 24};return I(x=>Math.abs(f(x)+${k}),${p},${qq});})()`);
  return q && { ...q, _mkey: `${p},${d},${m},${k}`,
    prompt: R`Cho hàm số $f(x)$ liên tục và không âm trên đoạn $[${p}; ${qq}]$, thỏa mãn $${INT(p, qq)} f(x)\,dx = ${m}$. Diện tích phần mặt phẳng giới hạn bởi đường cong $y = f(x)$, đường thẳng $y = -${k}$ và hai đường thẳng $x = ${p}$, $x = ${qq}$ bằng`,
    explanation: R`Trên $[${p}; ${qq}]$: $f(x) \ge 0 > -${k}$ nên $S = ${INT(p, qq)} [f(x) + ${k}]dx = ${INT(p, qq)} f(x)\,dx + ${k === 1 ? '' : k}${INT(p, qq)} dx = ${m} + ${k === 1 ? '' : k + ' \\cdot '}${d} = ${cor}$. Phương án $${m - k * d}$ là lấy nhầm $f(x) - ${k}$.` };
};
// 8. Tìm tham số m từ diện tích giữa y = ax² và y = mx (TH)
T13[7] = (n, idx) => {
  const a = pick([1, 2]), mm = int(1, 9) * pick([1, -1]);
  const Sq = Q(Math.abs(mm) ** 3, 6 * a * a);
  const q = numQ(mm, [-mm, 2 * mm, mm + Math.sign(mm) * pick([1, 2, 3])], idx,
    `(()=>{${SIMP}for(let m=-15;m<=15;m++){if(m===0||${mm > 0 ? 'm<0' : 'm>0'})continue;const r=m/${a};const s=I(x=>Math.abs(${a}*x*x-m*x),Math.min(0,r),Math.max(0,r));if(Math.abs(s-${fv(Sq)})<1e-6)return m;}return null;})()`);
  return q && { ...q, _mkey: `${a},${mm}`,
    prompt: R`Biết diện tích phần mặt phẳng giới hạn bởi đường cong $y = ${poly([[a, 'x^2']])}$ và đường thẳng $y = mx$ bằng $${fr(Sq)}$, với $m$ là số thực ${mm > 0 ? 'dương' : 'âm'}. Giá trị của $m$ là`,
    explanation: R`Hoành độ giao điểm: $${poly([[a, 'x^2']])} = mx$ ⇔ $x = 0$ hoặc $x = ${a === 1 ? 'm' : R`\dfrac{m}{${a}}`}$. ${mm > 0 ? R`Với $m > 0$, trên $\left[0; ${a === 1 ? 'm' : R`\frac{m}{${a}}`}\right]$ có $mx \ge ${poly([[a, 'x^2']])}$` : R`Với $m < 0$, trên $\left[${a === 1 ? 'm' : R`\frac{m}{${a}}`}; 0\right]$ có $mx \ge ${poly([[a, 'x^2']])}$`}, tính được $S = \dfrac{|m|^3}{${6 * a * a}}$. Do đó $|m|^3 = ${Math.abs(mm) ** 3}$, $|m| = ${Math.abs(mm)}$, mà $m ${mm > 0 ? '>' : '<'} 0$ nên $m = ${mm}$.` };
};
// 9. Thực tế: đường cong Lorenz (TH)
T13[8] = (n, idx, F) => {
  const A = int(0, 9), B = int(0, 9); if (A + B > 10 || A + B < 2) return null;
  const v = Q(2 * A + 3 * B, 120);
  const fx = poly([[B / 10, 'x^3'], [A / 10, 'x^2'], [(10 - A - B) / 10, 'x']]);
  const q = numQ(v, [Q(-(2 * A + 3 * B), 120), Q(60 - 2 * A - 3 * B, 120), Q(2 * A + 3 * B, 60)], idx,
    `(()=>{${SIMP}return I(x=>x-(${B / 10}*x**3+${A / 10}*x*x+${(10 - A - B) / 10}*x),0,1);})()`);
  const L = (x) => B / 10 * x ** 3 + A / 10 * x * x + (10 - A - B) / 10 * x, c1 = (v) => comma(Math.round(v * 10) / 10);
  const fig = () => plot(F, { W: 400, H: 380, xr: [-0.08, 1.12], yr: [-0.08, 1.12], xstep: 0.2, ystep: 0.2, xfmt: c1, yfmt: c1, fills: [[(x) => x, L, 0, 1]], curves: [[(x) => x, 0, 1.05, '#1f4fa8'], [L, 0, 1]], dashes: [[1, 0, 1, 1]],
    labels: [[0.3, 0.3, 'y = x', -50, -4, '#1f4fa8'], [0.78, L(0.78), 'y = f(x)', 6, 20]] });
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${A},${B}`,
    prompt: R`Các nhà kinh tế dùng đường cong Lorenz để minh hoạ sự phân phối thu nhập. Gọi $x$ là tỉ lệ số gia đình (tính từ các gia đình nghèo nhất) và $y$ là tỉ lệ tổng thu nhập tương ứng của họ, $0 \le x \le 1$. Đường $y = x$ ứng với thu nhập phân phối đều; đường cong Lorenz $y = f(x)$ biểu thị phân phối thực tế, và diện tích hình phẳng giới hạn bởi hai đường này với $0 \le x \le 1$ biểu thị "sự bất bình đẳng về thu nhập". Giả sử đường cong Lorenz của một quốc gia là $y = ${fx}$ (hình bên). Sự bất bình đẳng về thu nhập của quốc gia đó bằng`,
    explanation: R`Trên $[0; 1]$ có $f(x) \le x$, nên diện tích cần tìm là $${INT(0, 1)} [x - f(x)]dx = ${INT(0, 1)} \left(${poly([[-B / 10, 'x^3'], [-A / 10, 'x^2'], [(A + B) / 10, 'x']])}\right)dx = ${fr(v)}$. Phương án $${fr(Q(60 - 2 * A - 3 * B, 120))}$ là $${INT(0, 1)} f(x)\,dx$, chưa trừ.` };
};
// 10. Thể tích với hàm ẩn: quay y = f(x) + k (VD)
T13[9] = (n, idx) => {
  const h = int(1, 4), p = int(1, 8), k = int(1, 3), q2 = int(1, 30);
  const c = p / h, D = q2 - (p * p) / h; if (D <= 0) return null;
  const d = Math.sqrt((12 * D) / h ** 3); if (c - (d * h) / 2 <= 0.05) return null;
  const cor = q2 + 2 * k * p + k * k * h;
  const w = [q2 + k * p + k * k * h, q2 + k * k * h, q2 + 2 * k * p + k * k];
  const q = choose([`$${cor}\\pi$`, cor * Math.PI], w.map((x) => [`$${x}\\pi$`, x * Math.PI]), idx,
    `(()=>{const f=x=>${c}+${d}*(x-${h / 2});return Math.PI*I(x=>Math.pow(f(x)+${k},2),0,${h});})()`);
  return q && { ...q, _mkey: `${h},${p},${k},${q2}`,
    prompt: R`Cho hàm số $f(x)$ liên tục và dương trên đoạn $[0; ${h}]$, thỏa mãn $${INT(0, h)} f(x)\,dx = ${p}$ và $${INT(0, h)} [f(x)]^2dx = ${q2}$. Thể tích khối tròn xoay tạo thành khi quay phần mặt phẳng giới hạn bởi đường cong $y = f(x) + ${k}$, trục hoành và hai đường thẳng $x = 0$, $x = ${h}$ quanh trục $Ox$ bằng`,
    explanation: R`$V = \pi${INT(0, h)} [f(x) + ${k}]^2dx = \pi\left(${INT(0, h)} [f(x)]^2dx + ${2 * k}${INT(0, h)} f(x)\,dx + ${k === 1 ? '' : k * k}${INT(0, h)} dx\right) = \pi(${q2} + ${2 * k} \cdot ${p} + ${k === 1 ? '' : k * k + ' \\cdot '}${h}) = ${cor}\pi$. Phương án $${w[0]}\pi$ quên hệ số $2$ trong hằng đẳng thức.` };
};
// 11. Hình phẳng giới hạn bởi y = √(kx), một đường thẳng và trục hoành (VD, hình)
const C11 = [];
for (let k = 1; k <= 9; k++) for (let s = 1; s <= 9; s++) {
  if ((s * s) % k) continue; const x1 = (s * s) / k;
  if (x1 > 16) continue;
  if (s > k && x1 - s <= 16) C11.push([k, s, 1]);
  if (x1 + s <= 18) C11.push([k, s, -1]);
}
function rootFig(F, k, s, dir, x1, m) {
  const xmax = Math.max(x1, m) + 1, step = xmax > 10 ? 2 : 1;
  const ax = axes({ W: 460, H: 300, xr: [-1, xmax], yr: [-1, s + 1.5], xstep: step, ystep: s > 6 ? 2 : 1 });
  const f = (x) => Math.sqrt(k * Math.max(x, 0)), l = (x) => dir > 0 ? x - m : m - x;
  let g = ax.g;
  g += dir > 0 ? fill(ax, f, (x) => Math.max(0, l(x)), 0, x1) : fill(ax, (x) => Math.min(f(x), l(x)), () => 0, 0, m);
  g += ax.curve(f, 0, xmax, '#c0392b') + ax.curve(l, -1, xmax, '#1f4fa8') + overlay(ax);
  const tf = k === 1 ? R`y = √x` : `y = √${k}x`;
  // Nhãn đặt bên trái cung, cách trục tung đủ xa để không đè số trên trục.
  // Tìm vị trí nhãn (góc trên-trái của một điểm trên cung) không chạm cung, đường thẳng, trục tung, mép hình.
  const wl = 7 * tf.length, yTop = s + 1.5;
  const ok = (xt) => {
    const R0 = ax.sx(xt) - 12, L0 = R0 - wl, B0 = ax.sy(f(xt)) - 10, T0 = B0 - 14;
    if (L0 < ax.sx(0) + 24 || T0 < ax.sy(yTop) + 4) return false;
    for (let x = 0; x <= xmax; x += 0.01) {
      const px = ax.sx(x); if (px < L0 - 3 || px > R0 + 3) continue;
      for (const y of [f(x), l(x)]) { const py = ax.sy(y); if (py > T0 - 4 && py < B0 + 4) return false; }
    }
    return true;
  };
  const x0t = Math.min(xmax - 0.6, x1 * 0.45 + 0.3);
  let xt = x0t, found = false;
  for (let d = 0; d < xmax; d += 0.05) { if (ok(x0t + d)) { xt = x0t + d; found = true; break; } if (x0t - d > 0 && ok(x0t - d)) { xt = x0t - d; found = true; break; } }
  if (!found) console.warn('Câu 11: không tìm được chỗ đặt nhãn', k, s, dir);
  g += lab(ax, xt, f(xt), tf, -12, -14, 'fill="#c0392b" text-anchor="end"');
  const xl = dir > 0 ? Math.min(m + 1.2, xmax - 1.5) : Math.max(m - (s + 1) * 0.6, x1 + 0.5);
  g += lab(ax, xl, l(xl), dir > 0 ? `y = x − ${m}` : `y = −x + ${m}`, 12, dir > 0 ? 6 : -8, 'fill="#1f4fa8"');
  F.write(g + ax.end);
}
T13[10] = (n, idx, F) => {
  const [k, s, dir] = pick(C11), x1 = (s * s) / k, m = dir > 0 ? x1 - s : x1 + s;
  const P = Q(2 * s ** 3, 3 * k), Hh = Q(s * s, 2);
  const cor = dir > 0 ? Q(4 * s ** 3 - 3 * k * s * s, 6 * k) : Q(4 * s ** 3 + 3 * k * s * s, 6 * k);
  const w = [P, dir > 0 ? Q(4 * s ** 3 + 3 * k * s * s, 6 * k) : Q(4 * s ** 3 - 3 * k * s * s, 6 * k), Hh];
  const fs = k === 1 ? R`\sqrt{x}` : R`\sqrt{${k}x}`, ln = dir > 0 ? `x - ${m}` : `-x + ${m}`;
  const q = numQ(cor, w, idx, `(()=>{${SIMP}const f=x=>Math.sqrt(${k}*x),l=x=>${dir > 0 ? `x-${m}` : `${m}-x`};return ${dir > 0 ? `J(f,0,${x1})-I(l,${m},${x1})` : `J(f,0,${x1})+I(l,${x1},${m})`};})()`);
  return q && { ...q, image: F.rel, _fig: () => rootFig(F, k, s, dir, x1, m), _mkey: `${k},${s},${dir}`,
    prompt: R`Cho hình phẳng $(H)$ (phần tô màu trong hình bên) giới hạn bởi đồ thị hàm số $y = ${fs}$, đường thẳng $y = ${ln}$ và trục hoành. Diện tích của $(H)$ bằng`,
    explanation: dir > 0
      ? R`Đồ thị $y = ${fs}$ và đường thẳng cắt nhau tại điểm có hoành độ $${x1}$; đường thẳng cắt trục hoành tại $x = ${m}$. $S = ${INT(0, x1)} ${fs}\,dx - ${INT(m, x1)} (${ln})dx = ${fr(P)} - ${fr(Hh)} = ${fr(cor)}$. Phương án $${fr(P)}$ quên trừ phần tam giác dưới đường thẳng.`
      : R`Đồ thị $y = ${fs}$ và đường thẳng cắt nhau tại điểm có hoành độ $${x1}$; đường thẳng cắt trục hoành tại $x = ${m}$. $S = ${INT(0, x1)} ${fs}\,dx + ${INT(x1, m)} (${ln})dx = ${fr(P)} + ${fr(Hh)} = ${fr(cor)}$. Phương án $${fr(P)}$ quên phần dưới đường thẳng.` };
};
// 12. Thực tế: dung tích chiếc bát hình parabol tròn xoay (VD)
T13[11] = (n, idx, F) => {
  const r = pick([4, 5, 6, 7, 8, 9, 10, 12]), h = int(3, 10); if ((r * r * h) % 2 || 2 * h <= r) return null;
  const ob = pick(['chiếc bát', 'chiếc chậu', 'chiếc cốc']); if (ob === 'chiếc cốc' && r > 6) return null;
  const cor = (r * r * h) / 2, w = [(r * r * h) / 3, r * r * h, (2 * r * r * h) / 3];
  if (!w.every((x) => isInt(x))) return null;
  const q = choose([`$${cor}\\pi$ cm³`, cor * Math.PI], w.map((x) => [`$${x}\\pi$ cm³`, x * Math.PI]), idx,
    `(()=>{const k=${r * r}/${h};return Math.PI*I(x=>k*x,0,${h});})()`);
  const kk = r * r / h, up = (x) => Math.sqrt(kk * Math.max(x, 0)), dw = (x) => -up(x);
  // Cùng tỉ lệ trên hai trục để mặt cắt đúng hình dạng thật.
  const u = 276 / (2 * r + 3), xs = Math.max(h + 3.5, 200 / u), W = Math.round(u * xs + 64);
  const fig = () => plot(F, { W, H: 340, xr: [-1.5, xs - 1.5], yr: [-r - 1.5, r + 1.5], grid: false, noTickX: true, noTickY: true, fills: [[up, dw, 0, h, '#d6eaf8']], curves: [[up, 0, h], [dw, 0, h]],
    vlines: [[h, -r, r]], dots: [[h, 0]], labels: [[h, r / 2, `${r} cm`, 8, 5, '#333'], [h / 2, 0, `${h} cm`, 0, -8, '#333', 'middle']] });
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${r},${h}`,
    prompt: R`Mặt trong của ${ob} là mặt tròn xoay tạo thành khi quay một cung parabol quanh trục của nó. Trong hệ trục $Oxy$ (đơn vị: cm), với gốc $O$ là đáy trong của ${ob.replace('chiếc ', '')} và trục $Ox$ là trục của ${ob.replace('chiếc ', '')}, cung parabol đó có phương trình $y = \sqrt{kx}$ $(0 \le x \le ${h})$, $k > 0$ (hình bên là mặt cắt qua trục). Biết ${ob.replace('chiếc ', '')} sâu $${h}$ cm và miệng ${ob.replace('chiếc ', '')} là hình tròn bán kính $${r}$ cm. Dung tích của ${ob} là`,
    explanation: R`Miệng ứng với $x = ${h}$, $y = ${r}$: $${r} = \sqrt{${h}k}$, suy ra $k = ${fr(Q(r * r, h))}$. Dung tích $V = \pi${INT(0, h)} kx\,dx = \pi \cdot \dfrac{k \cdot ${h}^2}{2} = \pi \cdot ${fr(Q(r * r, h))} \cdot \dfrac{${h * h}}{2} = ${cor}\pi$ (cm³). Phương án $${w[0]}\pi$ là thể tích khối nón cùng đáy, cùng chiều cao; $${w[1]}\pi$ là thể tích khối trụ.` };
};
// 13. Đúng/Sai: hình phẳng giới hạn bởi y = ax(p − x) và trục hoành (NB)
T13[12] = (n, pat, F) => {
  const a = int(1, 5), p = int(1, 5);
  const fx = poly([[-a, 'x^2'], [a * p, 'x']]), S = Q(a * p ** 3, 6), V = Q(a * a * p ** 5, 30);
  if (Math.max(...Q(a * a * p ** 5, 15), ...V) > 9999) return null;
  const f = (x) => -a * x * x + a * p * x, top = a * p * p / 4, ex = Math.min(0.7, 0.35 * p), lo = f(p + ex);
  const fig = () => plot(F, { xr: [-1.2, p + 2.4], yr: [Math.min(lo, -top * 0.6) - 0.3 * top, top * 1.3], ystep: stepFor(top - lo), fills: [[f, () => 0, 0, p]], curves: [[f, -ex, p + ex]],
    labels: [[p + ex, f(p + ex), sup('y = ' + fx), 6, 4], [p / 2, top / 2.5, '(H)', 0, 6, '#333', 'middle']] });
  return { answer: pat, image: F.rel, _fig: fig, _mkey: `${a},${p}`,
    options: [pat[0] ? R`a) Đồ thị hàm số $y = ${fx}$ cắt trục hoành tại hai điểm có hoành độ $x = 0$ và $x = ${p}$.` : R`a) Đồ thị hàm số $y = ${fx}$ cắt trục hoành tại hai điểm có hoành độ $x = 0$ và $x = -${p}$.`,
      pat[1] ? R`b) Diện tích của $(H)$ là $S = ${INT(0, p)} (${fx})dx$.` : R`b) Diện tích của $(H)$ là $S = \pi${INT(0, p)} (${fx})dx$.`,
      R`c) Diện tích của $(H)$ bằng $${fr(pat[2] ? S : Q(a * p ** 3, 3))}$.`,
      R`d) Thể tích khối tròn xoay tạo thành khi quay $(H)$ quanh trục $Ox$ bằng $${piL(pat[3] ? V : Q(a * a * p ** 5, 15))}$.`],
    verify: `(()=>{${SIMP}const f=x=>${-a}*x*x+${a * p}*x,e=(u,v)=>Math.abs(u-v)<1e-6;const S=I(x=>Math.abs(f(x)),0,${p}),V=Math.PI*I(x=>f(x)*f(x),0,${p});return [${pat[0] ? `Math.abs(f(${p}))<1e-9` : `Math.abs(f(-${p}))<1e-9`}, ${pat[1] ? 'e(S,I(f,0,' + p + '))' : 'e(S,Math.PI*I(f,0,' + p + '))'}, e(S,${fv(pat[2] ? S : Q(a * p ** 3, 3))}), e(V,${Math.PI * fv(pat[3] ? V : Q(a * a * p ** 5, 15))})];})()`,
    prompt: R`Gọi $(H)$ là hình phẳng giới hạn bởi đồ thị hàm số $y = ${fx}$ và trục hoành (phần tô màu trong hình bên). Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $${fx} = 0$ ⇔ $x = 0$ hoặc $x = ${p}$. b) ${TF(pat[1])}. Trên $[0; ${p}]$ có $${fx} \ge 0$ nên $S = ${INT(0, p)} (${fx})dx$ (không có $\pi$). c) ${TF(pat[2])}. $S = \left(${a === 1 ? R`-\dfrac{x^3}{3}` : R`-\dfrac{${a}x^3}{3}`} + \dfrac{${a * p === 1 ? '' : a * p}x^2}{2}\right)\Big|_0^{${p}} = ${fr(S)}$. d) ${TF(pat[3])}. $V = \pi${INT(0, p)} (${fx})^2dx = \pi${INT(0, p)} \left(${poly([[a * a, 'x^4'], [-2 * a * a * p, 'x^3'], [a * a * p * p, 'x^2']])}\right)dx = ${piL(V)}$.` };
};
// 14. Đúng/Sai: đọc parabol trên hình, diện tích với trục hoành (TH, hình)
function parFig(F, a, r1, r2) {
  const f = (x) => a * (x - r1) * (x - r2), xv = (r1 + r2) / 2, yv = f(xv);
  const xr = [r1 - 1.5, r2 + 2.5];
  let lo = 0, hi = 0; for (let x = xr[0]; x <= xr[1]; x += 0.05) { lo = Math.min(lo, f(x)); hi = Math.max(hi, f(x)); }
  const yr = [Math.max(Math.floor(lo) - 1, a > 0 ? Math.floor(yv) - 1 : -4), Math.min(Math.ceil(hi) + 1, a < 0 ? Math.ceil(yv) + 1 : 6)];
  const ys = yr[1] - yr[0] > 12 ? 2 : 1;
  const ax = axes({ W: 440, H: 360, xr, yr, ystep: ys });
  let g = ax.g + fill(ax, (x) => Math.max(f(x), 0), (x) => Math.min(f(x), 0), r1, r2);
  g += ax.curve(f, xr[0], xr[1]) + overlay(ax);
  g += ax.dotF(0, a * r1 * r2);
  if ((a * r1 * r2) % ys !== 0) g += ax.text(0, a * r1 * r2, String(a * r1 * r2), -22, 5, 'font-size="14"');
  const xl = r2 + 1.6; g += lab(ax, xl, Math.max(Math.min(f(xl), yr[1] - 0.8), yr[0] + 0.8), 'y = f(x)', 6, 4);
  F.write(g + ax.end);
}
T13[13] = (n, pat, F) => {
  const r1 = int(-4, -1), r2 = int(1, 4), a = pick([1, -1]), d = r2 - r1;
  const fx = (s) => poly([[a, 'x^2'], [-a * s * (r1 + r2), 'x'], [a * r1 * r2, '']]);
  if (r1 + r2 === 0) return null; // tránh khẳng định a) sai trùng đúng
  const S = Q(d ** 3, 6), Sw = Q(d ** 3, 3), v = Q(2 + 3 * d, 6), vw = Q(3 + 3 * d, 6);
  const right = a > 0 ? R`S = -${INT(r1, r2)} f(x)\,dx` : R`S = ${INT(r1, r2)} f(x)\,dx`, wrong = a > 0 ? R`S = ${INT(r1, r2)} f(x)\,dx` : R`S = -${INT(r1, r2)} f(x)\,dx`;
  const fj = `(x=>${a}*(x-(${r1}))*(x-${r2}))`;
  return { answer: pat, image: F.rel, _fig: () => parFig(F, a, r1, r2), _mkey: `${r1},${r2},${a}`,
    options: [R`a) $f(x) = ${fx(pat[0] ? 1 : -1)}$.`, R`b) Diện tích $S$ của hình phẳng được tô màu là $${pat[1] ? right : wrong}$.`, R`c) $S = ${fr(pat[2] ? S : Sw)}$.`,
      R`d) Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = f(x)$, trục hoành và hai đường thẳng $x = ${r2}$, $x = ${r2 + 1}$ bằng $${fr(pat[3] ? v : vw)}$.`],
    verify: `(()=>{${SIMP}const f=${fj},e=(u,v)=>Math.abs(u-v)<1e-6;const S=I(x=>Math.abs(f(x)),${r1},${r2});return [[-2,-1,0.5,3].every(x=>Math.abs(f(x)-(${a}*x*x+(${-a * (pat[0] ? 1 : -1) * (r1 + r2)})*x+(${a * r1 * r2})))<1e-9), e(S,${pat[1] === (a > 0) ? '-' : ''}I(f,${r1},${r2})), e(S,${fv(pat[2] ? S : Sw)}), e(I(x=>Math.abs(f(x)),${r2},${r2 + 1}),${fv(pat[3] ? v : vw)})];})()`,
    prompt: R`Cho hàm số bậc hai $y = f(x)$ có đồ thị là parabol như hình bên (parabol cắt trục hoành tại các điểm có hoành độ $${r1}$ và $${r2}$, cắt trục tung tại điểm có tung độ $${a * r1 * r2}$). Gọi $S$ là diện tích hình phẳng được tô màu. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $f(x) = k(x ${r1 < 0 ? '+' : '-'} ${Math.abs(r1)})(x - ${r2})$, $f(0) = ${r1 * r2}k = ${a * r1 * r2}$ nên $k = ${a}$, $f(x) = ${fx(1)}$. b) ${TF(pat[1])}. Trên $[${r1}; ${r2}]$ đồ thị nằm ${a > 0 ? 'dưới' : 'trên'} trục hoành nên $${right}$. c) ${TF(pat[2])}. $S = ${INT(r1, r2)} |f(x)|dx = ${fr(S)}$. d) ${TF(pat[3])}. Trên $[${r2}; ${r2 + 1}]$, $f(x)$ không đổi dấu; $${INT(r2, r2 + 1)} |f(x)|dx = ${fr(v)}$.` };
};
// 15. Đúng/Sai thực tế: thặng dư tiêu dùng, thặng dư sản xuất (VD)
T13[14] = (n, pat, F) => {
  const x0 = pick([10, 20, 30]), A = 2 * int(5, 30), C = 2 * int(5, 30), p0 = int(5, 30); if (A === C) return null;
  const b = p0 + (A * x0) / 100, d = p0 - (C * x0) / 100; if (d <= 0.5) return null;
  if (!isInt(b * 100) || !isInt(d * 100)) return null;
  const CS = (A * x0 * x0) / 200, PS = (C * x0 * x0) / 200;
  if (!isInt(CS * 10) || !isInt(PS * 10)) return null;
  const aV = pat[0] ? p0 : p0 + 2, bV = pat[1] ? CS : 2 * CS, cV = pat[2] ? PS : CS, dV = pat[3] ? CS + PS : Math.abs(CS - PS);
  const D = poly([[-A / 100, 'x'], [b, '']]), S = poly([[C / 100, 'x'], [d, '']]);
  const Df = (x) => -A / 100 * x + b, Sf = (x) => C / 100 * x + d, X = 1.6 * x0, top = Math.max(b, Sf(X)) * 1.1;
  const fig = () => plot(F, { W: 440, H: 330, xr: [-0.05 * X, X * 1.08], yr: [-0.06 * top, top], grid: false, noTickX: true, noTickY: true, ylab: 'p',
    fills: [[Df, () => p0, 0, x0, '#d6eaf8'], [() => p0, Sf, 0, x0, '#f9d3b4']], curves: [[Df, 0, X, '#1f4fa8'], [Sf, 0, X, '#c0392b']], dashes: [[0, p0, x0, p0], [x0, 0, x0, p0]],
    labels: [[X, Df(X), 'p = D(x)', -4, Df(X) >= Sf(X) ? -10 : 22, '#1f4fa8', 'end'], [X, Sf(X), 'p = S(x)', -4, Df(X) >= Sf(X) ? 22 : -10, '#c0392b', 'end'], [x0, 0, 'x₀', 0, 18, '#333', 'middle'], [0, p0, 'p₀', -6, 5, '#333', 'end']] });
  return { answer: pat, image: F.rel, _fig: fig, _mkey: `${x0},${A},${C},${p0}`,
    options: [R`a) Điểm cân bằng là $(${x0}; ${dn(aV)})$.`, R`b) Thặng dư tiêu dùng bằng $${dn(bV)}$.`, R`c) Thặng dư sản xuất bằng $${dn(cV)}$.`, R`d) Tổng thặng dư tiêu dùng và thặng dư sản xuất bằng $${dn(dV)}$.`],
    verify: `(()=>{${SIMP}const D=x=>${-A / 100}*x+${b},S=x=>${C / 100}*x+${d},e=(u,v)=>Math.abs(u-v)<1e-6;let lo=0,hi=1000;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(D(m)>S(m))lo=m;else hi=m;}const x0=lo,p0=D(x0);const cs=I(x=>D(x)-p0,0,x0),ps=I(x=>p0-S(x),0,x0);return [e(x0,${x0})&&e(p0,${aV}), e(cs,${bV}), e(ps,${cV}), e(cs+ps,${dV})];})()`,
    prompt: R`Điểm cắt nhau $(x_0; p_0)$ của đồ thị hàm cầu $p = D(x)$ và đồ thị hàm cung $p = S(x)$ gọi là điểm cân bằng. Diện tích hình phẳng giới hạn bởi đồ thị hàm cầu, đường thẳng $p = p_0$ và đường thẳng $x = 0$ gọi là thặng dư tiêu dùng; diện tích hình phẳng giới hạn bởi đồ thị hàm cung, đường thẳng $p = p_0$ và đường thẳng $x = 0$ gọi là thặng dư sản xuất. Giả sử hàm cầu và hàm cung của một loại sản phẩm lần lượt là $p = ${D}$ và $p = ${S}$ (hình bên minh hoạ), trong đó $x$ là số đơn vị sản phẩm. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $${D} = ${S}$ ⇔ $${dn((A + C) / 100)}x = ${dn(b - d)}$ ⇔ $x_0 = ${x0}$, $p_0 = ${p0}$. b) ${TF(pat[1])}. Thặng dư tiêu dùng: $${INT(0, x0)} (${D} - ${p0})dx = ${INT(0, x0)} (${poly([[-A / 100, 'x'], [b - p0, '']])})dx = ${dn(CS)}$. c) ${TF(pat[2])}. Thặng dư sản xuất: $${INT(0, x0)} [${p0} - (${S})]dx = ${INT(0, x0)} (${poly([[-C / 100, 'x'], [p0 - d, '']])})dx = ${dn(PS)}$. d) ${TF(pat[3])}. Tổng bằng $${dn(CS)} + ${dn(PS)} = ${dn(CS + PS)}$.` };
};
// 16. Đúng/Sai: hình phẳng giữa y = a√x và y = bx (TH, hình)
function rxFig(F, a, t) {
  const b = a / t, X = t * t, Y = a * t;
  const ax = axes({ W: 440, H: 330, xr: [-0.6, X + 1.2], yr: [-0.8, Y + 1.2], xstep: X > 10 ? 2 : 1, ystep: Y > 12 ? 4 : Y > 6 ? 2 : 1 });
  const f = (x) => a * Math.sqrt(Math.max(x, 0)), l = (x) => b * x;
  let g = ax.g + fill(ax, f, l, 0, X);
  g += ax.curve(f, 0, X + 1.2) + ax.curve(l, -0.6, X + 1.2, '#1f4fa8') + overlay(ax);
  g += ax.dash(1, -0.8, 1, Y + 1, '#777');
  g += ax.dash(X, 0, X, Y);
  const px = X <= 4 ? 0.55 * X : 0.4 * X; // X nhỏ: dời nhãn sang phải để không cắt đường x = 1
  g += lab(ax, px, f(px), a === 1 ? 'y = √x' : `y = ${a}√x`, -10, -10, 'fill="#c0392b" text-anchor="end"');
  g += lab(ax, 0.62 * X, l(0.62 * X), 'y = bx', 12, 16, 'fill="#1f4fa8"');
  g += ax.text(1, Y + 1, 'x = 1', 4, 8, 'font-style="italic" font-size="15"');
  F.write(g + ax.end);
}
T13[15] = (n, pat, F) => {
  const a = int(1, 7), t = int(2, 4), bq = Q(a, t), X = t * t;
  const bL = fr(bq) === '1' ? '' : bq[1] === 1 ? `${bq[0]}` : R`\dfrac{${bq[0]}}{${bq[1]}}`;
  const fs = a === 1 ? R`\sqrt{x}` : R`${a}\sqrt{x}`, ls = R`${bL}x`;
  const S = Q(a * t ** 3, 6), Sw = Q(a * t ** 3, 3), v = Q(4 * a * bq[1] - 3 * bq[0], 6 * bq[1]), vw = Q(4 * a * bq[1] + 3 * bq[0], 6 * bq[1]);
  return { answer: pat, image: F.rel, _fig: () => rxFig(F, a, t), _mkey: `${a},${t}`,
    options: [R`a) Đồ thị hai hàm số cắt nhau tại hai điểm có hoành độ $x = 0$ và $x = ${pat[0] ? X : t}$.`,
      R`b) $S = ${INT(0, X)} \left(${pat[1] ? `${fs} - ${ls}` : `${ls} - ${fs}`}\right)dx$.`, R`c) $S = ${fr(pat[2] ? S : Sw)}$.`,
      R`d) Phần của hình phẳng tô màu nằm bên trái đường thẳng $x = 1$ có diện tích bằng $${fr(pat[3] ? v : vw)}$.`],
    verify: `(()=>{${SIMP}const f=x=>${a}*Math.sqrt(x),l=x=>${a / t}*x,e=(u,v)=>Math.abs(u-v)<1e-6;const d=x=>f(x)-l(x);const S=J(x=>Math.abs(d(x)),0,${X});return [Math.abs(d(${pat[0] ? X : t}))<1e-9, e(S,${pat[1] ? '' : '-'}J(d,0,${X})), e(S,${fv(pat[2] ? S : Sw)}), e(J(d,0,1),${fv(pat[3] ? v : vw)})];})()`,
    prompt: R`Cho hình phẳng (phần tô màu trong hình bên) giới hạn bởi đồ thị hàm số $y = ${fs}$ và đường thẳng $y = bx$, với $b = ${fr(bq)}$. Gọi $S$ là diện tích hình phẳng đó. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $${fs} = ${ls}$ ⇔ $x = 0$ hoặc $\sqrt x = ${t}$ ⇔ $x = 0$ hoặc $x = ${X}$. b) ${TF(pat[1])}. Trên $[0; ${X}]$ có $${fs} \ge ${ls}$ nên $S = ${INT(0, X)} \left(${fs} - ${ls}\right)dx$. c) ${TF(pat[2])}. $S = \left(${fr(Q(2 * a, 3)) === '1' ? '' : fr(Q(2 * a, 3))}x\sqrt x - ${fr(Q(bq[0], 2 * bq[1])) === '1' ? '' : fr(Q(bq[0], 2 * bq[1]))}x^2\right)\Big|_0^{${X}} = ${fr(S)}$. d) ${TF(pat[3])}. Diện tích phần bên trái $x = 1$: $${INT(0, 1)} \left(${fs} - ${ls}\right)dx = ${fr(Q(2 * a, 3))} - ${fr(Q(bq[0], 2 * bq[1]))} = ${fr(v)}$.` };
};
// 17. Trả lời ngắn: thể tích khối tròn xoay của y = kx + c (NB)
// cMax: đề Ôn tập chương IV nới lên để còn đủ bộ số không trùng 20 đề Bài 13 (mặc định 4 giữ nguyên Bài 13).
export const T13opts = { cMax: 4 };
T13[16] = (n, _k, F) => {
  const k = int(1, 3), c = int(0, T13opts.cMax), h = int(1, 4); if ((k * k * h ** 3) % 3) return null;
  const m = (k * k * h ** 3) / 3 + k * c * h * h + c * c * h;
  const f = (x) => k * x + c, top = f(h + 0.6) + 0.6;
  const fig = () => plot(F, { xr: [-1, h + 2.6], yr: [-1, top], ystep: stepFor(top), fills: [[f, () => 0, 0, h]], vlines: [[h, 0, f(h)]], curves: [[f, -0.3, h + 0.6]],
    labels: [[h + 0.6, f(h + 0.6), 'y = ' + poly([[k, 'x'], [c, '']]), 6, 6]] });
  return { answer: [String(m)], image: F.rel, _fig: fig, _mkey: `${k},${c},${h}`, verify: `(()=>{${SIMP}return Math.round(I(x=>Math.pow(${k}*x+${c},2),0,${h})*1e6)/1e6;})()`,
    prompt: R`Gọi $V$ là thể tích khối tròn xoay tạo thành khi quay hình phẳng (phần tô màu trong hình bên) giới hạn bởi đường thẳng $y = ${poly([[k, 'x'], [c, '']])}$, trục hoành và hai đường thẳng $x = 0$, $x = ${h}$ quanh trục $Ox$. Biết $V = m\pi$. Tìm $m$.`,
    explanation: R`$V = \pi${INT(0, h)} (${poly([[k, 'x'], [c, '']])})^2dx = \pi${INT(0, h)} \left(${poly([[k * k, 'x^2'], [2 * k * c, 'x'], [c * c, '']])}\right)dx = \pi\left(${poly([[k * k, R`\dfrac{x^3}{3}`], [k * c, 'x^2'], [c * c, 'x']]).replace(/(\d+)\\dfrac\{x\^3\}\{3\}/, R`\dfrac{$1x^3}{3}`)}\right)\Big|_0^{${h}} = ${m}\pi$. Vậy $m = ${m}$.` };
};
// 18. Trả lời ngắn: diện tích từ tích phân cho trước và dấu của f (NB)
T13[17] = (n) => {
  const a = int(-3, 0), b = a + int(1, 3), c = b + int(1, 3), p = int(2, 15), qv = int(1, 12), alt = rnd() < 0.5;
  const ans = p + qv;
  const given = alt ? R`$${INT(a, b)} f(x)\,dx = ${p}$ và $${INT(a, c)} f(x)\,dx = ${p - qv}$` : R`$${INT(a, b)} f(x)\,dx = ${p}$ và $${INT(b, c)} f(x)\,dx = ${-qv}$`;
  return { answer: [String(ans)], _mkey: `${a},${b},${c},${p},${qv}`, verify: `(()=>{const I1=${p},I2=${alt ? `${p - qv}-I1` : -qv};return Math.abs(I1)+Math.abs(I2);})()`,
    prompt: R`Cho hàm số $f(x)$ liên tục trên $\mathbb{R}$, $f(x) \ge 0$ với mọi $x \in [${a}; ${b}]$ và $f(x) \le 0$ với mọi $x \in [${b}; ${c}]$. Biết ${given}. Tính diện tích phần mặt phẳng giới hạn bởi đường cong $y = f(x)$, trục hoành và hai đường thẳng $x = ${a}$, $x = ${c}$.`,
    explanation: alt ? R`$${INT(b, c)} f(x)\,dx = ${INT(a, c)} f(x)\,dx - ${INT(a, b)} f(x)\,dx = ${p - qv} - ${p} = ${-qv}$. Do đó $S = ${INT(a, b)} f(x)\,dx - ${INT(b, c)} f(x)\,dx = ${p} + ${qv} = ${ans}$.`
      : R`$S = ${INT(a, c)} |f(x)|dx = ${INT(a, b)} f(x)\,dx - ${INT(b, c)} f(x)\,dx = ${p} - (${-qv}) = ${ans}$.` };
};
// 19. Trả lời ngắn thực tế: biển quảng cáo hình parabol (TH)
T13[18] = (n, _k, F) => {
  const w = pick([2, 3, 4, 5, 6]), h = pick([1.5, 2, 2.5, 3, 4]), c = pick([150, 180, 200, 240, 250, 300, 360]);
  const S = (2 * w * h) / 3, ans = S * c; if (!isInt(ans) || ans > 9999) return null;
  const ob = pick(['Một biển quảng cáo', 'Một ô cửa kính', 'Một tấm bảng trang trí']);
  const fig = () => {
    const W = 420, H = 300, sc = Math.min(320 / w, 210 / h), cx = W / 2, by = 40 + h * sc;
    const pts = []; for (let i = 0; i <= 100; i++) { const x = -w / 2 + (w * i) / 100; pts.push(`${(cx + x * sc).toFixed(1)},${(by - h * (1 - (2 * x / w) ** 2) * sc).toFixed(1)}`); }
    const T = (x, y, t, anc = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anc}" paint-order="stroke" stroke="#fff" stroke-width="4" font-size="16">${t}</text>`;
    let g = HEAD(W, H) + `<polygon points="${pts.join(' ')}" fill="#fdebd0" stroke="#c0392b" stroke-width="2"/>`;
    g += `<line x1="${cx}" y1="${by}" x2="${cx}" y2="${by - h * sc}" stroke="#444" stroke-dasharray="6 4"/>`;
    g += T(cx, by + 24, `${dn(w).replace('{,}', ',')} m`) + T(cx + 8, by - h * sc / 2 + 5, `${dn(h).replace('{,}', ',')} m`, 'start');
    F.write(g + '</svg>\n');
  };
  return { answer: [String(ans)], image: F.rel, _fig: fig, _mkey: `${w},${h},${c}`, verify: `(()=>{${SIMP}const k=${h}/${(w / 2) ** 2};return Math.round(I(x=>${h}-k*x*x,-${w / 2},${w / 2})*${c}*1e6)/1e6;})()`,
    prompt: R`${ob} có dạng hình phẳng giới hạn bởi một parabol và đoạn thẳng nối hai đầu mút của parabol đó. Đoạn thẳng nối hai đầu mút dài $${w}$ m, khoảng cách từ đỉnh parabol đến đoạn thẳng đó là $${dn(h)}$ m (như hình bên). Chi phí làm mỗi mét vuông là $${c}$ nghìn đồng. Tính chi phí (nghìn đồng) để làm ${ob.replace('Một ', '').replace('Một ', '')} đó.`,
    explanation: R`Chọn hệ trục với $Ox$ chứa đoạn thẳng, $Oy$ là trục đối xứng: parabol $y = ${dn(h)} - kx^2$ đi qua $(${dn(w / 2)}; 0)$ nên $k = ${fq(h / (w / 2) ** 2)}$. Diện tích $S = ${INT(dn(-w / 2), dn(w / 2))} (${dn(h)} - kx^2)dx = \dfrac{2}{3} \cdot ${dn(w)} \cdot ${dn(h)} = ${fq(S)}$ (m²). Chi phí: $${fq(S)} \cdot ${c} = ${ans}$ (nghìn đồng).` };
};
// 20. Trả lời ngắn: tìm a để thể tích khối tròn xoay của y = √(ax) bằng Nπ (TH)
T13[19] = (n) => {
  const a = int(1, 24), c = int(1, 4), N = Q(a * c * c, 2);
  return { answer: [String(a)], _mkey: `${a},${c}`, verify: `(()=>{${SIMP}for(let a=1;a<=40;a++){if(Math.abs(Math.PI*I(x=>a*x,0,${c})-Math.PI*${fv(N)})<1e-6)return a;}return null;})()`,
    prompt: R`Cho phần mặt phẳng giới hạn bởi đường cong $y = \sqrt{ax}$ $(a > 0)$, trục hoành và hai đường thẳng $x = 0$, $x = ${c}$. Biết khối tròn xoay tạo thành khi quay phần mặt phẳng đó quanh trục $Ox$ có thể tích bằng $${piL(N)}$. Tìm $a$.`,
    explanation: R`$V = \pi${INT(0, c)} ax\,dx = ${c * c % 2 === 0 ? R`${c * c / 2 === 1 ? '' : c * c / 2}a\pi` : R`\dfrac{${c * c === 1 ? '' : c * c}a\pi}{2}`}$. Từ $${c * c % 2 === 0 ? R`${c * c / 2 === 1 ? '' : c * c / 2}a\pi` : R`\dfrac{${c * c === 1 ? '' : c * c}a\pi}{2}`} = ${piL(N)}$ suy ra $a = ${a}$.` };
};
// 21. Trả lời ngắn thực tế: mảnh vườn giới hạn bởi hai parabol (VD, hình)
function lensFig(F, t, h1, h2) {
  const W = 440, H = 320, sc = Math.min(340 / (2 * t), 230 / (h1 + h2)), cx = W / 2, cy = 40 + h1 * sc;
  const P = (x, y) => `${(cx + x * sc).toFixed(1)},${(cy - y * sc).toFixed(1)}`;
  const up = [], lo = [];
  for (let i = 0; i <= 120; i++) { const x = -t + (2 * t * i) / 120; up.push(P(x, h1 * (1 - (x / t) ** 2))); lo.push(P(x, -h2 * (1 - (x / t) ** 2))); }
  let g = HEAD(W, H) + `<polygon points="${[...up, ...lo.reverse()].join(' ')}" fill="#cfe8c3" stroke="#2e7d32" stroke-width="2"/>`;
  g += `<line x1="${cx - t * sc}" y1="${cy}" x2="${cx + t * sc}" y2="${cy}" stroke="#444" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  g += `<line x1="${cx}" y1="${cy - h1 * sc}" x2="${cx}" y2="${cy + h2 * sc}" stroke="#444" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  const T = (x, y, s, anc = 'middle', ex = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anc}" paint-order="stroke" stroke="#fff" stroke-width="4" ${ex}>${s}</text>`;
  g += T(cx - t * sc - 8, cy + 6, 'A', 'end', 'font-style="italic"') + T(cx + t * sc + 8, cy + 6, 'B', 'start', 'font-style="italic"');
  g += T(cx, cy - h1 * sc - 8, 'C', 'middle', 'font-style="italic"') + T(cx, cy + h2 * sc + 22, 'D', 'middle', 'font-style="italic"');
  g += T(cx, cy + h2 * sc + 44, `AB = ${2 * t} m`, 'middle', 'font-size="16"');
  g += T(cx + 8, cy - h1 * sc / 2 + 5, `${dn(h1).replace('{,}', ',')} m`, 'start', 'font-size="16"');
  g += T(cx + 8, cy + h2 * sc / 2 + 5, `${dn(h2).replace('{,}', ',')} m`, 'start', 'font-size="16"');
  F.write(g + '</svg>\n');
}
T13[20] = (n, _k, F) => {
  const t = int(3, 8), h1 = pick([1, 1.5, 2, 2.5, 3, 4]), h2 = pick([1, 1.5, 2, 2.5, 3]), c = pick([60, 75, 90, 120, 150]);
  const S = (4 / 3) * t * (h1 + h2), ans = S * c; if (!isInt(ans) || ans > 9999 || h1 === h2 && rnd() < 0.7 || (h1 + h2) < 0.25 * 2 * t) return null;
  const crop = pick(['trồng hoa', 'trồng cỏ', 'lát gạch']);
  return { answer: [String(Math.round(ans))], image: F.rel, _fig: () => lensFig(F, t, h1, h2), _mkey: `${t},${h1},${h2},${c}`,
    verify: `(()=>{${SIMP}const u=x=>${h1}*(1-(x/${t})**2),d=x=>-${h2}*(1-(x/${t})**2);return Math.round(I(x=>u(x)-d(x),-${t},${t})*${c}*1e6)/1e6;})()`,
    prompt: R`Một mảnh vườn có dạng hình phẳng giới hạn bởi hai parabol có chung trục đối xứng $CD$, cắt nhau tại hai điểm $A$, $B$ (như hình bên), với $AB = ${2 * t}$ m; khoảng cách từ đỉnh $C$, $D$ của hai parabol đến đường thẳng $AB$ lần lượt là $${dn(h1)}$ m và $${dn(h2)}$ m. Người ta ${crop} trên toàn bộ mảnh vườn với chi phí $${c}$ nghìn đồng mỗi mét vuông. Tính tổng chi phí (nghìn đồng).`,
    explanation: R`Chọn hệ trục với $Ox \equiv AB$, $Oy \equiv CD$: $A(-${t}; 0)$, $B(${t}; 0)$. Parabol trên $y = ${dn(h1)}\left(1 - \dfrac{x^2}{${t * t}}\right)$, parabol dưới $y = -${dn(h2)}\left(1 - \dfrac{x^2}{${t * t}}\right)$. Diện tích $S = ${INT(-t, t)} ${dn(h1 + h2)}\left(1 - \dfrac{x^2}{${t * t}}\right)dx = ${dn(h1 + h2)} \cdot \dfrac{4 \cdot ${t}}{3} = ${fq(S)}$ (m²). Chi phí: $${fq(S)} \cdot ${c} = ${Math.round(ans)}$ (nghìn đồng).` };
};
// 22. Trả lời ngắn thực tế: lượng nước trong bể hình cầu (VD)
T13[21] = (n, _k, F) => {
  const R0 = pick([0.8, 1, 1.2, 1.5, 2]), h = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.5, 3]);
  if (h > 2 * R0 - 0.1 || h === R0) return null;
  const V = Math.PI * h * h * (R0 - h / 3), r2 = Math.round(V * 100) / 100; if (r2 >= 9.995 || r2 < 0.05) return null;
  const sc = (x) => Math.sqrt(Math.max(R0 * R0 - x * x, 0));
  const fig = () => plot(F, { W: 440, H: 280, xr: [-R0 - 0.3 * R0, R0 + 0.45 * R0], yr: [-0.25 * R0, R0 * 1.25], grid: false, noTickX: true, noTickY: true,
    fills: [[sc, () => 0, R0 - h, R0, '#aed6f1']], curves: [[sc, -R0, R0]], vlines: [[R0 - h, 0, sc(R0 - h)]],
    labels: [[R0, 0, comma(R0), h < 0.35 * R0 ? 3 : 0, 18, '#333', h < 0.35 * R0 ? 'start' : 'middle'], [-R0, 0, '−' + comma(R0), 0, 18, '#333', 'middle'], [R0 - h, 0, (R0 - h < 0 ? '−' : '') + comma(Math.abs(R0 - h)), h < 0.35 * R0 ? -3 : R0 - h < 0 && R0 - h > -0.3 * R0 ? -20 : R0 - h >= 0 && R0 - h < 0.15 * R0 ? 4 : 0, 18, '#333', h < 0.35 * R0 || (R0 - h < 0 && R0 - h > -0.3 * R0) ? 'end' : R0 - h >= 0 && R0 - h < 0.15 * R0 ? 'start' : 'middle'], [0.15 * R0, sc(0.15 * R0), 'y = √(' + comma(R0 * R0) + ' − x²)', 0, -8]] });
  return { answer: [dot(r2), comma(r2)], image: F.rel, _fig: fig, _mkey: `${R0},${h}`, verify: `(()=>{${SIMP}return Math.round(Math.PI*I(x=>${R0 * R0}-x*x,${R0 - h},${R0})*100)/100;})()`,
    prompt: R`Một bể chứa nước có dạng hình cầu với bán kính trong $${dn(R0)}$ m. Mực nước trong bể cao $${dn(h)}$ m (tính từ điểm thấp nhất của bể). Coi khối nước là khối tròn xoay tạo thành khi quay hình phẳng giới hạn bởi đồ thị hàm số $y = \sqrt{${dn(R0 * R0)} - x^2}$, trục hoành và hai đường thẳng $x = ${dn(R0 - h)}$, $x = ${dn(R0)}$ quanh trục $Ox$ (hình bên). Tính thể tích nước trong bể (đơn vị: m³, làm tròn kết quả đến hàng phần trăm).`,
    explanation: R`$V = \pi${INT(dn(R0 - h), dn(R0))} (${dn(R0 * R0)} - x^2)dx = \pi\left(${R0 === 1 ? '' : dn(R0 * R0)}x -\dfrac{x^3}{3}\right)\Big|_{${dn(R0 - h)}}^{${dn(R0)}} = \pi h^2\left(R - \dfrac{h}{3}\right)$ với $R = ${dn(R0)}$, $h = ${dn(h)}$, nên $V \approx ${r2.toFixed(2).replace('.', '{,}')}$ (m³).` };
};

export const META13 = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', true, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', true, false],
];

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META13, T: T13, hinhDir: resolve(here, '..', 'hinh', 'bai-13'), hinhRel: '../hinh/bai-13',
    head: { grade: 12, chapter: 'Chương IV. Nguyên hàm và tích phân', topic: 'Bài 13. Ứng dụng hình học của tích phân', level: 'kha' },
    slugBase: 'toan12-bai13-ung-dung-hinh-hoc-cua-tich-phan', titleBase: 'Bài 13. Ứng dụng hình học của tích phân',
    desc: 'Đề bài tập về nhà Bài 13 (Ứng dụng hình học của tích phân), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261213) });
}
