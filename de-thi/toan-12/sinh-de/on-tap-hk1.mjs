// Sinh 3 đề Ôn tập học kì I — Toán 12 (Chương I, II, III, SGK KNTT), cấu trúc thi TN THPT:
// 12 trắc nghiệm (0,25 đ) · 4 Đúng/Sai (1 đ) · 6 trả lời ngắn (0,5 đ), 90 phút.
//   node de-thi/toan-12/sinh-de/on-tap-hk1.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { H } from './hinh-on-tap-hk1.mjs';

const R = String.raw;
const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '..');
const LETTER = 'ABCD';

// ---- công cụ tính lại đáp án (dùng trong verify) ----
const STAT = '((u,n)=>{const N=n.reduce((a,b)=>a+b,0),c=u.slice(0,-1).map((x,i)=>(x+u[i+1])/2),m=c.reduce((s,x,i)=>s+x*n[i],0)/N,v=c.reduce((s,x,i)=>s+n[i]*x*x,0)/N-m*m;return {N,m,v,s:Math.sqrt(v)}})';
const QUART = '((u,n,p)=>{const N=n.reduce((a,b)=>a+b,0);let C=0;for(let i=0;i<n.length;i++){if(C+n[i]>=p*N)return u[i]+(p*N-C)/n[i]*(u[i+1]-u[i]);C+=n[i]}})';
const SIGNCH = (f, a, b) => `(()=>{const f=${f};let c=0;const h=1e-3;for(let x=${a}+0.00037;x<${b};x+=h){if(f(x)*f(x+h)<0)c++}return c})()`;
const GMAX = (f, a, b, k) => `(()=>{const f=${f};let m=-Infinity;for(let i=Math.round(${a}*${k});i<=Math.round(${b}*${k});i++){m=Math.max(m,f(i/${k}))}return m})()`;
const GMIN = (f, a, b, k) => `(()=>{const f=${f};let m=Infinity;for(let i=Math.round(${a}*${k});i<=Math.round(${b}*${k});i++){m=Math.min(m,f(i/${k}))}return m})()`;
const r2 = (e) => `Math.round((${e})*100)/100`;
const V3 = 'const sub=(p,q)=>p.map((x,i)=>x-q[i]),dot=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0),len=p=>Math.sqrt(dot(p,p)),eq=(p,q)=>p.every((x,i)=>Math.abs(x-q[i])<1e-9);';

// Bảng số liệu ghép nhóm bằng KaTeX.
function table(head, groups, rowLabel, freqs) {
  const cols = '|c|' + groups.map(() => 'c').join('|') + '|';
  return R`$$\begin{array}{${cols}}\hline \text{${head}} & ${groups.join(' & ')} \\\hline \text{${rowLabel}} & ${freqs.join(' & ')} \\\hline\end{array}$$`;
}
const grp = (u) => u.slice(0, -1).map((x, i) => `[${String(x).replace('.', '{,}')};${String(u[i + 1]).replace('.', '{,}')})`);

// ---- dựng câu hỏi ----
// mc: đáp án đúng đặt ở vị trí pos (0–3), các phương án nhiễu giữ thứ tự.
function mc(prompt, correct, distractors, pos, explanation, extra = {}) {
  const options = [...distractors];
  options.splice(pos, 0, correct);
  return { kind: 'mcq', prompt, options, answer: pos, points: 0.25, explanation: `${explanation} Chọn ${LETTER[pos]}.`, ...extra };
}
const tf = (prompt, options, answer, explanation, extra = {}) => ({ kind: 'tf', prompt, options, answer, points: 1, explanation, ...extra });
const sa = (prompt, answer, explanation, extra = {}) => ({ kind: 'short', prompt, answer, points: 0.5, explanation, ...extra });
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Cho hàm số $y=f(x)$ có bảng biến thiên như hình bên. Hàm số đã cho nghịch biến trên khoảng nào dưới đây?`,
  R`$(-2;1)$`, [R`$(-\infty;-2)$`, R`$(1;+\infty)$`, R`$(-1;3)$`], 1,
  R`Trên khoảng $(-2;1)$ ta có $f'(x)<0$ (mũi tên đi xuống) nên hàm số nghịch biến trên $(-2;1)$. Trên $(-\infty;-2)$ và $(1;+\infty)$ thì $f'(x)>0$, hàm số đồng biến. Phương án $(-1;3)$ sai vì đã lấy các giá trị ở hàng $f(x)$ thay cho giá trị của biến $x$.`, img('tb', 1)));
T1.push(mc(R`Hàm số $y=f(x)$ có đạo hàm $f'(x)=x(x-1)^2(x+3)$ với mọi $x\in\mathbb{R}$. Số điểm cực trị của hàm số $y=f(x)$ là`,
  '$2$', ['$3$', '$1$', '$0$'], 2,
  R`$f'(x)=0 \Leftrightarrow x=0,\ x=1,\ x=-3$. Vì $(x-1)^2\ge 0$ nên $f'(x)$ không đổi dấu khi đi qua $x=1$; $f'(x)$ đổi dấu khi đi qua $x=-3$ (nghiệm đơn) và $x=0$ (nghiệm đơn). Vậy hàm số có $2$ điểm cực trị. Phương án $3$ là đếm cả nghiệm kép $x=1$ — sai vì tại đó đạo hàm không đổi dấu.`,
  { verify: SIGNCH('x=>x*(x-1)**2*(x+3)', -10, 10) }));
T1.push(mc(R`Đường tiệm cận ngang của đồ thị hàm số $y=\dfrac{2x-1}{x+3}$ là`,
  '$y=2$', ['$y=-3$', '$x=-3$', R`$y=-\dfrac{1}{3}$`], 0,
  R`$\lim\limits_{x\to\pm\infty}\dfrac{2x-1}{x+3}=\lim\limits_{x\to\pm\infty}\dfrac{2-\frac{1}{x}}{1+\frac{3}{x}}=2$ nên tiệm cận ngang là $y=2$. Đường $x=-3$ là tiệm cận đứng (không phải tiệm cận ngang); $y=-\dfrac13$ là tung độ giao điểm của đồ thị với trục $Oy$.`));
T1.push(mc(R`Giá trị lớn nhất của hàm số $y=x^3-3x+2$ trên đoạn $[0;2]$ bằng`,
  '$4$', ['$2$', '$0$', '$1$'], 2,
  R`$y'=3x^2-3=0\Leftrightarrow x=\pm1$; trên đoạn $[0;2]$ chỉ lấy $x=1$. Ta có $y(0)=2$, $y(1)=0$, $y(2)=8-6+2=4$. Vậy $\max\limits_{[0;2]}y=4$ (tại $x=2$). Phương án $0$ là giá trị nhỏ nhất; phương án $2$ là $y(0)$ — quên tính giá trị tại đầu mút $x=2$.`,
  { verify: GMAX('x=>x**3-3*x+2', 0, 2, 1000) }));
T1.push(mc(R`Đường cong trong hình bên là đồ thị của hàm số nào dưới đây?`,
  '$y=-x^3+3x+1$', ['$y=x^3-3x+1$', '$y=-x^4+2x^2+1$', '$y=-x^3+3x-1$'], 0,
  R`Đồ thị có hai điểm cực trị và hai nhánh đi về hai phía ngược nhau nên là đồ thị hàm bậc ba, loại $y=-x^4+2x^2+1$. Khi $x\to+\infty$ thì $y\to-\infty$ nên hệ số của $x^3$ âm, loại $y=x^3-3x+1$. Đồ thị cắt $Oy$ tại điểm $(0;1)$ nên loại $y=-x^3+3x-1$ (cắt $Oy$ tại $(0;-1)$). Kiểm tra lại: với $y=-x^3+3x+1$ có $y'=-3x^2+3=0\Leftrightarrow x=\pm1$, $y(1)=3$, $y(-1)=-1$, khớp với hình.`, img('tb', 5)));
{
  const u = [20, 30, 40, 50, 60, 70], n = [5, 9, 14, 8, 4];
  T1.push(mc(R`Thời gian tự học mỗi ngày (đơn vị: phút) của $40$ học sinh lớp 12A được thống kê như sau:` + table('Thời gian (phút)', grp(u), 'Số học sinh', n) + R`Khoảng biến thiên của mẫu số liệu ghép nhóm trên là`,
    '$50$', ['$40$', '$10$', '$70$'], 3,
    R`Nhóm đầu tiên có đầu mút trái $20$, nhóm cuối cùng có đầu mút phải $70$ (cả hai nhóm đều có tần số khác $0$). Khoảng biến thiên $R=70-20=50$ (phút). Phương án $40$ lấy nhầm đầu mút trái của nhóm cuối ($60-20$); phương án $10$ là độ dài mỗi nhóm.`,
    { verify: `${u[u.length - 1]}-${u[0]}` }));
}
{
  const u = [40, 45, 50, 55, 60, 65], n = [4, 6, 16, 10, 4];
  T1.push(mc(R`Cân nặng (đơn vị: kg) của $40$ học sinh khối 12 được cho trong bảng sau:` + table('Cân nặng (kg)', grp(u), 'Số học sinh', n) + R`Khoảng tứ phân vị $\Delta_Q$ của mẫu số liệu ghép nhóm trên là`,
    '$7$', ['$50$', '$57$', '$25$'], 2,
    R`Cỡ mẫu $n=40$. Tần số tích lũy: $4;\ 10;\ 26;\ 36;\ 40$. Tứ phân vị thứ nhất là giá trị thứ $\frac{n}{4}=10$, thuộc nhóm $[45;50)$: $Q_1=45+\dfrac{10-4}{6}\cdot 5=50$. Tứ phân vị thứ ba là giá trị thứ $\frac{3n}{4}=30$, thuộc nhóm $[55;60)$: $Q_3=55+\dfrac{30-26}{10}\cdot 5=57$. Vậy $\Delta_Q=Q_3-Q_1=57-50=7$ (kg). Phương án $50$ và $57$ lần lượt là $Q_1$, $Q_3$; phương án $25$ là khoảng biến thiên.`,
    { verify: `${QUART}(${JSON.stringify(u)},${JSON.stringify(n)},0.75)-${QUART}(${JSON.stringify(u)},${JSON.stringify(n)},0.25)` }));
}
T1.push(mc(R`Điểm thi cuối kì môn Toán của một lớp được ghép nhóm và tính được phương sai bằng $6{,}25$. Độ lệch chuẩn của mẫu số liệu ghép nhóm đó bằng`,
  R`$2{,}5$`, [R`$39{,}0625$`, R`$3{,}125$`, R`$12{,}5$`], 1,
  R`Độ lệch chuẩn là căn bậc hai số học của phương sai: $s=\sqrt{6{,}25}=2{,}5$. Phương án $39{,}0625$ là bình phương phương sai; $3{,}125$ là chia đôi phương sai; $12{,}5$ là nhân đôi — đều nhầm công thức.`,
  { verify: 'Math.sqrt(6.25)' }));
