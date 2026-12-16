// Ôn tập học kì I Toán 8 — bộ 3 (Đề 7–9), theo đề cương THCS Giảng Võ 2 (Hà Nội) 2026–2027.
// Phạm vi: hằng đẳng thức, phân tích đa thức thành nhân tử, định lí Thalès, đường trung bình, thu thập và phân loại dữ liệu.
// Chạy:  node de-thi/toan-8/sinh-de/on-tap-hk1-03.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { dot, wrap, arrow } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, lbl, poly, arc, right, tick, lerp, dimH, dimV, foot, RED, BLUE } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 8, HK = 1, BO = 3;
const FIG = 'hinh/on-tap-hk1-03';
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });

// Hai đa thức bằng nhau tại nhiều bộ giá trị (dùng để tự kiểm đáp án và phương án nhiễu).
const PTS = [[2, 3, 5], [-1, 4, 2], [7, -2, 3], [0.5, 1.5, -4], [-3, -5, 1], [11, 6, -7]];
const same = (f, g) => PTS.every(([a, b, c]) => Math.abs(f(a, b, c) - g(a, b, c)) < 1e-6 * (1 + Math.abs(f(a, b, c))));
const chkMc = (name, f, ok, wrong) => chk(same(f, ok) && wrong.every((w) => !same(f, w)), name);

// ---------------- HÌNH ----------------
const H = {};
const names = (list) => list.map(([P, s, dx, dy]) => dot(...P) + T(P, s, dx, dy)).join('');
const len = (x, y, s, o = {}) => lbl(x, y, s, { size: 16, ...o });

{ // tb 8: MN // BC
  const A = [180, 45], B = [60, 270], C = [360, 270], M = lerp(A, B, 1 / 3), N = lerp(A, C, 1 / 3);
  let s = poly([A, B, C]) + seg(M, N);
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [M, 'M', -16, 0], [N, 'N', 16, -4]]);
  s += len(137, 77, '3') + len(78, 190, '6') + len(228, 74, '4') + len(322, 185, 'x');
  H['tb-cau-08'] = wrap(420, 300, s);
}
{ // tb 10: thang chữ A
  const A = [200, 40], B = [80, 270], C = [320, 270], M = lerp(A, B, 0.5), N = lerp(A, C, 0.5);
  let s = seg(A, B, { w: 4 }) + seg(A, C, { w: 4 }) + seg(M, N, { w: 4, color: BLUE }) + seg([40, 272], [360, 272], { w: 1 });
  s += tick(A, M) + tick(M, B) + tick(A, N, 2) + tick(N, C, 2);
  s += names([[A, 'A', 0, -16], [B, 'B', -16, -6], [C, 'C', 16, -6], [M, 'M', -18, 0], [N, 'N', 18, 0]]);
  s += len(200, 140, '?', { fill: RED }) + dimH(80, 320, 300, '84 cm');
  H['tb-cau-10'] = wrap(400, 325, s);
}
{ // tb 15: ba đường trung bình, AB = 10, AC = 12, BC = 14
  const k = 24, B = [50, 280], C = [50 + 14 * k, 280];
  const xa = (100 + 196 - 144) / 28, ya = Math.sqrt(100 - xa * xa), A = [50 + xa * k, 280 - ya * k];
  const M = lerp(A, B, 0.5), N = lerp(A, C, 0.5), P = lerp(B, C, 0.5);
  let s = poly([A, B, C]) + seg(M, N) + seg(N, P) + seg(P, M);
  s += tick(A, M) + tick(M, B) + tick(A, N, 2) + tick(N, C, 2) + tick(B, P, 3) + tick(P, C, 3);
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [M, 'M', -18, -2], [N, 'N', 18, -2], [P, 'P', 0, 18]]);
  H['tb-cau-15'] = wrap(440, 310, s);
}
{ // tb 21: đo chiều cao cây, MN // CB
  const k = 60, A = [90, 270], M = [90 + 1.8 * k, 270], C = [90 + 5.4 * k, 270], N = [90, 270 - 1.2 * k], B = [90, 270 - 3.6 * k];
  let s = seg(A, C) + seg(A, B, { w: 3 }) + seg(B, C, { color: '#e8711a' }) + seg(N, M, { color: '#e8711a' }) + right(A, B, C);
  s += names([[A, 'A', -14, 14], [B, 'B', 0, -16], [C, 'C', 14, 10], [N, 'N', 14, -8], [M, 'M', 0, -16]]);
  s += dimV(45, N[1], A[1], '1,2 m') + dimV(45, B[1], N[1], 'x') + dimH(A[0], M[0], 302, '1,8 m') + dimH(M[0], C[0], 302, '3,6 m');
  H['tb-cau-21'] = wrap(450, 325, s);
}
{ // tb 22: bập bênh
  const A = [60, 260], B = [220, 260], C = [380, 260], E = [220, 170], D = [60, 80];
  let s = seg([35, 260], [410, 260], { w: 2.5 }) + seg(D, C, { w: 4, color: BLUE }) + seg(B, E, { w: 3 }) + seg(A, D, { dash: '6 5' }) + right(A, D, C) + right(B, E, C);
  s += names([[A, 'A', 0, 18], [B, 'B', 0, 18], [C, 'C', 0, 18], [D, 'D', -16, -4], [E, 'E', 4, -18]]);
  s += len(228, 218, '45 cm', { anchor: 'start' }) + len(70, 170, '?', { anchor: 'start', fill: RED });
  H['tb-cau-22'] = wrap(440, 295, s);
}

{ // kha 8: hình thang, EF // CD
  const A = [120, 55], B = [290, 55], C = [380, 270], D = [50, 270], E = lerp(A, D, 0.4), F = lerp(B, C, 0.4);
  let s = poly([A, B, C, D]) + seg(E, F);
  s += names([[A, 'A', -10, -14], [B, 'B', 10, -14], [C, 'C', 14, 8], [D, 'D', -14, 8], [E, 'E', -18, 0], [F, 'F', 18, -2]]);
  s += len(82, 98, '4') + len(45, 206, '6') + len(326, 92, 'x');
  H['kha-cau-08'] = wrap(430, 295, s);
}
{ // kha 9: góc CNM = góc CBA
  const A = [180, 45], B = [50, 270], C = [390, 270], N = lerp(B, C, 0.4), M = lerp(C, A, 0.6);
  let s = poly([A, B, C]) + seg(M, N) + arc(B, C, A, 24, '') + arc(N, C, M, 24, '');
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [N, 'N', 0, 18], [M, 'M', 16, -6]]);
  s += len(233, 70, '3') + len(355, 185, 'x') + len(118, 290, '4') + len(288, 290, '6');
  H['kha-cau-09'] = wrap(430, 310, s);
}
{ // kha 15: AD = DK = KC, M là trung điểm BC
  const A = [150, 45], B = [45, 270], C = [390, 270], M = lerp(B, C, 0.5), D = lerp(A, C, 1 / 3), K = lerp(A, C, 2 / 3), I = lerp(A, M, 0.5);
  let s = poly([A, B, C]) + seg(A, M) + seg(B, D) + seg(M, K);
  s += tick(A, D) + tick(D, K) + tick(K, C) + tick(B, M, 2) + tick(M, C, 2);
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [M, 'M', 0, 18], [D, 'D', 14, -10], [K, 'K', 14, -10], [I, 'I', -14, -8]]);
  H['kha-cau-15'] = wrap(430, 305, s);
}
{ // kha 21: đo khoảng cách qua sông, AB // EF
  const A = [110, 170], B = [110, 50], C = [390, 310], F = lerp(A, C, 0.6), E = lerp(B, C, 0.6);
  let s = '<rect x="20" y="66" width="420" height="88" fill="#bfe3f7"/>' + len(385, 110, 'sông', { fill: BLUE });
  s += seg(A, B, { dash: '7 5' }) + seg(B, C, { dash: '7 5' }) + seg(A, C) + seg(E, F);
  s += names([[A, 'A', -16, 4], [B, 'B', -16, -2], [C, 'C', 14, 6], [E, 'E', 16, -8], [F, 'F', -10, 17]]);
  s += len(178, 226, '45 m') + len(318, 298, '30 m') + len(356, 250, '36 m');
  H['kha-cau-21'] = wrap(460, 335, s);
}
{ // kha 22: khung cửa sổ
  let s = '<rect x="80" y="40" width="240" height="240" fill="#d9a066" stroke="#000" stroke-width="2"/><rect x="110" y="70" width="180" height="180" fill="#dff1fb" stroke="#000" stroke-width="2"/>';
  s += len(200, 160, 'kính');
  s += arrow(200, 55, 200, 41, { w: 1.2, size: 7 }) + arrow(200, 55, 200, 69, { w: 1.2, size: 7 }) + len(218, 55, 'y');
  s += arrow(95, 160, 81, 160, { w: 1.2, size: 7 }) + arrow(95, 160, 109, 160, { w: 1.2, size: 7 }) + len(95, 144, 'y');
  s += dimH(80, 320, 308, 'x');
  H['kha-cau-22'] = wrap(360, 332, s);
}

