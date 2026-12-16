// Sinh bộ 2 đề Ôn tập học kì I — Toán 12 (Đề 4, 5, 6), theo đề cương ôn tập học kì 1 THPT Trần Phú (Đà Nẵng) 2026–2027:
// ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số, vectơ và hệ trục tọa độ trong không gian,
// các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm.
// Cấu trúc thi TN THPT 12–4–6, 90 phút. Bộ 1 (Đề 1–3) ở on-tap-hk1.mjs (nhánh main).
//   node de-thi/toan-12/sinh-de/on-tap-hk1-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, STAT, QUART, V, r1, r2, grp, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { bbt, graph, draw, projector, mapPts } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIG = 'hinh/on-tap-hk1-02';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const J = JSON.stringify;

// Gắn nhãn phiếu điểm tuần, đúng thứ tự khóa: kind, muc, dang, kien_thuc, nang_luc, rồi phần còn lại.
// chk: [biểu thức, giá trị] — tự kiểm tra cho câu có phương án không phải số (không ghi vào đề).
function L(q, muc, dang, kien_thuc, nang_luc) {
  const { kind, chk, ...rest } = q;
  if (chk) {
    const v = Function(`return (${chk[0]})`)();
    if (typeof chk[1] === 'number' ? Math.abs(v - chk[1]) > 1e-9 : J(v) !== J(chk[1])) throw new Error(`chk sai: ${J(v)}, cần ${J(chk[1])} — ${q.prompt.slice(0, 60)}`);
  }
  return { kind, muc, dang, kien_thuc, nang_luc, ...rest };
}
// Bảng ghép nhóm bằng KaTeX, không có chữ trong bảng (tên hai hàng ghi ở lời dẫn).
const bang = (u, n) => R`$$\begin{array}{|${n.map(() => 'c').join('|')}|}\hline ${grp(u).join(' & ')} \\\hline ${n.join(' & ')} \\\hline\end{array}$$`;
const N9 = (e) => `Math.round((${e})*1e9)/1e9`;
// Tìm cực trị bằng lưới (dùng trong verify).
const GOPT = (f, a, b, k, op) => `(()=>{const f=${f};let m=${op === 'max' ? '-Infinity' : 'Infinity'};for(let i=0;i<=${k};i++){const x=${a}+(${b}-(${a}))*i/${k};m=Math.${op}(m,f(x))}return m})()`;

// ---------------- HÌNH ----------------
const H = {};
const cubeV = (a = 1, b = 1, c = 1) => ({ A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], "A'": [0, 0, c], "B'": [a, 0, c], "C'": [a, b, c], "D'": [0, b, c] });
const boxEdges = (hidden) => [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['D', "D'"]]
  .map(([p, q]) => [p, q, p === hidden || q === hidden ? { dash: true } : {}]);
const boxLab = { A: [-14, 12], B: [14, 12], C: [16, 4], D: [-16, -4], "A'": [-16, -4], "B'": [14, 10], "C'": [16, -6], "D'": [-10, -14] };
const blue = { color: '#1f5fa8' }, blueD = { dash: true, color: '#1f5fa8' };

H['tb-cau-01'] = bbt({ xs: ['−∞', '−1', '3', '+∞'], d: ['', '−', '0', '+', '0', '−', ''],
  y: [{ v: '+∞', pos: 'top' }, { v: '−2', pos: 'bot' }, { v: '4', pos: 'top' }, { v: '−∞', pos: 'bot' }] });
H['tb-cau-05'] = graph({ xr: [-4.6, 3.6], yr: [-4.6, 5.6], sx: 42, sy: 32,
  fns: [{ f: (x) => (x - 2) / (x + 1), dom: [-4.6, -1.001] }, { f: (x) => (x - 2) / (x + 1), dom: [-0.999, 3.6] }],
  vl: [-1], hl: [1], dots: [[0, -2], [2, 0]], oPos: [11, 14],
  xt: [{ v: -1, t: '−1', dx: -12, dy: 15 }, { v: 2, t: '2', dx: 2, dy: -14 }], yt: [{ v: 1, t: '1', dx: 14, dy: -11, anchor: 'start' }, { v: -2, t: '−2', dx: 8, dy: 0, anchor: 'start' }] });
{
  const P = projector([150, 0], [62, -48], [26, -125]);
  H['tb-cau-06'] = draw({ pts: mapPts(P, cubeV()), segs: boxEdges('D'), labels: boxLab });
}
H['kha-cau-05'] = graph({ xr: [-1.6, 3.4], yr: [-2.9, 3.4], sx: 62, sy: 40,
  fns: [{ f: (x) => x ** 3 - 3 * x * x + 2 }], guides: [[2, -2]], dots: [[0, 2], [2, -2]], oPos: [-11, 14],
  xt: [{ v: 2, t: '2', dx: 2, dy: -14 }], yt: [{ v: 2, t: '2', dx: 12, dy: -10, anchor: 'start' }, { v: -2, t: '−2' }] });
{ // lăng trụ tam giác
  const s = [25, -175], A = [40, 250], B = [190, 290], C = [300, 235];
  const pt = { A, B, C, "A'": [A[0] + s[0], A[1] + s[1]], "B'": [B[0] + s[0], B[1] + s[1]], "C'": [C[0] + s[0], C[1] + s[1]] };
  H['kha-cau-06'] = draw({ pts: pt, segs: [['A', 'B'], ['B', 'C'], ['A', 'C', { dash: true }], ["A'", "B'"], ["B'", "C'"], ["A'", "C'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ["B'", 'C', blue]],
    labels: { A: [-14, 6], B: [0, 17], C: [15, 4], "A'": [-15, -4], "B'": [6, -15], "C'": [15, -4] } });
}
H['gioi-cau-05'] = graph({ xr: [-4.6, 4.6], yr: [-5.6, 6.6], sx: 40, sy: 28,
  fns: [{ f: (x) => (2 * x - 4) / (x + 1), dom: [-4.6, -1.001] }, { f: (x) => (2 * x - 4) / (x + 1), dom: [-0.999, 4.6] }],
  vl: [-1], hl: [2], dots: [[0, -4], [2, 0]], oPos: [11, 14],
  xt: [{ v: -1, t: '−1', dx: -12, dy: 15 }, { v: 2, t: '2', dx: 2, dy: 15 }], yt: [{ v: 2, t: '2', dx: 12, dy: -11, anchor: 'start' }, { v: -4, t: '−4', dx: 8, dy: 0, anchor: 'start' }] });
{
  const P = projector([150, 0], [90, -40], [0, -150]);
  H['gioi-cau-06'] = draw({ pts: mapPts(P, cubeV()), segs: boxEdges('D').concat([['A', "C'", blueD], ['B', 'D', blueD]]), labels: boxLab });
}

// =====================================================================
// ĐỀ 4 — MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(L(mc(R`Cho hàm số $y=f(x)$ có bảng biến thiên như hình bên. Hàm số đã cho đồng biến trên khoảng nào dưới đây?`,
  '$(-1;3)$', ['$(-\\infty;-1)$', '$(3;+\\infty)$', '$(-2;4)$'], 1,
  R`Trên khoảng $(-1;3)$ ta có $f'(x)>0$ nên hàm số đồng biến. Trên $(-\infty;-1)$ và $(3;+\infty)$ hàm số nghịch biến. Phương án $(-2;4)$ là lấy nhầm khoảng giá trị của $y$ thay cho khoảng của $x$.`,
  img('tb', 1)), 'NB', 'Đọc khoảng đơn điệu từ bảng biến thiên', 'Tính đơn điệu của hàm số; bảng biến thiên', ['GT']));
T1.push(L(mc(R`Hàm số $y=x^3-3x^2+1$ đạt cực tiểu tại điểm`,
  '$x=2$', ['$x=0$', '$x=-3$', '$x=1$'], 0,
  R`$y'=3x^2-6x=3x(x-2)$; $y'=0\Leftrightarrow x=0$ hoặc $x=2$. $y'$ đổi dấu từ âm sang dương khi đi qua $x=2$ nên hàm số đạt cực tiểu tại $x=2$ (giá trị cực tiểu $y=-3$). Phương án $x=0$ là điểm cực đại; phương án $x=-3$ nhầm giá trị cực tiểu với điểm cực tiểu.`,
  { chk: ['(()=>{const d=x=>3*x*x-6*x;for(const x of [0,2,-3,1])if(Math.abs(d(x))<1e-12&&d(x-0.01)<0&&d(x+0.01)>0)return x})()', 2] }), 'NB', 'Tìm điểm cực trị của hàm số bậc ba', 'Cực trị của hàm số; dấu của đạo hàm', ['GQ']));
T1.push(L(mc(R`Đường tiệm cận đứng của đồ thị hàm số $y=\dfrac{3x+1}{x-2}$ là đường thẳng`,
  '$x=2$', ['$x=-2$', '$y=3$', '$x=-\\dfrac13$'], 3,
  R`$\lim\limits_{x\to2^+}\dfrac{3x+1}{x-2}=+\infty$ nên $x=2$ là tiệm cận đứng. Đường thẳng $y=3$ là tiệm cận ngang; $x=-\dfrac13$ là nghiệm của tử số, không phải tiệm cận.`,
  { chk: ['(x=>(3*x+1)/(x-2))(2+1e-9)>1e8?1:0', 1] }), 'NB', 'Tìm tiệm cận đứng của đồ thị hàm phân thức', 'Đường tiệm cận đứng của đồ thị hàm số', ['GQ']));
T1.push(L(mc(R`Giá trị nhỏ nhất của hàm số $y=x+\dfrac4x$ trên đoạn $[1;4]$ bằng`,
  '$4$', ['$5$', '$2$', '$-4$'], 2,
  R`$y'=1-\dfrac{4}{x^2}$; trên $[1;4]$, $y'=0\Leftrightarrow x=2$. Ta có $y(1)=5$, $y(2)=4$, $y(4)=5$. Giá trị nhỏ nhất là $4$ (tại $x=2$). Phương án $2$ là nhầm điểm $x=2$ với giá trị; phương án $-4$ là giá trị tại $x=-2\notin[1;4]$.`,
  { verify: N9(GOPT('x=>x+4/x', 1, 4, 300000, 'min')) }), 'TH', 'Tìm giá trị nhỏ nhất của hàm số trên một đoạn', 'Giá trị lớn nhất, giá trị nhỏ nhất của hàm số', ['GQ']));
T1.push(L(mc(R`Đường cong trong hình bên là đồ thị của hàm số nào dưới đây?`,
  R`$y=\dfrac{x-2}{x+1}$`, [R`$y=\dfrac{x+2}{x-1}$`, R`$y=\dfrac{2x-1}{x+1}$`, R`$y=\dfrac{x-2}{x-1}$`], 0,
  R`Đồ thị có tiệm cận đứng $x=-1$, tiệm cận ngang $y=1$, cắt trục tung tại $(0;-2)$ và cắt trục hoành tại $(2;0)$. Chỉ hàm số $y=\dfrac{x-2}{x+1}$ thỏa mãn cả bốn điều đó. Hàm số $y=\dfrac{2x-1}{x+1}$ có tiệm cận ngang $y=2$; hai hàm số có mẫu $x-1$ có tiệm cận đứng $x=1$.`,
  { chk: ['(x=>(x-2)/(x+1))(0)', -2], ...img('tb', 5) }), 'NB', 'Nhận dạng đồ thị hàm phân thức bậc nhất trên bậc nhất', 'Khảo sát và vẽ đồ thị hàm số y = (ax + b)/(cx + d)', ['GT', 'TD']));
T1.push(L(mc(R`Cho hình hộp $ABCD.A'B'C'D'$ (hình bên). Vectơ $\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}$ bằng`,
  R`$\overrightarrow{AC'}$`, [R`$\overrightarrow{AC}$`, R`$\overrightarrow{A'C}$`, R`$\overrightarrow{BD'}$`], 2,
  R`Theo quy tắc hình hộp, $\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}=\overrightarrow{AC'}$ (đường chéo xuất phát từ $A$). Phương án $\overrightarrow{AC}$ chỉ là $\overrightarrow{AB}+\overrightarrow{AD}$ (quy tắc hình bình hành).`,
  { chk: [`(()=>{${V}const A=[0,0,0],B=[2,0.3,0],D=[0.5,1.5,0],A1=[0.4,0.2,2],C1=add(add(add(A,sub(B,A)),sub(D,A)),sub(A1,A));return eq(add(add(sub(B,A),sub(D,A)),sub(A1,A)),C1)?1:0})()`, 1], ...img('tb', 6) }),
  'NB', 'Áp dụng quy tắc hình hộp', 'Vectơ trong không gian; quy tắc hình hộp', ['TD', 'GT']));
