// Sinh 3 đề Ôn tập học kì I — Toán 9 (Chương I–V, SGK KNTT), cấu trúc TN 12–4–6, 90 phút.
//   node de-thi/toan-9/sinh-de/on-tap-hk1.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, r1, r2, mc, tf, sa, writeExams } from '../../sinh-de-chung/lib-de.mjs';
import { draw, text, line, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const rad = (d) => (d * Math.PI) / 180;
const arc = (c, r, a1, a2, col = '#c0392b') => {
  const p = (a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
};
const lab = (c, r, a, s, o = {}) => text(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)), s, { it: false, size: 15, fill: '#c0392b', ...o });
const sq = (p, ux, uy, s = 11) => `<polyline points="${p[0] + ux[0] * s},${p[1] + ux[1] * s} ${p[0] + (ux[0] + uy[0]) * s},${p[1] + (ux[1] + uy[1]) * s} ${p[0] + uy[0] * s},${p[1] + uy[1] * s}" fill="none" stroke="#000" stroke-width="1.2"/>`;
const circ = (c, r, o = {}) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"/>`;

// ---------------- HÌNH ----------------
const H = {};
{ // tam giác vuông ABC, đường cao AH
  const A = [60, 40], B = [60 + 6 * 34 * Math.sqrt(3) * 0 + 0, 0];
  const a = [40, 230], c = [40 + 6 * Math.sqrt(3) * 32, 230], b = [40, 230 - 6 * 32];
  // A vuông ở góc dưới trái: A=a, B=c (phải), C=b (trên)
  const P = { A: a, B: c, C: b };
  const t = ((P.A[0] - P.B[0]) * (P.C[0] - P.B[0]) + (P.A[1] - P.B[1]) * (P.C[1] - P.B[1])) / ((P.C[0] - P.B[0]) ** 2 + (P.C[1] - P.B[1]) ** 2);
  const Hh = [P.B[0] + t * (P.C[0] - P.B[0]), P.B[1] + t * (P.C[1] - P.B[1])];
  void A; void B;
  H['tb-cau-15'] = draw({ pts: { ...P, H: Hh }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'H', { dash: true }]], dots: ['H'],
    labels: { A: [-14, 10], B: [14, 10], C: [-12, -10], H: [10, -12] }, extra: sq(P.A, [1, 0], [0, -1]) + arc(P.B, 40, 150, 180) + lab(P.B, 58, 166, '30°') + text(22, 136, '6', { it: false, size: 16 }) });
}
{ // thang dựa tường
  const G = [60, 250], W = [260, 250], T = [260, 250 - 200 * Math.tan(rad(60))];
  let e = `<rect x="260" y="${T[1] - 30}" width="22" height="${250 - T[1] + 30}" fill="#d7ccc8" stroke="#8d6e63"/>` + line(20, 250, 300, 250, { w: 2 });
  e += line(...G, ...T, { w: 4, color: '#795548' }) + sq(W, [-1, 0], [0, -1]) + arc(G, 36, 0, 60) + lab(G, 54, 30, '60°') + text((G[0] + T[0]) / 2 - 22, (G[1] + T[1]) / 2, '4 m', { it: false, size: 16 });
  H['tb-cau-21'] = draw({ hide: ['P'], pts: { A: G, C: W, B: T, P: [282, T[1] - 30] }, dots: ['A', 'B', 'C'], labels: { A: [-6, 16], C: [-12, 16], B: [-14, -6] }, extra: e });
}
{ // máy bay cất cánh
  const A = [40, 240], B = [40 + 330 * Math.cos(rad(20)), 240 - 330 * Math.sin(rad(20))], Hh = [B[0], 240];
  let e = line(20, 240, 400, 240, { w: 2 }) + line(...A, ...B, { color: '#1f5fa8', w: 2 }) + line(...B, ...Hh, { dash: true }) + sq(Hh, [-1, 0], [0, -1]) + arc(A, 50, 0, 20) + lab(A, 70, 9, '20°');
  e += `<path d="M ${B[0] - 14} ${B[1] + 4} L ${B[0] + 14} ${B[1] - 6} L ${B[0] + 6} ${B[1] + 2} Z" fill="#555"/>`;
  H['kha-cau-15'] = draw({ pts: { A, B, H: Hh }, dots: ['A', 'B', 'H'], labels: { A: [-6, 16], B: [10, -14], H: [10, 16] }, extra: e });
}
{ // hai tiếp tuyến MA, MB
  const O = [110, 150], r = 75, M = [110 + 125, 150], t = Math.acos(3 / 5);
  const A = [O[0] + r * Math.cos(t), O[1] - r * Math.sin(t)], B = [O[0] + r * Math.cos(t), O[1] + r * Math.sin(t)], Hh = [A[0], 150];
  H['kha-cau-16'] = draw({ hide: ['P1', 'P2', 'P3'], pts: { O, M, A, B, H: Hh, P1: [O[0] - r, O[1]], P2: [O[0], O[1] - r], P3: [O[0], O[1] + r] }, segs: [['M', 'A'], ['M', 'B'], ['O', 'A'], ['O', 'B'], ['O', 'M', { dash: true }], ['A', 'B', { dash: true }]], dots: ['O', 'M', 'A', 'B'],
    labels: { O: [-12, 6], M: [14, 0], A: [2, -14], B: [2, 15], H: [10, 13] }, extra: circ(O, r), pad: 40 });
}
{ // tàu nhìn đỉnh tháp
  const Hh = [360, 230], T = [360, 230 - 140], S = [360 - 140 / Math.tan(rad(25)), 230];
  let e = `<rect x="350" y="${T[1]}" width="20" height="140" fill="#eceff1" stroke="#607d8b"/>` + `<rect x="0" y="230" width="400" height="30" fill="#dceefb"/>`;
  e += line(...S, ...T, { dash: true, color: '#1f5fa8' }) + arc(S, 40, 0, 25) + lab(S, 60, 12, '25°') + text(388, 160, '30 m', { it: false, size: 15 });
  e += `<path d="M ${S[0] - 22} ${S[1] - 2} L ${S[0] + 18} ${S[1] - 2} L ${S[0] + 12} ${S[1] + 8} L ${S[0] - 16} ${S[1] + 8} Z" fill="#7f8c8d"/>`;
  H['kha-cau-21'] = draw({ pts: { A: S, B: T, H: Hh, R: [405, 260] }, hide: ['R'], dots: ['A', 'B'], labels: { A: [0, -16], B: [-14, -8], H: [-24, -10] }, extra: e });
}
{ // tháp và hai góc nâng 30°, 45°
  const h = 160, Hh = [380, 240], T = [380, 240 - h], B = [380 - h, 240], A = [380 - h * Math.sqrt(3), 240];
  let e = line(A[0] - 15, 240, 400, 240, { w: 2 }) + line(...Hh, ...T, { w: 5, color: '#555' }) + line(...A, ...T, { dash: true, color: '#1f5fa8' }) + line(...B, ...T, { dash: true, color: '#1f5fa8' });
  e += arc(A, 46, 0, 30) + lab(A, 64, 14, '30°') + arc(B, 34, 0, 45) + lab(B, 52, 22, '45°') + text((A[0] + B[0]) / 2, 258, '20 m', { it: false, size: 15 }) + sq(Hh, [-1, 0], [0, -1]);
  H['gioi-cau-15'] = draw({ pts: { A, B, H: Hh, T }, dots: ['A', 'B'], labels: { A: [0, 18], B: [0, 18], H: [12, 14], T: [14, -6] }, extra: e });
}
{ // nửa đường tròn, hai tiếp tuyến Ax, By, tiếp tuyến MN
  const O = [200, 250], R0 = 120, A = [80, 250], B = [320, 250], am = 80, bn = R0 * R0 / am;
  const M = [80, 250 - am], N = [320, 250 - bn];
  // tiếp điểm C: chân đường vuông góc từ O xuống MN
  const d = [N[0] - M[0], N[1] - M[1]], tt = ((O[0] - M[0]) * d[0] + (O[1] - M[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), C = [M[0] + tt * d[0], M[1] + tt * d[1]];
  let e = `<path d="M 80 250 A 120 120 0 0 1 320 250" fill="none" stroke="#000" stroke-width="1.8"/>` + line(80, 250, 80, 250 - 230, { w: 1.5 }) + line(320, 250, 320, 250 - 230, { w: 1.5 }) + text(70, 30, 'x') + text(332, 30, 'y');
  H['gioi-cau-16'] = draw({ pts: { A, B, O, M, N, C }, segs: [['A', 'B'], ['M', 'N', { color: '#1f5fa8' }], ['O', 'M', { dash: true }], ['O', 'N', { dash: true }], ['O', 'C', { dash: true }]], dots: ['O', 'M', 'N', 'C'],
    labels: { A: [-6, 16], B: [6, 16], O: [0, 16], M: [-14, 0], N: [14, 0], C: [4, -15] }, extra: e });
}
{ // một phần ba hình vành khuyên
  const O = [200, 250], R1 = 180, r0 = 120, a1 = 30, a2 = 150;
  const p = (r, a) => [O[0] + r * Math.cos(rad(a)), O[1] - r * Math.sin(rad(a))];
  const [o1, o2, i1, i2] = [p(R1, a1), p(R1, a2), p(r0, a1), p(r0, a2)];
  let b = `<path d="M ${o1.join(' ')} A ${R1} ${R1} 0 0 0 ${o2.join(' ')} L ${i2.join(' ')} A ${r0} ${r0} 0 0 1 ${i1.join(' ')} Z" fill="#f9e0b0" stroke="#000" stroke-width="1.8"/>`;
  b += line(...O, ...i1, { dash: true }) + line(...O, ...i2, { dash: true }) + dot(...O) + text(O[0], O[1] + 16, 'O') + arc(O, 30, a1, a2) + lab(O, 46, 90, '120°');
  b += line(...O, ...p(R1, 60), { w: 1, color: '#1f5fa8' }) + text(...p(R1 * 0.82, 66), '9 dm', { it: false, size: 15, fill: '#1f5fa8' }) + text(...p(r0 * 0.7, 118), '6 dm', { it: false, size: 15, fill: '#1f5fa8' }) + line(...O, ...p(r0, 112), { w: 1, color: '#1f5fa8' });
  H['gioi-cau-21'] = wrap(400, 280, b, 0, 40);
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Cặp số nào sau đây là nghiệm của phương trình $2x-y=3$?`,
  '$(2;1)$', ['$(1;2)$', '$(0;3)$', '$(3;2)$'], 1,
  R`Thay $(2;1)$: $2\cdot2-1=3$, đúng. Thay $(1;2)$: $2-2=0\neq3$; $(0;3)$: $0-3=-3\neq3$; $(3;2)$: $6-2=4\neq3$.`));
T1.push(mc(R`Nghiệm của hệ phương trình $\begin{cases}x+y=5\\x-y=1\end{cases}$ là`,
  '$(3;2)$', ['$(2;3)$', '$(4;1)$', '$(1;4)$'], 0,
  R`Cộng vế theo vế: $2x=6\Leftrightarrow x=3$, suy ra $y=5-3=2$. Nghiệm là $(x;y)=(3;2)$. Phương án $(2;3)$ là đổi chỗ $x$, $y$ (không thỏa $x-y=1$).`));
T1.push(mc(R`Điều kiện xác định của phương trình $\dfrac{x}{x-2}+\dfrac{1}{x}=\dfrac{3}{x(x-2)}$ là`,
  R`$x\neq0$ và $x\neq2$`, [R`$x\neq2$`, R`$x\neq0$`, R`$x\neq-2$ và $x\neq0$`], 3,
  R`Các mẫu thức $x-2$, $x$, $x(x-2)$ phải khác $0$, tức $x\neq0$ và $x\neq2$.`));
T1.push(mc(R`Phương trình $(x-3)(2x+1)=0$ có các nghiệm là`,
  R`$x=3$ và $x=-\dfrac12$`, [R`$x=-3$ và $x=\dfrac12$`, R`$x=3$ và $x=\dfrac12$`, R`$x=3$ và $x=-2$`], 2,
  R`$(x-3)(2x+1)=0\Leftrightarrow x-3=0$ hoặc $2x+1=0\Leftrightarrow x=3$ hoặc $x=-\dfrac12$. Phương án $x=3$ và $x=\dfrac12$ sai dấu khi giải $2x+1=0$.`));
T1.push(mc(R`Nghiệm của bất phương trình $3x-6>0$ là`,
  '$x>2$', ['$x<2$', '$x>-2$', '$x>6$'], 0,
  R`$3x-6>0\Leftrightarrow3x>6\Leftrightarrow x>2$ (chia hai vế cho $3>0$, giữ nguyên chiều). Phương án $x>-2$ là chuyển vế sai dấu.`));
T1.push(mc(R`Cho hai số thực $a$, $b$ với $a>b$. Khẳng định nào sau đây đúng?`,
  '$-2a<-2b$', ['$a-3<b-3$', '$2a<2b$', '$-a>-b$'], 3,
  R`Nhân hai vế của bất đẳng thức $a>b$ với số âm $-2$ thì đổi chiều: $-2a<-2b$. Các phương án khác sai: cộng hoặc nhân với số dương giữ nguyên chiều ($a-3>b-3$, $2a>2b$), còn nhân với $-1$ phải đổi chiều ($-a<-b$).`));
T1.push(mc(R`Giá trị của biểu thức $\sqrt{\left(1-\sqrt2\right)^2}$ bằng`,
  R`$\sqrt2-1$`, [R`$1-\sqrt2$`, R`$1+\sqrt2$`, R`$-1-\sqrt2$`], 1,
  R`$\sqrt{A^2}=|A|$. Vì $1<\sqrt2$ nên $1-\sqrt2<0$, do đó $\sqrt{\left(1-\sqrt2\right)^2}=\left|1-\sqrt2\right|=\sqrt2-1$. Phương án $1-\sqrt2$ là quên lấy giá trị tuyệt đối (kết quả âm, vô lí vì căn bậc hai không âm).`));
T1.push(mc(R`Điều kiện xác định của biểu thức $\sqrt{2x-6}$ là`,
  R`$x\ge3$`, ['$x>3$', R`$x\le3$`, R`$x\ge-3$`], 2,
  R`$\sqrt{2x-6}$ xác định $\Leftrightarrow2x-6\ge0\Leftrightarrow x\ge3$. Phương án $x>3$ bỏ sót trường hợp $2x-6=0$.`));
T1.push(mc(R`Giá trị của $\sqrt[3]{-27}$ bằng`,
  '$-3$', ['$3$', '$-9$', '$9$'], 3,
  R`$(-3)^3=-27$ nên $\sqrt[3]{-27}=-3$. Căn bậc ba của số âm là số âm. Phương án $-9$ là nhầm với $\dfrac{-27}{3}$.`,
  { verify: 'Math.cbrt(-27)' }));
T1.push(mc(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=3$, $AC=4$, $BC=5$. Giá trị của $\sin B$ là`,
  R`$\dfrac45$`, [R`$\dfrac35$`, R`$\dfrac34$`, R`$\dfrac43$`], 0,
  R`$\sin B=\dfrac{\text{cạnh đối}}{\text{cạnh huyền}}=\dfrac{AC}{BC}=\dfrac45$. Phương án $\dfrac35$ là $\cos B$; $\dfrac43$ là $\tan B$.`));
T1.push(mc(R`Độ dài cung tròn có số đo $60^\circ$ của đường tròn bán kính $6$ cm là`,
  R`$2\pi$ cm`, [R`$6\pi$ cm`, R`$\pi$ cm`, R`$12\pi$ cm`], 1,
  R`$l=\dfrac{\pi Rn}{180}=\dfrac{\pi\cdot6\cdot60}{180}=2\pi$ (cm). Phương án $6\pi$ cm là diện tích hình quạt tương ứng ($\dfrac{\pi R^2n}{360}$) nhầm sang độ dài.`));
T1.push(mc(R`Cho đường tròn $(O;5\text{ cm})$ và đường thẳng $d$ cách tâm $O$ một khoảng $3$ cm. Số điểm chung của $d$ và đường tròn là`,
  '$2$', ['$1$', '$0$', '$3$'], 2,
  R`Khoảng cách từ tâm đến đường thẳng $d=3<R=5$ nên đường thẳng cắt đường tròn tại $2$ điểm.`,
  { verify: '3<5?2:(3===5?1:0)' }));

T1.push(tf(R`Một buổi biểu diễn gây quỹ bán được $400$ vé gồm hai loại: vé loại I giá $80$ nghìn đồng, vé loại II giá $50$ nghìn đồng. Tổng số tiền thu được là $26{,}6$ triệu đồng. Gọi $x$, $y$ lần lượt là số vé loại I, loại II.`,
  [R`$x$, $y$ thỏa mãn hệ $\begin{cases}x+y=400\\80x+50y=26600\end{cases}$.`, R`Số vé loại I bán được là $220$ vé.`, R`Số vé loại II bán được nhiều hơn số vé loại I.`, R`Số tiền thu được từ vé loại II là $9$ triệu đồng.`],
  [true, true, false, true],
  R`a) Đúng: tổng số vé $400$; tổng tiền $26{,}6$ triệu $=26600$ nghìn đồng. b) Đúng: thế $y=400-x$: $80x+20000-50x=26600\Leftrightarrow30x=6600\Leftrightarrow x=220$. c) Sai: $y=180<220$. d) Đúng: $180\cdot50=9000$ nghìn đồng $=9$ triệu đồng.`,
  { verify: '(()=>{for(let x=0;x<=400;x++){const y=400-x;if(80*x+50*y===26600)return [true, x===220, y>x, y*50===9000]}})()' }));
T1.push(tf(R`Cho biểu thức $P=\dfrac{\sqrt x}{\sqrt x-2}$ với $x\ge0$, $x\neq4$.`,
  [R`Khi $x=9$ thì $P=3$.`, R`Khi $x=16$ thì $P=2$.`, R`Không có giá trị nào của $x$ để $P=1$.`, R`$P<0$ khi và chỉ khi $0\le x<4$.`],
  [true, true, true, false],
  R`a) Đúng: $P=\dfrac{3}{3-2}=3$. b) Đúng: $P=\dfrac{4}{4-2}=2$. c) Đúng: $P=1\Leftrightarrow\sqrt x=\sqrt x-2\Leftrightarrow0=-2$, vô lí. d) Sai: khi $x=0$ thì $P=0$ (không âm); $P<0\Leftrightarrow0<x<4$.`,
  { verify: '(()=>{const P=x=>Math.sqrt(x)/(Math.sqrt(x)-2);let none=true;for(let i=0;i<=100000;i++){const x=i/1000;if(x!==4&&Math.abs(P(x)-1)<1e-9)none=false}let ok=true;for(let i=0;i<4000;i++){const x=i/1000;if(!(P(x)<0))ok=false}return [P(9)===3, P(16)===2, none, ok]})()' }));
T1.push(tf(R`Cho tam giác $ABC$ vuông tại $A$ có $AC=6$ cm, $\widehat{B}=30^\circ$; $AH$ là đường cao (hình bên).`,
  [R`$BC=12$ cm.`, R`$AB=6\sqrt3$ cm.`, R`$\tan C=\dfrac{\sqrt3}{3}$.`, R`$AH=3\sqrt3$ cm.`],
  [true, true, false, true],
  R`a) Đúng: $\sin B=\dfrac{AC}{BC}\Rightarrow BC=\dfrac{6}{\sin30^\circ}=12$ cm. b) Đúng: $AB=BC\cos30^\circ=12\cdot\dfrac{\sqrt3}{2}=6\sqrt3$ cm. c) Sai: $\widehat C=60^\circ$ nên $\tan C=\sqrt3$ (giá trị $\dfrac{\sqrt3}{3}$ là $\tan B$). d) Đúng: $AH\cdot BC=AB\cdot AC\Rightarrow AH=\dfrac{6\sqrt3\cdot6}{12}=3\sqrt3$ cm.`,
  { verify: '(()=>{const d=x=>x*Math.PI/180,AC=6,BC=AC/Math.sin(d(30)),AB=BC*Math.cos(d(30)),n=(a,b)=>Math.abs(a-b)<1e-9;return [n(BC,12), n(AB,6*Math.sqrt(3)), n(Math.tan(d(60)),Math.sqrt(3)/3), n(AB*AC/BC,3*Math.sqrt(3))]})()', ...img('tb', 15) }));
T1.push(tf(R`Cho hai đường tròn $(O;4\text{ cm})$ và $(O';3\text{ cm})$ với $OO'=5$ cm.`,
  [R`Hai đường tròn cắt nhau.`, R`Hai đường tròn có đúng hai điểm chung.`, R`Nếu $OO'=7$ cm thì hai đường tròn cắt nhau.`, R`Nếu $OO'=1$ cm thì hai đường tròn tiếp xúc trong.`],
  [true, true, false, true],
  R`Với $R=4$, $r=3$: $R-r=1$, $R+r=7$. a) Đúng: $1<5<7$. b) Đúng: hai đường tròn cắt nhau có đúng hai điểm chung. c) Sai: $OO'=7=R+r$ thì hai đường tròn tiếp xúc ngoài (một điểm chung). d) Đúng: $OO'=1=R-r$ thì tiếp xúc trong.`,
  { verify: '(()=>{const pos=(d,R,r)=>d>R+r?"ngoài nhau":d===R+r?"tiếp xúc ngoài":d>R-r?"cắt nhau":d===R-r?"tiếp xúc trong":"đựng nhau";return [pos(5,4,3)==="cắt nhau", pos(5,4,3)==="cắt nhau", pos(7,4,3)==="cắt nhau", pos(1,4,3)==="tiếp xúc trong"]})()' }));

T1.push(sa(R`Biết $(x;y)$ là nghiệm của hệ phương trình $\begin{cases}2x+y=7\\x-y=2\end{cases}$. Tính $x+2y$.`, ['5'],
  R`Cộng vế theo vế: $3x=9\Leftrightarrow x=3$, suy ra $y=x-2=1$. Vậy $x+2y=3+2=5$.`,
  { verify: '(()=>{for(let x=-20;x<=20;x++)for(let y=-20;y<=20;y++)if(2*x+y===7&&x-y===2)return x+2*y})()' }));
T1.push(sa(R`Giải phương trình $\dfrac{2}{x-1}=\dfrac{3}{x+1}$.`, ['5'],
  R`Điều kiện $x\neq\pm1$. Quy đồng và khử mẫu: $2(x+1)=3(x-1)\Leftrightarrow2x+2=3x-3\Leftrightarrow x=5$ (thỏa mãn điều kiện).`,
  { verify: '(()=>{for(let x=-50;x<=50;x++){if(x===1||x===-1)continue;if(Math.abs(2/(x-1)-3/(x+1))<1e-12)return x}})()' }));
T1.push(sa(R`Bất phương trình $2x-5\le7$ có bao nhiêu nghiệm nguyên dương?`, ['6'],
  R`$2x-5\le7\Leftrightarrow2x\le12\Leftrightarrow x\le6$. Các nghiệm nguyên dương là $1;2;3;4;5;6$: có $6$ nghiệm.`,
  { verify: '(()=>{let c=0;for(let x=1;x<=100;x++)if(2*x-5<=7)c++;return c})()' }));
T1.push(sa(R`Tính giá trị của biểu thức $\sqrt8\cdot\sqrt2+\sqrt{45}:\sqrt5$.`, ['7'],
  R`$\sqrt8\cdot\sqrt2=\sqrt{16}=4$; $\sqrt{45}:\sqrt5=\sqrt9=3$. Vậy biểu thức bằng $4+3=7$.`,
  { verify: 'Math.round((Math.sqrt(8)*Math.sqrt(2)+Math.sqrt(45)/Math.sqrt(5))*1e9)/1e9' }));
T1.push(sa(R`Một chiếc thang dài $4$ m dựa vào một bức tường thẳng đứng, thang tạo với mặt đất một góc $60^\circ$ (hình bên). Chân thang cách chân tường bao nhiêu mét?`, ['2'],
  R`Trong tam giác vuông tạo bởi thang, tường và mặt đất, khoảng cách từ chân thang đến chân tường là cạnh kề với góc $60^\circ$: $4\cos60^\circ=4\cdot\dfrac12=2$ (m).`,
  { verify: 'Math.round(4*Math.cos(Math.PI/3)*1e9)/1e9', ...img('tb', 21) }));
T1.push(sa(R`Tính diện tích hình quạt tròn bán kính $6$ cm, số đo cung $120^\circ$ (đơn vị: cm², làm tròn đến hàng phần mười).`, ['37,7', '37.7'],
  R`$S=\dfrac{\pi R^2n}{360}=\dfrac{\pi\cdot36\cdot120}{360}=12\pi\approx37{,}7$ (cm²).`,
  { verify: r1('Math.PI*36*120/360') }));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Giá trị của $m$ để hệ phương trình $\begin{cases}x+2y=3\\2x+my=6\end{cases}$ có vô số nghiệm là`,
  '$4$', ['$2$', '$-4$', '$1$'], 2,
  R`Từ phương trình thứ nhất, $2x+4y=6$. Hệ có vô số nghiệm khi phương trình thứ hai trùng với $2x+4y=6$, tức $m=4$. Với $m\neq4$, trừ hai phương trình được $(m-4)y=0\Rightarrow y=0$, $x=3$: hệ có nghiệm duy nhất.`,
  { verify: '(()=>{for(let m=-10;m<=10;m++){if(1/2===2/m&&2/m===3/6)return m}})()' }));
T2.push(mc(R`Nghiệm của hệ phương trình $\begin{cases}3x-2y=4\\2x+3y=7\end{cases}$ là`,
  '$(2;1)$', ['$(1;2)$', '$(2;-1)$', '$(-2;1)$'], 0,
  R`Nhân phương trình thứ nhất với $3$, thứ hai với $2$ rồi cộng: $9x+4x=12+14\Leftrightarrow13x=26\Leftrightarrow x=2$; thay vào: $3\cdot2-2y=4\Leftrightarrow y=1$. Kiểm tra: $2\cdot2+3\cdot1=7$. Nghiệm $(2;1)$.`));
T2.push(mc(R`Tập nghiệm của phương trình $\dfrac{x}{x-2}-\dfrac{1}{x+2}=\dfrac{8}{x^2-4}$ là`,
  R`$\{-3\}$`, [R`$\{2\}$`, R`$\{-3;2\}$`, R`$\varnothing$`], 1,
  R`Điều kiện $x\neq\pm2$. Khử mẫu: $x(x+2)-(x-2)=8\Leftrightarrow x^2+x-6=0\Leftrightarrow(x+3)(x-2)=0\Leftrightarrow x=-3$ hoặc $x=2$. Đối chiếu điều kiện, loại $x=2$. Tập nghiệm $\{-3\}$. Phương án $\{-3;2\}$ là quên đối chiếu điều kiện xác định.`));
T2.push(mc(R`Phương trình $x^3-4x=0$ có bao nhiêu nghiệm?`,
  '$3$', ['$2$', '$1$', '$0$'], 3,
  R`$x^3-4x=x(x-2)(x+2)=0\Leftrightarrow x\in\{0;2;-2\}$: có $3$ nghiệm. Phương án $2$ là chia hai vế cho $x$ làm mất nghiệm $x=0$.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)if(x**3-4*x===0)c++;return c})()' }));