{ // gioi 8: hình thang, MN qua O song song đáy
  const A = [95, 55], B = [275, 55], C = [350, 265], D = [80, 265];
  const O = lerp(A, C, 6 / 15), M = lerp(A, D, 6 / 15), N = lerp(B, C, 6 / 15);
  let s = poly([A, B, C, D]) + seg(A, C) + seg(B, D) + seg(M, N);
  s += names([[A, 'A', -10, -14], [B, 'B', 10, -14], [C, 'C', 14, 8], [D, 'D', -14, 8], [M, 'M', -18, 0], [N, 'N', 18, -2], [O, 'O', 0, -18]]);
  s += len(185, 36, '6 cm') + len(215, 286, '9 cm');
  H['gioi-cau-08'] = wrap(400, 305, s);
}
{ // gioi 9
  const A = [150, 45], B = [40, 270], C = [400, 270], D = lerp(B, C, 1 / 3), E = lerp(A, D, 0.5), F = lerp(A, C, 0.25);
  let s = poly([A, B, C]) + seg(A, D) + seg(B, F) + tick(A, E) + tick(E, D);
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [D, 'D', 0, 18], [E, 'E', -12, -12], [F, 'F', 16, -8]]);
  H['gioi-cau-09'] = wrap(440, 305, s);
}
{ // gioi 10: hai trung tuyến BD, CE
  const A = [185, 40], B = [45, 270], C = [395, 270], D = lerp(A, C, 0.5), E = lerp(A, B, 0.5);
  const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], I = lerp(B, G, 0.5), K = lerp(C, G, 0.5);
  let s = poly([A, B, C]) + seg(B, D) + seg(C, E) + seg(E, D) + seg(I, K);
  s += tick(A, E) + tick(E, B) + tick(A, D, 2) + tick(D, C, 2);
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [D, 'D', 16, -6], [E, 'E', -16, -6], [G, 'G', 0, -18], [I, 'I', -2, 18], [K, 'K', 2, 18]]);
  H['gioi-cau-10'] = wrap(440, 300, s);
}
{ // gioi 15: A(0;0), B(0;12), C(16;0)
  const k = 15, P0 = (x, y) => [80 + x * k, 230 - y * k];
  const A = P0(0, 0), B = P0(0, 12), C = P0(16, 0), M = P0(0, 6), N = P0(8, 6), E = P0(8, 0), P = P0(8, -6), D = P0(0, -12);
  let s = poly([A, B, C]) + seg(A, D) + seg(M, N) + seg(N, P) + seg(A, N) + seg(C, D) + right(A, B, C) + seg(A, P);
  s += tick(N, E) + tick(E, P) + tick(A, E, 2) + tick(E, C, 2);
  s += names([[A, 'A', -16, 0], [B, 'B', -14, -8], [C, 'C', 16, 4], [M, 'M', -18, 0], [N, 'N', 10, -14], [E, 'E', 12, 16], [P, 'P', 12, 14], [D, 'D', -16, 6]]);
  H['gioi-cau-15'] = wrap(360, 445, s);
}
{ // gioi 21: cột đèn và bóng người
  const k = 60, O = [70, 340], L = [70, 340 - 4.8 * k], Fp = [70 + 3 * k, 340], Hd = [70 + 3 * k, 340 - 1.6 * k], Tp = [70 + 4.5 * k, 340];
  let s = seg([40, 340], [380, 340], { w: 1.5 }) + seg(O, L, { w: 4 }) + seg(Fp, Hd, { w: 4, color: BLUE }) + seg(L, Tp, { color: '#e8711a', dash: '8 5' });
  s += `<circle cx="${L[0]}" cy="${L[1]}" r="9" fill="#ffd54a" stroke="#000"/>` + right(O, L, Tp) + right(Fp, Hd, Tp);
  s += names([[O, 'A', -14, 14], [L, 'B', -18, -6], [Fp, 'C', 0, 18], [Hd, 'D', 16, -6], [Tp, 'E', 10, 18]]);
  s += dimV(32, L[1], O[1], '4,8 m') + len(Fp[0] - 8, 295, '1,6 m', { anchor: 'end' }) + dimH(O[0], Fp[0], 378, '3 m') + dimH(Fp[0], Tp[0], 378, 'x');
  H['gioi-cau-21'] = wrap(410, 400, s);
}
{ // gioi 22: đường thẳng qua trọng tâm song song BC
  const kk = 20, B = [40, 270], C = [40 + 18 * kk, 270];
  const xa = (144 + 324 - 225) / 36, ya = Math.sqrt(144 - xa * xa), A = [40 + xa * kk, 270 - ya * kk];
  const M = lerp(A, B, 2 / 3), N = lerp(A, C, 2 / 3), P = lerp(B, C, 0.5), G = lerp(A, P, 2 / 3);
  let s = poly([A, B, C]) + seg(M, N) + seg(A, P, { dash: '7 5' }) + tick(B, P) + tick(P, C);
  s += names([[A, 'A', 0, -16], [B, 'B', -14, 8], [C, 'C', 14, 8], [M, 'M', -18, 0], [N, 'N', 18, -2], [G, 'G', 14, -14], [P, 'P', 0, 18]]);
  H['gioi-cau-22'] = wrap(440, 300, s);
}

// =====================================================================
// MỨC ĐỘ 1 (tb)
// =====================================================================
const T1 = [], T2 = [], T3 = [];
const add = (list, muc, dang, kt, q, o) => list.push(nhan(q, muc, dang, kt, o));

chkMc('tb1', (x) => (x - 4) ** 2, (x) => x * x - 8 * x + 16, [(x) => x * x - 16, (x) => x * x + 8 * x + 16, (x) => x * x - 4 * x + 16]);
add(T1, 'NB', 'Khai triển bình phương của một hiệu', 'Hằng đẳng thức đáng nhớ', mc(R`Khai triển $(x-4)^2$ ta được`,
  R`$x^2-8x+16$`, [R`$x^2-16$`, R`$x^2+8x+16$`, R`$x^2-4x+16$`], 2,
  R`$(x-4)^2=x^2-2\cdot x\cdot 4+4^2=x^2-8x+16$. Chú ý $(x-4)^2$ khác $x^2-16$.`));
chkMc('tb2', (x, y) => (3 * x - y) * (3 * x + y), (x, y) => 9 * x * x - y * y, [(x, y) => 3 * x * x - y * y, (x, y) => 9 * x * x + y * y, (x, y) => (3 * x - y) ** 2]);
add(T1, 'NB', 'Nhân hai nhị thức dạng hiệu hai bình phương', 'Hằng đẳng thức đáng nhớ', mc(R`Kết quả của phép nhân $(3x-y)(3x+y)$ là`,
  R`$9x^2-y^2$`, [R`$3x^2-y^2$`, R`$9x^2+y^2$`, R`$9x^2-6xy+y^2$`], 0,
  R`Áp dụng $(A-B)(A+B)=A^2-B^2$ với $A=3x$, $B=y$: $(3x)^2-y^2=9x^2-y^2$.`));
chkMc('tb3', (x) => (x + 2) ** 3, (x) => x ** 3 + 6 * x * x + 12 * x + 8, [(x) => x ** 3 + 8, (x) => x ** 3 + 2 * x * x + 4 * x + 8, (x) => x ** 3 + 6 * x * x + 6 * x + 8]);
add(T1, 'NB', 'Khai triển lập phương của một tổng', 'Hằng đẳng thức đáng nhớ', mc(R`Khai triển $(x+2)^3$ ta được`,
  R`$x^3+6x^2+12x+8$`, [R`$x^3+8$`, R`$x^3+2x^2+4x+8$`, R`$x^3+6x^2+6x+8$`], 3,
  R`$(x+2)^3=x^3+3x^2\cdot 2+3x\cdot 2^2+2^3=x^3+6x^2+12x+8$.`));
chkMc('tb4', (x) => x ** 3 - 8, (x) => (x - 2) * (x * x + 2 * x + 4), [(x) => (x - 2) ** 3, (x) => (x - 2) * (x * x + 4 * x + 4), (x) => (x + 2) * (x * x - 2 * x + 4)]);
add(T1, 'NB', 'Viết hiệu hai lập phương dưới dạng tích', 'Hằng đẳng thức đáng nhớ', mc(R`Đa thức $x^3-8$ được viết dưới dạng tích là`,
  R`$(x-2)\left(x^2+2x+4\right)$`, [R`$(x-2)^3$`, R`$(x-2)\left(x^2+4x+4\right)$`, R`$(x+2)\left(x^2-2x+4\right)$`], 1,
  R`$x^3-8=x^3-2^3=(x-2)\left(x^2+2x+4\right)$.`));
chkMc('tb5', (x) => 4 * x ** 3 - 10 * x * x, (x) => 2 * x * x * (2 * x - 5), [(x) => 2 * x * (2 * x - 5), (x) => 2 * x * x * (2 * x - 10), (x) => 2 * x * x * (2 * x + 5)]);
add(T1, 'NB', 'Phân tích đa thức bằng cách đặt nhân tử chung', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $4x^3-10x^2$ thành nhân tử ta được`,
  R`$2x^2(2x-5)$`, [R`$2x(2x-5)$`, R`$2x^2(2x-10)$`, R`$2x^2(2x+5)$`], 1,
  R`Nhân tử chung là $2x^2$: $4x^3=2x^2\cdot 2x$ và $10x^2=2x^2\cdot 5$, nên $4x^3-10x^2=2x^2(2x-5)$.`));
chkMc('tb6', (x, y) => x * x + x * y - 4 * x - 4 * y, (x, y) => (x + y) * (x - 4), [(x, y) => (x - y) * (x - 4), (x, y) => (x + y) * (x + 4), (x, y) => (x - y) * (x + 4)]);
add(T1, 'TH', 'Phân tích đa thức bằng cách nhóm hạng tử', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $x^2+xy-4x-4y$ thành nhân tử ta được`,
  R`$(x+y)(x-4)$`, [R`$(x-y)(x-4)$`, R`$(x+y)(x+4)$`, R`$(x-y)(x+4)$`], 3,
  R`$x^2+xy-4x-4y=x(x+y)-4(x+y)=(x+y)(x-4)$.`));