T1.push(L(mc(R`Trong không gian $Oxyz$, cho hai điểm $A(1;2;-3)$ và $B(3;0;1)$. Tọa độ trung điểm $I$ của đoạn thẳng $AB$ là`,
  '$(2;1;-1)$', ['$(4;2;-2)$', '$(1;-1;2)$', '$(2;-2;4)$'], 1,
  R`$I\left(\dfrac{1+3}{2};\dfrac{2+0}{2};\dfrac{-3+1}{2}\right)=(2;1;-1)$. Phương án $(4;2;-2)$ quên chia cho $2$; phương án $(2;-2;4)$ là tọa độ của $\overrightarrow{AB}$; phương án $(1;-1;2)$ là $\dfrac12\overrightarrow{AB}$.`,
  { chk: ['[(1+3)/2,(2+0)/2,(-3+1)/2].join()', '2,1,-1'] }), 'NB', 'Tìm tọa độ trung điểm của đoạn thẳng', 'Biểu thức tọa độ của các phép toán vectơ; tọa độ trung điểm', ['GQ']));
T1.push(L(mc(R`Trong không gian $Oxyz$, độ dài của vectơ $\vec a=(2;-1;2)$ bằng`,
  '$3$', ['$9$', '$5$', R`$\sqrt5$`], 0,
  R`$|\vec a|=\sqrt{2^2+(-1)^2+2^2}=\sqrt9=3$. Phương án $9$ quên lấy căn bậc hai; phương án $\sqrt5$ bỏ sót một tọa độ.`,
  { verify: 'Math.sqrt(4+1+4)' }), 'NB', 'Tính độ dài của vectơ', 'Biểu thức tọa độ của độ dài vectơ', ['GQ']));
T1.push(L(mc(R`Trong không gian $Oxyz$, góc giữa hai vectơ $\vec a=(1;0;1)$ và $\vec b=(0;1;1)$ bằng`,
  R`$60^\circ$`, [R`$30^\circ$`, R`$45^\circ$`, R`$120^\circ$`], 3,
  R`$\cos(\vec a,\vec b)=\dfrac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}=\dfrac{0+0+1}{\sqrt2\cdot\sqrt2}=\dfrac12$, nên $(\vec a,\vec b)=60^\circ$. Phương án $120^\circ$ ứng với $\cos=-\dfrac12$ (sai dấu).`,
  { chk: ['Math.round(Math.acos(1/2)*180/Math.PI)', 60] }), 'TH', 'Tính góc giữa hai vectơ bằng tọa độ', 'Tích vô hướng và góc giữa hai vectơ trong không gian', ['GQ']));
{
  const u = [10, 15, 20, 25, 30, 35], n = [4, 8, 12, 6, 2];
  T1.push(L(mc(R`Thời gian chạy bộ mỗi buổi sáng của $32$ người được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: phút; hàng dưới là số người tương ứng):` + bang(u, n) + R`Khoảng biến thiên của mẫu số liệu ghép nhóm trên là`,
    '$25$', ['$20$', '$10$', '$35$'], 2,
    R`Khoảng biến thiên của mẫu số liệu ghép nhóm bằng hiệu giữa đầu mút phải của nhóm cuối và đầu mút trái của nhóm đầu: $R=35-10=25$ (phút). Phương án $10$ là hiệu giữa tần số lớn nhất và tần số nhỏ nhất ($12-2$); phương án $20$ là hiệu hai giá trị đại diện của nhóm cuối và nhóm đầu ($32{,}5-12{,}5$).`,
    { verify: '35-10' }), 'NB', 'Tính khoảng biến thiên của mẫu số liệu ghép nhóm', 'Khoảng biến thiên của mẫu số liệu ghép nhóm', ['GT', 'GQ']));
}
{
  const u = [0, 4, 8, 12, 16, 20], n = [6, 10, 14, 7, 3];
  T1.push(L(mc(R`Số giờ sử dụng mạng xã hội trong một tuần của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm số giờ; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Khoảng tứ phân vị của mẫu số liệu ghép nhóm trên là`,
    R`$6{,}4$`, ['$6$', '$8$', '$20$'], 1,
    R`$n=40$, tần số tích lũy: $6;\ 16;\ 30;\ 37;\ 40$. $\dfrac n4=10$, $Q_1$ thuộc nhóm $[4;8)$: $Q_1=4+\dfrac{10-6}{10}\cdot4=5{,}6$. $\dfrac{3n}{4}=30$, $Q_3$ thuộc nhóm $[8;12)$: $Q_3=8+\dfrac{30-16}{14}\cdot4=12$. Khoảng tứ phân vị $\Delta_Q=12-5{,}6=6{,}4$ (giờ). Phương án $20$ là khoảng biến thiên.`,
    { verify: N9(`${QUART}(${J(u)},${J(n)},0.75)-${QUART}(${J(u)},${J(n)},0.25)`) }), 'TH', 'Tính khoảng tứ phân vị của mẫu số liệu ghép nhóm', 'Khoảng tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}
{
  const u = [1, 3, 5, 7], n = [2, 6, 2];
  T1.push(L(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng):` + bang(u, n) + R`Phương sai của mẫu số liệu ghép nhóm trên là`,
    R`$1{,}6$`, ['$4$', R`$1{,}26$`, '$16$'], 3,
    R`Giá trị đại diện các nhóm: $2;\ 4;\ 6$. Số trung bình $\bar x=\dfrac{2\cdot2+6\cdot4+2\cdot6}{10}=4$. Phương sai $s^2=\dfrac{2(2-4)^2+6(4-4)^2+2(6-4)^2}{10}=\dfrac{16}{10}=1{,}6$. Phương án $4$ là số trung bình; phương án $1{,}26$ là độ lệch chuẩn $\sqrt{1{,}6}\approx1{,}26$; phương án $16$ quên chia cho cỡ mẫu.`,
    { verify: N9(`${STAT}(${J(u)},${J(n)}).v`) }), 'TH', 'Tính phương sai của mẫu số liệu ghép nhóm', 'Phương sai của mẫu số liệu ghép nhóm', ['GQ']));
}

T1.push(L(tf(R`Cho hàm số $y=x^3-6x^2+9x-1$.`,
  [R`$y'=3x^2-12x+9$.`, R`Hàm số nghịch biến trên khoảng $(1;3)$.`, R`Giá trị cực tiểu của hàm số bằng $3$.`, R`Giá trị lớn nhất của hàm số trên đoạn $[0;4]$ bằng $3$.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: $y'=3(x-1)(x-3)<0$ với mọi $x\in(1;3)$. c) Sai: hàm số đạt cực tiểu tại $x=3$, giá trị cực tiểu $y(3)=27-54+27-1=-1$; số $3$ là giá trị cực đại $y(1)=1-6+9-1=3$. d) Đúng: $y(0)=-1$, $y(1)=3$, $y(3)=-1$, $y(4)=64-96+36-1=3$, nên giá trị lớn nhất trên $[0;4]$ là $3$.`,
  { verify: `(()=>{const f=x=>x**3-6*x*x+9*x-1,d=x=>3*x*x-12*x+9,n=(a,b)=>Math.abs(a-b)<1e-9;return [[0,1,2,-1].every(x=>n(d(x),(f(x+1e-6)-f(x-1e-6))/2e-6)||Math.abs(d(x)-(f(x+1e-6)-f(x-1e-6))/2e-6)<1e-4), [1.2,2,2.9].every(x=>d(x)<0), n(f(3),3), n(Math.round(${GOPT('x=>x**3-6*x*x+9*x-1', 0, 4, 400000, 'max')}*1e6)/1e6,3)]})()` }),
  'TH', 'Khảo sát tính đơn điệu, cực trị, giá trị lớn nhất của hàm bậc ba', 'Tính đơn điệu và cực trị; giá trị lớn nhất của hàm số trên đoạn', ['GQ', 'TD']));
T1.push(L(tf(R`Một vật chuyển động thẳng có quãng đường đi được (đơn vị: mét) sau $t$ giây là $s(t)=-t^3+9t^2$, với $0\le t\le6$.`,
  [R`Vận tốc của vật tại thời điểm $t$ là $v(t)=-3t^2+18t$ (m/s).`, R`Vận tốc của vật đạt giá trị lớn nhất tại thời điểm $t=3$ giây.`, R`Vận tốc lớn nhất của vật bằng $27$ m/s.`, R`Quãng đường vật đi được trong $6$ giây đầu tiên là $100$ m.`],
  [true, true, true, false],
  R`a) Đúng: $v(t)=s'(t)=-3t^2+18t$. b) Đúng: $v'(t)=-6t+18=0\Leftrightarrow t=3$; $v'$ đổi dấu từ dương sang âm tại $t=3$. c) Đúng: $v(3)=-27+54=27$ (m/s); còn $v(0)=0$, $v(6)=0$. d) Sai: $s(6)=-216+324=108$ (m).`,
  { verify: `(()=>{const s=t=>-(t**3)+9*t*t,v=t=>-3*t*t+18*t;let bt=0;for(let i=0;i<=60000;i++){const t=i/10000;if(v(t)>v(bt))bt=t}return [Math.abs(v(2)-(s(2+1e-6)-s(2-1e-6))/2e-6)<1e-4, Math.abs(bt-3)<1e-9, v(3)===27, s(6)===100]})()` }),
  'TH', 'Ứng dụng đạo hàm trong chuyển động', 'Đạo hàm và vận tốc; giá trị lớn nhất của hàm số', ['MH', 'GQ']));
