// Sinh 3 đề Ôn tập học kì I — Toán 6, bộ thứ hai (Đề 4, 5, 6), theo dạng bài của đề cương HK1
// THCS Nguyễn Trãi (Hà Đông, Hà Nội) 2025–2026: Chương I–V (số tự nhiên, tính chia hết, số nguyên,
// hình phẳng trong thực tiễn, tính đối xứng). Cấu trúc 12–4–6, 90 phút.
//   node de-thi/toan-6/sinh-de/on-tap-hk1-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { text, line, wrap, dot, arrow } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, '..');
const FIG = 'hinh/on-tap-hk1-02';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const f1 = (v) => Math.round(v * 10) / 10;
const pts = (a) => a.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');
const poly = (a, fill = 'none', o = {}) => `<polygon points="${pts(a)}" fill="${fill}" stroke="${o.color || '#000'}" stroke-width="${o.w ?? 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
const lab = (x, y, s, o = {}) => text(x, y, s, { size: 19, ...o });
const num = (x, y, s, o = {}) => text(x, y, s, { it: false, size: 16, ...o });
// đường kích thước nằm ngang / thẳng đứng có mũi tên hai đầu
const dimH = (x1, x2, y, s) => { const m = (x1 + x2) / 2, g = 6 + s.length * 4.5; return arrow(m - g, y, x1, y, { w: 1, size: 8 }) + arrow(m + g, y, x2, y, { w: 1, size: 8 }) + num(m, y, s); };
const dimV = (x, y1, y2, s, side = -1) => { const m = (y1 + y2) / 2; return arrow(x, m - 13, x, y1, { w: 1, size: 8 }) + arrow(x, m + 13, x, y2, { w: 1, size: 8 }) + num(x, m, s, { anchor: 'middle' }); };
const PURPLE = '#7a3fb0', GREEN = '#bfe3b4', BLUE = '#1f5fa8';

// lưới tam giác đều cạnh n
function triGrid(n, L, ox = 20, oy = 20) {
  const h = (L * Math.sqrt(3)) / 2, T = [ox + L / 2, oy], A = [ox, oy + h], B = [ox + L, oy + h];
  const P = (a, b) => [T[0] + (a * (A[0] - T[0]) + b * (B[0] - T[0])) / n, T[1] + (a * (A[1] - T[1]) + b * (B[1] - T[1])) / n];
  let s = poly([T, A, B], '#f4ecfb', { color: PURPLE, w: 2.4 });
  for (let k = 1; k < n; k++) {
    s += line(...P(k, 0), ...P(0, k), { color: PURPLE, w: 2 }) + line(...P(0, k), ...P(n - k, k), { color: PURPLE, w: 2 }) + line(...P(k, 0), ...P(k, n - k), { color: PURPLE, w: 2 });
  }
  return wrap(L + 2 * ox, h + 2 * oy, s);
}

// =====================================================================
// HÌNH
// =====================================================================
const H = {};
H['tb-cau-09'] = triGrid(2, 260);
H['gioi-cau-11'] = triGrid(3, 300);
{ // kha câu 12: lưới 3 x 3 ô vuông
  const k = 70, o = 20; let s = '';
  for (let i = 0; i <= 3; i++) s += line(o, o + i * k, o + 3 * k, o + i * k, { color: PURPLE, w: 2.2 }) + line(o + i * k, o, o + i * k, o + 3 * k, { color: PURPLE, w: 2.2 });
  H['kha-cau-12'] = wrap(3 * k + 2 * o, 3 * k + 2 * o, s);
}
{ // tb câu 15: hình chữ nhật ABCD, AB = 16, BC = 8, AM = CN = 5
  const k = 24, X = (u) => 50 + u * k, Y = (v) => 70 + (8 - v) * k;
  const A = [X(0), Y(8)], B = [X(16), Y(8)], C = [X(16), Y(0)], D = [X(0), Y(0)], M = [X(5), Y(8)], N = [X(11), Y(0)];
  let s = poly([M, B, N, D], '#dbe9f7', { w: 0 }) + poly([A, B, C, D]) + line(...D, ...M, { color: BLUE, w: 2.2 }) + line(...B, ...N, { color: BLUE, w: 2.2 });
  s += dot(...M) + dot(...N);
  s += lab(A[0] - 12, A[1] - 10, 'A') + lab(B[0] + 12, B[1] - 10, 'B') + lab(C[0] + 12, C[1] + 12, 'C') + lab(D[0] - 12, D[1] + 12, 'D') + lab(M[0], M[1] - 14, 'M') + lab(N[0], N[1] + 16, 'N');
  s += num((A[0] + M[0]) / 2, A[1] - 14, '5 cm') + num((N[0] + C[0]) / 2, C[1] + 16, '5 cm') + num(A[0] - 26, (A[1] + D[1]) / 2, '8 cm', { anchor: 'middle' });
  s += line(A[0], A[1] - 6, A[0], A[1] - 44, { w: 0.8 }) + line(B[0], B[1] - 6, B[0], B[1] - 44, { w: 0.8 }) + dimH(A[0], B[0], A[1] - 38, '16 cm');
  H['tb-cau-15'] = wrap(X(16) + 40, Y(0) + 34, s);
}
{ // tb câu 21: mảnh đất HCN 16 m x 10 m, vườn hoa hình thoi nối trung điểm các cạnh
  const k = 20, x0 = 50, y0 = 20, W = 16 * k, Hh = 10 * k;
  const P = [[x0 + W / 2, y0], [x0 + W, y0 + Hh / 2], [x0 + W / 2, y0 + Hh], [x0, y0 + Hh / 2]];
  let s = poly([[x0, y0], [x0 + W, y0], [x0 + W, y0 + Hh], [x0, y0 + Hh]], '#f3ead6', { w: 2.2 }) + poly(P, '#f6c1d6', { color: '#b0306a', w: 2 });
  s += P.map((p) => dot(...p)).join('') + num(x0 + W / 2, y0 + Hh / 2, 'Vườn hoa', { fill: '#8a1f50' });
  s += line(x0, y0 + Hh + 6, x0, y0 + Hh + 34, { w: 0.8 }) + line(x0 + W, y0 + Hh + 6, x0 + W, y0 + Hh + 34, { w: 0.8 }) + dimH(x0, x0 + W, y0 + Hh + 28, '16 m');
  s += line(x0 - 6, y0, x0 - 36, y0, { w: 0.8 }) + line(x0 - 6, y0 + Hh, x0 - 36, y0 + Hh, { w: 0.8 }) + dimV(x0 - 28, y0, y0 + Hh, '10 m');
  H['tb-cau-21'] = wrap(x0 + W + 20, y0 + Hh + 50, s);
}
{ // kha câu 16: ba hình vuông bằng nhau ghép thành hình chữ nhật ADEK; hình bình hành BDGK
  const k = 90, x0 = 30, y0 = 30, T = (i) => [x0 + i * k, y0], Bt = (i) => [x0 + i * k, y0 + k];
  const [A, B, C, D] = [0, 1, 2, 3].map(T), [K, Hh, G, E] = [0, 1, 2, 3].map(Bt);
  let s = poly([B, D, G, K], '#dbe9f7', { w: 0 }) + poly([A, D, E, K]) + line(...B, ...Hh) + line(...C, ...G) + line(...B, ...K, { color: BLUE, w: 2.4 }) + line(...D, ...G, { color: BLUE, w: 2.4 });
  s += lab(A[0] - 10, A[1] - 12, 'A') + lab(B[0], B[1] - 13, 'B') + lab(C[0], C[1] - 13, 'C') + lab(D[0] + 10, D[1] - 12, 'D');
  s += lab(K[0] - 10, K[1] + 14, 'K') + lab(Hh[0], Hh[1] + 15, 'H') + lab(G[0], G[1] + 15, 'G') + lab(E[0] + 10, E[1] + 14, 'E');
  H['kha-cau-16'] = wrap(3 * k + 2 * x0, k + 2 * y0, s);
}
{ // kha câu 21: vườn HCN 20 m x 12 m, hai lối đi rộng 1 m vuông góc ở giữa
  const k = 18, x0 = 50, y0 = 20, W = 20 * k, Hh = 12 * k, cx = x0 + 9.5 * k, cy = y0 + 5.5 * k;
  let s = poly([[x0, y0], [x0 + W, y0], [x0 + W, y0 + Hh], [x0, y0 + Hh]], GREEN, { w: 2.2 });
  s += `<rect x="${cx}" y="${y0}" width="${k}" height="${Hh}" fill="#fff" stroke="#555" stroke-width="1.2"/><rect x="${x0}" y="${cy}" width="${W}" height="${k}" fill="#fff" stroke="#555" stroke-width="1.2"/><rect x="${cx}" y="${cy}" width="${k}" height="${k}" fill="#fff"/>`;
  s += num(x0 + 4.5 * k, cy + k / 2, 'Lối đi rộng 1 m', { size: 14 });
  s += line(x0, y0 + Hh + 6, x0, y0 + Hh + 34, { w: 0.8 }) + line(x0 + W, y0 + Hh + 6, x0 + W, y0 + Hh + 34, { w: 0.8 }) + dimH(x0, x0 + W, y0 + Hh + 28, '20 m');
  s += line(x0 - 6, y0, x0 - 36, y0, { w: 0.8 }) + line(x0 - 6, y0 + Hh, x0 - 36, y0 + Hh, { w: 0.8 }) + dimV(x0 - 28, y0, y0 + Hh, '12 m');
  H['kha-cau-21'] = wrap(x0 + W + 20, y0 + Hh + 50, s);
}
{ // gioi câu 10: mảnh đất HCN chia thành một hình vuông và một hình chữ nhật (không ghi số đo)
  const k = 4.4, x0 = 20, y0 = 20, W = 70 * k, Hh = 30 * k;
  let s = poly([[x0, y0], [x0 + 30 * k, y0], [x0 + 30 * k, y0 + Hh], [x0, y0 + Hh]], '#cfe3ff', { w: 0 }) + poly([[x0 + 30 * k, y0], [x0 + W, y0], [x0 + W, y0 + Hh], [x0 + 30 * k, y0 + Hh]], '#ffe2b8', { w: 0 });
  s += poly([[x0, y0], [x0 + W, y0], [x0 + W, y0 + Hh], [x0, y0 + Hh]], 'none', { w: 2.2 }) + line(x0 + 30 * k, y0, x0 + 30 * k, y0 + Hh, { dash: '8 5', w: 2 });
  s += num(x0 + 15 * k, y0 + Hh / 2, 'Hình vuông') + num(x0 + 50 * k, y0 + Hh / 2, 'Hình chữ nhật');
  H['gioi-cau-10'] = wrap(W + 2 * x0, Hh + 2 * y0, s);
}
{ // gioi câu 12: dãy chữ cái in hoa
  const L = ['H', 'A', 'N', 'S', 'X', 'T', 'Z', 'O']; let s = '';
  L.forEach((c, i) => { s += `<text x="${45 + i * 70}" y="72" font-family="Arial" font-weight="bold" font-size="64" text-anchor="middle" fill="#2a8fbd">${c}</text>`; });
  H['gioi-cau-12'] = wrap(580, 100, s);
}
{ // gioi câu 15: mảnh đất HCN 24 m x 16 m, vườn hoa hình thoi ABCD, BD = 12 m
  const k = 14, x0 = 50, y0 = 20, X = (u) => x0 + u * k, Y = (v) => y0 + (16 - v) * k;
  const A = [X(2), Y(8)], C = [X(22), Y(8)], B = [X(12), Y(14)], D = [X(12), Y(2)];
  let s = poly([[X(0), Y(16)], [X(24), Y(16)], [X(24), Y(0)], [X(0), Y(0)]], '#f3ead6', { w: 2.2 }) + poly([A, B, C, D], '#f6c1d6', { color: '#b0306a', w: 2 });
  s += line(...A, ...C, { dash: '6 4', w: 1.4 }) + line(...B, ...D, { dash: '6 4', w: 1.4 }) + [A, B, C, D].map((p) => dot(...p)).join('');
  s += lab(A[0] - 14, A[1], 'A') + lab(B[0] + 12, B[1] - 8, 'B') + lab(C[0] + 14, C[1], 'C') + lab(D[0] + 12, D[1] + 8, 'D');
  s += line(X(0), Y(0) + 6, X(0), Y(0) + 34, { w: 0.8 }) + line(X(24), Y(0) + 6, X(24), Y(0) + 34, { w: 0.8 }) + dimH(X(0), X(24), Y(0) + 28, '24 m');
  s += line(X(0) - 6, Y(16), X(0) - 36, Y(16), { w: 0.8 }) + line(X(0) - 6, Y(0), X(0) - 36, Y(0), { w: 0.8 }) + dimV(X(0) - 28, Y(16), Y(0), '16 m');
  H['gioi-cau-15'] = wrap(X(24) + 20, Y(0) + 50, s);
}
{ // gioi câu 16: lục giác đều ABCDEF tâm O, cạnh 4 cm
  const r = 100, O = [140, 115], P = (deg) => [O[0] + r * Math.cos((deg * Math.PI) / 180), O[1] - r * Math.sin((deg * Math.PI) / 180)];
  const V6 = { A: P(180), B: P(120), C: P(60), D: P(0), E: P(-60), F: P(-120) };
  let s = poly(Object.values(V6), '#eef5ff', { w: 2.2 }) + Object.values(V6).map((p) => line(...O, ...p, { w: 1.4, color: '#444' })).join('') + dot(...O);
  const off = { A: [-14, 0], B: [-8, -13], C: [8, -13], D: [14, 0], E: [8, 14], F: [-8, 14] };
  for (const [n, p] of Object.entries(V6)) s += lab(p[0] + off[n][0], p[1] + off[n][1], n);
  s += lab(O[0] + 20, O[1] - 12, 'O') + num((V6.B[0] + V6.C[0]) / 2, V6.B[1] - 14, '4 cm');
  H['gioi-cau-16'] = wrap(280, 230, s);
}
{ // gioi câu 21: từ tấm HCN 30 m x 12 m cắt hai tam giác vuông ở hai góc trên để được hình thang cân
  const k = 12, x0 = 50, y0 = 40, X = (u) => x0 + u * k, Y = (v) => y0 + (12 - v) * k;
  let s = poly([[X(0), Y(12)], [X(6), Y(12)], [X(0), Y(0)]], '#d9d9d9', { w: 0 }) + poly([[X(24), Y(12)], [X(30), Y(12)], [X(30), Y(0)]], '#d9d9d9', { w: 0 });
  s += poly([[X(6), Y(12)], [X(24), Y(12)], [X(30), Y(0)], [X(0), Y(0)]], GREEN, { w: 2.2 }) + poly([[X(0), Y(12)], [X(30), Y(12)], [X(30), Y(0)], [X(0), Y(0)]], 'none', { w: 1.2, dash: '6 4' });
  s += line(X(6), Y(12) - 6, X(6), Y(12) - 30, { w: 0.8 }) + line(X(24), Y(12) - 6, X(24), Y(12) - 30, { w: 0.8 }) + dimH(X(6), X(24), Y(12) - 24, '18 m');
  s += line(X(0), Y(0) + 6, X(0), Y(0) + 34, { w: 0.8 }) + line(X(30), Y(0) + 6, X(30), Y(0) + 34, { w: 0.8 }) + dimH(X(0), X(30), Y(0) + 28, '30 m');
  s += line(X(30) + 6, Y(12), X(30) + 36, Y(12), { w: 0.8 }) + line(X(30) + 6, Y(0), X(30) + 36, Y(0), { w: 0.8 }) + dimV(X(30) + 28, Y(12), Y(0), '12 m');
  s += num(X(2.2), Y(9.6), 'cắt bỏ', { size: 13, fill: '#555' }) + num(X(27.8), Y(9.6), 'cắt bỏ', { size: 13, fill: '#555' });
  H['gioi-cau-21'] = wrap(X(30) + 60, Y(0) + 50, s);
}

// =====================================================================
// MỨC ĐỘ 1 — Đề 4
// =====================================================================
const T1 = [];
T1.push(mc(R`Kết quả của phép tính $3^5\cdot 17-3^5\cdot 14$ là`,
  R`$3^6$`, [R`$3^5$`, R`$3^{15}$`, R`$9^5$`], 0,
  R`Áp dụng tính chất phân phối: $3^5\cdot 17-3^5\cdot 14=3^5\cdot(17-14)=3^5\cdot 3=3^6$. Phương án $3^5$ quên nhân với thừa số $3$; phương án $3^{15}$ nhân nhầm hai số mũ $5\cdot 3$.`));
T1.push(mc(R`Chữ số thích hợp thay cho dấu $*$ để số $\overline{2*6}$ chia hết cho $9$ là`,
  '$1$', ['$3$', '$7$', '$4$'], 2,
  R`Số $\overline{2*6}$ chia hết cho $9$ khi tổng các chữ số $2+*+6=8+*$ chia hết cho $9$. Vì $*$ là chữ số ($0\le *\le 9$) nên $8\le 8+*\le 17$, do đó $8+*=9$, tức $*=1$. Phương án $4$ cho số $246$ chỉ chia hết cho $3$, không chia hết cho $9$.`,
  { verify: '[1,3,7,4].find(d=>(200+10*d+6)%9===0)' }));
T1.push(mc(R`Trong các số sau, số nào là số nguyên tố?`,
  '$97$', ['$51$', '$57$', '$91$'], 3,
  R`$51=3\cdot 17$; $57=3\cdot 19$; $91=7\cdot 13$ đều là hợp số. Số $97$ không chia hết cho các số nguyên tố $2;3;5;7$ (và $11\cdot 11=121>97$) nên $97$ là số nguyên tố.`,
  { verify: '[97,51,57,91].find(n=>{for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true})' }));
T1.push(mc(R`$\text{ƯCLN}(24,40,56)$ bằng`,
  '$8$', ['$4$', '$2$', '$840$'], 1,
  R`$24=2^3\cdot 3$; $40=2^3\cdot 5$; $56=2^3\cdot 7$. Thừa số nguyên tố chung là $2$ với số mũ nhỏ nhất $3$, nên $\text{ƯCLN}(24,40,56)=2^3=8$. Phương án $4$, $2$ chỉ là ước chung (không lớn nhất); $840$ là $\text{BCNN}(24,40,56)$.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;return g(g(24,40),56)})()' }));
