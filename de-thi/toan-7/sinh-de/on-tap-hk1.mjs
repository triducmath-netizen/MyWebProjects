// Sinh 3 đề Ôn tập học kì I — Toán 7 (số hữu tỉ, số thực, góc và đường thẳng song song, tam giác bằng nhau, dữ liệu; SGK KNTT), cấu trúc TN 12–4–6, 90 phút.
//   node de-thi/toan-7/sinh-de/on-tap-hk1.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, mc, tf, sa, writeExams } from '../../sinh-de-chung/lib-de.mjs';
import { draw, text, line, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const rad = (d) => (d * Math.PI) / 180;
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const blue = { color: '#1f5fa8' };
const COLORS = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#edc948', '#b07aa1'];
const arcMark = (c, r, a1, a2, col = '#c0392b') => {
  const p = (a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
};
const lab = (c, r, a, s, o = {}) => text(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)), s, { it: false, size: 15, fill: '#c0392b', ...o });
const tick = (p, q, n = 1) => {
  const m = mid(p, q), d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], nr = [-u[1], u[0]];
  let s = '';
  for (let k = 0; k < n; k++) { const c = [m[0] + u[0] * (k - (n - 1) / 2) * 5, m[1] + u[1] * (k - (n - 1) / 2) * 5]; s += line(c[0] - nr[0] * 6, c[1] - nr[1] * 6, c[0] + nr[0] * 6, c[1] + nr[1] * 6, { w: 1.4 }); }
  return s;
};

// Biểu đồ hình quạt tròn: items [[nhãn, % (số hoặc chuỗi hiển thị), giá trị thật dùng để vẽ]]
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
  return wrap(500, 300, b);
}
// Biểu đồ đoạn thẳng
function lineChart(title, cats, vals, { yMax, yStep, unit, xName }) {
  const x0 = 70, y0 = 260, w = 420, h = 200, X = (i) => x0 + 30 + (i * (w - 60)) / (cats.length - 1), Y = (v) => y0 - (v / yMax) * h;
  let b = text(280, 20, title, { it: false, size: 16, bold: true });
  for (let v = 0; v <= yMax; v += yStep) b += line(x0, Y(v), x0 + w, Y(v), { w: 0.6, color: '#ccc' }) + text(x0 - 8, Y(v), String(v), { it: false, size: 13, anchor: 'end' });
  b += line(x0, y0, x0 + w + 10, y0, { w: 1.4 }) + line(x0, y0, x0, Y(yMax) - 10, { w: 1.4 }) + text(x0 + 4, Y(yMax) - 22, unit, { it: false, size: 13, anchor: 'start' }) + text(x0 + w + 10, y0 + 30, xName, { it: false, size: 13, anchor: 'end' });
  let path = '';
  cats.forEach((cname, i) => {
    b += text(X(i), y0 + 16, cname, { it: false, size: 13 });
    path += `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(vals[i]).toFixed(1)} `;
  });
  b += `<path d="${path}" fill="none" stroke="#e8711a" stroke-width="2.5"/>`;
  vals.forEach((v, i) => { b += dot(X(i), Y(v), { r: 4, color: '#e8711a' }) + text(X(i), Y(v) - 14, String(v).replace('.', ','), { it: false, size: 13 }); });
  return wrap(520, 300, b);
}
// Hai đường thẳng song song a, b bị cắt bởi c; marks: [[điểm 'A'|'B', góc bắt đầu, góc kết thúc, nhãn]]
function parallel(marks) {
  const A = [200, 90], B = [140, 210], dir = Math.atan2(A[1] - B[1], A[0] - B[0]);
  const ang = (-dir * 180) / Math.PI; // góc của tia BA (theo chiều toán học)
  let b = line(20, 90, 400, 90) + line(20, 210, 400, 210) + line(A[0] + 50 * Math.cos(dir), A[1] + 50 * Math.sin(dir), B[0] - 50 * Math.cos(dir), B[1] - 50 * Math.sin(dir));
  b += text(395, 76, 'a') + text(395, 196, 'b') + text(A[0] + 58 * Math.cos(dir), A[1] + 58 * Math.sin(dir) - 4, 'c');
  b += dot(...A) + dot(...B) + text(A[0] - 14, A[1] - 12, 'A') + text(B[0] - 14, B[1] + 14, 'B');
  for (const [P, a1, a2, s, lr = 44] of marks) {
    const c = P === 'A' ? A : B, f = (t) => (t === 'c+' ? ang : t === 'c-' ? ang + 180 : t);
    b += arcMark(c, 26, f(a1), f(a2)) + lab(c, lr, (f(a1) + f(a2)) / 2, s);
  }
  return wrap(420, 270, b, 0, 20);
}