T1.push(L(tf(R`Trong không gian $Oxyz$, cho ba điểm $A(1;0;2)$, $B(2;1;0)$, $C(0;3;1)$.`,
  [R`$\overrightarrow{AB}=(1;1;-2)$.`, R`$AB=6$.`, R`Hai vectơ $\overrightarrow{AB}$ và $\overrightarrow{AC}$ vuông góc với nhau.`, R`Trọng tâm của tam giác $ABC$ là $G\left(1;\dfrac43;1\right)$.`],
  [true, false, false, true],
  R`a) Đúng: $\overrightarrow{AB}=(2-1;1-0;0-2)=(1;1;-2)$. b) Sai: $AB=\sqrt{1+1+4}=\sqrt6$. c) Sai: $\overrightarrow{AC}=(-1;3;-1)$, $\overrightarrow{AB}\cdot\overrightarrow{AC}=-1+3+2=4\neq0$. d) Đúng: $G\left(\dfrac{1+2+0}{3};\dfrac{0+1+3}{3};\dfrac{2+0+1}{3}\right)=\left(1;\dfrac43;1\right)$.`,
  { verify: `(()=>{${V}const A=[1,0,2],B=[2,1,0],C=[0,3,1],G=mul(1/3,add(add(A,B),C));return [eq(sub(B,A),[1,1,-2]), near(len(sub(B,A)),6), near(dot(sub(B,A),sub(C,A)),0), eq(G,[1,4/3,1])]})()` }),
  'TH', 'Tính toán với tọa độ điểm và vectơ trong không gian', 'Tọa độ vectơ; độ dài; tích vô hướng; trọng tâm tam giác', ['GQ']));
{
  const u = [40, 50, 60, 70, 80, 90], n = [3, 7, 12, 6, 2];
  T1.push(L(tf(R`Cân nặng của $30$ học sinh lớp 12A được cho trong bảng sau (hàng trên là các nhóm cân nặng, đơn vị: kg; hàng dưới là số học sinh tương ứng):` + bang(u, n),
    [R`Khoảng biến thiên của mẫu số liệu là $40$ kg.`, R`Cân nặng trung bình của $30$ học sinh là $64$ kg.`, R`Độ lệch chuẩn của mẫu số liệu xấp xỉ bằng $10{,}44$ kg (làm tròn đến hàng phần trăm).`, R`Khoảng tứ phân vị của mẫu số liệu xấp xỉ bằng $15{,}4$ kg (làm tròn đến hàng phần mười).`],
    [false, true, true, false],
    R`Giá trị đại diện các nhóm: $45;\ 55;\ 65;\ 75;\ 85$; tần số tích lũy: $3;\ 10;\ 22;\ 28;\ 30$. a) Sai: $R=90-40=50$ (kg). b) Đúng: $\bar x=\dfrac{3\cdot45+7\cdot55+12\cdot65+6\cdot75+2\cdot85}{30}=\dfrac{1920}{30}=64$. c) Đúng: $s^2=\dfrac{3\cdot45^2+7\cdot55^2+12\cdot65^2+6\cdot75^2+2\cdot85^2}{30}-64^2=4205-4096=109$, $s=\sqrt{109}\approx10{,}44$. d) Sai: $Q_1=50+\dfrac{7{,}5-3}{7}\cdot10\approx56{,}43$; $Q_3=70+\dfrac{22{,}5-22}{6}\cdot10\approx70{,}83$; $\Delta_Q\approx14{,}4$ (kg).`,
    { verify: `(()=>{const st=${STAT}(${J(u)},${J(n)}),q=p=>${QUART}(${J(u)},${J(n)},p);return [90-40===40, Math.abs(st.m-64)<1e-9, Math.round(st.s*100)/100===10.44, Math.round((q(0.75)-q(0.25))*10)/10===15.4]})()` }),
    'TH', 'Tính các số đặc trưng đo mức độ phân tán', 'Khoảng biến thiên, số trung bình, độ lệch chuẩn, khoảng tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}

T1.push(L(sa(R`Đồ thị hàm số $y=\dfrac{2x-1}{x+1}$ có tiệm cận đứng là đường thẳng $x=a$ và tiệm cận ngang là đường thẳng $y=b$. Tính $a+b$.`, ['1'],
  R`$\lim\limits_{x\to-1^+}\dfrac{2x-1}{x+1}=-\infty$ nên tiệm cận đứng là $x=-1$; $\lim\limits_{x\to\pm\infty}\dfrac{2x-1}{x+1}=2$ nên tiệm cận ngang là $y=2$. Vậy $a+b=-1+2=1$.`,
  { verify: '-1+Math.round((2*1e9-1)/(1e9+1))' }), 'NB', 'Tìm tiệm cận đứng và tiệm cận ngang', 'Đường tiệm cận của đồ thị hàm số', ['GQ']));
T1.push(L(sa(R`Bác Hùng dùng $40$ m lưới để rào một mảnh vườn hình chữ nhật, một cạnh của mảnh vườn dựa vào bức tường có sẵn (không cần rào). Hỏi diện tích lớn nhất của mảnh vườn rào được là bao nhiêu mét vuông?`, ['200'],
  R`Gọi $x$ (m) là độ dài cạnh vuông góc với tường ($0<x<20$); cạnh song song với tường dài $40-2x$. Diện tích $S(x)=x(40-2x)=40x-2x^2$; $S'(x)=40-4x=0\Leftrightarrow x=10$, $S'$ đổi dấu từ dương sang âm tại $x=10$. Diện tích lớn nhất $S(10)=10\cdot20=200$ (m$^2$).`,
  { verify: N9(GOPT('x=>x*(40-2*x)', 0, 20, 200000, 'max')) }), 'VD', 'Bài toán tối ưu diện tích', 'Ứng dụng đạo hàm để giải bài toán thực tế; giá trị lớn nhất', ['MH', 'GQ']));
T1.push(L(sa(R`Tìm giá trị cực tiểu của hàm số $y=x^3-3x^2-9x+5$.`, ['-22'],
  R`$y'=3x^2-6x-9=3(x+1)(x-3)$; $y'$ đổi dấu từ âm sang dương khi đi qua $x=3$, nên hàm số đạt cực tiểu tại $x=3$. Giá trị cực tiểu $y(3)=27-27-27+5=-22$.`,
  { verify: '(x=>x**3-3*x*x-9*x+5)(3)' }), 'TH', 'Tìm giá trị cực trị của hàm số bậc ba', 'Cực trị của hàm số', ['GQ']));
T1.push(L(sa(R`Trong không gian $Oxyz$, cho ba điểm $A(2;1;-1)$, $B(0;3;1)$, $C(1;-2;4)$. Biết $D(a;b;c)$ là điểm sao cho tứ giác $ABCD$ là hình bình hành. Tính $a+b+c$.`, ['1'],
  R`$ABCD$ là hình bình hành $\Leftrightarrow\overrightarrow{AD}=\overrightarrow{BC}=(1;-5;3)$, nên $D=(2+1;1-5;-1+3)=(3;-4;2)$. Vậy $a+b+c=3-4+2=1$.`,
  { verify: `(()=>{${V}const A=[2,1,-1],B=[0,3,1],C=[1,-2,4],D=add(A,sub(C,B));return D[0]+D[1]+D[2]})()` }), 'TH', 'Tìm tọa độ đỉnh của hình bình hành', 'Hai vectơ bằng nhau; biểu thức tọa độ', ['GQ']));
T1.push(L(sa(R`Chọn hệ trục $Oxyz$ trong một phòng học (đơn vị: mét) sao cho mặt sàn là mặt phẳng $(Oxy)$. Một camera an ninh đặt tại điểm $C(0;0;3)$ và tâm mặt bàn giáo viên ở điểm $T(4;4;1)$. Tính khoảng cách từ camera đến tâm mặt bàn giáo viên (đơn vị: mét).`, ['6'],
  R`$\overrightarrow{CT}=(4;4;-2)$, nên $CT=\sqrt{4^2+4^2+(-2)^2}=\sqrt{36}=6$ (m).`,
  { verify: 'Math.sqrt(16+16+4)' }), 'TH', 'Tính khoảng cách giữa hai điểm trong không gian', 'Độ dài vectơ; khoảng cách giữa hai điểm', ['MH', 'GQ']));
{
  const u = [0, 2, 4, 6, 8], n = [4, 6, 6, 4];
  T1.push(L(sa(R`Thời gian tập đàn mỗi ngày của $20$ học viên được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: giờ; hàng dưới là số học viên tương ứng):` + bang(u, n) + R`Tính độ lệch chuẩn của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm).`, ['2,05', '2.05'],
    R`Giá trị đại diện các nhóm: $1;\ 3;\ 5;\ 7$. $\bar x=\dfrac{4\cdot1+6\cdot3+6\cdot5+4\cdot7}{20}=\dfrac{80}{20}=4$. $s^2=\dfrac{4\cdot9+6\cdot1+6\cdot1+4\cdot9}{20}=\dfrac{84}{20}=4{,}2$, nên $s=\sqrt{4{,}2}\approx2{,}05$ (giờ).`,
    { verify: r2(`${STAT}(${J(u)},${J(n)}).s`) }), 'TH', 'Tính độ lệch chuẩn của mẫu số liệu ghép nhóm', 'Phương sai và độ lệch chuẩn của mẫu số liệu ghép nhóm', ['GQ']));
}

// =====================================================================
// ĐỀ 5 — MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(L(mc(R`Cho hàm số $y=f(x)$ có đạo hàm $f'(x)=x^2(x-2)(x+3)$ với mọi $x\in\mathbb{R}$. Hàm số $y=f(x)$ đạt cực đại tại điểm`,
  '$x=-3$', ['$x=2$', '$x=0$', '$x=3$'], 0,
  R`$f'(x)=0\Leftrightarrow x=0$, $x=2$ hoặc $x=-3$. Vì $x^2\ge0$ nên dấu của $f'(x)$ là dấu của $(x-2)(x+3)$: dương trên $(-\infty;-3)$, âm trên $(-3;2)$ (trừ $x=0$), dương trên $(2;+\infty)$. Do đó hàm số đạt cực đại tại $x=-3$, cực tiểu tại $x=2$; tại $x=0$ đạo hàm không đổi dấu nên không phải điểm cực trị.`,
  { chk: ['(()=>{const d=x=>x*x*(x-2)*(x+3);for(const x of [-3,2,0,3])if(Math.abs(d(x))<1e-12&&d(x-0.01)>0&&d(x+0.01)<0)return x})()', -3] }), 'TH', 'Xác định điểm cực trị từ biểu thức đạo hàm', 'Cực trị của hàm số; xét dấu đạo hàm', ['TD', 'GQ']));
T2.push(L(mc(R`Có bao nhiêu số nguyên $m$ để hàm số $y=-x^3+mx^2-3x+1$ nghịch biến trên $\mathbb{R}$?`,
  '$7$', ['$5$', '$6$', '$9$'], 1,
  R`$y'=-3x^2+2mx-3$. Hàm số nghịch biến trên $\mathbb{R}\Leftrightarrow y'\le0$ với mọi $x\Leftrightarrow\Delta'=m^2-9\le0\Leftrightarrow-3\le m\le3$. Có $7$ số nguyên $m$. Phương án $5$ là bỏ hai giá trị $m=\pm3$ (khi đó $y'\le0$ và chỉ bằng $0$ tại một điểm, hàm số vẫn nghịch biến trên $\mathbb{R}$).`,
  { verify: '(()=>{let c=0;for(let m=-20;m<=20;m++)if(m*m-9<=0)c++;return c})()' }), 'TH', 'Tìm tham số để hàm bậc ba đơn điệu trên R', 'Tính đơn điệu của hàm số; dấu của tam thức bậc hai', ['TD', 'GQ']));
T2.push(L(mc(R`Tổng số đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y=\dfrac{2x+1}{\sqrt{x^2+1}}$ là`,
  '$2$', ['$1$', '$3$', '$0$'], 2,
  R`Mẫu $\sqrt{x^2+1}>0$ với mọi $x$ nên đồ thị không có tiệm cận đứng. $\lim\limits_{x\to+\infty}\dfrac{2x+1}{\sqrt{x^2+1}}=\lim\limits_{x\to+\infty}\dfrac{2+\frac1x}{\sqrt{1+\frac{1}{x^2}}}=2$ và $\lim\limits_{x\to-\infty}\dfrac{2x+1}{\sqrt{x^2+1}}=\lim\limits_{x\to-\infty}\dfrac{2+\frac1x}{-\sqrt{1+\frac{1}{x^2}}}=-2$. Đồ thị có hai tiệm cận ngang $y=2$ và $y=-2$. Phương án $1$ quên xét $x\to-\infty$ (khi đó $\sqrt{x^2}=-x$).`,
  { verify: '(()=>{const f=x=>(2*x+1)/Math.sqrt(x*x+1);return Math.round(f(1e9))!==Math.round(f(-1e9))?2:1})()' }), 'TH', 'Đếm số đường tiệm cận của đồ thị hàm số chứa căn', 'Đường tiệm cận ngang, tiệm cận đứng', ['TD', 'GQ']));
T2.push(L(mc(R`Giá trị nhỏ nhất của hàm số $y=\dfrac{x^2+3}{x-1}$ trên đoạn $[2;4]$ bằng`,
  '$6$', ['$7$', R`$\dfrac{19}{3}$`, '$-2$'], 3,
  R`$y'=\dfrac{2x(x-1)-(x^2+3)}{(x-1)^2}=\dfrac{x^2-2x-3}{(x-1)^2}$; trên $[2;4]$, $y'=0\Leftrightarrow x=3$. Ta có $y(2)=7$, $y(3)=6$, $y(4)=\dfrac{19}{3}$. Giá trị nhỏ nhất là $6$. Phương án $7$ là giá trị lớn nhất; phương án $-2$ là giá trị tại $x=-1\notin[2;4]$.`,
  { chk: [N9(GOPT('x=>(x*x+3)/(x-1)', 2, 4, 200000, 'min')), 6] }), 'TH', 'Tìm giá trị nhỏ nhất của hàm phân thức trên một đoạn', 'Giá trị lớn nhất, giá trị nhỏ nhất của hàm số', ['GQ']));