T2.push(mc(R`Nghiệm của bất phương trình $\dfrac{x-1}{2}-\dfrac{x+1}{3}\ge1$ là`,
  R`$x\ge11$`, [R`$x\le11$`, R`$x\ge1$`, R`$x\ge7$`], 0,
  R`Nhân hai vế với $6>0$: $3(x-1)-2(x+1)\ge6\Leftrightarrow x-5\ge6\Leftrightarrow x\ge11$. Phương án $x\ge7$ là khai triển sai $-2(x+1)=-2x+2$.`));
T2.push(mc(R`Cho $a<b$. So sánh $3-2a$ và $3-2b$ ta được`,
  R`$3-2a>3-2b$`, [R`$3-2a<3-2b$`, R`$3-2a=3-2b$`, 'Không so sánh được'], 1,
  R`$a<b\Rightarrow-2a>-2b$ (nhân với $-2<0$, đổi chiều) $\Rightarrow3-2a>3-2b$ (cộng $3$ hai vế). Phương án "$3-2a<3-2b$" là quên đổi chiều khi nhân với số âm.`));
T2.push(mc(R`Rút gọn $\sqrt{4-2\sqrt3}$ ta được`,
  R`$\sqrt3-1$`, [R`$1-\sqrt3$`, R`$\sqrt3+1$`, R`$2-\sqrt3$`], 3,
  R`$4-2\sqrt3=3-2\sqrt3+1=\left(\sqrt3-1\right)^2$. Do đó $\sqrt{4-2\sqrt3}=\left|\sqrt3-1\right|=\sqrt3-1$ (vì $\sqrt3>1$). Phương án $1-\sqrt3$ âm nên không thể là căn bậc hai.`));
