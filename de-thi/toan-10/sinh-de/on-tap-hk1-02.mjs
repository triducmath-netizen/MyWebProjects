// Sinh bộ 2 đề Ôn tập học kì I — Toán 10 (Đề 4, 5, 6), theo đề cương THCS–THPT Đức Trí (TP.HCM) 2026–2027:
// mệnh đề – tập hợp, bất phương trình và hệ bất phương trình bậc nhất hai ẩn, hệ thức lượng trong tam giác,
// vectơ – tọa độ – tích vô hướng, các số đặc trưng của mẫu số liệu không ghép nhóm.
// Cấu trúc thi TN THPT 12–4–6, 90 phút. Bộ 1 (Đề 1–3) ở on-tap-hk1.mjs.
//   node de-thi/toan-10/sinh-de/on-tap-hk1-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, RAW, r1, V, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { draw, graph, text, line, dot } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIG = 'hinh/on-tap-hk1-02';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const rad = (d) => (d * Math.PI) / 180;

// Gắn nhãn phiếu điểm tuần, đúng thứ tự khóa: kind, muc, dang, kien_thuc, nang_luc, rồi phần còn lại.
// chk: [biểu thức, giá trị] — tự kiểm tra cho câu trắc nghiệm có phương án không phải số (không ghi vào đề).
function L(q, muc, dang, kien_thuc, nang_luc) {
  const { kind, chk, ...rest } = q;
  if (chk) {
    const v = Function(`return (${chk[0]})`)();
    if (Math.abs(v - chk[1]) > 1e-9) throw new Error(`chk sai: ${chk[0]} = ${v}, cần ${chk[1]} — ${q.prompt.slice(0, 60)}`);
  }
  return { kind, muc, dang, kien_thuc, nang_luc, ...rest };
}

const arc = (c, r, a1, a2, col = '#c0392b') => {
  const p = (a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
};
const lab = (c, r, a, s, o = {}) => text(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)), s, { it: false, size: 15, fill: '#c0392b', ...o });
const lbl = (x, y, s, o = {}) => text(x, y, s, { it: false, size: 15, ...o });
const insertBg = (svg, body) => svg.replace('fill="#fff"/>', `fill="#fff"/>${body}`);

// Nửa mặt phẳng gạch chéo: phần {s·(a·x + b·y − c) > 0} trong khung hình, đường biên a·x + b·y = c.
function mien({ xr, yr, sx, sy, a, b, c, s, xt, yt, texts = [], dots = [], guides = [], id = 'h' }) {
  const pad = 26, [x0, x1] = xr, [y0, y1] = yr;
  const X = (x) => pad + (x - x0) * sx, Y = (y) => pad + (y1 - y) * sy;
  const f = ([x, y]) => s * (a * x + b * y - c);
  const box = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const poly = [];
  for (let i = 0; i < 4; i++) {
    const P = box[i], Q = box[(i + 1) % 4];
    if (f(P) > 0) poly.push(P);
    if (f(P) * f(Q) < 0) { const t = f(P) / (f(P) - f(Q)); poly.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
  }
  const pts = poly.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
  let e = `<defs><pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="#7a8a9a" stroke-width="1.3"/></pattern></defs>`;
  e += `<polygon points="${pts}" fill="url(#${id})" stroke="none"/>`;
  // đường biên
  const ends = [];
  for (const x of [x0, x1]) { if (b !== 0) ends.push([x, (c - a * x) / b]); }
  for (const y of [y0, y1]) { if (a !== 0) ends.push([(c - b * y) / a, y]); }
  const inBox = ends.filter(([x, y]) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9);
  e += line(X(inBox[0][0]), Y(inBox[0][1]), X(inBox[1][0]), Y(inBox[1][1]), { w: 2.4, color: '#1f5fa8' });
  return insertBg(graph({ xr, yr, sx, sy, pad, fns: [], xt, yt, dots, guides, texts }), e);
}

// ---------------- HÌNH ----------------
const H = {};
// Đề 4 câu 13: d: x + 2y = 8, gạch phần x + 2y > 8, điểm M(2;2)
H['tb-cau-13'] = mien({ xr: [-1, 9.4], yr: [-1, 5.6], sx: 40, sy: 40, a: 1, b: 2, c: 8, s: 1, id: 'h13',
  xt: [1, 2, 3, 4, 5, 6, 7, 8].map((v) => ({ v, t: String(v) })), yt: [1, 2, 3, 4, 5].map((v) => ({ v, t: String(v) })),
  dots: [[2, 2]], guides: [[2, 2]], texts: [[2.35, 2.35, 'M', {}], [8.9, -0.55, 'd', {}]] });
// Đề 5 câu 4: d: 3x + 2y = 6, gạch phần 3x + 2y < 6 (chứa gốc O)
H['kha-cau-04'] = mien({ xr: [-1.6, 4.4], yr: [-1.6, 4.8], sx: 46, sy: 46, a: 3, b: 2, c: 6, s: -1, id: 'h04',
  xt: [{ v: 1, t: '1' }, { v: 2, t: '2' }, { v: 3, t: '3' }], yt: [{ v: 1, t: '1' }, { v: 2, t: '2' }, { v: 3, t: '3' }, { v: 4, t: '4' }],
  texts: [[3.55, -1.25, 'd', {}]] });
{ // Đề 4 câu 14: tam giác AB = 5, AC = 8, góc A = 60°
  const k = 30, A = [40, 230], B = [A[0] + 5 * k, A[1]], C = [A[0] + 8 * k * Math.cos(rad(60)), A[1] - 8 * k * Math.sin(rad(60))];
  const e = arc(A, 30, 0, 60) + lab(A, 46, 30, '60°') + lbl((A[0] + B[0]) / 2, A[1] + 16, '5') + lbl((A[0] + C[0]) / 2 - 22, (A[1] + C[1]) / 2 - 4, '8');
  H['tb-cau-14'] = draw({ pts: { A, B, C }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A']], dots: ['A', 'B', 'C'], labels: { A: [-12, 10], B: [12, 10], C: [0, -15] }, extra: e });
}
{ // Đề 4 câu 18: đường hầm xuyên đồi
  const k = 1.8, C = [210, 270], A = [C[0] + 70 * k * Math.cos(rad(120)), C[1] - 70 * k * Math.sin(rad(120))], B = [C[0] + 110 * k * Math.cos(rad(60)), C[1] - 110 * k * Math.sin(rad(60))];
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, half = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2;
  let e = `<ellipse cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" rx="${(half - 4).toFixed(1)}" ry="46" transform="rotate(${ang.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})" fill="#d7ccc8" stroke="#8d6e63"/>`;
  e += lbl(mx - 8, my - 26, 'Đồi', { fill: '#6d4c41' });
  e += line(...C, ...A, { w: 2 }) + line(...C, ...B, { w: 2 }) + line(...A, ...B, { dash: true, color: '#1f5fa8' }) + arc(C, 34, 60, 120) + lab(C, 50, 90, '60°');
  e += lbl((A[0] + C[0]) / 2 - 26, (A[1] + C[1]) / 2 + 4, '70 m') + lbl((B[0] + C[0]) / 2 + 32, (B[1] + C[1]) / 2 + 4, '110 m');
  H['tb-cau-18'] = insertBg(draw({ pts: { A, B, C, T: [B[0] + 20, B[1] - 50], U: [A[0] - 20, A[1] + 30] }, hide: ['T', 'U'], dots: ['A', 'B', 'C'], labels: { A: [-14, 4], B: [14, 4], C: [0, 17] } }), e);
}
{ // Đề 5 câu 14: tam giác AB = 4, AC = 6, góc A = 120°, M trung điểm BC
  const k = 40, A = [150, 220], B = [A[0] + 4 * k, A[1]], C = [A[0] + 6 * k * Math.cos(rad(120)), A[1] - 6 * k * Math.sin(rad(120))];
  const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  const e = arc(A, 24, 0, 120) + lab(A, 46, 28, '120°') + lbl((A[0] + B[0]) / 2, A[1] + 16, '4') + lbl((A[0] + C[0]) / 2 - 14, (A[1] + C[1]) / 2 + 4, '6');
  H['kha-cau-14'] = draw({ pts: { A, B, C, M }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'M', { dash: true }]], dots: ['A', 'B', 'C', 'M'], labels: { A: [-4, 16], B: [12, 10], C: [-10, -12], M: [12, -8] }, extra: e });
}
{ // Đề 5 câu 18: kéo dây điện qua sông, A, B trên bờ, C ở bờ bên kia
  const k = 0.9, A = [50, 250], B = [A[0] + 300 * k, 250];
  const AC = (300 * Math.sin(rad(75))) / Math.sin(rad(45)), C = [A[0] + AC * k * Math.cos(rad(60)), A[1] - AC * k * Math.sin(rad(60))];
  let e = `<rect x="0" y="${C[1] - 60}" width="420" height="${250 - (C[1] - 60)}" fill="#dceefb"/><rect x="0" y="250" width="420" height="40" fill="#f3e3b3"/><rect x="0" y="${C[1] - 60}" width="420" height="60" fill="#f3e3b3"/>`;
  e += line(0, C[1], 420, C[1], { w: 2 });
  e += line(0, 250, 420, 250, { w: 2 }) + line(...A, ...B, { w: 2 }) + line(...A, ...C, { dash: true, color: '#1f5fa8' }) + line(...B, ...C, { dash: true, color: '#1f5fa8' });
  e += arc(A, 34, 0, 60) + lab(A, 52, 30, '60°') + arc(B, 30, 105, 180) + lab(B, 48, 142, '75°') + lbl((A[0] + B[0]) / 2, 268, '300 m');
  e += lbl(370, (C[1] + 250) / 2 + 30, 'Sông', { fill: '#3b6e99' });
  H['kha-cau-18'] = insertBg(draw({ pts: { A, B, C, P: [0, C[1] - 60], Q: [420, 290] }, hide: ['P', 'Q'], dots: ['A', 'B', 'C'], labels: { A: [-12, 14], B: [12, 14], C: [14, -10] }, pad: 0 }), e);
}
{ // Đề 5 câu 20: hình bình hành ABCD, M trên CD (DM = 3MC), N trung điểm BC
  const A = [40, 220], B = [300, 220], D = [110, 60], C = [370, 60];
  const M = [D[0] + 0.75 * (C[0] - D[0]), 60], N = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  H['kha-cau-20'] = draw({ pts: { A, B, C, D, M, N }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['M', 'N', { color: '#c0392b', w: 2.2 }]], dots: ['A', 'B', 'C', 'D', 'M', 'N'],
    labels: { A: [-12, 12], B: [10, 14], C: [12, -10], D: [-12, -10], M: [0, -15], N: [15, 4] } });
}
{ // Đề 6 câu 14: quan sát ngọn cây từ cửa sổ
  const k = 8, Hh = [70, 250], A = [70, 250 - 6 * k], B = [70 + 24 * k, 250];
  let h = 0; { let lo = 0, hi = 100; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; const ang = Math.acos((24 * 24 + (-6) * (m - 6)) / (Math.hypot(24, 6) * Math.hypot(24, m - 6))); if (ang < rad(45)) lo = m; else hi = m; } h = lo; }
  const C = [B[0], 250 - h * k];
  let e = `<rect x="${Hh[0] - 46}" y="${A[1] - 30}" width="46" height="${250 - A[1] + 30}" fill="#eceff1" stroke="#78909c"/>`;
  e += `<path d="M ${C[0]} ${C[1] - 4} L ${C[0] - 34} ${C[1] + 70} L ${C[0] + 34} ${C[1] + 70} Z M ${C[0]} ${C[1] + 40} L ${C[0] - 44} ${C[1] + 125} L ${C[0] + 44} ${C[1] + 125} Z" fill="#81c784" stroke="#388e3c"/>`;
  e += line(C[0], C[1], B[0], 250, { w: 4, color: '#6d4c41' }) + line(Hh[0] - 50, 250, B[0] + 50, 250, { w: 2 });
  e += line(...A, ...B, { color: '#1f5fa8' }) + line(...A, ...C, { color: '#1f5fa8' }) + line(...A, ...Hh, { dash: '4 4' });
  const aB = Math.atan2(A[1] - B[1], B[0] - A[0]) * 180 / Math.PI, aC = Math.atan2(A[1] - C[1], C[0] - A[0]) * 180 / Math.PI;
  e += arc(A, 40, aB, aC) + lab(A, 58, (aB + aC) / 2, '45°');
  e += lbl(Hh[0] - 14, (A[1] + 250) / 2, '6 m', { anchor: 'end' }) + lbl((Hh[0] + B[0]) / 2, 266, '24 m');
  H['gioi-cau-14'] = draw({ pts: { A, B, C, H: Hh, P: [Hh[0] - 50, A[1] - 40], Q: [B[0] + 50, 255] }, hide: ['P', 'Q'], dots: ['A', 'B', 'C'], labels: { A: [12, -10], B: [12, 14], C: [16, -6], H: [10, 14] }, extra: e });
}
{ // Đề 6 câu 18: tàu chạy đường gấp khúc A → B → C
  const k = 12, A = [30, 200], B = [A[0] + 20 * k, 200], C = [B[0] + 15 * k * Math.cos(rad(60)), 200 - 15 * k * Math.sin(rad(60))];
  let e = line(...A, ...B, { w: 2 }) + line(...B, ...C, { w: 2 }) + line(...A, ...C, { dash: true, color: '#1f5fa8' }) + line(B[0], 200, B[0] + 70, 200, { dash: '4 4', color: '#777' });
  e += arc(B, 30, 0, 60) + lab(B, 46, 30, '60°') + lbl((A[0] + B[0]) / 2, 216, '20 km') + lbl((B[0] + C[0]) / 2 + 34, (B[1] + C[1]) / 2 + 6, '15 km');
  H['gioi-cau-18'] = draw({ pts: { A, B, C, Q: [B[0] + 75, 205] }, hide: ['Q'], dots: ['A', 'B', 'C'], labels: { A: [-12, 12], B: [0, 18], C: [0, -15] }, extra: e });
}

