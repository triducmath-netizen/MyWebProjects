// Bộ 3 (Đề 7–9) ôn tập học kì I Toán 10 — theo đề cương THPT Hoàng Văn Thụ 2026–2027.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, RAW, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { graph, line, arrow, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, arc, right, lbl, poly, rad } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 10, HK = 1, BO = 3;
const FIG = `hinh/on-tap-hk${HK}-0${BO}`;
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const near = (a, b) => Math.abs(a - b) < 1e-9;

// ---------------- HÌNH ----------------
const H = {};
const ticks = (vals) => vals.map((v) => ({ v, t: String(v).replace('-', '−') }));

// Hệ trục có gạch chéo phần KHÔNG là nghiệm: mỗi nửa mặt phẳng s·(ax+by−c) > 0 bị gạch.
function mien({ xr, yr, sx, halves, xt, yt, texts = [], dots = [], id }) {
  const pad = 26, [x0, x1] = xr, [y0, y1] = yr;
  const X = (x) => pad + (x - x0) * sx, Y = (y) => pad + (y1 - y) * sx;
  let e = '';
  halves.forEach(({ a, b, c, s, goc }, k) => {
    const f = ([x, y]) => s * (a * x + b * y - c);
    const box = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], pg = [], ends = [];
    for (let i = 0; i < 4; i++) {
      const P = box[i], Q = box[(i + 1) % 4];
      if (f(P) > 0) pg.push(P);
      if (f(P) === 0) ends.push(P);
      if (f(P) * f(Q) < 0) { const t = f(P) / (f(P) - f(Q)); const I = [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]; pg.push(I); ends.push(I); }
      if (f(P) === 0) pg.push(P);
    }
    e += `<defs><pattern id="${id}${k}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(${goc})"><line x1="0" y1="0" x2="0" y2="10" stroke="#7a8a9a" stroke-width="1.2"/></pattern></defs>`;
    e += `<polygon points="${pg.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" fill="url(#${id}${k})"/>`;
    e += line(X(ends[0][0]), Y(ends[0][1]), X(ends[1][0]), Y(ends[1][1]), { w: 2.2, color: '#1f5fa8' });
  });
  const g = graph({ xr, yr, sx, pad, fns: [], xt: ticks(xt), yt: ticks(yt), texts, dots });
  return g.replace(/<rect[^>]*\/>/, (m) => m + e);
}

// Đề 7 câu 14: d: 2x + y = 4, gạch phần 2x + y > 4
H['tb-cau-14'] = mien({ xr: [-1.6, 4], yr: [-1.6, 5.4], sx: 44, id: 'h714', halves: [{ a: 2, b: 1, c: 4, s: 1, goc: 45 }],
  xt: [1, 2, 3], yt: [1, 2, 3, 4], texts: [[-0.75, 5.1, 'd', {}]] });
// Đề 7 câu 16: đồ thị đường gấp khúc
{
  const f = (x) => (x <= -1 ? 2 * x + 5 : x <= 2 ? 2 - x : x - 2);
  H['tb-cau-16'] = graph({ xr: [-3.8, 4.8], yr: [-1.8, 3.8], sx: 44, fns: [{ f, dom: [-3, 4] }],
    xt: ticks([-3, -1, 2, 4]), yt: [{ v: -1, t: '−1', dx: 8, anchor: 'start' }, { v: 2, t: '2' }, { v: 3, t: '3' }],
    guides: [[-3, -1], [-1, 3], [4, 2]], dots: [[-3, -1], [-1, 3], [2, 0], [4, 2]] });
}
// Đề 7 câu 18: mảnh vườn tam giác
{
  const k = 24, A = [150, 220], B = [150 + 8 * k, 220], C = [150 + 7 * k * Math.cos(rad(120)), 220 - 7 * k * Math.sin(rad(120))];
  let s = poly([A, B, C], { fill: '#e3f2c1' }) + arc(A, B, C, 24, '120°', 46) + lbl((A[0] + B[0]) / 2, 238, '8 m') + lbl((A[0] + C[0]) / 2 - 22, (A[1] + C[1]) / 2 + 6, '7 m') + lbl((B[0] + C[0]) / 2 + 12, (B[1] + C[1]) / 2 - 12, '?');
  s += T(A, 'A', -6, 18) + T(B, 'B', 14, 6) + T(C, 'C', -6, -14);
  H['tb-cau-18'] = wrap(340, 210, s, 40, 45);
}
// Đề 7 câu 19: hai lực hợp góc 60°
{
  const O = [50, 170], B = [230, 170], C = [50 + 180 * Math.cos(rad(60)), 170 - 180 * Math.sin(rad(60))];
  let s = arrow(...O, ...B, { w: 2.4 }) + arrow(...O, ...C, { w: 2.4 }) + arc(O, B, C, 32, '60°', 52) + dot(...O);
  s += T(O, 'O', -12, 10) + T(B, 'F₁', 8, 16) + T(C, 'F₂', -20, 4);
  H['tb-cau-19'] = wrap(260, 200, s, 20, 0);
}
// Đề 8 câu 12: parabol đỉnh (−1; −2)
H['kha-cau-12'] = graph({ xr: [-4, 2.6], yr: [-2.8, 4.2], sx: 44, fns: [{ f: (x) => (x + 1) ** 2 - 2 }],
  xt: ticks([-1]), yt: [{ v: -2, t: '−2', dx: 8, anchor: 'start' }], guides: [[-1, -2]], dots: [[-1, -2]] });
// Đề 8 câu 18: cột ăng-ten trên nóc nhà
{
  const k = 4, M = [40, 330], Hh = [40 + 40 * k, 330], B = [Hh[0], 330 - 40 * k], C = [Hh[0], 330 - 40 * Math.sqrt(3) * k];
  let s = `<rect x="${Hh[0]}" y="${B[1]}" width="56" height="${330 - B[1]}" fill="#eceff1" stroke="#607d8b"/>`;
  s += line(20, 330, Hh[0] + 80, 330) + seg(B, C, { w: 3.2 }) + seg(M, B, { dash: '6 4', color: '#1f5fa8' }) + seg(M, C, { dash: '6 4', color: '#1f5fa8' });
  s += right(Hh, M, B) + arc(M, Hh, B, 34, '45°', 54) + arc(M, Hh, C, 70, '', 0) + lbl(M[0] + 26, M[1] - 82, '60°', { fill: '#c0392b' });
  s += lbl((M[0] + Hh[0]) / 2, 348, '40 m') + T(M, 'M', -12, -12) + T(Hh, 'H', 2, 18) + T(B, 'B', 15, -10) + T(C, 'C', 14, 0) + dot(...B) + dot(...C) + dot(...M);
  H['kha-cau-18'] = wrap(290, 340, s, 10, 30);
}
// Đề 8 câu 19: đò qua sông
{
  const A = [200, 210], B = [200, 70], C = [95, 70];
  let s = `<rect x="20" y="70" width="330" height="140" fill="#dceefb"/>` + line(20, 70, 350, 70, { w: 2.4 }) + line(20, 210, 350, 210, { w: 2.4 });
  s += arrow(...A, ...B, { w: 2.2 }) + arrow(...A, ...C, { w: 2.2, color: '#1f5fa8' }) + arrow(250, 140, 320, 140, { w: 2, color: '#3b6e99' });
  s += lbl(285, 122, 'dòng nước', { size: 14 }) + lbl(108, 136, '5 m/s', { size: 15 }) + T(A, 'A', 0, 18) + T(B, 'B', 0, -15) + dot(...A) + dot(...B);
  H['kha-cau-19'] = wrap(370, 200, s, 0, 40);
}
// Đề 9 câu 4: miền tam giác y ≥ 0, x + y ≤ 3, x − y ≥ −1
H['gioi-cau-04'] = mien({ xr: [-2.4, 4.4], yr: [-1.4, 3.8], sx: 52, id: 'h904',
  halves: [{ a: 0, b: 1, c: 0, s: -1, goc: 0 }, { a: 1, b: 1, c: 3, s: 1, goc: 45 }, { a: 1, b: -1, c: -1, s: -1, goc: -45 }],
  xt: [-1, 1, 2, 3], yt: [1, 2, 3] });
// Đề 9 câu 7: hình thang vuông
{
  const D = [60, 60], C = [180, 60], A = [60, 180], B = [300, 180];
  let s = poly([A, B, C, D], { fill: '#fdf2e0' }) + seg(A, C, { color: '#1f5fa8' }) + seg(B, D, { color: '#c0392b' }) + right(A, B, D) + right(D, C, A);
  s += T(A, 'A', -12, 10) + T(B, 'B', 12, 10) + T(C, 'C', 8, -13) + T(D, 'D', -10, -13);
  H['gioi-cau-07'] = wrap(300, 180, s, 30, 30);
}
// Đề 9 câu 14: tam giác, E trung điểm AB, F trên AC, K trung điểm EF
{
  const A = [150, 40], B = [50, 260], C = [350, 260];
  const E = [100, 150], F = [A[0] + 0.75 * 200, A[1] + 0.75 * 220], K = [(E[0] + F[0]) / 2, (E[1] + F[1]) / 2], M = [200, 260];
  let s = poly([A, B, C]) + seg(E, F) + seg(A, K, { color: '#c0392b' });
  s += [A, B, C, E, F, K, M].map((p) => dot(...p)).join('');
  s += T(A, 'A', 0, -15) + T(B, 'B', -13, 8) + T(C, 'C', 13, 8) + T(E, 'E', -15, -2) + T(F, 'F', 15, -6) + T(K, 'K', 4, 18) + T(M, 'M', 0, 18);
  H['gioi-cau-14'] = wrap(350, 275, s, 25, 10);
}
// Đề 9 câu 16: y = −x + 4 và y = x²/2
H['gioi-cau-16'] = graph({ xr: [-5, 4.6], yr: [-1, 9.4], sx: 34,
  fns: [{ f: (x) => -x + 4, color: '#1f5fa8' }, { f: (x) => (x * x) / 2 }],
  xt: ticks([-4, 2, 4]), yt: ticks([2, 4, 8]), guides: [[-4, 8], [2, 2]], dots: [[-4, 8], [2, 2]],
  texts: [[-3.6, 8.5, 'A', {}], [2.45, 2.4, 'B', {}]] });