// ---------------- HÌNH ----------------
const H = {};
H['tb-cau-07'] = pie('Môn thể thao yêu thích của lớp 7A', [['Bóng đá', '35%', 35], ['Cầu lông', '25%', 25], ['Bơi', '20%', 20], ['Đá cầu', '20%', 20]]);
H['tb-cau-10'] = parallel([['A', 'c+', 180, '115°'], ['B', 'c+', 180, '?']]);
H['tb-cau-15'] = lineChart('Nhiệt độ ở Hà Nội tại một số thời điểm trong ngày', ['7 h', '10 h', '13 h', '16 h', '19 h'], [24, 28, 31, 30, 26], { yMax: 35, yStep: 5, unit: 'Nhiệt độ (°C)', xName: 'Thời điểm' });
{
  const A = [180, 20], B = [50, 250], C = [310, 250], M = [180, 250];
  H['tb-cau-16'] = draw({ pts: { A, B, C, M }, segs: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'M', blue]], dots: ['M'], labels: { A: [0, -14], B: [-12, 8], C: [12, 8], M: [0, 17] },
    extra: tick(A, B, 1) + tick(A, C, 1) + tick(B, M, 2) + tick(M, C, 2) });
}
H['tb-cau-21'] = pie('Chi tiêu một tháng của gia đình bạn An', [['Ăn uống', '40%', 40], ['Giáo dục', '25%', 25], ['Điện, nước', '15%', 15], ['Khoản khác', '20%', 20]]);
H['kha-cau-10'] = parallel([['A', 180, 'c-', '(2x + 10)°', 64], ['B', 0, 'c+', '70°']]);
H['kha-cau-14'] = pie('Thành phần dinh dưỡng của một loại thực phẩm', [['Tinh bột', '45%', 45], ['Chất đạm', '5x%', 25], ['Chất béo', '3x%', 15], ['Vitamin, khoáng chất', '3x%', 15]]);
H['kha-cau-15'] = lineChart('Doanh thu 6 tháng đầu năm của một cửa hàng', ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'], [50, 45, 55, 60, 58, 70], { yMax: 80, yStep: 10, unit: 'Triệu đồng', xName: 'Tháng' });
{
  const A = [140, 20], B = [40, 230], C = [300, 230], D = mid(A, C), M = [2 * D[0] - B[0], 2 * D[1] - B[1]];
  H['kha-cau-16'] = draw({ pts: { A, B, C, D, M }, segs: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'M', { dash: true }], ['A', 'M', blue], ['M', 'C', { dash: '3 4' }]], dots: ['D', 'M'],
    labels: { A: [-6, -14], B: [-12, 8], C: [12, 8], D: [-14, 6], M: [12, -6] }, extra: tick(A, D, 1) + tick(D, C, 1) + tick(B, D, 2) + tick(D, M, 2) });
}
{
  const A = [40, 230], Cc = [200, 230], E = [360, 230], B = [40, 230 - 160 / Math.tan(rad(50))], D = [360, 230 - 160 / Math.tan(rad(40))];
  const sqA = `<polyline points="40,219 51,219 51,230" fill="none" stroke="#000" stroke-width="1.2"/>`, sqE = `<polyline points="360,219 349,219 349,230" fill="none" stroke="#000" stroke-width="1.2"/>`;
  H['kha-cau-21'] = draw({ pts: { A, B, C: Cc, D, E }, segs: [['A', 'E'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']], labels: { A: [-12, 10], B: [-12, -8], C: [0, 17], D: [12, -8], E: [12, 10] },
    extra: sqA + sqE + arcMark(B, 26, -90, -90 + 50) + lab(B, 44, -65, '50°') + arcMark(D, 26, 180 + 50, 270) + lab(D, 44, 245, '40°') });
}
{
  const A = [60, 60], B = [60, 240], C = [230, 150];
  let b = line(60, 60, 400, 60) + line(60, 240, 400, 240) + line(...A, ...C, { w: 1.8 }) + line(...C, ...B, { w: 1.8 });
  b += dot(...A) + dot(...B) + dot(...C) + text(46, 56, 'A') + text(46, 248, 'B') + text(244, 150, 'C') + text(392, 46, 'x') + text(392, 226, 'y');
  const a1 = (-Math.atan2(C[1] - A[1], C[0] - A[0]) * 180) / Math.PI, a2 = (-Math.atan2(C[1] - B[1], C[0] - B[0]) * 180) / Math.PI;
  b += arcMark(A, 34, a1, 0) + lab(A, 54, a1 / 2, '40°') + arcMark(B, 34, 0, a2) + lab(B, 54, a2 / 2, '30°');
  H['gioi-cau-10'] = wrap(420, 280, b, 0, 20);
}
H['gioi-cau-15'] = lineChart('Số khách du lịch đến một khu nghỉ dưỡng', ['2019', '2020', '2021', '2022', '2023', '2024'], [120, 60, 40, 90, 150, 180], { yMax: 200, yStep: 40, unit: 'Nghìn lượt', xName: 'Năm' });
{
  const A = [40, 230], B = [40, 50], C = [280, 230], M = mid(B, C), E = [2 * M[0] - A[0], 2 * M[1] - A[1]];
  H['gioi-cau-16'] = draw({ pts: { A, B, C, M, E }, segs: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'E', { dash: true }], ['C', 'E', blue]], dots: ['M', 'E'],
    labels: { A: [-12, 10], B: [-12, -8], C: [12, 10], M: [-14, -6], E: [12, -6] }, extra: `<polyline points="40,219 51,219 51,230" fill="none" stroke="#000" stroke-width="1.2"/>` + tick(B, M, 1) + tick(M, C, 1) + tick(A, M, 2) + tick(M, E, 2) });
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Kết quả của phép tính $-\dfrac34+\dfrac12$ là`,
  R`$-\dfrac14$`, [R`$\dfrac14$`, R`$-\dfrac54$`, R`$-\dfrac26$`], 0,
  R`$-\dfrac34+\dfrac12=-\dfrac34+\dfrac24=-\dfrac14$. Phương án $-\dfrac26$ là cộng tử với tử, mẫu với mẫu; $-\dfrac54$ là cộng nhầm hai số cùng âm.`));
T1.push(mc(R`Giá trị của $\left(-\dfrac23\right)^2$ là`,
  R`$\dfrac49$`, [R`$-\dfrac49$`, R`$\dfrac43$`, R`$-\dfrac43$`], 2,
  R`$\left(-\dfrac23\right)^2=\dfrac{(-2)^2}{3^2}=\dfrac49$ (lũy thừa bậc chẵn của số âm là số dương). Phương án $-\dfrac49$ sai dấu; $\dfrac43$ là nhân với $2$ thay cho bình phương.`));
T1.push(mc(R`Căn bậc hai số học của $0{,}49$ là`,
  R`$0{,}7$`, [R`$0{,}07$`, R`$7$`, R`$0{,}245$`], 1,
  R`$0{,}7\ge0$ và $0{,}7^2=0{,}49$ nên $\sqrt{0{,}49}=0{,}7$. Phương án $0{,}07$ sai vị trí dấu phẩy ($0{,}07^2=0{,}0049$); phương án $0{,}245$ là chia đôi.`,
  { verify: 'Math.sqrt(0.49)' }));
T1.push(mc(R`Số nào sau đây là số vô tỉ?`,
  R`$\sqrt5$`, [R`$\sqrt9$`, R`$0{,}(3)$`, R`$-1{,}5$`], 3,
  R`$\sqrt5$ không viết được dưới dạng phân số (là số thập phân vô hạn không tuần hoàn) nên là số vô tỉ. $\sqrt9=3$; $0{,}(3)=\dfrac13$; $-1{,}5=-\dfrac32$ đều là số hữu tỉ.`));
T1.push(mc(R`Giá trị tuyệt đối của $-3{,}5$ là`,
  R`$3{,}5$`, [R`$-3{,}5$`, R`$0{,}35$`, '$0$'], 0,
  R`Giá trị tuyệt đối của một số là khoảng cách từ điểm biểu diễn số đó đến gốc $0$, luôn không âm: $|-3{,}5|=3{,}5$.`,
  { verify: 'Math.abs(-3.5)' }));
T1.push(mc(R`Dãy dữ liệu nào sau đây là dãy số liệu (dữ liệu định lượng)?`,
  'Chiều cao (cm) của 5 bạn trong tổ: 145; 150; 148; 152; 147.', ['Màu sắc yêu thích của các bạn trong tổ: xanh, đỏ, vàng, tím.', 'Xếp loại học lực của 4 bạn: Tốt, Khá, Khá, Đạt.', 'Tên các môn học ở lớp 7: Toán, Ngữ văn, Tiếng Anh.'], 2,
  R`Dữ liệu định lượng (số liệu) là dữ liệu biểu diễn bằng số thực: chiều cao $145;150;\dots$ Các dãy còn lại là dữ liệu định tính (màu sắc, xếp loại, tên môn học).`));
T1.push(mc(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ học sinh lớp 7A (gồm $40$ học sinh) theo môn thể thao yêu thích nhất (mỗi học sinh chọn một môn). Số học sinh thích cầu lông là`,
  '$10$', ['$25$', '$14$', '$8$'], 3,
  R`Tỉ lệ thích cầu lông là $25\%$, nên số học sinh là $40\cdot25\%=10$. Phương án $25$ là lấy nhầm tỉ lệ phần trăm làm số học sinh; $14$ là số học sinh thích bóng đá ($35\%$).`,
  { verify: '40*25/100', ...img('tb', 7) }));
T1.push(mc(R`Hai góc kề bù, trong đó một góc có số đo $65^\circ$. Số đo góc còn lại là`,
  R`$115^\circ$`, [R`$65^\circ$`, R`$25^\circ$`, R`$295^\circ$`], 1,
  R`Hai góc kề bù có tổng số đo bằng $180^\circ$: $180^\circ-65^\circ=115^\circ$. Phương án $25^\circ$ là nhầm sang hai góc phụ nhau ($90^\circ$).`));
