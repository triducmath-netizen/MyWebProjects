// Sinh bộ 3 đề Ôn tập học kì I thứ hai — Toán 7 (Đề 4, 5, 6), theo đề cương HK1 THCS Nguyễn Trường Tộ (Hà Nội) 2026–2027:
// số hữu tỉ, số thực (thập phân vô hạn tuần hoàn, làm tròn, căn bậc hai, giá trị tuyệt đối), dữ liệu và biểu đồ (hết Biểu đồ đoạn thẳng),
// góc và đường thẳng song song, tam giác bằng nhau, tam giác cân (hết bài Tam giác cân). Cấu trúc 12–4–6, 90 phút.
//   node de-thi/toan-7/sinh-de/on-tap-hk1-02.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
import { R, V, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { text, line, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIG = 'hinh/on-tap-hk1-02';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const rad = (d) => (d * Math.PI) / 180;
const COLORS = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#edc948', '#b07aa1'];
const RED = '#c0392b';
const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], mul = (k, p) => [k * p[0], k * p[1]];
const lerp = (p, q, t) => add(p, mul(t, sub(q, p)));
const ang = (P, Q) => Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]); // góc của tia PQ (chiều toán học, rad)
const foot = (P, A, B) => { const d = sub(B, A), t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return add(A, mul(t, d)); };
const T = (p, s, dx = 0, dy = 0) => text(p[0] + dx, p[1] + dy, s);
const seg = (p, q, o) => line(p[0], p[1], q[0], q[1], o);
// Cung đánh dấu góc tại P giữa hai tia PQ1, PQ2 (góc nhỏ hơn 180°), nhãn đặt trên tia phân giác.
function arc(P, Q1, Q2, r, label, lr = r + 18, o = {}) {
  let a1 = ang(P, Q1), a2 = ang(P, Q2);
  let d = a2 - a1; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
  const s = [P[0] + r * Math.cos(a1), P[1] - r * Math.sin(a1)], e = [P[0] + r * Math.cos(a1 + d), P[1] - r * Math.sin(a1 + d)];
  let out = `<path d="M ${s[0].toFixed(1)} ${s[1].toFixed(1)} A ${r} ${r} 0 0 ${d > 0 ? 0 : 1} ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${o.color || RED}" stroke-width="1.5"/>`;
  if (label) { const m = a1 + d / 2; out += text(P[0] + lr * Math.cos(m), P[1] - lr * Math.sin(m), label, { it: false, size: 15, fill: o.color || RED }); }
  return out;
}
// Kí hiệu góc vuông tại P giữa hai tia PQ1, PQ2.
function right(P, Q1, Q2, s = 11) {
  const u = (Q) => { const d = sub(Q, P), L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
  const a = add(P, mul(s, u(Q1))), b = add(P, mul(s, u(Q2))), c = add(a, mul(s, u(Q2)));
  return `<polyline points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}" fill="none" stroke="#000" stroke-width="1.2"/>`;
}
// Vạch đánh dấu đoạn thẳng bằng nhau.
function tick(p, q, n = 1) {
  const m = lerp(p, q, 0.5), d = sub(q, p), L = Math.hypot(...d), u = [d[0] / L, d[1] / L], nr = [-u[1], u[0]];
  let s = '';
  for (let k = 0; k < n; k++) { const c = add(m, mul((k - (n - 1) / 2) * 5, u)); s += line(c[0] - nr[0] * 6, c[1] - nr[1] * 6, c[0] + nr[0] * 6, c[1] + nr[1] * 6, { w: 1.4 }); }
  return s;
}
function pie(title, items) {
  const c = [150, 175], r = 110;
  let b = text(250, 22, title, { it: false, size: 16, bold: true }), a = 90;
  items.forEach(([name, shown, val], i) => {
    const a2 = a - val * 3.6, p = (t) => [c[0] + r * Math.cos(rad(t)), c[1] - r * Math.sin(rad(t))];
    const [x1, y1] = p(a), [x2, y2] = p(a2), large = val > 50 ? 1 : 0;
    b += `<path d="M ${c[0]} ${c[1]} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${COLORS[i]}" stroke="#fff" stroke-width="2"/>`;
    const m = (a + a2) / 2, q = [c[0] + r * 0.62 * Math.cos(rad(m)), c[1] - r * 0.62 * Math.sin(rad(m))];
    b += text(q[0], q[1], shown, { it: false, size: 15, fill: '#fff', bold: true });
    b += `<rect x="300" y="${80 + i * 30}" width="16" height="16" fill="${COLORS[i]}"/>` + text(324, 88 + i * 30, name, { it: false, size: 15, anchor: 'start' });
    a = a2;
  });
  return wrap(520, 300, b);
}
function lineChart(title, cats, vals, { yMax, yStep, unit, xName, suf = '' }) {
  const x0 = 70, y0 = 260, w = 420, h = 200, X = (i) => x0 + 30 + (i * (w - 60)) / (cats.length - 1), Y = (v) => y0 - (v / yMax) * h;
  let b = text(280, 20, title, { it: false, size: 16, bold: true });
  for (let v = 0; v <= yMax; v += yStep) b += line(x0, Y(v), x0 + w, Y(v), { w: 0.6, color: '#ccc' }) + text(x0 - 8, Y(v), String(v) + suf, { it: false, size: 13, anchor: 'end' });
  b += line(x0, y0, x0 + w + 10, y0, { w: 1.4 }) + line(x0, y0, x0, Y(yMax) - 10, { w: 1.4 }) + text(x0 + 4, Y(yMax) - 22, unit, { it: false, size: 13, anchor: 'start' }) + text(x0 + w + 10, y0 + 30, xName, { it: false, size: 13, anchor: 'end' });
  let path = '';
  cats.forEach((cname, i) => { b += text(X(i), y0 + 16, cname, { it: false, size: 13 }); path += `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(vals[i]).toFixed(1)} `; });
  b += `<path d="${path}" fill="none" stroke="#e8711a" stroke-width="2.5"/>`;
  vals.forEach((v, i) => { b += dot(X(i), Y(v), { r: 4, color: '#e8711a' }) + text(X(i), Y(v) - 14, String(v) + suf, { it: false, size: 13 }); });
  return wrap(540, 300, b);
}

// ---------------- HÌNH ----------------
const H = {};
H['tb-cau-08'] = pie('Phương tiện đến trường của học sinh khối 7', [['Xe đạp', '45%', 45], ['Bố mẹ đưa đón', '25%', 25], ['Đi bộ', '20%', 20], ['Xe buýt', '10%', 10]]);
H['tb-cau-15'] = lineChart('Tỉ lệ học sinh lớp 7 có điện thoại thông minh', ['2021', '2022', '2023', '2024', '2025'], [20, 24, 30, 40, 46], { yMax: 50, yStep: 10, unit: 'Tỉ lệ', xName: 'Năm', suf: '%' });
{ // tam giác ABC vuông tại A, B = 35°, góc ngoài x tại C
  const B = [40, 230], C = [340, 230], A = add(B, mul(300 * Math.cos(rad(35)), [Math.cos(rad(35)), -Math.sin(rad(35))])), D = [440, 230];
  let s = seg(A, B) + seg(A, C) + seg(B, D) + right(A, B, C) + arc(B, C, A, 34, '35°', 54) + arc(C, D, A, 26, 'x', 44);
  s += T(A, 'A', 0, -16) + T(B, 'B', -14, 6) + T(C, 'C', -4, 18);
  H['tb-cau-21'] = wrap(470, 260, s, 0, 40);
}
{ // tam giác ABC có B = C = 65°, Ay là tia đối của tia AB, Ax // BC
  const B = [60, 300], C = [260, 300], A = [160, 300 - 100 * Math.tan(rad(65))], Y = lerp(B, A, 1.42), X = [380, A[1]];
  let s = seg(B, C) + seg(A, C) + seg(B, Y) + seg(A, X);
  s += arc(B, C, A, 30, '65°', 50) + arc(C, A, B, 30, '65°', 50) + arc(A, X, C, 22, '', 0, { color: '#1f5fa8' }) + arc(A, Y, X, 26, '', 0, { color: '#1f5fa8' });
  s += T(A, 'A', -18, -4) + T(B, 'B', -14, 8) + T(C, 'C', 14, 8) + T(Y, 'y', 10, -2) + T(X, 'x', 4, -14);
  H['kha-cau-10'] = wrap(420, 360, s, 0, -30);
}
H['kha-cau-12'] = pie('Tỉ lệ doanh thu các chi nhánh của công ty X', [['Chi nhánh A', '38%', 38], ['Chi nhánh B', '22%', 22], ['Chi nhánh C', '28%', 28], ['Chi nhánh D', '12%', 12]]);
{ // tam giác ABC, N thuộc AB, M thuộc AC, góc B = 55°, góc BNM = 125°, góc AMN = 60°
  const B = [40, 260], C = [380, 260], tb = Math.tan(rad(55)), tc = Math.tan(rad(60)), xa = (340 * tc) / (tb + tc), A = [40 + xa, 260 - xa * tb];
  const N = lerp(A, B, 0.42), M = lerp(A, C, 0.42);
  let s = seg(A, B) + seg(A, C) + seg(B, C) + seg(N, M);
  s += arc(B, C, A, 30, '55°', 50) + arc(N, B, M, 22, '125°', 46) + arc(M, A, N, 22, '60°', 42);
  s += T(A, 'A', 0, -16) + T(B, 'B', -14, 8) + T(C, 'C', 14, 8) + T(N, 'N', -16, -6) + T(M, 'M', 16, -6);
  H['kha-cau-21'] = wrap(420, 310, s, 0, -35);
}
{ // tam giác ABC vuông tại A; M, N thuộc BC với BM = BA, CN = CA
  const B = [40, 240], C = [390, 240], A = add(B, mul(210, [0.6, -0.8])), M = [250, 240], N = [110, 240];
  let s = seg(A, B) + seg(A, C) + seg(B, C) + seg(A, M, { color: '#1f5fa8' }) + seg(A, N, { color: '#1f5fa8' }) + right(A, B, C) + dot(...M) + dot(...N);
  s += T(A, 'A', 0, -16) + T(B, 'B', -14, 8) + T(C, 'C', 14, 8) + T(M, 'M', 0, 18) + T(N, 'N', 0, 18);
  H['gioi-cau-09'] = wrap(430, 230, s, 0, 40);
}
{ // EFGH: EH = FG, EG = FH
  const E = [40, 230], F = [340, 230], G = [260, 80], Hh = [120, 80];
  let s = seg(E, F) + seg(F, G) + seg(G, Hh) + seg(Hh, E) + seg(E, G) + seg(F, Hh);
  s += tick(E, Hh, 2) + tick(F, G, 2) + tick(E, lerp(E, G, 0.5), 1) + tick(F, lerp(F, Hh, 0.5), 1);
  s += T(E, 'E', -14, 8) + T(F, 'F', 14, 8) + T(G, 'G', 10, -12) + T(Hh, 'H', -10, -12);
  H['gioi-cau-10'] = wrap(380, 270, s, 0, 40);
}
{ // tam giác ABC cân tại A, AH ⊥ BC, HM ⊥ AB, HN ⊥ AC
  const Hh = [200, 280], w = 220 * Math.tan(rad(25)), B = [200 - w, 280], C = [200 + w, 280], A = [200, 60], M = foot(Hh, A, B), N = foot(Hh, A, C);
  let s = seg(A, B) + seg(A, C) + seg(B, C) + seg(A, Hh) + seg(Hh, M, { color: '#1f5fa8' }) + seg(Hh, N, { color: '#1f5fa8' });
  s += right(Hh, A, C) + right(M, A, Hh, 9) + right(N, A, Hh, 9) + tick(A, B, 1) + tick(A, C, 1);
  s += T(A, 'A', 0, -16) + T(B, 'B', -14, 8) + T(C, 'C', 14, 8) + T(Hh, 'H', 0, 18) + T(M, 'M', -16, -4) + T(N, 'N', 16, -4);
  H['gioi-cau-15'] = wrap(400, 290, s, 0, 30);
}
{ // tam giác ABC cân tại A, góc A = 36°, BD là tia phân giác của góc B
  const B = [60, 340], C = [260, 340], A = [160, 340 - 100 * Math.tan(rad(72))], ab = 100 / Math.cos(rad(72)), D = lerp(A, C, ab / (ab + 200));
  let s = seg(A, B) + seg(A, C) + seg(B, C) + seg(B, D, { color: '#1f5fa8' }) + arc(A, B, C, 30, '36°', 48) + arc(B, C, D, 30, '', 0) + arc(B, D, A, 36, '', 0);
  s += T(A, 'A', 0, -16) + T(B, 'B', -14, 8) + T(C, 'C', 14, 8) + T(D, 'D', 16, -2);
  H['gioi-cau-21'] = wrap(320, 360, s, 0, 10);
}

// =====================================================================
// ĐỀ 4 — MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Phân số nào sau đây viết được dưới dạng số thập phân hữu hạn?`,
  R`$\dfrac{7}{20}$`, [R`$\dfrac16$`, R`$\dfrac{5}{12}$`, R`$\dfrac29$`], 1,
  R`Phân số tối giản có mẫu dương viết được dưới dạng số thập phân hữu hạn khi mẫu không có ước nguyên tố khác $2$ và $5$. $\dfrac{7}{20}$ có $20=2^2\cdot5$ nên $\dfrac{7}{20}=0{,}35$. Các mẫu $6$, $12$, $9$ đều có ước nguyên tố $3$, nên các phân số còn lại viết được dưới dạng số thập phân vô hạn tuần hoàn.`));
