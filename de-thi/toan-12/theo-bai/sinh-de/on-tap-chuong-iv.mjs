#!/usr/bin/env node
// Sinh 20 đề cho Toán 12 · Ôn tập chương IV. Nguyên hàm và tích phân (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-12/theo-bai/sinh-de/on-tap-chuong-iv.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Câu Bài 13 dùng lại khuôn T13 (bai-13.mjs); câu Bài 11, 12 soạn mới theo bài tập cuối chương (4.20–4.35).
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R, pick, int, rnd, TF, dn, dot, comma, Q, fr, fv, poly, numQ, build } from './chung-12.mjs';
import { T13, T13opts, SIMP, choose, plot } from './bai-13.mjs';
T13opts.cMax = 7;

const INT = (a, b) => R`\displaystyle\int_{${a}}^{${b}}`;
const L = (s) => `$${s}$`;
const T = [];

// 2. Tích phân ∫₀¹ (a eˣ + 2bx) dx (NB, bấm máy được)
T[1] = (n, idx) => {
  const a = int(1, 6), b = int(1, 8);
  if (b === a || b === 2 * a) return null;
  const E = Math.E, lab = (c) => L(poly([[a, 'e'], [c, '']]));
  const q = choose([lab(b - a), a * E + b - a], [[lab(b), a * E + b], [lab(2 * b - a), a * E + 2 * b - a], [lab(a + b), a * E + a + b]], idx,
    `I(x=>${a}*Math.exp(x)+${2 * b}*x,0,1)`);
  const fx = poly([[a, 'e^x'], [2 * b, 'x']]);
  return q && { ...q, _mkey: `${a},${b}`,
    prompt: R`Tích phân $${INT(0, 1)} (${fx})dx$ bằng`,
    explanation: R`$${INT(0, 1)} (${fx})dx = \left(${poly([[a, 'e^x'], [b, 'x^2']])}\right)\Big|_0^1 = (${poly([[a, 'e'], [b, '']])}) - ${a} = ${poly([[a, 'e'], [b - a, '']])}$. Phương án $${poly([[a, 'e'], [b, '']])}$ quên trừ giá trị tại cận $0$ (vì $e^0 = 1$).` };
};

// 4. Một nguyên hàm của m·sin(kx) hoặc m·cos(kx) (NB)
T[3] = (n, idx) => {
  const k = int(2, 5), s = int(1, 4), m = k * s, isSin = rnd() < 0.5;
  const C = (c) => (x) => c * Math.cos(k * x), S = (c) => (x) => c * Math.sin(k * x);
  const v = (g) => g(0.7) - g(0.2);
  const cosw = R`\cos ${k}x`, sinw = R`\sin ${k}x`;
  const opts = isSin
    ? [[L(poly([[-s, cosw]])), v(C(-s))], [L(poly([[s, cosw]])), v(C(s))], [L(poly([[-m, cosw]])), v(C(-m))], [L(poly([[-m * k, cosw]])), v(C(-m * k))]]
    : [[L(poly([[s, sinw]])), v(S(s))], [L(poly([[-s, sinw]])), v(S(-s))], [L(poly([[m, sinw]])), v(S(m))], [L(poly([[m * k, sinw]])), v(S(m * k))]];
  const q = choose(opts[0], opts.slice(1), idx, `I(x=>${m}*Math.${isSin ? 'sin' : 'cos'}(${k}*x),0.2,0.7)`);
  const fx = poly([[m, isSin ? sinw : cosw]]), Fx = isSin ? poly([[-s, cosw]]) : poly([[s, sinw]]);
  return q && { ...q, _mkey: `${isSin},${k},${s}`,
    prompt: R`Hàm số nào sau đây là một nguyên hàm của hàm số $f(x) = ${fx}$?`,
    explanation: isSin
      ? R`$\left(${Fx}\right)' = ${poly([[-s, '']])}\cdot(-\sin ${k}x)\cdot ${k} = ${fx} = f(x)$. Phương án $${poly([[s, cosw]])}$ sai dấu: $(\cos ${k}x)' = -${k}\sin ${k}x$.`
      : R`$\left(${Fx}\right)' = ${s === 1 ? '' : s + R`\cdot `}\cos ${k}x \cdot ${k} = ${fx} = f(x)$. Phương án $${poly([[m, sinw]])}$ có đạo hàm $${poly([[m * k, cosw]])} \ne f(x)$.` };
};

