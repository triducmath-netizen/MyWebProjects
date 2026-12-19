// Toán 9 — Ôn tập học kì I, bộ 4 (Đề 10–12), theo đề cương THCS Giảng Võ 2 (Hà Nội) 2026–2027.
// Phạm vi: hệ phương trình; phương trình, bất đẳng thức, bất phương trình; căn bậc hai;
// hệ thức lượng trong tam giác vuông; diện tích hình tròn, quạt, vành khuyên; đường thẳng và đường tròn.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { line, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, lbl, poly, arc, right, foot, rad, dimH, dimV } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 9, HK = 1, BO = 4;
const FIG = `hinh/on-tap-hk${HK}-0${BO}`;
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });

// ---------------- HÌNH ----------------
const H = {};
const circle = (c, r, o = {}) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"${o.dash ? ' stroke-dasharray="7 5"' : ''}/>`;
// điểm trên đường tròn tâm c bán kính r, góc d (độ, chiều toán học)
const on = (c, r, d) => [c[0] + r * Math.cos(rad(d)), c[1] - r * Math.sin(rad(d))];
// hình quạt (r0 = 0) hoặc phần hình vành khuyên, từ góc a đến góc b (độ, b > a)
const sector = (c, r, a, b, r0 = 0, fill = '#d6ef9e') => {
  const p = (q, d) => on(c, q, d).map((v) => v.toFixed(1)).join(' '), big = b - a > 180 ? 1 : 0;
  const inner = r0 ? `L ${p(r0, b)} A ${r0} ${r0} 0 ${big} 1 ${p(r0, a)}` : `L ${c[0]} ${c[1]}`;
  return `<path d="M ${p(r, a)} A ${r} ${r} 0 ${big} 0 ${p(r, b)} ${inner} Z" fill="${fill}" stroke="#000" stroke-width="1.6"/>`;
};

