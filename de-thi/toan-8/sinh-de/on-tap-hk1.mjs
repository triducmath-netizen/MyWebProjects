// Sinh 3 đề Ôn tập học kì I — Toán 8 (đa thức, hằng đẳng thức, tứ giác, định lí Thalès; SGK KNTT), cấu trúc TN 12–4–6, 90 phút.
//   node de-thi/toan-8/sinh-de/on-tap-hk1.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, r1, mc, tf, sa, writeExams } from '../../sinh-de-chung/lib-de.mjs';
import { draw, text, line } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const blue = { color: '#1f5fa8' };
const sq = (p, ux, uy, s = 11) => `<polyline points="${p[0] + ux[0] * s},${p[1] + ux[1] * s} ${p[0] + (ux[0] + uy[0]) * s},${p[1] + (ux[1] + uy[1]) * s} ${p[0] + uy[0] * s},${p[1] + uy[1] * s}" fill="none" stroke="#000" stroke-width="1.2"/>`;
const tick = (p, q, n = 1) => { // vạch đánh dấu đoạn bằng nhau ở giữa đoạn pq
  const m = mid(p, q), d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], nrm = [-u[1], u[0]];
  let s = '';
  for (let k = 0; k < n; k++) { const c = [m[0] + u[0] * (k - (n - 1) / 2) * 5, m[1] + u[1] * (k - (n - 1) / 2) * 5]; s += line(c[0] - nrm[0] * 6, c[1] - nrm[1] * 6, c[0] + nrm[0] * 6, c[1] + nrm[1] * 6, { w: 1.4 }); }
  return s;
};