// =====================================================================
// ĐỀ 4 — MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(L(mc(R`Mệnh đề phủ định của mệnh đề "$\exists x\in\mathbb{R},\ x^2-4x+5\le0$" là`,
  R`"$\forall x\in\mathbb{R},\ x^2-4x+5>0$"`, [R`"$\forall x\in\mathbb{R},\ x^2-4x+5\ge0$"`, R`"$\exists x\in\mathbb{R},\ x^2-4x+5>0$"`, R`"$\forall x\in\mathbb{R},\ x^2-4x+5<0$"`], 2,
  R`Phủ định của "$\exists x\in X,\ P(x)$" là "$\forall x\in X,\ \overline{P(x)}$"; phủ định của "$\le0$" là "$>0$". Vậy mệnh đề phủ định là "$\forall x\in\mathbb{R},\ x^2-4x+5>0$". Phương án "$\exists x\in\mathbb{R},\ x^2-4x+5>0$" quên đổi $\exists$ thành $\forall$; phương án có "$\ge0$" phủ định sai dấu bất đẳng thức.`),
  'NB', 'Phủ định mệnh đề chứa kí hiệu với mọi, tồn tại', 'Mệnh đề phủ định; kí hiệu với mọi và tồn tại', ['TD', 'GT']));
T1.push(L(mc(R`Cho hai tập hợp $A=\{1;2;3;5;7\}$ và $B=\{2;4;5;6\}$. Tập hợp $A\setminus B$ là`,
  R`$\{1;3;7\}$`, [R`$\{2;5\}$`, R`$\{4;6\}$`, R`$\{1;2;3;4;5;6;7\}$`], 0,
  R`$A\setminus B$ gồm các phần tử thuộc $A$ nhưng không thuộc $B$: bỏ $2$ và $5$ khỏi $A$, còn $\{1;3;7\}$. Phương án $\{2;5\}$ là $A\cap B$; phương án $\{4;6\}$ là $B\setminus A$; phương án cuối là $A\cup B$.`),
  'NB', 'Hiệu của hai tập hợp cho bằng liệt kê', 'Các phép toán trên tập hợp', ['TD']));
T1.push(L(mc(R`Bất phương trình nào sau đây là bất phương trình bậc nhất hai ẩn?`,
  R`$2x-5y+1\le0$`, [R`$x^2+y>3$`, R`$2x+\dfrac1y<1$`, R`$xy-y\ge2$`], 3,
  R`Bất phương trình bậc nhất hai ẩn có dạng $ax+by+c\le0$ (hoặc $<,\ \ge,\ >$) với $a$, $b$ không đồng thời bằng $0$. Chỉ $2x-5y+1\le0$ có dạng đó. Các bất phương trình còn lại chứa $x^2$, $\dfrac1y$ hoặc $xy$.`),
  'NB', 'Nhận biết bất phương trình bậc nhất hai ẩn', 'Khái niệm bất phương trình bậc nhất hai ẩn', ['TD']));
T1.push(L(mc(R`Cặp số $(x;y)$ nào sau đây là một nghiệm của bất phương trình $3x-y+2<0$?`,
  '$(0;3)$', ['$(1;2)$', '$(0;2)$', '$(2;7)$'], 1,
  R`Thay từng cặp số vào vế trái: $(0;3)$: $0-3+2=-1<0$ (thỏa mãn). $(1;2)$: $3-2+2=3$; $(0;2)$: $0-2+2=0$ (không nhỏ hơn $0$); $(2;7)$: $6-7+2=1$. Chỉ $(0;3)$ là nghiệm.`),
  'NB', 'Kiểm tra cặp số là nghiệm của bất phương trình', 'Nghiệm của bất phương trình bậc nhất hai ẩn', ['TD']));
T1.push(L(mc(R`Tam giác $ABC$ có $AB=3$, $AC=5$ và $\widehat{BAC}=120^\circ$. Độ dài cạnh $BC$ bằng`,
  '$7$', [R`$\sqrt{19}$`, R`$\sqrt{34}$`, '$49$'], 2,
  R`Theo định lí côsin: $BC^2=AB^2+AC^2-2\cdot AB\cdot AC\cdot\cos120^\circ=9+25-2\cdot3\cdot5\cdot\left(-\dfrac12\right)=34+15=49$, nên $BC=7$. Phương án $\sqrt{19}$ lấy nhầm $\cos120^\circ=\dfrac12$; phương án $\sqrt{34}$ bỏ quên số hạng $2bc\cos A$; phương án $49$ quên lấy căn.`,
  { verify: 'Math.round(Math.sqrt(9+25-2*3*5*Math.cos(120*Math.PI/180))*1e9)/1e9' }),
  'TH', 'Tính cạnh tam giác bằng định lí côsin', 'Định lí côsin', ['GQ']));
T1.push(L(mc(R`Tam giác $ABC$ có $BC=6$ và $\widehat{A}=30^\circ$. Bán kính $R$ của đường tròn ngoại tiếp tam giác $ABC$ bằng`,
  '$6$', ['$3$', '$12$', R`$2\sqrt3$`], 3,
  R`Theo định lí sin: $\dfrac{BC}{\sin A}=2R$, nên $R=\dfrac{BC}{2\sin A}=\dfrac{6}{2\cdot\dfrac12}=6$. Phương án $12$ là giá trị $\dfrac{BC}{\sin A}=2R$ (quên chia cho $2$).`,
  { chk: ['6/(2*Math.sin(Math.PI/6))', 6] }),
  'TH', 'Tính bán kính đường tròn ngoại tiếp', 'Định lí sin', ['GQ']));
T1.push(L(mc(R`Cho hình bình hành $ABCD$ có tâm $O$. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{OA}=\overrightarrow{CO}$`, [R`$\overrightarrow{AB}=\overrightarrow{CD}$`, R`$\overrightarrow{OB}=\overrightarrow{OD}$`, R`$\overrightarrow{AD}=\overrightarrow{CB}$`], 0,
  R`$O$ là trung điểm của $AC$ nên $\overrightarrow{OA}$ và $\overrightarrow{CO}$ cùng hướng, cùng độ dài: $\overrightarrow{OA}=\overrightarrow{CO}$. Các phương án còn lại là các cặp vectơ ngược hướng: $\overrightarrow{AB}=-\overrightarrow{CD}$, $\overrightarrow{OB}=-\overrightarrow{OD}$, $\overrightarrow{AD}=-\overrightarrow{CB}$.`),
  'NB', 'Nhận biết hai vectơ bằng nhau trong hình bình hành', 'Hai vectơ bằng nhau', ['TD', 'GT']));
T1.push(L(mc(R`Cho ba điểm $A$, $B$, $C$ bất kì. Đẳng thức nào sau đây đúng?`,
  R`$\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{CB}$`, [R`$\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{BC}$`, R`$\overrightarrow{AB}+\overrightarrow{AC}=\overrightarrow{BC}$`, R`$\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{CA}$`], 1,
  R`Quy tắc hiệu (cùng điểm đầu): $\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{CB}$. Phương án $\overrightarrow{BC}$ ngược chiều; theo quy tắc ba điểm thì $\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}$ chứ không phải $\overrightarrow{CA}$.`),
  'NB', 'Quy tắc ba điểm và quy tắc hiệu', 'Tổng và hiệu của hai vectơ', ['TD']));
T1.push(L(mc(R`Cho điểm $M$ thuộc đoạn thẳng $AB$ sao cho $MA=2MB$. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{MA}=-2\overrightarrow{MB}$`, [R`$\overrightarrow{MA}=2\overrightarrow{MB}$`, R`$\overrightarrow{AM}=\dfrac13\overrightarrow{AB}$`, R`$\overrightarrow{AB}=3\overrightarrow{BM}$`], 0,
  R`$M$ nằm giữa $A$ và $B$ nên $\overrightarrow{MA}$ và $\overrightarrow{MB}$ ngược hướng, lại có $MA=2MB$, do đó $\overrightarrow{MA}=-2\overrightarrow{MB}$. Phương án $\overrightarrow{MA}=2\overrightarrow{MB}$ sai hướng. Vì $AB=3MB$ nên $AM=\dfrac23AB$, tức $\overrightarrow{AM}=\dfrac23\overrightarrow{AB}$; còn $\overrightarrow{AB}=3\overrightarrow{MB}$ (không phải $3\overrightarrow{BM}$).`),
  'TH', 'Biểu diễn vectơ khi biết tỉ số đoạn thẳng', 'Tích của một vectơ với một số', ['TD']));