// 5. Họ nguyên hàm của a·bˣ (NB)
T[4] = (n, idx) => {
  const a = int(1, 7), b = pick([2, 3, 5, 6, 7]);
  const A = a === 1 ? '' : R`${a}\cdot `;
  const g = (F) => F(1) - F(0);
  const c = [L(R`\dfrac{${A}${b}^x}{\ln ${b}} + C`), g((x) => (a * b ** x) / Math.log(b))];
  const w = [[L(R`${A}${b}^x\ln ${b} + C`), g((x) => a * b ** x * Math.log(b))],
    [L(R`\dfrac{${A}${b}^{x+1}}{x+1} + C`), g((x) => (a * b ** (x + 1)) / (x + 1))],
    [L(R`${a === 1 ? '' : a}x\cdot ${b}^{x-1} + C`), g((x) => a * x * b ** (x - 1))]];
  const q = choose(c, w, idx, `I(x=>${a}*${b}**x,0,1)`);
  return q && { ...q, _mkey: `${a},${b}`,
    prompt: R`Họ nguyên hàm của hàm số $f(x) = ${A}${b}^x$ là`,
    explanation: R`Áp dụng $\displaystyle\int a^x\,dx = \dfrac{a^x}{\ln a} + C$: $\displaystyle\int ${A}${b}^x\,dx = \dfrac{${A}${b}^x}{\ln ${b}} + C$. Phương án chứa $${b}^{x+1}$ dùng nhầm công thức của hàm lũy thừa $x^\alpha$; phương án nhân với $\ln ${b}$ là đạo hàm chứ không phải nguyên hàm.` };
};

// 7. Nguyên hàm của p eˣ − q e⁻ˣ thỏa F(0) = r (TH)
T[6] = (n, idx) => {
  const p = int(1, 4), q0 = int(1, 5), r = int(-3, 9);
  const C0 = r - p - q0;
  if (C0 === 0 || r === 0 || r + p + q0 === 0) return null;
  const E = Math.E;
  const lab = (s2, c) => L(poly([[p, 'e^x'], [s2, 'e^{-x}'], [c, '']]));
  const at1 = (s2, c) => p * E + s2 / E + c;
  const q = choose([lab(q0, C0), at1(q0, C0)], [[lab(-q0, r - p + q0), at1(-q0, r - p + q0)], [lab(q0, r), at1(q0, r)], [lab(q0, r + p + q0), at1(q0, r + p + q0)]], idx,
    `${r}+I(x=>${p}*Math.exp(x)-${q0}*Math.exp(-x),0,1)`);
  const fx = poly([[p, 'e^x'], [-q0, 'e^{-x}']]);
  return q && { ...q, _mkey: `${p},${q0},${r}`,
    prompt: R`Biết $F(x)$ là một nguyên hàm của hàm số $f(x) = ${fx}$ và $F(0) = ${r}$. Khi đó $F(x)$ bằng`,
    explanation: R`Vì $\left(e^{-x}\right)' = -e^{-x}$ nên $F(x) = ${poly([[p, 'e^x'], [q0, 'e^{-x}']])} + C$. Từ $F(0) = ${p + q0} + C = ${r}$ suy ra $C = ${C0}$. Vậy $F(x) = ${poly([[p, 'e^x'], [q0, 'e^{-x}'], [C0, '']])}$.` };
};