// Đề 9 câu 18: khu đất tứ giác ABCD
{
  const k = 4.4, B = [40, 250], A = [40, 250 - 30 * k], C = [40 + 40 * k, 250];
  const uCA = [(A[0] - C[0]) / (50 * k), (A[1] - C[1]) / (50 * k)];
  const t = rad(60), dir = [uCA[0] * Math.cos(t) - uCA[1] * Math.sin(t), uCA[0] * Math.sin(t) + uCA[1] * Math.cos(t)];
  const D = [C[0] + 50 * k * dir[0], C[1] + 50 * k * dir[1]];
  chk(D[1] < C[1] && near(Math.hypot(D[0] - A[0], D[1] - A[1]), 50 * k), 'hình đất: D phía ngoài, ACD đều');
  let s = poly([A, B, C, D], { fill: '#e3f2c1' }) + seg(A, C, { dash: '6 4' }) + right(B, A, C) + arc(C, A, D, 30, '60°', 48);
  s += lbl(A[0] - 8, (A[1] + B[1]) / 2, '30 m', { anchor: 'end' }) + lbl((B[0] + C[0]) / 2, 268, '40 m') + lbl((C[0] + D[0]) / 2 + 28, (C[1] + D[1]) / 2 + 4, '50 m');
  s += T(A, 'A', -12, -8) + T(B, 'B', -12, 12) + T(C, 'C', 10, 16) + T(D, 'D', 8, -12);
  const minY = Math.min(D[1], A[1]) - 30;
  H['gioi-cau-18'] = wrap(Math.max(D[0], C[0]) + 70, 285 - minY, s, -20, minY);
}
// Đề 9 câu 19: ba lực cân bằng
{
  const O = [220, 130], F1 = [220, 210], F2 = [220 + 139, 130], F3 = [220 - 139, 50];
  let s = arrow(...O, ...F1, { w: 2.4 }) + arrow(...O, ...F2, { w: 2.4 }) + arrow(...O, ...F3, { w: 2.4 }) + right(O, F1, F2) + arc(O, F2, F3, 30, '150°', 50) + dot(...O);
  s += T(O, 'O', -14, 10) + T(F1, 'F₁', 20, -4) + T(F2, 'F₂', 4, -16) + T(F3, 'F₃', -4, -15);
  H['gioi-cau-19'] = wrap(320, 205, s, 60, 20);
}

const Q = (q, muc, dang, kt, o) => nhan(q, muc, dang, kt, o);
const TT = { thuc_te: true }, BM = { bam_may: true };

// =====================================================================
// ĐỀ 7 — MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(Q(mc(R`Cho tập hợp $A=\{x\in\mathbb{R}\mid -1<x\le4\}$. Khẳng định nào sau đây đúng?`,
  R`$A=(-1;4]$`, [R`$A=[-1;4)$`, R`$A=(-1;4)$`, R`$A=[-1;4]$`], 2,
  R`Điều kiện $x>-1$ (không lấy $-1$) ứng với dấu ngoặc tròn, $x\le4$ (lấy cả $4$) ứng với dấu ngoặc vuông, nên $A=(-1;4]$.`),
  'NB', 'Viết tập hợp số dưới dạng khoảng, đoạn, nửa khoảng', 'Các tập hợp con của tập số thực'));
T1.push(Q(mc(R`Giá trị của $\cos120^\circ$ bằng`, R`$-\dfrac12$`, [R`$\dfrac12$`, R`$-\dfrac{\sqrt3}{2}$`, R`$\dfrac{\sqrt3}{2}$`], 0,
  R`Vì $120^\circ=180^\circ-60^\circ$ nên $\cos120^\circ=-\cos60^\circ=-\dfrac12$. Phương án $\dfrac12$ quên đổi dấu.`),
  'NB', 'Giá trị lượng giác của góc đặc biệt', 'Giá trị lượng giác của hai góc bù nhau'));
chk(near(Math.cos(rad(120)), -0.5), 'cos120 = -1/2');
T1.push(Q(mc(R`Tam giác $ABC$ có $BC=8$, $CA=5$ và $\widehat C=150^\circ$. Diện tích tam giác $ABC$ bằng`,
  '$10$', ['$20$', R`$10\sqrt3$`, '$5$'], 3,
  R`$S=\dfrac12\cdot CA\cdot CB\cdot\sin C=\dfrac12\cdot5\cdot8\cdot\sin150^\circ=10$. Phương án $20$ quên nhân $\sin150^\circ=\dfrac12$.`,
  { verify: 'Math.round(0.5*8*5*Math.sin(150*Math.PI/180)*1e9)/1e9' }), 'TH', 'Tính diện tích tam giác biết hai cạnh và góc xen giữa', 'Công thức diện tích tam giác'));
T1.push(Q(mc(R`Cho hình thoi $ABCD$. Vectơ nào sau đây bằng vectơ $\overrightarrow{AD}$?`,
  R`$\overrightarrow{BC}$`, [R`$\overrightarrow{CB}$`, R`$\overrightarrow{DC}$`, R`$\overrightarrow{AB}$`], 1,
  R`Hình thoi là hình bình hành nên $AD\parallel BC$, $AD=BC$ và $\overrightarrow{AD}$, $\overrightarrow{BC}$ cùng hướng. Còn $\overrightarrow{AB}$ có độ dài bằng $AD$ nhưng khác phương.`),
  'NB', 'Nhận biết hai vectơ bằng nhau', 'Khái niệm vectơ, hai vectơ bằng nhau'));
T1.push(Q(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho hai điểm $A(-3;5)$ và $B(7;-1)$. Tọa độ trung điểm $I$ của đoạn thẳng $AB$ là`,
  '$(2;2)$', ['$(10;-6)$', '$(5;-3)$', '$(4;4)$'], 1,
  R`$x_I=\dfrac{-3+7}{2}=2$, $y_I=\dfrac{5+(-1)}{2}=2$. Phương án $(10;-6)$ là tọa độ của $\overrightarrow{AB}$, phương án $(5;-3)$ lấy nửa hiệu, phương án $(4;4)$ quên chia $2$.`),
  'NB', 'Tìm tọa độ trung điểm của đoạn thẳng', 'Tọa độ trung điểm, trọng tâm'));
chk(near((-3 + 7) / 2, 2) && near((5 - 1) / 2, 2), 'trung điểm (2;2)');
T1.push(Q(mc(R`Một cửa hàng văn phòng phẩm lãi $2$ nghìn đồng cho mỗi chiếc bút và $3$ nghìn đồng cho mỗi quyển vở. Gọi $x$, $y$ lần lượt là số bút và số vở bán được trong một ngày. Bất phương trình nào biểu thị điều kiện để cửa hàng lãi ít nhất $150$ nghìn đồng trong ngày đó?`,
  R`$2x+3y\ge150$`, [R`$2x+3y\le150$`, R`$2x+3y>150$`, R`$3x+2y\ge150$`], 3,
  R`Tiền lãi là $2x+3y$ (nghìn đồng). "Ít nhất $150$" nghĩa là $2x+3y\ge150$. Phương án $>150$ bỏ mất trường hợp lãi đúng $150$ nghìn đồng.`),
  'TH', 'Lập bất phương trình bậc nhất hai ẩn từ bài toán thực tế', 'Bất phương trình bậc nhất hai ẩn', TT));
T1.push(Q(mc(R`Hệ nào sau đây là hệ bất phương trình bậc nhất hai ẩn?`,
  R`$\begin{cases}x+y\le4\\ x-2y>1\end{cases}$`, [R`$\begin{cases}x^2+y\le4\\ x-y>1\end{cases}$`, R`$\begin{cases}xy\le4\\ x+y>1\end{cases}$`, R`$\begin{cases}x+y\le4\\ \dfrac1x-y>1\end{cases}$`], 0,
  R`Mỗi bất phương trình trong hệ phải là bậc nhất hai ẩn. Ba hệ còn lại chứa $x^2$, $xy$ hoặc $\dfrac1x$.`),
  'NB', 'Nhận biết hệ bất phương trình bậc nhất hai ẩn', 'Hệ bất phương trình bậc nhất hai ẩn'));
T1.push(Q(mc(R`Làm tròn số $47{,}2638$ đến hàng phần trăm, ta được`, R`$47{,}26$`, [R`$47{,}27$`, R`$47{,}3$`, R`$47{,}264$`], 2,
  R`Chữ số ngay sau hàng phần trăm là $3<5$ nên giữ nguyên chữ số hàng phần trăm: $47{,}26$.`,
  { verify: 'Math.round(47.2638*100)/100' }), 'NB', 'Làm tròn số đến một hàng cho trước', 'Số gần đúng, số quy tròn', BM));
T1.push(Q(mc(R`Cỡ giày của $9$ học sinh là: $36;\ 38;\ 37;\ 38;\ 39;\ 40;\ 38;\ 37;\ 36$. Mốt của mẫu số liệu này là`,
  '$38$', ['$37$', '$40$', '$39$'], 3,
  R`Giá trị $38$ xuất hiện nhiều nhất ($3$ lần) nên mốt là $38$. Phương án $40$ là giá trị lớn nhất, không phải mốt.`,
  { verify: '(()=>{const a=[36,38,37,38,39,40,38,37,36],c={};a.forEach(x=>c[x]=(c[x]||0)+1);return +Object.keys(c).sort((p,q)=>c[q]-c[p])[0]})()' }), 'NB', 'Tìm mốt của mẫu số liệu', 'Các số đặc trưng đo xu thế trung tâm', TT));
T1.push(Q(mc(R`Nhiệt độ lúc $12$ giờ trưa trong $6$ ngày liên tiếp tại một địa phương (đơn vị: $^\circ$C) là: $21;\ 23;\ 24;\ 26;\ 27;\ 29$. Số trung bình của mẫu số liệu là`,
  '$25$', ['$24$', '$26$', '$8$'], 1,
  R`$\overline{x}=\dfrac{21+23+24+26+27+29}{6}=\dfrac{150}{6}=25$. Phương án $8$ là khoảng biến thiên.`,
  { verify: '(21+23+24+26+27+29)/6' }), 'NB', 'Tính số trung bình của mẫu số liệu', 'Các số đặc trưng đo xu thế trung tâm', TT));
T1.push(Q(mc(R`Cho hàm số $f(x)=\begin{cases}x^2+1&\text{khi }x<2\\ 3x-4&\text{khi }x\ge2\end{cases}$. Giá trị $f(2)$ bằng`,
  '$2$', ['$5$', '$-1$', '$7$'], 2,
  R`Vì $x=2$ thỏa mãn $x\ge2$ nên dùng công thức $3x-4$: $f(2)=3\cdot2-4=2$. Phương án $5$ dùng nhầm công thức $x^2+1$.`,
  { verify: '3*2-4' }), 'TH', 'Tính giá trị của hàm số cho bởi nhiều công thức', 'Khái niệm hàm số'));
T1.push(Q(mc(R`Tập xác định của hàm số $y=\sqrt{x-3}$ là`, R`$[3;+\infty)$`, [R`$(3;+\infty)$`, R`$(-\infty;3]$`, R`$\mathbb{R}\setminus\{3\}$`], 0,
  R`Hàm số xác định khi $x-3\ge0\Leftrightarrow x\ge3$. Vậy tập xác định là $[3;+\infty)$. Phương án $(3;+\infty)$ bỏ mất $x=3$.`),
  'NB', 'Tìm tập xác định của hàm số chứa căn', 'Tập xác định của hàm số'));

T1.push(Q(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho hai vectơ $\vec a=(2;-3)$ và $\vec b=(4;1)$.`,
  [R`$\vec a+\vec b=(6;-2)$.`, R`$2\vec a-\vec b=(0;-7)$.`, R`$\vec a\cdot\vec b=11$.`, R`$|\vec a|=\sqrt{13}$.`],
  [true, true, false, true],
  R`a) Đúng: $(2+4;-3+1)=(6;-2)$. b) Đúng: $2\vec a=(4;-6)$ nên $2\vec a-\vec b=(0;-7)$. c) Sai: $\vec a\cdot\vec b=2\cdot4+(-3)\cdot1=5$. d) Đúng: $|\vec a|=\sqrt{4+9}=\sqrt{13}$.`,
  { verify: `(()=>{${V}const a=[2,-3],b=[4,1];return [eq(add(a,b),[6,-2]),eq(sub(mul(2,a),b),[0,-7]),dot(a,b)===11,near(len(a),Math.sqrt(13))]})()` }),
  'TH', 'Tính toán với tọa độ vectơ', 'Tọa độ của vectơ; tích vô hướng'));