T1.push(L(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho $\vec a=(3;-2)$ và $\vec b=(-1;4)$. Tọa độ của vectơ $\vec a-2\vec b$ là`,
  '$(5;-10)$', ['$(1;6)$', '$(4;-6)$', '$(7;-8)$'], 2,
  R`$2\vec b=(-2;8)$, nên $\vec a-2\vec b=(3-(-2);-2-8)=(5;-10)$. Phương án $(1;6)$ là $\vec a+2\vec b$; $(4;-6)$ là $\vec a-\vec b$; $(7;-8)$ là $2\vec a-\vec b$.`),
  'TH', 'Tọa độ của tổ hợp vectơ', 'Biểu thức tọa độ của các phép toán vectơ', ['GQ']));
T1.push(L(mc(R`Cho hai vectơ $\vec a$, $\vec b$ thỏa mãn $|\vec a|=4$, $|\vec b|=3$ và $(\vec a,\vec b)=150^\circ$. Tích vô hướng $\vec a\cdot\vec b$ bằng`,
  R`$-6\sqrt3$`, [R`$6\sqrt3$`, '$-6$', '$6$'], 3,
  R`$\vec a\cdot\vec b=|\vec a|\cdot|\vec b|\cdot\cos150^\circ=4\cdot3\cdot\left(-\dfrac{\sqrt3}{2}\right)=-6\sqrt3$. Phương án $6\sqrt3$ quên dấu của $\cos150^\circ$; phương án $-6$ lấy nhầm $\cos150^\circ=-\dfrac12$.`,
  { chk: ['4*3*Math.cos(150*Math.PI/180)', -6 * Math.sqrt(3)] }),
  'NB', 'Tính tích vô hướng theo định nghĩa', 'Định nghĩa tích vô hướng của hai vectơ', ['GQ']));
T1.push(L(mc(R`Số khách đến một cửa hàng trong $7$ ngày liên tiếp là: $23;\ 31;\ 18;\ 27;\ 35;\ 20;\ 26$. Khoảng biến thiên của mẫu số liệu là`,
  '$17$', ['$12$', '$15$', '$53$'], 1,
  R`Khoảng biến thiên $R=x_{\max}-x_{\min}=35-18=17$. Phương án $12$ lấy hiệu giữa giá trị đầu và giá trị thứ năm ($35-23$); phương án $15$ lấy $35-20$; phương án $53$ cộng hai giá trị.`,
  { verify: 'Math.max(23,31,18,27,35,20,26)-Math.min(23,31,18,27,35,20,26)' }),
  'NB', 'Tính khoảng biến thiên', 'Khoảng biến thiên của mẫu số liệu', ['GQ']));

T1.push(L(tf(R`Cho hệ bất phương trình $\begin{cases}x+2y\le8\\ x-y\ge-1\end{cases}$. Hình bên vẽ đường thẳng $d:\ x+2y=8$, điểm $M$ và một nửa mặt phẳng bờ $d$ được gạch chéo (không kể $d$).`,
  [R`Hệ đã cho là hệ bất phương trình bậc nhất hai ẩn.`, R`Miền nghiệm của bất phương trình $x+2y\le8$ là phần mặt phẳng không bị gạch chéo trong hình (kể cả đường thẳng $d$).`, R`Cặp số $(3;5)$ là một nghiệm của hệ đã cho.`, R`Điểm $M$ trong hình thuộc miền nghiệm của hệ đã cho.`],
  [true, true, false, true],
  R`a) Đúng: cả hai bất phương trình đều là bất phương trình bậc nhất hai ẩn. b) Đúng: thay $O(0;0)$: $0\le8$ đúng, nên miền nghiệm của $x+2y\le8$ là nửa mặt phẳng bờ $d$ chứa $O$ (kể cả $d$); phần bị gạch chéo là phần không chứa $O$, tức phần bị loại bỏ. c) Sai: $3+2\cdot5=13>8$. d) Đúng: $M(2;2)$ có $2+2\cdot2=6\le8$ và $2-2=0\ge-1$.`,
  { verify: '[true, 0+2*0<=8, 3+2*5<=8 && 3-5>=-1, 2+2*2<=8 && 2-2>=-1]', ...img('tb', 13) }),
  'TH', 'Miền nghiệm và nghiệm của hệ bất phương trình bậc nhất hai ẩn', 'Biểu diễn miền nghiệm của bất phương trình, hệ bất phương trình bậc nhất hai ẩn', ['TD', 'GT']));
T1.push(L(tf(R`Cho tam giác $ABC$ có $AB=5$, $AC=8$ và $\widehat{BAC}=60^\circ$ (hình bên).`,
  [R`$BC=7$.`, R`Diện tích tam giác $ABC$ bằng $20\sqrt3$.`, R`Góc $\widehat{ABC}$ là góc tù.`, R`Bán kính đường tròn ngoại tiếp tam giác $ABC$ bằng $\dfrac{7\sqrt3}{3}$.`],
  [true, false, false, true],
  R`a) Đúng: $BC^2=25+64-2\cdot5\cdot8\cdot\dfrac12=49$, $BC=7$. b) Sai: $S=\dfrac12\cdot AB\cdot AC\cdot\sin A=\dfrac12\cdot5\cdot8\cdot\dfrac{\sqrt3}{2}=10\sqrt3$ ($20\sqrt3$ là quên hệ số $\dfrac12$). c) Sai: $\cos B=\dfrac{AB^2+BC^2-AC^2}{2\cdot AB\cdot BC}=\dfrac{25+49-64}{70}=\dfrac17>0$ nên góc $B$ nhọn. d) Đúng: $R=\dfrac{BC}{2\sin A}=\dfrac{7}{2\cdot\dfrac{\sqrt3}{2}}=\dfrac{7}{\sqrt3}=\dfrac{7\sqrt3}{3}$.`,
  { verify: `(()=>{const a=Math.sqrt(25+64-40),S=0.5*5*8*Math.sin(Math.PI/3),cB=(25+a*a-64)/(2*5*a),Rr=a/(2*Math.sin(Math.PI/3));return [Math.abs(a-7)<1e-9, Math.abs(S-20*Math.sqrt(3))<1e-9, cB<0, Math.abs(Rr-7*Math.sqrt(3)/3)<1e-9]})()`, ...img('tb', 14) }),
  'TH', 'Giải tam giác khi biết hai cạnh và góc xen giữa', 'Định lí côsin, định lí sin, công thức diện tích tam giác', ['GQ', 'TD']));
T1.push(L(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(1;-2)$, $B(4;2)$, $C(-2;1)$.`,
  [R`$\overrightarrow{AB}=(3;4)$.`, R`Trung điểm $I$ của đoạn thẳng $AB$ có tọa độ $\left(\dfrac52;1\right)$.`, R`Trọng tâm $G$ của tam giác $ABC$ có tọa độ $(1;1)$.`, R`Tứ giác $ABCD$ là hình bình hành khi $D(-5;-3)$.`],
  [true, false, false, true],
  R`a) Đúng: $\overrightarrow{AB}=(4-1;2-(-2))=(3;4)$. b) Sai: $I\left(\dfrac{1+4}{2};\dfrac{-2+2}{2}\right)=\left(\dfrac52;0\right)$. c) Sai: $G\left(\dfrac{1+4-2}{3};\dfrac{-2+2+1}{3}\right)=\left(1;\dfrac13\right)$. d) Đúng: $ABCD$ là hình bình hành $\Leftrightarrow\overrightarrow{AD}=\overrightarrow{BC}=(-6;-1)$, nên $D=(1-6;-2-1)=(-5;-3)$.`,
  { verify: `(()=>{${V}const A=[1,-2],B=[4,2],C=[-2,1];const I=mul(0.5,add(A,B)),G=mul(1/3,add(add(A,B),C)),D=add(A,sub(C,B));return [eq(sub(B,A),[3,4]), eq(I,[2.5,1]), eq(G,[1,1]), eq(D,[-5,-3])]})()` }),
  'TH', 'Tọa độ vectơ, trung điểm, trọng tâm, đỉnh hình bình hành', 'Tọa độ của vectơ và của điểm', ['GQ']));
T1.push(L(tf(R`Thời gian (phút) đi từ nhà đến trường của $10$ học sinh được ghi lại như sau: $8;\ 15;\ 12;\ 20;\ 10;\ 14;\ 9;\ 18;\ 11;\ 13$.`,
  [R`Số trung bình của mẫu số liệu bằng $13$.`, R`Trung vị của mẫu số liệu bằng $12$.`, R`Tứ phân vị thứ nhất của mẫu số liệu bằng $10$.`, R`Khoảng biến thiên của mẫu số liệu bằng $10$.`],
  [true, false, true, false],
  R`Sắp xếp tăng dần: $8;\ 9;\ 10;\ 11;\ 12;\ 13;\ 14;\ 15;\ 18;\ 20$. a) Đúng: $\bar x=\dfrac{130}{10}=13$. b) Sai: $n=10$ chẵn, trung vị là trung bình cộng của số thứ $5$ và thứ $6$: $\dfrac{12+13}{2}=12{,}5$. c) Đúng: nửa dưới $8;\ 9;\ 10;\ 11;\ 12$ có trung vị $Q_1=10$. d) Sai: $R=20-8=12$.`,
  { verify: `(()=>{const r=${RAW}([8,15,12,20,10,14,9,18,11,13]);return [r.m===13, r.me===12, r.q1===10, 20-8===10]})()` }),
  'NB', 'Tính các số đặc trưng của mẫu số liệu', 'Số trung bình, trung vị, tứ phân vị, khoảng biến thiên', ['GQ']));

T1.push(L(sa(R`Cho hai tập hợp $A=\{x\in\mathbb{Z}\mid -3<x\le4\}$ và $B=\{x\in\mathbb{N}\mid x<6\}$. Tập hợp $A\cap B$ có bao nhiêu phần tử?`, ['5'],
  R`$A=\{-2;-1;0;1;2;3;4\}$, $B=\{0;1;2;3;4;5\}$. $A\cap B=\{0;1;2;3;4\}$ có $5$ phần tử.`,
  { verify: '(()=>{let c=0;for(let x=-2;x<=4;x++){if(x>=0&&x<6)c++}return c})()' }),
  'TH', 'Giao của hai tập hợp cho bằng tính chất đặc trưng', 'Tập hợp, các phép toán trên tập hợp', ['TD']));
T1.push(L(sa(R`Để đào một đường hầm thẳng xuyên qua một quả đồi từ $A$ đến $B$, người ta chọn một điểm $C$ ở chân đồi (hình bên) và đo được $CA=70$ m, $CB=110$ m, $\widehat{ACB}=60^\circ$. Tính chiều dài đường hầm $AB$ (đơn vị: mét, làm tròn đến hàng đơn vị).`, ['96'],
  R`Theo định lí côsin: $AB^2=CA^2+CB^2-2\cdot CA\cdot CB\cdot\cos60^\circ=4900+12100-2\cdot70\cdot110\cdot\dfrac12=9300$, nên $AB=\sqrt{9300}\approx96{,}4$ m. Làm tròn: $96$ m.`,
  { verify: 'Math.round(Math.sqrt(4900+12100-7700))', ...img('tb', 18) }),
  'VD', 'Ứng dụng định lí côsin đo khoảng cách', 'Định lí côsin; giải tam giác trong thực tế', ['MH', 'GQ']));
T1.push(L(sa(R`Một hộ làm bánh mỗi ngày làm không quá $10$ mẻ bánh, gồm bánh nướng và bánh dẻo. Mỗi mẻ bánh nướng cần $2$ giờ sử dụng máy, mỗi mẻ bánh dẻo cần $1$ giờ; mỗi ngày máy chạy không quá $16$ giờ. Mỗi mẻ bánh nướng lãi $300$ nghìn đồng, mỗi mẻ bánh dẻo lãi $200$ nghìn đồng. Hỏi mỗi ngày hộ đó lãi nhiều nhất bao nhiêu nghìn đồng?`, ['2600'],
  R`Gọi $x$, $y$ lần lượt là số mẻ bánh nướng, bánh dẻo ($x\ge0$, $y\ge0$). Điều kiện: $x+y\le10$, $2x+y\le16$. Miền nghiệm là tứ giác với các đỉnh $O(0;0)$, $(8;0)$, $(6;4)$ (giao của $x+y=10$ và $2x+y=16$), $(0;10)$. Tiền lãi $F=300x+200y$: $F(0;0)=0$, $F(8;0)=2400$, $F(6;4)=2600$, $F(0;10)=2000$. Lãi nhiều nhất $2600$ nghìn đồng (làm $6$ mẻ bánh nướng, $4$ mẻ bánh dẻo).`,
  { verify: '(()=>{let m=0;for(let x=0;x<=10;x++)for(let y=0;y<=10;y++){if(x+y<=10&&2*x+y<=16)m=Math.max(m,300*x+200*y)}return m})()' }),
  'VD', 'Bài toán tối ưu với hệ bất phương trình bậc nhất hai ẩn', 'Giá trị lớn nhất của biểu thức trên miền đa giác', ['MH', 'GQ']));
T1.push(L(sa(R`Cho tam giác $ABC$. Điểm $M$ thuộc cạnh $BC$ sao cho $BM=3MC$. Biết $\overrightarrow{AM}=m\overrightarrow{AB}+n\overrightarrow{AC}$ với $m$, $n$ là các số thực. Tính $4m+8n$.`, ['7'],
  R`$\overrightarrow{BM}=\dfrac34\overrightarrow{BC}$ nên $\overrightarrow{AM}=\overrightarrow{AB}+\dfrac34\left(\overrightarrow{AC}-\overrightarrow{AB}\right)=\dfrac14\overrightarrow{AB}+\dfrac34\overrightarrow{AC}$. Vậy $m=\dfrac14$, $n=\dfrac34$ và $4m+8n=1+6=7$.`,
  { verify: '4*(1/4)+8*(3/4)' }),
  'VD', 'Phân tích một vectơ theo hai vectơ không cùng phương', 'Tích của vectơ với một số; quy tắc ba điểm', ['TD', 'GQ']));
T1.push(L(sa(R`Cho hình chữ nhật $ABCD$ có $AB=6$, $AD=4$. Tính tích vô hướng $\overrightarrow{AB}\cdot\overrightarrow{AC}$.`, ['36'],
  R`$\overrightarrow{AC}=\overrightarrow{AB}+\overrightarrow{AD}$ nên $\overrightarrow{AB}\cdot\overrightarrow{AC}=AB^2+\overrightarrow{AB}\cdot\overrightarrow{AD}=36+0=36$ (vì $AB\perp AD$).`,
  { verify: `(()=>{${V}return dot([6,0],[6,4])})()` }),
  'TH', 'Tính tích vô hướng trong hình chữ nhật', 'Tích vô hướng của hai vectơ', ['GQ']));