T1.push(mc(R`Cho hình hộp $ABCD.A'B'C'D'$ (hình bên). Vectơ $\overrightarrow{AB}+\overrightarrow{B'C'}+\overrightarrow{DD'}$ bằng vectơ nào dưới đây?`,
  R`$\overrightarrow{AC'}$`, [R`$\overrightarrow{AC}$`, R`$\overrightarrow{BD'}$`, R`$\overrightarrow{A'C}$`], 0,
  R`Trong hình hộp: $\overrightarrow{B'C'}=\overrightarrow{BC}$ và $\overrightarrow{DD'}=\overrightarrow{CC'}$. Do đó $\overrightarrow{AB}+\overrightarrow{B'C'}+\overrightarrow{DD'}=\overrightarrow{AB}+\overrightarrow{BC}+\overrightarrow{CC'}=\overrightarrow{AC'}$ (quy tắc ba điểm, hay quy tắc hình hộp). Phương án $\overrightarrow{AC}$ là kết quả khi bỏ sót vectơ $\overrightarrow{DD'}$.`, img('tb', 9)));
T1.push(mc(R`Trong không gian $Oxyz$, cho hai vectơ $\vec a=(1;-2;3)$ và $\vec b=(2;1;-1)$. Tọa độ của vectơ $\vec a+2\vec b$ là`,
  '$(5;0;1)$', ['$(3;-1;2)$', '$(-3;-4;5)$', '$(5;0;5)$'], 3,
  R`$2\vec b=(4;2;-2)$ nên $\vec a+2\vec b=(1+4;\,-2+2;\,3-2)=(5;0;1)$. Phương án $(3;-1;2)$ là $\vec a+\vec b$ (quên nhân $2$); $(-3;-4;5)$ là $\vec a-2\vec b$; $(5;0;5)$ sai dấu ở thành phần thứ ba — cao độ ($3+2$ thay cho $3-2$).`));
T1.push(mc(R`Trong không gian $Oxyz$, tích vô hướng của hai vectơ $\vec u=(3;-1;2)$ và $\vec v=(1;2;-2)$ bằng`,
  '$-3$', ['$9$', '$3$', '$-9$'], 1,
  R`$\vec u\cdot\vec v=3\cdot1+(-1)\cdot2+2\cdot(-2)=3-2-4=-3$. Phương án $9$ là bỏ hết dấu trừ ($3+2+4$); phương án $3$ là sai dấu kết quả.`,
  { verify: '3*1+(-1)*2+2*(-2)' }));
T1.push(mc(R`Trong không gian $Oxyz$, hình chiếu vuông góc của điểm $M(3;-2;5)$ trên mặt phẳng $(Oxz)$ là điểm`,
  '$(3;0;5)$', ['$(0;-2;0)$', '$(3;-2;0)$', '$(0;-2;5)$'], 3,
  R`Mặt phẳng $(Oxz)$ gồm các điểm có tung độ bằng $0$. Hình chiếu của $M(x;y;z)$ lên $(Oxz)$ giữ nguyên hoành độ và cao độ, cho tung độ bằng $0$: ta được $(3;0;5)$. Phương án $(3;-2;0)$ là hình chiếu lên $(Oxy)$; $(0;-2;5)$ là hình chiếu lên $(Oyz)$; $(0;-2;0)$ là hình chiếu lên trục $Oy$.`));

T1.push(tf(R`Cho hàm số $y=x^3-3x^2+2$. Xét tính đúng sai của các khẳng định sau:`,
  [R`Đạo hàm của hàm số là $y'=3x^2-6x$.`, R`Hàm số đồng biến trên khoảng $(0;2)$.`, R`Giá trị cực tiểu của hàm số bằng $-2$.`, R`Giá trị nhỏ nhất của hàm số trên đoạn $[-1;3]$ bằng $-4$.`],
  [true, false, true, false],
  R`a) Đúng: $y'=3x^2-6x$. b) Sai: $y'=3x(x-2)<0$ với $x\in(0;2)$ nên hàm số nghịch biến trên $(0;2)$. c) Đúng: $y'$ đổi dấu từ âm sang dương tại $x=2$ nên hàm số đạt cực tiểu tại $x=2$, giá trị cực tiểu $y(2)=8-12+2=-2$. d) Sai: trên $[-1;3]$ các điểm tới hạn là $x=0$, $x=2$; $y(-1)=-2$, $y(0)=2$, $y(2)=-2$, $y(3)=2$. Giá trị nhỏ nhất là $-2$, không phải $-4$.`,
  { verify: `(()=>{const f=x=>x**3-3*x*x+2,d=x=>3*x*x-6*x;let inc=true;for(let x=0.01;x<2;x+=0.01)if(d(x)<=0)inc=false;return [Math.abs(d(1.7)-(3*1.7*1.7-6*1.7))<1e-12, inc, f(2)===-2, ${GMIN('x=>x**3-3*x*x+2', -1, 3, 1000)}===-4]})()` }));
T1.push(tf(R`Nồng độ (đơn vị: mg/L) của một loại thuốc trong máu bệnh nhân sau $t$ giờ kể từ khi tiêm được mô hình hóa bởi hàm số $C(t)=\dfrac{30t}{t^2+9}$, $t\ge 0$.`,
  [R`Sau $1$ giờ, nồng độ thuốc trong máu là $3$ mg/L.`, R`$C'(t)=\dfrac{30(9-t^2)}{(t^2+9)^2}$.`, R`Nồng độ thuốc trong máu tăng liên tục trong $4$ giờ đầu tiên.`, R`Nồng độ thuốc trong máu lớn nhất bằng $5$ mg/L, đạt được sau $3$ giờ.`],
  [true, true, false, true],
  R`a) Đúng: $C(1)=\dfrac{30}{10}=3$ (mg/L). b) Đúng: $C'(t)=\dfrac{30(t^2+9)-30t\cdot 2t}{(t^2+9)^2}=\dfrac{30(9-t^2)}{(t^2+9)^2}$. c) Sai: $C'(t)<0$ khi $t>3$, nên nồng độ chỉ tăng trong $3$ giờ đầu rồi giảm. d) Đúng: $C'(t)$ đổi dấu từ dương sang âm tại $t=3$ nên $C$ lớn nhất tại $t=3$: $C(3)=\dfrac{90}{18}=5$ (mg/L).`,
  { verify: `(()=>{const C=t=>30*t/(t*t+9),d=t=>(C(t+1e-6)-C(t-1e-6))/2e-6;let up=true;for(let t=0.05;t<4;t+=0.05)if(d(t)<=0)up=false;return [C(1)===3, Math.abs(d(2)-30*(9-4)/169)<1e-6, up, ${GMAX('C', 0, 20, 1000)}===5&&C(3)===5]})()` }));
T1.push(tf(R`Trong không gian $Oxyz$, cho ba điểm $A(1;2;-1)$, $B(3;0;1)$, $C(2;-1;3)$.`,
  [R`$\overrightarrow{AB}=(2;-2;2)$.`, R`$AB=2\sqrt{2}$.`, R`Trọng tâm của tam giác $ABC$ là $G\left(2;\dfrac{1}{3};1\right)$.`, R`Tứ giác $ABCD$ là hình bình hành khi $D(0;1;1)$.`],
  [true, false, true, true],
  R`a) Đúng: $\overrightarrow{AB}=(3-1;0-2;1-(-1))=(2;-2;2)$. b) Sai: $AB=\sqrt{4+4+4}=\sqrt{12}=2\sqrt3$. c) Đúng: $G\left(\dfrac{1+3+2}{3};\dfrac{2+0-1}{3};\dfrac{-1+1+3}{3}\right)=\left(2;\dfrac13;1\right)$. d) Đúng: $ABCD$ là hình bình hành $\Leftrightarrow\overrightarrow{AD}=\overrightarrow{BC}=(-1;-1;2)$ $\Leftrightarrow D=(1-1;2-1;-1+2)=(0;1;1)$ (ba điểm $A,B,C$ không thẳng hàng vì $\overrightarrow{AB}=(2;-2;2)$ và $\overrightarrow{AC}=(1;-3;4)$ không cùng phương).`,
  { verify: `(()=>{${V3}const A=[1,2,-1],B=[3,0,1],C=[2,-1,3],G=[0,1,2].map(i=>(A[i]+B[i]+C[i])/3);return [eq(sub(B,A),[2,-2,2]), Math.abs(len(sub(B,A))-2*Math.SQRT2)<1e-9, eq(G,[2,1/3,1]), eq(sub([0,1,1],A),sub(C,B))]})()` }));
T1.push(tf(R`Cho hình lập phương $ABCD.A'B'C'D'$ có cạnh bằng $2$. Gắn hệ trục tọa độ $Oxyz$ sao cho $A$ trùng gốc $O$, các đỉnh $B$, $D$, $A'$ lần lượt thuộc các tia $Ox$, $Oy$, $Oz$ (hình bên).`,
  [R`Đỉnh $C'$ có tọa độ $(2;2;2)$.`, R`$\overrightarrow{AB}\cdot\overrightarrow{AC'}=4$.`, R`Góc giữa hai vectơ $\overrightarrow{AB'}$ và $\overrightarrow{AD'}$ bằng $60^\circ$.`, R`Gọi $M$ là trung điểm của cạnh $C'D'$, khi đó $AM=\sqrt5$.`],
  [true, true, true, false],
  R`Ta có $A(0;0;0)$, $B(2;0;0)$, $D(0;2;0)$, $A'(0;0;2)$, $B'(2;0;2)$, $C'(2;2;2)$, $D'(0;2;2)$. a) Đúng. b) Đúng: $\overrightarrow{AB}=(2;0;0)$, $\overrightarrow{AC'}=(2;2;2)$, tích vô hướng $=4+0+0=4$. c) Đúng: $\overrightarrow{AB'}=(2;0;2)$, $\overrightarrow{AD'}=(0;2;2)$; $\cos=\dfrac{0+0+4}{\sqrt8\cdot\sqrt8}=\dfrac12$ nên góc bằng $60^\circ$ (tam giác $AB'D'$ đều vì ba cạnh là đường chéo của các mặt). d) Sai: $M(1;2;2)$, $AM=\sqrt{1+4+4}=3$.`,
  { verify: `(()=>{${V3}const A=[0,0,0],B=[2,0,0],Bp=[2,0,2],Cp=[2,2,2],Dp=[0,2,2],M=[1,2,2];const c=dot(sub(Bp,A),sub(Dp,A))/len(sub(Bp,A))/len(sub(Dp,A));return [eq(Cp,[2,2,2]), dot(sub(B,A),sub(Cp,A))===4, Math.abs(Math.acos(c)*180/Math.PI-60)<1e-9, Math.abs(len(M)-Math.sqrt(5))<1e-9]})()`, ...img('tb', 16) }));

T1.push(sa(R`Tìm giá trị cực đại của hàm số $y=-x^3+3x^2+1$.`, ['5'],
  R`$y'=-3x^2+6x=-3x(x-2)$; $y'=0\Leftrightarrow x=0$ hoặc $x=2$. $y'$ đổi dấu từ dương sang âm khi qua $x=2$ nên hàm số đạt cực đại tại $x=2$, giá trị cực đại $y(2)=-8+12+1=5$. (Tại $x=0$ hàm số đạt cực tiểu, $y(0)=1$.)`,
  { verify: '(x=>-(x**3)+3*x*x+1)(2)' }));