T1.push(Q(tf(R`Cho đường thẳng $d:\ 2x+y=4$ trên mặt phẳng tọa độ $Oxy$ như hình bên.`,
  [R`Điểm $O(0;0)$ là một nghiệm của bất phương trình $2x+y\le4$.`, R`Cặp số $(1;2)$ là một nghiệm của bất phương trình $2x+y\le4$.`, R`Cặp số $(3;0)$ là một nghiệm của bất phương trình $2x+y\le4$.`, R`Phần không bị gạch chéo (kể cả $d$) là miền nghiệm của bất phương trình $2x+y\ge4$.`],
  [true, true, false, false],
  R`a) Đúng: $0\le4$. b) Đúng: $2\cdot1+2=4\le4$. c) Sai: $2\cdot3+0=6>4$. d) Sai: phần không gạch chứa $O$, mà $O$ thỏa $2x+y\le4$, nên đó là miền nghiệm của $2x+y\le4$.`,
  { verify: '[2*0+0<=4, 2*1+2<=4, 2*3+0<=4, 2*0+0>=4]', ...img('tb', 14) }), 'TH', 'Đọc miền nghiệm của bất phương trình từ hình vẽ', 'Miền nghiệm của bất phương trình bậc nhất hai ẩn'));
const CAY = '[12,15,14,18,16,13,17,15,15]';
T1.push(Q(tf(R`Chiều cao (cm) của $9$ cây giống trong một vườn ươm là: $12;\ 15;\ 14;\ 18;\ 16;\ 13;\ 17;\ 15;\ 15$.`,
  [R`Số trung bình của mẫu số liệu là $15$.`, R`Trung vị của mẫu số liệu là $16$.`, R`Khoảng biến thiên của mẫu số liệu là $6$.`, R`Khoảng tứ phân vị của mẫu số liệu là $3$.`],
  [true, false, true, true],
  R`Sắp xếp: $12;13;14;15;15;15;16;17;18$. a) Đúng: tổng bằng $135$, $\overline x=135:9=15$. b) Sai: trung vị là giá trị thứ $5$, bằng $15$. c) Đúng: $18-12=6$. d) Đúng: $Q_1=\dfrac{13+14}{2}=13{,}5$, $Q_3=\dfrac{16+17}{2}=16{,}5$, $\Delta_Q=3$.`,
  { verify: `(()=>{const d=${CAY},s=${RAW}(d);return [s.m===15,s.me===16,Math.max(...d)-Math.min(...d)===6,s.q3-s.q1===3]})()` }),
  'TH', 'Tính các số đặc trưng của mẫu số liệu', 'Số đặc trưng đo xu thế trung tâm và độ phân tán', TT));
T1.push(Q(tf(R`Cho hàm số $y=f(x)$ xác định trên đoạn $[-3;4]$, có đồ thị là đường gấp khúc như hình bên.`,
  [R`Hàm số đồng biến trên khoảng $(-1;2)$.`, R`Hàm số đồng biến trên khoảng $(-3;-1)$.`, R`$f(0)=2$.`, R`Giá trị lớn nhất của hàm số trên $[-3;4]$ bằng $4$.`],
  [false, true, true, false],
  R`a) Sai: trên $(-1;2)$ đồ thị đi xuống nên hàm số nghịch biến. b) Đúng: trên $(-3;-1)$ đồ thị đi lên. c) Đúng: đoạn nối $(-1;3)$ và $(2;0)$ có phương trình $y=2-x$ nên $f(0)=2$. d) Sai: điểm cao nhất là $(-1;3)$ nên giá trị lớn nhất bằng $3$ ($4$ là hoành độ đầu mút phải).`,
  { verify: '(()=>{const f=x=>x<=-1?2*x+5:x<=2?2-x:x-2;let m=-9;for(let i=-300;i<=400;i++)m=Math.max(m,f(i/100));return [f(1)>f(0),f(-2)>f(-2.5),f(0)===2,m===4]})()', ...img('tb', 16) }),
  'TH', 'Đọc tính chất của hàm số từ đồ thị', 'Đồ thị, sự đồng biến nghịch biến của hàm số'));

T1.push(Q(sa(R`Cho tập hợp $A=\left[-\dfrac72;4\right)$. Tập hợp $A\cap\mathbb{Z}$ có bao nhiêu phần tử?`, ['7'],
  R`$A\cap\mathbb{Z}=\{-3;-2;-1;0;1;2;3\}$ gồm $7$ phần tử ($4$ không thuộc $A$).`,
  { verify: '(()=>{let c=0;for(let x=-20;x<=20;x++)if(x>=-3.5&&x<4)c++;return c})()' }), 'TH', 'Đếm số phần tử nguyên của một nửa khoảng', 'Giao của hai tập hợp'));
T1.push(Q(sa(R`Một mảnh vườn hình tam giác $ABC$ có $AB=8$ m, $AC=7$ m và $\widehat A=120^\circ$ (hình bên). Tính độ dài cạnh $BC$ (đơn vị: mét).`, ['13'],
  R`$BC^2=8^2+7^2-2\cdot8\cdot7\cdot\cos120^\circ=64+49+56=169$, nên $BC=13$ m.`,
  { verify: 'Math.round(Math.sqrt(64+49-112*Math.cos(2*Math.PI/3))*1e9)/1e9', ...img('tb', 18) }), 'TH', 'Tính cạnh tam giác bằng định lí côsin', 'Định lí côsin', TT));
T1.push(Q(sa(R`Hai lực $\vec F_1$, $\vec F_2$ cùng tác dụng vào một vật tại $O$, mỗi lực có độ lớn $60$ N và góc giữa hai lực bằng $60^\circ$ (hình bên). Tính độ lớn của hợp lực (đơn vị: N, làm tròn đến hàng phần mười).`, ['103,9', '103.9'],
  R`Hợp lực $\vec F=\vec F_1+\vec F_2$ là đường chéo của hình thoi cạnh $60$ có góc $60^\circ$: $F^2=60^2+60^2+2\cdot60\cdot60\cdot\cos60^\circ=10800$, nên $F=60\sqrt3\approx103{,}9$ N.`,
  { verify: 'Math.round(Math.sqrt(3600*2+2*3600*Math.cos(Math.PI/3))*10)/10', ...img('tb', 19) }), 'VD', 'Tổng hợp hai lực bằng vectơ', 'Tổng của hai vectơ', { thuc_te: true, bam_may: true }));
