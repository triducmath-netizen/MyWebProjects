// Bộ 3 (Đề 7–9) ôn tập học kì I Toán 11 — theo đề cương THPT Hoàng Văn Thụ (Hà Nội) 2026–2027.
// Chạy: node de-thi/toan-11/sinh-de/on-tap-hk1-03.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, mc, tf, sa, STAT, QUART, MODE, PAR3 } from '../../sinh-de-chung/lib-de.mjs';
import { text, line, dot, wrap, draw } from '../../sinh-de-chung/lib-hinh.mjs';
import { seg, T, lerp, lbl } from '../../sinh-de-chung/hinh-them.mjs';
import { ghiBoDe, nhan, chk } from '../../sinh-de-chung/ghi-de.mjs';

const GRADE = 11, HK = 1, BO = 3;
const FIG = `hinh/on-tap-hk${HK}-0${BO}`;
const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const near = (a, b) => Math.abs(a - b) < 1e-9;
const PI = Math.PI;

// ---------------- HÌNH ----------------
const H = {};
const D = { dash: true };
// Hình vẽ theo phép chiếu song song: dựng bằng điểm ảnh, điểm chia tính bằng lerp nên đúng tỉ số và song song.
const fig = (pts, solid, dashed, o = {}) => draw({
  pts, segs: [...solid.map((s) => [...s.split('-')]), ...dashed.map((s) => [...s.split('-'), D])], ...o,
});
const chop = () => ({ S: [170, 40], A: [150, 200], B: [70, 290], C: [300, 290], D: [380, 200] }); // đáy hình bình hành
const CHOP_SOLID = ['S-B', 'S-C', 'S-D', 'B-C', 'C-D'], CHOP_DASH = ['S-A', 'A-B', 'A-D'];
const tudien = () => ({ A: [190, 40], B: [60, 240], C: [200, 320], D: [350, 240] });
const TD_SOLID = ['A-B', 'A-C', 'A-D', 'B-C', 'C-D'], TD_DASH = ['B-D'];