T1.push(sa(R`Từ một tấm bìa hình vuông cạnh $12$ cm, người ta cắt bỏ ở bốn góc bốn hình vuông bằng nhau cạnh $x$ cm rồi gấp phần còn lại thành một chiếc hộp không nắp (hình bên). Thể tích lớn nhất của chiếc hộp bằng bao nhiêu centimét khối?`, ['128'],
  R`Hộp có đáy là hình vuông cạnh $12-2x$, chiều cao $x$, với $0<x<6$. Thể tích $V(x)=x(12-2x)^2$. $V'(x)=(12-2x)^2-4x(12-2x)=(12-2x)(12-6x)$; trên $(0;6)$, $V'(x)=0\Leftrightarrow x=2$, $V'$ đổi dấu từ dương sang âm tại $x=2$. Vậy $V_{\max}=V(2)=2\cdot 8^2=128$ (cm³).`,
  { verify: GMAX('x=>x*(12-2*x)**2', 0, 6, 1000), ...img('tb', 18) }));
T1.push(sa(R`Đường tiệm cận xiên của đồ thị hàm số $y=\dfrac{x^2+x-2}{x-2}$ có phương trình $y=ax+b$. Tính $a+b$.`, ['4'],
  R`Chia đa thức: $x^2+x-2=(x-2)(x+3)+4$ nên $y=x+3+\dfrac{4}{x-2}$. Vì $\lim\limits_{x\to\pm\infty}\dfrac{4}{x-2}=0$ nên tiệm cận xiên là $y=x+3$, tức $a=1$, $b=3$, $a+b=4$.`,
  { verify: '(()=>{const f=x=>(x*x+x-2)/(x-2);const a=f(1e7)/1e7;const b=f(1e7)-1e7;return Math.round(a)+Math.round(b)})()' }));
T1.push(sa(R`Trong không gian $Oxyz$, cho hai vectơ $\vec u=(1;2;-3)$ và $\vec v=(2;m;4)$. Tìm số thực $m$ để $\vec u$ vuông góc với $\vec v$.`, ['5'],
  R`$\vec u\perp\vec v\Leftrightarrow\vec u\cdot\vec v=0\Leftrightarrow 1\cdot2+2m+(-3)\cdot4=0\Leftrightarrow 2m-10=0\Leftrightarrow m=5$.`,
  { verify: '(()=>{for(let m=-50;m<=50;m++)if(2+2*m-12===0)return m})()' }));
T1.push(sa(R`Chọn hệ trục $Oxyz$ có gốc $O$ là vị trí người điều khiển flycam đứng trên mặt đất, tia $Ox$ hướng về phía đông, tia $Oy$ hướng về phía bắc, tia $Oz$ hướng thẳng lên trời, đơn vị trên mỗi trục là mét. Flycam đang ở vị trí cách người điều khiển $30$ m về phía đông, $40$ m về phía bắc và ở độ cao $120$ m. Khoảng cách từ flycam đến người điều khiển bằng bao nhiêu mét?`, ['130'],
  R`Flycam ở điểm $F(30;40;120)$. Khoảng cách cần tìm là $OF=\sqrt{30^2+40^2+120^2}=\sqrt{900+1600+14400}=\sqrt{16900}=130$ (m).`,
  { verify: 'Math.sqrt(30**2+40**2+120**2)' }));
{
  const u = [0, 2, 4, 6, 8, 10], n = [2, 4, 8, 4, 2];
  T1.push(sa(R`Số giờ tự học môn Toán trong một tuần của $20$ học sinh được thống kê ở bảng sau:` + table('Số giờ', grp(u), 'Số học sinh', n) + R`Tính phương sai của mẫu số liệu ghép nhóm trên.`, ['4,8', '4.8'],
    R`Giá trị đại diện các nhóm: $1;\ 3;\ 5;\ 7;\ 9$. Số trung bình $\bar x=\dfrac{2\cdot1+4\cdot3+8\cdot5+4\cdot7+2\cdot9}{20}=\dfrac{100}{20}=5$. Phương sai $s^2=\dfrac{2\cdot1^2+4\cdot3^2+8\cdot5^2+4\cdot7^2+2\cdot9^2}{20}-5^2=\dfrac{596}{20}-25=29{,}8-25=4{,}8$.`,
    { verify: `${STAT}(${JSON.stringify(u)},${JSON.stringify(n)}).v` }));
}

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Biết hàm số $y=f(x)$ có đạo hàm $f'(x)=(x^2-4)(x-1)^2$ với mọi $x\in\mathbb{R}$. Hàm số $y=f(x)$ đồng biến trên khoảng nào trong các khoảng sau?`,
  R`$(2;+\infty)$`, [R`$(-2;1)$`, R`$(1;+\infty)$`, R`$(-\infty;1)$`], 2,
  R`$f'(x)=(x-2)(x+2)(x-1)^2$. Vì $(x-1)^2\ge0$ nên dấu của $f'(x)$ là dấu của $x^2-4$: $f'(x)>0$ khi $x<-2$ hoặc $x>2$; $f'(x)<0$ khi $-2<x<2$, $x\neq1$. Hàm số đồng biến trên $(-\infty;-2)$ và $(2;+\infty)$. Phương án $(1;+\infty)$ sai vì trên $(1;2)$ hàm số nghịch biến; $(-2;1)$ là khoảng nghịch biến.`));
T2.push(mc(R`Hàm số $y=f(x)$ xác định trên $\mathbb{R}$ và có đồ thị của hàm số đạo hàm $y=f'(x)$ như hình bên (đồ thị $y=f'(x)$ cắt trục hoành tại $x=-2$, $x=3$ và tiếp xúc với trục hoành tại gốc $O$). Hàm số $y=f(x)$ có bao nhiêu điểm cực trị?`,
  '$2$', ['$3$', '$1$', '$0$'], 0,
  R`Điểm cực trị của $f$ là điểm mà $f'(x)$ đổi dấu. Từ đồ thị: $f'(x)$ đổi dấu từ âm sang dương tại $x=-2$ (cực tiểu) và từ dương sang âm tại $x=3$ (cực đại). Tại $x=0$, đồ thị $f'$ chỉ tiếp xúc trục hoành, $f'(x)\ge0$ ở hai bên nên không phải điểm cực trị. Vậy có $2$ điểm cực trị. Phương án $3$ là đếm nhầm cả $x=0$.`,
  { verify: SIGNCH('x=>-(x+2)*x*x*(x-3)/4', -10, 10), ...img('kha', 2) }));
T2.push(mc(R`Tổng số đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y=\dfrac{x-1}{x^2-3x+2}$ là`,
  '$2$', ['$3$', '$1$', '$4$'], 1,
  R`Tập xác định $\mathbb{R}\setminus\{1;2\}$, và $y=\dfrac{x-1}{(x-1)(x-2)}=\dfrac{1}{x-2}$ với $x\neq1$. $\lim\limits_{x\to1}y=-1$ (hữu hạn) nên $x=1$ không là tiệm cận đứng; $\lim\limits_{x\to2^+}y=+\infty$ nên $x=2$ là tiệm cận đứng. $\lim\limits_{x\to\pm\infty}y=0$ nên $y=0$ là tiệm cận ngang. Tổng cộng $2$ đường. Phương án $3$ sai do coi cả $x=1$ là tiệm cận đứng mà không rút gọn.`,
  { verify: '(()=>{const f=x=>(x-1)/(x*x-3*x+2);let c=0;for(const r of [1,2])if(Math.abs(f(r+1e-7))>1e5)c++;if(Math.abs(f(1e9))<1e-6)c++;return c})()' }));
T2.push(mc(R`Giá trị lớn nhất của hàm số $y=x+\sqrt{8-x^2}$ bằng`,
  '$4$', [R`$2\sqrt2$`, R`$4\sqrt2$`, '$2$'], 0,
  R`Tập xác định $[-2\sqrt2;2\sqrt2]$. $y'=1-\dfrac{x}{\sqrt{8-x^2}}$; $y'=0\Leftrightarrow\sqrt{8-x^2}=x\Leftrightarrow x\ge0,\ 8-x^2=x^2\Leftrightarrow x=2$. $y(2)=2+2=4$, $y(2\sqrt2)=2\sqrt2$, $y(-2\sqrt2)=-2\sqrt2$. Vậy giá trị lớn nhất là $4$. Phương án $2\sqrt2$ là chỉ xét đầu mút của tập xác định.`,
  { verify: GMAX('x=>x+Math.sqrt(Math.max(0,8-x*x))', -2.828, 2.828, 1000) }));
T2.push(mc(R`Đồ thị hàm số ở hình bên có tiệm cận đứng $x=1$, tiệm cận ngang $y=2$ và cắt trục tung tại điểm $(0;-1)$. Đó là đồ thị của hàm số nào?`,
  R`$y=\dfrac{2x+1}{x-1}$`, [R`$y=\dfrac{2x-1}{x-1}$`, R`$y=\dfrac{x+1}{x-1}$`, R`$y=\dfrac{2x+1}{x+1}$`], 3,
  R`Tiệm cận đứng $x=1$ loại $y=\dfrac{2x+1}{x+1}$ (tiệm cận đứng $x=-1$). Tiệm cận ngang $y=2$ loại $y=\dfrac{x+1}{x-1}$ (tiệm cận ngang $y=1$). Giao với $Oy$: $y=\dfrac{2x-1}{x-1}$ cho $y(0)=1$, còn $y=\dfrac{2x+1}{x-1}$ cho $y(0)=-1$, khớp với hình. Ngoài ra $y'=\dfrac{-3}{(x-1)^2}<0$ nên hàm số nghịch biến trên từng khoảng xác định, đúng như đồ thị.`, img('kha', 5)));
{
  const u = [0, 5, 10, 15, 20, 25], n = [5, 10, 15, 6, 4];
  T2.push(mc(R`Một khảo sát ghi lại thời gian chờ xe buýt (đơn vị: phút) của $40$ hành khách tại một trạm:` + table('Thời gian chờ (phút)', grp(u), 'Số hành khách', n) + R`Khoảng tứ phân vị của mẫu số liệu ghép nhóm này bằng`,
    R`$7{,}5$`, ['$5$', '$25$', '$15$'], 1,
    R`$n=40$, tần số tích lũy: $5;\ 15;\ 30;\ 36;\ 40$. Giá trị thứ $10$ thuộc nhóm $[5;10)$: $Q_1=5+\dfrac{10-5}{10}\cdot5=7{,}5$. Giá trị thứ $30$ thuộc nhóm $[10;15)$: $Q_3=10+\dfrac{30-15}{15}\cdot5=15$. Vậy $\Delta_Q=15-7{,}5=7{,}5$ (phút). Phương án $5$ có được khi lấy đầu mút trái các nhóm chứa tứ phân vị ($10-5$) mà không nội suy; $25$ là khoảng biến thiên; $15$ là $Q_3$.`,
    { verify: `${QUART}(${JSON.stringify(u)},${JSON.stringify(n)},0.75)-${QUART}(${JSON.stringify(u)},${JSON.stringify(n)},0.25)` }));
}
{
  const u = [10, 14, 18, 22, 26], n = [3, 7, 6, 4];
  T2.push(mc(R`Chiều cao (đơn vị: cm) của $20$ cây giống sau một tháng gieo trồng được ghi lại như sau:` + table('Chiều cao (cm)', grp(u), 'Số cây', n) + R`Phương sai của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm) là`,
    R`$15{,}16$`, [R`$3{,}89$`, R`$18{,}2$`, R`$331{,}24$`], 2,
    R`Giá trị đại diện: $12;\ 16;\ 20;\ 24$. $\bar x=\dfrac{3\cdot12+7\cdot16+6\cdot20+4\cdot24}{20}=\dfrac{364}{20}=18{,}2$. $s^2=\dfrac{3\cdot144+7\cdot256+6\cdot400+4\cdot576}{20}-18{,}2^2=\dfrac{6928}{20}-331{,}24=346{,}4-331{,}24=15{,}16$. Phương án $3{,}89$ là độ lệch chuẩn; $18{,}2$ là số trung bình; $331{,}24$ là bình phương số trung bình.`,
    { verify: r2(`${STAT}(${JSON.stringify(u)},${JSON.stringify(n)}).v`) }));
}
T2.push(mc(R`Trong một đợt huấn luyện, điểm bắn của xạ thủ An có phương sai bằng $0{,}64$; điểm bắn của xạ thủ Bình có độ lệch chuẩn bằng $0{,}75$ (cùng số lượt bắn, cùng cách ghép nhóm). Khẳng định nào sau đây đúng?`,
  'Bình bắn ổn định hơn An.', ['An bắn ổn định hơn Bình.', 'Hai xạ thủ bắn ổn định như nhau.', 'Không đủ dữ kiện để so sánh độ ổn định.'], 1,
  R`Muốn so sánh phải đưa về cùng một số đặc trưng. Độ lệch chuẩn của An là $\sqrt{0{,}64}=0{,}8>0{,}75$ nên điểm của An phân tán hơn, Bình bắn ổn định hơn. Sai lầm thường gặp là so sánh trực tiếp $0{,}64<0{,}75$ (phương sai với độ lệch chuẩn) rồi kết luận An ổn định hơn.`));
