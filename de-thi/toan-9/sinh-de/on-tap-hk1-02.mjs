// Sinh 3 đề Ôn tập học kì I — Toán 9, bộ thứ hai (Đề 4, 5, 6), phỏng theo dạng bài của
// đề kiểm tra cuối HK1 2025–2026 THCS Đống Đa, phòng VH–XH Giảng Võ, phòng VH–XH Ba Đình.
// Cấu trúc TN 12–4–6, 90 phút. Chạy: node de-thi/toan-9/sinh-de/on-tap-hk1-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, r1, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { draw, text, line } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIG = 'hinh/on-tap-hk1-02';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const rad = (d) => (d * Math.PI) / 180;
const arc = (c, r, a1, a2, col = '#c0392b') => {
  const p = (a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
};
const lab = (c, r, a, s, o = {}) => text(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)), s, { it: false, size: 15, fill: '#c0392b', ...o });
const sq = (p, ux, uy, s = 11) => `<polyline points="${p[0] + ux[0] * s},${p[1] + ux[1] * s} ${p[0] + (ux[0] + uy[0]) * s},${p[1] + (ux[1] + uy[1]) * s} ${p[0] + uy[0] * s},${p[1] + uy[1] * s}" fill="none" stroke="#000" stroke-width="1.2"/>`;
const circ = (c, r, o = {}) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"/>`;
// Chèn phần nền (vùng tô màu) ngay sau nền trắng để không che nét vẽ và nhãn.
const bg = (svg, el) => svg.replace(/(<rect [^>]*fill="#fff"\/>)/, `$1${el}`);
const note = (x, y, s, o = {}) => text(x, y, s, { it: false, size: 16, ...o });

// Tự kiểm tra số liệu các câu trắc nghiệm có phương án không phải số thuần (công cụ kiểm tra không so được những câu này).
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
function chk(name, ok) { if (!ok) throw new Error(`Sai số liệu: ${name}`); }

// Hai tiếp tuyến AB, AC từ điểm A (bên phải tâm O).
function tangents(O, r, d) {
  const t = Math.acos(r / d), A = [O[0] + d, O[1]];
  const B = [O[0] + r * Math.cos(t), O[1] - r * Math.sin(t)], C = [O[0] + r * Math.cos(t), O[1] + r * Math.sin(t)], E = [B[0], O[1]];
  return { A, B, C, E };
}

// ---------------- HÌNH ----------------
const H = {};
{ // tb 21: tháp và bóng nắng
  const B = [40, 230], Hh = [400, 230], A = [400, 230 - 195];
  let e = line(20, 230, 430, 230, { w: 2 });
  e += `<polygon points="${Hh[0] - 16},230 ${Hh[0] + 16},230 ${Hh[0] + 4},${A[1] + 40} ${A[0]},${A[1]} ${Hh[0] - 4},${A[1] + 40}" fill="#8d8d8d" stroke="#555"/>`;
  e += line(...B, ...A, { dash: true, color: '#e67e22' }) + sq(Hh, [-1, 0], [0, -1]) + arc(B, 46, 0, 28.4) + lab(B, 64, 12, 'α');
  e += note(220, 250, '600 m') + note(445, 135, '325 m');
  H['tb-cau-21'] = draw({ pts: { A, B, H: Hh, Z: [475, 260] }, hide: ['Z'], dots: ['A', 'B', 'H'], labels: { A: [14, -8], B: [-6, 16], H: [12, 16] }, extra: e });
}
{ // tb 22: tàu ngầm lặn
  const A = [40, 50], B = [352, 50], C = [352, 230];
  let e = line(10, 50, 410, 50, { w: 2, color: '#1f5fa8' });
  e += line(...A, ...C) + line(...B, ...C, { dash: true }) + sq(B, [-1, 0], [0, 1]) + arc(A, 50, -30, 0) + lab(A, 70, -12, '30°') + note(385, 140, '300 m');
  e += `<ellipse cx="${C[0] - 4}" cy="${C[1] + 2}" rx="26" ry="9" fill="#e67e22"/>`;
  H['tb-cau-22'] = bg(draw({ pts: { A, B, C, Z: [410, 255], Y: [10, 30] }, hide: ['Z', 'Y'], dots: ['A', 'B'], labels: { A: [-4, -16], B: [6, -16], C: [-36, 14] }, extra: e }), `<rect x="10" y="50" width="400" height="200" fill="#e3f2fd"/>`);
}
{ // tb 16: hai tiếp tuyến, R = 6, OA = 10
  const O = [110, 150], r = 72, { A, B, C, E } = tangents(O, r, 120);
  H['tb-cau-16'] = draw({ hide: ['P1', 'P2', 'P3'], pts: { O, A, B, C, E, P1: [O[0] - r, O[1]], P2: [O[0], O[1] - r], P3: [O[0], O[1] + r] },
    segs: [['A', 'B'], ['A', 'C'], ['O', 'B'], ['O', 'C'], ['O', 'A', { dash: true }], ['B', 'C', { dash: true }]], dots: ['O', 'A', 'B', 'C', 'E'],
    labels: { O: [-12, 6], A: [14, 0], B: [2, -14], C: [2, 15], E: [11, 13] }, extra: circ(O, r), pad: 40 });
}
{ // kha 09: gương tròn treo bằng hai dây
  const O = [150, 210], r = 75, M = [150, 60], a = rad(60);
  const A = [O[0] - r * Math.sin(a), O[1] - r * Math.cos(a)], B = [O[0] + r * Math.sin(a), O[1] - r * Math.cos(a)];
  const e = arc(M, 40, 240, 270) + lab(M, 56, 252, '30°');
  H['kha-cau-09'] = bg(draw({ pts: { M, A, B, O, Z: [150, 290] }, hide: ['Z'], segs: [['M', 'A', { w: 2 }], ['M', 'B', { w: 2 }], ['O', 'A', { dash: true }], ['M', 'O', { dash: true }]],
    dots: ['M', 'A', 'B', 'O'], labels: { M: [0, -14], A: [-14, -4], B: [14, -4], O: [12, 10] }, extra: e + note(108, 206, '25 cm', { size: 14 }), pad: 30 }), circ(O, r, { fill: '#eaf4fb', w: 4, color: '#8d6e63' }));
}
{ // kha 15: hai tiếp tuyến, R = 3, OA = 6
  const O = [110, 150], r = 66, { A, B, C, E } = tangents(O, r, 132);
  H['kha-cau-15'] = draw({ hide: ['P1', 'P2', 'P3'], pts: { O, A, B, C, E, P1: [O[0] - r, O[1]], P2: [O[0], O[1] - r], P3: [O[0], O[1] + r] },
    segs: [['A', 'B'], ['A', 'C'], ['O', 'B'], ['O', 'C'], ['O', 'A', { dash: true }], ['B', 'C', { dash: true }]], dots: ['O', 'A', 'B', 'C', 'E'],
    labels: { O: [-12, 6], A: [14, 0], B: [2, -14], C: [2, 15], E: [11, 13] }, extra: circ(O, r), pad: 40 });
}
{ // kha 21: cột cờ và bóng
  const Hh = [300, 230], T = [300, 230 - 180], S = [300 - 105, 230];
  let e = line(150, 230, 360, 230, { w: 2 }) + line(...Hh, ...T, { w: 4, color: '#555' }) + `<polygon points="300,50 340,62 300,74" fill="#c0392b"/>`;
  e += line(...S, ...T, { dash: true, color: '#e67e22' }) + arc(S, 34, 0, 59.7) + lab(S, 50, 30, 'α') + sq(Hh, [-1, 0], [0, -1]) + note(248, 248, '7 m') + note(328, 150, '12 m');
  H['kha-cau-21'] = draw({ pts: { A: S, B: Hh, C: T, Z: [370, 260], Y: [140, 40] }, hide: ['Z', 'Y'], dots: ['A', 'B', 'C'], labels: { A: [-6, 16], B: [12, 16], C: [-14, -4] }, extra: e });
}
{ // gioi 14: hai tiếp tuyến, đường kính CD, cát tuyến AD
  const O = [140, 170], r = 90, d = 150, t = Math.acos(r / d), A = [O[0] + d, O[1]];
  const B = [O[0] + r * Math.cos(t), O[1] - r * Math.sin(t)], C = [O[0] + r * Math.cos(t), O[1] + r * Math.sin(t)], E = [B[0], O[1]];
  const D = [2 * O[0] - C[0], 2 * O[1] - C[1]];
  const u = [D[0] - A[0], D[1] - A[1]], f = [A[0] - O[0], A[1] - O[1]];
  const qa = u[0] ** 2 + u[1] ** 2, qb = 2 * (u[0] * f[0] + u[1] * f[1]), qc = f[0] ** 2 + f[1] ** 2 - r * r;
  const s1 = (-qb - Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa), M = [A[0] + s1 * u[0], A[1] + s1 * u[1]];
  H['gioi-cau-14'] = draw({ hide: ['P1'], pts: { O, A, B, C, D, E, M, P1: [O[0] - r, O[1]] },
    segs: [['A', 'B'], ['A', 'C'], ['C', 'D'], ['A', 'D'], ['O', 'A', { dash: true }], ['B', 'C', { dash: true }], ['C', 'M', { dash: true, color: '#1f5fa8' }]], dots: ['O', 'A', 'B', 'C', 'D', 'E', 'M'],
    labels: { O: [-14, 4], A: [14, 0], B: [4, -14], C: [4, 15], D: [-8, -14], E: [12, 13], M: [-14, -8] }, extra: circ(O, r), pad: 40 });
}
{ // gioi 16: lưới quây góc hồ
  const Oc = [40, 250], s = 9, A = [40 + 12 * s, 250 - 5 * s], P = [40 + 24 * s, 250], Q = [40, 250 - 10 * s];
  let e = line(40, 250, 360, 250, { w: 3, color: '#6d4c41' }) + line(40, 250, 40, 20, { w: 3, color: '#6d4c41' });
  e += line(...Q, ...P, { w: 2, color: '#1f5fa8' }) + line(...A, A[0], 250, { dash: true }) + line(...A, 40, A[1], { dash: true });
  e += note(A[0] - 50, A[1] - 12, '12 m', { size: 14 }) + note(A[0] + 20, A[1] + 24, '5 m', { size: 14 }) + text(48, 15, 'bờ dọc', { it: false, size: 13, anchor: 'start' }) + text(320, 268, 'bờ ngang', { it: false, size: 13 });
  H['gioi-cau-16'] = bg(draw({ pts: { O: Oc, A, P, Q, Z: [365, 275], Y: [15, 5] }, hide: ['Z', 'Y'], dots: ['O', 'A', 'P', 'Q'], labels: { O: [-14, 14], A: [12, -12], P: [0, 16], Q: [-14, 0] }, extra: e }), `<rect x="40" y="30" width="300" height="220" fill="#e3f2fd"/>`);
}
{ // gioi 17: hình chữ nhật nội tiếp nửa đường tròn
  const O = [200, 230], r = 150, x = r / Math.SQRT2;
  const B = [O[0] - x, 230], C = [O[0] + x, 230], A = [B[0], 230 - x], D = [C[0], 230 - x];
  const e = `<path d="M 50 230 A 150 150 0 0 1 350 230 Z" fill="#fff8e1" stroke="#000" stroke-width="1.8"/>` + `<rect x="${B[0].toFixed(1)}" y="${A[1].toFixed(1)}" width="${(2 * x).toFixed(1)}" height="${x.toFixed(1)}" fill="none" stroke="#1f5fa8" stroke-width="2"/>`;
  H['gioi-cau-17'] = draw({ pts: { A, B, C, D, O, Z: [40, 70], Y: [360, 245] }, hide: ['Z', 'Y'], dots: ['A', 'B', 'C', 'D', 'O'], labels: { A: [-12, -10], B: [-4, 16], C: [4, 16], D: [12, -10], O: [0, 16] }, extra: e });
}
{ // gioi 21: tòa nhà và cột ăng-ten
  const s = 4, d = (20 / Math.tan(rad(30))) * s, G = [60, 260], Tp = [60, 260 - 20 * s], F = [60 + d, 260], Q = [60 + d, 260 - (20 + 20 / Math.tan(rad(30))) * s];
  let e = `<rect x="20" y="${Tp[1]}" width="40" height="${20 * s}" fill="#cfd8dc" stroke="#607d8b"/>` + line(10, 260, F[0] + 40, 260, { w: 2 }) + line(...F, ...Q, { w: 3, color: '#555' });
  e += line(...Tp, F[0], Tp[1], { dash: '4 4', w: 1.1 }) + line(...Tp, ...F, { dash: true, color: '#1f5fa8' }) + line(...Tp, ...Q, { dash: true, color: '#1f5fa8' });
  e += arc(Tp, 44, -30, 0) + lab(Tp, 62, -14, '30°') + arc(Tp, 56, 0, 45) + lab(Tp, 74, 22, '45°') + note(40, 220, '20 m', { size: 14 });
  H['gioi-cau-21'] = draw({ pts: { A: Tp, B: G, C: F, D: Q, K: [F[0], Tp[1]], Z: [F[0] + 45, 275], Y: [10, 20] }, hide: ['Z', 'Y'], dots: ['A', 'C', 'D', 'K'], labels: { A: [-2, -14], B: [0, 16], C: [0, 16], D: [14, -4], K: [12, 8] }, extra: e });
}

