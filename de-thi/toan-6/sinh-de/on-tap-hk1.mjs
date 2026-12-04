// Sinh 3 đề Ôn tập học kì I — Toán 6 (ƯC, BC, ƯCLN, BCNN; số nguyên; quy tắc dấu ngoặc; chu vi, diện tích tứ giác;
// trục đối xứng, tâm đối xứng — SGK KNTT), theo đề cương HK1 THCS Nguyễn Trường Tộ 2025–2026. Cấu trúc 12–4–6, 90 phút.
//   node de-thi/toan-6/sinh-de/on-tap-hk1.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, mc, tf, sa, writeExams } from '../../sinh-de-chung/lib-de.mjs';
import { text, line, dot, arrow, wrap } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const FILL = '#d6ef9e';
const poly = (pts, o = {}) => `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"/>`;
const lbl = (x, y, s, o = {}) => text(x, y, s, { it: false, size: 16, ...o });
// Đường kích thước có mũi tên hai đầu, nhãn ở giữa.
const dimH = (x1, x2, y, s) => arrow((x1 + x2) / 2, y, x1, y, { w: 1.1, size: 8 }) + arrow((x1 + x2) / 2, y, x2, y, { w: 1.1, size: 8 }) + line(x1, y - 6, x1, y + 6, { w: 1 }) + line(x2, y - 6, x2, y + 6, { w: 1 }) + `<rect x="${(x1 + x2) / 2 - 26}" y="${y - 10}" width="52" height="20" fill="#fff"/>` + lbl((x1 + x2) / 2, y, s, { size: 15 });
const dimV = (x, y1, y2, s) => arrow(x, (y1 + y2) / 2, x, y1, { w: 1.1, size: 8 }) + arrow(x, (y1 + y2) / 2, x, y2, { w: 1.1, size: 8 }) + line(x - 6, y1, x + 6, y1, { w: 1 }) + line(x - 6, y2, x + 6, y2, { w: 1 }) + `<rect x="${x - 24}" y="${(y1 + y2) / 2 - 10}" width="48" height="20" fill="#fff"/>` + lbl(x, (y1 + y2) / 2, s, { size: 15 });
const sqMark = (x, y, dx, dy, s = 10) => `<polyline points="${x + dx * s},${y} ${x + dx * s},${y + dy * s} ${x},${y + dy * s}" fill="none" stroke="#000" stroke-width="1.2"/>`;

// Trục số: ticks từ a đến b, ghi số ở các giá trị trong shown, điểm có tên đặt phía trên.
function numberLine(a, b, shown, points) {
  const u = 42, x0 = 40, X = (v) => x0 + (v - a) * u, y = 70;
  let s = arrow(x0 - 25, y, X(b) + 40, y, { w: 1.6 });
  for (let v = a; v <= b; v++) s += line(X(v), y - 6, X(v), y + 6, { w: 1.4 });
  for (const v of shown) s += lbl(X(v), y + 24, String(v).replace('-', '−'), { size: 17 });
  for (const [k, v] of Object.entries(points)) s += dot(X(v), y, { r: 4.5, color: '#c0392b' }) + text(X(v), y - 22, k, { size: 19 });
  return wrap(X(b) + 70, 110, s);
}
// Hình thang cân: đáy lớn bot, đáy nhỏ top, chiều cao h (đơn vị unit), tỉ lệ k px/đơn vị.
function trapezoid(bot, top, h, unit, k) {
  const x0 = 50, yB = 40 + h * k, off = ((bot - top) / 2) * k;
  const D = [x0, yB], C = [x0 + bot * k, yB], B = [x0 + off + top * k, 40], A = [x0 + off, 40], H = [x0 + off, yB];
  let s = poly([A, B, C, D], { fill: '#fbe3c4', w: 2 });
  s += line(...A, ...H, { dash: '6 4', w: 1.4 }) + sqMark(H[0], H[1], 1, -1);
  s += lbl((A[0] + B[0]) / 2, 24, `${top} ${unit}`) + lbl((C[0] + D[0]) / 2, yB + 22, `${bot} ${unit}`) + lbl(A[0] + 8, (A[1] + yB) / 2, `${h} ${unit}`, { anchor: 'start' });
  return wrap(C[0] + 50, yB + 45, s);
}
// Khu vườn hình chữ nhật W×L, khu trồng rau w×l ở chính giữa.
function garden(L, W, l, w, k, inner, outer) {
  const x0 = 50, y0 = 40, X1 = x0 + L * k, Y1 = y0 + W * k, ix = x0 + ((L - l) / 2) * k, iy = y0 + ((W - w) / 2) * k;
  let s = `<rect x="${x0}" y="${y0}" width="${L * k}" height="${W * k}" fill="#e7e2d6" stroke="#000" stroke-width="2"/>`;
  s += `<rect x="${ix}" y="${iy}" width="${l * k}" height="${w * k}" fill="#9fd67a" stroke="#2e7d32" stroke-width="2"/>`;
  s += lbl((x0 + X1) / 2, y0 - 16, `${L} m`) + lbl(x0 - 10, (y0 + Y1) / 2, `${W} m`, { anchor: 'end' });
  s += lbl(ix + (l * k) / 2, iy + 16, `${l} m`) + lbl(ix + 8, iy + (w * k) / 2 + 18, `${w} m`, { anchor: 'start' });
  s += lbl(ix + (l * k) / 2, iy + (w * k) / 2, inner, { size: 15, bold: true }) + lbl((x0 + X1) / 2, Y1 - 13, outer, { size: 15 });
  return wrap(X1 + 50, Y1 + 30, s);
}

