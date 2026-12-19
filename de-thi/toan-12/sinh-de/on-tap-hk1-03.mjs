// Bộ 3 đề Ôn tập học kì I — Toán 12 (Đề 7, 8, 9), theo đề cương THPT Khương Đình (Hà Nội) 2026–2027:
// đơn điệu, cực trị, GTLN–GTNN, tiệm cận, khảo sát đồ thị, ứng dụng đạo hàm; vectơ và tọa độ trong không gian;
// số đặc trưng đo xu thế trung tâm và mức độ phân tán của mẫu số liệu ghép nhóm.
// Cấu trúc thi TN THPT 12–4–6, 90 phút. Bộ 1: on-tap-hk1.mjs; bộ 2: on-tap-hk1-02.mjs.
//   node de-thi/toan-12/sinh-de/on-tap-hk1-03.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, STAT, QUART, MODE, V, grp, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { text, line, dot, arrow, wrap, bbt, graph, draw, projector, mapPts } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, lbl, poly, right, dimH, dimV } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 12, HK = 1, BO = 3;
const FIG = `hinh/on-tap-hk${HK}-0${BO}`;
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const J = JSON.stringify;
const N9 = (e) => `Math.round((${e})*1e9)/1e9`;
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const bang = (u, n) => R`$$\begin{array}{|${n.map(() => 'c').join('|')}|}\hline ${grp(u).join(' & ')} \\\hline ${n.join(' & ')} \\\hline\end{array}$$`;
const stat = (u, n) => Function(`return ${STAT}`)()(u, n);
const quart = (u, n, p) => Function(`return ${QUART}`)()(u, n, p);
// Giá trị lớn nhất / nhỏ nhất và vị trí trên đoạn [a;b] bằng lưới.
const opt = (f, a, b, k = 200000, s = 1) => { let x = a; for (let i = 0; i <= k; i++) { const t = a + ((b - a) * i) / k; if (s * f(t) > s * f(x)) x = t; } return { x, v: f(x) }; };
const vmax = (f, a, b) => opt(f, a, b, 200000, 1);
const vmin = (f, a, b) => opt(f, a, b, 200000, -1);
const sub = (p, q) => p.map((x, i) => x - q[i]);
const add = (p, q) => p.map((x, i) => x + q[i]);
const mul = (k, p) => p.map((x) => k * x);
const dp = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
const len = (p) => Math.sqrt(dp(p, p));
const eqv = (p, q) => p.every((x, i) => near(x, q[i]));

// ================= HÌNH =================
const H = {};
// Biểu đồ cột ghép nhóm (histogram).
function histo(u, n, xName, yName) {
  const x0 = 60, y0 = 270, bw = 62, hMax = 200, top = Math.ceil(Math.max(...n) / 5) * 5, Y = (v) => y0 - (v / top) * hMax;
  let s = '';
  for (let v = 0; v <= top; v += 5) s += line(x0, Y(v), x0 + bw * n.length + 14, Y(v), { w: 0.6, color: '#ccc' }) + text(x0 - 8, Y(v), String(v), { it: false, size: 14, anchor: 'end' });
  n.forEach((v, i) => {
    s += poly([[x0 + i * bw, y0], [x0 + i * bw, Y(v)], [x0 + (i + 1) * bw, Y(v)], [x0 + (i + 1) * bw, y0]], { fill: '#a9c8ea', w: 1.3 });
    s += text(x0 + (i + 0.5) * bw, Y(v) - 11, String(v), { it: false, size: 15 });
  });
  u.forEach((v, i) => { s += text(x0 + i * bw, y0 + 16, String(v), { it: false, size: 15 }); });
  const W = x0 + bw * n.length + 60;
  s += arrow(x0, y0, W - 20, y0, { w: 1.4 }) + arrow(x0, y0, x0, Y(top) - 26, { w: 1.4 });
  s += text(x0 + 10, Y(top) - 26, yName, { it: false, size: 14, anchor: 'start' }) + text(W - 20, y0 + 40, xName, { it: false, size: 14, anchor: 'end' });
  return wrap(W, y0 + 56, s);
}
const blue = { color: '#1f5fa8' }, red = { color: '#c0392b', w: 2.2 };

// ---- Mức 1 ----
H['tb-cau-01'] = bbt({ xs: ['−∞', '0', '4', '+∞'], d: ['', '+', '0', '−', '0', '+', ''],
  y: [{ v: '−∞', pos: 'bot' }, { v: '5', pos: 'top' }, { v: '−3', pos: 'bot' }, { v: '+∞', pos: 'top' }] });
H['tb-cau-04'] = graph({ xr: [-1.8, 3.8], yr: [-3.2, 3.4], sx: 58, sy: 40, fns: [{ f: (x) => -(x ** 3) + 3 * x * x - 2 }],
  guides: [[2, 2]], dots: [[0, -2], [2, 2]], oPos: [-11, -12], xt: [{ v: 2, t: '2', dx: 0, dy: 16 }], yt: [{ v: 2, t: '2' }, { v: -2, t: '−2', dx: -10, dy: 2 }] });
const tetra = { A: [165, 25], B: [40, 215], C: [160, 280], D: [300, 205] };
H['tb-cau-05'] = draw({ pts: tetra, segs: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }]] });
H['tb-cau-09'] = histo([10, 20, 30, 40, 50], [5, 9, 15, 11], 'Thời gian (phút)', 'Số học sinh');
{ // máng nước
  let s = poly([[60, 50], [60, 150], [330, 150], [330, 50]], { color: '#fff', w: 0.1, fill: '#eaf3fb' });
  s += seg([60, 50], [60, 150], { w: 3 }) + seg([60, 150], [330, 150], { w: 3 }) + seg([330, 150], [330, 50], { w: 3 });
  s += lbl(42, 100, 'x', { size: 19 }) + lbl(348, 100, 'x', { size: 19 }) + lbl(195, 172, '36 − 2x', { size: 17 }) + lbl(195, 24, 'Mặt cắt ngang của máng (đơn vị: cm)', { size: 15 });
  H['tb-cau-18'] = wrap(390, 195, s);
}
{ // ba lực đôi một vuông góc
  const O = [110, 200], p1 = [50, 260], p2 = [320, 200], p3 = [110, 40];
  let s = arrow(...O, ...p1, red) + arrow(...O, ...p2, red) + arrow(...O, ...p3, red) + dot(...O);
  s += T(O, 'O', -14, -6) + lbl(p1[0] + 8, p1[1] + 18, 'F₁ = 2 N') + lbl(p2[0] - 12, p2[1] - 18, 'F₂ = 3 N') + lbl(p3[0] + 16, p3[1] + 12, 'F₃ = 6 N', { anchor: 'start' });
  H['tb-cau-21'] = wrap(380, 295, s);
}
// ---- Mức 2 ----
{
  const f = (x) => x - 1 + 4 / (x - 1);
  H['kha-cau-04'] = graph({ xr: [-4.4, 6.4], yr: [-8, 8], sx: 34, sy: 20,
    fns: [{ f, dom: [-4.4, 0.999] }, { f, dom: [1.001, 6.4] }], vl: [1], ll: [[1, -1]], guides: [[3, 4], [-1, -4]], dots: [[3, 4], [-1, -4]], oPos: [-11, -11],
    xt: [{ v: -1, t: '−1', dx: 2, dy: -14 }, { v: 1, t: '1', dx: 10, dy: 15 }, { v: 3, t: '3', dx: 0, dy: 16 }], yt: [{ v: 4, t: '4' }, { v: -4, t: '−4', dx: 9, anchor: 'start' }] });
}
{
  const pt = { A: [165, 25], B: [40, 215], C: [160, 280], D: [300, 205], M: [230, 242.5] };
  H['kha-cau-05'] = draw({ pts: pt, segs: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }], ['A', 'M', blue]], dots: ['M'], labels: { M: [13, 10] } });
}
H['kha-cau-13'] = bbt({ xs: ['−∞', '−1', '2', '+∞'], d: ['', '+', '0', '−', '0', '+', ''],
  y: [{ v: '−∞', pos: 'bot' }, { v: '4', pos: 'top' }, { v: '−5', pos: 'bot' }, { v: '+∞', pos: 'top' }] });
{ // radar và đường bay (nhìn phối cảnh)
  const P = projector([2.7, 0], [-1.3, 1.1], [0, -5]);
  const O = P(0, 0, 0), A = P(-60, 20, 8), B = P(20, 20, 8), A0 = P(-60, 20, 0);
  let s = arrow(...P(-75, 0, 0), ...P(65, 0, 0), { w: 1.3 }) + arrow(...P(0, -15, 0), ...P(0, 50, 0), { w: 1.3 }) + arrow(...O, ...P(0, 0, 22), { w: 1.3 });
  s += seg(A, B, { dash: '7 5', color: '#1f5fa8' }) + arrow(...A, ...P(-30, 20, 8), blue) + seg(A, A0, { dash: '3 4', w: 1.1 }) + dot(...A) + dot(...O, { r: 5, color: '#c0392b' });
  s += T(O, 'O', 11, 15) + T(A, 'A', -6, -15) + T(P(65, 0, 0), 'x', 6, 14) + T(P(0, 50, 0), 'y', -12, 4) + T(P(0, 0, 22), 'z', 12, 2) + lbl(O[0] + 52, O[1] + 16, '(ra-đa)', { size: 15 });
  H['kha-cau-15'] = wrap(440, 230, s, -250, -130);
}
H['kha-cau-16'] = histo([0, 1, 2, 3, 4, 5], [6, 12, 14, 6, 2], 'Thời gian (giờ)', 'Số học sinh');
{ // tấm bìa 45 × 24, cắt 4 góc
  const k = 7, X0 = 60, Y0 = 40, X1 = X0 + 45 * k, Y1 = Y0 + 24 * k, c = 5.5 * k;
  let s = `<rect x="${X0}" y="${Y0}" width="${45 * k}" height="${24 * k}" fill="#fdf0d5" stroke="#000" stroke-width="1.8"/>`;
  for (const [x, y] of [[X0, Y0], [X1 - c, Y0], [X0, Y1 - c], [X1 - c, Y1 - c]]) s += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="#c9c9c9" stroke="#000" stroke-width="1.4"/>`;
  s += line(X0 + c, Y0 + c, X1 - c, Y0 + c, { dash: true }) + line(X0 + c, Y1 - c, X1 - c, Y1 - c, { dash: true }) + line(X0 + c, Y0 + c, X0 + c, Y1 - c, { dash: true }) + line(X1 - c, Y0 + c, X1 - c, Y1 - c, { dash: true });
  s += lbl(X0 + c / 2, Y0 - 12, 'x', { size: 18 }) + lbl(X1 + 14, Y0 + c / 2, 'x', { size: 18 }) + dimH(X0, X1, Y1 + 26, '45 cm') + dimV(X0 - 30, Y0, Y1, '24 cm');
  H['kha-cau-18'] = wrap(X1 + 40, Y1 + 46, s);
}
{ // thiết bị treo bằng 4 dây
  const S = [200, 40], q = [[70, 200], [240, 230], [330, 170], [160, 140]];
  let s = poly(q, { color: '#777', w: 1.2 });
  q.forEach((p) => { s += seg(S, p, { w: 1.8 }); });
  const O = [200, 185];
  s += seg(S, O, { dash: '5 4', w: 1.2 }) + arrow(...O, 200, 275, red) + dot(...S) + lbl(S[0], S[1] - 16, 'S', { size: 18 }) + lbl(216, 262, 'P', { size: 19, anchor: 'start' });
  H['kha-cau-21'] = wrap(400, 290, s);
}
// ---- Mức 3 ----
H['gioi-cau-01'] = graph({ xr: [-2.6, 6.6], yr: [-10.5, 5], sx: 42, sy: 18, fns: [{ f: (x) => (x + 1) * (x - 5) }], guides: [[2, -9]], dots: [[-1, 0], [5, 0], [2, -9]], oPos: [-11, -11],
  xt: [{ v: -1, t: '−1', dx: -12, dy: -13 }, { v: 2, t: '2', dx: 0, dy: -13 }, { v: 5, t: '5', dx: 10, dy: -13 }], yt: [{ v: -9, t: '−9' }] });
{
  const f = (x) => x + 4 / (x + 1);
  H['gioi-cau-05'] = graph({ xr: [-6.2, 4.6], yr: [-8, 8], sx: 34, sy: 20,
    fns: [{ f, dom: [-6.2, -1.001] }, { f, dom: [-0.999, 4.6] }], vl: [-1], ll: [[1, 0]], guides: [[1, 3]], dots: [[1, 3], [0, 4]], oPos: [11, 13],
    xt: [{ v: -1, t: '−1', dx: -12, dy: 15 }, { v: 1, t: '1', dx: 0, dy: 16 }], yt: [{ v: 3, t: '3' }, { v: 4, t: '4', dy: -4 }] });
}
const boxEdges = (hid) => [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['D', "D'"]]
  .map(([p, q]) => [p, q, p === hid || q === hid ? { dash: true } : {}]);
{
  const P = projector([180, 0], [85, -55], [0, -180]);
  const c = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], "A'": [0, 0, 1], "B'": [1, 0, 1], "C'": [1, 1, 1], "D'": [0, 1, 1], M: [1, 0, 0.5] };
  H['gioi-cau-06'] = draw({ pts: mapPts(P, c), segs: boxEdges('D').concat([['A', 'M', blue], ['B', "D'", { color: '#c0392b', dash: true }]]), dots: ['M'],
    labels: { A: [-14, 12], B: [8, 16], C: [16, 4], D: [-6, 16], "A'": [-16, -4], "B'": [14, 8], "C'": [16, -6], "D'": [-10, -14], M: [17, 0] } });
}
H['gioi-cau-07'] = draw({ pts: { S: [175, 25], A: [40, 220], B: [190, 285], C: [315, 200] }, segs: [['S', 'A'], ['S', 'B'], ['S', 'C'], ['A', 'B'], ['B', 'C'], ['A', 'C', { dash: true }]] });
{ // ngôi nhà mái dốc
  const P = projector([-22, 17], [40, 0], [0, -32]);
  // x: chiều dài (hướng ra trước), y: chiều ngang, z: chiều cao
  const pt = mapPts(P, { O: [0, 0, 0], B: [8, 0, 0], K: [8, 6, 0], C: [0, 6, 0], M: [0, 0, 4], N: [8, 0, 4], Q: [8, 6, 4], U: [0, 6, 4], E: [0, 3, 6], F: [8, 3, 6] });
  const s = [['O', 'B', 1], ['B', 'K'], ['K', 'C'], ['C', 'O', 1], ['O', 'M', 1], ['B', 'N'], ['K', 'Q'], ['C', 'U'], ['M', 'N'], ['Q', 'U'], ['N', 'Q'], ['U', 'M'], ['M', 'E'], ['E', 'U'], ['N', 'F'], ['F', 'Q'], ['E', 'F']];
  const segs = s.map(([p, q, d]) => [p, q, d ? { dash: true } : {}]);
  let ex = arrow(...pt.B, ...P(10.5, 0, 0), { w: 1.3 }) + arrow(...pt.C, ...P(0, 8, 0), { w: 1.3 }) + arrow(...pt.M, ...P(0, 0, 7), { w: 1.3 });
  ex += T(P(10.5, 0, 0), 'x', -12, 2) + T(P(0, 8, 0), 'y', 4, 16) + T(P(0, 0, 7), 'z', -12, 4) + seg(pt.K, pt.E, { color: '#c0392b', w: 2, dash: '7 4' });
  H['gioi-cau-15'] = draw({ pts: pt, segs, extra: ex, pad: 90, labels: { O: [-4, -14], B: [-4, 15], K: [10, 14], C: [16, -8], M: [-14, 0], N: [-15, 2], Q: [15, 8], U: [17, -2], E: [-4, -15], F: [-4, -15] } });
}
{ // cổng parabol
  const X = (x) => 200 + x * 50, Y = (y) => 270 - y * 50, f = (x) => 4.5 - (x * x) / 2;
  let d = '';
  for (let i = 0; i <= 120; i++) { const x = -3 + i / 20; d += `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(f(x)).toFixed(1)} `; }
  let s = poly([[X(-1.4), Y(0)], [X(-1.4), Y(f(1.4))], [X(1.4), Y(f(1.4))], [X(1.4), Y(0)]], { fill: '#cfe3f7', color: '#1f5fa8' });
  s += `<path d="${d}" fill="none" stroke="#000" stroke-width="2.4"/>` + line(X(-3.3), Y(0), X(3.3), Y(0), { w: 1.6 }) + dimH(X(-3), X(3), Y(0) + 24, '6 m') + line(X(0), Y(0), X(0), Y(4.5), { dash: '4 4', w: 1 });
  s += `<rect x="${X(0) - 22}" y="${Y(3.9) - 10}" width="44" height="20" fill="#fff"/>` + lbl(X(0), Y(3.9), '4,5 m', { size: 15 });
  H['gioi-cau-18'] = wrap(400, 315, s);
}
{ // hai thiết bị bay
  const P = projector([1.3, 0], [0.8, -0.55], [0, -1.3]);
  const O = P(0, 0, 0), A = P(0, 0, 100), B = P(200, 0, 0);
  let s = arrow(...O, ...P(260, 0, 0), { w: 1.3 }) + arrow(...O, ...P(0, 190, 0), { w: 1.3 }) + arrow(...O, ...P(0, 0, 150), { w: 1.3 });
  s += arrow(...A, ...P(70, 0, 100), red) + arrow(...B, ...P(200, 70, 0), blue) + dot(...A) + dot(...B);
  s += T(O, 'O', -12, 10) + T(A, 'A', -14, 0) + T(B, 'B', 0, 18) + T(P(260, 0, 0), 'x', 6, 14) + T(P(0, 190, 0), 'y', 14, -2) + T(P(0, 0, 150), 'z', 12, 2);
  H['gioi-cau-20'] = wrap(400, 260, s, -40, -220);
}
{
  const pt = { O: [165, 25], A: [40, 215], B: [160, 285], C: [305, 200] };
  pt.M = [pt.O[0] + (2 / 3) * (pt.A[0] - pt.O[0]), pt.O[1] + (2 / 3) * (pt.A[1] - pt.O[1])];
  pt.N = [(pt.B[0] + pt.C[0]) / 2, (pt.B[1] + pt.C[1]) / 2];
  pt.I = [(pt.M[0] + pt.N[0]) / 2, (pt.M[1] + pt.N[1]) / 2];
  H['gioi-cau-21'] = draw({ pts: pt, segs: [['O', 'A'], ['O', 'B'], ['O', 'C'], ['A', 'B'], ['B', 'C'], ['A', 'C', { dash: true }], ['M', 'N', { color: '#1f5fa8', dash: true }]], dots: ['M', 'N', 'I'], labels: { M: [-16, -4], N: [13, 11], I: [6, -15] } });
}

// =====================================================================
// MỨC ĐỘ 1 (Đề 7)
// =====================================================================
const T1 = [];
T1.push(nhan(mc(R`Cho hàm số $y=f(x)$ có bảng biến thiên như hình bên. Điểm cực đại của ĐỒ THỊ hàm số đã cho có tọa độ là`,
  '$(0;5)$', ['$(4;-3)$', '$(5;0)$', '$(-3;4)$'], 0,
  R`$f'(x)$ đổi dấu từ dương sang âm khi qua $x=0$ và $f(0)=5$ nên điểm cực đại của đồ thị là $(0;5)$. Điểm $(4;-3)$ là điểm cực tiểu; $(5;0)$ viết ngược thứ tự hoành độ và tung độ.`,
  img('tb', 1)), 'NB', 'Đọc điểm cực trị của đồ thị từ bảng biến thiên', 'Cực trị của hàm số; bảng biến thiên'));