T1.push(L(sa(R`Số lần đi muộn trong học kì của $11$ học sinh là: $18;\ 6;\ 25;\ 3;\ 12;\ 9;\ 30;\ 7;\ 16;\ 10;\ 21$. Tìm tứ phân vị thứ nhất $Q_1$ của mẫu số liệu.`, ['7'],
  R`Sắp xếp tăng dần: $3;\ 6;\ 7;\ 9;\ 10;\ 12;\ 16;\ 18;\ 21;\ 25;\ 30$. Trung vị là số thứ $6$: $Q_2=12$. Nửa dưới (không kể $Q_2$): $3;\ 6;\ 7;\ 9;\ 10$ có trung vị $7$. Vậy $Q_1=7$.`,
  { verify: `${RAW}([18,6,25,3,12,9,30,7,16,10,21]).q1` }),
  'TH', 'Tìm tứ phân vị của mẫu số liệu', 'Tứ phân vị của mẫu số liệu không ghép nhóm', ['GQ']));

// =====================================================================
// ĐỀ 5 — MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(L(mc(R`Cho mệnh đề $P$: "Nếu tứ giác $ABCD$ là hình chữ nhật thì $ABCD$ có hai đường chéo bằng nhau". Mệnh đề đảo của $P$ là`,
  R`"Nếu tứ giác $ABCD$ có hai đường chéo bằng nhau thì $ABCD$ là hình chữ nhật".`, [R`"Nếu tứ giác $ABCD$ không là hình chữ nhật thì $ABCD$ không có hai đường chéo bằng nhau".`, R`"Nếu tứ giác $ABCD$ không có hai đường chéo bằng nhau thì $ABCD$ không là hình chữ nhật".`, R`"Tứ giác $ABCD$ là hình chữ nhật khi và chỉ khi $ABCD$ có hai đường chéo bằng nhau".`], 1,
  R`Mệnh đề đảo của "$P\Rightarrow Q$" là "$Q\Rightarrow P$": đổi chỗ giả thiết và kết luận. Phương án "không có hai đường chéo bằng nhau thì không là hình chữ nhật" là mệnh đề tương đương (phản đảo) của $P$; phương án "khi và chỉ khi" là mệnh đề tương đương hai chiều. (Lưu ý: mệnh đề đảo này sai, ví dụ hình thang cân có hai đường chéo bằng nhau.)`),
  'TH', 'Lập mệnh đề đảo', 'Mệnh đề kéo theo và mệnh đề đảo', ['TD', 'GT']));
T2.push(L(mc(R`Cho hai tập hợp $C=(-\infty;2]$ và $D=(-1;5)$. Tập hợp $C\setminus D$ là`,
  R`$(-\infty;-1]$`, [R`$(-\infty;-1)$`, '$[2;5)$', R`$(-1;2]$`], 0,
  R`$C\setminus D$ gồm các số $x\le2$ nhưng không thuộc $(-1;5)$, tức $x\le-1$. Vậy $C\setminus D=(-\infty;-1]$ (lấy cả $-1$ vì $-1\notin D$). Phương án $(-1;2]$ là $C\cap D$; phương án $(-\infty;-1)$ bỏ sót điểm $-1$.`),
  'TH', 'Hiệu của hai tập hợp là khoảng, đoạn', 'Các tập hợp con của tập số thực; phép toán trên tập hợp', ['TD']));
T2.push(L(mc(R`Cặp số nào sau đây không là nghiệm của hệ bất phương trình $\begin{cases}x-2y+4\ge0\\ 3x+y-6\le0\end{cases}$?`,
  '$(2;1)$', ['$(0;0)$', '$(1;2)$', '$(-2;1)$'], 3,
  R`$(0;0)$: $4\ge0$, $-6\le0$ (thỏa mãn). $(1;2)$: $1-4+4=1\ge0$, $3+2-6=-1\le0$ (thỏa mãn). $(-2;1)$: $-2-2+4=0\ge0$, $-6+1-6=-11\le0$ (thỏa mãn). $(2;1)$: $2-2+4=4\ge0$ nhưng $6+1-6=1>0$, không thỏa mãn bất phương trình thứ hai. Vậy $(2;1)$ không là nghiệm.`),
  'TH', 'Kiểm tra cặp số là nghiệm của hệ bất phương trình', 'Nghiệm của hệ bất phương trình bậc nhất hai ẩn', ['TD']));
T2.push(L(mc(R`Phần mặt phẳng không bị gạch chéo trong hình bên (kể cả đường thẳng $d$) là miền nghiệm của bất phương trình nào sau đây?`,
  R`$3x+2y\ge6$`, [R`$3x+2y\le6$`, R`$2x+3y\ge6$`, R`$2x+3y\le6$`], 2,
  R`Đường thẳng $d$ đi qua $(2;0)$ và $(0;3)$ nên $d:\ \dfrac x2+\dfrac y3=1$, tức $3x+2y=6$. Phần không bị gạch chéo không chứa gốc $O(0;0)$, mà $3\cdot0+2\cdot0=0<6$, nên đó là miền $3x+2y\ge6$ (kể cả bờ). Phương án $2x+3y=6$ là đường thẳng qua $(3;0)$ và $(0;2)$, không phải $d$.`,
  img('kha', 4)),
  'TH', 'Đọc miền nghiệm của bất phương trình từ hình vẽ', 'Biểu diễn miền nghiệm của bất phương trình bậc nhất hai ẩn', ['GT', 'TD']));
T2.push(L(mc(R`Tam giác $ABC$ có $BC=7$, $CA=8$, $AB=5$. Số đo góc $\widehat{BAC}$ bằng`,
  R`$60^\circ$`, [R`$30^\circ$`, R`$120^\circ$`, R`$45^\circ$`], 0,
  R`$\cos A=\dfrac{AB^2+AC^2-BC^2}{2\cdot AB\cdot AC}=\dfrac{25+64-49}{2\cdot5\cdot8}=\dfrac{40}{80}=\dfrac12$, nên $\widehat{BAC}=60^\circ$. Phương án $120^\circ$ ứng với $\cos A=-\dfrac12$ (lấy nhầm $BC^2-AB^2-AC^2$ ở tử).`,
  { chk: ['Math.acos((25+64-49)/80)*180/Math.PI', 60] }),
  'TH', 'Tính góc tam giác khi biết ba cạnh', 'Hệ quả của định lí côsin', ['GQ']));
T2.push(L(mc(R`Tam giác $ABC$ có ba cạnh $13$, $14$, $15$. Bán kính $r$ của đường tròn nội tiếp tam giác $ABC$ bằng`,
  '$4$', ['$8$', '$2$', R`$\dfrac{65}{8}$`], 1,
  R`Nửa chu vi $p=\dfrac{13+14+15}{2}=21$. Theo công thức Heron: $S=\sqrt{21\cdot(21-13)\cdot(21-14)\cdot(21-15)}=\sqrt{21\cdot8\cdot7\cdot6}=84$. Từ $S=pr$ suy ra $r=\dfrac{84}{21}=4$. Phương án $\dfrac{65}{8}$ là bán kính đường tròn ngoại tiếp $R=\dfrac{abc}{4S}$; phương án $8$ lấy nhầm $r=\dfrac{2S}{p}$.`,
  { chk: ['Math.sqrt(21*8*7*6)/21', 4] }),
  'VD', 'Tính bán kính đường tròn nội tiếp bằng công thức Heron', 'Công thức Heron; công thức S = pr', ['GQ']));
T2.push(L(mc(R`Cho bốn điểm $A$, $B$, $C$, $D$ bất kì. Vectơ $\overrightarrow{AB}-\overrightarrow{DC}+\overrightarrow{BC}-\overrightarrow{AD}$ bằng`,
  R`$\vec0$`, [R`$\overrightarrow{AC}$`, R`$2\overrightarrow{AC}$`, R`$\overrightarrow{BD}$`], 2,
  R`$-\overrightarrow{DC}=\overrightarrow{CD}$ và $-\overrightarrow{AD}=\overrightarrow{DA}$, nên tổng bằng $\overrightarrow{AB}+\overrightarrow{BC}+\overrightarrow{CD}+\overrightarrow{DA}=\overrightarrow{AA}=\vec0$ (quy tắc ba điểm liên tiếp).`),
  'TH', 'Rút gọn tổng vectơ bằng quy tắc ba điểm', 'Tổng và hiệu của hai vectơ', ['TD']));
T2.push(L(mc(R`Cho tam giác $ABC$ có trọng tâm $G$ và $M$ là trung điểm của cạnh $BC$. Khẳng định nào sau đây sai?`,
  R`$\overrightarrow{GA}=2\overrightarrow{GM}$`, [R`$\overrightarrow{AG}=\dfrac13\left(\overrightarrow{AB}+\overrightarrow{AC}\right)$`, R`$\overrightarrow{GB}+\overrightarrow{GC}=2\overrightarrow{GM}$`, R`$\overrightarrow{AG}=\dfrac23\overrightarrow{AM}$`], 3,
  R`$G$ nằm giữa $A$ và $M$ với $GA=2GM$, nên $\overrightarrow{GA}$ và $\overrightarrow{GM}$ ngược hướng: $\overrightarrow{GA}=-2\overrightarrow{GM}$; do đó "$\overrightarrow{GA}=2\overrightarrow{GM}$" sai. Các khẳng định khác đúng: $\overrightarrow{AG}=\dfrac23\overrightarrow{AM}=\dfrac23\cdot\dfrac12\left(\overrightarrow{AB}+\overrightarrow{AC}\right)$ và $\overrightarrow{GB}+\overrightarrow{GC}=2\overrightarrow{GM}$ (tính chất trung điểm).`),
  'TH', 'Tính chất trung điểm, trọng tâm', 'Tích của vectơ với một số; tính chất trọng tâm', ['TD']));