T2.push(L(mc(R`Cho hàm số $y=ax^3+bx^2+cx+d$ $(a,b,c,d\in\mathbb{R})$ có đồ thị như hình bên (đồ thị có hai điểm cực trị là $(0;2)$ và $(2;-2)$). Khẳng định nào sau đây đúng?`,
  R`$a>0$, $b<0$, $c=0$, $d>0$`, [R`$a>0$, $b>0$, $c=0$, $d>0$`, R`$a<0$, $b<0$, $c=0$, $d>0$`, R`$a>0$, $b<0$, $c>0$, $d>0$`], 1,
  R`Nhánh cuối của đồ thị đi lên nên $a>0$. Đồ thị cắt trục tung tại $(0;2)$ nên $d=2>0$. Hàm số đạt cực trị tại $x=0$ nên $y'(0)=c=0$. Hai điểm cực trị $x_1=0$, $x_2=2$ là nghiệm của $y'=3ax^2+2bx$, nên $x_1+x_2=-\dfrac{2b}{3a}=2>0$, suy ra $b<0$. (Thật vậy, $y=x^3-3x^2+2$.)`,
  { chk: ['(()=>{const a=1,b=-3,c=0,d=2,f=x=>a*x**3+b*x*x+c*x+d;return [f(0),f(2),a>0&&b<0&&c===0&&d>0].join()})()', '2,-2,true'], ...img('kha', 5) }),
  'TH', 'Xác định dấu các hệ số từ đồ thị hàm bậc ba', 'Khảo sát và vẽ đồ thị hàm số bậc ba', ['GT', 'TD']));
T2.push(L(mc(R`Cho hình lăng trụ tam giác $ABC.A'B'C'$ (hình bên). Đặt $\overrightarrow{AA'}=\vec a$, $\overrightarrow{AB}=\vec b$, $\overrightarrow{AC}=\vec c$. Vectơ $\overrightarrow{B'C}$ bằng`,
  R`$\vec c-\vec a-\vec b$`, [R`$\vec a+\vec b-\vec c$`, R`$\vec c+\vec a-\vec b$`, R`$\vec b-\vec c-\vec a$`], 0,
  R`$\overrightarrow{B'C}=\overrightarrow{AC}-\overrightarrow{AB'}=\overrightarrow{AC}-\left(\overrightarrow{AB}+\overrightarrow{BB'}\right)=\vec c-\vec b-\vec a$ (vì $\overrightarrow{BB'}=\overrightarrow{AA'}=\vec a$). Phương án $\vec a+\vec b-\vec c$ là vectơ $\overrightarrow{CB'}$ (ngược hướng).`,
  { chk: [`(()=>{${V}const A=[0,0,0],B=[3,0,0],C=[1,2,0],a=[0.5,0.5,3],B1=add(B,a);return eq(sub(C,B1),sub(sub(sub(C,A),a),sub(B,A)))?1:0})()`, 1], ...img('kha', 6) }),
  'TH', 'Biểu diễn một vectơ theo ba vectơ không đồng phẳng', 'Phép cộng, trừ vectơ trong không gian; hình lăng trụ', ['TD', 'GT']));
T2.push(L(mc(R`Trong không gian $Oxyz$, cho hai vectơ $\vec a=(1;-2;2)$ và $\vec b=(3;0;-4)$. Giá trị của $\cos(\vec a,\vec b)$ bằng`,
  R`$-\dfrac13$`, [R`$\dfrac13$`, R`$-\dfrac1{15}$`, R`$-\dfrac53$`], 2,
  R`$\vec a\cdot\vec b=3+0-8=-5$; $|\vec a|=3$, $|\vec b|=5$. $\cos(\vec a,\vec b)=\dfrac{-5}{3\cdot5}=-\dfrac13$. Phương án $-\dfrac53$ quên chia cho $|\vec b|$; phương án $\dfrac13$ sai dấu tích vô hướng.`,
  { chk: ['(3+0-8)/(3*5)', -1 / 3] }), 'TH', 'Tính côsin góc giữa hai vectơ', 'Tích vô hướng; góc giữa hai vectơ trong không gian', ['GQ']));
T2.push(L(mc(R`Trong không gian $Oxyz$, cho hai điểm $A(1;2;-1)$ và $B(3;0;1)$. Điểm $M$ thuộc mặt phẳng $(Oxy)$ sao cho ba điểm $A$, $B$, $M$ thẳng hàng có tọa độ là`,
  '$(2;1;0)$', ['$(5;-2;0)$', '$(0;3;0)$', '$(1;2;0)$'], 3,
  R`$M(x;y;0)$; $A$, $B$, $M$ thẳng hàng $\Leftrightarrow\overrightarrow{AM}=t\overrightarrow{AB}$, với $\overrightarrow{AB}=(2;-2;2)$, $\overrightarrow{AM}=(x-1;y-2;1)$. Từ cao độ: $1=2t\Rightarrow t=\dfrac12$, suy ra $x=2$, $y=1$. Vậy $M(2;1;0)$ (chính là trung điểm của $AB$).`,
  { chk: [`(()=>{${V}const A=[1,2,-1],B=[3,0,1],t=(0-A[2])/(B[2]-A[2]),M=add(A,mul(t,sub(B,A)));return M.join()})()`, '2,1,0'] }), 'TH', 'Tìm điểm thẳng hàng với hai điểm cho trước', 'Hai vectơ cùng phương; tọa độ điểm', ['GQ', 'TD']));
T2.push(L(mc(R`Trong không gian $Oxyz$, cho hình hộp $ABCD.A'B'C'D'$ có $A(1;0;1)$, $B(2;1;2)$, $D(1;-1;1)$ và $C'(4;5;-5)$. Tọa độ của đỉnh $A'$ là`,
  '$(3;5;-6)$', ['$(5;6;-4)$', '$(2;5;-7)$', '$(3;4;-6)$'], 2,
  R`$ABCD$ là hình bình hành nên $\overrightarrow{AC}=\overrightarrow{AB}+\overrightarrow{AD}=(1;1;1)+(0;-1;0)=(1;0;1)$, suy ra $C(2;0;2)$. $ACC'A'$ là hình bình hành nên $\overrightarrow{AA'}=\overrightarrow{CC'}=(2;5;-7)$, do đó $A'(3;5;-6)$. Phương án $(2;5;-7)$ là tọa độ của $\overrightarrow{CC'}$.`,
  { chk: [`(()=>{${V}const A=[1,0,1],B=[2,1,2],D=[1,-1,1],C1=[4,5,-5],C=add(B,sub(D,A));return add(A,sub(C1,C)).join()})()`, '3,5,-6'] }), 'VD', 'Tìm tọa độ đỉnh của hình hộp', 'Hai vectơ bằng nhau; biểu thức tọa độ các phép toán vectơ', ['GQ', 'TD']));
{
  const u = [20, 25, 30, 35, 40, 45], n = [3, 9, 15, 8, 5];
  T2.push(L(mc(R`Thời gian sử dụng liên tục của $40$ viên pin sạc (từ lúc sạc đầy đến khi hết pin) được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: giờ; hàng dưới là số viên pin tương ứng):` + bang(u, n) + R`Khoảng tứ phân vị của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm) là`,
    R`$7{,}99$`, [R`$6{,}99$`, R`$8{,}99$`, '$25$'], 0,
    R`Tần số tích lũy: $3;\ 12;\ 27;\ 35;\ 40$. $\dfrac n4=10$, $Q_1$ thuộc nhóm $[25;30)$: $Q_1=25+\dfrac{10-3}{9}\cdot5\approx28{,}889$. $\dfrac{3n}{4}=30$, $Q_3$ thuộc nhóm $[35;40)$: $Q_3=35+\dfrac{30-27}{8}\cdot5=36{,}875$. $\Delta_Q=Q_3-Q_1\approx7{,}99$ (giờ). Phương án $25$ là khoảng biến thiên.`,
    { verify: r2(`${QUART}(${J(u)},${J(n)},0.75)-${QUART}(${J(u)},${J(n)},0.25)`) }), 'TH', 'Tính khoảng tứ phân vị của mẫu số liệu ghép nhóm', 'Khoảng tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}
{
  const u = [0, 10, 20, 30, 40], n = [2, 5, 8, 5];
  T2.push(L(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng):` + bang(u, n) + R`Độ lệch chuẩn của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm) là`,
    R`$9{,}27$`, ['$86$', R`$8{,}6$`, R`$4{,}3$`], 1,
    R`Giá trị đại diện các nhóm: $5;\ 15;\ 25;\ 35$. $\bar x=\dfrac{2\cdot5+5\cdot15+8\cdot25+5\cdot35}{20}=\dfrac{460}{20}=23$. $s^2=\dfrac{2\cdot5^2+5\cdot15^2+8\cdot25^2+5\cdot35^2}{20}-23^2=615-529=86$, nên $s=\sqrt{86}\approx9{,}27$. Phương án $86$ là phương sai.`,
    { verify: r2(`${STAT}(${J(u)},${J(n)}).s`) }), 'TH', 'Tính độ lệch chuẩn của mẫu số liệu ghép nhóm', 'Phương sai và độ lệch chuẩn của mẫu số liệu ghép nhóm', ['GQ']));
}
T2.push(L(mc(R`Một mẫu số liệu ghép nhóm có tứ phân vị thứ nhất $Q_1=12$ và tứ phân vị thứ ba $Q_3=20$. Giá trị nào sau đây là giá trị ngoại lệ của mẫu số liệu?`,
  '$33$', ['$30$', '$2$', '$25$'], 3,
  R`$\Delta_Q=20-12=8$. Giá trị ngoại lệ là giá trị lớn hơn $Q_3+1{,}5\Delta_Q=32$ hoặc nhỏ hơn $Q_1-1{,}5\Delta_Q=0$. Trong các phương án chỉ có $33>32$. Các giá trị $30$, $25$, $2$ đều nằm trong đoạn $[0;32]$.`,
  { verify: '[30,2,25,33].find(x=>x>20+1.5*8||x<12-1.5*8)' }), 'TH', 'Nhận biết giá trị ngoại lệ', 'Khoảng tứ phân vị và giá trị ngoại lệ', ['TD', 'GQ']));

T2.push(L(tf(R`Cho hàm số $y=\dfrac{x^2-x+4}{x-1}$.`,
  [R`Đồ thị hàm số có tiệm cận đứng là đường thẳng $x=1$.`, R`Đồ thị hàm số có tiệm cận xiên là đường thẳng $y=x$.`, R`Hàm số đạt cực tiểu tại $x=-1$.`, R`Khoảng cách giữa hai điểm cực trị của đồ thị hàm số bằng $4\sqrt5$.`],
  [true, true, false, true],
  R`$y=x+\dfrac{4}{x-1}$. a) Đúng: $\lim\limits_{x\to1^+}y=+\infty$. b) Đúng: $\lim\limits_{x\to\pm\infty}\left(y-x\right)=\lim\limits_{x\to\pm\infty}\dfrac{4}{x-1}=0$. c) Sai: $y'=1-\dfrac{4}{(x-1)^2}=\dfrac{(x+1)(x-3)}{(x-1)^2}$; $y'$ đổi dấu từ dương sang âm tại $x=-1$ nên đó là điểm cực đại (cực tiểu tại $x=3$). d) Đúng: hai điểm cực trị là $(-1;-3)$ và $(3;5)$, khoảng cách bằng $\sqrt{4^2+8^2}=\sqrt{80}=4\sqrt5$.`,
  { verify: `(()=>{const f=x=>(x*x-x+4)/(x-1),d=x=>1-4/(x-1)**2;return [f(1+1e-9)>1e8, Math.abs(f(1e7)-1e7)<1e-5, d(-1.01)<0&&d(-0.99)>0, Math.abs(Math.hypot(3-(-1),f(3)-f(-1))-4*Math.sqrt(5))<1e-9]})()` }),
  'VD', 'Khảo sát hàm phân thức bậc hai trên bậc nhất', 'Tiệm cận xiên; cực trị của hàm số y = (ax² + bx + c)/(mx + n)', ['GQ', 'TD']));
T2.push(L(tf(R`Dân số của một thị trấn sau $t$ năm kể từ năm $2026$ được ước tính bởi $N(t)=\dfrac{26t+100}{t+5}$ (nghìn người), với $t\ge0$.`,
  [R`Năm $2026$, thị trấn có $20$ nghìn người.`, R`Hàm số $N(t)$ đồng biến trên $[0;+\infty)$.`, R`Theo mô hình này, có thời điểm dân số của thị trấn vượt quá $26$ nghìn người.`, R`Tốc độ tăng dân số $N'(t)$ tại thời điểm $t=5$ là $0{,}5$ nghìn người/năm.`],
  [true, true, false, false],
  R`a) Đúng: $N(0)=\dfrac{100}{5}=20$ (nghìn người). b) Đúng: $N'(t)=\dfrac{26\cdot5-100}{(t+5)^2}=\dfrac{30}{(t+5)^2}>0$. c) Sai: $N(t)=26-\dfrac{30}{t+5}<26$ với mọi $t\ge0$ (đồ thị có tiệm cận ngang $y=26$, dân số tăng dần nhưng không vượt quá $26$ nghìn người). d) Sai: $N'(5)=\dfrac{30}{100}=0{,}3$ (nghìn người/năm).`,
  { verify: `(()=>{const N=t=>(26*t+100)/(t+5),d=t=>30/(t+5)**2;let up=true;for(let t=0;t<100;t+=0.5)if(N(t+0.5)<=N(t))up=false;let over=false;for(let t=0;t<1e6;t*=1.5,t+=1)if(N(t)>26)over=true;return [N(0)===20, up, over, Math.abs(d(5)-0.5)<1e-9||Math.abs((N(5+1e-6)-N(5-1e-6))/2e-6-0.5)<1e-6]})()` }),
  'VD', 'Ứng dụng đạo hàm và tiệm cận vào mô hình dân số', 'Tính đơn điệu; đường tiệm cận ngang; ý nghĩa của đạo hàm', ['MH', 'TD']));
