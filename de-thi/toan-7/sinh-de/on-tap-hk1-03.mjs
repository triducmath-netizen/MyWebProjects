// Ôn tập học kì I Toán 7 — bộ 3 (Đề 7–9), theo đề cương HK1 THCS Giảng Võ 2 (Hà Nội) 2026–2027.
// Chạy: node de-thi/toan-7/sinh-de/on-tap-hk1-03.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { line, dot, arrow, wrap, text } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, lbl, arc, right, tick, lerp, rad, foot, pie, lineChart, RED } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 7, HK = 1, BO = 3;
const FIG = `hinh/on-tap-hk${HK}-0${BO}`;
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const near = (a, b) => Math.abs(a - b) < 1e-9;

// ================= HÌNH =================
const H = {};
// Điểm cách P một đoạn L theo góc d (độ, chiều toán học)
const at = (P, d, L) => [P[0] + L * Math.cos(rad(d)), P[1] - L * Math.sin(rad(d))];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
// Số đo góc PQR (đỉnh Q), dùng để soát tọa độ hình khớp số liệu
const goc = (P, Q, S) => { const u = [P[0] - Q[0], P[1] - Q[1]], v = [S[0] - Q[0], S[1] - Q[1]]; return (Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI; };
// Giao hai đường thẳng AB và CD
const cat = (A, B, C, D) => { const d = [B[0] - A[0], B[1] - A[1]], e = [D[0] - C[0], D[1] - C[1]], k = d[0] * e[1] - d[1] * e[0], t = ((C[0] - A[0]) * e[1] - (C[1] - A[1]) * e[0]) / k; return [A[0] + t * d[0], A[1] + t * d[1]]; };

// Trục số chia nhỏ: từ a đến b, mỗi đơn vị chia m phần, u px/đơn vị
function truc(a, b, m, points, u) {
  const X = (v) => 40 + (v - a) * u, y = 60;
  let s = arrow(15, y, X(b) + 40, y, { w: 1.6 });
  for (let k = 0; k <= (b - a) * m; k++) { const v = a + k / m, big = k % m === 0; s += line(X(v), y - (big ? 8 : 4), X(v), y + (big ? 8 : 4), { w: big ? 1.6 : 1 }); if (big) s += lbl(X(v), y + 25, String(Math.round(v)).replace('-', '−')); }
  for (const [k, v] of Object.entries(points)) s += dot(X(v), y, { r: 4.5, color: RED }) + text(X(v), y - 22, k, { size: 19 });
  return wrap(X(b) + 55, 100, s);
}

H['tb-cau-02'] = truc(-1, 1, 4, { M: -3 / 4 }, 170);

{ // tb 9: hai đường thẳng cắt nhau, góc 128°, góc x kề bù
  const O = [200, 130], A = at(O, 0, 160), C = at(O, 180, 160), B = at(O, 128, 115), D = at(O, -52, 115);
  H['tb-cau-09'] = wrap(400, 260, seg(A, C) + seg(B, D) + dot(...O) + arc(O, A, B, 30, '128°', 52) + arc(O, B, C, 40, 'x', 58) + T(O, 'O', -6, 20));
}
{ // tb 11: tam giác cân A = 44°
  const A = [170, 30], h = 220, k = h * Math.tan(rad(22)), B = [170 - k, 250], C = [170 + k, 250];
  chk(near(goc(B, A, C), 44), 'hình tb11: góc A = 44°');
  H['tb-cau-11'] = wrap(340, 280, seg(A, B) + seg(A, C) + seg(B, C) + tick(A, B) + tick(A, C) + arc(A, B, C, 36, '44°', 56) + arc(B, C, A, 24, 'x', 40) + T(A, 'A', 0, -16) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6));
}
{ // tb 12: MN = MQ, PN = PQ
  const M = [40, 130], P = [360, 130], N = [130, 40], Q = [130, 220];
  H['tb-cau-12'] = wrap(400, 260, seg(M, N) + seg(N, P) + seg(P, Q) + seg(Q, M) + seg(M, P) + tick(M, N) + tick(M, Q) + tick(N, P, 2) + tick(Q, P, 2) + T(M, 'M', -16, 0) + T(N, 'N', 0, -15) + T(P, 'P', 16, 0) + T(Q, 'Q', 0, 18));
}
H['tb-cau-15'] = pie('Tỉ lệ lượt mượn sách theo thể loại', [['Truyện', '40%', 40], ['Khoa học', '25%', 25], ['Lịch sử', '20%', 20], ['Tham khảo', '15%', 15]]);
{ // tb 16: cân tại A, A = 50°, phân giác AD
  const A = [170, 30], h = 220, k = h * Math.tan(rad(25)), B = [170 - k, 250], C = [170 + k, 250], D = [170, 250];
  H['tb-cau-16'] = wrap(340, 280, seg(A, B) + seg(A, C) + seg(B, C) + seg(A, D) + tick(A, B) + tick(A, C) + arc(A, B, D, 40, '', 0) + arc(A, D, C, 46, '', 0) + T(A, 'A', 0, -16) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + T(D, 'D', 0, 19));
}
{ // tb 21: a // b, góc 48° tại A, góc x tại B cùng phía trong
  const A = [170, 60], B = at(A, 180 + 48, 150 / Math.sin(rad(48))), c1 = at(A, 48, 50), c2 = at(B, 228, 50);
  const a1 = [20, A[1]], a2 = [330, A[1]], b1 = [20, B[1]], b2 = [330, B[1]];
  chk(near(goc(a2, B, A), 180) === false && near(goc(B, A, a2), 132), 'hình tb21: góc tại A phía phải là 132°');
  // góc trong phía phải: tại A = 132°, tại B = 48°
  H['tb-cau-21'] = wrap(360, 290, seg(a1, a2) + seg(b1, b2) + seg(c1, c2) + arc(B, b2, A, 28, '48°', 48) + arc(A, B, a2, 24, 'x', 42) + T(a2, 'a', 14, 0) + T(b2, 'b', 14, 0) + T(c1, 'c', 12, 0) + T(A, 'A', -16, -13) + T(B, 'B', -14, -14));
}

{ // kha 2
  H['kha-cau-02'] = truc(-2, 3, 3, { M: -5 / 3, N: 1 / 3, P: 5 / 3, Q: 7 / 3 }, 90);
}
{ // kha 8: xOy = 144°, yOz = 36°, Om phân giác xOy
  const O = [230, 180], x = at(O, 180 - 0, 180), z = at(O, 0, 180), y = at(O, 36, 160), m = at(O, 108, 150);
  chk(near(goc(x, O, y), 144) && near(goc(x, O, m), 72), 'hình kha8: xOy = 144°, Om là phân giác');
  H['kha-cau-08'] = wrap(460, 210, seg(x, z) + seg(O, y) + seg(O, m) + dot(...O) + arc(O, x, m, 34, '', 0) + arc(O, m, y, 40, '', 0) + T(x, 'x', -12, 0) + T(z, 'z', 12, 0) + T(y, 'y', 12, -6) + T(m, 'm', -4, -12) + T(O, 'O', 0, 18));
}
{ // kha 9: a // b, góc A = 38°, ACB = 95°, góc tại B = x = 57°
  const C = [200, 150], A = at(C, 180 - 38, 160), B = at(C, 180 + 57, 165);
  const a2 = [400, A[1]], b2 = [400, B[1]], a1 = [20, A[1]], b1 = [20, B[1]];
  chk(near(goc(A, C, B), 95) && near(goc(a2, A, C), 38) && near(goc(b2, B, C), 57), 'hình kha9: 38°, 95°, 57°');
  H['kha-cau-09'] = wrap(430, B[1] - A[1] + 70, seg(a1, a2) + seg(b1, b2) + seg(A, C) + seg(C, B) + arc(A, a2, C, 30, '38°', 50) + arc(C, A, B, 22, '95°', 44) + arc(B, b2, C, 30, 'x', 48) + T(A, 'A', 0, -15) + T(B, 'B', 0, 18) + T(C, 'C', 18, 0) + T(a2, 'a', 14, 0) + T(b2, 'b', 14, 0), 0, A[1] - 35);
}
{ // kha 11: O là trung điểm AD và BC cắt nhau — tam giác OAB, ODC
  const O = [220, 130], A = at(O, 155, 140), D = at(O, -25, 140), B = at(O, 215, 120), C = at(O, 35, 160);
  chk(near(dist(O, A), dist(O, D)), 'hình kha11: OA = OD');
  H['kha-cau-11'] = wrap(440, 270, seg(A, D) + seg(B, C) + seg(A, B) + seg(D, C) + tick(O, A) + tick(O, D) + T(O, 'O', 0, -20) + T(A, 'A', -15, -4) + T(B, 'B', -12, 12) + T(C, 'C', 14, -8) + T(D, 'D', 15, 6), 0, 0);
}
H['kha-cau-12'] = pie('Tỉ lệ khối lượng trái cây bán được', [['Cam', '35%', 35], ['Xoài', '25%', 25], ['Táo', '22%', 22], ['Nho', '18%', 18]]);
H['kha-cau-14'] = lineChart('Số xe đạp bán được trong 6 tháng', ['1', '2', '3', '4', '5', '6'], [12, 18, 15, 24, 30, 27], { yMax: 35, yStep: 5, unit: 'Số xe', xName: 'Tháng' });
{ // kha 15: minh họa viền gạch 7 x 7
  const k = 30; let s = '';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const vien = i === 0 || j === 0 || i === 6 || j === 6; s += `<rect x="${20 + j * k}" y="${20 + i * k}" width="${k}" height="${k}" fill="${vien ? '#c0563b' : '#fff'}" stroke="#555" stroke-width="1"/>`; }
  H['kha-cau-15'] = wrap(250, 250, s);
}
{ // kha 16: vuông tại A, C = 40°, BM phân giác, ME ⟂ BC
  const A = [50, 250], B = [50, 250 - 200], C = [50 + 200 * Math.tan(rad(50)), 250];
  const M = [50 + 200 * Math.tan(rad(25)), 250], E = foot(M, B, C);
  chk(near(goc(A, C, B), 40) && near(dist(B, E), dist(B, A)), 'hình kha16: C = 40°, BE = BA');
  H['kha-cau-16'] = wrap(340, 290, seg(A, B) + seg(B, C) + seg(A, C) + seg(B, M) + seg(M, E) + right(A, B, C) + right(E, M, C) + arc(B, A, M, 36, '', 0) + arc(B, M, C, 42, '', 0) + T(A, 'A', -14, 8) + T(B, 'B', -12, -10) + T(C, 'C', 14, 8) + T(M, 'M', 0, 19) + T(E, 'E', 12, -12));
}
H['kha-cau-20'] = lineChart('Tỉ lệ học sinh khối 7 đọc sách mỗi ngày', ['2021', '2022', '2023', '2024', '2025'], [6, 7, 9, 12, 14], { yMax: 16, yStep: 2, unit: 'Tỉ lệ', xName: 'Năm', suf: '%' });
{ // kha 21: cân tại A, A = 96°, D thuộc BC, BD = BA
  const B = [30, 200], C = [430, 200], c = dist(B, C) / (2 * Math.sin(rad(48))), A = at(B, 42, c), D = [30 + c, 200];
  chk(near(goc(B, A, C), 96) && near(goc(D, A, C), 27), 'hình kha21: A = 96°, DAC = 27°');
  H['kha-cau-21'] = wrap(460, 268 - A[1], seg(A, B) + seg(B, C) + seg(C, A) + seg(A, D) + tick(B, A) + tick(B, D) + T(A, 'A', 0, -15) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + T(D, 'D', 0, 19), 0, A[1] - 35);
}