// ---------------- HÌNH ----------------
const H = {};
{ // Mức 1, câu 12: bốn chữ cái
  let s = '';
  ['N', 'S', 'Z', 'A'].forEach((c, i) => {
    s += `<rect x="${20 + i * 110}" y="15" width="90" height="100" fill="#f4f8ff" stroke="#9ab" stroke-width="1"/>`;
    s += `<text x="${65 + i * 110}" y="92" font-family="Arial" font-weight="bold" font-size="78" text-anchor="middle" fill="#1f5fa8">${c}</text>`;
  });
  H['tb-cau-12'] = wrap(470, 130, s);
}
{ // Mức 1, câu 15: hình bình hành ABCD, đáy DC = 10, AD = 7, chiều cao AH = 6
  const k = 25, D = [50, 210], C = [50 + 10 * k, 210], dx = Math.sqrt(13) * k, A = [D[0] + dx, 210 - 6 * k], B = [C[0] + dx, A[1]], Hh = [A[0], 210];
  let s = poly([A, B, C, D], { fill: '#e3efff', w: 2 }) + line(...A, ...Hh, { dash: '6 4', w: 1.4 }) + sqMark(Hh[0], Hh[1], 1, -1);
  s += text(A[0] - 4, A[1] - 14, 'A') + text(B[0] + 6, B[1] - 14, 'B') + text(C[0] + 14, C[1] + 10, 'C') + text(D[0] - 14, D[1] + 10, 'D') + text(Hh[0], Hh[1] + 18, 'H');
  s += dimH(D[0], C[0], 245, '10 cm') + lbl((A[0] + D[0]) / 2 - 12, (A[1] + D[1]) / 2, '7 cm', { anchor: 'end' }) + lbl(A[0] + 8, (A[1] + 210) / 2, '6 cm', { anchor: 'start' });
  H['tb-cau-15'] = wrap(B[0] + 50, 265, s);
}
H['tb-cau-21'] = trapezoid(30, 20, 12, 'm', 8);
{ // Mức 2, câu 11: bốn hình a, b, c, d
  const shapes = [
    [[20, 110], [140, 110], [110, 40], [50, 40]],
    [[12, 110], [112, 110], [148, 40], [48, 40]],
    [[25, 40], [135, 40], [135, 110], [25, 110]],
    [[30, 112], [130, 112], [80, 112 - 86.6]],
  ];
  let s = '';
  shapes.forEach((pts, i) => {
    s += poly(pts.map(([x, y]) => [x + i * 170, y]), { fill: FILL, w: 1.6 });
    s += lbl(80 + i * 170, 138, `Hình ${'abcd'[i]}`, { size: 17 });
  });
  H['kha-cau-11'] = wrap(690, 155, s, 0, 15);
}
H['kha-cau-14'] = numberLine(-6, 5, [-3, 0, 2], { A: -5, B: -1, C: 1, D: 4 });
H['kha-cau-16'] = garden(25, 16, 15, 10, 14, 'Trồng rau', 'Lối đi');
H['kha-cau-21'] = trapezoid(120, 80, 50, 'cm', 2.2);
H['gioi-cau-09'] = garden(30, 20, 20, 12, 12, 'Khu vực A', 'Khu vực B');
{ // Mức 3, câu 16: hình chữ nhật ABCD 12 × 8, E, F, G, H là trung điểm các cạnh
  const A = [50, 40], B = [350, 40], C = [350, 240], D = [50, 240], E = [200, 40], F = [350, 140], G = [200, 240], Hh = [50, 140];
  let s = poly([A, B, C, D], { w: 2 }) + poly([E, F, G, Hh], { fill: '#fde2e2', color: '#c0392b', w: 1.8 });
  s += [A, B, C, D, E, F, G, Hh].map((p) => dot(...p)).join('');
  s += text(36, 28, 'A') + text(364, 28, 'B') + text(364, 254, 'C') + text(36, 254, 'D') + text(200, 24, 'E') + text(368, 140, 'F') + text(200, 258, 'G') + text(32, 140, 'H');
  s += dimH(50, 350, 282, '12 cm') + dimV(400, 40, 240, '8 cm');
  H['gioi-cau-16'] = wrap(440, 305, s);
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Ước chung lớn nhất của $18$ và $24$ là`,
  '$6$', ['$72$', '$3$', '$2$'], 0,
  R`$18=2\cdot3^2$, $24=2^3\cdot3$. Thừa số nguyên tố chung là $2$ và $3$, lấy số mũ nhỏ nhất: $\text{ƯCLN}(18,24)=2\cdot3=6$. Phương án $72$ là BCNN; $3$ và $2$ là ước chung nhưng không phải lớn nhất.`,
  { verify: 'gcd(18,24)' }));
T1.push(mc(R`Bội chung nhỏ nhất của $6$ và $8$ là`,
  '$24$', ['$48$', '$2$', '$14$'], 1,
  R`$6=2\cdot3$, $8=2^3$. Lấy các thừa số nguyên tố chung và riêng với số mũ lớn nhất: $\text{BCNN}(6,8)=2^3\cdot3=24$. Phương án $48=6\cdot8$ là một bội chung nhưng không nhỏ nhất; $2$ là ƯCLN; $14$ là tổng.`,
  { verify: '6*8/gcd(6,8)' }));
T1.push(mc(R`Tập hợp các ước chung của $12$ và $18$ là`,
  R`$\{1;2;3;6\}$`, [R`$\{1;2;3;4;6\}$`, R`$\{2;3;6\}$`, R`$\{1;2;3;6;12\}$`], 2,
  R`$\text{ƯCLN}(12,18)=6$, nên $\text{ƯC}(12,18)=\text{Ư}(6)=\{1;2;3;6\}$. Số $4$ và $12$ không phải ước của $18$; tập $\{2;3;6\}$ thiếu số $1$.`));
T1.push(mc(R`Số đối của $-15$ là`,
  '$15$', ['$-15$', '$0$', '$51$'], 3,
  R`Hai số đối nhau có tổng bằng $0$: $(-15)+15=0$, nên số đối của $-15$ là $15$.`,
  { verify: '-(-15)' }));
T1.push(mc(R`Các số nguyên $3;\,-7;\,0;\,5;\,-2$ được sắp xếp theo thứ tự tăng dần là`,
  R`$-7;\,-2;\,0;\,3;\,5$`, [R`$-2;\,-7;\,0;\,3;\,5$`, R`$0;\,-2;\,3;\,-7;\,5$`, R`$5;\,3;\,0;\,-2;\,-7$`], 0,
  R`Số nguyên âm nhỏ hơn $0$, số nguyên dương lớn hơn $0$; trong hai số âm, số nào có số đối lớn hơn thì nhỏ hơn: $-7<-2$. Vậy $-7<-2<0<3<5$. Phương án cuối là thứ tự giảm dần.`));
T1.push(mc(R`Buổi sáng ở Sa Pa nhiệt độ là $-3^\circ\mathrm{C}$, đến trưa nhiệt độ tăng thêm $8^\circ\mathrm{C}$. Nhiệt độ buổi trưa ở Sa Pa là bao nhiêu độ C?`,
  '$5$', ['$-11$', '$11$', '$-5$'], 1,
  R`Nhiệt độ buổi trưa: $(-3)+8=5$ $(^\circ\mathrm{C})$. Phương án $-11$ là trừ đi $8$; $11$ là quên dấu trừ của $-3$.`,
  { verify: '-3+8' }));
T1.push(mc(R`Kết quả của phép tính $(-12)\cdot5$ là`,
  '$-60$', ['$60$', '$-17$', '$-7$'], 2,
  R`Tích của hai số nguyên khác dấu là một số âm: $(-12)\cdot5=-(12\cdot5)=-60$. Phương án $60$ sai dấu; $-7$ là cộng $(-12)+5$.`,
  { verify: '(-12)*5' }));
T1.push(mc(R`Bỏ dấu ngoặc trong biểu thức $a-(b-c)$ ta được`,
  R`$a-b+c$`, [R`$a-b-c$`, R`$a+b-c$`, R`$a+b+c$`], 3,
  R`Khi bỏ dấu ngoặc có dấu "$-$" đằng trước, ta đổi dấu tất cả các số hạng trong ngoặc: $a-(b-c)=a-b+c$.`));
T1.push(mc(R`Hình thoi có độ dài hai đường chéo là $6$ cm và $10$ cm. Diện tích của hình thoi đó là bao nhiêu xentimét vuông?`,
  '$30$', ['$60$', '$16$', '$32$'], 0,
  R`Diện tích hình thoi bằng nửa tích hai đường chéo: $S=\dfrac{6\cdot10}{2}=30$ $(\text{cm}^2)$. Phương án $60$ là quên chia $2$; $32=2\cdot(6+10)$ là nhầm sang công thức chu vi.`,
  { verify: '6*10/2' }));
T1.push(mc(R`Một mảnh vườn hình chữ nhật có chiều dài $12$ m, chiều rộng $5$ m. Chu vi mảnh vườn là bao nhiêu mét?`,
  '$34$', ['$17$', '$60$', '$24$'], 1,
  R`Chu vi hình chữ nhật: $C=2\cdot(12+5)=34$ (m). Phương án $17$ là quên nhân $2$; $60$ là diện tích $(\text{m}^2)$.`,
  { verify: '2*(12+5)' }));
T1.push(mc(R`Trong các hình sau, hình nào có tâm đối xứng?`,
  'Hình bình hành', ['Tam giác đều', 'Hình thang cân', 'Tam giác cân'], 2,
  R`Hình bình hành có tâm đối xứng là giao điểm hai đường chéo. Tam giác đều, tam giác cân và hình thang cân chỉ có trục đối xứng, không có tâm đối xứng.`));
T1.push(mc(R`Trong bốn chữ cái in hoa ở hình bên, chữ cái nào có trục đối xứng?`,
  'Chữ A', ['Chữ N', 'Chữ S', 'Chữ Z'], 3,
  R`Chữ A có trục đối xứng là đường thẳng đứng đi qua đỉnh. Các chữ N, S, Z không có trục đối xứng (chúng chỉ có tâm đối xứng).`, img('tb', 12)));

T1.push(tf(R`Cho hai số $36$ và $48$.`,
  [R`$\text{ƯCLN}(36,48)=12$.`, R`$\text{BCNN}(36,48)=144$.`, R`$\text{ƯCLN}(36,48)\cdot\text{BCNN}(36,48)=36\cdot48$.`, R`$6$ là một bội chung của $36$ và $48$.`],
  [true, true, true, false],
  R`$36=2^2\cdot3^2$, $48=2^4\cdot3$. a) Đúng: $\text{ƯCLN}=2^2\cdot3=12$. b) Đúng: $\text{BCNN}=2^4\cdot3^2=144$. c) Đúng: $12\cdot144=1728=36\cdot48$. d) Sai: $6$ là một ước chung (không phải bội chung) của $36$ và $48$.`,
  { verify: '(()=>{const g=gcd(36,48),l=36*48/g;return [g===12,l===144,g*l===36*48,6%36===0&&6%48===0]})()' }));
T1.push(tf(R`Xét tính đúng sai của các khẳng định sau:`,
  [R`$(-25)+(-15)=-40$.`, R`$17-30=13$.`, R`$(-4)\cdot(-9)=36$.`, R`$(-56):8=7$.`],
  [true, false, true, false],
  R`a) Đúng: cộng hai số nguyên âm, ta cộng hai số đối rồi đặt dấu "$-$": $-(25+15)=-40$. b) Sai: $17-30=-13$. c) Đúng: tích hai số nguyên cùng dấu là số dương. d) Sai: thương của hai số nguyên khác dấu là số âm, $(-56):8=-7$.`,
  { verify: '[(-25)+(-15)===-40, 17-30===13, (-4)*(-9)===36, (-56)/8===7]' }));
T1.push(tf(R`Cho hình bình hành $ABCD$ có $DC=10$ cm, $AD=7$ cm và chiều cao $AH=6$ cm (hình bên).`,
  [R`Chu vi hình bình hành $ABCD$ là $34$ cm.`, R`Diện tích hình bình hành $ABCD$ là $70\ \text{cm}^2$.`, R`$AB=10$ cm.`, R`Giao điểm hai đường chéo $AC$ và $BD$ là tâm đối xứng của hình bình hành $ABCD$.`],
  [true, false, true, true],
  R`a) Đúng: $C=2\cdot(10+7)=34$ (cm). b) Sai: diện tích bằng cạnh đáy nhân chiều cao tương ứng, $S=DC\cdot AH=10\cdot6=60\ (\text{cm}^2)$; $70$ là nhân nhầm với cạnh bên $AD$. c) Đúng: các cạnh đối của hình bình hành bằng nhau. d) Đúng.`,
  { verify: '[2*(10+7)===34, 10*6===70, true, true]', ...img('tb', 15) }));
T1.push(tf(R`Xét tính đúng sai của các khẳng định sau về tính đối xứng của hình:`,
  [R`Hình vuông có $4$ trục đối xứng.`, R`Hình tròn có tâm đối xứng là tâm của hình tròn.`, R`Tam giác đều có tâm đối xứng.`, R`Hình thang cân có đúng một trục đối xứng.`],
  [true, true, false, true],
  R`a) Đúng: hai đường chéo và hai đường thẳng đi qua trung điểm hai cặp cạnh đối. b) Đúng. c) Sai: tam giác đều có $3$ trục đối xứng nhưng không có tâm đối xứng. d) Đúng: trục đối xứng là đường thẳng đi qua trung điểm hai đáy.`,
  { verify: '(()=>{const axes={vuong:4,tamGiacDeu:3,thangCan:1},center={tron:true,tamGiacDeu:false};return [axes.vuong===4, center.tron, center.tamGiacDeu, axes.thangCan===1]})()' }));

T1.push(sa(R`Tính một cách hợp lí: $125+(-48)-25+48$.`, ['100'],
  R`$125+(-48)-25+48=(125-25)+\big[(-48)+48\big]=100+0=100$.`,
  { verify: '125+(-48)-25+48' }));
T1.push(sa(R`Tìm số nguyên $x$, biết $x+15=-7$.`, ['-22'],
  R`Chuyển $15$ sang vế phải và đổi dấu: $x=-7-15=-22$. Thử lại: $(-22)+15=-7$.`,
  { verify: '-7-15' }));
T1.push(sa(R`Có bao nhiêu số tự nhiên là ước chung của $24$ và $36$?`, ['6'],
  R`$\text{ƯCLN}(24,36)=12$, nên $\text{ƯC}(24,36)=\text{Ư}(12)=\{1;2;3;4;6;12\}$, gồm $6$ số.`,
  { verify: '(()=>{let c=0;for(let d=1;d<=24;d++)if(24%d===0&&36%d===0)c++;return c})()' }));
T1.push(sa(R`Học sinh khối 6 của một trường khi xếp hàng $4$, hàng $5$ hay hàng $6$ đều vừa đủ. Biết số học sinh trong khoảng từ $100$ đến $150$. Hỏi khối 6 có bao nhiêu học sinh?`, ['120'],
  R`Số học sinh là bội chung của $4$, $5$, $6$. $\text{BCNN}(4,5,6)=60$ nên $\text{BC}(4,5,6)=\{0;60;120;180;\dots\}$. Số trong khoảng $100$ đến $150$ là $120$. Khối 6 có $120$ học sinh.`,
  { verify: '(()=>{for(let n=100;n<=150;n++)if(n%4===0&&n%5===0&&n%6===0)return n})()' }));
T1.push(sa(R`Một thửa ruộng hình thang cân có hai đáy dài $20$ m và $30$ m, chiều cao $12$ m (hình bên). Tính diện tích thửa ruộng (đơn vị: $\text{m}^2$).`, ['300'],
  R`$S=\dfrac{(20+30)\cdot12}{2}=\dfrac{600}{2}=300\ (\text{m}^2)$.`,
  { verify: '(20+30)*12/2', ...img('tb', 21) }));
T1.push(sa(R`Một tàu ngầm đang ở độ cao $-50$ m so với mực nước biển. Tàu nổi lên $18$ m rồi lại lặn xuống thêm $25$ m. Hỏi khi đó tàu ở độ cao bao nhiêu mét so với mực nước biển?`, ['-57'],
  R`Nổi lên $18$ m là cộng $18$, lặn xuống $25$ m là trừ $25$: $(-50)+18-25=-32-25=-57$ (m).`,
  { verify: '-50+18-25' }));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`$\text{BCNN}(12,18,30)$ bằng`,
  '$180$', ['$6$', '$360$', '$90$'], 0,
  R`$12=2^2\cdot3$, $18=2\cdot3^2$, $30=2\cdot3\cdot5$. $\text{BCNN}=2^2\cdot3^2\cdot5=180$. Phương án $6$ là ƯCLN; $90$ thiếu một thừa số $2$ ($90$ không chia hết cho $12$).`,
  { verify: '(()=>{const l=(a,b)=>a*b/gcd(a,b);return l(l(12,18),30)})()' }));
T2.push(mc(R`$\text{ƯCLN}(84,120)$ bằng`,
  '$12$', ['$6$', '$24$', '$840$'], 1,
  R`$84=2^2\cdot3\cdot7$, $120=2^3\cdot3\cdot5$. $\text{ƯCLN}=2^2\cdot3=12$. Phương án $24$ không là ước của $84$; $840$ là BCNN.`,
  { verify: 'gcd(84,120)' }));
T2.push(mc(R`Kết quả của phép tính $(45-78+23)-(45+23)$ là`,
  '$-78$', ['$78$', '$0$', '$-10$'], 2,
  R`Bỏ dấu ngoặc: $45-78+23-45-23=(45-45)+(23-23)-78=-78$. Phương án $-10$ chỉ tính ngoặc thứ nhất.`,
  { verify: '(45-78+23)-(45+23)' }));
T2.push(mc(R`Giá trị của biểu thức $300-4\cdot\big[(-6)+3\cdot(-7)\big]$ là`,
  '$408$', ['$192$', '$240$', '$-408$'], 3,
  R`Trong ngoặc: $(-6)+3\cdot(-7)=(-6)+(-21)=-27$. Khi đó $300-4\cdot(-27)=300-(-108)=300+108=408$. Phương án $192$ là quên đổi dấu khi trừ số âm.`,
  { verify: '300-4*((-6)+3*(-7))' }));
T2.push(mc(R`Tổng tất cả các số nguyên $x$ thỏa mãn $-4<x\le3$ là`,
  '$0$', ['$-4$', '$-3$', '$7$'], 0,
  R`$x\in\{-3;-2;-1;0;1;2;3\}$ (không lấy $-4$, có lấy $3$). Tổng: $(-3+3)+(-2+2)+(-1+1)+0=0$. Phương án $-4$ là lấy cả $x=-4$; $7$ là số các giá trị của $x$.`,
  { verify: '(()=>{let s=0;for(let x=-3;x<=3;x++)s+=x;return s})()' }));
T2.push(mc(R`Số nguyên $x$ thỏa mãn $15-x$ là số nguyên âm lớn nhất. Giá trị của $x$ là`,
  '$16$', ['$14$', '$-16$', '$15$'], 1,
  R`Số nguyên âm lớn nhất là $-1$. Ta có $15-x=-1$, suy ra $x=15+1=16$. Phương án $14$ ứng với $15-x=1$ (số nguyên dương nhỏ nhất).`,
  { verify: '15-(-1)' }));
T2.push(mc(R`Đẳng thức nào sau đây là đúng?`,
  R`$(a+b)-(c-d)=a+b-c+d$`, [R`$(a+b)-(c-d)=a+b-c-d$`, R`$(a+b)-(c-d)=a-b-c+d$`, R`$(a+b)-(c-d)=a+b+c-d$`], 2,
  R`Bỏ ngoặc có dấu "$+$" đằng trước giữ nguyên dấu: $a+b$. Bỏ ngoặc có dấu "$-$" đằng trước đổi dấu các số hạng: $-(c-d)=-c+d$. Vậy $(a+b)-(c-d)=a+b-c+d$.`));
T2.push(mc(R`Ở một ngã tư, đèn tín hiệu thứ nhất cứ $6$ giây nháy một lần, đèn thứ hai cứ $8$ giây nháy một lần. Hai đèn cùng nháy lúc $20$ giờ. Sau ít nhất bao nhiêu giây thì hai đèn lại cùng nháy?`,
  '$24$', ['$48$', '$14$', '$2$'], 3,
  R`Thời gian cần tìm là $\text{BCNN}(6,8)=24$ (giây). Phương án $48=6\cdot8$ là một bội chung nhưng không nhỏ nhất; $2$ là ƯCLN.`,
  { verify: '6*8/gcd(6,8)' }));
T2.push(mc(R`Một tấm kính hình thoi có chu vi $52$ cm, độ dài hai đường chéo là $10$ cm và $24$ cm. Diện tích tấm kính là bao nhiêu xentimét vuông?`,
  '$120$', ['$240$', '$520$', '$130$'], 0,
  R`Diện tích hình thoi chỉ phụ thuộc hai đường chéo: $S=\dfrac{10\cdot24}{2}=120\ (\text{cm}^2)$. Chu vi $52$ cm là dữ kiện thừa. Phương án $240$ là quên chia $2$.`,
  { verify: '10*24/2' }));
T2.push(mc(R`Một hình bình hành có diện tích $72\ \text{cm}^2$ và cạnh đáy dài $12$ cm. Chiều cao tương ứng với cạnh đáy đó dài bao nhiêu xentimét?`,
  '$6$', ['$3$', '$12$', '$60$'], 1,
  R`$S=a\cdot h$ nên $h=S:a=72:12=6$ (cm). Phương án $3$ là chia thêm cho $2$ (nhầm với công thức diện tích tam giác); $60=72-12$.`,
  { verify: '72/12' }));
T2.push(mc(R`Trong bốn hình ở hình bên (Hình a: hình thang cân; Hình b: hình bình hành không có góc vuông; Hình c: hình chữ nhật; Hình d: tam giác đều), hình nào vừa có trục đối xứng vừa có tâm đối xứng?`,
  'Hình c', ['Hình a', 'Hình b', 'Hình d'], 2,
  R`Hình chữ nhật có $2$ trục đối xứng và có tâm đối xứng (giao điểm hai đường chéo). Hình thang cân và tam giác đều chỉ có trục đối xứng; hình bình hành (không phải hình chữ nhật, không phải hình thoi) chỉ có tâm đối xứng.`, img('kha', 11)));
T2.push(mc(R`Hình lục giác đều có bao nhiêu trục đối xứng?`,
  '$6$', ['$3$', '$2$', '$12$'], 3,
  R`Hình lục giác đều có $6$ trục đối xứng: $3$ đường thẳng nối hai đỉnh đối diện và $3$ đường thẳng đi qua trung điểm hai cạnh đối diện.`,
  { verify: '3+3' }));

T2.push(tf(R`Cho hai số $120$ và $150$.`,
  [R`$120=2^3\cdot3\cdot5$.`, R`$\text{ƯCLN}(120,150)=30$.`, R`$\text{BCNN}(120,150)=1200$.`, R`Tập hợp $\text{ƯC}(120,150)$ có $8$ phần tử.`],
  [true, true, false, true],
  R`$120=2^3\cdot3\cdot5$, $150=2\cdot3\cdot5^2$. a) Đúng. b) Đúng: $\text{ƯCLN}=2\cdot3\cdot5=30$. c) Sai: $\text{BCNN}=2^3\cdot3\cdot5^2=600$. d) Đúng: $\text{ƯC}(120,150)=\text{Ư}(30)=\{1;2;3;5;6;10;15;30\}$ có $8$ phần tử.`,
  { verify: '(()=>{const g=gcd(120,150);let c=0;for(let d=1;d<=g;d++)if(g%d===0)c++;return [2**3*3*5===120, g===30, 120*150/g===1200, c===8]})()' }));
T2.push(tf(R`Trên trục số ở hình bên, khoảng cách giữa hai vạch liên tiếp là $1$ đơn vị; các điểm $A$, $B$, $C$, $D$ biểu diễn các số nguyên.`,
  [R`Điểm $A$ biểu diễn số $-5$.`, R`Hai điểm $B$ và $C$ biểu diễn hai số đối nhau.`, R`Điểm $D$ biểu diễn số $3$.`, R`Tổng bốn số nguyên được biểu diễn bởi $A$, $B$, $C$, $D$ bằng $-1$.`],
  [true, true, false, true],
  R`Đếm vạch từ các mốc $-3$, $0$, $2$: $A$ biểu diễn $-5$, $B$ biểu diễn $-1$, $C$ biểu diễn $1$, $D$ biểu diễn $4$. a) Đúng. b) Đúng: $-1$ và $1$ là hai số đối nhau. c) Sai: $D$ biểu diễn số $4$. d) Đúng: $(-5)+(-1)+1+4=-1$.`,
  { verify: '(()=>{const A=-5,B=-1,C=1,D=4;return [A===-5, B+C===0, D===3, A+B+C+D===-1]})()', ...img('kha', 14) }));
T2.push(tf(R`Một tủ sách khi xếp thành từng bó $8$ cuốn, $12$ cuốn hay $15$ cuốn đều vừa đủ. Biết số sách trong tủ trong khoảng từ $300$ đến $400$ cuốn.`,
  [R`Số sách trong tủ là một bội chung của $8$, $12$ và $15$.`, R`$\text{BCNN}(8,12,15)=60$.`, R`Tủ có $360$ cuốn sách.`, R`Nếu xếp thành từng bó $16$ cuốn thì cũng vừa đủ.`],
  [true, false, true, false],
  R`a) Đúng: số sách chia hết cho cả $8$, $12$, $15$. b) Sai: $8=2^3$, $12=2^2\cdot3$, $15=3\cdot5$ nên $\text{BCNN}=2^3\cdot3\cdot5=120$ ($60$ không chia hết cho $8$). c) Đúng: $\text{BC}(8,12,15)=\{0;120;240;360;480;\dots\}$, trong khoảng $300$ đến $400$ chỉ có $360$. d) Sai: $360:16=22$ dư $8$.`,
  { verify: '(()=>{let n=0;for(let k=300;k<=400;k++)if(k%8===0&&k%12===0&&k%15===0)n=k;return [true, 120===60, n===360, n%16===0]})()' }));
T2.push(tf(R`Một khu vườn hình chữ nhật dài $25$ m, rộng $16$ m. Ở chính giữa vườn là khu trồng rau hình chữ nhật dài $15$ m, rộng $10$ m; phần còn lại làm lối đi (hình bên).`,
  [R`Diện tích khu vườn là $400\ \text{m}^2$.`, R`Chu vi khu trồng rau là $25$ m.`, R`Diện tích lối đi là $250\ \text{m}^2$.`, R`Chu vi khu vườn là $82$ m.`],
  [true, false, true, true],
  R`a) Đúng: $25\cdot16=400\ (\text{m}^2)$. b) Sai: chu vi khu trồng rau là $2\cdot(15+10)=50$ (m); $25$ là nửa chu vi. c) Đúng: diện tích khu trồng rau $15\cdot10=150\ (\text{m}^2)$, lối đi $400-150=250\ (\text{m}^2)$. d) Đúng: $2\cdot(25+16)=82$ (m).`,
  { verify: '[25*16===400, 2*(15+10)===25, 25*16-15*10===250, 2*(25+16)===82]', ...img('kha', 16) }));

T2.push(sa(R`Tính một cách hợp lí: $(-37)\cdot64+37\cdot(-36)$.`, ['-3700'],
  R`$(-37)\cdot64+37\cdot(-36)=(-37)\cdot64+(-37)\cdot36=(-37)\cdot(64+36)=(-37)\cdot100=-3700$.`,
  { verify: '(-37)*64+37*(-36)' }));
T2.push(sa(R`Tìm số nguyên $x$, biết $18-3\cdot(4-x)=30$.`, ['8'],
  R`$18-12+3x=30\Rightarrow 6+3x=30\Rightarrow 3x=24\Rightarrow x=8$.`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if(18-3*(4-x)===30)return x})()' }));
T2.push(sa(R`Tìm số tự nhiên $a$ nhỏ nhất khác $0$, biết $a$ chia hết cho $30$ và $a$ chia hết cho $45$.`, ['90'],
  R`$a$ là bội chung khác $0$ nhỏ nhất của $30$ và $45$: $30=2\cdot3\cdot5$, $45=3^2\cdot5$, $a=\text{BCNN}(30,45)=2\cdot3^2\cdot5=90$.`,
  { verify: '30*45/gcd(30,45)' }));
T2.push(sa(R`An, Bình, Chi cùng học một lớp. An cứ $6$ ngày trực nhật một lần, Bình cứ $9$ ngày, Chi cứ $4$ ngày trực nhật một lần. Hôm nay cả ba bạn cùng trực nhật. Hỏi sau ít nhất bao nhiêu ngày nữa thì ba bạn lại cùng trực nhật?`, ['36'],
  R`Số ngày cần tìm là $\text{BCNN}(6,9,4)$. $6=2\cdot3$, $9=3^2$, $4=2^2$ nên $\text{BCNN}=2^2\cdot3^2=36$ (ngày).`,
  { verify: '(()=>{const l=(a,b)=>a*b/gcd(a,b);return l(l(6,9),4)})()' }));
T2.push(sa(R`Một cụm bàn được ghép từ $6$ chiếc bàn giống nhau; mặt mỗi bàn là một hình thang cân có hai đáy $80$ cm, $120$ cm và chiều cao $50$ cm (hình bên). Chi phí làm mặt bàn là $150$ nghìn đồng cho mỗi mét vuông. Chi phí làm mặt bàn cho cả cụm là bao nhiêu nghìn đồng?`, ['450'],
  R`Diện tích một mặt bàn: $\dfrac{(80+120)\cdot50}{2}=5000\ (\text{cm}^2)$. Diện tích $6$ mặt bàn: $6\cdot5000=30000\ (\text{cm}^2)=3\ (\text{m}^2)$. Chi phí: $3\cdot150=450$ (nghìn đồng).`,
  { verify: '6*(80+120)*50/2/10000*150', ...img('kha', 21) }));
T2.push(sa(R`Rượu (ethanol) nóng chảy ở khoảng $-114^\circ\mathrm{C}$ và sôi ở khoảng $78^\circ\mathrm{C}$. Nhiệt độ sôi cao hơn nhiệt độ nóng chảy bao nhiêu độ C?`, ['192'],
  R`Độ chênh lệch: $78-(-114)=78+114=192$ $(^\circ\mathrm{C})$.`,
  { verify: '78-(-114)' }));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Giá trị của tổng $11-13+15-17+\dots+47-49$ là`,
  '$-20$', ['$20$', '$-40$', '$-38$'], 0,
  R`Các số lẻ từ $11$ đến $49$ có $(49-11):2+1=20$ số, ghép thành $10$ cặp $(11-13)+(15-17)+\dots+(47-49)$, mỗi cặp bằng $-2$. Tổng bằng $10\cdot(-2)=-20$. Phương án $-40$ là đếm nhầm $20$ cặp.`,
  { verify: '(()=>{let s=0,k=0;for(let n=11;n<=49;n+=2,k++)s+=k%2?-n:n;return s})()' }));