T1.push(mc(R`Số thập phân $0{,}(36)$ viết dưới dạng phân số tối giản là`,
  R`$\dfrac{4}{11}$`, [R`$\dfrac{9}{25}$`, R`$\dfrac{3}{11}$`, R`$\dfrac49$`], 3,
  R`$0{,}(36)=36\cdot0{,}(01)=\dfrac{36}{99}=\dfrac{4}{11}$. Thử lại: $4:11=0{,}3636\ldots$ Phương án $\dfrac{9}{25}=0{,}36$ là số thập phân hữu hạn; $\dfrac49=0{,}(4)$.`));
T1.push(mc(R`Làm tròn số $7{,}3561\ldots$ với độ chính xác $0{,}05$ ta được`,
  R`$7{,}4$`, [R`$7{,}3$`, R`$7{,}36$`, R`$7{,}35$`], 0,
  R`Độ chính xác $0{,}05$ thì làm tròn đến hàng phần mười. Chữ số ngay sau hàng phần mười là $5\ge5$ nên tăng chữ số hàng phần mười thêm $1$: $7{,}3561\ldots\approx7{,}4$. Phương án $7{,}36$ là làm tròn đến hàng phần trăm.`,
  { verify: 'Math.round(7.3561*10)/10' }));
T1.push(mc(R`Giá trị của $\sqrt{(-5)^2}$ là`,
  '$5$', ['$-5$', '$25$', R`$\pm5$`], 2,
  R`$(-5)^2=25$ và căn bậc hai số học của $25$ là số không âm $5$: $\sqrt{(-5)^2}=\sqrt{25}=5$. Phương án $-5$ và $\pm5$ sai vì căn bậc hai số học luôn không âm.`,
  { verify: 'Math.sqrt((-5)**2)' }));
T1.push(mc(R`Phát biểu nào sau đây đúng?`,
  'Mọi số nguyên đều là số hữu tỉ.', ['Mọi số thực đều là số hữu tỉ.', R`Số $0$ là số vô tỉ.`, R`$\sqrt9$ là số vô tỉ.`], 2,
  R`Mỗi số nguyên $a$ viết được dưới dạng $\dfrac a1$ nên là số hữu tỉ. Số thực gồm cả số vô tỉ (như $\sqrt2$) nên không phải mọi số thực đều là số hữu tỉ; $0=\dfrac01$ là số hữu tỉ; $\sqrt9=3$ là số hữu tỉ.`));
T1.push(mc(R`Tìm $x$, biết $|x|=2{,}5$.`,
  R`$x=2{,}5$ hoặc $x=-2{,}5$`, [R`$x=2{,}5$`, R`$x=-2{,}5$`, R`Không có giá trị nào của $x$`], 0,
  R`Hai số có giá trị tuyệt đối bằng $2{,}5$ là $2{,}5$ và $-2{,}5$ (hai điểm cách gốc $0$ một khoảng $2{,}5$ trên trục số).`));
T1.push(mc(R`Trong các dữ liệu sau, dữ liệu nào KHÔNG phải là số liệu?`,
  'Môn học yêu thích nhất của các bạn lớp 7A.', ['Số anh chị em ruột của mỗi bạn trong lớp.', 'Chiều cao (cm) của các bạn trong tổ.', 'Thời gian (phút) đi từ nhà đến trường của mỗi bạn.'], 3,
  R`Môn học yêu thích (Toán, Ngữ văn, …) là dữ liệu không phải số (dữ liệu định tính). Ba dữ liệu còn lại được biểu diễn bằng số nên là số liệu.`));