// tb 1: mặt đồng hồ
{
  let s = `<circle cx="150" cy="150" r="115" fill="none" stroke="#000" stroke-width="2.2"/>`;
  for (let k = 0; k < 12; k++) {
    const a = (k * PI) / 6;
    s += line(150 + 105 * Math.sin(a), 150 - 105 * Math.cos(a), 150 + 115 * Math.sin(a), 150 - 115 * Math.cos(a), { w: 1.6 });
  }
  for (const [n, k] of [['12', 0], ['3', 3], ['6', 6], ['9', 9]]) s += lbl(150 + 90 * Math.sin((k * PI) / 6), 150 - 90 * Math.cos((k * PI) / 6), n);
  s += line(150, 150, 150, 74, { w: 3.5 });
  s += line(150, 150, 150 + 95 * Math.sin((2 * PI) / 3), 150 - 95 * Math.cos((2 * PI) / 3), { dash: true, w: 2 }) + dot(150, 150, { r: 4.5 });
  H['tb-cau-01'] = wrap(300, 300, s);
}
// tb 9: chóp đáy hình bình hành tâm O
{
  const p = chop(); p.O = lerp(p.A, p.C, 0.5);
  H['tb-cau-09'] = fig(p, CHOP_SOLID, [...CHOP_DASH, 'A-C', 'B-D'], { dots: ['O'], labels: { O: [0, 18] } });
}
// tb 10: tứ diện, M, N trung điểm BC, BD
{
  const p = tudien(); p.M = lerp(p.B, p.C, 0.5); p.N = lerp(p.B, p.D, 0.5);
  H['tb-cau-10'] = fig(p, TD_SOLID, [...TD_DASH, 'M-N'], { dots: ['M', 'N'], labels: { M: [-16, 12], N: [4, -14] } });
}
// tb 11: lăng trụ tam giác
const langtru = () => ({ A: [80, 60], B: [170, 130], C: [310, 60], "A'": [95, 260], "B'": [185, 330], "C'": [325, 260] });
const LT_SOLID = ['A-B', 'B-C', 'C-A', "A-A'", "B-B'", "C-C'", "A'-B'", "B'-C'"], LT_DASH = ["A'-C'"];
H['tb-cau-11'] = fig(langtru(), LT_SOLID, LT_DASH);
// tb 14: chồng ống thép (12 lớp, lớp dưới cùng 25 ống)
{
  let s = '';
  const r = 9, x0 = 30, y0 = 220, h = r * Math.sqrt(3);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 25 - i; j++) {
    s += `<circle cx="${(x0 + i * r + j * 2 * r).toFixed(1)}" cy="${(y0 - i * h).toFixed(1)}" r="${r - 0.6}" fill="#d9dee6" stroke="#333" stroke-width="1.2"/>`;
  }
  s += line(x0 - r - 6, y0 + r, x0 + 24 * 2 * r + r + 6, y0 + r, { w: 2 });
  H['tb-cau-14'] = wrap(x0 + 24 * 2 * r + r + 30, y0 + r + 16, s);
}
// tb 15: chóp, M, N trung điểm SB, SC
{
  const p = chop(); p.M = lerp(p.S, p.B, 0.5); p.N = lerp(p.S, p.C, 0.5);
  H['tb-cau-15'] = fig(p, [...CHOP_SOLID, 'M-N'], CHOP_DASH, { dots: ['M', 'N'], labels: { M: [-18, -4], N: [18, -4] } });
}
// tb 21: M, N trên SA, SB với SM/SA = SN/SB = 2/5
{
  const p = chop(); p.M = lerp(p.S, p.A, 0.4); p.N = lerp(p.S, p.B, 0.4);
  H['tb-cau-21'] = fig(p, CHOP_SOLID, [...CHOP_DASH, 'M-N'], { dots: ['M', 'N'], labels: { M: [17, -4], N: [-18, -4] } });
}
// kha 9: tứ diện, M trung điểm AB, AN = 2NC (chưa vẽ giao tuyến)
{
  const p = tudien(); p.M = lerp(p.A, p.B, 0.5); p.N = lerp(p.A, p.C, 2 / 3);
  H['kha-cau-09'] = fig(p, [...TD_SOLID, 'M-N'], [...TD_DASH, 'D-M', 'D-N'], { dots: ['M', 'N'], labels: { M: [-18, -4], N: [15, -11] } });
}
// kha 10: chóp, M, N trung điểm SA, AB, tâm O
{
  const p = chop(); p.O = lerp(p.A, p.C, 0.5); p.M = lerp(p.S, p.A, 0.5); p.N = lerp(p.A, p.B, 0.5);
  H['kha-cau-10'] = fig(p, CHOP_SOLID, [...CHOP_DASH, 'A-C', 'B-D', 'M-N', 'N-O', 'O-M'], { dots: ['O', 'M', 'N'], labels: { O: [2, 19], M: [17, -2], N: [-20, -3] } });
}
// kha 15: mặt phẳng qua M song song CD và SA (AM = AD/3)
{
  const p = chop(); p.M = lerp(p.A, p.D, 1 / 3); p.N = lerp(p.B, p.C, 1 / 3); p.P = lerp(p.S, p.C, 1 / 3); p.Q = lerp(p.S, p.D, 1 / 3);
  H['kha-cau-15'] = fig(p, [...CHOP_SOLID, 'N-P', 'P-Q'], [...CHOP_DASH, 'M-N', 'M-Q'], { dots: ['M', 'N', 'P', 'Q'], labels: { M: [-15, -12], N: [0, 19], P: [-17, 6], Q: [12, -12] } });
}
// kha 17: guồng nước
{
  let s = `<rect x="20" y="255" width="300" height="45" fill="#cfe6f7"/>` + line(20, 255, 320, 255, { color: '#1f5fa8', w: 2 });
  const c = [170, 150], r = 115;
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="#6b4a2b" stroke-width="3"/>`;
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4, q = [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)];
    s += line(c[0], c[1], q[0], q[1], { color: '#6b4a2b', w: 1.6 }) + `<rect x="${(q[0] - 9).toFixed(1)}" y="${(q[1] - 9).toFixed(1)}" width="18" height="18" fill="#c99a62" stroke="#6b4a2b"/>`;
  }
  s += dot(c[0], c[1], { r: 6 });
  H['kha-cau-17'] = wrap(340, 310, s);
}
// kha 21: chóp, G trọng tâm SCD, thiết diện ABEF
{
  const p = chop(); p.E = lerp(p.S, p.C, 2 / 3); p.F = lerp(p.S, p.D, 2 / 3); p.G = lerp(p.E, p.F, 0.5);
  H['kha-cau-21'] = fig(p, [...CHOP_SOLID, 'E-F', 'B-E'], [...CHOP_DASH, 'A-F'], { dots: ['E', 'F', 'G'], labels: { E: [-16, 10], F: [13, -12], G: [17, 6] } });
}
// gioi 9: tứ diện, G trọng tâm ABD, BM = 2MC
{
  const p = tudien(); const mid = lerp(p.A, p.D, 0.5); p.G = lerp(p.B, mid, 2 / 3); p.M = lerp(p.B, p.C, 2 / 3);
  H['gioi-cau-09'] = fig(p, TD_SOLID, [...TD_DASH, 'M-G'], { dots: ['G', 'M'], labels: { G: [4, -15], M: [-14, 14] } });
}
// gioi 10: hình hộp, M, N, P trung điểm AB, AD, AA'
{
  const p = { A: [150, 60], B: [70, 135], C: [280, 135], D: [360, 60], "A'": [150, 230], "B'": [70, 305], "C'": [280, 305], "D'": [360, 230] };
  p.M = lerp(p.A, p.B, 0.5); p.N = lerp(p.A, p.D, 0.5); p.P = lerp(p.A, p["A'"], 0.5);
  H['gioi-cau-10'] = fig(p, ['A-B', 'B-C', 'C-D', 'D-A', "B-B'", "C-C'", "D-D'", "B'-C'", "C'-D'", 'M-N'], ["A-A'", "A'-B'", "A'-D'", 'M-P', 'N-P'], { dots: ['M', 'N', 'P'], labels: { M: [-16, -8], N: [0, -15], P: [16, 4], "A'": [17, -12] } });
}
// gioi 11: tứ diện đều cạnh 8, thiết diện qua trung điểm AB song song AC, BD
{
  const p = tudien(); p.M = lerp(p.A, p.B, 0.5); p.N = lerp(p.C, p.B, 0.5); p.P = lerp(p.C, p.D, 0.5); p.Q = lerp(p.A, p.D, 0.5);
  H['gioi-cau-11'] = fig(p, [...TD_SOLID, 'M-N', 'P-Q'], [...TD_DASH, 'N-P', 'Q-M'], { dots: ['M'], hide: ['N', 'P', 'Q'], labels: { M: [-18, -4] } });
}
// gioi 15: lăng trụ, I, J, K là tâm các mặt bên
{
  const p = langtru(); p.I = lerp(p.A, p["C'"], 0.5); p.J = lerp(p.B, p["C'"], 0.5); p.K = lerp(p.A, p["B'"], 0.5);
  H['gioi-cau-15'] = fig(p, LT_SOLID, [...LT_DASH, 'I-J', 'J-K', 'K-I'], { dots: ['I', 'J', 'K'], labels: { I: [0, -15], J: [15, 8], K: [-15, 8] } });
}
// gioi 21: mặt phẳng chứa AM, song song BD
{
  const p = chop(); p.M = lerp(p.S, p.C, 0.5); p.E = lerp(p.S, p.B, 2 / 3); p.F = lerp(p.S, p.D, 2 / 3);
  H['gioi-cau-21'] = fig(p, [...CHOP_SOLID, 'E-M', 'M-F'], [...CHOP_DASH, 'B-D', 'A-M', 'A-E', 'A-F'], { dots: ['M', 'E', 'F'], labels: { M: [3, -18], E: [-17, -4], F: [13, -12], A: [12, 15] } });
}

// =====================================================================
// MỨC ĐỘ 1 (tb) — Đề 7
// =====================================================================
const T1 = [];
chk(near(12 * (2 * PI * 20) / 60, 8 * PI), 'tb1: cung 20 phút = 8π');
T1.push(nhan(mc(R`Kim phút của một đồng hồ dài $12$ cm (hình bên). Trong $20$ phút, đầu kim phút vạch được một cung tròn có độ dài bằng`,
  R`$8\pi$ cm`, [R`$4\pi$ cm`, R`$16\pi$ cm`, R`$240\pi$ cm`], 1,
  R`Trong $20$ phút kim phút quay được $\dfrac{20}{60}$ vòng, ứng với góc $\dfrac{2\pi}{3}$ rad. Độ dài cung: $l=R\alpha=12\cdot\dfrac{2\pi}{3}=8\pi$ (cm). Công thức $l=R\alpha$ chỉ dùng khi $\alpha$ đo bằng radian.`,
  img('tb', 1)), 'TH', 'Tính độ dài cung tròn trong bài toán thực tế', 'Số đo radian; độ dài cung tròn', { thuc_te: true }));
chk(Math.sin(2) > 0 && Math.cos(2) < 0, 'tb2: dấu ở góc phần tư II');
T1.push(nhan(mc(R`Cho góc $\alpha$ thỏa mãn $\dfrac{\pi}{2}<\alpha<\pi$. Khẳng định nào sau đây đúng?`,
  R`$\sin\alpha>0,\ \cos\alpha<0$`, [R`$\sin\alpha>0,\ \cos\alpha>0$`, R`$\sin\alpha<0,\ \cos\alpha<0$`, R`$\sin\alpha<0,\ \cos\alpha>0$`], 3,
  R`Điểm biểu diễn góc $\alpha$ thuộc góc phần tư thứ II nên tung độ dương, hoành độ âm: $\sin\alpha>0$, $\cos\alpha<0$.`),
  'NB', 'Xét dấu giá trị lượng giác', 'Giá trị lượng giác của góc lượng giác'));
chk(near(Math.cos(5 * PI / 6 - PI / 3), 0), 'tb3: 5π/6 làm cos(x−π/3)=0');
T1.push(nhan(mc(R`Tập xác định của hàm số $y=\tan\left(x-\dfrac{\pi}{3}\right)$ là`,
  R`$\mathbb{R}\setminus\left\{\dfrac{5\pi}{6}+k\pi\mid k\in\mathbb{Z}\right\}$`,
  [R`$\mathbb{R}\setminus\left\{\dfrac{\pi}{2}+k\pi\mid k\in\mathbb{Z}\right\}$`, R`$\mathbb{R}\setminus\left\{\dfrac{\pi}{6}+k\pi\mid k\in\mathbb{Z}\right\}$`, R`$\mathbb{R}\setminus\left\{\dfrac{\pi}{3}+k\pi\mid k\in\mathbb{Z}\right\}$`], 0,
  R`Điều kiện: $\cos\left(x-\dfrac{\pi}{3}\right)\ne0\Leftrightarrow x-\dfrac{\pi}{3}\ne\dfrac{\pi}{2}+k\pi\Leftrightarrow x\ne\dfrac{5\pi}{6}+k\pi$.`),
  'TH', 'Tìm tập xác định của hàm số lượng giác', 'Hàm số tang'));
chk(near((4 + 1) / (2 * 4 - 1), 5 / 7), 'tb4: u4 = 5/7');
T1.push(nhan(mc(R`Cho dãy số $(u_n)$ với $u_n=\dfrac{n+1}{2n-1}$. Số hạng $u_4$ bằng`,
  R`$\dfrac57$`, [R`$\dfrac58$`, R`$\dfrac47$`, R`$\dfrac35$`], 2,
  R`Thay $n=4$: $u_4=\dfrac{4+1}{2\cdot4-1}=\dfrac57$.`),
  'NB', 'Tính số hạng của dãy số', 'Dãy số cho bởi số hạng tổng quát'));
T1.push(nhan(mc(R`Cho cấp số nhân $(u_n)$ có $u_1=5$ và $u_2=15$. Số hạng $u_4$ bằng`,
  R`$135$`, [R`$45$`, R`$35$`, R`$405$`], 2,
  R`Công bội $q=\dfrac{u_2}{u_1}=3$ nên $u_4=u_1q^3=5\cdot27=135$. Phương án $35$ là nhầm sang cấp số cộng.`,
  { verify: '5*(15/5)**3' }), 'TH', 'Tính số hạng của cấp số nhân', 'Số hạng tổng quát của cấp số nhân'));
T1.push(nhan(mc(R`Giới hạn $\lim\dfrac{5-2n}{n+4}$ bằng`,
  R`$-2$`, [R`$\dfrac54$`, R`$5$`, R`$2$`], 0,
  R`Chia tử và mẫu cho $n$: $\lim\dfrac{\frac5n-2}{1+\frac4n}=\dfrac{0-2}{1+0}=-2$.`,
  { verify: 'Math.round((5-2e9)/(1e9+4)*1000)/1000' }), 'NB', 'Tính giới hạn dãy số dạng phân thức', 'Giới hạn của dãy số'));
T1.push(nhan(mc(R`Giới hạn $\lim\limits_{x\to1}\dfrac{x^2+3x-4}{x-1}$ bằng`,
  R`$5$`, [R`$0$`, R`$3$`, R`$-4$`], 3,
  R`$\dfrac{x^2+3x-4}{x-1}=\dfrac{(x-1)(x+4)}{x-1}=x+4$ với $x\ne1$, nên giới hạn bằng $5$.`,
  { verify: 'Math.round(((1.000001)**2+3*1.000001-4)/0.000001*1000)/1000' }), 'TH', 'Khử dạng vô định 0/0 bằng phân tích nhân tử', 'Giới hạn của hàm số tại một điểm'));
T1.push(nhan(mc(R`Hàm số nào sau đây liên tục trên $\mathbb{R}$?`,
  R`$y=x^3-2x+1$`, [R`$y=\dfrac{x+1}{x-2}$`, R`$y=\sqrt{x-1}$`, R`$y=\tan x$`], 1,
  R`Hàm đa thức liên tục trên $\mathbb{R}$. Ba hàm số còn lại không xác định trên toàn bộ $\mathbb{R}$: $x=2$; $x<1$; $x=\dfrac{\pi}{2}+k\pi$.`),
  'NB', 'Nhận biết hàm số liên tục trên tập số thực', 'Hàm số liên tục'));
T1.push(nhan(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$ (hình bên). Giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$ là đường thẳng`,
  R`$SO$`, [R`$SA$`, R`$AC$`, R`$SB$`], 0,
  R`$S$ là điểm chung của hai mặt phẳng. $O=AC\cap BD$ cũng thuộc cả hai mặt phẳng. Vậy giao tuyến là $SO$.`,
  img('tb', 9)), 'NB', 'Tìm giao tuyến của hai mặt phẳng', 'Đường thẳng và mặt phẳng trong không gian'));
T1.push(nhan(mc(R`Cho tứ diện $ABCD$. Gọi $M$, $N$ lần lượt là trung điểm của $BC$, $BD$ (hình bên). Đường thẳng $MN$ song song với mặt phẳng nào sau đây?`,
  R`$(ACD)$`, [R`$(ABC)$`, R`$(ABD)$`, R`$(BCD)$`], 2,
  R`$MN$ là đường trung bình của tam giác $BCD$ nên $MN\parallel CD$. Vì $MN\not\subset(ACD)$ và $CD\subset(ACD)$ nên $MN\parallel(ACD)$.`,
  img('tb', 10)), 'TH', 'Chứng minh đường thẳng song song mặt phẳng', 'Đường thẳng và mặt phẳng song song'));