T2.push(L(tf(R`Trong không gian $Oxyz$, cho tam giác $ABC$ với $A(1;0;1)$, $B(2;2;-1)$, $C(3;-1;3)$.`,
  [R`$AB=3$.`, R`Tam giác $ABC$ là tam giác đều.`, R`Góc $\widehat{BAC}$ là góc nhọn.`, R`Điểm $M$ thuộc trục $Oy$ sao cho $MA=MB$ là $M\left(0;\dfrac74;0\right)$.`],
  [true, false, false, true],
  R`a) Đúng: $\overrightarrow{AB}=(1;2;-2)$, $AB=3$. b) Sai: $\overrightarrow{AC}=(2;-1;2)$, $AC=3$; $\overrightarrow{BC}=(1;-3;4)$, $BC=\sqrt{26}\neq3$ (tam giác chỉ cân tại $A$). c) Sai: $\overrightarrow{AB}\cdot\overrightarrow{AC}=2-2-4=-4<0$ nên $\cos\widehat{BAC}<0$, góc $\widehat{BAC}$ tù. d) Đúng: với $M(0;y;0)$: $MA^2=1+y^2+1$, $MB^2=4+(y-2)^2+1$; $MA=MB\Leftrightarrow y^2+2=y^2-4y+9\Leftrightarrow y=\dfrac74$.`,
  { verify: `(()=>{${V}const A=[1,0,1],B=[2,2,-1],C=[3,-1,3],M=[0,7/4,0];return [near(len(sub(B,A)),3), near(len(sub(B,A)),len(sub(C,B)))&&near(len(sub(C,A)),len(sub(C,B))), dot(sub(B,A),sub(C,A))>0, near(len(sub(A,M)),len(sub(B,M)))]})()` }),
  'VD', 'Xét tính chất tam giác bằng tọa độ trong không gian', 'Độ dài vectơ; tích vô hướng; tọa độ điểm', ['GQ', 'TD']));
{
  const u = [5, 10, 15, 20, 25, 30], n = [6, 12, 18, 10, 4];
  T2.push(L(tf(R`Doanh thu trong một tháng của $50$ cửa hàng tiện lợi được cho trong bảng sau (hàng trên là các nhóm doanh thu, đơn vị: triệu đồng; hàng dưới là số cửa hàng tương ứng):` + bang(u, n),
    [R`Khoảng biến thiên của mẫu số liệu là $20$ triệu đồng.`, R`Doanh thu trung bình của $50$ cửa hàng là $16{,}9$ triệu đồng.`, R`Độ lệch chuẩn của mẫu số liệu xấp xỉ bằng $5{,}8$ triệu đồng (làm tròn đến hàng phần mười).`, R`Khoảng tứ phân vị của mẫu số liệu xấp xỉ bằng $8{,}04$ triệu đồng (làm tròn đến hàng phần trăm).`],
    [false, true, false, true],
    R`Giá trị đại diện các nhóm: $7{,}5;\ 12{,}5;\ 17{,}5;\ 22{,}5;\ 27{,}5$; tần số tích lũy: $6;\ 18;\ 36;\ 46;\ 50$. a) Sai: $R=30-5=25$. b) Đúng: $\bar x=\dfrac{6\cdot7{,}5+12\cdot12{,}5+18\cdot17{,}5+10\cdot22{,}5+4\cdot27{,}5}{50}=\dfrac{845}{50}=16{,}9$. c) Sai: $s^2=\dfrac{15\,812{,}5}{50}-16{,}9^2=316{,}25-285{,}61=30{,}64$, $s\approx5{,}5$. d) Đúng: $Q_1=10+\dfrac{12{,}5-6}{12}\cdot5\approx12{,}708$; $Q_3=20+\dfrac{37{,}5-36}{10}\cdot5=20{,}75$; $\Delta_Q\approx8{,}04$.`,
    { verify: `(()=>{const st=${STAT}(${J(u)},${J(n)}),q=p=>${QUART}(${J(u)},${J(n)},p);return [30-5===20, Math.abs(st.m-16.9)<1e-9, Math.round(st.s*10)/10===5.8, Math.round((q(0.75)-q(0.25))*100)/100===8.04]})()` }),
    'VD', 'Tính và so sánh các số đặc trưng đo mức độ phân tán', 'Khoảng biến thiên, số trung bình, độ lệch chuẩn, khoảng tứ phân vị', ['GQ', 'GT']));
}

T2.push(L(sa(R`Có bao nhiêu giá trị nguyên của tham số $m$ thuộc đoạn $[-10;10]$ để hàm số $y=\dfrac{x+m}{x+2}$ đồng biến trên từng khoảng xác định của nó?`, ['12'],
  R`$y'=\dfrac{2-m}{(x+2)^2}$. Hàm số đồng biến trên từng khoảng xác định $\Leftrightarrow2-m>0\Leftrightarrow m<2$ (khi $m=2$ hàm số là hằng số trên mỗi khoảng). Các số nguyên $m\in[-10;1]$: có $12$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=-10;m<=10;m++)if(2-m>0)c++;return c})()' }), 'VD', 'Tìm tham số để hàm phân thức đồng biến', 'Tính đơn điệu của hàm số y = (ax + b)/(cx + d)', ['TD', 'GQ']));
T2.push(L(sa(R`Một nhà máy cần sản xuất lon nước hình trụ có nắp, thể tích $1$ lít ($1000$ cm$^3$). Để tốn ít vật liệu nhất (diện tích toàn phần nhỏ nhất) thì bán kính đáy của lon bằng bao nhiêu xăng-ti-mét (làm tròn đến hàng phần mười)?`, ['5,4', '5.4'],
  R`Gọi bán kính đáy là $r$ (cm), chiều cao $h=\dfrac{1000}{\pi r^2}$. Diện tích toàn phần $S(r)=2\pi r^2+2\pi rh=2\pi r^2+\dfrac{2000}{r}$, $r>0$. $S'(r)=4\pi r-\dfrac{2000}{r^2}=0\Leftrightarrow r^3=\dfrac{500}{\pi}\Leftrightarrow r=\sqrt[3]{\dfrac{500}{\pi}}\approx5{,}42$; $S'$ đổi dấu từ âm sang dương tại đó. Vậy $r\approx5{,}4$ cm.`,
  { verify: r1('(()=>{let b=1;for(let i=1;i<=200000;i++){const r=i/10000;if(2*Math.PI*r*r+2000/r<2*Math.PI*b*b+2000/b)b=r}return b})()') }), 'VD', 'Bài toán tối ưu vật liệu hình trụ', 'Ứng dụng đạo hàm để giải bài toán thực tế; giá trị nhỏ nhất', ['MH', 'GQ', 'CC']));
T2.push(L(sa(R`Tìm số thực $m$ để giá trị lớn nhất của hàm số $y=x^3-3x+m$ trên đoạn $[0;2]$ bằng $5$.`, ['3'],
  R`$y'=3x^2-3=0\Leftrightarrow x=1$ (trên $[0;2]$). $y(0)=m$, $y(1)=m-2$, $y(2)=m+2$. Giá trị lớn nhất trên $[0;2]$ là $m+2=5\Leftrightarrow m=3$.`,
  { verify: `(()=>{for(let m=-20;m<=20;m++){if(Math.abs(${GOPT('x=>x**3-3*x', 0, 2, 2000, 'max')}+m-5)<1e-9)return m}})()` }), 'TH', 'Tìm tham số từ giá trị lớn nhất', 'Giá trị lớn nhất của hàm số trên một đoạn', ['GQ', 'TD']));
T2.push(L(sa(R`Ba lực $\vec F_1$, $\vec F_2$, $\vec F_3$ cùng tác động vào một vật. Trong hệ trục $Oxyz$, $\vec F_1=(2;1;3)$, $\vec F_2=(-1;2;0)$, $\vec F_3=(1;-1;1)$ (đơn vị: N). Tính độ lớn của hợp lực $\vec F=\vec F_1+\vec F_2+\vec F_3$ (đơn vị: N, làm tròn đến hàng phần mười).`, ['4,9', '4.9'],
  R`$\vec F=(2-1+1;\ 1+2-1;\ 3+0+1)=(2;2;4)$, nên $|\vec F|=\sqrt{4+4+16}=\sqrt{24}\approx4{,}9$ (N).`,
  { verify: r1('Math.sqrt(4+4+16)') }), 'VD', 'Ứng dụng vectơ trong vật lí', 'Tổng các vectơ; độ dài vectơ', ['MH', 'GQ']));
T2.push(L(sa(R`Trong không gian $Oxyz$, cho hai điểm $A(2;-1;3)$ và $B(4;3;-1)$. Điểm $M$ thay đổi trên trục $Oy$. Tìm giá trị nhỏ nhất của $MA^2+MB^2$.`, ['38'],
  R`Với $M(0;y;0)$: $MA^2+MB^2=\left[4+(y+1)^2+9\right]+\left[16+(y-3)^2+1\right]=2y^2-4y+40=2(y-1)^2+38\ge38$. Giá trị nhỏ nhất là $38$, đạt khi $M(0;1;0)$ (hình chiếu của trung điểm $I(3;1;1)$ của $AB$ trên trục $Oy$).`,
  { verify: N9(`(()=>{let m=1e9;for(let i=-40000;i<=40000;i++){const y=i/1000;m=Math.min(m,4+(y+1)**2+9+16+(y-3)**2+1)}return m})()`) }), 'VD', 'Tìm giá trị nhỏ nhất của biểu thức tọa độ', 'Khoảng cách giữa hai điểm; tọa độ điểm trên trục', ['GQ', 'TD']));
{
  const u = [0, 5, 10, 15, 20, 25], n = [5, 8, 14, 9, 4];
  T2.push(L(sa(R`Thời gian đi từ nhà đến nơi làm việc của $40$ nhân viên được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: phút; hàng dưới là số nhân viên tương ứng):` + bang(u, n) + R`Một giá trị được coi là ngoại lệ nếu lớn hơn $Q_3+1{,}5\Delta_Q$. Tính ngưỡng $Q_3+1{,}5\Delta_Q$ (đơn vị: phút, làm tròn đến hàng phần trăm).`, ['29,48', '29.48'],
    R`Tần số tích lũy: $5;\ 13;\ 27;\ 36;\ 40$. $Q_1=5+\dfrac{10-5}{8}\cdot5=8{,}125$; $Q_3=15+\dfrac{30-27}{9}\cdot5\approx16{,}667$. $\Delta_Q\approx8{,}542$. Ngưỡng $Q_3+1{,}5\Delta_Q\approx16{,}667+12{,}813\approx29{,}48$ (phút).`,
    { verify: r2(`(()=>{const q=p=>${QUART}(${J(u)},${J(n)},p);return q(0.75)+1.5*(q(0.75)-q(0.25))})()`) }), 'VD', 'Xác định ngưỡng giá trị ngoại lệ', 'Khoảng tứ phân vị và giá trị ngoại lệ', ['GQ', 'TD']));
}