{ // gioi 8: A = 68°, hai phân giác BI, CI
  const B = [40, 260], C = [380, 260], bB = 64, cC = 48, A = cat(B, at(B, bB, 10), C, at(C, 180 - cC, 10)), I = cat(B, at(B, bB / 2, 10), C, at(C, 180 - cC / 2, 10));
  chk(near(goc(B, A, C), 68) && near(goc(B, I, C), 124), 'hình gioi8: A = 68°, BIC = 124°');
  H['gioi-cau-08'] = wrap(420, 290 - A[1] + 30, seg(A, B) + seg(B, C) + seg(C, A) + seg(B, I) + seg(C, I) + arc(A, B, C, 26, '68°', 46) + arc(B, C, I, 40, '', 0) + arc(B, I, A, 46, '', 0) + arc(C, I, B, 40, '', 0) + arc(C, A, I, 46, '', 0) + T(A, 'A', 0, -15) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + T(I, 'I', 0, -17), 0, A[1] - 30);
}
{ // gioi 9: cân tại A, BM = CN
  const A = [260, 40], B = [180, 220], C = [340, 220], M = [50, 220], N = [470, 220];
  H['gioi-cau-09'] = wrap(520, 250, seg(M, N) + seg(A, M) + seg(A, N) + seg(A, B) + seg(A, C) + tick(A, B) + tick(A, C) + tick(M, B, 2) + tick(C, N, 2) + T(A, 'A', 0, -15) + T(M, 'M', -14, 6) + T(N, 'N', 14, 6) + T(B, 'B', 0, 20) + T(C, 'C', 0, 20));
}
{ // gioi 10: A = 100°, D, E trên đường thẳng BC, BD = BA, CE = CA
  const B = [230, 180], C = [370, 180], c = 70 / Math.cos(rad(40)), A = at(B, 40, c), D = [230 - c, 180], E = [370 + c, 180];
  chk(near(goc(B, A, C), 100) && near(goc(D, A, E), 140), 'hình gioi10: DAE = 140°');
  H['gioi-cau-10'] = wrap(600, 210 - A[1] + 35, seg(D, E) + seg(A, D) + seg(A, E) + seg(A, B) + seg(A, C) + tick(B, D) + tick(B, A) + tick(C, E, 2) + tick(C, A, 2) + T(A, 'A', 0, -15) + T(D, 'D', -14, 6) + T(E, 'E', 14, 6) + T(B, 'B', 0, 19) + T(C, 'C', 0, 19), 0, A[1] - 35);
}
H['gioi-cau-11'] = pie('Môn học tự chọn được đăng kí', [['Bóng rổ', '?', 40], ['Cờ vua', '25%', 25], ['Vẽ', '?', 21], ['Đàn', '?', 14]]);
H['gioi-cau-12'] = lineChart('Số học sinh tham gia câu lạc bộ Toán', ['2021', '2022', '2023', '2024', '2025'], [40, 50, 65, 78, 99], { yMax: 110, yStep: 10, unit: 'Học sinh', xName: 'Năm' });
{ // gioi 15: cân tại A = 70°, M trung điểm BC, MH ⟂ AB, MK ⟂ AC
  const A = [200, 30], h = 230, k = h * Math.tan(rad(35)), B = [200 - k, 260], C = [200 + k, 260], M = [200, 260], Hh = foot(M, A, B), K = foot(M, A, C);
  H['gioi-cau-15'] = wrap(400, 290, seg(A, B) + seg(A, C) + seg(B, C) + seg(A, M) + seg(M, Hh) + seg(M, K) + right(Hh, M, A) + right(K, M, A) + tick(A, B) + tick(A, C) + T(A, 'A', 0, -15) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + T(M, 'M', 0, 19) + T(Hh, 'H', -15, -4) + T(K, 'K', 15, -4));
}
{ // gioi 16
  const A = [260, 160], B = [180, 300], C = [420, 300], M = [2 * A[0] - B[0], 2 * A[1] - B[1]], N = [2 * A[0] - C[0], 2 * A[1] - C[1]], F = lerp(B, C, 0.45), E = [2 * A[0] - F[0], 2 * A[1] - F[1]];
  chk(goc(B, A, C) < 90 && goc(A, B, C) < 90 && goc(A, C, B) < 90 && dist(A, B) < dist(A, C), 'hình gioi16: tam giác nhọn, AB < AC');
  H['gioi-cau-16'] = wrap(520, 346, seg(B, C) + seg(M, N) + seg(B, M) + seg(C, N) + seg(E, F) + tick(A, B) + tick(A, M) + tick(A, C, 2) + tick(A, N, 2) + T(A, 'A', 22, 0) + T(B, 'B', -14, 8) + T(C, 'C', 14, 8) + T(M, 'M', 14, -8) + T(N, 'N', -14, -8) + T(F, 'F', 0, 20) + T(E, 'E', 0, -15), 0, -12);
}
{ // gioi 19: minh họa hai đường chéo 7 x 7
  const k = 30; let s = '';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) s += `<rect x="${20 + j * k}" y="${20 + i * k}" width="${k}" height="${k}" fill="${i === j || i + j === 6 ? '#222' : '#fff'}" stroke="#777" stroke-width="1"/>`;
  H['gioi-cau-19'] = wrap(250, 250, s);
}
{ // gioi 21: vuông cân tại A, d qua A, B và C cùng phía đối với d
  const A = [230, 260], u = 24, Hh = [A[0] - 3 * u, 260], B = [A[0] - 3 * u, 260 - 7 * u], K = [A[0] + 7 * u, 260], C = [A[0] + 7 * u, 260 - 3 * u];
  chk(near(goc(B, A, C), 90) && near(dist(A, B), dist(A, C)), 'hình gioi21: vuông cân tại A');
  const d1 = [Hh[0] - 60, 260], d2 = [K[0] + 50, 260];
  H['gioi-cau-21'] = wrap(490, 300, seg(d1, d2) + seg(A, B) + seg(A, C) + seg(B, C) + seg(B, Hh) + seg(C, K) + right(Hh, B, A) + right(K, C, A) + right(A, B, C) + tick(A, B) + tick(A, C) + T(A, 'A', 0, 20) + T(B, 'B', 0, -15) + T(C, 'C', 14, -6) + T(Hh, 'H', 0, 20) + T(K, 'K', 0, 20) + T(d2, 'd', 12, 0));
}
{ // gioi 22: tam giác đều, BD = CE
  const B = [40, 300], C = [340, 300], A = at(B, 60, 300), D = lerp(B, C, 0.35), E = lerp(C, A, 0.35), P = cat(A, D, B, E);
  chk(near(goc(A, P, E), 60), 'hình gioi22: APE = 60°');
  H['gioi-cau-22'] = wrap(380, 322, seg(A, B) + seg(B, C) + seg(C, A) + seg(A, D) + seg(B, E) + tick(B, D) + tick(C, E) + arc(P, A, E, 20, '?', 36) + T(A, 'A', 0, -14) + T(B, 'B', -14, 6) + T(C, 'C', 14, 6) + T(D, 'D', 0, 19) + T(E, 'E', 15, -4) + T(P, 'P', -18, -2), 0, 10);
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [], T2 = [], T3 = [];

T1.push(nhan(mc(R`Khẳng định nào sau đây đúng?`, R`$0{,}(45)\in\mathbb{Q}$`, [R`$\sqrt3\in\mathbb{Q}$`, R`$-\dfrac72\in\mathbb{Z}$`, R`$\sqrt{16}$ là số vô tỉ`], 1,
  R`$0{,}(45)$ là số thập phân vô hạn tuần hoàn nên là số hữu tỉ. $\sqrt3$ là số vô tỉ; $-\dfrac72$ không phải số nguyên; $\sqrt{16}=4$ là số hữu tỉ.`), 'NB', 'Nhận biết quan hệ giữa các tập hợp số', 'Số hữu tỉ, số vô tỉ, số thực'));
T1.push(nhan(mc(R`Trên trục số ở hình bên, mỗi đơn vị được chia thành bốn phần bằng nhau. Điểm $M$ biểu diễn số hữu tỉ nào?`, R`$-\dfrac34$`, [R`$-\dfrac14$`, R`$\dfrac34$`, R`$-\dfrac43$`], 3,
  R`Mỗi phần bằng $\dfrac14$ đơn vị. $M$ nằm bên trái điểm $0$ và cách $0$ ba phần nên $M$ biểu diễn $-\dfrac34$.`, img('tb', 2)), 'NB', 'Đọc số hữu tỉ biểu diễn trên trục số', 'Số hữu tỉ trên trục số'));
chk(near((5 / 6) / (-10 / 9), -3 / 4), 'tb3: 5/6 : (-10/9) = -3/4');
T1.push(nhan(mc(R`Kết quả của phép tính $\dfrac56:\left(-\dfrac{10}{9}\right)$ là`, R`$-\dfrac34$`, [R`$-\dfrac{25}{27}$`, R`$\dfrac34$`, R`$-\dfrac43$`], 0,
  R`$\dfrac56:\left(-\dfrac{10}{9}\right)=\dfrac56\cdot\left(-\dfrac{9}{10}\right)=-\dfrac34$. Phương án $-\dfrac{25}{27}$ là do nhân thay vì chia.`), 'NB', 'Chia hai số hữu tỉ', 'Phép nhân, chia số hữu tỉ'));
chk(near(0.5 ** 5 * 0.5 ** 3, 0.5 ** 8), 'tb4: lũy thừa');
T1.push(nhan(mc(R`Viết tích $\left(\dfrac12\right)^5\cdot\left(\dfrac12\right)^3$ dưới dạng một lũy thừa, ta được`, R`$\left(\dfrac12\right)^8$`, [R`$\left(\dfrac12\right)^{15}$`, R`$\left(\dfrac14\right)^8$`, R`$\left(\dfrac12\right)^2$`], 2,
  R`Nhân hai lũy thừa cùng cơ số: giữ nguyên cơ số, cộng số mũ: $5+3=8$.`), 'NB', 'Nhân hai lũy thừa cùng cơ số', 'Lũy thừa với số mũ tự nhiên'));
chk(near(Math.sqrt(121 / 64), 11 / 8), 'tb5');
T1.push(nhan(mc(R`Căn bậc hai số học của $\dfrac{121}{64}$ là`, R`$\dfrac{11}{8}$`, [R`$-\dfrac{11}{8}$`, R`$\dfrac{11}{8}$ và $-\dfrac{11}{8}$`, R`$\dfrac{121}{8}$`], 2,
  R`Căn bậc hai số học là số không âm có bình phương bằng $\dfrac{121}{64}$, đó là $\dfrac{11}{8}$.`), 'NB', 'Tìm căn bậc hai số học', 'Căn bậc hai số học'));
chk(near(3 / 7 - 5 / 7, -2 / 7), 'tb6');
T1.push(nhan(mc(R`Tìm $x$, biết $x-\dfrac57=-\dfrac27$.`, R`$x=\dfrac37$`, [R`$x=-1$`, R`$x=-\dfrac37$`, R`$x=1$`], 0,
  R`Chuyển vế: $x=-\dfrac27+\dfrac57=\dfrac37$.`), 'NB', 'Tìm x bằng quy tắc chuyển vế', 'Quy tắc chuyển vế'));
T1.push(nhan(mc(R`Bạn An liệt kê các số chính phương nhỏ hơn $30$. Dãy dữ liệu nào sau đây hợp lí (đúng và đủ)?`, R`$0;\ 1;\ 4;\ 9;\ 16;\ 25$`, [R`$1;\ 4;\ 9;\ 16;\ 25;\ 30$`, R`$0;\ 1;\ 4;\ 8;\ 16;\ 25$`, R`$1;\ 2;\ 4;\ 9;\ 16;\ 25$`], 3,
  R`Số chính phương là bình phương của số tự nhiên: $0^2,1^2,\ldots,5^2$. Các số $30$, $8$, $2$ không phải số chính phương.`), 'TH', 'Kiểm tra tính hợp lí của dữ liệu', 'Thu thập và phân loại dữ liệu'));
T1.push(nhan(mc(R`Làm tròn số $48{,}2739$ với độ chính xác $0{,}005$ ta được`, R`$48{,}27$`, [R`$48{,}3$`, R`$48{,}274$`, R`$48{,}28$`], 1,
  R`Độ chính xác $0{,}005$ thì làm tròn đến hàng phần trăm. Chữ số hàng phần nghìn là $3<5$ nên được $48{,}27$.`, { verify: 'Math.round(48.2739*100)/100' }), 'NB', 'Làm tròn số theo độ chính xác cho trước', 'Làm tròn số thập phân'));
T1.push(nhan(mc(R`Hai đường thẳng cắt nhau tại $O$ tạo ra góc $128^\circ$ và góc kề bù với nó có số đo $x$ (hình bên). Giá trị của $x$ là`, R`$52^\circ$`, [R`$128^\circ$`, R`$62^\circ$`, R`$38^\circ$`], 0,
  R`Hai góc kề bù có tổng bằng $180^\circ$ nên $x=180^\circ-128^\circ=52^\circ$.`, { verify: '180-128', ...img('tb', 9) }), 'NB', 'Tính góc kề bù', 'Góc ở vị trí đặc biệt'));
T1.push(nhan(mc(R`Đường thẳng $c$ cắt hai đường thẳng phân biệt $a$, $b$. Khẳng định nào sau đây đúng?`, R`Nếu có một cặp góc so le trong bằng nhau thì $a\parallel b$.`, [R`Nếu có một cặp góc trong cùng phía bằng nhau thì luôn có $a\parallel b$.`, R`Nếu có một cặp góc so le trong bù nhau thì luôn có $a\parallel b$.`, R`Nếu có một cặp góc đối đỉnh bằng nhau thì $a\parallel b$.`], 2,
  R`Đây là dấu hiệu nhận biết hai đường thẳng song song. Hai góc đối đỉnh luôn bằng nhau nên không cho biết gì về $a$, $b$; góc trong cùng phía bằng nhau chỉ cho $a\parallel b$ khi mỗi góc bằng $90^\circ$.`), 'NB', 'Nhận biết dấu hiệu hai đường thẳng song song', 'Dấu hiệu nhận biết hai đường thẳng song song'));
T1.push(nhan(mc(R`Tam giác $ABC$ cân tại $A$ có $\widehat A=44^\circ$ (hình bên). Số đo $x$ của góc ở đáy là`, R`$68^\circ$`, [R`$44^\circ$`, R`$136^\circ$`, R`$46^\circ$`], 1,
  R`Hai góc ở đáy bằng nhau nên $x=(180^\circ-44^\circ):2=68^\circ$.`, { verify: '(180-44)/2', ...img('tb', 11) }), 'TH', 'Tính góc ở đáy của tam giác cân', 'Tam giác cân'));
{ const M = [40, 130], P = [360, 130], N = [130, 40], Q = [130, 220]; chk(near(dist(M, N), dist(M, Q)) && near(dist(P, N), dist(P, Q)), 'tb12: △MNP = △MQP theo c.c.c'); }
T1.push(nhan(mc(R`Cho hình bên, biết $MN=MQ$ và $PN=PQ$. Khẳng định nào sau đây đúng?`, R`$\triangle MNP=\triangle MQP$`, [R`$\triangle MNP=\triangle PQM$`, R`$\triangle MNP=\triangle QMP$`, R`$\triangle MNP=\triangle MPQ$`], 3,
  R`$MN=MQ$, $PN=PQ$, $MP$ chung nên $\triangle MNP=\triangle MQP$ (c.c.c), các đỉnh tương ứng là $M$ với $M$, $N$ với $Q$, $P$ với $P$.`, img('tb', 12)), 'TH', 'Viết đúng kí hiệu hai tam giác bằng nhau', 'Trường hợp bằng nhau cạnh – cạnh – cạnh'));

T1.push(nhan(tf(R`Cho hai số hữu tỉ $x=-\dfrac56$ và $y=\dfrac23$.`, [R`$x>y$.`, R`$x+y=-\dfrac16$.`, R`$x\cdot y=-\dfrac59$.`, R`$x:y=-\dfrac45$.`], [false, true, true, false],
  R`a) Sai vì số âm nhỏ hơn số dương. b) Đúng: $-\dfrac56+\dfrac46=-\dfrac16$. c) Đúng: $-\dfrac56\cdot\dfrac23=-\dfrac59$. d) Sai: $x:y=-\dfrac56\cdot\dfrac32=-\dfrac54$.`,
  { verify: '(()=>{const x=-5/6,y=2/3,n=(a,b)=>Math.abs(a-b)<1e-9;return [x>y,n(x+y,-1/6),n(x*y,-5/9),n(x/y,-4/5)]})()' }), 'TH', 'Thực hiện phép tính và so sánh số hữu tỉ', 'Phép tính với số hữu tỉ'));
T1.push(nhan(tf(R`Xét tính đúng sai của các khẳng định sau về số thực.`, [R`$\sqrt{0{,}25}=0{,}5$.`, R`$\sqrt{(-7)^2}=-7$.`, R`$\left|-\sqrt6\right|=\sqrt6$.`, R`$3{,}(2)>3{,}22$.`], [true, false, true, true],
  R`a) Đúng vì $0{,}5^2=0{,}25$. b) Sai: $\sqrt{(-7)^2}=\sqrt{49}=7$. c) Đúng vì $-\sqrt6<0$. d) Đúng: $3{,}(2)=3{,}222\ldots>3{,}22$.`,
  { verify: '[Math.abs(Math.sqrt(0.25)-0.5)<1e-9, Math.sqrt(49)===-7, Math.abs(-Math.sqrt(6))===Math.sqrt(6), 29/9>3.22]' }), 'TH', 'Tính căn bậc hai, giá trị tuyệt đối, so sánh số thực', 'Số thực'));
T1.push(nhan(tf(R`Biểu đồ hình quạt tròn ở hình bên cho biết tỉ lệ lượt mượn sách theo thể loại của một thư viện trường trong một tháng. Tháng đó thư viện có tất cả $240$ lượt mượn.`, [R`Truyện là thể loại được mượn nhiều nhất.`, R`Sách khoa học có $60$ lượt mượn.`, R`Số lượt mượn truyện nhiều hơn số lượt mượn sách lịch sử là $20$ lượt.`, R`Sách lịch sử và sách tham khảo có tổng cộng $84$ lượt mượn.`], [true, true, false, true],
  R`a) Đúng ($40\%$ là lớn nhất). b) Đúng: $240\cdot25\%=60$. c) Sai: hơn $240\cdot(40\%-20\%)=48$ lượt. d) Đúng: $240\cdot(20\%+15\%)=84$.`,
  { verify: '[40>25&&40>20&&40>15, 240*25/100===60, 240*(40-20)/100===20, 240*35/100===84]', ...img('tb', 15) }), 'TH', 'Đọc và phân tích biểu đồ hình quạt tròn', 'Biểu đồ hình quạt tròn', { thuc_te: true }));
T1.push(nhan(tf(R`Cho tam giác $ABC$ có $AB=AC$, $\widehat{BAC}=50^\circ$. Tia phân giác của góc $BAC$ cắt cạnh $BC$ tại $D$ (hình bên).`, [R`$\triangle ABD=\triangle ACD$.`, R`$D$ là trung điểm của $BC$.`, R`$\widehat{BAD}=\widehat{ACD}$.`, R`$AD\perp BC$.`], [true, true, false, true],
  R`a) Đúng (c.g.c): $AB=AC$, $\widehat{BAD}=\widehat{CAD}$, $AD$ chung. b) Đúng vì $DB=DC$. c) Sai: $\widehat{BAD}=25^\circ$ còn $\widehat{ACD}=65^\circ$. d) Đúng: $\widehat{ADB}=\widehat{ADC}$ và hai góc kề bù nên mỗi góc bằng $90^\circ$.`,
  { verify: '[true, true, 50/2===(180-50)/2, 180-50/2-(180-50)/2===90]', ...img('tb', 16) }), 'TH', 'Chứng minh hai tam giác bằng nhau và suy ra tính chất', 'Tam giác cân; trường hợp cạnh – góc – cạnh'));

T1.push(nhan(sa(R`Tính giá trị của biểu thức $\sqrt{\dfrac{16}{25}}-\left|-\dfrac15\right|+\dfrac95\cdot\left(-\dfrac13\right)^2$ (viết kết quả dưới dạng số thập phân).`, ['0,8', '0.8'],
  R`$=\dfrac45-\dfrac15+\dfrac95\cdot\dfrac19=\dfrac35+\dfrac15=\dfrac45=0{,}8$.`, { verify: 'Math.round((Math.sqrt(16/25)-Math.abs(-1/5)+9/5*(1/9))*1000)/1000' }), 'TH', 'Thực hiện phép tính có căn, giá trị tuyệt đối, lũy thừa', 'Thứ tự thực hiện phép tính'));
T1.push(nhan(sa(R`Tìm $x$, biết $\dfrac35+3x=2-2x$ (viết kết quả dưới dạng số thập phân).`, ['0,28', '0.28'],
  R`$3x+2x=2-\dfrac35$ nên $5x=\dfrac75$, do đó $x=\dfrac{7}{25}=0{,}28$.`, { verify: '(2-3/5)/5' }), 'TH', 'Tìm x trong đẳng thức có x ở hai vế', 'Quy tắc chuyển vế'));
T1.push(nhan(sa(R`Tính giá trị của biểu thức $\sqrt{81}-\sqrt{(-4)^2}+\sqrt{0{,}09}$ (viết kết quả dưới dạng số thập phân).`, ['5,3', '5.3'],
  R`$\sqrt{81}=9$; $\sqrt{(-4)^2}=\sqrt{16}=4$; $\sqrt{0{,}09}=0{,}3$. Vậy giá trị biểu thức là $9-4+0{,}3=5{,}3$.`, { verify: 'Math.round((Math.sqrt(81)-Math.sqrt(16)+Math.sqrt(0.09))*1000)/1000' }), 'NB', 'Tính biểu thức chứa căn bậc hai số học', 'Căn bậc hai số học'));
T1.push(nhan(sa(R`Khảo sát đồ uống yêu thích nhất của các học sinh lớp 7B (mỗi bạn chọn một loại), kết quả: trà đào $9$ bạn; sữa tươi $14$ bạn; nước cam $11$ bạn; nước lọc $6$ bạn. Số bạn chọn sữa tươi chiếm bao nhiêu phần trăm số bạn được khảo sát (đơn vị: $\%$)?`, ['35'],
  R`Số bạn được khảo sát: $9+14+11+6=40$. Tỉ lệ: $\dfrac{14}{40}\cdot100\%=35\%$.`, { verify: '14/(9+14+11+6)*100' }), 'TH', 'Tính tỉ lệ phần trăm từ bảng số liệu', 'Thu thập và phân loại dữ liệu', { thuc_te: true }));
T1.push(nhan(sa(R`Cho hình bên, biết $a\parallel b$. Đường thẳng $c$ cắt $a$, $b$ lần lượt tại $A$, $B$. Tính $x$ (đơn vị: độ).`, ['132'],
  R`Hai góc trong cùng phía tại $A$ và $B$ bù nhau (vì $a\parallel b$) nên $x=180^\circ-48^\circ=132^\circ$.`, { verify: '180-48', ...img('tb', 21) }), 'TH', 'Tính góc dựa vào hai đường thẳng song song', 'Tính chất hai đường thẳng song song'));
T1.push(nhan(sa(R`Cho tam giác $DEF$ vuông tại $D$ và tam giác $IKL$ vuông tại $I$ có $EF=KL=10$ cm, $\widehat E=\widehat K$. Biết $DE=6$ cm. Độ dài cạnh $IK$ bằng bao nhiêu xentimét?`, ['6'],
  R`$\triangle DEF=\triangle IKL$ (cạnh huyền – góc nhọn) nên $IK=DE=6$ cm.`, { verify: '10*(6/10)' }), 'NB', 'Áp dụng trường hợp cạnh huyền – góc nhọn', 'Các trường hợp bằng nhau của tam giác vuông'));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
chk(4 < Math.sqrt(17) && Math.sqrt(17) < 13 / 3 && 13 / 3 < Math.sqrt(20), 'kha1: thứ tự');
T2.push(nhan(mc(R`Sắp xếp các số $\sqrt{20};\ 4;\ 4{,}(3);\ \sqrt{17}$ theo thứ tự tăng dần, ta được`, R`$4;\ \sqrt{17};\ 4{,}(3);\ \sqrt{20}$`, [R`$4;\ 4{,}(3);\ \sqrt{17};\ \sqrt{20}$`, R`$4;\ \sqrt{17};\ \sqrt{20};\ 4{,}(3)$`, R`$\sqrt{17};\ 4;\ 4{,}(3);\ \sqrt{20}$`], 2,
  R`$4=\sqrt{16}<\sqrt{17}<4{,}2<4{,}(3)$. Lại có $\sqrt{20}>4{,}4$ vì $4{,}4^2=19{,}36<20$, nên $4{,}(3)<\sqrt{20}$.`), 'TH', 'Sắp xếp các số thực', 'So sánh số thực; căn bậc hai số học'));
T2.push(nhan(mc(R`Trên trục số ở hình bên, mỗi đơn vị được chia thành ba phần bằng nhau. Điểm nào biểu diễn số $\dfrac53$?`, R`Điểm $P$`, [R`Điểm $M$`, R`Điểm $N$`, R`Điểm $Q$`], 0,
  R`$\dfrac53$ là số dương, cách điểm $0$ năm phần (mỗi phần $\dfrac13$ đơn vị), đó là điểm $P$. Điểm $M$ biểu diễn $-\dfrac53$.`, img('kha', 2)), 'TH', 'Xác định điểm biểu diễn số hữu tỉ', 'Số hữu tỉ trên trục số'));
chk(near(5 / 6.25 + (2 / 15) * 1.5, 1), 'kha3 = 1');
T2.push(nhan(mc(R`Giá trị của biểu thức $5:\left(-\dfrac52\right)^2+\dfrac{2}{15}\cdot\sqrt{\dfrac94}$ là`, R`$1$`, [R`$\dfrac35$`, R`$-\dfrac35$`, R`$\dfrac45$`], 3,
  R`$5:\dfrac{25}{4}=\dfrac45$ và $\dfrac{2}{15}\cdot\dfrac32=\dfrac15$. Tổng bằng $1$. Phương án $-\dfrac35$ là do cho $\left(-\dfrac52\right)^2$ mang dấu âm.`), 'TH', 'Thực hiện phép tính có lũy thừa và căn', 'Thứ tự thực hiện phép tính'));
chk(near((15 ** 3 + 5 * 15 ** 2 - 5 ** 3) / (18 ** 3 + 6 * 18 ** 2 - 6 ** 3), 125 / 216), 'kha4 = 125/216');
T2.push(nhan(mc(R`Giá trị của biểu thức $\dfrac{15^3+5\cdot15^2-5^3}{18^3+6\cdot18^2-6^3}$ là`, R`$\dfrac{125}{216}$`, [R`$\dfrac56$`, R`$\dfrac{25}{36}$`, R`$1$`], 1,
  R`Tử bằng $5^3\cdot(27+9-1)=5^3\cdot35$; mẫu bằng $6^3\cdot(27+9-1)=6^3\cdot35$. Vậy giá trị là $\dfrac{5^3}{6^3}=\dfrac{125}{216}$.`), 'VD', 'Rút gọn biểu thức lũy thừa bằng cách đặt thừa số chung', 'Lũy thừa của một số hữu tỉ'));
chk(near(Math.sqrt(9 / 4) - 1, 1 / 2), 'kha5');
T2.push(nhan(mc(R`Tìm $x$, biết $\sqrt x-1=\dfrac12$.`, R`$x=\dfrac94$`, [R`$x=\dfrac32$`, R`$x=\dfrac14$`, R`$x=\dfrac52$`], 1,
  R`$\sqrt x=\dfrac32$ nên $x=\left(\dfrac32\right)^2=\dfrac94$. Phương án $\dfrac32$ mới là giá trị của $\sqrt x$.`), 'TH', 'Tìm x trong đẳng thức chứa căn bậc hai', 'Căn bậc hai số học'));
T2.push(nhan(mc(R`Có bao nhiêu số thực $x$ thỏa mãn $\left(x^2-7\right)\left(|x|+\dfrac14\right)=0$?`, R`$2$`, [R`$1$`, R`$3$`, R`$4$`], 3,
  R`$|x|+\dfrac14>0$ với mọi $x$ nên $x^2=7$, suy ra $x=\sqrt7$ hoặc $x=-\sqrt7$. Có $2$ số.`, { verify: '[-Math.sqrt(7),Math.sqrt(7),-0.25,0.25].filter(x=>Math.abs((x*x-7)*(Math.abs(x)+0.25))<1e-9).length' }), 'VD', 'Giải phương trình tích có giá trị tuyệt đối', 'Số vô tỉ; giá trị tuyệt đối'));
T2.push(nhan(mc(R`Số dân của một thành phố là $8\,435\,700$ người. Làm tròn số này với độ chính xác $50\,000$ ta được`, R`$8400000$`, [R`$8440000$`, R`$8500000$`, R`$8436000$`], 0,
  R`Độ chính xác $50\,000$ thì làm tròn đến hàng trăm nghìn. Chữ số hàng chục nghìn là $3<5$ nên được $8\,400\,000$.`, { verify: 'Math.round(8435700/100000)*100000' }), 'TH', 'Làm tròn số theo độ chính xác cho trước', 'Làm tròn số', { thuc_te: true }));
T2.push(nhan(mc(R`Cho hai góc kề bù $\widehat{xOy}$ và $\widehat{yOz}$ với $\widehat{xOy}=4\cdot\widehat{yOz}$. Gọi $Om$ là tia phân giác của góc $xOy$ (hình bên). Số đo góc $mOz$ là`, R`$108^\circ$`, [R`$72^\circ$`, R`$144^\circ$`, R`$90^\circ$`], 2,
  R`$\widehat{xOy}+\widehat{yOz}=180^\circ$ nên $\widehat{yOz}=36^\circ$, $\widehat{xOy}=144^\circ$, $\widehat{mOy}=72^\circ$. Vậy $\widehat{mOz}=72^\circ+36^\circ=108^\circ$.`, { verify: '(180/5*4)/2+180/5', ...img('kha', 8) }), 'VD', 'Tính góc với tia phân giác và hai góc kề bù', 'Góc ở vị trí đặc biệt; tia phân giác'));
T2.push(nhan(mc(R`Cho hình bên, biết $a\parallel b$, góc tại $A$ bằng $38^\circ$, $\widehat{ACB}=95^\circ$. Số đo $x$ của góc tại $B$ là`, R`$57^\circ$`, [R`$47^\circ$`, R`$85^\circ$`, R`$38^\circ$`], 3,
  R`Qua $C$ kẻ đường thẳng song song với $a$ (cũng song song với $b$). Theo hai cặp góc so le trong: $\widehat{ACB}=38^\circ+x$, nên $x=95^\circ-38^\circ=57^\circ$.`, { verify: '95-38', ...img('kha', 9) }), 'VD', 'Kẻ thêm đường thẳng song song để tính góc', 'Tính chất hai đường thẳng song song'));
T2.push(nhan(mc(R`Cho $\triangle ABC=\triangle MNP$ có $\widehat A=55^\circ$ và $2\cdot\widehat N=3\cdot\widehat P$. Số đo góc $C$ là`, R`$50^\circ$`, [R`$75^\circ$`, R`$55^\circ$`, R`$62{,}5^\circ$`], 1,
  R`$\widehat B=\widehat N$, $\widehat C=\widehat P$ và $\widehat B+\widehat C=125^\circ$. Vì $\widehat B=\dfrac32\widehat C$ nên $\dfrac52\widehat C=125^\circ$, do đó $\widehat C=50^\circ$.`, { verify: '(180-55)/(1+3/2)' }), 'VD', 'Tính góc của hai tam giác bằng nhau', 'Hai tam giác bằng nhau; tổng ba góc'));
T2.push(nhan(mc(R`Cho hình bên: hai đoạn thẳng $AD$, $BC$ cắt nhau tại $O$ và $OA=OD$. Cần thêm điều kiện nào để $\triangle OAB=\triangle ODC$ theo trường hợp góc – cạnh – góc?`, R`$\widehat{OAB}=\widehat{ODC}$`, [R`$OB=OC$`, R`$AB=DC$`, R`$\widehat{OBA}=\widehat{ODC}$`], 0,
  R`Đã có $OA=OD$ và $\widehat{AOB}=\widehat{DOC}$ (đối đỉnh). Trường hợp góc – cạnh – góc cần hai góc kề cạnh $OA$, $OD$ bằng nhau: $\widehat{OAB}=\widehat{ODC}$. Điều kiện $OB=OC$ cho trường hợp cạnh – góc – cạnh.`, img('kha', 11)), 'TH', 'Bổ sung điều kiện để hai tam giác bằng nhau', 'Trường hợp góc – cạnh – góc'));
T2.push(nhan(mc(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ khối lượng bốn loại trái cây một cửa hàng bán được, tổng cộng $300$ kg. Khối lượng cam và xoài nhiều hơn khối lượng táo và nho bao nhiêu kilôgam?`, R`$60$ kg`, [R`$20$ kg`, R`$180$ kg`, R`$30$ kg`], 2,
  R`Cam và xoài chiếm $60\%$, táo và nho chiếm $40\%$. Hơn nhau $20\%\cdot300=60$ kg.`, { verify: '300*((35+25)-(22+18))/100', ...img('kha', 12) }), 'TH', 'Tính toán từ biểu đồ hình quạt tròn', 'Biểu đồ hình quạt tròn', { thuc_te: true }));

T2.push(nhan(tf(R`Cho các số $a=2{,}(3)$; $b=\sqrt5$; $c=-\sqrt{\dfrac{49}{9}}$.`, [R`$a=\dfrac73$.`, R`$b$ là số hữu tỉ.`, R`$a$ và $c$ là hai số đối nhau.`, R`$a<b$.`], [true, false, true, false],
  R`a) Đúng: $2{,}(3)=2+\dfrac13=\dfrac73$. b) Sai: $\sqrt5$ là số vô tỉ. c) Đúng: $c=-\dfrac73=-a$. d) Sai: $b=2{,}236\ldots<2{,}333\ldots=a$.`,
  { verify: '(()=>{const a=2+3/9,b=Math.sqrt(5),c=-Math.sqrt(49/9);return [Math.abs(a-7/3)<1e-9,false,Math.abs(a+c)<1e-9,a<b]})()' }), 'TH', 'Phân loại và so sánh số thực', 'Số thập phân vô hạn tuần hoàn; số vô tỉ'));
T2.push(nhan(tf(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn số xe đạp một cửa hàng bán được trong $6$ tháng.`, [R`Tháng $5$ cửa hàng bán được nhiều xe nhất.`, R`Tháng $4$ bán nhiều hơn tháng $3$ là $9$ xe.`, R`Cả $6$ tháng cửa hàng bán được $120$ xe.`, R`So với tháng $1$, số xe bán được trong tháng $2$ tăng $50\%$.`], [true, true, false, true],
  R`a) Đúng ($30$ xe). b) Đúng: $24-15=9$. c) Sai: tổng là $12+18+15+24+30+27=126$. d) Đúng: $(18-12):12=50\%$.`,
  { verify: '(()=>{const v=[12,18,15,24,30,27];return [Math.max(...v)===v[4], v[3]-v[2]===9, v.reduce((a,b)=>a+b)===120, (v[1]-v[0])/v[0]*100===50]})()', ...img('kha', 14) }), 'TH', 'Đọc và phân tích biểu đồ đoạn thẳng', 'Biểu đồ đoạn thẳng', { thuc_te: true }));
