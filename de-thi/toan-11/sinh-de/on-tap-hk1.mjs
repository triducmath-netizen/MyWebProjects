// Sinh 3 đề Ôn tập học kì I — Toán 11 (hết Chương V, SGK KNTT), cấu trúc thi TN THPT 12–4–6, 90 phút.
//   node de-thi/toan-11/sinh-de/on-tap-hk1.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, STAT, QUART, MODE, SIGNCH, r2, PAR3, table, grp, mc, tf, sa, writeExams } from '../../sinh-de-chung/lib-de.mjs';
import { draw, projector, mapPts, text, line, dot } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const J = JSON.stringify;

// ---------------- HÌNH ----------------
const H = {};
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// Hình chóp S.ABCD đáy hình bình hành (D ở phía sau, các cạnh từ D khuất).
const PY = { S: [175, 15], A: [40, 235], B: [250, 235], C: [345, 165], D: [135, 165] };
const pyrSegs = [['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D', { dash: true }], ['A', 'B'], ['B', 'C'], ['C', 'D', { dash: true }], ['D', 'A', { dash: true }]];
const pyrLab = { S: [0, -14], A: [-14, 8], B: [6, 16], C: [15, 4], D: [-15, -6] };
const blue = { dash: true, color: '#1f5fa8' };