// =====================================================================
// ĐỀ 6 — MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(L(mc(R`Có bao nhiêu số nguyên $m\in(-10;10)$ để đồ thị hàm số $y=x^3-3x^2+(m+1)x$ có hai điểm cực trị nằm về hai phía của trục tung?`,
  '$8$', ['$9$', '$10$', '$7$'], 2,
  R`$y'=3x^2-6x+m+1$. Hai điểm cực trị nằm về hai phía trục tung khi $y'=0$ có hai nghiệm trái dấu $\Leftrightarrow3(m+1)<0\Leftrightarrow m<-1$. Các số nguyên $m\in(-10;-1)$ là $-9;-8;\dots;-2$: có $8$ giá trị. Phương án $9$ tính thêm $m=-1$ (khi đó một điểm cực trị nằm trên trục tung).`,
  { verify: '(()=>{let c=0;for(let m=-9;m<=9;m++){const a=3,b=-6,cc=m+1;if(b*b-4*a*cc>0&&cc/a<0)c++}return c})()' }), 'VD', 'Tìm tham số để hàm bậc ba có cực trị thỏa điều kiện', 'Cực trị của hàm số bậc ba; định lí Viète', ['TD', 'GQ']));
T3.push(L(mc(R`Có bao nhiêu số nguyên $m\in[-5;5]$ để đồ thị hàm số $y=\dfrac{x+1}{x^2-2x+m}$ có đúng hai đường tiệm cận?`,
  '$2$', ['$1$', '$5$', '$6$'], 0,
  R`Đồ thị luôn có tiệm cận ngang $y=0$. Cần đúng một tiệm cận đứng. Nếu $m>1$: mẫu vô nghiệm, không có tiệm cận đứng. Nếu $m=1$: mẫu có nghiệm kép $x=1$, có một tiệm cận đứng $x=1$ (thỏa mãn). Nếu $m<1$: mẫu có hai nghiệm phân biệt; để chỉ có một tiệm cận đứng thì một nghiệm phải là $x=-1$ (bị triệt tiêu với tử): $1+2+m=0\Leftrightarrow m=-3$, khi đó $y=\dfrac{1}{x-3}$ (với $x\neq-1$), tiệm cận đứng duy nhất $x=3$ (thỏa mãn). Vậy $m\in\{-3;1\}$: có $2$ giá trị.`,
  { verify: `(()=>{let c=0;for(let m=-5;m<=5;m++){const D=4-4*m;let r=[];if(D>1e-12)r=[(2-Math.sqrt(D))/2,(2+Math.sqrt(D))/2];else if(Math.abs(D)<1e-12)r=[1];const tcd=r.filter(x=>Math.abs(x+1)>1e-9).length;if(tcd+1===2)c++}return c})()` }), 'VDC', 'Tìm tham số để đồ thị có số tiệm cận cho trước', 'Đường tiệm cận đứng, tiệm cận ngang của đồ thị hàm số', ['TD', 'GQ']));
T3.push(L(mc(R`Một bức rào cao $8$ m chạy song song với một bức tường và cách tường $1$ m. Người ta đặt một chiếc thang từ mặt đất (phía ngoài bức rào), tựa vào tường và chạm vào mép trên của bức rào. Chiều dài nhỏ nhất của chiếc thang là`,
  R`$5\sqrt5$ m`, ['$9$ m', R`$\sqrt{130}$ m`, '$10$ m'], 1,
  R`Gọi $x$ (m) là khoảng cách từ chân thang đến chân rào ($x>0$). Theo định lí Thalès, thang chạm tường ở độ cao $\dfrac{8(x+1)}{x}$. Chiều dài thang $L$ thỏa mãn $L^2=f(x)=(x+1)^2\left(1+\dfrac{64}{x^2}\right)$. $f'(x)=2(x+1)\left(1+\dfrac{64}{x^2}\right)-\dfrac{128(x+1)^2}{x^3}=\dfrac{2(x+1)\left(x^3-64\right)}{x^3}$, đổi dấu từ âm sang dương tại $x=4$. Do đó $L_{\min}^2=f(4)=25\cdot5=125$, $L_{\min}=5\sqrt5\approx11{,}18$ m. Phương án $9$ là $x+1+8$ (cộng nhầm hai cạnh góc vuông).`,
  { chk: [N9(`Math.sqrt(${GOPT('x=>(x+1)**2*(1+64/(x*x))', 0.5, 20, 390000, 'min')})`) + '-Math.round(5*Math.sqrt(5)*1e9)/1e9', 0] }), 'VDC', 'Bài toán tối ưu độ dài trong thực tế', 'Ứng dụng đạo hàm để giải bài toán thực tế; giá trị nhỏ nhất', ['MH', 'GQ']));
T3.push(L(mc(R`Cho hàm số $y=f(x)$ có bảng xét dấu đạo hàm như sau:` + R`$$\begin{array}{c|ccccccc} x & -\infty & & -1 & & 3 & & +\infty \\\hline f'(x) & & - & 0 & + & 0 & - & \end{array}$$` + R`Hàm số $y=f(2-x)$ đồng biến trên khoảng nào dưới đây?`,
  R`$(3;+\infty)$`, [R`$(-1;3)$`, R`$(-3;1)$`, R`$(1;5)$`], 3,
  R`Đặt $g(x)=f(2-x)$, $g'(x)=-f'(2-x)$. $g'(x)>0\Leftrightarrow f'(2-x)<0\Leftrightarrow2-x<-1$ hoặc $2-x>3\Leftrightarrow x>3$ hoặc $x<-1$. Vậy $g$ đồng biến trên $(-\infty;-1)$ và $(3;+\infty)$. Phương án $(-1;3)$ quên dấu trừ của đạo hàm hàm hợp.`,
  { chk: ['(()=>{const fp=t=>-(t+1)*(t-3),g=x=>-fp(2-x),ok=(a,b)=>{for(let i=1;i<1000;i++){const x=a+(b-a)*i/1000;if(g(x)<=0)return false}return true};return [ok(3,50),ok(-1,3),ok(-3,1),ok(1,5)].join()})()', 'true,false,false,false'] }),
  'VD', 'Xét tính đơn điệu của hàm hợp từ bảng xét dấu', 'Tính đơn điệu của hàm số; đạo hàm của hàm hợp', ['TD', 'GT']));
T3.push(L(mc(R`Cho hàm số $y=\dfrac{ax+b}{cx+d}$ $(c\neq0)$ có đồ thị như hình bên (tiệm cận đứng $x=-1$, tiệm cận ngang $y=2$, đồ thị cắt trục tung tại $(0;-4)$). Khẳng định nào sau đây đúng?`,
  R`$ac>0$ và $bd<0$`, [R`$ac<0$ và $bd<0$`, R`$ac>0$ và $bd>0$`, R`$ab>0$ và $cd>0$`], 0,
  R`Tiệm cận ngang $y=\dfrac ac=2>0$ nên $ac>0$. Tiệm cận đứng $x=-\dfrac dc=-1$ nên $\dfrac dc=1>0$, tức $cd>0$. Đồ thị cắt trục tung tại $\left(0;\dfrac bd\right)=(0;-4)$ nên $\dfrac bd<0$, tức $bd<0$. Từ $ac>0$, $cd>0$, $bd<0$ suy ra $ab<0$ nên phương án cuối sai. (Chẳng hạn $y=\dfrac{2x-4}{x+1}$.)`,
  { chk: ['(()=>{const a=2,b=-4,c=1,d=1;return [a*c>0&&b*d<0, a*c<0&&b*d<0, a*c>0&&b*d>0, a*b>0&&c*d>0].join()})()', 'true,false,false,false'], ...img('gioi', 5) }),
  'VD', 'Xác định dấu các hệ số từ đồ thị hàm phân thức', 'Khảo sát và vẽ đồ thị hàm số y = (ax + b)/(cx + d)', ['GT', 'TD']));
T3.push(L(mc(R`Cho hình lập phương $ABCD.A'B'C'D'$ có cạnh bằng $a$ (hình bên). Tích vô hướng $\overrightarrow{AC'}\cdot\overrightarrow{BD}$ bằng`,
  '$0$', [R`$a^2$`, R`$-a^2$`, R`$a^2\sqrt2$`], 1,
  R`$\overrightarrow{AC'}=\overrightarrow{AB}+\overrightarrow{AD}+\overrightarrow{AA'}$, $\overrightarrow{BD}=\overrightarrow{AD}-\overrightarrow{AB}$. Vì $\overrightarrow{AB}$, $\overrightarrow{AD}$, $\overrightarrow{AA'}$ đôi một vuông góc và cùng độ dài $a$: $\overrightarrow{AC'}\cdot\overrightarrow{BD}=AD^2-AB^2+\overrightarrow{AA'}\cdot\overrightarrow{AD}-\overrightarrow{AA'}\cdot\overrightarrow{AB}=a^2-a^2+0-0=0$. Vậy $AC'\perp BD$.`,
  { chk: [`(()=>{${V}const A=[0,0,0],B=[1,0,0],D=[0,1,0],C1=[1,1,1];return dot(sub(C1,A),sub(D,B))})()`, 0], ...img('gioi', 6) }),
  'VD', 'Tính tích vô hướng của hai vectơ trong hình lập phương', 'Tích vô hướng của hai vectơ trong không gian', ['TD', 'GQ']));
T3.push(L(mc(R`Trong không gian $Oxyz$, cho ba điểm $A(2;1;3)$, $B(1;0;1)$, $C(3;4;1)$. Gọi $H$ là chân đường cao kẻ từ $A$ của tam giác $ABC$. Tọa độ của điểm $H$ là`,
  R`$\left(\dfrac85;\dfrac65;1\right)$`, ['$(2;2;1)$', '$(1;0;1)$', R`$\left(\dfrac95;\dfrac85;1\right)$`], 2,
  R`$H\in BC$ nên $\overrightarrow{BH}=t\overrightarrow{BC}=t(2;4;0)$, $H(1+2t;4t;1)$. $\overrightarrow{AH}=(2t-1;4t-1;-2)$. $AH\perp BC\Leftrightarrow2(2t-1)+4(4t-1)+0=0\Leftrightarrow20t=6\Leftrightarrow t=\dfrac{3}{10}$. Vậy $H\left(\dfrac85;\dfrac65;1\right)$. Phương án $(2;2;1)$ là trung điểm của $BC$.`,
  { chk: [`(()=>{${V}const A=[2,1,3],B=[1,0,1],C=[3,4,1],u=sub(C,B),t=dot(sub(A,B),u)/dot(u,u),Hh=add(B,mul(t,u));return Hh.map(x=>Math.round(x*1e9)/1e9).join()})()`, '1.6,1.2,1'] }), 'VD', 'Tìm chân đường cao của tam giác bằng tọa độ', 'Tích vô hướng và điều kiện vuông góc; hai vectơ cùng phương', ['GQ', 'TD']));