T1.push(mc(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ học sinh khối 7 của một trường theo phương tiện đến trường (mỗi học sinh chọn một phương tiện). Khối 7 có $200$ học sinh. Số học sinh đi xe buýt là`,
  '$20$', ['$10$', '$40$', '$50$'], 1,
  R`Tỉ lệ đi xe buýt là $10\%$, nên số học sinh là $200\cdot10\%=20$. Phương án $10$ là lấy nhầm tỉ lệ phần trăm làm số học sinh; $40$ là số học sinh đi bộ ($20\%$).`,
  { verify: '200*10/100', ...img('tb', 8) }));
T1.push(mc(R`Cho ba đường thẳng phân biệt $a$, $b$, $c$. Khẳng định nào sau đây đúng?`,
  R`Nếu $a\perp b$ và $b\perp c$ thì $a\parallel c$.`, [R`Nếu $a\perp b$ và $b\perp c$ thì $a\perp c$.`, R`Nếu $a\parallel b$ và $b\perp c$ thì $a\parallel c$.`, R`Nếu $a\parallel b$ và $b\parallel c$ thì $a\perp c$.`], 0,
  R`Hai đường thẳng phân biệt cùng vuông góc với đường thẳng thứ ba thì song song với nhau, nên $a\perp b$, $c\perp b$ suy ra $a\parallel c$. Nếu $a\parallel b$ và $b\perp c$ thì $a\perp c$ (không song song); nếu $a\parallel b$, $b\parallel c$ thì $a\parallel c$.`));
T1.push(mc(R`Một chiếc thang dựa vào bức tường thẳng đứng; chân tường vuông góc với mặt đất. Thang tạo với mặt đất một góc $65^\circ$. Góc tạo bởi thang và bức tường bằng`,
  R`$25^\circ$`, [R`$115^\circ$`, R`$65^\circ$`, R`$35^\circ$`], 2,
  R`Thang, tường và mặt đất tạo thành một tam giác vuông (góc vuông ở chân tường). Hai góc nhọn của tam giác vuông phụ nhau: $90^\circ-65^\circ=25^\circ$. Phương án $115^\circ$ là lấy $180^\circ-65^\circ$.`,
  { verify: '90-65' }));
T1.push(mc(R`Tam giác $ABC$ cân tại $A$ có $\widehat B=50^\circ$. Số đo góc $A$ là`,
  R`$80^\circ$`, [R`$50^\circ$`, R`$65^\circ$`, R`$130^\circ$`], 1,
  R`Tam giác cân tại $A$ nên $\widehat C=\widehat B=50^\circ$. Do đó $\widehat A=180^\circ-50^\circ-50^\circ=80^\circ$. Phương án $65^\circ$ là nhầm $50^\circ$ là góc ở đỉnh, $(180^\circ-50^\circ):2=65^\circ$.`,
  { verify: '180-50-50' }));
T1.push(mc(R`Cho $\triangle ABC=\triangle DEF$, $\widehat B=70^\circ$, $\widehat C=50^\circ$. Số đo góc $D$ là`,
  R`$60^\circ$`, [R`$70^\circ$`, R`$50^\circ$`, R`$120^\circ$`], 3,
  R`$\widehat A=180^\circ-70^\circ-50^\circ=60^\circ$. Vì $\triangle ABC=\triangle DEF$ nên góc $D$ tương ứng với góc $A$: $\widehat D=\widehat A=60^\circ$. Phương án $120^\circ=70^\circ+50^\circ$.`,
  { verify: '180-70-50' }));

T1.push(tf(R`Cho các số $a=-\sqrt{64}$; $b=\sqrt3$; $c=2{,}(18)$.`,
  [R`$a=-8$.`, R`Số $b$ là số hữu tỉ.`, R`Số $c$ là số thập phân vô hạn tuần hoàn.`, R`Làm tròn số $c$ đến hàng phần trăm được $2{,}19$.`],
  [true, false, true, false],
  R`a) Đúng: $\sqrt{64}=8$ nên $a=-8$. b) Sai: $3$ không là bình phương của một số hữu tỉ nên $\sqrt3$ là số vô tỉ. c) Đúng: $c=2{,}181818\ldots$ có chu kì $18$. d) Sai: $c=2{,}1818\ldots$, chữ số ngay sau hàng phần trăm là $1<5$ nên $c\approx2{,}18$.`,
  { verify: '[-Math.sqrt(64)===-8, false, true, Math.round((2+18/99)*100)/100===2.19]' }));
T1.push(tf(R`Cho $x=-\dfrac34$ và biểu thức $P=|x|+x^2$.`,
  [R`$|x|=\dfrac34$.`, R`$x^2=-\dfrac{9}{16}$.`, R`$x^3=-\dfrac{27}{64}$.`, R`$P=\dfrac{21}{16}$.`],
  [true, false, true, true],
  R`a) Đúng: giá trị tuyệt đối của số âm là số đối của nó. b) Sai: bình phương của một số luôn không âm, $x^2=\dfrac{9}{16}$. c) Đúng: $\left(-\dfrac34\right)^3=-\dfrac{27}{64}$ (lũy thừa bậc lẻ của số âm là số âm). d) Đúng: $P=\dfrac34+\dfrac{9}{16}=\dfrac{12}{16}+\dfrac{9}{16}=\dfrac{21}{16}$.`,
  { verify: '(()=>{const x=-3/4,n=(a,b)=>Math.abs(a-b)<1e-12;return [n(Math.abs(x),3/4), n(x*x,-9/16), n(x**3,-27/64), n(Math.abs(x)+x*x,21/16)]})()' }));
T1.push(tf(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn tỉ lệ học sinh lớp 7 có điện thoại thông minh của một trường qua các năm.`,
  [R`Năm $2023$, tỉ lệ học sinh lớp 7 có điện thoại thông minh là $30\%$.`, R`Tỉ lệ này tăng liên tục từ năm $2021$ đến năm $2025$.`, R`Từ năm $2021$ đến năm $2025$, tỉ lệ này tăng thêm $46$ điểm phần trăm.`, R`Tỉ lệ năm $2024$ gấp $2$ lần tỉ lệ năm $2021$.`],
  [true, true, false, true],
  R`Đọc biểu đồ: $2021$: $20\%$; $2022$: $24\%$; $2023$: $30\%$; $2024$: $40\%$; $2025$: $46\%$. a) Đúng. b) Đúng: $20<24<30<40<46$. c) Sai: tăng thêm $46-20=26$ điểm phần trăm. d) Đúng: $40:20=2$.`,
  { verify: '(()=>{const v=[20,24,30,40,46];return [v[2]===30, v.every((x,i)=>i===0||x>v[i-1]), v[4]-v[0]===46, v[3]/v[0]===2]})()', ...img('tb', 15) }));
T1.push(tf(R`Cho tam giác $ABC$ có $\widehat A=40^\circ$, $\widehat B=70^\circ$.`,
  [R`$\widehat C=70^\circ$.`, R`$AB=AC$.`, R`Tam giác $ABC$ cân tại $B$.`, R`Góc ngoài tại đỉnh $C$ của tam giác $ABC$ có số đo $110^\circ$.`],
  [true, true, false, true],
  R`a) Đúng: $\widehat C=180^\circ-40^\circ-70^\circ=70^\circ$. b) Đúng: $\widehat B=\widehat C$ nên tam giác $ABC$ cân tại $A$, do đó $AB=AC$. c) Sai: tam giác cân tại $A$ (hai góc ở đáy là $\widehat B$, $\widehat C$); $\widehat A\ne\widehat C$ nên $BA\ne BC$. d) Đúng: góc ngoài tại $C$ kề bù với $\widehat C$: $180^\circ-70^\circ=110^\circ$ (cũng bằng $\widehat A+\widehat B$).`,
  { verify: '(()=>{const C=180-40-70;return [C===70, C===70, C===40, 180-C===110]})()' }));

T1.push(sa(R`Tìm chữ số thập phân thứ $8$ (sau dấu phẩy) của số $2{,}(135)$.`, ['3'],
  R`$2{,}(135)=2{,}135\,135\,13\ldots$ Chu kì gồm $3$ chữ số $1;3;5$. Vì $8=3\cdot2+2$ nên chữ số thứ $8$ là chữ số thứ $2$ của chu kì, tức là $3$.`,
  { verify: 'Number("135".repeat(4)[7])' }));
T1.push(sa(R`Tính giá trị của biểu thức $-\dfrac12-\dfrac14\cdot\dfrac25$ (viết kết quả dưới dạng số thập phân).`, ['-0,6', '-0.6'],
  R`Nhân trước, cộng trừ sau: $\dfrac14\cdot\dfrac25=\dfrac{1}{10}$. Khi đó $-\dfrac12-\dfrac1{10}=-\dfrac5{10}-\dfrac1{10}=-\dfrac6{10}=-0{,}6$.`,
  { verify: '-1/2-1/4*2/5' }));