T1.push(nhan(mc(R`Cho hình lăng trụ tam giác $ABC.A'B'C'$ (hình bên). Đường thẳng nào sau đây song song với đường thẳng $AA'$?`,
  R`$BB'$`, [R`$BC$`, R`$A'B'$`, R`$B'C$`], 1,
  R`Các cạnh bên của hình lăng trụ song song và bằng nhau nên $BB'\parallel AA'$.`,
  img('tb', 11)), 'NB', 'Nhận biết hai đường thẳng song song', 'Hình lăng trụ; hai đường thẳng song song'));
T1.push(nhan(mc(R`Thời gian làm bài tập Toán mỗi ngày (phút) của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, hàng dưới là số học sinh):$$\begin{array}{|c|c|c|c|}\hline [0;15) & [15;30) & [30;45) & [45;60) \\\hline 4 & 9 & 17 & 10 \\\hline\end{array}$$Giá trị đại diện của nhóm chứa mốt là`,
  R`$37{,}5$`, [R`$30$`, R`$45$`, R`$17$`], 3,
  R`Nhóm chứa mốt là nhóm có tần số lớn nhất: $[30;45)$. Giá trị đại diện: $\dfrac{30+45}{2}=37{,}5$. ($17$ là tần số, không phải giá trị đại diện.)`,
  { verify: '(30+45)/2' }), 'NB', 'Xác định nhóm chứa mốt và giá trị đại diện', 'Mẫu số liệu ghép nhóm', { thuc_te: true }));

T1.push(nhan(tf(R`Cho góc $\alpha$ thỏa mãn $\cos\alpha=-\dfrac45$ và $\pi<\alpha<\dfrac{3\pi}{2}$.`,
  [R`$\sin\alpha=\dfrac35$.`, R`$\tan\alpha=\dfrac34$.`, R`$\cos2\alpha=\dfrac{7}{25}$.`, R`$\sin\left(\alpha+\dfrac{\pi}{2}\right)=-\dfrac45$.`],
  [false, true, true, true],
  R`a) Sai: $\alpha$ thuộc góc phần tư III nên $\sin\alpha<0$, $\sin\alpha=-\sqrt{1-\dfrac{16}{25}}=-\dfrac35$. b) Đúng: $\tan\alpha=\dfrac{-3/5}{-4/5}=\dfrac34$. c) Đúng: $\cos2\alpha=2\cos^2\alpha-1=\dfrac{32}{25}-1=\dfrac{7}{25}$. d) Đúng: $\sin\left(\alpha+\dfrac{\pi}{2}\right)=\cos\alpha=-\dfrac45$.`,
  { verify: '(()=>{const a=2*Math.PI-Math.acos(-4/5),n=(x,y)=>Math.abs(x-y)<1e-9;return [n(Math.sin(a),3/5),n(Math.tan(a),3/4),n(Math.cos(2*a),7/25),n(Math.sin(a+Math.PI/2),-4/5)]})()' }),
  'TH', 'Tính giá trị lượng giác khi biết một giá trị lượng giác', 'Hệ thức lượng giác cơ bản; công thức nhân đôi'));
T1.push(nhan(tf(R`Người ta xếp các ống thép thành $12$ lớp (hình bên): lớp dưới cùng có $25$ ống, mỗi lớp phía trên ít hơn lớp ngay dưới nó $1$ ống. Gọi $u_n$ là số ống ở lớp thứ $n$ tính từ dưới lên.`,
  [R`$(u_n)$ là cấp số cộng có công sai $d=-1$.`, R`Lớp thứ năm có $21$ ống.`, R`Lớp trên cùng có $13$ ống.`, R`Chồng ống có tất cả $234$ ống.`],
  [true, true, false, true],
  R`a) Đúng: mỗi lớp ít hơn lớp dưới $1$ ống. b) Đúng: $u_5=25+4\cdot(-1)=21$. c) Sai: $u_{12}=25-11=14$. d) Đúng: $S_{12}=\dfrac{12(25+14)}{2}=234$.`,
  { verify: '(()=>{const u=Array.from({length:12},(_,i)=>25-i);return [u.every((x,i)=>i===0||x-u[i-1]===-1),u[4]===21,u[11]===13,u.reduce((a,b)=>a+b)===234]})()', ...img('tb', 14) }),
  'TH', 'Mô hình hóa bằng cấp số cộng', 'Số hạng tổng quát và tổng của cấp số cộng', { thuc_te: true }));
T1.push(nhan(tf(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$, $N$ lần lượt là trung điểm của $SB$, $SC$ (hình bên).`,
  [R`$MN\parallel BC$.`, R`$MN=AD$.`, R`$MN\parallel(SAD)$.`, R`Tứ giác $AMND$ là hình bình hành.`],
  [true, false, true, false],
  R`a) Đúng: $MN$ là đường trung bình của tam giác $SBC$. b) Sai: $MN=\dfrac12BC=\dfrac12AD$. c) Đúng: $MN\parallel BC\parallel AD$, $AD\subset(SAD)$, $MN\not\subset(SAD)$. d) Sai: $MN\parallel AD$ nhưng $MN=\dfrac12AD$ nên $AMND$ là hình thang, không phải hình bình hành.`,
  { verify: '(()=>{' + PAR3 + 'const A=[0,0,0],B=[4,0,0],D=[1,3,0],C=[5,3,0],S=[1,1,4],M=mul(.5,add(S,B)),N=mul(.5,add(S,C)),MN=sub(N,M);return [par(MN,sub(C,B)),near(len(MN),len(sub(D,A))),lineParPlane(M,MN,S,A,D),eq(MN,sub(D,A))]})()', ...img('tb', 15) }),
  'TH', 'Xét quan hệ song song trong hình chóp', 'Đường trung bình; đường thẳng song song mặt phẳng'));
T1.push(nhan(tf(R`Cho hàm số $f(x)=\begin{cases}\dfrac{x^2-5x+6}{x-3} & \text{khi } x\neq3\\ 2 & \text{khi } x=3\end{cases}$.`,
  [R`$f(3)=2$.`, R`$\lim\limits_{x\to3}f(x)=-1$.`, R`Hàm số $f(x)$ liên tục tại $x=3$.`, R`Hàm số $f(x)$ liên tục trên khoảng $(-\infty;3)$.`],
  [true, false, false, true],
  R`a) Đúng theo định nghĩa. b) Sai: với $x\ne3$, $f(x)=x-2$ nên $\lim\limits_{x\to3}f(x)=1$. c) Sai vì $\lim\limits_{x\to3}f(x)=1\ne f(3)=2$. d) Đúng: trên $(-\infty;3)$, $f(x)=x-2$ là hàm đa thức.`,
  { verify: '(()=>{const g=x=>(x*x-5*x+6)/(x-3),L=g(3+1e-7),n=(a,b)=>Math.abs(a-b)<1e-5;return [true,n(L,-1),n(L,2),n(g(0),-2)]})()' }),
  'TH', 'Xét tính liên tục của hàm số cho bởi nhiều công thức', 'Hàm số liên tục tại một điểm, trên một khoảng'));

T1.push(nhan(sa(R`Huyết áp của một người được mô hình hóa bởi $p(t)=115+25\sin(160\pi t)$ (mmHg), trong đó $t$ tính bằng phút. Mỗi chu kì của hàm số ứng với một nhịp tim. Theo mô hình, tim người đó đập bao nhiêu nhịp trong một phút?`, ['80'],
  R`Chu kì $T=\dfrac{2\pi}{160\pi}=\dfrac1{80}$ (phút). Mỗi phút có $80$ chu kì, tức $80$ nhịp.`,
  { verify: '160*Math.PI/(2*Math.PI)' }), 'TH', 'Dùng chu kì của hàm số sin trong bài toán thực tế', 'Chu kì của hàm số lượng giác', { thuc_te: true }));
T1.push(nhan(sa(R`Bạn Hà tập chạy bộ: ngày đầu chạy $2$ km, mỗi ngày sau chạy nhiều hơn ngày liền trước $300$ m. Hỏi sau $10$ ngày, bạn Hà chạy được tổng cộng bao nhiêu ki-lô-mét?`, ['33,5', '33.5'],
  R`Quãng đường mỗi ngày (km) lập thành cấp số cộng $u_1=2$, $d=0{,}3$. $S_{10}=\dfrac{10\,(2\cdot2+9\cdot0{,}3)}{2}=33{,}5$ (km).`,
  { verify: 'Array.from({length:10},(_,i)=>2000+300*i).reduce((a,b)=>a+b)/1000' }), 'TH', 'Tính tổng n số hạng đầu trong bài toán thực tế', 'Tổng của cấp số cộng', { thuc_te: true }));
T1.push(nhan(sa(R`Tính giới hạn $\lim\limits_{x\to+\infty}\dfrac{6x^2-x}{2x^2+3}$.`, ['3'],
  R`Chia tử và mẫu cho $x^2$: $\lim\limits_{x\to+\infty}\dfrac{6-\frac1x}{2+\frac3{x^2}}=\dfrac62=3$.`,
  { verify: 'Math.round((6e16-1e8)/(2e16+3)*1000)/1000' }), 'TH', 'Tính giới hạn hàm số tại vô cực', 'Giới hạn hữu hạn tại vô cực'));
T1.push(nhan(sa(R`Cho hàm số $f(x)=\begin{cases}x^2+1 & \text{khi } x\le2\\ 3x+m & \text{khi } x>2\end{cases}$. Tìm $m$ để hàm số liên tục tại $x=2$.`, ['-1'],
  R`$f(2)=\lim\limits_{x\to2^-}f(x)=5$; $\lim\limits_{x\to2^+}f(x)=6+m$. Liên tục khi $6+m=5\Leftrightarrow m=-1$.`,
  { verify: '(2*2+1)-3*2' }), 'TH', 'Tìm tham số để hàm số liên tục tại một điểm', 'Hàm số liên tục; giới hạn một bên'));
T1.push(nhan(sa(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành với $AB=20$. Các điểm $M$, $N$ lần lượt thuộc cạnh $SA$, $SB$ sao cho $\dfrac{SM}{SA}=\dfrac{SN}{SB}=\dfrac25$ (hình bên). Tính độ dài đoạn $MN$.`, ['8'],
  R`Trong tam giác $SAB$, $\dfrac{SM}{SA}=\dfrac{SN}{SB}$ nên $MN\parallel AB$ (định lí Thalès đảo) và $\dfrac{MN}{AB}=\dfrac25$. Vậy $MN=8$.`,
  { verify: '20*2/5', ...img('tb', 21) }), 'TH', 'Dùng định lí Thalès tính độ dài trong hình chóp', 'Hai đường thẳng song song; định lí Thalès'));