// ---------------- HÌNH ----------------
const H = {};
{ // hình chữ nhật ABCD, tâm O
  const A = [30, 30], B = [350, 30], C = [350, 270], D = [30, 270], O = [190, 150];
  H['tb-cau-15'] = draw({ pts: { A, B, C, D, O }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', { dash: true }], ['B', 'D', { dash: true }]], dots: ['O'],
    labels: { A: [-12, -10], B: [12, -10], C: [12, 12], D: [-12, 12], O: [0, 17] }, extra: sq(A, [1, 0], [0, 1]) + sq(B, [-1, 0], [0, 1]) + sq(C, [-1, 0], [0, -1]) + sq(D, [1, 0], [0, -1]) });
}
{ // tam giác với hai trung điểm
  const A = [170, 20], B = [30, 260], C = [360, 260], M = mid(A, B), N = mid(A, C);
  H['tb-cau-16'] = draw({ pts: { A, B, C, M, N }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['M', 'N', blue]], dots: ['M', 'N'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], M: [-14, -4], N: [14, -4] }, extra: tick(A, M, 1) + tick(M, B, 1) + tick(A, N, 2) + tick(N, C, 2) });
}
// đo chiều rộng khúc sông: A bờ bên kia; B, E bờ bên này; C trên tia AB kéo dài; D trên CE; BD // AE
const river = (CB, CA) => {
  const A = [80, 20], B = [80, 170], C = [80, 170 + 230 * CB / (CA - CB) * ((CA - CB) / CA) / (CB / CA) * 0 + 80], E = [380, 170];
  const t = (C[1] - B[1]) / (C[1] - A[1]), D = [C[0] + t * (E[0] - C[0]), C[1] + t * (E[1] - C[1])];
  const bg = `<rect x="20" y="20" width="400" height="150" fill="#dceefb"/>`;
  let e = line(20, 20, 420, 20, { w: 1.5 }) + line(20, 170, 420, 170, { w: 1.5 });
  e += line(...A, ...C, { w: 1.8 }) + line(...C, ...E, { w: 1.8 }) + line(...A, ...E, blue) + line(...B, ...D, blue);
  return { pts: { A, B, C, D, E, L: [0, 250] }, hide: ['L'], extra: e, bg };
};
{
  const r = river(30, 96);
  H['tb-cau-21'] = draw({ ...r, dots: ['A', 'B', 'C', 'D', 'E'], labels: { A: [-12, -6], B: [-12, -8], C: [-12, 8], D: [4, 15], E: [12, -10] },
    extra: r.extra + text(72, 210, 'CB = 30 m', { it: false, size: 14, anchor: 'end' }) + text(130, 248, 'CD = 25 m', { it: false, size: 14 }) + text(300, 222, 'CE = 80 m', { it: false, size: 14 }) }).replace('fill="#fff"/>', `fill="#fff"/>${r.bg}`);
  const r2 = river(40, 120);
  H['kha-cau-21'] = draw({ ...r2, dots: ['A', 'B', 'C', 'D', 'E'], labels: { A: [-12, -6], B: [-12, -8], C: [-12, 8], D: [4, 15], E: [12, -10] },
    extra: r2.extra + text(72, 210, 'CB = 40 m', { it: false, size: 14, anchor: 'end' }) + text(130, 248, 'CD = 30 m', { it: false, size: 14 }) + text(300, 222, 'DE = 60 m', { it: false, size: 14 }) }).replace('fill="#fff"/>', `fill="#fff"/>${r2.bg}`);
  const r3 = river(45, 154);
  H['gioi-cau-21'] = draw({ ...r3, dots: ['A', 'B', 'C', 'D', 'E'], labels: { A: [-12, -6], B: [-12, -8], C: [-12, 8], D: [4, 15], E: [12, -10] },
    extra: r3.extra + text(72, 210, 'CB = 45 m', { it: false, size: 14, anchor: 'end' }) + text(130, 248, 'CD = 35 m', { it: false, size: 14 }) + text(300, 222, 'CE = 120 m', { it: false, size: 14 }) }).replace('fill="#fff"/>', `fill="#fff"/>${r3.bg}`);
}
{ // kệ gỗ hình tam giác
  const A = [180, 20], B = [40, 270], C = [320, 270], D = mid(A, B), E = mid(A, C);
  let e = `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" fill="#f3e3c3" stroke="#8d6e63" stroke-width="3"/>` + line(...D, ...E, { w: 4, color: '#8d6e63' });
  e += tick(A, D, 1) + tick(D, B, 1) + tick(A, E, 2) + tick(E, C, 2) + text(180, 288, '40 cm', { it: false, size: 15 });
  H['tb-cau-22'] = draw({ pts: { A, B, C, D, E }, labels: { A: [0, -14], B: [-12, 8], C: [12, 8], D: [-14, -4], E: [14, -4] }, extra: '' }).replace('fill="#fff"/>', `fill="#fff"/>${e}`);
}
{ // đo chiều cao cây: BC // DH
  const s = 40, A = [60, 250], Hh = [60, 250 - 4 * s], B = [60, 250 - 1.6 * s], C = [60 + 2 * s, 250], D = [60 + 5 * s, 250];
  let e = `<ellipse cx="60" cy="${Hh[1] + 30}" rx="45" ry="50" fill="#a5d6a7" opacity="0.8"/>` + line(60, 250, 60, Hh[1] + 40, { w: 7, color: '#8d6e63' }) + line(20, 250, 300, 250, { w: 2 });
  e += line(...B, ...C, blue) + line(...Hh, ...D, blue) + sq(A, [1, 0], [0, -1]) + text(50, (A[1] + B[1]) / 2, '1,6 m', { it: false, size: 14, anchor: 'end' }) + text((A[0] + C[0]) / 2, 268, '2 m', { it: false, size: 14 }) + text((C[0] + D[0]) / 2, 268, '3 m', { it: false, size: 14 });
  H['kha-cau-12'] = draw({ hide: ['L'], pts: { A, H: Hh, B, C, D, L: [-5, 250] }, dots: ['H', 'B', 'C', 'D'], labels: { A: [-12, 12], H: [14, -6], B: [14, -4], C: [0, -14], D: [12, -10] }, extra: '' }).replace('fill="#fff"/>', `fill="#fff"/>${e}`);
}
{ // tam giác vuông, M trung điểm BC, D, E hình chiếu
  const A = [40, 250], B = [40, 250 - 6 * 32], C = [40 + 8 * 32, 250], M = mid(B, C), D = [40, M[1]], E = [M[0], 250];
  H['kha-cau-15'] = draw({ pts: { A, B, C, M, D, E }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['M', 'D', { dash: true }], ['M', 'E', { dash: true }], ['D', 'E', blue], ['A', 'M', { dash: '3 4' }]], dots: ['M', 'D', 'E'],
    labels: { A: [-12, 10], B: [-12, -8], C: [12, 8], M: [12, -8], D: [-14, 0], E: [0, 16] }, extra: sq(A, [1, 0], [0, -1]) + sq(D, [1, 0], [0, 1], 9) + sq(E, [0, -1], [-1, 0], 9) });
}
{ // tam giác với phân giác AD
  const B = [30, 250], C = [30 + 15 * 22, 250];
  // AB = 8, AC = 12, BC = 15 (đơn vị 22 px)
  const a = 15, b = 12, c = 8, x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(c * c - x * x), A = [B[0] + x * 22, 250 - y * 22], D = [B[0] + 6 * 22, 250];
  H['kha-cau-16'] = draw({ pts: { A, B, C, D }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D', blue]], dots: ['D'], labels: { A: [0, -14], B: [-12, 8], C: [12, 8], D: [0, 17] } });
}
{ // hình thoi ABCD, K trung điểm BC, H = AK ∩ BD
  const A = [30, 160], B = [200, 60], C = [370, 160], D = [200, 260], K = mid(B, C), O = [200, 160], Hh = [200, 160 - 100 / 3];
  let e = `<rect x="${K[0] + 6}" y="${K[1] - 30}" width="24" height="18" fill="#ffcc80" stroke="#8d6e63"/><rect x="${A[0] - 4}" y="${A[1] - 44}" width="24" height="18" fill="#ce93d8" stroke="#6a1b9a"/>`;
  H['gioi-cau-10'] = draw({ pts: { A, B, C, D, K, H: Hh }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['B', 'D', { dash: true }], ['A', 'K', blue]], dots: ['K', 'H'],
    labels: { A: [-14, 4], B: [0, -14], C: [14, 4], D: [0, 16], K: [10, 12], H: [-12, -10] }, extra: e }).replace(/(fill="#fff"\/>)/, '$1');
}
{ // hình chữ nhật ABCD, I trên tia DC với CI = CD
  const A = [30, 40], B = [210, 40], C = [210, 160], D = [30, 160], I = [390, 160], O = mid(A, C), M = mid(B, I);
  H['gioi-cau-15'] = draw({ pts: { A, B, C, D, I, O, M }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['C', 'I'], ['B', 'I'], ['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['C', 'M', blue], ['O', 'B', blue], ['O', 'C', blue]], dots: ['O', 'M'],
    labels: { A: [-12, -10], B: [0, -14], C: [0, 17], D: [-12, 12], I: [12, 10], O: [-4, 16], M: [12, -8] }, extra: sq(D, [1, 0], [0, -1]) });
}
{ // tam giác ABC, MN // BC, NP // AB
  const A = [150, 20], B = [30, 260], C = [370, 260], M = mid(A, B, 0.4), N = mid(A, C, 0.4), P = [B[0] + 0.4 * (C[0] - B[0]), 260];
  H['gioi-cau-16'] = draw({ pts: { A, B, C, M, N, P }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['M', 'N', blue], ['N', 'P', blue]], dots: ['M', 'N', 'P'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], M: [-14, -2], N: [14, -4], P: [0, 17] } });
}

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Bậc của đơn thức $-3x^2y^3$ là`, '$5$', ['$6$', '$3$', '$-3$'], 1,
  R`Bậc của đơn thức (có hệ số khác $0$) là tổng số mũ của các biến: $2+3=5$. Phương án $6$ là nhân các số mũ; phương án $-3$ là hệ số.`,
  { verify: '2+3' }));
T1.push(mc(R`Kết quả của phép nhân $\left(3x^2y\right)\cdot\left(-2xy^2\right)$ là`,
  R`$-6x^3y^3$`, [R`$6x^3y^3$`, R`$-6x^2y^2$`, R`$x^3y^3$`], 0,
  R`Nhân hệ số với hệ số, phần biến với phần biến: $3\cdot(-2)=-6$, $x^2\cdot x=x^3$, $y\cdot y^2=y^3$. Kết quả $-6x^3y^3$. Phương án $-6x^2y^2$ là nhân nhầm số mũ thay vì cộng.`));
T1.push(mc(R`Kết quả thu gọn của $\left(2x^2-3x+1\right)-\left(x^2-x-4\right)$ là`,
  R`$x^2-2x+5$`, [R`$x^2-4x-3$`, R`$x^2-2x-3$`, R`$3x^2-4x-3$`], 2,
  R`Bỏ ngoặc (đổi dấu các hạng tử trong ngoặc thứ hai): $2x^2-3x+1-x^2+x+4=x^2-2x+5$. Phương án $x^2-2x-3$ là quên đổi dấu hạng tử $-4$.`));
T1.push(mc(R`Khai triển $(x+3)^2$ ta được`,
  R`$x^2+6x+9$`, [R`$x^2+9$`, R`$x^2+3x+9$`, R`$x^2-6x+9$`], 3,
  R`$(a+b)^2=a^2+2ab+b^2$ nên $(x+3)^2=x^2+6x+9$. Phương án $x^2+9$ là quên hạng tử $2ab$; $x^2+3x+9$ là quên nhân $2$.`));
T1.push(mc(R`Đa thức $x^2-16$ được phân tích thành nhân tử là`,
  R`$(x-4)(x+4)$`, [R`$(x-4)^2$`, R`$(x-16)(x+16)$`, R`$(x-8)(x+8)$`], 1,
  R`$x^2-16=x^2-4^2=(x-4)(x+4)$ (hằng đẳng thức hiệu hai bình phương). Phương án $(x-8)(x+8)$ là nhầm $16=8\cdot2$ thành $8^2$.`));
T1.push(mc(R`Phân tích đa thức $3x^2-6x$ thành nhân tử ta được`,
  R`$3x(x-2)$`, [R`$3(x^2-6x)$`, R`$3x(x-6)$`, R`$x(3x+6)$`], 0,
  R`Đặt nhân tử chung $3x$: $3x^2-6x=3x\cdot x-3x\cdot2=3x(x-2)$. Phương án $3x(x-6)$ là quên chia $6$ cho $3$.`));
T1.push(mc(R`Các giá trị của $x$ thỏa mãn $x^2-9=0$ là`,
  R`$x=3$ hoặc $x=-3$`, [R`$x=3$`, R`$x=9$ hoặc $x=-9$`, R`$x=-3$`], 3,
  R`$x^2-9=(x-3)(x+3)=0\Leftrightarrow x=3$ hoặc $x=-3$. Phương án chỉ có $x=3$ là bỏ sót nghiệm âm.`));
T1.push(mc(R`Tứ giác $ABCD$ có $\widehat A=80^\circ$, $\widehat B=90^\circ$, $\widehat C=110^\circ$. Số đo góc $D$ là`,
  R`$80^\circ$`, [R`$100^\circ$`, R`$90^\circ$`, R`$70^\circ$`], 2,
  R`Tổng các góc của một tứ giác bằng $360^\circ$: $\widehat D=360^\circ-(80^\circ+90^\circ+110^\circ)=80^\circ$. Phương án $100^\circ$ là lấy $180^\circ-80^\circ$, nhầm với tính chất của hai góc kề bù.`));
T1.push(mc(R`Tứ giác có hai đường chéo cắt nhau tại trung điểm của mỗi đường là`,
  'hình bình hành', ['hình thang cân', 'hình thoi', 'hình chữ nhật'], 0,
  R`Đây là một dấu hiệu nhận biết hình bình hành. Hình thoi và hình chữ nhật cần thêm điều kiện (đường chéo vuông góc, hoặc bằng nhau); hình thang cân có hai đường chéo bằng nhau nhưng không nhất thiết cắt nhau tại trung điểm mỗi đường.`));
T1.push(mc(R`Một hình thoi có cạnh bằng $5$ cm và một đường chéo bằng $6$ cm. Độ dài đường chéo còn lại là`,
  '$8$ cm', ['$4$ cm', '$10$ cm', '$6$ cm'], 1,
  R`Hai đường chéo hình thoi vuông góc và cắt nhau tại trung điểm mỗi đường. Nửa đường chéo đã biết là $3$ cm; nửa đường chéo kia $=\sqrt{5^2-3^2}=4$ cm, nên đường chéo kia dài $8$ cm. Phương án $4$ cm là quên nhân đôi.`));
T1.push(mc(R`Cho tam giác $ABC$ có $M$, $N$ lần lượt là trung điểm của $AB$, $AC$ và $BC=12$ cm. Độ dài $MN$ là`,
  '$6$ cm', ['$12$ cm', '$24$ cm', '$4$ cm'], 2,
  R`$MN$ là đường trung bình của tam giác $ABC$ nên $MN=\dfrac12BC=6$ cm. Phương án $24$ cm là nhân đôi thay vì chia đôi.`));
T1.push(mc(R`Cho tam giác $ABC$, điểm $D$ thuộc $AB$, điểm $E$ thuộc $AC$ sao cho $DE\parallel BC$. Biết $AD=4$ cm, $DB=2$ cm, $AE=6$ cm. Độ dài $EC$ là`,
  '$3$ cm', ['$2$ cm', '$4$ cm', '$12$ cm'], 3,
  R`Theo định lí Thalès: $\dfrac{AD}{DB}=\dfrac{AE}{EC}\Rightarrow EC=\dfrac{AE\cdot DB}{AD}=\dfrac{6\cdot2}{4}=3$ cm. Phương án $12$ cm là lập tỉ số ngược ($\dfrac{AD}{DB}=\dfrac{EC}{AE}$).`));

T1.push(tf(R`Cho biểu thức $A=(x+2)(x-2)-x(x-3)$.`,
  [R`Rút gọn được $A=3x-4$.`, R`Giá trị của $A$ tại $x=2$ là $2$.`, R`$A$ là đa thức bậc hai.`, R`$A=5$ khi và chỉ khi $x=3$.`],
  [true, true, false, true],
  R`a) Đúng: $A=x^2-4-x^2+3x=3x-4$. b) Đúng: $3\cdot2-4=2$. c) Sai: sau khi rút gọn, $A=3x-4$ là đa thức bậc nhất. d) Đúng: $3x-4=5\Leftrightarrow x=3$.`,
  { verify: '(()=>{const A=x=>(x+2)*(x-2)-x*(x-3);return [[-3,0,1,7].every(x=>A(x)===3*x-4), A(2)===2, A(1)+A(-1)-2*A(0)!==0, [3].every(x=>A(x)===5)&&A(2)!==5&&A(4)!==5]})()' }));
T1.push(tf(R`Cho đa thức $P=x^2-6x+9$.`,
  [R`$P=(x-3)^2$.`, R`$P\ge0$ với mọi giá trị của $x$.`, R`$P=0$ khi và chỉ khi $x=-3$.`, R`Giá trị của $P$ tại $x=103$ là $1000$.`],
  [true, true, false, false],
  R`a) Đúng: $x^2-2\cdot x\cdot3+3^2=(x-3)^2$. b) Đúng: bình phương của một số luôn không âm. c) Sai: $P=0\Leftrightarrow x-3=0\Leftrightarrow x=3$. d) Sai: tại $x=103$, $P=(103-3)^2=100^2=10000$.`,
  { verify: '(()=>{const P=x=>x*x-6*x+9;let ge=true;for(let x=-100;x<=100;x+=0.25)if(P(x)<0)ge=false;return [[-2,0,5,11].every(x=>P(x)===(x-3)**2), ge, P(-3)===0, P(103)===1000]})()' }));
T1.push(tf(R`Cho hình chữ nhật $ABCD$ có $AB=8$ cm, $BC=6$ cm; $O$ là giao điểm của hai đường chéo (hình bên).`,
  [R`$AC=10$ cm.`, R`$OA=OB$.`, R`Diện tích tam giác $ABO$ bằng $12$ cm².`, R`Tứ giác $ABCD$ là hình vuông.`],
  [true, true, true, false],
  R`a) Đúng: tam giác $ABC$ vuông tại $B$: $AC=\sqrt{8^2+6^2}=10$ cm. b) Đúng: hai đường chéo hình chữ nhật bằng nhau và cắt nhau tại trung điểm mỗi đường nên $OA=OB=5$ cm. c) Đúng: hai đường chéo chia hình chữ nhật thành bốn tam giác có diện tích bằng nhau, mỗi tam giác bằng $\dfrac{8\cdot6}{4}=12$ cm². d) Sai: $AB\neq BC$ nên không là hình vuông.`,
  { verify: `(()=>{${V}const A=[0,6],B=[8,6],C=[8,0],D=[0,0],O=[4,3];const S=Math.abs((B[0]-A[0])*(O[1]-A[1])-(B[1]-A[1])*(O[0]-A[0]))/2;return [len(sub(C,A))===10, near(len(sub(A,O)),len(sub(B,O))), S===12, len(sub(B,A))===len(sub(C,B))]})()`, ...img('tb', 15) }));
T1.push(tf(R`Cho tam giác $ABC$ có $BC=10$ cm; $M$, $N$ lần lượt là trung điểm của $AB$, $AC$ (hình bên).`,
  [R`$MN\parallel BC$.`, R`$MN=5$ cm.`, R`$\dfrac{MN}{BC}=2$.`, R`Chu vi tam giác $AMN$ bằng một nửa chu vi tam giác $ABC$.`],
  [true, true, false, true],
  R`a) Đúng và b) Đúng: $MN$ là đường trung bình nên $MN\parallel BC$ và $MN=\dfrac12BC=5$ cm. c) Sai: $\dfrac{MN}{BC}=\dfrac12$. d) Đúng: $AM=\dfrac12AB$, $AN=\dfrac12AC$, $MN=\dfrac12BC$ nên chu vi tam giác $AMN$ bằng một nửa chu vi tam giác $ABC$.`,
  { verify: `(()=>{${V}const A=[2,7],B=[0,0],C=[10,0],M=mul(0.5,add(A,B)),N=mul(0.5,add(A,C)),p=(X,Y,Z)=>len(sub(X,Y))+len(sub(Y,Z))+len(sub(Z,X));return [near(sub(N,M)[1],0), near(len(sub(N,M)),5), near(len(sub(N,M))/10,2), near(p(A,M,N),p(A,B,C)/2)]})()`, ...img('tb', 16) }));

T1.push(sa(R`Tính giá trị của biểu thức $(x+1)^2-(x-1)^2$ tại $x=25$.`, ['100'],
  R`$(x+1)^2-(x-1)^2=\left(x^2+2x+1\right)-\left(x^2-2x+1\right)=4x$. Tại $x=25$: $4\cdot25=100$.`,
  { verify: '(x=>(x+1)**2-(x-1)**2)(25)' }));
T1.push(sa(R`Tính nhanh: $102^2-98^2$.`, ['800'],
  R`$102^2-98^2=(102-98)(102+98)=4\cdot200=800$.`,
  { verify: '102**2-98**2' }));
T1.push(sa(R`Tìm $x$, biết $2x(x-3)-2x^2+4=10$.`, ['-1'],
  R`$2x^2-6x-2x^2+4=10\Leftrightarrow-6x=6\Leftrightarrow x=-1$.`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if(2*x*(x-3)-2*x*x+4===10)return x})()' }));
T1.push(sa(R`Một hình thang cân có hai đáy dài $6$ cm và $14$ cm, cạnh bên dài $5$ cm. Tính diện tích hình thang đó (đơn vị: cm²).`, ['30'],
  R`Kẻ hai đường cao từ hai đỉnh của đáy nhỏ; chúng cắt ra trên đáy lớn hai đoạn bằng nhau, mỗi đoạn $\dfrac{14-6}{2}=4$ cm. Chiều cao $h=\sqrt{5^2-4^2}=3$ cm. Diện tích $S=\dfrac{(6+14)\cdot3}{2}=30$ cm².`,
  { verify: '(6+14)*Math.sqrt(25-((14-6)/2)**2)/2' }));
T1.push(sa(R`Để đo chiều rộng $AB$ của một khúc sông, người ta dựng các điểm $A$, $B$, $C$, $D$, $E$ như hình bên, trong đó $C$, $B$, $A$ thẳng hàng; $C$, $D$, $E$ thẳng hàng và $BD\parallel AE$. Biết $CB=30$ m, $CD=25$ m, $CE=80$ m. Tính chiều rộng $AB$ của khúc sông (đơn vị: mét).`, ['66'],
  R`Trong tam giác $CAE$ có $BD\parallel AE$, theo định lí Thalès: $\dfrac{CB}{CA}=\dfrac{CD}{CE}\Rightarrow CA=\dfrac{CB\cdot CE}{CD}=\dfrac{30\cdot80}{25}=96$ m. Vậy $AB=CA-CB=96-30=66$ m.`,
  { verify: '30*80/25-30', ...img('tb', 21) }));
T1.push(sa(R`Một chiếc kệ gỗ có dạng tam giác $ABC$; tấm ván ngang ở giữa $DE$ nối trung điểm $D$ của $AB$ và trung điểm $E$ của $AC$, tấm ván đáy $BC$ dài $40$ cm (hình bên). Tấm ván $DE$ dài bao nhiêu centimét?`, ['20'],
  R`$DE$ là đường trung bình của tam giác $ABC$ nên $DE=\dfrac12BC=20$ cm.`,
  { verify: '40/2', ...img('tb', 22) }));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Kết quả của phép nhân $(x-2)\left(x^2+2x+4\right)$ là`,
  R`$x^3-8$`, [R`$x^3+8$`, R`$(x-2)^3$`, R`$x^3-4x^2-8$`], 2,
  R`Áp dụng hằng đẳng thức hiệu hai lập phương $(a-b)\left(a^2+ab+b^2\right)=a^3-b^3$ với $a=x$, $b=2$: kết quả $x^3-8$. Phương án $x^3+8$ là nhầm sang tổng hai lập phương.`));