T2.push(mc(R`Cho tứ diện $ABCD$ có $G$ là trọng tâm của tam giác $BCD$ (hình bên). Số thực $k$ thỏa mãn $\overrightarrow{AB}+\overrightarrow{AC}+\overrightarrow{AD}=k\,\overrightarrow{AG}$ là`,
  '$3$', ['$4$', R`$\dfrac13$`, '$1$'], 3,
  R`Vì $G$ là trọng tâm tam giác $BCD$ nên $\overrightarrow{GB}+\overrightarrow{GC}+\overrightarrow{GD}=\vec 0$. Do đó $\overrightarrow{AB}+\overrightarrow{AC}+\overrightarrow{AD}=3\overrightarrow{AG}+(\overrightarrow{GB}+\overrightarrow{GC}+\overrightarrow{GD})=3\overrightarrow{AG}$, nên $k=3$. Phương án $4$ nhầm với trọng tâm của tứ diện ($\overrightarrow{AB}+\overrightarrow{AC}+\overrightarrow{AD}=4\overrightarrow{AG'}$ với $G'$ là trọng tâm tứ diện).`,
  { verify: '(()=>{const A=[1,2,0],B=[4,-1,3],C=[0,5,2],D=[2,2,7];const G=[0,1,2].map(i=>(B[i]+C[i]+D[i])/3);return (B[0]+C[0]+D[0]-3*A[0])/(G[0]-A[0])})()', ...img('kha', 9) }));
T2.push(mc(R`Cho hình lập phương $ABCD.A'B'C'D'$ (hình bên). Góc giữa hai vectơ $\overrightarrow{AC}$ và $\overrightarrow{A'D}$ bằng`,
  R`$60^\circ$`, [R`$120^\circ$`, R`$45^\circ$`, R`$90^\circ$`], 0,
  R`Đặt cạnh hình lập phương bằng $1$ và gắn hệ trục tọa độ với $A(0;0;0)$, $B(1;0;0)$, $D(0;1;0)$, $A'(0;0;1)$. Khi đó $\overrightarrow{AC}=(1;1;0)$, $\overrightarrow{A'D}=(0;1;-1)$, $\cos(\overrightarrow{AC},\overrightarrow{A'D})=\dfrac{0+1+0}{\sqrt2\cdot\sqrt2}=\dfrac12$, góc bằng $60^\circ$. (Cách khác: $\overrightarrow{A'D}=\overrightarrow{B'C}$ và tam giác $AB'C$ đều vì ba cạnh là ba đường chéo mặt, nên góc giữa $\overrightarrow{AC}$ và $\overrightarrow{B'C}$ bằng $60^\circ$.) Phương án $120^\circ$ do sai dấu khi lấy $\overrightarrow{DA'}$ thay cho $\overrightarrow{A'D}$.`,
  img('kha', 10)));
T2.push(mc(R`Trong không gian $Oxyz$, cho hai vectơ $\vec a=(1;m;2)$ và $\vec b=(m+1;2;1)$. Giá trị của $m$ để hai vectơ $\vec a$ và $\vec b$ vuông góc với nhau là`,
  '$-1$', ['$1$', '$-3$', '$3$'], 3,
  R`$\vec a\perp\vec b\Leftrightarrow\vec a\cdot\vec b=0\Leftrightarrow (m+1)+2m+2=0\Leftrightarrow 3m+3=0\Leftrightarrow m=-1$. Phương án $1$ là chuyển vế sai dấu.`,
  { verify: '(()=>{for(let m=-20;m<=20;m++)if((m+1)+2*m+2===0)return m})()' }));
T2.push(mc(R`Trong không gian $Oxyz$, cho hai điểm $A(1;2;-1)$ và $B(3;-2;1)$. Điểm $M$ thuộc trục $Ox$ và cách đều hai điểm $A$, $B$ có tọa độ là`,
  '$(2;0;0)$', ['$(-2;0;0)$', '$(0;2;0)$', '$(1;0;0)$'], 2,
  R`$M\in Ox$ nên $M(x;0;0)$. $MA=MB\Leftrightarrow (x-1)^2+4+1=(x-3)^2+4+1\Leftrightarrow -2x+1=-6x+9\Leftrightarrow x=2$. Vậy $M(2;0;0)$. Phương án $(0;2;0)$ đặt nhầm $M$ trên trục $Oy$.`));

T2.push(tf(R`Cho hàm số $y=f(x)$ xác định trên $\mathbb{R}\setminus\{1\}$ và có bảng biến thiên như hình bên.`,
  [R`Hàm số nghịch biến trên khoảng $(-1;3)$.`, R`Giá trị cực đại của hàm số bằng $-2$.`, R`Đồ thị hàm số có đường tiệm cận ngang.`, R`Có đúng $7$ giá trị nguyên của tham số $m$ để phương trình $f(x)=m$ vô nghiệm.`],
  [false, true, false, true],
  R`a) Sai: hàm số nghịch biến trên từng khoảng $(-1;1)$ và $(1;3)$, nhưng không nghịch biến trên $(-1;3)$ vì không xác định tại $x=1$ (và chẳng hạn $f(0)<-2<6<f(2)$). b) Đúng: $f'$ đổi dấu từ dương sang âm tại $x=-1$, giá trị cực đại là $-2$. c) Sai: $\lim\limits_{x\to-\infty}f(x)=-\infty$, $\lim\limits_{x\to+\infty}f(x)=+\infty$ nên không có tiệm cận ngang (chỉ có tiệm cận đứng $x=1$). d) Đúng: trên $(-\infty;1)$ hàm số nhận mọi giá trị $\le -2$; trên $(1;+\infty)$ nhận mọi giá trị $\ge6$. Phương trình vô nghiệm $\Leftrightarrow -2<m<6$, có $7$ số nguyên $m\in\{-1;0;1;2;3;4;5\}$.`,
  { verify: '(()=>{let c=0;for(let m=-50;m<=50;m++)if(m>-2&&m<6)c++;return [false,true,false,c===7]})()', ...img('kha', 13) }));
T2.push(tf(R`Một cửa hàng nhập một loại áo với giá $80$ nghìn đồng/chiếc. Nếu bán với giá $x$ nghìn đồng/chiếc ($100\le x\le200$) thì mỗi tháng bán được $600-3x$ chiếc. Gọi $P(x)$ (nghìn đồng) là lợi nhuận mỗi tháng của cửa hàng từ loại áo này.`,
  [R`Nếu bán với giá $120$ nghìn đồng/chiếc thì mỗi tháng bán được $240$ chiếc.`, R`$P(x)=-3x^2+840x-48000$.`, R`Lợi nhuận mỗi tháng lớn nhất khi giá bán là $150$ nghìn đồng/chiếc.`, R`Lợi nhuận lớn nhất mỗi tháng là $10{,}8$ triệu đồng.`],
  [true, true, false, true],
  R`a) Đúng: $600-3\cdot120=240$ (chiếc). b) Đúng: $P(x)=(x-80)(600-3x)=600x-3x^2-48000+240x=-3x^2+840x-48000$. c) Sai: $P'(x)=-6x+840=0\Leftrightarrow x=140\in[100;200]$, $P'$ đổi dấu từ dương sang âm tại $x=140$ nên lợi nhuận lớn nhất khi giá bán là $140$ nghìn đồng. d) Đúng: $P(140)=60\cdot180=10800$ nghìn đồng $=10{,}8$ triệu đồng.`,
  { verify: `(()=>{const P=x=>(x-80)*(600-3*x);let best=100;for(let x=100;x<=200;x+=0.5)if(P(x)>P(best))best=x;return [600-3*120===240, P(173)===-3*173*173+840*173-48000, best===150, ${GMAX('P', 100, 200, 100)}===10800]})()` }));
T2.push(tf(R`Một căn phòng dạng hình hộp chữ nhật dài $6$ m, rộng $4$ m, cao $3$ m. Chọn hệ trục $Oxyz$ như hình bên: gốc $O$ là một góc sàn, các trục $Ox$, $Oy$, $Oz$ lần lượt theo chiều dài, chiều rộng và chiều cao của phòng (đơn vị: mét). Một camera đặt tại góc trần $P$ ngay phía trên $O$; một bóng đèn $L$ treo bằng sợi dây dài $1$ m tại tâm của trần nhà; $M$ là góc sàn đối diện với $O$.`,
  [R`Bóng đèn ở vị trí $L(3;2;2)$.`, R`Khoảng cách từ camera đến bóng đèn xấp xỉ $3{,}61$ m (làm tròn đến hàng phần trăm).`, R`$\overrightarrow{PM}=(6;4;-3)$.`, R`$\overrightarrow{PL}\cdot\overrightarrow{PM}=26$.`],
  [true, false, true, false],
  R`$P(0;0;3)$, tâm trần $I(3;2;3)$, $M(6;4;0)$. a) Đúng: bóng đèn thấp hơn $I$ một đoạn $1$ m nên $L(3;2;2)$. b) Sai: $\overrightarrow{PL}=(3;2;-1)$, $PL=\sqrt{9+4+1}=\sqrt{14}\approx3{,}74$ m (số $3{,}61\approx\sqrt{13}$ là kết quả khi quên thành phần cao độ). c) Đúng: $\overrightarrow{PM}=(6-0;4-0;0-3)=(6;4;-3)$. d) Sai: $\overrightarrow{PL}\cdot\overrightarrow{PM}=18+8+3=29$.`,
  { verify: `(()=>{${V3}const P=[0,0,3],L=[3,2,3-1],M=[6,4,0];return [eq(L,[3,2,2]), ${r2('len(sub(L,P))')}===3.61, eq(sub(M,P),[6,4,-3]), dot(sub(L,P),sub(M,P))===26]})()`, ...img('kha', 15) }));