{ // tb10: tam giác vuông 5–12–13
  const A = [50, 190], B = [50, 65], C = [350, 190];
  H['tb-cau-10'] = wrap(400, 220, poly([A, B, C]) + right(A, B, C) + T(A, 'A', -14, 8) + T(B, 'B', -12, -8) + T(C, 'C', 16, 8)
    + lbl(28, 128, '5 cm', { anchor: 'middle' }) + lbl(200, 210, '12 cm'), -5, 30);
}
{ // tb12: hình quạt 40°
  const O = [150, 230], r = 180;
  H['tb-cau-12'] = wrap(300, 265, sector(O, r, 70, 110) + arc(O, on(O, r, 70), on(O, r, 110), 36, '40°', 56) + T(O, 'O', 0, 18)
    + lbl(on(O, 100, 70)[0] + 30, on(O, 100, 70)[1], '9 cm'));
}
{ // tb15: B = 60°, BC = 12
  const B = [50, 230], C = [410, 230], A = [140, 230 - 90 * Math.sqrt(3)], Hh = [140, 230];
  H['tb-cau-15'] = wrap(460, 265, poly([A, B, C]) + seg(A, Hh, { w: 1.4 }) + right(A, B, C) + right(Hh, A, C) + arc(B, C, A, 26, '60°', 44)
    + T(A, 'A', 0, -15) + T(B, 'B', -15, 6) + T(C, 'C', 15, 6) + T(Hh, 'H', 0, 18) + dimH(50, 410, 278, '12 cm'), 0, 40);
}
{ // tb16: (O;6), OM = 12, hai tiếp tuyến
  const O = [150, 150], k = 100, M = [350, 150], A = on(O, k, 60), B = on(O, k, -60);
  H['tb-cau-16'] = wrap(400, 290, circle(O, k) + seg(M, A) + seg(M, B) + seg(O, A) + seg(O, B) + seg(O, M, { w: 1.3 }) + right(A, O, M)
    + dot(...O) + T(O, 'O', -14, 4) + T(M, 'M', 16, 0) + T(A, 'A', 0, -16) + T(B, 'B', 0, 18), 0, 5);
}
{ // tb21: diều, góc 55°, dây 80 m, tay cầm cao 1,2 m
  const G = [60, 270], C = [60, 240], D = [C[0] + 200, C[1]], A = [C[0] + 200, C[1] - 200 * Math.tan(rad(55)) * 0.7];
  // tỉ lệ đúng góc 55°
  const L = 250, K = [C[0] + L * Math.cos(rad(55)), C[1] - L * Math.sin(rad(55))], E = [K[0], C[1]], F = [K[0], G[1]];
  let s = seg(C, K) + seg(C, E, { dash: '6 4', w: 1.3 }) + seg(K, F, { dash: '6 4', w: 1.3 }) + line(20, 270, 300, 270, { w: 2.2 }) + seg(C, G, { w: 2 });
  s += right(E, C, K) + arc(C, E, K, 30, '55°', 50) + poly([[K[0], K[1] - 22], [K[0] + 15, K[1]], [K[0], K[1] + 8], [K[0] - 15, K[1]]], { fill: '#f6b26b' });
  s += lbl((C[0] + K[0]) / 2 - 30, (C[1] + K[1]) / 2 - 6, '80 m') + lbl(30, 255, '1,2 m') + lbl(K[0] + 26, (K[1] + 270) / 2, 'h', { it: true });
  H['tb-cau-21'] = wrap(320, 300, s, 0, 0);
}
{ // tb22: lối đi quanh bồn hoa: r = 4, lối 1,5
  const O = [170, 170], r = 100, Rr = 137.5;
  H['tb-cau-22'] = wrap(340, 340, circle(O, Rr, { fill: '#e7d8b8' }) + circle(O, r, { fill: '#b7e08a' }) + dot(...O)
    + seg(O, on(O, r, 180), { w: 1.3 }) + lbl(120, 156, '4 m') + seg(on(O, r, 0), on(O, Rr, 0), { w: 1.6 }) + lbl(on(O, (r + Rr) / 2, 0)[0], 154, '1,5 m', { size: 14 })
    + lbl(170, 215, 'Bồn hoa') + lbl(170, 289, 'Lối đi'));
}
{ // kha10: đường dốc cho xe lăn (vẽ phóng độ cao)
  const A = [40, 150], C = [400, 150], B = [400, 90];
  H['kha-cau-10'] = wrap(470, 180, poly([A, B, C], { fill: '#eee' }) + right(C, A, B) + arc(A, C, B, 70, '?', 86)
    + lbl(435, 120, '0,5 m') + lbl(210, 100, '6 m') + T(A, 'A', -12, 8) + T(B, 'B', 0, -16) + T(C, 'C', 12, 10), 0, 50);
}
{ // kha11: BC = 15, cos B = 3/5
  const B = [50, 250], C = [350, 250], A = [50 + 300 * 0.36, 250 - 300 * 0.6 * 0.8];
  H['kha-cau-11'] = wrap(400, 290, poly([A, B, C]) + right(A, B, C) + T(A, 'A', 0, -15) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + lbl(200, 270, '15 cm'), 0, 0);
}
{ // kha15: cây gãy, AC = 9 m, góc C = 28°
  const A = [60, 230], C = [360, 230], B = [60, 230 - 300 * Math.tan(rad(28))];
  H['kha-cau-15'] = wrap(420, 270, line(20, 230, 400, 230, { w: 2.2 }) + seg(A, B, { w: 6, color: '#8b5a2b' }) + seg(B, C, { w: 3, color: '#2e7d32' })
    + right(A, B, C) + arc(C, A, B, 50, '28°', 72) + T(A, 'A', -12, 18) + T(B, 'B', -12, -10) + T(C, 'C', 8, 18) + lbl(200, 252, '9 m'), 0, 20);
}
{ // kha16: (O;5), OA = 10
  const O = [130, 160], k = 100, A = [330, 160], B = on(O, k, 60), C = on(O, k, -60);
  H['kha-cau-16'] = wrap(380, 300, `<path d="M ${A[0]} ${A[1]} L ${B[0].toFixed(1)} ${B[1].toFixed(1)} A ${k} ${k} 0 0 1 ${C[0].toFixed(1)} ${C[1].toFixed(1)} Z" fill="#d6ef9e" stroke="none"/>`
    + circle(O, k) + seg(A, B) + seg(A, C) + seg(O, B) + seg(O, C) + seg(O, A, { w: 1.3 }) + seg(B, C, { w: 1.3 }) + dot(...O)
    + T(O, 'O', -14, 4) + T(A, 'A', 16, 0) + T(B, 'B', 0, -16) + T(C, 'C', 0, 18), 0, 10);
}
{ // kha21: flycam cao 120 m, góc hạ 35° và 50°
  const k = 2.2, h = 120 * k, K = [400, 310], D = [400, 310 - h], A = [400 - h / Math.tan(rad(35)), 310], B = [400 - h / Math.tan(rad(50)), 310];
  const x = [D[0] - 180, D[1]];
  H['kha-cau-21'] = wrap(470, 350, line(5, 310, 450, 310, { w: 2.2 }) + seg(D, A) + seg(D, B) + seg(D, K, { dash: '6 4', w: 1.4 }) + seg(D, x, { dash: '6 4', w: 1.2 })
    + right(K, D, A) + arc(D, x, A, 55, '35°', 80) + arc(D, x, B, 98, '', 0) + lbl(D[0] - 118 * Math.cos(rad(43)), D[1] + 118 * Math.sin(rad(43)), '50°', { size: 15, fill: '#c0392b' }) + dot(...D, { r: 5 }) + T(D, 'D', 14, -8) + T(K, 'H', 6, 18) + T(A, 'A', -4, 18) + T(B, 'B', 0, 18)
    + lbl(435, 180, '120 m'), 0, 20);
}
{ // kha22: vòi tưới quay 150°, bán kính 12 m, trong 2 m không tưới
  const O = [230, 240], r = 200, r0 = 34;
  H['kha-cau-22'] = wrap(460, 320, sector(O, r, 15, 165, r0, '#bfe3f7') + seg(O, on(O, r0, 15), { w: 1.2 }) + seg(O, on(O, r0, 165), { w: 1.2 }) + arc(O, on(O, r0, 15), on(O, r0, 165), 16, '', 0)
    + lbl(230, 190, '150°', { fill: '#c0392b' }) + T(O, 'O', 0, 18) + dot(...O) + T(on(O, r, 165), 'A', -14, 4) + T(on(O, r, 15), 'B', 14, 4)
    + lbl(on(O, 120, 15)[0] + 10, on(O, 120, 15)[1] + 18, '12 m') + lbl(188, 250, '2 m'), 0, 10);
}
{ // gioi10: AB = 8, AC = 5, A = 60°
  const A = [60, 230], B = [380, 230], C = [160, 230 - 200 * Math.sin(rad(60))];
  H['gioi-cau-10'] = wrap(430, 265, poly([A, B, C]) + arc(A, B, C, 30, '60°', 50) + T(A, 'A', -14, 6) + T(B, 'B', 14, 6) + T(C, 'C', 0, -15)
    + lbl(220, 250, '8 cm') + lbl(86, 138, '5 cm'), 0, 20);
}
{ // gioi11: AB = 6, AC = 10, A = 45°
  const A = [50, 220], C = [350, 220], B = [50 + 180 * Math.cos(rad(45)), 220 - 180 * Math.sin(rad(45))];
  H['gioi-cau-11'] = wrap(400, 260, poly([A, B, C]) + arc(A, C, B, 30, '45°', 50) + T(A, 'A', -14, 6) + T(C, 'C', 14, 6) + T(B, 'B', 0, -15)
    + lbl(200, 242, '10 cm') + lbl(90, 142, '6 cm'), 0, 50);
}
{ // gioi12: góc AMB = 90°, R = 4
  const O = [130, 150], k = 100, A = on(O, k, 45), B = on(O, k, -45), M = [O[0] + k * Math.SQRT2, O[1]];
  H['gioi-cau-12'] = wrap(330, 290, `<path d="M ${M[0].toFixed(1)} ${M[1]} L ${A[0].toFixed(1)} ${A[1].toFixed(1)} A ${k} ${k} 0 0 1 ${B[0].toFixed(1)} ${B[1].toFixed(1)} Z" fill="#d6ef9e" stroke="none"/>`
    + circle(O, k) + seg(M, A) + seg(M, B) + seg(O, A) + seg(O, B) + right(M, A, B) + right(A, O, M) + right(B, O, M) + dot(...O)
    + T(O, 'O', -14, 4) + T(M, 'M', 16, 0) + T(A, 'A', 4, -16) + T(B, 'B', 4, 18), 0, 10);
}
{ // gioi15: B = 45°, C = 30°, BC = 10
  const k = 36, h = (10 / (1 + Math.sqrt(3))) * k, B = [50, 200], C = [50 + 10 * k, 200], Hh = [50 + h, 200], A = [50 + h, 200 - h];
  H['gioi-cau-15'] = wrap(460, 260, poly([A, B, C]) + seg(A, Hh, { w: 1.4 }) + right(Hh, A, C) + arc(B, C, A, 28, '45°', 48) + arc(C, B, A, 50, '30°', 72)
    + T(A, 'A', 0, -15) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + T(Hh, 'H', 0, 18) + dimH(50, 410, 250, '10 cm'), 0, 20);
}
{ // gioi16: (O;3), OA = 6, tiếp tuyến tại B cắt AM, AN
  const O = [130, 170], k = 100, A = [330, 170], M = on(O, k, 60), N = on(O, k, -60), phi = 20, B = on(O, k, phi);
  const cut = (t) => on(O, k / Math.cos(rad((t - phi) / 2)), (t + phi) / 2);
  const E = cut(60), F = cut(-60), Hh = [M[0], O[1]];
  H['gioi-cau-16'] = wrap(390, 320, circle(O, k) + seg(A, M) + seg(A, N) + seg(O, M, { w: 1.3 }) + seg(O, N, { w: 1.3 }) + seg(O, A, { w: 1.3 }) + seg(M, N) + seg(E, F)
    + right(M, O, A) + dot(...O) + dot(...B) + T(O, 'O', -14, 4) + T(A, 'A', 16, 0) + T(M, 'M', -4, -16) + T(N, 'N', -4, 18)
    + T(B, 'B', -14, 2) + T(E, 'E', 8, -13) + T(F, 'F', 14, 10) + T(Hh, 'H', -12, 16), 0, 10);
}
{ // gioi20: hộp không nắp
  const x = 50, y = 90, w = 200, h = 100, dx = 80, dy = -55;
  const f = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], bk = f.map(([p, q]) => [p + dx, q + dy]);
  let s = poly(f) + seg(f[0], bk[0]) + seg(f[1], bk[1]) + seg(f[2], bk[2]) + seg(bk[0], bk[1]) + seg(bk[1], bk[2]);
  s += seg(f[3], bk[3], { dash: '4 4' }) + seg(bk[3], bk[0], { dash: '4 4' }) + seg(bk[3], bk[2], { dash: '4 4' });
  s += lbl(150, 210, 'b', { it: true, size: 19 }) + lbl(312, 181, 'a', { it: true, size: 19 }) + lbl(358, 85, '20 cm');
  H['gioi-cau-20'] = wrap(400, 230, s, 0, 0);
}
{ // gioi22: cần gạt nước: r trong 15, ngoài 55, góc 120°
  const O = [220, 240], k = 3.6, r0 = 15 * k, r = 55 * k;
  H['gioi-cau-22'] = wrap(440, 290, sector(O, r, 30, 150, r0, '#cfe2f3') + seg(O, on(O, r0, 30), { w: 3 }) + seg(O, on(O, r0, 150), { w: 1.2 }) + arc(O, on(O, r0, 30), on(O, r0, 150), 22, '', 0)
    + lbl(220, 204, '120°', { fill: '#c0392b' }) + dot(...O) + T(O, 'O', 0, 18)
    + lbl(on(O, r0 / 2, 30)[0] + 8, on(O, r0 / 2, 30)[1] + 18, '15 cm') + lbl(on(O, (r0 + r) / 2, 30)[0] + 14, on(O, (r0 + r) / 2, 30)[1] + 18, '40 cm'), 0, 20);
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [], T2 = [], T3 = [];
const near = (a, b) => Math.abs(a - b) < 1e-9;

T1.push(nhan(mc(R`Nghiệm của hệ phương trình $\begin{cases}2x+y=8\\3x-y=7\end{cases}$ là`,
  R`$(3;2)$`, [R`$(2;4)$`, R`$(3;-2)$`, R`$(1;6)$`], 1,
  R`Cộng hai phương trình được $5x=15$ nên $x=3$, suy ra $y=8-6=2$. Các cặp $(2;4)$, $(1;6)$ chỉ thỏa mãn phương trình thứ nhất.`),
  'NB', 'Giải hệ phương trình bằng phương pháp cộng đại số', 'Hệ hai phương trình bậc nhất hai ẩn'));
chk(2 * 3 + 2 === 8 && 9 - 2 === 7, 'tb1');

T1.push(nhan(mc(R`Tập nghiệm của phương trình $4x(x-5)+3(x-5)=0$ là`,
  R`$\left\{5;-\dfrac34\right\}$`, [R`$\left\{5;\dfrac34\right\}$`, R`$\left\{-5;-\dfrac34\right\}$`, R`$\left\{5;-\dfrac43\right\}$`], 3,
  R`Phương trình tương đương $(x-5)(4x+3)=0$, nên $x=5$ hoặc $x=-\dfrac34$.`), 'NB', 'Giải phương trình tích', 'Phương trình quy về phương trình bậc nhất'));
chk([5, -3 / 4].every((x) => near(4 * x * (x - 5) + 3 * (x - 5), 0)), 'tb2');

T1.push(nhan(mc(R`Điều kiện xác định của phương trình $\dfrac{x+1}{x-3}-\dfrac{2}{x+5}=4$ là`,
  R`$x\neq3$ và $x\neq-5$`, [R`$x\neq-3$ và $x\neq5$`, R`$x\neq-1$ và $x\neq3$`, R`$x\neq3$`], 0,
  R`Các mẫu thức phải khác $0$: $x-3\neq0$ và $x+5\neq0$, tức là $x\neq3$ và $x\neq-5$.`), 'NB', 'Tìm điều kiện xác định của phương trình chứa ẩn ở mẫu', 'Phương trình chứa ẩn ở mẫu'));

T1.push(nhan(mc(R`Cho $a>b$. Khẳng định nào sau đây đúng?`,
  R`$-4a+1<-4b+1$`, [R`$-4a+1>-4b+1$`, R`$a-2<b-2$`, R`$5a<5b$`], 2,
  R`Nhân hai vế của $a>b$ với số âm $-4$ thì bất đẳng thức đổi chiều: $-4a<-4b$, cộng $1$ được $-4a+1<-4b+1$.`), 'TH', 'So sánh hai biểu thức nhờ tính chất bất đẳng thức', 'Bất đẳng thức'));

T1.push(nhan(mc(R`Nghiệm của bất phương trình $12-3x\le0$ là`,
  R`$x\ge4$`, [R`$x\le4$`, R`$x\ge-4$`, R`$x\le-4$`], 2,
  R`$12-3x\le0\Leftrightarrow-3x\le-12\Leftrightarrow x\ge4$ (chia cho số âm thì đổi chiều bất đẳng thức).`), 'NB', 'Giải bất phương trình bậc nhất một ẩn', 'Bất phương trình bậc nhất một ẩn'));

T1.push(nhan(mc(R`Nghiệm của bất phương trình $(x-2)^2<x(x+1)$ là`,
  R`$x>\dfrac45$`, [R`$x<\dfrac45$`, R`$x>-\dfrac45$`, R`$x>\dfrac54$`], 0,
  R`$x^2-4x+4<x^2+x\Leftrightarrow 4<5x\Leftrightarrow x>\dfrac45$.`), 'TH', 'Đưa về bất phương trình bậc nhất rồi giải', 'Bất phương trình bậc nhất một ẩn'));
chk((0.81 - 2) ** 2 < 0.81 * 1.81 && !((0.79 - 2) ** 2 < 0.79 * 1.79), 'tb6');

T1.push(nhan(mc(R`Giá trị của biểu thức $\sqrt{6+2\sqrt5}-\sqrt5$ bằng`,
  R`$1$`, [R`$-1$`, R`$6$`, R`$5$`], 3,
  R`$6+2\sqrt5=(\sqrt5+1)^2$ nên $\sqrt{6+2\sqrt5}=\sqrt5+1$. Vậy biểu thức bằng $1$.`,
  { verify: 'Math.round((Math.sqrt(6+2*Math.sqrt(5))-Math.sqrt(5))*1e9)/1e9' }), 'TH', 'Rút gọn căn bậc hai dạng bình phương', 'Căn thức bậc hai và hằng đẳng thức'));

T1.push(nhan(mc(R`Rút gọn biểu thức $\sqrt{18}+\sqrt{50}-2\sqrt8$ ta được`,
  R`$4\sqrt2$`, [R`$6\sqrt2$`, R`$2\sqrt2$`, R`$12\sqrt2$`], 1,
  R`$\sqrt{18}+\sqrt{50}-2\sqrt8=3\sqrt2+5\sqrt2-4\sqrt2=4\sqrt2$.`), 'TH', 'Đưa thừa số ra ngoài dấu căn và thu gọn', 'Biến đổi căn thức bậc hai'));
chk(near(Math.sqrt(18) + Math.sqrt(50) - 2 * Math.sqrt(8), 4 * Math.SQRT2), 'tb8');

T1.push(nhan(mc(R`Điều kiện xác định của căn thức $\sqrt{10-2x}$ là`,
  R`$x\le5$`, [R`$x\ge5$`, R`$x<5$`, R`$x\ge-5$`], 0,
  R`Căn thức xác định khi $10-2x\ge0$, tức là $x\le5$.`), 'NB', 'Tìm điều kiện xác định của căn thức', 'Căn thức bậc hai'));

T1.push(nhan(mc(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=5$ cm, $AC=12$ cm (hình bên). Giá trị của $\tan C$ bằng`,
  R`$\dfrac{5}{12}$`, [R`$\dfrac{12}{5}$`, R`$\dfrac{5}{13}$`, R`$\dfrac{12}{13}$`], 2,
  R`Với góc $C$, cạnh đối là $AB$, cạnh kề là $AC$ nên $\tan C=\dfrac{AB}{AC}=\dfrac{5}{12}$. Phương án $\dfrac{12}{5}$ là $\tan B$.`, img('tb', 10)), 'NB', 'Tính tỉ số lượng giác của góc nhọn', 'Tỉ số lượng giác của góc nhọn'));

T1.push(nhan(mc(R`Cho đường tròn $(O;4\text{ cm})$ và đường thẳng $d$ không có điểm chung với đường tròn. Gọi $h$ là khoảng cách từ $O$ đến $d$. Khẳng định nào sau đây đúng?`,
  R`$h>4$ cm`, [R`$h=4$ cm`, R`$h<4$ cm`, R`$h\le4$ cm`], 1,
  R`Đường thẳng và đường tròn không giao nhau khi khoảng cách từ tâm đến đường thẳng lớn hơn bán kính: $h>4$ cm.`), 'NB', 'Nhận biết vị trí tương đối của đường thẳng và đường tròn', 'Vị trí tương đối của đường thẳng và đường tròn'));

T1.push(nhan(mc(R`Một logo có dạng hình quạt tròn bán kính $9$ cm, góc ở tâm $40^\circ$ (hình bên). Diện tích của logo bằng`,
  R`$9\pi$ cm²`, [R`$2\pi$ cm²`, R`$18\pi$ cm²`, R`$27\pi$ cm²`], 3,
  R`$S=\dfrac{\pi R^2n}{360}=\dfrac{\pi\cdot81\cdot40}{360}=9\pi$ (cm²). Số $2\pi$ (cm) là độ dài cung, không phải diện tích.`, img('tb', 12)), 'TH', 'Tính diện tích hình quạt tròn', 'Diện tích hình quạt tròn', { thuc_te: true }));
chk(near(81 * 40 / 360, 9), 'tb12');

T1.push(nhan(tf(R`Một ca nô đi xuôi dòng $2$ giờ rồi ngược dòng $3$ giờ thì được tất cả $132$ km. Một lần khác, ca nô đi xuôi dòng $3$ giờ và ngược dòng $1$ giờ thì được $114$ km. Gọi $x$ (km/h) là tốc độ của ca nô khi nước yên lặng, $y$ (km/h) là tốc độ dòng nước $(x>y>0)$; hai tốc độ này không đổi trong cả hai lần đi.`,
  [R`Tốc độ của ca nô khi xuôi dòng là $x+y$ (km/h).`, R`Từ lần đi thứ nhất ta có phương trình $5x-y=132$.`, R`Từ lần đi thứ hai ta có phương trình $4x-2y=114$.`, R`Tốc độ của ca nô khi nước yên lặng là $27$ km/h.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: $2(x+y)+3(x-y)=132\Leftrightarrow5x-y=132$. c) Sai: $3(x+y)+(x-y)=114\Leftrightarrow4x+2y=114$. d) Đúng: giải hệ $\begin{cases}5x-y=132\\2x+y=57\end{cases}$ được $x=27$, $y=3$.`,
  { verify: '(()=>{for(let x=1;x<100;x++)for(let y=1;y<x;y++)if(2*(x+y)+3*(x-y)===132&&3*(x+y)+(x-y)===114)return [true,5*x-y===132,4*x-2*y===114,x===27]})()' }),
  'TH', 'Lập và giải hệ phương trình bài toán chuyển động trên dòng nước', 'Giải bài toán bằng cách lập hệ phương trình', { thuc_te: true }));

T1.push(nhan(tf(R`Cho hai biểu thức $A=\dfrac{\sqrt x+2}{\sqrt x+5}$ và $B=\dfrac{\sqrt x}{\sqrt x-5}-\dfrac{10\sqrt x}{x-25}$ với $x\ge0$, $x\neq25$.`,
  [R`Khi $x=9$ thì $A=\dfrac58$.`, R`$B=\dfrac{\sqrt x}{\sqrt x+5}$.`, R`Phương trình $B=\dfrac12$ có nghiệm là $x=25$.`, R`$A>B$ với mọi $x\ge0$, $x\neq25$.`],
  [true, true, false, true],
  R`a) Đúng: $A=\dfrac{3+2}{3+5}=\dfrac58$. b) Đúng: $B=\dfrac{\sqrt x(\sqrt x+5)-10\sqrt x}{x-25}=\dfrac{\sqrt x(\sqrt x-5)}{x-25}=\dfrac{\sqrt x}{\sqrt x+5}$. c) Sai: $B=\dfrac12\Leftrightarrow\sqrt x=5\Leftrightarrow x=25$, không thỏa mãn điều kiện nên phương trình vô nghiệm. d) Đúng: $A-B=\dfrac{2}{\sqrt x+5}>0$.`,
  { verify: '(()=>{const A=x=>(Math.sqrt(x)+2)/(Math.sqrt(x)+5),B=x=>Math.sqrt(x)/(Math.sqrt(x)-5)-10*Math.sqrt(x)/(x-25);const xs=[0,1,3,9,16,24,26,49,1000];return [Math.abs(A(9)-5/8)<1e-9,xs.every(x=>Math.abs(B(x)-Math.sqrt(x)/(Math.sqrt(x)+5))<1e-9),Math.abs(B(25)-0.5)<1e-9,xs.every(x=>A(x)>B(x))]})()' }),
  'TH', 'Tính giá trị, rút gọn và so sánh biểu thức chứa căn', 'Rút gọn biểu thức chứa căn thức bậc hai'));

T1.push(nhan(tf(R`Cho tam giác $ABC$ vuông tại $A$ có $\widehat B=60^\circ$, $BC=12$ cm, đường cao $AH$ (hình bên).`,
  [R`$AB=6$ cm.`, R`$BH=9$ cm.`, R`$AC=6\sqrt3$ cm.`, R`$AH=3\sqrt3$ cm.`],
  [true, false, true, true],
  R`a) Đúng: $AB=BC\cos60^\circ=6$. b) Sai: $BH=AB\cos60^\circ=3$ (đoạn $CH=9$). c) Đúng: $AC=BC\sin60^\circ=6\sqrt3$. d) Đúng: $AH=AB\sin60^\circ=3\sqrt3$.`,
  { verify: '(()=>{const c=Math.cos(Math.PI/3),s=Math.sin(Math.PI/3),AB=12*c;return [Math.abs(AB-6)<1e-9,Math.abs(AB*c-9)<1e-9,Math.abs(12*s-6*Math.sqrt(3))<1e-9,Math.abs(AB*s-3*Math.sqrt(3))<1e-9]})()', ...img('tb', 15) }),
  'TH', 'Tính cạnh, đường cao của tam giác vuông bằng tỉ số lượng giác', 'Hệ thức giữa cạnh và góc trong tam giác vuông'));

T1.push(nhan(tf(R`Cho đường tròn $(O;6\text{ cm})$ và điểm $M$ với $OM=12$ cm. Kẻ các tiếp tuyến $MA$, $MB$ của đường tròn ($A$, $B$ là các tiếp điểm), như hình bên.`,
  [R`$OA\perp MA$.`, R`$MA=6\sqrt3$ cm.`, R`Diện tích hình quạt tròn $OAB$ ứng với cung nhỏ $AB$ bằng $6\pi$ cm².`, R`$\widehat{AOM}=60^\circ$.`],
  [true, true, false, true],
  R`a) Đúng: tiếp tuyến vuông góc với bán kính tại tiếp điểm. b) Đúng: $MA=\sqrt{12^2-6^2}=6\sqrt3$. d) Đúng: $\cos\widehat{AOM}=\dfrac{6}{12}=\dfrac12$. c) Sai: $\widehat{AOB}=120^\circ$ nên $S=\dfrac{\pi\cdot36\cdot120}{360}=12\pi$ (cm²).`,
  { verify: '(()=>{const O=[0,0],M=[12,0],A=[3,3*Math.sqrt(3)],dot=A[0]*(12-A[0])+A[1]*(0-A[1]);const t=Math.acos(A[0]/6)*180/Math.PI,S=36*(2*t)/360;return [Math.abs(dot)<1e-9,Math.abs(Math.hypot(12-A[0],A[1])-6*Math.sqrt(3))<1e-9,Math.abs(S-6)<1e-9,Math.abs(t-60)<1e-9]})()', ...img('tb', 16) }),
  'TH', 'Vận dụng tính chất tiếp tuyến tính độ dài, góc, diện tích quạt', 'Tiếp tuyến của đường tròn; diện tích hình quạt tròn'));

T1.push(nhan(sa(R`Giải phương trình $\dfrac{5x-1}{x+3}-2=\dfrac{8}{x+3}$.`, ['5'],
  R`Điều kiện $x\neq-3$. Quy đồng và khử mẫu: $5x-1-2(x+3)=8\Leftrightarrow3x=15\Leftrightarrow x=5$ (thỏa mãn).`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if(x!==-3&&Math.abs((5*x-1)/(x+3)-2-8/(x+3))<1e-9)return x})()' }), 'TH', 'Giải phương trình chứa ẩn ở mẫu', 'Phương trình chứa ẩn ở mẫu'));

T1.push(nhan(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}4x+3y=18\\2x-y=4\end{cases}$. Tính $x^2+y^2$.`, ['13'],
  R`Từ phương trình thứ hai: $y=2x-4$. Thế vào phương trình thứ nhất: $10x-12=18$ nên $x=3$, $y=2$. Vậy $x^2+y^2=13$.`,
  { verify: '(()=>{const D=4*(-1)-3*2,x=(18*(-1)-3*4)/D,y=(4*4-18*2)/D;return x*x+y*y})()' }), 'TH', 'Giải hệ phương trình rồi tính giá trị biểu thức', 'Hệ hai phương trình bậc nhất hai ẩn'));