chkMc('tb7', (x) => x * x + 10 * x + 25, (x) => (x + 5) ** 2, [(x) => (x - 5) ** 2, (x) => (x + 5) * (x - 5), (x) => (x + 25) ** 2]);
add(T1, 'NB', 'Phân tích đa thức bằng cách dùng hằng đẳng thức', 'Phân tích đa thức thành nhân tử', mc(R`Đa thức $x^2+10x+25$ bằng`,
  R`$(x+5)^2$`, [R`$(x-5)^2$`, R`$(x+5)(x-5)$`, R`$(x+25)^2$`], 0,
  R`$x^2+10x+25=x^2+2\cdot x\cdot 5+5^2=(x+5)^2$.`));
add(T1, 'NB', 'Tính độ dài đoạn thẳng bằng định lí Thalès', 'Định lí Thalès trong tam giác', mc(R`Cho hình bên, biết $MN\parallel BC$, $AM=3$, $MB=6$, $AN=4$ (đơn vị: cm). Độ dài $x$ của đoạn $NC$ là`,
  R`$8$ cm`, [R`$2$ cm`, R`$4{,}5$ cm`, R`$7$ cm`], 2,
  R`Vì $MN\parallel BC$ nên theo định lí Thalès $\dfrac{AM}{MB}=\dfrac{AN}{NC}$, tức $\dfrac36=\dfrac4x$, suy ra $x=8$ cm.`,
  { verify: '4*6/3', ...img('tb', 8) }));
add(T1, 'TH', 'Nhận biết điều kiện để hai đường thẳng song song', 'Định lí Thalès đảo', mc(R`Cho tam giác $ABC$, điểm $M$ thuộc cạnh $AB$, điểm $N$ thuộc cạnh $AC$ ($M$, $N$ không trùng các đỉnh). Hệ thức nào sau đây suy ra được $MN\parallel BC$?`,
  R`$\dfrac{AM}{MB}=\dfrac{AN}{NC}$`, [R`$\dfrac{AM}{MB}=\dfrac{NC}{AN}$`, R`$\dfrac{AM}{AB}=\dfrac{NC}{AC}$`, R`$\dfrac{MB}{AB}=\dfrac{AN}{AC}$`], 3,
  R`Theo định lí Thalès đảo, nếu đường thẳng cắt hai cạnh và định ra trên hai cạnh ấy những đoạn thẳng tương ứng tỉ lệ $\dfrac{AM}{MB}=\dfrac{AN}{NC}$ thì nó song song với cạnh còn lại. Ba hệ thức kia ghép sai các đoạn tương ứng.`));
add(T1, 'TH', 'Ứng dụng đường trung bình trong thực tế', 'Đường trung bình của tam giác', mc(R`Một chiếc thang chữ A có thanh ngang $MN$ nối trung điểm của hai bên thang $AB$ và $AC$ (hình bên). Hai chân thang cách nhau $BC=84$ cm. Thanh ngang $MN$ dài`,
  R`$42$ cm`, [R`$168$ cm`, R`$28$ cm`, R`$84$ cm`], 0,
  R`$M$, $N$ là trung điểm của $AB$, $AC$ nên $MN$ là đường trung bình của tam giác $ABC$: $MN=\dfrac{BC}{2}=42$ cm.`,
  { verify: '84/2', ...img('tb', 10) }), { thuc_te: true });
add(T1, 'NB', 'Phân loại dữ liệu là số liệu rời rạc, liên tục', 'Phân loại dữ liệu', mc(R`Dữ liệu nào sau đây là số liệu rời rạc?`,
  R`Số cuốn sách mỗi bạn trong tổ đã đọc trong tháng`, [R`Cân nặng (kg) của các bạn trong tổ`, R`Loại sách mà mỗi bạn yêu thích`, R`Xếp loại học tập của các bạn trong tổ`], 1,
  R`Số cuốn sách là số đếm $0;1;2;\ldots$ nên là số liệu rời rạc. Cân nặng là số liệu liên tục; loại sách và xếp loại học tập là dữ liệu không là số.`), { thuc_te: true });
add(T1, 'NB', 'Phân biệt thu thập dữ liệu trực tiếp và gián tiếp', 'Thu thập dữ liệu', mc(R`Trường hợp nào sau đây là thu thập dữ liệu gián tiếp?`,
  R`Tra cứu diện tích các tỉnh trên Cổng thông tin điện tử Chính phủ`, [R`Đo chiều cao của từng bạn trong lớp`, R`Phỏng vấn các bạn về môn học yêu thích`, R`Đứng ở cổng trường đếm số xe đạp đi qua`], 2,
  R`Lấy dữ liệu có sẵn từ sách báo, Internet là thu thập gián tiếp. Đo, phỏng vấn, quan sát là thu thập trực tiếp.`), { thuc_te: true });

add(T1, 'TH', 'Rút gọn và tính giá trị biểu thức bằng hằng đẳng thức', 'Hằng đẳng thức đáng nhớ', tf(R`Cho biểu thức $A=(x+3)^2-(x-3)^2$.`,
  [R`$(x+3)^2=x^2+6x+9$.`, R`$(x-3)^2=x^2-9$.`, R`Rút gọn được $A=12x$.`, R`Khi $x=5$ thì $A=60$.`],
  [true, false, true, true],
  R`a) Đúng theo bình phương của một tổng. b) Sai: $(x-3)^2=x^2-6x+9$. c) Đúng: $A=(x^2+6x+9)-(x^2-6x+9)=12x$. d) Đúng: $12\cdot 5=60$.`,
  { verify: '(()=>{const xs=[-4,-1,0,2,5,7];return [xs.every(x=>(x+3)**2===x*x+6*x+9), xs.every(x=>(x-3)**2===x*x-9), xs.every(x=>(x+3)**2-(x-3)**2===12*x), (5+3)**2-(5-3)**2===60]})()' }));
add(T1, 'TH', 'Phân tích đa thức thành nhân tử và tìm x', 'Phân tích đa thức thành nhân tử', tf(R`Cho đa thức $P=x^3-9x$.`,
  [R`$P=x\left(x^2-9\right)$.`, R`$P=x(x-3)(x+3)$.`, R`Có đúng hai giá trị của $x$ để $P=0$.`, R`Khi $x=13$ thì $P=2080$.`],
  [true, true, false, true],
  R`a) Đúng: đặt nhân tử chung $x$. b) Đúng: $x^2-9=(x-3)(x+3)$. c) Sai: $P=0$ khi $x=0$, $x=3$ hoặc $x=-3$ (ba giá trị). d) Đúng: $13\cdot 10\cdot 16=2080$.`,
  { verify: '(()=>{const P=x=>x**3-9*x,xs=[-5,-2,0,1,4,7];let c=0;for(let x=-20;x<=20;x++)if(P(x)===0)c++;return [xs.every(x=>P(x)===x*(x*x-9)), xs.every(x=>P(x)===x*(x-3)*(x+3)), c===2, P(13)===2080]})()' }));
add(T1, 'TH', 'Vận dụng đường trung bình tính độ dài, chu vi', 'Đường trung bình của tam giác', tf(R`Cho tam giác $ABC$ có $AB=10$ cm, $AC=12$ cm, $BC=14$ cm. Gọi $M$, $N$, $P$ lần lượt là trung điểm của $AB$, $AC$, $BC$ (hình bên).`,
  [R`$MN=7$ cm.`, R`$MN\parallel BC$.`, R`$NP=6$ cm.`, R`Chu vi tam giác $MNP$ bằng $18$ cm.`],
  [true, true, false, true],
  R`a), b) Đúng: $MN$ là đường trung bình nên $MN\parallel BC$ và $MN=\dfrac{BC}{2}=7$ cm. c) Sai: $NP$ là đường trung bình ứng với cạnh $AB$ nên $NP=5$ cm (còn $MP=6$ cm). d) Đúng: $7+5+6=18$ cm.`,
  { verify: '(()=>{const x=(100+196-144)/28,A=[x,Math.sqrt(100-x*x)],B=[0,0],C=[14,0],m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),M=m(A,B),N=m(A,C),P=m(B,C);return [Math.abs(d(M,N)-7)<1e-9, Math.abs(M[1]-N[1])<1e-9, Math.abs(d(N,P)-6)<1e-9, Math.abs(d(M,N)+d(N,P)+d(M,P)-18)<1e-9]})()', ...img('tb', 15) }));