T1.push(sa(R`Tính giá trị của biểu thức $9\cdot\left(-\dfrac23\right)^2-|-1{,}5|$ (viết kết quả dưới dạng số thập phân).`, ['2,5', '2.5'],
  R`$\left(-\dfrac23\right)^2=\dfrac49$ nên $9\cdot\dfrac49=4$; $|-1{,}5|=1{,}5$. Kết quả $4-1{,}5=2{,}5$.`,
  { verify: 'Math.round((9*(-2/3)**2-Math.abs(-1.5))*1e9)/1e9' }));
T1.push(sa(R`Một mảnh vườn hình vuông có diện tích $196\ \text{m}^2$. Người ta rào xung quanh mảnh vườn, chừa lại một lối vào rộng $2$ m. Hàng rào dài bao nhiêu mét?`, ['54'],
  R`Cạnh mảnh vườn là $\sqrt{196}=14$ (m). Chu vi: $4\cdot14=56$ (m). Hàng rào dài $56-2=54$ (m).`,
  { verify: '4*Math.sqrt(196)-2' }));
T1.push(sa(R`Cho tam giác $ABC$ vuông tại $A$ có $\widehat B=35^\circ$; tia đối của tia $CB$ tạo với $CA$ góc $x$ như hình bên. Tính $x$ (đơn vị: độ).`, ['125'],
  R`Trong tam giác vuông $ABC$: $\widehat{ACB}=90^\circ-35^\circ=55^\circ$. Góc $x$ kề bù với $\widehat{ACB}$: $x=180^\circ-55^\circ=125^\circ$ (hoặc: $x$ là góc ngoài tại $C$, $x=\widehat A+\widehat B=90^\circ+35^\circ$).`,
  { verify: '180-(90-35)', ...img('tb', 21) }));
T1.push(sa(R`Một khung ảnh có dạng tam giác $MNP$ cân tại $M$, cạnh bên $MN=7{,}5$ cm và cạnh đáy $NP=6$ cm. Tính chu vi của khung ảnh (đơn vị: cm).`, ['21'],
  R`Tam giác cân tại $M$ nên $MP=MN=7{,}5$ cm. Chu vi: $7{,}5+7{,}5+6=21$ (cm).`,
  { verify: '7.5+7.5+6' }));

// =====================================================================
// ĐỀ 5 — MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Phân số nào sau đây viết được dưới dạng số thập phân vô hạn tuần hoàn?`,
  R`$\dfrac{14}{12}$`, [R`$\dfrac{7}{25}$`, R`$\dfrac{21}{35}$`, R`$\dfrac{33}{22}$`], 2,
  R`Phải rút gọn trước khi xét mẫu: $\dfrac{21}{35}=\dfrac35$, $\dfrac{33}{22}=\dfrac32$, $\dfrac7{25}$ có mẫu $5^2$: các mẫu chỉ có ước nguyên tố $2$, $5$ nên là số thập phân hữu hạn. $\dfrac{14}{12}=\dfrac76$ có mẫu $6=2\cdot3$ nên $\dfrac76=1{,}1(6)$ là số thập phân vô hạn tuần hoàn.`));
T2.push(mc(R`Chiều dài một chiếc bàn đo được là $1{,}2468$ m. Làm tròn số đó với độ chính xác $0{,}005$ ta được`,
  R`$1{,}25$`, [R`$1{,}24$`, R`$1{,}247$`, R`$1{,}2$`], 0,
  R`Độ chính xác $0{,}005$ thì làm tròn đến hàng phần trăm. Chữ số ngay sau hàng phần trăm là $6\ge5$ nên $1{,}2468\approx1{,}25$ (m). Phương án $1{,}24$ là bỏ bớt chữ số mà không làm tròn; $1{,}247$ là làm tròn đến hàng phần nghìn.`,
  { verify: 'Math.round(1.2468*100)/100' }));
T2.push(mc(R`So sánh $\sqrt{(-5)^2}$ và $\sqrt{26}$ ta được`,
  R`$\sqrt{(-5)^2}<\sqrt{26}$`, [R`$\sqrt{(-5)^2}>\sqrt{26}$`, R`$\sqrt{(-5)^2}=\sqrt{26}$`, 'Không so sánh được'], 2,
  R`$\sqrt{(-5)^2}=\sqrt{25}$. Vì $25<26$ nên $\sqrt{25}<\sqrt{26}$, tức $\sqrt{(-5)^2}<\sqrt{26}$.`));
T2.push(mc(R`Sắp xếp các số $-\dfrac23;\ \dfrac34;\ 0{,}7;\ \sqrt3;\ 1{,}5;\ -\dfrac35$ theo thứ tự tăng dần, ta được`,
  R`$-\dfrac23<-\dfrac35<0{,}7<\dfrac34<1{,}5<\sqrt3$`,
  [R`$-\dfrac35<-\dfrac23<0{,}7<\dfrac34<1{,}5<\sqrt3$`, R`$-\dfrac23<-\dfrac35<\dfrac34<0{,}7<1{,}5<\sqrt3$`, R`$-\dfrac23<-\dfrac35<0{,}7<\dfrac34<\sqrt3<1{,}5$`], 1,
  R`$-\dfrac23\approx-0{,}667<-\dfrac35=-0{,}6$; $0{,}7<\dfrac34=0{,}75$; $1{,}5^2=2{,}25<3$ nên $1{,}5<\sqrt3$. Vậy $-\dfrac23<-\dfrac35<0{,}7<\dfrac34<1{,}5<\sqrt3$.`));
T2.push(mc(R`Tổng tất cả các giá trị của $x$ thỏa mãn $\left(x^2-4\right)(3x-1)=0$ là`,
  R`$\dfrac13$`, ['$0$', R`$\dfrac73$`, R`$-\dfrac13$`], 3,
  R`Tích bằng $0$ khi một thừa số bằng $0$: $x^2=4\Rightarrow x=2$ hoặc $x=-2$; $3x-1=0\Rightarrow x=\dfrac13$. Tổng: $2+(-2)+\dfrac13=\dfrac13$. Phương án $\dfrac73$ là quên nghiệm $x=-2$.`));
T2.push(mc(R`Có bao nhiêu số $x$ thỏa mãn $\left|x+\dfrac12\right|=|-1{,}5|$?`,
  '$2$', ['$0$', '$1$', '$4$'], 1,
  R`$|-1{,}5|=1{,}5$ nên $x+\dfrac12=1{,}5$ hoặc $x+\dfrac12=-1{,}5$, tức $x=1$ hoặc $x=-2$. Có $2$ giá trị.`,
  { verify: '(()=>{let c=0;for(let k=-400;k<=400;k++){const x=k/4;if(Math.abs(Math.abs(x+0.5)-Math.abs(-1.5))<1e-12)c++}return c})()' }));
T2.push(mc(R`Tam giác $ABC$ có $\widehat A=80^\circ$ và $\widehat B-\widehat C=30^\circ$. Số đo các góc $B$, $C$ lần lượt là`,
  R`$\widehat B=65^\circ$, $\widehat C=35^\circ$`, [R`$\widehat B=35^\circ$, $\widehat C=65^\circ$`, R`$\widehat B=55^\circ$, $\widehat C=25^\circ$`, R`$\widehat B=60^\circ$, $\widehat C=30^\circ$`], 0,
  R`$\widehat B+\widehat C=180^\circ-80^\circ=100^\circ$ và $\widehat B-\widehat C=30^\circ$. Suy ra $\widehat B=(100^\circ+30^\circ):2=65^\circ$, $\widehat C=100^\circ-65^\circ=35^\circ$. Phương án thứ hai đổi chỗ hai góc (khi đó $\widehat B-\widehat C=-30^\circ$).`));
T2.push(mc(R`Cho $\triangle ABC=\triangle MNP$ có $AB=6$ cm, $MP=8$ cm và chu vi tam giác $ABC$ bằng $23$ cm. Khẳng định nào sau đây đúng?`,
  R`$NP=BC=9$ cm`, [R`$NP=BC=8$ cm`, R`$NP=BC=6$ cm`, R`$NP=8$ cm, $BC=9$ cm`], 2,
  R`Hai tam giác bằng nhau nên $AC=MP=8$ cm và $BC=NP$. Ta có $BC=23-AB-AC=23-6-8=9$ (cm), nên $NP=BC=9$ cm.`));