T1.push(nhan(sa(R`Một bài kiểm tra gồm $25$ câu trắc nghiệm. Mỗi câu đúng được cộng $4$ điểm, mỗi câu sai bị trừ $1$ điểm. Bạn Hà trả lời đủ cả $25$ câu. Hỏi Hà phải trả lời đúng ít nhất bao nhiêu câu để đạt từ $70$ điểm trở lên?`, ['19'],
  R`Gọi $n$ là số câu đúng. Ta có $4n-(25-n)\ge70\Leftrightarrow5n\ge95\Leftrightarrow n\ge19$. Vậy ít nhất $19$ câu.`,
  { verify: '(()=>{for(let n=0;n<=25;n++)if(4*n-(25-n)>=70)return n})()' }), 'VD', 'Giải bài toán bằng cách lập bất phương trình', 'Bất phương trình bậc nhất một ẩn', { thuc_te: true }));

T1.push(nhan(sa(R`Cho biểu thức $A=\dfrac{x+8}{\sqrt x}$ với $x>0$. Tính giá trị của $A$ khi $x=16$.`, ['6'],
  R`Khi $x=16$ thì $\sqrt x=4$ nên $A=\dfrac{16+8}{4}=6$.`,
  { verify: '(16+8)/Math.sqrt(16)' }), 'NB', 'Tính giá trị biểu thức chứa căn', 'Căn bậc hai'));

