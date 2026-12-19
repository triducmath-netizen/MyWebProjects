// Bộ 3 (Đề 7–9) ôn tập học kì I Toán 6 theo đề cương HK1 THCS Giảng Võ 2 (Hà Nội) 2026–2027.
// Chạy:  node de-thi/toan-6/sinh-de/on-tap-hk1-03.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { text, line, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, lbl, poly, right, rad, dimH, dimV, numberLine, RED, BLUE } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 6, HK = 1, BO = 3;
const FIG = `hinh/on-tap-hk${HK}-0${BO}`;
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (a) => a.reduce((s, x) => s + x, 0);

// ---------------- HÌNH ----------------
const H = {};
const GREEN = '#cdeccd', YELLOW = '#fbe3c4', BLUEF = '#cfe3f7', GREY = '#d9d9d9';
const cap = (x, y, s) => lbl(x, y, s, { size: 15 });
const circle = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w ?? 1.8}"/>`;
const rect = (x, y, w, h, fill = 'none', sw = 1.8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#000" stroke-width="${sw}"/>`;
const polar = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
const star = (cx, cy, n, R1, r1, fill) => poly(range(0, 2 * n - 1).map((i) => polar(cx, cy, i % 2 ? r1 : R1, 90 + (i * 180) / n)), { fill });
const regular = (cx, cy, n, r, fill, a0 = 90) => poly(range(0, n - 1).map((i) => polar(cx, cy, r, a0 + (i * 360) / n)), { fill });
// lưới ô vuông nx × ny, cạnh u, góc trên trái (x0, y0)
const grid = (x0, y0, nx, ny, u) => range(0, nx).map((i) => line(x0 + i * u, y0, x0 + i * u, y0 + ny * u, { w: 0.8, color: '#999' })).join('') + range(0, ny).map((j) => line(x0, y0 + j * u, x0 + nx * u, y0 + j * u, { w: 0.8, color: '#999' })).join('');

// --- Mức 1 ---
H['tb-cau-03'] = numberLine(-5, 4, [0, 1], { M: -4 });
{ // bốn hình so diện tích
  const k = 17;
  let s = '';
  // Hình 1: thoi 8 × 5
  s += poly([[30, 110], [30 + 4 * k, 110 - 2.5 * k], [30 + 8 * k, 110], [30 + 4 * k, 110 + 2.5 * k]]) + line(30, 110, 30 + 8 * k, 110, { w: 1, dash: '5 4' }) + line(30 + 4 * k, 110 - 2.5 * k, 30 + 4 * k, 110 + 2.5 * k, { w: 1, dash: '5 4' });
  s += dimH(30, 30 + 8 * k, 40, '8 cm') + dimV(195, 110 - 2.5 * k, 110 + 2.5 * k, '5 cm') + cap(98, 185, 'Hình 1');
  // Hình 2: vuông 5
  s += rect(260, 68, 5 * k, 5 * k) + cap(302, 52, '5 cm') + cap(240, 110, '5 cm') + cap(302, 185, 'Hình 2');
  // Hình 3: chữ nhật 7 × 3
  s += rect(30, 260, 7 * k, 3 * k) + cap(90, 244, '7 cm') + lbl(156, 286, '3 cm', { size: 15, anchor: 'start' }) + cap(90, 340, 'Hình 3');
  // Hình 4: bình hành đáy 6, cao 4
  s += poly([[240, 318], [240 + 6 * k, 318], [270 + 6 * k, 318 - 4 * k], [270, 318 - 4 * k]]) + line(270, 318 - 4 * k, 270, 318, { w: 1.2, dash: '5 4' }) + right([270, 318], [270, 250], [342, 318], 9);
  s += cap(321, 234, '6 cm') + lbl(276, 288, '4 cm', { size: 15, anchor: 'start' }) + cap(305, 340, 'Hình 4');
  H['tb-cau-10'] = wrap(400, 345, s, 0, 12);
}
{ // hình thang cân, bình hành, chữ nhật, thoi
  let s = poly([[20, 110], [130, 110], [105, 40], [45, 40]], { fill: GREEN }) + cap(75, 135, 'Hình 1');
  s += poly([[160, 110], [260, 110], [295, 40], [195, 40]], { fill: BLUEF }) + cap(227, 135, 'Hình 2');
  s += rect(325, 45, 110, 62, YELLOW) + cap(380, 135, 'Hình 3');
  s += poly([[465, 75], [520, 45], [575, 75], [520, 105]], { fill: '#f4c7c3' }) + cap(520, 135, 'Hình 4');
  H['tb-cau-11'] = wrap(600, 150, s);
}
{ // bốn hình vuông ghép hàng ngang
  const a = 70; let s = '';
  for (let i = 0; i < 4; i++) s += rect(30 + i * a, 30, a, a, i % 2 ? '#fff' : BLUEF);
  H['tb-cau-15'] = wrap(340, 130, s);
}
{ // chữ A, H, S, N (nét đậm)
  const st = { w: 9, color: BLUE };
  const L = (x1, y1, x2, y2) => line(x1, y1, x2, y2, st);
  let s = L(30, 130, 65, 30) + L(65, 30, 100, 130) + L(46, 95, 84, 95);
  s += L(150, 30, 150, 130) + L(220, 30, 220, 130) + L(150, 80, 220, 80);
  s += L(340, 30, 270, 30) + L(270, 30, 270, 80) + L(270, 80, 340, 80) + L(340, 80, 340, 130) + L(340, 130, 270, 130);
  s += L(390, 130, 390, 30) + L(390, 30, 460, 130) + L(460, 130, 460, 30);
  H['tb-cau-16'] = wrap(490, 160, s);
}
{ // nửa hình bên trái trục d
  const u = 30, X = (x) => 160 + x * u, Y = (y) => 190 - y * u;
  const pts = [[0, 5], [-1, 5], [-3, 2], [-3, 0], [0, 0]];
  let s = grid(X(-4), Y(6), 8, 7, u);
  for (let i = 0; i + 1 < pts.length; i++) s += line(X(pts[i][0]), Y(pts[i][1]), X(pts[i + 1][0]), Y(pts[i + 1][1]), { w: 3, color: BLUE });
  s += line(X(0), Y(6) - 10, X(0), Y(-1) + 10, { w: 2.4, color: RED }) + text(X(0) + 14, Y(6) - 4, 'd', { fill: RED });
  H['tb-cau-22'] = wrap(320, 250, s, 0, -12);
}

// --- Mức 2 ---
{ // cửa sổ 80 × 60, hình thoi nối trung điểm
  const k = 4, x0 = 70, y0 = 50, W = 80 * k, Hh = 60 * k;
  let s = rect(x0, y0, W, Hh, '#fff', 2.4) + poly([[x0, y0 + Hh / 2], [x0 + W / 2, y0], [x0 + W, y0 + Hh / 2], [x0 + W / 2, y0 + Hh]], { color: RED, w: 2.4 });
  s += dimH(x0, x0 + W, 24, '80 cm') + dimV(34, y0, y0 + Hh, '60 cm') + lbl(x0 + 118, y0 + 82, '50 cm', { size: 15, anchor: 'start' });
  H['kha-cau-09'] = wrap(420, 315, s);
}
{ // vườn 30 × 14, lối đi bình hành rộng 4
  const k = 13, x0 = 60, y0 = 50, X = (v) => x0 + v * k, Y1 = y0 + 14 * k;
  let s = rect(x0, y0, 30 * k, 14 * k, GREEN, 2);
  s += poly([[X(16), y0], [X(20), y0], [X(10), Y1], [X(6), Y1]], { fill: '#e3c7a8' });
  s += dimH(x0, X(30), Y1 + 26, '30 m') + dimV(28, y0, Y1, '14 m') + line(X(16), y0 - 16, X(16), y0 - 4, { w: 1 }) + line(X(20), y0 - 16, X(20), y0 - 4, { w: 1 }) + line(X(16), y0 - 10, X(20), y0 - 10, { w: 1.1 }) + lbl(X(18), y0 - 27, '4 m');
  H['kha-cau-10'] = wrap(480, 270, s);
}
{ // bốn hình: biển cấm đi ngược chiều, bình hành, mũi tên trong vòng tròn, chong chóng 4 cánh
  let s = circle(70, 70, 48, { fill: '#d22d2d', color: '#d22d2d' }) + `<rect x="40" y="61" width="60" height="18" fill="#fff"/>` + cap(70, 142, 'Hình 1');
  s += poly([[145, 105], [235, 105], [275, 38], [185, 38]], { fill: BLUEF }) + cap(210, 142, 'Hình 2');
  s += circle(350, 70, 48, { fill: '#1f5fa8', color: '#1f5fa8' }) + poly([[350, 32], [374, 62], [359, 62], [359, 106], [341, 106], [341, 62], [326, 62]], { fill: '#fff', color: '#fff' }) + cap(350, 142, 'Hình 3');
  const c = [490, 70];
  for (let i = 0; i < 4; i++) { const rot = ([x, y]) => [[x, y], [y, -x], [-x, -y], [-y, x]][i]; s += poly([[0, 0], [0, -50], [30, -25]].map((p) => { const q = rot(p); return [c[0] + q[0], c[1] + q[1]]; }), { fill: '#59a14f' }); }
  s += cap(490, 142, 'Hình 4');
  H['kha-cau-11'] = wrap(560, 158, s);
}
{ // sao 6 cánh, sao 5 cánh, sao 4 cánh, lục giác đều, tam giác đều
  let s = star(60, 65, 6, 48, 27.7, '#59a14f') + cap(60, 132, 'Hình 1');
  s += star(175, 65, 5, 50, 20, '#f28e2b') + cap(175, 132, 'Hình 2');
  s += star(290, 65, 4, 50, 13, '#4e79a7') + cap(290, 132, 'Hình 3');
  s += regular(405, 65, 6, 46, '#edc948', 0) + cap(405, 132, 'Hình 4');
  s += regular(520, 74, 3, 52, '#e15759') + cap(520, 132, 'Hình 5');
  H['kha-cau-12'] = wrap(585, 148, s);
}
{ // bãi đỗ xe 16 × 10: nửa trên 4 chỗ đỗ đáy 3 m, hai tam giác trồng hoa
  const k = 26, x0 = 70, y0 = 30, X = (v) => x0 + v * k, Ym = y0 + 5 * k, Y1 = y0 + 10 * k;
  let s = rect(x0, y0, 16 * k, 10 * k, '#fff', 2) + rect(x0, Ym, 16 * k, 5 * k, GREY, 1.6);
  s += poly([[X(0), y0], [X(4), y0], [X(0), Ym]], { fill: GREEN }) + poly([[X(16), y0], [X(16), Ym], [X(12), Ym]], { fill: GREEN });
  for (let i = 0; i <= 4; i++) s += line(X(3 * i), Ym, X(3 * i + 4), y0);
  s += cap(X(1.2), y0 + 30, 'hoa') + cap(X(14.9), Ym - 26, 'hoa') + lbl(X(8), Y1 - 45, 'Khu vực quay đầu xe', { size: 17 });
  s += dimH(X(3), X(6), Ym + 22, '3 m') + dimH(X(0), X(16), Y1 + 28, '16 m') + dimV(34, y0, Y1, '10 m');
  H['kha-cau-16'] = wrap(520, 340, s);
}
const CELLS = [[0, 0], [1, 2], [4, 1]]; // cột, hàng của ô đã tô (lưới 6 × 6)
{
  const u = 34, x0 = 40, y0 = 50;
  let s = CELLS.map(([c, r]) => `<rect x="${x0 + c * u}" y="${y0 + r * u}" width="${u}" height="${u}" fill="#8a8a8a"/>`).join('') + grid(x0, y0, 6, 6, u);
  s += line(x0 + 3 * u, y0 - 18, x0 + 3 * u, y0 + 6 * u + 18, { w: 2.2, color: RED, dash: '8 5' }) + line(x0 - 18, y0 + 3 * u, x0 + 6 * u + 18, y0 + 3 * u, { w: 2.2, color: RED, dash: '8 5' });
  s += text(x0 + 3 * u, y0 - 30, 'm', { fill: RED }) + text(x0 + 6 * u + 30, y0 + 3 * u, 'n', { fill: RED });
  H['kha-cau-20'] = wrap(310, 285, s);
}
{ // vườn 12 × 8, bốn bồn hoa hình thoi 4 m × 3 m
  const k = 32, x0 = 60, y0 = 40;
  let s = rect(x0, y0, 12 * k, 8 * k, GREEN, 2);
  for (const [cx, cy] of [[3, 2], [9, 2], [3, 6], [9, 6]]) {
    const X = x0 + cx * k, Y = y0 + cy * k;
    s += poly([[X - 2 * k, Y], [X, Y - 1.5 * k], [X + 2 * k, Y], [X, Y + 1.5 * k]], { fill: '#f9b9d0' });
  }
  s += dimH(x0, x0 + 12 * k, y0 + 8 * k + 26, '12 m') + dimV(28, y0, y0 + 8 * k, '8 m');
  H['kha-cau-21'] = wrap(470, 345, s);
}

// --- Mức 3 ---
{ // một mặt chụp đèn: hình thang cân đáy 16, 10, cao 25 (cm)
  const k = 9, x0 = 70, yB = 270;
  const D = [x0, yB], C = [x0 + 16 * k, yB], B = [x0 + 13 * k, yB - 25 * k], A = [x0 + 3 * k, yB - 25 * k], Hh = [x0 + 3 * k, yB];
  let s = poly([A, B, C, D], { fill: BLUEF, w: 2.4 }) + line(A[0], A[1], Hh[0], Hh[1], { dash: '6 4', w: 1.4 }) + right(Hh, A, C, 10);
  s += dimH(A[0], B[0], A[1] - 22, '10 cm') + dimH(D[0], C[0], yB + 26, '16 cm') + lbl(A[0] + 8, yB - 110, '25 cm', { anchor: 'start' });
  H['gioi-cau-09'] = wrap(290, 320, s);
}
{ // vườn 30 × 12, lối đi bình hành MNPQ: MN = 5, NP = 15 (lệch ngang 9, cao 12)
  const k = 13, x0 = 60, y0 = 50, X = (v) => x0 + v * k, Y1 = y0 + 12 * k;
  const M = [X(17), y0], N = [X(22), y0], P = [X(13), Y1], Q = [X(8), Y1];
  let s = rect(x0, y0, 30 * k, 12 * k, GREEN, 2) + poly([M, N, P, Q], { fill: '#e3c7a8' });
  s += T([x0, y0], 'A', -12, -8) + T([X(30), y0], 'B', 12, -8) + T([X(30), Y1], 'C', 12, 10) + T([x0, Y1], 'D', -12, 10);
  s += T(M, 'M', -4, -14) + T(N, 'N', 6, -14) + T(P, 'P', 6, 16) + T(Q, 'Q', -4, 16);
  s += dimV(28, y0, Y1, '12 m') + dimH(x0, X(30), Y1 + 46, '30 m') + lbl((M[0] + N[0]) / 2, y0 - 34, '5 m') + lbl((N[0] + P[0]) / 2 + 12, (N[1] + P[1]) / 2 + 8, '15 m', { anchor: 'start' });
  H['gioi-cau-10'] = wrap(480, 270, s);
}
{ // sáu hình
  let s = rect(30, 40, 110, 60, BLUEF) + cap(85, 130, 'Hình 1');
  s += poly([[175, 70], [230, 38], [285, 70], [230, 102]], { fill: '#f4c7c3' }) + cap(230, 130, 'Hình 2');
  s += star(375, 72, 5, 48, 19, '#f28e2b') + cap(375, 130, 'Hình 3');
  s += poly([[30, 240], [110, 240], [145, 180], [65, 180]], { fill: GREEN }) + cap(85, 275, 'Hình 4');
  s += regular(230, 208, 6, 46, '#edc948', 0) + cap(230, 275, 'Hình 5');
  for (let i = 0; i < 4; i++) { const rot = ([x, y]) => [[x, y], [y, -x], [-x, -y], [-y, x]][i]; s += poly([[0, 0], [0, -48], [28, -24]].map((p) => { const q = rot(p); return [375 + q[0], 208 + q[1]]; }), { fill: '#b07aa1' }); }
  s += cap(375, 275, 'Hình 6');
  H['gioi-cau-11'] = wrap(440, 292, s);
}
{ // hình vuông ABCD cạnh 12, AE = BF = CG = DH = 4
  const k = 22, x0 = 45, y0 = 45, P = (x, y) => [x0 + x * k, y0 + (12 - y) * k];
  const A = P(0, 0), B = P(12, 0), C = P(12, 12), D = P(0, 12), E = P(4, 0), F = P(12, 4), G = P(8, 12), Hh = P(0, 8);
  let s = poly([A, B, C, D], { w: 2 }) + poly([E, F, G, Hh], { fill: BLUEF, w: 2 });
  s += T(A, 'A', -13, 10) + T(B, 'B', 13, 10) + T(C, 'C', 13, -8) + T(D, 'D', -13, -8) + T(E, 'E', 0, 16) + T(F, 'F', 15, 0) + T(G, 'G', 0, -15) + T(Hh, 'H', -15, 0);
  s += cap((A[0] + E[0]) / 2, A[1] + 18, '4 cm') + cap((E[0] + B[0]) / 2, A[1] + 18, '8 cm');
  H['gioi-cau-16'] = wrap(360, 360, s);
}
{ // một phần tư hình, hai trục
  const u = 30, X = (x) => 190 + x * u, Y = (y) => 160 - y * u;
  const pts = [[4, 0], [2, 2], [0, 3]];
  let s = grid(X(-5), Y(4), 10, 8, u);
  for (let i = 0; i + 1 < pts.length; i++) s += line(X(pts[i][0]), Y(pts[i][1]), X(pts[i + 1][0]), Y(pts[i + 1][1]), { w: 3, color: BLUE });
  s += line(X(0), Y(4) - 10, X(0), Y(-4) + 10, { w: 2.2, color: RED, dash: '8 5' }) + line(X(-5) - 10, Y(0), X(5) + 10, Y(0), { w: 2.2, color: RED, dash: '8 5' });
  s += line(X(0), Y(0), X(4), Y(0), { w: 3, color: BLUE }) + line(X(0), Y(0), X(0), Y(3), { w: 3, color: BLUE });
  s += text(X(0) + 16, Y(4) - 6, 'a', { fill: RED }) + text(X(5) + 20, Y(0), 'b', { fill: RED });
  H['gioi-cau-20'] = wrap(390, 310, s, 0, 8);
}
{ // khu đất rào ba phía, một phía là tường
  let s = `<rect x="30" y="30" width="330" height="22" fill="#c9a27e"/>` + line(30, 52, 360, 52, { w: 2 }) + lbl(195, 41, 'bức tường', { size: 15 });
  s += line(90, 52, 90, 170, { w: 3, color: RED, dash: '10 5' }) + line(90, 170, 300, 170, { w: 3, color: RED, dash: '10 5' }) + line(300, 170, 300, 52, { w: 3, color: RED, dash: '10 5' });
  s += `<rect x="92" y="54" width="206" height="114" fill="${GREEN}"/>` + lbl(195, 110, 'khu đất', { size: 17 }) + lbl(195, 190, 'lưới', { size: 15, fill: RED });
  H['gioi-cau-21'] = wrap(390, 205, s);
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(nhan(mc(R`Các số $-3;\,-11;\,4;\,0;\,7;\,-1$ được sắp xếp theo thứ tự GIẢM dần là`,
  R`$7;\,4;\,0;\,-1;\,-3;\,-11$`, [R`$-11;\,-3;\,-1;\,0;\,4;\,7$`, R`$7;\,4;\,0;\,-11;\,-3;\,-1$`, R`$-11;\,7;\,4;\,-3;\,-1;\,0$`], 1,
  R`Số dương lớn hơn $0$, số $0$ lớn hơn số âm; với hai số âm, số nào có số đối lớn hơn thì nhỏ hơn: $-1>-3>-11$. Dãy tăng dần $-11;-3;-1;0;4;7$ là thứ tự ngược lại.`), 'NB', 'Sắp xếp số nguyên', 'Thứ tự trong tập hợp số nguyên'));
T1.push(nhan(mc(R`Nhiệt độ ở một thị trấn trong một ngày mùa đông được ghi lại: lúc $6$ giờ là $-7^\circ\mathrm{C}$; lúc $9$ giờ là $-4^\circ\mathrm{C}$; lúc $12$ giờ là $2^\circ\mathrm{C}$; lúc $17$ giờ là $-2^\circ\mathrm{C}$; lúc $22$ giờ là $-9^\circ\mathrm{C}$. Thời điểm lạnh nhất trong các thời điểm trên là`,
  R`$22$ giờ`, [R`$6$ giờ`, R`$12$ giờ`, R`$17$ giờ`], 3,
  R`Lạnh nhất là nhiệt độ thấp nhất: $-9<-7<-4<-2<2$, ứng với lúc $22$ giờ.`), 'NB', 'So sánh số nguyên trong bảng số liệu', 'Thứ tự trong tập hợp số nguyên', { thuc_te: true }));
T1.push(nhan(mc(R`Trên trục số ở hình bên (hai vạch liên tiếp cách nhau $1$ đơn vị), điểm $M$ biểu diễn số nguyên nào?`,
  R`$-4$`, [R`$4$`, R`$-5$`, R`$-3$`], 0,
  R`Điểm $M$ nằm bên trái gốc $0$ và cách gốc $4$ đơn vị nên biểu diễn số $-4$.`, { verify: '0-4', ...img('tb', 3) }), 'NB', 'Đọc số nguyên trên trục số', 'Biểu diễn số nguyên trên trục số'));
T1.push(nhan(mc(R`$\text{ƯCLN}(45,75)$ bằng`, R`$15$`, [R`$5$`, R`$225$`, R`$3$`], 2,
  R`$45=3^2\cdot5$, $75=3\cdot5^2$ nên $\text{ƯCLN}=3\cdot5=15$. Số $225$ là $\text{BCNN}$.`, { verify: 'gcd(45,75)' }), 'NB', 'Tìm ước chung lớn nhất', 'Ước chung lớn nhất'));
T1.push(nhan(mc(R`Số tự nhiên khác $0$ nhỏ nhất chia hết cho cả $9$ và $15$ là`, R`$45$`, [R`$3$`, R`$135$`, R`$90$`], 2,
  R`Số cần tìm là $\text{BCNN}(9,15)$. Vì $9=3^2$, $15=3\cdot5$ nên $\text{BCNN}=3^2\cdot5=45$.`, { verify: '9*15/gcd(9,15)' }), 'NB', 'Tìm bội chung nhỏ nhất', 'Bội chung nhỏ nhất'));
chk(gcd(25, 42) === 1 && [[27, 63], [34, 51], [39, 65]].every(([a, b]) => gcd(a, b) > 1), 'tb: chỉ 25/42 tối giản');
T1.push(nhan(mc(R`Phân số nào sau đây là phân số tối giản?`, R`$\dfrac{25}{42}$`, [R`$\dfrac{27}{63}$`, R`$\dfrac{34}{51}$`, R`$\dfrac{39}{65}$`], 0,
  R`$\text{ƯCLN}(25,42)=1$ nên $\dfrac{25}{42}$ tối giản. Các phân số còn lại rút gọn được lần lượt cho $9$, $17$, $13$.`), 'TH', 'Nhận biết phân số tối giản', 'Ước chung lớn nhất và rút gọn phân số'));
T1.push(nhan(mc(R`Khi quy đồng mẫu hai phân số $\dfrac{5}{12}$ và $\dfrac{7}{18}$, mẫu chung dương nhỏ nhất là`, R`$36$`, [R`$6$`, R`$216$`, R`$72$`], 3,
  R`Mẫu chung dương nhỏ nhất là $\text{BCNN}(12,18)=36$.`, { verify: '12*18/gcd(12,18)' }), 'TH', 'Tìm mẫu chung nhỏ nhất', 'Bội chung nhỏ nhất và quy đồng mẫu'));
chk([[2, 5, -3], [-4, 1, 7]].every(([a, b, c]) => a - (b + c) === a - b - c && a - (b + c) !== a - b + c && a + (b - c) !== a - b + c && -(a - b) !== -a - b), 'tb: chỉ a-(b+c)=a-b-c đúng');
T1.push(nhan(mc(R`Với $a$, $b$, $c$ là các số nguyên, cách biến đổi nào sau đây đúng?`, R`$a-(b+c)=a-b-c$`, [R`$a-(b+c)=a-b+c$`, R`$a+(b-c)=a-b+c$`, R`$-(a-b)=-a-b$`], 1,
  R`Bỏ ngoặc có dấu trừ đằng trước thì đổi dấu mọi số hạng trong ngoặc: $a-(b+c)=a-b-c$.`), 'NB', 'Nhận biết quy tắc dấu ngoặc', 'Quy tắc dấu ngoặc'));
T1.push(nhan(mc(R`Nhà bác học Archimedes sinh năm $287$ trước Công nguyên và mất năm $212$ trước Công nguyên. Tuổi thọ của Archimedes là`,
  R`$75$ tuổi`, [R`$499$ tuổi`, R`$-75$ tuổi`, R`$85$ tuổi`], 0,
  R`Coi năm trước Công nguyên là số nguyên âm: tuổi thọ là $(-212)-(-287)=-212+287=75$ (tuổi).`, {}), 'TH', 'Phép trừ số nguyên trong bài toán thực tế', 'Phép trừ số nguyên', { thuc_te: true }));
chk(8 * 5 / 2 === 20 && 5 * 5 === 25 && 7 * 3 === 21 && 6 * 4 === 24, 'tb: diện tích 20, 25, 21, 24');
T1.push(nhan(mc(R`Trong bốn hình ở hình bên (hình thoi, hình vuông, hình chữ nhật, hình bình hành), hình nào có diện tích lớn nhất?`, 'Hình 2', ['Hình 1', 'Hình 3', 'Hình 4'], 2,
  R`Hình 1: $\dfrac{8\cdot5}{2}=20$; Hình 2: $5\cdot5=25$; Hình 3: $7\cdot3=21$; Hình 4: $6\cdot4=24$ (cm²). Lớn nhất là Hình 2.`, img('tb', 10)), 'TH', 'So sánh diện tích các tứ giác', 'Diện tích hình thoi, hình vuông, hình chữ nhật, hình bình hành'));
T1.push(nhan(mc(R`Trong các hình ở hình bên (Hình 1: hình thang cân; Hình 2: hình bình hành; Hình 3: hình chữ nhật; Hình 4: hình thoi), hình nào KHÔNG có trục đối xứng?`, 'Hình 2', ['Hình 1', 'Hình 3', 'Hình 4'], 1,
  R`Hình thang cân, hình chữ nhật, hình thoi đều có trục đối xứng. Hình bình hành (không phải hình chữ nhật hay hình thoi) không có trục đối xứng.`, img('tb', 11)), 'NB', 'Nhận biết hình có trục đối xứng', 'Hình có trục đối xứng'));
T1.push(nhan(mc(R`Hình nào sau đây KHÔNG có tâm đối xứng?`, 'Hình thang cân', ['Hình vuông', 'Hình lục giác đều', 'Hình bình hành'], 3,
  R`Hình vuông, lục giác đều, hình bình hành có tâm đối xứng là giao điểm các đường chéo chính. Hình thang cân (hai đáy không bằng nhau) không có tâm đối xứng.`), 'NB', 'Nhận biết hình có tâm đối xứng', 'Hình có tâm đối xứng'));

T1.push(nhan(tf(R`Ba chiếc đèn trang trí: đèn xanh cứ $15$ giây sáng một lần, đèn đỏ cứ $20$ giây sáng một lần, đèn vàng cứ $24$ giây sáng một lần. Lúc $19$ giờ cả ba đèn cùng sáng.`,
  [R`Đèn xanh và đèn đỏ cứ sau $60$ giây lại cùng sáng.`, R`$\text{BCNN}(15,20,24)=240$.`, R`Lần tiếp theo cả ba đèn cùng sáng là lúc $19$ giờ $2$ phút.`, R`Sau $19$ giờ đến hết $19$ giờ $10$ phút, cả ba đèn cùng sáng thêm $6$ lần.`],
  [true, false, true, false],
  R`a) Đúng: $\text{BCNN}(15,20)=60$. b) Sai: $15=3\cdot5$, $20=2^2\cdot5$, $24=2^3\cdot3$ nên $\text{BCNN}=2^3\cdot3\cdot5=120$. c) Đúng: $120$ giây $=2$ phút. d) Sai: $10$ phút $=600$ giây, $600:120=5$ (lần).`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a,l=(a,b)=>a*b/g(a,b),m=l(l(15,20),24);return [l(15,20)===60,m===240,m===120,Math.floor(600/m)===6]})()' }), 'TH', 'Bài toán đèn cùng sáng', 'Bội chung nhỏ nhất', { thuc_te: true }));
T1.push(nhan(tf(R`Cho $A=(-8)\cdot(-5)\cdot(-1)^{2027}$ và $B$ là tập hợp các số nguyên $x$ thỏa mãn $-5\le x<4$.`,
  [R`$A$ là một số nguyên dương.`, R`Tập hợp $B$ có $9$ phần tử.`, R`Tổng các phần tử của $B$ bằng $-9$.`, R`$A$ là một ước của $20$.`],
  [false, true, true, false],
  R`a) Sai: $(-1)^{2027}=-1$ nên $A=40\cdot(-1)=-40$. b) Đúng: $B=\{-5;-4;-3;-2;-1;0;1;2;3\}$. c) Đúng: các cặp số đối triệt tiêu, còn $(-5)+(-4)=-9$. d) Sai: $20$ không chia hết cho $-40$.`,
  { verify: '(()=>{const A=(-8)*(-5)*Math.pow(-1,2027),B=[];for(let x=-5;x<4;x++)B.push(x);return [A>0,B.length===9,B.reduce((s,x)=>s+x,0)===-9,20%A===0]})()' }), 'TH', 'Dấu của tích, liệt kê số nguyên', 'Phép nhân số nguyên; ước của số nguyên'));
T1.push(nhan(tf(R`Bốn hình vuông bằng nhau được ghép thành một hình chữ nhật như hình bên. Hình chữ nhật đó có chu vi $60$ cm.`,
  [R`Cạnh của mỗi hình vuông dài $6$ cm.`, R`Chiều dài của hình chữ nhật là $24$ cm.`, R`Diện tích của mỗi hình vuông là $144\ \text{cm}^2$.`, R`Diện tích của hình chữ nhật là $144\ \text{cm}^2$.`],
  [true, true, false, true],
  R`Gọi cạnh hình vuông là $a$ thì hình chữ nhật dài $4a$, rộng $a$, chu vi $10a=60$ nên $a=6$ cm. a) Đúng. b) Đúng: $4\cdot6=24$ cm. c) Sai: $6\cdot6=36\ \text{cm}^2$. d) Đúng: $24\cdot6=144\ \text{cm}^2$.`,
  { verify: '(()=>{const a=60/10;return [a===6,4*a===24,a*a===144,4*a*a===144]})()', ...img('tb', 15) }), 'TH', 'Tính cạnh và diện tích hình ghép', 'Chu vi, diện tích hình vuông, hình chữ nhật'));
T1.push(nhan(tf(R`Cho bốn chữ cái in hoa $\text{A, H, S, N}$ như hình bên. Xét tính đúng sai của các khẳng định sau:`,
  [R`Chữ $\text{A}$ có tâm đối xứng.`, R`Chữ $\text{H}$ vừa có trục đối xứng vừa có tâm đối xứng.`, R`Chữ $\text{S}$ có tâm đối xứng.`, R`Chữ $\text{N}$ có trục đối xứng.`],
  [false, true, true, false],
  R`a) Sai: chữ A chỉ có trục đối xứng thẳng đứng. b) Đúng. c) Đúng: quay chữ S nửa vòng quanh điểm chính giữa thì được chính nó. d) Sai: chữ N có tâm đối xứng nhưng không có trục đối xứng.`,
  { verify: `(()=>{const L={A:[[0,0,1,2],[1,2,2,0],[.5,1,1.5,1]],H:[[0,0,0,2],[2,0,2,2],[0,1,2,1]],S:[[2,2,0,2],[0,2,0,1],[0,1,2,1],[2,1,2,0],[2,0,0,0]],N:[[0,0,0,2],[0,2,2,0],[2,0,2,2]]};
const pts=k=>{const r=[];for(const [a,b,c,d] of L[k])for(let i=0;i<=40;i++)r.push([a+(c-a)*i/40,b+(d-b)*i/40]);return r};
const same=(k,f)=>{const P=pts(k);return P.every(p=>{const q=f(p);return P.some(t=>Math.hypot(t[0]-q[0],t[1]-q[1])<1e-6)})};
const tam=k=>same(k,([x,y])=>[2-x,2-y]),truc=k=>same(k,([x,y])=>[2-x,y])||same(k,([x,y])=>[x,2-y]);
return [tam('A'),truc('H')&&tam('H'),tam('S'),truc('N')]})()`, ...img('tb', 16) }), 'NB', 'Nhận biết đối xứng của chữ cái', 'Trục đối xứng, tâm đối xứng', { thuc_te: true }));

T1.push(nhan(sa(R`Tính một cách hợp lí: $46+(-289)+154$.`, ['-89'], R`$(46+154)+(-289)=200-289=-89$.`, { verify: '46+(-289)+154' }), 'NB', 'Tính hợp lí tổng các số nguyên', 'Phép cộng số nguyên'));
T1.push(nhan(sa(R`Tìm số nguyên $x$, biết $25-x=-18$.`, ['43'], R`$x=25-(-18)=25+18=43$.`, { verify: '(()=>{for(let x=-200;x<200;x++)if(25-x===-18)return x})()' }), 'NB', 'Tìm x trong phép trừ số nguyên', 'Phép trừ số nguyên'));
T1.push(nhan(sa(R`Một xưởng mộc trong ba tháng đầu năm mỗi tháng lãi $-8$ triệu đồng, ba tháng tiếp theo mỗi tháng lãi $25$ triệu đồng. Sau sáu tháng, xưởng lãi tất cả bao nhiêu triệu đồng?`, ['51'],
  R`$3\cdot(-8)+3\cdot25=-24+75=51$ (triệu đồng).`, { verify: '3*(-8)+3*25' }), 'TH', 'Tính lợi nhuận bằng phép nhân, cộng số nguyên', 'Các phép tính với số nguyên', { thuc_te: true }));
T1.push(nhan(sa(R`Nhiệt độ trong một kho lạnh khi chưa bật máy là $21^\circ\mathrm{C}$. Sau khi bật máy, nhiệt độ giảm đều $3^\circ\mathrm{C}$ mỗi phút. Hỏi sau bao nhiêu phút thì nhiệt độ trong kho là $-12^\circ\mathrm{C}$?`, ['11'],
  R`Nhiệt độ cần giảm là $21-(-12)=33\,(^\circ\mathrm{C})$, mất $33:3=11$ (phút).`, { verify: '(21-(-12))/3' }), 'TH', 'Bài toán nhiệt độ giảm đều', 'Phép trừ, phép chia số nguyên', { thuc_te: true }));
T1.push(nhan(sa(R`Bác Tâm dùng lưới quây kín một mảnh đất hình chữ nhật có diện tích $36\ \text{m}^2$ để nuôi gà. Biết độ dài các cạnh là số tự nhiên (đơn vị: mét). Bác cần ít nhất bao nhiêu mét lưới?`, ['24'],
  R`Các cặp cạnh: $1\times36$, $2\times18$, $3\times12$, $4\times9$, $6\times6$; chu vi lần lượt là $74$, $40$, $30$, $26$, $24$ (m). Ít nhất là $24$ m.`,
  { verify: '(()=>{let m=1e9;for(let a=1;a<=36;a++)if(36%a===0)m=Math.min(m,2*(a+36/a));return m})()' }), 'TH', 'Tìm chu vi nhỏ nhất khi biết diện tích', 'Chu vi, diện tích hình chữ nhật; ước của số tự nhiên', { thuc_te: true }));
T1.push(nhan(sa(R`Trên lưới ô vuông (mỗi ô có cạnh $1$ cm), hình bên vẽ một nửa của một hình nhận đường thẳng $d$ làm trục đối xứng. Vẽ thêm nửa còn lại, tính diện tích của cả hình (đơn vị: $\text{cm}^2$).`, ['24'],
  R`Nửa bên trái gồm hình chữ nhật $3\times2=6\ \text{cm}^2$ ở dưới và hình thang phía trên có hai đáy $3$ cm, $1$ cm, chiều cao $3$ cm, diện tích $\dfrac{(3+1)\cdot3}{2}=6\ \text{cm}^2$. Nửa hình rộng $12\ \text{cm}^2$, cả hình $24\ \text{cm}^2$.`,
  { verify: '2*(3*2+(3+1)*3/2)', ...img('tb', 22) }), 'VD', 'Hoàn thiện hình đối xứng và tính diện tích', 'Hình có trục đối xứng; diện tích hình thang'));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
const S2 = range(-20, 20).filter((x) => x > -2 && x <= 3).map((x) => -x).sort((a, b) => a - b);
chk(S2.join(';') === '-3;-2;-1;0;1', 'kha: tập số đối');
T2.push(nhan(mc(R`Cho tập hợp $S=\{x\in\mathbb{Z}\mid -2<x\le 3\}$. Tập hợp gồm các số đối của các phần tử thuộc $S$ là`,
  R`$\{1;0;-1;-2;-3\}$`, [R`$\{2;1;0;-1;-2;-3\}$`, R`$\{-1;0;1;2;3\}$`, R`$\{2;1;0;-1;-2\}$`], 2,
  R`$S=\{-1;0;1;2;3\}$ nên các số đối là $1;0;-1;-2;-3$. Chú ý $-2\notin S$ nhưng $3\in S$.`), 'TH', 'Liệt kê tập hợp số nguyên và số đối', 'Tập hợp số nguyên; số đối'));
T2.push(nhan(mc(R`Một thợ lặn đang ở độ cao $-12$ m so với mực nước biển. Người đó lặn xuống thêm $9$ m, sau đó ngoi lên $4$ m. Độ cao của thợ lặn lúc này là`,
  R`$-17$ m`, [R`$-7$ m`, R`$-25$ m`, R`$1$ m`], 0,
  R`$-12-9+4=-17$ (m).`, { verify: '-12-9+4' }), 'TH', 'Tính độ cao bằng phép cộng, trừ số nguyên', 'Cộng, trừ số nguyên', { thuc_te: true }));
T2.push(nhan(mc(R`Giá trị của biểu thức $135-(-65+135)+(-35)$ là`, R`$30$`, [R`$-100$`, R`$-30$`, R`$100$`], 3,
  R`$135+65-135-35=(135-135)+(65-35)=30$.`, { verify: '135-(-65+135)+(-35)' }), 'TH', 'Tính hợp lí nhờ bỏ dấu ngoặc', 'Quy tắc dấu ngoặc'));
T2.push(nhan(mc(R`Một tấm bìa hình chữ nhật dài $144$ cm, rộng $84$ cm được cắt hết thành các hình vuông bằng nhau có cạnh (tính bằng xentimét) là số tự nhiên, không thừa mảnh nào. Số hình vuông ÍT NHẤT cắt được là`,
  R`$84$`, [R`$12$`, R`$19$`, R`$336$`], 1,
  R`Số hình vuông ít nhất khi cạnh lớn nhất, bằng $\text{ƯCLN}(144,84)=12$ cm. Số hình vuông: $(144:12)\cdot(84:12)=12\cdot7=84$. Số $12$ mới là cạnh hình vuông.`,
  { verify: '(144/gcd(144,84))*(84/gcd(144,84))' }), 'VD', 'Cắt hình chữ nhật thành hình vuông lớn nhất', 'Ước chung lớn nhất', { thuc_te: true }));
T2.push(nhan(mc(R`Số ước chung là số tự nhiên của $96$ và $144$ là`, R`$10$`, [R`$48$`, R`$8$`, R`$12$`], 1,
  R`$\text{ƯCLN}(96,144)=48=2^4\cdot3$. Ước chung là ước của $48$, có $(4+1)\cdot(1+1)=10$ số.`,
  { verify: '(()=>{let c=0;for(let d=1;d<=96;d++)if(96%d===0&&144%d===0)c++;return c})()' }), 'TH', 'Đếm ước chung qua ước chung lớn nhất', 'Ước chung và ước chung lớn nhất'));
chk(range(0, 300).every((n) => gcd(n + 2, n + 3) === 1) && range(0, 300).every((n) => gcd(2 * n, 4 * n + 6) > 1 && gcd(3 * n + 3, 3 * n + 6) > 1 && gcd(5 * n + 10, 10 * n + 5) > 1), 'kha: (n+2)/(n+3) luôn tối giản, ba phân số kia không');
T2.push(nhan(mc(R`Với $n$ là số tự nhiên bất kì, phân số nào sau đây luôn là phân số tối giản?`, R`$\dfrac{n+2}{n+3}$`, [R`$\dfrac{2n}{4n+6}$`, R`$\dfrac{3n+3}{3n+6}$`, R`$\dfrac{5n+10}{10n+5}$`], 3,
  R`Gọi $d$ là ước chung của $n+2$ và $n+3$ thì $d$ là ước của hiệu $1$, nên $d=1$. Ba phân số còn lại có tử và mẫu cùng chia hết lần lượt cho $2$, $3$, $5$.`), 'VD', 'Chứng tỏ phân số tối giản với mọi n', 'Ước chung; tính chất chia hết của hiệu'));
T2.push(nhan(mc(R`Khẳng định nào sau đây SAI?`, 'Hiệu của hai số nguyên âm luôn là số nguyên âm', ['Tổng của hai số nguyên âm là số nguyên âm', 'Tích của hai số nguyên âm là số nguyên dương', R`Nếu số nguyên $a$ chia hết cho số nguyên $b$ khác $0$ thì $-a$ cũng chia hết cho $b$`], 0,
  R`Phản ví dụ: $(-2)-(-5)=3$ là số nguyên dương. Ba khẳng định còn lại đều đúng.`), 'TH', 'Nhận xét dấu của tổng, hiệu, tích', 'Các phép tính với số nguyên'));
T2.push(nhan(mc(R`Tích tất cả các số nguyên $x$ thỏa mãn $(x+5)\cdot(2x-8)=0$ là`, R`$-20$`, [R`$20$`, R`$-1$`, R`$-40$`], 2,
  R`$x+5=0$ hoặc $2x-8=0$, tức $x=-5$ hoặc $x=4$. Tích: $(-5)\cdot4=-20$.`,
  { verify: '(()=>{let p=1;for(let x=-50;x<=50;x++)if((x+5)*(2*x-8)===0)p*=x;return p})()' }), 'TH', 'Tìm x từ tích bằng 0', 'Phép nhân số nguyên'));
T2.push(nhan(mc(R`Bạn Hà dán dây trang trí dọc theo bốn cạnh của một khung cửa sổ hình chữ nhật kích thước $80$ cm $\times$ $60$ cm và bốn cạnh của hình thoi cạnh $50$ cm nằm bên trong (hình bên). Độ dài dây cần dùng (coi mối nối không đáng kể) là`,
  R`$480$ cm`, [R`$280$ cm`, R`$380$ cm`, R`$330$ cm`], 3,
  R`Chu vi hình chữ nhật: $2\cdot(80+60)=280$ cm; chu vi hình thoi: $4\cdot50=200$ cm. Tổng: $480$ cm.`, { verify: '2*(80+60)+4*50', ...img('kha', 9) }), 'TH', 'Tính tổng chu vi trong bài toán trang trí', 'Chu vi hình chữ nhật, hình thoi', { thuc_te: true }));
T2.push(nhan(mc(R`Một khu vườn hình chữ nhật dài $30$ m, rộng $14$ m có một lối đi hình bình hành rộng $4$ m theo cạnh chiều dài (hình bên). Phần còn lại để trồng rau có diện tích là`,
  R`$364\ \text{m}^2$`, [R`$420\ \text{m}^2$`, R`$56\ \text{m}^2$`, R`$300\ \text{m}^2$`], 1,
  R`Diện tích lối đi: $4\cdot14=56\ \text{m}^2$. Phần trồng rau: $30\cdot14-56=364\ \text{m}^2$.`, img('kha', 10)), 'VD', 'Tính diện tích phần còn lại', 'Diện tích hình chữ nhật, hình bình hành', { thuc_te: true }));
T2.push(nhan(mc(R`Trong bốn hình ở hình bên (Hình 1: biển cấm đi ngược chiều; Hình 2: hình bình hành; Hình 3: biển có mũi tên chỉ lên; Hình 4: chong chóng bốn cánh), số hình có trục đối xứng là`,
  R`$2$`, [R`$1$`, R`$3$`, R`$4$`], 2,
  R`Hình 1 và Hình 3 có trục đối xứng. Hình 2 (hình bình hành) và Hình 4 (chong chóng) không có trục đối xứng, chúng chỉ có tâm đối xứng.`, { verify: '2', ...img('kha', 11) }), 'TH', 'Đếm hình có trục đối xứng', 'Hình có trục đối xứng', { thuc_te: true }));
T2.push(nhan(mc(R`Trong năm hình ở hình bên (Hình 1: ngôi sao $6$ cánh; Hình 2: ngôi sao $5$ cánh; Hình 3: ngôi sao $4$ cánh; Hình 4: lục giác đều; Hình 5: tam giác đều), số hình có tâm đối xứng là`,
  R`$3$`, [R`$2$`, R`$4$`, R`$5$`], 0,
  R`Hình 1, Hình 3, Hình 4 quay nửa vòng quanh tâm thì trùng với chính nó. Ngôi sao $5$ cánh và tam giác đều không có tâm đối xứng.`, { verify: '3', ...img('kha', 12) }), 'TH', 'Đếm hình có tâm đối xứng', 'Hình có tâm đối xứng'));

T2.push(nhan(tf(R`Cô Lan có $84$ quyển vở, $126$ chiếc bút và $210$ nhãn vở. Cô muốn chia hết số đồ đó thành các phần thưởng như nhau (mỗi loại chia đều cho các phần).`,
  [R`$\text{ƯCLN}(84,126,210)=42$.`, R`Số phần thưởng chia được phải là ước của $42$.`, R`Cô có thể chia thành $21$ phần thưởng và số phần này nhỏ hơn $20$.`, R`Nếu số phần thưởng nhiều hơn $10$ và ít hơn $20$ thì mỗi phần có $6$ quyển vở, $9$ chiếc bút và $15$ nhãn vở.`],
  [true, true, false, true],
  R`$84=2^2\cdot3\cdot7$, $126=2\cdot3^2\cdot7$, $210=2\cdot3\cdot5\cdot7$. a) Đúng: $\text{ƯCLN}=2\cdot3\cdot7=42$. b) Đúng. c) Sai: $21$ không nhỏ hơn $20$. d) Đúng: ước của $42$ nằm giữa $10$ và $20$ chỉ có $14$; $84:14=6$, $126:14=9$, $210:14=15$.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a,d=g(g(84,126),210);const s=[];for(let k=11;k<20;k++)if(d%k===0)s.push(k);return [d===42,[84,126,210].every(n=>n%d===0),21<20,s.length===1&&84/s[0]===6&&126/s[0]===9&&210/s[0]===15]})()' }), 'VD', 'Chia phần thưởng có điều kiện', 'Ước chung và ước chung lớn nhất', { thuc_te: true }));
T2.push(nhan(tf(R`Cho $M=2026-174-26$ và các số nguyên $a$, $b$, $c$. Xét tính đúng sai của các khẳng định sau:`,
  [R`$M=2026-(174+26)$.`, R`$M=2026-(174-26)$.`, R`$M=1826$.`, R`$(a-b+c)-(c-b)=a$.`],
  [true, false, true, true],
  R`a) Đúng theo quy tắc dấu ngoặc. b) Sai: $2026-(174-26)=2026-174+26=1878$. c) Đúng: $2026-200=1826$. d) Đúng: $a-b+c-c+b=a$.`,
  { verify: '(()=>{const M=2026-174-26;let ok=true;for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)for(let c=-5;c<=5;c++)if((a-b+c)-(c-b)!==a)ok=false;return [M===2026-(174+26),M===2026-(174-26),M===1826,ok]})()' }), 'TH', 'Vận dụng quy tắc dấu ngoặc', 'Quy tắc dấu ngoặc'));
T2.push(nhan(tf(R`Một mẻ bánh khi xếp vào các hộp $8$ chiếc, $10$ chiếc hoặc $12$ chiếc thì hộp cuối cùng đều còn thiếu $3$ chiếc mới đầy. Số bánh $n$ nhiều hơn $300$ và ít hơn $400$.`,
  [R`$n+3$ là bội chung của $8$, $10$ và $12$.`, R`$\text{BCNN}(8,10,12)=240$.`, R`Mẻ bánh có $363$ chiếc.`, R`Nếu xếp số bánh đó vào các hộp $7$ chiếc thì vừa đủ.`],
  [true, false, false, true],
  R`a) Đúng: thêm $3$ chiếc thì các hộp đều đầy. b) Sai: $\text{BCNN}(8,10,12)=2^3\cdot3\cdot5=120$. c) Sai: $n+3\in\{120;240;360;480;\dots\}$, $303<n+3<403$ nên $n+3=360$, $n=357$. d) Đúng: $357=7\cdot51$.`,
  { verify: '(()=>{let n;for(let k=301;k<400;k++)if([8,10,12].every(d=>(k+3)%d===0))n=k;let l=1;while(![8,10,12].every(d=>l%d===0))l++;return [[8,10,12].every(d=>(n+3)%d===0),l===240,n===363,n%7===0]})()' }), 'VD', 'Bài toán xếp hộp thiếu cùng một số', 'Bội chung và bội chung nhỏ nhất', { thuc_te: true }));
T2.push(nhan(tf(R`Một bãi đất hình chữ nhật dài $16$ m, rộng $10$ m. Một nửa bãi là khu vực quay đầu xe; nửa còn lại gồm $4$ chỗ đỗ ô tô hình bình hành có cạnh đáy $3$ m và hai góc hình tam giác bằng nhau để trồng hoa (hình bên).`,
  [R`Mỗi chỗ đỗ xe có diện tích $15\ \text{m}^2$.`, R`Bốn chỗ đỗ xe có tổng diện tích $48\ \text{m}^2$.`, R`Tổng diện tích trồng hoa là $20\ \text{m}^2$.`, R`Nếu tiền công trồng hoa là $90\,000$ đồng mỗi mét vuông thì phải trả $3\,600\,000$ đồng.`],
  [true, false, true, false],
  R`Nửa bãi để đỗ xe cao $5$ m. a) Đúng: $3\cdot5=15\ \text{m}^2$. b) Sai: $4\cdot15=60\ \text{m}^2$. c) Đúng: $16\cdot5-60=20\ \text{m}^2$. d) Sai: $20\cdot90\,000=1\,800\,000$ đồng.`,
  { verify: '(()=>{const one=3*5,all=4*one,hoa=16*5-all;return [one===15,all===48,hoa===20,hoa*90000===3600000]})()', ...img('kha', 16) }), 'VD', 'Tính diện tích bãi đỗ xe và chi phí', 'Diện tích hình bình hành, hình chữ nhật', { thuc_te: true }));

T2.push(nhan(sa(R`Tính một cách hợp lí: $(-47)\cdot 69+31\cdot(-47)$.`, ['-4700'], R`$(-47)\cdot(69+31)=(-47)\cdot100=-4700$.`, { verify: '(-47)*69+31*(-47)' }), 'TH', 'Tính hợp lí bằng tính chất phân phối', 'Phép nhân số nguyên'));
T2.push(nhan(sa(R`Tìm số nguyên $x$, biết $8-4\cdot(x-2)=44$.`, ['-7'], R`$4\cdot(x-2)=8-44=-36$ nên $x-2=-9$, do đó $x=-7$.`, { verify: '(()=>{for(let x=-100;x<100;x++)if(8-4*(x-2)===44)return x})()' }), 'TH', 'Tìm x trong biểu thức có ngoặc', 'Các phép tính với số nguyên'));
T2.push(nhan(sa(R`Một lô hàng có số chai nước trong khoảng từ $700$ đến $900$ chai. Nếu đóng vào các thùng $16$ chai, $20$ chai hoặc $25$ chai thì đều thừa $3$ chai. Lô hàng có bao nhiêu chai?`, ['803'],
  R`Gọi số chai là $n$ thì $n-3$ là bội chung của $16$, $20$, $25$. $\text{BCNN}=400$ và $697\le n-3\le 897$ nên $n-3=800$, $n=803$.`,
  { verify: '(()=>{const s=[];for(let n=700;n<=900;n++)if([16,20,25].every(d=>n%d===3))s.push(n);return s.length===1?s[0]:NaN})()' }), 'VD', 'Tìm số khi chia cho nhiều số cùng dư', 'Bội chung nhỏ nhất', { thuc_te: true }));
const M2 = new Set();
for (const [c, r] of CELLS) for (const [a, b] of [[c, r], [5 - c, r], [c, 5 - r], [5 - c, 5 - r]]) M2.add(a + ',' + b);
chk(M2.size - CELLS.length === 9, 'kha: cần tô thêm 9 ô');
T2.push(nhan(sa(R`Lưới ô vuông $6\times6$ ở hình bên đã tô $3$ ô. Cần tô thêm ít nhất bao nhiêu ô để hình gồm các ô được tô nhận cả hai đường thẳng $m$ và $n$ làm trục đối xứng?`, ['9'],
  R`Mỗi ô đã tô cần có đủ ba "bạn đối xứng": qua $m$, qua $n$ và qua cả hai, tạo thành một nhóm $4$ ô. Ba ô đã cho thuộc ba nhóm khác nhau nên cần $3\cdot4=12$ ô, phải tô thêm $12-3=9$ ô.`,
  { verify: '3*4-3', ...img('kha', 20) }), 'VD', 'Tô thêm ô để có hai trục đối xứng', 'Hình có trục đối xứng'));
T2.push(nhan(sa(R`Một khu vườn hình chữ nhật $12$ m $\times$ $8$ m có bốn bồn hoa hình thoi bằng nhau, mỗi bồn có hai đường chéo dài $4$ m và $3$ m (hình bên); phần còn lại trồng cỏ. Giá cỏ là $30\,000$ đồng mỗi mét vuông, tiền công trồng cỏ cả vườn là $250\,000$ đồng. Tổng số tiền phải trả là bao nhiêu NGHÌN đồng?`, ['2410'],
  R`Diện tích một bồn: $\dfrac{4\cdot3}{2}=6\ \text{m}^2$. Diện tích trồng cỏ: $12\cdot8-4\cdot6=72\ \text{m}^2$. Tiền: $72\cdot30+250=2410$ (nghìn đồng).`,
  { verify: '(12*8-4*4*3/2)*30+250', ...img('kha', 21) }), 'VD', 'Tính chi phí trồng cỏ', 'Diện tích hình chữ nhật, hình thoi', { thuc_te: true }));
T2.push(nhan(sa(R`Có bao nhiêu cặp số tự nhiên $(a;b)$ với $a<b$ thỏa mãn $\text{ƯCLN}(a,b)=6$ và $a+b=66$?`, ['5'],
  R`Đặt $a=6m$, $b=6n$ với $\text{ƯCLN}(m,n)=1$, $m<n$, $m+n=11$. Được $(1;10)$, $(2;9)$, $(3;8)$, $(4;7)$, $(5;6)$: có $5$ cặp.`,
  { verify: '(()=>{let c=0;for(let a=1;a<33;a++)if(gcd(a,66-a)===6)c++;return c})()' }), 'VD', 'Tìm hai số biết tổng và ƯCLN', 'Ước chung lớn nhất'));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(nhan(mc(R`Giá trị của tổng $S=1+2-3-4+5+6-7-8+\dots+97+98-99-100$ là`, R`$-100$`, [R`$0$`, R`$-99$`, R`$-200$`], 3,
  R`Nhóm $4$ số hạng liên tiếp: $1+2-3-4=-4$. Có $100:4=25$ nhóm nên $S=25\cdot(-4)=-100$.`,
  { verify: '(()=>{let s=0;for(let i=1;i<=100;i++)s+=((i-1)%4<2?i:-i);return s})()' }), 'VD', 'Tính tổng dãy số có quy luật dấu', 'Cộng, trừ số nguyên'));
T3.push(nhan(mc(R`Tổng tất cả các số nguyên $n$ để $n^2+3n-7$ chia hết cho $n-2$ là`, R`$8$`, [R`$4$`, R`$6$`, R`$0$`], 1,
  R`$n^2+3n-7=(n-2)(n+5)+3$ nên cần $3$ chia hết cho $n-2$: $n-2\in\{-3;-1;1;3\}$, tức $n\in\{-1;1;3;5\}$. Tổng bằng $8$.`,
  { verify: '(()=>{let s=0;for(let n=-500;n<=500;n++)if(n!==2&&(n*n+3*n-7)%(n-2)===0)s+=n;return s})()' }), 'VDC', 'Tìm n để biểu thức chia hết', 'Ước và bội của số nguyên'));
T3.push(nhan(mc(R`Số tự nhiên nhỏ nhất có ba chữ số, chia cho $12$ dư $7$ và chia cho $18$ dư $13$ là`, R`$103$`, [R`$113$`, R`$139$`, R`$108$`], 2,
  R`$a+5$ chia hết cho cả $12$ và $18$ nên $a+5$ là bội của $36$. Số $a$ nhỏ nhất có ba chữ số là $a=108-5=103$.`,
  { verify: '(()=>{for(let a=100;a<1000;a++)if(a%12===7&&a%18===13)return a})()' }), 'VD', 'Tìm số biết số dư khác nhau', 'Bội chung nhỏ nhất'));
T3.push(nhan(mc(R`Hai số tự nhiên $a<b$ có $\text{ƯCLN}(a,b)=5$ và $a\cdot b=300$. Giá trị lớn nhất của $a+b$ là`, R`$65$`, [R`$35$`, R`$305$`, R`$40$`], 0,
  R`Đặt $a=5m$, $b=5n$ với $\text{ƯCLN}(m,n)=1$, $mn=12$, $m<n$: $(1;12)$ hoặc $(3;4)$. Khi đó $a+b$ bằng $65$ hoặc $35$.`,
  { verify: '(()=>{let M=0;for(let a=1;a*a<300;a++)if(300%a===0&&gcd(a,300/a)===5)M=Math.max(M,a+300/a);return M})()' }), 'VD', 'Tìm hai số biết tích và ƯCLN', 'Ước chung lớn nhất'));
T3.push(nhan(mc(R`Số cặp số tự nhiên $(a;b)$ với $a>b$ thỏa mãn $\text{BCNN}(a,b)+\text{ƯCLN}(a,b)=19$ là`, R`$2$`, [R`$1$`, R`$3$`, R`$4$`], 0,
  R`Đặt $d=\text{ƯCLN}(a,b)$, $a=dm$, $b=dn$ ($\text{ƯCLN}(m,n)=1$, $m>n$). Khi đó $d(mn+1)=19$. Vì $mn+1>1$ nên $d=1$, $mn=18$: $(m;n)=(18;1)$ hoặc $(9;2)$. Có $2$ cặp.`,
  { verify: '(()=>{let c=0;for(let a=1;a<=40;a++)for(let b=1;b<a;b++){const d=gcd(a,b);if(a*b/d+d===19)c++}return c})()' }), 'VDC', 'Tìm hai số biết tổng BCNN và ƯCLN', 'Ước chung lớn nhất, bội chung nhỏ nhất'));
T3.push(nhan(mc(R`Với $x$, $y$ là các số nguyên, giá trị lớn nhất của biểu thức $C=100-(x+2)^2-(2y-3)^2$ là`, R`$99$`, [R`$100$`, R`$91$`, R`$98$`], 2,
  R`$(x+2)^2\ge0$, bằng $0$ khi $x=-2$. Vì $2y-3$ là số lẻ nên $(2y-3)^2\ge1$, bằng $1$ khi $y=1$ hoặc $y=2$. Vậy $C\le 99$. Đáp án $100$ sai vì $2y-3$ không thể bằng $0$.`,
  { verify: '(()=>{let M=-1e9;for(let x=-30;x<=30;x++)for(let y=-30;y<=30;y++)M=Math.max(M,100-(x+2)**2-(2*y-3)**2);return M})()' }), 'VDC', 'Tìm giá trị lớn nhất với biến nguyên', 'Bình phương số nguyên'));
T3.push(nhan(mc(R`Số cặp số nguyên $(x;y)$ thỏa mãn $(x-3)\cdot(2y+1)=14$ là`, R`$4$`, [R`$8$`, R`$2$`, R`$6$`], 1,
  R`$2y+1$ là ước lẻ của $14$ nên $2y+1\in\{-7;-1;1;7\}$, mỗi giá trị cho đúng một cặp $(x;y)$. Có $4$ cặp (số $8$ tính cả ước chẵn là sai).`,
  { verify: '(()=>{let c=0;for(let x=-50;x<=50;x++)for(let y=-50;y<=50;y++)if((x-3)*(2*y+1)===14)c++;return c})()' }), 'VD', 'Tìm cặp số nguyên từ tích', 'Ước của số nguyên'));
chk((() => { const a = [...Array(6).fill(1), ...Array(24).fill(-10)]; const top7 = sum([...a].sort((x, y) => y - x).slice(0, 7)); return top7 < 0 && sum(a) < 0 && a.filter((v) => v >= 0).length < 7; })(), 'gioi: ví dụ 30 số');
T3.push(nhan(mc(R`Cho $30$ số nguyên, biết tổng của $7$ số bất kì trong chúng là một số nguyên âm. Khẳng định nào sau đây luôn đúng?`,
  R`Tổng của $30$ số đó là số nguyên âm`, [R`Cả $30$ số đó đều là số nguyên âm`, R`Trong đó có ít nhất $7$ số không âm`, R`Tổng của $30$ số đó là số nguyên dương`], 3,
  R`Không thể có từ $7$ số không âm trở lên (vì tổng $7$ số đó sẽ không âm). Vậy có ít nhất $24$ số âm. Lấy $7$ số gồm tất cả các số không âm (nhiều nhất $6$) và thêm vài số âm: tổng âm; các số còn lại đều âm nên tổng cả $30$ số âm. Khẳng định "cả $30$ số đều âm" sai, ví dụ $6$ số $1$ và $24$ số $-10$.`), 'VDC', 'Suy luận về dấu của tổng', 'Phép cộng số nguyên'));
T3.push(nhan(mc(R`Một chiếc chụp đèn để hở trên và dưới, xung quanh là $6$ tấm kính bằng nhau, mỗi tấm hình thang cân có đáy lớn $16$ cm, đáy nhỏ $10$ cm, chiều cao $25$ cm (hình bên). Diện tích kính cần dùng cho một chiếc chụp đèn là`,
  R`$1950\ \text{cm}^2$`, [R`$3900\ \text{cm}^2$`, R`$325\ \text{cm}^2$`, R`$1300\ \text{cm}^2$`], 2,
  R`Một tấm: $\dfrac{(16+10)\cdot25}{2}=325\ \text{cm}^2$. Sáu tấm: $6\cdot325=1950\ \text{cm}^2$.`, img('gioi', 9)), 'VD', 'Tính diện tích kính làm chụp đèn', 'Diện tích hình thang cân', { thuc_te: true }));
T3.push(nhan(mc(R`Khu vườn hình chữ nhật $ABCD$ có lối đi hình bình hành $MNPQ$ với $MN=5$ m, $NP=15$ m (hình bên). Chiều cao của hình bình hành $MNPQ$ ứng với cạnh $NP$ là`,
  R`$4$ m`, [R`$12$ m`, R`$5$ m`, R`$3$ m`], 0,
  R`Chiều cao ứng với cạnh $MN$ bằng chiều rộng vườn $12$ m nên diện tích lối đi là $5\cdot12=60\ \text{m}^2$. Chiều cao ứng với $NP$: $60:15=4$ (m).`, { verify: '5*12/15', ...img('gioi', 10) }), 'VD', 'Tính chiều cao thứ hai của hình bình hành', 'Diện tích hình bình hành', { thuc_te: true }));
T3.push(nhan(mc(R`Trong sáu hình ở hình bên (Hình 1: hình chữ nhật; Hình 2: hình thoi; Hình 3: ngôi sao $5$ cánh; Hình 4: hình bình hành; Hình 5: lục giác đều; Hình 6: chong chóng bốn cánh), số hình vừa có trục đối xứng vừa có tâm đối xứng là`,
  R`$3$`, [R`$2$`, R`$4$`, R`$5$`], 3,
  R`Hình chữ nhật, hình thoi, lục giác đều có cả hai. Ngôi sao $5$ cánh chỉ có trục đối xứng; hình bình hành và chong chóng chỉ có tâm đối xứng.`, { verify: '3', ...img('gioi', 11) }), 'TH', 'Phân loại hình theo tính đối xứng', 'Trục đối xứng, tâm đối xứng'));
T3.push(nhan(mc(R`Một mảnh đất hình vuông, nếu tăng một cạnh thêm $6$ m và giảm cạnh kề với nó đi $4$ m thì được mảnh đất hình chữ nhật có diện tích không đổi. Diện tích mảnh đất hình vuông là`,
  R`$144\ \text{m}^2$`, [R`$100\ \text{m}^2$`, R`$24\ \text{m}^2$`, R`$576\ \text{m}^2$`], 1,
  R`Gọi cạnh hình vuông là $a$ (m). Ta có $(a+6)\cdot(a-4)=a\cdot a$, tức $a\cdot a+2a-24=a\cdot a$ nên $2a=24$, $a=12$. Diện tích $144\ \text{m}^2$.`,
  {}), 'VD', 'Tìm cạnh hình vuông khi thay đổi kích thước', 'Diện tích hình vuông, hình chữ nhật', { thuc_te: true }));

T3.push(nhan(tf(R`Với $n$ là số nguyên, cho $A=(n-2026)\cdot(n-2029)+15$.`,
  [R`$A$ luôn là số lẻ.`, R`Nếu $n$ chia cho $3$ dư $1$ thì $A$ chia hết cho $3$.`, R`Tồn tại số nguyên $n$ để $A$ chia hết cho $9$.`, R`Nếu $n$ chia hết cho $3$ thì $A$ chia cho $3$ dư $1$.`],
  [true, true, false, true],
  R`Đặt $m=n-2026$ thì $A=m(m-3)+15$. a) Đúng: $m$ và $m-3$ khác tính chẵn lẻ nên tích chẵn, cộng $15$ được số lẻ. b) Đúng: $2026$ chia $3$ dư $1$ nên $m$ chia hết cho $3$, suy ra $A$ chia hết cho $3$. c) Sai: nếu $m=3k$ thì $A=9k(k-1)+15$, chia $9$ dư $6$; nếu $m$ không chia hết cho $3$ thì $A$ không chia hết cho $3$. d) Đúng: khi đó $m$ và $m-3$ cùng chia $3$ dư $2$, tích chia $3$ dư $1$.`,
  { verify: '(()=>{const md=(x,d)=>((x%d)+d)%d;let a=true,b=true,c=false,d=true;for(let n=-300;n<=4500;n++){const A=(n-2026)*(n-2029)+15;if(md(A,2)!==1)a=false;if(md(n,3)===1&&md(A,3)!==0)b=false;if(md(A,9)===0)c=true;if(md(n,3)===0&&md(A,3)!==1)d=false}return [a,b,c,d]})()' }), 'VDC', 'Xét tính chia hết của biểu thức tích', 'Tính chất chia hết'));
T3.push(nhan(tf(R`Cho $a$, $b$ là các số nguyên và $P=(a+4b)\cdot(2a+3b)$.`,
  [R`$2\cdot(a+4b)-(2a+3b)=5b$.`, R`Nếu $a+4b$ chia hết cho $5$ thì $2a+3b$ cũng chia hết cho $5$.`, R`Nếu $P$ chia hết cho $5$ thì $P$ chia hết cho $25$.`, R`Nếu $P$ chia hết cho $5$ thì $P$ chia hết cho $125$.`],
  [true, true, true, false],
  R`a) Đúng. b) Đúng: $2a+3b=2(a+4b)-5b$. c) Đúng: vì $5$ là số nguyên tố nên một trong hai thừa số chia hết cho $5$; do $2a+3b=2(a+4b)-5b$ nên khi đó cả hai cùng chia hết cho $5$. d) Sai: với $a=b=1$ thì $P=25$, không chia hết cho $125$.`,
  { verify: '(()=>{const md=(x,d)=>((x%d)+d)%d;let a1=true,b1=true,c1=true,d1=true;for(let a=-60;a<=60;a++)for(let b=-60;b<=60;b++){const u=a+4*b,v=2*a+3*b,P=u*v;if(2*u-v!==5*b)a1=false;if(md(u,5)===0&&md(v,5)!==0)b1=false;if(md(P,5)===0&&md(P,25)!==0)c1=false;if(md(P,5)===0&&md(P,125)!==0)d1=false}return [a1,b1,c1,d1]})()' }), 'VDC', 'Chứng minh chia hết với số nguyên', 'Tính chất chia hết; số nguyên tố'));
T3.push(nhan(tf(R`Một trường tổ chức cho học sinh đi trải nghiệm. Số học sinh là số có ba chữ số, lớn hơn $500$; nếu xếp lên các xe $36$ chỗ, $40$ chỗ hoặc $45$ chỗ (chỉ tính chỗ cho học sinh) thì đều vừa đủ.`,
  [R`$\text{BCNN}(36,40,45)=360$.`, R`Trường có $360$ học sinh tham gia.`, R`Nếu dùng xe $45$ chỗ thì cần $16$ xe.`, R`Nếu dùng xe $30$ chỗ thì xếp vừa đủ $24$ xe.`],
  [true, false, true, true],
  R`$36=2^2\cdot3^2$, $40=2^3\cdot5$, $45=3^2\cdot5$. a) Đúng: $\text{BCNN}=2^3\cdot3^2\cdot5=360$. b) Sai: số học sinh là bội của $360$, lớn hơn $500$ và nhỏ hơn $1000$, tức $720$. c) Đúng: $720:45=16$. d) Đúng: $720:30=24$.`,
  { verify: '(()=>{let l=1;while(![36,40,45].every(d=>l%d===0))l++;let n;for(let k=501;k<1000;k++)if(k%l===0)n=k;return [l===360,n===360,n/45===16,n/30===24]})()' }), 'VD', 'Tìm số học sinh từ bội chung', 'Bội chung và bội chung nhỏ nhất', { thuc_te: true }));
T3.push(nhan(tf(R`Cho hình vuông $ABCD$ cạnh $12$ cm. Trên các cạnh $AB$, $BC$, $CD$, $DA$ lần lượt lấy các điểm $E$, $F$, $G$, $H$ sao cho $AE=BF=CG=DH=4$ cm (hình bên).`,
  [R`Diện tích tam giác vuông $AEH$ là $16\ \text{cm}^2$.`, R`Diện tích tứ giác $EFGH$ là $80\ \text{cm}^2$.`, R`Đường thẳng $AC$ là trục đối xứng của tứ giác $EFGH$.`, R`Giao điểm của $AC$ và $BD$ là tâm đối xứng của tứ giác $EFGH$.`],
  [true, true, false, true],
  R`a) Đúng: $AH=12-4=8$ cm nên diện tích $\dfrac{4\cdot8}{2}=16\ \text{cm}^2$. b) Đúng: $144-4\cdot16=80\ \text{cm}^2$. c) Sai: lấy đối xứng qua $AC$ thì $E$ thành điểm trên $AD$ cách $A$ là $4$ cm, không phải đỉnh nào của $EFGH$. d) Đúng: $EFGH$ là hình vuông có tâm trùng tâm của $ABCD$.`,
  { verify: '(()=>{const P=[[4,0],[12,4],[8,12],[0,8]],has=q=>P.some(p=>p[0]===q[0]&&p[1]===q[1]);let s=0;P.forEach((p,i)=>{const q=P[(i+1)%4];s+=p[0]*q[1]-q[0]*p[1]});return [4*(12-4)/2===16,Math.abs(s)/2===80,P.every(p=>has([p[1],p[0]])),P.every(p=>has([12-p[0],12-p[1]]))]})()', ...img('gioi', 16) }), 'VD', 'Diện tích và đối xứng của hình nội tiếp hình vuông', 'Diện tích tam giác vuông, hình vuông; đối xứng'));

T3.push(nhan(sa(R`Tính tổng tất cả các số nguyên $x$ thỏa mãn $(2x-1)^2-4=45$.`, ['1'],
  R`$(2x-1)^2=49$ nên $2x-1=7$ hoặc $2x-1=-7$, tức $x=4$ hoặc $x=-3$. Tổng bằng $1$.`,
  { verify: '(()=>{let s=0;for(let x=-100;x<=100;x++)if((2*x-1)**2-4===45)s+=x;return s})()' }), 'VD', 'Tìm x trong đẳng thức có bình phương', 'Lũy thừa và số nguyên'));
T3.push(nhan(sa(R`Với $x$ là số nguyên, tìm giá trị nhỏ nhất của biểu thức $B=(2x-7)^2-10$.`, ['-9'],
  R`$2x-7$ là số lẻ nên $(2x-7)^2\ge1$, bằng $1$ khi $x=3$ hoặc $x=4$. Vậy $B$ nhỏ nhất bằng $-9$.`,
  { verify: '(()=>{let m=1e9;for(let x=-100;x<=100;x++)m=Math.min(m,(2*x-7)**2-10);return m})()' }), 'VD', 'Tìm giá trị nhỏ nhất với biến nguyên', 'Bình phương số nguyên'));
T3.push(nhan(sa(R`Trong các cặp số nguyên $(x;y)$ thỏa mãn $xy-3x+2y=11$, giá trị lớn nhất của $x+y$ là bao nhiêu?`, ['7'],
  R`$x(y-3)+2(y-3)=5$, tức $(x+2)(y-3)=5$. Các cặp $(x;y)$: $(-1;8)$, $(3;4)$, $(-3;-2)$, $(-7;2)$. Giá trị lớn nhất của $x+y$ là $7$.`,
  { verify: '(()=>{let M=-1e9;for(let x=-200;x<=200;x++)for(let y=-200;y<=200;y++)if(x*y-3*x+2*y===11)M=Math.max(M,x+y);return M})()' }), 'VDC', 'Tìm cặp số nguyên bằng phân tích thành tích', 'Ước của số nguyên'));
T3.push(nhan(sa(R`Trên lưới ô vuông (mỗi ô cạnh $1$ cm), hình bên vẽ một phần tư của một hình nhận cả hai đường thẳng $a$ và $b$ làm trục đối xứng. Phần đã vẽ được giới hạn bởi các nét đậm. Tính diện tích của cả hình hoàn chỉnh (đơn vị: $\text{cm}^2$).`, ['28'],
  R`Phần đã vẽ chia thành hình thang vuông rộng $2$ cm có hai đáy $3$ cm, $2$ cm (diện tích $5\ \text{cm}^2$) và tam giác vuông hai cạnh góc vuông $2$ cm (diện tích $2\ \text{cm}^2$), tổng $7\ \text{cm}^2$. Cả hình: $4\cdot7=28\ \text{cm}^2$.`,
  { verify: '4*((3+2)*2/2+2*2/2)', ...img('gioi', 20) }), 'VD', 'Hoàn thiện hình có hai trục đối xứng và tính diện tích', 'Hình có trục đối xứng; diện tích'));
T3.push(nhan(sa(R`Bác Bình dùng đúng $20$ m lưới để rào một khu đất hình chữ nhật có một cạnh là bức tường (không cần rào cạnh đó, hình bên). Các cạnh của khu đất có độ dài là số tự nhiên (đơn vị: mét). Diện tích lớn nhất của khu đất là bao nhiêu mét vuông?`, ['50'],
  R`Gọi $r$ là cạnh vuông góc với tường thì cạnh song song với tường dài $20-2r$. Diện tích $r\cdot(20-2r)$ với $r=1,\dots,9$ lần lượt là $18;32;42;48;50;48;42;32;18$. Lớn nhất là $50\ \text{m}^2$ (khi $r=5$).`,
  { verify: '(()=>{let M=0;for(let r=1;r<10;r++)M=Math.max(M,r*(20-2*r));return M})()', ...img('gioi', 21) }), 'VDC', 'Tìm diện tích lớn nhất khi rào ba cạnh', 'Chu vi, diện tích hình chữ nhật', { thuc_te: true }));
T3.push(nhan(sa(R`Ba bánh răng có $24$ răng, $40$ răng và $60$ răng cùng ăn khớp với một bánh răng dẫn động, mỗi bánh đánh dấu một răng ở vị trí khớp. Cả ba quay theo cùng số răng chuyển qua vị trí khớp. Từ lúc bắt đầu đến khi cả ba răng đánh dấu cùng trở lại vị trí khớp lần đầu, tổng số vòng quay của ba bánh răng là bao nhiêu?`, ['10'],
  R`Số răng đã chuyển qua là $\text{BCNN}(24,40,60)=120$. Số vòng: $120:24=5$, $120:40=3$, $120:60=2$; tổng $10$ vòng.`,
  { verify: '(()=>{let l=1;while(![24,40,60].every(d=>l%d===0))l++;return l/24+l/40+l/60})()' }), 'VD', 'Bài toán bánh răng', 'Bội chung nhỏ nhất', { thuc_te: true }));

chk((-212) - (-287) === 75, 'tb: tuổi thọ 75');
chk(30 * 14 - 4 * 14 === 364, 'kha: đất trồng rau 364');
chk(6 * (16 + 10) * 25 / 2 === 1950, 'gioi: kính 1950');
chk(range(5, 200).filter((a) => (a + 6) * (a - 4) === a * a).map((a) => a * a).join() === '144', 'gioi: hình vuông 144');

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): ước chung, bội chung, số nguyên, quy tắc dấu ngoặc, chu vi và diện tích tứ giác, trục đối xứng và tâm đối xứng.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: bài toán ƯCLN, BCNN thực tế, tính toán và tìm x với số nguyên, diện tích trong thực tế, hình đối xứng.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: chia hết với số nguyên, tìm cặp số nguyên, giá trị lớn nhất – nhỏ nhất, bài toán diện tích và đối xứng nâng cao.',
  },
});