T1.push(mc(R`Hai đường thẳng cắt nhau tạo thành bốn góc, trong đó có một góc bằng $70^\circ$. Số đo ba góc còn lại là`,
  R`$70^\circ$, $110^\circ$, $110^\circ$`, [R`$70^\circ$, $70^\circ$, $70^\circ$`, R`$110^\circ$, $110^\circ$, $110^\circ$`, R`$20^\circ$, $70^\circ$, $20^\circ$`], 2,
  R`Góc đối đỉnh với góc $70^\circ$ cũng bằng $70^\circ$; hai góc còn lại kề bù với góc $70^\circ$ nên bằng $110^\circ$.`));
T1.push(mc(R`Cho hai đường thẳng song song $a$, $b$ bị cắt bởi đường thẳng $c$ tại $A$ và $B$ như hình bên; góc tại $A$ có số đo $115^\circ$. Số đo của góc được đánh dấu "?" tại $B$ là`,
  R`$115^\circ$`, [R`$65^\circ$`, R`$25^\circ$`, R`$75^\circ$`], 3,
  R`Hai góc được đánh dấu ở vị trí đồng vị (cùng nằm bên trái đường $c$ và phía trên các đường $a$, $b$). Vì $a\parallel b$ nên hai góc đồng vị bằng nhau: góc tại $B$ bằng $115^\circ$. Phương án $65^\circ$ là góc kề bù với nó.`, img('tb', 10)));
T1.push(mc(R`Tam giác $ABC$ có $\widehat A=60^\circ$, $\widehat B=45^\circ$. Số đo góc $C$ là`,
  R`$75^\circ$`, [R`$105^\circ$`, R`$85^\circ$`, R`$65^\circ$`], 1,
  R`Tổng ba góc của một tam giác bằng $180^\circ$: $\widehat C=180^\circ-60^\circ-45^\circ=75^\circ$. Phương án $105^\circ$ là $60^\circ+45^\circ$ (góc ngoài tại $C$).`));
T1.push(mc(R`Cho $\triangle ABC=\triangle MNP$ và $AB=4$ cm. Cạnh nào của tam giác $MNP$ có độ dài $4$ cm?`,
  R`$MN$`, [R`$NP$`, R`$MP$`, R`Không xác định được`], 0,
  R`Hai tam giác bằng nhau thì các cạnh tương ứng bằng nhau. Theo thứ tự đỉnh, $A\leftrightarrow M$, $B\leftrightarrow N$ nên cạnh $AB$ tương ứng với $MN$: $MN=4$ cm.`));

T1.push(tf(R`Cho $x=-\dfrac25$ và $y=\dfrac{3}{10}$.`,
  [R`$x+y=-\dfrac{1}{10}$.`, R`$x\cdot y=-\dfrac{3}{25}$.`, R`$x:y=-\dfrac34$.`, R`$x<y$.`],
  [true, true, false, true],
  R`a) Đúng: $-\dfrac{4}{10}+\dfrac{3}{10}=-\dfrac{1}{10}$. b) Đúng: $-\dfrac25\cdot\dfrac3{10}=-\dfrac{6}{50}=-\dfrac{3}{25}$. c) Sai: $-\dfrac25:\dfrac{3}{10}=-\dfrac25\cdot\dfrac{10}{3}=-\dfrac43$. d) Đúng: số âm nhỏ hơn số dương.`,
  { verify: '(()=>{const x=-2/5,y=3/10,n=(a,b)=>Math.abs(a-b)<1e-12;return [n(x+y,-1/10), n(x*y,-3/25), n(x/y,-3/4), x<y]})()' }));
T1.push(tf(R`Xét tính đúng sai của các khẳng định sau về số thực:`,
  [R`$\sqrt{16}=\pm4$.`, R`$\sqrt2$ là số vô tỉ.`, R`$\left|-\sqrt3\right|=\sqrt3$.`, R`$-\sqrt5>-2$.`],
  [false, true, true, false],
  R`a) Sai: căn bậc hai số học của $16$ là số không âm, $\sqrt{16}=4$. b) Đúng. c) Đúng: giá trị tuyệt đối của số âm là số đối của nó. d) Sai: $\sqrt5>\sqrt4=2$ nên $-\sqrt5<-2$.`,
  { verify: '[Math.sqrt(16)<0, true, Math.abs(-Math.sqrt(3))===Math.sqrt(3), -Math.sqrt(5)>-2]' }));
T1.push(tf(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn nhiệt độ ở Hà Nội tại một số thời điểm trong một ngày.`,
  [R`Nhiệt độ cao nhất trong các thời điểm đã cho là lúc $13$ giờ.`, R`Nhiệt độ lúc $10$ giờ là $28^\circ\mathrm{C}$.`, R`Từ $13$ giờ đến $19$ giờ nhiệt độ tăng dần.`, R`Chênh lệch giữa nhiệt độ cao nhất và thấp nhất là $7^\circ\mathrm{C}$.`],
  [true, true, false, true],
  R`Đọc biểu đồ: $7$ h: $24$; $10$ h: $28$; $13$ h: $31$; $16$ h: $30$; $19$ h: $26$ (°C). a) Đúng: $31^\circ\mathrm{C}$ lúc $13$ h. b) Đúng. c) Sai: từ $13$ h đến $19$ h nhiệt độ giảm ($31\to30\to26$). d) Đúng: $31-24=7$.`,
  { verify: '(()=>{const v=[24,28,31,30,26];return [v.indexOf(Math.max(...v))===2, v[1]===28, v[3]>v[2]&&v[4]>v[3], Math.max(...v)-Math.min(...v)===7]})()', ...img('tb', 15) }));
T1.push(tf(R`Cho tam giác $ABC$ có $AB=AC$; $M$ là trung điểm của $BC$ (hình bên).`,
  [R`$\triangle ABM=\triangle ACM$ (c.c.c).`, R`$\widehat{BAM}=\widehat{CAM}$.`, R`$AM\perp BC$.`, R`Nếu $\widehat B=50^\circ$ thì $\widehat{BAC}=70^\circ$.`],
  [true, true, true, false],
  R`a) Đúng: $AB=AC$, $BM=CM$, $AM$ chung. b) Đúng: hai góc tương ứng. c) Đúng: $\widehat{AMB}=\widehat{AMC}$ và hai góc này kề bù nên mỗi góc bằng $90^\circ$. d) Sai: từ a) có $\widehat C=\widehat B=50^\circ$, nên $\widehat{BAC}=180^\circ-50^\circ-50^\circ=80^\circ$.`,
  { verify: `(()=>{${V}const A=[0,4],B=[-3,0],C=[3,0],M=[0,0];const ang=(P,Q,S)=>Math.acos(dot(sub(P,Q),sub(S,Q))/len(sub(P,Q))/len(sub(S,Q)))*180/Math.PI;return [near(len(sub(B,A)),len(sub(C,A))), near(ang(B,A,M),ang(C,A,M)), near(dot(sub(M,A),sub(C,B)),0), 180-2*50===70]})()`, ...img('tb', 16) }));

T1.push(sa(R`Tính giá trị của biểu thức $\left(-\dfrac12\right)^2\cdot8-\dfrac34$ (viết kết quả dưới dạng số thập phân).`, ['1,25', '1.25'],
  R`$\left(-\dfrac12\right)^2=\dfrac14$; $\dfrac14\cdot8=2$; $2-\dfrac34=\dfrac54=1{,}25$.`,
  { verify: '(-1/2)**2*8-3/4' }));
T1.push(sa(R`Tìm $x$, biết $x+\dfrac34=\dfrac12$ (viết kết quả dưới dạng số thập phân).`, ['-0,25', '-0.25'],
  R`Chuyển vế: $x=\dfrac12-\dfrac34=\dfrac24-\dfrac34=-\dfrac14=-0{,}25$.`,
  { verify: '1/2-3/4' }));
T1.push(sa(R`Tính giá trị của biểu thức $2\sqrt{0{,}36}-\sqrt{\dfrac{9}{25}}$.`, ['0,6', '0.6'],
  R`$\sqrt{0{,}36}=0{,}6$ nên $2\sqrt{0{,}36}=1{,}2$; $\sqrt{\dfrac{9}{25}}=\dfrac35=0{,}6$. Kết quả $1{,}2-0{,}6=0{,}6$.`,
  { verify: 'Math.round((2*Math.sqrt(0.36)-Math.sqrt(9/25))*1e9)/1e9' }));
T1.push(sa(R`Ti vi loại $32$ in-sơ có đường chéo màn hình dài $32$ in-sơ. Biết $1$ in-sơ $\approx2{,}54$ cm. Đường chéo màn hình ti vi đó dài khoảng bao nhiêu xentimét (làm tròn đến hàng đơn vị)?`, ['81'],
  R`$32\cdot2{,}54=81{,}28\approx81$ (cm).`,
  { verify: 'Math.round(32*2.54)' }));
T1.push(sa(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ các khoản chi tiêu trong một tháng của gia đình bạn An. Tổng chi tiêu của tháng đó là $12$ triệu đồng. Gia đình bạn An chi cho giáo dục bao nhiêu triệu đồng?`, ['3'],
  R`Chi cho giáo dục chiếm $25\%$: $12\cdot25\%=3$ (triệu đồng).`,
  { verify: '12*25/100', ...img('tb', 21) }));