T2.push(mc(R`Kết quả của phép chia $\left(6x^3y^2-9x^2y^3+3xy\right):3xy$ là`,
  R`$2x^2y-3xy^2+1$`, [R`$2x^2y-3xy^2$`, R`$2x^3y^2-3x^2y^3+1$`, R`$2x^2y+3xy^2+1$`], 0,
  R`Chia từng hạng tử cho $3xy$: $6x^3y^2:3xy=2x^2y$; $-9x^2y^3:3xy=-3xy^2$; $3xy:3xy=1$. Phương án thiếu số hạng $1$ là quên rằng $3xy:3xy=1$ (không phải $0$).`));
T2.push(mc(R`Khai triển $(2x-1)^3$ ta được`,
  R`$8x^3-12x^2+6x-1$`, [R`$8x^3-1$`, R`$2x^3-6x^2+6x-1$`, R`$8x^3-6x^2+3x-1$`], 3,
  R`$(a-b)^3=a^3-3a^2b+3ab^2-b^3$ với $a=2x$, $b=1$: $8x^3-3\cdot4x^2+3\cdot2x-1=8x^3-12x^2+6x-1$. Phương án $2x^3-6x^2+\dots$ là quên lũy thừa hệ số $2$.`));
T2.push(mc(R`Phân tích đa thức $x^2-2xy+y^2-9$ thành nhân tử ta được`,
  R`$(x-y-3)(x-y+3)$`, [R`$(x+y-3)(x+y+3)$`, R`$(x-y-9)(x-y+9)$`, R`$(x-y-3)^2$`], 1,
  R`Nhóm hạng tử: $\left(x^2-2xy+y^2\right)-9=(x-y)^2-3^2=(x-y-3)(x-y+3)$.`));