// 9. Thực tế: lợi nhuận cận biên (TH)
T[8] = (n, idx) => {
  const b = int(1, 4), x1 = int(1, 5), x2 = x1 + int(1, 3), a = 2 * b * x2 + int(2, 12) * 2;
  const cor = a * (x2 - x1) - b * (x2 * x2 - x1 * x1);
  const q = numQ(cor, [a * (x2 - x1) - 2 * b * (x2 * x2 - x1 * x1), a * x2 - b * x2 * x2, (a - 2 * b * x2) * (x2 - x1)], idx, `I(x=>${a}-${2 * b}*x,${x1},${x2})`, ' triệu đồng');
  if (q) q.verify = `(()=>{${SIMP}return ${q.verify};})()`;
  const Px = poly([[a, ''], [-2 * b, 'x']]);
  return q && { ...q, _mkey: `${a},${b},${x1},${x2}`,
    prompt: R`Một xưởng sản xuất có lợi nhuận cận biên $P'(x) = ${Px}$ (triệu đồng/trăm sản phẩm), trong đó $x$ là số sản phẩm bán ra (tính theo trăm sản phẩm). Khi số sản phẩm bán ra tăng từ $${x1}$ trăm lên $${x2}$ trăm sản phẩm thì lợi nhuận tăng thêm`,
    explanation: R`Lợi nhuận tăng thêm là $P(${x2}) - P(${x1}) = ${INT(x1, x2)} (${Px})dx = \left(${poly([[a, 'x'], [-b, 'x^2']])}\right)\Big|_{${x1}}^{${x2}} = ${a * x2 - b * x2 * x2} - ${a * x1 - b * x1 * x1 < 0 ? `(${a * x1 - b * x1 * x1})` : a * x1 - b * x1 * x1} = ${cor}$ (triệu đồng).` };
};

// 10. Tích phân từ diện tích và tích phân cho trước, đọc dấu trên đồ thị (VD, hình)
T[9] = (n, idx, F) => {
  const [d1, d2] = pick([[1, 2], [2, 1]]), k = pick([3, 6, 12]), sg = pick([1, -1]), a = pick([-4, -3, -2, -1, 1]), c = a + d1, b = c + d2;
  if (c === 0 || b === 0) return null;
  const N1 = k * d1 ** 3 * (d1 + 2 * d2), N2 = k * d2 ** 3 * (d2 + 2 * d1);
  const s = Q(N1 + N2, 12), d = Q(sg * (N1 - N2), 12), Ss = N1 + N2, Dd = sg * (N1 - N2);
  const askFirst = rnd() < 0.5;
  const cor = askFirst ? Q(sg * N1, 12) : Q(-sg * N2, 12);
  const cand = [Q(Ss + Dd, 24), Q(Dd - Ss, 24), Q(Ss - Dd, 24), Q(-Ss - Dd, 24)];
  const wr = cand.filter((x) => fv(x) !== fv(cor));
  if (wr.length !== 3) return null;
  const fs = `(x=>${sg * k}*(x-(${a}))*(x-(${c}))*(x-(${b})))`;
  const q = numQ(cor, wr, idx, `I(${fs},${askFirst ? `${a},${c}` : `${c},${b}`})`);
  if (q) q.verify = `(()=>{${SIMP}return ${q.verify};})()`;
  const f = (x) => sg * k * (x - a) * (x - c) * (x - b);
  let M = 0; for (let i = 0; i <= 200; i++) M = Math.max(M, Math.abs(f(a + ((b - a) * i) / 200)));
  const fig = () => plot(F, { xr: [Math.min(a, 0) - 0.9, Math.max(b, 0) + 0.9], yr: [-1.3 * M, 1.3 * M], grid: false, noTickY: true, H: 300, skipX: [a, c, b],
    fills: [[f, () => 0, a, c, '#f9d3b4'], [f, () => 0, c, b, '#cfe3f5']], curves: [[f, a - 0.35, b + 0.35]],
    labels: [[b + 0.3, f(b + 0.3), 'y = f(x)', b < 0 ? -8 : 6, sg > 0 ? 14 : -4, '#000', b < 0 ? 'end' : 'start'], ...[a, c, b].map((r) => { const up = f(r + 1e-3) > 0; return [r, 0, `<tspan font-style="normal" font-size="14">${r}</tspan>`, up ? 5 : -5, 17, '#000', up ? 'start' : 'end']; })] });
  const lo = askFirst ? a : c, hi = askFirst ? c : b;
  const signTxt = sg > 0 ? R`$f(x) \ge 0$ trên $[${a}; ${c}]$ và $f(x) \le 0$ trên $[${c}; ${b}]$` : R`$f(x) \le 0$ trên $[${a}; ${c}]$ và $f(x) \ge 0$ trên $[${c}; ${b}]$`;
  const I1 = R`${INT(a, c)} f(x)\,dx`, I2 = R`${INT(c, b)} f(x)\,dx`;
  return q && { ...q, image: F.rel, _fig: fig, _mkey: `${d1},${k},${sg},${a},${askFirst}`,
    prompt: R`Cho hàm số $y = f(x)$ liên tục trên $\mathbb{R}$ có đồ thị như hình bên, cắt trục hoành tại các điểm có hoành độ $${a}$, $${c}$, $${b}$. Biết diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = f(x)$, trục hoành và hai đường thẳng $x = ${a}$, $x = ${b}$ bằng $${fr(s)}$, đồng thời $${INT(a, b)} f(x)\,dx = ${fr(d)}$. Giá trị của $${INT(lo, hi)} f(x)\,dx$ bằng`,
    explanation: R`Từ đồ thị: ${signTxt}. Đặt $I_1 = ${I1}$, $I_2 = ${I2}$. Khi đó $S = ${sg > 0 ? 'I_1 - I_2' : '-I_1 + I_2'} = ${fr(s)}$ và $I_1 + I_2 = ${fr(d)}$. Giải hệ được $I_1 = ${fr(Q(sg * N1, 12))}$, $I_2 = ${fr(Q(-sg * N2, 12))}$. Vậy $${INT(lo, hi)} f(x)\,dx = ${fr(cor)}$.` };
};