// =====================================================================
// MỨC ĐỘ 1 — Đề 4
// =====================================================================
const T1 = [];
T1.push(mc(R`Phương trình $(x+1)(2x-3)=0$ có các nghiệm là`,
  R`$x=-1$ và $x=\dfrac32$`, [R`$x=1$ và $x=-\dfrac32$`, R`$x=-1$ và $x=\dfrac23$`, R`$x=-1$ và $x=-\dfrac32$`], 1,
  R`$(x+1)(2x-3)=0\Leftrightarrow x+1=0$ hoặc $2x-3=0\Leftrightarrow x=-1$ hoặc $x=\dfrac32$. Phương án $x=1$ và $x=-\dfrac32$ là đổi sai dấu cả hai nghiệm; phương án có $\dfrac23$ là chia ngược ($3:2$ thành $2:3$).`));
chk('tb1', (-1 + 1) * (2 * -1 - 3) === 0 && (1.5 + 1) * (3 - 3) === 0);
T1.push(mc(R`Cặp số nào sau đây là nghiệm của hệ phương trình $\begin{cases}x-3y=-5\\2x+5y=12\end{cases}$?`,
  '$(1;2)$', ['$(2;1)$', '$(-5;0)$', '$(4;3)$'], 0,
  R`Từ phương trình thứ nhất $x=3y-5$; thế vào phương trình thứ hai: $2(3y-5)+5y=12\Leftrightarrow11y=22\Leftrightarrow y=2$, suy ra $x=1$. Nghiệm $(1;2)$. Các cặp $(-5;0)$ và $(4;3)$ chỉ thỏa mãn phương trình thứ nhất ($2\cdot(-5)+0=-10\neq12$; $2\cdot4+15=23\neq12$); cặp $(2;1)$ là đổi chỗ $x$, $y$.`));
chk('tb2', 1 - 6 === -5 && 2 + 10 === 12 && -5 - 0 === -5 && 4 - 9 === -5);
T1.push(mc(R`Điều kiện xác định của phương trình $\dfrac{2}{x+1}=\dfrac{3x-11}{(x+1)(x-2)}$ là`,
  R`$x\neq-1$ và $x\neq2$`, [R`$x\neq-1$`, R`$x\neq1$ và $x\neq-2$`, R`$x\neq2$`], 3,
  R`Các mẫu thức $x+1$ và $(x+1)(x-2)$ phải khác $0$, tức $x+1\neq0$ và $x-2\neq0$, hay $x\neq-1$ và $x\neq2$. Phương án $x\neq1$ và $x\neq-2$ là lấy sai dấu.`));
T1.push(mc(R`Nghiệm của bất phương trình $x(x-2)\le x^2-5$ là`,
  R`$x\ge\dfrac52$`, [R`$x\le\dfrac52$`, R`$x\ge-\dfrac52$`, R`$x\le-\dfrac52$`], 2,
  R`$x(x-2)\le x^2-5\Leftrightarrow x^2-2x\le x^2-5\Leftrightarrow-2x\le-5\Leftrightarrow x\ge\dfrac52$ (chia hai vế cho $-2<0$ thì đổi chiều). Phương án $x\le\dfrac52$ là quên đổi chiều bất đẳng thức.`));
chk('tb4', 3 * (3 - 2) <= 9 - 5 && !(2 * 0 <= 4 - 5));
T1.push(mc(R`Cho hai số $a$, $b$ thỏa mãn $a>b$. Khẳng định nào sau đây đúng?`,
  '$a-5>b-5$', ['$-3a>-3b$', '$2a<2b$', R`$\dfrac{a}{-2}>\dfrac{b}{-2}$`], 0,
  R`Cộng cùng một số ($-5$) vào hai vế của bất đẳng thức thì được bất đẳng thức cùng chiều: $a-5>b-5$. Nhân (hoặc chia) hai vế với số âm thì phải đổi chiều: $-3a<-3b$, $\dfrac{a}{-2}<\dfrac{b}{-2}$; nhân với số dương $2$ thì giữ chiều: $2a>2b$.`));
T1.push(mc(R`Trục căn thức ở mẫu của biểu thức $\dfrac{1}{\sqrt2-1}$ ta được`,
  R`$\sqrt2+1$`, [R`$\sqrt2-1$`, R`$1-\sqrt2$`, R`$\dfrac{\sqrt2+1}{3}$`], 2,
  R`Nhân cả tử và mẫu với $\sqrt2+1$: $\dfrac{\sqrt2+1}{\left(\sqrt2-1\right)\left(\sqrt2+1\right)}=\dfrac{\sqrt2+1}{2-1}=\sqrt2+1$. Phương án $\dfrac{\sqrt2+1}{3}$ là tính nhầm mẫu thành $2+1$.`));
chk('tb6', near(1 / (Math.SQRT2 - 1), Math.SQRT2 + 1));
T1.push(mc(R`Điều kiện xác định của biểu thức $A=\dfrac{\sqrt x+1}{\sqrt x-3}$ là`,
  R`$x\ge0$ và $x\neq9$`, [R`$x\ge0$`, R`$x\ge0$ và $x\neq3$`, R`$x>0$ và $x\neq3$`], 1,
  R`Cần $x\ge0$ để $\sqrt x$ xác định và $\sqrt x-3\neq0\Leftrightarrow\sqrt x\neq3\Leftrightarrow x\neq9$. Phương án "$x\neq3$" là nhầm $\sqrt x\neq3$ thành $x\neq3$.`));
T1.push(mc(R`Giá trị của biểu thức $\sqrt[3]{-125}+\sqrt{25}$ bằng`,
  '$0$', ['$-10$', '$10$', '$-5$'], 3,
  R`$\sqrt[3]{-125}=-5$ vì $(-5)^3=-125$; $\sqrt{25}=5$. Tổng bằng $-5+5=0$. Phương án $10$ là cho rằng $\sqrt[3]{-125}=5$; phương án $-10$ là cho rằng $\sqrt{25}=-5$ (căn bậc hai số học luôn không âm).`,
  { verify: 'Math.round((Math.cbrt(-125)+Math.sqrt(25))*1e9)/1e9' }));