T1.push(mc(R`Kết quả phân tích số $120$ ra thừa số nguyên tố là`,
  R`$2^3\cdot 3\cdot 5$`, [R`$2^2\cdot 3\cdot 10$`, R`$2^3\cdot 15$`, R`$2\cdot 3\cdot 4\cdot 5$`], 2,
  R`$120=2\cdot 60=2\cdot 2\cdot 30=2\cdot 2\cdot 2\cdot 15=2^3\cdot 3\cdot 5$. Các phương án khác đều có tích bằng $120$ nhưng chứa thừa số không phải số nguyên tố ($10$; $15$; $4$).`));
T1.push(mc(R`Tập hợp các ước của $-8$ là`,
  R`$\{-8;-4;-2;-1;1;2;4;8\}$`, [R`$\{1;2;4;8\}$`, R`$\{-1;-2;-4;-8\}$`, R`$\{-8;-4;-2;-1;0;1;2;4;8\}$`], 0,
  R`Các ước của $-8$ gồm các ước dương $1;2;4;8$ và các số đối của chúng $-1;-2;-4;-8$. Số $0$ không là ước của bất kì số nào.`));
T1.push(mc(R`Kết quả của phép tính $(-4)\cdot(-25)\cdot(-3)$ là`,
  '$-300$', ['$300$', '$-32$', '$32$'], 1,
  R`$(-4)\cdot(-25)=100$; $100\cdot(-3)=-300$. (Tích của ba số nguyên âm là một số nguyên âm.) Phương án $300$ sai dấu; phương án $-32$ là tổng $(-4)+(-25)+(-3)$.`,
  { verify: '(-4)*(-25)*(-3)' }));