T2.push(L(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(1;3)$, $B(-2;1)$, $C(4;-1)$. Tọa độ điểm $D$ để tứ giác $ABCD$ là hình bình hành là`,
  '$(7;1)$', ['$(1;-3)$', '$(-5;5)$', '$(1;1)$'], 0,
  R`$ABCD$ là hình bình hành $\Leftrightarrow\overrightarrow{AD}=\overrightarrow{BC}=(6;-2)$, nên $D=(1+6;3-2)=(7;1)$. Phương án $(1;-3)$ ứng với hình bình hành $ABDC$; phương án $(-5;5)$ ứng với hình bình hành $ADBC$.`),
  'TH', 'Tìm đỉnh thứ tư của hình bình hành', 'Tọa độ của vectơ; hai vectơ bằng nhau', ['GQ']));
T2.push(L(mc(R`Trong mặt phẳng tọa độ $Oxy$, góc giữa hai vectơ $\vec a=(1;-2)$ và $\vec b=(-3;1)$ bằng`,
  R`$135^\circ$`, [R`$45^\circ$`, R`$120^\circ$`, R`$150^\circ$`], 1,
  R`$\vec a\cdot\vec b=1\cdot(-3)+(-2)\cdot1=-5$; $|\vec a|=\sqrt5$, $|\vec b|=\sqrt{10}$. $\cos(\vec a,\vec b)=\dfrac{-5}{\sqrt5\cdot\sqrt{10}}=\dfrac{-5}{5\sqrt2}=-\dfrac{\sqrt2}{2}$, nên góc bằng $135^\circ$. Phương án $45^\circ$ bỏ quên dấu âm của tích vô hướng.`,
  { chk: ['Math.acos(-5/Math.sqrt(5)/Math.sqrt(10))*180/Math.PI', 135] }),
  'TH', 'Tính góc giữa hai vectơ theo tọa độ', 'Biểu thức tọa độ của tích vô hướng', ['GQ']));
T2.push(L(mc(R`Cho tam giác $ABC$ đều cạnh $a$. Tích vô hướng $\overrightarrow{AB}\cdot\overrightarrow{BC}$ bằng`,
  R`$-\dfrac{a^2}{2}$`, [R`$\dfrac{a^2}{2}$`, R`$-\dfrac{a^2\sqrt3}{2}$`, R`$\dfrac{a^2\sqrt3}{2}$`], 3,
  R`Hai vectơ $\overrightarrow{AB}$ và $\overrightarrow{BC}$ không chung điểm đầu; dời $\overrightarrow{AB}$ về điểm $B$ thì góc giữa chúng bằng $180^\circ-\widehat{ABC}=120^\circ$. Do đó $\overrightarrow{AB}\cdot\overrightarrow{BC}=a\cdot a\cdot\cos120^\circ=-\dfrac{a^2}{2}$. Phương án $\dfrac{a^2}{2}$ lấy nhầm góc bằng $60^\circ$.`),
  'VD', 'Tích vô hướng của hai vectơ không chung gốc', 'Góc giữa hai vectơ; tích vô hướng', ['TD']));
T2.push(L(mc(R`Điểm kiểm tra môn Toán của một nhóm học sinh như sau: có $2$ bạn được $5$ điểm, $5$ bạn được $6$ điểm, $8$ bạn được $7$ điểm, $3$ bạn được $8$ điểm và $2$ bạn được $9$ điểm. Điểm trung bình của nhóm học sinh đó là`,
  R`$6{,}9$`, ['$7$', R`$6{,}5$`, R`$7{,}1$`], 2,
  R`Số học sinh $n=2+5+8+3+2=20$. $\bar x=\dfrac{5\cdot2+6\cdot5+7\cdot8+8\cdot3+9\cdot2}{20}=\dfrac{10+30+56+24+18}{20}=\dfrac{138}{20}=6{,}9$. Phương án $7$ là trung bình cộng của năm mức điểm (không tính số bạn đạt mỗi mức).`,
  { verify: '(5*2+6*5+7*8+8*3+9*2)/20' }),
  'TH', 'Tính số trung bình của mẫu số liệu có tần số', 'Số trung bình của mẫu số liệu', ['GQ', 'GT']));

T2.push(L(tf(R`Cho hệ bất phương trình $\begin{cases}x\ge0,\ y\ge0\\ x+y\le5\\ x-y\ge-1\end{cases}$.`,
  [R`Điểm $(2;4)$ thuộc miền nghiệm của hệ.`, R`Miền nghiệm của hệ là tứ giác có các đỉnh $O(0;0)$, $(5;0)$, $(2;3)$, $(0;1)$.`, R`Giá trị lớn nhất của $F=x+2y$ trên miền nghiệm của hệ bằng $8$.`, R`Giá trị nhỏ nhất của $F=x-3y$ trên miền nghiệm của hệ bằng $-3$.`],
  [false, true, true, false],
  R`a) Sai: $2+4=6>5$. b) Đúng: giao của $x+y=5$ và $x-y=-1$ là $(2;3)$; giao của $x-y=-1$ với trục $Oy$ là $(0;1)$; giao của $x+y=5$ với trục $Ox$ là $(5;0)$. c) Đúng: $F=x+2y$ tại bốn đỉnh lần lượt bằng $0$, $5$, $8$, $2$; lớn nhất bằng $8$. d) Sai: $F=x-3y$ tại bốn đỉnh lần lượt bằng $0$, $5$, $-7$, $-3$; nhỏ nhất bằng $-7$.`,
  { verify: '(()=>{const ok=(x,y)=>x>=0&&y>=0&&x+y<=5&&x-y>=-1;let mx=-1e9,mn=1e9;for(let i=0;i<=500;i++)for(let j=0;j<=500;j++){const x=i/100,y=j/100;if(ok(x,y)){mx=Math.max(mx,x+2*y);mn=Math.min(mn,x-3*y)}}const V=[[0,0],[5,0],[2,3],[0,1]];return [ok(2,4), V.every(([x,y])=>ok(x,y))&&!ok(5.01,0)&&!ok(0,1.01)&&!ok(2.01,3.01), Math.abs(mx-8)<1e-9, Math.abs(mn+3)<1e-9]})()' }),
  'VD', 'Miền nghiệm của hệ và giá trị lớn nhất, nhỏ nhất của biểu thức', 'Hệ bất phương trình bậc nhất hai ẩn; cực trị của biểu thức F = ax + by trên miền đa giác', ['TD', 'GQ']));
T2.push(L(tf(R`Cho tam giác $ABC$ có $AB=4$, $AC=6$, $\widehat{BAC}=120^\circ$ và $M$ là trung điểm của cạnh $BC$ (hình bên).`,
  [R`$BC=2\sqrt{19}$.`, R`Diện tích tam giác $ABC$ bằng $12\sqrt3$.`, R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=12$.`, R`$AM=\sqrt7$.`],
  [true, false, false, true],
  R`a) Đúng: $BC^2=16+36-2\cdot4\cdot6\cdot\left(-\dfrac12\right)=76$, $BC=\sqrt{76}=2\sqrt{19}$. b) Sai: $S=\dfrac12\cdot4\cdot6\cdot\sin120^\circ=12\cdot\dfrac{\sqrt3}{2}=6\sqrt3$. c) Sai: $\overrightarrow{AB}\cdot\overrightarrow{AC}=4\cdot6\cdot\cos120^\circ=-12$. d) Đúng: $\overrightarrow{AM}=\dfrac12\left(\overrightarrow{AB}+\overrightarrow{AC}\right)$ nên $AM^2=\dfrac14\left(AB^2+2\overrightarrow{AB}\cdot\overrightarrow{AC}+AC^2\right)=\dfrac14(16-24+36)=7$, $AM=\sqrt7$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[4,0],C=[6*Math.cos(deg(120)),6*Math.sin(deg(120))],M=mul(0.5,add(B,C));const S=0.5*Math.abs(B[0]*C[1]-B[1]*C[0]);return [near(len(sub(C,B)),2*Math.sqrt(19)), near(S,12*Math.sqrt(3)), near(dot(B,C),12), near(len(M),Math.sqrt(7))]})()`, ...img('kha', 14) }),
  'VD', 'Giải tam giác, độ dài trung tuyến bằng vectơ', 'Định lí côsin; diện tích tam giác; tích vô hướng', ['GQ', 'TD']));