T1.push(mc(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=6$ cm, $BC=10$ cm. Giá trị của $\cos B$ là`,
  R`$\dfrac35$`, [R`$\dfrac45$`, R`$\dfrac34$`, R`$\dfrac43$`], 0,
  R`$\cos B=\dfrac{\text{cạnh kề}}{\text{cạnh huyền}}=\dfrac{AB}{BC}=\dfrac{6}{10}=\dfrac35$. Phương án $\dfrac45$ là $\sin B$ (vì $AC=\sqrt{100-36}=8$); $\dfrac43$ là $\tan B$; $\dfrac34$ là $\cot B$ hay $\tan C$.`));
chk('tb9', near(Math.sqrt(100 - 36), 8));
T1.push(mc(R`Khẳng định nào sau đây đúng?`,
  R`$\sin40^\circ=\cos50^\circ$`, [R`$\sin40^\circ=\sin50^\circ$`, R`$\tan40^\circ=\tan50^\circ$`, R`$\cos40^\circ=\cos50^\circ$`], 1,
  R`$40^\circ$ và $50^\circ$ là hai góc phụ nhau ($40^\circ+50^\circ=90^\circ$), nên sin góc này bằng côsin góc kia: $\sin40^\circ=\cos50^\circ$. Các phương án còn lại sai vì khi góc nhọn tăng thì sin, tang tăng còn côsin giảm, nên hai góc nhọn khác nhau không có cùng giá trị sin (côsin, tang).`));
chk('tb10', near(Math.sin(rad(40)), Math.cos(rad(50))));
T1.push(mc(R`Cho đường tròn $(O;5\text{ cm})$ và điểm $A$ với $OA=13$ cm. Kẻ tiếp tuyến $AB$ với đường tròn ($B$ là tiếp điểm). Độ dài $AB$ là`,
  '$12$ cm', ['$8$ cm', '$18$ cm', R`$\sqrt{194}$ cm`], 3,
  R`Tiếp tuyến vuông góc với bán kính tại tiếp điểm nên tam giác $OAB$ vuông tại $B$: $AB=\sqrt{OA^2-OB^2}=\sqrt{169-25}=\sqrt{144}=12$ (cm). Phương án $8$ cm là lấy $13-5$; phương án $\sqrt{194}$ cm là cộng $169+25$.`));
chk('tb11', near(Math.sqrt(169 - 25), 12));
T1.push(mc(R`Từ điểm $A$ nằm ngoài đường tròn $(O)$ kẻ hai tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm). Khẳng định nào sau đây đúng?`,
  R`$AB=AC$`, [R`$AB=OB$`, R`$OA\perp AB$`, R`$BC=OA$`], 2,
  R`Theo tính chất hai tiếp tuyến cắt nhau, $AB=AC$ (và $AO$ là tia phân giác của góc $BAC$). Tiếp tuyến $AB$ vuông góc với bán kính $OB$ (không phải với $OA$); $AB=OB$ hay $BC=OA$ chỉ xảy ra trong trường hợp riêng.`));

T1.push(tf(R`Cho hệ phương trình $\begin{cases}x+y+2(x-y)=0\\2(x+y)+3(x-y)=2\end{cases}$.`,
  [R`Hệ đã cho tương đương với hệ $\begin{cases}3x-y=0\\5x-y=2\end{cases}$.`, R`Hệ có nghiệm với $x=1$.`, R`Nghiệm của hệ có $y=-3$.`, R`Nghiệm $(x;y)$ của hệ thỏa mãn $y=2x+1$.`],
  [true, true, false, true],
  R`a) Đúng: $x+y+2x-2y=3x-y$; $2x+2y+3x-3y=5x-y$. b) Đúng: trừ vế theo vế hai phương trình mới: $2x=2\Leftrightarrow x=1$. c) Sai: $y=3x=3$. d) Đúng: $2\cdot1+1=3=y$.`,
  { verify: '(()=>{for(let x=-20;x<=20;x++)for(let y=-20;y<=20;y++)if(x+y+2*(x-y)===0&&2*(x+y)+3*(x-y)===2){const eq=[[1,1],[2,1],[-3,-1],[0,3]].every(([a,b])=>(a+b+2*(a-b))===3*a-b&&(2*(a+b)+3*(a-b))===5*a-b);return [eq, x===1, y===-3, y===2*x+1]}})()' }));
T1.push(tf(R`Cho hai biểu thức $A=\dfrac{\sqrt x+1}{\sqrt x-3}$ và $B=\dfrac{x+9}{x-9}+\dfrac{3}{\sqrt x+3}$ với $x\ge0$, $x\neq9$. Đặt $P=B-A$.`,
  [R`Khi $x=16$ thì $A=5$.`, R`$B=\dfrac{\sqrt x}{\sqrt x-3}$.`, R`$P=\dfrac{-1}{\sqrt x-3}$.`, R`$P>0$ khi và chỉ khi $x>9$.`],
  [true, true, true, false],
  R`a) Đúng: $\sqrt{16}=4$, $A=\dfrac{4+1}{4-3}=5$. b) Đúng: $B=\dfrac{x+9+3\left(\sqrt x-3\right)}{\left(\sqrt x-3\right)\left(\sqrt x+3\right)}=\dfrac{x+3\sqrt x}{\left(\sqrt x-3\right)\left(\sqrt x+3\right)}=\dfrac{\sqrt x\left(\sqrt x+3\right)}{\left(\sqrt x-3\right)\left(\sqrt x+3\right)}=\dfrac{\sqrt x}{\sqrt x-3}$. c) Đúng: $P=\dfrac{\sqrt x-\left(\sqrt x+1\right)}{\sqrt x-3}=\dfrac{-1}{\sqrt x-3}$. d) Sai: tử bằng $-1<0$ nên $P>0\Leftrightarrow\sqrt x-3<0\Leftrightarrow0\le x<9$.`,
  { verify: '(()=>{const A=x=>(Math.sqrt(x)+1)/(Math.sqrt(x)-3),B=x=>(x+9)/(x-9)+3/(Math.sqrt(x)+3);let b=true,c=true,pos=true;for(let i=0;i<=20000;i++){const x=i/100;if(x===9)continue;const P=B(x)-A(x);if(Math.abs(B(x)-Math.sqrt(x)/(Math.sqrt(x)-3))>1e-7)b=false;if(Math.abs(P+1/(Math.sqrt(x)-3))>1e-7)c=false;if((P>0)!==(x>9))pos=false}return [Math.abs(A(16)-5)<1e-12, b, c, pos]})()' }));
T1.push(tf(R`Bác Minh chia số tiền $800$ triệu đồng cho hai khoản đầu tư. Sau một năm, tổng số tiền vốn và lãi thu được là $845$ triệu đồng. Lãi suất của khoản thứ nhất là $5\%$/năm, của khoản thứ hai là $6\%$/năm. Gọi $x$, $y$ (triệu đồng) lần lượt là số tiền đầu tư vào khoản thứ nhất và khoản thứ hai.`,
  [R`$x$, $y$ thỏa mãn hệ $\begin{cases}x+y=800\\0{,}05x+0{,}06y=45\end{cases}$.`, R`Bác Minh đầu tư vào khoản thứ nhất $300$ triệu đồng.`, R`Số tiền đầu tư vào khoản thứ nhất nhiều hơn khoản thứ hai.`, R`Tiền lãi của khoản thứ hai gấp đôi tiền lãi của khoản thứ nhất.`],
  [true, true, false, true],
  R`a) Đúng: tổng vốn $800$; tổng tiền lãi $845-800=45$ triệu đồng. b) Đúng: thế $y=800-x$: $0{,}05x+48-0{,}06x=45\Leftrightarrow0{,}01x=3\Leftrightarrow x=300$. c) Sai: $y=500>300$. d) Đúng: lãi khoản thứ nhất $0{,}05\cdot300=15$, khoản thứ hai $0{,}06\cdot500=30$ triệu đồng.`,
  { verify: '(()=>{for(let x=0;x<=800;x++){const y=800-x;if(Math.abs(x*1.05+y*1.06-845)<1e-9)return [true, x===300, x>y, Math.abs(0.06*y-2*0.05*x)<1e-9]}})()' }));
T1.push(tf(R`Từ điểm $A$ nằm ngoài đường tròn $(O;6\text{ cm})$ với $OA=10$ cm, kẻ hai tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm); $E$ là giao điểm của $OA$ và $BC$ (hình bên).`,
  [R`$AB=AC=8$ cm.`, R`$OA$ là đường trung trực của đoạn thẳng $BC$.`, R`$OE=3{,}6$ cm.`, R`$BC=4{,}8$ cm.`],
  [true, true, true, false],
  R`a) Đúng: $OB\perp AB$ nên $AB=\sqrt{OA^2-OB^2}=\sqrt{100-36}=8$ cm; $AC=AB$ (tính chất hai tiếp tuyến cắt nhau). b) Đúng: $A$ và $O$ đều cách đều $B$, $C$ ($AB=AC$, $OB=OC$). c) Đúng: trong tam giác $OBA$ vuông tại $B$ có đường cao $BE$: $OB^2=OE\cdot OA\Rightarrow OE=\dfrac{36}{10}=3{,}6$ cm. d) Sai: $BE=\dfrac{OB\cdot AB}{OA}=\dfrac{6\cdot8}{10}=4{,}8$ cm, nên $BC=2BE=9{,}6$ cm.`,
  { verify: `(()=>{${V}const O=[0,0],A=[10,0],t=Math.acos(6/10),B=[6*Math.cos(t),6*Math.sin(t)],C=[B[0],-B[1]],E=[B[0],0];return [near(len(sub(B,A)),8)&&near(len(sub(C,A)),8)&&near(dot(sub(B,O),sub(B,A)),0), near(len(sub(B,O)),len(sub(C,O)))&&near(dot(sub(A,O),sub(C,B)),0), near(len(sub(E,O)),3.6), near(len(sub(C,B)),4.8)]})()`, ...img('tb', 16) }));

T1.push(sa(R`Tính tổng các nghiệm của phương trình $x(x-6)+2(x-6)=0$.`, ['4'],
  R`Đặt nhân tử chung: $(x-6)(x+2)=0\Leftrightarrow x=6$ hoặc $x=-2$. Tổng các nghiệm là $6+(-2)=4$.`,
  { verify: '(()=>{let s=0;for(let x=-100;x<=100;x++)if(x*(x-6)+2*(x-6)===0)s+=x;return s})()' }));
T1.push(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}x-2y=5\\x+2(y+1)=3\end{cases}$. Tính $x+y$.`, ['2'],
  R`Phương trình thứ hai: $x+2y+2=3\Leftrightarrow x+2y=1$. Cộng với phương trình thứ nhất: $2x=6\Leftrightarrow x=3$; suy ra $2y=x-5=-2$, $y=-1$. Vậy $x+y=3+(-1)=2$.`,
  { verify: '(()=>{for(let x=-30;x<=30;x++)for(let y=-30;y<=30;y++)if(x-2*y===5&&x+2*(y+1)===3)return x+y})()' }));
T1.push(sa(R`Tính giá trị của biểu thức $M=\dfrac{1}{\sqrt2-1}+\sqrt{\left(2-\sqrt2\right)^2}-\sqrt{16}$.`, ['-1'],
  R`$\dfrac{1}{\sqrt2-1}=\sqrt2+1$ (trục căn thức ở mẫu). Vì $2>\sqrt2$ nên $\sqrt{\left(2-\sqrt2\right)^2}=2-\sqrt2$. Vậy $M=\sqrt2+1+2-\sqrt2-4=-1$.`,
  { verify: 'Math.round((1/(Math.sqrt(2)-1)+Math.abs(2-Math.sqrt(2))-Math.sqrt(16))*1e9)/1e9' }));
T1.push(sa(R`Tìm số nguyên $x$ lớn nhất thỏa mãn bất phương trình $\dfrac{x-3}{2}-\dfrac{2x-1}{3}>\dfrac{x}{4}$.`, ['-3'],
  R`Nhân hai vế với $12>0$: $6(x-3)-4(2x-1)>3x\Leftrightarrow6x-18-8x+4>3x\Leftrightarrow-5x>14\Leftrightarrow x<-2{,}8$. Số nguyên lớn nhất thỏa mãn là $-3$.`,
  { verify: '(()=>{let m=-Infinity;for(let x=-100;x<=100;x++)if((x-3)/2-(2*x-1)/3>x/4)m=Math.max(m,x);return m})()' }));