H['tb-cau-08'] = draw({ pts: PY, segs: pyrSegs, labels: pyrLab });
{
  const P = projector([150, 0], [62, -48], [26, -125]);
  const v = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], "A'": [0, 0, 1], "B'": [1, 0, 1], "C'": [1, 1, 1], "D'": [0, 1, 1] };
  const E = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['D', "D'"]];
  const segs = E.map(([p, q]) => [p, q, p === 'D' || q === 'D' ? { dash: true } : {}]);
  const lab = { A: [-14, 12], B: [14, 12], C: [16, 4], D: [-16, -4], "A'": [-16, -4], "B'": [14, 10], "C'": [16, -6], "D'": [-10, -14] };
  H['tb-cau-10'] = draw({ pts: mapPts(P, v), segs, labels: lab });
  H['kha-cau-15'] = draw({ pts: mapPts(P, v), segs: segs.concat([["A'", 'B', blue], ['B', 'D', blue], ['D', "A'", blue], ['C', "B'", { color: '#c0392b', dash: '3 4' }], ["B'", "D'", { color: '#c0392b', dash: '3 4' }], ["D'", 'C', { color: '#c0392b', dash: '3 4' }]]), labels: lab });
}
{
  const O = mid(PY.A, PY.C), M = mid(PY.S, PY.A), N = mid(PY.S, PY.B);
  H['tb-cau-15'] = draw({ pts: { ...PY, O, M, N }, segs: pyrSegs.concat([['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['M', 'N', { color: '#1f5fa8' }], ['O', 'M', blue], ['O', 'N', blue]]),
    dots: ['O', 'M', 'N'], labels: { ...pyrLab, O: [0, 15], M: [-16, -2], N: [15, -2] } });
}
{
  const T = { A: [175, 15], B: [40, 225], C: [190, 290], D: [330, 200] };
  const M = mid(T.A, T.B, 0.75), N = mid(T.A, T.C, 0.75), Pp = mid(T.A, T.D, 0.75);
  H['tb-cau-21'] = draw({ pts: { ...T, M, N, P: Pp }, segs: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }], ['M', 'N', { color: '#1f5fa8' }], ['N', 'P', { color: '#1f5fa8' }], ['M', 'P', blue]],
    dots: ['M', 'N', 'P'], labels: { A: [0, -14], B: [-14, 4], C: [0, 17], D: [15, 0], M: [-15, -4], N: [12, 10], P: [14, -6] } });
}
H['kha-cau-10'] = draw({ pts: { S: [205, 15], A: [40, 165], B: [380, 165], C: [290, 245], D: [120, 245] },
  segs: [['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D'], ['A', 'B', { dash: true }], ['B', 'C'], ['C', 'D'], ['D', 'A']],
  labels: { S: [0, -14], A: [-15, 0], B: [15, 0], C: [12, 14], D: [-12, 14] } });
{
  const M = mid(PY.A, PY.B, 0.25), N = mid(PY.B, PY.S, 0.75), Q = mid(PY.D, PY.C, 0.25), Pp = mid(PY.C, PY.S, 0.75);
  H['kha-cau-21'] = draw({ pts: { ...PY, M, N, P: Pp, Q }, segs: pyrSegs.concat([['M', 'N', { color: '#1f5fa8' }], ['N', 'P', { color: '#1f5fa8' }], ['P', 'Q', blue], ['Q', 'M', blue]]),
    dots: ['M', 'N', 'P', 'Q'], labels: { ...pyrLab, M: [0, 16], N: [14, 4], P: [14, -4], Q: [0, -13] } });
}
{
  const O = mid(PY.A, PY.C), M = mid(PY.S, PY.C);
  H['gioi-cau-09'] = draw({ pts: { ...PY, O, M }, segs: pyrSegs.concat([['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['S', 'O', { dash: true }], ['A', 'M', blue]]),
    dots: ['O', 'M'], labels: { ...pyrLab, O: [2, 15], M: [15, -2] } });
  H['gioi-cau-10'] = draw({ pts: { ...PY, M: mid(PY.S, PY.A) }, segs: pyrSegs, dots: ['M'], labels: { ...pyrLab, M: [-16, -2] } });
  const M3 = mid(PY.S, PY.A, 0.75), N3 = mid(PY.S, PY.B, 0.75);
  H['gioi-cau-21'] = draw({ pts: { ...PY, M: M3, N: N3 }, segs: pyrSegs.concat([['M', 'N', { color: '#1f5fa8' }], ['N', 'C', { color: '#1f5fa8' }], ['M', 'D', blue]]),
    dots: ['M', 'N'], labels: { ...pyrLab, M: [-16, -2], N: [14, -4] } });
}
{ // lăng trụ tam giác
  const s = [25, -175], A = [40, 250], B = [190, 290], C = [300, 235];
  const pt = { A, B, C, "A'": [A[0] + s[0], A[1] + s[1]], "B'": [B[0] + s[0], B[1] + s[1]], "C'": [C[0] + s[0], C[1] + s[1]] };
  const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], Gp = [G[0] + s[0], G[1] + s[1]];
  const M = mid(A, B), N = mid(pt["A'"], pt["B'"]);
  H['gioi-cau-15'] = draw({ pts: { ...pt, G, "G'": Gp, M, N },
    segs: [['A', 'B'], ['B', 'C'], ['A', 'C', { dash: true }], ["A'", "B'"], ["B'", "C'"], ["A'", "C'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['M', 'N', blue], ['G', "G'", blue], ['M', "G'", { dash: '3 4', color: '#c0392b' }]],
    dots: ['G', "G'", 'M', 'N'], labels: { A: [-14, 6], B: [0, 17], C: [15, 4], "A'": [-15, -4], "B'": [13, 12], "C'": [15, -4], G: [8, 14], "G'": [-14, -8], M: [-6, 16], N: [-6, -14] } });
}

// ---------------- dữ liệu hình học để kiểm tra bằng tọa độ ----------------
const PYC = 'const A=[0,0,0],B=[4,0,0],D=[1,3,0],C=[5,3,0],S=[1.5,1,4],O=mul(0.5,add(A,C));';

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Đổi số đo góc $135^\circ$ sang đơn vị radian ta được`,
  R`$\dfrac{3\pi}{4}$`, [R`$\dfrac{2\pi}{3}$`, R`$\dfrac{5\pi}{4}$`, R`$\dfrac{3\pi}{2}$`], 0,
  R`Ta có $1^\circ=\dfrac{\pi}{180}$ rad nên $135^\circ=\dfrac{135\pi}{180}=\dfrac{3\pi}{4}$. Phương án $\dfrac{2\pi}{3}$ ứng với $120^\circ$; $\dfrac{5\pi}{4}$ ứng với $225^\circ$; $\dfrac{3\pi}{2}$ ứng với $270^\circ$.`));
T1.push(mc(R`Phương trình $\sin x=\dfrac12$ có các nghiệm là`,
  R`$x=\dfrac{\pi}{6}+k2\pi$ và $x=\dfrac{5\pi}{6}+k2\pi$ $(k\in\mathbb{Z})$`,
  [R`$x=\dfrac{\pi}{6}+k2\pi$ và $x=-\dfrac{\pi}{6}+k2\pi$ $(k\in\mathbb{Z})$`, R`$x=\dfrac{\pi}{3}+k2\pi$ và $x=\dfrac{2\pi}{3}+k2\pi$ $(k\in\mathbb{Z})$`, R`$x=\pm\dfrac{\pi}{6}+k\pi$ $(k\in\mathbb{Z})$`], 2,
  R`$\sin x=\sin\dfrac{\pi}{6}\Leftrightarrow x=\dfrac{\pi}{6}+k2\pi$ hoặc $x=\pi-\dfrac{\pi}{6}+k2\pi=\dfrac{5\pi}{6}+k2\pi$ $(k\in\mathbb{Z})$. Phương án có $\pm\dfrac{\pi}{6}$ là nhầm sang công thức nghiệm của phương trình $\cos x=\cos\alpha$; phương án có $\dfrac{\pi}{3}$ là nhầm $\sin\dfrac{\pi}{3}=\dfrac12$.`));
T1.push(mc(R`Cho dãy số $(u_n)$ với $u_n=n^2-2n$. Số hạng thứ năm của dãy số là`,
  '$15$', ['$5$', '$25$', '$13$'], 1,
  R`$u_5=5^2-2\cdot5=25-10=15$. Phương án $25$ là quên trừ $2n$; phương án $5$ là nhầm $u_5$ với chỉ số $n=5$.`,
  { verify: '(n=>n*n-2*n)(5)' }));
T1.push(mc(R`Cho cấp số cộng $(u_n)$ có $u_1=3$ và công sai $d=4$. Số hạng $u_{10}$ bằng`,
  '$39$', ['$43$', '$40$', '$36$'], 3,
  R`$u_{10}=u_1+9d=3+9\cdot4=39$. Phương án $43$ là dùng nhầm $u_1+10d$.`,
  { verify: '3+(10-1)*4' }));
T1.push(mc(R`Cho cấp số nhân $(u_n)$ có $u_1=2$ và công bội $q=3$. Tổng $5$ số hạng đầu tiên của cấp số nhân đó bằng`,
  '$242$', ['$486$', '$162$', '$121$'], 0,
  R`$S_5=u_1\cdot\dfrac{q^5-1}{q-1}=2\cdot\dfrac{243-1}{2}=242$. Phương án $162$ là số hạng $u_5=2\cdot3^4$; phương án $486$ là $2\cdot3^5$; phương án $121$ là quên nhân $u_1=2$.`,
  { verify: '[0,1,2,3,4].reduce((s,k)=>s+2*3**k,0)' }));
T1.push(mc(R`Giới hạn $\lim\dfrac{2n+1}{n-3}$ bằng`,
  '$2$', [R`$-\dfrac13$`, '$0$', R`$+\infty$`], 3,
  R`Chia cả tử và mẫu cho $n$: $\lim\dfrac{2+\frac1n}{1-\frac3n}=\dfrac{2+0}{1-0}=2$. Phương án $-\dfrac13$ là thay nhầm $n=0$ vào biểu thức.`,
  { verify: 'Math.round((2*1e9+1)/(1e9-3)*1e6)/1e6' }));
T1.push(mc(R`Giới hạn $\lim\limits_{x\to2}\dfrac{x^2-4}{x-2}$ bằng`,
  '$4$', ['$0$', '$2$', '$-4$'], 2,
  R`Với $x\neq2$: $\dfrac{x^2-4}{x-2}=\dfrac{(x-2)(x+2)}{x-2}=x+2$. Do đó giới hạn bằng $2+2=4$. Phương án $0$ là thay trực tiếp tử số tại $x=2$ mà quên dạng $\dfrac00$.`,
  { verify: 'Math.round(((2+1e-7)**2-4)/1e-7*1e4)/1e4' }));
T1.push(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành (hình bên). Giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ là`,
  R`đường thẳng đi qua $S$ và song song với $AB$`, [R`đường thẳng $SO$ với $O$ là giao điểm của $AC$ và $BD$`, R`đường thẳng đi qua $S$ và song song với $AD$`, R`đường thẳng $SA$`], 1,
  R`Hai mặt phẳng $(SAB)$ và $(SCD)$ có điểm chung $S$ và lần lượt chứa hai đường thẳng song song $AB$, $CD$. Theo hệ quả của định lí về giao tuyến, giao tuyến của chúng là đường thẳng đi qua $S$ và song song với $AB$ (và $CD$). Đường thẳng $SO$ là giao tuyến của $(SAC)$ và $(SBD)$, không phải của $(SAB)$ và $(SCD)$.`, img('tb', 8)));
T1.push(mc(R`Đường thẳng $a$ song song với mặt phẳng $(P)$. Khẳng định nào sau đây đúng?`,
  R`$a$ và $(P)$ không có điểm chung.`, [R`$a$ song song với mọi đường thẳng nằm trong $(P)$.`, R`$a$ cắt $(P)$ tại đúng một điểm.`, R`$a$ nằm trong $(P)$.`], 0,
  R`Theo định nghĩa, đường thẳng song song với mặt phẳng khi chúng không có điểm chung. Phương án "song song với mọi đường thẳng nằm trong $(P)$" sai: $a$ có thể chéo nhau với nhiều đường thẳng của $(P)$.`));
T1.push(mc(R`Cho hình hộp $ABCD.A'B'C'D'$ (hình bên). Mặt phẳng $(AB'D')$ song song với mặt phẳng nào dưới đây?`,
  R`$(C'BD)$`, [R`$(BCD')$`, R`$(A'BD)$`, R`$(ACC')$`], 3,
  R`Ta có $AB'\parallel DC'$ (vì $AB'C'D$ là hình bình hành) và $B'D'\parallel BD$. Mặt phẳng $(AB'D')$ chứa hai đường thẳng cắt nhau $AB'$, $B'D'$ lần lượt song song với $DC'$, $BD$ nằm trong $(C'BD)$, nên $(AB'D')\parallel(C'BD)$. Mặt phẳng $(A'BD)$ có điểm chung với $(AB'D')$ (chẳng hạn giao điểm của $AB'$ và $A'B$) nên không song song.`,
  { ...img('tb', 10) }));
{
  const u = [0, 20, 40, 60, 80, 100], n = [5, 9, 12, 10, 4];
  T1.push(mc(R`Thời gian đọc sách mỗi tuần (đơn vị: phút) của $40$ học sinh được ghi lại như sau:` + table('Thời gian (phút)', grp(u), [['Số học sinh', n]]) + R`Số trung bình của mẫu số liệu ghép nhóm trên là`,
    R`$49{,}5$`, ['$50$', '$48$', R`$51{,}5$`], 1,
    R`Giá trị đại diện các nhóm: $10;30;50;70;90$. $\bar x=\dfrac{5\cdot10+9\cdot30+12\cdot50+10\cdot70+4\cdot90}{40}=\dfrac{1980}{40}=49{,}5$ (phút). Phương án $50$ là giá trị đại diện của nhóm có tần số lớn nhất, không phải số trung bình.`,
    { verify: `${STAT}(${J(u)},${J(n)}).m` }));
}
{
  const u = [150, 155, 160, 165, 170, 175], n = [6, 14, 18, 9, 3];
  T1.push(mc(R`Chiều cao (đơn vị: cm) của $50$ học sinh lớp 11 được cho trong bảng:` + table('Chiều cao (cm)', grp(u), [['Số học sinh', n]]) + R`Mốt của mẫu số liệu ghép nhóm trên thuộc nhóm nào?`,
    '$[160;165)$', ['$[155;160)$', '$[165;170)$', '$[170;175)$'], 2,
    R`Nhóm $[160;165)$ có tần số lớn nhất ($18$) nên mốt thuộc nhóm $[160;165)$. Cụ thể $M_0=160+\dfrac{18-14}{(18-14)+(18-9)}\cdot5=160+\dfrac{20}{13}\approx161{,}54$ (cm).`));
}

T1.push(tf(R`Cho góc $\alpha$ thỏa mãn $\sin\alpha=\dfrac35$ và $\dfrac{\pi}{2}<\alpha<\pi$.`,
  [R`$\cos\alpha=-\dfrac45$.`, R`$\tan\alpha=-\dfrac34$.`, R`$\sin2\alpha=-\dfrac{24}{25}$.`, R`$\cos\left(\alpha+\dfrac{\pi}{3}\right)=\dfrac{3\sqrt3-4}{10}$.`],
  [true, true, true, false],
  R`a) Đúng: $\cos^2\alpha=1-\dfrac{9}{25}=\dfrac{16}{25}$, mà $\dfrac{\pi}{2}<\alpha<\pi$ nên $\cos\alpha<0$, $\cos\alpha=-\dfrac45$. b) Đúng: $\tan\alpha=\dfrac{\sin\alpha}{\cos\alpha}=-\dfrac34$. c) Đúng: $\sin2\alpha=2\sin\alpha\cos\alpha=2\cdot\dfrac35\cdot\left(-\dfrac45\right)=-\dfrac{24}{25}$. d) Sai: $\cos\left(\alpha+\dfrac{\pi}{3}\right)=\cos\alpha\cos\dfrac{\pi}{3}-\sin\alpha\sin\dfrac{\pi}{3}=-\dfrac45\cdot\dfrac12-\dfrac35\cdot\dfrac{\sqrt3}{2}=-\dfrac{4+3\sqrt3}{10}$.`,
  { verify: '(()=>{const a=Math.PI-Math.asin(0.6),n=(x,y)=>Math.abs(x-y)<1e-9;return [n(Math.cos(a),-0.8), n(Math.tan(a),-0.75), n(Math.sin(2*a),-24/25), n(Math.cos(a+Math.PI/3),(3*Math.sqrt(3)-4)/10)]})()' }));
T1.push(tf(R`Cho dãy số $(u_n)$ với $u_n=3n-1$, $n\in\mathbb{N}^*$.`,
  [R`$u_1=2$.`, R`$(u_n)$ là cấp số cộng có công sai $d=3$.`, R`Tổng $10$ số hạng đầu tiên của dãy bằng $145$.`, R`Số $2026$ là một số hạng của dãy số.`],
  [true, true, false, false],
  R`a) Đúng: $u_1=3-1=2$. b) Đúng: $u_{n+1}-u_n=3(n+1)-1-(3n-1)=3$ không đổi. c) Sai: $S_{10}=\dfrac{10(u_1+u_{10})}{2}=\dfrac{10(2+29)}{2}=155$. d) Sai: $3n-1=2026\Leftrightarrow n=\dfrac{2027}{3}\notin\mathbb{N}^*$.`,
  { verify: '(()=>{const u=n=>3*n-1;let s=0;for(let n=1;n<=10;n++)s+=u(n);let has=false;for(let n=1;n<=1000;n++)if(u(n)===2026)has=true;return [u(1)===2, [1,2,3,4,5].every(n=>u(n+1)-u(n)===3), s===145, has]})()' }));
T1.push(tf(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M$, $N$ lần lượt là trung điểm của $SA$, $SB$ (hình bên).`,
  [R`$MN\parallel AB$.`, R`$MN\parallel(SCD)$.`, R`$OM\parallel SB$.`, R`$(OMN)\parallel(SCD)$.`],
  [true, true, false, true],
  R`a) Đúng: $MN$ là đường trung bình của tam giác $SAB$. b) Đúng: $MN\parallel AB\parallel CD$, $CD\subset(SCD)$ và $MN\not\subset(SCD)$. c) Sai: $OM$ là đường trung bình của tam giác $SAC$ nên $OM\parallel SC$; $OM$ và $SB$ chéo nhau. d) Đúng: $(OMN)$ chứa hai đường thẳng cắt nhau $OM\parallel SC$ và $MN\parallel CD$, với $SC$, $CD$ nằm trong $(SCD)$, nên $(OMN)\parallel(SCD)$.`,
  { verify: `(()=>{${PAR3}${PYC}const M=mul(0.5,add(S,A)),N=mul(0.5,add(S,B));return [par(sub(N,M),sub(B,A)), lineParPlane(M,sub(N,M),S,C,D), par(sub(M,O),sub(B,S)), planePar(O,M,N,S,C,D)]})()`, ...img('tb', 15) }));
T1.push(tf(R`Cho hàm số $f(x)=\begin{cases}\dfrac{x^2-1}{x-1} & \text{khi } x\neq1\\ m & \text{khi } x=1\end{cases}$ với $m$ là tham số.`,
  [R`$\lim\limits_{x\to1}f(x)=2$.`, R`Hàm số liên tục tại $x=1$ với mọi giá trị của $m$.`, R`$\lim\limits_{x\to+\infty}\dfrac{f(x)}{x}=1$.`, R`Khi $m=2$, hàm số liên tục trên $\mathbb{R}$.`],
  [true, false, true, true],
  R`Với $x\neq1$: $f(x)=x+1$. a) Đúng: $\lim\limits_{x\to1}f(x)=2$. b) Sai: hàm số liên tục tại $x=1$ khi và chỉ khi $f(1)=\lim\limits_{x\to1}f(x)$, tức $m=2$. c) Đúng: $\lim\limits_{x\to+\infty}\dfrac{x+1}{x}=1$. d) Đúng: khi $m=2$ thì $f(x)=x+1$ với mọi $x$, là hàm đa thức nên liên tục trên $\mathbb{R}$.`,
  { verify: '(()=>{const g=x=>(x*x-1)/(x-1),L=Math.round(g(1+1e-7)*1e5)/1e5;return [L===2, [0,1,2,5].every(m=>m===L), Math.round(g(1e9)/1e9*1e6)/1e6===1, L===2]})()' }));

T1.push(sa(R`Một vòng quay khổng lồ quay đều; độ cao (đơn vị: mét) so với mặt đất của một cabin sau $t$ phút được tính bởi $h(t)=20-18\cos\dfrac{\pi t}{15}$. Tính độ cao của cabin đó tại thời điểm $t=10$ phút.`, ['29'],
  R`$h(10)=20-18\cos\dfrac{10\pi}{15}=20-18\cos\dfrac{2\pi}{3}=20-18\cdot\left(-\dfrac12\right)=20+9=29$ (m).`,
  { verify: 'Math.round((20-18*Math.cos(Math.PI*10/15))*1e9)/1e9' }));
T1.push(sa(R`Một hội trường có $20$ hàng ghế. Hàng thứ nhất có $16$ ghế, mỗi hàng sau có nhiều hơn hàng liền trước $2$ ghế. Hội trường có tất cả bao nhiêu ghế?`, ['700'],
  R`Số ghế các hàng lập cấp số cộng $u_1=16$, $d=2$. Tổng số ghế $S_{20}=\dfrac{20[2u_1+19d]}{2}=10(32+38)=700$.`,
  { verify: '(()=>{let s=0;for(let k=0;k<20;k++)s+=16+2*k;return s})()' }));
T1.push(sa(R`Tính giới hạn $\lim\limits_{x\to3}\dfrac{x^2-9}{x^2-2x-3}$.`, ['1,5', '1.5'],
  R`$\dfrac{x^2-9}{x^2-2x-3}=\dfrac{(x-3)(x+3)}{(x-3)(x+1)}=\dfrac{x+3}{x+1}$ với $x\neq3$. Vậy giới hạn bằng $\dfrac{6}{4}=1{,}5$.`,
  { verify: 'Math.round((((3+1e-7)**2-9)/((3+1e-7)**2-2*(3+1e-7)-3))*1e5)/1e5' }));
T1.push(sa(R`Tính $\lim\left(\sqrt{n^2+4n}-n\right)$.`, ['2'],
  R`$\sqrt{n^2+4n}-n=\dfrac{4n}{\sqrt{n^2+4n}+n}=\dfrac{4}{\sqrt{1+\frac4n}+1}\to\dfrac{4}{2}=2$.`,
  { verify: '(n=>Math.round(4*n/(Math.sqrt(n*n+4*n)+n)*1e6)/1e6)(1e9)' }));
T1.push(sa(R`Cho tứ diện $ABCD$. Điểm $M$ thuộc cạnh $AB$ sao cho $AM=3MB$. Mặt phẳng $(P)$ đi qua $M$ và song song với mặt phẳng $(BCD)$ cắt các cạnh $AC$, $AD$ lần lượt tại $N$, $P$ (hình bên). Tính tỉ số $\dfrac{AN}{AC}$.`, ['0,75', '0.75'],
  R`$(P)\parallel(BCD)$ nên giao tuyến của $(ABC)$ với hai mặt phẳng đó song song: $MN\parallel BC$. Theo định lí Thalès trong tam giác $ABC$: $\dfrac{AN}{AC}=\dfrac{AM}{AB}=\dfrac{3}{4}=0{,}75$.`,
  { verify: `(()=>{${PAR3}const A=[0,0,0],B=[4,0,0],C=[1,3,0],D=[1,1,3],M=add(A,mul(0.75,sub(B,A))),n=nrm(B,C,D);return dot(sub(M,A),n)/dot(sub(C,A),n)})()`, ...img('tb', 21) }));
{
  const u = [40, 45, 50, 55, 60, 65], n = [4, 12, 16, 6, 2];
  T1.push(sa(R`Cân nặng (đơn vị: kg) của $40$ học sinh được thống kê như sau:` + table('Cân nặng (kg)', grp(u), [['Số học sinh', n]]) + R`Tính trung vị của mẫu số liệu ghép nhóm trên.`, ['51,25', '51.25'],
    R`$n=40$, tần số tích lũy: $4;16;32;38;40$. Trung vị là giá trị thứ $20$, thuộc nhóm $[50;55)$: $M_e=50+\dfrac{20-16}{16}\cdot5=51{,}25$ (kg).`,
    { verify: `${QUART}(${J(u)},${J(n)},0.5)` }));
}

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Tập giá trị của hàm số $y=3-2\cos x$ là`,
  '$[1;5]$', ['$[-1;5]$', '$[3;5]$', '$[1;3]$'], 2,
  R`Vì $-1\le\cos x\le1$ nên $-2\le-2\cos x\le2$, suy ra $1\le y\le5$; $y=1$ khi $\cos x=1$, $y=5$ khi $\cos x=-1$. Tập giá trị là $[1;5]$. Phương án $[3;5]$ là chỉ xét $\cos x\le0$.`));