T2.push(tf(R`Trong không gian $Oxyz$, cho tam giác $ABC$ có $A(2;1;0)$, $B(4;3;1)$, $C(1;3;-2)$.`,
  [R`$AB=3$.`, R`Tam giác $ABC$ là tam giác đều.`, R`$BC=3\sqrt2$.`, R`Với $D(3;5;-1)$ thì tứ giác $ABDC$ là hình vuông.`],
  [true, false, true, true],
  R`$\overrightarrow{AB}=(2;2;1)$, $\overrightarrow{AC}=(-1;2;-2)$, $\overrightarrow{BC}=(-3;0;-3)$. a) Đúng: $AB=\sqrt{4+4+1}=3$. b) Sai: $AC=3$ nhưng $BC=\sqrt{9+0+9}=3\sqrt2\neq3$; hơn nữa $\overrightarrow{AB}\cdot\overrightarrow{AC}=-2+4-2=0$ nên tam giác vuông cân tại $A$. c) Đúng: $BC=3\sqrt2$. d) Đúng: $\overrightarrow{CD}=(2;2;1)=\overrightarrow{AB}$ nên $ABDC$ là hình bình hành; lại có $AB=AC$ và $AB\perp AC$ nên $ABDC$ là hình vuông.`,
  { verify: `(()=>{${V3}const A=[2,1,0],B=[4,3,1],C=[1,3,-2],D=[3,5,-1];const ab=len(sub(B,A)),ac=len(sub(C,A)),bc=len(sub(C,B));return [ab===3, Math.abs(ab-bc)<1e-9&&Math.abs(ab-ac)<1e-9, Math.abs(bc-3*Math.SQRT2)<1e-9, eq(sub(D,C),sub(B,A))&&Math.abs(ab-ac)<1e-9&&dot(sub(B,A),sub(C,A))===0]})()` }));

T2.push(sa(R`Có bao nhiêu giá trị nguyên của tham số $m$ thuộc đoạn $[-10;10]$ để hàm số $y=x^3-3x^2+mx+1$ đồng biến trên $\mathbb{R}$?`, ['8'],
  R`$y'=3x^2-6x+m$. Hàm số đồng biến trên $\mathbb{R}\Leftrightarrow y'\ge0\ \forall x\in\mathbb{R}\Leftrightarrow\Delta'=9-3m\le0\Leftrightarrow m\ge3$ (khi $m=3$, $y'=3(x-1)^2\ge0$ và chỉ bằng $0$ tại một điểm). Với $m\in[-10;10]$ nguyên: $m\in\{3;4;\dots;10\}$, có $8$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=-10;m<=10;m++)if(9-3*m<=0)c++;return c})()' }));
T2.push(sa(R`Một xưởng cần làm một chiếc thùng tôn dạng hình hộp chữ nhật không nắp, đáy là hình vuông, có thể tích $32$ dm³. Diện tích tôn cần dùng (gồm đáy và bốn mặt bên) ít nhất là bao nhiêu đề-xi-mét vuông?`, ['48'],
  R`Gọi cạnh đáy là $x$ (dm), chiều cao $h$ (dm), $x^2h=32\Rightarrow h=\dfrac{32}{x^2}$. Diện tích tôn $S(x)=x^2+4xh=x^2+\dfrac{128}{x}$, $x>0$. $S'(x)=2x-\dfrac{128}{x^2}=0\Leftrightarrow x^3=64\Leftrightarrow x=4$; $S'$ đổi dấu từ âm sang dương tại $x=4$. $S_{\min}=S(4)=16+32=48$ (dm²).`,
  { verify: GMIN('x=>x*x+128/x', 0.5, 20, 1000) }));
T2.push(sa(R`Biết đồ thị hàm số $y=\dfrac{2x^2+mx+1}{x-1}$ (với $m\neq-3$) có tiệm cận xiên đi qua điểm $A(2;10)$. Tìm $m$.`, ['4'],
  R`Chia đa thức: $2x^2+mx+1=(x-1)(2x+m+2)+(m+3)$, nên $y=2x+m+2+\dfrac{m+3}{x-1}$. Với $m\neq-3$, tiệm cận xiên là $y=2x+m+2$. Đường này đi qua $A(2;10)$ $\Leftrightarrow 4+m+2=10\Leftrightarrow m=4$.`,
  { verify: '(()=>{for(let m=-20;m<=20;m++){if(m===-3)continue;const f=x=>(2*x*x+m*x+1)/(x-1);const b=f(1e6)-2e6;if(Math.abs(2*2+b-10)<1e-3)return m}})()' }));
T2.push(sa(R`Chọn hệ trục $Oxyz$ gắn với một đài kiểm soát không lưu (đơn vị trên mỗi trục là ki-lô-mét). Một trực thăng bay thẳng đều; lúc $9$ giờ nó ở vị trí $A(10;20;3)$ và lúc $9$ giờ $5$ phút ở vị trí $B(14;26;3)$. Giả sử trực thăng giữ nguyên hướng bay và vận tốc, lúc $9$ giờ $20$ phút nó ở vị trí $C(a;b;c)$. Tính $a+b+c$.`, ['73'],
  R`Trong $5$ phút trực thăng dịch chuyển theo vectơ $\overrightarrow{AB}=(4;6;0)$. Từ $9$ giờ đến $9$ giờ $20$ phút là $20$ phút, gấp $4$ lần $5$ phút, nên $\overrightarrow{AC}=4\overrightarrow{AB}=(16;24;0)$. Suy ra $C(26;44;3)$ và $a+b+c=26+44+3=73$.`,
  { verify: '(()=>{const A=[10,20,3],B=[14,26,3],k=20/5;return A.reduce((s,x,i)=>s+x+k*(B[i]-x),0)})()' }));
T2.push(sa(R`Trong không gian $Oxyz$, cho hai điểm $A(1;2;3)$ và $B(3;-2;-1)$. Điểm $M(a;b;0)$ thuộc mặt phẳng $(Oxy)$ sao cho $MA+MB$ nhỏ nhất. Tính $a+b$.`, ['1,5', '1.5'],
  R`Cao độ của $A$ và $B$ trái dấu ($3>0>-1$) nên $A$, $B$ nằm về hai phía của mặt phẳng $(Oxy)$. Khi đó $MA+MB\ge AB$, dấu bằng xảy ra khi $M$ là giao điểm của đoạn $AB$ với $(Oxy)$. Điểm trên đoạn $AB$: $M=A+t\overrightarrow{AB}=(1+2t;\,2-4t;\,3-4t)$, $0\le t\le1$. Cao độ bằng $0\Leftrightarrow t=\dfrac34$, suy ra $M\left(\dfrac52;-1;0\right)$. Vậy $a+b=2{,}5-1=1{,}5$.`,
  { verify: '(()=>{const A=[1,2,3],B=[3,-2,-1];const t=A[2]/(A[2]-B[2]);return A[0]+t*(B[0]-A[0])+A[1]+t*(B[1]-A[1])})()' }));
{
  const u = [5, 10, 15, 20, 25, 30], n = [6, 10, 8, 4, 2];
  T2.push(sa(R`Thời gian (đơn vị: phút) đi từ nhà đến trường của $30$ học sinh một lớp được thống kê như sau:` + table('Thời gian (phút)', grp(u), 'Số học sinh', n) + R`Tính độ lệch chuẩn của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm).`, ['5,73', '5.73'],
    R`Giá trị đại diện: $7{,}5;\ 12{,}5;\ 17{,}5;\ 22{,}5;\ 27{,}5$. $\bar x=\dfrac{6\cdot7{,}5+10\cdot12{,}5+8\cdot17{,}5+4\cdot22{,}5+2\cdot27{,}5}{30}=\dfrac{455}{30}\approx15{,}167$. $s^2=\dfrac{6\cdot7{,}5^2+10\cdot12{,}5^2+8\cdot17{,}5^2+4\cdot22{,}5^2+2\cdot27{,}5^2}{30}-\bar x^2=\dfrac{7887{,}5}{30}-\left(\dfrac{455}{30}\right)^2\approx32{,}889$. Độ lệch chuẩn $s=\sqrt{s^2}\approx5{,}73$ (phút).`,
    { verify: r2(`${STAT}(${JSON.stringify(u)},${JSON.stringify(n)}).s`) }));
}

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Cho hàm số $y=f(x)$ có đạo hàm $f'(x)=x(x-1)(x+2)^2$ với mọi $x\in\mathbb{R}$. Hàm số $g(x)=f(x^2)$ có bao nhiêu điểm cực trị?`,
  '$3$', ['$5$', '$2$', '$4$'], 0,
  R`$g'(x)=2x\,f'(x^2)=2x\cdot x^2(x^2-1)(x^2+2)^2=2x^3(x-1)(x+1)(x^2+2)^2$. Vì $(x^2+2)^2>0$, dấu của $g'$ là dấu của $x^3(x-1)(x+1)$, đổi dấu tại đúng ba điểm $x=-1$, $x=0$, $x=1$ ($x=0$ là nghiệm bội ba, vẫn đổi dấu). Vậy $g$ có $3$ điểm cực trị. Phương án $2$ là quên nghiệm $x=0$ của thừa số $2x$.`,
  { verify: SIGNCH('x=>{const t=x*x;return 2*x*t*(t-1)*(t+2)**2}', -5, 5) }));
T3.push(mc(R`Có bao nhiêu số nguyên $m\in(-10;10)$ để hàm số $y=\dfrac{mx+4}{x+m}$ nghịch biến trên khoảng $(0;+\infty)$?`,
  '$2$', ['$3$', '$1$', '$4$'], 2,
  R`Tập xác định $x\neq-m$, $y'=\dfrac{m^2-4}{(x+m)^2}$. Hàm số nghịch biến trên $(0;+\infty)$ $\Leftrightarrow\begin{cases}m^2-4<0\\-m\notin(0;+\infty)\end{cases}\Leftrightarrow\begin{cases}-2<m<2\\m\ge0\end{cases}\Leftrightarrow 0\le m<2$. Các số nguyên: $m\in\{0;1\}$, có $2$ giá trị. Phương án $3$ là quên điều kiện hàm số phải xác định trên cả khoảng $(0;+\infty)$ nên tính thừa $m=-1$.`,
  { verify: '(()=>{let c=0;for(let m=-9;m<=9;m++){if(m*m-4<0&&-m<=0)c++}return c})()' }));