T1.push(nhan(sa(R`Điểm kiểm tra của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm điểm, hàng dưới là số học sinh):$$\begin{array}{|c|c|c|c|}\hline [2;4) & [4;6) & [6;8) & [8;10) \\\hline 3 & 9 & 18 & 10 \\\hline\end{array}$$Tính số trung bình của mẫu số liệu ghép nhóm trên.`, ['6,75', '6.75'],
  R`Giá trị đại diện: $3;5;7;9$. $\bar x=\dfrac{3\cdot3+5\cdot9+7\cdot18+9\cdot10}{40}=\dfrac{270}{40}=6{,}75$.`,
  { verify: STAT + '([2,4,6,8,10],[3,9,18,10]).m', bam_may: true }), 'TH', 'Tính số trung bình của mẫu số liệu ghép nhóm', 'Số trung bình', { thuc_te: true, bam_may: true }));

// =====================================================================
// MỨC ĐỘ 2 (kha) — Đề 8
// =====================================================================
const T2 = [];
T2.push(nhan(mc(R`Gọi $M$, $m$ lần lượt là giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y=4\sin x\cos x+5$. Tích $M\cdot m$ bằng`,
  R`$21$`, [R`$10$`, R`$9$`, R`$45$`], 2,
  R`$y=2\sin2x+5$. Vì $-1\le\sin2x\le1$ nên $3\le y\le7$. Do đó $M\cdot m=7\cdot3=21$. Phương án $9$ là do coi $\sin x\cos x$ lấy giá trị từ $-1$ đến $1$.`,
  { verify: '(()=>{let a=-99,b=99;for(let k=0;k<=3600;k++){const x=k*Math.PI/1800,y=4*Math.sin(x)*Math.cos(x)+5;a=Math.max(a,y);b=Math.min(b,y)}return Math.round(a*b*1000)/1000})()' }),
  'TH', 'Tìm giá trị lớn nhất, nhỏ nhất của hàm số lượng giác', 'Công thức nhân đôi; tập giá trị của hàm sin'));
T2.push(nhan(mc(R`Số nghiệm của phương trình $\cos x=-\dfrac12$ trên khoảng $(0;3\pi)$ là`,
  R`$3$`, [R`$2$`, R`$4$`, R`$5$`], 0,
  R`$x=\pm\dfrac{2\pi}{3}+k2\pi$. Trên $(0;3\pi)$ có các nghiệm $\dfrac{2\pi}{3}$, $\dfrac{4\pi}{3}$, $\dfrac{8\pi}{3}$.`,
  { verify: '(()=>{let c=0;const f=x=>Math.cos(x)+0.5;for(let x=0.00037;x+0.001<3*Math.PI;x+=0.001)if(f(x)*f(x+0.001)<0)c++;return c})()' }),
  'TH', 'Đếm nghiệm của phương trình lượng giác trên một khoảng', 'Phương trình lượng giác cơ bản'));
chk([0.2, 0.5, 1.1].every((x) => near((Math.sin(x) + Math.sin(3 * x)) / (Math.cos(x) + Math.cos(3 * x)), Math.tan(2 * x))), 'kha3: rút gọn = tan2x');
T2.push(nhan(mc(R`Rút gọn biểu thức $P=\dfrac{\sin x+\sin3x}{\cos x+\cos3x}$ (khi biểu thức có nghĩa) ta được`,
  R`$\tan2x$`, [R`$\cot2x$`, R`$\tan x$`, R`$\tan4x$`], 3,
  R`$P=\dfrac{2\sin2x\cos x}{2\cos2x\cos x}=\tan2x$.`),
  'TH', 'Rút gọn biểu thức lượng giác', 'Công thức biến tổng thành tích'));
T2.push(nhan(mc(R`Cho cấp số cộng $(u_n)$ có $u_5=-2$ và $u_{11}=-20$. Số hạng $u_{20}$ bằng`,
  R`$-47$`, [R`$-50$`, R`$-44$`, R`$67$`], 1,
  R`$6d=u_{11}-u_5=-18\Rightarrow d=-3$; $u_1=u_5-4d=10$. $u_{20}=10+19\cdot(-3)=-47$.`,
  { verify: '(()=>{const d=(-20-(-2))/6;return -2+15*d})()' }), 'TH', 'Tìm số hạng của cấp số cộng khi biết hai số hạng', 'Cấp số cộng'));
T2.push(nhan(mc(R`Cho cấp số nhân $(u_n)$ có công bội dương, $u_3=12$ và $u_5=48$. Tổng $6$ số hạng đầu tiên của cấp số nhân đó bằng`,
  R`$189$`, [R`$93$`, R`$381$`, R`$192$`], 0,
  R`$q^2=\dfrac{u_5}{u_3}=4\Rightarrow q=2$ (vì $q>0$), $u_1=3$. $S_6=3\cdot\dfrac{2^6-1}{2-1}=189$.`,
  { verify: '[0,1,2,3,4,5].reduce((s,k)=>s+3*2**k,0)' }), 'TH', 'Tính tổng của cấp số nhân', 'Cấp số nhân'));
T2.push(nhan(mc(R`Giới hạn $\lim\dfrac{3^n+4^{n+1}}{4^n-2^n}$ bằng`,
  R`$4$`, [R`$1$`, R`$\dfrac34$`, R`$+\infty$`], 3,
  R`Chia tử và mẫu cho $4^n$: $\lim\dfrac{\left(\frac34\right)^n+4}{1-\left(\frac12\right)^n}=4$.`,
  { verify: 'Math.round((3**200+4**201)/(4**200-2**200)*1e6)/1e6' }), 'TH', 'Tính giới hạn dãy số chứa lũy thừa', 'Giới hạn của q mũ n'));
chk(2 * (-1e4) ** 3 + 1e4 + 1 < -1e11, 'kha7: → −∞');
T2.push(nhan(mc(R`Giới hạn $\lim\limits_{x\to-\infty}\left(2x^3-x+1\right)$ bằng`,
  R`$-\infty$`, [R`$+\infty$`, R`$2$`, R`$0$`], 1,
  R`$2x^3-x+1=x^3\left(2-\dfrac1{x^2}+\dfrac1{x^3}\right)$; khi $x\to-\infty$ thì $x^3\to-\infty$, biểu thức trong ngoặc $\to2>0$. Giới hạn bằng $-\infty$.`),
  'TH', 'Tính giới hạn vô cực của đa thức', 'Giới hạn vô cực của hàm số'));
chk(Math.abs((Math.sqrt(9 + 1e-6) - 3) / 1e-6 - 1 / 6) < 1e-6, 'kha8: = 1/6');
T2.push(nhan(mc(R`Giới hạn $\lim\limits_{x\to1}\dfrac{\sqrt{x+8}-3}{x-1}$ bằng`,
  R`$\dfrac16$`, [R`$\dfrac13$`, R`$6$`, R`$0$`], 2,
  R`Nhân liên hợp: $\dfrac{(x+8)-9}{(x-1)(\sqrt{x+8}+3)}=\dfrac1{\sqrt{x+8}+3}\to\dfrac16$.`),
  'VD', 'Khử dạng 0/0 bằng nhân liên hợp', 'Giới hạn hàm số chứa căn'));
T2.push(nhan(mc(R`Cho tứ diện $ABCD$. Gọi $M$ là trung điểm của $AB$, $N$ là điểm trên cạnh $AC$ sao cho $AN=2NC$ (hình bên). Gọi $P$ là giao điểm của hai đường thẳng $MN$ và $BC$. Giao tuyến của hai mặt phẳng $(DMN)$ và $(BCD)$ là đường thẳng`,
  R`$DP$`, [R`$DM$`, R`$DN$`, R`qua $D$ và song song với $BC$`], 3,
  R`$D$ là điểm chung. Trong mặt phẳng $(ABC)$, vì $\dfrac{AM}{AB}\ne\dfrac{AN}{AC}$ nên $MN$ cắt $BC$ tại $P$; $P\in MN\subset(DMN)$ và $P\in BC\subset(BCD)$. Giao tuyến là $DP$.`,
  img('kha', 9)), 'TH', 'Tìm giao tuyến bằng cách kéo dài đường thẳng', 'Giao tuyến của hai mặt phẳng'));