T1.push(nhan(sa(R`Một bạn thả diều, dây diều dài $80$ m (coi là đoạn thẳng) tạo với phương nằm ngang góc $55^\circ$, tay cầm dây cách mặt đất $1{,}2$ m (hình bên). Tính độ cao $h$ của con diều so với mặt đất (đơn vị: mét, làm tròn đến hàng đơn vị).`, ['67'],
  R`Phần độ cao tính từ tay cầm là $80\sin55^\circ\approx65{,}53$ (m). Vậy $h\approx65{,}53+1{,}2=66{,}73\approx67$ (m).`,
  { verify: 'Math.round(80*Math.sin(55*Math.PI/180)+1.2)', ...img('tb', 21) }), 'VD', 'Tính chiều cao bằng hệ thức lượng trong tam giác vuông', 'Hệ thức giữa cạnh và góc trong tam giác vuông', { thuc_te: true, bam_may: true }));

T1.push(nhan(sa(R`Người ta làm lối đi rộng $1{,}5$ m bao quanh một bồn hoa hình tròn bán kính $4$ m (hình bên). Tính diện tích lối đi (đơn vị: m², lấy $\pi\approx3{,}14$, làm tròn đến hàng phần mười).`, ['44,7', '44.7'],
  R`Lối đi là hình vành khuyên có bán kính trong $4$ m, bán kính ngoài $5{,}5$ m: $S=\pi(5{,}5^2-4^2)=14{,}25\pi\approx44{,}7$ (m²).`,
  { verify: 'Math.round(3.14*(5.5*5.5-16)*10)/10', ...img('tb', 22) }), 'VD', 'Tính diện tích hình vành khuyên trong thực tế', 'Diện tích hình vành khuyên', { thuc_te: true }));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
T2.push(nhan(mc(R`Nghiệm của hệ phương trình $\begin{cases}3(x-1)+2(y+2)=15\\2(x+1)-(y-3)=12\end{cases}$ là`,
  R`$(4;1)$`, [R`$(1;4)$`, R`$(4;-1)$`, R`$(3;2)$`], 0,
  R`Thu gọn được $\begin{cases}3x+2y=14\\2x-y=7\end{cases}$. Từ $y=2x-7$ suy ra $7x=28$, $x=4$, $y=1$.`), 'TH', 'Thu gọn rồi giải hệ phương trình', 'Hệ hai phương trình bậc nhất hai ẩn'));
chk(3 * 3 + 2 * 3 === 15 && 2 * 5 + 2 === 12, 'kha1');

T2.push(nhan(mc(R`Tập nghiệm của phương trình $(x^2-6x+9)-16=0$ là`,
  R`$\{7;-1\}$`, [R`$\{-7;1\}$`, R`$\{7;1\}$`, R`$\{19;-13\}$`], 2,
  R`$(x-3)^2-4^2=0\Leftrightarrow(x-7)(x+1)=0\Leftrightarrow x=7$ hoặc $x=-1$.`), 'TH', 'Đưa về phương trình tích bằng hằng đẳng thức', 'Phương trình quy về phương trình bậc nhất'));
chk([7, -1].every((x) => x * x - 6 * x + 9 - 16 === 0), 'kha2');

T2.push(nhan(mc(R`Tập nghiệm của phương trình $\dfrac{x}{x+3}-\dfrac{x-1}{x-3}=\dfrac{-7}{x^2-9}$ là`,
  R`$\{2\}$`, [R`$\{-2\}$`, R`$\left\{\dfrac45\right\}$`, R`$\varnothing$`], 3,
  R`Điều kiện $x\neq\pm3$. Khử mẫu: $x(x-3)-(x-1)(x+3)=-7\Leftrightarrow-5x+3=-7\Leftrightarrow x=2$ (thỏa mãn). Đáp số $\dfrac45$ là do bỏ ngoặc sai dấu.`), 'TH', 'Giải phương trình chứa ẩn ở mẫu', 'Phương trình chứa ẩn ở mẫu'));
chk(near(2 / 5 - 1 / -1, -7 / (4 - 9)), 'kha3');

T2.push(nhan(mc(R`Với mọi số thực $a$, $b$, bất đẳng thức nào sau đây luôn đúng?`,
  R`$2(a^2+b^2)\ge(a+b)^2$`, [R`$2(a^2+b^2)\le(a+b)^2$`, R`$a^2+b^2\ge(a+b)^2$`, R`$a^2+b^2\le 2ab$`], 1,
  R`Ta có $2(a^2+b^2)-(a+b)^2=a^2-2ab+b^2=(a-b)^2\ge0$. Các khẳng định còn lại sai, chẳng hạn khi $a=1$, $b=2$.`), 'TH', 'Chứng minh, nhận biết bất đẳng thức đúng', 'Bất đẳng thức'));
chk(2 * 5 > 9 && !(5 >= 9) && !(5 <= 4), 'kha4');

T2.push(nhan(mc(R`Nghiệm của bất phương trình $(3x+1)(x-2)-(x-1)(3x+4)\le10$ là`,
  R`$x\ge-\dfrac43$`, [R`$x\le-\dfrac43$`, R`$x\ge\dfrac43$`, R`$x\ge-\dfrac34$`], 0,
  R`Vế trái bằng $(3x^2-5x-2)-(3x^2+x-4)=-6x+2$. Vậy $-6x+2\le10\Leftrightarrow x\ge-\dfrac43$.`), 'TH', 'Khai triển rồi giải bất phương trình', 'Bất phương trình bậc nhất một ẩn'));
{ const f = (x) => (3 * x + 1) * (x - 2) - (x - 1) * (3 * x + 4) <= 10 + 1e-9; chk(f(-4 / 3) && f(0) && !f(-1.4), 'kha5'); }

T2.push(nhan(mc(R`Số nguyên nhỏ nhất thỏa mãn bất phương trình $\dfrac{3x-1}{4}-\dfrac{x+2}{3}>1$ là`,
  R`$5$`, [R`$4$`, R`$3$`, R`$6$`], 3,
  R`Nhân hai vế với $12$: $9x-3-4x-8>12\Leftrightarrow x>4{,}6$. Số nguyên nhỏ nhất là $5$.`,
  { verify: '(()=>{for(let x=-50;x<50;x++)if((3*x-1)/4-(x+2)/3>1)return x})()' }), 'TH', 'Tìm nghiệm nguyên của bất phương trình', 'Bất phương trình bậc nhất một ẩn'));

T2.push(nhan(mc(R`Giá trị của biểu thức $\dfrac{1}{\sqrt3+\sqrt2}+\dfrac{1}{\sqrt3-\sqrt2}$ bằng`,
  R`$2\sqrt3$`, [R`$2\sqrt2$`, R`$-2\sqrt2$`, R`$\dfrac{2\sqrt3}{5}$`], 1,
  R`Trục căn thức ở mẫu: $(\sqrt3-\sqrt2)+(\sqrt3+\sqrt2)=2\sqrt3$.`), 'TH', 'Trục căn thức ở mẫu rồi thu gọn', 'Biến đổi căn thức bậc hai'));
chk(near(1 / (Math.sqrt(3) + Math.SQRT2) + 1 / (Math.sqrt(3) - Math.SQRT2), 2 * Math.sqrt(3)), 'kha7');

T2.push(nhan(mc(R`Giá trị của biểu thức $\left(3\sqrt8-\sqrt{18}+5\sqrt{\dfrac12}\right)\cdot\sqrt2$ bằng`,
  R`$11$`, [R`$8$`, R`$16$`, R`$22$`], 2,
  R`$3\sqrt8\cdot\sqrt2=12$; $\sqrt{18}\cdot\sqrt2=6$; $5\sqrt{\dfrac12}\cdot\sqrt2=5$. Vậy biểu thức bằng $12-6+5=11$.`,
  { verify: 'Math.round((3*Math.sqrt(8)-Math.sqrt(18)+5*Math.sqrt(0.5))*Math.sqrt(2)*1e9)/1e9' }), 'TH', 'Thực hiện phép tính với căn thức', 'Biến đổi căn thức bậc hai'));

T2.push(nhan(mc(R`Với $x>0$, $x\neq1$, rút gọn biểu thức $M=\dfrac{\sqrt x}{\sqrt x-1}-\dfrac{1}{x-\sqrt x}$ ta được`,
  R`$\dfrac{\sqrt x+1}{\sqrt x}$`, [R`$\dfrac{\sqrt x-1}{\sqrt x}$`, R`$\dfrac{\sqrt x}{\sqrt x+1}$`, R`$\dfrac{1}{\sqrt x}$`], 1,
  R`$M=\dfrac{x-1}{\sqrt x(\sqrt x-1)}=\dfrac{\sqrt x+1}{\sqrt x}$.`), 'VD', 'Quy đồng và rút gọn biểu thức chứa căn', 'Rút gọn biểu thức chứa căn thức bậc hai'));