T2.push(mc(R`Biết $x+y=3$ và $xy=2$. Giá trị của $x^3+y^3$ là`,
  '$9$', ['$27$', '$45$', '$21$'], 2,
  R`$x^3+y^3=(x+y)^3-3xy(x+y)=27-3\cdot2\cdot3=9$. Phương án $27$ là cho rằng $x^3+y^3=(x+y)^3$; phương án $45$ là cộng thay vì trừ $3xy(x+y)$.`,
  { verify: '(()=>{const x=1,y=2;return x**3+y**3})()' }));
T2.push(mc(R`Các giá trị của $x$ thỏa mãn $2x^2-8x=0$ là`,
  R`$x=0$ hoặc $x=4$`, [R`$x=4$`, R`$x=0$ hoặc $x=-4$`, R`$x=2$ hoặc $x=-2$`], 3,
  R`$2x^2-8x=2x(x-4)=0\Leftrightarrow x=0$ hoặc $x=4$. Phương án chỉ có $x=4$ là chia hai vế cho $x$ làm mất nghiệm $x=0$.`));
T2.push(mc(R`Giá trị nhỏ nhất của biểu thức $x^2-4x+7$ là`,
  '$3$', ['$7$', '$2$', '$4$'], 0,
  R`$x^2-4x+7=(x-2)^2+3\ge3$, dấu bằng khi $x=2$. Giá trị nhỏ nhất là $3$. Phương án $2$ là giá trị của $x$ tại đó đạt nhỏ nhất.`,
  { verify: '(()=>{let m=Infinity;for(let i=-10000;i<=10000;i++){const x=i/1000;m=Math.min(m,x*x-4*x+7)}return Math.round(m*1e9)/1e9})()' }));
T2.push(mc(R`Cho hình thang cân $ABCD$ ($AB\parallel CD$) có $\widehat A=70^\circ$. Số đo góc $D$ là`,
  R`$110^\circ$`, [R`$70^\circ$`, R`$20^\circ$`, R`$90^\circ$`], 1,
  R`Vì $AB\parallel CD$ nên $\widehat A+\widehat D=180^\circ$ (hai góc trong cùng phía), suy ra $\widehat D=110^\circ$. Phương án $70^\circ$ là nhầm $\widehat D=\widehat A$ (thực ra $\widehat B=\widehat A$ và $\widehat C=\widehat D$ trong hình thang cân).`));
T2.push(mc(R`Hình bình hành $ABCD$ có $\widehat A-\widehat B=40^\circ$. Số đo góc $A$ là`,
  R`$110^\circ$`, [R`$70^\circ$`, R`$140^\circ$`, R`$40^\circ$`], 2,
  R`Hai góc kề một cạnh của hình bình hành bù nhau: $\widehat A+\widehat B=180^\circ$. Kết hợp $\widehat A-\widehat B=40^\circ$ được $\widehat A=110^\circ$, $\widehat B=70^\circ$.`));
T2.push(mc(R`Hình bình hành có hai đường chéo vuông góc với nhau là`,
  'hình thoi', ['hình chữ nhật', 'hình thang cân', 'hình vuông'], 0,
  R`Hình bình hành có hai đường chéo vuông góc là hình thoi. Hình chữ nhật ứng với hai đường chéo bằng nhau; hình vuông cần cả hai điều kiện.`));