// 11. Nguyên hàm của 2a·cos x + b/sin²x thỏa F(π/2) = m, tính F(π/6) (VD)
T[10] = (n, idx) => {
  const a = int(1, 4), b = int(1, 4), m = int(-3, 8);
  if (m - a === 0 || m + a === 0) return null;
  const r3 = Math.sqrt(3);
  const term = (c, den = 1) => { // c√3/den, c ≠ 0
    const sgn = c < 0 ? ' - ' : ' + ', A = Math.abs(c);
    if (den === 1) return sgn + (A === 1 ? '' : A) + R`\sqrt{3}`;
    if (A % den === 0) return sgn + (A / den === 1 ? '' : A / den) + R`\sqrt{3}`;
    return sgn + R`\dfrac{${A === 1 ? '' : A}\sqrt{3}}{${den}}`;
  };
  const lab = (c0, c, den) => L(`${c0}${term(c, den)}`);
  const q = choose([lab(m - a, -b, 1), m - a - b * r3], [[lab(m - a, b, 1), m - a + b * r3], [lab(m + a, -b, 1), m + a - b * r3], [lab(m - a, -b, 3), m - a - (b * r3) / 3]], idx,
    `${m}-I(x=>${2 * a}*Math.cos(x)+${b}/Math.sin(x)**2,Math.PI/6,Math.PI/2)`);
  const fx = R`${2 * a}\cos x + ${b === 1 ? R`\dfrac{1}{\sin^2 x}` : R`\dfrac{${b}}{\sin^2 x}`}`;
  return q && { ...q, _mkey: `${a},${b},${m}`,
    prompt: R`Biết $F(x)$ là một nguyên hàm của hàm số $f(x) = ${fx}$ trên khoảng $(0; \pi)$ và $F\left(\dfrac{\pi}{2}\right) = ${m}$. Giá trị của $F\left(\dfrac{\pi}{6}\right)$ bằng`,
    explanation: R`$F(x) = ${2 * a}\sin x - ${b === 1 ? '' : b}\cot x + C$. Vì $F\left(\dfrac{\pi}{2}\right) = ${2 * a} + C = ${m}$ nên $C = ${m - 2 * a}$. Do đó $F\left(\dfrac{\pi}{6}\right) = ${2 * a}\cdot\dfrac{1}{2} - ${b === 1 ? '' : b}\sqrt{3} ${m - 2 * a === 0 ? '' : (m - 2 * a < 0 ? ' - ' : ' + ') + Math.abs(m - 2 * a)} = ${m - a}${term(-b)}$. Phương án $${m - a}${term(b)}$ nhầm $\displaystyle\int \dfrac{dx}{\sin^2 x} = \cot x + C$.` };
};