T3.push(mc(R`Số tự nhiên $n$ nhỏ nhất (khác $0$) khi chia cho $4$, $5$, $6$ có số dư lần lượt là $3$, $4$, $5$ là`,
  '$59$', ['$60$', '$61$', '$119$'], 1,
  R`Mỗi số dư kém số chia $1$ đơn vị nên $n+1$ chia hết cho $4$, $5$, $6$. $n+1$ nhỏ nhất là $\text{BCNN}(4,5,6)=60$, suy ra $n=59$. Phương án $61$ là lấy $60+1$; $119=120-1$ không nhỏ nhất.`,
  { verify: '(()=>{for(let n=1;n<1000;n++)if(n%4===3&&n%5===4&&n%6===5)return n})()' }));
T3.push(mc(R`Hai số tự nhiên $a$, $b$ có $\text{ƯCLN}(a,b)=6$ và $\text{BCNN}(a,b)=72$. Tích $a\cdot b$ bằng`,
  '$432$', ['$78$', '$12$', '$72$'], 2,
  R`Với hai số tự nhiên khác $0$: $a\cdot b=\text{ƯCLN}(a,b)\cdot\text{BCNN}(a,b)=6\cdot72=432$ (chẳng hạn $a=18$, $b=24$). Phương án $78$ là tổng $6+72$.`,
  { verify: '(()=>{for(let a=1;a<=72;a++)for(let b=a;b<=72;b++)if(gcd(a,b)===6&&a*b/gcd(a,b)===72)return a*b})()' }));