T2.push(nhan(tf(R`Một sân hình vuông được lát kín bằng $225$ viên gạch hình vuông cạnh $40$ cm (coi diện tích mạch vữa không đáng kể). Các viên ở hàng ngoài cùng quanh sân màu đỏ, các viên còn lại màu trắng (hình bên minh họa cách lát với sân $49$ viên). Giá một viên gạch trắng là $20\,000$ đồng, giá một viên gạch đỏ bằng $\dfrac54$ giá một viên gạch trắng.`, [R`Số viên gạch đỏ là $60$ viên.`, R`Số viên gạch trắng là $169$ viên.`, R`Cạnh của sân dài $6$ m.`, R`Tổng tiền mua gạch là $4\,780\,000$ đồng.`], [false, true, true, true],
  R`$225=15^2$ nên mỗi cạnh sân có $15$ viên. a) Sai: gạch đỏ có $4\cdot15-4=56$ viên. b) Đúng: $13^2=169$. c) Đúng: $15\cdot0{,}4=6$ m. d) Đúng: $169\cdot20\,000+56\cdot25\,000=4\,780\,000$ đồng.`,
  { verify: '(()=>{let d=0,t=0;for(let i=0;i<15;i++)for(let j=0;j<15;j++){if(i%14===0||j%14===0)d++;else t++}return [d===60,t===169,15*40/100===6,t*20000+d*25000===4780000]})()', ...img('kha', 15) }), 'VD', 'Bài toán thực tế lát gạch', 'Lũy thừa, căn bậc hai, phép tính số hữu tỉ', { thuc_te: true }));