T1.push(sa(R`Cho $\widehat{xOy}=130^\circ$ và $Ot$ là tia phân giác của góc $xOy$. Tính số đo góc $xOt$ (đơn vị: độ).`, ['65'],
  R`Tia phân giác chia góc thành hai góc bằng nhau: $\widehat{xOt}=\dfrac{130^\circ}{2}=65^\circ$.`,
  { verify: '130/2' }));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Kết quả của phép tính $\dfrac23-\dfrac13\cdot\dfrac94$ là`,
  R`$-\dfrac{1}{12}$`, [R`$\dfrac{1}{12}$`, R`$\dfrac14$`, R`$-\dfrac14$`], 0,
  R`Nhân trước, trừ sau: $\dfrac13\cdot\dfrac94=\dfrac34$; $\dfrac23-\dfrac34=\dfrac{8}{12}-\dfrac{9}{12}=-\dfrac{1}{12}$. Phương án $\dfrac{1}{12}$ là sai dấu khi trừ ($\dfrac{9}{12}-\dfrac{8}{12}$).`));
T2.push(mc(R`Số $x$ thỏa mãn $\dfrac34x=\left(-\dfrac12\right)^3$ là`,
  R`$-\dfrac16$`, [R`$\dfrac16$`, R`$-\dfrac{3}{32}$`, R`$\dfrac{3}{32}$`], 2,
  R`$\left(-\dfrac12\right)^3=-\dfrac18$. $x=-\dfrac18:\dfrac34=-\dfrac18\cdot\dfrac43=-\dfrac16$. Phương án $-\dfrac{3}{32}$ là nhân thay vì chia cho $\dfrac34$.`));
T2.push(mc(R`Giá trị của biểu thức $\left(2^3\right)^2:2^4$ là`,
  '$4$', ['$2$', '$16$', '$8$'], 1,
  R`$\left(2^3\right)^2=2^6$; $2^6:2^4=2^{6-4}=2^2=4$. Phương án $2$ là cộng số mũ $3+2=5$ rồi trừ $4$.`,
  { verify: '(2**3)**2/2**4' }));
T2.push(mc(R`Số $x$ thỏa mãn $\sqrt{x+1}=3$ là`,
  '$8$', ['$2$', '$10$', '$4$'], 3,
  R`$\sqrt{x+1}=3\Leftrightarrow x+1=9\Leftrightarrow x=8$. Phương án $2$ là quên bình phương ($x+1=3$).`,
  { verify: '(()=>{for(let x=-1;x<=100;x++)if(Math.sqrt(x+1)===3)return x})()' }));
T2.push(mc(R`Các giá trị của $x$ thỏa mãn $|x-1|=3$ là`,
  R`$x=4$ hoặc $x=-2$`, [R`$x=4$`, R`$x=2$ hoặc $x=-4$`, R`$x=-2$`], 3,
  R`$|x-1|=3\Leftrightarrow x-1=3$ hoặc $x-1=-3\Leftrightarrow x=4$ hoặc $x=-2$. Phương án chỉ có $x=4$ là bỏ sót trường hợp $x-1=-3$.`));
T2.push(mc(R`Các số $\sqrt2$; $-1{,}5$; $0$; $-\sqrt3$ được sắp xếp theo thứ tự tăng dần là`,
  R`$-\sqrt3;\ -1{,}5;\ 0;\ \sqrt2$`, [R`$-1{,}5;\ -\sqrt3;\ 0;\ \sqrt2$`, R`$0;\ \sqrt2;\ -1{,}5;\ -\sqrt3$`, R`$\sqrt2;\ 0;\ -1{,}5;\ -\sqrt3$`], 1,
  R`$\sqrt3\approx1{,}73>1{,}5$ nên $-\sqrt3<-1{,}5$. Thứ tự tăng dần: $-\sqrt3<-1{,}5<0<\sqrt2$. Phương án đặt $-1{,}5$ trước $-\sqrt3$ là so sánh nhầm hai số âm.`));
T2.push(mc(R`Làm tròn số $12{,}3456$ đến hàng phần trăm ta được`,
  R`$12{,}35$`, [R`$12{,}34$`, R`$12{,}3$`, R`$12{,}346$`], 0,
  R`Chữ số hàng phần trăm là $4$, chữ số ngay sau nó là $5\ge5$ nên tăng $4$ lên $5$: $12{,}35$. Phương án $12{,}34$ là bỏ đi phần sau mà không làm tròn.`,
  { verify: 'Math.round(12.3456*100)/100' }));
T2.push(mc(R`Dãy dữ liệu nào sau đây là dữ liệu định tính?`,
  'Phương tiện đến trường của các bạn: xe đạp, đi bộ, xe buýt.', ['Số anh chị em ruột của các bạn: 0; 1; 2; 1.', 'Thời gian tự học (phút) của các bạn: 60; 45; 90.', 'Điểm kiểm tra Toán của các bạn: 7,5; 8; 9.'], 2,
  R`Phương tiện đến trường là dữ liệu không biểu diễn bằng số nên là dữ liệu định tính. Ba dãy còn lại đều là số liệu.`));
T2.push(mc(R`Để khảo sát thời gian ngủ mỗi đêm của học sinh một trường THCS, cách chọn mẫu nào sau đây bảo đảm tính đại diện nhất?`,
  'Chọn ngẫu nhiên mỗi lớp 5 học sinh.', ['Chỉ khảo sát học sinh lớp 7A.', 'Chỉ khảo sát các bạn trong câu lạc bộ thể thao.', 'Chỉ khảo sát các bạn nữ của trường.'], 3,
  R`Mẫu đại diện phải gồm các học sinh ở mọi khối lớp, được chọn ngẫu nhiên. Các phương án còn lại chỉ lấy một nhóm đặc biệt (một lớp, một câu lạc bộ, một giới) nên không đại diện cho toàn trường.`));
T2.push(mc(R`Cho $a\parallel b$ bị cắt bởi đường thẳng $c$ tại $A$, $B$; hai góc so le trong tại $A$ và $B$ có số đo lần lượt là $(2x+10)^\circ$ và $70^\circ$ (hình bên). Giá trị của $x$ là`,
  '$30$', ['$35$', '$40$', '$85$'], 0,
  R`Vì $a\parallel b$ nên hai góc so le trong bằng nhau: $2x+10=70\Leftrightarrow x=30$. Phương án $85$ là cho nhầm $2x+10=180$; phương án $40$ là chuyển vế sai dấu ($2x=70+10$).`,
  { verify: '(()=>{for(let x=0;x<=90;x++)if(2*x+10===70)return x})()', ...img('kha', 10) }));
T2.push(mc(R`Tam giác $ABC$ có $\widehat A=70^\circ$, $\widehat B=45^\circ$. Số đo góc ngoài tại đỉnh $C$ của tam giác là`,
  R`$115^\circ$`, [R`$65^\circ$`, R`$135^\circ$`, R`$105^\circ$`], 2,
  R`Góc ngoài tại $C$ bằng tổng hai góc trong không kề với nó: $70^\circ+45^\circ=115^\circ$. Phương án $65^\circ$ là góc trong $\widehat C$.`));
T2.push(mc(R`Hai tam giác $ABC$ và $DEF$ có $AB=DE$, $\widehat B=\widehat E$. Cần thêm điều kiện nào để $\triangle ABC=\triangle DEF$ theo trường hợp cạnh – góc – cạnh?`,
  R`$BC=EF$`, [R`$AC=DF$`, R`$\widehat A=\widehat D$`, R`$\widehat C=\widehat F$`], 1,
  R`Trường hợp c.g.c cần góc xen giữa hai cạnh. Góc $B$ xen giữa $AB$ và $BC$; góc $E$ xen giữa $DE$ và $EF$. Vậy cần $BC=EF$. Điều kiện $\widehat A=\widehat D$ dẫn tới trường hợp g.c.g, không phải c.g.c.`));

T2.push(tf(R`Bác Lan mua $2{,}5$ kg táo giá $48$ nghìn đồng/kg và $1{,}2$ kg nho giá $120$ nghìn đồng/kg, đưa cho người bán $300$ nghìn đồng.`,
  [R`Số tiền mua táo là $120$ nghìn đồng.`, R`Số tiền mua nho là $144$ nghìn đồng.`, R`Tổng số tiền phải trả là $264$ nghìn đồng.`, R`Bác Lan được trả lại $46$ nghìn đồng.`],
  [true, true, true, false],
  R`a) Đúng: $2{,}5\cdot48=120$. b) Đúng: $1{,}2\cdot120=144$. c) Đúng: $120+144=264$. d) Sai: tiền trả lại $300-264=36$ nghìn đồng.`,
  { verify: '(()=>{const t=2.5*48,n=1.2*120;return [Math.abs(t-120)<1e-9, Math.abs(n-144)<1e-9, Math.abs(t+n-264)<1e-9, Math.abs(300-t-n-46)<1e-9]})()' }));
T2.push(tf(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ phần trăm các thành phần dinh dưỡng trong một loại thực phẩm: tinh bột $45\%$, chất đạm $5x\%$, chất béo $3x\%$, vitamin và khoáng chất $3x\%$.`,
  [R`$x=5$.`, R`Chất đạm chiếm $25\%$.`, R`Lượng chất béo nhiều hơn lượng vitamin và khoáng chất.`, R`Nếu loại thực phẩm đó chứa $180$ g tinh bột thì chứa $100$ g chất đạm.`],
  [true, true, false, true],
  R`a) Đúng: tổng các phần là $100\%$: $45+5x+3x+3x=100\Leftrightarrow11x=55\Leftrightarrow x=5$. b) Đúng: $5\cdot5=25\%$. c) Sai: chất béo và vitamin cùng chiếm $15\%$, bằng nhau. d) Đúng: $180$ g ứng với $45\%$ nên $1\%$ ứng với $4$ g; chất đạm $25\%$ ứng với $100$ g.`,
  { verify: '(()=>{let x=null;for(let k=0;k<=20;k++)if(45+11*k===100)x=k;return [x===5, 5*x===25, 3*x>3*x, Math.abs(180/45*25-100)<1e-9]})()', ...img('kha', 14) }));