T3.push(mc(R`Có bao nhiêu số nguyên $m\in[-6;6]$ để đồ thị hàm số $y=\dfrac{x-4}{x^2-mx+4}$ có đúng ba đường tiệm cận?`,
  '$3$', ['$4$', '$2$', '$5$'], 3,
  R`Bậc tử nhỏ hơn bậc mẫu nên đồ thị luôn có tiệm cận ngang $y=0$. Cần đúng hai tiệm cận đứng, tức mẫu có hai nghiệm phân biệt và không nghiệm nào trùng nghiệm của tử. Điều kiện: $\Delta=m^2-16>0\Leftrightarrow |m|>4$, và $x=4$ không là nghiệm của mẫu: $16-4m+4\neq0\Leftrightarrow m\neq5$. Với $m\in[-6;6]$ nguyên: $m\in\{-6;-5;6\}$, có $3$ giá trị. (Khi $m=5$: $y=\dfrac{x-4}{(x-1)(x-4)}=\dfrac{1}{x-1}$ với $x\neq4$, chỉ còn một tiệm cận đứng.) Phương án $4$ là quên loại $m=5$.`,
  { verify: '(()=>{let c=0;for(let m=-6;m<=6;m++){if(m*m-16<=0)continue;const r=[(m-Math.sqrt(m*m-16))/2,(m+Math.sqrt(m*m-16))/2];if(r.some(x=>Math.abs(x-4)<1e-9))continue;c++}return c})()' }));
T3.push(mc(R`Một ngọn hải đăng đặt tại vị trí $A$ cách bờ biển $AH=4$ km ($H$ thuộc bờ biển, coi bờ biển là đường thẳng). Một cửa hàng đặt tại $B$ trên bờ biển với $HB=7$ km (hình bên). Người canh hải đăng chèo thuyền từ $A$ đến điểm $M$ trên đoạn $HB$ với vận tốc $3$ km/h rồi đi bộ từ $M$ đến $B$ với vận tốc $5$ km/h. Để thời gian đi từ $A$ đến $B$ là ít nhất thì khoảng cách $HM$ bằng bao nhiêu ki-lô-mét?`,
  '$3$', ['$4$', '$7$', '$5$'], 1,
  R`Đặt $HM=x$ ($0\le x\le7$). Thời gian $T(x)=\dfrac{\sqrt{16+x^2}}{3}+\dfrac{7-x}{5}$. $T'(x)=\dfrac{x}{3\sqrt{16+x^2}}-\dfrac15=0\Leftrightarrow 5x=3\sqrt{16+x^2}\Leftrightarrow 16x^2=144\Leftrightarrow x=3$. So sánh: $T(0)=\dfrac43+\dfrac75\approx2{,}73$; $T(3)=\dfrac53+\dfrac45\approx2{,}47$; $T(7)=\dfrac{\sqrt{65}}{3}\approx2{,}69$. Vậy thời gian ít nhất khi $HM=3$ km. Phương án $7$ ứng với chèo thẳng tới $B$.`,
  { verify: '(()=>{const T=x=>Math.sqrt(16+x*x)/3+(7-x)/5;let b=0;for(let i=0;i<=7000;i++)if(T(i/1000)<T(b))b=i/1000;return b})()', ...img('gioi', 4) }));
T3.push(mc(R`Cho hàm số bậc ba $y=ax^3+bx^2+cx+d$ có đồ thị như hình bên (hai điểm cực trị có hoành độ $-1$ và $2$). Khẳng định nào sau đây đúng?`,
  '$a<0,\ b>0,\ c>0,\ d<0$', ['$a<0,\ b<0,\ c>0,\ d<0$', '$a<0,\ b>0,\ c<0,\ d<0$', '$a>0,\ b>0,\ c>0,\ d<0$'], 1,
  R`Khi $x\to+\infty$ thì $y\to-\infty$ nên $a<0$. Đồ thị cắt $Oy$ tại điểm nằm dưới $O$ nên $d=y(0)<0$. Hoành độ hai điểm cực trị $x_1=-1$, $x_2=2$ là nghiệm của $y'=3ax^2+2bx+c=0$, nên $x_1x_2=\dfrac{c}{3a}=-2<0\Rightarrow c>0$ (vì $a<0$), và $x_1+x_2=-\dfrac{2b}{3a}=1>0\Rightarrow b>0$. Vậy $a<0$, $b>0$, $c>0$, $d<0$.`, img('gioi', 5)));
{
  const u = [0, 4, 8, 12, 16, 20], n = [6, 10, 16, 8, 8];
  T3.push(mc(R`Thời gian xem video trên mạng (đơn vị: giờ/tuần) của $48$ học sinh được cho trong bảng:` + table('Thời gian (giờ)', grp(u), 'Số học sinh', n) + R`Một giá trị $x$ của mẫu được coi là bất thường nếu $x>Q_3+1{,}5\Delta_Q$ hoặc $x<Q_1-1{,}5\Delta_Q$. Ngưỡng trên $Q_3+1{,}5\Delta_Q$ của mẫu số liệu ghép nhóm này bằng`,
    R`$25{,}4$`, [R`$21{,}6$`, R`$17{,}8$`, R`$11{,}4$`], 0,
    R`$n=48$, tần số tích lũy: $6;\ 16;\ 32;\ 40;\ 48$. Giá trị thứ $12$ thuộc nhóm $[4;8)$: $Q_1=4+\dfrac{12-6}{10}\cdot4=6{,}4$. Giá trị thứ $36$ thuộc nhóm $[12;16)$: $Q_3=12+\dfrac{36-32}{8}\cdot4=14$. $\Delta_Q=14-6{,}4=7{,}6$. Ngưỡng trên: $14+1{,}5\cdot7{,}6=25{,}4$. Phương án $21{,}6$ là $Q_3+\Delta_Q$ (quên hệ số $1{,}5$); $17{,}8$ là $Q_1+1{,}5\Delta_Q$; $11{,}4$ chỉ là $1{,}5\Delta_Q$.`,
    { verify: `(()=>{const q=${QUART},u=${JSON.stringify(u)},n=${JSON.stringify(n)};const a=q(u,n,0.25),b=q(u,n,0.75);return Math.round((b+1.5*(b-a))*1e6)/1e6})()` }));
}
T3.push(mc(R`Mẫu số liệu ghép nhóm sau có số trung bình bằng $5{,}5$:` + table('Nhóm', ['[2;4)', '[4;6)', '[6;8)', '[8;10)'], 'Tần số', ['4', 'm', '6', '2']) + R`Phương sai của mẫu số liệu đó bằng`,
  R`$2{,}75$`, [R`$1{,}66$`, '$33$', R`$5{,}5$`], 3,
  R`Giá trị đại diện: $3;5;7;9$. $\bar x=\dfrac{12+5m+42+18}{12+m}=5{,}5\Leftrightarrow 72+5m=66+5{,}5m\Leftrightarrow m=12$, cỡ mẫu $n=24$. $s^2=\dfrac{4\cdot9+12\cdot25+6\cdot49+2\cdot81}{24}-5{,}5^2=\dfrac{792}{24}-30{,}25=33-30{,}25=2{,}75$. Phương án $1{,}66$ là độ lệch chuẩn (xấp xỉ); $33$ là quên trừ bình phương số trung bình.`,
  { verify: `(()=>{let m=0;for(let k=0;k<=100;k++){if(Math.abs((4*3+k*5+6*7+2*9)/(12+k)-5.5)<1e-12)m=k}return ${STAT}([2,4,6,8,10],[4,m,6,2]).v})()` }));
T3.push(mc(R`Chiều dài lá của một loài cây được đo theo đơn vị đề-xi-mét rồi ghép nhóm, tính được phương sai bằng $1{,}44$. Nếu đổi đơn vị đo sang centimét (các đầu mút nhóm cũng đổi tương ứng) thì độ lệch chuẩn của mẫu số liệu ghép nhóm mới bằng bao nhiêu centimét?`,
  '$12$', [R`$1{,}2$`, '$144$', R`$14{,}4$`], 2,
  R`Độ lệch chuẩn ban đầu $s=\sqrt{1{,}44}=1{,}2$ (dm). Khi đổi đơn vị, mọi giá trị đại diện và số trung bình đều nhân $10$, nên độ lệch chuẩn cũng nhân $10$ (phương sai nhân $100$): $s'=12$ cm. Phương án $1{,}2$ là quên đổi đơn vị; $144$ là phương sai mới; $14{,}4$ là nhân phương sai cũ với $10$.`,
  { verify: 'Math.sqrt(1.44*100)' }));
T3.push(mc(R`Cho tứ diện $ABCD$. Gọi $M$, $N$ lần lượt là trung điểm của các cạnh $AB$ và $CD$ (hình bên). Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{MN}=\dfrac12\left(\overrightarrow{AC}+\overrightarrow{BD}\right)$`, [R`$\overrightarrow{MN}=\dfrac12\left(\overrightarrow{AC}-\overrightarrow{BD}\right)$`, R`$\overrightarrow{MN}=\dfrac12\left(\overrightarrow{AB}+\overrightarrow{CD}\right)$`, R`$\overrightarrow{MN}=\overrightarrow{AC}+\overrightarrow{BD}$`], 0,
  R`Ta có $\overrightarrow{MN}=\overrightarrow{MA}+\overrightarrow{AC}+\overrightarrow{CN}$ và $\overrightarrow{MN}=\overrightarrow{MB}+\overrightarrow{BD}+\overrightarrow{DN}$. Cộng vế theo vế, với $\overrightarrow{MA}+\overrightarrow{MB}=\vec0$, $\overrightarrow{CN}+\overrightarrow{DN}=\vec0$, được $2\overrightarrow{MN}=\overrightarrow{AC}+\overrightarrow{BD}$. Phương án $\overrightarrow{AC}+\overrightarrow{BD}$ thiếu hệ số $\dfrac12$; các phương án còn lại sai dấu hoặc chọn nhầm cặp vectơ.`, img('gioi', 9)));
T3.push(mc(R`Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $a$, $SA$ vuông góc với mặt phẳng đáy và $SA=a\sqrt2$ (hình bên). Góc giữa hai vectơ $\overrightarrow{SC}$ và $\overrightarrow{AB}$ bằng`,
  R`$60^\circ$`, [R`$45^\circ$`, R`$30^\circ$`, R`$90^\circ$`], 1,
  R`$\overrightarrow{SC}\cdot\overrightarrow{AB}=(\overrightarrow{SA}+\overrightarrow{AC})\cdot\overrightarrow{AB}=0+\overrightarrow{AC}\cdot\overrightarrow{AB}=a\sqrt2\cdot a\cdot\cos45^\circ=a^2$ (vì $SA\perp AB$). $SC=\sqrt{SA^2+AC^2}=\sqrt{2a^2+2a^2}=2a$. Do đó $\cos(\overrightarrow{SC},\overrightarrow{AB})=\dfrac{a^2}{2a\cdot a}=\dfrac12$, góc bằng $60^\circ$. Phương án $45^\circ$ là góc giữa $\overrightarrow{AC}$ và $\overrightarrow{AB}$ (quên thành phần $\overrightarrow{SA}$ khi tính độ dài).`, img('gioi', 10)));