add(T1, 'TH', 'Phân loại dữ liệu và đọc bảng thống kê', 'Thu thập và phân loại dữ liệu', tf(R`Bạn Mai phát phiếu hỏi $40$ học sinh, mỗi bạn chọn đúng một môn thể thao yêu thích. Kết quả: bóng đá $18$ bạn; cầu lông $12$ bạn; bơi $6$ bạn; cờ vua $4$ bạn.`,
  [R`Dữ liệu "môn thể thao yêu thích" là dữ liệu không là số, không thể sắp thứ tự.`, R`Dữ liệu "số bạn chọn mỗi môn" là số liệu liên tục.`, R`Số bạn chọn bóng đá chiếm $45\%$ số học sinh được hỏi.`, R`Số bạn chọn cầu lông gấp ba lần số bạn chọn bơi.`],
  [true, false, true, false],
  R`a) Đúng. b) Sai: số bạn là số đếm nên là số liệu rời rạc. c) Đúng: $18:40=45\%$. d) Sai: $12:6=2$ lần.`,
  { verify: '[18+12+6+4===40, false, 18/40*100===45, 12===3*6]' }), { thuc_te: true });

add(T1, 'TH', 'Tính nhanh giá trị biểu thức bằng hằng đẳng thức', 'Hằng đẳng thức đáng nhớ', sa(R`Tính nhanh: $47^2+94\cdot 53+53^2$.`, ['10000'],
  R`$47^2+94\cdot 53+53^2=47^2+2\cdot 47\cdot 53+53^2=(47+53)^2=100^2=10000$.`, { verify: '47**2+94*53+53**2' }));
add(T1, 'TH', 'Tìm x bằng cách khai triển hằng đẳng thức', 'Hằng đẳng thức đáng nhớ', sa(R`Tìm $x$, biết $(x+5)^2-x^2=45$.`, ['2'],
  R`$(x+5)^2-x^2=10x+25$. Do đó $10x+25=45$, suy ra $x=2$.`, { verify: '(()=>{for(let x=-100;x<=100;x++)if((x+5)**2-x*x===45)return x})()' }));
add(T1, 'TH', 'Tìm x bằng cách phân tích thành nhân tử', 'Phân tích đa thức thành nhân tử', sa(R`Tính tổng các giá trị của $x$ thỏa mãn $x(x-7)+2(x-7)=0$.`, ['5'],
  R`$x(x-7)+2(x-7)=(x-7)(x+2)=0$ nên $x=7$ hoặc $x=-2$. Tổng là $7+(-2)=5$.`, { verify: '(()=>{let s=0;for(let x=-100;x<=100;x++)if(x*(x-7)+2*(x-7)===0)s+=x;return s})()' }));
add(T1, 'VD', 'Lập và tính giá trị đa thức trong bài toán mua hàng', 'Đa thức; nhân đa thức', sa(R`Bạn An định mua $x$ quyển vở, mỗi quyển giá $y$ đồng. Cửa hàng giảm $1500$ đồng mỗi quyển nên An mua thêm $3$ quyển. Khi $x=12$ và $y=9500$ thì An phải trả bao nhiêu nghìn đồng?`, ['120'],
  R`Số tiền phải trả là $(x+3)(y-1500)$. Với $x=12$, $y=9500$: $15\cdot 8000=120\,000$ (đồng), tức $120$ nghìn đồng.`, { verify: '(12+3)*(9500-1500)/1000' }), { thuc_te: true });
add(T1, 'VD', 'Đo chiều cao bằng định lí Thalès', 'Định lí Thalès trong tam giác', sa(R`Để đo chiều cao một cái cây, người ta dùng bóng nắng và được các số đo như hình bên, trong đó $A$ là gốc cây, $B$ là ngọn cây, $MN\parallel BC$. Tính $x$ (đơn vị: mét).`, ['2,4', '2.4'],
  R`Vì $MN\parallel BC$ nên theo định lí Thalès $\dfrac{AN}{NB}=\dfrac{AM}{MC}$, tức $\dfrac{1{,}2}{x}=\dfrac{1{,}8}{3{,}6}=\dfrac12$, suy ra $x=2{,}4$ (m).`,
  { verify: '1.2*3.6/1.8', ...img('tb', 21) }), { thuc_te: true });
add(T1, 'VD', 'Vận dụng đường trung bình vào bài toán thực tế', 'Đường trung bình của tam giác', sa(R`Trụ bập bênh $BE$ cao $45$ cm, đặt tại trung điểm $B$ của đoạn $AC$, với $E$ là trung điểm của thanh $CD$; $AD$ và $BE$ cùng vuông góc với mặt đất (hình bên). Khi đầu $C$ chạm đất, đầu $D$ cách mặt đất bao nhiêu centimét?`, ['90'],
  R`$E$, $B$ lần lượt là trung điểm của $CD$, $CA$ nên $BE$ là đường trung bình của tam giác $ACD$. Do đó $AD=2\cdot BE=90$ cm.`,
  { verify: '2*45', ...img('tb', 22) }), { thuc_te: true });

// =====================================================================
// MỨC ĐỘ 2 (kha)
// =====================================================================
chkMc('kha1', (x) => (x + 4) ** 2 - (x + 2) * (x - 2), (x) => 8 * x + 20, [(x) => 8 * x + 12, () => 20, (x) => 2 * x * x + 8 * x + 12]);
add(T2, 'TH', 'Rút gọn biểu thức bằng hằng đẳng thức', 'Hằng đẳng thức đáng nhớ', mc(R`Rút gọn biểu thức $(x+4)^2-(x+2)(x-2)$ ta được`,
  R`$8x+20$`, [R`$8x+12$`, R`$20$`, R`$2x^2+8x+12$`], 1,
  R`$(x+4)^2-(x+2)(x-2)=x^2+8x+16-(x^2-4)=8x+20$. Lỗi hay gặp: quên đổi dấu $-4$ khi bỏ ngoặc.`));
chkMc('kha2', (x) => x ** 3 - 12 * x * x + 48 * x - 64, (x) => (x - 4) ** 3, [(x) => (x + 4) ** 3, (x) => (x - 8) ** 3, (x) => (x - 16) ** 3]);
add(T2, 'TH', 'Viết đa thức dưới dạng lập phương', 'Hằng đẳng thức đáng nhớ', mc(R`Đa thức $x^3-12x^2+48x-64$ bằng`,
  R`$(x-4)^3$`, [R`$(x+4)^3$`, R`$(x-8)^3$`, R`$(x-16)^3$`], 3,
  R`$x^3-12x^2+48x-64=x^3-3x^2\cdot 4+3x\cdot 4^2-4^3=(x-4)^3$.`));
chkMc('kha3', (x) => (x + 3) * (x * x - 3 * x + 9) - x * (x * x - 2), (x) => 2 * x + 27, [(x) => 27 - 2 * x, () => 27, (x) => -2 * x - 27]);
add(T2, 'TH', 'Rút gọn biểu thức chứa tổng hai lập phương', 'Hằng đẳng thức đáng nhớ', mc(R`Thu gọn biểu thức $(x+3)\left(x^2-3x+9\right)-x\left(x^2-2\right)$ ta được`,
  R`$2x+27$`, [R`$27-2x$`, R`$27$`, R`$-2x-27$`], 0,
  R`$(x+3)(x^2-3x+9)=x^3+27$ nên biểu thức bằng $x^3+27-x^3+2x=2x+27$.`));
add(T2, 'TH', 'Tìm x bằng hằng đẳng thức', 'Hằng đẳng thức đáng nhớ', mc(R`Giá trị của $x$ thỏa mãn $x^3-6x^2+12x-8=0$ là`,
  R`$2$`, [R`$-2$`, R`$8$`, R`$4$`], 2,
  R`$x^3-6x^2+12x-8=(x-2)^3$. $(x-2)^3=0$ nên $x=2$.`, { verify: '(()=>{for(let x=-50;x<=50;x++)if(x**3-6*x*x+12*x-8===0)return x})()' }));
chkMc('kha5', (x, y) => 25 - x * x - 4 * y * y + 4 * x * y, (x, y) => (5 - x + 2 * y) * (5 + x - 2 * y), [(x, y) => (5 - x - 2 * y) * (5 + x + 2 * y), (x, y) => (25 - x + 2 * y) * (25 + x - 2 * y), (x, y) => (x - 2 * y - 5) * (x - 2 * y + 5)]);
add(T2, 'VD', 'Phân tích đa thức bằng cách nhóm và dùng hằng đẳng thức', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $25-x^2-4y^2+4xy$ thành nhân tử ta được`,
  R`$(5-x+2y)(5+x-2y)$`, [R`$(5-x-2y)(5+x+2y)$`, R`$(25-x+2y)(25+x-2y)$`, R`$(x-2y-5)(x-2y+5)$`], 3,
  R`$25-x^2-4y^2+4xy=25-(x^2-4xy+4y^2)=5^2-(x-2y)^2=(5-x+2y)(5+x-2y)$. Phương án $(x-2y-5)(x-2y+5)$ ngược dấu.`));
chkMc('kha6', (x) => x * x - 7 * x + 12, (x) => (x - 3) * (x - 4), [(x) => (x + 3) * (x + 4), (x) => (x - 2) * (x - 6), (x) => (x - 1) * (x - 12)]);
add(T2, 'TH', 'Phân tích tam thức bậc hai bằng cách tách hạng tử', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $x^2-7x+12$ thành nhân tử ta được`,
  R`$(x-3)(x-4)$`, [R`$(x+3)(x+4)$`, R`$(x-2)(x-6)$`, R`$(x-1)(x-12)$`], 1,
  R`$x^2-7x+12=x^2-3x-4x+12=x(x-3)-4(x-3)=(x-3)(x-4)$.`));