T2.push(nhan(tf(R`Cho tam giác $ABC$ vuông tại $A$ có $\widehat C=40^\circ$. Tia phân giác của góc $ABC$ cắt cạnh $AC$ tại $M$. Kẻ $ME\perp BC$ tại $E$ (hình bên).`, [R`$\triangle ABM=\triangle EBM$.`, R`$BA=BE$.`, R`$\widehat{AME}=100^\circ$.`, R`$\widehat{AMB}=65^\circ$.`], [true, true, false, true],
  R`a) Đúng (cạnh huyền – góc nhọn: $BM$ chung, $\widehat{ABM}=\widehat{EBM}$). b) Đúng, hai cạnh tương ứng. $\widehat{ABC}=50^\circ$ nên $\widehat{ABM}=25^\circ$, $\widehat{AMB}=65^\circ$: d) Đúng. c) Sai: $\widehat{AME}=2\cdot65^\circ=130^\circ$.`,
  { verify: '[true, true, 2*(90-(90-40)/2)===100, 90-(90-40)/2===65]', ...img('kha', 16) }), 'VD', 'Tam giác vuông bằng nhau và tính góc', 'Các trường hợp bằng nhau của tam giác vuông'));

T2.push(nhan(sa(R`Tính giá trị của biểu thức $\left(\dfrac14+\dfrac12\right)^2+(-2025)^0-\left|-\dfrac{5}{16}\right|$ (viết kết quả dưới dạng số thập phân).`, ['1,25', '1.25'],
  R`$=\dfrac{9}{16}+1-\dfrac{5}{16}=\dfrac14+1=1{,}25$.`, { verify: '(1/4+1/2)**2+1-5/16' }), 'TH', 'Thực hiện phép tính với lũy thừa và giá trị tuyệt đối', 'Thứ tự thực hiện phép tính'));