// 13. Đúng/Sai: nguyên hàm, tích phân của k eˣ + 2hx (NB)
T[12] = (n, pat) => {
  const k = int(1, 5), h = pick([-3, -2, -1, 1, 2, 3, 4]), c = int(-3, 6);
  if (h + c - k === 0 || c === 0) return null;
  const fx = poly([[k, 'e^x'], [2 * h, 'x']]), E = Math.E;
  const kE = (p) => poly([[k, p]]);
  const opt = [
    pat[0] ? R`a) $\displaystyle\int f(x)\,dx = ${poly([[k, 'e^x'], [h, 'x^2']])} + C$.` : R`a) $\displaystyle\int f(x)\,dx = ${poly([[k, 'e^x'], [2 * h, 'x^2']])} + C$.`,
    R`b) Nguyên hàm $F(x)$ của $f(x)$ thỏa mãn $F(0) = ${c}$ có $F(1) = ${poly([[k, 'e'], [pat[1] ? h + c - k : h + c, '']])}$.`,
    R`c) Với mọi số thực $a$, $${INT(0, 'a')} f(x)\,dx = ${poly([[k, 'e^a'], [h, 'a^2'], [pat[2] ? -k : 0, '']])}$.`,
    R`d) Với mọi số thực $a$, $${INT('-a', 'a')} f(x)\,dx = ${poly([[k, 'e^a'], [-k, 'e^{-a}'], [pat[3] ? 0 : 2 * h, 'a^2']])}$.`,
  ];
  const vA = pat[0] ? `(k*Math.E+${h})-k` : `(k*Math.E+${2 * h})-k`;
  return { answer: pat, _mkey: `${k},${h}`, options: opt,
    verify: `(()=>{${SIMP}const k=${k},f=x=>k*Math.exp(x)+${2 * h}*x,e=(u,v)=>Math.abs(u-v)<1e-6;return [e(I(f,0,1),${vA}), e(${c}+I(f,0,1),k*Math.E+${pat[1] ? h + c - k : h + c}), e(I(f,0,1.3),k*Math.exp(1.3)+${h}*1.69-${pat[2] ? k : 0}), e(I(f,-1.3,1.3),k*Math.exp(1.3)-k*Math.exp(-1.3)+${pat[3] ? 0 : 2 * h}*1.69)];})()`,
    prompt: R`Cho hàm số $f(x) = ${fx}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $\displaystyle\int (${fx})dx = ${poly([[k, 'e^x'], [h, 'x^2']])} + C$. b) ${TF(pat[1])}. $F(x) = ${poly([[k, 'e^x'], [h, 'x^2']])} + C$, $F(0) = ${k} + C = ${c}$ nên $C = ${c - k}$, suy ra $F(1) = ${poly([[k, 'e'], [h + c - k, '']])}$. c) ${TF(pat[2])}. $${INT(0, 'a')} f(x)\,dx = \left(${poly([[k, 'e^x'], [h, 'x^2']])}\right)\Big|_0^a = ${poly([[k, 'e^a'], [h, 'a^2'], [-k, '']])}$ (nhớ trừ giá trị tại $x = 0$ là $${k}$). d) ${TF(pat[3])}. $${INT('-a', 'a')} f(x)\,dx = \left(${poly([[k, 'e^x'], [h, 'x^2']])}\right)\Big|_{-a}^a = ${poly([[k, 'e^a'], [-k, 'e^{-a}']])}$ (vì $${poly([[h, 'x^2']])}$ nhận cùng giá trị tại $x = a$ và $x = -a$).` };
};