chkMc('kha7', (x, y) => 3 * x * (x - 2 * y) + 6 * y * (2 * y - x), (x, y) => 3 * (x - 2 * y) ** 2, [(x, y) => 3 * (x - 2 * y) * (x + 2 * y), (x, y) => (x - 2 * y) ** 2, (x, y) => 3 * (x + 2 * y) ** 2]);
add(T2, 'VD', 'Đổi dấu để đặt nhân tử chung', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $3x(x-2y)+6y(2y-x)$ thành nhân tử ta được`,
  R`$3(x-2y)^2$`, [R`$3(x-2y)(x+2y)$`, R`$(x-2y)^2$`, R`$3(x+2y)^2$`], 2,
  R`$6y(2y-x)=-6y(x-2y)$ nên đa thức bằng $(x-2y)(3x-6y)=3(x-2y)^2$. Quên đổi dấu sẽ ra $3(x-2y)(x+2y)$ (sai).`));
add(T2, 'TH', 'Thalès trong hình thang có đường thẳng song song với đáy', 'Định lí Thalès trong tam giác', mc(R`Cho hình thang $ABCD$ ($AB\parallel CD$), $E\in AD$, $F\in BC$ sao cho $EF\parallel CD$. Biết $AE=4$ cm, $ED=6$ cm, $BC=15$ cm (hình bên). Độ dài $x$ của đoạn $BF$ là`,
  R`$6$ cm`, [R`$9$ cm`, R`$10$ cm`, R`$4$ cm`], 0,
  R`Trong hình thang, đường thẳng song song với đáy chia hai cạnh bên theo cùng tỉ lệ (kẻ đường chéo $AC$ rồi áp dụng Thalès hai lần): $\dfrac{BF}{BC}=\dfrac{AE}{AD}=\dfrac{4}{10}$, nên $BF=15\cdot\dfrac25=6$ cm. $9$ cm là độ dài $FC$.`,
  { verify: '15*4/(4+6)', ...img('kha', 8) }));
add(T2, 'VD', 'Nhận ra hai đường song song rồi áp dụng Thalès', 'Định lí Thalès trong tam giác', mc(R`Cho hình bên, biết $\widehat{CNM}=\widehat{CBA}$, $AM=3$, $BN=4$, $NC=6$ (đơn vị: cm). Độ dài $x$ của đoạn $MC$ là`,
  R`$4{,}5$ cm`, [R`$2$ cm`, R`$5$ cm`, R`$8$ cm`], 1,
  R`Hai góc $\widehat{CNM}$, $\widehat{CBA}$ đồng vị và bằng nhau nên $MN\parallel AB$. Theo Thalès $\dfrac{CM}{MA}=\dfrac{CN}{NB}$, tức $\dfrac{x}{3}=\dfrac64$, suy ra $x=4{,}5$ cm.`,
  { verify: '3*6/4', ...img('kha', 9) }));
add(T2, 'TH', 'Tính chu vi tam giác qua đường trung bình', 'Đường trung bình của tam giác', mc(R`Cho tam giác $ABC$; $M$, $N$, $P$ lần lượt là trung điểm của $AB$, $AC$, $BC$. Biết chu vi tam giác $MNP$ bằng $17$ cm. Chu vi tam giác $ABC$ là`,
  R`$34$ cm`, [R`$8{,}5$ cm`, R`$51$ cm`, R`$68$ cm`], 2,
  R`Mỗi cạnh của tam giác $MNP$ là một đường trung bình, bằng nửa một cạnh của tam giác $ABC$. Vậy chu vi $ABC$ bằng $2\cdot 17=34$ cm.`, { verify: '2*17' }));
add(T2, 'NB', 'Phân loại dữ liệu không là số', 'Phân loại dữ liệu', mc(R`Dữ liệu nào sau đây là dữ liệu không là số nhưng có thể sắp thứ tự?`,
  R`Cỡ áo đồng phục của học sinh: S, M, L, XL`, [R`Màu áo yêu thích của học sinh`, R`Nơi sinh của các học sinh`, R`Số anh chị em của mỗi học sinh`], 3,
  R`Cỡ áo S, M, L, XL sắp được từ nhỏ đến lớn. Màu áo, nơi sinh không sắp thứ tự được; số anh chị em là số liệu.`), { thuc_te: true });
add(T2, 'NB', 'Phát hiện dữ liệu không hợp lí', 'Tính hợp lí của dữ liệu', mc(R`Bạn Huy ghi cân nặng (kg) của năm học sinh lớp 8: $42$; $45$; $51$; $4{,}8$; $47$. Giá trị không hợp lí là`,
  R`$4{,}8$`, [R`$42$`, R`$51$`, R`$45$`], 0,
  R`Học sinh lớp 8 không thể nặng $4{,}8$ kg (có thể ghi nhầm từ $48$ kg).`,
  { verify: '[42,45,51,4.8,47].find(v=>v<20)' }), { thuc_te: true });

add(T2, 'VD', 'Xét biểu thức bậc hai và giá trị nhỏ nhất', 'Hằng đẳng thức đáng nhớ', tf(R`Cho biểu thức $A=x^2-6x+11$.`,
  [R`$A=(x-3)^2+2$.`, R`$A\ge 2$ với mọi $x$.`, R`Giá trị nhỏ nhất của $A$ bằng $11$.`, R`Có hai giá trị của $x$ để $A=6$, đó là $x=1$ và $x=5$.`],
  [true, true, false, true],
  R`a) Đúng: $x^2-6x+9+2$. b) Đúng vì $(x-3)^2\ge 0$. c) Sai: giá trị nhỏ nhất bằng $2$ khi $x=3$. d) Đúng: $(x-3)^2=4$ nên $x-3=\pm 2$, tức $x=5$ hoặc $x=1$.`,
  { verify: '(()=>{const A=x=>x*x-6*x+11;let m=1e9,s=[];for(let i=-2000;i<=2000;i++){const x=i/100;m=Math.min(m,A(x));if(Math.abs(A(x)-6)<1e-9)s.push(x)}return [[-2,0,3,4.5].every(x=>A(x)===(x-3)**2+2), m>=2, m===11, s.join()==="1,5"]})()' }));
add(T2, 'VD', 'Phân tích đa thức bậc ba và ứng dụng', 'Phân tích đa thức thành nhân tử', tf(R`Cho đa thức $Q=x^3+2x^2-9x-18$.`,
  [R`$Q=x^2(x+2)-9(x+2)$.`, R`$Q=(x+2)\left(x^2+9\right)$.`, R`Tổng các giá trị của $x$ để $Q=0$ bằng $-2$.`, R`Khi $x=7$ thì $Q=400$.`],
  [true, false, true, false],
  R`a) Đúng (nhóm hạng tử). b) Sai: $Q=(x+2)(x^2-9)=(x+2)(x-3)(x+3)$. c) Đúng: ba nghiệm $-2$; $3$; $-3$ có tổng $-2$. d) Sai: $Q=9\cdot 4\cdot 10=360$.`,
  { verify: '(()=>{const Q=x=>x**3+2*x*x-9*x-18,xs=[-4,0,1,5];let s=0;for(let x=-30;x<=30;x++)if(Q(x)===0)s+=x;return [xs.every(x=>Q(x)===x*x*(x+2)-9*(x+2)), xs.every(x=>Q(x)===(x+2)*(x*x+9)), s===-2, Q(7)===400]})()' }));
add(T2, 'VD', 'Đường trung bình và Thalès với các điểm chia đều', 'Đường trung bình của tam giác', tf(R`Cho tam giác $ABC$, $M$ là trung điểm của $BC$. Trên cạnh $AC$ lấy hai điểm $D$, $K$ sao cho $AD=DK=KC$. Gọi $I$ là giao điểm của $AM$ và $BD$ (hình bên).`,
  [R`$MK\parallel BD$.`, R`$I$ là trung điểm của $AM$.`, R`$ID=\dfrac12 MK$.`, R`$BI=2\cdot ID$.`],
  [true, true, true, false],
  R`a) Đúng: $M$, $K$ là trung điểm của $BC$, $DC$ nên $MK$ là đường trung bình của tam giác $BCD$. b) Đúng: trong tam giác $AMK$, $D$ là trung điểm của $AK$ và $DI\parallel MK$ nên $I$ là trung điểm của $AM$. c) Đúng: $DI$ là đường trung bình của tam giác $AMK$. d) Sai: $BD=2MK=4ID$ nên $BI=3\cdot ID$.`,
  { verify: '(()=>{const A=[2,5],B=[0,0],C=[9,0],l=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],cr=(u,v)=>u[0]*v[1]-u[1]*v[0],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),M=l(B,C,.5),D=l(A,C,1/3),K=l(A,C,2/3),t=cr(sub(B,A),sub(D,B))/cr(sub(M,A),sub(D,B)),I=l(A,M,t);return [Math.abs(cr(sub(K,M),sub(D,B)))<1e-9, Math.abs(t-.5)<1e-9, Math.abs(d(I,D)-d(M,K)/2)<1e-9, Math.abs(d(B,I)-2*d(I,D))<1e-9]})()', ...img('kha', 15) }));
add(T2, 'TH', 'Xử lí số liệu khảo sát và đưa ra quyết định', 'Thu thập và phân loại dữ liệu', tf(R`Lớp trưởng khảo sát $160$ học sinh khối 8 về màu áo lớp yêu thích (mỗi bạn chọn một màu): trắng $72$ bạn; xanh $48$ bạn; đỏ $24$ bạn; vàng $16$ bạn.`,
  [R`Dữ liệu "màu áo yêu thích" là dữ liệu không là số, không thể sắp thứ tự.`, R`Số bạn chọn màu trắng chiếm $72\%$ số học sinh được khảo sát.`, R`Số bạn chọn màu xanh nhiều hơn số bạn chọn màu đỏ là $15\%$ tổng số học sinh được khảo sát.`, R`Nếu chọn màu được nhiều bạn thích nhất thì nên chọn màu trắng.`],
  [true, false, true, true],
  R`a) Đúng. b) Sai: $72:160=45\%$. c) Đúng: $(48-24):160=15\%$. d) Đúng: màu trắng được chọn nhiều nhất.`,
  { verify: '[true, 72/160*100===72, (48-24)/160*100===15, Math.max(72,48,24,16)===72]' }), { thuc_te: true });

add(T2, 'TH', 'Tính giá trị biểu thức bằng cách viết thành lập phương', 'Hằng đẳng thức đáng nhớ', sa(R`Tính giá trị của biểu thức $x^3-9x^2+27x-27$ tại $x=13$.`, ['1000'],
  R`$x^3-9x^2+27x-27=(x-3)^3$. Tại $x=13$: $10^3=1000$.`, { verify: '13**3-9*13**2+27*13-27' }));
add(T2, 'VD', 'Tìm x chứa lập phương của một tổng', 'Hằng đẳng thức đáng nhớ', sa(R`Tìm $x$, biết $(x+2)^3-x^2(x+6)=44$.`, ['3'],
  R`$(x+2)^3-x^2(x+6)=x^3+6x^2+12x+8-x^3-6x^2=12x+8$. Do đó $12x+8=44$, suy ra $x=3$.`, { verify: '(()=>{for(let x=-100;x<=100;x++)if((x+2)**3-x*x*(x+6)===44)return x})()' }));
add(T2, 'VD', 'Tìm x bằng cách phân tích thành nhân tử', 'Phân tích đa thức thành nhân tử', sa(R`Tính tổng các giá trị của $x$ thỏa mãn $2x(x-5)-3x+15=0$.`, ['6,5', '6.5'],
  R`$2x(x-5)-3(x-5)=(x-5)(2x-3)=0$ nên $x=5$ hoặc $x=1{,}5$. Tổng là $6{,}5$.`, { verify: '(()=>{let s=0;for(let i=-1000;i<=1000;i++){const x=i/10;if(Math.abs(2*x*(x-5)-3*x+15)<1e-9)s+=x}return s})()' }));
add(T2, 'VD', 'Tính tiền gửi tiết kiệm sau hai kì hạn', 'Hằng đẳng thức; đa thức trong thực tiễn', sa(R`Bác Hoa gửi $200$ triệu đồng, kì hạn $12$ tháng, lãi suất $6\%$/năm; hết mỗi kì hạn, tiền lãi được cộng vào vốn và lãi suất không đổi. Sau $24$ tháng bác nhận được tất cả bao nhiêu triệu đồng?`, ['224,72', '224.72'],
  R`Sau $24$ tháng số tiền là $200(1+0{,}06)^2=200\left(1+0{,}12+0{,}0036\right)=224{,}72$ (triệu đồng).`, { verify: 'Math.round(200*1.06*1.06*100)/100' }), { thuc_te: true, bam_may: true });
add(T2, 'VD', 'Đo khoảng cách qua sông bằng định lí Thalès', 'Định lí Thalès trong tam giác', sa(R`Để đo khoảng cách $BE$ qua sông, người ta chọn các điểm $A$, $F$, $C$ ở cùng một bờ, ba điểm $C$, $E$, $B$ thẳng hàng và $AB\parallel EF$. Đo được $AF=45$ m, $FC=30$ m, $EC=36$ m (hình bên). Tính $BE$ (đơn vị: mét).`, ['54'],
  R`Vì $EF\parallel AB$ nên $\dfrac{BE}{EC}=\dfrac{AF}{FC}$, tức $\dfrac{BE}{36}=\dfrac{45}{30}$, suy ra $BE=54$ m.`,
  { verify: '36*45/30', ...img('kha', 21) }), { thuc_te: true });
add(T2, 'VD', 'Lập biểu thức diện tích trong bài toán thực tế', 'Hằng đẳng thức đáng nhớ', sa(R`Một khung cửa sổ hình vuông cạnh $x$ cm có viền gỗ bên ngoài rộng $y$ cm, phần bên trong lắp kính (hình bên). Tính diện tích phần kính (đơn vị: cm²) khi $x=80$ và $y=10$.`, ['3600'],
  R`Phần kính là hình vuông cạnh $x-2y$ nên có diện tích $(x-2y)^2$. Với $x=80$, $y=10$: $60^2=3600$ (cm²).`,
  { verify: '(80-2*10)**2', ...img('kha', 22) }), { thuc_te: true });

// =====================================================================
// MỨC ĐỘ 3 (gioi)
// =====================================================================
add(T3, 'VD', 'Tính giá trị biểu thức có điều kiện của tổng', 'Hằng đẳng thức đáng nhớ', mc(R`Cho $x+y=1$. Giá trị của biểu thức $x^3+y^3+3xy$ là`,
  R`$1$`, [R`$0$`, R`$3$`, R`$-1$`], 3,
  R`$x^3+y^3=(x+y)^3-3xy(x+y)=1-3xy$. Vậy biểu thức bằng $1-3xy+3xy=1$.`, { verify: '(()=>{const v=[-3,0,0.5,2,7].map(x=>x**3+(1-x)**3+3*x*(1-x));return v.every(t=>Math.abs(t-v[0])<1e-9)?v[0]:NaN})()' }));
chkMc('gioi2', (x, y, z) => (x + y + z) ** 2 + (x - y - z) ** 2, (x, y, z) => 2 * x * x + 2 * (y + z) ** 2, [(x, y, z) => 2 * x * x + 2 * y * y + 2 * z * z, (x, y, z) => 4 * x * (y + z), (x, y, z) => 2 * x * x + 2 * (y - z) ** 2]);
add(T3, 'VD', 'Rút gọn biểu thức nhiều biến bằng hằng đẳng thức', 'Hằng đẳng thức đáng nhớ', mc(R`Thu gọn biểu thức $(x+y+z)^2+(x-y-z)^2$ ta được`,
  R`$2x^2+2(y+z)^2$`, [R`$2x^2+2y^2+2z^2$`, R`$4x(y+z)$`, R`$2x^2+2(y-z)^2$`], 1,
  R`Đặt $B=y+z$: $(x+B)^2+(x-B)^2=2x^2+2B^2=2x^2+2(y+z)^2$. Phương án $4x(y+z)$ là kết quả của HIỆU hai bình phương đó.`));
chk([...Array(41).keys()].every((i) => ((2 * (i - 20) + 5) ** 2 - 25) % 8 === 0) && [10, 12, 16].every((d) => [...Array(41).keys()].some((i) => ((2 * (i - 20) + 5) ** 2 - 25) % d !== 0)), 'gioi3');
add(T3, 'VD', 'Chứng minh chia hết bằng phân tích thành nhân tử', 'Phân tích đa thức thành nhân tử', mc(R`Với mọi số nguyên $n$, giá trị của biểu thức $(2n+5)^2-25$ luôn chia hết cho số nào sau đây?`,
  R`$8$`, [R`$10$`, R`$12$`, R`$16$`], 2,
  R`$(2n+5)^2-25=2n(2n+10)=4n(n+5)$. Vì $n$ và $n+5$ khác tính chẵn lẻ nên $n(n+5)$ chẵn, do đó biểu thức chia hết cho $8$. Với $n=1$ biểu thức bằng $24$, không chia hết cho $10$, $16$; với $n=2$ bằng $56$, không chia hết cho $12$.`,
  { verify: '(()=>{let g=0;for(let n=-20;n<=20;n++)g=gcd(g,(2*n+5)**2-25);return g})()' }));
add(T3, 'VD', 'Tìm giá trị lớn nhất của biểu thức hai biến', 'Hằng đẳng thức đáng nhớ', mc(R`Giá trị lớn nhất của biểu thức $-x^2-y^2+4x-6y+1$ là`,
  R`$14$`, [R`$1$`, R`$13$`, R`$-14$`], 0,
  R`$-x^2-y^2+4x-6y+1=14-(x-2)^2-(y+3)^2\le 14$. Dấu bằng khi $x=2$, $y=-3$.`, { verify: '(()=>{let m=-1e9;for(let x=-20;x<=20;x++)for(let y=-20;y<=20;y++)m=Math.max(m,-x*x-y*y+4*x-6*y+1);return m})()' }));
chkMc('gioi5', (x) => x ** 4 + x * x + 1, (x) => (x * x - x + 1) * (x * x + x + 1), [(x) => (x * x + 1) ** 2, (x) => (x * x - 1) * (x * x + 1), (x) => (x * x + x + 1) ** 2]);
add(T3, 'VD', 'Phân tích đa thức bằng cách thêm bớt hạng tử', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $x^4+x^2+1$ thành nhân tử ta được`,
  R`$\left(x^2-x+1\right)\left(x^2+x+1\right)$`, [R`$\left(x^2+1\right)^2$`, R`$\left(x^2-1\right)\left(x^2+1\right)$`, R`$\left(x^2+x+1\right)^2$`], 0,
  R`$x^4+x^2+1=x^4+2x^2+1-x^2=(x^2+1)^2-x^2=(x^2-x+1)(x^2+x+1)$.`));