chk([0.25, 4, 9].every((x) => { const s = Math.sqrt(x); return near(s / (s - 1) - 1 / (x - s), (s + 1) / s); }), 'kha9');

T2.push(nhan(mc(R`Một đường dốc cho xe lăn có chiều dài $AB=6$ m (theo mặt dốc) và độ cao $BC=0{,}5$ m (hình bên). Góc $\widehat{BAC}$ tạo bởi mặt dốc và mặt đất gần nhất với`,
  R`$5^\circ$`, [R`$85^\circ$`, R`$12^\circ$`, R`$8^\circ$`], 0,
  R`$\sin\widehat{BAC}=\dfrac{BC}{AB}=\dfrac{0{,}5}{6}=\dfrac1{12}$ nên $\widehat{BAC}\approx5^\circ$.`,
  { verify: 'Math.round(Math.asin(0.5/6)*180/Math.PI)', ...img('kha', 10) }), 'TH', 'Tính góc khi biết hai cạnh của tam giác vuông', 'Tỉ số lượng giác của góc nhọn', { thuc_te: true, bam_may: true }));

T2.push(nhan(mc(R`Cho tam giác $ABC$ vuông tại $A$ có $BC=15$ cm và $\cos B=\dfrac35$ (hình bên). Độ dài cạnh $AC$ bằng`,
  R`$12$ cm`, [R`$9$ cm`, R`$10$ cm`, R`$25$ cm`], 3,
  R`$AB=BC\cos B=9$ cm, suy ra $AC=\sqrt{15^2-9^2}=12$ cm. Số $9$ cm là độ dài $AB$.`,
  { verify: 'Math.sqrt(225-(15*3/5)**2)', ...img('kha', 11) }), 'TH', 'Tính cạnh tam giác vuông khi biết một tỉ số lượng giác', 'Hệ thức giữa cạnh và góc trong tam giác vuông'));

T2.push(nhan(mc(R`Cho đường tròn $(O;7\text{ cm})$ và đường thẳng $d$ cách tâm $O$ một khoảng $(2m-1)$ cm, với $m$ là số nguyên dương. Có bao nhiêu giá trị của $m$ để $d$ cắt đường tròn tại hai điểm phân biệt?`,
  R`$3$`, [R`$4$`, R`$7$`, R`$2$`], 2,
  R`$d$ cắt đường tròn khi $2m-1<7\Leftrightarrow m<4$. Vậy $m\in\{1;2;3\}$: có $3$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=1;m<100;m++)if(2*m-1<7)c++;return c})()' }), 'VD', 'Tìm tham số theo vị trí tương đối của đường thẳng và đường tròn', 'Vị trí tương đối của đường thẳng và đường tròn'));

T2.push(nhan(tf(R`Hai vòi nước cùng chảy vào một bể cạn thì sau $12$ giờ đầy bể. Nếu vòi I chảy $5$ giờ và vòi II chảy $6$ giờ thì được $45\%$ bể. Gọi $x$, $y$ (giờ) lần lượt là thời gian vòi I, vòi II chảy một mình đầy bể.`,
  [R`$\dfrac1x+\dfrac1y=\dfrac1{12}$.`, R`$\dfrac5x+\dfrac6y=\dfrac{9}{20}$.`, R`Vòi I chảy một mình thì sau $30$ giờ đầy bể.`, R`Trong $1$ giờ, vòi II chảy được $\dfrac1{30}$ bể.`],
  [true, true, false, true],
  R`a), b) Đúng (vì $45\%=\dfrac9{20}$). Đặt $u=\dfrac1x$, $v=\dfrac1y$: $\begin{cases}u+v=\frac1{12}\\5u+6v=\frac9{20}\end{cases}$ được $u=\dfrac1{20}$, $v=\dfrac1{30}$. Vậy $x=20$, $y=30$: c) Sai, d) Đúng.`,
  { verify: '(()=>{for(let x=13;x<200;x++)for(let y=13;y<200;y++)if(Math.abs(1/x+1/y-1/12)<1e-12&&Math.abs(5/x+6/y-0.45)<1e-12)return [true,true,x===30,y===30]})()' }),
  'VD', 'Lập hệ phương trình bài toán công việc, vòi nước', 'Giải bài toán bằng cách lập hệ phương trình', { thuc_te: true }));

T2.push(nhan(tf(R`Cho hai biểu thức $A=\dfrac{\sqrt x+2}{\sqrt x}$ và $B=\dfrac{\sqrt x}{\sqrt x+2}+\dfrac{4\sqrt x}{x-4}$ với $x>0$, $x\neq4$. Đặt $P=A\cdot B$.`,
  [R`Khi $x=9$ thì $A=\dfrac53$.`, R`$B=\dfrac{\sqrt x}{\sqrt x-2}$.`, R`$P<1$ với mọi $x>4$.`, R`Có đúng $4$ giá trị nguyên của $x$ để $P$ nhận giá trị nguyên.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: $B=\dfrac{\sqrt x(\sqrt x-2)+4\sqrt x}{x-4}=\dfrac{\sqrt x}{\sqrt x-2}$. Khi đó $P=\dfrac{\sqrt x+2}{\sqrt x-2}=1+\dfrac{4}{\sqrt x-2}$. c) Sai: với $x>4$ thì $P>1$. d) Đúng: với $x$ nguyên, nếu $\sqrt x$ vô tỉ thì $P$ không nguyên; do đó $\sqrt x-2$ phải là ước của $4$. Trường hợp $\sqrt x=0$ bị loại, còn $x\in\{1;9;16;36\}$.`,
  { verify: '(()=>{const A=x=>(Math.sqrt(x)+2)/Math.sqrt(x),B=x=>Math.sqrt(x)/(Math.sqrt(x)+2)+4*Math.sqrt(x)/(x-4),P=x=>A(x)*B(x);const xs=[1,2,3,5,9,16,100];let c=0;for(let x=1;x<=10000;x++){if(x===4)continue;const p=P(x);if(Math.abs(p-Math.round(p))<1e-9)c++}return [Math.abs(A(9)-5/3)<1e-9,xs.every(x=>Math.abs(B(x)-Math.sqrt(x)/(Math.sqrt(x)-2))<1e-9),[5,9,100].every(x=>P(x)<1),c===4]})()' }),
  'VD', 'Rút gọn biểu thức và xét giá trị nguyên', 'Rút gọn biểu thức chứa căn thức bậc hai'));

T2.push(nhan(tf(R`Một cây bị bão làm gãy tại điểm $B$, ngọn cây chạm đất tại $C$ và phần gãy tạo với mặt đất góc $28^\circ$. Khoảng cách từ gốc $A$ đến ngọn là $AC=9$ m, cây mọc vuông góc với mặt đất (hình bên).`,
  [R`$AB=AC\cdot\tan28^\circ$.`, R`$BC=\dfrac{AC}{\sin28^\circ}$.`, R`Chiều cao của cây trước khi gãy (làm tròn đến hàng phần mười) là $15{,}0$ m.`, R`$\widehat{ABC}=62^\circ$.`],
  [true, false, true, true],
  R`a) Đúng. b) Sai: $AC$ là cạnh kề góc $C$ nên $BC=\dfrac{AC}{\cos28^\circ}$. c) Đúng: $AB+BC\approx4{,}79+10{,}19=14{,}98\approx15{,}0$ (m). d) Đúng: $90^\circ-28^\circ=62^\circ$.`,
  { verify: '(()=>{const t=28*Math.PI/180,AB=9*Math.tan(t),BC=Math.hypot(9,AB);return [Math.abs(AB-9*Math.tan(t))<1e-9,Math.abs(BC-9/Math.sin(t))<1e-9,Math.round((AB+BC)*10)/10===15,Math.abs(Math.atan(9/AB)*180/Math.PI-62)<1e-9]})()', ...img('kha', 15) }),
  'VD', 'Giải bài toán thực tế bằng tỉ số lượng giác', 'Hệ thức giữa cạnh và góc trong tam giác vuông', { thuc_te: true, bam_may: true }));

T2.push(nhan(tf(R`Từ điểm $A$ nằm ngoài đường tròn $(O;5\text{ cm})$ với $OA=10$ cm, kẻ các tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm), như hình bên.`,
  [R`Bốn điểm $A$, $B$, $O$, $C$ cùng thuộc đường tròn đường kính $OA$.`, R`Tam giác $ABC$ là tam giác đều.`, R`Chu vi tam giác $ABC$ bằng $15\sqrt3$ cm.`, R`Diện tích phần tô màu (giới hạn bởi $AB$, $AC$ và cung nhỏ $BC$) bằng $\left(25\sqrt3-\dfrac{25\pi}{6}\right)$ cm².`],
  [true, true, true, false],
  R`a) Đúng: $\widehat{ABO}=\widehat{ACO}=90^\circ$. b) Đúng: $\sin\widehat{BAO}=\dfrac12$ nên $\widehat{BAC}=60^\circ$, mà $AB=AC$. c) Đúng: $AB=\sqrt{10^2-5^2}=5\sqrt3$. d) Sai: $S_{ABOC}=5\cdot5\sqrt3=25\sqrt3$, hình quạt góc $120^\circ$ có diện tích $\dfrac{25\pi}{3}$, phần tô màu bằng $25\sqrt3-\dfrac{25\pi}{3}$.`,
  { verify: '(()=>{const B=[2.5,2.5*Math.sqrt(3)],C=[B[0],-B[1]],A=[10,0],d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),M=[5,0];const S=25*Math.sqrt(3)-25*Math.PI/3;return [[A,B,[0,0],C].every(p=>Math.abs(d(p,M)-5)<1e-9),Math.abs(d(A,B)-d(B,C))<1e-9&&Math.abs(d(A,C)-d(B,C))<1e-9,Math.abs(d(A,B)+d(B,C)+d(C,A)-15*Math.sqrt(3))<1e-9,Math.abs(S-(25*Math.sqrt(3)-25*Math.PI/6))<1e-9]})()', ...img('kha', 16) }),
  'VD', 'Tính chất hai tiếp tuyến cắt nhau và diện tích hình phẳng', 'Tiếp tuyến của đường tròn; diện tích hình quạt tròn'));

T2.push(nhan(sa(R`Tính tổng các nghiệm của phương trình $2x(x-4)+5(4-x)=0$.`, ['6,5', '6.5'],
  R`Phương trình tương đương $(x-4)(2x-5)=0$, nên $x=4$ hoặc $x=2{,}5$. Tổng bằng $6{,}5$.`,
  { verify: '(()=>{let s=0;for(let i=-200;i<=200;i++){const x=i/10;if(Math.abs(2*x*(x-4)+5*(4-x))<1e-9)s+=x}return Math.round(s*10)/10})()' }), 'TH', 'Giải phương trình tích có đổi dấu', 'Phương trình quy về phương trình bậc nhất'));

T2.push(nhan(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}\dfrac{3}{x-2}+\dfrac{2}{y+1}=4\\[4pt]\dfrac{1}{x-2}-\dfrac{4}{y+1}=-1\end{cases}$. Tính $x+y$.`, ['4'],
  R`Đặt $u=\dfrac{1}{x-2}$, $v=\dfrac{1}{y+1}$: $\begin{cases}3u+2v=4\\u-4v=-1\end{cases}$ được $u=1$, $v=\dfrac12$. Suy ra $x=3$, $y=1$ nên $x+y=4$.`,
  { verify: '(()=>{const D=3*(-4)-2*1,u=(4*(-4)-2*(-1))/D,v=(3*(-1)-4*1)/D;return 2+1/u+(1/v-1)})()' }), 'VD', 'Giải hệ phương trình bằng cách đặt ẩn phụ', 'Hệ hai phương trình bậc nhất hai ẩn'));