T2.push(mc(R`Số nghiệm thuộc đoạn $[-\pi;2\pi]$ của phương trình $2\sin x+1=0$ là`,
  '$4$', ['$3$', '$2$', '$6$'], 0,
  R`$\sin x=-\dfrac12\Leftrightarrow x=-\dfrac{\pi}{6}+k2\pi$ hoặc $x=\dfrac{7\pi}{6}+k2\pi$. Trên $[-\pi;2\pi]$: họ thứ nhất cho $-\dfrac{\pi}{6}$, $\dfrac{11\pi}{6}$; họ thứ hai cho $-\dfrac{5\pi}{6}$, $\dfrac{7\pi}{6}$. Có $4$ nghiệm. Phương án $2$ là chỉ xét một chu kì $[0;2\pi]$.`,
  { verify: SIGNCH('x=>2*Math.sin(x)+1', '-Math.PI', '2*Math.PI') }));
T2.push(mc(R`Trong các dãy số $(u_n)$ cho bởi số hạng tổng quát dưới đây, dãy số nào là dãy số giảm?`,
  R`$u_n=\dfrac{n+2}{n+1}$`, [R`$u_n=n^2-4n$`, R`$u_n=\dfrac{(-1)^n}{n}$`, R`$u_n=\dfrac{2^n}{n}$`], 1,
  R`$u_n=\dfrac{n+2}{n+1}=1+\dfrac{1}{n+1}$, khi $n$ tăng thì $\dfrac{1}{n+1}$ giảm nên $u_{n+1}<u_n$: dãy giảm. Dãy $n^2-4n$ có $u_1=-3>u_2=-4$ nhưng $u_3=-3>u_2$ nên không đơn điệu; dãy $\dfrac{(-1)^n}{n}$ đổi dấu liên tục; dãy $\dfrac{2^n}{n}$ có $u_1=u_2=2$, $u_3=\dfrac83$ nên không giảm.`));