chk(near(vmin((x) => Math.exp(x) - 2 * x, 0, 2).v, 2 - 2 * Math.LN2), 'tb c2: min e^x-2x');
T1.push(nhan(mc(R`Giá trị nhỏ nhất của hàm số $y=e^x-2x$ trên đoạn $[0;2]$ bằng`,
  R`$2-2\ln 2$`, [R`$1$`, R`$e^2-4$`, R`$\ln 2$`], 2,
  R`$y'=e^x-2=0\Leftrightarrow x=\ln2\in[0;2]$. Ta có $y(0)=1$, $y(\ln2)=2-2\ln2\approx0{,}61$, $y(2)=e^2-4\approx3{,}39$. Giá trị nhỏ nhất là $2-2\ln2$. Số $\ln2$ là điểm đạt giá trị nhỏ nhất, không phải giá trị nhỏ nhất.`),
  'TH', 'Tìm giá trị nhỏ nhất của hàm số chứa mũ trên một đoạn', 'Giá trị lớn nhất, giá trị nhỏ nhất của hàm số'));
chk(near((1e6 ** 2 + 3e6 - 1) / (1e6 - 1) - (1e6 + 4), 0, 1e-4), 'tb c3: tiệm cận xiên y=x+4');
T1.push(nhan(mc(R`Đường tiệm cận xiên của đồ thị hàm số $y=\dfrac{x^2+3x-1}{x-1}$ là đường thẳng`,
  '$y=x+4$', ['$y=x+3$', '$y=x+2$', '$y=x-4$'], 1,
  R`Chia đa thức: $y=x+4+\dfrac{3}{x-1}$. Vì $\lim\limits_{x\to\pm\infty}\dfrac{3}{x-1}=0$ nên tiệm cận xiên là $y=x+4$. Phương án $y=x+3$ là chỉ lấy hệ số của $x$ ở tử, chưa thực hiện phép chia.`),
  'TH', 'Tìm tiệm cận xiên của đồ thị hàm số', 'Đường tiệm cận xiên'));
chk([0, 2].every((x) => near(-3 * x * x + 6 * x, 0)) && near(-8 + 12 - 2, 2), 'tb c4: cực trị (0;-2), (2;2)');
T1.push(nhan(mc(R`Đường cong trong hình bên là đồ thị của hàm số nào dưới đây?`,
  '$y=-x^3+3x^2-2$', ['$y=x^3-3x^2-2$', '$y=-x^3-3x^2-2$', R`$y=\dfrac{x+1}{x-2}$`], 3,
  R`Đường cong đi xuống khi $x\to+\infty$ nên là đồ thị hàm bậc ba có hệ số $a<0$. Đồ thị đi qua $(0;-2)$ và có điểm cực đại $(2;2)$. Hàm số $y=-x^3+3x^2-2$ có $y'=-3x(x-2)$ và $y(2)=2$, thỏa mãn. Hàm số $y=-x^3-3x^2-2$ đạt cực trị tại $x=-2$ nên bị loại.`,
  img('tb', 4)), 'NB', 'Nhận dạng đồ thị hàm số bậc ba', 'Khảo sát và vẽ đồ thị hàm số bậc ba'));
T1.push(nhan(mc(R`Cho tứ diện $ABCD$ (hình bên). Vectơ $\overrightarrow{AB}+\overrightarrow{BC}+\overrightarrow{CD}$ bằng`,
  R`$\overrightarrow{AD}$`, [R`$\overrightarrow{AC}$`, R`$\overrightarrow{DA}$`, R`$\overrightarrow{BD}$`], 2,
  R`Áp dụng quy tắc ba điểm hai lần: $\overrightarrow{AB}+\overrightarrow{BC}+\overrightarrow{CD}=\overrightarrow{AC}+\overrightarrow{CD}=\overrightarrow{AD}$. Phương án $\overrightarrow{DA}$ ngược hướng.`,
  img('tb', 5)), 'NB', 'Rút gọn tổng vectơ bằng quy tắc ba điểm', 'Phép cộng vectơ trong không gian'));
T1.push(nhan(mc(R`Trong không gian $Oxyz$, điểm đối xứng với điểm $M(2;-5;3)$ qua mặt phẳng $(Oyz)$ có tọa độ là`,
  '$(-2;-5;3)$', ['$(2;5;-3)$', '$(0;-5;3)$', '$(-2;5;-3)$'], 0,
  R`Đối xứng qua mặt phẳng $(Oyz)$ thì chỉ hoành độ đổi dấu: $(-2;-5;3)$. Điểm $(2;5;-3)$ đối xứng với $M$ qua trục $Ox$; điểm $(0;-5;3)$ là hình chiếu của $M$ trên $(Oyz)$.`),
  'NB', 'Tìm điểm đối xứng qua mặt phẳng tọa độ', 'Tọa độ của điểm trong không gian'));
chk(eqv(sub(mul(3, [2, -3, 1]), [-1, 0, 4]), [7, -9, -1]), 'tb c7: 3a-b');
T1.push(nhan(mc(R`Trong không gian $Oxyz$, cho hai vectơ $\vec a=(2;-3;1)$ và $\vec b=(-1;0;4)$. Tọa độ của vectơ $3\vec a-\vec b$ là`,
  '$(7;-9;-1)$', ['$(5;-9;7)$', '$(7;-9;7)$', '$(3;-3;-3)$'], 3,
  R`$3\vec a=(6;-9;3)$ nên $3\vec a-\vec b=(6+1;-9-0;3-4)=(7;-9;-1)$. Phương án $(5;-9;7)$ là $3\vec a+\vec b$; phương án $(3;-3;-3)$ là $\vec a-\vec b$.`),
  'NB', 'Thực hiện phép toán vectơ theo tọa độ', 'Biểu thức tọa độ của các phép toán vectơ'));