// 15. Đúng/Sai thực tế: viên đạn bắn thẳng đứng lên trên, gia tốc −9,8 m/s² (VD)
T[14] = (n, pat) => {
  const k = int(2, 6), h0 = pick([0, 1, 1.5, 2]), j = int(1, k - 1);
  const v0 = Math.round(98 * k) / 10, H = h0 + 4.9 * k * k, D = 4.9 * (k * k + j * j);
  const from = h0 === 0 ? 'từ mặt đất' : R`từ độ cao $${dn(h0)}$ m so với mặt đất`;
  const opt = [
    pat[0] ? R`a) Vận tốc của viên đạn tại thời điểm $t$ giây là $v(t) = ${dn(v0)} - 9{,}8t$ (m/s).` : R`a) Vận tốc của viên đạn tại thời điểm $t$ giây là $v(t) = ${dn(v0)}t - 4{,}9t^2$ (m/s).`,
    R`b) Viên đạn đạt độ cao lớn nhất tại thời điểm $t = ${pat[1] ? k : 2 * k}$ giây.`,
    R`c) Độ cao lớn nhất của viên đạn so với mặt đất là $${dn(pat[2] ? H : h0 + 9.8 * k * k)}$ m.`,
    R`d) Quãng đường viên đạn đi được trong khoảng thời gian từ $t = 0$ đến $t = ${k + j}$ giây là $${dn(pat[3] ? D : 4.9 * (k * k - j * j))}$ m.`,
  ];
  return { answer: pat, _mkey: `${k},${h0},${j}`, options: opt,
    verify: `(()=>{${SIMP}const v=t=>${v0}+I(()=>-9.8,0,t,2),e=(u,w)=>Math.abs(u-w)<1e-5;return [e(v(1.3),${pat[0] ? `${v0}-9.8*1.3` : `${v0}*1.3-4.9*1.69`}), Math.abs(v(${pat[1] ? k : 2 * k}))<1e-6, e(${h0}+I(v,0,${k}),${pat[2] ? H : h0 + 9.8 * k * k}), e(I(t=>Math.abs(v(t)),0,${k})+I(t=>Math.abs(v(t)),${k},${k + j}),${pat[3] ? D : 4.9 * (k * k - j * j)})];})()`,
    prompt: R`Một viên đạn được bắn thẳng đứng lên trên ${from} với vận tốc ban đầu $${dn(v0)}$ m/s. Bỏ qua sức cản không khí, gia tốc của viên đạn là $a = -9{,}8$ m/s². Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $v(t) = \displaystyle\int (-9{,}8)\,dt = -9{,}8t + C$, $v(0) = ${dn(v0)}$ nên $v(t) = ${dn(v0)} - 9{,}8t$. b) ${TF(pat[1])}. Viên đạn lên cao nhất khi $v(t) = 0$ ⇔ $t = ${k}$. c) ${TF(pat[2])}. Độ cao tăng thêm là $${INT(0, k)} (${dn(v0)} - 9{,}8t)dt = ${dn(4.9 * k * k)}$ m nên độ cao lớn nhất là ${h0 === 0 ? R`$${dn(H)}$ m` : R`$${dn(h0)} + ${dn(4.9 * k * k)} = ${dn(H)}$ m`}. d) ${TF(pat[3])}. Quãng đường $= ${INT(0, k + j)} |v(t)|dt = ${INT(0, k)} v(t)\,dt - ${INT(k, k + j)} v(t)\,dt = ${dn(4.9 * k * k)} + ${dn(4.9 * j * j)} = ${dn(D)}$ m (độ dịch chuyển mới là $${dn(4.9 * (k * k - j * j))}$ m).` };
};