T2.push(mc(R`Cho cấp số cộng $(u_n)$ thỏa mãn $u_2+u_5=20$ và $u_4=12$. Tổng $10$ số hạng đầu tiên của cấp số cộng là`,
  '$180$', ['$200$', '$160$', '$220$'], 0,
  R`$\begin{cases}2u_1+5d=20\\u_1+3d=12\end{cases}\Leftrightarrow\begin{cases}u_1=0\\d=4\end{cases}$. $S_{10}=\dfrac{10(2u_1+9d)}{2}=5\cdot36=180$. Phương án $200$ là dùng nhầm $S_{10}=5(2u_1+10d)$.`,
  { verify: '(()=>{for(let d=-20;d<=20;d++){const u1=12-3*d;if(2*u1+5*d===20){let s=0;for(let k=0;k<10;k++)s+=u1+k*d;return s}}})()' }));
T2.push(mc(R`Cho cấp số nhân $(u_n)$ có $u_2=6$ và $u_5=162$. Số hạng $u_7$ bằng`,
  '$1458$', ['$486$', '$4374$', '$729$'], 3,
  R`$\dfrac{u_5}{u_2}=q^3=27\Rightarrow q=3$, $u_1=\dfrac{u_2}{q}=2$. $u_7=u_1q^6=2\cdot729=1458$. Phương án $486$ là $u_6$; $4374$ là $u_8$; $729$ là quên nhân $u_1$.`,
  { verify: '(()=>{const q=Math.cbrt(162/6),u1=6/q;return Math.round(u1*q**6)})()' }));
T2.push(mc(R`Giới hạn $\lim\dfrac{3^n-2\cdot5^n}{5^n+4}$ bằng`,
  '$-2$', [R`$\dfrac35$`, '$0$', R`$-\infty$`], 1,
  R`Chia cả tử và mẫu cho $5^n$: $\lim\dfrac{\left(\frac35\right)^n-2}{1+\frac{4}{5^n}}=\dfrac{0-2}{1+0}=-2$ (vì $\left(\frac35\right)^n\to0$). Phương án $\dfrac35$ là chia nhầm hệ số của hai lũy thừa khác cơ số.`,
  { verify: '(n=>Math.round((3**n-2*5**n)/(5**n+4)*1e6)/1e6)(60)' }));
T2.push(mc(R`Giới hạn $\lim\limits_{x\to2^-}\dfrac{x+1}{x-2}$ bằng`,
  R`$-\infty$`, [R`$+\infty$`, R`$\dfrac32$`, '$0$'], 0,
  R`Khi $x\to2^-$: tử $x+1\to3>0$, mẫu $x-2\to0$ và $x-2<0$. Do đó $\lim\limits_{x\to2^-}\dfrac{x+1}{x-2}=-\infty$. Phương án $+\infty$ là giới hạn bên phải.`));
T2.push(mc(R`Cho hàm số $f(x)=\begin{cases}\dfrac{x^2-3x+2}{x-1} & \text{khi } x\neq1\\ 2m+1 & \text{khi } x=1\end{cases}$. Giá trị của $m$ để hàm số liên tục tại $x=1$ là`,
  '$-1$', ['$0$', '$1$', '$-2$'], 3,
  R`$\lim\limits_{x\to1}\dfrac{(x-1)(x-2)}{x-1}=\lim\limits_{x\to1}(x-2)=-1$. Hàm số liên tục tại $x=1\Leftrightarrow2m+1=-1\Leftrightarrow m=-1$. Phương án $0$ là cho $2m+1=1$ (nhầm giới hạn bằng $1$).`,
  { verify: '(()=>{const L=Math.round((((1+1e-7)**2-3*(1+1e-7)+2)/1e-7)*1e5)/1e5;for(let m=-5;m<=5;m++)if(2*m+1===L)return m})()' }));
T2.push(mc(R`Cho tứ diện $ABCD$. Gọi $M$, $N$ lần lượt là trung điểm của $AB$, $AC$. Đường thẳng $MN$ song song với mặt phẳng nào dưới đây?`,
  '$(BCD)$', ['$(ABD)$', '$(ACD)$', '$(ABC)$'], 1,
  R`$MN$ là đường trung bình của tam giác $ABC$ nên $MN\parallel BC$, mà $BC\subset(BCD)$ và $MN\not\subset(BCD)$, nên $MN\parallel(BCD)$. Đường thẳng $MN$ nằm trong $(ABC)$; cắt $(ABD)$ tại $M$ và cắt $(ACD)$ tại $N$.`));
T2.push(mc(R`Cho hình chóp $S.ABCD$ có đáy là hình thang, $AB\parallel CD$ và $AB=2CD$ (hình bên). Giao tuyến của hai mặt phẳng $(SAD)$ và $(SBC)$ là`,
  R`đường thẳng $SI$ với $I$ là giao điểm của $AD$ và $BC$`, [R`đường thẳng đi qua $S$ và song song với $AB$`, R`đường thẳng $SO$ với $O$ là giao điểm của $AC$ và $BD$`, R`đường thẳng đi qua $S$ và song song với $AD$`], 3,
  R`Vì $ABCD$ là hình thang có hai đáy $AB$, $CD$ khác độ dài nên hai cạnh bên $AD$, $BC$ cắt nhau tại $I$. Điểm $I$ thuộc cả $(SAD)$ và $(SBC)$; điểm $S$ cũng chung. Vậy giao tuyến là $SI$. Đường thẳng qua $S$ song song $AB$ là giao tuyến của $(SAB)$ và $(SCD)$.`, img('kha', 10)));
T2.push(mc(R`Qua phép chiếu song song, hình chiếu của một hình vuông không thể là hình nào dưới đây?`,
  R`Hình thang có hai đáy không bằng nhau`, ['Hình bình hành', 'Hình thoi', 'Hình chữ nhật'], 2,
  R`Phép chiếu song song biến hai đường thẳng song song thành hai đường thẳng song song (hoặc trùng nhau) và giữ nguyên tỉ số độ dài của hai đoạn thẳng cùng phương. Hình vuông có hai cặp cạnh đối song song và bằng nhau nên hình chiếu (nếu không suy biến thành đoạn thẳng) là một hình bình hành — có thể là hình thoi, hình chữ nhật. Hình chiếu không thể là hình thang có hai đáy không bằng nhau.`));
{
  const u = [0, 1, 2, 3, 4, 5], n = [6, 10, 16, 12, 6];
  T2.push(mc(R`Thời gian sử dụng điện thoại mỗi ngày (đơn vị: giờ) của $50$ học sinh được ghi lại như sau:` + table('Thời gian (giờ)', grp(u), [['Số học sinh', n]]) + R`Mốt của mẫu số liệu ghép nhóm trên là`,
    R`$2{,}6$`, [R`$2{,}5$`, R`$2{,}4$`, '$3$'], 2,
    R`Nhóm $[2;3)$ có tần số lớn nhất $n_3=16$, nhóm trước có $n_2=10$, nhóm sau có $n_4=12$. $M_0=2+\dfrac{16-10}{(16-10)+(16-12)}\cdot1=2+\dfrac{6}{10}=2{,}6$ (giờ). Phương án $2{,}5$ là lấy giá trị đại diện của nhóm chứa mốt.`,
    { verify: `${MODE}(${J(u)},${J(n)})` }));
}

T2.push(tf(R`Một vật dao động điều hòa có li độ (đơn vị: cm) theo thời gian $t$ (giây) là $x(t)=4\cos\left(\pi t+\dfrac{\pi}{3}\right)$, $t\ge0$.`,
  [R`Tại thời điểm $t=0$, li độ của vật là $2$ cm.`, R`Li độ của vật luôn thỏa mãn $-4\le x(t)\le4$.`, R`Chu kì dao động của vật là $1$ giây.`, R`Thời điểm đầu tiên ($t>0$) vật đi qua vị trí cân bằng ($x=0$) là $t=\dfrac16$ giây.`],
  [true, true, false, true],
  R`a) Đúng: $x(0)=4\cos\dfrac{\pi}{3}=2$. b) Đúng: vì $-1\le\cos\left(\pi t+\dfrac{\pi}{3}\right)\le1$. c) Sai: hàm $\cos(\pi t+\varphi)$ tuần hoàn với chu kì $\dfrac{2\pi}{\pi}=2$ (giây). d) Đúng: $x=0\Leftrightarrow\pi t+\dfrac{\pi}{3}=\dfrac{\pi}{2}+k\pi\Leftrightarrow t=\dfrac16+k$; với $t>0$ nhỏ nhất là $t=\dfrac16$.`,
  { verify: '(()=>{const x=t=>4*Math.cos(Math.PI*t+Math.PI/3);let t0=0;for(let t=1e-4;t<3;t+=1e-4){if(x(t)<=0){t0=t;break}}let T=0;for(let k=1;k<=400;k++){const P=k/100;if([0.1,0.37,0.9].every(t=>Math.abs(x(t+P)-x(t))<1e-9)){T=P;break}}return [Math.abs(x(0)-2)<1e-9, true, T===1, Math.abs(t0-1/6)<2e-4]})()' }));