T2.push(nhan(sa(R`Tìm $x$, biết $4{,}5x-1{,}2=6{,}3-(-2x)$.`, ['3'],
  R`$4{,}5x-1{,}2=6{,}3+2x$ nên $2{,}5x=7{,}5$, do đó $x=3$.`, { verify: '(()=>{for(let k=-1000;k<=1000;k++){const x=k/100;if(Math.abs(4.5*x-1.2-(6.3+2*x))<1e-9)return x}})()' }), 'TH', 'Tìm x trong đẳng thức số thập phân', 'Quy tắc chuyển vế; quy tắc dấu ngoặc'));
T2.push(nhan(sa(R`Tính tổng các giá trị của $x$ thỏa mãn $\left|\dfrac12x+\dfrac14\right|-1\dfrac23=-\dfrac12$.`, ['-1'],
  R`$\left|\dfrac12x+\dfrac14\right|=\dfrac76$ nên $\dfrac12x+\dfrac14=\pm\dfrac76$. Suy ra $x=\dfrac{11}{6}$ hoặc $x=-\dfrac{17}{6}$. Tổng bằng $-1$.`, { verify: '(()=>{let s=0;for(let k=-60;k<=60;k++){const x=k/6;if(Math.abs(Math.abs(x/2+1/4)-5/3+1/2)<1e-9)s+=x}return Math.round(s*1e6)/1e6})()' }), 'VD', 'Tìm x trong đẳng thức chứa giá trị tuyệt đối', 'Giá trị tuyệt đối của số thực'));