T2.push(nhan(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M$, $N$ lần lượt là trung điểm của $SA$, $AB$ (hình bên). Mặt phẳng $(OMN)$ song song với mặt phẳng nào sau đây?`,
  R`$(SBC)$`, [R`$(SCD)$`, R`$(SAD)$`, R`$(SBD)$`], 1,
  R`$MN\parallel SB$ (đường trung bình tam giác $SAB$), $ON\parallel BC$ (đường trung bình tam giác $ABC$). Hai đường cắt nhau $MN$, $ON$ cùng song song với $(SBC)$ nên $(OMN)\parallel(SBC)$.`,
  img('kha', 10)), 'TH', 'Chứng minh hai mặt phẳng song song', 'Hai mặt phẳng song song'));
T2.push(nhan(mc(R`Khẳng định nào sau đây đúng?`,
  R`Nếu mặt phẳng $(P)$ chứa hai đường thẳng cắt nhau cùng song song với mặt phẳng $(Q)$ thì $(P)\parallel(Q)$.`,
  [R`Nếu mặt phẳng $(P)$ chứa hai đường thẳng song song cùng song song với mặt phẳng $(Q)$ thì $(P)\parallel(Q)$.`,
    R`Hai mặt phẳng phân biệt cùng song song với một đường thẳng thì song song với nhau.`,
    R`Nếu $(P)\parallel(Q)$ thì mọi đường thẳng trong $(P)$ song song với mọi đường thẳng trong $(Q)$.`], 0,
  R`Đó là điều kiện để hai mặt phẳng song song. Ba khẳng định còn lại đều có phản ví dụ: hai đường thẳng phải CẮT NHAU; hai mặt phẳng cùng song song một đường thẳng vẫn có thể cắt nhau; hai đường thẳng nằm trong hai mặt phẳng song song có thể chéo nhau.`),
  'NB', 'Nhận biết điều kiện hai mặt phẳng song song', 'Hai mặt phẳng song song'));
T2.push(nhan(mc(R`Thời gian đi từ nhà đến trường (phút) của một nhóm học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, hàng dưới là số học sinh):$$\begin{array}{|c|c|c|c|}\hline [10;20) & [20;30) & [30;40) & [40;50) \\\hline 9 & 15 & 13 & 5 \\\hline\end{array}$$Mốt của mẫu số liệu ghép nhóm trên là`,
  R`$27{,}5$`, [R`$22{,}5$`, R`$25$`, R`$15$`], 2,
  R`Nhóm chứa mốt $[20;30)$. $M_o=20+\dfrac{15-9}{(15-9)+(15-13)}\cdot10=27{,}5$.`,
  { verify: MODE + '([10,20,30,40,50],[9,15,13,5])' }), 'TH', 'Tính mốt của mẫu số liệu ghép nhóm', 'Mốt', { thuc_te: true, bam_may: true }));

T2.push(nhan(tf(R`Cho phương trình $\sin\left(2x-\dfrac{\pi}{6}\right)=\dfrac12$.`,
  [R`Phương trình tương đương với $\sin\left(2x-\dfrac{\pi}{6}\right)=\sin\dfrac{\pi}{6}$.`, R`Các nghiệm của phương trình là $x=\dfrac{\pi}{6}+k\pi$ và $x=\dfrac{\pi}{3}+k\pi$ $(k\in\mathbb{Z})$.`, R`Phương trình có đúng hai nghiệm thuộc khoảng $(0;\pi)$.`, R`Nghiệm âm lớn nhất của phương trình là $-\dfrac{\pi}{2}$.`],
  [true, false, true, true],
  R`a) Đúng vì $\sin\dfrac{\pi}{6}=\dfrac12$. b) Sai: $2x-\dfrac{\pi}{6}=\dfrac{\pi}{6}+k2\pi$ hoặc $2x-\dfrac{\pi}{6}=\dfrac{5\pi}{6}+k2\pi$, suy ra $x=\dfrac{\pi}{6}+k\pi$ hoặc $x=\dfrac{\pi}{2}+k\pi$. c) Đúng: $\dfrac{\pi}{6}$, $\dfrac{\pi}{2}$. d) Đúng: các nghiệm âm gần $0$ nhất là $-\dfrac{\pi}{2}$ và $-\dfrac{5\pi}{6}$.`,
  { verify: '(()=>{const P=Math.PI,f=x=>Math.sin(2*x-P/6)-0.5,z=x=>Math.abs(f(x))<1e-9,s=[];for(let k=-60;k<=60;k++){const x=k*P/12;if(z(x))s.push(x)}const n=s.filter(x=>x>1e-9&&x<P-1e-9).length,neg=Math.max(...s.filter(x=>x<-1e-9));return [Math.abs(Math.sin(P/6)-0.5)<1e-12,z(P/6)&&z(P/3),n===2,Math.abs(neg+P/2)<1e-9]})()' }),
  'TH', 'Giải phương trình sin và xét nghiệm trên khoảng', 'Phương trình sin x = m'));
T2.push(nhan(tf(R`Một người tiêm $500$ mg thuốc vào cơ thể. Cứ sau mỗi giờ, cơ thể đào thải $20\%$ lượng thuốc còn lại của giờ trước đó và người đó không tiêm thêm. Gọi $u_n$ (mg) là lượng thuốc còn lại sau $n$ giờ.`,
  [R`$u_1=400$.`, R`$(u_n)$ là cấp số nhân có công bội $q=0{,}2$.`, R`Sau $3$ giờ, trong cơ thể còn $200$ mg thuốc.`, R`Sau ít nhất $8$ giờ thì lượng thuốc còn lại nhỏ hơn $100$ mg.`],
  [true, false, false, true],
  R`a) Đúng: $u_1=500\cdot0{,}8=400$. b) Sai: $q=1-0{,}2=0{,}8$. c) Sai: $u_3=500\cdot0{,}8^3=256$. d) Đúng: $u_7\approx104{,}9$, $u_8\approx83{,}9$.`,
  { verify: '(()=>{const u=n=>500*Math.pow(0.8,n);let k=1;while(u(k)>=100)k++;return [Math.abs(u(1)-400)<1e-9,Math.abs(u(2)/u(1)-0.2)<1e-9,Math.abs(u(3)-200)<1e-9,k===8]})()', bam_may: true }),
  'VD', 'Mô hình hóa bằng cấp số nhân', 'Cấp số nhân trong bài toán thực tế', { thuc_te: true, bam_may: true }));
T2.push(nhan(tf(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành, $AB=6$. Điểm $M$ thuộc cạnh $AD$ sao cho $AM=\dfrac13AD$. Mặt phẳng $(\alpha)$ đi qua $M$, song song với $CD$ và $SA$, cắt các cạnh $BC$, $SC$, $SD$ lần lượt tại $N$, $P$, $Q$ (hình bên).`,
  [R`$MN\parallel AB$.`, R`$MQ\parallel SA$.`, R`Tứ giác $MNPQ$ là hình bình hành.`, R`$PQ=2$.`],
  [true, true, false, true],
  R`a) Đúng: $(\alpha)\parallel CD$ nên $(\alpha)\cap(ABCD)=MN\parallel CD\parallel AB$. b) Đúng: $(\alpha)\parallel SA$ nên $(\alpha)\cap(SAD)=MQ\parallel SA$. d) Đúng: $MQ\parallel SA$ nên $\dfrac{SQ}{SD}=\dfrac{AM}{AD}=\dfrac13$; $PQ\parallel CD$ nên $PQ=\dfrac13CD=2$. c) Sai: $PQ\parallel MN$ nhưng $MN=6\ne PQ=2$, nên $MNPQ$ là hình thang.`,
  { verify: '(()=>{' + PAR3 + 'const A=[0,0,0],B=[6,0,0],D=[1,3,0],C=[7,3,0],S=[1,1,4],l=(P,Q,t)=>add(P,mul(t,sub(Q,P))),M=l(A,D,1/3),N=l(B,C,1/3),P=l(S,C,1/3),Q=l(S,D,1/3);return [par(sub(N,M),sub(B,A)),par(sub(Q,M),sub(A,S)),eq(sub(N,M),sub(P,Q)),near(len(sub(P,Q)),2)]})()', ...img('kha', 15) }),
  'VD', 'Xác định thiết diện và tính độ dài nhờ quan hệ song song', 'Đường thẳng song song mặt phẳng; định lí Thalès'));
T2.push(nhan(tf(R`Cho hàm số $f(x)=\dfrac{2x^2-3x-2}{x^2-4}$.`,
  [R`Tập xác định của hàm số là $\mathbb{R}\setminus\{-2;2\}$.`, R`$\lim\limits_{x\to2}f(x)=5$.`, R`$\lim\limits_{x\to+\infty}f(x)=2$.`, R`$\lim\limits_{x\to(-2)^+}f(x)=+\infty$.`],
  [true, false, true, false],
  R`a) Đúng: $x^2-4\ne0\Leftrightarrow x\ne\pm2$. Với $x\ne\pm2$: $f(x)=\dfrac{(x-2)(2x+1)}{(x-2)(x+2)}=\dfrac{2x+1}{x+2}$. b) Sai: giới hạn bằng $\dfrac54$. c) Đúng. d) Sai: khi $x\to(-2)^+$ thì $2x+1\to-3<0$, $x+2\to0^+$ nên giới hạn là $-\infty$.`,
  { verify: '(()=>{const f=x=>(2*x*x-3*x-2)/(x*x-4);return [!isFinite(f(2))||isNaN(f(2)),Math.abs(f(2+1e-7)-5)<1e-4,Math.abs(f(1e8)-2)<1e-6,f(-2+1e-7)>1e5]})()' }),
  'TH', 'Tính giới hạn của hàm phân thức', 'Giới hạn hàm số; giới hạn một bên'));

T2.push(nhan(sa(R`Một gàu nước gắn trên guồng nước (hình bên) có độ cao so với mặt nước là $h(t)=3+2{,}5\sin\dfrac{\pi t}{12}$ (mét), với $t\ge0$ tính bằng giây. Kể từ lúc $t=0$, gàu đạt độ cao $4{,}25$ m lần thứ ba sau bao nhiêu giây?`, ['26'],
  R`$h=4{,}25\Leftrightarrow\sin\dfrac{\pi t}{12}=\dfrac12\Leftrightarrow t=2+24k$ hoặc $t=10+24k$. Ba nghiệm không âm đầu tiên: $2;10;26$.`,
  { verify: '(()=>{const s=[];for(let k=0;k<=2000;k++){const t=k/10;if(Math.abs(3+2.5*Math.sin(Math.PI*t/12)-4.25)<1e-9)s.push(t)}return s[2]})()', ...img('kha', 17) }),
  'VD', 'Giải phương trình lượng giác trong bài toán thực tế', 'Phương trình sin x = m', { thuc_te: true }));