T1.push(mc(R`Nhiệt độ ở một trạm nghiên cứu tại Nam Cực lúc $6$ giờ sáng là $-25^\circ\mathrm{C}$, lúc $12$ giờ trưa là $-9^\circ\mathrm{C}$. Từ $6$ giờ đến $12$ giờ, nhiệt độ đã tăng thêm bao nhiêu độ C?`,
  '$16$', ['$-16$', '$34$', '$-34$'], 3,
  R`Nhiệt độ tăng thêm: $-9-(-25)=-9+25=16$ (độ C). Phương án $34$ do tính nhầm $9+25$; phương án $-16$ do lấy $-25-(-9)$.`,
  { verify: '-9-(-25)' }));
T1.push(mc(R`Số hình tam giác đều có trong hình bên là`,
  '$5$', ['$4$', '$3$', '$6$'], 1,
  R`Hình gồm $4$ tam giác đều nhỏ (ba tam giác "đỉnh hướng lên" và một tam giác "đỉnh hướng xuống" ở giữa) và $1$ tam giác đều lớn bao ngoài. Tổng cộng có $4+1=5$ tam giác đều. Phương án $4$ quên đếm tam giác lớn.`,
  { verify: '4+1', ...img('tb', 9) }));
T1.push(mc(R`Nền một căn phòng hình chữ nhật có chiều dài $8$ m, chiều rộng $6$ m. Người ta lát nền bằng loại gạch hình vuông cạnh $40$ cm (coi như không có mạch vữa và không phải cắt gạch). Số viên gạch cần dùng là`,
  '$300$', ['$120$', '$3000$', '$30$'], 0,
  R`Diện tích nền nhà: $800\cdot 600=480\,000\ \text{cm}^2$. Diện tích một viên gạch: $40\cdot 40=1600\ \text{cm}^2$. Số viên gạch: $480\,000:1600=300$ viên. Phương án $120$ do lấy $48:0{,}4$ (chia cho cạnh viên gạch thay vì diện tích); phương án $3000$, $30$ do đổi đơn vị sai.`,
  { verify: '800*600/(40*40)' }));
T1.push(mc(R`Một hình bình hành có độ dài một cạnh là $12$ cm, chiều cao tương ứng với cạnh đó là $5$ cm. Diện tích hình bình hành đó (đơn vị: $\text{cm}^2$) là`,
  '$60$', ['$30$', '$34$', '$17$'], 3,
  R`Diện tích hình bình hành bằng độ dài cạnh nhân với chiều cao tương ứng: $12\cdot 5=60\ \text{cm}^2$. Phương án $30$ chia đôi nhầm như diện tích tam giác; phương án $34=2\cdot(12+5)$ là cách tính chu vi hình chữ nhật.`,
  { verify: '12*5' }));
T1.push(mc(R`Hình nào sau đây có trục đối xứng nhưng không có tâm đối xứng?`,
  'Tam giác đều', ['Hình chữ nhật', 'Hình thoi', 'Hình bình hành không có góc vuông và có hai cạnh kề không bằng nhau'], 2,
  R`Tam giác đều có $3$ trục đối xứng nhưng không có tâm đối xứng. Hình chữ nhật và hình thoi vừa có trục đối xứng vừa có tâm đối xứng. Hình bình hành (không là hình chữ nhật, không là hình thoi) có tâm đối xứng nhưng không có trục đối xứng.`));

T1.push(tf(R`Cho hai số $42$ và $70$.`,
  [R`$42=2\cdot 3\cdot 7$.`, R`$\text{ƯCLN}(42,70)=14$.`, R`$\text{BCNN}(42,70)=420$.`, R`Hai số $42$ và $70$ có đúng $4$ ước chung là số tự nhiên.`],
  [true, true, false, true],
  R`a) Đúng: $42=2\cdot 21=2\cdot 3\cdot 7$.
b) Đúng: $70=2\cdot 5\cdot 7$, thừa số nguyên tố chung là $2$ và $7$, nên $\text{ƯCLN}(42,70)=2\cdot 7=14$.
c) Sai: $\text{BCNN}(42,70)=2\cdot 3\cdot 5\cdot 7=210$.
d) Đúng: các ước chung là các ước của $\text{ƯCLN}=14$: $1;2;7;14$ — có $4$ số.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;return [2*3*7===42, g(42,70)===14, 42*70/g(42,70)===420, [...Array(71).keys()].filter(d=>d>0&&42%d===0&&70%d===0).length===4]})()' }));
T1.push(tf(R`Xét tính đúng sai của các khẳng định sau:`,
  [R`Số đối của $-(-7)$ là $-7$.`, R`Tổng các số nguyên $x$ thỏa mãn $-5<x\le 5$ bằng $5$.`, R`$(-3)^3=27$.`, R`Tích của $15$ số nguyên âm là một số nguyên dương.`],
  [true, true, false, false],
  R`a) Đúng: $-(-7)=7$, số đối của $7$ là $-7$.
b) Đúng: $x\in\{-4;-3;\dots;4;5\}$. Các cặp số đối có tổng bằng $0$, còn lại số $5$, nên tổng bằng $5$.
c) Sai: $(-3)^3=(-3)\cdot(-3)\cdot(-3)=-27$.
d) Sai: tích của một số lẻ ($15$) số nguyên âm là một số nguyên âm.`,
  { verify: '(()=>{let s=0;for(let x=-4;x<=5;x++)s+=x;return [-(-(-7))===-7, s===5, (-3)**3===27, (-1)**15>0]})()' }));
T1.push(tf(R`Cho hình chữ nhật $ABCD$ có $AB=16$ cm, $BC=8$ cm. Trên cạnh $AB$ lấy điểm $M$, trên cạnh $CD$ lấy điểm $N$ sao cho $AM=CN=5$ cm. Nối $DM$, $BN$ ta được hình bình hành $MBND$ (hình bên).`,
  [R`$MB=11$ cm.`, R`Diện tích hình chữ nhật $ABCD$ là $128\ \text{cm}^2$.`, R`Diện tích hình bình hành $MBND$ là $88\ \text{cm}^2$.`, R`Tổng diện tích hai tam giác $AMD$ và $BCN$ là $20\ \text{cm}^2$.`],
  [true, true, true, false],
  R`a) Đúng: $MB=AB-AM=16-5=11$ cm.
b) Đúng: $S_{ABCD}=16\cdot 8=128\ \text{cm}^2$.
c) Đúng: hình bình hành $MBND$ có cạnh $MB=11$ cm, chiều cao tương ứng bằng $BC=8$ cm, nên diện tích là $11\cdot 8=88\ \text{cm}^2$.
d) Sai: tổng diện tích hai tam giác là $128-88=40\ \text{cm}^2$ (mỗi tam giác có diện tích $\dfrac{5\cdot 8}{2}=20\ \text{cm}^2$).`,
  { verify: '[16-5===11, 16*8===128, (16-5)*8===88, 16*8-(16-5)*8===20]', ...img('tb', 15) }));
T1.push(tf(R`Xét tính đúng sai của các khẳng định sau về tính đối xứng của hình:`,
  ['Tam giác đều có ba trục đối xứng.', 'Hình chữ nhật (không phải hình vuông) có bốn trục đối xứng.', 'Hình lục giác đều có tâm đối xứng.', 'Hình thang cân có tâm đối xứng.'],
  [true, false, true, false],
  R`a) Đúng: mỗi đường thẳng đi qua một đỉnh và trung điểm cạnh đối diện là một trục đối xứng của tam giác đều.