T2.push(tf(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn doanh thu (triệu đồng) trong $6$ tháng đầu năm của một cửa hàng.`,
  [R`Tháng $6$ có doanh thu cao nhất.`, R`Tháng $1$ có doanh thu thấp nhất.`, R`Doanh thu tăng liên tục từ tháng $2$ đến tháng $6$.`, R`Doanh thu tháng $6$ tăng $40\%$ so với tháng $1$.`],
  [true, false, false, true],
  R`Đọc biểu đồ: T1: $50$; T2: $45$; T3: $55$; T4: $60$; T5: $58$; T6: $70$. a) Đúng. b) Sai: thấp nhất là tháng $2$ ($45$ triệu). c) Sai: tháng $5$ giảm so với tháng $4$. d) Đúng: $\dfrac{70-50}{50}=40\%$.`,
  { verify: '(()=>{const v=[50,45,55,60,58,70];let inc=true;for(let i=2;i<6;i++)if(v[i]<=v[i-1])inc=false;return [v.indexOf(Math.max(...v))===5, v.indexOf(Math.min(...v))===0, inc, Math.abs((v[5]-v[0])/v[0]-0.4)<1e-12]})()', ...img('kha', 15) }));
T2.push(tf(R`Cho tam giác $ABC$; $D$ là trung điểm của $AC$. Trên tia đối của tia $DB$ lấy điểm $M$ sao cho $DM=DB$ (hình bên).`,
  [R`$\triangle ADM=\triangle CDB$ (c.g.c).`, R`$AM=BC$.`, R`$AM\parallel BC$.`, R`$AM\perp BC$.`],
  [true, true, true, false],
  R`a) Đúng: $DA=DC$, $DM=DB$, $\widehat{ADM}=\widehat{CDB}$ (đối đỉnh). b) Đúng: hai cạnh tương ứng. c) Đúng: $\widehat{DAM}=\widehat{DCB}$ (hai góc tương ứng), hai góc này ở vị trí so le trong nên $AM\parallel BC$. d) Sai: $AM\parallel BC$ nên hai đường thẳng không vuông góc với nhau.`,
  { verify: `(()=>{${V}const A=[2,6],B=[0,0],C=[7,0],D=mul(0.5,add(A,C)),M=sub(mul(2,D),B);return [near(len(sub(M,D)),len(sub(B,D)))&&near(len(sub(A,D)),len(sub(C,D))), near(len(sub(M,A)),len(sub(C,B))), near(sub(M,A)[1]*sub(C,B)[0]-sub(M,A)[0]*sub(C,B)[1],0), near(dot(sub(M,A),sub(C,B)),0)]})()`, ...img('kha', 16) }));

T2.push(sa(R`Tính một cách hợp lí: $\dfrac49\cdot13{,}5-\dfrac49\cdot4{,}5$.`, ['4'],
  R`Đặt thừa số chung: $\dfrac49\cdot(13{,}5-4{,}5)=\dfrac49\cdot9=4$.`,
  { verify: 'Math.round((4/9*13.5-4/9*4.5)*1e9)/1e9' }));
T2.push(sa(R`Tìm giá trị lớn nhất của $x$ thỏa mãn $\left(x-\dfrac12\right)^2=\dfrac{9}{16}$ (viết dưới dạng số thập phân).`, ['1,25', '1.25'],
  R`$\left(x-\dfrac12\right)^2=\left(\dfrac34\right)^2\Leftrightarrow x-\dfrac12=\dfrac34$ hoặc $x-\dfrac12=-\dfrac34\Leftrightarrow x=\dfrac54$ hoặc $x=-\dfrac14$. Giá trị lớn nhất là $\dfrac54=1{,}25$.`,
  { verify: '(()=>{let m=-Infinity;for(let k=-400;k<=400;k++){const x=k/100;if(Math.abs((x-0.5)**2-9/16)<1e-12)m=Math.max(m,x)}return m})()' }));
T2.push(sa(R`Tính tổng các giá trị của $x$ thỏa mãn $|2x-1|+3=8$.`, ['1'],
  R`$|2x-1|=5\Leftrightarrow2x-1=5$ hoặc $2x-1=-5\Leftrightarrow x=3$ hoặc $x=-2$. Tổng bằng $1$.`,
  { verify: '(()=>{let s=0;for(let k=-100;k<=100;k++){const x=k/2;if(Math.abs(2*x-1)+3===8)s+=x}return s})()' }));
T2.push(sa(R`Một quốc gia nhỏ có diện tích khoảng $2{,}02$ km² và dân số khoảng $39\,000$ người. Mật độ dân số (số người trên $1$ km²) của quốc gia đó khoảng bao nhiêu người/km² (làm tròn đến hàng trăm)?`, ['19300'],
  R`Mật độ dân số $=\dfrac{39\,000}{2{,}02}\approx19\,306{,}9$ người/km²; làm tròn đến hàng trăm được $19\,300$ người/km².`,
  { verify: 'Math.round(39000/2.02/100)*100' }));
T2.push(sa(R`Cho hình bên: $AB\perp AE$, $DE\perp AE$, điểm $C$ thuộc đoạn $AE$, $\widehat{ABC}=50^\circ$, $\widehat{EDC}=40^\circ$. Tính số đo góc $BCD$ (đơn vị: độ).`, ['90'],
  R`Tam giác $ABC$ vuông tại $A$: $\widehat{ACB}=90^\circ-50^\circ=40^\circ$. Tam giác $EDC$ vuông tại $E$: $\widehat{ECD}=90^\circ-40^\circ=50^\circ$. Ba góc $\widehat{ACB}$, $\widehat{BCD}$, $\widehat{DCE}$ có tổng $180^\circ$ (vì $A$, $C$, $E$ thẳng hàng), nên $\widehat{BCD}=180^\circ-40^\circ-50^\circ=90^\circ$, tức $BC\perp CD$.`,
  { verify: '180-(90-50)-(90-40)', ...img('kha', 21) }));
T2.push(sa(R`Cho tam giác $ABC$ có $\widehat A=40^\circ$, $\widehat B=80^\circ$. Tia phân giác của góc $C$ cắt cạnh $AB$ tại $M$. Tính số đo góc $AMC$ (đơn vị: độ).`, ['110'],
  R`$\widehat C=180^\circ-40^\circ-80^\circ=60^\circ$, nên $\widehat{ACM}=30^\circ$. Trong tam giác $AMC$: $\widehat{AMC}=180^\circ-40^\circ-30^\circ=110^\circ$.`,
  { verify: '180-40-(180-40-80)/2' }));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Giá trị của tích $\left(1-\dfrac12\right)\left(1-\dfrac13\right)\left(1-\dfrac14\right)\cdots\left(1-\dfrac{1}{10}\right)$ là`,
  R`$0{,}1$`, [R`$0{,}9$`, '$1$', R`$0{,}5$`], 1,
  R`Tích bằng $\dfrac12\cdot\dfrac23\cdot\dfrac34\cdots\dfrac{9}{10}$; tử của mỗi phân số rút gọn với mẫu của phân số đứng trước, còn lại $\dfrac{1}{10}=0{,}1$. Phương án $0{,}9$ là chỉ lấy thừa số cuối cùng $\dfrac{9}{10}$.`,
  { verify: '(()=>{let p=1;for(let k=2;k<=10;k++)p*=1-1/k;return Math.round(p*1e12)/1e12})()' }));