T2.push(nhan(sa(R`Một cửa hàng tháng đầu bán được $200$ sản phẩm, mỗi tháng sau bán nhiều hơn tháng liền trước $40$ sản phẩm. Sau ít nhất bao nhiêu tháng thì tổng số sản phẩm đã bán đạt từ $5000$ trở lên?`, ['12'],
  R`$S_n=200n+\dfrac{40n(n-1)}{2}=20n^2+180n$. $S_n\ge5000\Leftrightarrow n^2+9n\ge250$. $n=11$: $220$; $n=12$: $252$. Vậy $12$ tháng.`,
  { verify: '(()=>{let n=0,s=0;while(s<5000){s+=200+40*n;n++}return n})()' }), 'VD', 'Tìm số hạng ít nhất để tổng đạt một mức', 'Tổng của cấp số cộng', { thuc_te: true }));
T2.push(nhan(sa(R`Tính giới hạn $\lim\limits_{x\to+\infty}\left(2x-\sqrt{4x^2-10x+1}\right)$.`, ['2,5', '2.5'],
  R`Nhân liên hợp: $\dfrac{10x-1}{2x+\sqrt{4x^2-10x+1}}\to\dfrac{10}{4}=2{,}5$.`,
  { verify: '(()=>{const x=1e6;return Math.round((10*x-1)/(2*x+Math.sqrt(4*x*x-10*x+1))*100)/100})()' }), 'VD', 'Khử dạng vô cực trừ vô cực', 'Giới hạn tại vô cực của hàm chứa căn'));
T2.push(nhan(sa(R`Cho hàm số $f(x)=\begin{cases}2x+a & \text{khi } x<-1\\ x^2+3 & \text{khi } -1\le x\le2\\ bx-1 & \text{khi } x>2\end{cases}$. Biết hàm số liên tục trên $\mathbb{R}$. Tính $a+b$.`, ['10'],
  R`Tại $x=-1$: $-2+a=4\Rightarrow a=6$. Tại $x=2$: $2b-1=7\Rightarrow b=4$. Vậy $a+b=10$.`,
  { verify: '((-1)**2+3+2)+((2**2+3+1)/2)' }), 'VD', 'Tìm tham số để hàm số liên tục trên R', 'Hàm số liên tục'));
T2.push(nhan(sa(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành, $AB=12$. Gọi $G$ là trọng tâm tam giác $SCD$. Mặt phẳng $(ABG)$ cắt các cạnh $SC$, $SD$ lần lượt tại $E$, $F$ (hình bên). Tính độ dài đoạn $EF$.`, ['8'],
  R`$(ABG)$ và $(SCD)$ có điểm chung $G$, lần lượt chứa $AB\parallel CD$ nên giao tuyến $EF$ đi qua $G$ và song song với $CD$. $G$ là trọng tâm nên $\dfrac{EF}{CD}=\dfrac23$, suy ra $EF=\dfrac23\cdot12=8$.`,
  { verify: '12*2/3', ...img('kha', 21) }), 'VD', 'Tìm thiết diện đi qua trọng tâm và tính độ dài', 'Giao tuyến song song; trọng tâm tam giác'));
T2.push(nhan(sa(R`Quãng đường đi làm (km) của $40$ công nhân được cho trong bảng sau (hàng trên là các nhóm, hàng dưới là số công nhân):$$\begin{array}{|c|c|c|c|}\hline [0;5) & [5;10) & [10;15) & [15;20) \\\hline 7 & 11 & 20 & 2 \\\hline\end{array}$$Tính trung vị của mẫu số liệu ghép nhóm trên.`, ['10,5', '10.5'],
  R`$\dfrac n2=20$; tần số tích lũy của hai nhóm đầu là $18$ nên trung vị thuộc $[10;15)$. $M_e=10+\dfrac{20-18}{20}\cdot5=10{,}5$.`,
  { verify: QUART + '([0,5,10,15,20],[7,11,20,2],0.5)' }), 'TH', 'Tính trung vị của mẫu số liệu ghép nhóm', 'Trung vị', { thuc_te: true, bam_may: true }));

// =====================================================================
// MỨC ĐỘ 3 (gioi) — Đề 9
// =====================================================================
const T3 = [];
T3.push(nhan(mc(R`Số nghiệm thuộc đoạn $[0;\pi]$ của phương trình $\sin x+\sin2x+\sin3x=0$ là`,
  R`$4$`, [R`$2$`, R`$3$`, R`$5$`], 3,
  R`$\sin x+\sin3x=2\sin2x\cos x$ nên phương trình thành $\sin2x\,(2\cos x+1)=0$. $\sin2x=0$ cho $0;\dfrac{\pi}{2};\pi$; $\cos x=-\dfrac12$ cho $\dfrac{2\pi}{3}$. Có $4$ nghiệm.`,
  { verify: '(()=>{let c=0;for(let k=0;k<=1200;k++){const x=k*Math.PI/1200;if(Math.abs(Math.sin(x)+Math.sin(2*x)+Math.sin(3*x))<1e-9)c++}return c})()' }),
  'VD', 'Giải phương trình lượng giác đưa về dạng tích', 'Công thức biến tổng thành tích'));
T3.push(nhan(mc(R`Giá trị lớn nhất của hàm số $y=\cos^2x+4\sin x+1$ bằng`,
  R`$5$`, [R`$6$`, R`$2$`, R`$-3$`], 1,
  R`Đặt $t=\sin x\in[-1;1]$: $y=-t^2+4t+2$ đồng biến trên $[-1;1]$ nên lớn nhất tại $t=1$: $y=5$. Phương án $6$ là giá trị tại $t=2$, nằm ngoài đoạn.`,
  { verify: '(()=>{let m=-99;for(let k=0;k<=3600;k++){const x=k*Math.PI/1800;m=Math.max(m,Math.cos(x)**2+4*Math.sin(x)+1)}return Math.round(m*1000)/1000})()' }),
  'VD', 'Tìm giá trị lớn nhất bằng cách đặt ẩn phụ', 'Tập giá trị của hàm số lượng giác'));
chk(near((Math.sin(Math.atan(2)) + 3 * Math.cos(Math.atan(2))) / (2 * Math.sin(Math.atan(2)) - Math.cos(Math.atan(2))), 5 / 3), 'gioi3: = 5/3');
T3.push(nhan(mc(R`Cho $\tan\alpha=2$. Giá trị của biểu thức $\dfrac{\sin\alpha+3\cos\alpha}{2\sin\alpha-\cos\alpha}$ bằng`,
  R`$\dfrac53$`, [R`$\dfrac52$`, R`$1$`, R`$\dfrac35$`], 2,
  R`Chia tử và mẫu cho $\cos\alpha\ne0$: $\dfrac{\tan\alpha+3}{2\tan\alpha-1}=\dfrac53$.`),
  'TH', 'Tính giá trị biểu thức khi biết tan', 'Hệ thức lượng giác cơ bản'));
T3.push(nhan(mc(R`Cho cấp số cộng $(u_n)$ có $u_1=-20$, công sai $d=3$. Gọi $S_n$ là tổng $n$ số hạng đầu tiên. Giá trị nhỏ nhất của $S_n$ là`,
  R`$-77$`, [R`$-76$`, R`$-75$`, R`$-72$`], 0,
  R`$u_n=3n-23<0\Leftrightarrow n\le7$; từ $n=8$ số hạng dương. Vậy $S_n$ nhỏ nhất khi $n=7$: $S_7=\dfrac{7(-20-2)}{2}=-77$.`,
  { verify: '(()=>{let s=0,m=0;for(let n=1;n<=100;n++){s+=-20+3*(n-1);m=Math.min(m,s)}return m})()' }),
  'VD', 'Tìm giá trị nhỏ nhất của tổng cấp số cộng', 'Tổng của cấp số cộng'));
T3.push(nhan(mc(R`Tìm $x$ để ba số $x-2$, $x+1$, $x+7$ theo thứ tự đó lập thành một cấp số nhân.`,
  R`$x=5$`, [R`$x=-5$`, R`$x=3$`, R`$x=15$`], 1,
  R`$(x+1)^2=(x-2)(x+7)\Leftrightarrow x^2+2x+1=x^2+5x-14\Leftrightarrow x=5$. Khi đó ba số là $3;6;12$.`),
  'TH', 'Tìm ẩn để ba số lập thành cấp số nhân', 'Tính chất của cấp số nhân'));
chk(near((5 + 1) ** 2, (5 - 2) * (5 + 7)), 'gioi5: x = 5');
T3.push(nhan(mc(R`Giới hạn $\lim\dfrac{1+3+5+\dots+(2n-1)}{3n^2+4}$ bằng`,
  R`$\dfrac13$`, [R`$\dfrac23$`, R`$\dfrac16$`, R`$0$`], 2,
  R`Tử là tổng $n$ số lẻ đầu tiên, bằng $n^2$. $\lim\dfrac{n^2}{3n^2+4}=\dfrac13$.`),
  'VD', 'Tính giới hạn dãy số có tổng ở tử', 'Tổng cấp số cộng; giới hạn dãy số'));
chk(Math.abs([...Array(1000).keys()].reduce((s, k) => s + 2 * k + 1, 0) - 1e6) < 1e-9, 'gioi6: tổng n số lẻ = n²');
T3.push(nhan(mc(R`Cho các số thực $a$, $b$ thỏa mãn $\lim\limits_{x\to+\infty}\left(\dfrac{x^2+1}{x+1}+ax-b\right)=3$. Giá trị của $a+b$ bằng`,
  R`$-5$`, [R`$3$`, R`$5$`, R`$-3$`], 0,
  R`$\dfrac{x^2+1}{x+1}=x-1+\dfrac2{x+1}$ nên biểu thức bằng $(1+a)x-1-b+\dfrac2{x+1}$. Giới hạn hữu hạn khi $a=-1$; khi đó $-1-b=3\Rightarrow b=-4$. Vậy $a+b=-5$.`,
  { verify: '(()=>{const a=-1,x=1e6,b=Math.round((x*x+1)/(x+1)+a*x-3);return a+b})()' }), 'VDC', 'Tìm tham số từ giới hạn tại vô cực', 'Giới hạn hàm số tại vô cực'));
T3.push(nhan(mc(R`Phương trình $x^3-3x+1=0$ có bao nhiêu nghiệm thuộc khoảng $(-2;2)$?`,
  R`$3$`, [R`$0$`, R`$1$`, R`$2$`], 3,
  R`$f(x)=x^3-3x+1$ liên tục; $f(-2)=-1$, $f(0)=1$, $f(1)=-1$, $f(2)=3$ đổi dấu ba lần nên có ít nhất $3$ nghiệm. Phương trình bậc ba có không quá $3$ nghiệm, vậy có đúng $3$.`,
  { verify: '(()=>{let c=0;const f=x=>x*x*x-3*x+1;for(let x=-2+0.00037;x+0.001<2;x+=0.001)if(f(x)*f(x+0.001)<0)c++;return c})()' }),
  'VD', 'Xác định số nghiệm nhờ tính liên tục', 'Định lí giá trị trung gian'));
T3.push(nhan(mc(R`Cho tứ diện $ABCD$. Gọi $G$ là trọng tâm tam giác $ABD$, $M$ là điểm trên cạnh $BC$ sao cho $BM=2MC$ (hình bên). Đường thẳng $MG$ song song với mặt phẳng`,
  R`$(ACD)$`, [R`$(ABC)$`, R`$(ABD)$`, R`$(BCD)$`], 2,
  R`Gọi $E$ là trung điểm $AD$. Ta có $\dfrac{BG}{BE}=\dfrac23=\dfrac{BM}{BC}$ nên $MG\parallel CE$. Mà $CE\subset(ACD)$, $MG\not\subset(ACD)$ nên $MG\parallel(ACD)$.`,
  img('gioi', 9)), 'VD', 'Chứng minh đường thẳng song song mặt phẳng nhờ tỉ số', 'Trọng tâm; định lí Thalès đảo'));
T3.push(nhan(mc(R`Cho hình hộp $ABCD.A'B'C'D'$. Gọi $M$, $N$, $P$ lần lượt là trung điểm của $AB$, $AD$, $AA'$ (hình bên). Mặt phẳng $(MNP)$ song song với mặt phẳng nào sau đây?`,
  R`$(A'BD)$`, [R`$(A'BC)$`, R`$(AB'D')$`, R`$(A'C'D)$`], 0,
  R`$MN\parallel BD$ và $MP\parallel A'B$ (các đường trung bình). Hai đường cắt nhau $MN$, $MP$ cùng song song với $(A'BD)$ nên $(MNP)\parallel(A'BD)$.`,
  img('gioi', 10)), 'VD', 'Chứng minh hai mặt phẳng song song trong hình hộp', 'Hai mặt phẳng song song'));