b) Sai: hình chữ nhật (không phải hình vuông) chỉ có hai trục đối xứng là hai đường thẳng đi qua trung điểm của hai cặp cạnh đối.
c) Đúng: tâm đối xứng của lục giác đều là giao điểm của ba đường chéo chính.
d) Sai: hình thang cân chỉ có một trục đối xứng, không có tâm đối xứng.`,
  { verify: '(()=>{const truc={tamGiacDeu:3,hinhChuNhat:2},tam={lucGiacDeu:true,thangCan:false};return [truc.tamGiacDeu===3, truc.hinhChuNhat===4, tam.lucGiacDeu, tam.thangCan]})()' }));

T1.push(sa(R`Tính một cách hợp lí: $27\cdot 63+27\cdot 37$.`, ['2700'],
  R`$27\cdot 63+27\cdot 37=27\cdot(63+37)=27\cdot 100=2700$.`,
  { verify: '27*63+27*37' }));
T1.push(sa(R`Tìm số tự nhiên $x$, biết $3^{2x-4}=81$.`, ['4'],
  R`$81=3^4$ nên $3^{2x-4}=3^4\Rightarrow 2x-4=4\Rightarrow 2x=8\Rightarrow x=4$.`,
  { verify: '(()=>{const s=[];for(let x=2;x<=20;x++)if(3**(2*x-4)===81)s.push(x);return s.length===1?s[0]:NaN})()' }));
T1.push(sa(R`Tìm số nguyên $x$, biết $2x-17=-45$.`, ['-14'],
  R`$2x=-45+17=-28\Rightarrow x=-28:2=-14$.`,
  { verify: '(()=>{for(let x=-100;x<=100;x++)if(2*x-17===-45)return x})()' }));
T1.push(sa(R`Cô giáo có $48$ quyển vở, $60$ chiếc bút bi và $84$ tập giấy kiểm tra. Cô muốn chia đều số vở, bút, giấy đó thành các phần thưởng như nhau (mỗi loại đều được chia hết). Hỏi có thể chia được nhiều nhất bao nhiêu phần thưởng?`, ['12'],
  R`Số phần thưởng là ước chung của $48$, $60$ và $84$; nhiều nhất là $\text{ƯCLN}(48,60,84)$.
$48=2^4\cdot 3$; $60=2^2\cdot 3\cdot 5$; $84=2^2\cdot 3\cdot 7$, nên $\text{ƯCLN}(48,60,84)=2^2\cdot 3=12$.
Vậy chia được nhiều nhất $12$ phần thưởng (mỗi phần có $4$ quyển vở, $5$ bút, $7$ tập giấy).`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;return g(g(48,60),84)})()' }));
T1.push(sa(R`Một mảnh đất hình chữ nhật có chiều dài $16$ m, chiều rộng $10$ m. Người ta làm một vườn hoa hình thoi có bốn đỉnh là trung điểm bốn cạnh của mảnh đất (hình bên). Tính diện tích phần đất còn lại không làm vườn hoa (đơn vị: $\text{m}^2$).`, ['80'],
  R`Hai đường chéo của hình thoi có độ dài bằng chiều dài và chiều rộng của mảnh đất: $16$ m và $10$ m. Diện tích vườn hoa: $\dfrac{16\cdot 10}{2}=80\ \text{m}^2$. Diện tích mảnh đất: $16\cdot 10=160\ \text{m}^2$. Phần còn lại: $160-80=80\ \text{m}^2$.`,
  { verify: '16*10-16*10/2', ...img('tb', 21) }));
T1.push(sa(R`Số học sinh khối 6 của một trường khi xếp hàng $10$, hàng $12$ hay hàng $15$ đều thiếu $1$ bạn. Biết số học sinh đó trong khoảng từ $150$ đến $200$ bạn. Tính số học sinh khối 6 của trường.`, ['179'],
  R`Gọi số học sinh là $x$. Vì xếp hàng $10$, $12$, $15$ đều thiếu $1$ bạn nên $x+1$ chia hết cho $10$, $12$, $15$, tức $x+1\in\text{BC}(10,12,15)$.
$\text{BCNN}(10,12,15)=60$, nên $x+1\in\{60;120;180;240;\dots\}$. Vì $150\le x\le 200$ nên $151\le x+1\le 201$, suy ra $x+1=180$, $x=179$.`,
  { verify: '(()=>{const s=[];for(let x=150;x<=200;x++)if([10,12,15].every(d=>(x+1)%d===0))s.push(x);return s.length===1?s[0]:NaN})()' }));

// =====================================================================
// MỨC ĐỘ 2 — Đề 5
// =====================================================================
const T2 = [];
T2.push(mc(R`Giá trị của biểu thức $2^{10}:2^7+3^2\cdot 3-5^0$ là`,
  '$34$', ['$35$', '$16$', '$30$'], 1,
  R`$2^{10}:2^7=2^{10-7}=2^3=8$; $3^2\cdot 3=3^3=27$; $5^0=1$. Giá trị biểu thức: $8+27-1=34$. Phương án $35$ do coi $5^0=0$; phương án $30$ do coi $5^0=5$; phương án $16$ do tính sai $3^2\cdot 3=9$.`,
  { verify: '2**10/2**7+3**2*3-5**0' }));
T2.push(mc(R`Có bao nhiêu chữ số thay cho dấu $*$ để số $\overline{3*5}$ chia hết cho $3$ nhưng không chia hết cho $9$?`,
  '$2$', ['$3$', '$1$', '$4$'], 3,
  R`Tổng các chữ số là $3+*+5=8+*$. Số chia hết cho $3$ khi $8+*\in\{9;12;15\}$, tức $*\in\{1;4;7\}$. Với $*=1$ tổng bằng $9$ nên số $315$ chia hết cho $9$ (loại). Còn lại $*=4$ hoặc $*=7$: có $2$ chữ số. Phương án $3$ quên loại trường hợp chia hết cho $9$.`,
  { verify: '[...Array(10).keys()].filter(d=>(300+10*d+5)%3===0&&(300+10*d+5)%9!==0).length' }));
T2.push(mc(R`Cho $M=15a+35b$ với $a$, $b$ là các số tự nhiên. Khẳng định nào sau đây luôn đúng?`,
  R`$M$ chia hết cho $5$`, [R`$M$ chia hết cho $3$`, R`$M$ chia hết cho $7$`, R`$M$ chia hết cho $15$`], 0,
  R`$15a$ và $35b$ đều chia hết cho $5$ nên $M=15a+35b$ chia hết cho $5$ (cũng có $M=5(3a+7b)$). Các khẳng định khác không luôn đúng: với $a=0$, $b=1$ thì $M=35$ không chia hết cho $3$ và $15$; với $a=1$, $b=0$ thì $M=15$ không chia hết cho $7$.`));
T2.push(mc(R`Số tự nhiên $a$ lớn nhất thỏa mãn $126$ chia hết cho $a$ và $210$ chia hết cho $a$ là`,
  '$42$', ['$21$', '$14$', '$630$'], 2,
  R`$a$ là ước chung lớn nhất của $126$ và $210$. $126=2\cdot 3^2\cdot 7$; $210=2\cdot 3\cdot 5\cdot 7$, nên $a=\text{ƯCLN}(126,210)=2\cdot 3\cdot 7=42$. Phương án $21$, $14$ là ước chung nhưng không lớn nhất; $630=\text{BCNN}(126,210)$.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;return g(126,210)})()' }));
T2.push(mc(R`Số $A=2^3\cdot 3^2\cdot 5$ có bao nhiêu ước số tự nhiên?`,
  '$24$', ['$6$', '$12$', '$360$'], 0,
  R`Mỗi ước của $A$ có dạng $2^m\cdot 3^n\cdot 5^p$ với $m\in\{0;1;2;3\}$, $n\in\{0;1;2\}$, $p\in\{0;1\}$. Số ước là $(3+1)\cdot(2+1)\cdot(1+1)=24$. Phương án $6=3+2+1$ cộng các số mũ; $360$ là giá trị của $A$.`,
  { verify: '[...Array(361).keys()].filter(d=>d>0&&360%d===0).length' }));
T2.push(mc(R`Tổng các số nguyên $x$ thỏa mãn $-12<x\le 10$ là`,
  '$-11$', ['$11$', '$-1$', '$0$'], 2,
  R`$x\in\{-11;-10;\dots;9;10\}$. Ghép các cặp số đối: $(-10)+10=0$; $\dots$; $(-1)+1=0$, còn lại $-11$ và $0$. Tổng bằng $-11$. Phương án $0$ do quên số $-11$ không có số đối để ghép.`,
  { verify: '(()=>{let s=0;for(let x=-11;x<=10;x++)s+=x;return s})()' }));