T1.push(Q(sa(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ có $A(1;4)$, $B(-2;0)$, $C(7;2)$. Gọi $G(x_G;y_G)$ là trọng tâm tam giác. Tính $x_G+y_G$.`, ['4'],
  R`$x_G=\dfrac{1-2+7}{3}=2$, $y_G=\dfrac{4+0+2}{3}=2$. Vậy $x_G+y_G=4$.`,
  { verify: '(1-2+7)/3+(4+0+2)/3' }), 'NB', 'Tìm tọa độ trọng tâm tam giác', 'Tọa độ trung điểm, trọng tâm'));
T1.push(Q(sa(R`Số cuốn vở còn lại của $5$ bạn trong một nhóm là: $5;\ 6;\ 8;\ 9;\ 12$. Tính phương sai của mẫu số liệu.`, ['6'],
  R`$\overline x=8$. $s^2=\dfrac{9+4+0+1+16}{5}=6$.`,
  { verify: `${RAW}([5,6,8,9,12]).v` }), 'TH', 'Tính phương sai của mẫu số liệu', 'Phương sai, độ lệch chuẩn', BM));
T1.push(Q(sa(R`Một hãng taxi tính giá cước như sau: $1$ km đầu tiên giá $20$ nghìn đồng, từ sau km đầu tiên mỗi ki-lô-mét giá $15$ nghìn đồng. Một hành khách đi quãng đường $8$ km phải trả bao nhiêu nghìn đồng?`, ['125'],
  R`Số tiền phải trả với quãng đường $x>1$ (km) là $f(x)=20+15(x-1)$ (nghìn đồng). Với $x=8$: $f(8)=20+15\cdot7=125$.`,
  { verify: '20+15*(8-1)' }), 'TH', 'Lập và tính giá trị hàm số từ bảng giá', 'Hàm số cho bởi nhiều công thức', TT));

// =====================================================================
// ĐỀ 8 — MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(Q(mc(R`Cho tập hợp $A=\{x\in\mathbb{Z}\mid (x^2-4)(2x^2-5x+2)=0\}$. Khẳng định nào sau đây đúng?`,
  R`$A=\{-2;2\}$`, [R`$A=\left\{-2;\dfrac12;2\right\}$`, R`$A=\{2\}$`, R`$A=\{-2;1;2\}$`], 1,
  R`$x^2-4=0\Leftrightarrow x=\pm2$; $2x^2-5x+2=0\Leftrightarrow x=2$ hoặc $x=\dfrac12$. Vì $x\in\mathbb{Z}$ nên loại $\dfrac12$: $A=\{-2;2\}$.`),
  'TH', 'Liệt kê phần tử của tập hợp cho bởi phương trình', 'Tập hợp và cách xác định tập hợp'));
chk([...Array(41).keys()].map((i) => i - 20).filter((x) => (x * x - 4) * (2 * x * x - 5 * x + 2) === 0).join() === '-2,2', 'A = {-2;2}');
T2.push(Q(mc(R`Cho góc $\alpha$ thỏa mãn $\sin\alpha=\dfrac35$ và $90^\circ<\alpha<180^\circ$. Giá trị của $P=5\cos\alpha+4\tan\alpha$ bằng`,
  '$-7$', ['$1$', '$7$', '$-1$'], 3,
  R`Vì $\alpha$ tù nên $\cos\alpha<0$: $\cos\alpha=-\sqrt{1-\dfrac9{25}}=-\dfrac45$, $\tan\alpha=-\dfrac34$. Vậy $P=-4-3=-7$. Phương án $7$ quên xét dấu của $\cos\alpha$.`,
  { verify: '(()=>{const a=Math.PI-Math.asin(0.6);return Math.round((5*Math.cos(a)+4*Math.tan(a))*1e9)/1e9})()' }), 'TH', 'Tính giá trị biểu thức lượng giác khi biết sin', 'Hệ thức lượng giác cơ bản'));
T2.push(Q(mc(R`Tam giác $ABC$ có $AB=AC=5$ và $BC=6$. Bán kính $r$ của đường tròn nội tiếp tam giác bằng`,
  R`$\dfrac32$`, [R`$\dfrac{25}{8}$`, R`$\dfrac23$`, '$3$'], 0,
  R`Nửa chu vi $p=8$; $S=\sqrt{8\cdot3\cdot3\cdot2}=12$. Suy ra $r=\dfrac{S}{p}=\dfrac{12}{8}=\dfrac32$. Phương án $\dfrac{25}{8}$ là bán kính đường tròn ngoại tiếp.`),
  'TH', 'Tính bán kính đường tròn nội tiếp tam giác', 'Công thức Heron; S = pr'));
chk(near(Math.sqrt(8 * 3 * 3 * 2) / 8, 1.5), 'r = 3/2');
T2.push(Q(mc(R`Cho tam giác $ABC$, gọi $D$ là trung điểm của $BC$ và $I$ là trung điểm của $AD$. Đẳng thức nào sau đây đúng?`,
  R`$2\overrightarrow{IA}+\overrightarrow{IB}+\overrightarrow{IC}=\vec0$`, [R`$\overrightarrow{IA}+\overrightarrow{IB}+\overrightarrow{IC}=\vec0$`, R`$\overrightarrow{IA}+2\overrightarrow{IB}+2\overrightarrow{IC}=\vec0$`, R`$2\overrightarrow{IA}+\overrightarrow{IB}+\overrightarrow{IC}=4\overrightarrow{ID}$`], 2,
  R`Vì $D$ là trung điểm $BC$ nên $\overrightarrow{IB}+\overrightarrow{IC}=2\overrightarrow{ID}$. Vì $I$ là trung điểm $AD$ nên $\overrightarrow{IA}+\overrightarrow{ID}=\vec0$. Do đó $2\overrightarrow{IA}+\overrightarrow{IB}+\overrightarrow{IC}=2(\overrightarrow{IA}+\overrightarrow{ID})=\vec0$.`),
  'TH', 'Chứng minh đẳng thức vectơ liên quan trung điểm', 'Tích của vectơ với một số'));
{ const A = [0, 0], B = [7, 1], C = [2, 9], D = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], I = [D[0] / 2, D[1] / 2];
  chk([0, 1].every((k) => near(2 * (A[k] - I[k]) + (B[k] - I[k]) + (C[k] - I[k]), 0)), '2IA+IB+IC=0'); }
T2.push(Q(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho $A(1;-2)$ và $B(7;1)$. Điểm $M$ thỏa mãn $\overrightarrow{AM}=2\overrightarrow{MB}$ có tọa độ là`,
  '$(5;0)$', ['$(3;-1)$', R`$\left(4;-\dfrac12\right)$`, '$(13;4)$'], 3,
  R`Gọi $M(x;y)$: $\overrightarrow{AM}=(x-1;y+2)$, $2\overrightarrow{MB}=(14-2x;2-2y)$. Giải $x-1=14-2x$ và $y+2=2-2y$ được $x=5$, $y=0$.`),
  'TH', 'Tìm tọa độ điểm chia đoạn thẳng', 'Tọa độ của vectơ'));
chk(near(5 - 1, 2 * (7 - 5)) && near(0 + 2, 2 * (1 - 0)), 'M(5;0)');
T2.push(Q(mc(R`Điểm nào sau đây KHÔNG thuộc miền nghiệm của bất phương trình $2x-3y+6>0$?`,
  '$(-3;1)$', ['$(0;0)$', '$(1;2)$', '$(-1;1)$'], 0,
  R`Thay $(-3;1)$: $-6-3+6=-3<0$, không thỏa mãn. Ba điểm còn lại cho các giá trị $6$; $2$; $1$ đều dương.`),
  'NB', 'Kiểm tra điểm thuộc miền nghiệm', 'Miền nghiệm của bất phương trình bậc nhất hai ẩn'));
chk([[0, 0], [1, 2], [-1, 1]].every(([x, y]) => 2 * x - 3 * y + 6 > 0) && !(2 * -3 - 3 + 6 > 0), 'chỉ (-3;1) không thuộc');
T2.push(Q(mc(R`Giá trị lớn nhất của $F=4x+3y$ trên miền nghiệm của hệ $\begin{cases}x\ge0,\ y\ge0\\ x+y\le6\\ 2x+y\le8\end{cases}$ bằng`,
  '$20$', ['$16$', '$18$', '$24$'], 2,
  R`Miền nghiệm là tứ giác có các đỉnh $(0;0)$, $(4;0)$, $(2;4)$, $(0;6)$. Giá trị $F$ lần lượt là $0$, $16$, $20$, $18$. Vậy $\max F=20$.`,
  { verify: '(()=>{let m=0;for(let x=0;x<=8;x+=0.5)for(let y=0;y<=8;y+=0.5)if(x+y<=6&&2*x+y<=8)m=Math.max(m,4*x+3*y);return m})()' }), 'VD', 'Tìm giá trị lớn nhất trên miền nghiệm', 'Hệ bất phương trình bậc nhất hai ẩn'));
T2.push(Q(mc(R`Dân số của một tỉnh được thống kê là $8\,456\,732$ người với độ chính xác $d=200$ người. Số quy tròn của số gần đúng này là`,
  '8 457 000 người', ['8 456 000 người', '8 456 700 người', '8 460 000 người'], 1,
  R`Hàng lớn nhất của $d=200$ là hàng trăm nên ta quy tròn đến hàng nghìn. Chữ số hàng trăm là $7\ge5$ nên được $8\,457\,000$.`),
  'TH', 'Viết số quy tròn theo độ chính xác', 'Số gần đúng, độ chính xác', TT));
chk(Math.round(8456732 / 1000) * 1000 === 8457000, 'quy tròn 8 457 000');
T2.push(Q(mc(R`Số cuốn sách mỗi học sinh trong một nhóm đã đọc được thống kê: $3$ bạn đọc $0$ cuốn, $7$ bạn đọc $1$ cuốn, $10$ bạn đọc $2$ cuốn, $8$ bạn đọc $3$ cuốn và $4$ bạn đọc $4$ cuốn. Các tứ phân vị $Q_1$; $Q_2$; $Q_3$ lần lượt là`,
  '$1;\\ 2;\\ 3$', ['$2;\\ 2;\\ 3$', '$0;\\ 2;\\ 4$', '$1;\\ 3;\\ 3$'], 0,
  R`Có $32$ số liệu. $Q_2$ là trung bình của giá trị thứ $16$ và $17$, bằng $2$. $Q_1$ là trung vị của $16$ giá trị đầu (thứ $8$ và $9$), bằng $1$. $Q_3$ là trung bình của giá trị thứ $24$ và $25$, bằng $3$.`),
  'TH', 'Tìm tứ phân vị từ bảng tần số', 'Tứ phân vị', TT));