T3.push(mc(R`Số học sinh của một trường khi xếp hàng $12$, hàng $15$ hay hàng $18$ đều thừa $5$ học sinh. Biết số học sinh trong khoảng từ $300$ đến $400$. Số học sinh của trường là`,
  '$365$', ['$360$', '$355$', '$185$'], 3,
  R`Gọi số học sinh là $n$ thì $n-5$ là bội chung của $12$, $15$, $18$. $\text{BCNN}(12,15,18)=2^2\cdot3^2\cdot5=180$ nên $n-5\in\{180;360;540;\dots\}$, tức $n\in\{185;365;545;\dots\}$. Trong khoảng $300$ đến $400$: $n=365$. Phương án $360$ quên cộng $5$ học sinh thừa; $355=360-5$.`,
  { verify: '(()=>{for(let n=300;n<=400;n++)if(n%12===5&&n%15===5&&n%18===5)return n})()' }));
T3.push(mc(R`Giá trị nhỏ nhất của biểu thức $A=(x-3)^2-12$ (với $x$ là số nguyên) là`,
  '$-12$', ['$3$', '$-9$', '$12$'], 0,
  R`$(x-3)^2\ge0$ với mọi $x$ nên $A\ge-12$; dấu bằng xảy ra khi $x=3$. Vậy giá trị nhỏ nhất của $A$ là $-12$. Phương án $3$ là giá trị của $x$, không phải của $A$; $-9$ là giá trị của $A$ khi $x=0$.`,
  { verify: '(()=>{let m=Infinity;for(let x=-100;x<=100;x++)m=Math.min(m,(x-3)**2-12);return m})()' }));