T2.push(mc(R`Trục căn thức ở mẫu của biểu thức $\dfrac{2}{\sqrt3-1}$ ta được`,
  R`$\sqrt3+1$`, [R`$\sqrt3-1$`, R`$2\left(\sqrt3+1\right)$`, R`$\dfrac{\sqrt3+1}{2}$`], 2,
  R`$\dfrac{2}{\sqrt3-1}=\dfrac{2\left(\sqrt3+1\right)}{\left(\sqrt3-1\right)\left(\sqrt3+1\right)}=\dfrac{2\left(\sqrt3+1\right)}{3-1}=\sqrt3+1$. Phương án $2\left(\sqrt3+1\right)$ là quên chia cho $3-1=2$.`));
T2.push(mc(R`Giá trị của biểu thức $\sqrt[3]{-8}+\sqrt{16}$ bằng`,
  '$2$', ['$6$', '$-6$', '$-2$'], 0,
  R`$\sqrt[3]{-8}=-2$ và $\sqrt{16}=4$, nên tổng bằng $-2+4=2$. Phương án $6$ là cho rằng $\sqrt[3]{-8}=2$.`,
  { verify: 'Math.cbrt(-8)+Math.sqrt(16)' }));
T2.push(mc(R`Giá trị của biểu thức $\tan40^\circ\cdot\tan50^\circ$ bằng`,
  '$1$', ['$0$', R`$\sqrt3$`, '$2$'], 1,
  R`$40^\circ$ và $50^\circ$ là hai góc phụ nhau nên $\tan50^\circ=\cot40^\circ=\dfrac{1}{\tan40^\circ}$. Do đó tích bằng $1$.`,
  { verify: 'Math.round(Math.tan(40*Math.PI/180)*Math.tan(50*Math.PI/180)*1e9)/1e9' }));