chk(eqv(add([1, 2, 0], mul(1 / 3, sub([7, -1, 6], [1, 2, 0]))), [3, 1, 2]), 'tb c8: vị trí sau 10 giây');
T1.push(nhan(mc(R`Trong không gian $Oxyz$ (đơn vị: mét), một thiết bị bay không người lái bay thẳng đều từ điểm $A(1;2;0)$ đến điểm $B(7;-1;6)$ trong $30$ giây. Sau $10$ giây kể từ khi rời $A$, thiết bị ở điểm có tọa độ là`,
  '$(3;1;2)$', ['$(2;-1;2)$', '$(4;0{,}5;3)$', '$(5;0;4)$'], 1,
  R`Sau $10$ giây, thiết bị đi được $\dfrac13$ quãng đường: $\overrightarrow{AM}=\dfrac13\overrightarrow{AB}=(2;-1;2)$, suy ra $M(3;1;2)$. Phương án $(2;-1;2)$ là tọa độ của $\overrightarrow{AM}$, chưa cộng tọa độ điểm $A$; phương án $(4;0{,}5;3)$ là trung điểm của $AB$.`),
  'TH', 'Xác định vị trí của vật chuyển động thẳng đều bằng tọa độ', 'Ứng dụng tọa độ vectơ vào bài toán thực tế', { thuc_te: true }));
T1.push(nhan(mc(R`Biểu đồ bên biểu diễn thời gian đọc sách mỗi ngày của $40$ học sinh (mỗi cột là một nhóm $[a;b)$ theo hai mốc ở chân cột). Mốt của mẫu số liệu ghép nhóm này là`,
  '$36$', ['$35$', '$34$', '$15$'], 1,
  R`Nhóm chứa mốt là $[30;40)$ (tần số $15$). $M_o=30+\dfrac{15-9}{(15-9)+(15-11)}\cdot10=36$ (phút). Phương án $35$ là giá trị đại diện của nhóm; phương án $15$ là tần số lớn nhất.`,
  { verify: `${MODE}([10,20,30,40,50],[5,9,15,11])`, ...img('tb', 9) }), 'TH', 'Tìm mốt của mẫu số liệu ghép nhóm từ biểu đồ', 'Mốt của mẫu số liệu ghép nhóm', { thuc_te: true }));
{
  const u = [2, 4, 6, 8, 10], n = [3, 7, 6, 4];
  T1.push(nhan(mc(R`Khoảng cách từ nhà đến trường của $20$ học sinh được ghép nhóm trong bảng sau (hàng trên là các nhóm khoảng cách, đơn vị: km; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Số trung bình của mẫu số liệu ghép nhóm trên là`,
    R`$6{,}1$`, [R`$5{,}1$`, R`$7{,}1$`, '$6$'], 0,
    R`Giá trị đại diện: $3;\ 5;\ 7;\ 9$. $\bar x=\dfrac{3\cdot3+7\cdot5+6\cdot7+4\cdot9}{20}=\dfrac{122}{20}=6{,}1$ (km). Lấy đầu mút trái làm đại diện sẽ ra $5{,}1$; lấy đầu mút phải sẽ ra $7{,}1$.`,
    { verify: `${STAT}(${J(u)},${J(n)}).m` }), 'TH', 'Tính số trung bình của mẫu số liệu ghép nhóm', 'Số trung bình của mẫu số liệu ghép nhóm', { thuc_te: true }));
}
{
  const u = [150, 155, 160, 165, 170, 175], n = [4, 9, 14, 8, 5];
  chk(quart(u, n, 0.5) >= 160 && quart(u, n, 0.5) < 165, 'tb c11: trung vị thuộc [160;165)');
  T1.push(nhan(mc(R`Chiều cao của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm chiều cao, đơn vị: cm; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Nhóm chứa trung vị của mẫu số liệu ghép nhóm trên là`,
    '$[160;165)$', ['$[155;160)$', '$[165;170)$', '$[170;175)$'], 3,
    R`Cỡ mẫu $n=40$ nên $\dfrac n2=20$. Tần số tích lũy: $4;\ 13;\ 27;\ 35;\ 40$. Giá trị $20$ lần đầu bị vượt qua ở nhóm $[160;165)$, đó là nhóm chứa trung vị.`),
    'NB', 'Xác định nhóm chứa trung vị', 'Trung vị của mẫu số liệu ghép nhóm', { thuc_te: true }));
}
{
  const v = (t) => 3 * t * t - 12 * t + 15;
  chk(near(vmin(v, 0, 10).v, 3), 'tb c12: vận tốc nhỏ nhất 3');
  T1.push(nhan(mc(R`Một chất điểm chuyển động thẳng theo phương trình $s(t)=t^3-6t^2+15t$, trong đó $t\ge0$ tính bằng giây và $s$ tính bằng mét. Vận tốc nhỏ nhất của chất điểm bằng`,
    '$3$ m/s', ['$2$ m/s', '$15$ m/s', '$10$ m/s'], 2,
    R`$v(t)=s'(t)=3t^2-12t+15=3(t-2)^2+3\ge3$, dấu bằng khi $t=2$. Vậy vận tốc nhỏ nhất là $3$ m/s. Số $2$ là thời điểm đạt giá trị nhỏ nhất; $15$ m/s là vận tốc tại $t=0$.`,
    {}), 'TH', 'Tìm vận tốc nhỏ nhất của chuyển động', 'Ứng dụng đạo hàm trong chuyển động', { thuc_te: true }));
}
T1.push(nhan(tf(R`Cho hàm số $y=\dfrac{2x+3}{x-1}$ có đồ thị $(C)$.`,
  [R`Đường thẳng $x=1$ là tiệm cận đứng của $(C)$.`, R`Hàm số đồng biến trên mỗi khoảng $(-\infty;1)$ và $(1;+\infty)$.`, R`$(C)$ cắt trục hoành tại điểm $\left(-\dfrac32;0\right)$.`, R`Tâm đối xứng của $(C)$ là điểm $I(1;2)$.`],
  [true, false, true, true],
  R`a) Đúng: $\lim\limits_{x\to1^+}y=+\infty$. b) Sai: $y'=\dfrac{-5}{(x-1)^2}<0$ nên hàm số nghịch biến trên từng khoảng xác định. c) Đúng: $y=0\Leftrightarrow 2x+3=0\Leftrightarrow x=-\dfrac32$. d) Đúng: tiệm cận đứng $x=1$, tiệm cận ngang $y=2$, giao điểm $I(1;2)$ là tâm đối xứng.`,
  { verify: '(()=>{const f=x=>(2*x+3)/(x-1),r=x=>Math.abs(f(x))<1e-9;return [f(1+1e-9)>1e8, f(3)>f(2)&&f(0)>f(-1), r(-1.5), [0.5,2,7].every(h=>Math.abs(f(1+h)+f(1-h)-4)<1e-9)]})()' }),
  'TH', 'Xét tính chất của hàm phân thức bậc nhất trên bậc nhất', 'Tiệm cận, tính đơn điệu, tâm đối xứng của đồ thị'));
{
  const L = (x) => -(x ** 3) + 12 * x * x + 60 * x - 100;
  T1.push(nhan(tf(R`Lợi nhuận (đơn vị: triệu đồng) của một xưởng khi sản xuất $x$ trăm sản phẩm mỗi tháng được mô hình hóa bởi $L(x)=-x^3+12x^2+60x-100$, với $0\le x\le 15$.`,
    [R`$L'(x)=-3x^2+24x+60$.`, R`Lợi nhuận tăng khi $x$ tăng từ $0$ đến $10$.`, R`Xưởng đạt lợi nhuận lớn nhất khi sản xuất $1\,200$ sản phẩm mỗi tháng.`, R`Lợi nhuận lớn nhất mỗi tháng là $700$ triệu đồng.`],
    [true, true, false, true],
    R`a) Đúng. b) Đúng: $L'(x)=-3(x-10)(x+2)>0$ với $x\in(0;10)$. c) Sai: $L'(x)$ đổi dấu từ dương sang âm tại $x=10$, tức là $1\,000$ sản phẩm. d) Đúng: $L(10)=-1000+1200+600-100=700$.`,
    { verify: `[Math.abs((${(L).toString()})(3+1e-6)-(${(L).toString()})(3-1e-6))/2e-6-105<1e-3, [1,5,9].every(x=>-3*x*x+24*x+60>0), ${vmax(L, 0, 15).x.toFixed(3)}===12, ${Math.round(vmax(L, 0, 15).v)}===700]` }),
    'TH', 'Bài toán lợi nhuận lớn nhất của hàm bậc ba', 'Ứng dụng đạo hàm vào bài toán thực tế', { thuc_te: true }));
}
{
  const A = [2, 0, 1], B = [0, 2, 3], C = [4, 2, 1], u = sub(B, A), v = sub(C, A);
  chk(eqv(u, [-2, 2, 2]) && near(dp(u, v), 0) && near(len(u) * len(v) / 2, 2 * Math.sqrt(6)) && eqv(mul(0.5, add(B, C)), [2, 2, 2]), 'tb c15');
  T1.push(nhan(tf(R`Trong không gian $Oxyz$, cho ba điểm $A(2;0;1)$, $B(0;2;3)$, $C(4;2;1)$.`,
    [R`$\overrightarrow{AB}=(-2;2;2)$.`, R`Trung điểm của đoạn thẳng $BC$ là $M(2;2;1)$.`, R`Tam giác $ABC$ vuông tại $A$.`, R`Diện tích tam giác $ABC$ bằng $4\sqrt6$.`],
    [true, false, true, false],
    R`a) Đúng. b) Sai: $M(2;2;2)$. c) Đúng: $\overrightarrow{AC}=(2;2;0)$ và $\overrightarrow{AB}\cdot\overrightarrow{AC}=-4+4+0=0$. d) Sai: $S=\dfrac12 AB\cdot AC=\dfrac12\cdot2\sqrt3\cdot2\sqrt2=2\sqrt6$.`),
    'TH', 'Xét tam giác bằng tọa độ', 'Tọa độ vectơ, trung điểm, tích vô hướng'));
}
{
  const u = [10, 12, 14, 16, 18], a = [2, 8, 8, 2], b = [5, 5, 5, 5], sa_ = stat(u, a), sb = stat(u, b);
  chk(near(sa_.m, 14) && near(sb.m, 14) && near(sa_.v, 2.6) && near(sb.v, 5), 'tb c16');
  T1.push(nhan(tf(R`Thời gian lắp ráp một sản phẩm (đơn vị: phút) trong $20$ lần của hai công nhân An và Bình được ghép nhóm như sau. Công nhân An:` + bang(u, a) + R`Công nhân Bình:` + bang(u, b),
    [R`Thời gian lắp ráp trung bình của hai công nhân bằng nhau.`, R`Khoảng biến thiên của mẫu số liệu của An nhỏ hơn của Bình.`, R`Phương sai của mẫu số liệu của An bằng $2{,}6$.`, R`Dựa vào độ lệch chuẩn, thời gian lắp ráp của An ổn định hơn của Bình.`],
    [true, false, true, true],
    R`a) Đúng: cả hai đều có $\bar x=14$. b) Sai: cả hai đều có khoảng biến thiên $18-10=8$. c) Đúng: $s^2=\dfrac{2\cdot9+8\cdot1+8\cdot1+2\cdot9}{20}=2{,}6$. d) Đúng: phương sai của Bình bằng $5$, lớn hơn $2{,}6$ nên độ lệch chuẩn của An nhỏ hơn.`),
    'TH', 'So sánh độ phân tán của hai mẫu số liệu ghép nhóm', 'Khoảng biến thiên, phương sai, độ lệch chuẩn', { thuc_te: true }));
}
{
  const f = (x) => x ** 4 - 2 * x * x + 3, M = vmax(f, -2, 2).v, m = vmin(f, -2, 2).v;
  T1.push(nhan(sa(R`Gọi $M$ và $m$ lần lượt là giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y=x^4-2x^2+3$ trên đoạn $[-2;2]$. Tính $M+m$.`, ['13'],
    R`$y'=4x(x-1)(x+1)=0\Leftrightarrow x\in\{-1;0;1\}$. $y(\pm2)=11$, $y(\pm1)=2$, $y(0)=3$. Do đó $M=11$, $m=2$ và $M+m=13$.`,
    { verify: String(Math.round((M + m) * 1e6) / 1e6) }), 'TH', 'Tìm giá trị lớn nhất, nhỏ nhất trên đoạn', 'Giá trị lớn nhất, giá trị nhỏ nhất của hàm số'));
}
{
  const s = vmax((x) => x * (36 - 2 * x), 0, 18);
  T1.push(nhan(sa(R`Từ một tấm tôn phẳng rộng $36$ cm, người ta gấp hai bên lên để làm một máng nước có mặt cắt ngang là hình chữ nhật hở phía trên như hình bên. Diện tích mặt cắt ngang lớn nhất bằng bao nhiêu cm$^2$?`, ['162'],
    R`Diện tích mặt cắt: $S(x)=x(36-2x)$ với $0<x<18$. $S'(x)=36-4x=0\Leftrightarrow x=9$, $S'$ đổi dấu từ dương sang âm. Vậy $\max S=S(9)=9\cdot18=162$ (cm$^2$).`,
    { verify: String(Math.round(s.v * 1e6) / 1e6), ...img('tb', 18) }), 'VD', 'Bài toán tối ưu diện tích', 'Ứng dụng đạo hàm giải bài toán thực tiễn', { thuc_te: true }));
}
T1.push(nhan(sa(R`Hai đường tiệm cận (đứng và ngang) của đồ thị hàm số $y=\dfrac{4x-1}{x+3}$ cùng với hai trục tọa độ tạo thành một hình chữ nhật. Diện tích hình chữ nhật đó bằng bao nhiêu?`, ['12'],
  R`Tiệm cận đứng $x=-3$, tiệm cận ngang $y=4$. Hình chữ nhật có hai kích thước $3$ và $4$ nên diện tích bằng $12$.`,
  { verify: 'Math.abs(-3)*4' }), 'TH', 'Kết hợp tiệm cận với diện tích hình', 'Đường tiệm cận đứng, tiệm cận ngang'));
{
  const z = 2, A = [2, 3, 1], B = [3, -1, 4];
  chk(near(len(sub([0, 0, z], A)), len(sub([0, 0, z], B))), 'tb c20: M(0;0;2)');
  T1.push(nhan(sa(R`Trong không gian $Oxyz$, điểm $M$ thuộc trục $Oz$ và cách đều hai điểm $A(2;3;1)$, $B(3;-1;4)$. Tìm cao độ của điểm $M$.`, ['2'],
    R`$M(0;0;z)$. $MA^2=13+(z-1)^2$, $MB^2=10+(z-4)^2$. Từ $MA^2=MB^2$ suy ra $-2z+14=-8z+26$, tức $z=2$.`,
    { verify: '((4+9+1)-(9+1+16))/(2*1-2*4)' }), 'TH', 'Tìm điểm trên trục cách đều hai điểm', 'Khoảng cách giữa hai điểm trong không gian'));
}
T1.push(nhan(sa(R`Ba lực $\vec F_1$, $\vec F_2$, $\vec F_3$ cùng tác dụng vào một vật tại điểm $O$, đôi một vuông góc với nhau và có độ lớn lần lượt là $2$ N, $3$ N, $6$ N (hình bên). Hợp lực của ba lực đó có độ lớn bằng bao nhiêu niutơn?`, ['7'],
  R`Chọn hệ trục theo phương ba lực: $\vec F_1+\vec F_2+\vec F_3=(2;3;6)$, độ lớn $\sqrt{4+9+36}=7$ (N).`,
  { verify: 'Math.hypot(2,3,6)', ...img('tb', 21) }), 'VD', 'Tính độ lớn hợp lực của ba lực đôi một vuông góc', 'Vectơ trong không gian và ứng dụng', { thuc_te: true }));
{
  const u = [20, 30, 40, 50, 60], n = [3, 8, 6, 3], s = stat(u, n);
  chk(near(s.v, 84.75) && s.s.toFixed(2) === '9.21', 'tb c22');
  T1.push(nhan(sa(R`Số tiền tiết kiệm trong một tháng của $20$ học sinh được cho trong bảng sau (hàng trên là các nhóm số tiền, đơn vị: nghìn đồng; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Tính độ lệch chuẩn của mẫu số liệu ghép nhóm (làm tròn kết quả đến hàng phần trăm).`, ['9,21', '9.21'],
    R`Giá trị đại diện $25;\ 35;\ 45;\ 55$; $\bar x=39{,}5$. $s^2=\dfrac{3\cdot25^2+8\cdot35^2+6\cdot45^2+3\cdot55^2}{20}-39{,}5^2=84{,}75$, suy ra $s=\sqrt{84{,}75}\approx9{,}21$.`,
    { verify: `Math.round(${STAT}(${J(u)},${J(n)}).s*100)/100` }), 'TH', 'Tính độ lệch chuẩn của mẫu số liệu ghép nhóm', 'Phương sai, độ lệch chuẩn', { thuc_te: true, bam_may: true }));
}