T3.push(mc(R`Có bao nhiêu số nguyên $x$ thỏa mãn $(x-2)\cdot(x+5)<0$?`,
  '$6$', ['$7$', '$8$', '$5$'], 1,
  R`Tích hai số âm khi hai thừa số trái dấu. Vì $x+5>x-2$ nên phải có $x-2<0<x+5$, tức $-5<x<2$, suy ra $x\in\{-4;-3;-2;-1;0;1\}$: có $6$ số. Phương án $8$ là lấy cả $x=-5$ và $x=2$ (khi đó tích bằng $0$).`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)if((x-2)*(x+5)<0)c++;return c})()' }));
T3.push(mc(R`Rút gọn biểu thức $-(a-b+c)+(a-c)-(b-2c)$ ta được`,
  '$0$', [R`$2b$`, R`$-2c$`, R`$2a-2c$`], 2,
  R`Bỏ dấu ngoặc: $-a+b-c+a-c-b+2c=(-a+a)+(b-b)+(-c-c+2c)=0$. Phương án $2b$ do quên đổi dấu $b$ trong ngoặc cuối.`));
T3.push(mc(R`Một mảnh đất hình thoi có diện tích $600\ \text{m}^2$, một đường chéo dài gấp $3$ lần đường chéo kia. Đường chéo dài hơn của mảnh đất dài bao nhiêu mét?`,
  '$60$', ['$20$', '$30$', '$40$'], 3,
  R`Gọi đường chéo ngắn là $d$ (m) thì đường chéo dài là $3d$. Ta có $\dfrac{d\cdot3d}{2}=600\Rightarrow d\cdot d=400\Rightarrow d=20$. Đường chéo dài hơn là $3\cdot20=60$ (m). Phương án $20$ là đường chéo ngắn.`,
  { verify: '(()=>{for(let d=1;d<=100;d++)if(d*3*d/2===600)return 3*d})()' }));