T2.push(mc(R`Cho tam giác $DEF$ vuông tại $D$ và tam giác $PNM$ vuông tại $P$ có $DE=PN$, $EF=NM$. Khẳng định nào sau đây đúng?`,
  R`$\triangle DEF=\triangle PNM$`, [R`$\triangle DEF=\triangle PMN$`, R`$\triangle DFE=\triangle PNM$`, R`$\triangle EDF=\triangle PNM$`], 1,
  R`Hai tam giác vuông có cạnh huyền $EF=NM$ và cạnh góc vuông $DE=PN$ nên bằng nhau (cạnh huyền – cạnh góc vuông). Các đỉnh tương ứng: $D\leftrightarrow P$ (đỉnh góc vuông), $E\leftrightarrow N$, $F\leftrightarrow M$. Vậy $\triangle DEF=\triangle PNM$. Các phương án còn lại viết sai thứ tự các đỉnh tương ứng.`));
T2.push(mc(R`Cho hình bên: tam giác $ABC$ có $\widehat B=\widehat C=65^\circ$; $Ay$ là tia đối của tia $AB$; $Ax$ là tia phân giác của góc $CAy$. Số đo góc $xAy$ là`,
  R`$65^\circ$`, [R`$130^\circ$`, R`$50^\circ$`, R`$25^\circ$`], 0,
  R`$\widehat{BAC}=180^\circ-65^\circ-65^\circ=50^\circ$; $\widehat{CAy}$ kề bù với $\widehat{BAC}$ nên $\widehat{CAy}=130^\circ$. Do $Ax$ là tia phân giác nên $\widehat{xAy}=130^\circ:2=65^\circ$. (Khi đó $\widehat{xAy}=\widehat B$ ở vị trí đồng vị nên $Ax\parallel BC$.)`,
  { verify: '(180-(180-65-65))/2', ...img('kha', 10) }));
T2.push(mc(R`Cho tam giác $DEF$ cân tại $D$; $K$ là trung điểm của $EF$. Khẳng định nào sau đây đúng nhất?`,
  'Cả ba khẳng định trên đều đúng.', [R`$\triangle DKE=\triangle DKF$.`, R`$DK\perp EF$.`, R`$DK$ là tia phân giác của góc $EDF$.`], 3,
  R`$\triangle DKE=\triangle DKF$ (c.c.c) vì $DE=DF$, $KE=KF$, $DK$ chung. Suy ra $\widehat{DKE}=\widehat{DKF}$, mà hai góc này kề bù nên mỗi góc bằng $90^\circ$: $DK\perp EF$. Cũng suy ra $\widehat{EDK}=\widehat{FDK}$, tức $DK$ là tia phân giác của góc $EDF$. Cả ba khẳng định đều đúng.`));
T2.push(mc(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ doanh thu của bốn chi nhánh so với tổng doanh thu của công ty X trong một năm. Biết doanh thu của chi nhánh A là $190$ tỉ đồng. Doanh thu của chi nhánh B là bao nhiêu tỉ đồng?`,
  '$110$', ['$220$', R`$41{,}8$`, '$95$'], 3,
  R`Chi nhánh A chiếm $38\%$ nên tổng doanh thu là $190:38\%=500$ (tỉ đồng). Chi nhánh B chiếm $22\%$: $500\cdot22\%=110$ (tỉ đồng). Phương án $41{,}8$ là tính nhầm $22\%$ của $190$.`,
  { verify: '190/0.38*0.22', ...img('kha', 12) }));

T2.push(tf(R`Cho các số $x=1{,}(6)$ và $y=-\sqrt{0{,}36}$.`,
  [R`$x=\dfrac53$.`, R`$y=-0{,}6$.`, R`$x$ là số vô tỉ.`, R`$x\cdot y=-1$.`],
  [true, true, false, true],
  R`a) Đúng: $1{,}(6)=1+0{,}(6)=1+\dfrac69=\dfrac53$. b) Đúng: $\sqrt{0{,}36}=0{,}6$. c) Sai: $x$ là số thập phân vô hạn tuần hoàn nên là số hữu tỉ. d) Đúng: $\dfrac53\cdot\left(-\dfrac35\right)=-1$.`,
  { verify: '(()=>{const x=1+6/9,y=-Math.sqrt(0.36),n=(a,b)=>Math.abs(a-b)<1e-12;return [n(x,5/3), n(y,-0.6), false, n(x*y,-1)]})()' }));
T2.push(tf(R`Số lượt học sinh đến thư viện mượn sách trong năm ngày của một tuần như sau: thứ Hai: $18$; thứ Ba: $24$; thứ Tư: $12$; thứ Năm: $30$; thứ Sáu: $36$.`,
  [R`Dữ liệu về số lượt học sinh là số liệu.`, R`Thứ Tư là ngày có số lượt học sinh mượn sách ít nhất.`, R`Số lượt học sinh mượn sách ngày thứ Sáu gấp đôi ngày thứ Hai.`, R`Nếu biểu diễn dữ liệu trên bằng biểu đồ đoạn thẳng thì biểu đồ có $5$ đoạn thẳng nối các điểm liên tiếp.`],
  [true, true, true, false],
  R`a) Đúng: dữ liệu là các số. b) Đúng: $12$ là số nhỏ nhất. c) Đúng: $36=2\cdot18$. d) Sai: biểu đồ có $5$ điểm, nối các điểm liên tiếp được $4$ đoạn thẳng.`,
  { verify: '(()=>{const v=[18,24,12,30,36];return [true, Math.min(...v)===v[2], v[4]===2*v[0], v.length-1===5]})()' }));
T2.push(tf(R`Khảo sát $160$ học sinh về môn thể thao yêu thích nhất (mỗi học sinh chỉ chọn một môn), kết quả: bóng đá $35\%$; cầu lông $25\%$; bóng rổ $30\%$; bơi lội $10\%$.`,
  [R`Có $56$ học sinh yêu thích bóng đá.`, R`Có $45$ học sinh yêu thích cầu lông.`, R`Tỉ lệ học sinh yêu thích bóng rổ cao hơn tỉ lệ yêu thích bơi lội $20$ điểm phần trăm.`, R`Tổng số học sinh yêu thích bóng đá và bóng rổ là $104$ học sinh.`],
  [true, false, true, true],
  R`a) Đúng: $160\cdot35\%=56$. b) Sai: $160\cdot25\%=40$. c) Đúng: $30\%-10\%=20$ điểm phần trăm. d) Đúng: $160\cdot(35\%+30\%)=160\cdot65\%=104$.`,
  { verify: '[160*35/100===56, 160*25/100===45, 30-10===20, 160*65/100===104]' }));
T2.push(tf(R`Cho tam giác $ABC$ vuông tại $A$ và tam giác $DEF$ vuông tại $D$ có $AB=DE$, $\widehat B=\widehat E$.`,
  [R`$\triangle ABC=\triangle DEF$ theo trường hợp cạnh góc vuông – góc nhọn kề.`, R`Cạnh $AC$ tương ứng với cạnh $EF$.`, R`$BC=EF$.`, R`Nếu $\widehat B=40^\circ$ thì $\widehat F=40^\circ$.`],
  [true, false, true, false],
  R`a) Đúng: cạnh góc vuông $AB=DE$ và góc nhọn kề cạnh ấy $\widehat B=\widehat E$. b) Sai: các đỉnh tương ứng $A\leftrightarrow D$, $B\leftrightarrow E$, $C\leftrightarrow F$ nên $AC$ tương ứng với $DF$. c) Đúng: $BC$ và $EF$ là hai cạnh tương ứng (cạnh huyền). d) Sai: $\widehat F=\widehat C=90^\circ-40^\circ=50^\circ$.`,
  { verify: '[true, false, true, 90-40===40]' }));

T2.push(sa(R`Tìm chữ số thập phân thứ $9$ (sau dấu phẩy) của số $3{,}1(47)$.`, ['7'],
  R`$3{,}1(47)=3{,}1\,47\,47\,47\,47\ldots$ Sau chữ số $1$ ở vị trí thứ nhất, các chữ số $4;7$ lặp lại: vị trí chẵn là $4$, vị trí lẻ (từ thứ $3$ trở đi) là $7$. Vị trí thứ $9$ là vị trí lẻ nên chữ số đó là $7$.`,
  { verify: 'Number(("1"+"47".repeat(5))[8])' }));
T2.push(sa(R`Tìm $x$, biết $\left(x-\dfrac12\right)\cdot\dfrac67=-\dfrac97$.`, ['-1'],
  R`$x-\dfrac12=-\dfrac97:\dfrac67=-\dfrac97\cdot\dfrac76=-\dfrac32$. Suy ra $x=-\dfrac32+\dfrac12=-1$.`,
  { verify: '(-9/7)/(6/7)+1/2' }));
T2.push(sa(R`Tính tổng các giá trị của $x$ thỏa mãn $\left|x-\dfrac34\right|=2{,}25$ (viết kết quả dưới dạng số thập phân).`, ['1,5', '1.5'],
  R`$x-0{,}75=2{,}25\Rightarrow x=3$ hoặc $x-0{,}75=-2{,}25\Rightarrow x=-1{,}5$. Tổng: $3+(-1{,}5)=1{,}5$.`,
  { verify: '(0.75+2.25)+(0.75-2.25)' }));
T2.push(sa(R`Để trang trí lớp học, nhóm bạn Minh làm khung bằng thanh gỗ có dạng tam giác $ABC$ cân tại $A$, chu vi $100$ cm, cạnh đáy $BC=28$ cm. Nhóm làm hai khung giống nhau và chuẩn bị thêm $10\%$ tổng chiều dài gỗ cần dùng để dự phòng hao hụt. Nhóm cần chuẩn bị bao nhiêu xentimét thanh gỗ?`, ['220'],
  R`Hai khung cần $2\cdot100=200$ (cm) gỗ. Dự phòng thêm $10\%$: $200+200\cdot10\%=220$ (cm). (Mỗi cạnh bên dài $(100-28):2=36$ cm, nhưng không cần dùng đến khi tính tổng chiều dài.)`,
  { verify: '2*100*1.1' }));
T2.push(sa(R`Cho hình bên: $N$ thuộc cạnh $AB$, $M$ thuộc cạnh $AC$; $\widehat B=55^\circ$, $\widehat{BNM}=125^\circ$, $\widehat{AMN}=60^\circ$. Tính số đo góc $BAC$ (đơn vị: độ).`, ['65'],
  R`$\widehat{BNM}+\widehat B=125^\circ+55^\circ=180^\circ$, hai góc này ở vị trí trong cùng phía nên $MN\parallel BC$. Suy ra $\widehat C=\widehat{AMN}=60^\circ$ (đồng vị). Vậy $\widehat{BAC}=180^\circ-55^\circ-60^\circ=65^\circ$.`,
  { verify: '125+55===180?180-55-60:NaN', ...img('kha', 21) }));
T2.push(sa(R`Cho tam giác $ABC$ vuông tại $A$ có $\widehat B=52^\circ$. Kẻ $AH\perp BC$ tại $H$. Tính số đo góc $HAB$ (đơn vị: độ).`, ['38'],
  R`Tam giác $ABH$ vuông tại $H$ nên $\widehat{HAB}=90^\circ-\widehat B=90^\circ-52^\circ=38^\circ$.`,
  { verify: '90-52' }));

// =====================================================================
// ĐỀ 6 — MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Có bao nhiêu số thực $x\ge0$ thỏa mãn $\left|\dfrac23\sqrt x-\dfrac16\right|-\dfrac12=\dfrac13$?`,
  '$1$', ['$2$', '$0$', '$4$'], 3,
  R`$\left|\dfrac23\sqrt x-\dfrac16\right|=\dfrac56$. Trường hợp 1: $\dfrac23\sqrt x-\dfrac16=\dfrac56\Rightarrow\dfrac23\sqrt x=1\Rightarrow\sqrt x=\dfrac32\Rightarrow x=\dfrac94$. Trường hợp 2: $\dfrac23\sqrt x-\dfrac16=-\dfrac56\Rightarrow\dfrac23\sqrt x=-\dfrac23$, vô lí vì $\sqrt x\ge0$. Vậy có $1$ giá trị. Phương án $2$ là quên loại trường hợp 2.`,
  { verify: '[5/6,-5/6].map(v=>(v+1/6)*3/2).filter(s=>s>=0).length' }));