T3.push(L(mc(R`Trong không gian $Oxyz$, cho ba điểm $A(1;1;1)$, $B(2;0;3)$, $C(0;m;2)$. Giá trị của $m$ để tam giác $ABC$ vuông tại $A$ là`,
  '$m=2$', ['$m=-2$', '$m=0$', '$m=1$'], 3,
  R`$\overrightarrow{AB}=(1;-1;2)$, $\overrightarrow{AC}=(-1;m-1;1)$. Tam giác vuông tại $A\Leftrightarrow\overrightarrow{AB}\cdot\overrightarrow{AC}=0\Leftrightarrow-1-(m-1)+2=0\Leftrightarrow m=2$. Khi đó $A$, $B$, $C$ không thẳng hàng nên tạo thành tam giác.`,
  { chk: ['(()=>{for(let m=-10;m<=10;m++)if(-1-(m-1)+2===0)return m})()', 2] }), 'VD', 'Tìm tham số để tam giác vuông', 'Tích vô hướng; điều kiện vuông góc của hai vectơ', ['GQ']));
{
  const u = [0, 10, 20, 30];
  T3.push(L(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $a$ là số nguyên dương):` + R`$$\begin{array}{|c|c|c|}\hline [0;10) & [10;20) & [20;30) \\\hline a & 10 & a \\\hline\end{array}$$` + R`Biết phương sai của mẫu số liệu bằng $50$. Giá trị của $a$ là`,
    '$5$', ['$10$', '$4$', '$6$'], 0,
    R`Giá trị đại diện các nhóm: $5;\ 15;\ 25$. Do tính đối xứng, $\bar x=\dfrac{5a+150+25a}{2a+10}=15$. Phương sai $s^2=\dfrac{a(5-15)^2+10\cdot0+a(25-15)^2}{2a+10}=\dfrac{200a}{2a+10}=50\Leftrightarrow200a=100a+500\Leftrightarrow a=5$.`,
    { verify: `(()=>{for(let a=1;a<=100;a++)if(Math.abs(${STAT}(${J(u)},[a,10,a]).v-50)<1e-9)return a})()` }), 'VD', 'Tìm tần số chưa biết từ phương sai', 'Phương sai của mẫu số liệu ghép nhóm', ['TD', 'GQ']));
}
{
  const u = [0, 10, 20, 30, 40, 50];
  T3.push(L(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $x$ là số nguyên dương):` + R`$$\begin{array}{|c|c|c|c|c|}\hline [0;10) & [10;20) & [20;30) & [30;40) & [40;50) \\\hline 4 & x & 12 & 8 & 6 \\\hline\end{array}$$` + R`Biết tứ phân vị thứ nhất của mẫu số liệu là $Q_1=15$. Giá trị của $x$ là`,
    '$14$', ['$10$', '$12$', '$16$'], 1,
    R`Cỡ mẫu $n=30+x$. Vì $Q_1=15\in[10;20)$ nên $Q_1=10+\dfrac{\frac n4-4}{x}\cdot10=15\Leftrightarrow\dfrac n4-4=\dfrac x2\Leftrightarrow\dfrac{30+x}{4}-4=\dfrac x2\Leftrightarrow30+x-16=2x\Leftrightarrow x=14$. Kiểm tra: $n=44$, $\dfrac n4=11$ nằm giữa $4$ và $4+14=18$, nên $Q_1$ đúng là thuộc nhóm $[10;20)$.`,
    { verify: `(()=>{for(let x=1;x<=100;x++)if(Math.abs(${QUART}(${J(u)},[4,x,12,8,6],0.25)-15)<1e-9)return x})()` }), 'VD', 'Tìm tần số chưa biết từ tứ phân vị', 'Tứ phân vị của mẫu số liệu ghép nhóm', ['TD', 'GQ']));
}
T3.push(L(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{SA}+\overrightarrow{SC}=\overrightarrow{SB}+\overrightarrow{SD}$`, [R`$\overrightarrow{SA}+\overrightarrow{SB}=\overrightarrow{SC}+\overrightarrow{SD}$`, R`$\overrightarrow{SA}+\overrightarrow{SD}=\overrightarrow{SB}+\overrightarrow{SC}$`, R`$\overrightarrow{SA}+\overrightarrow{SB}+\overrightarrow{SC}+\overrightarrow{SD}=\vec0$`], 2,
  R`Gọi $O$ là tâm hình bình hành, $O$ là trung điểm của $AC$ và $BD$. Khi đó $\overrightarrow{SA}+\overrightarrow{SC}=2\overrightarrow{SO}=\overrightarrow{SB}+\overrightarrow{SD}$. Đẳng thức cuối sai vì tổng đó bằng $4\overrightarrow{SO}\neq\vec0$.`,
  { chk: [`(()=>{${V}const S=[1,1,4],A=[0,0,0],B=[4,0,0],D=[1,3,0],C=add(B,sub(D,A)),v=P=>sub(P,S);return [eq(add(v(A),v(C)),add(v(B),v(D))),eq(add(v(A),v(B)),add(v(C),v(D))),eq(add(v(A),v(D)),add(v(B),v(C))),eq(add(add(v(A),v(B)),add(v(C),v(D))),[0,0,0])].join()})()`, 'true,false,false,false'] }),
  'VD', 'Chứng minh đẳng thức vectơ trong hình chóp', 'Vectơ trong không gian; trung điểm của đoạn thẳng', ['TD']));
T3.push(L(mc(R`Kết quả kiểm tra Toán của hai lớp 12A và 12B được ghép nhóm và tính được: lớp 12A có khoảng tứ phân vị $6{,}5$ và độ lệch chuẩn $3{,}1$; lớp 12B có khoảng tứ phân vị $8$ và độ lệch chuẩn $2{,}8$. Khẳng định nào sau đây đúng?`,
  'Nếu dùng khoảng tứ phân vị thì lớp 12A có điểm đồng đều hơn, còn nếu dùng độ lệch chuẩn thì lớp 12B có điểm đồng đều hơn.', ['Lớp 12A có điểm đồng đều hơn lớp 12B theo cả hai số đo.', 'Lớp 12B có điểm đồng đều hơn lớp 12A theo cả hai số đo.', 'Nếu dùng khoảng tứ phân vị thì lớp 12B có điểm đồng đều hơn, còn nếu dùng độ lệch chuẩn thì lớp 12A có điểm đồng đều hơn.'], 3,
  R`Số đo độ phân tán càng nhỏ thì số liệu càng đồng đều. Theo khoảng tứ phân vị: $6{,}5<8$ nên lớp 12A đồng đều hơn. Theo độ lệch chuẩn: $2{,}8<3{,}1$ nên lớp 12B đồng đều hơn. Hai số đo cho kết luận khác nhau vì khoảng tứ phân vị chỉ phản ánh $50\%$ số liệu ở giữa, còn độ lệch chuẩn chịu ảnh hưởng của mọi giá trị.`), 'VD', 'So sánh mức độ phân tán của hai mẫu số liệu', 'Ý nghĩa của khoảng tứ phân vị và độ lệch chuẩn', ['TD', 'GT']));

T3.push(L(tf(R`Cho hàm số $y=x^3-3mx^2+3\left(m^2-1\right)x$, với $m$ là tham số.`,
  [R`Khi $m=0$, hàm số đồng biến trên $\mathbb{R}$.`, R`Với mọi giá trị của $m$, hàm số luôn có hai điểm cực trị.`, R`Khi $m=3$, hàm số đạt cực tiểu tại $x=2$.`, R`Với mọi giá trị của $m$, khoảng cách giữa hai điểm cực trị của đồ thị hàm số luôn bằng $2\sqrt5$.`],
  [false, true, false, true],
  R`$y'=3\left(x^2-2mx+m^2-1\right)=3\left[(x-m)^2-1\right]$, $y'=0\Leftrightarrow x=m-1$ hoặc $x=m+1$. a) Sai: khi $m=0$, $y'=3x^2-3<0$ trên $(-1;1)$. b) Đúng: $y'$ luôn có hai nghiệm phân biệt và đổi dấu qua mỗi nghiệm. c) Sai: $y'$ đổi dấu từ dương sang âm tại $x=m-1$ và từ âm sang dương tại $x=m+1$; khi $m=3$, hàm số đạt cực đại tại $x=2$ và cực tiểu tại $x=4$. d) Đúng: đặt $x=m+s$ thì $y=m^3-3m+s^3-3s$, nên $y(m+1)=m^3-3m-2$ và $y(m-1)=m^3-3m+2$. Hai điểm cực trị cách nhau $\sqrt{2^2+4^2}=2\sqrt5$.`,
  { verify: `(()=>{const f=(m,x)=>x**3-3*m*x*x+3*(m*m-1)*x,d=(m,x)=>3*(x*x-2*m*x+m*m-1);return [[-0.5,0,0.5].every(x=>d(0,x)>=0), [-3,0,2,7].every(m=>d(m,m-1)===0&&d(m,m+1)===0&&d(m,m)<0), d(3,1.99)<0&&d(3,2.01)>0, [-3,0,2,7].every(m=>Math.abs(Math.hypot(2,f(m,m+1)-f(m,m-1))-2*Math.sqrt(5))<1e-9)]})()` }),
  'VD', 'Khảo sát cực trị của hàm bậc ba chứa tham số', 'Cực trị của hàm số bậc ba; khoảng cách giữa hai điểm', ['TD', 'GQ']));
T3.push(L(tf(R`Một rạp chiếu phim có $400$ ghế. Với giá vé $80$ nghìn đồng, trung bình mỗi suất chiếu bán được $240$ vé. Khảo sát cho thấy cứ giảm giá vé $5$ nghìn đồng thì bán thêm được $20$ vé. Gọi $x$ là số lần giảm giá ($0\le x\le8$, mỗi lần giảm $5$ nghìn đồng).`,
  [R`Khi giá vé là $70$ nghìn đồng thì mỗi suất chiếu bán được $280$ vé.`, R`Doanh thu mỗi suất chiếu (nghìn đồng) là $R(x)=(80-5x)(240+5x)$.`, R`Doanh thu lớn nhất khi giá vé là $60$ nghìn đồng.`, R`Doanh thu lớn nhất của mỗi suất chiếu là $19{,}6$ triệu đồng.`],
  [true, false, false, true],
  R`a) Đúng: giá $70$ nghìn ứng với $x=2$, số vé $240+20\cdot2=280$. b) Sai: số vé là $240+20x$, nên $R(x)=(80-5x)(240+20x)=100(16-x)(12+x)$. c) Sai: $R'(x)=100(4-2x)=0\Leftrightarrow x=2$, $R'$ đổi dấu từ dương sang âm; doanh thu lớn nhất khi giá vé $80-10=70$ nghìn đồng. d) Đúng: $R(2)=100\cdot14\cdot14=19\,600$ nghìn đồng $=19{,}6$ triệu đồng (số vé $280\le400$).`,
  { verify: `(()=>{const R=x=>(80-5*x)*(240+20*x);let bx=0;for(let i=0;i<=8000;i++){const x=i/1000;if(R(x)>R(bx))bx=x}return [240+20*2===280, [0,1,3,7].every(x=>R(x)===(80-5*x)*(240+5*x)), Math.abs(80-5*bx-60)<1e-9, R(bx)===19600]})()` }),
  'VDC', 'Bài toán tối ưu doanh thu', 'Ứng dụng đạo hàm để giải bài toán thực tế; giá trị lớn nhất', ['MH', 'GQ']));