T2.push(mc(R`Cho đường tròn $(O;5\text{ cm})$ và dây $AB$ cách tâm $O$ một khoảng $3$ cm. Độ dài dây $AB$ là`,
  '$8$ cm', ['$4$ cm', '$6$ cm', '$10$ cm'], 3,
  R`Gọi $H$ là trung điểm $AB$ thì $OH\perp AB$, $OH=3$. Trong tam giác vuông $OHA$: $AH=\sqrt{5^2-3^2}=4$, nên $AB=2AH=8$ cm. Phương án $4$ cm là quên nhân đôi.`));
T2.push(mc(R`Diện tích hình vành khuyên giới hạn bởi hai đường tròn đồng tâm có bán kính $5$ cm và $3$ cm là`,
  R`$16\pi$ cm²`, [R`$4\pi$ cm²`, R`$8\pi$ cm²`, R`$34\pi$ cm²`], 2,
  R`$S=\pi\left(R^2-r^2\right)=\pi(25-9)=16\pi$ (cm²). Phương án $4\pi$ là $\pi(R-r)^2$; phương án $34\pi$ là cộng hai diện tích.`));

T2.push(tf(R`Giá niêm yết của một chiếc máy giặt và một chiếc tủ lạnh có tổng là $20$ triệu đồng. Trong đợt khuyến mãi, máy giặt giảm $20\%$, tủ lạnh giảm $10\%$ so với giá niêm yết, nên mua cả hai chỉ hết $16{,}8$ triệu đồng. Gọi $x$, $y$ (triệu đồng) lần lượt là giá niêm yết của máy giặt và tủ lạnh.`,
  [R`$x$, $y$ thỏa mãn hệ $\begin{cases}x+y=20\\0{,}8x+0{,}9y=16{,}8\end{cases}$.`, R`Giá niêm yết của máy giặt là $12$ triệu đồng.`, R`Giá bán tủ lạnh sau khi giảm là $7{,}2$ triệu đồng.`, R`Số tiền được giảm khi mua máy giặt ít hơn số tiền được giảm khi mua tủ lạnh.`],
  [true, true, true, false],
  R`a) Đúng: sau khi giảm, máy giặt còn $80\%$, tủ lạnh còn $90\%$ giá niêm yết. b) Đúng: thế $y=20-x$: $0{,}8x+18-0{,}9x=16{,}8\Leftrightarrow0{,}1x=1{,}2\Leftrightarrow x=12$. c) Đúng: $y=8$, giá sau giảm $0{,}9\cdot8=7{,}2$ triệu đồng. d) Sai: máy giặt được giảm $0{,}2\cdot12=2{,}4$ triệu đồng, tủ lạnh được giảm $0{,}1\cdot8=0{,}8$ triệu đồng.`,
  { verify: '(()=>{for(let k=0;k<=2000;k++){const x=k/100,y=20-x;if(Math.abs(0.8*x+0.9*y-16.8)<1e-9)return [true, Math.abs(x-12)<1e-9, Math.abs(0.9*y-7.2)<1e-9, 0.2*x<0.1*y]}})()' }));