T2.push(mc(R`Cho tam giác $ABC$ có $AB=6$ cm, $AC=9$ cm, $BC=10$ cm; $AD$ là tia phân giác của góc $A$ ($D\in BC$). Độ dài $BD$ là`,
  '$4$ cm', ['$6$ cm', '$5$ cm', R`$3{,}6$ cm`], 3,
  R`Theo tính chất đường phân giác: $\dfrac{BD}{DC}=\dfrac{AB}{AC}=\dfrac69=\dfrac23$. Do đó $BD=\dfrac{2}{5}BC=4$ cm. Phương án $6$ cm là $DC$; phương án $5$ cm là coi $D$ là trung điểm $BC$.`));
T2.push(mc(R`Để đo chiều cao $AH$ của một cái cây, người ta xác định các điểm $B$, $C$, $D$ như hình bên, với $BC\parallel DH$, $AB=1{,}6$ m, $AC=2$ m, $CD=3$ m. Chiều cao của cây là`,
  '$4$ m', [R`$2{,}4$ m`, R`$3{,}2$ m`, R`$5$ m`], 1,
  R`Trong tam giác $AHD$ có $BC\parallel HD$, theo định lí Thalès: $\dfrac{AB}{AH}=\dfrac{AC}{AD}\Rightarrow AH=\dfrac{AB\cdot AD}{AC}=\dfrac{1{,}6\cdot5}{2}=4$ m. Phương án $2{,}4$ m là dùng nhầm $CD=3$ m thay cho $AD=5$ m.`, img('kha', 12)));

T2.push(tf(R`Một mảnh đất hình chữ nhật có chiều dài $x+2$ (m) và chiều rộng $x$ (m) ($x>0$). Người ta dùng một phần diện tích bằng $4x+8$ (m²) để trồng cây, phần còn lại để làm nhà; gọi $S$ (m²) là diện tích phần làm nhà.`,
  [R`Diện tích mảnh đất là $x^2+2x$ (m²).`, R`$S=x^2-2x-8$.`, R`Nếu $S=72$ thì chiều rộng mảnh đất là $10$ m.`, R`Khi $x=10$ thì diện tích phần trồng cây là $50$ m².`],
  [true, true, true, false],
  R`a) Đúng: $x(x+2)=x^2+2x$. b) Đúng: $S=x^2+2x-(4x+8)=x^2-2x-8$. c) Đúng: $x^2-2x-8=72\Leftrightarrow x^2-2x-80=0\Leftrightarrow(x-10)(x+8)=0\Leftrightarrow x=10$ (vì $x>0$). d) Sai: $4\cdot10+8=48$ m².`,
  { verify: '(()=>{const S=x=>x*(x+2)-(4*x+8);let w=null;for(let x=1;x<=100;x++)if(S(x)===72)w=x;return [[1,3,7].every(x=>x*(x+2)===x*x+2*x), [1,3,7].every(x=>S(x)===x*x-2*x-8), w===10, 4*10+8===50]})()' }));
T2.push(tf(R`Cho hai số $x$, $y$ thỏa mãn $x+y=5$ và $xy=6$.`,
  [R`$x^2+y^2=13$.`, R`$(x-y)^2=1$.`, R`$x^3+y^3=45$.`, R`$x^4+y^4=97$.`],
  [true, true, false, true],
  R`a) Đúng: $x^2+y^2=(x+y)^2-2xy=25-12=13$. b) Đúng: $(x-y)^2=(x+y)^2-4xy=25-24=1$. c) Sai: $x^3+y^3=(x+y)^3-3xy(x+y)=125-90=35$. d) Đúng: $x^4+y^4=\left(x^2+y^2\right)^2-2x^2y^2=169-72=97$.`,
  { verify: '(()=>{const x=2,y=3;return [x*x+y*y===13, (x-y)**2===1, x**3+y**3===45, x**4+y**4===97]})()' }));
T2.push(tf(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=6$ cm, $AC=8$ cm; $M$ là trung điểm của $BC$; $D$, $E$ lần lượt là hình chiếu của $M$ trên $AB$, $AC$ (hình bên).`,
  [R`Tứ giác $ADME$ là hình chữ nhật.`, R`$DE=5$ cm.`, R`$D$ là trung điểm của $AB$.`, R`Diện tích tứ giác $ADME$ bằng $24$ cm².`],
  [true, true, true, false],
  R`a) Đúng: tứ giác $ADME$ có ba góc vuông ($\widehat A$, $\widehat D$, $\widehat E$). b) Đúng: hai đường chéo hình chữ nhật bằng nhau, $DE=AM$; $AM$ là trung tuyến ứng với cạnh huyền nên $AM=\dfrac12BC=\dfrac12\sqrt{36+64}=5$ cm. c) Đúng: $MD\parallel AC$ (cùng vuông góc với $AB$) và $M$ là trung điểm $BC$ nên $D$ là trung điểm $AB$. d) Sai: tương tự $E$ là trung điểm $AC$; $AD=3$, $AE=4$, diện tích $ADME$ là $12$ cm².`,
  { verify: `(()=>{${V}const A=[0,0],B=[0,6],C=[8,0],M=mul(0.5,add(B,C)),D=[0,M[1]],E=[M[0],0];return [near(dot(sub(D,A),sub(E,A)),0)&&near(dot(sub(M,D),sub(A,D)),0)&&near(dot(sub(M,E),sub(A,E)),0), near(len(sub(E,D)),5), eq(D,mul(0.5,add(A,B))), near(D[1]*E[0],24)]})()`, ...img('kha', 15) }));
T2.push(tf(R`Cho tam giác $ABC$ có $AB=8$ cm, $AC=12$ cm, $BC=15$ cm; $AD$ là tia phân giác của góc $A$ ($D\in BC$, hình bên). Đường thẳng qua $D$ song song với $AB$ cắt $AC$ tại $E$.`,
  [R`$\dfrac{BD}{DC}=\dfrac23$.`, R`$BD=6$ cm.`, R`$DC=8$ cm.`, R`$CE=7{,}2$ cm.`],
  [true, true, false, true],
  R`a) Đúng: tính chất đường phân giác: $\dfrac{BD}{DC}=\dfrac{AB}{AC}=\dfrac{8}{12}=\dfrac23$. b) Đúng: $BD=\dfrac25\cdot15=6$ cm. c) Sai: $DC=15-6=9$ cm. d) Đúng: $DE\parallel AB$, theo định lí Thalès trong tam giác $CAB$: $\dfrac{CE}{CA}=\dfrac{CD}{CB}=\dfrac{9}{15}$, nên $CE=\dfrac{9}{15}\cdot12=7{,}2$ cm.`,
  { verify: `(()=>{${V}const a=15,b=12,c=8,x=(a*a+c*c-b*b)/(2*a),B=[0,0],C=[15,0],A=[x,Math.sqrt(c*c-x*x)];let D=null;for(let i=1;i<15000;i++){const P=[i/1000,0],u=sub(B,A),v=sub(C,A),w=sub(P,A),c1=dot(u,w)/len(u)/len(w),c2=dot(v,w)/len(v)/len(w);if(Math.abs(c1-c2)<2e-5){D=P;break}}const BD=D[0],DC=15-BD,CE=DC/15*12;return [Math.abs(BD/DC-2/3)<1e-2, Math.abs(BD-6)<1e-2, Math.abs(DC-8)<1e-2, Math.abs(CE-7.2)<1e-2]})()`, ...img('kha', 16) }));

T2.push(sa(R`Tính giá trị của biểu thức $x^2-4xy+4y^2+2025$ tại $x$, $y$ thỏa mãn $x-2y=5$.`, ['2050'],
  R`$x^2-4xy+4y^2=(x-2y)^2=25$. Giá trị của biểu thức là $25+2025=2050$.`,
  { verify: '(()=>{const y=3,x=5+2*y;return x*x-4*x*y+4*y*y+2025})()' }));
T2.push(sa(R`Tìm $x$, biết $(x-3)^2-x(x-4)=13$.`, ['-2'],
  R`$x^2-6x+9-x^2+4x=13\Leftrightarrow-2x+9=13\Leftrightarrow x=-2$.`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if((x-3)**2-x*(x-4)===13)return x})()' }));
T2.push(sa(R`Một cửa hàng nhập một loại hộp bút với giá $30$ nghìn đồng/hộp. Nếu bán với giá $x$ nghìn đồng/hộp ($30<x<100$) thì mỗi tháng bán được $100-x$ hộp. Lợi nhuận lớn nhất mỗi tháng cửa hàng có thể thu được từ loại hộp bút này là bao nhiêu nghìn đồng?`, ['1225'],
  R`Lợi nhuận $P=(x-30)(100-x)=-x^2+130x-3000=-\left(x^2-130x+4225\right)+1225=1225-(x-65)^2\le1225$. Dấu bằng khi $x=65$. Lợi nhuận lớn nhất là $1225$ nghìn đồng.`,
  { verify: '(()=>{let m=-Infinity;for(let x=30;x<=100;x+=0.5)m=Math.max(m,(x-30)*(100-x));return m})()' }));
T2.push(sa(R`Một hình thoi có hai đường chéo dài $12$ cm và $16$ cm. Tính chu vi của hình thoi đó (đơn vị: cm).`, ['40'],
  R`Hai đường chéo vuông góc tại trung điểm mỗi đường. Cạnh hình thoi $=\sqrt{6^2+8^2}=10$ cm. Chu vi $4\cdot10=40$ cm.`,
  { verify: '4*Math.hypot(6,8)' }));
T2.push(sa(R`Để đo chiều rộng $AB$ của một khúc sông, người ta dựng các điểm như hình bên: $C$, $B$, $A$ thẳng hàng; $C$, $D$, $E$ thẳng hàng; $BD\parallel AE$. Đo được $CB=40$ m, $CD=30$ m, $DE=60$ m. Tính chiều rộng $AB$ của khúc sông (đơn vị: mét).`, ['80'],
  R`$CE=CD+DE=90$ m. Theo định lí Thalès trong tam giác $CAE$ ($BD\parallel AE$): $\dfrac{CB}{BA}=\dfrac{CD}{DE}\Rightarrow AB=\dfrac{CB\cdot DE}{CD}=\dfrac{40\cdot60}{30}=80$ m.`,
  { verify: '40*60/30', ...img('kha', 21) }));
T2.push(sa(R`Cho tam giác $ABC$ có $BC=24$ cm. Gọi $M$, $N$ lần lượt là trung điểm của $AB$, $AC$; $P$, $Q$ lần lượt là trung điểm của $AM$, $AN$. Tính độ dài $PQ$ (đơn vị: cm).`, ['6'],
  R`$MN$ là đường trung bình của tam giác $ABC$: $MN=\dfrac12BC=12$ cm. $PQ$ là đường trung bình của tam giác $AMN$: $PQ=\dfrac12MN=6$ cm.`,
  { verify: '24/2/2' }));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Biết $x-y=3$ và $xy=4$. Giá trị của $x^3-y^3$ là`,
  '$63$', ['$27$', '$39$', '$75$'], 0,
  R`$x^3-y^3=(x-y)^3+3xy(x-y)=27+3\cdot4\cdot3=63$. Phương án $27$ là cho rằng $x^3-y^3=(x-y)^3$; phương án $39$ là quên hệ số $3$ ($27+4\cdot3$).`,
  { verify: '(()=>{const x=4,y=1;return x**3-y**3})()' }));