// 17. Trả lời ngắn: tính chất tích phân (NB)
T[16] = (n) => {
  const a = int(-1, 2), b = a + int(1, 4), p = int(-5, 9), q0 = int(-5, 9), m = int(2, 5), k = int(1, 4), r = int(1, 4);
  if (p === 0 || q0 === 0) return null;
  const ans = m * p - k * q0 + r * (b - a);
  const g = (v) => (v < 0 ? `(${v})` : `${v}`);
  return { answer: [String(ans)], _mkey: `${a},${b},${p},${q0},${m},${k},${r}`,
    verify: `(()=>{const If=${p},Ig=${q0};return ${m}*If-${k}*Ig+${r}*(${b}-(${a}));})()`,
    prompt: R`Cho $${INT(a, b)} f(x)\,dx = ${p}$ và $${INT(a, b)} g(x)\,dx = ${q0}$. Tính $${INT(a, b)} \left[${m}f(x) - ${k === 1 ? '' : k}g(x) + ${r}\right]dx$.`,
    explanation: R`$${INT(a, b)} \left[${m}f(x) - ${k === 1 ? '' : k}g(x) + ${r}\right]dx = ${m}\cdot ${g(p)} - ${k}\cdot ${g(q0)} + ${r}\cdot ${g(b - a)} = ${ans}$ (vì $${INT(a, b)} ${r}\,dx = ${r}(${b} - ${g(a)}) = ${r * (b - a)}$).` };
};

// 19. Trả lời ngắn thực tế: cá hồi bơi ngược dòng, khoảng cách xa nhất (TH)
T[18] = (n) => {
  const v0 = int(2, 8), cq = pick([[1, 5], [2, 5], [1, 2], [3, 5], [4, 5], [1, 1], [3, 2], [2, 1], [1, 4], [3, 4]]);
  const c = cq[0] / cq[1], t0 = v0 / c, ans = (v0 * v0) / (2 * c);
  if (t0 > 12 || Math.abs(ans * 10 - Math.round(ans * 10)) > 1e-9 || comma(ans).length > 4) return null;
  const vx = poly([[1, `-${cq[1] === 1 ? (cq[0] === 1 ? '' : cq[0]) : R`\dfrac{${cq[0]}}{${cq[1]}}`}t`]]) + ` + ${v0}`;
  return { answer: Number.isInteger(ans) ? [String(ans)] : [dot(ans), comma(ans)], _mkey: `${v0},${cq}`,
    verify: `(()=>{${SIMP}const v=t=>${v0}-${c}*t;let best=0;for(let T=0.05;T<=20;T+=0.05){const s=I(v,0,T,2000);if(s>best)best=s;}return Math.round(best*10)/10;})()`,
    prompt: R`Một con cá hồi bơi ngược dòng nước. Vận tốc bơi của cá so với bờ sau $t$ giờ là $v(t) = ${vx}$ (km/h), chiều dương là chiều bơi ngược dòng. Hỏi trong quá trình bơi, cá hồi cách vị trí xuất phát xa nhất bao nhiêu kilômét?`,
    explanation: R`$v(t) \ge 0$ khi $t \le ${dn(t0)}$, sau đó $v(t) < 0$ (cá bị dòng nước đẩy lùi). Vậy cá xa vị trí xuất phát nhất tại $t = ${dn(t0)}$, khi đó khoảng cách là $${INT(0, dn(t0))} \left(${vx}\right)dt = \left(${v0}t - ${fr(Q(cq[0], 2 * cq[1]))}t^2\right)\Big|_0^{${dn(t0)}} = ${dn(ans)}$ (km).` };
};