T2.push(nhan(sa(R`Một doanh nghiệp làm hộp quà có tổng chi phí sản xuất và vận hành là $150$ triệu đồng mỗi tháng, mỗi hộp bán với giá $25\,000$ đồng. Trung bình mỗi tháng doanh nghiệp phải bán ít nhất bao nhiêu hộp để sau $4$ tháng thu được lợi nhuận không dưới $420$ triệu đồng?`, ['10200'],
  R`Gọi $n$ là số hộp bán mỗi tháng. Ta có $4(25\,000n-150\,000\,000)\ge420\,000\,000\Leftrightarrow25\,000n\ge255\,000\,000\Leftrightarrow n\ge10\,200$.`,
  { verify: '(()=>{for(let n=0;n<1e6;n++)if(4*(25000*n-150e6)>=420e6)return n})()' }), 'VD', 'Giải bài toán lợi nhuận bằng bất phương trình', 'Bất phương trình bậc nhất một ẩn', { thuc_te: true }));

T2.push(nhan(sa(R`Cho $A=\dfrac{4\sqrt x}{\sqrt x+3}$ và $B=\dfrac{x+9}{x-9}-\dfrac{3}{\sqrt x-3}$ với $x\ge0$, $x\neq9$. Tìm số nguyên $x$ lớn nhất thỏa mãn $A-B<2$.`, ['35'],
  R`$B=\dfrac{x+9-3(\sqrt x+3)}{x-9}=\dfrac{\sqrt x}{\sqrt x+3}$ nên $A-B=\dfrac{3\sqrt x}{\sqrt x+3}<2\Leftrightarrow\sqrt x<6\Leftrightarrow x<36$. Số nguyên lớn nhất là $35$.`,
  { verify: '(()=>{let m;for(let x=0;x<=1000;x++){if(x===9)continue;const s=Math.sqrt(x);if(4*s/(s+3)-((x+9)/(x-9)-3/(s-3))<2-1e-9)m=x}return m})()' }), 'VD', 'Rút gọn rồi giải bất phương trình chứa căn', 'Rút gọn biểu thức chứa căn thức bậc hai'));

T2.push(nhan(sa(R`Một thiết bị bay ở điểm $D$, cách mặt đất $DH=120$ m, nhìn thấy hai vật $A$, $B$ trên mặt đất (cùng một phía so với $H$, ba điểm $H$, $B$, $A$ thẳng hàng) với góc hạ lần lượt là $35^\circ$ và $50^\circ$ (hình bên). Tính khoảng cách $AB$ (đơn vị: mét, làm tròn đến hàng đơn vị).`, ['71'],
  R`Góc hạ bằng góc nâng so le trong: $\widehat{DAH}=35^\circ$, $\widehat{DBH}=50^\circ$. $AH=\dfrac{120}{\tan35^\circ}\approx171{,}38$; $BH=\dfrac{120}{\tan50^\circ}\approx100{,}69$. Vậy $AB\approx71$ (m).`,
  { verify: 'Math.round(120/Math.tan(35*Math.PI/180)-120/Math.tan(50*Math.PI/180))', ...img('kha', 21) }), 'VD', 'Tính khoảng cách qua hai góc hạ', 'Hệ thức giữa cạnh và góc trong tam giác vuông', { thuc_te: true, bam_may: true }));

T2.push(nhan(sa(R`Một vòi phun đặt tại $O$ quay được góc $150^\circ$, tưới xa nhất $12$ m; phần cỏ cách $O$ dưới $2$ m không được tưới (hình bên). Mỗi mét vuông cỏ được tưới cần $6$ lít nước mỗi ngày, máy bơm cấp $40$ lít mỗi phút. Mỗi ngày phải chạy máy bơm ít nhất bao nhiêu phút (là số nguyên) để đủ nước? Lấy $\pi\approx3{,}14$.`, ['28'],
  R`Diện tích được tưới: $S=\dfrac{150}{360}\cdot3{,}14\cdot(12^2-2^2)\approx183{,}17$ (m²). Lượng nước: khoảng $1099$ lít. Thời gian $\approx1099:40\approx27{,}5$ phút, nên phải chạy ít nhất $28$ phút.`,
  { verify: 'Math.ceil(150/360*3.14*(144-4)*6/40)', ...img('kha', 22) }), 'VD', 'Bài toán thực tế về diện tích một phần hình vành khuyên', 'Diện tích hình quạt tròn và hình vành khuyên', { thuc_te: true, bam_may: true }));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
T3.push(nhan(mc(R`Cho hệ phương trình $\begin{cases}x+2y=m+3\\2x-3y=m\end{cases}$. Giá trị của $m$ để hệ có nghiệm $(x;y)$ thỏa mãn $x+y=3$ là`,
  R`$1$`, [R`$-1$`, R`$6$`, R`$3$`], 2,
  R`Giải hệ được $x=\dfrac{5m+9}{7}$, $y=\dfrac{m+6}{7}$. Khi đó $x+y=\dfrac{6m+15}{7}=3\Leftrightarrow m=1$.`,
  { verify: '(()=>{for(let m=-20;m<=20;m++){const x=((m+3)*(-3)-2*m)/(-7),y=(m-2*(m+3))/(-7);if(Math.abs(x+y-3)<1e-9)return m}})()' }), 'VD', 'Tìm tham số để nghiệm của hệ thỏa mãn điều kiện', 'Hệ hai phương trình bậc nhất hai ẩn'));

T3.push(nhan(mc(R`Phương trình $(x^2+3x)^2-4(x+3)^2=0$ có bao nhiêu nghiệm phân biệt?`,
  R`$3$`, [R`$4$`, R`$2$`, R`$1$`], 0,
  R`Phương trình tương đương $(x+3)^2(x^2-4)=0$ nên $x\in\{-3;-2;2\}$: có $3$ nghiệm phân biệt.`,
  { verify: '(()=>{let c=0;for(let x=-50;x<=50;x++)if((x*x+3*x)**2-4*(x+3)**2===0)c++;return c})()' }), 'VD', 'Đưa phương trình bậc cao về phương trình tích', 'Phương trình quy về phương trình bậc nhất'));

