#!/usr/bin/env node
// Sinh 20 đề cho Toán 11 · Bài 17. Hàm số liên tục (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-11/theo-bai/sinh-de/bai-17.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-11/theo-bai/hinh/bai-17/. Các khuôn được xuất ra (T17) để đề ôn tập chương V dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { idxVerify, R, pick, int, intNZ, rnd, TF, dn, dot, comma, par, sgn, Q, fr, isInt, poly, Lx, place, numQ, axes, build } from './chung-chuong-5.mjs';

const CASES = (a, ca, b, cb, name = 'f(x)') => R`${name} = \begin{cases} ${a} & \text{nếu } ${ca} \\ ${b} & \text{nếu } ${cb} \end{cases}`;
const SYM = (fjs, a) => `((f,a)=>{const h=1e-4;return (f(a+h)+f(a-h))/2;})(${fjs},${a})`;
const lin = (x0) => poly([[1, 'x'], [-x0, '']]); // x − x0
const ONE = (c) => (c === 1 ? '' : c === -1 ? '-' : `${c}`);

// Đồ thị gồm các đoạn, chấm đặc/chấm rỗng, đường gióng
function graphFig(F, { xr, yr, segs, filled = [], open = [], guides = [], lab, W = 440, H = 340 }) {
  const A = axes({ W, H, xr, yr });
  let g = A.g;
  for (const [fn, a, b] of segs) g += A.curve(fn, a, b);
  for (const [x, y] of guides) g += A.dash(x, 0, x, y) + A.dash(0, y, x, y);
  for (const [x, y] of open) g += A.dotO(x, y);
  for (const [x, y] of filled) g += A.dotF(x, y);
  const L = findLab({ xr, yr, segs, guides, W, H });
  if (L) g += `<text x="${L[0]}" y="${L[1]}" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" font-style="italic" font-size="16">y = f(x)</text>`;
  F.write(g + A.end);
}
// Tìm chỗ đặt nhãn "y = f(x)" (toạ độ điểm ảnh): trong khung, không chạm trục, nhãn số, đường gióng và đồ thị; gần đồ thị, nửa phải hình
function findLab({ xr, yr, segs, guides = [], W = 440, H = 340, pad = 32 }) {
  const A = axes({ W, H, xr, yr }), bw = 58, x0p = A.sx(Math.max(0, xr[0])), y0p = A.sy(Math.max(0, yr[0]));
  const pts = [];
  for (const [fn, a, b] of segs) for (let i = 0; i <= 200; i++) { const x = a + ((b - a) * i) / 200; pts.push([A.sx(x), A.sy(fn(x))]); }
  for (const [x, y] of guides) for (let i = 0; i <= 50; i++) { pts.push([A.sx(x), A.sy((y * i) / 50)]); pts.push([A.sx((x * i) / 50), A.sy(y)]); }
  let best = null;
  for (let px = W - pad - bw; px >= W / 2; px -= 6) for (let py = pad + 16; py <= H - pad - 4; py += 4) {
    const box = [px - 4, py - 17, px + bw + 4, py + 7];
    if (box[1] < y0p + 24 && box[3] > y0p - 6) continue; // trục Ox và nhãn số bên dưới
    if (box[0] < x0p + 8 && box[2] > x0p - 28) continue; // trục Oy và nhãn số bên trái
    if (pts.some(([u, v]) => u > box[0] - 6 && u < box[2] + 6 && v > box[1] - 6 && v < box[3] + 6)) continue;
    const near = Math.min(...pts.filter(([u]) => Math.abs(u - (px + bw / 2)) < bw).map(([, v]) => Math.abs(v - (py - 5))));
    const sc = near + (W - pad - bw - px) * 0.3;
    if (!best || sc < best[2]) best = [px, py, sc];
  }
  return best && best[2] < 120 ? [best[0], best[1]] : null;
}