T1.push(sa(R`Tháp Eiffel cao $325$ m. Vào một thời điểm trong ngày, bóng của tháp trên mặt đất dài $600$ m (hình bên). Tính góc $\alpha$ tạo bởi tia nắng mặt trời với mặt đất (đơn vị: độ, làm tròn đến hàng đơn vị).`, ['28'],
  R`Tam giác $ABH$ vuông tại $H$ với $AH=325$ m, $BH=600$ m: $\tan\alpha=\dfrac{AH}{BH}=\dfrac{325}{600}\approx0{,}5417$, suy ra $\alpha\approx28^\circ$.`,
  { verify: 'Math.round(Math.atan(325/600)*180/Math.PI)', ...img('tb', 21) }));
T1.push(sa(R`Một chiếc tàu ngầm ở vị trí $A$ trên mặt biển bắt đầu lặn xuống theo một đường thẳng tạo với mặt nước một góc $30^\circ$. Khi tàu đến vị trí $C$ ở độ sâu $300$ m so với mặt biển thì tàu đã di chuyển được quãng đường $AC$ dài bao nhiêu mét (hình bên)?`, ['600'],
  R`Gọi $B$ là hình chiếu của $C$ trên mặt nước, tam giác $ABC$ vuông tại $B$, $BC=300$ m là cạnh đối diện với góc $30^\circ$: $\sin30^\circ=\dfrac{BC}{AC}\Rightarrow AC=\dfrac{300}{\sin30^\circ}=\dfrac{300}{0{,}5}=600$ (m).`,
  { verify: 'Math.round(300/Math.sin(Math.PI/6)*1e9)/1e9', ...img('tb', 22) }));

// =====================================================================
// MỨC ĐỘ 2 — Đề 5
// =====================================================================
const T2 = [];
T2.push(mc(R`Tập nghiệm của phương trình $x^2-3x+(x-3)=0$ là`,
  R`$\{3;-1\}$`, [R`$\{3;1\}$`, R`$\{-3;1\}$`, R`$\{3\}$`], 2,
  R`$x^2-3x+(x-3)=x(x-3)+(x-3)=(x-3)(x+1)=0\Leftrightarrow x=3$ hoặc $x=-1$. Phương án $\{3\}$ là chia hai vế cho $x-3$ làm mất nghiệm; phương án $\{3;1\}$ là đặt nhân tử sai thành $(x-3)(x-1)$.`));
chk('kha1', 9 - 9 + 0 === 0 && 1 + 3 - 4 === 0);
T2.push(mc(R`Nghiệm của phương trình $\dfrac{2}{x+1}=\dfrac{3x-11}{(x+1)(x-2)}$ là`,
  '$x=7$', ['$x=9$', '$x=-7$', 'Phương trình vô nghiệm'], 0,
  R`Điều kiện $x\neq-1$, $x\neq2$. Quy đồng và khử mẫu: $2(x-2)=3x-11\Leftrightarrow2x-4=3x-11\Leftrightarrow x=7$ (thỏa mãn điều kiện). Phương án $x=9$ là khai triển sai $2(x-2)=2x-2$.`));
chk('kha2', near(2 / 8, (21 - 11) / (8 * 5)));
T2.push(mc(R`Biết đường thẳng $y=ax+b$ đi qua hai điểm $M(1;3)$ và $N(-1;-1)$. Giá trị của $a\cdot b$ là`,
  '$2$', ['$-2$', '$3$', '$1$'], 3,
  R`Thay tọa độ hai điểm: $\begin{cases}a+b=3\\-a+b=-1\end{cases}$. Cộng vế theo vế: $2b=2\Leftrightarrow b=1$, suy ra $a=2$. Vậy $a\cdot b=2$. Phương án $1$ là giá trị của $b$; phương án $3$ là $a+b$.`,
  { verify: '(()=>{for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++)if(a+b===3&&-a+b===-1)return a*b})()' }));
T2.push(mc(R`Nghiệm của bất phương trình $\dfrac{x-2}{5}+3\le\dfrac{x}{10}-\dfrac{2x-1}{2}$ là`,
  R`$x\le-\dfrac{21}{11}$`, [R`$x\ge-\dfrac{21}{11}$`, R`$x\le-\dfrac{31}{11}$`, R`$x\le\dfrac{21}{11}$`], 1,
  R`Nhân hai vế với $10>0$: $2(x-2)+30\le x-5(2x-1)\Leftrightarrow2x+26\le-9x+5\Leftrightarrow11x\le-21\Leftrightarrow x\le-\dfrac{21}{11}$. Phương án $x\le-\dfrac{31}{11}$ là bỏ ngoặc sai $-5(2x-1)=-10x-5$.`));
chk('kha4', (() => { const f = (x) => (x - 2) / 5 + 3 <= x / 10 - (2 * x - 1) / 2 + 1e-12; return f(-21 / 11) && !f(-21 / 11 + 0.01) && f(-3); })());
T2.push(mc(R`Với mọi số thực $a$, khẳng định nào sau đây luôn đúng?`,
  R`$a^2+1\ge2a$`, [R`$a^2+1>2a$`, R`$a^2>a$`, R`$2a>a$`], 0,
  R`$a^2+1-2a=(a-1)^2\ge0$ nên $a^2+1\ge2a$ với mọi $a$. Các phương án khác có thể sai: với $a=1$ thì $a^2+1=2a$ và $a^2=a$ (không có dấu $>$); với $a=-1$ thì $2a=-2<a$.`));
T2.push(mc(R`Giá trị của biểu thức $\sqrt{\left(\sqrt3-2\right)^2}+\sqrt3$ là`,
  '$2$', [R`$2\sqrt3-2$`, '$-2$', R`$2+2\sqrt3$`], 3,
  R`Vì $\sqrt3<2$ nên $\sqrt3-2<0$, do đó $\sqrt{\left(\sqrt3-2\right)^2}=\left|\sqrt3-2\right|=2-\sqrt3$. Biểu thức bằng $2-\sqrt3+\sqrt3=2$. Phương án $2\sqrt3-2$ là quên lấy giá trị tuyệt đối.`));
chk('kha6', near(Math.abs(Math.sqrt(3) - 2) + Math.sqrt(3), 2));
T2.push(mc(R`Với $x>0$, rút gọn biểu thức $B=\dfrac{\sqrt x}{\sqrt x+2}+\dfrac{4\sqrt x+4}{x+2\sqrt x}$ ta được`,
  R`$B=\dfrac{\sqrt x+2}{\sqrt x}$`, [R`$B=\dfrac{\sqrt x}{\sqrt x+2}$`, R`$B=\dfrac{\sqrt x+4}{\sqrt x}$`, '$B=1$'], 2,
  R`$x+2\sqrt x=\sqrt x\left(\sqrt x+2\right)$ nên $B=\dfrac{x+4\sqrt x+4}{\sqrt x\left(\sqrt x+2\right)}=\dfrac{\left(\sqrt x+2\right)^2}{\sqrt x\left(\sqrt x+2\right)}=\dfrac{\sqrt x+2}{\sqrt x}$. Phương án $\dfrac{\sqrt x}{\sqrt x+2}$ là chỉ giữ lại phân thức đầu; $\dfrac{\sqrt x+4}{\sqrt x}$ là rút gọn sai tử $x+4\sqrt x+4$.`));
chk('kha7', [1, 4, 9, 7.3].every((x) => near(Math.sqrt(x) / (Math.sqrt(x) + 2) + (4 * Math.sqrt(x) + 4) / (x + 2 * Math.sqrt(x)), (Math.sqrt(x) + 2) / Math.sqrt(x))));
T2.push(mc(R`Với $a<0$, biểu thức $\sqrt{4a^2}$ bằng`,
  '$-2a$', ['$2a$', '$4a$', '$-4a$'], 1,
  R`$\sqrt{4a^2}=\sqrt{(2a)^2}=|2a|$. Vì $a<0$ nên $|2a|=-2a$. Phương án $2a$ là quên dấu giá trị tuyệt đối (khi $a<0$ thì $2a<0$, không thể là căn bậc hai số học); phương án $4a$, $-4a$ là quên khai căn hệ số $4$.`));
T2.push(mc(R`Một người thợ treo một chiếc gương tròn bán kính $OA=25$ cm vào đinh $M$ bằng hai đoạn dây $MA$, $MB$ bằng nhau, mỗi đoạn dây tiếp xúc với viền gương tại $A$ và $B$. Góc giữa dây $MA$ và phương thẳng đứng $MO$ là $\widehat{AMO}=30^\circ$ (hình bên). Chiều dài mỗi đoạn dây (làm tròn đến hàng đơn vị) là`,
  '$43$ cm', ['$50$ cm', '$29$ cm', '$14$ cm'], 0,
  R`$MA$ là tiếp tuyến nên $OA\perp MA$, tam giác $OAM$ vuông tại $A$: $\tan\widehat{AMO}=\dfrac{OA}{MA}\Rightarrow MA=\dfrac{25}{\tan30^\circ}=25\sqrt3\approx43$ (cm). Phương án $50$ cm là độ dài $OM$; $29$ cm là $\dfrac{25}{\cos30^\circ}$; $14$ cm là $25\tan30^\circ$.`,
  img('kha', 9)));