chkMc('gioi6', (x) => (x * x + 3 * x) ** 2 - 2 * (x * x + 3 * x) - 8, (x) => (x - 1) * (x + 4) * (x + 1) * (x + 2), [(x) => (x + 1) * (x - 4) * (x - 1) * (x - 2), (x) => (x - 1) * (x + 4) * (x - 1) * (x - 2), (x) => (x * x + 3 * x - 4) * (x * x + 3 * x - 2)]);
add(T3, 'VD', 'Phân tích đa thức bằng cách đặt ẩn phụ', 'Phân tích đa thức thành nhân tử', mc(R`Phân tích đa thức $\left(x^2+3x\right)^2-2\left(x^2+3x\right)-8$ thành nhân tử ta được`,
  R`$(x-1)(x+4)(x+1)(x+2)$`, [R`$(x+1)(x-4)(x-1)(x-2)$`, R`$(x-1)^2(x+4)(x-2)$`, R`$\left(x^2+3x-4\right)\left(x^2+3x-2\right)$`], 3,
  R`Đặt $t=x^2+3x$: $t^2-2t-8=(t-4)(t+2)$. Mà $x^2+3x-4=(x-1)(x+4)$ và $x^2+3x+2=(x+1)(x+2)$.`));
add(T3, 'VDC', 'Tìm nghiệm nguyên bằng phân tích thành nhân tử', 'Phân tích đa thức thành nhân tử', mc(R`Có bao nhiêu cặp số nguyên $(x;y)$ thỏa mãn $x^2-y^2=15$?`,
  R`$8$`, [R`$2$`, R`$4$`, R`$6$`], 2,
  R`$(x-y)(x+y)=15$. Cặp $(x-y;\,x+y)$ là một trong $(1;15)$, $(15;1)$, $(3;5)$, $(5;3)$ và bốn cặp đối của chúng. Mỗi cặp cho đúng một cặp $(x;y)$ nguyên, nên có $8$ cặp.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)for(let y=-100;y<=100;y++)if(x*x-y*y===15)c++;return c})()' }));
add(T3, 'VD', 'Tính đoạn thẳng qua giao điểm hai đường chéo hình thang', 'Định lí Thalès trong tam giác', mc(R`Cho hình thang $ABCD$ ($AB\parallel CD$) có $AB=6$ cm, $CD=9$ cm; $O$ là giao điểm của $AC$ và $BD$. Đường thẳng qua $O$ song song với $AB$ cắt $AD$, $BC$ lần lượt tại $M$, $N$ (hình bên). Độ dài $MN$ là`,
  R`$7{,}2$ cm`, [R`$7{,}5$ cm`, R`$3{,}6$ cm`, R`$15$ cm`], 1,
  R`$\dfrac{OA}{OC}=\dfrac{AB}{CD}=\dfrac23$ nên $\dfrac{OA}{AC}=\dfrac25$. Vì $OM\parallel CD$: $OM=\dfrac25\cdot 9=3{,}6$ cm. Tương tự $ON=3{,}6$ cm, nên $MN=7{,}2$ cm. $3{,}6$ cm mới chỉ là $OM$.`,
  { verify: '2*6*9/(6+9)', ...img('gioi', 8) }));
{ // giao điểm của BE với AC: B + u(E − B) = A + t(C − A)
  const A = [1.5, 5], B = [0, 0], C = [9, 0], D = [3, 0], E = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2];
  const cr = (u, v) => u[0] * v[1] - u[1] * v[0], sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const t = cr(sub(B, A), sub(E, B)) / cr(sub(C, A), sub(E, B));
  chk(Math.abs(t - 0.25) < 1e-9, 'gioi9: AF/AC = 1/4');
}
add(T3, 'VDC', 'Kẻ đường phụ song song để tính tỉ số', 'Định lí Thalès trong tam giác', mc(R`Cho tam giác $ABC$, điểm $D$ thuộc cạnh $BC$ sao cho $BD=\dfrac13 BC$. Gọi $E$ là trung điểm của $AD$, tia $BE$ cắt $AC$ tại $F$ (hình bên). Tỉ số $\dfrac{AF}{AC}$ bằng`,
  R`$\dfrac14$`, [R`$\dfrac13$`, R`$\dfrac15$`, R`$\dfrac27$`], 3,
  R`Kẻ $DG\parallel BF$ ($G\in AC$). Tam giác $ADG$ có $E$ là trung điểm $AD$, $EF\parallel DG$ nên $AF=FG$. Tam giác $CBF$ có $DG\parallel BF$ nên $\dfrac{FG}{GC}=\dfrac{BD}{DC}=\dfrac12$, tức $GC=2FG$. Vậy $AC=AF+FG+GC=4AF$.`,
  { ...img('gioi', 9) }));
add(T3, 'VD', 'Vận dụng đường trung bình với trọng tâm', 'Đường trung bình của tam giác', mc(R`Cho tam giác $ABC$ có $BC=12$ cm, hai trung tuyến $BD$, $CE$ cắt nhau tại $G$. Gọi $I$, $K$ lần lượt là trung điểm của $GB$, $GC$ (hình bên). Giá trị của $DE+IK$ là`,
  R`$12$ cm`, [R`$6$ cm`, R`$18$ cm`, R`$9$ cm`], 0,
  R`$DE$ là đường trung bình của tam giác $ABC$, $IK$ là đường trung bình của tam giác $GBC$ nên $DE=IK=\dfrac{BC}{2}=6$ cm. Vậy $DE+IK=12$ cm.`,
  { verify: '12/2+12/2', ...img('gioi', 10) }));
add(T3, 'TH', 'Nhận biết khẳng định sai về phân loại dữ liệu', 'Phân loại dữ liệu', mc(R`Khẳng định nào sau đây là SAI?`,
  R`Xếp loại Tốt, Khá, Đạt, Chưa đạt là dữ liệu không thể sắp thứ tự`, [R`Nhiệt độ cơ thể đo bằng nhiệt kế là số liệu liên tục`, R`Số học sinh vắng mỗi ngày là số liệu rời rạc`, R`Quốc tịch của khách du lịch là dữ liệu không là số`], 1,
  R`Xếp loại Tốt, Khá, Đạt, Chưa đạt sắp được thứ tự từ cao xuống thấp nên khẳng định đó sai. Ba khẳng định còn lại đúng.`));
add(T3, 'TH', 'Phát hiện điểm bất hợp lí của bảng số liệu', 'Tính hợp lí của dữ liệu', mc(R`Kết quả khảo sát phương tiện đến trường của một lớp (mỗi bạn chọn đúng một phương tiện) được ghi: đi bộ $20\%$; xe đạp $45\%$; xe buýt $15\%$; bố mẹ đưa đón $30\%$. Điểm bất hợp lí của số liệu là`,
  R`Tổng các tỉ lệ phần trăm vượt quá $100\%$`, [R`Tỉ lệ đi xe đạp lớn hơn $40\%$`, R`Tỉ lệ đi xe buýt nhỏ hơn tỉ lệ đi bộ`, R`Có bốn loại phương tiện được khảo sát`], 2,
  R`Mỗi bạn chọn đúng một phương tiện nên tổng phải bằng $100\%$, trong khi $20+45+15+30=110$.`), { thuc_te: true });

add(T3, 'VDC', 'Tìm các số từ đẳng thức tổng các bình phương', 'Hằng đẳng thức đáng nhớ', tf(R`Cho các số thực $a$, $b$, $c$ thỏa mãn $a^2+b^2+c^2-2a+6b-4c+14=0$.`,
  [R`Đẳng thức đã cho viết được thành $(a-1)^2+(b+3)^2+(c-2)^2=0$.`, R`$a+b+c=0$.`, R`$ab=3$.`, R`Giá trị của $a^{2025}+(b+4)^{2026}+(c-3)^{2027}$ bằng $1$.`],
  [true, true, false, true],
  R`a) Đúng vì $1+9+4=14$. Suy ra $a=1$, $b=-3$, $c=2$. b) Đúng: $1-3+2=0$. c) Sai: $ab=-3$. d) Đúng: $1+1-1=1$.`,
  { verify: '(()=>{const s=[];for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++)for(let c=-9;c<=9;c++)if(a*a+b*b+c*c-2*a+6*b-4*c+14===0)s.push([a,b,c]);const [a,b,c]=s[0];return [s.length===1&&(a-1)**2+(b+3)**2+(c-2)**2===0, a+b+c===0, a*b===3, a**2025+(b+4)**2026+(c-3)**2027===1]})()' }));
add(T3, 'VD', 'Xét tính chia hết của biểu thức sau khi phân tích', 'Phân tích đa thức thành nhân tử', tf(R`Cho $M=n^3-n$ với $n$ là số nguyên.`,
  [R`$M=(n-1)\,n\,(n+1)$.`, R`$M$ chia hết cho $6$ với mọi số nguyên $n$.`, R`$M$ chia hết cho $24$ với mọi số nguyên lẻ $n$.`, R`$M$ chia hết cho $12$ với mọi số nguyên $n$.`],
  [true, true, true, false],
  R`a) Đúng: $n(n^2-1)$. b) Đúng: tích ba số nguyên liên tiếp chia hết cho $2$ và $3$. c) Đúng: $n$ lẻ thì $n-1$, $n+1$ là hai số chẵn liên tiếp, tích chia hết cho $8$; lại chia hết cho $3$. d) Sai: $n=2$ cho $M=6$.`,
  { verify: '(()=>{const ns=[...Array(101)].map((_,i)=>i-50),M=n=>n**3-n;return [ns.every(n=>M(n)===(n-1)*n*(n+1)), ns.every(n=>M(n)%6===0), ns.filter(n=>n%2!==0).every(n=>M(n)%24===0), ns.every(n=>M(n)%12===0)]})()' }));
add(T3, 'VD', 'Chứng minh hình học với các trung điểm', 'Đường trung bình của tam giác', tf(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=12$ cm, $BC=20$ cm. Gọi $M$, $N$, $E$ lần lượt là trung điểm của $AB$, $BC$, $CA$. Lấy điểm $P$ sao cho $E$ là trung điểm của $NP$; đường thẳng $CP$ cắt đường thẳng $AB$ tại $D$ (hình bên).`,
  [R`Tứ giác $AMNE$ là hình chữ nhật.`, R`Tứ giác $ANCP$ là hình thoi.`, R`$AD=6$ cm.`, R`$CD=20$ cm.`],
  [true, true, false, true],
  R`a) Đúng: $NE$, $NM$ là đường trung bình nên $NE\parallel AB$, $NM\parallel AC$, mà $\widehat A=90^\circ$. b) Đúng: $ANCP$ có hai đường chéo cắt nhau tại trung điểm $E$ (hình bình hành) và $NP\perp AC$. c) Sai: $CD\parallel AN$, $N$ là trung điểm $BC$ nên $A$ là trung điểm $BD$, do đó $AD=AB=12$ cm. d) Đúng: $CA\perp BD$ tại trung điểm $A$ của $BD$ nên $CA$ là đường trung trực của $BD$, do đó $CD=CB=20$ cm.`,
  { verify: '(()=>{const A=[0,0],B=[0,12],C=[16,0],m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),M=m(A,B),N=m(B,C),E=m(C,A),P=[2*E[0]-N[0],2*E[1]-N[1]],t=(0-C[0])/(P[0]-C[0]),D=[0,C[1]+t*(P[1]-C[1])];return [d(M,N)===d(A,E)&&d(N,E)===d(A,M)&&M[0]===0&&N[1]===M[1]&&E[1]===0, [d(N,C),d(C,P),d(P,A)].every(x=>Math.abs(x-d(A,N))<1e-9), Math.abs(d(A,D)-6)<1e-9, Math.abs(d(C,D)-20)<1e-9]})()', ...img('gioi', 15) }));