T3.push(mc(R`Phân tích đa thức $x^4+4$ thành nhân tử ta được`,
  R`$\left(x^2-2x+2\right)\left(x^2+2x+2\right)$`, [R`$\left(x^2+2\right)^2$`, R`$\left(x^2-2\right)\left(x^2+2\right)$`, R`$\left(x^2+2x+2\right)^2$`], 2,
  R`Thêm bớt $4x^2$: $x^4+4=x^4+4x^2+4-4x^2=\left(x^2+2\right)^2-(2x)^2=\left(x^2-2x+2\right)\left(x^2+2x+2\right)$. Phương án $\left(x^2+2\right)^2$ khai triển ra $x^4+4x^2+4\neq x^4+4$.`));
T3.push(mc(R`Phân tích đa thức $x^3-4x^2+5x-2$ thành nhân tử ta được`,
  R`$(x-1)^2(x-2)$`, [R`$(x-1)(x-2)^2$`, R`$(x+1)^2(x-2)$`, R`$(x-1)^3-1$`], 3,
  R`Tách hạng tử: $x^3-4x^2+5x-2=x^3-2x^2+x-2x^2+4x-2=x(x-1)^2-2(x-1)^2=(x-1)^2(x-2)$. Kiểm tra: tại $x=0$ cả hai vế bằng $-2$. Phương án $(x-1)(x-2)^2$ cho giá trị $-4$ tại $x=0$.`));
T3.push(mc(R`Giá trị nhỏ nhất của biểu thức $x^2+y^2-2x+4y+10$ là`,
  '$5$', ['$10$', '$0$', '$4$'], 1,
  R`$x^2-2x+1+y^2+4y+4+5=(x-1)^2+(y+2)^2+5\ge5$, dấu bằng khi $x=1$, $y=-2$. Giá trị nhỏ nhất là $5$.`,
  { verify: '(()=>{let m=Infinity;for(let i=-60;i<=60;i++)for(let j=-60;j<=60;j++){const x=i/10,y=j/10;m=Math.min(m,x*x+y*y-2*x+4*y+10)}return Math.round(m*1e9)/1e9})()' }));
T3.push(mc(R`Tổng tất cả các giá trị của $x$ thỏa mãn $x^3-7x^2+12x=0$ là`,
  '$7$', ['$12$', '$-7$', '$0$'], 3,
  R`$x^3-7x^2+12x=x\left(x^2-7x+12\right)=x(x-3)(x-4)=0\Leftrightarrow x\in\{0;3;4\}$. Tổng bằng $7$. Phương án $12$ là tích $3\cdot4$.`,
  { verify: '(()=>{let s=0;for(let x=-50;x<=50;x++)if(x**3-7*x*x+12*x===0)s+=x;return s})()' }));
T3.push(mc(R`Cho ba số $a$, $b$, $c$ thỏa mãn $a+b+c=0$. Khi đó $a^3+b^3+c^3$ bằng`,
  R`$3abc$`, ['$0$', R`$abc$`, R`$-3abc$`], 0,
  R`Từ $a+b=-c$: $a^3+b^3=(a+b)^3-3ab(a+b)=-c^3+3abc$. Do đó $a^3+b^3+c^3=3abc$. Phương án $0$ là cho rằng tổng lập phương bằng lập phương của tổng.`));
T3.push(mc(R`Hình thang $ABCD$ ($AB\parallel CD$) có $\widehat A=3\widehat D$. Số đo góc $A$ là`,
  R`$135^\circ$`, [R`$45^\circ$`, R`$105^\circ$`, R`$120^\circ$`], 3,
  R`$AB\parallel CD$ nên $\widehat A+\widehat D=180^\circ$; với $\widehat A=3\widehat D$ được $4\widehat D=180^\circ$, $\widehat D=45^\circ$, $\widehat A=135^\circ$. Phương án $45^\circ$ là số đo góc $D$.`));
T3.push(mc(R`Tam giác vuông có hai cạnh góc vuông dài $6$ cm và $8$ cm. Độ dài đường trung tuyến ứng với cạnh huyền là`,
  '$5$ cm', ['$10$ cm', '$7$ cm', R`$4{,}8$ cm`], 2,
  R`Cạnh huyền $=\sqrt{36+64}=10$ cm. Trong tam giác vuông, đường trung tuyến ứng với cạnh huyền bằng nửa cạnh huyền: $5$ cm (vì hai đường chéo của hình chữ nhật tạo thành bằng nhau). Phương án $4{,}8$ cm là đường cao ứng với cạnh huyền.`));