chk((() => { const a = [3, 7, 10, 8, 4].flatMap((n, v) => Array(n).fill(v)); const m = (b) => (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2); return [m(a.slice(0, 16)), m(a), m(a.slice(16))].join() === '1,2,3'; })(), 'tứ phân vị 1;2;3');
T2.push(Q(mc(R`Nhóm I có $12$ học sinh với điểm trung bình $7{,}5$; nhóm II có $18$ học sinh với điểm trung bình $8{,}0$. Điểm trung bình của cả $30$ học sinh bằng`,
  R`$7{,}8$`, [R`$7{,}75$`, R`$7{,}7$`, R`$7{,}9$`], 2,
  R`$\overline x=\dfrac{12\cdot7{,}5+18\cdot8{,}0}{30}=\dfrac{234}{30}=7{,}8$. Phương án $7{,}75$ lấy trung bình cộng của hai điểm trung bình mà không tính đến sĩ số.`,
  { verify: '(12*7.5+18*8)/30' }), 'TH', 'Tính số trung bình khi gộp hai nhóm', 'Số trung bình', TT));
T2.push(Q(mc(R`Tập xác định của hàm số $y=\dfrac{\sqrt{5-x}}{x-2}$ là`, R`$(-\infty;5]\setminus\{2\}$`, [R`$(-\infty;5)\setminus\{2\}$`, R`$(2;5]$`, R`$\mathbb{R}\setminus\{2\}$`], 1,
  R`Điều kiện: $5-x\ge0$ và $x-2\ne0$, tức là $x\le5$, $x\ne2$. Vậy $D=(-\infty;5]\setminus\{2\}$.`),
  'TH', 'Tìm tập xác định của hàm số chứa căn và mẫu', 'Tập xác định của hàm số'));
T2.push(Q(mc(R`Cho hàm số $y=f(x)$ có đồ thị là đường cong như hình bên. Hàm số đồng biến trên khoảng nào?`,
  R`$(-1;+\infty)$`, [R`$(-\infty;-1)$`, R`$(-2;+\infty)$`, R`$(-\infty;-2)$`], 3,
  R`Đồ thị đi lên (từ trái sang phải) khi $x>-1$ nên hàm số đồng biến trên $(-1;+\infty)$. Số $-2$ là tung độ của điểm thấp nhất, không dùng để xác định khoảng đồng biến.`,
  img('kha', 12)), 'NB', 'Đọc khoảng đồng biến từ đồ thị', 'Sự đồng biến, nghịch biến của hàm số'));

T2.push(Q(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(-1;1)$, $B(3;3)$, $C(2;-2)$.`,
  [R`$\overrightarrow{AB}=(4;2)$.`, R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=6$.`, R`Tam giác $ABC$ vuông tại $A$.`, R`Điểm $D(-2;-4)$ làm cho tứ giác $ABCD$ là hình bình hành.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: $\overrightarrow{AC}=(3;-3)$, tích vô hướng $4\cdot3+2\cdot(-3)=6$. c) Sai: tích vô hướng khác $0$. d) Đúng: $\overrightarrow{AD}=(-1;-5)=\overrightarrow{BC}$.`,
  { verify: `(()=>{${V}const A=[-1,1],B=[3,3],C=[2,-2],D=[-2,-4];return [eq(sub(B,A),[4,2]),dot(sub(B,A),sub(C,A))===6,dot(sub(B,A),sub(C,A))===0,eq(sub(B,A),sub(C,D))]})()` }),
  'TH', 'Vận dụng tọa độ vectơ vào tam giác, hình bình hành', 'Tọa độ vectơ; tích vô hướng'));
T2.push(Q(tf(R`Một trại chăn nuôi trộn hai loại thức ăn. Mỗi ki-lô-gam loại I có $2$ đơn vị protein và $1$ đơn vị lipit, giá $30$ nghìn đồng; mỗi ki-lô-gam loại II có $1$ đơn vị protein và $3$ đơn vị lipit, giá $40$ nghìn đồng. Mỗi bữa cần ít nhất $8$ đơn vị protein và $9$ đơn vị lipit. Gọi $x$, $y$ là số ki-lô-gam loại I, loại II dùng trong một bữa.`,
  [R`Hệ điều kiện là $\begin{cases}2x+y\ge8\\ x+3y\ge9\\ x\ge0,\ y\ge0\end{cases}$.`, R`Điểm $(4;1)$ thuộc miền nghiệm của hệ.`, R`Điểm $(3;2)$ thuộc miền nghiệm của hệ.`, R`Chi phí thấp nhất cho một bữa là $170$ nghìn đồng.`],
  [true, false, true, true],
  R`a) Đúng. b) Sai: $4+3\cdot1=7<9$. c) Đúng: $8\ge8$, $9\ge9$. d) Đúng: miền nghiệm có các đỉnh $(0;8)$, $(3;2)$, $(9;0)$ (miền không bị chặn, hệ số chi phí dương); chi phí lần lượt $320$, $170$, $270$ nghìn đồng.`,
  { verify: '(()=>{const ok=(x,y)=>2*x+y>=8&&x+3*y>=9&&x>=0&&y>=0;let m=1e9;for(let x=0;x<=20;x+=0.25)for(let y=0;y<=20;y+=0.25)if(ok(x,y))m=Math.min(m,30*x+40*y);return [true,ok(4,1),ok(3,2),m===170]})()' }),
  'VD', 'Giải bài toán tối ưu chi phí bằng hệ bất phương trình', 'Hệ bất phương trình bậc nhất hai ẩn', TT));
const DT = '[12,14,15,15,16,17,18,19,20,44]';
T2.push(Q(tf(R`Doanh thu (triệu đồng) của một quán trong $10$ ngày là: $12;\ 14;\ 15;\ 15;\ 16;\ 17;\ 18;\ 19;\ 20;\ 44$. Một giá trị được coi là bất thường nếu lớn hơn $Q_3+1{,}5\Delta_Q$ hoặc nhỏ hơn $Q_1-1{,}5\Delta_Q$.`,
  [R`Số trung bình của mẫu số liệu là $18$.`, R`Trung vị của mẫu số liệu là $16{,}5$.`, R`Khoảng tứ phân vị của mẫu số liệu là $4$.`, R`Giá trị $44$ là giá trị bất thường.`],
  [false, true, true, true],
  R`a) Sai: tổng bằng $190$ nên $\overline x=19$. b) Đúng: $\dfrac{16+17}{2}=16{,}5$. c) Đúng: $Q_1=15$, $Q_3=19$, $\Delta_Q=4$. d) Đúng: $44>19+1{,}5\cdot4=25$.`,
  { verify: `(()=>{const s=${RAW}(${DT});return [s.m===18,s.me===16.5,s.q3-s.q1===4,44>s.q3+1.5*(s.q3-s.q1)]})()` }),
  'TH', 'Tính số đặc trưng và phát hiện giá trị bất thường', 'Khoảng tứ phân vị, giá trị bất thường', TT));
T2.push(Q(tf(R`Một bãi đỗ xe thu phí ô tô như sau: $2$ giờ đầu thu chung $30$ nghìn đồng; từ giờ thứ ba, mỗi giờ thu thêm $20$ nghìn đồng (thời gian gửi tính theo số giờ nguyên). Gọi $F(t)$ (nghìn đồng) là phí gửi xe trong $t$ giờ ($t\in\mathbb{N}^*$).`,
  [R`$F(2)=30$.`, R`Với $t>2$ thì $F(t)=20t+30$.`, R`$F(5)=110$.`, R`Với $150$ nghìn đồng, có thể gửi xe nhiều nhất $8$ giờ.`],
  [true, false, false, true],
  R`a) Đúng. b) Sai: với $t>2$, $F(t)=30+20(t-2)=20t-10$. c) Sai: $F(5)=90$. d) Đúng: $20t-10\le150\Leftrightarrow t\le8$.`,
  { verify: '(()=>{const F=t=>t<=2?30:30+20*(t-2);let m=0;for(let t=1;t<=30;t++)if(F(t)<=150)m=t;return [F(2)===30,[3,4,9].every(t=>F(t)===20*t+30),F(5)===110,m===8]})()' }),
  'TH', 'Lập hàm số bậc thang từ bảng phí', 'Hàm số cho bởi nhiều công thức', TT));

T2.push(Q(sa(R`Lớp 10A có $42$ học sinh, trong đó $27$ bạn đăng kí câu lạc bộ bóng đá, $19$ bạn đăng kí câu lạc bộ cầu lông và $6$ bạn không đăng kí câu lạc bộ nào trong hai câu lạc bộ đó. Hỏi có bao nhiêu bạn chỉ đăng kí câu lạc bộ bóng đá?`, ['17'],
  R`Số bạn đăng kí ít nhất một câu lạc bộ là $42-6=36$. Số bạn đăng kí cả hai là $27+19-36=10$. Số bạn chỉ đăng kí bóng đá là $27-10=17$.`,
  { verify: '27-(27+19-(42-6))' }), 'VD', 'Giải bài toán thực tế bằng biểu đồ Ven', 'Các phép toán trên tập hợp', TT));