T2.push(nhan(sa(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn tỉ lệ học sinh khối 7 của một trường đọc sách mỗi ngày qua các năm. Năm $2025$ khối 7 của trường có $350$ học sinh. Hỏi năm đó có bao nhiêu học sinh khối 7 đọc sách mỗi ngày?`, ['49'],
  R`Đọc biểu đồ: năm $2025$ tỉ lệ là $14\%$. Số học sinh: $350\cdot14\%=49$.`, { verify: '350*14/100', ...img('kha', 20) }), 'TH', 'Đọc biểu đồ đoạn thẳng và tính số lượng', 'Biểu đồ đoạn thẳng', { thuc_te: true }));
T2.push(nhan(sa(R`Cho tam giác $ABC$ cân tại $A$ có $\widehat{BAC}=96^\circ$. Trên cạnh $BC$ lấy điểm $D$ sao cho $BD=BA$ (hình bên). Tính số đo góc $DAC$ (đơn vị: độ).`, ['27'],
  R`$\widehat B=42^\circ$. Tam giác $ABD$ cân tại $B$ nên $\widehat{BAD}=(180^\circ-42^\circ):2=69^\circ$. Vậy $\widehat{DAC}=96^\circ-69^\circ=27^\circ$.`, { verify: '96-(180-(180-96)/2)/2', ...img('kha', 21) }), 'VD', 'Tính góc nhờ hai tam giác cân', 'Tam giác cân'));
T2.push(nhan(sa(R`Tam giác $ABC$ cân tại $A$ có $\widehat B=60^\circ$ và chu vi bằng $25{,}5$ cm. Tính độ dài cạnh $BC$ (đơn vị: cm, viết dưới dạng số thập phân).`, ['8,5', '8.5'],
  R`Tam giác cân có một góc bằng $60^\circ$ là tam giác đều. Vậy $BC=25{,}5:3=8{,}5$ cm.`, { verify: '25.5/3' }), 'TH', 'Nhận biết tam giác đều và tính độ dài', 'Tam giác cân, tam giác đều'));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
T3.push(nhan(mc(R`Giá trị nhỏ nhất của biểu thức $M=|x+3|+|2-x|+1$ là`, R`$6$`, [R`$5$`, R`$1$`, R`$4$`], 3,
  R`Dùng $|a|+|b|\ge|a+b|$: $|x+3|+|2-x|\ge|x+3+2-x|=5$. Vậy $M\ge6$, dấu bằng khi $-3\le x\le2$.`, { verify: '(()=>{let m=1e9;for(let k=-1000;k<=1000;k++){const x=k/100;m=Math.min(m,Math.abs(x+3)+Math.abs(2-x)+1)}return Math.round(m*1e6)/1e6})()' }), 'VD', 'Tìm giá trị nhỏ nhất của tổng hai giá trị tuyệt đối', 'Giá trị tuyệt đối của số thực'));
chk((() => { let m = 0; for (let x = -100; x <= 100; x += 0.5) m = Math.max(m, (4 * Math.abs(x) + 9) / (Math.abs(x) + 2)); return near(m, 4.5); })(), 'gioi2: max = 9/2');
T3.push(nhan(mc(R`Giá trị lớn nhất của biểu thức $C=\dfrac{4|x|+9}{|x|+2}$ là`, R`$\dfrac92$`, [R`$4$`, R`$5$`, R`$\dfrac{13}{3}$`], 1,
  R`$C=4+\dfrac{1}{|x|+2}$. Vì $|x|+2\ge2$ nên $C\le4+\dfrac12=\dfrac92$, dấu bằng khi $x=0$.`), 'VDC', 'Tìm giá trị lớn nhất của phân thức chứa giá trị tuyệt đối', 'Giá trị tuyệt đối; so sánh phân số'));
T3.push(nhan(mc(R`Có bao nhiêu số nguyên $x$ thỏa mãn $|2x-1|\le5$?`, R`$6$`, [R`$5$`, R`$7$`, R`$4$`], 2,
  R`$|2x-1|\le5$ khi $-5\le 2x-1\le5$, tức là $-2\le x\le3$. Có $6$ số nguyên.`, { verify: 'Array.from({length:41},(_,i)=>i-20).filter(x=>Math.abs(2*x-1)<=5).length' }), 'VD', 'Giải bất đẳng thức chứa giá trị tuyệt đối trên tập số nguyên', 'Giá trị tuyệt đối của số thực'));
{ const a = 1 / 2027; chk(near(Math.abs(a - 1 / 7) + Math.abs(a - 1 / 8), 15 / 56 - 2 / 2027), 'gioi4'); }
T3.push(nhan(mc(R`Giá trị của biểu thức $A=\left|a-\dfrac17\right|+\left|a-\dfrac18\right|$ tại $a=\dfrac{1}{2027}$ là`, R`$\dfrac{15}{56}-\dfrac{2}{2027}$`, [R`$\dfrac{2}{2027}-\dfrac{15}{56}$`, R`$\dfrac{1}{56}$`, R`$\dfrac{15}{56}$`], 0,
  R`Vì $a<\dfrac18<\dfrac17$ nên $A=\left(\dfrac17-a\right)+\left(\dfrac18-a\right)=\dfrac{15}{56}-2a=\dfrac{15}{56}-\dfrac{2}{2027}$.`), 'VD', 'Phá dấu giá trị tuyệt đối để tính giá trị biểu thức', 'Giá trị tuyệt đối của số thực'));
T3.push(nhan(mc(R`Biết các số thực $x$, $y$ thỏa mãn $\left(2|x|-4\right)^{2026}+\sqrt{x^2-y-7}\le0$. Giá trị của $y$ là`, R`$-3$`, [R`$3$`, R`$11$`, R`$-11$`], 0,
  R`Cả hai số hạng đều không âm nên mỗi số hạng bằng $0$: $|x|=2$ và $x^2-y-7=0$. Suy ra $y=4-7=-3$.`, { verify: '2*2-7' }), 'VDC', 'Tổng các số không âm không vượt quá 0', 'Lũy thừa bậc chẵn; căn bậc hai số học'));
T3.push(nhan(mc(R`Có bao nhiêu cặp số nguyên $(x;y)$ thỏa mãn $(3-x)(x+1)=|y-2|$?`, R`$8$`, [R`$5$`, R`$10$`, R`$4$`], 2,
  R`Vế phải không âm nên $-1\le x\le3$. Với $x=-1$ hoặc $x=3$: $y=2$ (2 cặp). Với $x=0;1;2$: vế trái bằng $3;4;3$, mỗi giá trị cho hai giá trị của $y$ (6 cặp). Tổng cộng $8$ cặp.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)for(let y=-100;y<=100;y++)if((3-x)*(x+1)===Math.abs(y-2))c++;return c})()' }), 'VDC', 'Tìm cặp số nguyên thỏa mãn đẳng thức chứa giá trị tuyệt đối', 'Số nguyên; giá trị tuyệt đối'));