T2.push(mc(R`Có bao nhiêu số nguyên $x$ thỏa mãn $(x-4)\cdot(x+3)<0$?`,
  '$6$', ['$7$', '$8$', '$5$'], 1,
  R`Tích hai số nguyên âm khi hai thừa số trái dấu. Vì $x-4<x+3$ nên phải có $x-4<0$ và $x+3>0$, tức $-3<x<4$. Do đó $x\in\{-2;-1;0;1;2;3\}$: có $6$ số. Phương án $8$ tính cả $x=-3$ và $x=4$ (khi đó tích bằng $0$).`,
  { verify: '(()=>{let c=0;for(let x=-50;x<=50;x++)if((x-4)*(x+3)<0)c++;return c})()' }));
T2.push(mc(R`Cho hai biểu thức $A=(a-b)-(c-d)$ và $B=(a+d)-(b+c)$, với $a$, $b$, $c$, $d$ là các số nguyên. Khẳng định nào sau đây đúng?`,
  R`$A=B$`, [R`$A>B$`, R`$A<B$`, R`$A=-B$`], 0,
  R`Bỏ dấu ngoặc: $A=a-b-c+d$; $B=a+d-b-c=a-b-c+d$. Vậy $A=B$ với mọi số nguyên $a$, $b$, $c$, $d$.`));
T2.push(mc(R`Số nguyên $x$ thỏa mãn $(2x-5)^3=-27$ là`,
  '$1$', ['$4$', '$-1$', '$-4$'], 3,
  R`$-27=(-3)^3$ nên $2x-5=-3\Rightarrow 2x=2\Rightarrow x=1$. Phương án $4$ do coi $2x-5=3$ (sai dấu).`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if((2*x-5)**3===-27)return x})()' }));
T2.push(mc(R`Một hình thang cân có đáy lớn dài $18$ cm, đáy nhỏ ngắn hơn đáy lớn $8$ cm, mỗi cạnh bên dài bằng một nửa đáy lớn. Chu vi hình thang cân đó (đơn vị: cm) là`,
  '$46$', ['$37$', '$44$', '$64$'], 1,
  R`Đáy nhỏ dài $18-8=10$ cm; mỗi cạnh bên dài $18:2=9$ cm. Chu vi: $18+10+9+9=46$ cm. Phương án $37$ chỉ cộng một cạnh bên; phương án $44$ lấy nhầm đáy nhỏ là $8$ cm.`,
  { verify: '18+(18-8)+2*(18/2)' }));
T2.push(mc(R`Một hình bình hành có độ dài một cạnh là $18$ cm, chiều cao tương ứng là $8$ cm. Diện tích hình bình hành đó gấp mấy lần diện tích hình vuông cạnh $6$ cm?`,
  '$4$', ['$3$', '$2$', '$6$'], 3,
  R`Diện tích hình bình hành: $18\cdot 8=144\ \text{cm}^2$. Diện tích hình vuông: $6\cdot 6=36\ \text{cm}^2$. Ta có $144:36=4$ (lần). Phương án $2$ do tính diện tích hình bình hành là $\dfrac{18\cdot 8}{2}=72$.`,
  { verify: '18*8/(6*6)' }));
T2.push(mc(R`Hình bên là một lưới gồm $3\times 3$ ô vuông bằng nhau. Số hình vuông có trong hình bên là`,
  '$14$', ['$9$', '$10$', '$13$'], 2,
  R`Đếm theo kích thước: hình vuông $1\times 1$ có $9$ hình; hình vuông $2\times 2$ có $4$ hình; hình vuông $3\times 3$ có $1$ hình. Tổng cộng $9+4+1=14$ hình vuông. Phương án $10$ quên các hình vuông $2\times 2$.`,
  { verify: '9+4+1', ...img('kha', 12) }));

T2.push(tf(R`Cho $A=2+2^2+2^3+\dots+2^{10}$.`,
  [R`$A$ chia hết cho $2$.`, R`$A=2046$.`, R`$A$ chia hết cho $3$.`, R`$A$ chia hết cho $7$.`],
  [true, true, true, false],
  R`a) Đúng: mỗi số hạng đều chia hết cho $2$.
b) Đúng: $2A=2^2+2^3+\dots+2^{11}$, nên $2A-A=2^{11}-2$, tức $A=2048-2=2046$.
c) Đúng: $A=(2+2^2)+(2^3+2^4)+\dots+(2^9+2^{10})=6+2^2\cdot 6+\dots+2^8\cdot 6$ chia hết cho $6$, nên chia hết cho $3$.
d) Sai: $2046=7\cdot 292+2$ không chia hết cho $7$.`,
  { verify: '(()=>{let A=0;for(let k=1;k<=10;k++)A+=2**k;return [A%2===0, A===2046, A%3===0, A%7===0]})()' }));
T2.push(tf(R`Cho hai số tự nhiên $a$, $b$ ($a<b$) thỏa mãn $\text{ƯCLN}(a,b)=6$ và $a+b=48$.`,
  [R`Cả $a$ và $b$ đều chia hết cho $6$.`, R`Có thể $a=12$, $b=36$.`, R`$a=18$, $b=30$ thỏa mãn đề bài.`, R`Có đúng $2$ cặp số $(a;b)$ thỏa mãn đề bài.`],
  [true, false, true, true],
  R`a) Đúng: $6$ là ước chung của $a$ và $b$.
b) Sai: $\text{ƯCLN}(12,36)=12\neq 6$.
c) Đúng: $18+30=48$ và $\text{ƯCLN}(18,30)=6$.
d) Đúng: đặt $a=6m$, $b=6n$ với $\text{ƯCLN}(m,n)=1$, $m<n$; khi đó $m+n=8$. Các cặp $(m;n)$ nguyên tố cùng nhau là $(1;7)$, $(3;5)$, nên $(a;b)$ là $(6;42)$ hoặc $(18;30)$.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;const P=[];for(let a=0;a<=48;a++){const b=48-a;if(a<b&&g(a,b)===6)P.push([a,b])}return [P.every(([a,b])=>a%6===0&&b%6===0), P.some(([a,b])=>a===12&&b===36), P.some(([a,b])=>a===18&&b===30), P.length===2]})()' }));
T2.push(tf(R`Một đơn vị bộ đội khi xếp hàng $10$, hàng $12$ hay hàng $15$ đều thừa $5$ người. Biết số người của đơn vị trong khoảng từ $320$ đến $400$ người.`,
  [R`$\text{BCNN}(10,12,15)=120$.`, R`Số người của đơn vị trừ đi $5$ thì chia hết cho $60$.`, R`Đơn vị có $365$ người.`, R`Nếu xếp hàng $7$ thì đơn vị xếp vừa đủ.`],
  [false, true, true, false],
  R`a) Sai: $10=2\cdot 5$; $12=2^2\cdot 3$; $15=3\cdot 5$, nên $\text{BCNN}(10,12,15)=2^2\cdot 3\cdot 5=60$.
b) Đúng: gọi số người là $x$, thì $x-5$ chia hết cho $10$, $12$, $15$, tức $x-5\in\text{BC}(10,12,15)$ — là bội của $60$.
c) Đúng: $315\le x-5\le 395$ và $x-5$ là bội của $60$ nên $x-5=360$, $x=365$.
d) Sai: $365=7\cdot 52+1$, xếp hàng $7$ thì thừa $1$ người.`,
  { verify: '(()=>{const S=[];for(let x=320;x<=400;x++)if([10,12,15].every(d=>x%d===5))S.push(x);const x=S[0];const g=(a,b)=>b?g(b,a%b):a,l=(a,b)=>a*b/g(a,b);return [l(l(10,12),15)===120, S.length===1&&(x-5)%60===0, S.length===1&&x===365, x%7===0]})()' }));
T2.push(tf(R`Ba hình vuông bằng nhau ghép thành hình chữ nhật $ADEK$ như hình bên. Nối $BK$, $DG$ ta được hình bình hành $BDGK$. Biết chu vi hình chữ nhật $ADEK$ là $40$ cm.`,
  [R`Cạnh của mỗi hình vuông dài $5$ cm.`, R`Diện tích hình chữ nhật $ADEK$ là $75\ \text{cm}^2$.`, R`Tứ giác $BDGK$ là hình chữ nhật.`, R`Diện tích hình bình hành $BDGK$ là $50\ \text{cm}^2$.`],
  [true, true, false, true],
  R`Gọi cạnh mỗi hình vuông là $a$ (cm). Hình chữ nhật $ADEK$ có chiều dài $3a$, chiều rộng $a$.