T2.push(Q(sa(R`Một cột ăng-ten $BC$ dựng thẳng đứng trên nóc một tòa nhà. Từ điểm $M$ trên mặt đất, cách chân tòa nhà $H$ một khoảng $40$ m, người ta thấy chân cột $B$ với góc nâng $45^\circ$ và đỉnh cột $C$ với góc nâng $60^\circ$ (hình bên). Tính chiều cao cột ăng-ten (đơn vị: mét, làm tròn đến hàng phần mười).`, ['29,3', '29.3'],
  R`$HB=40\tan45^\circ=40$, $HC=40\tan60^\circ=40\sqrt3$. Vậy $BC=40\sqrt3-40\approx29{,}3$ m.`,
  { verify: 'Math.round((40*Math.tan(Math.PI/3)-40*Math.tan(Math.PI/4))*10)/10', ...img('kha', 18) }), 'VD', 'Đo chiều cao bằng góc nâng', 'Giải tam giác và ứng dụng thực tế', { thuc_te: true, bam_may: true }));
T2.push(Q(sa(R`Một con đò cần đi thẳng từ bến $A$ sang bến $B$ đối diện, $AB=100$ m và vuông góc với hai bờ. Nước chảy song song với bờ với tốc độ $3$ m/s. Người lái hướng mũi đò chếch ngược dòng, tốc độ của đò so với dòng nước là $5$ m/s (hình bên). Hỏi sau bao nhiêu giây đò đến bến $B$?`, ['25'],
  R`Vận tốc thực $\vec v=\vec v_{\text{đ}}+\vec v_{n}$ hướng theo $AB$, vuông góc với dòng nước, nên $v=\sqrt{5^2-3^2}=4$ m/s. Thời gian là $100:4=25$ giây.`,
  { verify: '100/Math.sqrt(25-9)', ...img('kha', 19) }), 'VD', 'Tổng hợp vận tốc bằng vectơ', 'Tổng của hai vectơ; ứng dụng', TT));
T2.push(Q(sa(R`Trong mặt phẳng tọa độ $Oxy$, cho $A(1;3)$ và $B(5;1)$. Điểm $M$ thuộc trục hoành sao cho $MA=MB$. Tìm hoành độ của $M$.`, ['2'],
  R`$M(x;0)$: $(x-1)^2+9=(x-5)^2+1\Leftrightarrow 8x=16\Leftrightarrow x=2$.`,
  { verify: '(()=>{for(let i=-200;i<=200;i++){const x=i/10;if(Math.abs(Math.hypot(x-1,3)-Math.hypot(x-5,1))<1e-9)return x}})()' }), 'TH', 'Tìm điểm trên trục cách đều hai điểm', 'Khoảng cách giữa hai điểm'));
T2.push(Q(sa(R`Thời gian (phút) làm xong một bài tập của $6$ học sinh là: $7;\ 9;\ 10;\ 10;\ 11;\ 13$. Tính độ lệch chuẩn của mẫu số liệu (làm tròn đến hàng phần trăm).`, ['1,83', '1.83'],
  R`$\overline x=10$; $s^2=\dfrac{9+1+0+0+1+9}{6}=\dfrac{10}{3}$, nên $s=\sqrt{\dfrac{10}{3}}\approx1{,}83$.`,
  { verify: `Math.round(${RAW}([7,9,10,10,11,13]).s*100)/100` }), 'TH', 'Tính độ lệch chuẩn', 'Phương sai, độ lệch chuẩn', BM));
T2.push(Q(sa(R`Có bao nhiêu số nguyên thuộc tập xác định của hàm số $y=\dfrac{\sqrt{x+2}+\sqrt{6-x}}{x-1}$?`, ['8'],
  R`Điều kiện: $-2\le x\le6$ và $x\ne1$. Các số nguyên từ $-2$ đến $6$ có $9$ số, bỏ số $1$ còn $8$ số.`,
  { verify: '(()=>{let c=0;for(let x=-50;x<=50;x++)if(x+2>=0&&6-x>=0&&x!==1)c++;return c})()' }), 'VD', 'Đếm số nguyên thuộc tập xác định', 'Tập xác định của hàm số'));

// =====================================================================
// ĐỀ 9 — MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(Q(mc(R`Tìm tất cả các giá trị của $m$ để mệnh đề "$\forall x\in\mathbb{R},\ x^2-2x+m>0$" là mệnh đề đúng.`,
  '$m>1$', [R`$m\ge1$`, '$m<1$', '$m>0$'], 3,
  R`$x^2-2x+m=(x-1)^2+m-1$ có giá trị nhỏ nhất $m-1$. Mệnh đề đúng khi $m-1>0\Leftrightarrow m>1$. Với $m=1$ thì tại $x=1$ biểu thức bằng $0$ nên $m\ge1$ sai.`),
  'VD', 'Tìm tham số để mệnh đề chứa kí hiệu với mọi đúng', 'Mệnh đề chứa biến; kí hiệu với mọi'));
chk([1.01, 2, 9].every((m) => m - 1 > 0) && !(1 - 2 + 1 > 0), 'm>1');
T3.push(Q(mc(R`Cho góc $\alpha$ $(0^\circ\le\alpha\le180^\circ)$ có $\tan\alpha=-2$. Giá trị của biểu thức $P=\dfrac{2\sin\alpha+\cos\alpha}{\sin\alpha-3\cos\alpha}$ bằng`,
  R`$\dfrac35$`, [R`$-\dfrac35$`, R`$\dfrac53$`, '$-1$'], 2,
  R`$\cos\alpha\ne0$, chia tử và mẫu cho $\cos\alpha$: $P=\dfrac{2\tan\alpha+1}{\tan\alpha-3}=\dfrac{-3}{-5}=\dfrac35$.`),
  'VD', 'Tính biểu thức lượng giác khi biết tan', 'Hệ thức lượng giác cơ bản'));
{ const a = Math.PI - Math.atan(2); chk(near((2 * Math.sin(a) + Math.cos(a)) / (Math.sin(a) - 3 * Math.cos(a)), 0.6), 'P = 3/5'); }
T3.push(Q(mc(R`Tam giác $ABC$ có $AB=16$, $AC=10$, $\widehat{BAC}=60^\circ$. Gọi $M$ là điểm đối xứng với $B$ qua $C$. Bán kính đường tròn ngoại tiếp tam giác $ACM$ bằng`,
  R`$\dfrac{7\sqrt7}{2}$`, [R`$\dfrac{14\sqrt3}{3}$`, R`$\dfrac{7\sqrt7}{4}$`, R`$4\sqrt{21}$`], 1,
  R`$BC^2=256+100-160=196$ nên $BC=14=CM$. $\sin\widehat{ACB}=\dfrac{AB\sin60^\circ}{BC}=\dfrac{4\sqrt3}{7}=\sin\widehat{ACM}$. $\overrightarrow{AM}=2\overrightarrow{AC}-\overrightarrow{AB}$ nên $AM^2=4\cdot100+256-4\cdot80=336$, $AM=4\sqrt{21}$. Vậy $R=\dfrac{AM}{2\sin\widehat{ACM}}=\dfrac{7\sqrt7}{2}$. Phương án $\dfrac{14\sqrt3}{3}$ là bán kính đường tròn ngoại tiếp tam giác $ABC$.`),
  'VDC', 'Tính bán kính đường tròn ngoại tiếp tam giác phụ', 'Định lí côsin, định lí sin'));
{ const A = [0, 0], B = [16, 0], C = [5, 5 * Math.sqrt(3)], M = [2 * C[0] - B[0], 2 * C[1]]; const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); const S = Math.abs(C[0] * M[1] - C[1] * M[0]) / 2; chk(near(d(A, C) * d(C, M) * d(A, M) / (4 * S), 7 * Math.sqrt(7) / 2), 'R(ACM)'); }
T3.push(Q(mc(R`Phần không bị gạch chéo trong hình bên (kể cả biên) là miền nghiệm của hệ bất phương trình nào?`,
  R`$\begin{cases}y\ge0\\ x+y\le3\\ x-y\ge-1\end{cases}$`, [R`$\begin{cases}y\ge0\\ x+y\ge3\\ x-y\ge-1\end{cases}$`, R`$\begin{cases}y\ge0\\ x+y\le3\\ x-y\le-1\end{cases}$`, R`$\begin{cases}x\ge0\\ x+y\le3\\ x-y\ge-1\end{cases}$`], 0,
  R`Miền không gạch là tam giác có đỉnh $(-1;0)$, $(3;0)$, $(1;2)$. Lấy điểm $(1;1)$ trong miền: $y=1\ge0$, $x+y=2\le3$, $x-y=0\ge-1$. Hệ có $x\ge0$ sai vì miền chứa các điểm hoành độ âm.`,
  img('gioi', 4)), 'VD', 'Xác định hệ bất phương trình từ miền nghiệm', 'Biểu diễn miền nghiệm của hệ bất phương trình'));
T3.push(Q(mc(R`Tam giác $ABC$ có $BC=a$, $CA=b$, $AB=c$ thỏa mãn $b+c=2a$. Đẳng thức nào sau đây đúng?`,
  R`$\sin B+\sin C=2\sin A$`, [R`$\sin A+\sin C=2\sin B$`, R`$\sin B+\sin C=\sin A$`, R`$\cos B+\cos C=2\cos A$`], 0,
  R`Theo định lí sin, $a=2R\sin A$, $b=2R\sin B$, $c=2R\sin C$. Thay vào $b+c=2a$ và chia cho $2R$: $\sin B+\sin C=2\sin A$.`),
  'VD', 'Biến đổi hệ thức cạnh thành hệ thức góc', 'Định lí sin'));
{ const a = 5, b = 4, c = 6, ang = (x, y, z) => Math.acos((y * y + z * z - x * x) / (2 * y * z)); const A = ang(a, b, c), B = ang(b, c, a), C = ang(c, a, b); chk(near(Math.sin(B) + Math.sin(C), 2 * Math.sin(A)) && !near(Math.sin(A) + Math.sin(C), 2 * Math.sin(B)) && !near(Math.cos(B) + Math.cos(C), 2 * Math.cos(A)), 'sinB+sinC=2sinA'); }
T3.push(Q(mc(R`Cho tam giác $ABC$ có trọng tâm $G$. Tập hợp các điểm $M$ thỏa mãn $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|=\left|\overrightarrow{MA}-\overrightarrow{MB}\right|$ là`,
  R`đường tròn tâm $G$, bán kính $\dfrac{AB}{3}$`, [R`đường tròn tâm $G$, bán kính $AB$`, R`đường tròn tâm $A$, bán kính $\dfrac{AB}{3}$`, R`đường trung trực của đoạn thẳng $AB$`], 1,
  R`$\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{MG}$ và $\overrightarrow{MA}-\overrightarrow{MB}=\overrightarrow{BA}$. Đẳng thức trở thành $3MG=AB\Leftrightarrow MG=\dfrac{AB}{3}$.`),
  'VD', 'Tìm tập hợp điểm thỏa mãn đẳng thức độ dài vectơ', 'Trọng tâm; độ dài vectơ'));