// =====================================================================
// MỨC ĐỘ 2 (Đề 8)
// =====================================================================
const T2 = [];
{
  const d = (x) => (x + 2) * (x - 1) ** 3 * (x - 4) ** 2;
  chk([-1.9, 0, 0.9].every((x) => d(x) < 0) && d(-3) > 0 && d(2) > 0, 'kha c1');
  T2.push(nhan(mc(R`Hàm số $y=f(x)$ có đạo hàm $f'(x)=(x+2)(x-1)^3(x-4)^2$ với mọi $x\in\mathbb{R}$. Hàm số $y=f(x)$ nghịch biến trên khoảng nào dưới đây?`,
    '$(-2;1)$', [R`$(-\infty;-2)$`, '$(1;4)$', R`$(4;+\infty)$`], 1,
    R`$(x-4)^2\ge0$ không làm đổi dấu, còn $(x-1)^3$ cùng dấu với $x-1$. Do đó $f'(x)<0\Leftrightarrow (x+2)(x-1)<0\Leftrightarrow -2<x<1$.`),
    'TH', 'Xét khoảng đơn điệu từ đạo hàm dạng tích', 'Tính đơn điệu của hàm số'));
}
chk(near(vmax((x) => x * Math.exp(-x), 0, 3).v, 1 / Math.E), 'kha c2');
T2.push(nhan(mc(R`Giá trị lớn nhất của hàm số $y=x\cdot e^{-x}$ trên đoạn $[0;3]$ bằng`,
  R`$\dfrac1e$`, [R`$\dfrac{3}{e^3}$`, '$1$', '$e$'], 3,
  R`$y'=(1-x)e^{-x}=0\Leftrightarrow x=1$. $y(0)=0$, $y(1)=\dfrac1e$, $y(3)=\dfrac3{e^3}$. Giá trị lớn nhất là $\dfrac1e$. Số $1$ là điểm đạt giá trị lớn nhất, không phải giá trị lớn nhất.`),
  'TH', 'Tìm giá trị lớn nhất của hàm số chứa mũ', 'Giá trị lớn nhất, giá trị nhỏ nhất của hàm số'));
{
  const f = (x) => (Math.sqrt(x + 4) - 2) / (x * x + x);
  chk(near(f(1e-6), 0.25, 1e-4) && Math.abs(f(-1 + 1e-7)) > 1e5 && Math.abs(f(1e8)) < 1e-9, 'kha c3');
  T2.push(nhan(mc(R`Tổng số đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y=\dfrac{\sqrt{x+4}-2}{x^2+x}$ là`,
    '$2$', ['$3$', '$1$', '$0$'], 0,
    R`Tập xác định $[-4;+\infty)\setminus\{-1;0\}$. $\lim\limits_{x\to0}y=\dfrac14$ nên $x=0$ không là tiệm cận. Tại $x=-1$ tử khác $0$, mẫu bằng $0$ nên $x=-1$ là tiệm cận đứng. $\lim\limits_{x\to+\infty}y=0$ nên $y=0$ là tiệm cận ngang. Tổng cộng $2$ đường (đáp án $3$ là tính nhầm cả $x=0$).`,
    { verify: '1+1' }), 'VD', 'Đếm số đường tiệm cận của hàm số chứa căn', 'Đường tiệm cận đứng, tiệm cận ngang'));
}
chk([3, -1].every((x) => near(1 - 4 / (x - 1) ** 2, 0)) && near((9 - 6 + 5) / 2, 4) && near((1 + 2 + 5) / -2, -4), 'kha c4');
T2.push(nhan(mc(R`Đường cong trong hình bên (hai nét đứt là hai đường tiệm cận) là đồ thị của hàm số nào dưới đây?`,
  R`$y=\dfrac{x^2-2x+5}{x-1}$`, [R`$y=\dfrac{x^2+2x+5}{x+1}$`, R`$y=\dfrac{x^2-3}{x-1}$`, R`$y=\dfrac{x^2+3}{x-1}$`], 2,
  R`Đồ thị có tiệm cận đứng $x=1$ và hai điểm cực trị $(3;4)$, $(-1;-4)$. Hàm số $y=\dfrac{x^2-2x+5}{x-1}=x-1+\dfrac4{x-1}$ có $y'=1-\dfrac4{(x-1)^2}=0\Leftrightarrow x=3$ hoặc $x=-1$, đúng với hình. Hàm số $\dfrac{x^2+3}{x-1}$ có tiệm cận xiên $y=x+1$; hàm số $\dfrac{x^2-3}{x-1}$ không có cực trị.`,
  img('kha', 4)), 'TH', 'Nhận dạng đồ thị hàm bậc hai trên bậc nhất', 'Khảo sát và vẽ đồ thị hàm phân thức'));