T3.push(mc(R`Một khu đất hình chữ nhật dài $30$ m, rộng $20$ m. Khu vực A ở chính giữa là hình chữ nhật dài $20$ m, rộng $12$ m dùng để trồng rau; khu vực B là phần còn lại bao quanh khu vực A (hình bên). Trong khu vực B có $60\ \text{m}^2$ làm bồn hoa, phần còn lại lát gạch hình bình hành có cạnh đáy $50$ cm và chiều cao tương ứng $30$ cm. Số viên gạch cần dùng (coi như lát khít, không hao hụt) là`,
  '$2000$', ['$4000$', '$2400$', '$1000$'], 0,
  R`Diện tích khu vực B: $30\cdot20-20\cdot12=600-240=360\ (\text{m}^2)$. Phần lát gạch: $360-60=300\ (\text{m}^2)=3\,000\,000\ (\text{cm}^2)$. Một viên gạch: $50\cdot30=1500\ (\text{cm}^2)$. Số viên gạch: $3\,000\,000:1500=2000$. Phương án $4000$ là tính diện tích viên gạch như tam giác (chia $2$); $2400$ là quên trừ phần bồn hoa.`,
  { verify: '((30*20-20*12-60)*10000)/(50*30)', ...img('gioi', 9) }));
T3.push(mc(R`Một bức tường hình chữ nhật dài $5$ m, cao $3$ m có một cửa sổ hình vuông cạnh $1$ m và một cửa ra vào hình chữ nhật cao $2$ m, rộng $1$ m. Người ta sơn phần tường (không sơn cửa) với giá $30$ nghìn đồng mỗi mét vuông. Chi phí sơn bức tường là bao nhiêu nghìn đồng?`,
  '$360$', ['$450$', '$390$', '$420$'], 1,
  R`Diện tích cần sơn: $5\cdot3-1\cdot1-2\cdot1=15-1-2=12\ (\text{m}^2)$. Chi phí: $12\cdot30=360$ (nghìn đồng). Phương án $450$ là không trừ hai cửa; $390$, $420$ là chỉ trừ một trong hai cửa.`,
  { verify: '(5*3-1*1-2*1)*30' }));