T3.push(mc(R`Số $x$ thỏa mãn $\left(\dfrac13\right)^{2x-1}=\dfrac{1}{27}$ là`,
  '$2$', ['$1$', '$3$', '$-1$'], 2,
  R`$\dfrac{1}{27}=\left(\dfrac13\right)^3$ nên $2x-1=3\Leftrightarrow x=2$. Phương án $3$ là quên giải tiếp $2x-1=3$.`,
  { verify: '(()=>{for(let x=-10;x<=10;x++)if(Math.abs((1/3)**(2*x-1)-1/27)<1e-15)return x})()' }));
T3.push(mc(R`So sánh hai số $2^{30}$ và $3^{20}$ ta được`,
  R`$2^{30}<3^{20}$`, [R`$2^{30}>3^{20}$`, R`$2^{30}=3^{20}$`, 'Không so sánh được'], 3,
  R`$2^{30}=\left(2^3\right)^{10}=8^{10}$ và $3^{20}=\left(3^2\right)^{10}=9^{10}$. Vì $8<9$ nên $8^{10}<9^{10}$, tức $2^{30}<3^{20}$. Phương án "$2^{30}>3^{20}$" là so sánh nhầm theo số mũ ($30>20$).`));
T3.push(mc(R`Giá trị lớn nhất của biểu thức $A=1{,}5-|2x-3|$ là`,
  R`$1{,}5$`, ['$3$', R`$-1{,}5$`, '$0$'], 0,
  R`$|2x-3|\ge0$ nên $A\le1{,}5$, dấu bằng khi $2x-3=0\Leftrightarrow x=1{,}5$. Giá trị lớn nhất của $A$ là $1{,}5$.`,
  { verify: '(()=>{let m=-Infinity;for(let k=-1000;k<=1000;k++){const x=k/100;m=Math.max(m,1.5-Math.abs(2*x-3))}return m})()' }));
T3.push(mc(R`Trong các số $\sqrt4$; $\sqrt5$; $-\sqrt9$; $\pi$; $0{,}(12)$; $\sqrt{0{,}25}$; $\sqrt8$, có bao nhiêu số vô tỉ?`,
  '$3$', ['$2$', '$4$', '$5$'], 1,
  R`$\sqrt4=2$, $-\sqrt9=-3$, $0{,}(12)=\dfrac{12}{99}$, $\sqrt{0{,}25}=0{,}5$ là số hữu tỉ. Các số vô tỉ là $\sqrt5$, $\pi$, $\sqrt8$: có $3$ số. Phương án $4$ là coi nhầm $0{,}(12)$ (số thập phân vô hạn tuần hoàn) là số vô tỉ.`,
  { verify: '[4,5,9,8].filter(n=>!Number.isInteger(Math.sqrt(n))).length+1' }));