T3.push(Q(mc(R`Cho hình thang vuông $ABCD$ vuông tại $A$ và $D$, có $AB=2a$, $AD=DC=a$ (hình bên). Tích vô hướng $\overrightarrow{AC}\cdot\overrightarrow{BD}$ bằng`,
  '$-a^2$', ['$a^2$', '$-2a^2$', '$0$'], 3,
  R`$\overrightarrow{AC}=\overrightarrow{AD}+\dfrac12\overrightarrow{AB}$, $\overrightarrow{BD}=\overrightarrow{AD}-\overrightarrow{AB}$. Vì $\overrightarrow{AB}\cdot\overrightarrow{AD}=0$ nên tích bằng $AD^2-\dfrac12AB^2=a^2-2a^2=-a^2$.`,
  img('gioi', 7)), 'VD', 'Tính tích vô hướng bằng cách phân tích vectơ', 'Tích vô hướng của hai vectơ'));
chk(1 * -2 + 1 * 1 === -1, 'AC.BD = -a^2');
T3.push(Q(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(1;5)$, $B(-2;-1)$, $C(6;0)$. Chân đường cao kẻ từ $C$ của tam giác có tọa độ là`,
  '$(0;3)$', ['$(-1;1)$', '$(1;5)$', R`$\left(-\dfrac12;2\right)$`], 2,
  R`Gọi $H$ là chân đường cao. $\overrightarrow{BA}=(3;6)$, $H$ thuộc $AB$ nên $H(-2+t;-1+2t)$. $\overrightarrow{CH}\cdot(1;2)=0\Leftrightarrow (t-8)+2(2t-1)=0\Leftrightarrow t=2$. Vậy $H(0;3)$. Phương án $\left(-\dfrac12;2\right)$ là trung điểm $AB$.`),
  'VD', 'Tìm tọa độ hình chiếu của điểm trên đường thẳng', 'Tọa độ vectơ; tích vô hướng'));
chk((0 - 6) * 3 + (3 - 0) * 6 === 0 && near((0 + 2) / 3, (3 + 1) / 6), 'H(0;3)');
T3.push(Q(mc(R`Một mẫu số liệu gồm $10$ số có số trung bình bằng $7$. Bỏ đi số $16$ thì số trung bình của $9$ số còn lại bằng`,
  '$6$', ['$7$', R`$5{,}4$`, R`$6{,}1$`], 2,
  R`Tổng $10$ số là $70$. Tổng $9$ số còn lại là $54$, số trung bình là $54:9=6$. Phương án $5{,}4$ chia nhầm cho $10$.`,
  { verify: '(10*7-16)/9' }), 'VD', 'Số trung bình khi bớt một giá trị', 'Số trung bình'));
T3.push(Q(mc(R`Mẫu số liệu $x_1;x_2;\ldots;x_n$ có phương sai bằng $4$. Đặt $y_i=3x_i-2$. Độ lệch chuẩn của mẫu $y_1;y_2;\ldots;y_n$ bằng`,
  '$6$', ['$4$', '$36$', '$10$'], 3,
  R`$\overline y=3\overline x-2$ nên $y_i-\overline y=3(x_i-\overline x)$. Do đó $s_y^2=9\cdot4=36$, $s_y=6$. Phương án $36$ là phương sai, phương án $10$ tính $3\cdot4-2$.`,
  { verify: `${RAW}([1,5].map(x=>3*x-2)).s` }), 'VD', 'Độ lệch chuẩn khi biến đổi tuyến tính số liệu', 'Phương sai, độ lệch chuẩn'));
T3.push(Q(mc(R`Tìm tất cả các giá trị của $m$ để hàm số $y=\dfrac{x}{x^2-2mx+m+6}$ có tập xác định là $\mathbb{R}$.`,
  '$-2<m<3$', [R`$-2\le m\le3$`, '$-3<m<2$', '$m<-2$ hoặc $m>3$'], 0,
  R`Cần $x^2-2mx+m+6\ne0$ với mọi $x$. Viết $x^2-2mx+m+6=(x-m)^2-(m^2-m-6)$. Biểu thức không bao giờ bằng $0$ khi $m^2-m-6<0\Leftrightarrow(m-3)(m+2)<0\Leftrightarrow-2<m<3$. Tại $m=-2$ hoặc $m=3$ mẫu vẫn có nghiệm $x=m$.`),
  'VD', 'Tìm tham số để hàm phân thức xác định trên R', 'Tập xác định của hàm số'));
chk([-3, -2.5, -2, -1.9, 0, 2.9, 3, 3.5].every((m) => (m * m - m - 6 < 0) === (m > -2 && m < 3)), '-2<m<3');
T3.push(Q(mc(R`Tìm tất cả các giá trị của $m$ để hàm số $y=\sqrt{x-m+1}$ xác định với mọi $x\in[2;+\infty)$.`,
  R`$m\le3$`, [R`$m\ge3$`, '$m<3$', '$m=3$'], 1,
  R`Tập xác định là $[m-1;+\infty)$. Cần $[2;+\infty)\subset[m-1;+\infty)\Leftrightarrow m-1\le2\Leftrightarrow m\le3$. Chú ý $m=3$ chỉ là trường hợp tập xác định đúng bằng $[2;+\infty)$.`),
  'VD', 'Tìm tham số để hàm số xác định trên một khoảng', 'Tập xác định; quan hệ bao hàm'));

T3.push(Q(tf(R`Cho tam giác $ABC$ có $AB=9$, $AC=10$, $BC=17$.`,
  [R`Nửa chu vi của tam giác là $p=18$.`, R`Diện tích tam giác bằng $36$.`, R`Bán kính đường tròn ngoại tiếp bằng $\dfrac{85}{4}$.`, R`Tam giác $ABC$ có một góc tù.`],
  [true, true, false, true],
  R`a) Đúng: $p=\dfrac{9+10+17}{2}=18$. b) Đúng: $S=\sqrt{18\cdot9\cdot8\cdot1}=36$. c) Sai: $R=\dfrac{9\cdot10\cdot17}{4\cdot36}=\dfrac{85}{8}$. d) Đúng: $17^2=289>9^2+10^2=181$ nên góc $A$ tù.`,
  { verify: '(()=>{const p=18,S=Math.sqrt(p*(p-9)*(p-10)*(p-17));return [(9+10+17)/2===18,S===36,9*10*17/(4*S)===85/4,289>181]})()' }),
  'TH', 'Giải tam giác khi biết ba cạnh', 'Công thức Heron; bán kính đường tròn ngoại tiếp'));
T3.push(Q(tf(R`Cho tam giác $ABC$ có $E$ là trung điểm của $AB$, $F$ thuộc cạnh $AC$ sao cho $AF=3FC$, $K$ là trung điểm của $EF$, $M$ là trung điểm của $BC$ (hình bên).`,
  [R`$\overrightarrow{AF}=\dfrac23\overrightarrow{AC}$.`, R`$\overrightarrow{AK}=\dfrac14\overrightarrow{AB}+\dfrac38\overrightarrow{AC}$.`, R`Ba điểm $A$, $K$, $M$ thẳng hàng.`, R`Đường thẳng $AK$ cắt $BC$ tại điểm $N$ thỏa mãn $\overrightarrow{BN}=\dfrac35\overrightarrow{BC}$.`],
  [false, true, false, true],
  R`a) Sai: $AF=3FC$ nên $\overrightarrow{AF}=\dfrac34\overrightarrow{AC}$. b) Đúng: $\overrightarrow{AK}=\dfrac12(\overrightarrow{AE}+\overrightarrow{AF})=\dfrac14\overrightarrow{AB}+\dfrac38\overrightarrow{AC}$. c) Sai: $\overrightarrow{AM}=\dfrac12\overrightarrow{AB}+\dfrac12\overrightarrow{AC}$, hai hệ số của $\overrightarrow{AK}$ không bằng nhau. d) Đúng: $\overrightarrow{AN}=\dfrac85\overrightarrow{AK}=\dfrac25\overrightarrow{AB}+\dfrac35\overrightarrow{AC}$ (tổng hệ số bằng $1$), suy ra $\overrightarrow{BN}=\dfrac35\overrightarrow{BC}$.`,
  { verify: `(()=>{${V}const A=[1,7],B=[0,0],C=[9,1],E=mul(.5,add(A,B)),F=add(A,mul(.75,sub(C,A))),K=mul(.5,add(E,F)),M=mul(.5,add(B,C)),N=add(B,mul(.6,sub(C,B))),col=(P,Q)=>near(sub(P,A)[0]*sub(Q,A)[1],sub(P,A)[1]*sub(Q,A)[0]);return [eq(sub(F,A),mul(2/3,sub(C,A))),eq(sub(K,A),add(mul(.25,sub(B,A)),mul(.375,sub(C,A)))),col(K,M),col(K,N)]})()`, ...img('gioi', 14) }),
  'VD', 'Phân tích vectơ theo hai vectơ không cùng phương', 'Tích của vectơ với một số; ba điểm thẳng hàng'));
const LUONG = '[8,9,9,10,11,12,13,14,58]';
T3.push(Q(tf(R`Lương tháng (triệu đồng) của $9$ người trong một công ty nhỏ là: $8;\ 9;\ 9;\ 10;\ 11;\ 12;\ 13;\ 14;\ 58$.`,
  [R`Mức lương trung bình là $16$ triệu đồng.`, R`Mốt của mẫu số liệu là $9$.`, R`Số trung bình đại diện cho mức lương của công ty tốt hơn trung vị.`, R`Nếu bỏ giá trị $58$ thì trung vị không đổi.`],
  [true, true, false, false],
  R`a) Đúng: tổng bằng $144$, $\overline x=16$. b) Đúng: $9$ xuất hiện $2$ lần, nhiều nhất. c) Sai: có giá trị bất thường $58$ kéo số trung bình lên cao hơn lương của $8$ trên $9$ người, nên dùng trung vị. d) Sai: trung vị cũ là $11$, trung vị mới là $\dfrac{10+11}{2}=10{,}5$.`,
  { verify: `(()=>{const d=${LUONG},s=${RAW}(d),t=${RAW}(d.slice(0,8));return [s.m===16,d.filter(x=>x===9).length===2,d.filter(x=>x<s.m).length<d.length/2,s.me===t.me]})()` }),
  'VD', 'Chọn số đặc trưng đại diện cho mẫu số liệu', 'Ý nghĩa của số trung bình, trung vị, mốt', TT));
T3.push(Q(tf(R`Cho đường thẳng $y=-x+4$ và đồ thị hàm số $y=\dfrac12x^2$ cắt nhau tại hai điểm $A$, $B$ (hình bên), $O$ là gốc tọa độ.`,
  [R`Hoành độ của $A$ và $B$ là $-4$ và $2$.`, R`Cả hai hàm số đều nghịch biến trên khoảng $(-\infty;0)$.`, R`Với mọi $x\in[-4;2]$ ta có $\dfrac12x^2\le -x+4$.`, R`Diện tích tam giác $OAB$ bằng $24$.`],
  [true, true, true, false],
  R`a) Đúng: $\dfrac12x^2=-x+4\Leftrightarrow x^2+2x-8=0\Leftrightarrow x=2$ hoặc $x=-4$. b) Đúng. c) Đúng: trên đoạn này parabol nằm dưới đường thẳng. d) Sai: $A(-4;8)$, $B(2;2)$; đường thẳng cắt trục tung tại $(0;4)$ nên $S_{OAB}=\dfrac12\cdot4\cdot(4+2)=12$.`,
  { verify: '(()=>{let ok=true;for(let i=-400;i<=200;i++){const x=i/100;if(x*x/2>-x+4+1e-9)ok=false}const S=Math.abs((-4)*2-8*2)/2;return [[-4,2].every(x=>x*x/2===-x+4),true,ok,S===24]})()', ...img('gioi', 16) }),
  'VD', 'Giao điểm và vị trí tương đối của hai đồ thị', 'Đồ thị hàm số; sự đồng biến nghịch biến'));

T3.push(Q(sa(R`Cho $A=(-3;9)$ và $B=(m;2m+5)$ với $m$ là tham số sao cho $B\ne\varnothing$. Có bao nhiêu số nguyên $m$ để $B\subset A$?`, ['6'],
  R`$B\ne\varnothing$ khi $m<2m+5\Leftrightarrow m>-5$. $B\subset A$ khi $m\ge-3$ và $2m+5\le9\Leftrightarrow m\le2$. Vậy $m\in\{-3;-2;-1;0;1;2\}$, có $6$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=-50;m<=50;m++)if(m<2*m+5&&m>=-3&&2*m+5<=9)c++;return c})()' }), 'VD', 'Tìm tham số để khoảng này là tập con của khoảng kia', 'Tập con; các tập hợp số'));