T3.push(mc(R`Trong các chữ cái in hoa $\text{H, O, X, N, S, Z, I, E}$, có bao nhiêu chữ cái vừa có trục đối xứng vừa có tâm đối xứng?`,
  '$4$', ['$3$', '$7$', '$5$'], 2,
  R`Các chữ $\text{H, O, X, I}$ vừa có trục đối xứng vừa có tâm đối xứng. Các chữ $\text{N, S, Z}$ chỉ có tâm đối xứng; chữ $\text{E}$ chỉ có trục đối xứng (trục nằm ngang). Vậy có $4$ chữ cái.`,
  { verify: '["H","O","X","I"].length' }));
T3.push(mc(R`Một hình thang cân có diện tích $36\ \text{cm}^2$, hai đáy dài $8$ cm và $16$ cm. Chiều cao của hình thang cân đó là bao nhiêu xentimét?`,
  '$3$', ['$6$', '$2$', '$4$'], 3,
  R`$S=\dfrac{(a+b)\cdot h}{2}$ nên $h=\dfrac{2S}{a+b}=\dfrac{2\cdot36}{8+16}=\dfrac{72}{24}=3$ (cm). Phương án $6=72:12$ là lấy $2S$ chia cho nửa tổng hai đáy thay vì chia cho tổng hai đáy.`,
  { verify: '2*36/(8+16)' }));

T3.push(tf(R`Cho $n$ là số tự nhiên khác $0$. Xét tính đúng sai của các khẳng định sau:`,
  [R`$n$ và $n+1$ luôn là hai số nguyên tố cùng nhau.`, R`$n+3$ và $2n+5$ luôn là hai số nguyên tố cùng nhau.`, R`$2n$ và $4n+2$ luôn là hai số nguyên tố cùng nhau.`, R`$3n+3$ và $4n+9$ luôn là hai số nguyên tố cùng nhau.`],
  [true, true, false, false],
  R`a) Đúng: nếu $d$ là ước chung thì $d\mid(n+1)-n=1$. b) Đúng: $d\mid2(n+3)-(2n+5)=1$. c) Sai: $2n$ và $4n+2$ đều chia hết cho $2$, nên ƯCLN của chúng ít nhất là $2$. d) Sai: với $n=4$ ta có $3n+3=15$ và $4n+9=25$, $\text{ƯCLN}(15,25)=5\ne1$.`,
  { verify: '(()=>{const all=f=>{for(let n=1;n<=300;n++)if(!f(n))return false;return true};return [all(n=>gcd(n,n+1)===1), all(n=>gcd(n+3,2*n+5)===1), all(n=>gcd(2*n,4*n+2)===1), all(n=>gcd(3*n+3,4*n+9)===1)]})()' }));
T3.push(tf(R`Cho tổng $B=-2+4-6+8-\dots-98+100$.`,
  [R`Tổng $B$ có $50$ số hạng.`, R`$B=50$.`, R`$B$ chia hết cho $4$.`, R`$B$ là một bội của $25$.`],
  [true, true, false, true],
  R`a) Đúng: các số chẵn từ $2$ đến $100$ có $(100-2):2+1=50$ số. b) Đúng: ghép $25$ cặp $(-2+4)+(-6+8)+\dots+(-98+100)$, mỗi cặp bằng $2$, nên $B=25\cdot2=50$. c) Sai: $50$ không chia hết cho $4$. d) Đúng: $50=25\cdot2$.`,
  { verify: '(()=>{let s=0,c=0;for(let k=2;k<=100;k+=2){s+=(k%4===2?-k:k);c++}return [c===50, s===50, s%4===0, s%25===0]})()' }));
T3.push(tf(R`Ba lớp 6A, 6B, 6C lần lượt có $36$, $48$, $60$ học sinh. Trong buổi chào cờ, mỗi lớp xếp thành các hàng dọc, số học sinh ở mỗi hàng của cả ba lớp đều như nhau và không lớp nào có học sinh lẻ hàng.`,
  [R`Số học sinh ở mỗi hàng là một ước chung của $36$, $48$ và $60$.`, R`Mỗi hàng có nhiều nhất $12$ học sinh.`, R`Khi mỗi hàng có nhiều học sinh nhất, tổng số hàng của ba lớp là $13$.`, R`Có thể xếp mỗi hàng $8$ học sinh.`],
  [true, true, false, false],
  R`a) Đúng: số học sinh mỗi hàng phải chia hết số học sinh của từng lớp. b) Đúng: $\text{ƯCLN}(36,48,60)=12$. c) Sai: số hàng là $36:12+48:12+60:12=3+4+5=12$. d) Sai: $36$ và $60$ không chia hết cho $8$.`,
  { verify: '(()=>{const g=gcd(gcd(36,48),60);return [true, g===12, 36/g+48/g+60/g===13, 36%8===0&&48%8===0&&60%8===0]})()' }));