T2.push(tf(R`Một quả bóng được thả rơi từ độ cao $10$ m. Mỗi lần chạm đất, quả bóng nảy lên một độ cao bằng một nửa độ cao lần rơi ngay trước đó (bỏ qua sức cản, bóng chuyển động theo phương thẳng đứng).`,
  [R`Độ cao lần nảy thứ ba của quả bóng là $2{,}5$ m.`, R`Độ cao các lần nảy lập thành cấp số nhân có công bội $\dfrac12$.`, R`Tổng quãng đường quả bóng đã di chuyển từ lúc thả đến lúc chạm đất lần thứ tư là $28{,}75$ m.`, R`Tổng quãng đường quả bóng di chuyển (kể cả khi bóng nảy mãi) không vượt quá $30$ m.`],
  [false, true, false, true],
  R`Độ cao các lần nảy: $5;\ 2{,}5;\ 1{,}25;\dots$ a) Sai: lần nảy thứ ba cao $1{,}25$ m ($2{,}5$ m là lần thứ hai). b) Đúng: mỗi lần bằng $\dfrac12$ lần trước, $h_1=5$, $q=\dfrac12$. c) Sai: đến lần chạm đất thứ tư, bóng rơi $10$ m rồi lên – xuống ba lần: $10+2(5+2{,}5+1{,}25)=27{,}5$ m. d) Đúng: tổng quãng đường là $10+2(5+2{,}5+\dots)=10+2\cdot\dfrac{5}{1-\frac12}=30$ m; mọi tổng hữu hạn đều nhỏ hơn $30$.`,
  { verify: '(()=>{const h=k=>10/2**k;let s=10;for(let k=1;k<=3;k++)s+=2*h(k);let inf=10;for(let k=1;k<200;k++)inf+=2*h(k);return [h(3)===2.5, h(2)/h(1)===0.5&&h(3)/h(2)===0.5, s===28.75, inf<=30+1e-9]})()' }));
T2.push(tf(R`Cho hình hộp $ABCD.A'B'C'D'$ (hình bên).`,
  [R`$(A'BD)\parallel(CB'D')$.`, R`Hình chiếu song song của điểm $C'$ trên mặt phẳng $(ABCD)$ theo phương $AA'$ là điểm $C$.`, R`Đường chéo $AC'$ cắt mặt phẳng $(A'BD)$ tại trọng tâm của tam giác $A'BD$.`, R`Đường thẳng $A'C$ song song với mặt phẳng $(AB'D')$.`],
  [true, true, true, false],
  R`a) Đúng: $BD\parallel B'D'$ và $A'B\parallel D'C$ (vì $A'BCD'$ là hình bình hành), nên $(A'BD)\parallel(CB'D')$. b) Đúng: $CC'\parallel AA'$ nên đường thẳng qua $C'$ theo phương $AA'$ cắt $(ABCD)$ tại $C$. c) Đúng: gọi $O$ là tâm $ABCD$, $AC'$ và $A'O$ cùng nằm trong mặt phẳng $(ACC'A')$, cắt nhau tại $G$ với $\dfrac{OG}{GA'}=\dfrac{AO}{A'C'}=\dfrac12$ (Thalès, vì $AO\parallel A'C'$). $A'O$ là trung tuyến của tam giác $A'BD$, $A'G=\dfrac23A'O$ nên $G$ là trọng tâm. d) Sai: $A$, $B'$, $D'$ là ba đỉnh kề với $A'$; lập luận như ý c cho đỉnh $A'$ và đường chéo $A'C$ (trong mặt phẳng $(ACC'A')$), đường thẳng $A'C$ cắt $(AB'D')$ tại trọng tâm của tam giác $AB'D'$, nên không song song với mặt phẳng đó.`,
  { verify: `(()=>{${PAR3}const A=[0,0,0],B=[3,0,0],D=[1,2,0],s=[0.5,0.5,3],C=add(B,sub(D,A)),A1=add(A,s),B1=add(B,s),C1=add(C,s),D1=add(D,s);const n=nrm(A1,B,D),t=dot(sub(A1,A),n)/dot(sub(C1,A),n),I=add(A,mul(t,sub(C1,A))),G=mul(1/3,add(add(A1,B),D));return [planePar(A1,B,D,C,B1,D1), eq(sub(C1,s),C), eq(I,G), lineParPlane(A1,sub(C,A1),A,B1,D1)]})()`, ...img('kha', 15) }));
T2.push(tf(R`Cho hàm số $f(x)=\begin{cases}\dfrac{\sqrt{x+3}-2}{x-1} & \text{khi } x\ge-3,\ x\neq1\\ m & \text{khi } x=1\end{cases}$.`,
  [R`$\lim\limits_{x\to1}f(x)=\dfrac14$.`, R`Khi $m=\dfrac14$, hàm số liên tục tại $x=1$.`, R`$\lim\limits_{x\to+\infty}f(x)=\dfrac12$.`, R`Khi $m=\dfrac14$, hàm số liên tục trên $\mathbb{R}$.`],
  [true, true, false, false],
  R`Với $x\neq1$: $f(x)=\dfrac{(x+3)-4}{(x-1)(\sqrt{x+3}+2)}=\dfrac{1}{\sqrt{x+3}+2}$. a) Đúng: $\lim\limits_{x\to1}f(x)=\dfrac{1}{2+2}=\dfrac14$. b) Đúng: khi đó $f(1)=\lim\limits_{x\to1}f(x)$. c) Sai: $\sqrt{x+3}+2\to+\infty$ nên $\lim\limits_{x\to+\infty}f(x)=0$. d) Sai: hàm số chỉ xác định trên $[-3;+\infty)$, không xác định trên $(-\infty;-3)$, nên không thể liên tục trên $\mathbb{R}$ (nó liên tục trên $[-3;+\infty)$).`,
  { verify: '(()=>{const f=x=>(Math.sqrt(x+3)-2)/(x-1),L=Math.round(f(1+1e-7)*1e5)/1e5;return [L===0.25, L===0.25, Math.round(f(1e12)*1e3)/1e3===0.5, Number.isFinite(f(-4))]})()' }));

T2.push(sa(R`Phương trình $\sin2x=\cos x$ có bao nhiêu nghiệm thuộc đoạn $[0;2\pi]$?`, ['4'],
  R`$\sin2x=\cos x\Leftrightarrow2\sin x\cos x-\cos x=0\Leftrightarrow\cos x(2\sin x-1)=0$. $\cos x=0$ cho $x=\dfrac{\pi}{2}$, $x=\dfrac{3\pi}{2}$; $\sin x=\dfrac12$ cho $x=\dfrac{\pi}{6}$, $x=\dfrac{5\pi}{6}$. Có $4$ nghiệm.`,
  { verify: SIGNCH('x=>Math.sin(2*x)-Math.cos(x)', 0, '2*Math.PI') }));
T2.push(sa(R`Bạn Minh tiết kiệm tiền: tháng thứ nhất để dành $2$ triệu đồng, mỗi tháng sau để dành nhiều hơn tháng liền trước $200$ nghìn đồng. Hỏi sau ít nhất bao nhiêu tháng thì tổng số tiền tiết kiệm được không ít hơn $50$ triệu đồng?`, ['15'],
  R`Số tiền mỗi tháng (triệu đồng) lập cấp số cộng $u_1=2$, $d=0{,}2$. Sau $n$ tháng: $S_n=\dfrac{n[4+0{,}2(n-1)]}{2}=0{,}1n^2+1{,}9n$. $S_n\ge50\Leftrightarrow n^2+19n-500\ge0$. Với $n=14$: $S_{14}=19{,}6+26{,}6=46{,}2<50$; với $n=15$: $S_{15}=22{,}5+28{,}5=51\ge50$. Vậy cần ít nhất $15$ tháng.`,
  { verify: '(()=>{let s=0;for(let n=1;n<100;n++){s+=2+0.2*(n-1);if(s>=50-1e-9)return n}})()' }));
T2.push(sa(R`Tính giới hạn $\lim\limits_{x\to+\infty}\left(\sqrt{4x^2+x}-2x\right)$.`, ['0,25', '0.25'],
  R`$\sqrt{4x^2+x}-2x=\dfrac{x}{\sqrt{4x^2+x}+2x}=\dfrac{1}{\sqrt{4+\frac1x}+2}\to\dfrac{1}{2+2}=0{,}25$ (với $x>0$).`,
  { verify: '(x=>Math.round(x/(Math.sqrt(4*x*x+x)+2*x)*1e6)/1e6)(1e9)' }));
T2.push(sa(R`Cho hàm số $f(x)=\begin{cases}\dfrac{x^2+ax-2}{x-1} & \text{khi } x\neq1\\ 3 & \text{khi } x=1\end{cases}$. Tìm số thực $a$ để hàm số liên tục tại $x=1$.`, ['1'],
  R`Để $\lim\limits_{x\to1}f(x)$ hữu hạn thì tử số phải triệt tiêu tại $x=1$: $1+a-2=0\Leftrightarrow a=1$. Khi đó $\dfrac{x^2+x-2}{x-1}=x+2\to3=f(1)$, hàm số liên tục tại $x=1$. (Nếu $a\neq1$ thì giới hạn là vô cực, hàm số không liên tục.) Vậy $a=1$.`,
  { verify: '(()=>{for(let a=-10;a<=10;a++){const f=x=>(x*x+a*x-2)/(x-1);const l=f(1-1e-7),r=f(1+1e-7);if(Math.abs(l-3)<1e-4&&Math.abs(r-3)<1e-4)return a}})()' }));