T3.push(nhan(mc(R`Có bao nhiêu số nguyên $x$ thỏa mãn đồng thời $(x-1)^2<x(x-4)+9$ và $\dfrac{2x-1}{3}\ge\dfrac x2-1$?`,
  R`$8$`, [R`$7$`, R`$9$`, R`$6$`], 1,
  R`Bất phương trình thứ nhất cho $x<4$; bất phương trình thứ hai cho $x\ge-4$. Các số nguyên từ $-4$ đến $3$: có $8$ số.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)if((x-1)**2<x*(x-4)+9&&(2*x-1)/3>=x/2-1-1e-12)c++;return c})()' }), 'VD', 'Đếm nghiệm nguyên chung của hai bất phương trình', 'Bất phương trình bậc nhất một ẩn'));

T3.push(nhan(mc(R`Với mọi số thực $a$, $b$, $c$, bất đẳng thức nào sau đây luôn đúng?`,
  R`$(a+b+c)^2\le3(a^2+b^2+c^2)$`, [R`$(a+b+c)^2\ge3(a^2+b^2+c^2)$`, R`$a^2+b^2+c^2\le ab+bc+ca$`, R`$(a+b+c)^2\le3(ab+bc+ca)$`], 3,
  R`$3(a^2+b^2+c^2)-(a+b+c)^2=(a-b)^2+(b-c)^2+(c-a)^2\ge0$. Ba khẳng định còn lại sai khi $a=1$, $b=2$, $c=3$.`), 'VD', 'Nhận biết bất đẳng thức đúng với ba số', 'Bất đẳng thức'));
chk(36 <= 42 && !(36 >= 42) && !(14 <= 11) && !(36 <= 33), 'gioi4');

T3.push(nhan(mc(R`Giá trị lớn nhất của biểu thức $A=\sqrt{x-1}+\sqrt{9-x}$ với $1\le x\le9$ là`,
  R`$4$`, [R`$2\sqrt2$`, R`$8$`, R`$16$`], 0,
  R`$A^2=8+2\sqrt{(x-1)(9-x)}\le8+(x-1)+(9-x)=16$ nên $A\le4$, dấu bằng khi $x=5$. Số $2\sqrt2$ là giá trị nhỏ nhất.`,
  { verify: '(()=>{let m=0;for(let i=100;i<=900;i++){const x=i/100;m=Math.max(m,Math.sqrt(x-1)+Math.sqrt(9-x))}return Math.round(m*1e9)/1e9})()' }), 'VD', 'Tìm giá trị lớn nhất của tổng hai căn thức', 'Bất đẳng thức và căn bậc hai'));

T3.push(nhan(mc(R`Cho hai số dương $x$, $y$ thỏa mãn $x+y=2$. Giá trị nhỏ nhất của biểu thức $P=\dfrac{5}{x^2+y^2}+\dfrac{3}{xy}$ là`,
  R`$\dfrac{11}{2}$`, [R`$\dfrac{9}{2}$`, R`$8$`, R`$\dfrac{13}{2}$`], 2,
  R`Viết $P=5\left(\dfrac{1}{x^2+y^2}+\dfrac{1}{2xy}\right)+\dfrac{1}{2xy}$. Ta có $\dfrac{1}{x^2+y^2}+\dfrac{1}{2xy}\ge\dfrac{4}{(x+y)^2}=1$ và $xy\le1$ nên $P\ge5+\dfrac12=\dfrac{11}{2}$. Dấu bằng khi $x=y=1$.`), 'VDC', 'Tìm giá trị nhỏ nhất của biểu thức hai biến có điều kiện', 'Bất đẳng thức'));
{ let m = 1e9; for (let i = 1; i < 20000; i++) { const x = i / 10000, y = 2 - x; m = Math.min(m, 5 / (x * x + y * y) + 3 / (x * y)); } chk(near(m, 5.5), 'gioi6'); }

T3.push(nhan(mc(R`Giá trị lớn nhất của biểu thức $A=\dfrac{\sqrt x}{x-\sqrt x+4}$ với $x\ge0$ là`,
  R`$\dfrac13$`, [R`$\dfrac14$`, R`$\dfrac15$`, R`$\dfrac23$`], 3,
  R`Với $x=0$ thì $A=0$. Với $x>0$: $A=\dfrac{1}{\sqrt x+\dfrac{4}{\sqrt x}-1}\le\dfrac{1}{4-1}=\dfrac13$, dấu bằng khi $x=4$.`), 'VD', 'Tìm giá trị lớn nhất của phân thức chứa căn', 'Bất đẳng thức và căn bậc hai'));
{ let m = 0; for (let i = 0; i <= 100000; i++) { const x = i / 1000; m = Math.max(m, Math.sqrt(x) / (x - Math.sqrt(x) + 4)); } chk(near(m, 1 / 3), 'gioi7'); }

T3.push(nhan(mc(R`Rút gọn biểu thức $\sqrt{9-4\sqrt5}+\sqrt{14+6\sqrt5}$ ta được`,
  R`$1+2\sqrt5$`, [R`$5$`, R`$2\sqrt5-1$`, R`$5+2\sqrt5$`], 1,
  R`$\sqrt{9-4\sqrt5}=\sqrt{(\sqrt5-2)^2}=\sqrt5-2$; $\sqrt{14+6\sqrt5}=\sqrt{(3+\sqrt5)^2}=3+\sqrt5$. Tổng bằng $1+2\sqrt5$. Số $5$ là do viết nhầm $\sqrt{(\sqrt5-2)^2}=2-\sqrt5$.`), 'VD', 'Rút gọn căn bậc hai của biểu thức dạng bình phương', 'Căn thức bậc hai và hằng đẳng thức'));
chk(near(Math.sqrt(9 - 4 * Math.sqrt(5)) + Math.sqrt(14 + 6 * Math.sqrt(5)), 1 + 2 * Math.sqrt(5)), 'gioi8');

T3.push(nhan(mc(R`Có bao nhiêu số nguyên $x\ge0$ để biểu thức $M=\dfrac{6}{\sqrt x+1}$ nhận giá trị nguyên?`,
  R`$4$`, [R`$3$`, R`$2$`, R`$5$`], 2,
  R`Nếu $\sqrt x$ vô tỉ thì $M$ không nguyên. Vậy $\sqrt x+1$ là ước dương của $6$: $\sqrt x+1\in\{1;2;3;6\}$, được $x\in\{0;1;4;25\}$: có $4$ số.`,
  { verify: '(()=>{let c=0;for(let x=0;x<=10000;x++){const m=6/(Math.sqrt(x)+1);if(Math.abs(m-Math.round(m))<1e-9)c++}return c})()' }), 'VD', 'Tìm giá trị nguyên của biến để biểu thức nguyên', 'Căn bậc hai'));

T3.push(nhan(mc(R`Cho tam giác nhọn $ABC$ có $AB=8$ cm, $AC=5$ cm, $\widehat A=60^\circ$ (hình bên). Độ dài cạnh $BC$ bằng`,
  R`$7$ cm`, [R`$\sqrt{89}$ cm`, R`$\sqrt{129}$ cm`, R`$6$ cm`], 1,
  R`Kẻ đường cao $CH$: $AH=5\cos60^\circ=2{,}5$, $CH=\dfrac{5\sqrt3}{2}$, $BH=5{,}5$. $BC=\sqrt{CH^2+BH^2}=\sqrt{18{,}75+30{,}25}=7$ (cm).`,
  { verify: 'Math.round(Math.hypot(8-5*Math.cos(Math.PI/3),5*Math.sin(Math.PI/3))*1e9)/1e9', ...img('gioi', 10) }), 'VD', 'Tính cạnh tam giác thường bằng cách kẻ đường cao', 'Hệ thức giữa cạnh và góc trong tam giác vuông'));

T3.push(nhan(mc(R`Cho tam giác $ABC$ có $AB=6$ cm, $AC=10$ cm, $\widehat A=45^\circ$ (hình bên). Diện tích tam giác $ABC$ bằng`,
  R`$15\sqrt2$ cm²`, [R`$30\sqrt2$ cm²`, R`$30$ cm²`, R`$15\sqrt3$ cm²`], 0,
  R`Đường cao hạ từ $B$ xuống $AC$ là $AB\sin45^\circ=3\sqrt2$. $S=\dfrac12\cdot10\cdot3\sqrt2=15\sqrt2$ (cm²).`, img('gioi', 11)), 'TH', 'Tính diện tích tam giác khi biết hai cạnh và góc xen giữa', 'Hệ thức giữa cạnh và góc trong tam giác vuông'));
chk(near(0.5 * 6 * 10 * Math.sin(Math.PI / 4), 15 * Math.SQRT2), 'gioi11');

T3.push(nhan(mc(R`Từ điểm $M$ nằm ngoài đường tròn $(O;4\text{ cm})$ kẻ các tiếp tuyến $MA$, $MB$ ($A$, $B$ là các tiếp điểm) sao cho $\widehat{AMB}=90^\circ$ (hình bên). Diện tích phần giới hạn bởi $MA$, $MB$ và cung nhỏ $AB$ (phần tô màu) bằng`,
  R`$(16-4\pi)$ cm²`, [R`$(16-8\pi)$ cm²`, R`$(4\pi-8)$ cm²`, R`$(32-4\pi)$ cm²`], 3,
  R`$OAMB$ là hình vuông cạnh $4$ cm, diện tích $16$. Hình quạt $OAB$ góc $90^\circ$ có diện tích $4\pi$. Phần tô màu: $16-4\pi$ (cm²). Số $4\pi-8$ là diện tích hình viên phân.`, img('gioi', 12)), 'VD', 'Tính diện tích hình giới hạn bởi hai tiếp tuyến và cung tròn', 'Tiếp tuyến và diện tích hình quạt tròn'));
chk(16 - 4 * Math.PI > 0, 'gioi12');

T3.push(nhan(tf(R`Một ô tô dự định đi từ $A$ đến $B$ với tốc độ không đổi. Nếu tăng tốc độ thêm $10$ km/h thì đến sớm hơn dự định $1$ giờ; nếu giảm tốc độ $10$ km/h thì đến muộn hơn dự định $1$ giờ $30$ phút. Gọi $x$ (km/h) là tốc độ dự định, $y$ (giờ) là thời gian dự định.`,
  [R`Quãng đường $AB$ dài $xy$ (km).`, R`Từ giả thiết tăng tốc độ ta có phương trình $-x+10y=10$.`, R`Từ giả thiết giảm tốc độ ta có phương trình $3x+20y=30$.`, R`Quãng đường $AB$ dài $300$ km.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: $(x+10)(y-1)=xy$. c) Sai: $(x-10)\left(y+\dfrac32\right)=xy\Leftrightarrow3x-20y=30$. d) Đúng: giải hệ được $x=50$, $y=6$ nên $AB=300$ km.`,
  { verify: '(()=>{for(let x=11;x<200;x++)for(let y=2;y<50;y++)if((x+10)*(y-1)===x*y&&(x-10)*(y+1.5)===x*y)return [true,-x+10*y===10,3*x+20*y===30,x*y===300]})()' }),
  'VD', 'Lập hệ phương trình bài toán chuyển động', 'Giải bài toán bằng cách lập hệ phương trình', { thuc_te: true }));

T3.push(nhan(tf(R`Cho biểu thức $B=\dfrac{2\sqrt x}{\sqrt x+3}+\dfrac{\sqrt x}{\sqrt x-3}-\dfrac{3x-7\sqrt x+12}{x-9}$ với $x\ge0$, $x\neq9$. Đặt $P=\dfrac{x+7}{4}\cdot B$.`,
  [R`Khi $x=4$ thì $B=\dfrac47$.`, R`$B=\dfrac{4}{\sqrt x+3}$.`, R`Giá trị nhỏ nhất của $P$ bằng $2$.`, R`Có đúng hai giá trị nguyên của $x$ để $B$ nhận giá trị nguyên.`],
  [false, true, true, false],
  R`Tử sau khi quy đồng: $2x-6\sqrt x+x+3\sqrt x-3x+7\sqrt x-12=4(\sqrt x-3)$ nên $B=\dfrac{4}{\sqrt x+3}$: b) Đúng, a) Sai vì $B=\dfrac45$ khi $x=4$. c) Đúng: đặt $t=\sqrt x+3$, $P=t+\dfrac{16}{t}-6\ge2$, dấu bằng khi $x=1$. d) Sai: $0<B\le\dfrac43$ nên $B$ nguyên chỉ khi $B=1$, tức $x=1$.`,
  { verify: '(()=>{const B=x=>{const s=Math.sqrt(x);return 2*s/(s+3)+s/(s-3)-(3*x-7*s+12)/(x-9)},P=x=>(x+7)/4*B(x);let m=1e9,c=0;for(let i=0;i<=20000;i++){if(i===900)continue;m=Math.min(m,P(i/100))}for(let x=0;x<=5000;x++){if(x===9)continue;const b=B(x);if(Math.abs(b-Math.round(b))<1e-9)c++}return [Math.abs(B(4)-4/7)<1e-9,[0,1,4,16,100].every(x=>Math.abs(B(x)-4/(Math.sqrt(x)+3))<1e-9),Math.abs(m-2)<1e-9,c===2]})()' }),
  'VDC', 'Rút gọn biểu thức, tìm giá trị nhỏ nhất và giá trị nguyên', 'Rút gọn biểu thức chứa căn thức bậc hai'));

T3.push(nhan(tf(R`Cho tam giác $ABC$ có $\widehat B=45^\circ$, $\widehat C=30^\circ$, $BC=10$ cm và đường cao $AH$ (hình bên).`,
  [R`$BH=AH$.`, R`$CH=\sqrt3\cdot AH$.`, R`$AH=5(\sqrt3-1)$ cm.`, R`Diện tích tam giác $ABC$ bằng $50(\sqrt3-1)$ cm².`],
  [true, true, true, false],
  R`a) Đúng: $BH=AH\cot45^\circ=AH$. b) Đúng: $CH=AH\cot30^\circ=\sqrt3 AH$. c) Đúng: $AH(1+\sqrt3)=10$ nên $AH=\dfrac{10}{\sqrt3+1}=5(\sqrt3-1)$. d) Sai: $S=\dfrac12\cdot10\cdot AH=25(\sqrt3-1)$ cm².`,
  { verify: '(()=>{const tb=Math.tan(Math.PI/4),tc=Math.tan(Math.PI/6),h=10/(1/tb+1/tc);return [Math.abs(h/tb-h)<1e-9,Math.abs(h/tc-Math.sqrt(3)*h)<1e-9,Math.abs(h-5*(Math.sqrt(3)-1))<1e-9,Math.abs(5*h-50*(Math.sqrt(3)-1))<1e-9]})()', ...img('gioi', 15) }),
  'VD', 'Giải tam giác có hai góc cho trước bằng đường cao', 'Hệ thức giữa cạnh và góc trong tam giác vuông'));

T3.push(nhan(tf(R`Từ điểm $A$ với $OA=6$ cm kẻ các tiếp tuyến $AM$, $AN$ đến đường tròn $(O;3\text{ cm})$ ($M$, $N$ là các tiếp điểm); $H$ là giao điểm của $OA$ và $MN$. Tiếp tuyến tại điểm $B$ thuộc cung nhỏ $MN$ cắt $AM$, $AN$ lần lượt tại $E$, $F$ (hình bên).`,
  [R`Bốn điểm $A$, $M$, $O$, $N$ cùng thuộc một đường tròn.`, R`$MN=3$ cm.`, R`Chu vi tam giác $AEF$ bằng $6\sqrt3$ cm.`, R`$AH\cdot AO=27$.`],
  [true, false, true, true],
  R`a) Đúng: cùng thuộc đường tròn đường kính $OA$. b) Sai: $\widehat{MON}=120^\circ$ nên $MN=2\cdot3\sin60^\circ=3\sqrt3$ cm. c) Đúng: $EB=EM$, $FB=FN$ nên chu vi bằng $AM+AN=2\cdot3\sqrt3$. d) Đúng: $AH\cdot AO=AM^2=6^2-3^2=27$.`,
  { verify: '(()=>{const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),O=[0,0],A=[6,0],M=[1.5,1.5*Math.sqrt(3)],N=[1.5,-M[1]],H=[1.5,0];const cut=(t)=>{const p=20*Math.PI/180,m=(p+t)/2,r=3/Math.cos((t-p)/2);return [r*Math.cos(m),r*Math.sin(m)]},E=cut(Math.PI/3),F=cut(-Math.PI/3);return [[A,M,O,N].every(P=>Math.abs(d(P,[3,0])-3)<1e-9),Math.abs(d(M,N)-3)<1e-9,Math.abs(d(A,E)+d(E,F)+d(F,A)-6*Math.sqrt(3))<1e-9,Math.abs(d(A,H)*d(A,O)-27)<1e-9]})()', ...img('gioi', 16) }),
  'VDC', 'Tính chất hai tiếp tuyến cắt nhau, chu vi tam giác', 'Tiếp tuyến của đường tròn'));

T3.push(nhan(sa(R`Trong các số nguyên $x$ thỏa mãn $-5\le x\le5$, có bao nhiêu số là nghiệm của phương trình $\dfrac{x+1}{x-2}+\dfrac{x-1}{x+2}=\dfrac{2(x^2+2)}{x^2-4}$?`, ['9'],
  R`Điều kiện $x\neq\pm2$. Khử mẫu: $(x+1)(x+2)+(x-1)(x-2)=2x^2+4$, đây là đẳng thức luôn đúng. Vậy mọi $x\neq\pm2$ đều là nghiệm; trong $11$ số nguyên từ $-5$ đến $5$ còn lại $9$ số.`,
  { verify: '(()=>{let c=0;for(let x=-5;x<=5;x++){if(x*x===4)continue;if(Math.abs((x+1)/(x-2)+(x-1)/(x+2)-2*(x*x+2)/(x*x-4))<1e-9)c++}return c})()' }), 'VD', 'Giải phương trình chứa ẩn ở mẫu có vô số nghiệm', 'Phương trình chứa ẩn ở mẫu'));

T3.push(nhan(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}2\sqrt{x-1}+\sqrt{y+2}=7\\3\sqrt{x-1}-\sqrt{y+2}=3\end{cases}$. Tính $x+y$.`, ['12'],
  R`Đặt $u=\sqrt{x-1}\ge0$, $v=\sqrt{y+2}\ge0$: $\begin{cases}2u+v=7\\3u-v=3\end{cases}$ được $u=2$, $v=3$. Suy ra $x=5$, $y=7$ nên $x+y=12$.`,
  { verify: '(()=>{const u=(7+3)/5,v=7-2*u;return (u*u+1)+(v*v-2)})()' }), 'VD', 'Giải hệ phương trình chứa căn bằng ẩn phụ', 'Hệ hai phương trình bậc nhất hai ẩn'));