T3.push(mc(R`Làm tròn số $3{,}14159$ với độ chính xác $0{,}005$ ta được`,
  R`$3{,}14$`, [R`$3{,}142$`, R`$3{,}1$`, R`$3{,}15$`], 2,
  R`Độ chính xác $0{,}005$ (nửa đơn vị của hàng phần trăm) nghĩa là làm tròn đến hàng phần trăm: $3{,}14159\approx3{,}14$ (chữ số sau hàng phần trăm là $1<5$). Phương án $3{,}142$ là làm tròn đến hàng phần nghìn.`,
  { verify: 'Math.round(3.14159*100)/100' }));
T3.push(mc(R`Trong một biểu đồ hình quạt tròn, phần ứng với tỉ lệ $25\%$ là một hình quạt có góc ở tâm bằng`,
  R`$90^\circ$`, [R`$25^\circ$`, R`$45^\circ$`, R`$100^\circ$`], 3,
  R`Cả hình tròn ($360^\circ$) ứng với $100\%$, nên $25\%$ ứng với góc ở tâm $360^\circ\cdot25\%=90^\circ$. Phương án $25^\circ$ là lấy nhầm số phần trăm làm số đo góc.`));
T3.push(mc(R`Một bạn lập bảng tỉ lệ phần trăm học sinh lớp 7B theo loại cây được chọn trồng: Bàng $30\%$, Phượng $25\%$, Sấu $40\%$, Hoa sữa $10\%$. Nhận xét nào sau đây đúng?`,
  R`Dữ liệu không hợp lí vì tổng các tỉ lệ là $105\%$.`, [R`Dữ liệu hợp lí; cây Sấu được chọn nhiều nhất.`, R`Dữ liệu hợp lí; cây Hoa sữa được chọn ít nhất.`, R`Dữ liệu không hợp lí vì tỉ lệ Sấu lớn hơn Bàng.`], 0,
  R`Mỗi học sinh chọn một loại cây nên tổng các tỉ lệ phải bằng $100\%$. Ở đây $30+25+40+10=105\%$, nên dữ liệu không hợp lí (cần kiểm tra lại). Các nhận xét "Sấu nhiều nhất", "Hoa sữa ít nhất" dựa trên dữ liệu sai nên không có ý nghĩa.`));
T3.push(mc(R`Cho hai góc kề bù $\widehat{xOy}$ và $\widehat{yOz}$. Gọi $Om$, $On$ lần lượt là tia phân giác của hai góc đó. Số đo góc $mOn$ là`,
  R`$90^\circ$`, [R`$180^\circ$`, R`$45^\circ$`, R`$60^\circ$`], 0,
  R`$\widehat{mOn}=\widehat{mOy}+\widehat{yOn}=\dfrac12\widehat{xOy}+\dfrac12\widehat{yOz}=\dfrac12\cdot180^\circ=90^\circ$. Phương án $45^\circ$ là chia đôi thêm một lần.`));
T3.push(mc(R`Cho hình bên, trong đó $Ax\parallel By$, $\widehat{xAC}=40^\circ$, $\widehat{yBC}=30^\circ$ ($C$ nằm giữa hai đường thẳng). Số đo góc $ACB$ là`,
  R`$70^\circ$`, [R`$110^\circ$`, R`$10^\circ$`, R`$140^\circ$`], 1,
  R`Qua $C$ kẻ tia $Ct\parallel Ax$ (cùng chiều), khi đó $Ct\parallel By$. $\widehat{ACt}=\widehat{xAC}=40^\circ$, $\widehat{BCt}=\widehat{yBC}=30^\circ$ (các cặp góc so le trong). Vậy $\widehat{ACB}=40^\circ+30^\circ=70^\circ$. Phương án $10^\circ$ là lấy hiệu hai góc.`, img('gioi', 10)));
T3.push(mc(R`Tam giác $ABC$ có $\widehat A=40^\circ$ và $\widehat B-\widehat C=50^\circ$. Tam giác $ABC$ là`,
  'tam giác tù', ['tam giác vuông tại $B$', 'tam giác nhọn', 'tam giác vuông tại $C$'], 3,
  R`$\widehat B+\widehat C=140^\circ$ và $\widehat B-\widehat C=50^\circ$ nên $\widehat B=95^\circ$, $\widehat C=45^\circ$. Tam giác có một góc tù ($95^\circ$) nên là tam giác tù.`));
T3.push(mc(R`Hai tam giác $ABC$ vuông tại $A$ và $DEF$ vuông tại $D$ có $BC=EF$. Cần thêm điều kiện nào để hai tam giác bằng nhau theo trường hợp cạnh huyền – góc nhọn?`,
  R`$\widehat B=\widehat E$`, [R`$AB=DE$`, R`$\widehat A=\widehat D$`, R`$AC=EF$`], 2,
  R`Trường hợp cạnh huyền – góc nhọn cần thêm một cặp góc nhọn tương ứng bằng nhau: $\widehat B=\widehat E$. Điều kiện $AB=DE$ cho trường hợp cạnh huyền – cạnh góc vuông (khác trường hợp được hỏi); $\widehat A=\widehat D=90^\circ$ đã có sẵn.`));

T3.push(tf(R`Cho $A=2^0+2^1+2^2+\dots+2^{10}$.`,
  [R`$A=2^{11}-1$.`, R`$A=2048$.`, R`$A<2^{11}$.`, R`$A$ chia hết cho $3$.`],
  [true, false, true, false],
  R`a) Đúng: $2A=2^1+2^2+\dots+2^{11}$, nên $2A-A=2^{11}-2^0$, tức $A=2^{11}-1$. b) Sai: $A=2048-1=2047$. c) Đúng: $A=2^{11}-1<2^{11}$. d) Sai: $2047$ có tổng các chữ số là $13$, không chia hết cho $3$.`,
  { verify: '(()=>{let A=0;for(let k=0;k<=10;k++)A+=2**k;return [A===2**11-1, A===2048, A<2**11, A%3===0]})()' }));
T3.push(tf(R`Cho biểu thức $E=3-|x-1{,}5|$.`,
  [R`$E\le3$ với mọi giá trị của $x$.`, R`$E$ đạt giá trị lớn nhất khi $x=1{,}5$.`, R`$E=1$ khi và chỉ khi $x=3{,}5$.`, R`Có đúng $7$ số nguyên $x$ để $E\ge0$.`],
  [true, true, false, false],
  R`a) Đúng: $|x-1{,}5|\ge0$. b) Đúng: $E=3$ khi $x=1{,}5$. c) Sai: $|x-1{,}5|=2\Leftrightarrow x=3{,}5$ hoặc $x=-0{,}5$ (hai giá trị). d) Sai: $E\ge0\Leftrightarrow|x-1{,}5|\le3\Leftrightarrow-1{,}5\le x\le4{,}5$; các số nguyên là $-1;0;1;2;3;4$: có $6$ số.`,
  { verify: '(()=>{const E=x=>3-Math.abs(x-1.5);let le=true,arg=null,mx=-Infinity,sol=[],c=0;for(let k=-1000;k<=1000;k++){const x=k/100;if(E(x)>3)le=false;if(E(x)>mx){mx=E(x);arg=x}if(Math.abs(E(x)-1)<1e-12)sol.push(x)}for(let x=-50;x<=50;x++)if(E(x)>=0)c++;return [le, arg===1.5, sol.length===1&&sol[0]===3.5, c===7]})()' }));