T2.push(sa(R`Cho hình chóp $S.ABCD$ có đáy là hình bình hành. Điểm $M$ thuộc cạnh $AB$ sao cho $AM=\dfrac14AB$. Mặt phẳng $(\alpha)$ đi qua $M$ và song song với mặt phẳng $(SAD)$ cắt cạnh $SB$ tại $N$ (hình bên). Tính tỉ số $\dfrac{SN}{SB}$.`, ['0,25', '0.25'],
  R`$(\alpha)\parallel(SAD)$ nên giao tuyến của $(SAB)$ với $(\alpha)$ và $(SAD)$ song song: $MN\parallel SA$. Trong tam giác $SAB$, theo Thalès: $\dfrac{SN}{SB}=\dfrac{AM}{AB}=\dfrac14=0{,}25$. (Thiết diện là hình thang $MNPQ$ với $P\in SC$, $Q\in CD$.)`,
  { verify: `(()=>{${PAR3}${PYC}const M=add(A,mul(0.25,sub(B,A))),n=nrm(S,A,D);return Math.round(dot(sub(M,S),n)/dot(sub(B,S),n)*1e9)/1e9})()`, ...img('kha', 21) }));
{
  const u = [4, 5, 6, 7, 8, 9], n = [4, 10, 14, 8, 4];
  T2.push(sa(R`Khảo sát thời gian ngủ mỗi đêm (đơn vị: giờ) của $40$ học sinh khối 11, thu được bảng sau:` + table('Thời gian (giờ)', grp(u), [['Số học sinh', n]]) + R`Tính tứ phân vị thứ ba của mẫu số liệu ghép nhóm trên.`, ['7,25', '7.25'],
    R`$n=40$, tần số tích lũy: $4;14;28;36;40$. $Q_3$ là giá trị ứng với vị trí $\dfrac{3n}{4}=30$, thuộc nhóm $[7;8)$: $Q_3=7+\dfrac{30-28}{8}\cdot1=7{,}25$ (giờ).`,
    { verify: `${QUART}(${J(u)},${J(n)},0.75)` }));
}

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Số nghiệm thuộc đoạn $[0;2\pi]$ của phương trình $\cos2x-3\cos x+2=0$ là`,
  '$4$', ['$3$', '$2$', '$5$'], 0,
  R`$\cos2x=2\cos^2x-1$ nên phương trình $\Leftrightarrow2\cos^2x-3\cos x+1=0\Leftrightarrow\cos x=1$ hoặc $\cos x=\dfrac12$. Trên $[0;2\pi]$: $\cos x=1$ cho $x=0$, $x=2\pi$; $\cos x=\dfrac12$ cho $x=\dfrac{\pi}{3}$, $x=\dfrac{5\pi}{3}$. Có $4$ nghiệm. Phương án $3$ là bỏ sót một trong hai đầu mút $0$, $2\pi$.`,
  { verify: `(()=>{const f=x=>Math.cos(2*x)-3*Math.cos(x)+2;return ${SIGNCH('x=>Math.cos(2*x)-3*Math.cos(x)+2', 0.001, '2*Math.PI-0.001')}+(Math.abs(f(0))<1e-12?1:0)+(Math.abs(f(2*Math.PI))<1e-12?1:0)})()` }));
T3.push(mc(R`Biết $\sin a+\cos a=\dfrac12$. Giá trị của $\sin2a$ bằng`,
  R`$-\dfrac34$`, [R`$\dfrac34$`, R`$-\dfrac12$`, R`$\dfrac14$`], 2,
  R`Bình phương hai vế: $\sin^2a+2\sin a\cos a+\cos^2a=\dfrac14\Leftrightarrow1+\sin2a=\dfrac14\Leftrightarrow\sin2a=-\dfrac34$. Phương án $\dfrac34$ là quên trừ $1$ khi chuyển vế ($1-\frac14$).`));
T3.push(mc(R`Cho dãy số $(u_n)$ với $u_n=\dfrac{2n+1}{n+2}$. Khẳng định nào sau đây đúng?`,
  R`Dãy số tăng và bị chặn trên bởi $2$.`, [R`Dãy số giảm và bị chặn dưới bởi $1$.`, R`Dãy số tăng và không bị chặn trên.`, R`Dãy số không tăng, không giảm.`], 3,
  R`$u_n=2-\dfrac{3}{n+2}$. Khi $n$ tăng, $\dfrac{3}{n+2}$ giảm nên $u_n$ tăng. Lại có $u_n<2$ với mọi $n$ nên dãy bị chặn trên bởi $2$ (và bị chặn dưới bởi $u_1=1$). Phương án "không bị chặn trên" sai vì $u_n<2$.`));
T3.push(mc(R`Ba số lập thành một cấp số cộng có tổng bằng $15$ và tích bằng $105$. Số lớn nhất trong ba số đó là`,
  '$7$', ['$5$', '$9$', '$21$'], 1,
  R`Gọi ba số là $5-d$, $5$, $5+d$ (tổng $15$ nên số giữa bằng $5$). Tích: $5(25-d^2)=105\Leftrightarrow d^2=4\Leftrightarrow d=\pm2$. Ba số là $3;5;7$ (hoặc $7;5;3$). Số lớn nhất là $7$.`,
  { verify: '(()=>{let b=-Infinity;for(let a=-30;a<=30;a++)for(let d=-30;d<=30;d++){if(3*a+3*d===15&&a*(a+d)*(a+2*d)===105)b=Math.max(b,a,a+2*d)}return b})()' }));
T3.push(mc(R`Số thập phân vô hạn tuần hoàn $0{,}272727\ldots$ được viết dưới dạng phân số tối giản $\dfrac{a}{b}$ ($a,b\in\mathbb{N}^*$). Giá trị của $a+b$ là`,
  '$14$', ['$126$', '$38$', '$11$'], 3,
  R`$0{,}2727\ldots=\dfrac{27}{100}+\dfrac{27}{100^2}+\dots$ là tổng của cấp số nhân lùi vô hạn với $u_1=\dfrac{27}{100}$, $q=\dfrac{1}{100}$: $S=\dfrac{\frac{27}{100}}{1-\frac{1}{100}}=\dfrac{27}{99}=\dfrac{3}{11}$. Vậy $a+b=14$. Phương án $126$ là cộng $27+99$ mà chưa rút gọn.`,
  { verify: '(()=>{const a=27,b=99,g=gcd(a,b);return a/g+b/g})()' }));
T3.push(mc(R`Giới hạn $\lim\left(\sqrt{n^2+2n}-\sqrt{n^2-n}\right)$ bằng`,
  R`$\dfrac32$`, [R`$\dfrac12$`, '$0$', R`$+\infty$`], 0,
  R`Nhân liên hợp: $\sqrt{n^2+2n}-\sqrt{n^2-n}=\dfrac{3n}{\sqrt{n^2+2n}+\sqrt{n^2-n}}=\dfrac{3}{\sqrt{1+\frac2n}+\sqrt{1-\frac1n}}\to\dfrac32$. Phương án $0$ là cho rằng "vô cực trừ vô cực bằng $0$".`));
T3.push(mc(R`Giới hạn $\lim\limits_{x\to-\infty}\left(\sqrt{4x^2-3x+1}+2x\right)$ bằng`,
  R`$\dfrac34$`, [R`$-\dfrac34$`, '$0$', R`$-\infty$`], 1,
  R`Nhân liên hợp: $\sqrt{4x^2-3x+1}+2x=\dfrac{-3x+1}{\sqrt{4x^2-3x+1}-2x}$. Với $x<0$: $\sqrt{4x^2-3x+1}=|x|\sqrt{4-\frac3x+\frac1{x^2}}=-x\sqrt{\dots}$. Chia tử và mẫu cho $-x>0$: $\dfrac{3-\frac1x}{\sqrt{4-\frac3x+\frac{1}{x^2}}+2}\to\dfrac{3}{4}$. Phương án $-\dfrac34$ là quên $\sqrt{x^2}=-x$ khi $x<0$.`));
T3.push(mc(R`Cho hàm số $f(x)=\begin{cases}\dfrac{\sqrt{x+2}-2}{x-2} & \text{khi } x>2\\ mx-1 & \text{khi } x\le2\end{cases}$. Giá trị của $m$ để hàm số liên tục tại $x=2$ là`,
  R`$\dfrac58$`, [R`$\dfrac38$`, R`$\dfrac18$`, R`$-\dfrac38$`], 2,
  R`$\lim\limits_{x\to2^+}\dfrac{\sqrt{x+2}-2}{x-2}=\lim\limits_{x\to2^+}\dfrac{1}{\sqrt{x+2}+2}=\dfrac14$; $\lim\limits_{x\to2^-}f(x)=f(2)=2m-1$. Liên tục tại $x=2\Leftrightarrow2m-1=\dfrac14\Leftrightarrow m=\dfrac58$. Phương án $\dfrac38$ ứng với $2m-1=-\dfrac14$ (sai dấu của giới hạn).`));
T3.push(mc(R`Cho hình chóp $S.ABCD$ có đáy là hình bình hành tâm $O$, $M$ là trung điểm của $SC$ (hình bên). Gọi $I$ là giao điểm của đường thẳng $AM$ với mặt phẳng $(SBD)$. Tỉ số $\dfrac{AI}{AM}$ bằng`,
  R`$\dfrac23$`, [R`$\dfrac12$`, R`$\dfrac34$`, R`$\dfrac13$`], 0,
  R`Trong mặt phẳng $(SAC)$, $AM$ cắt $SO$ tại $I$; vì $SO\subset(SBD)$ nên $I=AM\cap(SBD)$. Trong tam giác $SAC$, $AM$ và $SO$ là hai đường trung tuyến nên $I$ là trọng tâm: $\dfrac{AI}{AM}=\dfrac23$. Phương án $\dfrac13$ là tỉ số $\dfrac{IM}{AM}$.`, img('gioi', 9)));
T3.push(mc(R`Cho hình chóp $S.ABCD$ có đáy là hình bình hành, $M$ là trung điểm của $SA$ (hình bên). Thiết diện của hình chóp cắt bởi mặt phẳng $(MBC)$ là`,
  'một hình thang', ['một hình bình hành', 'một tam giác', 'một ngũ giác'], 1,
  R`$(MBC)$ chứa $BC\parallel AD$ nên cắt $(SAD)$ theo giao tuyến qua $M$ song song với $AD$, cắt $SD$ tại trung điểm $N$. Thiết diện là tứ giác $MNCB$ có $MN\parallel BC$ và $MN=\dfrac12AD=\dfrac12BC\neq BC$, nên là hình thang (không phải hình bình hành).`, img('gioi', 10)));
T3.push(mc(R`Ba mặt phẳng đôi một song song $(P)$, $(Q)$, $(R)$ cắt đường thẳng $d_1$ lần lượt tại $A$, $B$, $C$ và cắt đường thẳng $d_2$ lần lượt tại $A'$, $B'$, $C'$. Biết $AB=3$, $BC=5$ và $A'C'=12$. Độ dài $A'B'$ bằng`,
  R`$4{,}5$`, [R`$7{,}5$`, R`$7{,}2$`, '$6$'], 3,
  R`Theo định lí Thalès trong không gian: $\dfrac{A'B'}{AB}=\dfrac{B'C'}{BC}=\dfrac{A'C'}{AC}=\dfrac{12}{8}=\dfrac32$. Suy ra $A'B'=\dfrac32\cdot3=4{,}5$. Phương án $7{,}5$ là $B'C'$; phương án $7{,}2$ là lấy nhầm $\dfrac{12\cdot3}{5}$.`,
  { verify: '12*3/(3+5)' }));
{
  T3.push(mc(R`Mẫu số liệu ghép nhóm sau có trung vị bằng $22$:` + table('Nhóm', ['[0;10)', '[10;20)', '[20;30)', '[30;40)'], [['Tần số', ['4', '8', 'x', '6']]]) + R`Giá trị của $x$ là`,
    '$10$', ['$12$', '$8$', '$14$'], 2,
    R`Cỡ mẫu $n=18+x$. Vì trung vị $22\in[20;30)$ nên nhóm chứa trung vị là $[20;30)$, với tần số tích lũy trước nó $C=12$: $22=20+\dfrac{\frac{18+x}{2}-12}{x}\cdot10\Leftrightarrow2x=5(18+x)-120\Leftrightarrow3x=30\Leftrightarrow x=10$. Kiểm tra: $n=28$, $\dfrac n2=14$ nằm trong nhóm $[20;30)$ (tích lũy $12<14\le22$). Đúng.`,
    { verify: `(()=>{for(let x=1;x<=50;x++){if(Math.abs(${QUART}([0,10,20,30,40],[4,8,x,6],0.5)-22)<1e-9)return x}})()` }));
}