T3.push(nhan(mc(R`Một bảng vuông $15\times15$ ô, ban đầu mỗi ô ghi số $1$. Người ta đổi dấu tất cả các ô của hàng thứ $i$ đúng $i$ lần, rồi đổi dấu tất cả các ô của cột thứ $j$ đúng $j+1$ lần ($i,j$ từ $1$ đến $15$). Sau khi thực hiện xong, trên bảng có bao nhiêu số $1$?`, R`$112$`, [R`$113$`, R`$120$`, R`$105$`], 1,
  R`Ô ở hàng $i$, cột $j$ bị đổi dấu $i+j+1$ lần, nên bằng $1$ khi $i+j$ lẻ. Số ô: $8\cdot7+7\cdot8=112$.`,
  { verify: '(()=>{let c=0;for(let i=1;i<=15;i++)for(let j=1;j<=15;j++){let v=1;for(let k=0;k<i+j+1;k++)v=-v;if(v===1)c++}return c})()' }), 'VDC', 'Lập luận chẵn lẻ với lũy thừa của -1', 'Lũy thừa của -1; tư duy logic'));
T3.push(nhan(mc(R`Tam giác $ABC$ có $\widehat A=68^\circ$. Các tia phân giác của góc $B$ và góc $C$ cắt nhau tại $I$ (hình bên). Số đo góc $BIC$ là`, R`$124^\circ$`, [R`$112^\circ$`, R`$56^\circ$`, R`$146^\circ$`], 3,
  R`$\widehat B+\widehat C=112^\circ$ nên $\widehat{IBC}+\widehat{ICB}=56^\circ$. Vậy $\widehat{BIC}=180^\circ-56^\circ=124^\circ$.`, { verify: '180-(180-68)/2', ...img('gioi', 8) }), 'VD', 'Tính góc tạo bởi hai tia phân giác trong tam giác', 'Tổng ba góc của tam giác'));
T3.push(nhan(mc(R`Cho tam giác $ABC$ cân tại $A$. Trên tia đối của tia $BC$ lấy điểm $M$, trên tia đối của tia $CB$ lấy điểm $N$ sao cho $BM=CN$ (hình bên). Khẳng định nào sau đây KHÔNG phải lúc nào cũng đúng?`, R`$AM=MN$`, [R`$\triangle ABM=\triangle ACN$`, R`Tam giác $AMN$ cân tại $A$.`, R`$\widehat{BAM}=\widehat{CAN}$`], 2,
  R`$\widehat{ABM}=\widehat{ACN}$ (kề bù với hai góc đáy bằng nhau), $AB=AC$, $BM=CN$ nên $\triangle ABM=\triangle ACN$, suy ra $AM=AN$ và $\widehat{BAM}=\widehat{CAN}$. Còn $AM=MN$ không phải lúc nào cũng đúng.`, img('gioi', 9)), 'VD', 'Chứng minh tam giác cân bằng hai tam giác bằng nhau', 'Tam giác cân; trường hợp cạnh – góc – cạnh'));
T3.push(nhan(mc(R`Cho tam giác $ABC$ cân tại $A$ có $\widehat{BAC}=100^\circ$. Trên tia đối của tia $BC$ lấy điểm $D$ sao cho $BD=BA$; trên tia đối của tia $CB$ lấy điểm $E$ sao cho $CE=CA$ (hình bên). Số đo góc $DAE$ là`, R`$140^\circ$`, [R`$120^\circ$`, R`$130^\circ$`, R`$160^\circ$`], 0,
  R`$\widehat{ABC}=40^\circ$. Tam giác $ABD$ cân tại $B$ có góc ngoài tại $B$ là $40^\circ$ nên $\widehat D=20^\circ$. Tương tự $\widehat E=20^\circ$. Vậy $\widehat{DAE}=180^\circ-40^\circ=140^\circ$.`, { verify: '180-2*((180-100)/2/2)', ...img('gioi', 10) }), 'VD', 'Tính góc nhờ tam giác cân và góc ngoài', 'Tam giác cân; góc ngoài của tam giác'));
T3.push(nhan(mc(R`Một trường cho $600$ học sinh đăng kí môn tự chọn (mỗi em một môn), biểu diễn bởi biểu đồ hình quạt tròn ở hình bên. Biết quạt "Bóng rổ" có góc ở tâm $144^\circ$, môn Cờ vua chiếm $25\%$, số học sinh chọn Vẽ gấp $1{,}5$ lần số học sinh chọn Đàn. Số học sinh chọn Vẽ là`, R`$126$`, [R`$84$`, R`$210$`, R`$140$`], 3,
  R`Bóng rổ chiếm $\dfrac{144}{360}=40\%$. Vẽ và Đàn chiếm $100\%-40\%-25\%=35\%$. Vẽ bằng $1{,}5$ lần Đàn nên Đàn $14\%$, Vẽ $21\%$. Số học sinh chọn Vẽ: $600\cdot21\%=126$.`, { verify: '600*((100-144/3.6-25)/2.5*1.5)/100', ...img('gioi', 11) }), 'VD', 'Phối hợp góc ở tâm và tỉ lệ phần trăm trong biểu đồ quạt', 'Biểu đồ hình quạt tròn', { thuc_te: true }));
T3.push(nhan(mc(R`Biểu đồ đoạn thẳng ở hình bên cho biết số học sinh tham gia câu lạc bộ Toán của một trường. So với năm liền trước, năm nào có TỈ LỆ PHẦN TRĂM tăng lớn nhất?`, R`Năm $2023$`, [R`Năm $2025$`, R`Năm $2022$`, R`Năm $2024$`], 1,
  R`Tỉ lệ tăng: $2022$ là $25\%$; $2023$ là $\dfrac{15}{50}=30\%$; $2024$ là $20\%$; $2025$ là $\dfrac{21}{78}\approx26{,}9\%$. Lớn nhất là năm $2023$, tuy năm $2025$ tăng nhiều học sinh nhất.`, img('gioi', 12)), 'VD', 'So sánh tỉ lệ tăng từ biểu đồ đoạn thẳng', 'Biểu đồ đoạn thẳng', { thuc_te: true }));
{ const v = [40, 50, 65, 78, 99], p = v.slice(1).map((x, i) => (x - v[i]) / v[i]); chk(p.indexOf(Math.max(...p)) === 1, 'gioi12: tỉ lệ tăng lớn nhất là 2023'); }

T3.push(nhan(tf(R`Cho biểu thức $B=x^4+\sqrt{y-2}+1$.`, [R`Biểu thức $B$ xác định khi $y\ge2$.`, R`Giá trị nhỏ nhất của $B$ là $1$.`, R`Khi $x=-1$ và $y=6$ thì $B=3$.`, R`Có giá trị của $x$, $y$ để $B=0$.`], [true, true, false, false],
  R`a) Đúng vì cần $y-2\ge0$. b) Đúng: $x^4\ge0$, $\sqrt{y-2}\ge0$ nên $B\ge1$, dấu bằng khi $x=0$, $y=2$. c) Sai: $B=1+2+1=4$. d) Sai vì $B\ge1$.`,
  { verify: '(()=>{let m=1e9;for(let x=-3;x<=3;x+=0.5)for(let y=2;y<=10;y+=0.5)m=Math.min(m,x**4+Math.sqrt(y-2)+1);return [!Number.isNaN(Math.sqrt(2-2)),m===1,(-1)**4+Math.sqrt(4)+1===3,m<=0]})()' }), 'VD', 'Xét giá trị nhỏ nhất của biểu thức', 'Lũy thừa bậc chẵn; căn bậc hai số học'));
T3.push(nhan(tf(R`Cho tổng $S=\dfrac12+\dfrac{1}{2^2}+\dfrac{1}{2^3}+\dots+\dfrac{1}{2^{10}}$.`, [R`$2S=1+S-\dfrac{1}{2^{10}}$.`, R`$S=1-\dfrac{1}{2^{10}}$.`, R`$S>1$.`, R`$S=\dfrac{1023}{1024}$.`], [true, true, false, true],
  R`a) Đúng: $2S=1+\dfrac12+\dots+\dfrac{1}{2^9}=1+S-\dfrac{1}{2^{10}}$. b) Đúng, suy ra từ a). c) Sai vì $S<1$. d) Đúng: $1-\dfrac{1}{1024}=\dfrac{1023}{1024}$.`,
  { verify: '(()=>{let S=0;for(let k=1;k<=10;k++)S+=1/2**k;const n=(a,b)=>Math.abs(a-b)<1e-12;return [n(2*S,1+S-1/1024),n(S,1-1/1024),S>1,n(S,1023/1024)]})()' }), 'VD', 'Tính tổng các lũy thừa theo quy luật', 'Lũy thừa của một số hữu tỉ'));