export const T17 = [];
// 1. Giới hạn của hàm đa thức tại một điểm nhờ tính liên tục (NB, bấm máy được)
T17[0] = (n, idx) => {
  const x0 = intNZ(-3, 3), a = pick([1, -1, 2, -2]), b = intNZ(-6, 6), c = intNZ(-9, 9);
  const f = (x) => a * x ** 3 + b * x + c, C = f(x0);
  const q = numQ(C, [f(-x0), a * x0 ** 3 - b * x0 + c, c], idx, `((x)=>${a}*x*x*x+(${b})*x+(${c}))(${x0})`); if (!q) return null;
  const fx = poly([[a, 'x^3'], [b, 'x'], [c, '']]);
  return { ...q, _mkey: `${x0},${a},${b},${c}`, prompt: R`Cho hàm số $f(x) = ${fx}$. Giá trị của $${Lx(x0)} f(x)$ bằng`,
    explanation: R`$f(x)$ là hàm đa thức nên liên tục trên $\mathbb{R}$, do đó $${Lx(x0)} f(x) = f(${x0}) = ${ONE(a)}${par(x0)}^3 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b) + R` \cdot `}${par(x0)} ${sgn(c)} = ${C}$. Phương án $${f(-x0)}$ là thay nhầm $x = ${-x0}$; phương án $${c}$ chỉ lấy hệ số tự do.` };
};
// 2. Khoảng liên tục của hàm phân thức (NB)
T17[1] = (n, idx) => {
  const p = int(-4, 3), q = int(p + 1, Math.min(p + 6, 5)), a = intNZ(-6, 6);
  if (-a === p || -a === q) return null;
  const B = 1e9, s = (v) => (v === -B ? R`-\infty` : v === B ? R`+\infty` : `${v}`);
  const I = (lo, hi) => [R`$(${s(lo)}; ${s(hi)})$`, [lo, hi]];
  const goods = [I(-B, p), I(p, q), I(q, B)], gi = int(0, 2), cor = goods[gi];
  const bads = [[R`$\mathbb{R}$`, [-B, B]], I(-B, q), I(p, B), I(p - 1, q + 1)], drop = int(0, 3);
  const o = place(cor, bads.filter((_, i) => i !== drop), idx); if (!o) return null;
  const den = poly([[1, 'x^2'], [-(p + q), 'x'], [p * q, '']]), num = poly([[1, 'x'], [a, '']]);
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${p},${q},${a},${gi},${drop}`,
    verify: `(()=>{const D=${-(p + q)},E=${p * q};const d=Math.sqrt(D*D-4*E);const r=[(-D-d)/2,(-D+d)/2];const iv=${JSON.stringify(o.map((x) => x[1]))};const ok=iv.map(([l,h])=>r.every(z=>!(z>l&&z<h)));return ok.filter(Boolean).length===1?ok.indexOf(true):-1;})()`,
    prompt: R`Hàm số $f(x) = \dfrac{${num}}{${den}}$ liên tục trên khoảng nào sau đây?`,
    explanation: R`Hàm phân thức $f(x)$ liên tục trên từng khoảng của tập xác định. Ta có $${den} = 0 \Leftrightarrow x = ${p}$ hoặc $x = ${q}$, nên tập xác định là $(-\infty; ${p}) \cup (${p}; ${q}) \cup (${q}; +\infty)$. Do đó $f(x)$ liên tục trên khoảng ${cor[0]}. Mỗi phương án còn lại chứa ít nhất một trong hai điểm $x = ${p}$, $x = ${q}$, tại đó $f(x)$ không xác định.` };
};
// 3. Hàm số nào liên tục trên ℝ (NB)
T17[2] = (n, idx) => {
  const t = int(0, 1); let cor, why;
  if (t === 0) { const a = pick([1, -1, 2, -2]), b = intNZ(-5, 5), c = intNZ(-9, 9); cor = [R`$y = ${poly([[a, 'x^3'], [b, 'x'], [c, '']])}$`, `x=>${a}*x**3+(${b})*x+(${c})`]; why = 'là hàm đa thức nên liên tục trên $\\mathbb{R}$'; }
  else { const m = intNZ(-5, 5), k = int(1, 9); cor = [R`$y = \dfrac{${poly([[1, 'x'], [m, '']])}}{x^2 + ${k}}$`, `x=>(x+(${m}))/(x*x+${k})`]; why = R`là hàm phân thức có mẫu $x^2 + ${k} > 0$ với mọi $x$, nên có tập xác định $\mathbb{R}$ và liên tục trên $\mathbb{R}$`; }
  const a1 = intNZ(-4, 4), b1 = intNZ(-6, 6), c1 = intNZ(-5, 5), c2 = intNZ(-5, 5), k3 = int(1, 4), m3 = intNZ(-5, 5);
  if (a1 * c1 + b1 === 0 || Math.abs(m3) === k3) return null;
  const w = [[R`$y = \dfrac{${poly([[a1, 'x'], [b1, '']])}}{${lin(c1)}}$`, `x=>(${a1}*x+(${b1}))/(x-(${c1}))`],
    [R`$y = \sqrt{${lin(c2)}}$`, `x=>Math.sqrt(x-(${c2}))`],
    [R`$y = \dfrac{${poly([[1, 'x'], [m3, '']])}}{x^2 - ${k3 * k3}}$`, `x=>(x+(${m3}))/(x*x-${k3 * k3})`]];
  const o = place(cor, w, idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: o.map((x) => x[0]).sort().join('|'),
    verify: `(()=>{const fs=[${o.map((x) => x[1]).join(',')}];const ok=fs.map(f=>{for(let i=0;i<=80;i++){const x=-10+i*0.25;if(!Number.isFinite(f(x)))return false;}return true;});return ok.filter(Boolean).length===1?ok.indexOf(true):-1;})()`,
    prompt: R`Hàm số nào sau đây liên tục trên $\mathbb{R}$?`,
    explanation: R`Hàm số ${cor[0]} ${why}. Các hàm số còn lại không xác định tại một số điểm nên không liên tục trên $\mathbb{R}$: ${w[0][0]} không xác định tại $x = ${c1}$; ${w[1][0]} chỉ xác định khi $x \ge ${c2}$; ${w[2][0]} không xác định tại $x = \pm ${k3}$.` };
};
// 4. Tính giá trị của hàm liên tục từ giới hạn (NB, kiểu bài 5.14)
T17[3] = (n, idx) => {
  const x0 = intNZ(-3, 3), a = intNZ(-6, 6), p = int(2, 4), q = pick([1, -1, 2, -2, 3]), G = intNZ(-6, 6), c = p * a + q * G;
  const q4 = numQ(G, [Q(c + p * a, q), c - p * a, Q(c - a, q)], idx, `(()=>{for(let G=-100;G<=100;G++){if(${p}*(${a})+(${q})*G===${c})return G;}return null;})()`); if (!q4) return null;
  const gt = R`${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}g(x)`;
  return { ...q4, _mkey: `${x0},${a},${p},${q},${G}`,
    prompt: R`Cho hai hàm số $f(x)$, $g(x)$ liên tục tại $x = ${x0}$, thỏa mãn $f(${x0}) = ${a}$ và $${Lx(x0)} \left[${p}f(x) ${gt}\right] = ${c}$. Giá trị của $g(${x0})$ bằng`,
    explanation: R`Vì $f(x)$, $g(x)$ liên tục tại $x = ${x0}$ nên $${Lx(x0)} f(x) = f(${x0}) = ${a}$ và $${Lx(x0)} g(x) = g(${x0})$. Do đó $${p} \cdot ${par(a)} ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}g(${x0}) = ${c}$, suy ra $g(${x0}) = ${G}$.` };
};
// 5. Đọc đồ thị: điểm gián đoạn (NB, hình)
T17[4] = (n, idx, F) => {
  const x0 = pick([-1, 1, 2]), x1 = int(-2, 3), m1 = pick([-2, -1, 0, 1, 2]), m2 = pick([-2, -1, 0, 1, 2]), A0 = int(0, 4), J = pick([-3, -2, -1, 1, 2, 3]), fillR = rnd() < 0.5;
  if (m1 === m2 || Math.abs(x1 - x0) < 2 || x1 === 0) return null;
  const h = (x) => A0 + (x < x1 ? m1 : m2) * (x - x1);
  const vals = [h(-3), h(4) + J, h(x1) + (x1 > x0 ? J : 0), h(x0), h(x0) + J];
  if (vals.some((v) => v < -1 || v > 6 || v === 0)) return null; // không để đoạn đồ thị/chấm nằm trên trục Ox
  const fx0 = h(x0) + (fillR ? J : 0), x3 = int(-2, 3);
  if (fx0 < -3 || fx0 > 4) return null;
  const cand = [x0, x1, x3, fx0]; if (new Set(cand).size < 4) return null;
  const o = place([`$x = ${x0}$`, x0], [[`$x = ${x1}$`, x1], [`$x = ${x3}$`, x3], [`$x = ${fx0}$`, fx0]], idx); if (!o) return null;
  const bp = [-3, ...[x0, x1].sort((u, v) => u - v), 4];
  const segs = []; for (let i = 0; i < 3; i++) { const lo = bp[i], hi = bp[i + 1], right = lo >= x0; segs.push([(x) => h(x) + (right ? J : 0), lo, hi]); }
  if (!findLab({ xr: [-3, 4], yr: [-2, 7], segs })) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${x0},${x1},${m1},${m2},${A0},${J},${fillR},${x3}`, image: F.rel,
    _fig: () => graphFig(F, { xr: [-3, 4], yr: [-2, 7], segs, filled: [[x0, fx0], [-3, h(-3)], [4, h(4) + J]], open: [[x0, fillR ? h(x0) : h(x0) + J]] }),
    verify: idxVerify(o.map((x) => x[0]), `(()=>{const h=x=>${A0}+(x<${x1}?${m1}:${m2})*(x-(${x1}));const f=x=>h(x)+(${fillR}?(x>=${x0}?${J}:0):(x>${x0}?${J}:0));const c=${JSON.stringify(o.map((x) => x[1]))};const ok=c.map(t=>Math.abs(f(t-1e-9)-f(t))>1e-6||Math.abs(f(t+1e-9)-f(t))>1e-6);return ok.filter(Boolean).length===1?ok.indexOf(true):-1;})()`),
    prompt: R`Cho hàm số $y = f(x)$ xác định trên đoạn $[-3; 4]$ và có đồ thị như hình bên. Hàm số $f(x)$ gián đoạn tại điểm nào sau đây?`,
    explanation: R`Từ đồ thị: $${Lx(x0, '-')} f(x) = ${h(x0)}$ và $${Lx(x0, '+')} f(x) = ${h(x0) + J}$. Hai giới hạn một bên khác nhau nên không tồn tại $${Lx(x0)} f(x)$, do đó hàm số gián đoạn tại $x = ${x0}$ (đồ thị bị đứt tại đó). Tại $x = ${x1}$ đồ thị gấp khúc nhưng vẫn liền nét nên hàm số liên tục tại $x = ${x1}$; tương tự, hàm số liên tục tại $x = ${x3}$. Phương án $x = ${fx0}$ nhầm giá trị $f(${x0}) = ${fx0}$ với hoành độ.` };
};
// 6. Tìm m để hàm số liên tục tại một điểm, dạng 0/0 (NB, bấm máy được)
T17[5] = (n, idx) => {
  const p = intNZ(-4, 4), q2 = intNZ(-5, 5); if (p === q2) return null;
  const num = poly([[1, 'x^2'], [-(p + q2), 'x'], [p * q2, '']]);
  const q = numQ(p - q2, [0, p + q2, q2 - p], idx, SYM(`x=>(x*x-(${p + q2})*x+(${p * q2}))/(x-(${p}))`, p)); if (!q) return null;
  return { ...q, _mkey: `${p},${q2}`, prompt: R`Cho hàm số $${CASES(R`\dfrac{${num}}{${lin(p)}}`, R`x \ne ${p}`, 'm', `x = ${p}`)}$ với $m$ là tham số. Hàm số liên tục tại $x = ${p}$ khi $m$ bằng`,
    explanation: R`Ta có $f(${p}) = m$ và $${Lx(p)} f(x) = ${Lx(p)} \dfrac{(${lin(p)})(${lin(q2)})}{${lin(p)}} = ${Lx(p)} (${lin(q2)}) = ${p - q2}$. Hàm số liên tục tại $x = ${p}$ khi $${Lx(p)} f(x) = f(${p})$, tức là $m = ${p - q2}$. Phương án $0$ là kết luận vội "tử số bằng $0$".` };
};
// 7. Tìm a để hàm hai công thức liên tục trên ℝ (TH)
T17[6] = (n, idx) => {
  const x0 = intNZ(-3, 3), a = intNZ(-6, 6), b = int(-8, 8), c = a * x0 + b - x0 * x0;
  if (c === 0 || Math.abs(c) > 12) return null;
  const q = numQ(a, [-a, Q(x0 * x0 + c + b, x0), Q(x0 + c - b, x0)], idx, `(()=>{let r=null;for(let a=-60;a<=60;a++){const f=x=>x<${x0}?a*x+(${b}):x*x+(${c});if(Math.abs(f(${x0}-1e-9)-f(${x0}))<1e-6)r=a;}return r;})()`); if (!q) return null;
  const L = x0 * x0 + c, l1 = b ? R`ax ${sgn(b)}` : 'ax', sq = poly([[1, 'x^2'], [c, '']]);
  return { ...q, _mkey: `${x0},${a},${b}`, prompt: R`Cho hàm số $${CASES(l1, `x < ${x0}`, sq, R`x \ge ${x0}`)}$ với $a$ là tham số. Hàm số liên tục trên $\mathbb{R}$ khi $a$ bằng`,
    explanation: R`Trên các khoảng $(-\infty; ${x0})$ và $(${x0}; +\infty)$, $f(x)$ là hàm đa thức nên liên tục. Tại $x = ${x0}$: $f(${x0}) = ${par(x0)}^2 ${sgn(c)} = ${L}$, $${Lx(x0, '+')} f(x) = ${L}$, $${Lx(x0, '-')} f(x) = ${par(x0)}a${b ? ' ' + sgn(b) : ''}$. Hàm số liên tục trên $\mathbb{R}$ khi $${par(x0)}a${b ? ' ' + sgn(b) : ''} = ${L}$, suy ra $a = ${a}$.` };
};
// 8. Tham số làm hàm có căn liên tục tại một điểm (TH)
T17[7] = (n, idx) => {
  const k = int(1, 5), x0 = intNZ(-4, 5), m = k * k - x0, v = int(0, 1);
  const rt = m ? R`\sqrt{x ${sgn(m)}}` : R`\sqrt{x}`;
  const expr = v ? R`\dfrac{${lin(x0)}}{${rt} - ${k}}` : R`\dfrac{${rt} - ${k}}{${lin(x0)}}`;
  const js = v ? `x=>(x-(${x0}))/(Math.sqrt(x+(${m}))-${k})` : `x=>(Math.sqrt(x+(${m}))-${k})/(x-(${x0}))`;
  const q = v ? numQ(2 * k, [k, Q(1, 2 * k), -2 * k], idx, SYM(js, x0)) : numQ(Q(1, 2 * k), [Q(1, k), 2 * k, Q(-1, 2 * k)], idx, SYM(js, x0)); if (!q) return null;
  const val = v ? `${2 * k}` : R`\dfrac{1}{${2 * k}}`;
  return { ...q, _mkey: `${k},${x0},${v}`, prompt: R`Cho hàm số $${CASES(expr, R`x \ne ${x0}`, 'a', `x = ${x0}`)}$ với $a$ là tham số. Hàm số liên tục tại $x = ${x0}$ khi $a$ bằng`,
    explanation: R`Với $x \ne ${x0}$, nhân với biểu thức liên hợp: $${rt} - ${k} = \dfrac{${lin(x0)}}{${rt} + ${k}}$, nên $f(x) = ${v ? R`${rt} + ${k}` : R`\dfrac{1}{${rt} + ${k}}`}$. Do đó $${Lx(x0)} f(x) = ${v ? R`\sqrt{${k * k}} + ${k} = ${2 * k}` : R`\dfrac{1}{\sqrt{${k * k}} + ${k}} = \dfrac{1}{${2 * k}}`}$. Hàm số liên tục tại $x = ${x0}$ khi $a = f(${x0}) = ${Lx(x0)} f(x) = ${val}$.` };
};
// 9. Thực tế: phí gửi xe tính tròn giờ — điểm gián đoạn (TH)
T17[8] = (n, idx) => {
  const r = pick([3, 4, 5, 6, 8, 10]), N = int(4, 8), k = int(1, N - 1);
  const halves = Array.from({ length: N }, (_, i) => i + 0.5);
  const w = []; while (w.length < 3) { const h = pick(halves); if (!w.includes(h)) w.push(h); }
  const o = place([`$t = ${k}$`, k], w.map((h) => [`$t = ${dn(h)}$`, h]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${r},${N},${k},${[...w].sort().join(',')}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{const f=t=>${r}*Math.ceil(t-1e-12);const c=${JSON.stringify(o.map((x) => x[1]))};const ok=c.map(t=>Math.abs(f(t+1e-7)-f(t))>1e-9||Math.abs(f(t-1e-7)-f(t))>1e-9);return ok.filter(Boolean).length===1?ok.indexOf(true):-1;})()`),
    prompt: R`Một bãi gửi xe thu phí $${r}$ nghìn đồng cho mỗi giờ gửi; thời gian gửi chưa tròn giờ được tính tròn lên (chẳng hạn gửi $1$ giờ $20$ phút được tính là $2$ giờ). Gọi $f(t)$ (nghìn đồng) là số tiền phải trả khi gửi xe trong $t$ giờ, với $0 < t \le ${N}$. Hàm số $f(t)$ gián đoạn tại điểm nào sau đây?`,
    explanation: R`Với $${k - 1} < t \le ${k}$ thì $f(t) = ${r * k}$; với $${k} < t \le ${k + 1}$ thì $f(t) = ${r * (k + 1)}$. Do đó $f(${k}) = ${r * k}$ nhưng $\lim\limits_{t \to ${k}^{+}} f(t) = ${r * (k + 1)} \ne f(${k})$: hàm số gián đoạn tại $t = ${k}$. Tại các điểm $t$ không nguyên, $f(t)$ không đổi trên một khoảng chứa điểm đó nên liên tục.` };
};
// 10. Hai tham số: tử phải dần tới 0, rồi tính m (VD)
T17[9] = (n, idx) => {
  const p = intNZ(-4, 4), A = intNZ(-6, 6), c = -p * p - A * p; if (c === 0) return null;
  const m = 2 * p + A, r = -p - A;
  const q = numQ(m, [A, r, -m], idx, `(()=>{let a0=null;for(let a=-60;a<=60;a++)if(Math.abs(${p * p}+a*(${p})+(${c}))<1e-9)a0=a;return ${SYM(`x=>(x*x+a0*x+(${c}))/(x-(${p}))`, p)};})()`); if (!q) return null;
  return { ...q, _mkey: `${p},${A}`, prompt: R`Cho hàm số $${CASES(R`\dfrac{x^2 + ax ${sgn(c)}}{${lin(p)}}`, R`x \ne ${p}`, 'm', `x = ${p}`)}$ với $a$, $m$ là các tham số. Biết hàm số liên tục tại $x = ${p}$. Giá trị của $m$ là`,
    explanation: R`Hàm số liên tục tại $x = ${p}$ nên $${Lx(p)} f(x) = m$ là số thực. Mẫu $${lin(p)} \to 0$ nên tử cũng phải dần tới $0$ (nếu không, giới hạn là vô cực): $${par(p)}^2 + ${par(p)}a ${sgn(c)} = 0$, suy ra $a = ${A}$. Khi đó $x^2 ${A < 0 ? '-' : '+'} ${Math.abs(A) === 1 ? '' : Math.abs(A)}x ${sgn(c)} = (${lin(p)})(${lin(r)})$ nên $${Lx(p)} f(x) = ${Lx(p)} (${lin(r)}) = ${m}$. Vậy $m = ${m}$. Phương án $${A}$ là giá trị của $a$.` };
};
// 11. Điểm nối là tham số: tổng các giá trị a (VD)
T17[10] = (n, idx) => {
  const r1 = intNZ(-5, 5), r2 = intNZ(-5, 5); if (r1 >= r2) return null;
  const p = r1 + r2, k = -r1 * r2; if (p === 0) return null;
  const q = numQ(p, [-p, r1 * r2, -r1 * r2], idx, `(()=>{let s=0;for(let a=-40;a<=40;a++)if(a*a===(${p})*a+(${k}))s+=a;return s;})()`); if (!q) return null;
  const l1 = poly([[p, 'x'], [k, '']]);
  return { ...q, _mkey: `${r1},${r2}`, prompt: R`Cho hàm số $${CASES(l1, 'x < a', 'x^2', R`x \ge a`)}$ với $a$ là tham số. Tổng tất cả các giá trị của $a$ để hàm số liên tục trên $\mathbb{R}$ bằng`,
    explanation: R`Trên các khoảng $(-\infty; a)$ và $(a; +\infty)$, $f(x)$ là hàm đa thức nên liên tục. Tại $x = a$: $f(a) = a^2 = \lim\limits_{x \to a^{+}} f(x)$ và $\lim\limits_{x \to a^{-}} f(x) = ${poly([[p, 'a'], [k, '']])}$. Hàm số liên tục trên $\mathbb{R}$ khi $a^2 = ${poly([[p, 'a'], [k, '']])} \Leftrightarrow ${poly([[1, 'a^2'], [-p, 'a'], [-k, '']])} = 0 \Leftrightarrow a = ${r1}$ hoặc $a = ${r2}$. Tổng các giá trị của $a$ là $${r1} ${sgn(r2)} = ${p}$. Phương án $${r1 * r2}$ là tích các giá trị.` };
};
// 12. Thực tế: nhiệt độ trong ngày — tính chất giá trị trung gian (VD)
T17[11] = (n, idx) => {
  const ts = [6, 9, 12, 15, 18], T = [int(16, 24)];
  T.push(T[0] + int(2, 6)); T.push(T[1] + int(2, 6)); T.push(T[2] - int(2, 6)); T.push(T[3] - int(2, 6));
  const lohi = (i) => [Math.min(T[i], T[i + 1]), Math.max(T[i], T[i + 1])];
  const ci = int(0, 3), [lo, hi] = lohi(ci); if (hi - lo < 2) return null;
  const v = int(lo + 1, hi - 1), rest = [0, 1, 2, 3].filter((i) => i !== ci), j = pick(rest), k = pick(rest.filter((i) => i !== j));
  const outv = (i) => { const [l, h] = lohi(i); return rnd() < 0.5 ? h + int(1, 2) : l - int(1, 2); };
  const vj = outv(j), vk = outv(k), mx = Math.max(...T);
  const st = (i, val) => R`Trong khoảng thời gian từ $${ts[i]}$ giờ đến $${ts[i + 1]}$ giờ, có ít nhất một thời điểm nhiệt độ bằng $${val}^\circ\text{C}$.`;
  const o = place([st(ci, v), ['iv', ci, v]], [[st(j, vj), ['iv', j, vj]], [st(k, vk), ['iv', k, vk]], [R`Nhiệt độ cao nhất trong khoảng thời gian từ $6$ giờ đến $18$ giờ là $${mx}^\circ\text{C}$.`, ['max']]], idx); if (!o) return null;
  const tab = R`$\begin{array}{|c|c|c|c|c|c|}\hline t & 6 & 9 & 12 & 15 & 18 \\\hline T(t) & ${T.join(' & ')} \\\hline\end{array}$`;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${T.join(',')},${ci},${v},${j},${vj},${k},${vk}`,
    verify: `(()=>{const T=${JSON.stringify(T)};const o=${JSON.stringify(o.map((x) => x[1]))};const ok=o.map(z=>z[0]==='iv'?(Math.min(T[z[1]],T[z[1]+1])<z[2]&&z[2]<Math.max(T[z[1]],T[z[1]+1])):false);return ok.filter(Boolean).length===1?ok.indexOf(true):-1;})()`,
    prompt: R`Nhiệt độ ngoài trời $T(t)$ ($^\circ$C) tại một địa phương vào thời điểm $t$ giờ trong ngày là một hàm số liên tục theo $t$. Một trạm khí tượng ghi lại nhiệt độ tại một số thời điểm trong ngày như bảng sau: ${tab} Khẳng định nào sau đây chắc chắn đúng?`,
    explanation: R`Xét $g(t) = T(t) - ${v}$, liên tục trên đoạn $[${ts[ci]}; ${ts[ci + 1]}]$, có $g(${ts[ci]}) = ${T[ci] - v}$ và $g(${ts[ci + 1]}) = ${T[ci + 1] - v}$ trái dấu nên phương trình $g(t) = 0$ có nghiệm thuộc khoảng $(${ts[ci]}; ${ts[ci + 1]})$: có thời điểm nhiệt độ bằng $${v}^\circ\text{C}$. Các khẳng định còn lại không chắc chắn đúng: bảng chỉ cho nhiệt độ tại một số thời điểm, giữa hai thời điểm đó nhiệt độ có thể cao hơn hoặc thấp hơn các giá trị trong bảng (chẳng hạn nhiệt độ cao nhất có thể lớn hơn $${mx}^\circ\text{C}$).` };
};
// 13. Đúng/Sai: tính liên tục của hàm hai công thức tại một điểm (NB)
T17[12] = (n, pat) => {
  const x0 = intNZ(-2, 3), b = intNZ(-6, 6), c = intNZ(-4, 4), L1 = x0 * x0 + b;
  let d; if (pat[2]) d = L1 - c * x0; else { d = intNZ(-9, 9); if (c * x0 + d === L1) return null; }
  if (d === 0 || Math.abs(d) > 12) return null;
  const L2 = c * x0 + d, rt = Q(-d, c), rv = -d / c, inD = rv > x0 && rv < x0 + 2; if (inD !== pat[3]) return null;
  const aS = pat[0] ? L1 : x0 * x0 - b, bS = pat[1] ? L2 : c * x0 - d;
  const sq = poly([[1, 'x^2'], [b, '']]), l2 = poly([[c, 'x'], [d, '']]);
  return { answer: pat, _mkey: `${x0},${b},${c},${d}`,
    options: [R`a) $f(${x0}) = ${aS}$.`, R`b) $${Lx(x0, '+')} f(x) = ${bS}$.`, R`c) Hàm số $f(x)$ liên tục tại $x = ${x0}$.`, R`d) Phương trình $f(x) = 0$ có nghiệm thuộc khoảng $(${x0}; ${x0 + 2})$.`],
    verify: `(()=>{const f=x=>x<=${x0}?x*x+(${b}):(${c})*x+(${d});const e=(u,v)=>Math.abs(u-v)<1e-6;const cont=e(f(${x0}-1e-9),f(${x0}))&&e(f(${x0}+1e-9),f(${x0}));let root=false;for(let i=1;i<2000;i++){const u=${x0}+i/1000,w=${x0}+(i+1)/1000;if(f(u)===0||(f(u)*f(w)<0&&w<${x0 + 2}))root=true;}return [e(f(${x0}),${aS}),e(f(${x0}+1e-9),${bS}),cont,root];})()`,
    prompt: R`Cho hàm số $${CASES(sq, R`x \le ${x0}`, l2, `x > ${x0}`)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $f(${x0}) = ${par(x0)}^2 ${sgn(b)} = ${L1}$. b) ${TF(pat[1])}. Với $x > ${x0}$, $f(x) = ${l2}$ nên $${Lx(x0, '+')} f(x) = ${c} \cdot ${par(x0)} ${sgn(d)} = ${L2}$. c) ${TF(pat[2])}. $${Lx(x0, '-')} f(x) = ${L1} = f(${x0})$ và $${Lx(x0, '+')} f(x) = ${L2}$${pat[2] ? R`, ba giá trị bằng nhau nên hàm số liên tục tại $x = ${x0}$` : R` $\ne ${L1}$ nên hàm số gián đoạn tại $x = ${x0}$`}. d) ${TF(pat[3])}. Trên khoảng $(${x0}; ${x0 + 2})$, $f(x) = ${l2}$; $f(x) = 0 \Leftrightarrow x = ${fr(rt)}$, ${inD ? 'thuộc' : 'không thuộc'} khoảng $(${x0}; ${x0 + 2})$.` };
};
// 14. Đúng/Sai: bảng giá trị của hàm ẩn liên tục — sự tồn tại nghiệm (TH)
T17[13] = (n, pat) => {
  const xs = [-2, -1, 0, 1, 2, 3], fs = xs.map(() => intNZ(-6, 6)), I5 = [0, 1, 2, 3, 4];
  const S = I5.filter((i) => fs[i] * fs[i + 1] < 0), N = I5.filter((i) => fs[i] * fs[i + 1] > 0);
  if (S.length < 2 || S.length > 3 || N.length < 1) return null;
  const iv = (i) => `(${xs[i]}; ${xs[i + 1]})`, ia = pat[0] ? pick(S) : pick(N);
  let ib, vb;
  if (pat[1]) { const C = I5.filter((i) => Math.abs(fs[i] - fs[i + 1]) >= 2); ib = pick(C); const lo = Math.min(fs[ib], fs[ib + 1]), hi = Math.max(fs[ib], fs[ib + 1]); vb = int(lo + 1, hi - 1); }
  else { ib = pick(I5); const lo = Math.min(fs[ib], fs[ib + 1]), hi = Math.max(fs[ib], fs[ib + 1]); vb = rnd() < 0.5 ? hi + int(1, 3) : lo - int(1, 3); }
  if (vb === 0 || Math.abs(vb) > 9) return null;
  const K = pat[2] ? S.length : S.length + 1;
  const gs = fs.map((v, i) => v - xs[i]); if (gs.some((v) => v === 0)) return null;
  const Sg = I5.filter((i) => gs[i] * gs[i + 1] < 0), Ng = I5.filter((i) => gs[i] * gs[i + 1] > 0);
  const pool = pat[3] ? Sg : Ng; if (!pool.length) return null; const id = pick(pool);
  const tab = R`$\begin{array}{|c|c|c|c|c|c|c|}\hline x & -2 & -1 & 0 & 1 & 2 & 3 \\\hline f(x) & ${fs.join(' & ')} \\\hline\end{array}$`;
  const sides = (arr, i) => R`$${arr === gs ? 'g' : 'f'}(${xs[i]}) = ${arr[i]}$, $${arr === gs ? 'g' : 'f'}(${xs[i + 1]}) = ${arr[i + 1]}$`;
  return { answer: pat, _mkey: `${fs.join(',')},${ia},${ib},${vb},${id}`,
    options: [R`a) Phương trình $f(x) = 0$ chắc chắn có nghiệm thuộc khoảng $${iv(ia)}$.`, R`b) Phương trình $f(x) = ${vb}$ chắc chắn có nghiệm thuộc khoảng $${iv(ib)}$.`,
      R`c) Phương trình $f(x) = 0$ chắc chắn có ít nhất $${K}$ nghiệm thuộc khoảng $(-2; 3)$.`, R`d) Phương trình $f(x) = x$ chắc chắn có nghiệm thuộc khoảng $${iv(id)}$.`],
    verify: `(()=>{const x=${JSON.stringify(xs)},f=${JSON.stringify(fs)};const sc=(a,i)=>a[i]*a[i+1]<0;const between=(i,v)=>Math.min(f[i],f[i+1])<v&&v<Math.max(f[i],f[i+1]);const g=f.map((v,i)=>v-x[i]);let k=0;for(let i=0;i<5;i++)if(sc(f,i))k++;return [sc(f,${ia}),between(${ib},${vb}),k>=${K},sc(g,${id})];})()`,
    prompt: R`Cho hàm số $y = f(x)$ liên tục trên $\mathbb{R}$ và có bảng giá trị như sau: ${tab} Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`Nhắc lại: nếu hàm số liên tục trên $[a; b]$ và giá trị tại hai đầu mút trái dấu thì phương trình có nghiệm thuộc $(a; b)$; nếu cùng dấu thì không khẳng định được. a) ${TF(pat[0])}. ${sides(fs, ia)} ${fs[ia] * fs[ia + 1] < 0 ? 'trái dấu nên phương trình có nghiệm thuộc khoảng này' : 'cùng dấu nên không khẳng định được phương trình có nghiệm thuộc khoảng này'}. b) ${TF(pat[1])}. Xét $h(x) = f(x) - ${par(vb)}$: $h(${xs[ib]}) = ${fs[ib] - vb}$, $h(${xs[ib + 1]}) = ${fs[ib + 1] - vb}$ ${pat[1] ? 'trái dấu nên phương trình có nghiệm' : 'cùng dấu nên không khẳng định được'}. c) ${TF(pat[2])}. $f(x)$ đổi dấu trên đúng $${S.length}$ khoảng ${S.map((i) => `$${iv(i)}$`).join(', ')}, nên chỉ khẳng định được phương trình có ít nhất $${S.length}$ nghiệm. d) ${TF(pat[3])}. Xét $g(x) = f(x) - x$ liên tục: ${sides(gs, id)} ${pat[3] ? 'trái dấu nên phương trình $f(x) = x$ có nghiệm' : 'cùng dấu nên không khẳng định được'}.` };
};
// 15. Đúng/Sai thực tế: cước taxi theo bậc (VD)
T17[14] = (n, pat) => {
  const K = pick([10, 11, 12, 15]), B = pick([13, 13.5, 14, 15, 16]), C = pick([10, 11, 11.5, 12]), T = pick([20, 25, 30]); if (C >= B) return null;
  const f = (x) => (x <= 1 ? K : x <= T ? K + B * (x - 1) : K + B * (T - 1) + C * (x - T));
  const D1 = T + int(2, 15), M1 = f(D1), M1F = K + B * (D1 - 1);
  const D2 = int(3, T), M2 = f(D2), D2S = pat[3] ? D2 : D2 + pick([-1, 1]);
  const fa = pat[0] ? poly([[B, 'x'], [K - B, '']]) : poly([[B, 'x'], [K, '']]);
  return { answer: pat, _mkey: `${K},${B},${C},${T},${D1},${D2}`,
    options: [R`a) Với $1 < x \le ${T}$ thì $f(x) = ${fa}$.`, pat[1] ? R`b) Hàm số $f(x)$ liên tục tại $x = ${T}$.` : R`b) Hàm số $f(x)$ gián đoạn tại $x = 1$.`,
      R`c) Đi quãng đường $${D1}$ km thì phải trả $${dn(pat[2] ? M1 : M1F)}$ nghìn đồng.`, R`d) Một hành khách đã trả $${dn(M2)}$ nghìn đồng thì quãng đường hành khách đó đã đi là $${D2S}$ km.`],
    verify: `(()=>{const f=x=>x<=1?${K}:x<=${T}?${K}+${B}*(x-1):${K}+${B}*${T - 1}+${C}*(x-${T});const e=(u,v)=>Math.abs(u-v)<1e-6;const fa=x=>${pat[0] ? `${B}*x+(${K - B})` : `${B}*x+${K}`};const cont=t=>e(f(t-1e-9),f(t))&&e(f(t+1e-9),f(t));return [e(f(2),fa(2))&&e(f(${T}),fa(${T})),${pat[1] ? `cont(${T})` : '!cont(1)'},e(f(${D1}),${pat[2] ? M1 : M1F}),e(f(${D2S}),${M2})];})()`,
    prompt: R`Giá cước của một hãng taxi như sau: $${K}$ nghìn đồng cho km đầu tiên (giá mở cửa); $${dn(B)}$ nghìn đồng cho mỗi km tiếp theo đến km thứ $${T}$; $${dn(C)}$ nghìn đồng cho mỗi km từ km thứ $${T + 1}$ trở đi (tính theo quãng đường thực tế). Gọi $f(x)$ (nghìn đồng) là số tiền phải trả khi đi quãng đường $x$ km $(x > 0)$, với $f(x) = ${K}$ khi $0 < x \le 1$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`Ta có $f(x) = ${K} + ${dn(B)}(x - 1) = ${poly([[B, 'x'], [K - B, '']])}$ khi $1 < x \le ${T}$ và $f(x) = ${dn(K + B * (T - 1))} + ${dn(C)}(x - ${T})$ khi $x > ${T}$. a) ${TF(pat[0])}. Xem công thức trên. b) ${TF(pat[1])}. ${pat[1] ? R`$f(${T}) = ${dn(K + B * (T - 1))}$ và $\lim\limits_{x \to ${T}^{+}} f(x) = \lim\limits_{x \to ${T}^{+}} \left[${dn(K + B * (T - 1))} + ${dn(C)}(x - ${T})\right] = ${dn(K + B * (T - 1))} = f(${T})$, $\lim\limits_{x \to ${T}^{-}} f(x) = f(${T})$ nên hàm số liên tục tại $x = ${T}$.` : R`$f(1) = ${K}$ và $\lim\limits_{x \to 1^{+}} f(x) = \lim\limits_{x \to 1^{+}} \left[${K} + ${dn(B)}(x - 1)\right] = ${K}$, $\lim\limits_{x \to 1^{-}} f(x) = ${K}$ nên hàm số liên tục tại $x = 1$.`} c) ${TF(pat[2])}. $f(${D1}) = ${dn(K + B * (T - 1))} + ${dn(C)} \cdot ${D1 - T} = ${dn(M1)}$ (nghìn đồng). d) ${TF(pat[3])}. $f(x)$ tăng; $f(${D2}) = ${K} + ${dn(B)} \cdot ${D2 - 1} = ${dn(M2)}$ nên quãng đường đã đi là $${D2}$ km.` };
};
// 16. Đúng/Sai: đọc đồ thị có bước nhảy — liên tục tại điểm, trên đoạn (TH, hình)
T17[15] = (n, pat, F) => {
  const x0 = pick([1, 2, 3]), L1 = int(1, 5), L2 = int(1, 5), s1 = pick([-1, -0.5, 0, 0.5, 1]), s2 = pick([-1, -0.5, 0, 0.5, 1]), fillR = rnd() < 0.5;
  if (Math.abs(L1 - L2) < 2) return null;
  const yA = L1 + s1 * (-1 - x0), yB = L2 + s2 * (5 - x0); if (yA < 0.5 || yA > 6 || yB < 0.5 || yB > 6) return null;
  const x1 = pick([0, 1, 2, 3, 4].filter((x) => x !== x0)), fx0 = fillR ? L2 : L1;
  const iR = `[${x0}; 5]`, iL = `[-1; ${x0}]`, good = fillR ? iR : iL, bad = fillR ? iL : iR;
  const segs = [[(x) => L1 + s1 * (x - x0), -1, x0], [(x) => L2 + s2 * (x - x0), x0, 5]], guides = [[x0, Math.max(L1, L2)], [x0, Math.min(L1, L2)]];
  if (!findLab({ xr: [-1, 5], yr: [-1, 7], segs, guides })) return null;
  return { answer: pat, _mkey: `${x0},${L1},${L2},${s1},${s2},${fillR},${x1}`, image: F.rel,
    _fig: () => graphFig(F, { xr: [-1, 5], yr: [-1, 7], segs, filled: [[x0, fx0], [-1, yA], [5, yB]], open: [[x0, fillR ? L1 : L2]], guides }),
    options: [pat[0] ? R`a) Hàm số $f(x)$ liên tục tại $x = ${x1}$.` : R`a) Hàm số $f(x)$ liên tục tại $x = ${x0}$.`, R`b) $${Lx(x0, '-')} f(x) = ${pat[1] ? L1 : L2}$.`,
      R`c) Hàm số $f(x)$ liên tục trên đoạn $${pat[2] ? good : bad}$.`, pat[3] ? R`d) Không tồn tại $${Lx(x0)} f(x)$.` : R`d) $${Lx(x0)} f(x) = ${fx0}$.`],
    verify: `(()=>{const f=x=>x<${x0}?${L1}+(${s1})*(x-${x0}):x>${x0}?${L2}+(${s2})*(x-${x0}):${fx0};const e=(u,v)=>Math.abs(u-v)<1e-6;const cont=t=>e(f(t-1e-9),f(t))&&e(f(t+1e-9),f(t));const left=e(f(${x0}-1e-9),f(${x0})),right=e(f(${x0}+1e-9),f(${x0}));const onI=${JSON.stringify(pat[2] ? good : bad)}==='[-1; ${x0}]'?left:right;const lim=e(f(${x0}-1e-9),f(${x0}+1e-9));return [cont(${pat[0] ? x1 : x0}),e(f(${x0}-1e-9),${pat[1] ? L1 : L2}),onI,${pat[3] ? '!lim' : `lim&&e(f(${x0}+1e-9),${fx0})`}];})()`,
    prompt: R`Cho hàm số $y = f(x)$ xác định trên đoạn $[-1; 5]$ và có đồ thị như hình bên. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`Từ đồ thị: $${Lx(x0, '-')} f(x) = ${L1}$, $${Lx(x0, '+')} f(x) = ${L2}$ và $f(${x0}) = ${fx0}$ (chấm đặc). a) ${TF(pat[0])}. ${pat[0] ? R`Tại $x = ${x1}$ đồ thị liền nét nên hàm số liên tục tại $x = ${x1}$.` : R`Hai giới hạn một bên tại $x = ${x0}$ khác nhau nên hàm số gián đoạn tại $x = ${x0}$.`} b) ${TF(pat[1])}. Khi $x \to ${x0}^{-}$, điểm trên đồ thị chạy dọc nhánh bên trái tới điểm $(${x0}; ${L1})$. c) ${TF(pat[2])}. ${fillR ? R`$${Lx(x0, '+')} f(x) = ${L2} = f(${x0})$ nên $f(x)$ liên tục trên đoạn $[${x0}; 5]$; còn $${Lx(x0, '-')} f(x) = ${L1} \ne f(${x0})$ nên $f(x)$ không liên tục trên đoạn $[-1; ${x0}]$.` : R`$${Lx(x0, '-')} f(x) = ${L1} = f(${x0})$ nên $f(x)$ liên tục trên đoạn $[-1; ${x0}]$; còn $${Lx(x0, '+')} f(x) = ${L2} \ne f(${x0})$ nên $f(x)$ không liên tục trên đoạn $[${x0}; 5]$.`} d) ${TF(pat[3])}. Hai giới hạn một bên khác nhau ($${L1} \ne ${L2}$) nên không tồn tại $${Lx(x0)} f(x)$.` };
};
// 17. Trả lời ngắn: hàm liên tục — giới hạn bằng giá trị (NB)
T17[16] = (n) => {
  const x0 = intNZ(-4, 4), p = pick([2, 3, 4, -2, -3]), F0 = intNZ(-12, 12), c = p * F0 + x0 * x0;
  return { answer: [String(F0)], _mkey: `${x0},${p},${F0}`, verify: `(()=>{for(let v=-60;v<=60;v++){if((${p})*v+${x0 * x0}===${c})return v;}return null;})()`,
    prompt: R`Cho hàm số $f(x)$ liên tục tại $x = ${x0}$ và thỏa mãn $${Lx(x0)} \left[${p}f(x) + x^2\right] = ${c}$. Tính $f(${x0})$.`,
    explanation: R`Vì $f(x)$ liên tục tại $x = ${x0}$ nên $${Lx(x0)} f(x) = f(${x0})$. Do đó $${Lx(x0)} \left[${p}f(x) + x^2\right] = ${p}f(${x0}) + ${par(x0)}^2 = ${p}f(${x0}) + ${x0 * x0}$. Từ $${p}f(${x0}) + ${x0 * x0} = ${c}$ suy ra $f(${x0}) = ${F0}$.` };
};
// 18. Trả lời ngắn: tổng/tích các điểm gián đoạn của hàm phân thức (NB)
T17[17] = (n) => {
  const r1 = intNZ(-6, 6), r2 = intNZ(-6, 6), m = int(-6, 6), v = int(0, 1); if (r1 >= r2 || -m === r1 || -m === r2) return null;
  const ans = v ? r1 * r2 : r1 + r2, den = poly([[1, 'x^2'], [-(r1 + r2), 'x'], [r1 * r2, '']]);
  return { answer: [String(ans)], _mkey: `${r1},${r2},${m},${v}`,
    verify: `(()=>{const D=${-(r1 + r2)},E=${r1 * r2};const d=Math.sqrt(D*D-4*E);const a=(-D-d)/2,b=(-D+d)/2;return Math.round((${v ? 'a*b' : 'a+b'})*1e6)/1e6;})()`,
    prompt: R`Tính ${v ? 'tích' : 'tổng'} tất cả các giá trị $x_0$ sao cho hàm số $f(x) = \dfrac{${poly([[1, 'x'], [m, '']])}}{${den}}$ gián đoạn tại $x_0$.`,
    explanation: R`Hàm phân thức $f(x)$ liên tục trên từng khoảng của tập xác định. $${den} = 0 \Leftrightarrow x = ${r1}$ hoặc $x = ${r2}$; tại hai điểm này $f(x)$ không xác định nên gián đoạn. Vậy hàm số gián đoạn tại $x_0 = ${r1}$ và $x_0 = ${r2}$; ${v ? 'tích' : 'tổng'} của chúng bằng $${ans}$.` };
};
// 19. Trả lời ngắn thực tế: tiền nước bậc thang (TH)
T17[18] = (n) => {
  const a = pick([6, 7, 8, 9, 10, 12]), b = a + pick([2, 3, 4, 5, 6, 8]), K = pick([10, 15, 20, 25, 30, 40, 50]), d = (b - a) * K;
  return { answer: [String(d)], _mkey: `${a},${b},${K}`, verify: `(()=>{for(let d=0;d<=5000;d++){if(Math.abs(${a}*${K}-(${b}*${K}-d))<1e-9)return d;}return null;})()`,
    prompt: R`Một công ty cấp nước tính tiền nước sinh hoạt như sau: $${a}$ nghìn đồng/m$^3$ cho $${K}$ m$^3$ đầu tiên và $${b}$ nghìn đồng/m$^3$ cho phần vượt quá $${K}$ m$^3$. Số tiền $f(x)$ (nghìn đồng) phải trả khi dùng $x$ m$^3$ nước được cho bởi $${CASES(`${a}x`, R`0 \le x \le ${K}`, `${b}x - d`, `x > ${K}`)}$, trong đó $d$ là hằng số. Biết hàm số $f(x)$ liên tục trên $[0; +\infty)$. Tìm $d$.`,
    explanation: R`Tại $x = ${K}$: $f(${K}) = ${a} \cdot ${K} = ${a * K}$ và $\lim\limits_{x \to ${K}^{+}} f(x) = ${b} \cdot ${K} - d = ${b * K} - d$. Hàm số liên tục tại $x = ${K}$ nên $${b * K} - d = ${a * K}$, suy ra $d = ${d}$. (Kiểm tra: dùng $x > ${K}$ m$^3$ thì trả $${a * K} + ${b}(x - ${K}) = ${b}x - ${d}$.)` };
};
// 20. Trả lời ngắn: hàm liên tục cho bởi hệ thức với tham số ẩn (TH)
T17[19] = (n) => {
  const p = intNZ(-3, 3), A = intNZ(-9, 9), c = -(p ** 3) - A * p; if (c === 0) return null;
  const ans = 3 * p * p + A, qd = poly([[1, 'x^2'], [p, 'x'], [p * p + A, '']]);
  return { answer: [String(ans)], _mkey: `${p},${A}`,
    verify: `(()=>{let a0=null;for(let a=-60;a<=60;a++)if(${p ** 3}+a*(${p})+(${c})===0)a0=a;return Math.round(${SYM(`x=>(x*x*x+a0*x+(${c}))/(x-(${p}))`, p)}*1e4)/1e4;})()`,
    prompt: R`Cho hàm số $f(x)$ liên tục trên $\mathbb{R}$ và số thực $a$ thỏa mãn $(${lin(p)})f(x) = x^3 + ax ${sgn(c)}$ với mọi $x \in \mathbb{R}$. Tính $f(${p})$.`,
    explanation: R`Thay $x = ${p}$: $0 = ${par(p)}^3 + ${par(p)}a ${sgn(c)}$, suy ra $a = ${A}$. Với $x \ne ${p}$: $f(x) = \dfrac{x^3 ${A < 0 ? '-' : '+'} ${Math.abs(A) === 1 ? '' : Math.abs(A)}x ${sgn(c)}}{${lin(p)}} = ${qd}$. Vì $f(x)$ liên tục tại $x = ${p}$ nên $f(${p}) = ${Lx(p)} (${qd}) = ${ans}$.` };
};
// 21. Trả lời ngắn thực tế: lực hấp dẫn của hành tinh (VD, hình)
function gravFig(F, R0, k, r1) {
  const F0 = k * R0, ys = F0 <= 16 ? 2 : F0 <= 40 ? 5 : 10, xs = 3 * R0 <= 15 ? 1 : 2;
  const A = axes({ W: 460, H: 330, xr: [0, 3 * R0], yr: [0, Math.ceil((F0 + ys) / ys) * ys], xstep: xs, ystep: ys, xlab: 'r', ylab: 'F' });
  let g = A.g;
  g += A.curve((r) => k * r, 0, R0) + A.curve((r) => (k * R0 ** 3) / (r * r), R0, 3 * R0);
  g += A.dash(R0, 0, R0, F0, '#1f4fa8') + A.dash(r1, 0, r1, k * r1) + A.dash(0, k * r1, r1, k * r1);
  g += A.dotF(r1, k * r1) + A.text(r1, k * r1, `(${r1}; ${k * r1})`, ...(R0 - r1 <= (3 * R0 > 15 ? 3 : 1) ? [-8, -8, 'font-size="15" text-anchor="end"'] : [10, 18, 'font-size="15"']));
  F.write(g + A.end);
}
T17[20] = (n, _k, F) => {
  const R0 = pick([3, 4, 5, 6]), k = int(2, 12), r1 = int(1, R0 - 1), r2 = int(R0 + 1, 3 * R0);
  const ans = (k * R0 ** 3) / (r2 * r2); if (!isInt(ans * 10) || dot(ans).length > 4) return null;
  if (3 * R0 > 15 && r1 % 2) return null;
  return { answer: [dot(ans), comma(ans)], _mkey: `${R0},${k},${r1},${r2}`, image: F.rel, _fig: () => gravFig(F, R0, k, r1),
    verify: `(()=>{const kk=${k * r1}/${r1};const c=kk*${R0}*${R0}*${R0}/1;return Math.round(c/(${r2}*${r2})*1e6)/1e6;})()`,
    prompt: R`Độ lớn lực hấp dẫn (N) do một hành tinh có bán kính $${R0}$ nghìn km tác dụng lên một vật được cho bởi $${CASES('kr', `0 < r < ${R0}`, R`\dfrac{c}{r^2}`, R`r \ge ${R0}`, 'F(r)')}$, trong đó $r$ (nghìn km) là khoảng cách từ vật đến tâm hành tinh, $k$ và $c$ là các hằng số dương. Đồ thị của hàm số $F(r)$ như hình bên. Biết $F(r)$ liên tục trên $(0; +\infty)$. Tính độ lớn lực hấp dẫn (N) tác dụng lên vật khi vật cách tâm hành tinh $${r2}$ nghìn km.`,
    explanation: R`Đồ thị đi qua điểm $(${r1}; ${k * r1})$ thuộc nhánh $F = kr$ nên $k${r1 === 1 ? '' : R` = \dfrac{${k * r1}}{${r1}}`} = ${k}$. $F(r)$ liên tục tại $r = ${R0}$ nên $\lim\limits_{r \to ${R0}^{-}} kr = F(${R0})$, tức là $${k} \cdot ${R0} = \dfrac{c}{${R0 * R0}}$, suy ra $c = ${k * R0 ** 3}$. Vậy $F(${r2}) = \dfrac{${k * R0 ** 3}}{${r2 * r2}} = ${dn(ans)}$ (N).` };
};
// 22. Trả lời ngắn thực tế: thuế lũy tiến (VD)
T17[21] = (n) => {
  const rs = [5, 10, 15, 20, 25, 30], i = int(0, 3), j = int(i + 1, 4), l = int(j + 1, 5), ap = rs[i], bp = rs[j], cp = rs[l];
  const A = pick([4, 5, 6, 8, 10]), B = A + pick([4, 5, 6, 8, 10, 12]), X0 = B + int(1, 20);
  const m = ((bp - ap) * A) / 100, nn = m + ((cp - bp) * B) / 100, ans = (cp * X0) / 100 - nn;
  if (!isInt(Math.round(ans * 1e6) / 1e4) || dot(ans).length > 4) return null;
  const pc = (v) => dn(v / 100);
  return { answer: [dot(ans), comma(ans)], _mkey: `${ap},${bp},${cp},${A},${B},${X0}`,
    verify: `(()=>{const x=${X0};const t=${ap / 100}*Math.min(x,${A})+${bp / 100}*Math.max(0,Math.min(x,${B})-${A})+${cp / 100}*Math.max(0,x-${B});return Math.round(t*1e6)/1e6;})()`,
    prompt: R`Giả sử thuế thu nhập cá nhân (triệu đồng) một người phải nộp trong một tháng được tính theo hàm số $T(x) = \begin{cases} ${pc(ap)}x & \text{nếu } 0 < x \le ${A} \\ ${pc(bp)}x - m & \text{nếu } ${A} < x \le ${B} \\ ${pc(cp)}x - n & \text{nếu } x > ${B} \end{cases}$, trong đó $x$ (triệu đồng) là thu nhập tính thuế của tháng đó, $m$ và $n$ là các hằng số. Biết hàm số $T(x)$ liên tục trên $(0; +\infty)$. Một người có thu nhập tính thuế $${X0}$ triệu đồng trong một tháng thì phải nộp bao nhiêu triệu đồng tiền thuế?`,
    explanation: R`$T(x)$ liên tục tại $x = ${A}$: $${pc(ap)} \cdot ${A} = ${pc(bp)} \cdot ${A} - m$, suy ra $m = ${dn(m)}$. $T(x)$ liên tục tại $x = ${B}$: $${pc(bp)} \cdot ${B} - ${dn(m)} = ${pc(cp)} \cdot ${B} - n$, suy ra $n = ${dn(nn)}$. Vậy $T(${X0}) = ${pc(cp)} \cdot ${X0} - ${dn(nn)} = ${dn(ans)}$ (triệu đồng).` };
};

export const META17 = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', true, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', true, false],
];

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META17, T: T17, hinhDir: resolve(here, '..', 'hinh', 'bai-17'), hinhRel: '../hinh/bai-17',
    head: { grade: 11, chapter: 'Chương V. Giới hạn. Hàm số liên tục', topic: 'Bài 17. Hàm số liên tục', level: 'kha' },
    slugBase: 'toan11-bai17-ham-so-lien-tuc', titleBase: 'Bài 17. Hàm số liên tục',
    desc: 'Đề bài tập về nhà Bài 17 (Hàm số liên tục), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261209) });
}