T3.push(Q(sa(R`Một khu đất hình tứ giác $ABCD$ có $AB=30$ m, $BC=40$ m, $\widehat{ABC}=90^\circ$, $CD=50$ m và $\widehat{ACD}=60^\circ$ (hình bên). Tính diện tích khu đất (đơn vị: m², làm tròn đến hàng đơn vị).`, ['1683'],
  R`$AC=\sqrt{30^2+40^2}=50$. $S_{ABC}=\dfrac12\cdot30\cdot40=600$. $S_{ACD}=\dfrac12\cdot50\cdot50\cdot\sin60^\circ=625\sqrt3$. Tổng $600+625\sqrt3\approx1683$ m².`,
  { verify: 'Math.round(600+0.5*50*50*Math.sin(Math.PI/3))', ...img('gioi', 18) }), 'VD', 'Tính diện tích đa giác bằng cách chia thành tam giác', 'Công thức diện tích tam giác', { thuc_te: true, bam_may: true }));
T3.push(Q(sa(R`Ba lực $\vec F_1$, $\vec F_2$, $\vec F_3$ cùng tác dụng vào điểm $O$ và điểm $O$ đứng yên. Biết $\vec F_1$ vuông góc với $\vec F_2$, góc giữa $\vec F_2$ và $\vec F_3$ bằng $150^\circ$ (hình bên), $|\vec F_1|=40$ N. Tính $|\vec F_2|$ (đơn vị: N, làm tròn đến hàng phần mười).`, ['69,3', '69.3'],
  R`$\vec F_1+\vec F_2+\vec F_3=\vec0$. Phân tích $\vec F_3$ theo phương của $\vec F_1$ và $\vec F_2$: thành phần cân bằng $\vec F_1$ là $F_3\sin150^\circ=40$, nên $F_3=80$; thành phần cân bằng $\vec F_2$ là $F_2=F_3\cos30^\circ=40\sqrt3\approx69{,}3$ N.`,
  { verify: 'Math.round(40/Math.sin(150*Math.PI/180)*Math.cos(30*Math.PI/180)*10)/10', ...img('gioi', 19) }), 'VD', 'Phân tích lực cân bằng', 'Tổng vectơ; ứng dụng trong vật lí', { thuc_te: true, bam_may: true }));
T3.push(Q(sa(R`Trong mặt phẳng tọa độ $Oxy$, cho $A(1;2)$, $B(5;6)$. Điểm $M$ di động trên trục hoành. Tìm giá trị nhỏ nhất của $MA^2+MB^2$.`, ['48'],
  R`Gọi $I(3;4)$ là trung điểm $AB$. $MA^2+MB^2=2MI^2+\dfrac{AB^2}{2}=2MI^2+16$. $MI$ nhỏ nhất bằng $4$ khi $M(3;0)$. Giá trị nhỏ nhất là $2\cdot16+16=48$.`,
  { verify: '(()=>{let m=1e9;for(let i=-1000;i<=1000;i++){const x=i/100;m=Math.min(m,(x-1)**2+4+(x-5)**2+36)}return Math.round(m*1e6)/1e6})()' }), 'VDC', 'Tìm giá trị nhỏ nhất của tổng bình phương khoảng cách', 'Tích vô hướng; tọa độ trung điểm'));
T3.push(Q(sa(R`Một mẫu số liệu gồm $5$ số nguyên dương có trung vị bằng $6$, có mốt duy nhất bằng $8$ và có số trung bình bằng $5$. Tính tổng hai số nhỏ nhất của mẫu.`, ['3'],
  R`Sắp xếp $a\le b\le6\le c\le d$. Mốt $8$ lớn hơn trung vị nên $c=d=8$. Tổng $5$ số bằng $25$, suy ra $a+b=25-6-16=3$. Khi đó $a=1$, $b=2$, thỏa mãn $8$ là mốt duy nhất.`,
  { verify: '(()=>{const res=new Set();for(let a=1;a<=20;a++)for(let b=a;b<=20;b++)for(let c=b;c<=20;c++)for(let d=c;d<=20;d++)for(let e=d;e<=20;e++){const s=[a,b,c,d,e];if(c!==6||a+b+c+d+e!==25)continue;const n={};s.forEach(x=>n[x]=(n[x]||0)+1);const mx=Math.max(...Object.values(n)),md=Object.keys(n).filter(k=>n[k]===mx);if(md.length===1&&md[0]==="8"&&mx>1)res.add(a+b)}return res.size===1?[...res][0]:NaN})()' }), 'VDC', 'Khôi phục mẫu số liệu từ các số đặc trưng', 'Trung vị, mốt, số trung bình'));
T3.push(Q(sa(R`Giá nước sinh hoạt tại một khu vực được tính theo bậc: $10$ m³ đầu giá $6\,000$ đồng/m³; từ trên $10$ m³ đến $20$ m³ giá $8\,000$ đồng/m³; trên $20$ m³ giá $12\,000$ đồng/m³. Một gia đình phải trả $188\,000$ đồng tiền nước trong tháng (chưa tính thuế, phí). Gia đình đó dùng bao nhiêu mét khối nước?`, ['24'],
  R`$10$ m³ đầu: $60\,000$ đồng; $10$ m³ tiếp theo: $80\,000$ đồng. Còn $48\,000$ đồng ứng với $48\,000:12\,000=4$ m³. Tổng $24$ m³.`,
  { verify: '(()=>{const f=x=>6*Math.min(x,10)+8*Math.max(0,Math.min(x,20)-10)+12*Math.max(0,x-20);for(let x=0;x<=100;x++)if(f(x)===188)return x})()' }), 'VD', 'Giải bài toán ngược với hàm số bậc thang', 'Hàm số cho bởi nhiều công thức', TT));

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): mệnh đề – tập hợp, bất phương trình bậc nhất hai ẩn, hệ thức lượng, vectơ và tọa độ, thống kê, hàm số.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: tập hợp, hệ bất phương trình và bài toán tối ưu, giải tam giác, vectơ và tọa độ, số gần đúng, thống kê, hàm số.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: mệnh đề và tham số, hệ thức lượng, vectơ, tọa độ, phương sai, tập xác định và đồ thị hàm số.',
  },
});