T3.push(tf(R`Cho phương trình $2\cos^2x+3\sin x-3=0$.`,
  [R`Đặt $t=\sin x$, phương trình trở thành $2t^2-3t+1=0$.`, R`Phương trình có họ nghiệm $x=\dfrac{\pi}{2}+k2\pi$ $(k\in\mathbb{Z})$.`, R`Phương trình có đúng $4$ nghiệm thuộc đoạn $[0;2\pi]$.`, R`Tổng các nghiệm thuộc đoạn $[0;2\pi]$ của phương trình bằng $\dfrac{3\pi}{2}$.`],
  [true, true, false, true],
  R`a) Đúng: $2(1-\sin^2x)+3\sin x-3=0\Leftrightarrow-2\sin^2x+3\sin x-1=0\Leftrightarrow2t^2-3t+1=0$ với $t=\sin x$. b) Đúng: $t=1$ hoặc $t=\dfrac12$; $\sin x=1\Leftrightarrow x=\dfrac{\pi}{2}+k2\pi$. c) Sai: trên $[0;2\pi]$ có $x=\dfrac{\pi}{2}$ (từ $\sin x=1$), $x=\dfrac{\pi}{6}$, $x=\dfrac{5\pi}{6}$ (từ $\sin x=\dfrac12$): đúng $3$ nghiệm. d) Đúng: tổng $\dfrac{\pi}{2}+\dfrac{\pi}{6}+\dfrac{5\pi}{6}=\dfrac{3\pi}{2}$.`,
  { verify: `(()=>{const f=x=>2*Math.cos(x)**2+3*Math.sin(x)-3,P=Math.PI;const sc=${SIGNCH('x=>2*Math.cos(x)**2+3*Math.sin(x)-3', 0, '2*Math.PI')};const tang=Math.abs(f(P/2))<1e-12?1:0;const roots=[P/6,5*P/6,P/2];return [[0.2,1.1,2.5,4].every(x=>{const t=Math.sin(x);return Math.abs(f(x)+(2*t*t-3*t+1))<1e-12}), Math.abs(f(P/2+2*P))<1e-9, sc+tang===4, roots.every(x=>Math.abs(f(x))<1e-12)&&sc===2&&Math.abs(roots.reduce((a,b)=>a+b,0)-1.5*P)<1e-12]})()` }));
T3.push(tf(R`Khi ký hợp đồng $10$ năm, một công ty đưa ra hai phương án trả lương. Phương án 1: năm đầu $120$ triệu đồng, mỗi năm sau tăng thêm $12$ triệu đồng so với năm trước. Phương án 2: năm đầu $120$ triệu đồng, mỗi năm sau tăng thêm $8\%$ so với năm trước.`,
  [R`Theo phương án 1, lương năm thứ ba là $144$ triệu đồng.`, R`Theo phương án 2, lương năm thứ ba nhiều hơn $140$ triệu đồng.`, R`Theo phương án 1, tổng lương $10$ năm là $1740$ triệu đồng.`, R`Tổng lương $10$ năm theo phương án 2 nhiều hơn theo phương án 1.`],
  [true, false, true, false],
  R`Phương án 1 là cấp số cộng $u_1=120$, $d=12$; phương án 2 là cấp số nhân $v_1=120$, $q=1{,}08$. a) Đúng: $u_3=120+2\cdot12=144$. b) Sai: $v_3=120\cdot1{,}08^2=139{,}968<140$. c) Đúng: $S_{10}=\dfrac{10(2\cdot120+9\cdot12)}{2}=5\cdot348=1740$. d) Sai: $T_{10}=120\cdot\dfrac{1{,}08^{10}-1}{0{,}08}\approx1738{,}4<1740$ (triệu đồng).`,
  { verify: '(()=>{let s1=0,s2=0;for(let k=1;k<=10;k++){s1+=120+12*(k-1);s2+=120*1.08**(k-1)}return [120+12*2===144, 120*1.08**2>140, s1===1740, s2>s1]})()' }));
T3.push(tf(R`Cho hình lăng trụ tam giác $ABC.A'B'C'$. Gọi $M$, $N$ lần lượt là trung điểm của $AB$, $A'B'$; $G$, $G'$ lần lượt là trọng tâm của các tam giác $ABC$, $A'B'C'$ (hình bên).`,
  [R`$MN\parallel CC'$.`, R`$GG'\parallel(ABB'A')$.`, R`Giao tuyến của hai mặt phẳng $(A'BC)$ và $(AB'C')$ song song với $BC$.`, R`Đường thẳng $MG'$ song song với mặt phẳng $(BCC'B')$.`],
  [true, true, true, false],
  R`a) Đúng: $ABB'A'$ là hình bình hành nên $MN\parallel AA'\parallel CC'$. b) Đúng: $MNC'C$ là hình bình hành ($MN\parallel CC'$, $MN=CC'$); $G\in CM$, $G'\in C'N$ với $\dfrac{CG}{CM}=\dfrac{C'G'}{C'N}=\dfrac23$ nên $GG'\parallel CC'\parallel AA'$, mà $AA'\subset(ABB'A')$, $G\notin(ABB'A')$. c) Đúng: gọi $P=A'B\cap AB'$, $Q=A'C\cap AC'$ (tâm các mặt bên). $P$, $Q$ chung cho hai mặt phẳng nên giao tuyến là $PQ$, và $PQ$ là đường trung bình của tam giác $A'BC$ nên $PQ\parallel BC$. d) Sai: $G'$ nằm trên $C'N$ với $C'G'=\dfrac23C'N$; trong mặt phẳng $(MNC'C)$, đường thẳng $MG'$ cắt $CC'$ (kéo dài) vì $MG'$ không song song với $MN\parallel CC'$, mà $CC'\subset(BCC'B')$, nên $MG'$ cắt $(BCC'B')$.`,
  { verify: `(()=>{${PAR3}const A=[0,0,0],B=[4,0,0],C=[1,3,0],s=[0.8,0.6,4],A1=add(A,s),B1=add(B,s),C1=add(C,s),M=mul(0.5,add(A,B)),N=mul(0.5,add(A1,B1)),G=mul(1/3,add(add(A,B),C)),G1=add(G,s),P=mul(0.5,add(A1,B)),Q=mul(0.5,add(A1,C)),on=(X,a,b,c)=>near(dot(sub(X,a),nrm(a,b,c)),0);return [par(sub(N,M),sub(C1,C)), lineParPlane(G,sub(G1,G),A,B,A1), on(P,A1,B,C)&&on(P,A,B1,C1)&&on(Q,A1,B,C)&&on(Q,A,B1,C1)&&par(sub(Q,P),sub(C,B)), lineParPlane(M,sub(G1,M),B,C,B1)]})()`, ...img('gioi', 15) }));