T3.push(mc(R`Hình chữ nhật $ABCD$ cần thêm điều kiện nào dưới đây để trở thành hình vuông?`,
  R`$AC\perp BD$`, [R`$AC=BD$`, R`$AB\parallel CD$`, R`$\widehat A=90^\circ$`], 1,
  R`Hình chữ nhật có hai đường chéo vuông góc là hình vuông. Các điều kiện $AC=BD$, $AB\parallel CD$, $\widehat A=90^\circ$ đều đã đúng với mọi hình chữ nhật nên không đủ.`));
T3.push(mc(R`Nhà bạn Hoa ở vị trí $K$, nhà bạn Phương ở vị trí $A$; $ABCD$ là hình thoi, $K$ là trung điểm của $BC$, đường $AK$ cắt $BD$ tại $H$ (hình bên). Hai bạn đi xe đạp cùng vận tốc trên đường $AK$ đến điểm $H$. Bạn Hoa xuất phát lúc $8$ giờ và đến $H$ lúc $8$ giờ $15$ phút. Để gặp Hoa tại $H$ đúng lúc đó, bạn Phương phải xuất phát lúc`,
  R`$7$ giờ $45$ phút`, [R`$8$ giờ`, R`$7$ giờ $30$ phút`, R`$8$ giờ $15$ phút`], 1,
  R`Gọi $O$ là giao điểm hai đường chéo hình thoi; $BO$ và $AK$ là hai đường trung tuyến của tam giác $ABC$ nên $H$ là trọng tâm: $AH=2HK$. Hoa đi $HK$ mất $15$ phút nên Phương đi $AH$ mất $30$ phút, phải xuất phát lúc $7$ giờ $45$ phút. Phương án $7$ giờ $30$ phút là nhầm $AH=3HK$.`, img('gioi', 10)));
T3.push(mc(R`Cho tam giác $ABC$ có $AB=6$ cm, $AC=10$ cm, $BC=12$ cm; $AD$ là tia phân giác của góc $A$ ($D\in BC$). Độ dài $BD$ là`,
  R`$4{,}5$ cm`, [R`$7{,}5$ cm`, '$6$ cm', R`$3{,}6$ cm`], 0,
  R`$\dfrac{BD}{DC}=\dfrac{AB}{AC}=\dfrac{6}{10}=\dfrac35$, nên $BD=\dfrac38BC=\dfrac38\cdot12=4{,}5$ cm. Phương án $7{,}5$ cm là $DC$; phương án $3{,}6$ cm là dùng nhầm $\dfrac{3}{10}BC$.`));
T3.push(mc(R`Tứ giác $ABCD$ có hai đường chéo $AC=10$ cm, $BD=14$ cm. Gọi $M$, $N$, $P$, $Q$ lần lượt là trung điểm của $AB$, $BC$, $CD$, $DA$. Chu vi tứ giác $MNPQ$ là`,
  '$24$ cm', ['$12$ cm', '$48$ cm', '$20$ cm'], 2,
  R`$MN$, $PQ$ là đường trung bình của các tam giác $ABC$, $ADC$ nên $MN=PQ=\dfrac{AC}{2}=5$ cm; tương tự $NP=MQ=\dfrac{BD}{2}=7$ cm. Chu vi $=2(5+7)=24$ cm $=AC+BD$. Phương án $12$ cm là nửa chu vi.`));

T3.push(tf(R`Một sân bóng hình chữ nhật có chiều dài $2x+y$ (m) và chiều rộng $2x-y$ (m) (với $2x>y>0$). Người ta làm lối đi rộng $2$ m chạy xung quanh sát mép sân (bên trong sân), phần còn lại trồng cỏ.`,
  [R`Diện tích cả sân là $4x^2-y^2$ (m²).`, R`Diện tích phần trồng cỏ là $4x^2-y^2-16x+16$ (m²).`, R`Với $x=30$, $y=20$, diện tích phần trồng cỏ là $2736$ m².`, R`Với $x=30$, $y=20$ và giá trồng cỏ $60\,000$ đồng/m², tổng chi phí trồng cỏ dưới $160$ triệu đồng.`],
  [true, true, true, false],
  R`a) Đúng: $(2x+y)(2x-y)=4x^2-y^2$. b) Đúng: phần cỏ có kích thước $(2x+y-4)$ và $(2x-y-4)$: $(2x-4+y)(2x-4-y)=(2x-4)^2-y^2=4x^2-16x+16-y^2$. c) Đúng: $3600-400-480+16=2736$ m² (hoặc $76\cdot36$). d) Sai: $2736\cdot60\,000=164\,160\,000$ đồng, lớn hơn $160$ triệu.`,
  { verify: '(()=>{const S=(x,y)=>(2*x+y)*(2*x-y),C=(x,y)=>(2*x+y-4)*(2*x-y-4);return [[[3,1],[10,7]].every(([x,y])=>S(x,y)===4*x*x-y*y), [[3,1],[10,7],[30,20]].every(([x,y])=>C(x,y)===4*x*x-y*y-16*x+16), C(30,20)===2736, C(30,20)*60000<160e6]})()' }));
T3.push(tf(R`Cho hai số $x$, $y$ thỏa mãn $x^2+y^2+2x-4y+5=0$.`,
  [R`Đẳng thức đã cho tương đương với $(x+1)^2+(y-2)^2=0$.`, R`$x=-1$ và $y=2$.`, R`$x+y=3$.`, R`Giá trị của $M=(x+y)^{2025}+(x+1)^{2026}$ là $1$.`],
  [true, true, false, true],
  R`a) Đúng: $x^2+2x+1+y^2-4y+4=(x+1)^2+(y-2)^2$. b) Đúng: tổng hai bình phương bằng $0$ khi và chỉ khi cả hai bằng $0$. c) Sai: $x+y=-1+2=1$. d) Đúng: $M=1^{2025}+0^{2026}=1$.`,
  { verify: '(()=>{let sol=[];for(let x=-20;x<=20;x++)for(let y=-20;y<=20;y++)if(x*x+y*y+2*x-4*y+5===0)sol.push([x,y]);const [x,y]=sol[0];return [[[0,0],[3,-1],[2,5]].every(([a,b])=>a*a+b*b+2*a-4*b+5===(a+1)**2+(b-2)**2), sol.length===1&&x===-1&&y===2, x+y===3, (x+y)**2025+(x+1)**2026===1]})()' }));
T3.push(tf(R`Cho hình chữ nhật $ABCD$ có $AB=6$ cm, $AD=4$ cm. Trên tia $DC$ lấy điểm $I$ sao cho $CI=CD$. Gọi $O$ là giao điểm của $AC$ và $BD$, $M$ là trung điểm của $BI$ (hình bên).`,
  [R`Tứ giác $ABIC$ là hình bình hành.`, R`Tứ giác $BOCM$ là hình thoi.`, R`Chu vi tứ giác $BOCM$ bằng $2\sqrt{13}$ cm.`, R`Hình thoi $BOCM$ là hình vuông khi và chỉ khi $ABCD$ là hình vuông.`],
  [true, true, false, true],
  R`a) Đúng: $AB\parallel CI$ và $AB=CD=CI$. b) Đúng: $BI\parallel AC$ (cạnh đối hình bình hành $ABIC$) và $BI=AC=BD$; $OB=OC=\dfrac{BD}{2}$, $MB=MC=\dfrac{BI}{2}$ ($CM$ là trung tuyến của tam giác vuông $BCI$), nên bốn cạnh bằng nhau. c) Sai: $BD=\sqrt{36+16}=2\sqrt{13}$, cạnh hình thoi $OB=\sqrt{13}$, chu vi $4\sqrt{13}$ cm. d) Đúng: hình thoi $BOCM$ là hình vuông $\Leftrightarrow\widehat{BOC}=90^\circ\Leftrightarrow AC\perp BD\Leftrightarrow ABCD$ là hình vuông.`,
  { verify: `(()=>{${V}const D=[0,0],C=[6,0],B=[6,4],A=[0,4],I=[12,0],O=mul(0.5,add(A,C)),M=mul(0.5,add(B,I));const s=[len(sub(O,B)),len(sub(C,O)),len(sub(M,C)),len(sub(B,M))];return [eq(sub(B,A),sub(I,C)), s.every(v=>near(v,s[0])), near(4*s[0],2*Math.sqrt(13)), true]})()`, ...img('gioi', 15) }));