T3.push(tf(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn số khách du lịch (nghìn lượt) đến một khu nghỉ dưỡng từ năm $2019$ đến năm $2024$.`,
  [R`Số khách giảm liên tục từ năm $2019$ đến năm $2021$.`, R`Số khách năm $2024$ tăng $20\%$ so với năm $2023$.`, R`Số khách năm $2021$ bằng $\dfrac13$ số khách năm $2019$.`, R`Trung bình mỗi năm (trong $6$ năm) khu nghỉ dưỡng đón hơn $110$ nghìn lượt khách.`],
  [true, true, true, false],
  R`Đọc biểu đồ: $120;\ 60;\ 40;\ 90;\ 150;\ 180$ (nghìn lượt). a) Đúng: $120>60>40$. b) Đúng: $\dfrac{180-150}{150}=20\%$. c) Đúng: $\dfrac{40}{120}=\dfrac13$. d) Sai: trung bình $\dfrac{640}{6}\approx106{,}7<110$ nghìn lượt.`,
  { verify: '(()=>{const v=[120,60,40,90,150,180];return [v[0]>v[1]&&v[1]>v[2], Math.abs((v[5]-v[4])/v[4]-0.2)<1e-12, Math.abs(v[2]/v[0]-1/3)<1e-12, v.reduce((a,b)=>a+b,0)/6>110]})()', ...img('gioi', 15) }));
T3.push(tf(R`Cho tam giác $ABC$ vuông tại $A$; $M$ là trung điểm của $BC$. Trên tia đối của tia $MA$ lấy điểm $E$ sao cho $ME=MA$ (hình bên).`,
  [R`$\triangle AMB=\triangle EMC$.`, R`$CE=AB$ và $CE\perp AB$.`, R`$AC\perp CE$.`, R`$AE=BC$.`],
  [true, false, true, true],
  R`a) Đúng: $MA=ME$, $MB=MC$, $\widehat{AMB}=\widehat{EMC}$ (đối đỉnh) (c.g.c). b) Sai: $CE=AB$ đúng nhưng $\widehat{MCE}=\widehat{MBA}$ (so le trong) nên $CE\parallel AB$, không vuông góc. c) Đúng: $CE\parallel AB$ và $AB\perp AC$ nên $AC\perp CE$. d) Đúng: $\triangle ACE=\triangle CAB$ (c.g.c, vì $CE=AB$, $\widehat{ACE}=\widehat{CAB}=90^\circ$, $AC$ là cạnh chung), nên $AE=BC$ (hai cạnh tương ứng); từ đó $AM=\dfrac{AE}{2}=\dfrac{BC}{2}$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[0,6],C=[8,0],M=mul(0.5,add(B,C)),E=sub(mul(2,M),A);return [near(len(sub(B,A)),len(sub(E,C)))&&near(len(sub(M,A)),len(sub(M,E))), near(len(sub(E,C)),6)&&near(dot(sub(E,C),sub(B,A)),0), near(dot(sub(C,A),sub(E,C)),0), near(len(sub(E,A)),len(sub(C,B)))]})()`, ...img('gioi', 16) }));

T3.push(sa(R`Tính tổng $\dfrac{1}{1\cdot2}+\dfrac{1}{2\cdot3}+\dfrac{1}{3\cdot4}+\dots+\dfrac{1}{9\cdot10}$ (viết dưới dạng số thập phân).`, ['0,9', '0.9'],
  R`$\dfrac{1}{k(k+1)}=\dfrac1k-\dfrac{1}{k+1}$. Tổng bằng $\left(1-\dfrac12\right)+\left(\dfrac12-\dfrac13\right)+\dots+\left(\dfrac19-\dfrac{1}{10}\right)=1-\dfrac{1}{10}=0{,}9$.`,
  { verify: '(()=>{let s=0;for(let k=1;k<=9;k++)s+=1/(k*(k+1));return Math.round(s*1e12)/1e12})()' }));
T3.push(sa(R`Tìm $x$, biết $(2x-1)^3=-27$.`, ['-1'],
  R`$(2x-1)^3=(-3)^3\Leftrightarrow2x-1=-3\Leftrightarrow x=-1$.`,
  { verify: '(()=>{for(let x=-20;x<=20;x++)if((2*x-1)**3===-27)return x})()' }));
T3.push(sa(R`Tìm số tự nhiên $n$, biết $2^n\cdot4=128$.`, ['5'],
  R`$2^n\cdot2^2=2^7\Leftrightarrow2^{n+2}=2^7\Leftrightarrow n+2=7\Leftrightarrow n=5$.`,
  { verify: '(()=>{for(let n=0;n<=20;n++)if(2**n*4===128)return n})()' }));
T3.push(sa(R`Biết $1$ dặm $\approx1{,}609$ km. Quãng đường $100$ km dài khoảng bao nhiêu dặm (làm tròn đến hàng đơn vị)?`, ['62'],
  R`$100:1{,}609\approx62{,}15$, làm tròn đến hàng đơn vị được $62$ dặm.`,
  { verify: 'Math.round(100/1.609)' }));
T3.push(sa(R`Cho tam giác $ABC$ có $\widehat B=70^\circ$, $\widehat C=30^\circ$. Tia phân giác của góc $A$ cắt cạnh $BC$ tại $D$. Tính số đo góc $ADB$ (đơn vị: độ).`, ['70'],
  R`$\widehat{BAC}=180^\circ-70^\circ-30^\circ=80^\circ$, nên $\widehat{BAD}=40^\circ$. Trong tam giác $ABD$: $\widehat{ADB}=180^\circ-70^\circ-40^\circ=70^\circ$.`,
  { verify: '180-70-(180-70-30)/2' }));
T3.push(sa(R`Lớp 7A có $40$ học sinh, mỗi bạn chọn đúng một môn thể thao yêu thích nhất. Kết quả: bóng đá $40\%$, cầu lông $x\%$, bơi $2x\%$, các môn khác $15\%$. Có bao nhiêu học sinh chọn môn bơi?`, ['12'],
  R`Tổng các tỉ lệ bằng $100\%$: $40+x+2x+15=100\Leftrightarrow3x=45\Leftrightarrow x=15$. Bơi chiếm $2x=30\%$, tức $40\cdot30\%=12$ học sinh.`,
  { verify: '(()=>{for(let x=0;x<=100;x++)if(40+3*x+15===100)return 40*2*x/100})()' }));

writeExams({
  outDir: resolve(here, '..'), grade: 7, topic: 'Ôn tập học kì I', slugBase: 'on-tap-hk1', figDir: 'hinh/on-tap-hk1', figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): phép tính với số hữu tỉ, lũy thừa, căn bậc hai số học, số vô tỉ, giá trị tuyệt đối, dữ liệu và biểu đồ, góc kề bù – đối đỉnh, đường thẳng song song, tổng ba góc của tam giác, tam giác bằng nhau.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: thứ tự thực hiện phép tính, tìm x với lũy thừa và giá trị tuyệt đối, so sánh và làm tròn số thực, bài toán thực tế, đọc biểu đồ hình quạt tròn và biểu đồ đoạn thẳng, góc so le trong, góc ngoài, các trường hợp bằng nhau của tam giác.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: tính hợp lí tích và tổng dãy số, so sánh lũy thừa, giá trị lớn nhất với giá trị tuyệt đối, làm tròn theo độ chính xác, phân tích tính hợp lí của dữ liệu, tia phân giác, đường thẳng song song, tam giác vuông bằng nhau.',
  },
});