chk('kha9', Math.round(25 / Math.tan(rad(30))) === 43 && Math.round(25 / Math.cos(rad(30))) === 29 && Math.round(25 * Math.tan(rad(30))) === 14);
T2.push(mc(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=5$ cm, $AC=12$ cm, đường cao $AH$. Độ dài $AH$ là`,
  R`$\dfrac{60}{13}$ cm`, [R`$\dfrac{13}{2}$ cm`, R`$\dfrac{30}{13}$ cm`, R`$\dfrac{144}{13}$ cm`], 3,
  R`$BC=\sqrt{5^2+12^2}=13$ cm. Từ $AH\cdot BC=AB\cdot AC$ (cùng bằng hai lần diện tích) suy ra $AH=\dfrac{5\cdot12}{13}=\dfrac{60}{13}$ cm. Phương án $\dfrac{13}{2}$ là độ dài đường trung tuyến $AM$; $\dfrac{144}{13}$ là độ dài $CH$; $\dfrac{30}{13}$ là chia đôi tích $AB\cdot AC$ (nhầm với diện tích).`));
chk('kha10', near(Math.hypot(5, 12), 13));
T2.push(mc(R`Cho đường tròn $(O;10\text{ cm})$ và dây $AB=16$ cm. Khoảng cách từ tâm $O$ đến dây $AB$ là`,
  '$6$ cm', ['$8$ cm', '$2$ cm', R`$\sqrt{156}$ cm`], 1,
  R`Gọi $H$ là trung điểm của $AB$ thì $OH\perp AB$ và $AH=8$ cm. Tam giác $OHA$ vuông tại $H$: $OH=\sqrt{10^2-8^2}=6$ cm. Phương án $8$ cm là độ dài $AH$; phương án $2$ cm là lấy $10-8$; phương án $\sqrt{156}$ cm là dùng cả dây thay cho nửa dây: $\sqrt{16^2-10^2}$.`));
chk('kha11', near(Math.sqrt(100 - 64), 6));
T2.push(mc(R`Diện tích hình quạt tròn bán kính $8$ cm, ứng với cung $90^\circ$ là`,
  R`$16\pi$ cm²`, [R`$4\pi$ cm²`, R`$64\pi$ cm²`, R`$32\pi$ cm²`], 2,
  R`$S=\dfrac{\pi R^2n}{360}=\dfrac{\pi\cdot64\cdot90}{360}=16\pi$ (cm²). Phương án $4\pi$ là độ dài cung ($\dfrac{\pi Rn}{180}$); $64\pi$ là diện tích cả hình tròn; $32\pi$ là diện tích nửa hình tròn.`));
chk('kha12', near(Math.PI * 64 * 90 / 360, 16 * Math.PI));

T2.push(tf(R`Cho hai biểu thức $A=\dfrac{\sqrt x+2}{\sqrt x-3}$ và $B=\dfrac{\sqrt x+2}{\sqrt x}$ với $x>0$, $x\neq9$. Đặt $P=A:B$.`,
  [R`Khi $x=25$ thì $A=\dfrac72$.`, R`$P=\dfrac{\sqrt x}{\sqrt x-3}$.`, R`$2P>1$ khi và chỉ khi $x>9$.`, R`Số nguyên $x$ nhỏ nhất để $2P>1$ là $x=9$.`],
  [true, true, true, false],
  R`a) Đúng: $A=\dfrac{5+2}{5-3}=\dfrac72$. b) Đúng: $P=\dfrac{\sqrt x+2}{\sqrt x-3}\cdot\dfrac{\sqrt x}{\sqrt x+2}=\dfrac{\sqrt x}{\sqrt x-3}$. c) Đúng: $2P-1=\dfrac{2\sqrt x-\left(\sqrt x-3\right)}{\sqrt x-3}=\dfrac{\sqrt x+3}{\sqrt x-3}$; tử dương nên $2P>1\Leftrightarrow\sqrt x>3\Leftrightarrow x>9$. d) Sai: $x=9$ bị loại (điều kiện $x\neq9$ và cần $x>9$), số nguyên nhỏ nhất là $x=10$.`,
  { verify: '(()=>{const A=x=>(Math.sqrt(x)+2)/(Math.sqrt(x)-3),B=x=>(Math.sqrt(x)+2)/Math.sqrt(x),P=x=>A(x)/B(x);let b=true,c=true;for(let i=1;i<=30000;i++){const x=i/100;if(x===9)continue;if(Math.abs(P(x)-Math.sqrt(x)/(Math.sqrt(x)-3))>1e-7)b=false;if((2*P(x)>1)!==(x>9))c=false}let m=null;for(let x=1;x<=100&&m===null;x++){if(x!==9&&2*P(x)>1)m=x}return [Math.abs(A(25)-3.5)<1e-12, b, c, m===9]})()' }));
T2.push(tf(R`Một tổ chức từ thiện thuê $20$ chiếc xe để chở hàng cứu trợ, gồm hai loại: xe tải lớn chở tối đa $7$ tấn và xe bán tải chở tối đa $3$ tấn mỗi xe. Các xe đều chở tối đa khối lượng cho phép và sau một chuyến chở được $112$ tấn hàng. Gọi $x$, $y$ lần lượt là số xe tải lớn và số xe bán tải.`,
  [R`$x$, $y$ thỏa mãn hệ $\begin{cases}x+y=20\\7x+3y=112\end{cases}$.`, R`Tổ chức đã thuê $13$ xe tải lớn.`, R`Số xe bán tải ít hơn số xe tải lớn $5$ chiếc.`, R`Các xe tải lớn chở được hơn $80\%$ tổng khối lượng hàng.`],
  [true, true, false, true],
  R`a) Đúng: tổng số xe $20$, tổng khối lượng $112$ tấn. b) Đúng: thế $y=20-x$: $7x+60-3x=112\Leftrightarrow4x=52\Leftrightarrow x=13$. c) Sai: $y=7$, ít hơn $13-7=6$ chiếc. d) Đúng: xe tải lớn chở $13\cdot7=91$ tấn, $\dfrac{91}{112}=81{,}25\%>80\%$.`,
  { verify: '(()=>{for(let x=0;x<=20;x++){const y=20-x;if(7*x+3*y===112)return [true, x===13, x-y===5, 7*x/112>0.8]}})()' }));
T2.push(tf(R`Từ điểm $A$ nằm ngoài đường tròn $(O;3\text{ cm})$ với $OA=6$ cm, kẻ hai tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm); $E$ là giao điểm của $OA$ và $BC$ (hình bên).`,
  [R`$\widehat{OAB}=30^\circ$.`, R`Tam giác $ABC$ là tam giác đều.`, R`$BC=6$ cm.`, R`Diện tích tứ giác $ABOC$ bằng $9\sqrt3$ cm².`],
  [true, true, false, true],
  R`a) Đúng: tam giác $OBA$ vuông tại $B$ có $\sin\widehat{OAB}=\dfrac{OB}{OA}=\dfrac36=\dfrac12$ nên $\widehat{OAB}=30^\circ$. b) Đúng: $AO$ là tia phân giác của $\widehat{BAC}$ nên $\widehat{BAC}=60^\circ$; lại có $AB=AC$ nên tam giác $ABC$ đều. c) Sai: $AB=\sqrt{36-9}=3\sqrt3$ cm, nên $BC=AB=3\sqrt3\approx5{,}2$ cm. d) Đúng: $S_{ABOC}=2S_{OBA}=2\cdot\dfrac12\cdot3\cdot3\sqrt3=9\sqrt3$ cm².`,
  { verify: `(()=>{${V}const O=[0,0],A=[6,0],t=Math.acos(3/6),B=[3*Math.cos(t),3*Math.sin(t)],C=[B[0],-B[1]];const ang=Math.acos(dot(sub(O,A),sub(B,A))/len(sub(O,A))/len(sub(B,A)))*180/Math.PI;const S=Math.abs(sub(B,A)[0]*sub(C,A)[1]-sub(B,A)[1]*sub(C,A)[0])/2+Math.abs(B[0]*C[1]-B[1]*C[0])/2;return [Math.abs(ang-30)<1e-9, near(len(sub(B,A)),len(sub(C,B)))&&near(len(sub(C,A)),len(sub(C,B))), near(len(sub(C,B)),6), near(S,9*Math.sqrt(3))]})()`, ...img('kha', 15) }));
T2.push(tf(R`Trong một xưởng có hai máy sản xuất cốc giấy. Mỗi giờ máy thứ nhất làm được nhiều hơn máy thứ hai $100$ chiếc. Nếu máy thứ nhất làm trong $3$ giờ và máy thứ hai làm trong $4$ giờ thì cả hai máy làm được $1700$ chiếc. Gọi $x$, $y$ lần lượt là số cốc mỗi giờ máy thứ nhất, máy thứ hai làm được.`,
  [R`$x$, $y$ thỏa mãn hệ $\begin{cases}x-y=100\\3x+4y=1700\end{cases}$.`, R`Mỗi giờ máy thứ hai làm được $200$ chiếc cốc.`, R`Nếu hai máy cùng làm trong $4$ giờ thì được $2000$ chiếc cốc.`, R`Để làm $3000$ chiếc cốc, máy thứ nhất làm một mình mất ít hơn $9$ giờ.`],
  [true, true, true, false],
  R`a) Đúng theo đề bài. b) Đúng: thế $x=y+100$: $3y+300+4y=1700\Leftrightarrow7y=1400\Leftrightarrow y=200$, nên $x=300$. c) Đúng: mỗi giờ hai máy làm $500$ chiếc, $4$ giờ được $2000$ chiếc. d) Sai: máy thứ nhất cần $\dfrac{3000}{300}=10$ giờ.`,
  { verify: '(()=>{for(let y=0;y<=1000;y++){const x=y+100;if(3*x+4*y===1700)return [true, y===200, 4*(x+y)===2000, 3000/x<9]}})()' }));

T2.push(sa(R`Tính tích các nghiệm của phương trình $(2x-1)^2=(x+2)^2$.`, ['-1'],
  R`$(2x-1)^2-(x+2)^2=0\Leftrightarrow(2x-1-x-2)(2x-1+x+2)=0\Leftrightarrow(x-3)(3x+1)=0\Leftrightarrow x=3$ hoặc $x=-\dfrac13$. Tích các nghiệm là $3\cdot\left(-\dfrac13\right)=-1$.`,
  { verify: '(()=>{let p=1;for(let k=-3000;k<=3000;k++){const x=k/3;if(Math.abs((2*x-1)**2-(x+2)**2)<1e-9)p*=x}return Math.round(p*1e9)/1e9})()' }));
T2.push(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}2(x-1)+3(y+1)=10\\3(x-1)-(y+1)=4\end{cases}$. Tính $x+y$.`, ['4'],
  R`Đặt $u=x-1$, $v=y+1$: $\begin{cases}2u+3v=10\\3u-v=4\end{cases}$. Từ phương trình thứ hai $v=3u-4$, thế vào: $2u+9u-12=10\Leftrightarrow u=2$, $v=2$. Suy ra $x=3$, $y=1$, $x+y=4$.`,
  { verify: '(()=>{for(let x=-30;x<=30;x++)for(let y=-30;y<=30;y++)if(2*(x-1)+3*(y+1)===10&&3*(x-1)-(y+1)===4)return x+y})()' }));
T2.push(sa(R`Tính giá trị của biểu thức $M=\dfrac{5-\sqrt5}{\sqrt5-1}-\sqrt{\left(2-\sqrt5\right)^2}$.`, ['2'],
  R`$5-\sqrt5=\sqrt5\left(\sqrt5-1\right)$ nên $\dfrac{5-\sqrt5}{\sqrt5-1}=\sqrt5$. Vì $2<\sqrt5$ nên $\sqrt{\left(2-\sqrt5\right)^2}=\sqrt5-2$. Vậy $M=\sqrt5-\left(\sqrt5-2\right)=2$.`,
  { verify: 'Math.round(((5-Math.sqrt(5))/(Math.sqrt(5)-1)-Math.abs(2-Math.sqrt(5)))*1e9)/1e9' }));