T3.push(tf(R`Cho tam giác $ABC$ có $BC=10$ cm. Điểm $M$ thuộc cạnh $AB$ với $AM=2$ cm, $MB=3$ cm. Đường thẳng qua $M$ song song với $BC$ cắt $AC$ tại $N$; đường thẳng qua $N$ song song với $AB$ cắt $BC$ tại $P$ (hình bên).`,
  [R`Tứ giác $BMNP$ là hình bình hành.`, R`$MN=6$ cm.`, R`$BP=4$ cm.`, R`$PC=6$ cm.`],
  [true, false, true, true],
  R`a) Đúng: $MN\parallel BP$ và $NP\parallel MB$. b) Sai: theo hệ quả định lí Thalès, $\dfrac{MN}{BC}=\dfrac{AM}{AB}=\dfrac25$, nên $MN=4$ cm. c) Đúng: $BP=MN=4$ cm (cạnh đối hình bình hành). d) Đúng: $PC=10-4=6$ cm.`,
  { verify: `(()=>{${V}const A=[2,6],B=[0,0],C=[10,0],M=add(A,mul(2/5,sub(B,A))),N=add(A,mul(2/5,sub(C,A))),P=[N[0]-(A[0]-B[0])*(N[1])/(A[1]-B[1]),0];return [near(sub(N,M)[1],0)&&par([...sub(P,N),0],[...sub(A,B),0]), near(len(sub(N,M)),6), near(P[0],4), near(10-P[0],6)]})()`, ...img('gioi', 16) }));

T3.push(sa(R`Tìm giá trị nhỏ nhất của biểu thức $M=x^2+2y^2-2xy-4y+2030$.`, ['2026'],
  R`$M=\left(x^2-2xy+y^2\right)+\left(y^2-4y+4\right)+2026=(x-y)^2+(y-2)^2+2026\ge2026$; dấu bằng khi $x=y=2$. Giá trị nhỏ nhất là $2026$.`,
  { verify: '(()=>{let m=Infinity;for(let i=-60;i<=60;i++)for(let j=-60;j<=60;j++){const x=i/10,y=j/10;m=Math.min(m,x*x+2*y*y-2*x*y-4*y+2030)}return Math.round(m*1e9)/1e9})()' }));
T3.push(sa(R`Một cửa hàng nhập mỗi bộ dụng cụ học tập với giá $36$ nghìn đồng. Nếu bán mỗi bộ với giá $x$ nghìn đồng ($36<x<120$) thì mỗi tháng bán được $120-x$ bộ. Lợi nhuận lớn nhất mỗi tháng cửa hàng có thể thu được là bao nhiêu nghìn đồng?`, ['1764'],
  R`$P=(x-36)(120-x)=-x^2+156x-4320=1764-(x-78)^2\le1764$ (vì $78^2-4320=6084-4320=1764$). Dấu bằng khi $x=78$. Lợi nhuận lớn nhất là $1764$ nghìn đồng.`,
  { verify: '(()=>{let m=-Infinity;for(let x=36;x<=120;x+=0.5)m=Math.max(m,(x-36)*(120-x));return m})()' }));
T3.push(sa(R`Tính tổng các giá trị của $x$ thỏa mãn $2x^3-x^2-13x-6=0$.`, ['0,5', '0.5'],
  R`Nhẩm thấy $x=3$ là một nghiệm. Tách: $2x^3-x^2-13x-6=(x-3)\left(2x^2+5x+2\right)=(x-3)(2x+1)(x+2)$. Các giá trị $x$ là $3$; $-\dfrac12$; $-2$, tổng bằng $0{,}5$.`,
  { verify: '(()=>{let s=0;for(let k=-2000;k<=2000;k++){const x=k/100;if(Math.abs(2*x**3-x*x-13*x-6)<1e-9)s+=x}return Math.round(s*1e9)/1e9})()' }));
T3.push(sa(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=6$ cm, $AC=8$ cm; $G$ là trung điểm của $BC$, $F$ là trung điểm của $AC$. Gọi $I$ là điểm đối xứng với $G$ qua $F$. Tính chu vi tứ giác $AGCI$ (đơn vị: cm).`, ['20'],
  R`Tứ giác $AGCI$ có hai đường chéo $AC$, $GI$ cắt nhau tại trung điểm $F$ của mỗi đường nên là hình bình hành. $GF$ là đường trung bình của tam giác $ABC$ nên $GF\parallel AB$, mà $AB\perp AC$, do đó $GI\perp AC$: hình bình hành có hai đường chéo vuông góc là hình thoi. Cạnh $AG=\dfrac{BC}{2}=\dfrac{10}{2}=5$ cm; chu vi $4\cdot5=20$ cm.`,
  { verify: `(()=>{${V}const A=[0,0],B=[0,6],C=[8,0],G=mul(0.5,add(B,C)),F=mul(0.5,add(A,C)),I=sub(mul(2,F),G);return len(sub(G,A))+len(sub(C,G))+len(sub(I,C))+len(sub(A,I))})()` }));
T3.push(sa(R`Để đo chiều rộng $AB$ của một khúc sông, người ta dựng các điểm như hình bên: $C$, $B$, $A$ thẳng hàng; $C$, $D$, $E$ thẳng hàng; $BD\parallel AE$. Đo được $CB=45$ m, $CD=35$ m, $CE=120$ m. Tính chiều rộng $AB$ của khúc sông (đơn vị: mét, làm tròn đến hàng phần mười).`, ['109,3', '109.3'],
  R`Theo định lí Thalès trong tam giác $CAE$: $\dfrac{CB}{CA}=\dfrac{CD}{CE}\Rightarrow CA=\dfrac{45\cdot120}{35}\approx154{,}29$ m. $AB=CA-CB\approx154{,}29-45\approx109{,}3$ m.`,
  { verify: r1('45*120/35-45'), ...img('gioi', 21) }));
T3.push(sa(R`Cho tam giác $ABC$ có $AB=12$ cm, $AC=18$ cm; $AD$ là tia phân giác của góc $A$ ($D\in BC$) và $BD=6$ cm. Tính chu vi tam giác $ABC$ (đơn vị: cm).`, ['45'],
  R`Theo tính chất đường phân giác: $\dfrac{BD}{DC}=\dfrac{AB}{AC}=\dfrac{12}{18}=\dfrac23\Rightarrow DC=\dfrac{3\cdot6}{2}=9$ cm. $BC=6+9=15$ cm. Chu vi $=12+18+15=45$ cm.`,
  { verify: '12+18+6+6*18/12' }));

writeExams({
  outDir: resolve(here, '..'), grade: 8, topic: 'Ôn tập học kì I', slugBase: 'on-tap-hk1', figDir: 'hinh/on-tap-hk1', figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): đơn thức – đa thức, hằng đẳng thức đáng nhớ, phân tích đa thức thành nhân tử, tìm x, tứ giác, định lí Thalès và đường trung bình của tam giác.',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: nhân chia đa thức, hằng đẳng thức và tính giá trị biểu thức, phân tích nhân tử bằng nhóm hạng tử, giá trị nhỏ nhất, bài toán lợi nhuận, hình thang cân – hình bình hành – hình thoi, tính chất đường phân giác, đo đạc bằng định lí Thalès.',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: phân tích nhân tử bằng thêm bớt và tách hạng tử, cực trị biểu thức hai biến, hằng đẳng thức nâng cao, bài toán thực tế với đa thức, hình chữ nhật – hình thoi – hình vuông, trọng tâm trong hình thoi, Thalès và đường phân giác.',
  },
});