// 22. Trả lời ngắn thực tế: ô tô tăng tốc theo gia tốc a(t) = pt + q (VD)
T[21] = (n) => {
  const p = int(1, 3), q0 = int(0, 3), v0 = int(5, 15), T0 = int(2, 6);
  if ((p * T0 ** 3) % 6 !== 0 || (q0 * T0 * T0) % 2 !== 0) return null;
  const vT = v0 + q0 * T0 + (p * T0 * T0) / 2;
  if (vT > 30) return null;
  const s = v0 * T0 + (q0 * T0 * T0) / 2 + (p * T0 ** 3) / 6;
  const ax = poly([[p, 't'], [q0, '']]), vx = poly([[p / 2, 't^2'], [q0, 't'], [v0, '']]);
  const vxS = p === 1 ? poly([[q0, 't'], [v0, '']]).replace(/^/, R`\dfrac{t^2}{2} + `) : p === 2 ? vx : R`\dfrac{3t^2}{2}${q0 ? ` + ${q0 === 1 ? '' : q0}t` : ''} + ${v0}`;
  return { answer: [String(s)], _mkey: `${p},${q0},${v0},${T0}`,
    verify: `(()=>{${SIMP}const v=t=>${v0}+I(u=>${p}*u+${q0},0,t,200);return Math.round(I(v,0,${T0},400));})()`,
    prompt: R`Một ô tô đang chạy với vận tốc $${v0}$ m/s thì bắt đầu tăng tốc với gia tốc $a(t) = ${ax}$ (m/s²), trong đó $t$ là thời gian (giây) tính từ lúc bắt đầu tăng tốc. Tính quãng đường (đơn vị: mét) ô tô đi được trong $${T0}$ giây kể từ lúc bắt đầu tăng tốc.`,
    explanation: R`$v(t) = \displaystyle\int (${ax})dt = ${vxS.replace(` + ${v0}`, '')} + C$, $v(0) = ${v0}$ nên $v(t) = ${vxS}$. Quãng đường: $s = ${INT(0, T0)} \left(${vxS}\right)dt = ${dn((p * T0 ** 3) / 6)}${q0 ? ` + ${dn((q0 * T0 * T0) / 2)}` : ''} + ${v0 * T0} = ${s}$ (m).` };
};

const PLAN = [
  [T13[0], 'mcq', 'NB', false, true], [T[1], 'mcq', 'NB', false, true], [T13[1], 'mcq', 'NB', false, true], [T[3], 'mcq', 'NB', false, false],
  [T[4], 'mcq', 'NB', false, false], [T13[4], 'mcq', 'NB', false, false], [T[6], 'mcq', 'TH', false, false], [T13[7], 'mcq', 'TH', false, false],
  [T[8], 'mcq', 'TH', true, false], [T[9], 'mcq', 'VD', false, false], [T[10], 'mcq', 'VD', false, false], [T13[11], 'mcq', 'VD', true, false],
  [T[12], 'tf', 'NB', false, false], [T13[13], 'tf', 'TH', false, false], [T[14], 'tf', 'VD', true, false], [T13[15], 'tf', 'TH', false, false],
  [T[16], 'short', 'NB', false, false], [T13[16], 'short', 'NB', false, false], [T[18], 'short', 'TH', true, false], [T13[19], 'short', 'TH', false, false],
  [T13[20], 'short', 'VD', true, false], [T[21], 'short', 'VD', true, false],
];
export const METAIV = PLAN.map((p) => p.slice(1));
export const TIV = PLAN.map((p) => p[0]);

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: METAIV, T: TIV, hinhDir: resolve(here, '..', 'hinh', 'on-tap-chuong-iv'), hinhRel: '../hinh/on-tap-chuong-iv',
    head: { grade: 12, chapter: 'Chương IV. Nguyên hàm và tích phân', topic: 'Ôn tập chương IV', level: 'kha' },
    slugBase: 'toan12-on-tap-chuong-4', titleBase: 'Ôn tập chương IV',
    desc: 'Đề bài tập về nhà Ôn tập chương IV (Nguyên hàm và tích phân), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    avoid: ['bai-12-tich-phan', 'bai-13-ung-dung-hinh-hoc-cua-tich-phan'].map((b) => resolve(here, '..', `${b}.json`)),
    out1, out2, seed: Number(seedArg ?? 20261214) });
}