T2.push(L(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(2;1)$, $B(5;5)$, $C(-2;4)$.`,
  [R`$AB=5$.`, R`Tam giác $ABC$ vuông tại $A$.`, R`Diện tích tam giác $ABC$ bằng $25$.`, R`Điểm $M$ thuộc trục hoành sao cho $MA=MB$ là $M\left(\dfrac{15}{2};0\right)$.`],
  [true, true, false, true],
  R`a) Đúng: $\overrightarrow{AB}=(3;4)$, $AB=\sqrt{9+16}=5$. b) Đúng: $\overrightarrow{AC}=(-4;3)$, $\overrightarrow{AB}\cdot\overrightarrow{AC}=-12+12=0$. c) Sai: $AC=5$, $S=\dfrac12\cdot AB\cdot AC=\dfrac{25}{2}$. d) Đúng: với $M(x;0)$: $MA^2=MB^2\Leftrightarrow(x-2)^2+1=(x-5)^2+25\Leftrightarrow6x=45\Leftrightarrow x=\dfrac{15}{2}$.`,
  { verify: `(()=>{${V}const A=[2,1],B=[5,5],C=[-2,4],M=[7.5,0];return [near(len(sub(B,A)),5), near(dot(sub(B,A),sub(C,A)),0), near(0.5*len(sub(B,A))*len(sub(C,A)),25), near(len(sub(A,M)),len(sub(B,M)))]})()` }),
  'VD', 'Tọa độ và tích vô hướng: độ dài, góc vuông, diện tích', 'Biểu thức tọa độ của tích vô hướng; độ dài vectơ', ['GQ']));
T2.push(L(tf(R`Số lượt mượn sách của một thư viện trong $8$ ngày là: $25;\ 32;\ 28;\ 40;\ 35;\ 22;\ 30;\ 36$.`,
  [R`Khoảng biến thiên của mẫu số liệu bằng $18$.`, R`Trung vị của mẫu số liệu bằng $30$.`, R`Tứ phân vị thứ nhất của mẫu số liệu bằng $26{,}5$.`, R`Khoảng tứ phân vị của mẫu số liệu bằng $10$.`],
  [true, false, true, false],
  R`Sắp xếp tăng dần: $22;\ 25;\ 28;\ 30;\ 32;\ 35;\ 36;\ 40$. a) Đúng: $R=40-22=18$. b) Sai: trung vị là $\dfrac{30+32}{2}=31$. c) Đúng: nửa dưới $22;\ 25;\ 28;\ 30$ có $Q_1=\dfrac{25+28}{2}=26{,}5$. d) Sai: nửa trên $32;\ 35;\ 36;\ 40$ có $Q_3=\dfrac{35+36}{2}=35{,}5$; $\Delta_Q=35{,}5-26{,}5=9$.`,
  { verify: `(()=>{const r=${RAW}([25,32,28,40,35,22,30,36]);return [40-22===18, r.me===30, r.q1===26.5, r.q3-r.q1===10]})()` }),
  'TH', 'Tính khoảng biến thiên, trung vị, tứ phân vị', 'Các số đặc trưng đo xu thế trung tâm và độ phân tán', ['GQ']));

T2.push(L(sa(R`Cho hai tập hợp $A=(m;m+3)$ và $B=[-1;4]$, với $m$ là tham số. Có bao nhiêu số nguyên $m$ để $A\subset B$?`, ['3'],
  R`$A\subset B\Leftrightarrow\begin{cases}m\ge-1\\ m+3\le4\end{cases}\Leftrightarrow-1\le m\le1$. Các số nguyên: $m\in\{-1;0;1\}$, có $3$ giá trị. (Vì $A$ là khoảng mở, $m=-1$ cho $A=(-1;2)\subset B$ và $m=1$ cho $A=(1;4)\subset B$.)`,
  { verify: '(()=>{let c=0;for(let m=-20;m<=20;m++){let ok=true;for(let k=1;k<300;k++){const x=m+3*k/300;if(x<-1||x>4)ok=false}if(ok)c++}return c})()' }),
  'VD', 'Tập con có tham số', 'Tập hợp con; các tập con của tập số thực', ['TD']));
T2.push(L(sa(R`Để kéo dây điện qua một con sông, người ta chọn hai điểm $A$, $B$ trên cùng một bờ cách nhau $300$ m và một cột điện $C$ ở bờ bên kia (hình bên). Đo được $\widehat{CAB}=60^\circ$, $\widehat{CBA}=75^\circ$. Tính khoảng cách $AC$ (đơn vị: mét, làm tròn đến hàng đơn vị).`, ['410'],
  R`Trong tam giác $ABC$: $\widehat{ACB}=180^\circ-60^\circ-75^\circ=45^\circ$. Theo định lí sin: $\dfrac{AC}{\sin B}=\dfrac{AB}{\sin C}$, nên $AC=\dfrac{300\sin75^\circ}{\sin45^\circ}\approx\dfrac{300\cdot0{,}9659}{0{,}7071}\approx409{,}8$ m. Làm tròn: $410$ m.`,
  { verify: 'Math.round(300*Math.sin(75*Math.PI/180)/Math.sin(45*Math.PI/180))', ...img('kha', 18) }),
  'VD', 'Ứng dụng định lí sin đo khoảng cách', 'Định lí sin; giải tam giác trong thực tế', ['MH', 'GQ']));
T2.push(L(sa(R`Một xưởng may hai loại áo: áo sơ mi và áo khoác. Mỗi áo sơ mi cần $2$ giờ công và $1$ m vải, mỗi áo khoác cần $3$ giờ công và $2$ m vải. Mỗi ngày xưởng có không quá $24$ giờ công và $14$ m vải. Mỗi áo sơ mi lãi $150$ nghìn đồng, mỗi áo khoác lãi $250$ nghìn đồng. Biết áo may ra đều bán hết, hỏi mỗi ngày xưởng lãi nhiều nhất bao nhiêu nghìn đồng?`, ['1900'],
  R`Gọi $x$, $y$ lần lượt là số áo sơ mi, áo khoác ($x\ge0$, $y\ge0$). Điều kiện: $2x+3y\le24$, $x+2y\le14$. Miền nghiệm là tứ giác với các đỉnh $O(0;0)$, $(12;0)$, $(6;4)$ (giao của $2x+3y=24$ và $x+2y=14$), $(0;7)$. Lãi $F=150x+250y$: $F(12;0)=1800$, $F(6;4)=900+1000=1900$, $F(0;7)=1750$, $F(0;0)=0$. Lãi nhiều nhất $1900$ nghìn đồng.`,
  { verify: '(()=>{let m=0;for(let x=0;x<=20;x++)for(let y=0;y<=20;y++){if(2*x+3*y<=24&&x+2*y<=14)m=Math.max(m,150*x+250*y)}return m})()' }),
  'VD', 'Bài toán tối ưu với hệ bất phương trình bậc nhất hai ẩn', 'Giá trị lớn nhất của biểu thức trên miền đa giác', ['MH', 'GQ']));
T2.push(L(sa(R`Cho hình bình hành $ABCD$. Lấy điểm $M$ trên cạnh $CD$ sao cho $DM=3MC$ và $N$ là trung điểm của cạnh $BC$ (hình bên). Biết $\overrightarrow{MN}=x\overrightarrow{AB}+y\overrightarrow{AD}$ với $x$, $y$ là các số thực. Tính $4x-2y$.`, ['2'],
  R`$\overrightarrow{AM}=\overrightarrow{AD}+\overrightarrow{DM}=\overrightarrow{AD}+\dfrac34\overrightarrow{AB}$ (vì $\overrightarrow{DC}=\overrightarrow{AB}$). $\overrightarrow{AN}=\overrightarrow{AB}+\dfrac12\overrightarrow{BC}=\overrightarrow{AB}+\dfrac12\overrightarrow{AD}$. Do đó $\overrightarrow{MN}=\overrightarrow{AN}-\overrightarrow{AM}=\dfrac14\overrightarrow{AB}-\dfrac12\overrightarrow{AD}$, tức $x=\dfrac14$, $y=-\dfrac12$. Vậy $4x-2y=1+1=2$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[5,0],D=[2,3],C=add(B,D),M=add(D,mul(3/4,sub(C,D))),N=mul(0.5,add(B,C)),MN=sub(N,M);const det=B[0]*D[1]-B[1]*D[0],x=(MN[0]*D[1]-MN[1]*D[0])/det,y=(B[0]*MN[1]-B[1]*MN[0])/det;return Math.round((4*x-2*y)*1e9)/1e9})()`, ...img('kha', 20) }),
  'VD', 'Phân tích một vectơ theo hai vectơ không cùng phương', 'Tổng hiệu vectơ; tích của vectơ với một số', ['TD', 'GQ']));
T2.push(L(sa(R`Cho hình thoi $ABCD$ có cạnh bằng $6$ và $\widehat{BAD}=60^\circ$. Tính tích vô hướng $\overrightarrow{AC}\cdot\overrightarrow{AD}$.`, ['54'],
  R`$\overrightarrow{AC}=\overrightarrow{AB}+\overrightarrow{AD}$ nên $\overrightarrow{AC}\cdot\overrightarrow{AD}=\overrightarrow{AB}\cdot\overrightarrow{AD}+AD^2=6\cdot6\cdot\cos60^\circ+36=18+36=54$.`,
  { verify: `(()=>{${V}const B=[6,0],D=[6*Math.cos(deg(60)),6*Math.sin(deg(60))];return Math.round(dot(add(B,D),D)*1e9)/1e9})()` }),
  'VD', 'Tính tích vô hướng trong hình thoi', 'Tích vô hướng; quy tắc hình bình hành', ['GQ']));
T2.push(L(sa(R`Cân nặng (kg) của $9$ học sinh là: $42;\ 50;\ 38;\ 45;\ 47;\ 55;\ 40;\ 48;\ 52$. Tính khoảng tứ phân vị của mẫu số liệu.`, ['10'],
  R`Sắp xếp tăng dần: $38;\ 40;\ 42;\ 45;\ 47;\ 48;\ 50;\ 52;\ 55$. Trung vị là số thứ $5$: $Q_2=47$. Nửa dưới $38;\ 40;\ 42;\ 45$ có $Q_1=\dfrac{40+42}{2}=41$; nửa trên $48;\ 50;\ 52;\ 55$ có $Q_3=\dfrac{50+52}{2}=51$. Khoảng tứ phân vị $\Delta_Q=51-41=10$.`,
  { verify: `(()=>{const r=${RAW}([42,50,38,45,47,55,40,48,52]);return r.q3-r.q1})()` }),
  'TH', 'Tính khoảng tứ phân vị', 'Tứ phân vị và khoảng tứ phân vị', ['GQ']));

// =====================================================================
// ĐỀ 6 — MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(L(mc(R`Mệnh đề nào sau đây đúng?`,
  R`"$\forall x\in\mathbb{R},\ x^2+x+1>0$"`, [R`"$\exists n\in\mathbb{N},\ n^2+1$ chia hết cho $3$"`, R`"$\forall x\in\mathbb{R},\ x^2\ge2x$"`, R`"$\exists x\in\mathbb{Z},\ 2x+1=0$"`], 3,
  R`$x^2+x+1=\left(x+\dfrac12\right)^2+\dfrac34>0$ với mọi $x$, nên mệnh đề này đúng. Số chính phương chia cho $3$ chỉ dư $0$ hoặc $1$, nên $n^2+1$ chia $3$ dư $1$ hoặc $2$: không chia hết cho $3$. Với $x=1$: $x^2=1<2x=2$. Phương trình $2x+1=0$ chỉ có nghiệm $x=-\dfrac12$, không phải số nguyên.`),
  'VD', 'Xét tính đúng sai của mệnh đề chứa kí hiệu với mọi, tồn tại', 'Mệnh đề chứa biến; kí hiệu với mọi và tồn tại', ['TD']));
T3.push(L(mc(R`Cho hai tập hợp $A=(-\infty;m]$ và $B=[2m-3;+\infty)$, với $m$ là tham số. Điều kiện cần và đủ để $A\cup B=\mathbb{R}$ là`,
  R`$m\le3$`, [R`$m<3$`, R`$m\ge3$`, R`$m>3$`], 1,
  R`$A\cup B=\mathbb{R}$ khi và chỉ khi hai nửa khoảng "chồng lên nhau hoặc chạm nhau": $2m-3\le m\Leftrightarrow m\le3$. Với $m=3$: $A=(-\infty;3]$, $B=[3;+\infty)$, hợp vẫn là $\mathbb{R}$ (vì cả hai đều chứa điểm $3$), nên không loại $m=3$.`),
  'VD', 'Phép hợp hai tập hợp có tham số', 'Các tập con của tập số thực; phép hợp', ['TD']));
T3.push(L(mc(R`Miền nghiệm của hệ bất phương trình $\begin{cases}x\ge0\\ y\ge0\\ 2x+y\le6\end{cases}$ là một tam giác. Diện tích của tam giác đó bằng`,
  '$9$', ['$18$', '$6$', '$12$'], 0,
  R`Đường thẳng $2x+y=6$ cắt $Ox$ tại $(3;0)$ và $Oy$ tại $(0;6)$. Miền nghiệm là tam giác vuông tại $O$ với hai cạnh góc vuông dài $3$ và $6$; diện tích $\dfrac12\cdot3\cdot6=9$. Phương án $18$ quên hệ số $\dfrac12$.`,
  { verify: '0.5*3*6' }),
  'VD', 'Diện tích miền nghiệm của hệ bất phương trình', 'Biểu diễn miền nghiệm của hệ bất phương trình bậc nhất hai ẩn', ['GQ', 'TD']));
T3.push(L(mc(R`Giá trị nhỏ nhất của biểu thức $F=x-2y$ trên miền nghiệm của hệ $\begin{cases}x+y\ge2\\ x-y\le2\\ y\le3\end{cases}$ bằng`,
  '$-7$', ['$-1$', '$2$', '$-4$'], 2,
  R`Miền nghiệm là tam giác với các đỉnh: giao của $y=3$ và $x+y=2$ là $(-1;3)$; giao của $y=3$ và $x-y=2$ là $(5;3)$; giao của $x+y=2$ và $x-y=2$ là $(2;0)$. Giá trị của $F$ tại ba đỉnh: $F(-1;3)=-7$, $F(5;3)=-1$, $F(2;0)=2$. Giá trị nhỏ nhất là $-7$.`,
  { verify: '(()=>{let m=1e9;for(let i=-300;i<=800;i++)for(let j=-200;j<=400;j++){const x=i/100,y=j/100;if(x+y>=2-1e-9&&x-y<=2+1e-9&&y<=3)m=Math.min(m,x-2*y)}return Math.round(m*1e6)/1e6})()' }),
  'VD', 'Giá trị nhỏ nhất của biểu thức trên miền nghiệm', 'Cực trị của biểu thức F = ax + by trên miền đa giác', ['GQ', 'TD']));
T3.push(L(mc(R`Tam giác $ABC$ có $AB=3$, $AC=6$ và $\widehat{BAC}=60^\circ$. Độ dài đường phân giác trong $AD$ của tam giác ($D$ thuộc cạnh $BC$) bằng`,
  R`$2\sqrt3$`, [R`$3\sqrt3$`, R`$\sqrt3$`, '$4$'], 1,
  R`Ta có $S_{ABC}=S_{ABD}+S_{ACD}$, với $\widehat{BAD}=\widehat{CAD}=30^\circ$: $\dfrac12\cdot3\cdot6\cdot\sin60^\circ=\dfrac12\cdot3\cdot AD\cdot\sin30^\circ+\dfrac12\cdot6\cdot AD\cdot\sin30^\circ$, tức $\dfrac{9\sqrt3}{2}=\dfrac94AD$. Suy ra $AD=2\sqrt3$. Phương án $3\sqrt3$ là độ dài $BC$.`,
  { chk: ['(0.5*3*6*Math.sin(Math.PI/3))/(0.5*(3+6)*Math.sin(Math.PI/6))', 2 * Math.sqrt(3)] }),
  'VDC', 'Tính độ dài đường phân giác bằng công thức diện tích', 'Công thức diện tích tam giác; định lí côsin', ['TD', 'GQ']));
T3.push(L(mc(R`Tam giác $ABC$ thỏa mãn $\sin A=2\sin B\cos C$. Khẳng định nào sau đây đúng?`,
  R`Tam giác $ABC$ cân tại $A$.`, [R`Tam giác $ABC$ cân tại $B$.`, R`Tam giác $ABC$ đều.`, R`Tam giác $ABC$ vuông tại $A$.`], 0,
  R`Theo định lí sin: $\sin A=\dfrac{a}{2R}$, $\sin B=\dfrac{b}{2R}$; theo hệ quả định lí côsin: $\cos C=\dfrac{a^2+b^2-c^2}{2ab}$. Đẳng thức trở thành $a=2b\cdot\dfrac{a^2+b^2-c^2}{2ab}$, tức $a^2=a^2+b^2-c^2$, suy ra $b=c$. Vậy tam giác cân tại $A$ (chưa chắc đều hay vuông, ví dụ $b=c=2$, $a=3$).`),
  'VDC', 'Nhận dạng tam giác từ hệ thức lượng giác', 'Định lí sin; hệ quả định lí côsin', ['TD']));
T3.push(L(mc(R`Cho tam giác $ABC$ và điểm $M$ thỏa mãn $\overrightarrow{MA}+\overrightarrow{MB}+2\overrightarrow{MC}=\vec0$. Gọi $I$ là trung điểm của $AB$. Khẳng định nào sau đây đúng?`,
  R`$M$ là trung điểm của đoạn thẳng $CI$.`, [R`$M$ là trọng tâm của tam giác $ABC$.`, R`$M$ thuộc đoạn thẳng $CI$ và $CM=2MI$.`, R`$M$ là trung điểm của đoạn thẳng $BC$.`], 3,
  R`Vì $I$ là trung điểm $AB$ nên $\overrightarrow{MA}+\overrightarrow{MB}=2\overrightarrow{MI}$. Đẳng thức trở thành $2\overrightarrow{MI}+2\overrightarrow{MC}=\vec0$, tức $\overrightarrow{MI}+\overrightarrow{MC}=\vec0$: $M$ là trung điểm của $CI$. Phương án "$CM=2MI$" mô tả trọng tâm $G$ (ứng với $\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=\vec0$).`),
  'VD', 'Xác định điểm thỏa mãn đẳng thức vectơ', 'Tính chất trung điểm; tích của vectơ với một số', ['TD']));
T3.push(L(mc(R`Cho hình chữ nhật $ABCD$ có $AB=3$, $AD=4$. Độ dài của vectơ $\overrightarrow{AB}+\overrightarrow{AC}+\overrightarrow{AD}$ bằng`,
  '$10$', ['$12$', '$5$', '$14$'], 2,
  R`Theo quy tắc hình bình hành $\overrightarrow{AB}+\overrightarrow{AD}=\overrightarrow{AC}$, nên tổng bằng $2\overrightarrow{AC}$. $AC=\sqrt{3^2+4^2}=5$, do đó độ dài cần tìm là $10$. Phương án $12$ cộng ba độ dài $3+5+4$; phương án $5$ quên hệ số $2$.`,
  { verify: `(()=>{${V}return len(add(add([3,0],[3,4]),[0,4]))})()` }),
  'VD', 'Độ dài của tổng vectơ', 'Quy tắc hình bình hành; độ dài vectơ', ['TD', 'GQ']));
T3.push(L(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho hai điểm $A(1;2)$ và $B(4;6)$. Điểm $M$ thuộc trục tung sao cho tam giác $MAB$ vuông tại $M$ có tọa độ là`,
  '$(0;4)$', ['$(0;-4)$', '$(0;2)$', '$(0;6)$'], 0,
  R`Gọi $M(0;y)$: $\overrightarrow{MA}=(1;2-y)$, $\overrightarrow{MB}=(4;6-y)$. Tam giác vuông tại $M\Leftrightarrow\overrightarrow{MA}\cdot\overrightarrow{MB}=0\Leftrightarrow4+(2-y)(6-y)=0\Leftrightarrow y^2-8y+16=0\Leftrightarrow(y-4)^2=0\Leftrightarrow y=4$. Vậy $M(0;4)$.`),
  'VD', 'Tìm điểm để tam giác vuông bằng tích vô hướng', 'Biểu thức tọa độ của tích vô hướng; điều kiện vuông góc', ['GQ', 'TD']));