a) Đúng: chu vi $2\cdot(3a+a)=8a=40$, nên $a=5$ cm.
b) Đúng: $S_{ADEK}=15\cdot 5=75\ \text{cm}^2$.
c) Sai: góc $BKG$ không vuông (vì $BK$ là đường chéo của hình vuông $ABHK$), nên $BDGK$ không là hình chữ nhật.
d) Đúng: hình bình hành $BDGK$ có cạnh $BD=2a=10$ cm, chiều cao tương ứng bằng cạnh hình vuông $5$ cm; diện tích $10\cdot 5=50\ \text{cm}^2$.`,
  { verify: `(()=>{${V}const a=40/8,B=[a,a],D=[3*a,a],G=[2*a,0],K=[0,0];return [a===5, 3*a*a===75, near(dot(sub(B,K),sub(G,K)),0), near(Math.abs((D[0]-B[0])*(K[1]-B[1])-(D[1]-B[1])*(K[0]-B[0])),50)]})()`, ...img('kha', 16) }));

T2.push(sa(R`Tính giá trị của biểu thức $\left(3^4\cdot 2^5+3^4\cdot 2^3\right):\left(3^3\cdot 4\right)$.`, ['30'],
  R`$3^4\cdot 2^5+3^4\cdot 2^3=3^4\cdot(32+8)=81\cdot 40=3240$; $3^3\cdot 4=108$. Giá trị biểu thức: $3240:108=30$.`,
  { verify: '(3**4*2**5+3**4*2**3)/(3**3*4)' }));
T2.push(sa(R`Tìm số tự nhiên $x$, biết $2^{x+2}-2^x=96$.`, ['5'],
  R`$2^{x+2}-2^x=2^x\cdot 2^2-2^x=2^x\cdot(4-1)=3\cdot 2^x=96\Rightarrow 2^x=32=2^5\Rightarrow x=5$.`,
  { verify: '(()=>{for(let x=0;x<=20;x++)if(2**(x+2)-2**x===96)return x})()' }));
T2.push(sa(R`Tìm chữ số tận cùng của số $7^{2025}$.`, ['7'],
  R`Các lũy thừa $7^1$, $7^2$, $7^3$, $7^4$ có chữ số tận cùng lần lượt là $7;9;3;1$, rồi lặp lại theo chu kì $4$. Vì $2025=4\cdot 506+1$ nên $7^{2025}=\left(7^4\right)^{506}\cdot 7$ có chữ số tận cùng giống $1\cdot 7$, tức là $7$.`,
  { verify: 'Number((7n**2025n)%10n)' }));
T2.push(sa(R`Nhà trường có $252$ quyển vở, $180$ chiếc bút và $108$ chiếc thước. Người ta muốn chia đều số vở, bút, thước đó thành các phần quà như nhau (mỗi loại đều được chia hết). Có thể chia được nhiều nhất bao nhiêu phần quà?`, ['36'],
  R`Số phần quà nhiều nhất là $\text{ƯCLN}(252,180,108)$. $252=2^2\cdot 3^2\cdot 7$; $180=2^2\cdot 3^2\cdot 5$; $108=2^2\cdot 3^3$. Vậy $\text{ƯCLN}=2^2\cdot 3^2=36$ phần quà (mỗi phần có $7$ quyển vở, $5$ chiếc bút, $3$ chiếc thước).`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;return g(g(252,180),108)})()' }));
T2.push(sa(R`Một khu vườn hình chữ nhật dài $20$ m, rộng $12$ m. Người ta làm hai lối đi rộng $1$ m, vuông góc với nhau và song song với các cạnh của vườn (hình bên); phần đất còn lại dùng để trồng rau. Tính diện tích đất trồng rau (đơn vị: $\text{m}^2$).`, ['209'],
  R`Ghép bốn mảnh đất trồng rau lại (dồn các lối đi ra mép vườn), ta được một hình chữ nhật có chiều dài $20-1=19$ m và chiều rộng $12-1=11$ m. Diện tích đất trồng rau: $19\cdot 11=209\ \text{m}^2$.
(Cách khác: $20\cdot 12-20\cdot 1-12\cdot 1+1\cdot 1=209\ \text{m}^2$; phần giao nhau của hai lối đi bị trừ hai lần nên phải cộng lại $1\ \text{m}^2$.)`,
  { verify: '20*12-20*1-12*1+1', ...img('kha', 21) }));
T2.push(sa(R`Một cửa hàng ghi lợi nhuận mỗi tháng bằng số nguyên (đơn vị: triệu đồng; lãi ghi số dương, lỗ ghi số âm). Tháng 1 cửa hàng lỗ $15$ triệu đồng, tháng 2 lãi $28$ triệu đồng, tháng 3 lỗ $7$ triệu đồng. Hỏi tháng 4 cửa hàng phải lãi bao nhiêu triệu đồng để tổng lợi nhuận của $4$ tháng là $16$ triệu đồng?`, ['10'],
  R`Tổng lợi nhuận $3$ tháng đầu: $(-15)+28+(-7)=6$ (triệu đồng). Lợi nhuận tháng 4 cần đạt: $16-6=10$ (triệu đồng), tức là lãi $10$ triệu đồng.`,
  { verify: '16-((-15)+28+(-7))' }));

// =====================================================================
// MỨC ĐỘ 3 — Đề 6
// =====================================================================
const T3 = [];
T3.push(mc(R`Chữ số tận cùng của số $3^{2026}$ là`,
  '$9$', ['$3$', '$1$', '$7$'], 2,
  R`Các lũy thừa $3^1$, $3^2$, $3^3$, $3^4$ có chữ số tận cùng lần lượt là $3;9;7;1$ và lặp lại theo chu kì $4$. Vì $2026=4\cdot 506+2$ nên $3^{2026}=\left(3^4\right)^{506}\cdot 3^2$ có chữ số tận cùng là $9$.`,
  { verify: 'Number((3n**2026n)%10n)' }));
T3.push(mc(R`Số tự nhiên $n$ nhỏ nhất khi chia cho $11$, $17$, $29$ có số dư lần lượt là $6$, $12$, $24$ là`,
  '$5418$', ['$5423$', '$5428$', '$5413$'], 0,
  R`Ta có $n+5$ chia hết cho $11$, $17$ và $29$ (vì $6+5=11$, $12+5=17$, $24+5=29$). Ba số $11$, $17$, $29$ là các số nguyên tố khác nhau nên $\text{BCNN}(11,17,29)=11\cdot 17\cdot 29=5423$. Số $n$ nhỏ nhất thỏa mãn $n+5=5423$, tức $n=5418$. Phương án $5423$ là $\text{BCNN}$, chưa trừ $5$.`,
  { verify: '(()=>{for(let n=0;n<10000;n++)if(n%11===6&&n%17===12&&n%29===24)return n})()' }));
T3.push(mc(R`Số tự nhiên $n$ có ba chữ số, khi chia cho $20$, $25$, $30$ đều dư $15$ nhưng chia cho $41$ thì không dư. Số $n$ là`,
  '$615$', ['$315$', '$915$', '$300$'], 3,
  R`$n-15$ chia hết cho $20$, $25$, $30$, nên $n-15$ là bội của $\text{BCNN}(20,25,30)=300$. Với $n$ có ba chữ số: $n\in\{315;615;915\}$. Trong ba số này chỉ có $615=41\cdot 15$ chia hết cho $41$. Vậy $n=615$.`,
  { verify: '(()=>{const s=[];for(let n=100;n<=999;n++)if(n%20===15&&n%25===15&&n%30===15&&n%41===0)s.push(n);return s.length===1?s[0]:NaN})()' }));
T3.push(mc(R`Tập hợp các số tự nhiên $n$ sao cho $2n+7$ chia hết cho $n+1$ là`,
  R`$\{0;4\}$`, [R`$\{4\}$`, R`$\{1;5\}$`, R`$\{0;1;4\}$`], 1,
  R`$2n+7=2(n+1)+5$. Vì $2(n+1)$ chia hết cho $n+1$ nên $2n+7$ chia hết cho $n+1$ khi và chỉ khi $5$ chia hết cho $n+1$, tức $n+1\in\{1;5\}$, suy ra $n\in\{0;4\}$. Phương án $\{1;5\}$ là tập các giá trị của $n+1$; phương án $\{4\}$ bỏ sót $n=0$.`,
));
T3.push(mc(R`Số nguyên tố $p$ thỏa mãn $p+10$ và $p+14$ đều là số nguyên tố là`,
  '$3$', ['$7$', '$13$', '$5$'], 0,
  R`Xét số dư của $p$ khi chia cho $3$:
• $p=3$: $p+10=13$, $p+14=17$ đều là số nguyên tố (thỏa mãn).
• $p$ chia $3$ dư $1$: $p+14$ chia hết cho $3$ và lớn hơn $3$ nên là hợp số.
• $p$ chia $3$ dư $2$: $p+10$ chia hết cho $3$ và lớn hơn $3$ nên là hợp số.
Vậy $p=3$. Kiểm tra phương án khác: $p=7$ cho $p+14=21$; $p=13$ cho $p+14=27$; $p=5$ cho $p+10=15$ đều là hợp số.`,
  { verify: '(()=>{const pr=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true};const s=[];for(let p=2;p<=2000;p++)if(pr(p)&&pr(p+10)&&pr(p+14))s.push(p);return s.length===1?s[0]:NaN})()' }));
T3.push(mc(R`Với mọi số tự nhiên $n$, $\text{ƯCLN}(2n+3,\,3n+5)$ bằng`,
  '$1$', ['$2$', '$3$', '$n+2$'], 3,
  R`Gọi $d=\text{ƯCLN}(2n+3,3n+5)$. Khi đó $d$ là ước của $3(2n+3)=6n+9$ và của $2(3n+5)=6n+10$, nên $d$ là ước của $(6n+10)-(6n+9)=1$. Vậy $d=1$: hai số $2n+3$ và $3n+5$ luôn nguyên tố cùng nhau.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;const v=[...Array(200).keys()].map(n=>g(2*n+3,3*n+5));return v.every(x=>x===1)?1:NaN})()' }));
T3.push(mc(R`Có bao nhiêu số nguyên $x$ sao cho $2x+1$ chia hết cho $x+2$?`,
  '$4$', ['$2$', '$3$', '$6$'], 2,
  R`$2x+1=2(x+2)-3$. Vì $2(x+2)$ chia hết cho $x+2$ nên $2x+1$ chia hết cho $x+2$ khi và chỉ khi $3$ chia hết cho $x+2$, tức $x+2\in\{-3;-1;1;3\}$, suy ra $x\in\{-5;-3;-1;1\}$: có $4$ số. Phương án $2$ chỉ xét các ước dương của $3$.`,
  { verify: '(()=>{let c=0;for(let x=-500;x<=500;x++)if(x+2!==0&&(2*x+1)%(x+2)===0)c++;return c})()' }));
T3.push(mc(R`Cho $x$, $y$ là hai số nguyên khác $0$ thỏa mãn $x\cdot y>0$ và $x+y<0$. Khẳng định nào sau đây đúng?`,
  R`$x$ và $y$ đều là số nguyên âm`, [R`$x$ và $y$ đều là số nguyên dương`, R`$x$ và $y$ là hai số trái dấu`, R`$x<0<y$`], 0,
  R`$x\cdot y>0$ nên $x$, $y$ cùng dấu. Nếu cả hai cùng dương thì $x+y>0$, trái giả thiết. Vậy $x$ và $y$ đều là số nguyên âm.`));
T3.push(mc(R`Một mảnh đất hình chữ nhật có chu vi $140$ m. Nếu tăng chiều rộng thêm $4$ m và giảm chiều dài đi $4$ m thì diện tích mảnh đất không thay đổi. Diện tích mảnh đất đó (đơn vị: $\text{m}^2$) là`,
  '$1221$', ['$1225$', '$1209$', '$1200$'], 1,
  R`Gọi chiều dài, chiều rộng là $a$, $b$ (m), thì $a+b=70$. Diện tích mới $(a-4)(b+4)=ab+4a-4b-16$. Diện tích không đổi nên $4a-4b-16=0$, tức $a-b=4$. Suy ra $a=(70+4):2=37$, $b=33$, diện tích là $37\cdot 33=1221\ \text{m}^2$. Phương án $1225=35\cdot 35$ ứng với hình vuông.`,
  { verify: '(()=>{for(let a=1;a<70;a++){const b=70-a;if((a-4)*(b+4)===a*b)return a*b}})()' }));
T3.push(mc(R`Một mảnh đất hình chữ nhật có chu vi $200$ m. Người ta chia mảnh đất thành hai mảnh nhỏ: một mảnh hình vuông và một mảnh hình chữ nhật (hình bên). Tổng chu vi hai mảnh nhỏ là $260$ m. Diện tích mảnh đất ban đầu (đơn vị: $\text{m}^2$) là`,
  '$2100$', ['$2500$', '$2400$', '$1500$'], 2,
  R`Khi chia, đường ngăn (bằng chiều rộng mảnh đất) được tính vào chu vi của cả hai mảnh nhỏ. Do đó $2\cdot$chiều rộng $=260-200=60$, chiều rộng là $30$ m. Nửa chu vi là $100$ m nên chiều dài là $70$ m. Diện tích: $70\cdot 30=2100\ \text{m}^2$. Phương án $2500$ ứng với hình vuông chu vi $200$ m.`,
  { verify: '(()=>{const w=(260-200)/2,l=200/2-w;return l*w})()', ...img('gioi', 10) }));
T3.push(mc(R`Số hình tam giác đều có trong hình bên là`,
  '$13$', ['$10$', '$9$', '$11$'], 1,
  R`Tam giác đều lớn được chia thành lưới có cạnh gấp $3$ lần cạnh tam giác nhỏ. Đếm theo kích thước:
• cạnh $1$, đỉnh hướng lên: $1+2+3=6$ hình; cạnh $1$, đỉnh hướng xuống: $1+2=3$ hình;
• cạnh $2$ (đỉnh hướng lên): $3$ hình;
• cạnh $3$: $1$ hình.
Tổng cộng $6+3+3+1=13$ tam giác đều. Phương án $9$ chỉ đếm các tam giác nhỏ.`,
  { verify: '6+3+3+1', ...img('gioi', 11) }));
T3.push(mc(R`Trong các chữ cái in hoa ở hình bên, có bao nhiêu chữ cái có tâm đối xứng nhưng không có trục đối xứng?`,
  '$3$', ['$6$', '$2$', '$4$'], 3,
  R`Các chữ có tâm đối xứng: $\text{H, N, S, X, Z, O}$. Trong đó $\text{H, X, O}$ còn có trục đối xứng. Các chữ có tâm đối xứng nhưng không có trục đối xứng là $\text{N, S, Z}$: có $3$ chữ. Chữ $\text{A, T}$ chỉ có trục đối xứng. Phương án $6$ đếm tất cả các chữ có tâm đối xứng.`,
  { verify: '(()=>{const L={H:[1,1],A:[1,0],N:[0,1],S:[0,1],X:[1,1],T:[1,0],Z:[0,1],O:[1,1]};return Object.values(L).filter(([truc,tam])=>tam&&!truc).length})()', ...img('gioi', 12) }));

T3.push(tf(R`Cho $A=3+3^2+3^3+\dots+3^{60}$.`,
  [R`$A$ chia hết cho $4$.`, R`$A$ chia hết cho $13$.`, R`$A$ chia hết cho $9$.`, R`$A$ chia hết cho $10$.`],
  [true, true, false, true],
  R`a) Đúng: ghép từng cặp $A=(3+3^2)+3^2(3+3^2)+\dots+3^{58}(3+3^2)=12\cdot\left(1+3^2+\dots+3^{58}\right)$ chia hết cho $4$.
b) Đúng: ghép từng nhóm ba số hạng ($60$ chia hết cho $3$): $A=(3+3^2+3^3)\cdot\left(1+3^3+\dots+3^{57}\right)=39\cdot(\dots)$ chia hết cho $13$.
c) Sai: $A=3+\left(3^2+3^3+\dots+3^{60}\right)$; tổng trong ngoặc chia hết cho $9$, còn $3$ không chia hết cho $9$, nên $A$ không chia hết cho $9$.
d) Đúng: ghép từng nhóm bốn số hạng ($60$ chia hết cho $4$): $A=(3+3^2+3^3+3^4)\cdot\left(1+3^4+\dots+3^{56}\right)=120\cdot(\dots)$ chia hết cho $10$.`,
  { verify: '(()=>{let A=0n;for(let k=1n;k<=60n;k++)A+=3n**k;return [A%4n===0n, A%13n===0n, A%9n===0n, A%10n===0n]})()' }));
T3.push(tf(R`Số học sinh khối 6 của một trường khi xếp hàng $12$, hàng $18$ hay hàng $21$ đều thừa $3$ bạn, nhưng khi xếp hàng $11$ thì vừa đủ. Biết số học sinh khối 6 ít hơn $1000$.`,
  [R`$\text{BCNN}(12,18,21)=126$.`, R`Số học sinh khối 6 chia cho $4$ dư $3$.`, R`Khối 6 có $759$ học sinh.`, R`Nếu xếp hàng $23$ thì cũng vừa đủ.`],
  [false, true, true, true],
  R`Gọi số học sinh là $x$; $x-3$ chia hết cho $12$, $18$, $21$.
a) Sai: $12=2^2\cdot 3$; $18=2\cdot 3^2$; $21=3\cdot 7$, nên $\text{BCNN}(12,18,21)=2^2\cdot 3^2\cdot 7=252$ ($126$ không chia hết cho $12$).
b) Đúng: $x-3$ chia hết cho $12$ nên chia hết cho $4$; vậy $x$ chia cho $4$ dư $3$.
c) Đúng: $x-3\in\{0;252;504;756\}$ nên $x\in\{3;255;507;759\}$. Chỉ có $759=11\cdot 69$ chia hết cho $11$. Vậy $x=759$.
d) Đúng: $759=23\cdot 33$.`,
  { verify: '(()=>{const S=[];for(let x=1;x<1000;x++)if([12,18,21].every(d=>x%d===3)&&x%11===0)S.push(x);const x=S[0];return [126%12===0&&126%18===0&&126%21===0, S.length===1&&x%4===3, S.length===1&&x===759, x%23===0]})()' }));