T2.push(nhan(mc(R`Cho tứ diện đều $ABCD$ có cạnh bằng $4$, $M$ là trung điểm của $CD$ (hình bên). Tích vô hướng $\overrightarrow{AB}\cdot\overrightarrow{AM}$ bằng`,
  '$8$', ['$16$', '$4$', R`$8\sqrt3$`], 0,
  R`$\overrightarrow{AM}=\dfrac12\left(\overrightarrow{AC}+\overrightarrow{AD}\right)$, mà $\overrightarrow{AB}\cdot\overrightarrow{AC}=\overrightarrow{AB}\cdot\overrightarrow{AD}=4\cdot4\cdot\cos60^\circ=8$. Vậy $\overrightarrow{AB}\cdot\overrightarrow{AM}=\dfrac12(8+8)=8$.`,
  { verify: '0.5*(16*0.5+16*0.5)', ...img('kha', 5) }), 'TH', 'Tính tích vô hướng trong tứ diện đều', 'Tích vô hướng của hai vectơ trong không gian'));
{
  const A = [1, 2, 3], B = [3, 0, 7], C = [4, -1, 9], u = sub(B, A), v = sub(C, A);
  chk(eqv(mul(1.5, u), v), 'kha c6: thẳng hàng');
  T2.push(nhan(mc(R`Trong không gian $Oxyz$, biết ba điểm $A(1;2;3)$, $B(3;m;7)$, $C(4;-1;n)$ thẳng hàng. Giá trị của $m+n$ bằng`,
    '$9$', ['$13$', '$7$', '$6$'], 2,
    R`$\overrightarrow{AB}=(2;m-2;4)$, $\overrightarrow{AC}=(3;-3;n-3)$ cùng phương nên $\dfrac32=\dfrac{-3}{m-2}=\dfrac{n-3}{4}$. Suy ra $m=0$, $n=9$, $m+n=9$.`,
    { verify: '0+9' }), 'TH', 'Tìm tham số để ba điểm thẳng hàng', 'Hai vectơ cùng phương trong không gian'));
}
{
  const u = [1, -1, 0], v = [0, 1, -1];
  chk(near(dp(u, v) / (len(u) * len(v)), -0.5), 'kha c7');
  T2.push(nhan(mc(R`Trong không gian $Oxyz$, cho ba điểm $A(2;1;3)$, $B(3;0;3)$, $C(2;2;2)$. Số đo góc $\widehat{BAC}$ bằng`,
    R`$120^\circ$`, [R`$60^\circ$`, R`$30^\circ$`, R`$150^\circ$`], 1,
    R`$\overrightarrow{AB}=(1;-1;0)$, $\overrightarrow{AC}=(0;1;-1)$. $\cos\widehat{BAC}=\dfrac{-1}{\sqrt2\cdot\sqrt2}=-\dfrac12$ nên $\widehat{BAC}=120^\circ$. Phương án $60^\circ$ là bỏ mất dấu âm.`,
    { verify: 'Math.round(Math.acos(-0.5)*180/Math.PI)' }), 'TH', 'Tính góc của tam giác bằng tọa độ', 'Góc giữa hai vectơ'));
}
{
  const G = mul(1 / 3, add(add([1, 2, 3], [4, -1, 2]), [1, 5, -2]));
  chk(eqv(G, [2, 2, 1]), 'kha c8');
  T2.push(nhan(mc(R`Trong không gian $Oxyz$, cho ba điểm $A(1;2;3)$, $B(4;-1;2)$, $C(1;5;-2)$. Điểm $M$ thuộc mặt phẳng $(Oxy)$ sao cho $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|$ nhỏ nhất có tọa độ là`,
    '$(2;2;0)$', ['$(2;2;1)$', '$(6;6;0)$', '$(0;2;1)$'], 3,
    R`Gọi $G$ là trọng tâm tam giác $ABC$: $G(2;2;1)$. Ta có $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|=3MG$, nhỏ nhất khi $M$ là hình chiếu của $G$ trên $(Oxy)$, tức $M(2;2;0)$. Điểm $G$ không thuộc $(Oxy)$.`),
    'VD', 'Cực trị độ dài tổng vectơ', 'Trọng tâm tam giác; hình chiếu trên mặt phẳng tọa độ'));
}
{
  const u = [40, 50, 60, 70, 80], n = [5, 9, 12, 14];
  T2.push(nhan(mc(R`Cân nặng của $40$ quả bưởi được cho trong bảng sau (hàng trên là các nhóm cân nặng, đơn vị: lạng; hàng dưới là số quả tương ứng):` + bang(u.map((x) => x / 5), n) + R`Tứ phân vị thứ ba của mẫu số liệu ghép nhóm (làm tròn đến hàng phần trăm) là`,
    R`$14{,}57$`, [R`$11{,}00$`, R`$15{,}14$`, R`$14{,}29$`], 2,
    R`Tần số tích lũy: $5;\ 14;\ 26;\ 40$; $\dfrac{3n}4=30$ nên $Q_3$ thuộc nhóm $[14;16)$: $Q_3=14+\dfrac{30-26}{14}\cdot2\approx14{,}57$ (lạng).`,
    { verify: `Math.round(${QUART}(${J(u.map((x) => x / 5))},${J(n)},0.75)*100)/100` }), 'TH', 'Tính tứ phân vị của mẫu số liệu ghép nhóm', 'Tứ phân vị của mẫu số liệu ghép nhóm', { thuc_te: true, bam_may: true }));
}
{
  const u = [0, 2, 4, 6, 8], n = [2, 5, 9, 4], s = stat(u, n);
  chk(near(s.v, 3.15) && s.s.toFixed(2) === '1.77', 'kha c10');
  T2.push(nhan(mc(R`Số giờ làm thêm trong một tuần của $20$ sinh viên được cho trong bảng sau (hàng trên là các nhóm số giờ; hàng dưới là số sinh viên tương ứng):` + bang(u, n) + R`Độ lệch chuẩn của mẫu số liệu ghép nhóm (làm tròn đến hàng phần trăm) là`,
    R`$1{,}77$`, [R`$3{,}15$`, R`$4{,}50$`, R`$1{,}82$`], 1,
    R`Giá trị đại diện $1;\ 3;\ 5;\ 7$; $\bar x=4{,}5$; $s^2=\dfrac{2+45+225+196}{20}-4{,}5^2=3{,}15$, suy ra $s=\sqrt{3{,}15}\approx1{,}77$. Số $3{,}15$ là phương sai, $4{,}50$ là số trung bình.`,
    { verify: `Math.round(${STAT}(${J(u)},${J(n)}).s*100)/100` }), 'TH', 'Tính độ lệch chuẩn', 'Độ lệch chuẩn của mẫu số liệu ghép nhóm', { thuc_te: true, bam_may: true }));
}
{
  const a = stat([0, 10, 20, 30], [3, 5, 2]), b = stat([5, 15, 25, 35], [3, 5, 2]);
  chk(near(b.m - a.m, 5) && near(a.s, b.s), 'kha c11');
  T2.push(nhan(mc(R`Một mẫu số liệu ghép nhóm có số trung bình $\bar x$ và độ lệch chuẩn $s$. Người ta cộng thêm $5$ vào cả hai đầu mút của mọi nhóm và giữ nguyên tần số. Mẫu số liệu mới có`,
    R`số trung bình $\bar x+5$ và độ lệch chuẩn $s$.`, [R`số trung bình $\bar x+5$ và độ lệch chuẩn $s+5$.`, R`số trung bình $\bar x$ và độ lệch chuẩn $s+5$.`, R`số trung bình $\bar x+5$ và độ lệch chuẩn $5s$.`], 0,
    R`Mỗi giá trị đại diện tăng thêm $5$ nên số trung bình tăng thêm $5$. Độ lệch của mỗi giá trị đại diện so với số trung bình không đổi nên phương sai và độ lệch chuẩn không đổi.`),
    'TH', 'Nhận biết ảnh hưởng của phép tịnh tiến số liệu', 'Số trung bình, độ lệch chuẩn'));
}
{
  const h = (t) => -(t ** 3) + 6 * t * t + 15 * t, m = vmax(h, 0, 7);
  chk(near(m.x, 5, 1e-3) && near(m.v, 100), 'kha c12');
  T2.push(nhan(mc(R`Một tên lửa mô hình được phóng lên, độ cao của nó (đơn vị: mét) sau $t$ giây là $h(t)=-t^3+6t^2+15t$ với $0\le t\le7$. Độ cao lớn nhất tên lửa đạt được là`,
    '$100$ m', ['$27$ m', '$56$ m', '$112$ m'], 3,
    R`$h'(t)=-3t^2+12t+15=-3(t-5)(t+1)$, nên trên $[0;7]$ hàm số tăng đến $t=5$ rồi giảm. $h(5)=-125+150+75=100$ (m). Số $27$ là vận tốc lớn nhất; $56=h(7)$.`,
    { verify: '-125+150+75' }), 'TH', 'Tìm độ cao lớn nhất của chuyển động', 'Ứng dụng giá trị lớn nhất vào thực tiễn', { thuc_te: true }));
}
T2.push(nhan(tf(R`Cho hàm số bậc ba $y=f(x)$ có bảng biến thiên như hình bên.`,
  [R`Hàm số $f(x)$ đồng biến trên khoảng $(2;+\infty)$.`, R`Phương trình $f(x)=0$ có ba nghiệm phân biệt.`, R`Đồ thị hàm số $y=\dfrac{1}{f(x)-4}$ có đúng một đường tiệm cận đứng.`, R`Giá trị cực tiểu của hàm số $g(x)=f(x)+5$ bằng $0$.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: số $0$ nằm giữa giá trị cực tiểu $-5$ và giá trị cực đại $4$ nên đường thẳng $y=0$ cắt đồ thị tại ba điểm. c) Sai: $f(x)=4$ có hai nghiệm phân biệt ($x=-1$ và một nghiệm lớn hơn $2$) nên có hai tiệm cận đứng. d) Đúng: giá trị cực tiểu của $g$ là $-5+5=0$.`,
  img('kha', 13)), 'VD', 'Khai thác bảng biến thiên của hàm bậc ba', 'Cực trị, tương giao và tiệm cận'));
{
  const c = (x) => 0.5 * x + 20 + 800 / x, C = (x) => 0.5 * x * x + 20 * x + 800;
  chk(near(vmin(c, 1, 200).x, 40, 1e-2) && near(c(40), 60) && near(vmax((x) => 100 * x - C(x), 0, 200).v, 2400), 'kha c14');
  T2.push(nhan(tf(R`Chi phí (đơn vị: nghìn đồng) để một hộ làm nghề sản xuất $x$ chiếc nón trong một đợt là $C(x)=0{,}5x^2+20x+800$, với $x>0$. Gọi $c(x)=\dfrac{C(x)}{x}$ là chi phí trung bình cho một chiếc nón. Biết mỗi chiếc nón bán được với giá $100$ nghìn đồng và bán hết.`,
    [R`$c(x)=x+20+\dfrac{800}{x}$.`, R`Hàm số $c(x)$ nghịch biến trên khoảng $(0;40)$.`, R`Chi phí trung bình thấp nhất cho một chiếc nón là $40$ nghìn đồng.`, R`Lợi nhuận lớn nhất hộ đó thu được trong một đợt là $2{,}4$ triệu đồng.`],
    [false, true, false, true],
    R`a) Sai: $c(x)=0{,}5x+20+\dfrac{800}{x}$. b) Đúng: $c'(x)=0{,}5-\dfrac{800}{x^2}<0$ khi $0<x<40$. c) Sai: $\min c=c(40)=60$ nghìn đồng ($40$ là số nón). d) Đúng: $L(x)=100x-C(x)=-0{,}5x^2+80x-800$, lớn nhất tại $x=80$, $L(80)=2\,400$ nghìn đồng.`),
    'VD', 'Chi phí trung bình và lợi nhuận', 'Ứng dụng đạo hàm trong kinh tế', { thuc_te: true }));
}
{
  const d = (t) => Math.hypot(-60 + 4 * t, 20, 8);
  chk(near(vmin(d, 0, 40).x, 15, 1e-3) && d(15) < 25 - 1 && 2 * Math.sqrt(2500 - 464) / 4 > 22, 'kha c15');
  T2.push(nhan(tf(R`Chọn hệ trục $Oxyz$ (đơn vị: km) có gốc $O$ là vị trí đài ra-đa, mặt phẳng $(Oxy)$ là mặt đất (hình bên). Một máy bay đang ở điểm $A(-60;20;8)$, bay thẳng đều theo hướng trục $Ox$ với tốc độ $4$ km/phút. Ra-đa phát hiện được vật cách nó không quá $50$ km.`,
    [R`Sau $10$ phút, máy bay ở điểm $(-20;20;8)$.`, R`Sau $15$ phút, máy bay cách đài ra-đa $25$ km.`, R`Máy bay ở gần đài ra-đa nhất sau $10$ phút.`, R`Ra-đa phát hiện được máy bay trong khoảng thời gian hơn $22$ phút.`],
    [true, false, false, true],
    R`Sau $t$ phút máy bay ở $M(-60+4t;20;8)$, $OM^2=(4t-60)^2+464$. a) Đúng. b) Sai: khi $t=15$, $OM=\sqrt{464}\approx21{,}5$ km. c) Sai: $OM$ nhỏ nhất khi $t=15$. d) Đúng: $OM\le50\Leftrightarrow|4t-60|\le\sqrt{2036}\approx45{,}12$, thời gian là $\dfrac{2\cdot45{,}12}{4}\approx22{,}6$ phút.`,
    img('kha', 15)), 'VD', 'Mô hình hóa chuyển động máy bay bằng tọa độ', 'Tọa độ trong không gian; khoảng cách', { thuc_te: true, bam_may: true }));
}
{
  const u = [0, 1, 2, 3, 4, 5], n = [6, 12, 14, 6, 2], s = stat(u, n), iqr = quart(u, n, 0.75) - quart(u, n, 0.25);
  chk(near(s.m, 2.15) && iqr < 2, 'kha c16');
  T2.push(nhan(tf(R`Biểu đồ bên biểu diễn thời gian tập thể dục mỗi ngày của $40$ học sinh (mỗi cột là một nhóm $[a;b)$ theo hai mốc ở chân cột).`,
    [R`Có $8$ học sinh tập thể dục ít nhất $3$ giờ mỗi ngày.`, R`Khoảng biến thiên của mẫu số liệu ghép nhóm bằng $5$ giờ.`, R`Thời gian tập thể dục trung bình là $2{,}5$ giờ.`, R`Khoảng tứ phân vị của mẫu số liệu ghép nhóm lớn hơn $2$ giờ.`],
    [true, true, false, false],
    R`a) Đúng: $6+2=8$. b) Đúng: $5-0=5$. c) Sai: $\bar x=\dfrac{6\cdot0{,}5+12\cdot1{,}5+14\cdot2{,}5+6\cdot3{,}5+2\cdot4{,}5}{40}=2{,}15$. d) Sai: $Q_1=1+\dfrac{10-6}{12}=\dfrac43$, $Q_3=2+\dfrac{30-18}{14}=\dfrac{20}{7}$, $\Delta_Q\approx1{,}52$.`,
    img('kha', 16)), 'TH', 'Đọc biểu đồ và tính số đặc trưng', 'Số trung bình, khoảng biến thiên, khoảng tứ phân vị', { thuc_te: true }));
}
chk(near(len(sub([-1, 3], [1, -1])), 2 * Math.sqrt(5)), 'kha c17');
T2.push(nhan(sa(R`Tính khoảng cách giữa hai điểm cực trị của đồ thị hàm số $y=x^3-3x+1$ (làm tròn kết quả đến hàng phần trăm).`, ['4,47', '4.47'],
  R`$y'=3x^2-3=0\Leftrightarrow x=\pm1$. Hai điểm cực trị $(-1;3)$ và $(1;-1)$, khoảng cách $\sqrt{4+16}=2\sqrt5\approx4{,}47$.`,
  { verify: 'Math.round(Math.hypot(2,-4)*100)/100' }), 'TH', 'Tính khoảng cách giữa hai điểm cực trị', 'Cực trị của hàm số bậc ba', { bam_may: true }));
{
  const m = vmax((x) => x * (45 - 2 * x) * (24 - 2 * x), 0, 12);
  chk(near(m.x, 5, 1e-3), 'kha c18');
  T2.push(nhan(sa(R`Một tấm bìa hình chữ nhật kích thước $45$ cm $\times$ $24$ cm được cắt ở bốn góc bốn hình vuông cạnh $x$ cm (hình bên), rồi gấp lại thành một chiếc hộp không nắp. Thể tích lớn nhất của chiếc hộp bằng bao nhiêu cm$^3$?`, ['2450'],
    R`$V(x)=x(45-2x)(24-2x)$ với $0<x<12$. $V'(x)=12x^2-276x+1080=12(x-5)(x-18)$. $V'$ đổi dấu từ dương sang âm tại $x=5$ nên $\max V=V(5)=5\cdot35\cdot14=2450$ (cm$^3$).`,
    { verify: String(Math.round(m.v * 1e4) / 1e4), ...img('kha', 18) }), 'VD', 'Bài toán thể tích hộp lớn nhất', 'Ứng dụng đạo hàm giải bài toán tối ưu', { thuc_te: true }));
}
chk(near((2 * 1e6 ** 2 - 1e6 + 3) / (1e6 + 1) - (2 * 1e6 - 3), 0, 1e-4), 'kha c19');
T2.push(nhan(sa(R`Đường tiệm cận xiên của đồ thị hàm số $y=\dfrac{2x^2-x+3}{x+1}$ cùng với hai trục tọa độ tạo thành một tam giác. Tính diện tích tam giác đó.`, ['2,25', '2.25'],
  R`$y=2x-3+\dfrac6{x+1}$ nên tiệm cận xiên là $y=2x-3$. Đường này cắt $Ox$ tại $\left(\dfrac32;0\right)$, cắt $Oy$ tại $(0;-3)$. Diện tích $S=\dfrac12\cdot\dfrac32\cdot3=2{,}25$.`,
  { verify: '0.5*1.5*3' }), 'TH', 'Tính diện tích tam giác tạo bởi tiệm cận xiên', 'Đường tiệm cận xiên'));
{
  const A = [2, 1, 1], G = mul(1 / 3, add(add(A, [11, 1, 1]), [2, 13, 1]));
  chk(eqv(G, [5, 5, 1]) && near(len(sub(A, G)), 5), 'kha c20');
  T2.push(nhan(sa(R`Trong không gian $Oxyz$, cho ba điểm $A(2;1;1)$, $B(11;1;1)$, $C(2;13;1)$. Điểm $M$ thay đổi nhưng luôn thỏa mãn $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|=6$. Tìm độ dài nhỏ nhất của đoạn thẳng $AM$.`, ['3'],
    R`Trọng tâm $G(5;5;1)$. $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|=3MG=6$ nên $MG=2$. $AG=5$. Ta có $AM\ge AG-MG=3$, dấu bằng khi $M$ nằm trên đoạn $AG$. Vậy $\min AM=3$.`,
    { verify: '5-6/3' }), 'VD', 'Cực trị khoảng cách với điều kiện về tổng vectơ', 'Trọng tâm; độ dài vectơ'));
}
T2.push(nhan(sa(R`Một thiết bị quay phim trọng lượng $80$ N được treo cân bằng bằng bốn sợi dây xuất phát từ $S$ đến bốn góc của một khung vuông nằm ngang gắn thiết bị (hình bên). Bốn dây dài bằng nhau, mỗi dây tạo với phương thẳng đứng một góc $60^\circ$; trọng lượng $\vec P$ đặt tại tâm khung. Lực căng trên mỗi sợi dây bằng bao nhiêu niutơn?`, ['40'],
  R`Do đối xứng, bốn lực căng có cùng độ lớn $T$. Hợp lực của bốn lực căng hướng thẳng đứng lên trên, có độ lớn $4T\cos60^\circ=2T$. Khung cân bằng nên $2T=80$, suy ra $T=40$ (N).`,
  { verify: '80/(4*Math.cos(Math.PI/3))', ...img('kha', 21) }), 'VD', 'Phân tích lực bằng vectơ trong không gian', 'Tổng vectơ; ứng dụng trong vật lí', { thuc_te: true }));
{
  const u = [10, 20, 30, 40, 50], s = stat(u, [4, 10, 10, 6]);
  chk(near(s.m, 31), 'kha c22');
  T2.push(nhan(sa(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $x$ là số nguyên dương):` + bang(u, [4, 'x', 10, 6]) + R`Biết số trung bình của mẫu số liệu ghép nhóm bằng $31$. Tìm $x$.`, ['10'],
    R`Giá trị đại diện $15;\ 25;\ 35;\ 45$. $\bar x=\dfrac{4\cdot15+25x+10\cdot35+6\cdot45}{20+x}=31\Leftrightarrow 680+25x=620+31x\Leftrightarrow x=10$.`,
    { verify: '(680-620)/(31-25)' }), 'VD', 'Tìm tần số khi biết số trung bình', 'Số trung bình của mẫu số liệu ghép nhóm'));
}

// =====================================================================
// MỨC ĐỘ 3 (Đề 9)
// =====================================================================
const T3 = [];
{
  const dg = (x) => -((2 - x + 1) * (2 - x - 5));
  chk([-2.9, 0, 2.9].every((x) => dg(x) > 0) && dg(-3.1) < 0 && dg(3.1) < 0, 'gioi c1');
  T3.push(nhan(mc(R`Cho hàm số $y=f(x)$ có đạo hàm trên $\mathbb{R}$ và đồ thị hàm số đạo hàm $y=f'(x)$ là parabol như hình bên. Hàm số $g(x)=f(2-x)$ đồng biến trên khoảng nào dưới đây?`,
    '$(-3;3)$', ['$(-1;5)$', R`$(3;+\infty)$`, R`$(-\infty;-3)$`], 3,
    R`$g'(x)=-f'(2-x)>0\Leftrightarrow f'(2-x)<0$. Từ đồ thị, $f'(t)<0\Leftrightarrow -1<t<5$. Do đó $-1<2-x<5\Leftrightarrow -3<x<3$. Khoảng $(-1;5)$ là quên đổi biến.`,
    img('gioi', 1)), 'VD', 'Xét tính đơn điệu của hàm hợp từ đồ thị đạo hàm', 'Tính đơn điệu; đạo hàm của hàm hợp'));
}
chk([2, -2].every((m) => near(vmin((x) => (x - m * m) / (x + 1), 0, 3).v, -4)), 'gioi c2');
T3.push(nhan(mc(R`Tích tất cả các giá trị của tham số $m$ để giá trị nhỏ nhất của hàm số $y=\dfrac{x-m^2}{x+1}$ trên đoạn $[0;3]$ bằng $-4$ là`,
  '$-4$', ['$4$', '$0$', '$2$'], 1,
  R`$y'=\dfrac{1+m^2}{(x+1)^2}>0$ nên hàm số đồng biến trên $[0;3]$, $\min y=y(0)=-m^2=-4\Leftrightarrow m=\pm2$. Tích bằng $-4$. Đáp án $4$ là sai dấu của tích hai số đối nhau.`,
  { verify: '2*(-2)' }), 'VD', 'Tìm tham số theo giá trị nhỏ nhất', 'Giá trị nhỏ nhất của hàm số trên đoạn'));
{
  const f = (m, x) => (x + 1) / Math.sqrt(m * x * x + 4);
  chk(near(f(9, 1e8), 1 / 3) && near(f(9, -1e8), -1 / 3) && Math.abs(f(0, 1e8)) > 1e6, 'gioi c3');
  T3.push(nhan(mc(R`Tìm tất cả các giá trị của tham số $m$ để đồ thị hàm số $y=\dfrac{x+1}{\sqrt{mx^2+4}}$ có đúng hai đường tiệm cận ngang.`,
    '$m>0$', ['$m<0$', '$m=0$', R`$m\in\mathbb{R}$`], 2,
    R`Nếu $m>0$: $\lim\limits_{x\to+\infty}y=\dfrac1{\sqrt m}$, $\lim\limits_{x\to-\infty}y=-\dfrac1{\sqrt m}$ nên có hai tiệm cận ngang. Nếu $m=0$: $y=\dfrac{x+1}2$ không có tiệm cận. Nếu $m<0$: tập xác định bị chặn nên không có tiệm cận ngang.`),
    'VD', 'Tìm tham số để có hai tiệm cận ngang', 'Đường tiệm cận ngang'));
}
{
  const m = vmax((x) => (80 + x) * (40 - 0.4 * x), 0, 60);
  chk(near(m.x, 10, 1e-3), 'gioi c4');
  T3.push(nhan(mc(R`Một nhà vườn dự định trồng cam. Nếu trồng $80$ cây trên khu đất thì trung bình mỗi cây cho $40$ kg quả; cứ trồng thêm $1$ cây thì năng suất trung bình của mỗi cây giảm $0{,}4$ kg. Để thu được nhiều cam nhất, nhà vườn nên trồng tổng cộng bao nhiêu cây?`,
    '$90$', ['$10$', '$100$', '$85$'], 0,
    R`Trồng thêm $x$ cây thì sản lượng $S(x)=(80+x)(40-0{,}4x)=3200+8x-0{,}4x^2$. $S'(x)=8-0{,}8x=0\Leftrightarrow x=10$. Vậy trồng $80+10=90$ cây. Số $10$ mới là số cây trồng thêm.`,
    { verify: '80+8/0.8' }), 'VD', 'Bài toán năng suất lớn nhất', 'Ứng dụng đạo hàm giải bài toán thực tiễn', { thuc_te: true }));
}
chk(near(1 + 4 / 2, 3) && near(0 + 4, 4), 'gioi c5');
T3.push(nhan(mc(R`Đồ thị hàm số $y=\dfrac{x^2+ax+b}{x+c}$ được cho như hình bên (đường tiệm cận xiên đi qua gốc tọa độ, đồ thị cắt trục tung tại điểm có tung độ $4$ và đi qua điểm $(1;3)$). Giá trị của $a+b+c$ bằng`,
  '$6$', ['$4$', '$5$', '$2$'], 1,
  R`Tiệm cận đứng $x=-1$ nên $c=1$. Đồ thị cắt $Oy$ tại $(0;4)$ nên $\dfrac bc=4$, $b=4$. Đồ thị đi qua $(1;3)$: $\dfrac{1+a+4}{2}=3$, $a=1$. Khi đó $y=x+\dfrac4{x+1}$, tiệm cận xiên $y=x$ đúng như hình. Vậy $a+b+c=6$.`,
  { verify: '1+4+1', ...img('gioi', 5) }), 'VD', 'Xác định hệ số hàm phân thức từ đồ thị', 'Đồ thị hàm bậc hai trên bậc nhất; tiệm cận'));
{
  const AM = [2, 0, 1], BD = [-2, 2, 2];
  chk(near(dp(AM, BD) / (len(AM) * len(BD)), -Math.sqrt(15) / 15), 'gioi c6');
  T3.push(nhan(mc(R`Cho hình lập phương $ABCD.A'B'C'D'$, $M$ là trung điểm của cạnh $BB'$ (hình bên). Côsin của góc giữa hai vectơ $\overrightarrow{AM}$ và $\overrightarrow{BD'}$ bằng`,
    R`$-\dfrac{\sqrt{15}}{15}$`, [R`$\dfrac{\sqrt{15}}{15}$`, R`$-\dfrac{\sqrt{5}}{5}$`, R`$0$`], 3,
    R`Gắn hệ trục với cạnh bằng $2$: $A(0;0;0)$, $B(2;0;0)$, $D'(0;2;2)$, $M(2;0;1)$. $\overrightarrow{AM}=(2;0;1)$, $\overrightarrow{BD'}=(-2;2;2)$. $\cos=\dfrac{-2}{\sqrt5\cdot\sqrt{12}}=-\dfrac{\sqrt{15}}{15}$.`,
    img('gioi', 6)), 'VD', 'Tính côsin góc giữa hai vectơ bằng cách gắn tọa độ', 'Góc giữa hai vectơ trong không gian'));
}
{
  const a = [1, 0, 0], b = [0.5, Math.sqrt(3) / 2, 0], c = [0.5, Math.sqrt(3) / 6, Math.sqrt(2 / 3)];
  chk(near(dp(a, c), 0.5) && near(dp(b, c), 0.5) && near(len(add(add(a, b), c)), Math.sqrt(6)), 'gioi c7');
  T3.push(nhan(mc(R`Cho hình chóp $S.ABC$ có $SA=SB=SC=a$ và $\widehat{ASB}=\widehat{BSC}=\widehat{CSA}=60^\circ$ (hình bên). Độ dài của vectơ $\overrightarrow{SA}+\overrightarrow{SB}+\overrightarrow{SC}$ bằng`,
    R`$a\sqrt6$`, [R`$a\sqrt3$`, R`$3a$`, R`$a\sqrt2$`], 0,
    R`$\left(\overrightarrow{SA}+\overrightarrow{SB}+\overrightarrow{SC}\right)^2=3a^2+2\left(3\cdot\dfrac{a^2}{2}\right)=6a^2$ nên độ dài bằng $a\sqrt6$. Đáp án $a\sqrt3$ là bỏ quên các tích vô hướng.`,
    img('gioi', 7)), 'VD', 'Tính độ dài tổng ba vectơ', 'Tích vô hướng và độ dài vectơ'));
}
{
  const F = (x, y) => (x - 3) ** 2 + y * y + 9 + 2 * (x * x + (y - 3) ** 2 + 36);
  chk([[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]].every(([i, j]) => F(1 + i, 2 + j) > F(1, 2)), 'gioi c8');
  T3.push(nhan(mc(R`Trong không gian $Oxyz$, cho hai điểm $A(3;0;3)$ và $B(0;3;6)$. Điểm $M$ thay đổi trên mặt phẳng $(Oxy)$. Biểu thức $MA^2+2MB^2$ đạt giá trị nhỏ nhất khi $M$ có tọa độ là`,
    '$(1;2;0)$', ['$(2;1;0)$', '$(1;2;5)$', R`$\left(\dfrac32;\dfrac32;0\right)$`], 2,
    R`Gọi $I$ thỏa mãn $\overrightarrow{IA}+2\overrightarrow{IB}=\vec0$, suy ra $I(1;2;5)$. Khi đó $MA^2+2MB^2=3MI^2+IA^2+2IB^2$ nhỏ nhất khi $M$ là hình chiếu của $I$ trên $(Oxy)$: $M(1;2;0)$.`),
    'VD', 'Cực trị tổng bình phương khoảng cách', 'Tọa độ vectơ; hình chiếu trên mặt phẳng tọa độ'));
}
{
  const A = [1, 1, 1], B = [4, 5, 1], C = [1, 1, 11], D = mul(1 / 3, add(mul(2, B), C));
  const cs = (P) => dp(sub(D, A), sub(P, A)) / (len(sub(D, A)) * len(sub(P, A)));
  chk(near(cs(B), cs(C)) && eqv(D, [3, 11 / 3, 13 / 3]), 'gioi c9');
  T3.push(nhan(mc(R`Trong không gian $Oxyz$, cho tam giác $ABC$ có $A(1;1;1)$, $B(4;5;1)$, $C(1;1;11)$. Chân đường phân giác trong kẻ từ đỉnh $A$ của tam giác $ABC$ là điểm`,
    R`$D\left(3;\dfrac{11}{3};\dfrac{13}{3}\right)$`, [R`$D\left(2;\dfrac73;\dfrac{23}{3}\right)$`, R`$D\left(\dfrac52;3;6\right)$`, R`$D\left(2;\dfrac73;\dfrac{13}{3}\right)$`], 3,
    R`$AB=5$, $AC=10$. Theo tính chất đường phân giác, $\dfrac{DB}{DC}=\dfrac{AB}{AC}=\dfrac12$ nên $\overrightarrow{DC}=-2\overrightarrow{DB}$, suy ra $D=\dfrac{2B+C}{3}=\left(3;\dfrac{11}3;\dfrac{13}3\right)$. Điểm $\left(2;\dfrac73;\dfrac{23}3\right)$ là do chia ngược tỉ số.`),
    'VD', 'Tìm chân đường phân giác bằng tọa độ', 'Độ dài vectơ; điểm chia đoạn thẳng'));
}
{
  const u = [0, 10, 20, 30, 40];
  chk(near(quart(u, [5, 9, 12, 8], 0.5), 22.5), 'gioi c10');
  T3.push(nhan(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $x$ là số nguyên dương nhỏ hơn $20$):` + bang(u, [5, 'x', 12, 8]) + R`Biết trung vị của mẫu số liệu bằng $22{,}5$. Giá trị của $x$ là`,
    '$9$', ['$6$', '$12$', '$15$'], 0,
    R`Vì $20\le22{,}5<30$ nên nhóm chứa trung vị là $[20;30)$: $20+\dfrac{\frac{25+x}{2}-(5+x)}{12}\cdot10=22{,}5\Leftrightarrow\dfrac{15-x}{2}=3\Leftrightarrow x=9$.`,
    { verify: '15-2*3' }), 'VD', 'Tìm tần số khi biết trung vị', 'Trung vị của mẫu số liệu ghép nhóm'));
}
{
  const u = [0, 5, 10, 15, 20];
  chk(near(10 + ((14 - 5) / (14 - 5 + (14 - 8))) * 5, 13), 'gioi c11: mốt = 13');
  T3.push(nhan(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $x$ là số nguyên dương nhỏ hơn $14$):` + bang(u, [6, 'x', 14, 8]) + R`Biết mốt của mẫu số liệu bằng $13$. Giá trị của $x$ là`,
    '$5$', ['$8$', '$9$', '$11$'], 2,
    R`Nhóm chứa mốt là $[10;15)$ (tần số $14$): $13=10+\dfrac{14-x}{(14-x)+(14-8)}\cdot5\Leftrightarrow\dfrac{14-x}{20-x}=\dfrac35\Leftrightarrow x=5$.`,
    { verify: '(14*5-3*20)/(5-3)' }), 'VD', 'Tìm tần số khi biết mốt', 'Mốt của mẫu số liệu ghép nhóm'));
}
chk(near(vmin((x) => x * x * Math.log(x), 0.001, 3).v, -1 / (2 * Math.E)), 'gioi c12');
T3.push(nhan(mc(R`Giá trị cực tiểu của hàm số $y=x^2\ln x$ bằng`,
  R`$-\dfrac{1}{2e}$`, [R`$-\dfrac1e$`, R`$\dfrac{1}{\sqrt e}$`, R`$-\dfrac{e}{2}$`], 1,
  R`Tập xác định $(0;+\infty)$. $y'=2x\ln x+x=x(2\ln x+1)=0\Leftrightarrow x=e^{-\frac12}$; $y'$ đổi dấu từ âm sang dương. $y\left(e^{-\frac12}\right)=\dfrac1e\cdot\left(-\dfrac12\right)=-\dfrac1{2e}$. Số $\dfrac1{\sqrt e}$ là điểm cực tiểu.`),
  'VD', 'Tìm giá trị cực tiểu của hàm số chứa lôgarit', 'Cực trị của hàm số'));
{
  const f = (x) => (x * x - 4 * x + 8) / (x - 2);
  chk(near(f(4), 4) && near(f(0), -4) && near(f(2 + 3) + f(2 - 3), 0), 'gioi c13');
  T3.push(nhan(tf(R`Cho hàm số $y=\dfrac{x^2-4x+8}{x-2}$ có đồ thị $(C)$.`,
    [R`$y'=1-\dfrac{4}{(x-2)^2}$.`, R`Hàm số nghịch biến trên khoảng $(0;4)$.`, R`Giao điểm của hai đường tiệm cận của $(C)$ là $I(2;0)$.`, R`Đường thẳng $y=m$ cắt $(C)$ tại hai điểm phân biệt khi và chỉ khi $m<-4$ hoặc $m>4$.`],
    [true, false, true, true],
    R`Ta có $y=x-2+\dfrac4{x-2}$. a) Đúng. b) Sai: hàm số không xác định tại $x=2$; chỉ nghịch biến trên từng khoảng $(0;2)$ và $(2;4)$. c) Đúng: tiệm cận đứng $x=2$, tiệm cận xiên $y=x-2$, cắt nhau tại $(2;0)$. d) Đúng: giá trị cực đại $-4$ (tại $x=0$), cực tiểu $4$ (tại $x=4$), và $y$ nhận mỗi giá trị ngoài $[-4;4]$ đúng hai lần.`),
    'VD', 'Khảo sát hàm bậc hai trên bậc nhất', 'Đơn điệu, tiệm cận, tương giao'));
}
{
  const d = (t) => Math.hypot(100 - 20 * t, 15 * t);
  chk(near(vmin(d, 0, 6).x, 3.2, 1e-3) && near(d(3.2), 60), 'gioi c14');
  T3.push(nhan(tf(R`Lúc $7$ giờ, tàu $A$ ở cách cảng $O$ $100$ km về phía đông và chạy thẳng về phía cảng với tốc độ $20$ km/h. Cùng lúc đó, tàu $B$ rời cảng $O$ chạy thẳng về phía bắc với tốc độ $15$ km/h. Gọi $d(t)$ là khoảng cách giữa hai tàu sau $t$ giờ, $0\le t\le5$.`,
    [R`$d(t)=\sqrt{(100-20t)^2+225t^2}$.`, R`Lúc $9$ giờ, hai tàu cách nhau $90$ km.`, R`Khoảng cách giữa hai tàu giảm trong suốt $5$ giờ đầu.`, R`Khoảng cách nhỏ nhất giữa hai tàu là $60$ km.`],
    [true, false, false, true],
    R`a) Đúng. b) Sai: $d(2)=\sqrt{60^2+30^2}\approx67{,}1$ km. c) Sai: $\left(d^2\right)'=1250t-4000$, khoảng cách giảm khi $t<3{,}2$ và tăng khi $t>3{,}2$. d) Đúng: $d(3{,}2)=\sqrt{36^2+48^2}=60$ km.`),
    'VD', 'Khoảng cách nhỏ nhất giữa hai vật chuyển động', 'Ứng dụng đạo hàm trong thực tiễn', { thuc_te: true }));
}
{
  const E = [0, 3, 6], M = [0, 0, 4], U = [0, 6, 4], K = [8, 6, 0];
  const cs = dp(sub(M, E), sub(U, E)) / (len(sub(M, E)) * len(sub(U, E)));
  chk(near(len(sub(M, E)), Math.sqrt(13)) && near(cs, -5 / 13) && len(sub(K, E)) > 10, 'gioi c15');
  T3.push(nhan(tf(R`Một ngôi nhà có nền là hình chữ nhật dài $8$ m, rộng $6$ m, tường cao $4$ m; mái gồm hai mặt dốc như nhau, đỉnh nóc cách nền $6$ m. Chọn hệ trục $Oxyz$ (đơn vị: mét) như hình bên, $O$ là một góc nền, tia $Ox$ theo chiều dài, tia $Oy$ theo chiều rộng. Các điểm $E$, $F$ là hai đầu nóc nhà, $E$ thuộc mặt phẳng $(Oyz)$; $M(0;0;4)$ và $U(0;6;4)$ là hai đỉnh tường cùng đầu hồi với $E$; $K$ là góc nền đối diện với $O$.`,
    [R`Tọa độ điểm $E$ là $(0;3;6)$.`, R`Độ dài thanh kèo $EM$ bằng $\sqrt{13}$ m.`, R`Hai thanh kèo $EM$ và $EU$ vuông góc với nhau.`, R`Đoạn dây điện kéo thẳng từ $K$ đến $E$ (nét đứt) dài hơn $10$ m.`],
    [true, true, false, true],
    R`a) Đúng: nóc nằm chính giữa chiều rộng. b) Đúng: $\overrightarrow{EM}=(0;-3;-2)$, $EM=\sqrt{13}$. c) Sai: $\overrightarrow{EU}=(0;3;-2)$, $\overrightarrow{EM}\cdot\overrightarrow{EU}=-5\neq0$. d) Đúng: $K(8;6;0)$, $KE=\sqrt{64+9+36}=\sqrt{109}\approx10{,}44$ m.`,
    img('gioi', 15)), 'VD', 'Mô hình hóa mái nhà bằng hệ tọa độ', 'Tọa độ điểm, độ dài, tích vô hướng', { thuc_te: true }));
}
{
  const u = [2, 4, 6, 8, 10, 12], a = [2, 4, 8, 4, 2], b = [6, 3, 2, 3, 6], x = stat(u, a), y = stat(u, b);
  const iqr = quart(u, a, 0.75) - quart(u, a, 0.25);
  chk(near(x.m, 7) && near(y.m, 7) && near(iqr, 3) && near(x.v, 4.8) && near(y.v, 10.8), 'gioi c16');
  T3.push(nhan(tf(R`Lợi nhuận hằng tháng (đơn vị: triệu đồng) trong $20$ tháng của hai phương án kinh doanh $A$ và $B$ được ghép nhóm như sau. Phương án $A$:` + bang(u, a) + R`Phương án $B$:` + bang(u, b) + R`Người ta coi phương án có độ lệch chuẩn lớn hơn là phương án rủi ro cao hơn.`,
    [R`Lợi nhuận trung bình hằng tháng của hai phương án bằng nhau.`, R`Khoảng tứ phân vị của mẫu số liệu phương án $A$ bằng $3$.`, R`Phương sai của phương án $B$ gấp đúng hai lần phương sai của phương án $A$.`, R`Phương án $A$ rủi ro cao hơn phương án $B$.`],
    [true, true, false, false],
    R`a) Đúng: cả hai có $\bar x=7$. b) Đúng: $Q_1=5{,}5$, $Q_3=8{,}5$. c) Sai: $s_A^2=4{,}8$, $s_B^2=10{,}8$, tỉ số bằng $2{,}25$. d) Sai: $s_B>s_A$ nên phương án $B$ rủi ro cao hơn.`),
    'VD', 'So sánh rủi ro bằng độ lệch chuẩn', 'Số trung bình, tứ phân vị, phương sai', { thuc_te: true, bam_may: true }));
}
{
  const f = (x) => x ** 3 - 3 * x * x - 9 * x;
  let dem = 0; for (let m = -100; m <= 100; m++) if (m < f(-1) && m > f(3)) dem++;
  T3.push(nhan(sa(R`Có bao nhiêu giá trị nguyên của tham số $m$ để phương trình $x^3-3x^2-9x=m$ có ba nghiệm phân biệt?`, ['31'],
    R`Xét $f(x)=x^3-3x^2-9x$; $f'(x)=3(x+1)(x-3)$. Giá trị cực đại $f(-1)=5$, cực tiểu $f(3)=-27$. Phương trình có ba nghiệm phân biệt khi $-27<m<5$, có $31$ số nguyên.`,
    { verify: String(dem) }), 'VD', 'Biện luận số nghiệm bằng đồ thị', 'Cực trị và tương giao'));
}
{
  const m = vmax((x) => 2 * x * (4.5 - (x * x) / 2), 0, 3);
  chk(near(m.v, 6 * Math.sqrt(3)), 'gioi c18');
  T3.push(nhan(sa(R`Một chiếc cổng có dạng parabol, chân cổng rộng $6$ m, đỉnh cổng cao $4{,}5$ m. Người ta muốn lắp một cánh cửa hình chữ nhật có cạnh đáy nằm trên mặt đất, hai đỉnh trên chạm vào parabol (hình bên). Diện tích lớn nhất của cánh cửa bằng bao nhiêu mét vuông (làm tròn đến hàng phần trăm)?`, ['10,39', '10.39'],
    R`Đặt trục đối xứng là $Oy$: parabol $y=4{,}5-\dfrac{x^2}{2}$. Cửa rộng $2x$ $(0<x<3)$ có diện tích $S(x)=2x\left(4{,}5-\dfrac{x^2}2\right)=9x-x^3$. $S'(x)=9-3x^2=0\Leftrightarrow x=\sqrt3$. $\max S=6\sqrt3\approx10{,}39$ m$^2$.`,
    { verify: 'Math.round(6*Math.sqrt(3)*100)/100', ...img('gioi', 18) }), 'VD', 'Hình chữ nhật lớn nhất nội tiếp parabol', 'Ứng dụng đạo hàm giải bài toán tối ưu', { thuc_te: true, bam_may: true }));
}
{
  let best = 1e9;
  for (let a = 0.5; a <= 6; a += 0.002) for (let b = 0.5; b <= 6; b += 0.002) { const d = (a + b) ** 2 + (4 / a + 4 / b) ** 2; if (d < best) best = d; }
  chk(near(Math.sqrt(best), 4 * Math.SQRT2, 1e-4), 'gioi c19');
  T3.push(nhan(sa(R`Cho hàm số $y=\dfrac{2x+2}{x-1}$ có đồ thị $(C)$. Hai điểm $M$, $N$ thay đổi, thuộc hai nhánh khác nhau của $(C)$. Tìm độ dài nhỏ nhất của đoạn thẳng $MN$ (làm tròn đến hàng phần trăm).`, ['5,66', '5.66'],
    R`$y=2+\dfrac4{x-1}$. Gọi $M\left(1+a;2+\dfrac4a\right)$, $N\left(1-b;2-\dfrac4b\right)$ với $a,b>0$. $MN^2=(a+b)^2+\left(\dfrac4a+\dfrac4b\right)^2=(a+b)^2\left(1+\dfrac{16}{a^2b^2}\right)\ge4ab+\dfrac{64}{ab}\ge32$. Dấu bằng khi $a=b=2$, nên $\min MN=4\sqrt2\approx5{,}66$.`,
    { verify: 'Math.round(4*Math.SQRT2*100)/100' }), 'VDC', 'Khoảng cách ngắn nhất giữa hai nhánh đồ thị', 'Đồ thị hàm phân thức; bất đẳng thức', { bam_may: true }));
}
{
  const d = (t) => len(sub([200, 10 * t, 0], [10 * t, 0, 100]));
  chk(near(vmin(d, 0, 30).x, 10, 1e-3) && Math.round(d(10)) === 173, 'gioi c20');
  T3.push(nhan(sa(R`Trong không gian $Oxyz$ (đơn vị: mét, hình bên), cùng một lúc thiết bị bay thứ nhất xuất phát từ $A(0;0;100)$ bay theo hướng trục $Ox$, thiết bị bay thứ hai xuất phát từ $B(200;0;0)$ bay theo hướng trục $Oy$, cả hai bay thẳng đều với tốc độ $10$ m/s. Khoảng cách nhỏ nhất giữa hai thiết bị bằng bao nhiêu mét (làm tròn đến hàng đơn vị)?`, ['173'],
    R`Sau $t$ giây: $M(10t;0;100)$, $N(200;10t;0)$. $MN^2=(200-10t)^2+(10t)^2+100^2=200(t-10)^2+30000\ge30000$. Vậy $\min MN=\sqrt{30000}=100\sqrt3\approx173$ m.`,
    { verify: 'Math.round(Math.sqrt(30000))', ...img('gioi', 20) }), 'VD', 'Khoảng cách nhỏ nhất giữa hai thiết bị bay', 'Tọa độ trong không gian; cực trị', { thuc_te: true, bam_may: true }));
}
{
  const A = [1, 0, 0], B = [0, 1, 0], C = [0, 0, 1], I = mul(0.5, add(mul(2 / 3, A), mul(0.5, add(B, C))));
  chk(near(12 * (I[0] + I[1] + I[2]), 10), 'gioi c21');
  T3.push(nhan(sa(R`Cho tứ diện $OABC$. Điểm $M$ thuộc cạnh $OA$ sao cho $OM=2MA$, $N$ là trung điểm của $BC$, $I$ là trung điểm của $MN$ (hình bên). Biết $\overrightarrow{OI}=x\overrightarrow{OA}+y\overrightarrow{OB}+z\overrightarrow{OC}$. Tính $12(x+y+z)$.`, ['10'],
    R`$\overrightarrow{OI}=\dfrac12\left(\overrightarrow{OM}+\overrightarrow{ON}\right)=\dfrac13\overrightarrow{OA}+\dfrac14\overrightarrow{OB}+\dfrac14\overrightarrow{OC}$. Vậy $12(x+y+z)=12\left(\dfrac13+\dfrac12\right)=10$.`,
    { verify: '12*(1/3+1/4+1/4)', ...img('gioi', 21) }), 'VD', 'Phân tích vectơ theo ba vectơ không đồng phẳng', 'Vectơ trong không gian'));
}
{
  const u = [5, 6, 7, 8, 9], a = [2, 6, 8, 4], b = [6, 8, 4, 2], g = a.map((x, i) => x + b[i]), t = stat(u, g);
  chk(near(t.m, 6.9) && near(t.v, 0.94) && t.s.toFixed(2) === '0.97', 'gioi c22');
  T3.push(nhan(sa(R`Điểm kiểm tra của hai tổ học sinh, mỗi tổ $20$ em, được ghép nhóm như sau (hàng trên là các nhóm điểm; hàng dưới là số học sinh tương ứng). Tổ Một:` + bang(u, a) + R`Tổ Hai:` + bang(u, b) + R`Gộp hai tổ thành một mẫu số liệu ghép nhóm với $40$ học sinh. Tính độ lệch chuẩn của mẫu gộp (làm tròn đến hàng phần trăm).`, ['0,97', '0.97'],
    R`Mẫu gộp có tần số $8;\ 14;\ 12;\ 6$ ứng với giá trị đại diện $5{,}5;\ 6{,}5;\ 7{,}5;\ 8{,}5$. $\bar x=\dfrac{276}{40}=6{,}9$; $s^2=\dfrac{1942}{40}-6{,}9^2=0{,}94$, suy ra $s=\sqrt{0{,}94}\approx0{,}97$. Không được lấy trung bình cộng hai độ lệch chuẩn của từng tổ.`,
    { verify: `Math.round(${STAT}(${J(u)},${J(g)}).s*100)/100` }), 'VD', 'Tính độ lệch chuẩn của mẫu số liệu gộp', 'Phương sai, độ lệch chuẩn của mẫu số liệu ghép nhóm', { thuc_te: true, bam_may: true }));
}