T3.push(L(mc(R`Cho hai vectơ $\vec a$, $\vec b$ thỏa mãn $|\vec a|=2$, $|\vec b|=1$ và $(\vec a,\vec b)=60^\circ$. Giá trị của $k$ để vectơ $\vec a+k\vec b$ vuông góc với vectơ $\vec a+\vec b$ là`,
  R`$-\dfrac52$`, [R`$\dfrac52$`, '$-2$', '$2$'], 3,
  R`$\vec a\cdot\vec b=2\cdot1\cdot\cos60^\circ=1$. $\left(\vec a+k\vec b\right)\cdot\left(\vec a+\vec b\right)=|\vec a|^2+\vec a\cdot\vec b+k\,\vec a\cdot\vec b+k|\vec b|^2=4+1+k+k=5+2k$. Hai vectơ vuông góc $\Leftrightarrow5+2k=0\Leftrightarrow k=-\dfrac52$.`,
  { chk: ['(()=>{const k=-5/2,a=[2,0],b=[Math.cos(Math.PI/3),Math.sin(Math.PI/3)];const u=[a[0]+k*b[0],a[1]+k*b[1]],v=[a[0]+b[0],a[1]+b[1]];return Math.round((u[0]*v[0]+u[1]*v[1])*1e9)/1e9})()', 0] }),
  'VD', 'Tìm tham số để hai vectơ vuông góc', 'Tích vô hướng và tính chất; điều kiện vuông góc', ['TD', 'GQ']));
T3.push(L(mc(R`Cho mẫu số liệu $3;\ 5;\ x;\ 9;\ 13$ với $5\le x\le9$. Biết số trung bình của mẫu số liệu bằng trung vị. Giá trị của $x$ là`,
  R`$7{,}5$`, ['$7$', '$8$', '$6$'], 1,
  R`Vì $5\le x\le9$ nên mẫu đã sắp xếp tăng dần và trung vị là số đứng giữa: $M_e=x$. Số trung bình $\bar x=\dfrac{3+5+x+9+13}{5}=\dfrac{30+x}{5}$. Từ $\dfrac{30+x}{5}=x$ suy ra $4x=30$, $x=7{,}5$ (thỏa mãn $5\le x\le9$).`,
  { verify: `(()=>{for(let i=500;i<=900;i++){const x=i/100,r=${RAW}([3,5,x,9,13]);if(Math.abs(r.m-r.me)<1e-9)return x}})()` }),
  'VD', 'Tìm giá trị chưa biết từ quan hệ giữa các số đặc trưng', 'Số trung bình và trung vị', ['TD', 'GQ']));
T3.push(L(mc(R`Số câu trả lời đúng (trên $10$ câu) của $20$ học sinh trong một bài kiểm tra nhanh như sau: $2$ bạn đúng $4$ câu, $3$ bạn đúng $5$ câu, $5$ bạn đúng $6$ câu, $6$ bạn đúng $7$ câu và $4$ bạn đúng $8$ câu. Khoảng tứ phân vị của mẫu số liệu là`,
  R`$1{,}5$`, ['$2$', '$1$', R`$2{,}5$`], 2,
  R`Có $n=20$ giá trị, sắp xếp tăng dần: vị trí $1$–$2$ là $4$; $3$–$5$ là $5$; $6$–$10$ là $6$; $11$–$16$ là $7$; $17$–$20$ là $8$. Nửa dưới gồm $10$ giá trị đầu, $Q_1$ là trung bình của giá trị thứ $5$ và thứ $6$: $Q_1=\dfrac{5+6}{2}=5{,}5$. Nửa trên gồm $10$ giá trị cuối (vị trí $11$–$20$), $Q_3$ là trung bình của giá trị thứ $15$ và thứ $16$: $Q_3=\dfrac{7+7}{2}=7$. $\Delta_Q=7-5{,}5=1{,}5$.`,
  { verify: `(()=>{const a=[];[[4,2],[5,3],[6,5],[7,6],[8,4]].forEach(([v,f])=>{for(let i=0;i<f;i++)a.push(v)});const r=${RAW}(a);return r.q3-r.q1})()` }),
  'VD', 'Tìm khoảng tứ phân vị của mẫu số liệu có tần số', 'Tứ phân vị của mẫu số liệu không ghép nhóm', ['GQ', 'TD']));

T3.push(L(tf(R`Một xưởng sản xuất hai loại sản phẩm $A$ và $B$. Mỗi tấn sản phẩm $A$ cần $2$ tấn nguyên liệu và $3$ giờ chạy máy; mỗi tấn sản phẩm $B$ cần $1$ tấn nguyên liệu và $4$ giờ chạy máy. Mỗi ngày xưởng có không quá $10$ tấn nguyên liệu và máy chạy không quá $25$ giờ. Mỗi tấn sản phẩm $A$ lãi $6$ triệu đồng, mỗi tấn sản phẩm $B$ lãi $5$ triệu đồng. Gọi $x$, $y$ lần lượt là số tấn sản phẩm $A$, $B$ sản xuất trong một ngày.`,
  [R`Các điều kiện ràng buộc là $x\ge0$, $y\ge0$, $2x+y\le10$, $3x+4y\le25$.`, R`Phương án sản xuất $4$ tấn sản phẩm $A$ và $3$ tấn sản phẩm $B$ thỏa mãn các điều kiện ràng buộc.`, R`Miền nghiệm của hệ các điều kiện ràng buộc là một tứ giác có một đỉnh là điểm $(3;4)$.`, R`Lợi nhuận lớn nhất xưởng thu được trong một ngày là $40$ triệu đồng.`],
  [true, false, true, false],
  R`a) Đúng: nguyên liệu $2x+y\le10$, giờ máy $3x+4y\le25$. b) Sai: $2\cdot4+3=11>10$ (thiếu nguyên liệu). c) Đúng: miền nghiệm là tứ giác với các đỉnh $O(0;0)$, $(5;0)$, $(3;4)$ (giao của $2x+y=10$ và $3x+4y=25$), $\left(0;\dfrac{25}{4}\right)$. d) Sai: $F=6x+5y$ tại các đỉnh: $0$; $30$; $38$; $31{,}25$. Lợi nhuận lớn nhất là $38$ triệu đồng.`,
  { verify: '(()=>{const ok=(x,y)=>x>=0&&y>=0&&2*x+y<=10+1e-9&&3*x+4*y<=25+1e-9;let m=0;for(let i=0;i<=600;i++)for(let j=0;j<=700;j++){const x=i/100,y=j/100;if(ok(x,y))m=Math.max(m,6*x+5*y)}return [true, ok(4,3), ok(3,4)&&Math.abs(2*3+4-10)<1e-9&&Math.abs(3*3+4*4-25)<1e-9, Math.abs(m-40)<1e-6]})()' }),
  'VDC', 'Bài toán tối ưu thực tế: lập hệ, tìm miền nghiệm, giá trị lớn nhất', 'Hệ bất phương trình bậc nhất hai ẩn và ứng dụng', ['MH', 'GQ']));
T3.push(L(tf(R`Từ cửa sổ $A$ của một tòa nhà, cách mặt đất $AH=6$ m, một người nhìn thấy gốc cây $B$ và ngọn cây $C$ (hình bên). Biết chân tòa nhà $H$ cách gốc cây $B$ một khoảng $HB=24$ m, cây mọc thẳng đứng và $\widehat{BAC}=45^\circ$.`,
  [R`$AB\approx24{,}7$ m (làm tròn đến hàng phần mười).`, R`$\widehat{ABC}\approx76^\circ$ (làm tròn đến hàng đơn vị).`, R`$\widehat{ACB}\approx61^\circ$ (làm tròn đến hàng đơn vị).`, R`Chiều cao của cây xấp xỉ $20{,}4$ m (làm tròn đến hàng phần mười).`],
  [true, true, false, true],
  R`a) Đúng: tam giác $AHB$ vuông tại $H$: $AB=\sqrt{6^2+24^2}=\sqrt{612}\approx24{,}74$ m. b) Đúng: $\tan\widehat{ABH}=\dfrac{AH}{HB}=\dfrac14$, nên $\widehat{ABH}\approx14{,}04^\circ$; cây vuông góc với mặt đất nên $\widehat{ABC}=90^\circ-\widehat{ABH}\approx75{,}96^\circ\approx76^\circ$. c) Sai: $\widehat{ACB}=180^\circ-45^\circ-75{,}96^\circ\approx59{,}04^\circ\approx59^\circ$. d) Đúng: theo định lí sin trong tam giác $ABC$: $BC=\dfrac{AB\sin45^\circ}{\sin\widehat{ACB}}\approx\dfrac{24{,}74\cdot0{,}7071}{0{,}8575}\approx20{,}4$ m.`,
  { verify: '(()=>{const d=Math.PI/180,AB=Math.hypot(6,24),B=90-Math.atan(6/24)/d,C=180-45-B,BC=AB*Math.sin(45*d)/Math.sin(C*d);let lo=0,hi=100;for(let i=0;i<200;i++){const m=(lo+hi)/2,ang=Math.acos((24*24-6*(m-6))/(AB*Math.hypot(24,m-6)));if(ang<45*d)lo=m;else hi=m}return [Math.round(AB*10)/10===24.7, Math.round(B)===76, Math.round(C)===61, Math.round(BC*10)/10===20.4&&Math.abs(lo-BC)<1e-6]})()', ...img('gioi', 14) }),
  'VDC', 'Giải tam giác trong bài toán đo chiều cao', 'Hệ thức lượng trong tam giác vuông; định lí sin', ['MH', 'GQ']));
T3.push(L(tf(R`Cho tam giác $ABC$. Gọi $M$ là trung điểm của $AB$, $N$ là điểm trên cạnh $AC$ sao cho $NA=2NC$, $K$ là trung điểm của $MN$.`,
  [R`$\overrightarrow{MN}=-\dfrac12\overrightarrow{AB}+\dfrac23\overrightarrow{AC}$.`, R`$\overrightarrow{AN}=\dfrac13\overrightarrow{AC}$.`, R`$\overrightarrow{AK}=\dfrac14\overrightarrow{AB}+\dfrac13\overrightarrow{AC}$.`, R`Đường thẳng $AK$ cắt cạnh $BC$ tại $P$ thì $\overrightarrow{BP}=\dfrac47\overrightarrow{BC}$.`],
  [true, false, true, true],
  R`b) Sai: $N$ thuộc cạnh $AC$ và $NA=2NC$ nên $AN=\dfrac23AC$, tức $\overrightarrow{AN}=\dfrac23\overrightarrow{AC}$. a) Đúng: $\overrightarrow{MN}=\overrightarrow{AN}-\overrightarrow{AM}=\dfrac23\overrightarrow{AC}-\dfrac12\overrightarrow{AB}$. c) Đúng: $\overrightarrow{AK}=\dfrac12\left(\overrightarrow{AM}+\overrightarrow{AN}\right)=\dfrac14\overrightarrow{AB}+\dfrac13\overrightarrow{AC}$. d) Đúng: $P$ thuộc đường thẳng $AK$ nên $\overrightarrow{AP}=t\overrightarrow{AK}=\dfrac t4\overrightarrow{AB}+\dfrac t3\overrightarrow{AC}$; $P$ thuộc $BC$ nên $\dfrac t4+\dfrac t3=1$, $t=\dfrac{12}{7}$. Khi đó $\overrightarrow{AP}=\dfrac37\overrightarrow{AB}+\dfrac47\overrightarrow{AC}$, suy ra $\overrightarrow{BP}=\overrightarrow{AP}-\overrightarrow{AB}=\dfrac47\left(\overrightarrow{AC}-\overrightarrow{AB}\right)=\dfrac47\overrightarrow{BC}$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[7,1],C=[2,5],M=mul(0.5,add(A,B)),N=mul(2/3,C),K=mul(0.5,add(M,N));const t=1/(1/4+1/3),P=mul(t,K);const onBC=near((P[0]-B[0])*(C[1]-B[1])-(P[1]-B[1])*(C[0]-B[0]),0);return [eq(sub(N,M),add(mul(-1/2,B),mul(2/3,C))), eq(N,mul(1/3,C)), eq(K,add(mul(1/4,B),mul(1/3,C))), onBC&&eq(sub(P,B),mul(4/7,sub(C,B)))]})()` }),
  'VDC', 'Biểu diễn vectơ và tìm tỉ số điểm chia', 'Tích của vectơ với một số; ba điểm thẳng hàng', ['TD']));