T2.push(tf(R`Cho biểu thức $A=\dfrac{\sqrt x+2}{\sqrt x-3}$ với $x\ge0$, $x\neq9$.`,
  [R`Khi $x=16$ thì $A=6$.`, R`$A<0$ khi và chỉ khi $0\le x<9$.`, R`$A=2$ khi và chỉ khi $x=49$.`, R`Có đúng $4$ giá trị nguyên của $x$ để $A$ nhận giá trị nguyên.`],
  [true, true, false, false],
  R`a) Đúng: $A=\dfrac{4+2}{4-3}=6$. b) Đúng: tử $\sqrt x+2>0$ nên $A<0\Leftrightarrow\sqrt x-3<0\Leftrightarrow0\le x<9$. c) Sai: $A=2\Leftrightarrow\sqrt x+2=2\sqrt x-6\Leftrightarrow\sqrt x=8\Leftrightarrow x=64$. d) Sai: $A=1+\dfrac{5}{\sqrt x-3}$. Với $x$ nguyên, $A$ nguyên thì $\sqrt x-3$ là ước của $5$ (khi đó $\sqrt x$ là số nguyên): $\sqrt x-3\in\{-1;1;5\}$ (loại $-5$ vì $\sqrt x\ge0$), tức $x\in\{4;16;64\}$: chỉ có $3$ giá trị.`,
  { verify: '(()=>{const A=x=>(Math.sqrt(x)+2)/(Math.sqrt(x)-3);let neg=true;for(let i=0;i<9000;i++)if(!(A(i/1000)<0))neg=false;let c=0;for(let x=0;x<=10000;x++){if(x===9)continue;const v=A(x);if(Math.abs(v-Math.round(v))<1e-9)c++}return [Math.abs(A(16)-6)<1e-12, neg&&A(9.5)>0, Math.abs(A(49)-2)<1e-12, c===4]})()' }));
T2.push(tf(R`Một máy bay cất cánh theo đường thẳng tạo với phương ngang một góc $20^\circ$ (hình bên).`,
  [R`Sau khi bay được $3$ km thì máy bay ở độ cao khoảng $1{,}10$ km (làm tròn đến hàng phần trăm).`, R`Sau khi bay được $3$ km thì hình chiếu của máy bay trên mặt đất cách điểm cất cánh khoảng $2{,}82$ km (làm tròn đến hàng phần trăm).`, R`Để đạt độ cao $2$ km, máy bay phải bay quãng đường khoảng $5{,}85$ km (làm tròn đến hàng phần trăm).`, R`Nếu cất cánh theo góc $25^\circ$ thì quãng đường máy bay cần bay để đạt độ cao $2$ km ngắn hơn so với khi cất cánh theo góc $20^\circ$.`],
  [false, true, true, true],
  R`Gọi $A$ là điểm cất cánh, $B$ là vị trí máy bay, $H$ là hình chiếu của $B$ trên mặt đất. a) Sai: $BH=AB\sin20^\circ=3\cdot0{,}342\approx1{,}03$ km. b) Đúng: $AH=3\cos20^\circ\approx2{,}82$ km. c) Đúng: $AB=\dfrac{2}{\sin20^\circ}\approx5{,}85$ km. d) Đúng: $\dfrac{2}{\sin25^\circ}\approx4{,}73<5{,}85$ (góc lớn hơn thì $\sin$ lớn hơn, quãng đường ngắn hơn).`,
  { verify: '(()=>{const d=x=>x*Math.PI/180,R=v=>Math.round(v*100)/100;return [R(3*Math.sin(d(20)))===1.1, R(3*Math.cos(d(20)))===2.82, R(2/Math.sin(d(20)))===5.85, 2/Math.sin(d(25))<2/Math.sin(d(20))]})()', ...img('kha', 15) }));
T2.push(tf(R`Từ điểm $M$ nằm ngoài đường tròn $(O;3\text{ cm})$ với $OM=5$ cm, kẻ hai tiếp tuyến $MA$, $MB$ ($A$, $B$ là các tiếp điểm); $H$ là giao điểm của $OM$ và $AB$ (hình bên).`,
  [R`$MA=4$ cm.`, R`$\widehat{AMB}=60^\circ$.`, R`$OM\perp AB$ tại $H$.`, R`$AB=4{,}8$ cm.`],
  [true, false, true, true],
  R`a) Đúng: $OA\perp MA$ nên $MA=\sqrt{OM^2-OA^2}=\sqrt{25-9}=4$ cm. b) Sai: $\sin\widehat{AMO}=\dfrac{OA}{OM}=\dfrac35$ nên $\widehat{AMO}\approx36{,}9^\circ$, $\widehat{AMB}=2\widehat{AMO}\approx73{,}7^\circ$. c) Đúng: $MA=MB$, $OA=OB$ nên $OM$ là đường trung trực của $AB$. d) Đúng: $AH\cdot OM=OA\cdot MA\Rightarrow AH=\dfrac{3\cdot4}{5}=2{,}4$, $AB=2AH=4{,}8$ cm.`,
  { verify: `(()=>{${V}const O=[0,0],M=[5,0],t=Math.acos(3/5),A=[3*Math.cos(t),3*Math.sin(t)],B=[A[0],-A[1]];const ang=Math.acos(dot(sub(A,M),sub(B,M))/len(sub(A,M))/len(sub(B,M)))*180/Math.PI;return [near(len(sub(A,M)),4)&&near(dot(sub(A,O),sub(A,M)),0), Math.abs(ang-60)<1e-6, near(dot(sub(M,O),sub(B,A)),0), near(len(sub(B,A)),4.8)]})()`, ...img('kha', 16) }));

T2.push(sa(R`Tháng trước hai tổ sản xuất được $800$ sản phẩm. Tháng này tổ I vượt mức $15\%$, tổ II vượt mức $20\%$ so với tháng trước nên cả hai tổ sản xuất được $945$ sản phẩm. Hỏi tháng trước tổ I sản xuất được bao nhiêu sản phẩm?`, ['300'],
  R`Gọi $x$, $y$ là số sản phẩm của tổ I, tổ II tháng trước. Ta có $\begin{cases}x+y=800\\1{,}15x+1{,}2y=945\end{cases}$. Thế $y=800-x$: $1{,}15x+960-1{,}2x=945\Leftrightarrow0{,}05x=15\Leftrightarrow x=300$ (thì $y=500$). Vậy tổ I sản xuất $300$ sản phẩm.`,
  { verify: '(()=>{for(let x=0;x<=800;x++){if(Math.abs(1.15*x+1.2*(800-x)-945)<1e-9)return x}})()' }));
T2.push(sa(R`Một xe tải có trọng tải (tổng khối lượng tối đa được phép chở, kể cả người lái) là $3{,}5$ tấn. Bác tài xế nặng $70$ kg, mỗi thùng hàng nặng $25$ kg. Xe có thể chở tối đa bao nhiêu thùng hàng?`, ['137'],
  R`Gọi $x$ là số thùng hàng ($x\in\mathbb{N}$). Ta có $70+25x\le3500\Leftrightarrow25x\le3430\Leftrightarrow x\le137{,}2$. Vậy xe chở được tối đa $137$ thùng.`,
  { verify: '(()=>{let x=0;while(70+25*(x+1)<=3500)x++;return x})()' }));