T2.push(sa(R`Giá cước một hãng taxi: $12$ nghìn đồng cho km đầu tiên, $15$ nghìn đồng cho mỗi km tiếp theo. Với $200$ nghìn đồng, một hành khách đi được tối đa bao nhiêu km (số km là số tự nhiên)?`, ['13'],
  R`Gọi $n$ là số km ($n\ge1$). Số tiền phải trả: $12+15(n-1)$ nghìn đồng. Điều kiện: $12+15(n-1)\le200\Leftrightarrow15(n-1)\le188\Leftrightarrow n-1\le12{,}53\ldots$ Vì $n$ là số tự nhiên nên $n-1\le12$, tức $n\le13$. Hành khách đi được tối đa $13$ km.`,
  { verify: '(()=>{let n=1;while(12+15*n<=200)n++;return n})()' }));
T2.push(sa(R`Một cột cờ cao $12$ m dựng thẳng đứng trên mặt đất phẳng có bóng dài $7$ m (hình bên). Tính góc $\alpha$ tạo bởi tia nắng mặt trời với mặt đất (đơn vị: độ, làm tròn đến hàng đơn vị).`, ['60'],
  R`Tam giác vuông tạo bởi cột cờ, bóng và tia nắng: $\tan\alpha=\dfrac{12}{7}\approx1{,}714$, suy ra $\alpha\approx59{,}74^\circ\approx60^\circ$.`,
  { verify: 'Math.round(Math.atan(12/7)*180/Math.PI)', ...img('kha', 21) }));
T2.push(sa(R`Từ điểm $A$ nằm ngoài đường tròn $(O;6\text{ cm})$ kẻ hai tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm) sao cho $\widehat{BAC}=60^\circ$. Tính độ dài cung nhỏ $BC$ (đơn vị: cm, làm tròn đến hàng phần mười).`, ['12,6', '12.6'],
  R`Tứ giác $ABOC$ có $\widehat{ABO}=\widehat{ACO}=90^\circ$ nên $\widehat{BOC}=360^\circ-90^\circ-90^\circ-60^\circ=120^\circ$. Cung nhỏ $BC$ có số đo $120^\circ$, độ dài $l=\dfrac{\pi\cdot6\cdot120}{180}=4\pi\approx12{,}6$ (cm).`,
  { verify: r1('Math.PI*6*(360-90-90-60)/180') }));

// =====================================================================
// MỨC ĐỘ 3 — Đề 6
// =====================================================================
const T3 = [];
T3.push(mc(R`Giá trị của $m$ để hệ phương trình $\begin{cases}x+my=2\\mx+4y=4\end{cases}$ có vô số nghiệm là`,
  '$m=2$', ['$m=-2$', R`$m=\pm2$`, '$m=4$'], 0,
  R`Từ phương trình thứ nhất $x=2-my$; thế vào phương trình thứ hai: $m(2-my)+4y=4\Leftrightarrow\left(4-m^2\right)y=4-2m$. Hệ có vô số nghiệm $\Leftrightarrow4-m^2=0$ và $4-2m=0\Leftrightarrow m=2$. Với $m=-2$ ta có $0y=8$, hệ vô nghiệm; phương án $m=\pm2$ là quên loại trường hợp này.`));
chk('gioi1', (() => { const sol = (m) => { let c = 0; for (let y = -50; y <= 50; y += 0.5) { const x = 2 - m * y; if (near(m * x + 4 * y, 4)) c++; } return c; }; return sol(2) > 100 && sol(-2) === 0; })());
T3.push(mc(R`Số nghiệm của phương trình $\dfrac{x}{x-2}-\dfrac{x+2}{x}=\dfrac{8}{x^2-2x}$ là`,
  '$0$', ['$1$', '$2$', 'vô số'], 2,
  R`Điều kiện $x\neq0$, $x\neq2$; mẫu chung $x(x-2)=x^2-2x$. Khử mẫu: $x^2-(x+2)(x-2)=8\Leftrightarrow x^2-x^2+4=8\Leftrightarrow4=8$, vô lí. Phương trình vô nghiệm (có $0$ nghiệm). Phương án "vô số" là khai triển sai $(x+2)(x-2)=x^2-8$ dẫn đến $8=8$.`));
chk('gioi2', (() => { for (let i = -5000; i <= 5000; i++) { const x = i / 100; if (x === 0 || x === 2) continue; if (near(x / (x - 2) - (x + 2) / x, 8 / (x * x - 2 * x), 1e-9)) return false; } return true; })());
T3.push(mc(R`Có bao nhiêu số nguyên dương $x$ thỏa mãn bất phương trình $\dfrac{x-3}{2}-\dfrac{2x-1}{3}\ge\dfrac{x}{4}-2$?`,
  '$2$', ['$3$', '$1$', '$0$'], 1,
  R`Nhân hai vế với $12>0$: $6(x-3)-4(2x-1)\ge3x-24\Leftrightarrow-2x-14\ge3x-24\Leftrightarrow10\ge5x\Leftrightarrow x\le2$. Các số nguyên dương thỏa mãn là $1$; $2$: có $2$ số. Phương án $3$ là tính cả $x=0$ (không phải số nguyên dương).`,
  { verify: '(()=>{let c=0;for(let x=1;x<=100;x++)if((x-3)/2-(2*x-1)/3>=x/4-2-1e-12)c++;return c})()' }));
T3.push(mc(R`Với $x>0$, giá trị nhỏ nhất của biểu thức $x+\dfrac4x$ là`,
  '$4$', ['$2$', '$5$', '$0$'], 3,
  R`$x+\dfrac4x-4=\dfrac{x^2-4x+4}{x}=\dfrac{(x-2)^2}{x}\ge0$ với $x>0$, nên $x+\dfrac4x\ge4$; dấu bằng khi $x=2$. Giá trị nhỏ nhất là $4$. Phương án $2$ là giá trị của $x$ tại đó biểu thức nhỏ nhất; $5$ là giá trị tại $x=1$, chưa phải nhỏ nhất.`,
  { verify: '(()=>{let m=Infinity;for(let i=1;i<=100000;i++){const x=i/1000;m=Math.min(m,x+4/x)}return Math.round(m*1e6)/1e6})()' }));
T3.push(mc(R`Giá trị của biểu thức $\sqrt{7+4\sqrt3}-\sqrt{7-4\sqrt3}$ là`,
  R`$2\sqrt3$`, ['$4$', '$2$', '$0$'], 0,
  R`$7\pm4\sqrt3=4\pm2\cdot2\cdot\sqrt3+3=\left(2\pm\sqrt3\right)^2$. Vì $2>\sqrt3$ nên biểu thức bằng $\left(2+\sqrt3\right)-\left(2-\sqrt3\right)=2\sqrt3$. Phương án $4$ là cộng hai căn; phương án $0$ là cho rằng hai căn bằng nhau.`));
chk('gioi5', near(Math.sqrt(7 + 4 * Math.sqrt(3)) - Math.sqrt(7 - 4 * Math.sqrt(3)), 2 * Math.sqrt(3)));
T3.push(mc(R`Cho $A=\dfrac{\sqrt x+7}{\sqrt x}$ và $B=\dfrac{1}{\sqrt x+2}-\dfrac{\sqrt x}{\sqrt x-2}-\dfrac{2x-\sqrt x+2}{4-x}$ với $x>0$, $x\neq4$. Biết $B=\dfrac{\sqrt x}{\sqrt x+2}$. Giá trị của $x$ để $P=A\cdot B=\dfrac53$ là`,
  R`$x=\dfrac{121}{4}$`, [R`$x=\dfrac{11}{2}$`, '$x=25$', R`$x=\dfrac{121}{16}$`], 1,
  R`$P=\dfrac{\sqrt x+7}{\sqrt x}\cdot\dfrac{\sqrt x}{\sqrt x+2}=\dfrac{\sqrt x+7}{\sqrt x+2}$. $P=\dfrac53\Leftrightarrow3\sqrt x+21=5\sqrt x+10\Leftrightarrow2\sqrt x=11\Leftrightarrow\sqrt x=\dfrac{11}{2}\Leftrightarrow x=\dfrac{121}{4}$ (thỏa mãn). Phương án $\dfrac{11}{2}$ là quên bình phương: đó mới là giá trị của $\sqrt x$.`));
chk('gioi6', (() => { const B = (x) => 1 / (Math.sqrt(x) + 2) - Math.sqrt(x) / (Math.sqrt(x) - 2) - (2 * x - Math.sqrt(x) + 2) / (4 - x); const okB = [1, 9, 2.5, 30].every((x) => near(B(x), Math.sqrt(x) / (Math.sqrt(x) + 2))); const x = 121 / 4; return okB && near((Math.sqrt(x) + 7) / Math.sqrt(x) * B(x), 5 / 3); })());
T3.push(mc(R`Cho biểu thức $A=\dfrac{\sqrt x+1}{\sqrt x-3}$ với $x\ge0$, $x\neq9$. Có bao nhiêu số nguyên $x$ để $A$ nhận giá trị nguyên?`,
  '$5$', ['$6$', '$4$', '$3$'], 3,
  R`$A=1+\dfrac{4}{\sqrt x-3}$. Nếu $x$ nguyên mà $\sqrt x$ vô tỉ thì $A$ vô tỉ, nên $\sqrt x$ phải là số tự nhiên và $\sqrt x-3$ là ước của $4$, với $\sqrt x\ge0$: $\sqrt x-3\in\{-2;-1;1;2;4\}$ (loại $-4$ vì khi đó $\sqrt x=-1<0$). Suy ra $\sqrt x\in\{1;2;4;5;7\}$, $x\in\{1;4;16;25;49\}$: có $5$ giá trị. Phương án $6$ là quên loại $\sqrt x-3=-4$.`,
  { verify: '(()=>{let c=0;for(let x=0;x<=100000;x++){if(x===9)continue;const v=(Math.sqrt(x)+1)/(Math.sqrt(x)-3);if(Math.abs(v-Math.round(v))<1e-9)c++}return c})()' }));
T3.push(mc(R`Cho góc nhọn $\alpha$ có $\tan\alpha=2$. Giá trị của biểu thức $\dfrac{\sin\alpha+\cos\alpha}{\sin\alpha-\cos\alpha}$ là`,
  '$3$', ['$-3$', R`$\dfrac13$`, '$2$'], 2,
  R`Chia cả tử và mẫu cho $\cos\alpha>0$: biểu thức bằng $\dfrac{\tan\alpha+1}{\tan\alpha-1}=\dfrac{2+1}{2-1}=3$. Phương án $\dfrac13$ là viết ngược tử và mẫu; phương án $-3$ là đổi dấu mẫu thành $1-\tan\alpha$.`,
  { verify: '(()=>{const a=Math.atan(2);return Math.round((Math.sin(a)+Math.cos(a))/(Math.sin(a)-Math.cos(a))*1e9)/1e9})()' }));