T3.push(L(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(0;4)$, $B(-2;0)$, $C(6;0)$.`,
  [R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=4$.`, R`Tam giác $ABC$ là tam giác vuông.`, R`Tâm đường tròn ngoại tiếp tam giác $ABC$ là $I\left(2;\dfrac12\right)$.`, R`Với $M$ thay đổi trên trục hoành, giá trị nhỏ nhất của $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|$ bằng $\dfrac43$.`],
  [true, false, true, false],
  R`a) Đúng: $\overrightarrow{AB}=(-2;-4)$, $\overrightarrow{AC}=(6;-4)$, tích vô hướng $-12+16=4$. b) Sai: $\overrightarrow{AB}\cdot\overrightarrow{AC}=4\neq0$; $\overrightarrow{BA}\cdot\overrightarrow{BC}=(2;4)\cdot(8;0)=16\neq0$; $\overrightarrow{CA}\cdot\overrightarrow{CB}=(-6;4)\cdot(-8;0)=48\neq0$: không có góc vuông. c) Đúng: $I(x;y)$ cách đều $B$, $C$ nên $x=2$; $IA=IB\Leftrightarrow4+(y-4)^2=16+y^2\Leftrightarrow y=\dfrac12$. d) Sai: gọi $G\left(\dfrac43;\dfrac43\right)$ là trọng tâm thì $\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{MG}$; $MG$ nhỏ nhất bằng khoảng cách từ $G$ đến trục hoành là $\dfrac43$, nên giá trị nhỏ nhất cần tìm là $3\cdot\dfrac43=4$.`,
  { verify: `(()=>{${V}const A=[0,4],B=[-2,0],C=[6,0],I=[2,0.5];let mn=1e9;for(let i=-1000;i<=1000;i++){const M=[i/100,0];mn=Math.min(mn,len(add(add(sub(A,M),sub(B,M)),sub(C,M))))}const r=near(dot(sub(B,A),sub(C,A)),0)||near(dot(sub(A,B),sub(C,B)),0)||near(dot(sub(A,C),sub(B,C)),0);return [near(dot(sub(B,A),sub(C,A)),4), r, near(len(sub(A,I)),len(sub(B,I)))&&near(len(sub(A,I)),len(sub(C,I))), Math.abs(mn-4/3)<1e-6]})()` }),
  'VDC', 'Tọa độ, tích vô hướng và cực trị độ dài vectơ', 'Biểu thức tọa độ của tích vô hướng; tâm đường tròn ngoại tiếp; trọng tâm', ['TD', 'GQ']));

T3.push(L(sa(R`Lớp 10A có $40$ học sinh, trong đó có $25$ học sinh thích môn Toán, $20$ học sinh thích môn Ngữ văn và $8$ học sinh không thích môn nào trong hai môn đó. Hỏi lớp 10A có bao nhiêu học sinh thích cả hai môn?`, ['13'],
  R`Số học sinh thích ít nhất một trong hai môn: $40-8=32$. Gọi $T$, $V$ là tập học sinh thích Toán, thích Ngữ văn: $|T\cup V|=|T|+|V|-|T\cap V|$, nên $|T\cap V|=25+20-32=13$.`,
  { verify: '25+20-(40-8)' }),
  'VD', 'Bài toán thực tế dùng biểu đồ Ven', 'Phép hợp, phép giao tập hợp; số phần tử của tập hợp', ['MH', 'TD']));
T3.push(L(sa(R`Một con tàu chạy thẳng từ cảng $A$ về hướng đông $20$ km đến vị trí $B$, rồi rẽ trái một góc $60^\circ$ và chạy thẳng thêm $15$ km đến vị trí $C$ (hình bên). Tính khoảng cách $AC$ từ tàu đến cảng (đơn vị: km, làm tròn đến hàng phần mười).`, ['30,4', '30.4'],
  R`Tàu rẽ trái $60^\circ$ nên $\widehat{ABC}=180^\circ-60^\circ=120^\circ$. Theo định lí côsin: $AC^2=20^2+15^2-2\cdot20\cdot15\cdot\cos120^\circ=400+225+300=925$, $AC=\sqrt{925}\approx30{,}4$ km. (Sai lầm thường gặp: lấy $\widehat{ABC}=60^\circ$, được $AC\approx18{,}0$ km.)`,
  { verify: r1('Math.sqrt(400+225-2*20*15*Math.cos(120*Math.PI/180))'), ...img('gioi', 18) }),
  'VD', 'Ứng dụng định lí côsin trong chuyển động', 'Định lí côsin; giải tam giác trong thực tế', ['MH', 'GQ']));
T3.push(L(sa(R`Một công ty cần thuê xe để chở ít nhất $140$ người và $9$ tấn hàng. Nơi cho thuê có $10$ xe loại $A$ và $9$ xe loại $B$. Mỗi xe loại $A$ chở được $20$ người và $0{,}6$ tấn hàng, giá thuê $4$ triệu đồng; mỗi xe loại $B$ chở được $10$ người và $1{,}5$ tấn hàng, giá thuê $3$ triệu đồng. Hỏi chi phí thuê xe thấp nhất là bao nhiêu triệu đồng?`, ['32'],
  R`Gọi $x$, $y$ là số xe loại $A$, $B$ thuê ($0\le x\le10$, $0\le y\le9$). Điều kiện: $20x+10y\ge140\Leftrightarrow2x+y\ge14$; $0{,}6x+1{,}5y\ge9\Leftrightarrow2x+5y\ge30$. Miền nghiệm là tứ giác với các đỉnh $(5;4)$ (giao của $2x+y=14$ và $2x+5y=30$), $(10;2)$, $(10;9)$, $\left(\dfrac52;9\right)$. Chi phí $F=4x+3y$: $F(5;4)=32$, $F(10;2)=46$, $F(10;9)=67$, $F\left(\dfrac52;9\right)=37$. Chi phí thấp nhất $32$ triệu đồng (thuê $5$ xe loại $A$, $4$ xe loại $B$).`,
  { verify: '(()=>{let m=1e9;for(let x=0;x<=10;x++)for(let y=0;y<=9;y++){if(20*x+10*y>=140&&0.6*x+1.5*y>=9-1e-9)m=Math.min(m,4*x+3*y)}return m})()' }),
  'VDC', 'Bài toán chi phí nhỏ nhất với hệ bất phương trình', 'Hệ bất phương trình bậc nhất hai ẩn và ứng dụng', ['MH', 'GQ']));
T3.push(L(sa(R`Cho tam giác $ABC$ có trọng tâm $G$ và điểm $N$ thuộc cạnh $BC$ sao cho $BN=3NC$. Biết $\overrightarrow{GN}=p\overrightarrow{CA}+q\overrightarrow{CB}$ với $p$, $q$ là các số thực. Tính $6p+12q$.`, ['-3'],
  R`$\overrightarrow{CG}=\dfrac13\left(\overrightarrow{CA}+\overrightarrow{CB}\right)$ (tính chất trọng tâm, vì $\overrightarrow{CC}=\vec0$). $N$ thuộc cạnh $BC$ với $BN=3NC$ nên $\overrightarrow{CN}=\dfrac14\overrightarrow{CB}$. Do đó $\overrightarrow{GN}=\overrightarrow{CN}-\overrightarrow{CG}=-\dfrac13\overrightarrow{CA}-\dfrac1{12}\overrightarrow{CB}$, tức $p=-\dfrac13$, $q=-\dfrac1{12}$. Vậy $6p+12q=-2-1=-3$.`,
  { verify: `(()=>{${V}const C=[0,0],A=[1,5],B=[6,0],G=mul(1/3,add(add(A,B),C)),N=add(B,mul(3/4,sub(C,B))),GN=sub(N,G);const a=sub(A,C),b=sub(B,C),det=a[0]*b[1]-a[1]*b[0],p=(GN[0]*b[1]-GN[1]*b[0])/det,q=(a[0]*GN[1]-a[1]*GN[0])/det;return Math.round((6*p+12*q)*1e9)/1e9})()` }),
  'VD', 'Phân tích một vectơ theo hai vectơ không cùng phương', 'Tính chất trọng tâm; tích của vectơ với một số', ['TD', 'GQ']));
T3.push(L(sa(R`Cho hình vuông $ABCD$ cạnh $6$. Gọi $M$ là trung điểm của $BC$ và $N$ là điểm trên cạnh $CD$ sao cho $CN=2ND$. Tính tích vô hướng $\overrightarrow{AM}\cdot\overrightarrow{AN}$.`, ['30'],
  R`$\overrightarrow{AM}=\overrightarrow{AB}+\dfrac12\overrightarrow{AD}$, $\overrightarrow{AN}=\overrightarrow{AD}+\dfrac13\overrightarrow{AB}$ (vì $DN=\dfrac13DC$). Do $\overrightarrow{AB}\cdot\overrightarrow{AD}=0$: $\overrightarrow{AM}\cdot\overrightarrow{AN}=\dfrac13AB^2+\dfrac12AD^2=12+18=30$. (Có thể kiểm tra bằng tọa độ: $A(0;0)$, $M(6;3)$, $N(2;6)$, tích vô hướng $12+18=30$.)`,
  { verify: `(()=>{${V}const B=[6,0],C=[6,6],D=[0,6],M=mul(0.5,add(B,C)),N=add(C,mul(2/3,sub(D,C)));return Math.round(dot(M,N)*1e9)/1e9})()` }),
  'VD', 'Tính tích vô hướng bằng phân tích vectơ hoặc tọa độ', 'Tích vô hướng; phân tích vectơ', ['GQ', 'TD']));
T3.push(L(sa(R`Thời gian (phút) đọc sách mỗi ngày của $10$ học sinh là: $15;\ 20;\ 25;\ 30;\ 30;\ 35;\ 40;\ 45;\ 60;\ x$, trong đó $x>60$. Biết số trung bình lớn hơn trung vị $6{,}5$ phút. Tìm $x$.`, ['90'],
  R`Vì $x>60$ nên mẫu đã sắp xếp tăng dần; trung vị là trung bình cộng của số thứ $5$ và thứ $6$: $M_e=\dfrac{30+35}{2}=32{,}5$. Số trung bình $\bar x=32{,}5+6{,}5=39$, nên tổng các giá trị bằng $390$. Tổng $9$ giá trị đã biết là $300$, suy ra $x=90$ (thỏa mãn $x>60$).`,
  { verify: `(()=>{for(let x=61;x<=500;x++){const r=${RAW}([15,20,25,30,30,35,40,45,60,x]);if(Math.abs(r.m-r.me-6.5)<1e-9)return x}})()` }),
  'VD', 'Tìm giá trị chưa biết từ số trung bình và trung vị', 'Số trung bình, trung vị của mẫu số liệu', ['TD', 'GQ']));

// ---------------- GHI FILE ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const num = { tb: 4, kha: 5, gioi: 6 }, mucDo = { tb: 1, kha: 2, gioi: 3 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập học kì I: mệnh đề và tập hợp, bất phương trình và hệ bất phương trình bậc nhất hai ẩn, hệ thức lượng trong tam giác, vectơ và tọa độ, tích vô hướng, các số đặc trưng của mẫu số liệu.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập học kì I: mệnh đề đảo, tập hợp có tham số, miền nghiệm và bài toán tối ưu, giải tam giác và đo đạc, phân tích vectơ, tọa độ và tích vô hướng, tứ phân vị.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập học kì I: mệnh đề có lượng từ, tập hợp có tham số, cực trị trên miền nghiệm và bài toán chi phí, nhận dạng tam giác, đo chiều cao, điểm chia và cực trị vectơ, số đặc trưng có tham số.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 10, topic: 'Ôn tập học kì I', exams: [{ slug: `toan10-on-tap-hk1-${lv}-02`, title: `Ôn tập học kì I — Đề ${num[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`Đề ${num[lv]} (mức ${mucDo[lv]}): ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