T2.push(sa(R`Tính tổng các nghiệm của phương trình $x^3-3x^2-4x+12=0$.`, ['3'],
  R`Nhóm hạng tử: $x^2(x-3)-4(x-3)=(x-3)\left(x^2-4\right)=(x-3)(x-2)(x+2)=0$. Các nghiệm là $3;2;-2$, tổng bằng $3$.`,
  { verify: '(()=>{let s=0;for(let x=-50;x<=50;x++)if(x**3-3*x*x-4*x+12===0)s+=x;return s})()' }));
T2.push(sa(R`Tính giá trị của biểu thức $\left(\sqrt{12}-2\sqrt{27}+3\sqrt{75}\right):\sqrt3$.`, ['11'],
  R`$\sqrt{12}=2\sqrt3$, $2\sqrt{27}=6\sqrt3$, $3\sqrt{75}=15\sqrt3$. Biểu thức bằng $(2-6+15)\sqrt3:\sqrt3=11$.`,
  { verify: 'Math.round((Math.sqrt(12)-2*Math.sqrt(27)+3*Math.sqrt(75))/Math.sqrt(3)*1e9)/1e9' }));
T2.push(sa(R`Một ngọn tháp canh trên đảo cao $30$ m. Từ một con tàu trên biển, người ta nhìn thấy đỉnh tháp theo góc nâng $25^\circ$ (hình bên; coi chân tháp ngang mặt nước). Tàu cách chân tháp bao nhiêu mét (làm tròn đến hàng phần mười)?`, ['64,3', '64.3'],
  R`Gọi $d$ là khoảng cách từ tàu đến chân tháp. Trong tam giác vuông: $\tan25^\circ=\dfrac{30}{d}\Rightarrow d=\dfrac{30}{\tan25^\circ}\approx64{,}3$ (m).`,
  { verify: r1('30/Math.tan(25*Math.PI/180)'), ...img('kha', 21) }));