T3.push(nhan(mc(R`Cho tứ diện $ABCD$ có tất cả các cạnh bằng $8$. Gọi $M$ là trung điểm của $AB$. Mặt phẳng $(\alpha)$ đi qua $M$ và song song với $AC$, $BD$ cắt tứ diện theo một tứ giác (hình bên). Chu vi của tứ giác đó bằng`,
  R`$16$`, [R`$8$`, R`$12$`, R`$24$`], 3,
  R`Thiết diện là tứ giác $MNPQ$ với $N$, $P$, $Q$ lần lượt là trung điểm của $BC$, $CD$, $DA$ (do $MN\parallel AC$, $MQ\parallel BD$). $MN=PQ=\dfrac{AC}{2}=4$, $NP=MQ=\dfrac{BD}{2}=4$. Chu vi bằng $16$.`,
  { verify: '4*(8/2)', ...img('gioi', 11) }), 'VD', 'Dựng thiết diện của tứ diện và tính chu vi', 'Đường thẳng song song mặt phẳng; đường trung bình'));
T3.push(nhan(mc(R`Khối lượng (gam) của $40$ quả xoài được cho trong bảng sau (hàng trên là các nhóm, hàng dưới là số quả):$$\begin{array}{|c|c|c|c|}\hline [250;300) & [300;350) & [350;400) & [400;450) \\\hline 6 & 10 & 16 & 8 \\\hline\end{array}$$Tứ phân vị thứ ba $Q_3$ của mẫu số liệu ghép nhóm trên là`,
  R`$393{,}75$`, [R`$320$`, R`$362{,}5$`, R`$375$`], 1,
  R`$\dfrac{3n}{4}=30$; tần số tích lũy trước nhóm $[350;400)$ là $16$. $Q_3=350+\dfrac{30-16}{16}\cdot50=393{,}75$.`,
  { verify: QUART + '([250,300,350,400,450],[6,10,16,8],0.75)' }), 'VD', 'Tính tứ phân vị của mẫu số liệu ghép nhóm', 'Tứ phân vị', { thuc_te: true, bam_may: true }));

T3.push(nhan(tf(R`Cho hàm số $f(x)=2\cos^2x-2\sqrt3\sin x\cos x$.`,
  [R`$f(x)=2\cos\left(2x+\dfrac{\pi}{3}\right)+1$.`, R`Chu kì tuần hoàn của hàm số là $2\pi$.`, R`Tập giá trị của hàm số là $[-1;3]$.`, R`Phương trình $f(x)=0$ có đúng hai nghiệm thuộc đoạn $[0;\pi]$.`],
  [true, false, true, true],
  R`a) Đúng: $f(x)=1+\cos2x-\sqrt3\sin2x=2\cos\left(2x+\dfrac{\pi}{3}\right)+1$. b) Sai: chu kì là $\dfrac{2\pi}{2}=\pi$. c) Đúng vì $-1\le\cos\left(2x+\dfrac{\pi}{3}\right)\le1$. d) Đúng: $\cos\left(2x+\dfrac{\pi}{3}\right)=-\dfrac12$ cho $x=\dfrac{\pi}{6}$, $x=\dfrac{\pi}{2}$.`,
  { verify: '(()=>{const P=Math.PI,f=x=>2*Math.cos(x)**2-2*Math.sqrt(3)*Math.sin(x)*Math.cos(x),n=(a,b)=>Math.abs(a-b)<1e-9,xs=[...Array(1201).keys()].map(k=>k*P/1200),v=xs.map(f),pi=xs.every(x=>n(f(x+P),f(x)));return [xs.every(x=>n(f(x),2*Math.cos(2*x+P/3)+1)),!pi,n(Math.max(...v),3)&&n(Math.min(...v),-1),xs.filter(x=>n(f(x),0)).length===2]})()' }),
  'VD', 'Biến đổi và khảo sát hàm số lượng giác', 'Công thức cộng; chu kì; tập giá trị'));
T3.push(nhan(tf(R`Một ao nuôi ban đầu có $1000$ con cá. Cứ sau mỗi tháng, số cá tăng thêm $10\%$ so với đầu tháng đó, sau đó người ta thu hoạch $50$ con. Gọi $u_n$ là số cá trong ao sau $n$ tháng theo mô hình này ($u_0=1000$).`,
  [R`$u_1=1050$.`, R`$(u_n)$ là một cấp số cộng.`, R`Dãy số $(v_n)$ với $v_n=u_n-500$ là cấp số nhân có công bội $1{,}1$.`, R`Sau ít nhất $11$ tháng thì số cá trong ao lớn hơn $2000$ con.`],
  [true, false, true, false],
  R`$u_{n+1}=1{,}1u_n-50$. a) Đúng: $u_1=1100-50=1050$. b) Sai: $u_2=1105$, $u_2-u_1=55\ne u_1-u_0=50$. c) Đúng: $v_{n+1}=1{,}1u_n-550=1{,}1v_n$, $v_0=500$. d) Sai: $u_n=500+500\cdot1{,}1^n>2000\Leftrightarrow1{,}1^n>3$; $1{,}1^{11}\approx2{,}85$, $1{,}1^{12}\approx3{,}14$ nên phải ít nhất $12$ tháng.`,
  { verify: '(()=>{const u=[1000];for(let i=1;i<=30;i++)u.push(1.1*u[i-1]-50);const n=(a,b)=>Math.abs(a-b)<1e-6,k=u.findIndex(x=>x>2000);return [n(u[1],1050),n(u[2]-u[1],u[1]-u[0]),u.slice(1).every((x,i)=>n((x-500)/(u[i]-500),1.1)),k===11]})()', bam_may: true }),
  'VDC', 'Mô hình hóa dãy số cho bởi công thức truy hồi', 'Dãy số; cấp số nhân', { thuc_te: true, bam_may: true }));