T3.push(mc(R`Có bao nhiêu chữ số thích hợp điền vào ô trống để $-1{,}5\square2>-1{,}(53)$?`,
  '$4$', ['$3$', '$5$', '$6$'], 1,
  R`$-1{,}5\square2>-1{,}(53)\Leftrightarrow1{,}5\square2<1{,}535353\ldots$ Với $\square\le3$: $1{,}5\square2\le1{,}532<1{,}5353\ldots$ (thỏa mãn); với $\square\ge4$: $1{,}5\square2\ge1{,}542>1{,}5353\ldots$ (không thỏa mãn). Các chữ số thích hợp là $0;1;2;3$: có $4$ chữ số. Phương án $3$ là quên chữ số $0$.`,
  { verify: '(()=>{let c=0;for(let d=0;d<=9;d++)if(-(1.5+d/100+0.002)>-(1+53/99))c++;return c})()' }));
T3.push(mc(R`Giá trị nhỏ nhất của biểu thức $B=(2x-1)^2+|y+3|-\dfrac34$ là`,
  R`$-\dfrac34$`, [R`$\dfrac34$`, '$0$', R`$-\dfrac14$`], 2,
  R`$(2x-1)^2\ge0$ và $|y+3|\ge0$ với mọi $x$, $y$ nên $B\ge-\dfrac34$. Dấu bằng xảy ra khi $x=\dfrac12$ và $y=-3$. Vậy giá trị nhỏ nhất của $B$ là $-\dfrac34$.`));
T3.push(mc(R`Giá trị lớn nhất của biểu thức $G=\dfrac{2}{|x+1|+4}$ là`,
  R`$\dfrac12$`, ['$2$', R`$\dfrac14$`, R`$\dfrac25$`], 0,
  R`$|x+1|\ge0$ nên $|x+1|+4\ge4$, suy ra $G\le\dfrac24=\dfrac12$. Dấu bằng xảy ra khi $x=-1$. Vậy giá trị lớn nhất của $G$ là $\dfrac12$. Phương án $\dfrac25$ là giá trị của $G$ khi $x=0$.`));
T3.push(mc(R`Giá trị lớn nhất của biểu thức $K=\dfrac{10-x}{3-x}$ với $x$ là số nguyên khác $3$ là`,
  '$8$', ['$7$', '$10$', '$4$'], 0,
  R`$K=\dfrac{(3-x)+7}{3-x}=1+\dfrac{7}{3-x}$. $K$ lớn nhất khi $\dfrac7{3-x}$ lớn nhất, tức $3-x$ là số nguyên dương nhỏ nhất: $3-x=1\Leftrightarrow x=2$. Khi đó $K=1+7=8$. Phương án $7$ là quên số hạng $1$.`,
  { verify: '(()=>{let m=-Infinity;for(let x=-1000;x<=1000;x++)if(x!==3)m=Math.max(m,(10-x)/(3-x));return m})()' }));