T3.push(nhan(sa(R`Giả sử giá điện sinh hoạt được tính lũy tiến: $50$ kWh đầu giá $1\,900$ đồng/kWh; từ kWh $51$ đến $100$ giá $2\,000$ đồng/kWh; từ kWh $101$ đến $200$ giá $2\,400$ đồng/kWh; từ kWh $201$ đến $300$ giá $3\,000$ đồng/kWh (chưa tính thuế). Một gia đình muốn tiền điện trong tháng không quá $600\,000$ đồng thì được dùng nhiều nhất bao nhiêu kWh?`, ['255'],
  R`$200$ kWh đầu hết $95\,000+100\,000+240\,000=435\,000$ đồng. Gọi $n$ là số kWh dùng thêm: $3\,000n\le600\,000-435\,000\Leftrightarrow n\le55$. Vậy nhiều nhất $255$ kWh.`,
  { verify: '(()=>{const gia=k=>k<=50?1900:k<=100?2000:k<=200?2400:3000;let t=0,k=0;while(t+gia(k+1)<=600000){k++;t+=gia(k)}return k})()' }), 'VD', 'Tính tiền lũy tiến và lập bất phương trình', 'Bất phương trình bậc nhất một ẩn', { thuc_te: true }));

T3.push(nhan(sa(R`Người ta làm một chiếc hộp KHÔNG nắp dạng hình hộp chữ nhật cao $20$ cm, hai kích thước đáy là $a$, $b$ (cm) như hình bên. Tổng diện tích bìa dùng làm đáy và bốn mặt bên không quá $33$ dm². Thể tích lớn nhất của hộp bằng bao nhiêu đề-xi-mét khối (coi mép dán không đáng kể)?`, ['18'],
  R`Ta có $ab+40(a+b)\le3300$. Vì $a+b\ge2\sqrt{ab}$, đặt $t=\sqrt{ab}$ thì $t^2+80t\le3300\Leftrightarrow(t-30)(t+110)\le0$ nên $t\le30$. Vậy $V=20ab\le18\,000$ cm³ $=18$ dm³, đạt khi $a=b=30$.`,
  { verify: '(()=>{let m=0;for(let i=1;i<=1500;i++){const a=i/10,b=(3300-40*a)/(a+40);if(b>0)m=Math.max(m,20*a*b/1000)}return Math.round(m*1000)/1000})()', ...img('gioi', 20) }), 'VDC', 'Bài toán tối ưu thể tích với diện tích cho trước', 'Bất đẳng thức', { thuc_te: true }));

T3.push(nhan(sa(R`Một xưởng cần làm $1800$ sản phẩm, mỗi công nhân mỗi ngày làm được $10$ sản phẩm. Mỗi công nhân tham gia được thưởng $5$ triệu đồng khi xong đơn hàng; tiền thuê nhà xưởng là $4$ triệu đồng mỗi ngày. Tổng tiền thưởng và tiền thuê xưởng nhỏ nhất là bao nhiêu triệu đồng?`, ['120'],
  R`Gọi số công nhân là $n$, số ngày là $d$ thì $nd\ge180$. Chi phí $C=5n+4d\ge2\sqrt{20nd}\ge2\sqrt{3600}=120$. Dấu bằng khi $n=12$, $d=15$.`,
  { verify: '(()=>{let m=1e9;for(let n=1;n<=500;n++)for(let d=1;d<=500;d++)if(10*n*d>=1800)m=Math.min(m,5*n+4*d);return m})()' }), 'VDC', 'Tìm chi phí nhỏ nhất bằng bất đẳng thức', 'Bất đẳng thức', { thuc_te: true }));

T3.push(nhan(sa(R`Cần gạt nước của một ô tô quay quanh trục $O$ một góc $120^\circ$. Đoạn từ $O$ đến đầu trong của lưỡi gạt dài $15$ cm, lưỡi gạt cao su dài $40$ cm (hình bên). Tính diện tích phần kính được lưỡi gạt quét (đơn vị: cm², lấy $\pi\approx3{,}14$, làm tròn đến hàng đơn vị).`, ['2931'],
  R`Phần được quét là một phần hình vành khuyên bán kính trong $15$ cm, bán kính ngoài $15+40=55$ cm: $S=\dfrac{120}{360}\cdot3{,}14\cdot(55^2-15^2)\approx2931$ (cm²).`,
  { verify: 'Math.round(120/360*3.14*(55*55-15*15))', ...img('gioi', 22) }), 'VD', 'Tính diện tích phần hình vành khuyên bị quét', 'Diện tích hình quạt tròn và hình vành khuyên', { thuc_te: true, bam_may: true }));

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): hệ phương trình, phương trình, bất đẳng thức, bất phương trình, căn bậc hai, hệ thức lượng, đường tròn.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: giải hệ, phương trình, bất phương trình, biểu thức chứa căn, bài toán thực tế, tiếp tuyến và diện tích hình quạt, vành khuyên.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: tham số, giá trị lớn nhất và nhỏ nhất, biểu thức chứa căn, hệ thức lượng, tiếp tuyến, bài toán tối ưu thực tế.',
  },
});