add(T3, 'VD', 'Phân loại, kiểm tra tính hợp lí của dữ liệu', 'Thu thập và phân loại dữ liệu', tf(R`Bạn Lan hỏi $8$ bạn về thời gian đọc sách trong một ngày (đơn vị: giờ) và ghi được: $0{,}5$; $1$; $1{,}5$; $2$; $1$; $30$; $0$; $1$.`,
  [R`Thời gian đọc sách là số liệu liên tục.`, R`Giá trị $30$ là giá trị không hợp lí.`, R`Cách thu thập bằng hỏi trực tiếp từng bạn là thu thập gián tiếp.`, R`Trung bình cộng của $7$ giá trị còn lại (sau khi bỏ $30$) bằng $1{,}4$ giờ.`],
  [true, true, false, false],
  R`a) Đúng: thời gian nhận mọi giá trị trong một khoảng. b) Đúng: một ngày chỉ có $24$ giờ. c) Sai: hỏi trực tiếp là thu thập trực tiếp. d) Sai: tổng là $0{,}5+1+1{,}5+2+1+0+1=7$, trung bình $7:7=1$ giờ.`,
  { verify: '(()=>{const a=[0.5,1,1.5,2,1,30,0,1],b=a.filter(x=>x<=24),tb=b.reduce((s,x)=>s+x,0)/b.length;return [true, a.length-b.length===1, false, Math.abs(tb-1.4)<1e-9]})()' }), { thuc_te: true });