T3.push(tf(R`Cho hình chữ nhật $ABCD$ có $AB=12$ cm, $BC=8$ cm. Gọi $E$, $F$, $G$, $H$ lần lượt là trung điểm của $AB$, $BC$, $CD$, $DA$; tứ giác $EFGH$ là hình thoi (hình bên).`,
  [R`Diện tích hình chữ nhật $ABCD$ là $96\ \text{cm}^2$.`, R`Diện tích hình thoi $EFGH$ là $96\ \text{cm}^2$.`, R`Hai đường thẳng $EG$ và $FH$ là hai trục đối xứng của hình thoi $EFGH$.`, R`Đường thẳng $AC$ là một trục đối xứng của hình chữ nhật $ABCD$.`],
  [true, false, true, false],
  R`a) Đúng: $12\cdot8=96\ (\text{cm}^2)$. b) Sai: hai đường chéo của hình thoi là $EG=BC=8$ cm và $FH=AB=12$ cm, nên diện tích là $\dfrac{8\cdot12}{2}=48\ (\text{cm}^2)$. c) Đúng: hai đường chéo của hình thoi là hai trục đối xứng của nó. d) Sai: hình chữ nhật (không phải hình vuông) có hai trục đối xứng là hai đường thẳng đi qua trung điểm các cặp cạnh đối, tức $EG$ và $FH$; đường chéo $AC$ không phải trục đối xứng.`,
  { verify: '[12*8===96, 8*12/2===96, true, false]', ...img('gioi', 16) }));

T3.push(sa(R`Tính giá trị của biểu thức $-2025-\big(-2025+2^7:2^5\big)-1^{2025}$.`, ['-5'],
  R`$2^7:2^5=2^2=4$; $1^{2025}=1$. Biểu thức bằng $-2025+2025-4-1=-5$.`,
  { verify: '-2025-(-2025+2**7/2**5)-1' }));
T3.push(sa(R`Tính tổng các số nguyên $x$ thỏa mãn $(21-3x)\cdot(x+4)=0$.`, ['3'],
  R`Tích bằng $0$ khi một thừa số bằng $0$: $21-3x=0\Rightarrow x=7$; hoặc $x+4=0\Rightarrow x=-4$. Tổng: $7+(-4)=3$.`,
  { verify: '(()=>{let s=0;for(let x=-100;x<=100;x++)if((21-3*x)*(x+4)===0)s+=x;return s})()' }));
T3.push(sa(R`Một số gói bánh khi đóng thành các thùng $12$ gói, $20$ gói hay $30$ gói đều vừa đủ. Biết số gói bánh trong khoảng từ $500$ đến $560$. Có bao nhiêu gói bánh?`, ['540'],
  R`Số gói bánh là bội chung của $12$, $20$, $30$. $\text{BCNN}(12,20,30)=2^2\cdot3\cdot5=60$, nên số gói thuộc $\{0;60;\dots;480;540;600;\dots\}$. Trong khoảng $500$ đến $560$ chỉ có $540$.`,
  { verify: '(()=>{for(let n=500;n<=560;n++)if(n%12===0&&n%20===0&&n%30===0)return n})()' }));
T3.push(sa(R`Hai số tự nhiên $a$, $b$ thỏa mãn $a\cdot b=2400$ và $\text{BCNN}(a,b)=120$. Tìm $\text{ƯCLN}(a,b)$.`, ['20'],
  R`$\text{ƯCLN}(a,b)\cdot\text{BCNN}(a,b)=a\cdot b$, nên $\text{ƯCLN}(a,b)=2400:120=20$ (chẳng hạn $a=40$, $b=60$).`,
  { verify: '(()=>{for(let a=1;a<=2400;a++)if(2400%a===0){const b=2400/a,g=gcd(a,b);if(a*b/g===120)return g}})()' }));
T3.push(sa(R`Tìm giá trị lớn nhất của biểu thức $P=2-(3x-1)^2$, với $x$ là số nguyên.`, ['1'],
  R`Vì $x$ nguyên nên $3x-1$ là số nguyên chia $3$ dư $2$, không thể bằng $0$; do đó $(3x-1)^2\ge1$ và $P\le2-1=1$. Dấu bằng xảy ra khi $3x-1=-1$, tức $x=0$. Vậy giá trị lớn nhất của $P$ là $1$ (không phải $2$).`,
  { verify: '(()=>{let m=-Infinity;for(let x=-100;x<=100;x++)m=Math.max(m,2-(3*x-1)**2);return m})()' }));
T3.push(sa(R`Tại một bến xe, xe buýt tuyến thứ nhất cứ $12$ phút xuất bến một chuyến, tuyến thứ hai cứ $18$ phút một chuyến. Lúc $6$ giờ sáng hai tuyến cùng xuất bến. Từ $6$ giờ đến $8$ giờ sáng (kể cả lúc $6$ giờ), hai tuyến cùng xuất bến bao nhiêu lần?`, ['4'],
  R`Hai tuyến cùng xuất bến sau mỗi $\text{BCNN}(12,18)=36$ phút. Từ $6$ giờ đến $8$ giờ là $120$ phút; các thời điểm cùng xuất bến ứng với $0$, $36$, $72$, $108$ phút ($144>120$). Vậy có $4$ lần.`,
  { verify: '(()=>{let c=0;for(let t=0;t<=120;t++)if(t%12===0&&t%18===0)c++;return c})()' }));

writeExams({
  outDir: resolve(here, '..'), grade: 6, topic: 'Ôn tập học kì I', slugBase: 'on-tap-hk1', figDir: 'hinh/on-tap-hk1', figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): ƯCLN, BCNN, ước chung, số đối, thứ tự và các phép tính với số nguyên, quy tắc dấu ngoặc, chu vi và diện tích tứ giác, trục đối xứng, tâm đối xứng.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: ƯCLN và BCNN của nhiều số, bài toán thực tế về bội chung, biểu diễn số nguyên trên trục số, thứ tự thực hiện phép tính, tìm x, quy tắc dấu ngoặc, diện tích hình thoi, hình bình hành, hình thang cân, hình có trục và tâm đối xứng.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: tổng đan dấu, bài toán chia có dư, quan hệ giữa ƯCLN và BCNN, số nguyên tố cùng nhau, giá trị lớn nhất – nhỏ nhất, dấu của tích, bài toán thực tế về diện tích và chi phí, trục và tâm đối xứng.',
  },
});