T3.push(L(tf(R`Chọn hệ trục $Oxyz$ có gốc $O$ tại một trạm điều khiển trên mặt đất, mặt phẳng $(Oxy)$ là mặt đất (đơn vị: km). Một thiết bị bay không người lái cất cánh từ $O$, bay thẳng đến điểm $A(4;3;2)$, rồi bay thẳng đến điểm $B(8;6;2)$.`,
  [R`Quãng đường bay từ $O$ đến $A$ bằng $\sqrt{29}$ km.`, R`Đoạn đường bay $AB$ song song với trục $Ox$.`, R`Góc giữa hai vectơ $\overrightarrow{OA}$ và $\overrightarrow{AB}$ nhỏ hơn $20^\circ$.`, R`Khi ở vị trí $B$, thiết bị cách trạm điều khiển $2\sqrt{26}$ km.`],
  [true, false, false, true],
  R`a) Đúng: $OA=\sqrt{16+9+4}=\sqrt{29}$. b) Sai: $\overrightarrow{AB}=(4;3;0)$ không cùng phương với $\vec i=(1;0;0)$ (đoạn $AB$ chỉ song song với mặt phẳng $(Oxy)$). c) Sai: $\cos\left(\overrightarrow{OA},\overrightarrow{AB}\right)=\dfrac{16+9+0}{\sqrt{29}\cdot5}=\dfrac{5}{\sqrt{29}}\approx0{,}928$, góc xấp xỉ $21{,}8^\circ>20^\circ$. d) Đúng: $OB=\sqrt{64+36+4}=\sqrt{104}=2\sqrt{26}$.`,
  { verify: `(()=>{${V}const O=[0,0,0],A=[4,3,2],B=[8,6,2],u=sub(A,O),w=sub(B,A);return [near(len(u),Math.sqrt(29)), par(w,[1,0,0]), Math.acos(dot(u,w)/len(u)/len(w))*180/Math.PI<20, near(len(B),2*Math.sqrt(26))]})()` }),
  'VD', 'Ứng dụng tọa độ vectơ trong chuyển động bay', 'Độ dài vectơ; góc giữa hai vectơ; hai vectơ cùng phương', ['MH', 'GQ']));
{
  const u = [0, 1, 2, 3, 4, 5], n = [5, 9, 14, 8, 4];
  T3.push(L(tf(R`Thời gian sử dụng điện thoại mỗi ngày của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: giờ; hàng dưới là số học sinh tương ứng):` + bang(u, n),
    [R`Số trung bình của mẫu số liệu là $2{,}5$ giờ.`, R`Phương sai của mẫu số liệu xấp xỉ bằng $1{,}32$ (làm tròn đến hàng phần trăm).`, R`Độ lệch chuẩn của mẫu số liệu xấp xỉ bằng $1{,}32$ giờ (làm tròn đến hàng phần trăm).`, R`Theo tiêu chuẩn $Q_1-1{,}5\Delta_Q$ và $Q_3+1{,}5\Delta_Q$, mẫu số liệu không có giá trị ngoại lệ.`],
    [false, true, false, true],
    R`Giá trị đại diện các nhóm: $0{,}5;\ 1{,}5;\ 2{,}5;\ 3{,}5;\ 4{,}5$. a) Sai: $\bar x=\dfrac{2{,}5+13{,}5+35+28+18}{40}=\dfrac{97}{40}=2{,}425$. b) Đúng: $s^2=\dfrac{5\cdot0{,}25+9\cdot2{,}25+14\cdot6{,}25+8\cdot12{,}25+4\cdot20{,}25}{40}-2{,}425^2=7{,}2-5{,}880625\approx1{,}32$. c) Sai: $s=\sqrt{1{,}319375}\approx1{,}15$. d) Đúng: tần số tích lũy $5;\ 14;\ 28;\ 36;\ 40$; $Q_1=1+\dfrac{10-5}{9}\approx1{,}556$, $Q_3=3+\dfrac{30-28}{8}=3{,}25$, $\Delta_Q\approx1{,}694$. Khi đó $Q_1-1{,}5\Delta_Q<0$ và $Q_3+1{,}5\Delta_Q\approx5{,}79>5$, mọi số liệu đều nằm trong $[0;5)$ nên không có giá trị ngoại lệ.`,
    { verify: `(()=>{const st=${STAT}(${J(u)},${J(n)}),q=p=>${QUART}(${J(u)},${J(n)},p),dq=q(0.75)-q(0.25);return [Math.abs(st.m-2.5)<1e-9, Math.round(st.v*100)/100===1.32, Math.round(st.s*100)/100===1.32, q(0.25)-1.5*dq<=0&&q(0.75)+1.5*dq>=5]})()` }),
    'VD', 'Tính và vận dụng các số đặc trưng đo mức độ phân tán', 'Phương sai, độ lệch chuẩn, khoảng tứ phân vị và giá trị ngoại lệ', ['GQ', 'TD']));
}

T3.push(L(sa(R`Có bao nhiêu số nguyên $m$ thuộc đoạn $[-10;10]$ để hàm số $y=-x^3+3x^2+3mx-1$ nghịch biến trên khoảng $(0;+\infty)$?`, ['10'],
  R`$y'=-3x^2+6x+3m\le0$ với mọi $x>0\Leftrightarrow m\le x^2-2x$ với mọi $x>0$. Hàm số $g(x)=x^2-2x$ trên $(0;+\infty)$ có giá trị nhỏ nhất $g(1)=-1$, nên điều kiện là $m\le-1$. Các số nguyên $m\in[-10;-1]$: có $10$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=-10;m<=10;m++){let ok=true;for(let i=1;i<=20000;i++){const x=i/1000;if(-3*x*x+6*x+3*m>1e-12){ok=false;break}}if(ok)c++}return c})()' }), 'VD', 'Tìm tham số để hàm số nghịch biến trên một khoảng', 'Tính đơn điệu của hàm số; cô lập tham số', ['TD', 'GQ']));
T3.push(L(sa(R`Hai ngôi nhà $A$ và $B$ ở cùng một phía bờ sông thẳng, cách bờ sông lần lượt $30$ m và $80$ m, khoảng cách $AB=130$ m. Một người đi từ $A$ ra bờ sông lấy nước rồi mang về $B$. Tính quãng đường ngắn nhất người đó phải đi (đơn vị: mét, làm tròn đến hàng đơn vị).`, ['163'],
  R`Gọi $E$, $F$ là hình chiếu của $A$, $B$ trên bờ sông: $EF=\sqrt{130^2-(80-30)^2}=120$ m. Gọi $M$ là điểm lấy nước trên đoạn $EF$, $EM=x$ ($0\le x\le120$). Quãng đường $f(x)=\sqrt{x^2+30^2}+\sqrt{(120-x)^2+80^2}$. $f'(x)=\dfrac{x}{\sqrt{x^2+900}}-\dfrac{120-x}{\sqrt{(120-x)^2+6400}}=0\Leftrightarrow\dfrac{x}{30}=\dfrac{120-x}{80}\Leftrightarrow x=\dfrac{360}{11}$. Khi đó $f_{\min}=\sqrt{120^2+(30+80)^2}=\sqrt{26\,500}\approx162{,}8$ m. Làm tròn: $163$ m.`,
  { verify: `Math.round(${GOPT('x=>Math.sqrt(x*x+900)+Math.sqrt((120-x)**2+6400)', 0, 120, 240000, 'min')})` }), 'VDC', 'Bài toán quãng đường ngắn nhất', 'Ứng dụng đạo hàm để giải bài toán thực tế; giá trị nhỏ nhất', ['MH', 'GQ', 'CC']));
T3.push(L(sa(R`Chi phí sản xuất $x$ sản phẩm của một xưởng là $C(x)=x^2+100x+3600$ (nghìn đồng). Hỏi xưởng cần sản xuất bao nhiêu sản phẩm để chi phí trung bình cho mỗi sản phẩm là thấp nhất?`, ['60'],
  R`Chi phí trung bình $\overline{C}(x)=\dfrac{C(x)}{x}=x+100+\dfrac{3600}{x}$, $x>0$. $\overline{C}'(x)=1-\dfrac{3600}{x^2}=0\Leftrightarrow x=60$; $\overline{C}'$ đổi dấu từ âm sang dương tại $x=60$. Vậy cần sản xuất $60$ sản phẩm (chi phí trung bình thấp nhất $220$ nghìn đồng).`,
  { verify: '(()=>{let b=1;for(let x=1;x<=1000;x++)if(x+100+3600/x<b+100+3600/b)b=x;return b})()' }), 'VD', 'Bài toán chi phí trung bình nhỏ nhất', 'Ứng dụng đạo hàm để giải bài toán kinh tế', ['MH', 'GQ']));
T3.push(L(sa(R`Chọn hệ trục $Oxyz$ (đơn vị: mét) có mặt phẳng $(Oxy)$ là mặt đất. Một sợi cáp được căng thẳng từ đỉnh cột $A(0;0;12)$ đến chốt neo $B(5;12;0)$ trên mặt đất. Gọi $C(0;0;0)$ là chân cột. Tính góc $\widehat{ABC}$ giữa sợi cáp và mặt đất (đơn vị: độ, làm tròn đến hàng đơn vị).`, ['43'],
  R`$\overrightarrow{BA}=(-5;-12;12)$, $\overrightarrow{BC}=(-5;-12;0)$. $\cos\widehat{ABC}=\dfrac{\overrightarrow{BA}\cdot\overrightarrow{BC}}{BA\cdot BC}=\dfrac{25+144}{\sqrt{313}\cdot13}=\dfrac{13}{\sqrt{313}}\approx0{,}7348$, nên $\widehat{ABC}\approx42{,}7^\circ$. Làm tròn: $43^\circ$.`,
  { verify: `(()=>{${V}const A=[0,0,12],B=[5,12,0],C=[0,0,0],u=sub(A,B),w=sub(C,B);return Math.round(Math.acos(dot(u,w)/len(u)/len(w))*180/Math.PI)})()` }), 'VD', 'Tính góc bằng tích vô hướng trong bài toán thực tế', 'Tích vô hướng và góc giữa hai vectơ', ['MH', 'GQ', 'CC']));
T3.push(L(sa(R`Cho tứ diện $ABCD$. Điểm $M$ thuộc cạnh $AB$ sao cho $AM=3MB$, $N$ là trung điểm của cạnh $CD$. Biết $\overrightarrow{MN}=x\overrightarrow{AB}+y\overrightarrow{AC}+z\overrightarrow{AD}$. Tính $x+y+z$.`, ['0,25', '0.25'],
  R`$\overrightarrow{AM}=\dfrac34\overrightarrow{AB}$, $\overrightarrow{AN}=\dfrac12\left(\overrightarrow{AC}+\overrightarrow{AD}\right)$. Do đó $\overrightarrow{MN}=\overrightarrow{AN}-\overrightarrow{AM}=-\dfrac34\overrightarrow{AB}+\dfrac12\overrightarrow{AC}+\dfrac12\overrightarrow{AD}$, tức $x=-\dfrac34$, $y=z=\dfrac12$. Vậy $x+y+z=\dfrac14=0{,}25$.`,
  { verify: `(()=>{${V}const A=[0,0,0],B=[1,0,0],C=[0,1,0],D=[0,0,1],M=mul(3/4,B),N=mul(0.5,add(C,D)),w=sub(N,M);return w[0]+w[1]+w[2]})()` }), 'VD', 'Phân tích vectơ theo ba vectơ không đồng phẳng', 'Phép cộng, trừ vectơ; tích của vectơ với một số', ['TD', 'GQ']));
{
  const u = [40, 50, 60, 70, 80], n = [5, 12, 15, 8];
  T3.push(L(sa(R`Điểm thi đánh giá năng lực môn Toán (thang điểm $100$) của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm điểm; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Tính độ lệch chuẩn của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm).`, ['9,37', '9.37'],
    R`Giá trị đại diện các nhóm: $45;\ 55;\ 65;\ 75$. $\bar x=\dfrac{5\cdot45+12\cdot55+15\cdot65+8\cdot75}{40}=\dfrac{2460}{40}=61{,}5$. $s^2=\dfrac{5\cdot45^2+12\cdot55^2+15\cdot65^2+8\cdot75^2}{40}-61{,}5^2=3870-3782{,}25=87{,}75$, nên $s=\sqrt{87{,}75}\approx9{,}37$.`,
    { verify: r2(`${STAT}(${J(u)},${J(n)}).s`) }), 'VD', 'Tính độ lệch chuẩn của mẫu số liệu ghép nhóm', 'Phương sai và độ lệch chuẩn của mẫu số liệu ghép nhóm', ['GQ', 'CC']));
}

// ---------------- GHI FILE ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const num = { tb: 4, kha: 5, gioi: 6 }, mucDo = { tb: 1, kha: 2, gioi: 3 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập học kì I: đơn điệu, cực trị, giá trị lớn nhất – nhỏ nhất, tiệm cận và đồ thị hàm số; vectơ và tọa độ trong không gian; khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn của mẫu số liệu ghép nhóm.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập học kì I: đơn điệu có tham số, tiệm cận xiên, bài toán tối ưu và mô hình thực tế; tọa độ trong hình hộp, tam giác trong không gian; độ lệch chuẩn và giá trị ngoại lệ.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập học kì I: cực trị và tiệm cận có tham số, hàm hợp, bài toán tối ưu độ dài và doanh thu; chân đường cao, góc trong không gian; số đặc trưng có tham số và so sánh độ phân tán.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 12, topic: 'Ôn tập học kì I', exams: [{ slug: `toan12-on-tap-hk1-${lv}-02`, title: `Ôn tập học kì I — Đề ${num[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`Đề ${num[lv]} (mức ${mucDo[lv]}): ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