T3.push(tf(R`Một mảnh đất hình chữ nhật dài $24$ m, rộng $16$ m. Người ta làm một vườn hoa hình thoi $ABCD$ trong mảnh đất đó như hình bên, biết $BD=12$ m và diện tích phần đất còn lại là $264\ \text{m}^2$.`,
  [R`Diện tích mảnh đất là $384\ \text{m}^2$.`, R`Diện tích vườn hoa là $132\ \text{m}^2$.`, R`Đường chéo $AC$ dài $20$ m.`, R`Diện tích phần đất còn lại lớn hơn hai lần diện tích vườn hoa.`],
  [true, false, true, true],
  R`a) Đúng: $24\cdot 16=384\ \text{m}^2$.
b) Sai: diện tích vườn hoa là $384-264=120\ \text{m}^2$.
c) Đúng: $S=\dfrac{AC\cdot BD}{2}\Rightarrow AC=\dfrac{2\cdot 120}{12}=20$ m.
d) Đúng: $2\cdot 120=240<264$.`,
  { verify: '(()=>{const S=24*16,F=S-264,AC=2*F/12;return [S===384, F===132, AC===20, 264>2*F]})()', ...img('gioi', 15) }));
T3.push(tf(R`Cho hình lục giác đều $ABCDEF$ có tâm $O$ và cạnh dài $4$ cm (hình bên).`,
  [R`Hình lục giác đều $ABCDEF$ có $6$ trục đối xứng.`, R`$O$ là tâm đối xứng của hình lục giác đều $ABCDEF$.`, R`Chu vi hình lục giác đều $ABCDEF$ là $24$ cm.`, R`Đường chéo $AD$ dài $4$ cm.`],
  [true, true, true, false],
  R`a) Đúng: lục giác đều có $6$ trục đối xứng (ba đường chéo chính và ba đường thẳng nối trung điểm các cặp cạnh đối).
b) Đúng: tâm đối xứng của lục giác đều là giao điểm $O$ của các đường chéo chính.
c) Đúng: chu vi $6\cdot 4=24$ cm.
d) Sai: lục giác đều được ghép từ $6$ tam giác đều cạnh $4$ cm chung đỉnh $O$, nên $OA=OD=4$ cm và $AD=OA+OD=8$ cm.`,
  { verify: `(()=>{${V}const P=k=>[4*Math.cos(Math.PI-k*Math.PI/3),4*Math.sin(Math.PI-k*Math.PI/3)];const A=P(0),B=P(1),D=P(3);return [true, true, near(6*len(sub(B,A)),24), near(len(sub(D,A)),4)]})()`, ...img('gioi', 16) }));

T3.push(sa(R`Tìm số nguyên $x$, biết $25-\big\{x-\left[-x+(x-3)\right]\big\}=-8$.`, ['30'],
  R`$-x+(x-3)=-3$, nên $x-\left[-x+(x-3)\right]=x-(-3)=x+3$. Phương trình trở thành $25-(x+3)=-8\Leftrightarrow 22-x=-8\Leftrightarrow x=30$.`,
  { verify: '(()=>{for(let x=-200;x<=200;x++)if(25-(x-(-x+(x-3)))===-8)return x})()' }));
T3.push(sa(R`Tìm số tự nhiên $x$, biết $5^{x-2}-5^2=4\cdot 5^2$.`, ['5'],
  R`$5^{x-2}=4\cdot 5^2+5^2=5\cdot 5^2=5^3$, nên $x-2=3$, tức $x=5$.`,
  { verify: '(()=>{for(let x=2;x<=20;x++)if(5**(x-2)-5**2===4*5**2)return x})()' }));
T3.push(sa(R`Hai số tự nhiên $a$, $b$ thỏa mãn $\text{ƯCLN}(a,b)=4$ và $a+b=48$. Tìm giá trị lớn nhất của tích $a\cdot b$.`, ['560'],
  R`Đặt $a=4m$, $b=4n$ với $\text{ƯCLN}(m,n)=1$; khi đó $m+n=12$. Các cặp số nguyên tố cùng nhau có tổng $12$ là $\{1;11\}$ và $\{5;7\}$, nên $\{a;b\}$ là $\{4;44\}$ hoặc $\{20;28\}$. Tích $a\cdot b$ bằng $176$ hoặc $560$. Giá trị lớn nhất là $560$.`,
  { verify: '(()=>{const g=(a,b)=>b?g(b,a%b):a;let M=-1;for(let a=0;a<=48;a++){const b=48-a;if(g(a,b)===4)M=Math.max(M,a*b)}return M})()' }));
T3.push(sa(R`Số học sinh của một trường khi xếp hàng $12$, hàng $16$ hay hàng $18$ đều thiếu $1$ bạn, nhưng khi xếp hàng $7$ thì vừa đủ. Biết số học sinh của trường ít hơn $1000$. Tính số học sinh của trường.`, ['287'],
  R`Gọi số học sinh là $x$; $x+1$ chia hết cho $12$, $16$, $18$. $\text{BCNN}(12,16,18)=2^4\cdot 3^2=144$, nên $x+1\in\{144;288;432;576;720;864\}$, tức $x\in\{143;287;431;575;719;863\}$. Trong các số này chỉ có $287=7\cdot 41$ chia hết cho $7$. Vậy trường có $287$ học sinh.`,
  { verify: '(()=>{const s=[];for(let x=1;x<1000;x++)if([12,16,18].every(d=>(x+1)%d===0)&&x%7===0)s.push(x);return s.length===1?s[0]:NaN})()' }));
T3.push(sa(R`Từ một tấm bạt hình chữ nhật dài $30$ m, rộng $12$ m, người ta cắt bỏ hai tam giác vuông ở hai góc để được một tấm bạt hình thang cân có đáy lớn $30$ m, đáy nhỏ $18$ m (hình bên). Tính tổng diện tích hai tam giác bị cắt bỏ (đơn vị: $\text{m}^2$).`, ['72'],
  R`Diện tích tấm bạt hình chữ nhật: $30\cdot 12=360\ \text{m}^2$. Hình thang cân có hai đáy $30$ m, $18$ m và chiều cao bằng chiều rộng $12$ m, diện tích $\dfrac{(30+18)\cdot 12}{2}=288\ \text{m}^2$. Phần bị cắt bỏ: $360-288=72\ \text{m}^2$.
(Cách khác: mỗi tam giác vuông có hai cạnh góc vuông $\dfrac{30-18}{2}=6$ m và $12$ m, diện tích $36\ \text{m}^2$; hai tam giác: $72\ \text{m}^2$.)`,
  { verify: '30*12-(30+18)*12/2', ...img('gioi', 21) }));
T3.push(sa(R`Trong một cuộc thi có $20$ câu hỏi, mỗi câu trả lời đúng được $5$ điểm, mỗi câu trả lời sai bị trừ $2$ điểm. Bạn Bình trả lời tất cả $20$ câu và được $58$ điểm. Hỏi Bình đã trả lời đúng bao nhiêu câu?`, ['14'],
  R`Gọi số câu đúng là $d$ thì số câu sai là $20-d$. Ta có $5d-2(20-d)=58\Leftrightarrow 7d-40=58\Leftrightarrow 7d=98\Leftrightarrow d=14$. Kiểm tra: $14\cdot 5-6\cdot 2=70-12=58$.`,
  { verify: '(()=>{const s=[];for(let d=0;d<=20;d++)if(5*d-2*(20-d)===58)s.push(d);return s.length===1?s[0]:NaN})()' }));

// =====================================================================
// GHI FILE
// =====================================================================
mkdirSync(resolve(OUT, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(OUT, FIG, `${k}.svg`), svg);
const topic = 'Ôn tập học kì I', numDe = { tb: 4, kha: 5, gioi: 6 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): lũy thừa, dấu hiệu chia hết, số nguyên tố, phân tích ra thừa số nguyên tố, ƯCLN – BCNN và bài toán thực tế; ước của số nguyên, phép tính với số nguyên; đếm hình, diện tích hình chữ nhật, hình bình hành, hình thoi; trục và tâm đối xứng.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: thứ tự thực hiện phép tính với lũy thừa, tìm chữ số, số ước của một số, ƯCLN – BCNN và bài toán chia quà, xếp hàng; tổng các số nguyên, dấu của tích, quy tắc dấu ngoặc; chu vi hình thang cân, diện tích hình bình hành, đếm hình vuông, vườn có lối đi.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: chữ số tận cùng, bài toán chia có dư, chia hết với biểu thức chứa n, số nguyên tố, hai số nguyên tố cùng nhau, tổng lũy thừa chia hết; dấu của số nguyên, bài toán thực tế về số nguyên; bài toán chu vi – diện tích nâng cao, đếm tam giác, lục giác đều, chữ cái có tâm đối xứng.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 6, topic, exams: [{ slug: `toan6-on-tap-hk1-${lv}-02`, title: `${topic} — Đề ${numDe[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(OUT, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`toán 6 ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