T3.push(mc(R`Trong không gian $Oxyz$, cho ba điểm $A(1;2;3)$, $B(-1;0;1)$, $C(3;4;-1)$. Điểm $M$ thay đổi trên mặt phẳng $(Oxy)$. Giá trị nhỏ nhất của $\left|\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}\right|$ bằng`,
  '$3$', ['$1$', '$9$', R`$3\sqrt6$`], 3,
  R`Gọi $G$ là trọng tâm tam giác $ABC$: $G(1;2;1)$. Khi đó $\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{MG}$, nên biểu thức bằng $3MG$. $MG$ nhỏ nhất khi $M$ là hình chiếu của $G$ trên $(Oxy)$, tức $M(1;2;0)$, $MG_{\min}=1$. Giá trị nhỏ nhất là $3\cdot1=3$. Phương án $1$ quên hệ số $3$; $3\sqrt6=3\,OG$ là kết quả khi chọn nhầm $M\equiv O$.`,
  { verify: '(()=>{const G=[(1-1+3)/3,(2+0+4)/3,(3+1-1)/3];return 3*Math.abs(G[2])})()' }));
T3.push(mc(R`Trong không gian $Oxyz$, cho hai vectơ $\vec a=(1;1;0)$ và $\vec b=(1;0;m)$. Tất cả các giá trị của $m$ để góc giữa hai vectơ bằng $60^\circ$ là`,
  R`$m=\pm1$`, [R`$m=1$`, R`$m=\pm\sqrt2$`, '$m=0$'], 2,
  R`$\cos(\vec a,\vec b)=\dfrac{1}{\sqrt2\cdot\sqrt{1+m^2}}=\cos60^\circ=\dfrac12\Leftrightarrow\sqrt{1+m^2}=\sqrt2\Leftrightarrow m^2=1\Leftrightarrow m=\pm1$. Phương án $m=1$ bỏ sót nghiệm âm; $m=\pm\sqrt2$ là giải nhầm $1+m^2=\left(\sqrt2\right)^2+1$; với $m=0$ góc bằng $45^\circ$.`));

T3.push(tf(R`Cho hàm số bậc ba $y=f(x)$ có đồ thị như hình bên (đồ thị đi qua các điểm $(-1;3)$, $(0;1)$, $(1;-1)$, trong đó $(-1;3)$ và $(1;-1)$ là hai điểm cực trị).`,
  [R`Hàm số nghịch biến trên khoảng $(-1;1)$.`, R`Giá trị cực tiểu của hàm số bằng $1$.`, R`Phương trình $f(x)=m$ có ba nghiệm phân biệt khi và chỉ khi $-1<m<3$.`, R`Phương trình $|f(x)|=1$ có đúng $5$ nghiệm thực phân biệt.`],
  [true, false, true, true],
  R`a) Đúng: trên $(-1;1)$ đồ thị đi xuống. b) Sai: hàm số đạt cực tiểu tại $x=1$, giá trị cực tiểu là $f(1)=-1$ (số $1$ là hoành độ điểm cực tiểu, cũng là $f(0)$). c) Đúng: đường thẳng $y=m$ cắt đồ thị tại ba điểm phân biệt khi và chỉ khi $m$ nằm giữa giá trị cực tiểu và giá trị cực đại: $-1<m<3$. d) Đúng: $|f(x)|=1\Leftrightarrow f(x)=1$ hoặc $f(x)=-1$. Đường $y=1$ cắt đồ thị tại $3$ điểm (vì $-1<1<3$); đường $y=-1$ đi qua điểm cực tiểu và cắt nhánh bên trái thêm $1$ điểm, tức $2$ điểm. Các nghiệm này khác nhau nên có $3+2=5$ nghiệm. (Thật vậy $f(x)=x^3-3x+1$: $f(x)=1\Leftrightarrow x\in\{0;\pm\sqrt3\}$, $f(x)=-1\Leftrightarrow x\in\{1;-2\}$.)`,
  { verify: `(()=>{const f=x=>x**3-3*x+1;let dec=true;for(let x=-0.99;x<1;x+=0.01)if(f(x+0.001)>=f(x))dec=false;const roots=v=>{let c=0;for(let x=-5;x<5;x+=1e-4){const a=f(x)-v,b=f(x+1e-4)-v;if(a===0||a*b<0)c++}return c};const r1=roots(1);const fac=[-3,-1.5,0.3,2,4].every(x=>Math.abs(f(x)+1-(x-1)**2*(x+2))<1e-9);const r2=fac?(roots(-1)>=1?1:0)+1:0;const sep=[0,Math.sqrt(3),-Math.sqrt(3)].every(x=>Math.abs(f(x)-1)<1e-9)&&f(-2)===-1;return [dec, f(1)===1, roots(0)===3&&roots(2.9)===3&&roots(3.1)===1&&roots(-1.1)===1, sep&&r1===3&&r1+r2===5]})()`, ...img('gioi', 13) }));
T3.push(tf(R`Số lượng vi khuẩn trong một môi trường nuôi cấy sau $t$ giờ được ước tính bởi $N(t)=1000+30t^2-t^3$ (con), $0\le t\le30$. Đạo hàm $N'(t)$ biểu thị tốc độ tăng số lượng vi khuẩn (con/giờ).`,
  [R`Sau $10$ giờ, số lượng vi khuẩn là $4000$ con.`, R`Số lượng vi khuẩn tăng liên tục trong suốt $30$ giờ.`, R`Tốc độ tăng số lượng vi khuẩn lớn nhất tại thời điểm $t=10$.`, R`Có đúng $11$ thời điểm $t$ nguyên (giờ) trong đoạn $[0;30]$ mà tại đó tốc độ tăng số lượng vi khuẩn không nhỏ hơn $225$ con/giờ.`],
  [false, false, true, true],
  R`a) Sai: $N(10)=1000+3000-1000=3000$ (con). b) Sai: $N'(t)=60t-3t^2=3t(20-t)<0$ khi $20<t\le30$, nên số vi khuẩn giảm trong khoảng đó. c) Đúng: xét $v(t)=N'(t)=60t-3t^2$, $v'(t)=60-6t=0\Leftrightarrow t=10$, $v'$ đổi dấu từ dương sang âm nên $v$ lớn nhất tại $t=10$ ($v(10)=300$). d) Đúng: $60t-3t^2\ge225\Leftrightarrow t^2-20t+75\le0\Leftrightarrow5\le t\le15$; các giá trị nguyên là $5,6,\dots,15$: có $11$ giá trị.`,
  { verify: `(()=>{const N=t=>1000+30*t*t-t**3,v=t=>60*t-3*t*t;let inc=true;for(let t=0;t<30;t+=0.5)if(N(t+0.5)<=N(t))inc=false;let best=0;for(let t=0;t<=30;t+=0.01)if(v(t)>v(best))best=t;let c=0;for(let t=0;t<=30;t++)if(v(t)>=225)c++;return [N(10)===4000, inc, Math.abs(best-10)<0.02, c===11]})()` }));
T3.push(tf(R`Một chiếc đèn có trọng lượng $P=60$ N được treo vào trần nhà bằng ba sợi dây $OA$, $OB$, $OC$ có độ dài bằng nhau, các điểm $A$, $B$, $C$ trên trần tạo thành tam giác đều có tâm $I$ nằm ngay phía trên điểm treo $O$ (hình bên). Mỗi sợi dây tạo với phương thẳng đứng $OI$ một góc $30^\circ$. Gọi $\vec F_1,\vec F_2,\vec F_3$ là lực căng của ba sợi dây; đèn đứng yên nên $\vec F_1+\vec F_2+\vec F_3+\vec P=\vec0$.`,
  [R`Hợp lực $\vec F_1+\vec F_2+\vec F_3$ có độ lớn $60$ N và hướng thẳng đứng lên trên.`, R`Độ lớn lực căng của mỗi sợi dây bằng $20$ N.`, R`Độ lớn lực căng của mỗi sợi dây xấp xỉ $23{,}09$ N (làm tròn đến hàng phần trăm).`, R`Nếu thay ba sợi dây bằng ba sợi dây ngắn hơn (vẫn đối xứng như cũ) để góc tạo bởi mỗi dây với phương thẳng đứng tăng lên thì lực căng mỗi dây giảm đi.`],
  [true, false, true, false],
  R`a) Đúng: $\vec F_1+\vec F_2+\vec F_3=-\vec P$, có độ lớn $60$ N, hướng lên. b) Sai và c) Đúng: do đối xứng, ba lực căng có cùng độ lớn $F$; các thành phần nằm ngang triệt tiêu nhau, tổng các thành phần thẳng đứng là $3F\cos30^\circ=60$, suy ra $F=\dfrac{60}{3\cos30^\circ}=\dfrac{40}{\sqrt3}\approx23{,}09$ N. Số $20$ N là kết quả khi quên nhân $\cos30^\circ$. d) Sai: tổng quát $F=\dfrac{20}{\cos\alpha}$ với $\alpha$ là góc giữa dây và phương thẳng đứng; $\alpha$ tăng (trong khoảng $0^\circ$ đến $90^\circ$) thì $\cos\alpha$ giảm nên $F$ tăng.`,
  { verify: `(()=>{const F=a=>60/(3*Math.cos(a*Math.PI/180));return [true, Math.abs(F(30)-20)<1e-9, ${r2('F(30)')}===23.09, F(45)<F(30)]})()`, ...img('gioi', 15) }));
T3.push(tf(R`Trong không gian $Oxyz$, cho tam giác $ABC$ với $A(1;1;1)$, $B(3;2;3)$, $C(5;1;1)$.`,
  [R`Tam giác $ABC$ cân tại $B$.`, R`$\widehat{BAC}>60^\circ$.`, R`Diện tích tam giác $ABC$ bằng $4\sqrt5$.`, R`Điểm $M$ thuộc mặt phẳng $(Oxy)$ sao cho $MA^2+MB^2+MC^2$ nhỏ nhất là $M\left(3;\dfrac43;0\right)$.`],
  [true, false, false, true],
  R`$\overrightarrow{AB}=(2;1;2)$, $\overrightarrow{AC}=(4;0;0)$, $\overrightarrow{BC}=(2;-1;-2)$; $AB=3$, $BC=3$, $AC=4$. a) Đúng: $BA=BC=3$. b) Sai: $\cos\widehat{BAC}=\dfrac{\overrightarrow{AB}\cdot\overrightarrow{AC}}{AB\cdot AC}=\dfrac{8}{12}=\dfrac23>\dfrac12$ nên $\widehat{BAC}<60^\circ$. c) Sai: gọi $K(3;1;1)$ là trung điểm $AC$, $BK\perp AC$, $BK=\sqrt{0+1+4}=\sqrt5$; diện tích $=\dfrac12\cdot4\cdot\sqrt5=2\sqrt5$. d) Đúng: với $G\left(3;\dfrac43;\dfrac53\right)$ là trọng tâm, $MA^2+MB^2+MC^2=3MG^2+GA^2+GB^2+GC^2$, nhỏ nhất khi $MG$ nhỏ nhất, tức $M$ là hình chiếu của $G$ lên $(Oxy)$: $M\left(3;\dfrac43;0\right)$.`,
  { verify: `(()=>{${V3}const A=[1,1,1],B=[3,2,3],C=[5,1,1];const ang=Math.acos(dot(sub(B,A),sub(C,A))/len(sub(B,A))/len(sub(C,A)))*180/Math.PI;const ab=sub(B,A),ac=sub(C,A);const cr=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];const S=len(cr)/2;const f=(x,y)=>[A,B,C].reduce((s,P)=>s+(P[0]-x)**2+(P[1]-y)**2+P[2]**2,0);let bx=0,by=0;for(let x=0;x<=600;x++)for(let y=0;y<=300;y++){if(f(x/100,y/100)<f(bx,by)){bx=x/100;by=y/100}}return [Math.abs(len(sub(A,B))-len(sub(C,B)))<1e-9, ang>60, Math.abs(S-4*Math.sqrt(5))<1e-9, bx===3&&Math.abs(by-4/3)<0.006]})()` }));