T3.push(tf(R`Cho hàm số $f(x)=\begin{cases}\dfrac{x^2-(m+1)x+m}{x-1} & \text{khi } x\neq1\\ m^2-1 & \text{khi } x=1\end{cases}$ với $m$ là tham số.`,
  [R`$\lim\limits_{x\to1}f(x)=1-m$.`, R`Có đúng hai giá trị của $m$ để hàm số liên tục tại $x=1$.`, R`$\lim\limits_{x\to+\infty}\dfrac{f(x)}{2x+1}=1$.`, R`Khi $m=-2$, hàm số liên tục trên $\mathbb{R}$.`],
  [true, true, false, true],
  R`$x^2-(m+1)x+m=(x-1)(x-m)$ nên $f(x)=x-m$ với $x\neq1$. a) Đúng: $\lim\limits_{x\to1}f(x)=1-m$. b) Đúng: liên tục tại $x=1\Leftrightarrow m^2-1=1-m\Leftrightarrow m^2+m-2=0\Leftrightarrow m=1$ hoặc $m=-2$. c) Sai: $\lim\limits_{x\to+\infty}\dfrac{x-m}{2x+1}=\dfrac12$. d) Đúng: khi $m=-2$, $f(x)=x+2$ với $x\neq1$ và $f(1)=3=1+2$, nên $f(x)=x+2$ trên $\mathbb{R}$, liên tục.`,
  { verify: '(()=>{const F=m=>x=>(x*x-(m+1)*x+m)/(x-1),lim=m=>Math.round(F(m)(1+1e-7)*1e5)/1e5;let c=0;for(let m=-20;m<=20;m+=0.5)if(Math.abs(lim(m)-(m*m-1))<1e-4)c++;return [[0,2,-3].every(m=>Math.abs(lim(m)-(1-m))<1e-4), c===2, Math.round(F(3)(1e9)/(2e9+1)*1e6)/1e6===1, Math.abs(lim(-2)-((-2)**2-1))<1e-4]})()' }));

T3.push(sa(R`Ở một cảng biển, độ sâu của mực nước (đơn vị: mét) sau $t$ giờ kể từ $0$ giờ được mô hình hóa bởi $h(t)=5+2\sin\dfrac{\pi t}{6}$. Trong khoảng thời gian $0\le t\le24$, có bao nhiêu thời điểm độ sâu của mực nước bằng $6$ m?`, ['4'],
  R`$h(t)=6\Leftrightarrow\sin\dfrac{\pi t}{6}=\dfrac12\Leftrightarrow\dfrac{\pi t}{6}=\dfrac{\pi}{6}+k2\pi$ hoặc $\dfrac{\pi t}{6}=\dfrac{5\pi}{6}+k2\pi\Leftrightarrow t=1+12k$ hoặc $t=5+12k$. Với $0\le t\le24$: $t\in\{1;5;13;17\}$. Có $4$ thời điểm.`,
  { verify: SIGNCH('t=>5+2*Math.sin(Math.PI*t/6)-6', 0, 24) }));
T3.push(sa(R`Một chiếc máy được mua với giá $500$ triệu đồng. Mỗi năm giá trị của máy giảm $10\%$ so với năm trước. Hỏi sau ít nhất bao nhiêu năm thì giá trị của chiếc máy nhỏ hơn $200$ triệu đồng?`, ['9'],
  R`Giá trị sau $n$ năm là $u_n=500\cdot0{,}9^n$ (cấp số nhân công bội $0{,}9$). Tính lần lượt: $0{,}9^8\approx0{,}4305$ nên $u_8\approx215{,}2>200$; $0{,}9^9\approx0{,}3874$ nên $u_9\approx193{,}7<200$. Vậy cần ít nhất $9$ năm.`,
  { verify: '(()=>{let v=500,n=0;while(v>=200){v*=0.9;n++}return n})()' }));
T3.push(sa(R`Tính giới hạn $\lim\limits_{x\to3}\dfrac{\sqrt{x+1}-2}{\sqrt{x+6}-3}$.`, ['1,5', '1.5'],
  R`Nhân liên hợp cả tử và mẫu: $\dfrac{\sqrt{x+1}-2}{\sqrt{x+6}-3}=\dfrac{(x-3)(\sqrt{x+6}+3)}{(x-3)(\sqrt{x+1}+2)}=\dfrac{\sqrt{x+6}+3}{\sqrt{x+1}+2}\to\dfrac{6}{4}=1{,}5$.`,
  { verify: '(x=>Math.round((Math.sqrt(x+1)-2)/(Math.sqrt(x+6)-3)*1e5)/1e5)(3+1e-7)' }));
T3.push(sa(R`Cho hàm số $f(x)=\begin{cases}\dfrac{x^2+ax+b}{x-2} & \text{khi } x\neq2\\ 5 & \text{khi } x=2\end{cases}$ ($a$, $b$ là các số thực). Biết hàm số liên tục tại $x=2$. Tính $a-b$.`, ['7'],
  R`Để $\lim\limits_{x\to2}f(x)$ hữu hạn, tử số phải triệt tiêu tại $x=2$: $4+2a+b=0\Rightarrow b=-4-2a$. Khi đó $x^2+ax+b=(x-2)(x+a+2)$ nên $\lim\limits_{x\to2}f(x)=4+a$. Liên tục tại $x=2\Leftrightarrow4+a=5\Leftrightarrow a=1$, $b=-6$. Vậy $a-b=7$.`,
  { verify: '(()=>{for(let a=-10;a<=10;a++)for(let b=-20;b<=20;b++){const f=x=>(x*x+a*x+b)/(x-2);if(Math.abs(f(2+1e-7)-5)<1e-4&&Math.abs(f(2-1e-7)-5)<1e-4)return a-b}})()' }));
T3.push(sa(R`Cho hình chóp $S.ABCD$ có đáy là hình bình hành. Điểm $M$ thuộc cạnh $SA$ sao cho $SM=3MA$. Mặt phẳng $(MCD)$ cắt cạnh $SB$ tại $N$ (hình bên). Tính tỉ số $\dfrac{MN}{CD}$.`, ['0,75', '0.75'],
  R`Ta có $CD\parallel AB$ nên $CD\parallel(SAB)$. Mặt phẳng $(MCD)$ chứa $CD$ và cắt $(SAB)$ theo giao tuyến qua $M$ song song với $CD$, tức song song với $AB$; giao tuyến cắt $SB$ tại $N$. Trong tam giác $SAB$: $\dfrac{MN}{AB}=\dfrac{SM}{SA}=\dfrac34$. Vì $AB=CD$ nên $\dfrac{MN}{CD}=0{,}75$.`,
  { verify: `(()=>{${PAR3}${PYC}const M=add(S,mul(0.75,sub(A,S))),n=nrm(M,C,D),t=dot(sub(M,S),n)/dot(sub(B,S),n),N=add(S,mul(t,sub(B,S)));return Math.round(len(sub(N,M))/len(sub(D,C))*1e9)/1e9})()`, ...img('gioi', 21) }));
{
  const u = [10, 12, 14, 16, 18, 20], n = [5, 12, 18, 10, 5];
  T3.push(sa(R`Cân nặng (đơn vị: kg) của $50$ trẻ em $3$ tuổi ở một khu dân cư được ghi lại như sau:` + table('Cân nặng (kg)', grp(u), [['Số trẻ', n]]) + R`Tính mốt của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm).`, ['14,86', '14.86'],
    R`Nhóm chứa mốt là $[14;16)$ (tần số lớn nhất $18$), nhóm trước có tần số $12$, nhóm sau có tần số $10$. $M_0=14+\dfrac{18-12}{(18-12)+(18-10)}\cdot2=14+\dfrac{6}{14}\cdot2=14+\dfrac67\approx14{,}86$ (kg).`,
    { verify: r2(`${MODE}(${J(u)},${J(n)})`) }));
}

writeExams({
  outDir: resolve(here, '..'), grade: 11, topic: 'Ôn tập học kì I', slugBase: 'on-tap-hk1', figDir: 'hinh/on-tap-hk1', figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), cấu trúc thi TN THPT, 90 phút: góc và phương trình lượng giác, dãy số – cấp số cộng – cấp số nhân, số đặc trưng của mẫu số liệu ghép nhóm, quan hệ song song trong không gian, giới hạn và hàm số liên tục (hết Chương V).',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), cấu trúc thi TN THPT, 90 phút: phương trình lượng giác và dao động điều hòa, cấp số trong thực tế, mốt – tứ phân vị của mẫu số liệu ghép nhóm, giao tuyến – thiết diện – phép chiếu song song, giới hạn và liên tục có tham số (hết Chương V).',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), cấu trúc thi TN THPT, 90 phút: phương trình lượng giác quy về bậc hai, cấp số nhân lùi vô hạn, so sánh phương án lương, Thalès trong không gian và thiết diện, giới hạn dạng vô định, tần số chưa biết của mẫu số liệu ghép nhóm (hết Chương V).',
  },
});