T3.push(nhan(tf(R`Cho hình lăng trụ tam giác $ABC.A'B'C'$. Gọi $I$, $J$, $K$ lần lượt là tâm của các hình bình hành $ACC'A'$, $BCC'B'$, $ABB'A'$ (hình bên).`,
  [R`$IJ\parallel(ABB'A')$.`, R`$(IJK)\parallel(ABC)$.`, R`Hai đường thẳng $AJ$ và $BI$ chéo nhau.`, R`$IJ=AB$.`],
  [true, true, false, false],
  R`$I$, $J$, $K$ lần lượt là trung điểm của $AC'$, $BC'$, $AB'$. a) Đúng: $IJ$ là đường trung bình tam giác $C'AB$ nên $IJ\parallel AB$. b) Đúng: tương tự $JK\parallel A'C'\parallel AC$ (trong tam giác $A'BC'$, $J$, $K$ cũng là trung điểm của $BC'$, $BA'$), nên $(IJK)$ có hai đường cắt nhau song song với $(ABC)$. c) Sai: $A$, $B$, $I$, $J$ cùng thuộc mặt phẳng $(ABC')$ và $AJ$, $BI$ là hai trung tuyến của tam giác $ABC'$ nên chúng cắt nhau. d) Sai: $IJ=\dfrac12AB$.`,
  { verify: '(()=>{' + PAR3 + 'const A=[0,0,0],B=[4,0,0],C=[1,3,0],h=[1,1,5],A1=add(A,h),B1=add(B,h),C1=add(C,h),m=(p,q)=>mul(.5,add(p,q)),I=m(A,C1),J=m(B,C1),K=m(A,B1),copl=near(dot(cr(sub(J,A),sub(I,B)),sub(B,A)),0);return [lineParPlane(I,sub(J,I),A,B,B1),planePar(I,J,K,A,B,C),!copl,near(len(sub(J,I)),len(sub(B,A)))]})()', ...img('gioi', 15) }),
  'VD', 'Chứng minh song song, đồng quy trong lăng trụ', 'Đường trung bình; hai mặt phẳng song song'));
T3.push(nhan(tf(R`Cho hàm số $f(x)=\begin{cases}\dfrac{\sqrt{2x+5}-3}{x-2} & \text{khi } x>2\\ x^2+mx & \text{khi } x\le2\end{cases}$ với $m$ là tham số.`,
  [R`$\lim\limits_{x\to2^+}f(x)=\dfrac16$.`, R`$f(2)=4+2m$.`, R`Hàm số liên tục tại $x=2$ khi $m=-\dfrac{11}{6}$.`, R`Khi $m=0$, hàm số liên tục trên $\mathbb{R}$.`],
  [false, true, true, false],
  R`a) Sai: $\dfrac{\sqrt{2x+5}-3}{x-2}=\dfrac{2}{\sqrt{2x+5}+3}\to\dfrac13$. b) Đúng. c) Đúng: $4+2m=\dfrac13\Leftrightarrow m=-\dfrac{11}{6}$. d) Sai: $m=0$ thì $f(2)=4\ne\dfrac13$.`,
  { verify: '(()=>{const L=(Math.sqrt(2*(2+1e-7)+5)-3)/1e-7,n=(a,b)=>Math.abs(a-b)<1e-5,f2=m=>4+2*m;return [n(L,1/6),n(f2(7),2**2+7*2),n(f2(-11/6),L),n(f2(0),L)]})()' }),
  'VD', 'Xét tính liên tục của hàm chứa căn theo tham số', 'Hàm số liên tục; giới hạn một bên'));

T3.push(nhan(sa(R`Mực nước tại một bến tàu sau $t$ giờ kể từ $0$ giờ được mô hình hóa bởi $h(t)=10+3\cos\left(\dfrac{\pi t}{6}+\dfrac{\pi}{3}\right)$ (mét). Tàu chỉ vào được bến khi $h(t)\ge11{,}5$. Trong một ngày ($0\le t\le24$), có tổng cộng bao nhiêu giờ tàu có thể vào bến?`, ['8'],
  R`$h\ge11{,}5\Leftrightarrow\cos\left(\dfrac{\pi t}{6}+\dfrac{\pi}{3}\right)\ge\dfrac12\Leftrightarrow12k-4\le t\le12k$. Trên $[0;24]$ được hai đoạn $[8;12]$ và $[20;24]$, tổng cộng $8$ giờ.`,
  { verify: '(()=>{let c=0;const N=24000;for(let i=0;i<N;i++){const t=(i+0.5)*24/N;if(10+3*Math.cos(Math.PI*t/6+Math.PI/3)>=11.5)c++}return Math.round(c*24/N*100)/100})()' }),
  'VDC', 'Giải bất phương trình lượng giác trong bài toán thực tế', 'Đường tròn lượng giác; hàm số côsin', { thuc_te: true }));
T3.push(nhan(sa(R`Một bức tường trang trí được xếp bằng $1200$ viên gạch: hàng dưới cùng có $98$ viên, mỗi hàng phía trên ít hơn hàng ngay dưới nó $4$ viên. Hỏi bức tường có bao nhiêu hàng gạch?`, ['20'],
  R`$S_n=\dfrac{n\,[2\cdot98-4(n-1)]}{2}=n(100-2n)=1200\Leftrightarrow n^2-50n+600=0$, $n=20$ hoặc $n=30$. Với $n=30$ thì $u_{30}=98-29\cdot4<0$ (loại). Vậy có $20$ hàng.`,
  { verify: '(()=>{let s=0,n=0,u=98;while(u>0&&s<1200){s+=u;u-=4;n++}return s===1200?n:-1})()' }), 'VD', 'Tìm số số hạng của cấp số cộng khi biết tổng', 'Tổng của cấp số cộng', { thuc_te: true }));
T3.push(nhan(sa(R`Tính giới hạn $\lim\limits_{x\to0}\dfrac{\sqrt{1+4x}-\sqrt{1-2x}}{x}$.`, ['3'],
  R`Nhân liên hợp: $\dfrac{6x}{x\left(\sqrt{1+4x}+\sqrt{1-2x}\right)}\to\dfrac{6}{2}=3$.`,
  { verify: '(()=>{const x=1e-6;return Math.round((Math.sqrt(1+4*x)-Math.sqrt(1-2*x))/x*1000)/1000})()' }), 'VD', 'Khử dạng 0/0 với hiệu hai căn', 'Giới hạn hàm số'));
T3.push(nhan(sa(R`Cho các số thực $a>0$, $b$ thỏa mãn $\lim\limits_{x\to+\infty}\left(\sqrt{ax^2+bx}-3x\right)=2$. Tính $a+b$.`, ['21'],
  R`Giới hạn hữu hạn khi $\sqrt a=3\Rightarrow a=9$. Khi đó $\sqrt{9x^2+bx}-3x=\dfrac{bx}{\sqrt{9x^2+bx}+3x}\to\dfrac b6=2\Rightarrow b=12$. Vậy $a+b=21$.`,
  { verify: '(()=>{const x=1e7;for(let a=1;a<=20;a++)for(let b=-30;b<=30;b++){const v=((a-9)*x*x+b*x)/(Math.sqrt(a*x*x+b*x)+3*x);if(Math.abs(v-2)<1e-4)return a+b}return -1})()' }), 'VDC', 'Tìm hai tham số từ một giới hạn hữu hạn', 'Giới hạn tại vô cực của hàm chứa căn'));
T3.push(nhan(sa(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành với $BD=18$. Gọi $M$ là trung điểm của $SC$. Mặt phẳng chứa $AM$ và song song với $BD$ cắt $SB$, $SD$ lần lượt tại $E$, $F$ (hình bên). Tính độ dài đoạn $EF$.`, ['12'],
  R`Gọi $O=AC\cap BD$, $I=SO\cap AM$: $I$ là giao của hai trung tuyến tam giác $SAC$ nên là trọng tâm, $\dfrac{SI}{SO}=\dfrac23$. Giao tuyến $EF$ của mặt phẳng đã cho với $(SBD)$ đi qua $I$ và song song với $BD$, nên $EF=\dfrac23BD=12$.`,
  { verify: '18*2/3', ...img('gioi', 21) }), 'VD', 'Dựng thiết diện song song với một đường thẳng và tính độ dài', 'Giao tuyến song song; trọng tâm'));
T3.push(nhan(sa(R`Tuổi của những người tham dự một buổi hội thảo được cho trong bảng sau (hàng trên là các nhóm tuổi, hàng dưới là số người; $x$, $y$ chưa biết):$$\begin{array}{|c|c|c|c|}\hline [10;20) & [20;30) & [30;40) & [40;50) \\\hline 5 & x & y & 5 \\\hline\end{array}$$Biết có tất cả $41$ người và mốt của mẫu số liệu bằng $28$. Tìm $x$.`, ['17'],
  R`$x+y=31$. Mốt bằng $28$ nên nhóm chứa mốt là $[20;30)$: $28=20+\dfrac{x-5}{(x-5)+(x-y)}\cdot10\Rightarrow x-5=0{,}8\,(2x-y-5)$. Thay $y=31-x$: $x-5=0{,}8\,(3x-36)\Rightarrow x=17$.`,
  { verify: '(()=>{const mode=' + MODE + ';for(let x=0;x<=31;x++){const y=31-x;if(x>y&&x>5&&Math.abs(mode([10,20,30,40,50],[5,x,y,5])-28)<1e-9)return x}return -1})()', bam_may: true }), 'VDC', 'Tìm tần số chưa biết khi biết mốt', 'Mốt của mẫu số liệu ghép nhóm', { thuc_te: true }));

ghiBoDe({
  outDir: resolve(here, '..'), grade: GRADE, hk: HK, bo: BO, figDir: FIG, figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): lượng giác, dãy số, cấp số cộng và cấp số nhân, giới hạn, hàm số liên tục, quan hệ song song, mẫu số liệu ghép nhóm.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: phương trình lượng giác, cấp số trong thực tế, giới hạn và liên tục, giao tuyến và thiết diện, số đặc trưng của mẫu số liệu ghép nhóm.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: lượng giác nâng cao, dãy số truy hồi, tham số trong giới hạn và liên tục, quan hệ song song trong lăng trụ, hình hộp, bài toán thực tế.',
  },
});