T3.push(mc(R`Một tàu ngầm lặn xuống theo đường thẳng tạo với mặt nước góc $21^\circ$. Sau khi đi được $250$ m theo đường thẳng đó, tàu ở độ sâu bao nhiêu mét so với mặt nước (làm tròn đến hàng phần mười)?`,
  R`$89{,}6$`, [R`$233{,}4$`, R`$96{,}0$`, R`$209{,}2$`], 0,
  R`Quãng đường $250$ m là cạnh huyền, độ sâu là cạnh đối diện góc $21^\circ$: $h=250\sin21^\circ\approx89{,}6$ (m). Phương án $233{,}4$ là dùng nhầm $\cos$; $96{,}0$ là dùng nhầm $\tan$ (coi $250$ m là khoảng cách theo phương ngang); $209{,}2$ là bấm máy tính ở chế độ radian thay cho độ.`,
  { verify: r1('250*Math.sin(21*Math.PI/180)') }));
chk('gioi9', Math.round(250 * Math.cos(rad(21)) * 10) / 10 === 233.4 && Math.round(250 * Math.tan(rad(21)) * 10) / 10 === 96 && Math.round(250 * Math.sin(21) * 10) / 10 === 209.2);
T3.push(mc(R`Cho đường tròn $(O;5\text{ cm})$ và đường thẳng $d$ cách tâm $O$ một khoảng $4$ cm. Đường thẳng $d$ cắt đường tròn tại hai điểm $A$, $B$. Độ dài đoạn $AB$ (đơn vị: cm) là`,
  '$6$', ['$3$', '$9$', '$8$'], 1,
  R`Gọi $H$ là chân đường vuông góc từ $O$ đến $d$ thì $H$ là trung điểm của $AB$ và $OH=4$. Tam giác $OHA$ vuông tại $H$: $AH=\sqrt{25-16}=3$, nên $AB=2AH=6$ cm. Phương án $3$ là quên nhân đôi; phương án $9$ là lấy $25-16$ mà quên khai căn.`,
  { verify: '2*Math.sqrt(25-16)' }));
T3.push(mc(R`Hai đường tròn $(O;9\text{ cm})$ và $(O';4\text{ cm})$ tiếp xúc ngoài. Đường thẳng $BC$ là tiếp tuyến chung ngoài của hai đường tròn ($B\in(O)$, $C\in(O')$). Độ dài đoạn $BC$ (đơn vị: cm) là`,
  '$12$', ['$13$', '$5$', '$6$'], 2,
  R`Hai đường tròn tiếp xúc ngoài nên $OO'=9+4=13$. $OB\perp BC$, $O'C\perp BC$ nên $OBCO'$ là hình thang vuông. Kẻ $O'K\perp OB$ ($K\in OB$) thì $O'K=BC$, $OK=9-4=5$. Do đó $BC=\sqrt{13^2-5^2}=12$ cm. Phương án $13$ là độ dài $OO'$; phương án $5$ là hiệu hai bán kính; phương án $6$ là $\sqrt{9\cdot4}$ (thiếu hệ số $2$ trong $BC=2\sqrt{Rr}$).`,
  { verify: 'Math.sqrt(13**2-(9-4)**2)' }));
T3.push(mc(R`Từ điểm $A$ nằm ngoài đường tròn $(O;3\text{ cm})$ với $OA=5$ cm, kẻ hai tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm). Gọi $E$ là giao điểm của $OA$ và $BC$. Độ dài $AE$ (đơn vị: cm) là`,
  R`$3{,}2$`, [R`$1{,}8$`, R`$2{,}4$`, '$4$'], 3,
  R`$AB=\sqrt{25-9}=4$. $OA$ là đường trung trực của $BC$ nên $BE\perp OA$. Tam giác $OBA$ vuông tại $B$ có đường cao $BE$: $AB^2=AE\cdot AO\Rightarrow AE=\dfrac{16}{5}=3{,}2$ cm. Phương án $1{,}8$ là $OE=\dfrac{OB^2}{OA}$; phương án $2{,}4$ là $BE$; phương án $4$ là $AB$.`,
  { verify: '(25-9)/5' }));

T3.push(tf(R`Bác An gửi tiết kiệm tổng cộng $500$ triệu đồng vào hai ngân hàng: ngân hàng I lãi suất $6\%$/năm, ngân hàng II lãi suất $7\%$/năm. Sau một năm, tổng tiền lãi bác nhận được là $32$ triệu đồng.`,
  [R`Bác An gửi vào ngân hàng I $300$ triệu đồng.`, R`Tiền lãi từ ngân hàng II là $14$ triệu đồng.`, R`Nếu đổi lãi suất của hai ngân hàng cho nhau (số tiền gửi giữ nguyên) thì tổng tiền lãi sau một năm tăng thêm $2$ triệu đồng.`, R`Nếu vẫn gửi tổng $500$ triệu đồng với hai lãi suất trên và muốn tổng lãi sau một năm ít nhất $33{,}5$ triệu đồng thì số tiền gửi ngân hàng II phải ít nhất $350$ triệu đồng.`],
  [true, true, false, true],
  R`Gọi $x$, $y$ (triệu đồng) là số tiền gửi ngân hàng I, II: $\begin{cases}x+y=500\\0{,}06x+0{,}07y=32\end{cases}$. Thế $x=500-y$: $30+0{,}01y=32\Leftrightarrow y=200$, $x=300$. a) Đúng. b) Đúng: $0{,}07\cdot200=14$. c) Sai: lãi mới $0{,}07\cdot300+0{,}06\cdot200=21+12=33$, chỉ tăng $1$ triệu đồng. d) Đúng: $0{,}06(500-y)+0{,}07y\ge33{,}5\Leftrightarrow30+0{,}01y\ge33{,}5\Leftrightarrow y\ge350$.`,
  { verify: '(()=>{for(let y=0;y<=500;y++){const x=500-y;if(Math.abs(0.06*x+0.07*y-32)<1e-9){let ymin=null;for(let t=0;t<=500&&ymin===null;t++)if(0.06*(500-t)+0.07*t>=33.5-1e-9)ymin=t;return [x===300, Math.abs(0.07*y-14)<1e-9, Math.abs(0.07*x+0.06*y-32-2)<1e-9, ymin===350]}}})()' }));
T3.push(tf(R`Từ điểm $A$ nằm ngoài đường tròn $(O;3\text{ cm})$ với $OA=5$ cm, kẻ hai tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm); $E$ là giao điểm của $OA$ và $BC$. Vẽ đường kính $CD$ của đường tròn $(O)$; đoạn thẳng $AD$ cắt đường tròn tại điểm thứ hai $M$ (hình bên).`,
  [R`$OA$ là đường trung trực của đoạn thẳng $BC$.`, R`Tam giác $CMD$ vuông tại $M$.`, R`$AM\cdot AD=OE\cdot OA$.`, R`$AM\approx2{,}22$ cm (làm tròn đến hàng phần trăm).`],
  [true, true, false, true],
  R`a) Đúng: $AB=AC$ và $OB=OC$ nên $A$, $O$ cùng thuộc đường trung trực của $BC$. b) Đúng: tam giác $CMD$ có trung tuyến $MO=OC=OD=\dfrac{CD}{2}$ nên vuông tại $M$. c) Sai: tam giác $ACD$ vuông tại $C$ ($AC\perp CD$) có đường cao $CM$ nên $AM\cdot AD=AC^2$; tam giác $ACO$ vuông tại $C$ có đường cao $CE$ nên $AC^2=AE\cdot AO$. Vậy $AM\cdot AD=AE\cdot AO=16$, còn $OE\cdot OA=OC^2=9$. d) Đúng: $AC=4$, $CD=6$, $AD=\sqrt{16+36}=\sqrt{52}$, $AM=\dfrac{AC^2}{AD}=\dfrac{16}{\sqrt{52}}\approx2{,}22$ cm.`,
  { verify: `(()=>{${V}const O=[0,0],A=[5,0],t=Math.acos(3/5),B=[3*Math.cos(t),3*Math.sin(t)],C=[B[0],-B[1]],D=[-C[0],-C[1]],E=[B[0],0];const u=sub(D,A),qa=dot(u,u),qb=2*dot(u,A),qc=dot(A,A)-9,s=(-qb-Math.sqrt(qb*qb-4*qa*qc))/(2*qa),M=add(A,mul(s,u));return [near(len(sub(B,A)),len(sub(C,A)))&&near(dot(sub(A,O),sub(C,B)),0), near(dot(sub(C,M),sub(D,M)),0), near(len(sub(M,A))*len(sub(D,A)),len(sub(E,O))*len(sub(A,O))), Math.round(len(sub(M,A))*100)/100===2.22]})()`, ...img('gioi', 14) }));
T3.push(tf(R`Một công ty nhận đơn hàng sản xuất $9000$ quả bóng tennis. Mỗi máy sản xuất được $40$ quả bóng trong một giờ; chi phí lắp đặt là $180$ nghìn đồng cho một máy. Khi đã lắp đặt, các máy chạy hoàn toàn tự động dưới sự giám sát của một người, tiền công giám sát là $320$ nghìn đồng một giờ. Gọi $n$ là số máy được dùng (các máy chạy cùng lúc).`,
  [R`Nếu dùng $10$ máy thì thời gian sản xuất là $22{,}5$ giờ.`, R`Nếu dùng $10$ máy thì tổng chi phí (lắp đặt và giám sát) là $9$ triệu đồng.`, R`Tổng chi phí nhỏ nhất khi công ty dùng $20$ máy.`, R`Tổng chi phí nhỏ nhất là $7$ triệu đồng.`],
  [true, true, true, false],
  R`Thời gian sản xuất với $n$ máy: $\dfrac{9000}{40n}=\dfrac{225}{n}$ giờ. Tổng chi phí (nghìn đồng): $C=180n+320\cdot\dfrac{225}{n}=180n+\dfrac{72000}{n}$. a) Đúng: $\dfrac{225}{10}=22{,}5$ giờ. b) Đúng: $C=1800+7200=9000$ nghìn đồng. c) Đúng: $C-7200=\dfrac{180n^2-7200n+72000}{n}=\dfrac{180(n-20)^2}{n}\ge0$, dấu bằng khi $n=20$. d) Sai: chi phí nhỏ nhất là $C=3600+3600=7200$ nghìn đồng $=7{,}2$ triệu đồng.`,
  { verify: '(()=>{const C=n=>180*n+320*9000/(40*n);let bn=1;for(let n=1;n<=1000;n++)if(C(n)<C(bn))bn=n;return [9000/(40*10)===22.5, Math.abs(C(10)-9000)<1e-9, bn===20, Math.abs(C(bn)-7000)<1e-9]})()' }));