add(T3, 'VDC', 'Tìm giá trị nhỏ nhất của đa thức hai biến', 'Hằng đẳng thức đáng nhớ', sa(R`Tìm giá trị nhỏ nhất của biểu thức $T=x^2+5y^2-4xy+2x-8y+2030$.`, ['2025'],
  R`$T=(x-2y+1)^2+(y-2)^2+2025\ge 2025$. Dấu bằng khi $y=2$, $x=3$.`, { verify: '(()=>{let m=1e9;for(let x=-40;x<=40;x++)for(let y=-40;y<=40;y++)m=Math.min(m,x*x+5*y*y-4*x*y+2*x-8*y+2030);return m})()' }));
add(T3, 'VDC', 'Suy ra các số bằng nhau từ bất đẳng thức bình phương', 'Hằng đẳng thức đáng nhớ', sa(R`Cho ba số thực $a$, $b$, $c$ thỏa mãn $3\left(a^2+b^2+c^2\right)\le(a+b+c)^2$ và $abc=216$. Tính $a+b+c$.`, ['18'],
  R`$3(a^2+b^2+c^2)-(a+b+c)^2=(a-b)^2+(b-c)^2+(c-a)^2\le 0$ nên $a=b=c$. Khi đó $a^3=216$, $a=6$, suy ra $a+b+c=18$.`,
  { verify: '(()=>{for(let a=-30;a<=30;a++)for(let b=-30;b<=30;b++)for(let c=-30;c<=30;c++)if(3*(a*a+b*b+c*c)<=(a+b+c)**2&&a*b*c===216)return a+b+c})()' }));
add(T3, 'VD', 'Giải phương trình tích bằng cách nhóm hạng tử', 'Phân tích đa thức thành nhân tử', sa(R`Tính tổng bình phương các giá trị của $x$ thỏa mãn $x^3-3x^2-4x+12=0$.`, ['17'],
  R`$x^2(x-3)-4(x-3)=(x-3)(x-2)(x+2)=0$ nên $x\in\{3;2;-2\}$. Tổng bình phương: $9+4+4=17$.`, { verify: '(()=>{let s=0;for(let x=-100;x<=100;x++)if(x**3-3*x*x-4*x+12===0)s+=x*x;return s})()' }));
add(T3, 'VD', 'Tính dung tích vật có vỏ dày', 'Hằng đẳng thức; thể tích hình lập phương', sa(R`Một thùng chứa (có nắp) dạng hình lập phương có cạnh ngoài $44$ cm, vỏ (kể cả nắp và đáy) dày $2$ cm. Tính dung tích của thùng (đơn vị: lít).`, ['64'],
  R`Lòng thùng là hình lập phương cạnh $44-2\cdot 2=40$ (cm). Dung tích $40^3=64000$ cm³ $=64$ lít.`, { verify: '(44-4)**3/1000' }), { thuc_te: true });
add(T3, 'VD', 'Tính độ dài bóng bằng định lí Thalès', 'Định lí Thalès trong tam giác', sa(R`Một cột đèn $AB$ cao $4{,}8$ m. Một người cao $CD=1{,}6$ m đứng cách chân cột $3$ m (hình bên; $AB$, $CD$ cùng vuông góc với mặt đất). Tính độ dài $x$ của bóng người đó trên mặt đất (đơn vị: mét).`, ['1,5', '1.5'],
  R`$CD\parallel AB$ nên $\dfrac{EC}{EA}=\dfrac{CD}{AB}$ (hệ quả của định lí Thalès), tức $\dfrac{x}{x+3}=\dfrac{1{,}6}{4{,}8}=\dfrac13$. Suy ra $3x=x+3$, $x=1{,}5$ m.`,
  { verify: '1.6*3/(4.8-1.6)', ...img('gioi', 21) }), { thuc_te: true });
add(T3, 'VD', 'Đường thẳng qua trọng tâm song song với cạnh đáy', 'Định lí Thalès trong tam giác', sa(R`Cho tam giác $ABC$ có $AB=12$ cm, $AC=15$ cm, $BC=18$ cm và $G$ là trọng tâm. Đường thẳng qua $G$ song song với $BC$ cắt $AB$, $AC$ lần lượt tại $M$, $N$ (hình bên). Tính chu vi tam giác $AMN$ (đơn vị: cm).`, ['30'],
  R`Gọi $P$ là trung điểm của $BC$ thì $\dfrac{AG}{AP}=\dfrac23$. Áp dụng Thalès: $\dfrac{AM}{AB}=\dfrac{AN}{AC}=\dfrac{MN}{BC}=\dfrac23$. Vậy $AM=8$, $AN=10$, $MN=12$ và chu vi là $30$ cm.`,
  { verify: '(12+15+18)*2/3', ...img('gioi', 22) }));

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): hằng đẳng thức, phân tích đa thức thành nhân tử, định lí Thalès, đường trung bình, thu thập và phân loại dữ liệu.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: hằng đẳng thức, phân tích đa thức thành nhân tử, định lí Thalès, đường trung bình, dữ liệu và bài toán thực tế.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: giá trị lớn nhất – nhỏ nhất, chia hết, nghiệm nguyên, Thalès, đường trung bình và kiểm tra tính hợp lí của dữ liệu.',
  },
});