T3.push(mc(R`Có bao nhiêu số nguyên $x$ thỏa mãn $|x-2|+|x+3|=5$?`,
  '$6$', ['$5$', '$2$', '$7$'], 2,
  R`Với mọi $x$: $|x-2|+|x+3|=|2-x|+|x+3|\ge|(2-x)+(x+3)|=5$; dấu bằng xảy ra khi $2-x\ge0$ và $x+3\ge0$, tức $-3\le x\le2$. Các số nguyên là $-3;-2;-1;0;1;2$: có $6$ số. Phương án $2$ là chỉ tính hai đầu mút $x=-3$, $x=2$.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)if(Math.abs(x-2)+Math.abs(x+3)===5)c++;return c})()' }));
T3.push(mc(R`Giá trị của biểu thức $\dfrac{(-2)^9\cdot6^4}{4^5\cdot(-3)^3}$ là`,
  '$24$', ['$-24$', '$12$', '$48$'], 1,
  R`$(-2)^9=-2^9$; $6^4=2^4\cdot3^4$; $4^5=2^{10}$; $(-3)^3=-3^3$. Biểu thức bằng $\dfrac{-2^{13}\cdot3^4}{-2^{10}\cdot3^3}=2^3\cdot3=24$. Phương án $-24$ là quên rằng thương của hai số âm là số dương.`,
  { verify: '((-2)**9*6**4)/(4**5*(-3)**3)' }));
T3.push(mc(R`Cân nặng (kg) của $20$ bạn học sinh lớp 7A được ghi lại như sau:
$$\begin{array}{cccccccccc}45&38&52&41&49&36&50&47&55&40\\43&58&39&46&51&44&48&35&42&53\end{array}$$
Số bạn có cân nặng từ $40$ kg đến $50$ kg chiếm bao nhiêu phần trăm số bạn được khảo sát?`,
  R`$55\%$`, [R`$50\%$`, R`$45\%$`, R`$60\%$`], 3,
  R`Các cân nặng từ $40$ kg đến $50$ kg (kể cả $40$ và $50$) là: $45;41;49;50;47;40;43;46;44;48;42$, gồm $11$ bạn. Tỉ lệ: $\dfrac{11}{20}\cdot100\%=55\%$. Phương án $45\%$ là không tính hai đầu mút $40$ và $50$ ($9$ bạn).`,
  { verify: '[45,38,52,41,49,36,50,47,55,40,43,58,39,46,51,44,48,35,42,53].filter(v=>v>=40&&v<=50).length/20*100' }));
T3.push(mc(R`Cho tam giác $ABC$ vuông tại $A$. Trên cạnh $BC$ lấy hai điểm $M$, $N$ sao cho $BM=BA$, $CN=CA$ (hình bên). Số đo góc $MAN$ là`,
  R`$45^\circ$`, [R`$30^\circ$`, R`$60^\circ$`, R`$90^\circ$`], 2,
  R`Tam giác $BAM$ cân tại $B$ nên $\widehat{BAM}=\dfrac{180^\circ-\widehat B}{2}$; tam giác $CAN$ cân tại $C$ nên $\widehat{CAN}=\dfrac{180^\circ-\widehat C}{2}$. Cộng lại: $\widehat{BAM}+\widehat{CAN}=\dfrac{360^\circ-(\widehat B+\widehat C)}{2}=\dfrac{360^\circ-90^\circ}{2}=135^\circ$. Mà $\widehat{BAM}+\widehat{CAN}=\widehat{BAC}+\widehat{MAN}=90^\circ+\widehat{MAN}$ (góc $MAN$ được tính hai lần). Suy ra $\widehat{MAN}=45^\circ$, không phụ thuộc vào số đo góc $B$.`,
  { verify: `(()=>{const r=[];for(const b of [30,40,53,65]){const B=[0,0],C=[1,0],t=b*Math.PI/180,A=[Math.cos(t)**2,Math.cos(t)*Math.sin(t)],AB=Math.hypot(...A),AC=Math.hypot(A[0]-1,A[1]),M=[AB,0],N=[1-AC,0],u=[M[0]-A[0],M[1]-A[1]],v=[N[0]-A[0],N[1]-A[1]];r.push(Math.acos((u[0]*v[0]+u[1]*v[1])/Math.hypot(...u)/Math.hypot(...v))*180/Math.PI)}return r.every(x=>Math.abs(x-r[0])<1e-9)?Math.round(r[0]*1e9)/1e9:NaN})()`, ...img('gioi', 9) }));
T3.push(mc(R`Cho hình bên, biết $EH=FG$ và $EG=FH$. Khẳng định nào sau đây luôn đúng?`,
  R`$\triangle EHF=\triangle FGE$`, [R`$\triangle EHF=\triangle EGF$`, R`$\triangle EHF=\triangle GFE$`, 'Không có hai tam giác nào bằng nhau.'], 0,
  R`Xét $\triangle EHF$ và $\triangle FGE$: $EH=FG$, $HF=GE$ (giả thiết), $EF$ là cạnh chung, nên $\triangle EHF=\triangle FGE$ (c.c.c), với các đỉnh tương ứng $E\leftrightarrow F$, $H\leftrightarrow G$, $F\leftrightarrow E$. Phương án $\triangle EHF=\triangle EGF$ đòi hỏi $EH=EG$; phương án $\triangle EHF=\triangle GFE$ đòi hỏi $HF=FE$ — đều không có trong giả thiết.`,
  img('gioi', 10)));
T3.push(mc(R`Cho tam giác $ABC$ cân tại $A$ có $\widehat A=40^\circ$. Trên tia đối của tia $CB$ lấy điểm $D$ sao cho $CD=CA$. Số đo góc $ADC$ là`,
  R`$35^\circ$`, [R`$70^\circ$`, R`$55^\circ$`, R`$20^\circ$`], 3,
  R`$\widehat{ACB}=(180^\circ-40^\circ):2=70^\circ$, nên $\widehat{ACD}=180^\circ-70^\circ=110^\circ$ (kề bù). Tam giác $ACD$ cân tại $C$ nên $\widehat{ADC}=(180^\circ-110^\circ):2=35^\circ$. Phương án $70^\circ$ là nhầm $\widehat{ADC}=\widehat{ACB}$.`,
  { verify: '(180-(180-(180-40)/2))/2' }));
T3.push(mc(R`Cho tam giác $ABC$ có $BC=2AB$. Gọi $M$ là trung điểm của $BC$ và $D$ là trung điểm của $BM$. Biết $AD=4$ cm. Độ dài $AC$ là`,
  '$8$ cm', ['$4$ cm', '$6$ cm', '$16$ cm'], 1,
  R`Vì $BC=2AB$ nên $AB=BM=MC$. Trên tia đối của tia $DA$ lấy điểm $E$ sao cho $DE=DA$. $\triangle DAB=\triangle DEM$ (c.g.c: $DA=DE$, $DB=DM$, hai góc đối đỉnh) nên $ME=AB=MC$ và $\widehat{DME}=\widehat{ABM}$. Tam giác $ABM$ cân tại $B$ nên $\widehat{AMB}=\widehat{BAM}$. Do đó $\widehat{AME}=\widehat{AMB}+\widehat{DME}=\widehat{BAM}+\widehat{ABM}=\widehat{AMC}$ (góc ngoài tại $M$ của tam giác $ABM$). Xét $\triangle AME$ và $\triangle AMC$: $ME=MC$, $\widehat{AME}=\widehat{AMC}$, $AM$ chung, nên $\triangle AME=\triangle AMC$ (c.g.c). Suy ra $AC=AE=2AD=8$ (cm). Phương án $4$ cm là nhầm $AC=AD$.`,
  { verify: '(()=>{const t=1.1,A=[Math.cos(t),Math.sin(t)],C=[2,0],D=[0.5,0],l=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);return Math.round(4*l(A,C)/l(A,D)*1e9)/1e9})()' }));

T3.push(tf(R`Cho biểu thức $C=|-x-3|+(y-1)^2+(x+3)^4+2$.`,
  [R`$C\ge2$ với mọi $x$, $y$.`, R`$C$ đạt giá trị nhỏ nhất khi $x=3$, $y=1$.`, R`Giá trị nhỏ nhất của $C$ là $2$.`, R`Khi $x=-2$, $y=0$ thì $C=5$.`],
  [true, false, true, true],
  R`a) Đúng: ba số hạng $|-x-3|$, $(y-1)^2$, $(x+3)^4$ đều không âm. b) Sai: dấu bằng xảy ra khi $-x-3=0$, $y-1=0$, $x+3=0$, tức $x=-3$, $y=1$ (với $x=3$ thì $C=6+0+6^4+2>2$). c) Đúng: $C=2$ khi $x=-3$, $y=1$. d) Đúng: $|2-3|+(-1)^2+1^4+2=1+1+1+2=5$.`,
  { verify: '(()=>{const C=(x,y)=>Math.abs(-x-3)+(y-1)**2+(x+3)**4+2;let m=Infinity;for(let x=-10;x<=10;x+=0.5)for(let y=-10;y<=10;y+=0.5)m=Math.min(m,C(x,y));return [m>=2, C(3,1)===m, m===2, C(-2,0)===5]})()' }));
T3.push(tf(R`Xét tính đúng sai của các khẳng định sau:`,
  [R`$0{,}(9)=1$.`, R`$0{,}(9)<1$.`, R`$3\cdot0{,}(3)=1$.`, R`$1{,}(2)=\dfrac65$.`],
  [true, false, true, false],
  R`a) Đúng: $0{,}(9)=9\cdot0{,}(1)=9\cdot\dfrac19=1$. b) Sai: theo a), $0{,}(9)=1$. c) Đúng: $0{,}(3)=\dfrac39=\dfrac13$ nên $3\cdot0{,}(3)=1$. d) Sai: $1{,}(2)=1+\dfrac29=\dfrac{11}{9}$, còn $\dfrac65=1{,}2$.`,
  { verify: '(()=>{const n=(a,b)=>Math.abs(a-b)<1e-12;return [n(9/9,1), 9/9<1, n(3*(3/9),1), n(1+2/9,6/5)]})()' }));
T3.push(tf(R`Cho tam giác $ABC$ cân tại $A$ có $\widehat{BAC}=50^\circ$. Kẻ $AH\perp BC$ tại $H$, $HM\perp AB$ tại $M$, $HN\perp AC$ tại $N$ (hình bên).`,
  [R`$\triangle ABH=\triangle ACH$.`, R`$\widehat{BAH}=25^\circ$.`, R`$HM=HN$.`, R`$\widehat{AMN}=50^\circ$.`],
  [true, true, true, false],
  R`a) Đúng: hai tam giác vuông có cạnh huyền $AB=AC$ và cạnh góc vuông $AH$ chung. b) Đúng: từ a) $\widehat{BAH}=\widehat{CAH}=50^\circ:2=25^\circ$. c) Đúng: $\triangle AMH=\triangle ANH$ (cạnh huyền $AH$ chung, $\widehat{MAH}=\widehat{NAH}$) nên $HM=HN$. d) Sai: từ $\triangle AMH=\triangle ANH$ có $AM=AN$, tam giác $AMN$ cân tại $A$ nên $\widehat{AMN}=(180^\circ-50^\circ):2=65^\circ$.`,
  { verify: `(()=>{${V}const w=Math.tan(deg(25)),A=[0,1],B=[-w,0],C=[w,0],Hh=[0,0],ft=(P,X,Y)=>{const d=sub(Y,X),t=dot(sub(P,X),d)/dot(d,d);return add(X,mul(t,d))},M=ft(Hh,A,B),N=ft(Hh,A,C),an=(P,Q,S)=>Math.acos(dot(sub(P,Q),sub(S,Q))/len(sub(P,Q))/len(sub(S,Q)))*180/Math.PI;return [near(len(sub(B,A)),len(sub(C,A)))&&near(len(sub(B,Hh)),len(sub(C,Hh))), near(an(B,A,Hh),25), near(len(sub(M,Hh)),len(sub(N,Hh))), near(an(A,M,N),50)]})()`, ...img('gioi', 15) }));
T3.push(tf(R`Sân nhà văn hóa của một khu dân cư có dạng hình vuông, diện tích $81\ \text{m}^2$. Người ta lát kín sân bằng những viên gạch hình vuông cạnh $0{,}3$ m (coi diện tích các mạch ghép không đáng kể). Để dự phòng gạch vỡ, người ta mua thêm ít nhất $5\%$ số viên gạch cần dùng; giá mỗi viên gạch là $20\,000$ đồng.`,
  [R`Cạnh của sân dài $9$ m.`, R`Cần $900$ viên gạch để lát kín sân.`, R`Phải mua ít nhất $950$ viên gạch.`, R`Số tiền mua gạch ít nhất là $18\,900\,000$ đồng.`],
  [true, true, false, true],
  R`a) Đúng: $\sqrt{81}=9$ (m). b) Đúng: mỗi cạnh sân xếp được $9:0{,}3=30$ viên, nên cần $30\cdot30=900$ viên. c) Sai: số viên mua thêm ít nhất là $900\cdot5\%=45$, nên phải mua ít nhất $900+45=945$ viên. d) Đúng: $945\cdot20\,000=18\,900\,000$ (đồng).`,
  { verify: '(()=>{const a=Math.sqrt(81),k=Math.round(a/0.3),n=k*k,m=n+n*5/100;return [a===9, n===900, m===950, m*20000===18900000]})()' }));

T3.push(sa(R`Tính giá trị của biểu thức $\dfrac{4^5\cdot9^4+6^8\cdot12}{16^3\cdot9^4+6^8\cdot16}$ (viết kết quả dưới dạng số thập phân).`, ['0,5', '0.5'],
  R`$4^5\cdot9^4=2^{10}\cdot3^8$; $6^8\cdot12=2^8\cdot3^8\cdot2^2\cdot3=2^{10}\cdot3^9$. Tử số: $2^{10}\cdot3^8\cdot(1+3)=2^{12}\cdot3^8$. $16^3\cdot9^4=2^{12}\cdot3^8$; $6^8\cdot16=2^{12}\cdot3^8$. Mẫu số: $2\cdot2^{12}\cdot3^8$. Kết quả: $\dfrac12=0{,}5$.`,
  { verify: '(4**5*9**4+6**8*12)/(16**3*9**4+6**8*16)' }));
T3.push(sa(R`Tìm $x$, biết $\left(-\dfrac25\right)^7:x=\left(-\dfrac25\right)^5$ (viết kết quả dưới dạng số thập phân).`, ['0,16', '0.16'],
  R`$x=\left(-\dfrac25\right)^7:\left(-\dfrac25\right)^5=\left(-\dfrac25\right)^2=\dfrac{4}{25}=0{,}16$.`,
  { verify: 'Math.round((-2/5)**7/(-2/5)**5*1e12)/1e12' }));
T3.push(sa(R`Tìm $x$, biết $\sqrt{3x+1}-2=3$.`, ['8'],
  R`$\sqrt{3x+1}=5\Rightarrow3x+1=25\Rightarrow x=8$. Thử lại: $\sqrt{25}-2=3$.`,
  { verify: '(()=>{for(let x=0;x<=100;x++)if(Math.sqrt(3*x+1)-2===3)return x})()' }));
T3.push(sa(R`Khối 7 của một trường có $87$ học sinh, trong đó có $23$ học sinh đi xe buýt đến trường. Số học sinh đi xe buýt chiếm bao nhiêu phần trăm số học sinh khối 7 (làm tròn kết quả đến hàng phần mười)?`, ['26,4', '26.4'],
  R`$\dfrac{23}{87}\cdot100\%\approx26{,}436\%$. Chữ số ngay sau hàng phần mười là $3<5$ nên làm tròn được $26{,}4\%$.`,
  { verify: 'Math.round(23/87*1000)/10' }));
T3.push(sa(R`Cho tam giác $ABC$ cân tại $A$ có $\widehat A=36^\circ$. Tia phân giác của góc $B$ cắt cạnh $AC$ tại $D$ (hình bên). Tính số đo góc $BDC$ (đơn vị: độ).`, ['72'],
  R`$\widehat B=\widehat C=(180^\circ-36^\circ):2=72^\circ$, nên $\widehat{DBC}=72^\circ:2=36^\circ$. Trong tam giác $BDC$: $\widehat{BDC}=180^\circ-36^\circ-72^\circ=72^\circ$.`,
  { verify: '180-(180-36)/4-(180-36)/2', ...img('gioi', 21) }));
T3.push(sa(R`Tìm số tự nhiên $x$ để biểu thức $E=\dfrac{2\sqrt x-1}{\sqrt x+3}$ có giá trị là một số nguyên.`, ['16'],
  R`$E=\dfrac{2(\sqrt x+3)-7}{\sqrt x+3}=2-\dfrac{7}{\sqrt x+3}$. Nếu $x$ không là số chính phương thì $\sqrt x$ là số vô tỉ và $E$ không là số nguyên. Vậy $\sqrt x$ là số tự nhiên, khi đó $\sqrt x+3\ge3$ và là ước của $7$, nên $\sqrt x+3=7$, tức $\sqrt x=4$, $x=16$ (khi đó $E=1$).`,
  { verify: '(()=>{const r=[];for(let x=0;x<=10000;x++){const s=Math.sqrt(x);if(Number.isInteger(s)){const E=(2*s-1)/(s+3);if(Number.isInteger(E))r.push(x)}}return r.length===1?r[0]:NaN})()' }));

// ---------------- TỰ KIỂM TRA PHƯƠNG ÁN CÓ ĐƠN VỊ ----------------
const plain = (o) => o.replace(/\$/g, '').replace(/\^\circ|\%|%| cm/g, '').replace(/\{,\}/g, '.').trim();
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) qs.forEach((q, i) => {
  if (q.kind !== 'mcq' || q.verify == null) return;
  const opt = q.options[q.answer], raw = opt.replace(/\$/g, '').replace(/\{,\}/g, '.');
  if (/^-?\d+(\.\d+)?$/.test(raw)) return; // phương án thuần số: công cụ kiểm tra tự so
  const v = new Function('gcd', `return (${q.verify})`)((a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; });
  if (Math.abs(v - Number(plain(opt))) > 1e-9) throw new Error(`${lv} câu ${i + 1}: verify = ${v} nhưng phương án đúng = ${opt}`);
  console.log(`  ✓ ${lv} câu ${i + 1}: ${opt} = ${v}`);
  delete q.verify;
});

// ---------------- GHI FILE (bộ thứ hai: Đề 4, 5, 6; slug …-02) ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const num = { tb: 4, kha: 5, gioi: 6 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): số thập phân hữu hạn và vô hạn tuần hoàn, làm tròn số, căn bậc hai số học, giá trị tuyệt đối, dữ liệu và biểu đồ, đường thẳng vuông góc và song song, tổng ba góc của tam giác, tam giác cân, tam giác bằng nhau.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: rút gọn rồi xét số thập phân, làm tròn theo độ chính xác, so sánh và sắp xếp số thực, tìm x với giá trị tuyệt đối, đọc bảng và biểu đồ hình quạt tròn, tia phân giác và đường thẳng song song, các trường hợp bằng nhau của tam giác vuông, tam giác cân.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: giá trị lớn nhất – nhỏ nhất, phương trình chứa căn và giá trị tuyệt đối, so sánh số thập phân vô hạn tuần hoàn, lũy thừa, bài toán thực tế về tỉ lệ phần trăm, chứng minh tam giác bằng nhau, tam giác cân.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 7, topic: 'Ôn tập học kì I', exams: [{ slug: `toan7-on-tap-hk1-${lv}-02`, title: `Ôn tập học kì I — Đề ${num[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`toán 7 ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