T3.push(tf(R`Người ta giăng lưới để nuôi cá ở một góc hồ hình chữ nhật. Lưới được giăng theo một đường thẳng từ điểm $P$ trên bờ ngang đến điểm $Q$ trên bờ dọc và phải đi qua cọc $A$ đã cắm sẵn; cọc $A$ cách bờ ngang $5$ m và cách bờ dọc $12$ m. Gọi $O$ là góc hồ, $OP=p$ (m), $OQ=q$ (m); phần nuôi cá là tam giác $OPQ$ (hình bên).`,
  [R`Nếu $p=24$ thì $q=10$.`, R`Nếu $p=24$ thì diện tích phần nuôi cá là $120$ m².`, R`Nếu $p=20$ thì diện tích phần nuôi cá nhỏ hơn $120$ m².`, R`Diện tích nhỏ nhất của phần nuôi cá là $120$ m².`],
  [true, true, false, true],
  R`Chia tam giác $OPQ$ thành hai tam giác $OAP$ (đường cao $5$) và $OAQ$ (đường cao $12$): $\dfrac{5p}{2}+\dfrac{12q}{2}=\dfrac{pq}{2}$, tức $\dfrac{12}{p}+\dfrac{5}{q}=1$. a) Đúng: $\dfrac{12}{24}=\dfrac12\Rightarrow\dfrac5q=\dfrac12\Rightarrow q=10$. b) Đúng: $S=\dfrac{24\cdot10}{2}=120$ m². c) Sai: $\dfrac5q=1-\dfrac{12}{20}=\dfrac25\Rightarrow q=12{,}5$, $S=\dfrac{20\cdot12{,}5}{2}=125>120$. d) Đúng: với $a,b\ge0$ có $a+b\ge2\sqrt{ab}$ (vì $\left(\sqrt a-\sqrt b\right)^2\ge0$), nên $1=\dfrac{12}{p}+\dfrac5q\ge2\sqrt{\dfrac{60}{pq}}$, suy ra $pq\ge240$, $S=\dfrac{pq}{2}\ge120$; dấu bằng khi $\dfrac{12}{p}=\dfrac5q=\dfrac12$, tức $p=24$, $q=10$.`,
  { verify: '(()=>{const q=p=>5/(1-12/p),S=p=>p*q(p)/2;let m=Infinity;for(let i=12001;i<=200000;i++){m=Math.min(m,S(i/1000))}return [Math.abs(q(24)-10)<1e-9, Math.abs(S(24)-120)<1e-9, S(20)<120, Math.abs(m-120)<1e-6]})()', ...img('gioi', 16) }));

T3.push(sa(R`Từ một miếng bìa có dạng nửa hình tròn tâm $O$, bán kính $10$ cm, bạn An cắt một hình chữ nhật $ABCD$ có hai đỉnh $B$, $C$ nằm trên đường kính, hai đỉnh $A$, $D$ nằm trên nửa đường tròn (hình bên). Tính độ dài $AB$ (đơn vị: cm, làm tròn đến hàng phần trăm) để diện tích hình chữ nhật lớn nhất.`, ['7,07', '7.07'],
  R`Do tính đối xứng, $O$ là trung điểm của $BC$. Đặt $AB=h$, $OB=b$ thì $h^2+b^2=OA^2=100$ và diện tích $S=BC\cdot AB=2bh$. Vì $(b-h)^2\ge0$ nên $2bh\le b^2+h^2=100$; dấu bằng khi $b=h$, tức $h^2=50$, $h=5\sqrt2\approx7{,}07$ cm. Khi đó diện tích lớn nhất là $100$ cm².`,
  { verify: '(()=>{let bh=0,bS=-1;for(let i=0;i<=1000000;i++){const h=i/100000,S=2*h*Math.sqrt(Math.max(0,100-h*h));if(S>bS){bS=S;bh=h}}return Math.round(bh*100)/100})()', ...img('gioi', 17) }));
T3.push(sa(R`Tính tổng các nghiệm của phương trình $2x^3+x^2-8x-4=0$.`, ['-0,5', '-0.5'],
  R`Nhóm hạng tử: $x^2(2x+1)-4(2x+1)=(2x+1)\left(x^2-4\right)=(2x+1)(x-2)(x+2)=0$. Các nghiệm là $-\dfrac12$; $2$; $-2$. Tổng bằng $-\dfrac12+2-2=-0{,}5$.`,
  { verify: '(()=>{let s=0;for(let k=-2000;k<=2000;k++){const x=k/2;if(Math.abs(2*x**3+x*x-8*x-4)<1e-9)s+=x}return s})()' }));
T3.push(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}\dfrac{2}{x-1}+\dfrac{3}{y+2}=2\\[4pt]\dfrac{4}{x-1}-\dfrac{3}{y+2}=1\end{cases}$. Tính $x\cdot y$.`, ['3'],
  R`Điều kiện $x\neq1$, $y\neq-2$. Đặt $u=\dfrac{1}{x-1}$, $v=\dfrac{1}{y+2}$: $\begin{cases}2u+3v=2\\4u-3v=1\end{cases}$. Cộng vế theo vế: $6u=3\Leftrightarrow u=\dfrac12$, suy ra $3v=1$, $v=\dfrac13$. Do đó $x-1=2$, $y+2=3$, tức $x=3$, $y=1$ (thỏa mãn). Vậy $x\cdot y=3$.`,
  { verify: '(()=>{for(let x=-30;x<=30;x++)for(let y=-30;y<=30;y++){if(x===1||y===-2)continue;if(Math.abs(2/(x-1)+3/(y+2)-2)<1e-12&&Math.abs(4/(x-1)-3/(y+2)-1)<1e-12)return x*y}})()' }));
T3.push(sa(R`Tìm giá trị nhỏ nhất của biểu thức $Q=\dfrac{x+16}{\sqrt x+3}$ với $x\ge0$.`, ['4'],
  R`Đặt $t=\sqrt x+3\ge3$ thì $x=(t-3)^2$, $x+16=t^2-6t+25$. Do đó $Q=t+\dfrac{25}{t}-6$. Ta có $t+\dfrac{25}{t}-10=\dfrac{(t-5)^2}{t}\ge0$, nên $Q\ge10-6=4$; dấu bằng khi $t=5$, tức $\sqrt x=2$, $x=4$. Giá trị nhỏ nhất của $Q$ là $4$.`,
  { verify: '(()=>{let m=Infinity;for(let i=0;i<=400000;i++){const x=i/1000;m=Math.min(m,(x+16)/(Math.sqrt(x)+3))}return Math.round(m*1e6)/1e6})()' }));
T3.push(sa(R`Từ nóc $A$ của một tòa nhà cao $20$ m, một người nhìn chân $C$ của một cột ăng-ten với góc hạ $30^\circ$ và nhìn đỉnh $D$ của cột với góc nâng $45^\circ$ (hình bên; chân tòa nhà và chân cột cùng nằm trên mặt đất phẳng). Tính chiều cao của cột ăng-ten (đơn vị: m, làm tròn đến hàng phần mười).`, ['54,6', '54.6'],
  R`Gọi $K$ là điểm trên cột ngang với nóc $A$ thì $CK=20$ m, $AK$ là khoảng cách giữa tòa nhà và cột. Tam giác $AKC$ vuông tại $K$, $\widehat{KAC}=30^\circ$: $AK=\dfrac{20}{\tan30^\circ}=20\sqrt3\approx34{,}64$ m. Tam giác $AKD$ vuông cân tại $K$ ($\widehat{KAD}=45^\circ$): $KD=AK\approx34{,}64$ m. Chiều cao cột $CD=20+20\sqrt3\approx54{,}6$ m.`,
  { verify: r1('20+20/Math.tan(Math.PI/6)*Math.tan(Math.PI/4)'), ...img('gioi', 21) }));
T3.push(sa(R`Hai đường tròn $(O;5\text{ cm})$ và $(O';3\text{ cm})$ cắt nhau tại hai điểm $A$, $B$ với $AB=6$ cm. Tính độ dài $OO'$ (đơn vị: cm).`, ['4'],
  R`Đường nối tâm $OO'$ là đường trung trực của dây chung $AB$; gọi $H$ là giao điểm của $OO'$ và $AB$ thì $AH=3$ cm, $AH\perp OO'$. Tam giác $OHA$ vuông tại $H$: $OH=\sqrt{25-9}=4$. Với đường tròn $(O')$: $O'H=\sqrt{9-9}=0$, tức $O'\equiv H$ ($AB$ là đường kính của $(O')$). Vậy $OO'=OH=4$ cm.`,
  { verify: 'Math.sqrt(25-9)+Math.sqrt(9-9)' }));

// ---------------- GHI FILE ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const topic = 'Ôn tập học kì I', num = { tb: 4, kha: 5, gioi: 6 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn), theo dạng đề kiểm tra cuối học kì I của các trường ở Hà Nội: phương trình tích, phương trình chứa ẩn ở mẫu, hệ phương trình, bất phương trình, rút gọn biểu thức chứa căn, bài toán lãi suất, tỉ số lượng giác trong thực tế (bóng tháp, tàu ngầm), hai tiếp tuyến cắt nhau (Chương I–V).',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút, theo dạng đề kiểm tra cuối học kì I của các trường ở Hà Nội: phương trình đưa về dạng tích, hệ đặt ẩn phụ, bất phương trình nhiều phân thức, rút gọn biểu thức chứa căn, lập hệ phương trình (xe chở hàng, máy sản xuất), treo gương bằng dây tiếp tuyến, cột cờ và bóng nắng, độ dài cung (Chương I–V).',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút, theo dạng đề kiểm tra cuối học kì I của các trường ở Hà Nội: hệ có tham số, biểu thức chứa căn nhận giá trị nguyên, giá trị lớn nhất – nhỏ nhất trong thực tế (chi phí sản xuất, lưới quây góc hồ, hình chữ nhật trong nửa hình tròn), tiếp tuyến và cát tuyến, tiếp tuyến chung của hai đường tròn, góc nâng – góc hạ (Chương I–V).',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 9, topic, exams: [{ slug: `toan9-on-tap-hk1-${lv}-02`, title: `${topic} — Đề ${num[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`toán 9 ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