T3.push(nhan(tf(R`Cho tam giác $ABC$ cân tại $A$ có $\widehat{BAC}=70^\circ$, $M$ là trung điểm của $BC$. Kẻ $MH\perp AB$ tại $H$, $MK\perp AC$ tại $K$ (hình bên).`, [R`$\triangle AMB=\triangle AMC$.`, R`$MH=MK$.`, R`$\widehat{HMB}=35^\circ$.`, R`$H$ là trung điểm của $AB$.`], [true, true, true, false],
  R`a) Đúng (c.c.c). b) Đúng: $\triangle AHM=\triangle AKM$ (cạnh huyền – góc nhọn). c) Đúng: $\widehat B=55^\circ$ nên $\widehat{HMB}=90^\circ-55^\circ=35^\circ$. d) Sai: $\widehat{HAM}=35^\circ\ne\widehat{HBM}=55^\circ$ nên $MA\ne MB$, do đó $MH$ không chia đôi $AB$ ($HA>HB$).`,
  { verify: V + '(()=>{const A=[0,1],t=Math.tan(deg(35)),B=[-t,0],C=[t,0],M=[0,0],pr=(P,X,Y)=>add(X,mul(dot(sub(P,X),sub(Y,X))/dot(sub(Y,X),sub(Y,X)),sub(Y,X))),H=pr(M,A,B),K=pr(M,A,C),g=Math.acos(dot(sub(H,M),sub(B,M))/len(sub(H,M))/len(sub(B,M)))*180/Math.PI;return [near(len(sub(A,B)),len(sub(A,C))),near(len(sub(H,M)),len(sub(K,M))),near(g,35),near(len(sub(H,A)),len(sub(H,B)))]})()', ...img('gioi', 15) }), 'VD', 'Chứng minh hai đoạn thẳng bằng nhau trong tam giác cân', 'Tam giác cân; tam giác vuông bằng nhau'));
// V khai báo bằng const nên verify hình học phải là biểu thức: bọc trong hàm
T3[T3.length - 1].verify = '(()=>{' + T3[T3.length - 1].verify.slice(0, V.length) + 'return ' + T3[T3.length - 1].verify.slice(V.length) + '})()';
T3.push(nhan(tf(R`Cho tam giác nhọn $ABC$ có $AB<AC$. Trên tia đối của tia $AB$ lấy điểm $M$ sao cho $AM=AB$; trên tia đối của tia $AC$ lấy điểm $N$ sao cho $AN=AC$. Lấy điểm $F$ thuộc cạnh $BC$ ($F$ khác $B$, $C$), trên tia đối của tia $AF$ lấy điểm $E$ sao cho $AE=AF$ (hình bên).`, [R`$\triangle AMN=\triangle ABC$.`, R`$\widehat{AMN}=\widehat{ACB}$.`, R`$MN\parallel BC$.`, R`Ba điểm $M$, $E$, $N$ thẳng hàng.`], [true, false, true, true],
  R`a) Đúng (c.g.c, hai góc ở $A$ đối đỉnh). b) Sai: $\widehat{AMN}=\widehat{ABC}$, mà $AB<AC$ nên $\widehat{ABC}\ne\widehat{ACB}$. c) Đúng vì có cặp góc so le trong bằng nhau. d) Đúng: $\triangle AME=\triangle ABF$ nên $ME\parallel BF$; qua $M$ chỉ có một đường thẳng song song với $BC$, đó là $MN$.`,
  { verify: '(()=>{' + V + 'const A=[1,3],B=[0,0],C=[5,0],F=[2,0],r=P=>sub(mul(2,A),P),M=r(B),N=r(C),E=r(F),g=(P,Q,S)=>Math.acos(dot(sub(P,Q),sub(S,Q))/len(sub(P,Q))/len(sub(S,Q))),x=(u,v)=>u[0]*v[1]-u[1]*v[0];return [near(len(sub(M,N)),len(sub(B,C))),near(g(A,M,N),g(A,C,B)),near(x(sub(N,M),sub(C,B)),0),near(x(sub(N,M),sub(E,M)),0)]})()', ...img('gioi', 16) }), 'VD', 'Chứng minh song song và thẳng hàng bằng tam giác bằng nhau', 'Trường hợp cạnh – góc – cạnh; đường thẳng song song'));

T3.push(nhan(sa(R`Tính giá trị của tích $P=\left(1+\dfrac12\right)\left(1+\dfrac13\right)\left(1+\dfrac14\right)\cdots\left(1+\dfrac{1}{99}\right)$.`, ['50'],
  R`$P=\dfrac32\cdot\dfrac43\cdot\dfrac54\cdots\dfrac{100}{99}=\dfrac{100}{2}=50$.`, { verify: '(()=>{let p=1;for(let k=2;k<=99;k++)p*=1+1/k;return Math.round(p*1e6)/1e6})()' }), 'VD', 'Tính tích theo quy luật', 'Phép nhân số hữu tỉ'));
T3.push(nhan(sa(R`Tìm $x$, biết $|x+1|+|x+2|+|x+3|=4x$.`, ['6'],
  R`Vế trái không âm nên $4x\ge0$, tức $x\ge0$. Khi đó $3x+6=4x$, suy ra $x=6$.`, { verify: '(()=>{for(let k=-2000;k<=2000;k++){const x=k/20;if(Math.abs(Math.abs(x+1)+Math.abs(x+2)+Math.abs(x+3)-4*x)<1e-9)return x}})()' }), 'VDC', 'Tìm x trong đẳng thức nhiều giá trị tuyệt đối', 'Giá trị tuyệt đối của số thực'));
T3.push(nhan(sa(R`Một sân hình vuông được lát bằng $441$ viên gạch hình vuông cùng kích thước. Các viên nằm trên hai đường chéo màu đen, các viên còn lại màu trắng (hình bên minh họa trường hợp sân $49$ viên). Giá một viên gạch trắng là $30$ nghìn đồng, giá một viên gạch đen bằng $\dfrac75$ giá một viên gạch trắng. Số tiền mua gạch là bao nhiêu NGHÌN đồng?`, ['13722'],
  R`$441=21^2$. Hai đường chéo có chung một viên ở giữa nên số viên đen là $2\cdot21-1=41$, số viên trắng là $400$. Số tiền: $400\cdot30+41\cdot42=13\,722$ nghìn đồng.`,
  { verify: '(()=>{let s=0;for(let i=0;i<21;i++)for(let j=0;j<21;j++)s+=(i===j||i+j===20)?42:30;return s})()', ...img('gioi', 19) }), 'VD', 'Bài toán thực tế đếm số viên gạch và tính tiền', 'Căn bậc hai; phép tính số hữu tỉ', { thuc_te: true }));
T3.push(nhan(sa(R`Có bao nhiêu cặp số nguyên $(x;y)$ thỏa mãn $(x-y+2)^2+3=\dfrac{12}{|x-1|+|x-5|}$?`, ['5'],
  R`$|x-1|+|x-5|\ge4$ nên vế phải không quá $3$, còn vế trái không nhỏ hơn $3$. Do đó cả hai bằng $3$: $1\le x\le5$ và $y=x+2$. Có $5$ cặp.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)for(let y=-200;y<=200;y++)if(Math.abs((x-y+2)**2+3-12/(Math.abs(x-1)+Math.abs(x-5)))<1e-9)c++;return c})()' }), 'VDC', 'Tìm nghiệm nguyên bằng đánh giá hai vế', 'Giá trị tuyệt đối; lũy thừa bậc chẵn'));
T3.push(nhan(sa(R`Cho tam giác $ABC$ vuông cân tại $A$. Qua $A$ kẻ đường thẳng $d$ sao cho $B$ và $C$ nằm cùng phía đối với $d$. Kẻ $BH\perp d$ tại $H$, $CK\perp d$ tại $K$ (hình bên). Biết $BH=7$ cm, $CK=3$ cm. Tính độ dài $HK$ (đơn vị: cm).`, ['10'],
  R`$\widehat{HAB}=\widehat{KCA}$ (cùng phụ với $\widehat{KAC}$) và $AB=AC$ nên $\triangle HAB=\triangle KCA$ (cạnh huyền – góc nhọn). Suy ra $AH=CK=3$, $AK=BH=7$, nên $HK=10$ cm.`, { verify: '7+3', ...img('gioi', 21) }), 'VD', 'Tính độ dài nhờ hai tam giác vuông bằng nhau', 'Các trường hợp bằng nhau của tam giác vuông'));
T3.push(nhan(sa(R`Cho tam giác đều $ABC$. Lấy điểm $D$ trên cạnh $BC$, điểm $E$ trên cạnh $CA$ sao cho $BD=CE$. Gọi $P$ là giao điểm của $AD$ và $BE$ (hình bên). Tính số đo góc $APE$ (đơn vị: độ).`, ['60'],
  R`$\triangle ABD=\triangle BCE$ (c.g.c) nên $\widehat{BAD}=\widehat{CBE}$. Góc $APE$ là góc ngoài của tam giác $ABP$: $\widehat{APE}=\widehat{BAP}+\widehat{ABP}=\widehat{CBE}+\widehat{ABE}=\widehat{ABC}=60^\circ$.`,
  { verify: '(()=>{' + V + 'const B=[0,0],C=[1,0],A=[0.5,Math.sqrt(3)/2],D=[0.35,0],E=add(C,mul(0.35,sub(A,C))),u=sub(D,A),v=sub(E,B);return Math.round(Math.acos(Math.abs(dot(u,v))/len(u)/len(v))*180/Math.PI)})()', ...img('gioi', 22) }), 'VDC', 'Tính góc bằng tam giác bằng nhau và góc ngoài', 'Tam giác đều; trường hợp cạnh – góc – cạnh'));

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): số hữu tỉ, số thực, căn bậc hai, làm tròn, biểu đồ hình quạt tròn, góc và đường thẳng song song, tam giác bằng nhau, tam giác cân.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: tính giá trị biểu thức, tìm x, bài toán thực tế, biểu đồ quạt và đoạn thẳng, song song, tam giác bằng nhau, tam giác cân.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: giá trị lớn nhất, nhỏ nhất, giá trị tuyệt đối, tổng tích theo quy luật, nghiệm nguyên, chứng minh và tính góc trong tam giác, thống kê.',
  },
});