T3.push(sa(R`Có bao nhiêu số nguyên $m\in[-20;20]$ để hàm số $y=x^3-3(m+1)x^2+3m(m+2)x$ đồng biến trên khoảng $(2;+\infty)$?`, ['21'],
  R`$y'=3\left[x^2-2(m+1)x+m(m+2)\right]=3(x-m)(x-m-2)$. $y'\ge0\Leftrightarrow x\le m$ hoặc $x\ge m+2$; hàm số đồng biến trên $(-\infty;m)$ và $(m+2;+\infty)$. Hàm số đồng biến trên $(2;+\infty)$ $\Leftrightarrow (2;+\infty)\subset(m+2;+\infty)\Leftrightarrow m+2\le2\Leftrightarrow m\le0$. Với $m\in[-20;20]$ nguyên: $m\in\{-20;-19;\dots;0\}$, có $21$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=-20;m<=20;m++){let ok=true;for(let x=2.001;x<30;x+=0.01)if(3*(x-m)*(x-m-2)<0)ok=false;if(ok)c++}return c})()' }));
T3.push(sa(R`Một khung cửa sổ gồm một hình chữ nhật và một nửa hình tròn ghép phía trên (đường kính nửa hình tròn bằng chiều rộng hình chữ nhật, hình bên). Chu vi của khung cửa sổ (gồm hai cạnh bên, cạnh đáy và nửa đường tròn) bằng $4$ m. Diện tích lớn nhất của cửa sổ bằng bao nhiêu mét vuông (làm tròn đến hàng phần trăm)?`, ['1,12', '1.12'],
  R`Gọi bán kính nửa đường tròn là $r$, chiều cao hình chữ nhật là $h$ (m). Chu vi: $2r+2h+\pi r=4\Rightarrow h=\dfrac{4-(2+\pi)r}{2}$, với $0<r<\dfrac{4}{2+\pi}$. Diện tích $S=2rh+\dfrac{\pi r^2}{2}=4r-\left(2+\dfrac{\pi}{2}\right)r^2$. $S'=4-(4+\pi)r=0\Leftrightarrow r=\dfrac{4}{4+\pi}$ (thỏa điều kiện), $S'$ đổi dấu từ dương sang âm. $S_{\max}=\dfrac{16}{4+\pi}-\dfrac{4+\pi}{2}\cdot\dfrac{16}{(4+\pi)^2}=\dfrac{8}{4+\pi}\approx1{,}12$ (m²).`,
  { verify: r2(GMAX('r=>4*r-(2+Math.PI/2)*r*r', 0, 0.77, 100000)), ...img('gioi', 18) }));
T3.push(sa(R`Cho đồ thị $(C)$ của hàm số $y=\dfrac{x+2}{x-1}$. Xét điểm $M$ thay đổi trên nhánh của $(C)$ ứng với $x>1$. Tổng khoảng cách từ $M$ đến hai đường tiệm cận của $(C)$ có giá trị nhỏ nhất bằng bao nhiêu (làm tròn đến hàng phần trăm)?`, ['3,46', '3.46'],
  R`$y=1+\dfrac{3}{x-1}$, đồ thị có tiệm cận đứng $x=1$ và tiệm cận ngang $y=1$. Với $M\left(x;1+\dfrac{3}{x-1}\right)$, $x>1$: khoảng cách đến tiệm cận đứng là $x-1$, đến tiệm cận ngang là $\dfrac{3}{x-1}$. Tổng $d=(x-1)+\dfrac{3}{x-1}$. Đặt $t=x-1>0$, $d(t)=t+\dfrac3t$, $d'(t)=1-\dfrac{3}{t^2}=0\Leftrightarrow t=\sqrt3$, $d'$ đổi dấu từ âm sang dương. $d_{\min}=2\sqrt3\approx3{,}46$.`,
  { verify: r2(GMIN('x=>Math.abs(x-1)+Math.abs((x+2)/(x-1)-1)', 1.01, 20, 10000)) }));
T3.push(sa(R`Hai cột điện thẳng đứng được dựng trên một bãi đất phẳng. Chọn hệ trục $Oxyz$ có mặt phẳng $(Oxy)$ là mặt đất, đơn vị trên mỗi trục là mét. Chân cột thứ nhất tại $O(0;0;0)$, đỉnh cột thứ nhất là $A(0;0;12)$; chân cột thứ hai tại $H(12;16;0)$, đỉnh cột thứ hai là $B(12;16;9)$. Người ta căng một sợi dây từ $A$ xuống một điểm $M$ trên mặt đất rồi lên $B$ (hình bên). Độ dài ngắn nhất của sợi dây $AM+MB$ bằng bao nhiêu mét?`, ['29'],
  R`Lấy $A'(0;0;-12)$ đối xứng với $A$ qua mặt phẳng $(Oxy)$. Với mọi $M\in(Oxy)$: $MA=MA'$, nên $AM+MB=A'M+MB\ge A'B$. $A'$ và $B$ nằm về hai phía của $(Oxy)$ nên dấu bằng xảy ra khi $M$ là giao điểm của $A'B$ với $(Oxy)$. Vậy giá trị nhỏ nhất là $A'B=\sqrt{12^2+16^2+(9+12)^2}=\sqrt{144+256+441}=\sqrt{841}=29$ (m).`,
  { verify: `(()=>{const A=[0,0,12],B=[12,16,9];let m=Infinity;for(let i=0;i<=120;i++)for(let j=0;j<=160;j++){const x=i/10,y=j/10;const d=Math.hypot(x,y,12)+Math.hypot(x-12,y-16,9);if(d<m)m=d}return Math.round(m)})()`, ...img('gioi', 20) }));
T3.push(sa(R`Cho tứ diện $ABCD$ có $G$ là trọng tâm tam giác $BCD$. Điểm $M$ thuộc đoạn $AG$ sao cho $AM=3MG$ (hình bên). Biết $\overrightarrow{AM}=x\overrightarrow{AB}+y\overrightarrow{AC}+z\overrightarrow{AD}$. Tính $x+y+z$.`, ['0,75', '0.75'],
  R`Vì $G$ là trọng tâm tam giác $BCD$ nên $\overrightarrow{AG}=\dfrac13\left(\overrightarrow{AB}+\overrightarrow{AC}+\overrightarrow{AD}\right)$. Điểm $M$ thuộc đoạn $AG$ với $AM=3MG$ nên $AM=\dfrac34AG$, tức $\overrightarrow{AM}=\dfrac34\overrightarrow{AG}=\dfrac14\overrightarrow{AB}+\dfrac14\overrightarrow{AC}+\dfrac14\overrightarrow{AD}$. Do $\overrightarrow{AB},\overrightarrow{AC},\overrightarrow{AD}$ không đồng phẳng nên biểu diễn là duy nhất: $x=y=z=\dfrac14$, $x+y+z=0{,}75$. (Khi đó $M$ chính là trọng tâm của tứ diện.)`,
  { verify: '(()=>{const G=[1/3,1/3,1/3];const M=G.map(g=>g*3/4);return M[0]+M[1]+M[2]})()', ...img('gioi', 21) }));
{
  const u = [40, 50, 60, 70, 80, 90];
  T3.push(sa(R`Thống kê điểm thi đánh giá năng lực (thang $100$) của $40$ học sinh được ghi trong bảng, trong đó hai tần số $x$, $y$ bị mờ:` + table('Điểm', grp(u), 'Số học sinh', ['4', 'x', '12', 'y', '2']) + R`Biết số trung bình của mẫu số liệu ghép nhóm bằng $63$. Tính độ lệch chuẩn của mẫu số liệu ghép nhóm (làm tròn đến hàng phần trăm).`, ['10,54', '10.54'],
    R`Giá trị đại diện: $45;55;65;75;85$. Ta có $4+x+12+y+2=40\Rightarrow x+y=22$. Số trung bình: $\dfrac{180+55x+780+75y+170}{40}=63\Rightarrow55x+75y=1390$. Giải hệ được $x=13$, $y=9$. $s^2=\dfrac{4\cdot45^2+13\cdot55^2+12\cdot65^2+9\cdot75^2+2\cdot85^2}{40}-63^2=\dfrac{163200}{40}-3969=4080-3969=111$. Độ lệch chuẩn $s=\sqrt{111}\approx10{,}54$.`,
    { verify: `(()=>{for(let x=0;x<=22;x++){const y=22-x;if(Math.abs((4*45+x*55+12*65+y*75+2*85)/40-63)<1e-9)return ${r2(`${STAT}(${JSON.stringify(u)},[4,x,12,y,2]).s`)}}})()` }));
}

// ---------------------------------------------------------------------
const TOPIC = 'Ôn tập học kì I';
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), cấu trúc thi TN THPT, 90 phút: tính đơn điệu, cực trị, giá trị lớn nhất – nhỏ nhất, tiệm cận, đồ thị hàm số và bài toán thực tiễn; vectơ và tọa độ trong không gian; khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn của mẫu số liệu ghép nhóm (Chương I, II, III).',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), cấu trúc thi TN THPT, 90 phút: khảo sát hàm số qua bảng biến thiên và đồ thị, tham số, tối ưu trong thực tế; vectơ, tọa độ và ứng dụng trong không gian; so sánh độ phân tán của mẫu số liệu ghép nhóm (Chương I, II, III).',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), cấu trúc thi TN THPT, 90 phút: cực trị hàm hợp, biện luận tham số, tối ưu hóa thực tế; vectơ trong hình không gian, lực, khoảng cách ngắn nhất; giá trị bất thường, tần số chưa biết của mẫu số liệu ghép nhóm (Chương I, II, III).',
};
mkdirSync(resolve(outDir, 'hinh/on-tap-hk1'), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, 'hinh/on-tap-hk1', `${k}.svg`), svg);
const n = { tb: 1, kha: 2, gioi: 3 };
for (const [lv, qs] of [['tb', T1], ['kha', T2], ['gioi', T3]]) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 12, topic: TOPIC, exams: [{ slug: `toan12-on-tap-hk1-${lv}-01`, title: `${TOPIC} — Đề ${n[lv]}`, level: lv, sort_order: 1, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(lv, qs.length, 'câu; đáp án TN A/B/C/D =', counts.join('/'));
}
