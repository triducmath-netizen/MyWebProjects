// Sinh 3 đề chương IV "Nguyên hàm và tích phân" — Toán 12 KNTT (Bài 11, 12, 13), khuôn đề chương 45 phút 8–2–4.
// Bám SGK thầy gửi (Nguyên hàm tích phân toán 12.pdf). Chạy: node de-thi/toan-12/sinh-de/nguyen-ham-tich-phan.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { graph, text, line } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIG = 'hinh/nguyen-ham-tich-phan';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
function chk(name, ok) { if (!ok) throw new Error(`Sai số liệu: ${name}`); }
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const simp = (f, a, b, n = 20000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };
const deriv = (F, x, h = 1e-5) => (F(x + h) - F(x - h)) / (2 * h);
const isAnti = (F, f, xs) => xs.every((x) => Math.abs(deriv(F, x) - f(x)) < 1e-4 * (1 + Math.abs(f(x))));
// Phương án đúng phải là nguyên hàm, mọi phương án nhiễu không phải.
function anti(name, f, good, bad, xs = [0.3, 0.7, 1.1, 1.9, 2.6]) {
  chk(`${name}: phương án đúng`, isAnti(good, f, xs));
  bad.forEach((g, i) => chk(`${name}: nhiễu ${i}`, !isAnti(g, f, xs)));
}
// Hàm tích phân dùng trong verify (Simpson).
const INT = 'const I=(f,a,b)=>{const n=20000,h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h);return s*h/3};';