T2.push(sa(R`Kim phút của một chiếc đồng hồ dài $10$ cm. Trong $20$ phút, đầu mút kim phút vạch nên một cung tròn có độ dài bao nhiêu centimét (làm tròn đến hàng phần mười)?`, ['20,9', '20.9'],
  R`Trong $60$ phút kim phút quay một vòng ($360^\circ$), nên trong $20$ phút quay $120^\circ$. Độ dài cung: $l=\dfrac{\pi\cdot10\cdot120}{180}=\dfrac{20\pi}{3}\approx20{,}9$ (cm).`,
  { verify: r1('Math.PI*10*(360*20/60)/180') }));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Giá trị của $m$ để hệ phương trình $\begin{cases}mx+y=2\\x+my=2\end{cases}$ vô nghiệm là`,
  '$m=-1$', ['$m=1$', R`$m=\pm1$`, '$m=0$'], 0,
  R`Từ phương trình thứ nhất $y=2-mx$, thế vào phương trình thứ hai: $x+m(2-mx)=2\Leftrightarrow\left(1-m^2\right)x=2-2m$. Hệ vô nghiệm $\Leftrightarrow1-m^2=0$ và $2-2m\neq0\Leftrightarrow m=-1$. Với $m=1$ hai phương trình trùng nhau, hệ có vô số nghiệm; phương án $m=\pm1$ là quên loại trường hợp này.`));
T3.push(mc(R`Biết hệ phương trình $\begin{cases}\dfrac1x+\dfrac1y=\dfrac56\\[4pt]\dfrac1x-\dfrac1y=\dfrac16\end{cases}$ có nghiệm $(x;y)$. Giá trị của $x+y$ là`,
  '$5$', ['$6$', '$1$', '$-1$'], 2,
  R`Đặt $u=\dfrac1x$, $v=\dfrac1y$: $\begin{cases}u+v=\frac56\\u-v=\frac16\end{cases}\Leftrightarrow u=\dfrac12,\ v=\dfrac13$. Suy ra $x=2$, $y=3$, $x+y=5$. Phương án $1$ là $y-x$; phương án $6$ là tích $xy$.`,
  { verify: '(()=>{for(let x=1;x<=20;x++)for(let y=1;y<=20;y++)if(Math.abs(1/x+1/y-5/6)<1e-12&&Math.abs(1/x-1/y-1/6)<1e-12)return x+y})()' }));
T3.push(mc(R`Phương trình $\dfrac{x+1}{x-1}-\dfrac{x-1}{x+1}=\dfrac{4}{x^2-1}$ có tập nghiệm là`,
  R`$\varnothing$`, [R`$\{1\}$`, R`$\{-1\}$`, R`$\mathbb{R}\setminus\{-1;1\}$`], 3,
  R`Điều kiện $x\neq\pm1$. Khử mẫu: $(x+1)^2-(x-1)^2=4\Leftrightarrow4x=4\Leftrightarrow x=1$, không thỏa mãn điều kiện. Vậy phương trình vô nghiệm. Phương án $\{1\}$ là quên đối chiếu điều kiện.`));
T3.push(mc(R`Có bao nhiêu số nguyên $x$ thỏa mãn đồng thời hai bất phương trình $2x-1>3$ và $3x-5\le13$?`,
  '$4$', ['$5$', '$3$', '$6$'], 1,
  R`$2x-1>3\Leftrightarrow x>2$; $3x-5\le13\Leftrightarrow x\le6$. Vậy $2<x\le6$, các số nguyên là $3;4;5;6$: có $4$ số. Phương án $5$ là tính cả $x=2$.`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x++)if(2*x-1>3&&3*x-5<=13)c++;return c})()' }));
T3.push(mc(R`Cho hai số thực $a$, $b$ thỏa mãn $a+b=2$. Giá trị nhỏ nhất của $a^2+b^2$ là`,
  '$2$', ['$4$', '$1$', '$0$'], 3,
  R`Ta có $(a-b)^2\ge0\Leftrightarrow a^2+b^2\ge2ab$, nên $2\left(a^2+b^2\right)\ge(a+b)^2=4$, tức $a^2+b^2\ge2$; dấu bằng khi $a=b=1$. Giá trị nhỏ nhất là $2$. Phương án $0$ sai vì $a$, $b$ không thể cùng bằng $0$.`,
  { verify: '(()=>{let m=Infinity;for(let i=-4000;i<=4000;i++){const a=i/1000,b=2-a;m=Math.min(m,a*a+b*b)}return Math.round(m*1e9)/1e9})()' }));
T3.push(mc(R`Giá trị của tổng $\dfrac{1}{\sqrt1+\sqrt2}+\dfrac{1}{\sqrt2+\sqrt3}+\dots+\dfrac{1}{\sqrt{99}+\sqrt{100}}$ là`,
  '$9$', ['$10$', '$99$', R`$\sqrt{99}$`], 0,
  R`Trục căn ở mẫu: $\dfrac{1}{\sqrt k+\sqrt{k+1}}=\dfrac{\sqrt{k+1}-\sqrt k}{(k+1)-k}=\sqrt{k+1}-\sqrt k$. Tổng bằng $\left(\sqrt2-\sqrt1\right)+\left(\sqrt3-\sqrt2\right)+\dots+\left(\sqrt{100}-\sqrt{99}\right)=\sqrt{100}-\sqrt1=9$. Phương án $10$ là quên trừ $\sqrt1$.`,
  { verify: '(()=>{let s=0;for(let k=1;k<=99;k++)s+=1/(Math.sqrt(k)+Math.sqrt(k+1));return Math.round(s*1e9)/1e9})()' }));
T3.push(mc(R`Điều kiện xác định của biểu thức $\sqrt{x-2}+\dfrac{1}{\sqrt{5-x}}$ là`,
  R`$2\le x<5$`, [R`$2\le x\le5$`, R`$2<x<5$`, R`$x\ge2$`], 3,
  R`Cần $x-2\ge0$ và $5-x>0$ (biểu thức dưới căn ở mẫu phải dương), tức $2\le x<5$. Phương án $2\le x\le5$ cho phép $x=5$ làm mẫu bằng $0$.`));
T3.push(mc(R`Nghiệm của phương trình $\sqrt[3]{2x-1}=-3$ là`,
  '$-13$', ['$-14$', '$13$', '$-4$'], 2,
  R`Lập phương hai vế: $2x-1=-27\Leftrightarrow x=-13$. Phương án $x=-4$ là bình phương thay cho lập phương ($2x-1=-9$). Lưu ý phương trình căn bậc ba không cần điều kiện.`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if(Math.abs(Math.cbrt(2*x-1)+3)<1e-12)return x})()' }));
T3.push(mc(R`Cho góc nhọn $\alpha$ có $\sin\alpha=0{,}6$. Giá trị của $\tan\alpha$ là`,
  R`$0{,}75$`, [R`$0{,}8$`, R`$1{,}25$`, R`$0{,}48$`], 1,
  R`$\cos\alpha=\sqrt{1-0{,}36}=0{,}8$ (góc nhọn nên $\cos\alpha>0$). $\tan\alpha=\dfrac{\sin\alpha}{\cos\alpha}=\dfrac{0{,}6}{0{,}8}=0{,}75$. Phương án $0{,}8$ là $\cos\alpha$; phương án $1{,}25$ là $\dfrac{1}{\cos\alpha}$; phương án $0{,}48$ là $\sin\alpha\cdot\cos\alpha$.`,
  { verify: 'Math.round(Math.tan(Math.asin(0.6))*1e9)/1e9' }));
T3.push(mc(R`Một con dốc thẳng dài $200$ m (tính theo mặt dốc), đỉnh dốc cao hơn chân dốc $50$ m. Góc tạo bởi mặt dốc và phương nằm ngang xấp xỉ bằng`,
  R`$14{,}5^\circ$`, [R`$14{,}0^\circ$`, R`$75{,}5^\circ$`, R`$0{,}25^\circ$`], 0,
  R`Mặt dốc là cạnh huyền ($200$ m), độ cao là cạnh đối ($50$ m): $\sin\alpha=\dfrac{50}{200}=0{,}25\Rightarrow\alpha\approx14{,}5^\circ$. Phương án $14{,}0^\circ$ là dùng nhầm $\tan\alpha=0{,}25$ (coi $200$ m là chiều dài theo phương ngang); $75{,}5^\circ$ là dùng nhầm $\cos\alpha=0{,}25$.`));
T3.push(mc(R`Từ điểm $M$ nằm ngoài đường tròn $(O;3\text{ cm})$ kẻ hai tiếp tuyến $MA$, $MB$ ($A$, $B$ là tiếp điểm) sao cho $\widehat{AMB}=60^\circ$. Độ dài $OM$ là`,
  '$6$ cm', [R`$3\sqrt3$ cm`, R`$2\sqrt3$ cm`, '$12$ cm'], 1,
  R`$MO$ là tia phân giác của $\widehat{AMB}$ nên $\widehat{AMO}=30^\circ$. Tam giác $OAM$ vuông tại $A$: $\sin30^\circ=\dfrac{OA}{OM}\Rightarrow OM=\dfrac{3}{\frac12}=6$ cm. Phương án $3\sqrt3$ cm là độ dài $MA$.`));
T3.push(mc(R`Một hình vành khuyên giới hạn bởi hai đường tròn đồng tâm có diện tích $16\pi$ cm²; bán kính đường tròn lớn là $5$ cm. Bán kính đường tròn nhỏ (đơn vị: cm) là`,
  '$3$', ['$4$', '$1$', '$2$'], 2,
  R`$\pi\left(5^2-r^2\right)=16\pi\Leftrightarrow r^2=9\Leftrightarrow r=3$ (cm). Phương án $1$ cm là giải nhầm $\pi(5-r)^2=16\pi$.`,
  { verify: 'Math.sqrt(25-16)' }));

T3.push(tf(R`Quãng đường $AB$ dài $180$ km. Một ô tô đi từ $A$ và một xe máy đi từ $B$ cùng khởi hành, đi ngược chiều nhau và gặp nhau sau $2$ giờ. Biết vận tốc ô tô lớn hơn vận tốc xe máy $10$ km/h; hai xe chuyển động đều.`,
  [R`Tổng vận tốc của hai xe là $90$ km/h.`, R`Vận tốc của ô tô là $50$ km/h.`, R`Chỗ gặp nhau cách $A$ $100$ km.`, R`Nếu xe máy khởi hành trước ô tô $30$ phút (vận tốc không đổi) thì hai xe gặp nhau sau khi ô tô đi được đúng $1$ giờ $45$ phút.`],
  [true, true, true, false],
  R`Gọi $x$, $y$ (km/h) là vận tốc ô tô, xe máy: $\begin{cases}2x+2y=180\\x-y=10\end{cases}\Leftrightarrow x=50,\ y=40$. a) Đúng: $x+y=90$. b) Đúng. c) Đúng: ô tô đi $2\cdot50=100$ km. d) Sai: trong $30$ phút đầu xe máy đi $20$ km, còn $160$ km; thời gian gặp tính từ lúc ô tô đi là $\dfrac{160}{90}=\dfrac{16}{9}$ giờ $\approx1$ giờ $46{,}7$ phút.`,
  { verify: '(()=>{for(let x=0;x<=100;x++){const y=x-10;if(2*x+2*y===180){const t=(180-0.5*y)/(x+y);return [x+y===90, x===50, 2*x===100, Math.abs(t-1.75)<1e-9]}}})()' }));
T3.push(tf(R`Cho biểu thức $P=\dfrac{\sqrt x}{\sqrt x+1}$ với $x\ge0$.`,
  [R`$P<1$ với mọi $x\ge0$.`, R`$P\ge0$ với mọi $x\ge0$.`, R`Có đúng hai giá trị của $x$ để $P$ nhận giá trị nguyên.`, R`$P=\dfrac23$ khi và chỉ khi $x=4$.`],
  [true, true, false, true],
  R`a) Đúng: $P=1-\dfrac{1}{\sqrt x+1}<1$. b) Đúng: tử và mẫu đều không âm, mẫu dương. c) Sai: $0\le P<1$ nên $P$ nguyên khi và chỉ khi $P=0\Leftrightarrow x=0$; chỉ có một giá trị. d) Đúng: $3\sqrt x=2\sqrt x+2\Leftrightarrow\sqrt x=2\Leftrightarrow x=4$.`,
  { verify: '(()=>{const P=x=>Math.sqrt(x)/(Math.sqrt(x)+1);let lt=true,ge=true,ints=new Set();for(let i=0;i<=200000;i++){const x=i/100,v=P(x);if(!(v<1))lt=false;if(v<0)ge=false;if(Math.abs(v-Math.round(v))<1e-12)ints.add(x)}return [lt, ge, ints.size===2, Math.abs(P(4)-2/3)<1e-12]})()' }));
T3.push(tf(R`Từ điểm $A$ trên mặt đất, một người nhìn đỉnh $T$ của một tòa tháp với góc nâng $30^\circ$. Tiến thêm $20$ m về phía tháp đến điểm $B$ thì nhìn đỉnh tháp với góc nâng $45^\circ$ ($A$, $B$ và chân tháp $H$ thẳng hàng, hình bên).`,
  [R`$BH=TH$.`, R`$AH=\dfrac{TH}{\sqrt3}$.`, R`Chiều cao tháp $TH\approx27{,}32$ m (làm tròn đến hàng phần trăm).`, R`Khoảng cách $AT$ nhỏ hơn $50$ m.`],
  [true, false, true, false],
  R`a) Đúng: tam giác $BHT$ vuông cân tại $H$ (góc $45^\circ$). b) Sai: $\tan30^\circ=\dfrac{TH}{AH}\Rightarrow AH=\dfrac{TH}{\tan30^\circ}=\sqrt3\,TH$. c) Đúng: $AH-BH=20\Rightarrow\left(\sqrt3-1\right)TH=20\Rightarrow TH=\dfrac{20}{\sqrt3-1}=10\left(\sqrt3+1\right)\approx27{,}32$ m. d) Sai: $AT=\dfrac{TH}{\sin30^\circ}=2TH\approx54{,}64$ m.`,
  { verify: '(()=>{const d=x=>x*Math.PI/180;let lo=0,hi=1000;for(let i=0;i<200;i++){const h=(lo+hi)/2;if(h/Math.tan(d(30))-h/Math.tan(d(45))<20)lo=h;else hi=h}const h=lo;return [Math.abs(h/Math.tan(d(45))-h)<1e-6, Math.abs(h/Math.tan(d(30))-h/Math.sqrt(3))<1e-6, Math.round(h*100)/100===27.32, h/Math.sin(d(30))<50]})()', ...img('gioi', 15) }));
T3.push(tf(R`Cho nửa đường tròn $(O;R)$ đường kính $AB$ với $R=3$ cm. Các tia $Ax$, $By$ là tiếp tuyến của nửa đường tròn (cùng phía với nửa đường tròn). Điểm $M$ thuộc tia $Ax$ với $AM=2$ cm; tiếp tuyến tại $C$ của nửa đường tròn đi qua $M$ cắt $By$ tại $N$ (hình bên).`,
  [R`$MN=AM+BN$.`, R`$\widehat{MON}=90^\circ$.`, R`$AM\cdot BN=2R^2$.`, R`$MN=6{,}5$ cm.`],
  [true, true, false, true],
  R`a) Đúng: theo tính chất hai tiếp tuyến cắt nhau, $MA=MC$ và $NB=NC$, nên $MN=MC+CN=AM+BN$. b) Đúng: $OM$, $ON$ lần lượt là phân giác của hai góc kề bù $\widehat{AOC}$, $\widehat{COB}$ nên $\widehat{MON}=90^\circ$. c) Sai: trong tam giác $MON$ vuông tại $O$ có đường cao $OC$: $MC\cdot CN=OC^2$, tức $AM\cdot BN=R^2$. d) Đúng: $BN=\dfrac{R^2}{AM}=\dfrac92=4{,}5$ cm, $MN=2+4{,}5=6{,}5$ cm.`,
  { verify: `(()=>{${V}const R0=3,A=[-3,0],B=[3,0],O=[0,0],M=[-3,2];let N=null;for(let i=1;i<=100000;i++){const yN=i/1000,Nn=[3,yN],d=sub(Nn,M),dist=Math.abs(d[0]*(M[1]-O[1])-d[1]*(M[0]-O[0]))/len(d);if(Math.abs(dist-R0)<2e-3){N=Nn;break}}const AM=len(sub(M,A)),BN=len(sub(N,B)),MN=len(sub(N,M));return [Math.abs(MN-(AM+BN))<1e-2, Math.abs(dot(sub(M,O),sub(N,O)))<2e-2, Math.abs(AM*BN-2*R0*R0)<1e-2, Math.abs(MN-6.5)<1e-2]})()`, ...img('gioi', 16) }));

T3.push(sa(R`Hai tổ cùng làm một công việc thì sau $12$ giờ xong. Hai tổ làm chung $4$ giờ thì tổ II được điều đi làm việc khác, tổ I làm tiếp $10$ giờ nữa thì xong công việc. Hỏi nếu làm riêng thì tổ II hoàn thành công việc trong bao nhiêu giờ?`, ['60'],
  R`Gọi $x$, $y$ (giờ) là thời gian tổ I, tổ II làm riêng xong việc. Mỗi giờ hai tổ làm được $\dfrac{1}{12}$ công việc: $\dfrac1x+\dfrac1y=\dfrac{1}{12}$. Sau $4$ giờ làm chung được $\dfrac{4}{12}=\dfrac13$ công việc; tổ I làm nốt $\dfrac23$ công việc trong $10$ giờ: $\dfrac{10}{x}=\dfrac23\Rightarrow x=15$. Suy ra $\dfrac1y=\dfrac{1}{12}-\dfrac{1}{15}=\dfrac{1}{60}$, $y=60$.`,
  { verify: '(()=>{for(let x=1;x<=200;x++)for(let y=1;y<=200;y++)if(Math.abs(1/x+1/y-1/12)<1e-12&&Math.abs(4/12+10/x-1)<1e-12)return y})()' }));
T3.push(sa(R`Một cửa hàng nhập một loại áo với giá $150$ nghìn đồng/chiếc, bán với giá $200$ nghìn đồng/chiếc; chi phí cố định (mặt bằng, điện, nước…) là $6$ triệu đồng mỗi tháng. Mỗi tháng cửa hàng cần bán ít nhất bao nhiêu chiếc áo để lãi không dưới $4$ triệu đồng?`, ['200'],
  R`Gọi $x$ là số áo bán được. Lãi (nghìn đồng): $(200-150)x-6000=50x-6000$. Điều kiện $50x-6000\ge4000\Leftrightarrow x\ge200$. Cần bán ít nhất $200$ chiếc.`,
  { verify: '(()=>{let x=0;while(50*x-6000<4000)x++;return x})()' }));
T3.push(sa(R`Tìm nghiệm của phương trình $\dfrac{x+2}{x-2}-\dfrac1x=\dfrac{2}{x(x-2)}$.`, ['-1'],
  R`Điều kiện $x\neq0$, $x\neq2$. Khử mẫu: $x(x+2)-(x-2)=2\Leftrightarrow x^2+x=0\Leftrightarrow x(x+1)=0\Leftrightarrow x=0$ hoặc $x=-1$. Loại $x=0$ (không thỏa điều kiện). Nghiệm của phương trình là $x=-1$.`,
  { verify: '(()=>{const r=[];for(let x=-50;x<=50;x++){if(x===0||x===2)continue;if(Math.abs((x+2)/(x-2)-1/x-2/(x*(x-2)))<1e-12)r.push(x)}return r.length===1?r[0]:NaN})()' }));
T3.push(sa(R`Tìm $x$, biết $\sqrt{4x-8}+3\sqrt{x-2}-\dfrac12\sqrt{16x-32}=6$.`, ['6'],
  R`Điều kiện $x\ge2$. $\sqrt{4x-8}=2\sqrt{x-2}$, $\dfrac12\sqrt{16x-32}=2\sqrt{x-2}$. Phương trình trở thành $3\sqrt{x-2}=6\Leftrightarrow\sqrt{x-2}=2\Leftrightarrow x=6$ (thỏa mãn).`,
  { verify: '(()=>{for(let x=2;x<=100;x++)if(Math.abs(Math.sqrt(4*x-8)+3*Math.sqrt(x-2)-0.5*Math.sqrt(16*x-32)-6)<1e-9)return x})()' }));
T3.push(sa(R`Một tấm bìa có dạng một phần ba hình vành khuyên (góc ở tâm $120^\circ$), giới hạn bởi hai đường tròn đồng tâm bán kính $9$ dm và $6$ dm (hình bên). Tính diện tích tấm bìa (đơn vị: dm², làm tròn đến hàng phần mười).`, ['47,1', '47.1'],
  R`Diện tích hình vành khuyên: $\pi\left(9^2-6^2\right)=45\pi$. Tấm bìa là một phần ba: $S=\dfrac{45\pi}{3}=15\pi\approx47{,}1$ (dm²).`,
  { verify: r1('Math.PI*(81-36)*120/360'), ...img('gioi', 21) }));
T3.push(sa(R`Cho hai đường tròn $(O;6\text{ cm})$ và $(O';r)$ với $OO'=10$ cm. Có bao nhiêu giá trị nguyên của $r$ (đơn vị: cm) để hai đường tròn cắt nhau?`, ['11'],
  R`Hai đường tròn cắt nhau $\Leftrightarrow|6-r|<10<6+r$. Từ $10<6+r$ được $r>4$; từ $|6-r|<10$ được $-4<r<16$. Vậy $4<r<16$, các giá trị nguyên $r\in\{5;6;\dots;15\}$: có $11$ giá trị.`,
  { verify: '(()=>{let c=0;for(let r=1;r<=100;r++)if(Math.abs(6-r)<10&&10<6+r)c++;return c})()' }));

writeExams({
  outDir: resolve(here, '..'), grade: 9, topic: 'Ôn tập học kì I', slugBase: 'on-tap-hk1', figDir: 'hinh/on-tap-hk1', figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): hệ hai phương trình bậc nhất hai ẩn, phương trình tích, phương trình chứa ẩn ở mẫu, bất phương trình bậc nhất, căn bậc hai – căn bậc ba, tỉ số lượng giác, đường tròn (Chương I–V).',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: giải bài toán bằng cách lập hệ phương trình, bất phương trình trong thực tế, rút gọn biểu thức chứa căn, hệ thức cạnh – góc trong tam giác vuông và đo đạc, dây cung, tiếp tuyến, độ dài cung, vành khuyên (Chương I–V).',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: hệ có tham số và đặt ẩn phụ, phương trình chứa ẩn ở mẫu cần đối chiếu điều kiện, bất đẳng thức, tổng căn thức, bài toán chuyển động – công việc, hai góc nâng, tính chất hai tiếp tuyến, vị trí tương đối của hai đường tròn (Chương I–V).',
  },
});