// Kiểm tra độc lập cho các câu Đúng/Sai (mỗi verify trả về 4 giá trị true/false).
const ST = `const st=${STAT},q=${QUART};`;
T1[14].verify = `(()=>{${V}const A=[2,0,1],B=[0,2,3],C=[4,2,1],u=sub(B,A),v=sub(C,A);return [eq(u,[-2,2,2]), eq(mul(.5,add(B,C)),[2,2,1]), near(dot(u,v),0), near(len(cr(u,v))/2,4*Math.sqrt(6))]})()`;
T1[15].verify = `(()=>{${ST}const u=[10,12,14,16,18],a=st(u,[2,8,8,2]),b=st(u,[5,5,5,5]);return [Math.abs(a.m-b.m)<1e-9, 8<8, Math.abs(a.v-2.6)<1e-9, a.s<b.s]})()`;
T2[12].verify = `(()=>{const f=x=>2*x**3/3-x*x-4*x,k=9/(f(-1)-f(2)),g=x=>k*(f(x)-f(-1))+4;let n=0,prev=g(-10);for(let i=1;i<=20000;i++){const y=g(-10+i/1000+1e-7);if(prev*y<0)n++;prev=y}return [g(3)>g(2.5)&&g(5)>g(4), n===3, Math.abs(g(-1)-4)>1e-9||!(g(3.5)>4||g(4)>4||g(10)>4), Math.abs(g(2)+5)<1e-9]})()`;
T2[13].verify = `(()=>{const C=x=>0.5*x*x+20*x+800,c=x=>C(x)/x;let m=1e9,L=-1e9,dec=true;for(let x=0.5;x<=300;x+=0.5){m=Math.min(m,c(x));L=Math.max(L,100*x-C(x));if(x<40&&c(x+0.5)>=c(x))dec=false}return [Math.abs(c(10)-(10+20+80))<1e-9, dec, Math.abs(m-40)<1e-9, Math.abs(L-2400)<1e-9]})()`;
T2[14].verify = `(()=>{const P=t=>[-60+4*t,20,8],d=t=>Math.hypot(...P(t));let b=0,n=0;for(let i=0;i<=40000;i++){const t=i/1000;if(d(t)<d(b))b=t;if(d(t)<=50)n++}return [P(10).join()==='-20,20,8', Math.abs(d(15)-25)<1e-9, Math.abs(b-10)<1e-2, n/1000>22]})()`;
T2[15].verify = `(()=>{${ST}const u=[0,1,2,3,4,5],n=[6,12,14,6,2];return [n[3]+n[4]===8, u[5]-u[0]===5, Math.abs(st(u,n).m-2.5)<1e-9, q(u,n,.75)-q(u,n,.25)>2]})()`;
T3[12].verify = `(()=>{const f=x=>(x*x-4*x+8)/(x-2),d=x=>(f(x+1e-6)-f(x-1e-6))/2e-6,roots=m=>{const B=-(4+m),C=8+2*m;return B*B-4*C>1e-9};let iff=true;for(let m=-12;m<=12;m+=0.5)if(roots(m)!==(m<-4||m>4))iff=false;return [[0,3,5].every(x=>Math.abs(d(x)-(1-4/(x-2)**2))<1e-4), f(1.9)>f(2.1), Math.abs(f(1e7)-(1e7-2))<1e-5, iff]})()`;
T3[13].verify = `(()=>{const d=t=>Math.hypot(100-20*t,15*t);let m=1e9,dec=true;for(let i=0;i<=5000;i++){m=Math.min(m,d(i/1000));if(i&&d(i/1000)>=d((i-1)/1000))dec=false}return [Math.abs(d(1)-Math.sqrt(6400+225))<1e-9, Math.abs(d(2)-90)<1e-9, dec, Math.abs(m-60)<1e-9]})()`;
T3[14].verify = `(()=>{${V}const E=[0,3,6],M=[0,0,4],U=[0,6,4],K=[8,6,0];return [eq(E,[0,(M[1]+U[1])/2,6]), near(len(sub(M,E)),Math.sqrt(13)), near(dot(sub(M,E),sub(U,E)),0), len(sub(E,K))>10]})()`;
T3[15].verify = `(()=>{${ST}const u=[2,4,6,8,10,12],a=[2,4,8,4,2],b=[6,3,2,3,6],x=st(u,a),y=st(u,b);return [Math.abs(x.m-y.m)<1e-9, Math.abs(q(u,a,.75)-q(u,a,.25)-3)<1e-9, Math.abs(y.v-2*x.v)<1e-9, x.s>y.s]})()`;

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): đơn điệu, cực trị, giá trị lớn nhất và nhỏ nhất, tiệm cận, đồ thị hàm số; vectơ và tọa độ trong không gian; số đặc trưng của mẫu số liệu ghép nhóm.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: khảo sát hàm số và bài toán tối ưu thực tế, vectơ và tọa độ trong không gian, số đặc trưng của mẫu số liệu ghép nhóm.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: hàm hợp, tham số, cực trị thực tế, vectơ và tọa độ trong không gian, so sánh độ phân tán của mẫu số liệu ghép nhóm.',
  },
});