// ---------------- HÌNH ----------------
const bg = (svg, el) => svg.replace(/(<rect [^>]*fill="#fff"\/>)/, `$1${el}`);
const BLUE = '#1f5fa8', RED = '#c0392b', GREEN = '#1e8449';
// Đồ thị + vùng tô (nằm dưới nét vẽ) + phần vẽ thêm theo tọa độ (X, Y).
function plot(o, fills = [], extra) {
  let svg = graph(o);
  const pad = o.pad ?? 26, x0 = o.xr[0], y1 = o.yr[1], sy = o.sy || o.sx;
  const X = (x) => pad + (x - x0) * o.sx, Y = (y) => pad + (y1 - y) * sy;
  for (const { top, bot = () => 0, a, b, color = '#f6c9c4' } of fills) {
    const N = 300, P = [];
    for (let k = 0; k <= N; k++) { const x = a + ((b - a) * k) / N; P.push(`${X(x).toFixed(1)},${Y(top(x)).toFixed(1)}`); }
    for (let k = N; k >= 0; k--) { const x = a + ((b - a) * k) / N; P.push(`${X(x).toFixed(1)},${Y(bot(x)).toFixed(1)}`); }
    svg = bg(svg, `<polygon points="${P.join(' ')}" fill="${color}" stroke="none"/>`);
  }
  if (extra) svg = svg.replace('</svg>', `${extra(X, Y)}</svg>`);
  return svg;
}
const ell = (cx, cy, rx, ry, o = {}) => `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.5}"${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
const lab = (X, Y, x, y, s, o = {}) => text(X(x), Y(y), s, { size: 17, ...o });
const axisNames = (svg, xn, yn) => svg.replace('>x</text>', `>${xn}</text>`).replace('>y</text>', `>${yn}</text>`);

const H = {};
const sq = (x) => x * x;
// Đề 1
H['tb-cau-07'] = plot(
  { xr: [-1.6, 2.8], yr: [-1.6, 3.8], sx: 70, fns: [{ f: (x) => x * x - 1, dom: [-1.55, 2.25], color: RED }], xt: [{ v: -1, t: '−1', dx: -12 }, { v: 1, t: '1', dx: 9 }, { v: 2, t: '2', dx: 9 }], yt: [{ v: -1, t: '−1', dx: -12, dy: 10 }, { v: 3, t: '3' }], guides: [[2, 3]] },
  [{ top: (x) => Math.max(x * x - 1, 0), bot: (x) => Math.min(x * x - 1, 0), a: 0, b: 2 }],
  (X, Y) => line(X(2), Y(0), X(2), Y(3), { w: 1.3 }) + lab(X, Y, 2.05, 3.55, 'y = x² − 1', { anchor: 'end', fill: RED }));
H['tb-cau-08'] = plot(
  { xr: [-0.6, 5], yr: [-2.7, 2.7], sx: 60, fns: [{ f: Math.sqrt, dom: [0, 4], color: RED }, { f: (x) => -Math.sqrt(x), dom: [0, 4], color: RED }], xt: [{ v: 2, t: '2', dx: 9 }, { v: 4, t: '4', dx: -10 }], yt: [{ v: 2, t: '2' }, { v: -2, t: '−2' }] },
  [{ top: Math.sqrt, bot: (x) => -Math.sqrt(x), a: 0, b: 4, color: '#d6e6f5' }, { top: Math.sqrt, a: 0, b: 4, color: '#a9c9e8' }],
  (X, Y) => ell(X(4), Y(0), 16, 2 * 60, { color: RED, w: 2 }) + ell(X(2), Y(0), 11, Math.SQRT2 * 60, { dash: true }) + lab(X, Y, 2.6, 2.15, 'y = √x', { fill: RED }));
H['tb-cau-10'] = axisNames(plot(
  { xr: [-0.5, 4.2], yr: [-1.5, 17.5], sx: 70, sy: 13, fns: [{ f: (t) => 15 - 5 * t, dom: [-0.2, 3.4], color: RED }], xt: [{ v: 1, t: '1' }, { v: 2, t: '2' }, { v: 3, t: '3', dx: 8 }], yt: [{ v: 5, t: '5' }, { v: 10, t: '10' }, { v: 15, t: '15' }] },
  [{ top: (t) => 15 - 5 * t, a: 0, b: 3 }],
  (X, Y) => lab(X, Y, 2.3, 9.5, 'v = 15 − 5t', { fill: RED, anchor: 'start' })), 't', 'v');
H['tb-cau-13'] = plot(
  { xr: [-2.2, 3], yr: [-0.8, 5.2], sx: 58, fns: [{ f: (x) => x * x, dom: [-2.2, 2.25], color: RED }, { f: (x) => x + 2, dom: [-2.2, 3], color: BLUE }], xt: [{ v: -1, t: '−1' }, { v: 1, t: '1' }, { v: 2, t: '2', dx: 9 }], yt: [{ v: 1, t: '1', dx: 9, anchor: 'start' }, { v: 4, t: '4' }], guides: [[2, 4], [-1, 1]], dots: [[-1, 1], [2, 4]] },
  [{ top: (x) => x + 2, bot: (x) => x * x, a: -1, b: 2 }],
  (X, Y) => lab(X, Y, -1.2, 4.9, 'y = x²', { fill: RED }) + lab(X, Y, -0.15, 4.35, 'y = x + 2', { fill: BLUE, anchor: 'end' }));
// Đề 2
H['kha-cau-07'] = plot(
  { xr: [-0.8, 4.6], yr: [-1, 5.2], sx: 58, fns: [{ f: (x) => x * x, dom: [-0.8, 2.25], color: RED }, { f: (x) => 4 * x - x * x, dom: [0, 4.15], color: BLUE }], xt: [{ v: 2, t: '2', dx: 8 }, { v: 4, t: '4', dx: -10 }], yt: [{ v: 4, t: '4' }], guides: [[2, 4]], dots: [[2, 4]] },
  [{ top: (x) => 4 * x - x * x, bot: (x) => x * x, a: 0, b: 2 }],
  (X, Y) => lab(X, Y, 1.55, 4.75, 'y = x²', { fill: RED, anchor: 'end' }) + lab(X, Y, 3.6, 3.3, 'y = 4x − x²', { fill: BLUE, anchor: 'start' }));
H['kha-cau-08'] = plot(
  { xr: [-0.5, 3.8], yr: [-2.8, 2.8], sx: 75, fns: [{ f: (x) => 3 * x - x * x, dom: [0, 3], color: RED }, { f: (x) => x * x - 3 * x, dom: [0, 3], color: RED }], xt: [{ v: 1.5, t: '1,5', dy: 16, dx: 32 }, { v: 3, t: '3', dx: 9 }], yt: [{ v: 2.25, t: '2,25' }] },
  [{ top: (x) => 3 * x - x * x, bot: (x) => x * x - 3 * x, a: 0, b: 3, color: '#d6e6f5' }, { top: (x) => 3 * x - x * x, a: 0, b: 3, color: '#a9c9e8' }],
  (X, Y) => ell(X(1.5), Y(0), 13, 2.25 * 75, { dash: true }) + line(X(0), Y(2.25), X(1.5), Y(2.25), { dash: '4 4', w: 1.1 }) + lab(X, Y, 2.75, 2.4, 'y = 3x − x²', { fill: RED, anchor: 'start' }));
H['kha-cau-09'] = plot(
  { xr: [-0.9, 3.6], yr: [-1.6, 3.7], sx: 70, fns: [{ f: (x) => x * x - 2 * x, dom: [-0.9, 3.2], color: RED }], xt: [{ v: 1, t: '1', dy: -14 }, { v: 2, t: '2', dx: 9 }, { v: 3, t: '3', dx: 9 }], yt: [{ v: -1, t: '−1' }, { v: 3, t: '3' }], guides: [[1, -1], [3, 3]] },
  [], (X, Y) => lab(X, Y, 1.9, 3.3, 'y = x² − 2x', { fill: RED, anchor: 'end' }));
H['kha-cau-13'] = plot(
  { xr: [-0.8, 5], yr: [-1.6, 4.6], sx: 58, fns: [{ f: (x) => x * x - 4 * x + 3, dom: [-0.25, 4.3], color: RED }, { f: (x) => x - 1, dom: [-0.5, 5], color: BLUE }], xt: [{ v: 1, t: '1', dy: 21 }, { v: 2, t: '2' }, { v: 3, t: '3' }, { v: 4, t: '4', dx: 9 }], yt: [{ v: 3, t: '3' }], guides: [[4, 3]], dots: [[1, 0], [4, 3]] },
  [{ top: (x) => x - 1, bot: (x) => x * x - 4 * x + 3, a: 1, b: 4 }],
  (X, Y) => lab(X, Y, 0.15, 3.9, 'y = x² − 4x + 3', { fill: RED, anchor: 'start' }) + lab(X, Y, 2.2, 2.6, 'y = x − 1', { fill: BLUE, anchor: 'end' }));
// Đề 3
H['gioi-cau-04'] = plot(
  { xr: [-1.7, 1.8], yr: [-1.1, 1.25], sx: 125, fns: [{ f: (x) => x ** 3 - x, dom: [-1.45, 1.45], color: RED }], xt: [{ v: -1, t: '−1', dy: -14, dx: -12 }, { v: 1, t: '1', dy: 16, dx: 10 }], yt: [], oPos: [-11, 16] },
  [{ top: (x) => Math.max(x ** 3 - x, 0), bot: (x) => Math.min(x ** 3 - x, 0), a: -1, b: 1 }],
  (X, Y) => lab(X, Y, 0.9, 0.9, 'y = x³ − x', { fill: RED, anchor: 'end' }));
H['gioi-cau-05'] = plot(
  { xr: [-1.3, 1.9], yr: [-1.6, 3.4], sx: 85, fns: [{ f: Math.exp, dom: [-1.3, 1.2], color: RED }, { f: (x) => -x, dom: [-1.3, 1.6], color: BLUE }], xt: [{ v: 1, t: '1', dx: 9 }], yt: [{ v: 1, t: '1', dy: -10 }, { v: Math.E, t: 'e' }], guides: [[1, Math.E]], dots: [[0, 1]] },
  [{ top: Math.exp, bot: (x) => -x, a: 0, b: 1 }],
  (X, Y) => line(X(1), Y(-1), X(1), Y(0), { dash: '4 4', w: 1.1 }) + line(X(1), Y(0), X(1), Y(Math.E), { w: 1.3 }) + lab(X, Y, 1.25, 3.2, 'y = eˣ', { fill: RED, anchor: 'start' }) + lab(X, Y, 1.55, -1.25, 'y = −x', { fill: BLUE, anchor: 'start' }));
H['gioi-cau-06'] = plot(
  { xr: [-6, 6.4], yr: [-0.8, 6.2], sx: 34, fns: [{ f: (x) => Math.sqrt(Math.max(25 - x * x, 0)), dom: [-5, 5], color: RED }], xt: [{ v: -5, t: '−5', dx: -10 }, { v: 3, t: '3', dx: -8 }, { v: 5, t: '5', dx: 9 }], yt: [{ v: 5, t: '5', dx: -10, dy: -10 }] },
  [{ top: (x) => Math.sqrt(Math.max(25 - x * x, 0)), a: 3, b: 5 }],
  (X, Y) => line(X(3), Y(0), X(3), Y(4), { w: 1.3 }) + lab(X, Y, 3.3, 5.6, 'y = √(25 − x²)', { fill: RED, anchor: 'start' }));
H['gioi-cau-08'] = axisNames(plot(
  { xr: [-2, 22], yr: [-1, 11.5], sx: 23, sy: 27, fns: [{ f: (x) => 10 - 0.2 * x, dom: [0, 21], color: BLUE }, { f: (x) => 0.3 * x + 5, dom: [0, 20], color: RED }], xt: [{ v: 10, t: '10' }, { v: 20, t: '20' }], yt: [{ v: 5, t: '5' }, { v: 8, t: '8' }, { v: 10, t: '10' }], guides: [[10, 8]], dots: [[10, 8]] },
  [{ top: (x) => 10 - 0.2 * x, bot: () => 8, a: 0, b: 10, color: '#cfe2f3' }, { top: () => 8, bot: (x) => 0.3 * x + 5, a: 0, b: 10, color: '#f6c9c4' }],
  (X, Y) => lab(X, Y, 15.5, 7.6, 'Hàm cầu', { fill: BLUE, it: false }) + lab(X, Y, 16.5, 11.0, 'Hàm cung', { fill: RED, it: false }) + lab(X, Y, 11.2, 8.6, 'E', { anchor: 'start' })), 'x', 'p');
H['gioi-cau-09'] = plot(
  { xr: [-0.6, 3.5], yr: [-0.9, 6.4], sx: 95, sy: 52, fns: [{ f: (x) => x ** 3 - 3 * x * x + 2 * x, dom: [-0.35, 3.08], color: RED }], xt: [{ v: 1, t: '1', dy: -14, dx: 8 }, { v: 2, t: '2', dy: 16, dx: 10 }, { v: 3, t: '3', dx: 9 }], yt: [{ v: 6, t: '6' }], guides: [[3, 6]], oPos: [-12, -12] },
  [], (X, Y) => lab(X, Y, 2.45, 4.5, 'y = f(x)', { fill: RED, anchor: 'end' }));
H['gioi-cau-10'] = plot(
  { xr: [-1, 12.5], yr: [-11.5, 11.8], sx: 22, fns: [{ f: (x) => Math.sqrt(10 * x), dom: [0, 10], color: RED }, { f: (x) => -Math.sqrt(10 * x), dom: [0, 10], color: RED }], xt: [{ v: 5, t: '5', dx: -9 }, { v: 10, t: '10', dx: 14 }], yt: [{ v: 10, t: '10' }, { v: -10, t: '−10' }] },
  [{ top: (x) => Math.sqrt(10 * x), bot: (x) => -Math.sqrt(10 * x), a: 0, b: 5, color: '#cfe2f3' }],
  (X, Y) => ell(X(10), Y(0), 22, 10 * 22, { color: RED, w: 2 }) + ell(X(5), Y(0), 15, Math.sqrt(50) * 22, { dash: true, color: BLUE }) + lab(X, Y, 6.6, 10.6, 'y = √(10x)', { fill: RED }));
H['gioi-cau-13'] = plot(
  { xr: [-0.3, 1.5], yr: [-0.35, 1.45], sx: 230, fns: [{ f: Math.sqrt, dom: [0, 1.45], color: RED }, { f: (x) => x, dom: [-0.2, 1.42], color: BLUE }], xt: [{ v: 1, t: '1', dx: 8 }], yt: [{ v: 1, t: '1' }], guides: [[1, 1]], dots: [[1, 1]] },
  [{ top: Math.sqrt, bot: (x) => x, a: 0, b: 1 }],
  (X, Y) => lab(X, Y, 0.42, 0.88, 'y = √x', { fill: RED, anchor: 'end' }) + lab(X, Y, 1.28, 1.05, 'y = x', { fill: BLUE, anchor: 'start' }));

// ---------------- ĐỀ 1 — MỨC ĐỘ 1 ----------------
const T1 = [];
anti('tb1', (x) => 3 * x * x - 4 * x + 1, (x) => x ** 3 - 2 * x * x + x, [(x) => 6 * x - 4, (x) => x ** 3 - 4 * x * x + x, (x) => 3 * x ** 3 - 4 * x * x + x]);
T1.push(mc(R`Họ các nguyên hàm của hàm số $f(x)=3x^2-4x+1$ là`, R`$x^3-2x^2+x+C$`, [R`$6x-4+C$`, R`$x^3-4x^2+x+C$`, R`$3x^3-4x^2+x+C$`], 0,
  R`$\displaystyle\int\left(3x^2-4x+1\right)\mathrm dx=3\cdot\dfrac{x^3}{3}-4\cdot\dfrac{x^2}{2}+x+C=x^3-2x^2+x+C$. Phương án $6x-4+C$ là đạo hàm của $f(x)$ (nhầm nguyên hàm với đạo hàm); phương án $x^3-4x^2+x+C$ quên chia $2$ khi lấy nguyên hàm của $4x$; phương án $3x^3-4x^2+x+C$ quên chia cho số mũ mới.`));
anti('tb2', (x) => Math.cos(x) - 2 * Math.sin(x), (x) => Math.sin(x) + 2 * Math.cos(x), [(x) => Math.sin(x) - 2 * Math.cos(x), (x) => -Math.sin(x) + 2 * Math.cos(x), (x) => -Math.sin(x) - 2 * Math.cos(x)]);
T1.push(mc(R`$\displaystyle\int(\cos x-2\sin x)\,\mathrm dx$ bằng`, R`$\sin x+2\cos x+C$`, [R`$\sin x-2\cos x+C$`, R`$-\sin x+2\cos x+C$`, R`$-\sin x-2\cos x+C$`], 1,
  R`$\displaystyle\int\cos x\,\mathrm dx=\sin x+C$ và $\displaystyle\int\sin x\,\mathrm dx=-\cos x+C$ nên $\displaystyle\int(\cos x-2\sin x)\,\mathrm dx=\sin x-2(-\cos x)+C=\sin x+2\cos x+C$. Phương án $\sin x-2\cos x+C$ nhầm $\displaystyle\int\sin x\,\mathrm dx=\cos x+C$; hai phương án còn lại nhầm dấu nguyên hàm của $\cos x$.`));
anti('tb3', (x) => 3 ** x, (x) => 3 ** x / Math.log(3), [(x) => 3 ** x * Math.log(3), (x) => x * 3 ** (x - 1), (x) => 3 ** (x + 1) / (x + 1)]);
T1.push(mc(R`Một nguyên hàm của hàm số $f(x)=3^x$ là`, R`$F(x)=\dfrac{3^x}{\ln3}$`, [R`$F(x)=3^x\ln3$`, R`$F(x)=x\cdot3^{x-1}$`, R`$F(x)=\dfrac{3^{x+1}}{x+1}$`], 2,
  R`Theo bảng nguyên hàm: $\displaystyle\int a^x\,\mathrm dx=\dfrac{a^x}{\ln a}+C$, nên $F(x)=\dfrac{3^x}{\ln3}$ là một nguyên hàm của $3^x$ (kiểm tra: $F'(x)=\dfrac{3^x\ln3}{\ln3}=3^x$). Phương án $3^x\ln3$ là đạo hàm của $3^x$; hai phương án $x\cdot3^{x-1}$ và $\dfrac{3^{x+1}}{x+1}$ áp dụng nhầm công thức của hàm lũy thừa $x^\alpha$ cho hàm mũ.`));
T1.push(mc(R`Biết $F(x)$ là một nguyên hàm của hàm số $f(x)=4x^3$ và $F(1)=3$. Giá trị của $F(2)$ bằng`, '$18$', ['$16$', '$19$', '$14$'], 3,
  R`$F(x)=x^4+C$. Từ $F(1)=1+C=3$ suy ra $C=2$, nên $F(2)=2^4+2=18$. Phương án $16$ bỏ quên hằng số $C$; phương án $19$ lấy nhầm $C=3$; phương án $14$ sai dấu khi tìm $C$.`,
  { verify: '(()=>{const F=x=>x**4,C=3-F(1);return F(2)+C})()' }));
T1.push(mc(R`Tích phân $\displaystyle\int_1^3(2x+1)\,\mathrm dx$ bằng`, '$10$', ['$8$', '$12$', '$14$'], 1,
  R`$\displaystyle\int_1^3(2x+1)\,\mathrm dx=\left(x^2+x\right)\Big|_1^3=(9+3)-(1+1)=10$. Phương án $8$ quên nguyên hàm của số hạng $1$; phương án $12$ chỉ tính $F(3)$; phương án $14$ cộng $F(3)+F(1)$ thay vì trừ.`,
  { verify: '(()=>{const F=x=>x*x+x;return F(3)-F(1)})()' }));
T1.push(mc(R`Cho $\displaystyle\int_0^2 f(x)\,\mathrm dx=3$ và $\displaystyle\int_0^2 g(x)\,\mathrm dx=-1$. Giá trị của $\displaystyle\int_0^2\left[2f(x)-3g(x)\right]\mathrm dx$ bằng`, '$9$', ['$3$', '$7$', '$6$'], 0,
  R`$\displaystyle\int_0^2\left[2f(x)-3g(x)\right]\mathrm dx=2\int_0^2 f(x)\,\mathrm dx-3\int_0^2 g(x)\,\mathrm dx=2\cdot3-3\cdot(-1)=9$. Phương án $3$ bỏ mất dấu âm của $\displaystyle\int_0^2 g(x)\,\mathrm dx$ ($6-3$); phương án $7$ quên nhân hệ số $3$; phương án $6$ bỏ qua phần của $g$.`,
  { verify: '2*3-3*(-1)' }));
chk('tb7', near(simp((x) => Math.abs(x * x - 1), 0, 2), 2, 1e-6) && near(simp((x) => x * x - 1, 0, 2), 2 / 3, 1e-9));
T1.push(mc(R`Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=x^2-1$, trục hoành và hai đường thẳng $x=0$, $x=2$ (phần tô màu ở hình bên) bằng`, '$2$', [R`$\dfrac23$`, R`$\dfrac43$`, R`$\dfrac83$`], 3,
  R`$S=\displaystyle\int_0^2\left|x^2-1\right|\mathrm dx$. Trên $[0;1]$ thì $x^2-1\le0$, trên $[1;2]$ thì $x^2-1\ge0$, nên $S=\displaystyle\int_0^1\left(1-x^2\right)\mathrm dx+\int_1^2\left(x^2-1\right)\mathrm dx=\left(x-\dfrac{x^3}{3}\right)\Big|_0^1+\left(\dfrac{x^3}{3}-x\right)\Big|_1^2=\dfrac23+\dfrac43=2$. Phương án $\dfrac23$ tính $\displaystyle\int_0^2\left(x^2-1\right)\mathrm dx$ mà quên dấu giá trị tuyệt đối (phần dưới trục hoành bị trừ đi); phương án $\dfrac43$ chỉ tính phần trên trục hoành; phương án $\dfrac83$ tính $\displaystyle\int_0^2x^2\,\mathrm dx$.`,
  img('tb', 7)));
chk('tb8', near(Math.PI * simp((x) => x, 0, 4), 8 * Math.PI, 1e-9));
T1.push(mc(R`Cho hình phẳng giới hạn bởi đồ thị hàm số $y=\sqrt x$, trục hoành và đường thẳng $x=4$. Thể tích của khối tròn xoay sinh ra khi quay hình phẳng đó quanh trục $Ox$ (hình bên) bằng`, R`$8\pi$`, [R`$\dfrac{16\pi}{3}$`, R`$16\pi$`, '$8$'], 2,
  R`$V=\pi\displaystyle\int_0^4\left(\sqrt x\right)^2\mathrm dx=\pi\int_0^4x\,\mathrm dx=\pi\cdot\dfrac{x^2}{2}\Big|_0^4=8\pi$. Phương án $\dfrac{16\pi}{3}$ quên bình phương $f(x)$ (tính $\pi\displaystyle\int_0^4\sqrt x\,\mathrm dx$); phương án $16\pi$ quên chia $2$; phương án $8$ quên thừa số $\pi$.`,
  img('tb', 8)));
T1.push(tf(R`Cho hàm số $f(x)=e^x+2x$. Xét tính đúng sai của các khẳng định sau:`,
  [R`Hàm số $F(x)=e^x+x^2$ là một nguyên hàm của $f(x)$ trên $\mathbb R$.`, R`$\displaystyle\int f(x)\,\mathrm dx=e^x+2x^2+C$.`, R`Nguyên hàm $F(x)$ của $f(x)$ thỏa mãn $F(0)=3$ là $F(x)=e^x+x^2+2$.`, R`$\displaystyle\int_0^1 f(x)\,\mathrm dx=e+1$.`],
  [true, false, true, false],
  R`a) Đúng: $\left(e^x+x^2\right)'=e^x+2x=f(x)$. b) Sai: $\displaystyle\int2x\,\mathrm dx=x^2+C$ nên $\displaystyle\int f(x)\,\mathrm dx=e^x+x^2+C$. c) Đúng: $F(x)=e^x+x^2+C$, $F(0)=1+C=3\Rightarrow C=2$. d) Sai: $\displaystyle\int_0^1 f(x)\,\mathrm dx=\left(e^x+x^2\right)\Big|_0^1=(e+1)-(1+0)=e$ (sai lầm thường gặp là quên trừ $e^0=1$).`,
  { verify: '(()=>{const f=x=>Math.exp(x)+2*x,d=(G,x)=>(G(x+1e-5)-G(x-1e-5))/2e-5,ok=G=>[0.2,0.9,1.7].every(x=>Math.abs(d(G,x)-f(x))<1e-4),F=x=>Math.exp(x)+x*x,G=x=>F(x)+2;return [ok(F),ok(x=>Math.exp(x)+2*x*x),G(0)===3&&ok(G),Math.abs(F(1)-F(0)-(Math.E+1))<1e-9]})()' }));
T1.push(tf(R`Một ô tô đang chạy với vận tốc $15$ m/s thì người lái đạp phanh; từ thời điểm đó ô tô chuyển động chậm dần đều với vận tốc $v(t)=-5t+15$ (m/s), trong đó $t$ (giây) là thời gian kể từ lúc đạp phanh (hình bên). Xét tính đúng sai của các khẳng định sau:`,
  [R`Ô tô dừng hẳn sau $3$ giây kể từ lúc đạp phanh.`, R`Quãng đường ô tô đi được từ lúc đạp phanh đến khi dừng hẳn là $22{,}5$ m.`, R`Trong giây đầu tiên sau khi đạp phanh, ô tô đi được $15$ m.`, R`Trong giây cuối cùng trước khi dừng hẳn, ô tô đi được $2{,}5$ m.`],
  [true, true, false, true],
  R`a) Đúng: $v(t)=0\Leftrightarrow-5t+15=0\Leftrightarrow t=3$. b) Đúng: $s=\displaystyle\int_0^3(15-5t)\,\mathrm dt=\left(15t-\dfrac52t^2\right)\Big|_0^3=45-22{,}5=22{,}5$ (m). c) Sai: $\displaystyle\int_0^1(15-5t)\,\mathrm dt=15-2{,}5=12{,}5$ (m); con số $15$ m là tính như thể vận tốc giữ nguyên $15$ m/s. d) Đúng: giây cuối cùng là từ $t=2$ đến $t=3$: $\displaystyle\int_2^3(15-5t)\,\mathrm dt=(45-22{,}5)-(30-10)=2{,}5$ (m).`,
  { verify: '(()=>{const S=t=>15*t-2.5*t*t,n=(a,b)=>Math.abs(a-b)<1e-9;return [n(-5*3+15,0),n(S(3)-S(0),22.5),n(S(1)-S(0),15),n(S(3)-S(2),2.5)]})()', ...img('tb', 10) }));
T1.push(sa(R`Tính $\displaystyle\int_1^2\left(4x^3-2x\right)\mathrm dx$.`, ['12'],
  R`$\displaystyle\int_1^2\left(4x^3-2x\right)\mathrm dx=\left(x^4-x^2\right)\Big|_1^2=(16-4)-(1-1)=12$.`,
  { verify: '(()=>{const F=x=>x**4-x*x;return F(2)-F(1)})()' }));
T1.push(sa(R`Tính $\displaystyle\int_0^4|x-1|\,\mathrm dx$.`, ['5'],
  R`Trên $[0;1]$: $|x-1|=1-x$; trên $[1;4]$: $|x-1|=x-1$. Do đó $\displaystyle\int_0^4|x-1|\,\mathrm dx=\int_0^1(1-x)\,\mathrm dx+\int_1^4(x-1)\,\mathrm dx=\left(x-\dfrac{x^2}{2}\right)\Big|_0^1+\left(\dfrac{x^2}{2}-x\right)\Big|_1^4=\dfrac12+\dfrac92=5$.`,
  { verify: `(()=>{${INT}return Math.round(I(x=>Math.abs(x-1),0,4)*1e9)/1e9})()` }));
T1.push(sa(R`Tính diện tích hình phẳng giới hạn bởi đồ thị hai hàm số $y=x^2$ và $y=x+2$ (phần tô màu ở hình bên).`, ['4,5', '4.5'],
  R`Phương trình hoành độ giao điểm: $x^2=x+2\Leftrightarrow x^2-x-2=0\Leftrightarrow x=-1$ hoặc $x=2$. Trên $[-1;2]$ thì $x+2\ge x^2$, nên $S=\displaystyle\int_{-1}^2\left(x+2-x^2\right)\mathrm dx=\left(\dfrac{x^2}{2}+2x-\dfrac{x^3}{3}\right)\Big|_{-1}^2=\dfrac{10}{3}-\left(-\dfrac76\right)=\dfrac92=4{,}5$.`,
  { verify: '(()=>{const F=x=>x*x/2+2*x-x**3/3;return Math.round((F(2)-F(-1))*1e9)/1e9})()', ...img('tb', 13) }));
T1.push(sa(R`Một vật chuyển động có gia tốc $a(t)=6t+2$ (m/s²), trong đó $t$ (giây) là thời gian kể từ lúc vật bắt đầu được quan sát. Biết vận tốc ban đầu của vật là $2$ m/s. Vận tốc của vật sau $3$ giây là bao nhiêu mét/giây?`, ['35'],
  R`Vận tốc là một nguyên hàm của gia tốc: $v(t)=\displaystyle\int(6t+2)\,\mathrm dt=3t^2+2t+C$. Vì $v(0)=2$ nên $C=2$. Vậy $v(3)=27+6+2=35$ (m/s).`,
  { verify: '(()=>{const v=t=>3*t*t+2*t,C=2-v(0);return v(3)+C})()' }));

// ---------------- ĐỀ 2 — MỨC ĐỘ 2 ----------------
const T2 = [];
anti('kha1', (x) => sq(2 * x - 1), (x) => (4 / 3) * x ** 3 - 2 * x * x + x, [(x) => (2 * x - 1) ** 3 / 3, (x) => (4 / 3) * x ** 3 - 4 * x * x + x, (x) => 4 * x ** 3 - 2 * x * x + x]);
T2.push(mc(R`Họ các nguyên hàm của hàm số $f(x)=(2x-1)^2$ là`, R`$\dfrac43x^3-2x^2+x+C$`, [R`$\dfrac{(2x-1)^3}{3}+C$`, R`$\dfrac43x^3-4x^2+x+C$`, R`$4x^3-2x^2+x+C$`], 2,
  R`Khai triển $f(x)=4x^2-4x+1$, nên $\displaystyle\int f(x)\,\mathrm dx=\dfrac43x^3-2x^2+x+C$. Phương án $\dfrac{(2x-1)^3}{3}+C$ áp dụng công thức $\displaystyle\int x^2\,\mathrm dx$ cho cả biểu thức $2x-1$: đạo hàm của nó là $2(2x-1)^2\ne f(x)$; phương án $\dfrac43x^3-4x^2+x+C$ quên chia $2$ khi lấy nguyên hàm của $4x$; phương án $4x^3-2x^2+x+C$ quên chia $3$.`));
anti('kha2', (x) => 4 * sq(Math.sin(x / 2)), (x) => 2 * x - 2 * Math.sin(x), [(x) => 2 * x + 2 * Math.sin(x), (x) => (4 / 3) * Math.sin(x / 2) ** 3, (x) => 2 * x - 2 * Math.cos(x)]);
T2.push(mc(R`$\displaystyle\int4\sin^2\dfrac x2\,\mathrm dx$ bằng`, R`$2x-2\sin x+C$`, [R`$2x+2\sin x+C$`, R`$\dfrac43\sin^3\dfrac x2+C$`, R`$2x-2\cos x+C$`], 0,
  R`Hạ bậc: $4\sin^2\dfrac x2=2(1-\cos x)=2-2\cos x$. Do đó $\displaystyle\int4\sin^2\dfrac x2\,\mathrm dx=2x-2\sin x+C$. Phương án $2x+2\sin x+C$ sai dấu; phương án $\dfrac43\sin^3\dfrac x2+C$ áp dụng nhầm công thức lũy thừa; phương án $2x-2\cos x+C$ nhầm nguyên hàm của $\cos x$ là $\cos x$.`));
T2.push(mc(R`Cho hàm số $y=f(x)$ xác định trên khoảng $(0;+\infty)$, có $f'(x)=2x+\dfrac{1}{x^2}$ với mọi $x>0$ và $f(1)=1$. Giá trị của $f(2)$ bằng`, R`$4{,}5$`, [R`$3{,}5$`, R`$5{,}5$`, R`$2{,}5$`], 1,
  R`$f(x)=\displaystyle\int\left(2x+x^{-2}\right)\mathrm dx=x^2-\dfrac1x+C$. Từ $f(1)=1-1+C=1$ suy ra $C=1$, nên $f(2)=4-\dfrac12+1=4{,}5$. Phương án $3{,}5$ quên hằng số $C$ (hoặc nhầm $\displaystyle\int\dfrac{1}{x^2}\,\mathrm dx=\dfrac1x$); phương án $2{,}5$ sai dấu khi tìm $C$.`,
  { verify: '(()=>{const F=x=>x*x-1/x,C=1-F(1);return F(2)+C})()' }));
chk('kha4', near(simp((x) => 2 * Math.cos(x) - 1, 0, Math.PI / 2), 2 - Math.PI / 2, 1e-9));
T2.push(mc(R`Tích phân $\displaystyle\int_0^{\frac{\pi}{2}}(2\cos x-1)\,\mathrm dx$ bằng`, R`$2-\dfrac{\pi}{2}$`, [R`$-2-\dfrac{\pi}{2}$`, R`$2+\dfrac{\pi}{2}$`, R`$1-\dfrac{\pi}{2}$`], 3,
  R`$\displaystyle\int_0^{\frac{\pi}{2}}(2\cos x-1)\,\mathrm dx=(2\sin x-x)\Big|_0^{\frac{\pi}{2}}=\left(2-\dfrac{\pi}{2}\right)-0=2-\dfrac{\pi}{2}$. Phương án $-2-\dfrac{\pi}{2}$ nhầm nguyên hàm của $\cos x$ là $-\sin x$; phương án $2+\dfrac{\pi}{2}$ sai dấu số hạng $x$; phương án $1-\dfrac{\pi}{2}$ quên hệ số $2$.`));
chk('kha5', near(simp((x) => (x - 1) / Math.sqrt(x), 1, 4), 8 / 3, 1e-9));
T2.push(mc(R`Tích phân $\displaystyle\int_1^4\dfrac{x-1}{\sqrt x}\,\mathrm dx$ bằng`, R`$\dfrac83$`, [R`$\dfrac43$`, R`$\dfrac{20}{3}$`, R`$\dfrac{14}{3}$`], 0,
  R`$\dfrac{x-1}{\sqrt x}=x^{\frac12}-x^{-\frac12}$, nên $\displaystyle\int_1^4\dfrac{x-1}{\sqrt x}\,\mathrm dx=\left(\dfrac23x\sqrt x-2\sqrt x\right)\Big|_1^4=\left(\dfrac{16}{3}-4\right)-\left(\dfrac23-2\right)=\dfrac43+\dfrac43=\dfrac83$. Phương án $\dfrac43$ quên trừ giá trị tại cận dưới; phương án $\dfrac{20}{3}$ nhầm dấu thành $x^{\frac12}+x^{-\frac12}$; phương án $\dfrac{14}{3}$ bỏ mất số hạng $x^{-\frac12}$.`));
T2.push(mc(R`Cho hàm số $f(x)$ liên tục trên $\mathbb R$, $\displaystyle\int_0^5 f(x)\,\mathrm dx=7$ và $\displaystyle\int_3^5 f(x)\,\mathrm dx=2$. Giá trị của $\displaystyle\int_0^3\left[f(x)+2x\right]\mathrm dx$ bằng`, '$14$', ['$11$', '$18$', '$16$'], 2,
  R`$\displaystyle\int_0^3 f(x)\,\mathrm dx=\int_0^5 f(x)\,\mathrm dx-\int_3^5 f(x)\,\mathrm dx=7-2=5$ và $\displaystyle\int_0^3 2x\,\mathrm dx=x^2\Big|_0^3=9$. Vậy kết quả là $5+9=14$. Phương án $11$ tính nhầm $\displaystyle\int_0^3 2x\,\mathrm dx=6$; phương án $18$ cộng $7+2$ thay vì trừ; phương án $16$ dùng nhầm $\displaystyle\int_0^5 f(x)\,\mathrm dx$.`,
  { verify: '(7-2)+(3*3-0)' }));
chk('kha7', near(simp((x) => Math.abs(4 * x - 2 * x * x), 0, 2), 8 / 3, 1e-9) && near(Math.abs(simp((x) => 4 * x - 2 * x * x, 0, 4)), 32 / 3, 1e-6));
T2.push(mc(R`Diện tích hình phẳng giới hạn bởi hai parabol $y=x^2$ và $y=4x-x^2$ (phần tô màu ở hình bên) bằng`, R`$\dfrac83$`, [R`$\dfrac{16}{3}$`, R`$\dfrac{32}{3}$`, '$8$'], 1,
  R`Hoành độ giao điểm: $x^2=4x-x^2\Leftrightarrow2x^2-4x=0\Leftrightarrow x=0$ hoặc $x=2$. Trên $[0;2]$ thì $4x-x^2\ge x^2$, nên $S=\displaystyle\int_0^2\left(4x-2x^2\right)\mathrm dx=\left(2x^2-\dfrac23x^3\right)\Big|_0^2=8-\dfrac{16}{3}=\dfrac83$. Phương án $\dfrac{16}{3}$ chỉ tính $\displaystyle\int_0^2\left(4x-x^2\right)\mathrm dx$ (quên trừ $x^2$); phương án $\dfrac{32}{3}$ lấy nhầm cận $0$ và $4$ (nghiệm của $4x-x^2=0$); phương án $8$ chỉ tính $\displaystyle\int_0^2 4x\,\mathrm dx$.`,
  img('kha', 7)));
chk('kha8', near(Math.PI * simp((x) => sq(3 * x - x * x), 0, 3), (81 * Math.PI) / 10, 1e-9) && near(Math.PI * simp((x) => 3 * x - x * x, 0, 3), 4.5 * Math.PI, 1e-9));
T2.push(mc(R`Thể tích khối tròn xoay sinh ra khi quay hình phẳng giới hạn bởi đồ thị hàm số $y=3x-x^2$ và trục hoành quanh trục $Ox$ (hình bên) bằng`, R`$\dfrac{81\pi}{10}$`, [R`$\dfrac{9\pi}{2}$`, R`$\dfrac{81}{10}$`, R`$\dfrac{81\pi}{5}$`], 3,
  R`Đồ thị cắt trục hoành tại $x=0$, $x=3$. $V=\pi\displaystyle\int_0^3\left(3x-x^2\right)^2\mathrm dx=\pi\int_0^3\left(9x^2-6x^3+x^4\right)\mathrm dx=\pi\left(3x^3-\dfrac32x^4+\dfrac{x^5}{5}\right)\Big|_0^3=\pi\left(81-\dfrac{243}{2}+\dfrac{243}{5}\right)=\dfrac{81\pi}{10}$. Phương án $\dfrac{9\pi}{2}$ quên bình phương (tính $\pi\displaystyle\int_0^3\left(3x-x^2\right)\mathrm dx$); phương án $\dfrac{81}{10}$ quên thừa số $\pi$; phương án $\dfrac{81\pi}{5}$ nhân đôi vì tính thêm phần đối xứng phía dưới trục hoành.`,
  img('kha', 8)));
T2.push(tf(R`Cho hàm số $f(x)=x^2-2x$ có đồ thị như hình bên. Xét tính đúng sai của các khẳng định sau:`,
  [R`$\displaystyle\int_0^2 f(x)\,\mathrm dx=-\dfrac43$.`, R`Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=f(x)$, trục hoành và hai đường thẳng $x=0$, $x=2$ bằng $-\dfrac43$.`, R`$\displaystyle\int_0^3 f(x)\,\mathrm dx=\dfrac83$.`, R`Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=f(x)$, trục hoành và hai đường thẳng $x=0$, $x=3$ bằng $\dfrac83$.`],
  [true, false, false, true],
  R`Một nguyên hàm của $f$ là $F(x)=\dfrac{x^3}{3}-x^2$; $F(0)=0$, $F(2)=-\dfrac43$, $F(3)=0$. a) Đúng: $\displaystyle\int_0^2 f(x)\,\mathrm dx=F(2)-F(0)=-\dfrac43$. b) Sai: diện tích luôn dương; trên $[0;2]$ thì $f(x)\le0$ nên $S=\displaystyle\int_0^2|f(x)|\,\mathrm dx=\dfrac43$. c) Sai: $\displaystyle\int_0^3 f(x)\,\mathrm dx=F(3)-F(0)=0$ (phần dưới và phần trên trục hoành bù trừ nhau). d) Đúng: $S=\displaystyle\int_0^2\left(2x-x^2\right)\mathrm dx+\int_2^3\left(x^2-2x\right)\mathrm dx=\dfrac43+\left[F(3)-F(2)\right]=\dfrac43+\dfrac43=\dfrac83$.`,
  { verify: '(()=>{const F=x=>x**3/3-x*x,n=(a,b)=>Math.abs(a-b)<1e-9,A2=Math.abs(F(2)-F(0)),A3=A2+Math.abs(F(3)-F(2));return [n(F(2)-F(0),-4/3),n(A2,-4/3),n(F(3)-F(0),8/3),n(A3,8/3)]})()', ...img('kha', 9) }));
T2.push(tf(R`Một chất điểm chuyển động thẳng với vận tốc $v(t)=t^2-4t+3$ (m/s), trong đó $t$ (giây) là thời gian, $0\le t\le4$. Xét tính đúng sai của các khẳng định sau:`,
  [R`Vận tốc của chất điểm bằng $0$ tại các thời điểm $t=1$ và $t=3$.`, R`Độ dịch chuyển của chất điểm trong khoảng thời gian $0\le t\le4$ bằng $\dfrac43$ m.`, R`Trong khoảng thời gian $1<t<3$, chất điểm chuyển động theo chiều dương.`, R`Tổng quãng đường chất điểm đi được trong khoảng thời gian $0\le t\le4$ bằng $4$ m.`],
  [true, true, false, true],
  R`Đặt $S(t)=\dfrac{t^3}{3}-2t^2+3t$ (một nguyên hàm của $v$): $S(0)=0$, $S(1)=\dfrac43$, $S(3)=0$, $S(4)=\dfrac43$. a) Đúng: $t^2-4t+3=0\Leftrightarrow t=1$ hoặc $t=3$. b) Đúng: độ dịch chuyển $\displaystyle\int_0^4 v(t)\,\mathrm dt=S(4)-S(0)=\dfrac43$ (m). c) Sai: với $1<t<3$ thì $v(t)=(t-1)(t-3)<0$, chất điểm chuyển động theo chiều âm. d) Đúng: quãng đường $\displaystyle\int_0^4|v(t)|\,\mathrm dt=\left[S(1)-S(0)\right]+\left[S(1)-S(3)\right]+\left[S(4)-S(3)\right]=\dfrac43+\dfrac43+\dfrac43=4$ (m).`,
  { verify: `(()=>{${INT}const v=t=>t*t-4*t+3,n=(a,b,e=1e-9)=>Math.abs(a-b)<e;return [v(1)===0&&v(3)===0,n(I(v,0,4),4/3),[1.2,2,2.8].every(t=>v(t)>0),n(I(t=>Math.abs(v(t)),0,4),4,1e-6)]})()` }));
T2.push(sa(R`Tính $\displaystyle\int_0^2|2x-3|\,\mathrm dx$.`, ['2,5', '2.5'],
  R`$2x-3\le0\Leftrightarrow x\le\dfrac32$. Do đó $\displaystyle\int_0^2|2x-3|\,\mathrm dx=\int_0^{\frac32}(3-2x)\,\mathrm dx+\int_{\frac32}^2(2x-3)\,\mathrm dx=\left(3x-x^2\right)\Big|_0^{\frac32}+\left(x^2-3x\right)\Big|_{\frac32}^2=\dfrac94+\dfrac14=2{,}5$.`,
  { verify: `(()=>{${INT}return Math.round(I(x=>Math.abs(2*x-3),0,2)*1e9)/1e9})()` }));
T2.push(sa(R`Cho hàm số $y=f(x)$ có đồ thị $(C)$. Biết rằng tiếp tuyến của $(C)$ tại mỗi điểm $M\left(x;f(x)\right)$ có hệ số góc $k=3x^2-2x$ và $(C)$ đi qua điểm $A(1;2)$. Tính $f(2)$.`, ['6'],
  R`Hệ số góc tiếp tuyến tại $M$ là $f'(x)$, nên $f'(x)=3x^2-2x$ và $f(x)=x^3-x^2+C$. Vì $(C)$ đi qua $A(1;2)$: $f(1)=1-1+C=2\Rightarrow C=2$. Vậy $f(2)=8-4+2=6$.`,
  { verify: '(()=>{const F=x=>x**3-x*x,C=2-F(1);return F(2)+C})()' }));
T2.push(sa(R`Tính diện tích hình phẳng giới hạn bởi parabol $y=x^2-4x+3$ và đường thẳng $y=x-1$ (phần tô màu ở hình bên).`, ['4,5', '4.5'],
  R`Hoành độ giao điểm: $x^2-4x+3=x-1\Leftrightarrow x^2-5x+4=0\Leftrightarrow x=1$ hoặc $x=4$. Trên $[1;4]$ đường thẳng nằm trên parabol, nên $S=\displaystyle\int_1^4\left(-x^2+5x-4\right)\mathrm dx=\left(-\dfrac{x^3}{3}+\dfrac52x^2-4x\right)\Big|_1^4=\dfrac83-\left(-\dfrac{11}{6}\right)=\dfrac92=4{,}5$.`,
  { verify: '(()=>{const F=x=>-(x**3)/3+2.5*x*x-4*x;return Math.round((F(4)-F(1))*1e9)/1e9})()', ...img('kha', 13) }));
T2.push(sa(R`Giá trị trung bình của hàm số liên tục $f(x)$ trên đoạn $[a;b]$ được định nghĩa là $\dfrac{1}{b-a}\displaystyle\int_a^b f(x)\,\mathrm dx$. Giả sử nhiệt độ (tính bằng $^\circ\mathrm C$) tại thời điểm $t$ giờ trong khoảng từ $8$ giờ sáng đến $14$ giờ ở một địa phương vào một ngày được mô hình hóa bởi hàm số $T(t)=18+0{,}1(t-8)^2$, $8\le t\le14$. Tìm nhiệt độ trung bình (đơn vị: $^\circ\mathrm C$) trong khoảng thời gian đó.`, ['19,2', '19.2'],
  R`$\overline T=\dfrac{1}{14-8}\displaystyle\int_8^{14}\left[18+0{,}1(t-8)^2\right]\mathrm dt=\dfrac16\left[18t+\dfrac{0{,}1(t-8)^3}{3}\right]\Big|_8^{14}=\dfrac16\left(108+\dfrac{21{,}6}{3}\right)=\dfrac{115{,}2}{6}=19{,}2$ ($^\circ\mathrm C$). (Có thể khai triển $(t-8)^2=t^2-16t+64$ rồi lấy nguyên hàm từng số hạng, cho cùng kết quả.)`,
  { verify: `(()=>{${INT}return Math.round(I(t=>18+0.1*(t-8)**2,8,14)/6*1e9)/1e9})()` }));

// ---------------- ĐỀ 3 — MỨC ĐỘ 3 ----------------
const T3 = [];
anti('gioi1', (x) => 6 ** x, (x) => 6 ** x / Math.log(6), [(x) => 6 ** x * Math.log(6), (x) => (2 ** x * 3 ** x) / (Math.log(2) * Math.log(3)), (x) => 6 ** (x + 1) / (x + 1)]);
T3.push(mc(R`Họ các nguyên hàm của hàm số $f(x)=2^x\cdot3^x$ là`, R`$\dfrac{6^x}{\ln6}+C$`, [R`$6^x\ln6+C$`, R`$\dfrac{2^x\cdot3^x}{\ln2\cdot\ln3}+C$`, R`$\dfrac{6^{x+1}}{x+1}+C$`], 3,
  R`$2^x\cdot3^x=6^x$, nên $\displaystyle\int2^x\cdot3^x\,\mathrm dx=\int6^x\,\mathrm dx=\dfrac{6^x}{\ln6}+C$. Phương án $6^x\ln6+C$ là đạo hàm của $6^x$; phương án $\dfrac{2^x\cdot3^x}{\ln2\cdot\ln3}+C$ lấy nguyên hàm từng thừa số rồi nhân lại (nguyên hàm của tích không bằng tích các nguyên hàm); phương án $\dfrac{6^{x+1}}{x+1}+C$ áp dụng nhầm công thức của hàm lũy thừa.`));
anti('gioi2', (x) => sq(Math.sin(x) + Math.cos(x)), (x) => x - 0.5 * Math.cos(2 * x), [(x) => x + 0.5 * Math.cos(2 * x), (x) => x - Math.cos(2 * x), (x) => (Math.sin(x) + Math.cos(x)) ** 3 / 3]);
T3.push(mc(R`$\displaystyle\int(\sin x+\cos x)^2\,\mathrm dx$ bằng`, R`$x-\dfrac12\cos2x+C$`, [R`$x+\dfrac12\cos2x+C$`, R`$x-\cos2x+C$`, R`$\dfrac{(\sin x+\cos x)^3}{3}+C$`], 2,
  R`$(\sin x+\cos x)^2=1+2\sin x\cos x=1+\sin2x$. Vì $\left(-\dfrac12\cos2x\right)'=\dfrac12\cdot2\sin2x=\sin2x$ nên $\displaystyle\int(1+\sin2x)\,\mathrm dx=x-\dfrac12\cos2x+C$. Phương án $x+\dfrac12\cos2x+C$ sai dấu; phương án $x-\cos2x+C$ quên hệ số $\dfrac12$ (đạo hàm của nó là $1+2\sin2x$); phương án $\dfrac{(\sin x+\cos x)^3}{3}+C$ áp dụng nhầm công thức lũy thừa cho cả biểu thức.`));
T3.push(mc(R`Cho hàm số $f(x)$ liên tục trên $[1;2]$ và $\displaystyle\int_1^2\left[3f(x)-2x\right]\mathrm dx=6$. Giá trị của $\displaystyle\int_1^2 f(x)\,\mathrm dx$ bằng`, '$3$', ['$1$', '$4$', '$9$'], 0,
  R`$\displaystyle\int_1^2 2x\,\mathrm dx=x^2\Big|_1^2=3$. Từ giả thiết: $3\displaystyle\int_1^2 f(x)\,\mathrm dx-3=6\Rightarrow\int_1^2 f(x)\,\mathrm dx=3$. Phương án $1$ sai dấu khi chuyển vế ($3I+3=6$); phương án $4$ tính nhầm $\displaystyle\int_1^2 2x\,\mathrm dx=6$; phương án $9$ quên chia cho $3$.`,
  { verify: '(()=>{const J=2*2-1*1;return (6+J)/3})()' }));
chk('gioi4', near(simp((x) => Math.abs(x ** 3 - x), -1, 1), 0.5, 1e-9) && near(simp((x) => x ** 3 - x, -1, 1), 0, 1e-9) && near(simp((x) => x - x ** 3, 0, 1), 0.25, 1e-9));
T3.push(mc(R`Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=x^3-x$ và trục hoành (phần tô màu ở hình bên) bằng`, R`$\dfrac12$`, ['$0$', R`$\dfrac14$`, R`$\dfrac32$`], 1,
  R`$x^3-x=0\Leftrightarrow x\in\{-1;0;1\}$. Trên $[-1;0]$ thì $x^3-x\ge0$, trên $[0;1]$ thì $x^3-x\le0$. $S=\displaystyle\int_{-1}^0\left(x^3-x\right)\mathrm dx+\int_0^1\left(x-x^3\right)\mathrm dx=\dfrac14+\dfrac14=\dfrac12$. Phương án $0$ tính $\displaystyle\int_{-1}^1\left(x^3-x\right)\mathrm dx$ mà quên dấu giá trị tuyệt đối (hai phần bù trừ nhau); phương án $\dfrac14$ chỉ tính một phần; phương án $\dfrac32$ lấy nhầm nguyên hàm của $x$ là $x^2$.`,
  img('gioi', 4)));
chk('gioi5', near(simp((x) => Math.exp(x) + x, 0, 1), Math.E - 0.5, 1e-9));
T3.push(mc(R`Diện tích hình phẳng giới hạn bởi đồ thị các hàm số $y=e^x$, $y=-x$ và hai đường thẳng $x=0$, $x=1$ (phần tô màu ở hình bên) bằng`, R`$e-\dfrac12$`, [R`$e-\dfrac32$`, R`$e+\dfrac12$`, R`$e-1$`], 2,
  R`Trên $[0;1]$ thì $e^x>0\ge-x$, nên $S=\displaystyle\int_0^1\left(e^x+x\right)\mathrm dx=\left(e^x+\dfrac{x^2}{2}\right)\Big|_0^1=\left(e+\dfrac12\right)-1=e-\dfrac12$. Phương án $e-\dfrac32$ sai dấu, tính $\displaystyle\int_0^1\left(e^x-x\right)\mathrm dx$; phương án $e+\dfrac12$ quên trừ $e^0=1$; phương án $e-1$ bỏ qua đường $y=-x$.`,
  img('gioi', 5)));
chk('gioi6', near(Math.PI * simp((x) => 25 - x * x, 3, 5), (52 * Math.PI) / 3, 1e-9) && near(Math.PI * simp((x) => 25 - x * x, 0, 2), (142 * Math.PI) / 3, 1e-9));
T3.push(mc(R`Khối chỏm cầu được sinh ra khi quay quanh trục $Ox$ hình phẳng giới hạn bởi cung tròn $y=\sqrt{25-x^2}$, trục hoành và hai đường thẳng $x=3$, $x=5$ (phần tô màu ở hình bên). Thể tích của khối chỏm cầu đó bằng`, R`$\dfrac{52\pi}{3}$`, [R`$\dfrac{142\pi}{3}$`, R`$\dfrac{52}{3}$`, R`$12\pi$`], 3,
  R`$V=\pi\displaystyle\int_3^5\left(\sqrt{25-x^2}\right)^2\mathrm dx=\pi\int_3^5\left(25-x^2\right)\mathrm dx=\pi\left(25x-\dfrac{x^3}{3}\right)\Big|_3^5=\pi\left(\dfrac{250}{3}-66\right)=\dfrac{52\pi}{3}$. Phương án $\dfrac{142\pi}{3}$ lấy nhầm cận từ $0$ đến $2$ (chiều cao chỏm $h=2$); phương án $\dfrac{52}{3}$ quên thừa số $\pi$; phương án $12\pi$ dùng sai công thức $\pi h^2(R-h)$.`,
  img('gioi', 6)));
chk('gioi7', near(simp((x) => 4 - x * x, 0, 2), 16 / 3, 1e-9) && near(simp((x) => Math.sqrt(4 - x * x), 0, 2), Math.PI, 1e-5));
T3.push(mc(R`Một vật thể nằm giữa hai mặt phẳng vuông góc với trục $Ox$ tại $x=0$ và $x=2$. Cắt vật thể bởi mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x$ ($0\le x\le2$) thì được mặt cắt là một hình vuông có cạnh bằng $\sqrt{4-x^2}$. Thể tích của vật thể đó bằng`, R`$\dfrac{16}{3}$`, [R`$\dfrac{16\pi}{3}$`, '$8$', R`$\pi$`], 0,
  R`Diện tích mặt cắt: $S(x)=\left(\sqrt{4-x^2}\right)^2=4-x^2$. Thể tích $V=\displaystyle\int_0^2 S(x)\,\mathrm dx=\left(4x-\dfrac{x^3}{3}\right)\Big|_0^2=8-\dfrac83=\dfrac{16}{3}$. Phương án $\dfrac{16\pi}{3}$ nhầm sang công thức khối tròn xoay (mặt cắt là hình vuông chứ không phải hình tròn); phương án $8$ quên số hạng $x^2$; phương án $\pi$ quên bình phương cạnh hình vuông (tính $\displaystyle\int_0^2\sqrt{4-x^2}\,\mathrm dx$, là diện tích một phần tư hình tròn bán kính $2$).`));
T3.push(mc(R`Hàm cầu và hàm cung của một loại sản phẩm được mô hình hóa bởi $p=10-0{,}2x$ và $p=0{,}3x+5$, trong đó $x$ là số đơn vị sản phẩm và $p$ là giá (nghìn đồng). Giao điểm $E(x_0;p_0)$ của hai đồ thị là điểm cân bằng. Thặng dư tiêu dùng là diện tích hình giới hạn bởi đồ thị hàm cầu, đường thẳng $p=p_0$ và trục tung (phần màu xanh ở hình bên). Thặng dư tiêu dùng của sản phẩm này bằng`, '$10$', ['$15$', '$25$', '$20$'], 1,
  R`Điểm cân bằng: $10-0{,}2x=0{,}3x+5\Leftrightarrow x_0=10$, $p_0=8$. Thặng dư tiêu dùng $=\displaystyle\int_0^{10}\left[(10-0{,}2x)-8\right]\mathrm dx=\left(2x-0{,}1x^2\right)\Big|_0^{10}=20-10=10$. Phương án $15$ là thặng dư sản xuất $\displaystyle\int_0^{10}\left[8-(0{,}3x+5)\right]\mathrm dx$ (phần màu hồng); phương án $25$ là tổng hai phần; phương án $20$ quên số hạng $0{,}2x$.`,
  { verify: '(()=>{const x0=(10-5)/(0.2+0.3),p0=10-0.2*x0,F=x=>(10-p0)*x-0.1*x*x;return Math.round((F(x0)-F(0))*1e9)/1e9})()', ...img('gioi', 8) }));
chk('gioi8', near(simp((x) => 8 - (0.3 * x + 5), 0, 10), 15, 1e-9));
T3.push(tf(R`Cho hàm số $f(x)=x^3-3x^2+2x$ có đồ thị như hình bên. Xét tính đúng sai của các khẳng định sau:`,
  [R`$f(x)\ge0$ với mọi $x\in[0;1]$.`, R`$\displaystyle\int_0^2 f(x)\,\mathrm dx=\dfrac12$.`, R`Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=f(x)$ và trục hoành bằng $0$.`, R`Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y=f(x)$, trục hoành và hai đường thẳng $x=0$, $x=3$ bằng $\dfrac{11}{4}$.`],
  [true, false, false, true],
  R`$f(x)=x(x-1)(x-2)$; một nguyên hàm là $F(x)=\dfrac{x^4}{4}-x^3+x^2$ với $F(0)=0$, $F(1)=\dfrac14$, $F(2)=0$, $F(3)=\dfrac94$. a) Đúng: với $0\le x\le1$ thì $x\ge0$, $x-1\le0$, $x-2<0$ nên tích $\ge0$. b) Sai: $\displaystyle\int_0^2 f(x)\,\mathrm dx=F(2)-F(0)=0$. c) Sai: đồ thị cắt trục hoành tại $x=0,1,2$; diện tích $S=\left[F(1)-F(0)\right]+\left[F(1)-F(2)\right]=\dfrac14+\dfrac14=\dfrac12$ (diện tích không thể bằng $0$; giá trị $0$ là của tích phân, do hai phần bù trừ nhau). d) Đúng: thêm phần trên $[2;3]$ (ở đó $f(x)\ge0$): $F(3)-F(2)=\dfrac94$, nên $S=\dfrac12+\dfrac94=\dfrac{11}{4}$.`,
  { verify: `(()=>{${INT}const f=x=>x**3-3*x*x+2*x,n=(a,b,e=1e-6)=>Math.abs(a-b)<e;let ok=true;for(let i=0;i<=1000;i++)if(f(i/1000)<-1e-12)ok=false;return [ok,n(I(f,0,2),1/2),n(I(x=>Math.abs(f(x)),0,2),0),n(I(x=>Math.abs(f(x)),0,3),11/4)]})()`, ...img('gioi', 9) }));
T3.push(tf(R`Lòng của một chiếc bát có dạng khối tròn xoay sinh ra khi quay quanh trục $Ox$ hình phẳng giới hạn bởi đồ thị hàm số $y=\sqrt{10x}$, trục hoành và đường thẳng $x=10$ (đơn vị trên các trục là centimét; trục $Ox$ là trục của bát, gốc $O$ ở đáy lòng bát, hình bên). Xét tính đúng sai của các khẳng định sau:`,
  [R`Miệng bát là hình tròn có bán kính $10$ cm.`, R`Mặt cắt của lòng bát bởi mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x$ ($0\le x\le10$) có diện tích $S(x)=10\pi x$ (cm²).`, R`Thể tích lòng bát bằng $1000\pi$ cm³.`, R`Khi đổ nước vào bát đến độ sâu $5$ cm (tính từ đáy lòng bát) thì thể tích nước bằng một nửa thể tích lòng bát.`],
  [true, true, false, false],
  R`a) Đúng: miệng bát ứng với $x=10$, bán kính $\sqrt{10\cdot10}=10$ (cm). b) Đúng: mặt cắt là hình tròn bán kính $\sqrt{10x}$, diện tích $\pi\left(\sqrt{10x}\right)^2=10\pi x$. c) Sai: $V=\displaystyle\int_0^{10}10\pi x\,\mathrm dx=5\pi x^2\Big|_0^{10}=500\pi$ (cm³). d) Sai: nước sâu $5$ cm có thể tích $\displaystyle\int_0^5 10\pi x\,\mathrm dx=125\pi=\dfrac14\cdot500\pi$, chỉ bằng một phần tư thể tích lòng bát (vì lòng bát phình rộng dần lên phía miệng).`,
  { verify: `(()=>{${INT}const S=x=>Math.PI*10*x,n=(a,b,e=1e-6)=>Math.abs(a-b)<e,V=I(S,0,10);return [n(Math.sqrt(100),10),[1,4,7].every(x=>n(Math.PI*Math.sqrt(10*x)**2,10*Math.PI*x)),n(V,1000*Math.PI),n(I(S,0,5),V/2)]})()`, ...img('gioi', 10) }));
T3.push(sa(R`Một quả bóng được ném thẳng đứng lên trên từ độ cao $2$ m so với mặt đất với vận tốc $v(t)=24{,}5-9{,}8t$ (m/s), trong đó $t$ (giây) là thời gian kể từ lúc ném. Độ cao lớn nhất của quả bóng so với mặt đất là bao nhiêu mét (làm tròn đến hàng phần mười)?`, ['32,6', '32.6'],
  R`Độ cao $h(t)=2+\displaystyle\int_0^t(24{,}5-9{,}8s)\,\mathrm ds=2+24{,}5t-4{,}9t^2$. Quả bóng lên cao nhất khi $v(t)=0\Leftrightarrow t=2{,}5$ (trước đó $v>0$, sau đó $v<0$). Khi đó $h(2{,}5)=2+61{,}25-30{,}625=32{,}625\approx32{,}6$ (m).`,
  { verify: '(()=>{let m=0;for(let i=0;i<=5000;i++){const t=i/1000;m=Math.max(m,2+24.5*t-4.9*t*t)}return Math.round(m*10)/10})()' }));
T3.push(sa(R`Tính $\displaystyle\int_0^3\left|x^2-3x+2\right|\mathrm dx$ (làm tròn đến hàng phần trăm).`, ['1,83', '1.83'],
  R`$x^2-3x+2=(x-1)(x-2)$: không âm trên $[0;1]$ và $[2;3]$, không dương trên $[1;2]$. Với $F(x)=\dfrac{x^3}{3}-\dfrac32x^2+2x$: $F(0)=0$, $F(1)=\dfrac56$, $F(2)=\dfrac23$, $F(3)=\dfrac32$. Tích phân bằng $\left[F(1)-F(0)\right]+\left[F(1)-F(2)\right]+\left[F(3)-F(2)\right]=\dfrac56+\dfrac16+\dfrac56=\dfrac{11}{6}\approx1{,}83$.`,
  { verify: `(()=>{${INT}return Math.round(I(x=>Math.abs(x*x-3*x+2),0,3)*100)/100})()` }));
T3.push(sa(R`Tính thể tích khối tròn xoay sinh ra khi quay quanh trục $Ox$ hình phẳng giới hạn bởi đồ thị hai hàm số $y=\sqrt x$ và $y=x$ (phần tô màu ở hình bên), làm tròn kết quả đến hàng phần trăm.`, ['0,52', '0.52'],
  R`Hoành độ giao điểm: $\sqrt x=x\Leftrightarrow x=0$ hoặc $x=1$; trên $[0;1]$ thì $\sqrt x\ge x\ge0$. Khối cần tìm là khối sinh bởi hình phẳng dưới $y=\sqrt x$ trừ đi khối sinh bởi hình phẳng dưới $y=x$ (khối nón): $V=\pi\displaystyle\int_0^1x\,\mathrm dx-\pi\int_0^1x^2\,\mathrm dx=\dfrac\pi2-\dfrac\pi3=\dfrac\pi6\approx0{,}52$. Lưu ý: không được tính $\pi\displaystyle\int_0^1\left(\sqrt x-x\right)^2\mathrm dx$.`,
  { verify: `(()=>{${INT}return Math.round(Math.PI*I(x=>x-x*x,0,1)*100)/100})()`, ...img('gioi', 13) }));
T3.push(sa(R`Một bể đang chứa $200$ lít nước. Người ta mở van xả, nước chảy ra khỏi bể với tốc độ $r(t)=10-0{,}5t$ (lít/phút), trong đó $t$ (phút) là thời gian kể từ lúc mở van, $0\le t\le20$. Sau bao nhiêu phút kể từ lúc mở van thì trong bể còn lại $116$ lít nước?`, ['12'],
  R`Lượng nước chảy ra sau $t$ phút: $\displaystyle\int_0^t(10-0{,}5s)\,\mathrm ds=10t-0{,}25t^2$. Cần $10t-0{,}25t^2=200-116=84\Leftrightarrow t^2-40t+336=0\Leftrightarrow t=12$ hoặc $t=28$. Vì $0\le t\le20$ nên $t=12$ phút.`,
  { verify: '(()=>{const r=[];for(let i=0;i<=2000;i++){const t=i/100;if(Math.abs(200-(10*t-0.25*t*t)-116)<1e-9)r.push(t)}return r.length===1?r[0]:NaN})()' }));

// ---------------- GHI FILE ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const PTS = { mcq: 0.5, tf: 2, short: 0.5 };
const topic = 'Nguyên hàm và tích phân', num = { tb: 1, kha: 2, gioi: 3 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản): nguyên hàm của hàm lũy thừa, lượng giác, mũ; nguyên hàm thỏa mãn điều kiện cho trước; tính tích phân, tính chất của tích phân, tích phân chứa dấu giá trị tuyệt đối; diện tích hình phẳng, thể tích khối tròn xoay; quãng đường ô tô khi phanh, vận tốc từ gia tốc.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng): nguyên hàm cần khai triển hoặc hạ bậc, tìm hàm số biết đạo hàm và hệ số góc tiếp tuyến, tích phân hàm căn và lượng giác, tính chất cộng cận; diện tích giữa hai đồ thị, phân biệt tích phân với diện tích, thể tích khối tròn xoay; độ dịch chuyển và quãng đường, nhiệt độ trung bình.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao): nguyên hàm hàm mũ và lượng giác cần biến đổi, tích phân hàm ẩn, diện tích hình phẳng nhiều phần, thể tích vật thể theo mặt cắt, khối chỏm cầu, khối tròn xoay giữa hai đồ thị, lòng bát dạng parabol; thặng dư tiêu dùng, độ cao lớn nhất, xả nước khỏi bể.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  for (const q of qs) q.points = PTS[q.kind];
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 12, topic, exams: [{ slug: `toan12-nguyen-ham-tich-phan-${lv}-01`, title: `${topic} — Đề ${num[lv]}`, level: lv, sort_order: 1, time_limit_min: 45, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `nguyen-ham-tich-phan-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`toán 12 ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
