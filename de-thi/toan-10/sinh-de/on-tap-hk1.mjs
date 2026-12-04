// Sinh 3 đề Ôn tập học kì I — Toán 10 (hết Chương V, SGK KNTT), cấu trúc thi TN THPT 12–4–6, 90 phút.
//   node de-thi/toan-10/sinh-de/on-tap-hk1.mjs
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, RAW, r1, r2, V, table, mc, tf, sa, writeExams } from '../../sinh-de-chung/lib-de.mjs';
import { draw, graph, text, line, dot, arrow, wrap } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const img = (lv, n) => ({ image: `hinh/on-tap-hk1/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const J = JSON.stringify;
const rad = (d) => (d * Math.PI) / 180;
const arc = (c, r, a1, a2, col = '#c0392b') => {
  // cung tròn tâm c, từ góc a1 đến a2 (độ, chiều dương ngược kim đồng hồ trên màn hình)
  const p = (a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
};
const lab = (c, r, a, s) => text(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)), s, { it: false, size: 15, fill: '#c0392b' });

// ---------------- HÌNH ----------------
const H = {};
{ // hai con tàu rời cảng
  const O = [40, 230], A = [O[0] + 330, O[1]], B = [O[0] + 220 * Math.cos(rad(60)), O[1] - 220 * Math.sin(rad(60))];
  let e = line(...O, ...A, { w: 2 }) + line(...O, ...B, { w: 2 }) + line(...A, ...B, { dash: true, color: '#1f5fa8' }) + arc(O, 40, 0, 60) + lab(O, 58, 30, '60°');
  H['tb-cau-18'] = draw({ pts: { O, A, B }, dots: ['O', 'A', 'B'], labels: { O: [-12, 10], A: [12, 10], B: [-4, -15] }, extra: e });
}
H['tb-cau-14'] = draw({ pts: { A: [30, 30], B: [230, 30], C: [230, 230], D: [30, 230], O: [130, 130] },
  segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', { dash: true }], ['B', 'D', { dash: true }]], dots: ['O'],
  labels: { A: [-13, -10], B: [13, -10], C: [13, 12], D: [-13, 12], O: [0, 17] } });
{ // đo khoảng cách hai điểm bên kia hồ
  const C = [210, 260], A = [C[0] + 165 * Math.cos(rad(125)), C[1] - 165 * Math.sin(rad(125))], B = [C[0] + 206 * Math.cos(rad(55)), C[1] - 206 * Math.sin(rad(55))];
  let e = `<ellipse cx="${(A[0] + B[0]) / 2}" cy="${(A[1] + B[1]) / 2 + 40}" rx="120" ry="45" fill="#dceefb" stroke="#7fb2d9"/>`;
  e += text((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 40, 'Hồ', { it: false, size: 16, fill: '#3b6e99' });
  e += line(...C, ...A, { w: 2 }) + line(...C, ...B, { w: 2 }) + line(...A, ...B, { dash: true, color: '#1f5fa8' }) + arc(C, 34, 55, 125) + lab(C, 50, 90, '70°');
  e += text((A[0] + C[0]) / 2 - 26, (A[1] + C[1]) / 2, '120 m', { it: false, size: 15 }) + text((B[0] + C[0]) / 2 + 28, (B[1] + C[1]) / 2, '150 m', { it: false, size: 15 });
  const body = draw({ pts: { A, B, C }, dots: ['A', 'B', 'C'], labels: { A: [-12, -10], B: [12, -10], C: [0, 17] }, extra: '' });
  H['kha-cau-13'] = body.replace('fill="#fff"/>', `fill="#fff"/>${e}`);
}
{ // tháp và hai góc nâng
  const Hh = [330, 250], T = [330, 250 - 173], A = [330 - 100, 250], B = [330 - 300, 250];
  let e = line(B[0] - 15, 250, 360, 250, { w: 2 }) + line(...Hh, ...T, { w: 5, color: '#555' }) + line(...A, ...T, { dash: true, color: '#1f5fa8' }) + line(...B, ...T, { dash: true, color: '#1f5fa8' });
  e += arc(A, 30, 0, 60) + lab(A, 46, 25, '60°') + arc(B, 46, 0, 30) + lab(B, 64, 12, '30°');
  e += text((A[0] + B[0]) / 2, 268, '20 m', { it: false, size: 15 }) + `<polyline points="${Hh[0] - 12},250 ${Hh[0] - 12},238 ${Hh[0]},238" fill="none" stroke="#000"/>`;
  H['kha-cau-18'] = draw({ pts: { A, B, H: Hh, T }, dots: ['A', 'B'], labels: { A: [0, 18], B: [0, 18], H: [12, 14], T: [14, -6] }, extra: e });
}
{ // đảo C nhìn từ hai điểm A, B trên bờ
  const A = [60, 240], B = [330, 240];
  const AC = 270 * Math.sin(rad(60)) / Math.sin(rad(50)), C = [A[0] + AC * Math.cos(rad(70)), A[1] - AC * Math.sin(rad(70))];
  let e = `<rect x="20" y="240" width="350" height="34" fill="#f3e3b3"/>` + `<rect x="20" y="-100" width="350" height="340" fill="#dceefb"/>`;
  e += line(20, 240, 370, 240, { w: 2 }) + line(...A, ...C, { dash: true, color: '#1f5fa8' }) + line(...B, ...C, { dash: true, color: '#1f5fa8' }) + line(...A, ...B, { w: 2 });
  e += arc(A, 36, 0, 70) + lab(A, 54, 35, '70°') + arc(B, 36, 120, 180) + lab(B, 54, 150, '60°');
  e += `<ellipse cx="${C[0]}" cy="${C[1] + 4}" rx="26" ry="10" fill="#9ccc65" stroke="#5a8f2e"/>` + text((A[0] + B[0]) / 2, 256, '100 m', { it: false, size: 15 });
  const body = draw({ pts: { A, B, C }, dots: ['A', 'B', 'C'], labels: { A: [-12, 12], B: [12, 12], C: [0, -16] }, extra: '' , pad: 40 });
  H['gioi-cau-04'] = body.replace('fill="#fff"/>', `fill="#fff"/>${e}`);
}
{ // tàu C và hai trạm A, B
  const A = [50, 250], B = [370, 250];
  const AC = 320 * Math.sin(rad(45)) / Math.sin(rad(60)), C = [A[0] + AC * Math.cos(rad(75)), A[1] - AC * Math.sin(rad(75))];
  let e = `<rect x="15" y="-60" width="390" height="310" fill="#dceefb"/><rect x="15" y="250" width="390" height="30" fill="#f3e3b3"/>`;
  e += line(15, 250, 405, 250, { w: 2 }) + line(...A, ...C, { dash: true, color: '#1f5fa8' }) + line(...B, ...C, { dash: true, color: '#1f5fa8' });
  e += arc(A, 34, 0, 75) + lab(A, 52, 37, '75°') + arc(B, 34, 135, 180) + lab(B, 54, 157, '45°') + text((A[0] + B[0]) / 2, 266, '5 km', { it: false, size: 15 });
  e += `<path d="M ${C[0] - 16} ${C[1] + 2} L ${C[0] + 16} ${C[1] + 2} L ${C[0] + 10} ${C[1] + 10} L ${C[0] - 10} ${C[1] + 10} Z" fill="#7f8c8d"/>`;
  const body = draw({ pts: { A, B, C }, dots: ['A', 'B', 'C'], labels: { A: [-12, 12], B: [12, 12], C: [0, -16] }, extra: '', pad: 40 });
  H['gioi-cau-13'] = body.replace('fill="#fff"/>', `fill="#fff"/>${e}`);
}
{ // đỉnh núi
  const Hh = [380, 250], hgt = 200, A = [380 - hgt / Math.tan(rad(35)), 250], T = [380, 250 - hgt], B = [T[0] - hgt / Math.tan(rad(50)), 250];
  let e = `<path d="M ${T[0] - 130} 250 L ${T[0]} ${T[1]} L ${T[0] + 40} 250 Z" fill="#d7ccc8" stroke="#8d6e63"/>`;
  e += line(20, 250, 430, 250, { w: 2 }) + line(...A, ...T, { dash: true, color: '#1f5fa8' }) + line(...B, ...T, { dash: true, color: '#1f5fa8' }) + line(...T, ...Hh, { dash: '4 4' });
  e += arc(A, 44, 0, 35) + lab(A, 62, 15, '35°') + arc(B, 34, 0, 50) + lab(B, 52, 25, '50°') + text((A[0] + B[0]) / 2, 268, '200 m', { it: false, size: 15 });
  H['gioi-cau-18'] = draw({ pts: { A, B, T, H: Hh, R: [430, 250] }, hide: ['R'], dots: ['A', 'B', 'T'], labels: { A: [0, 18], B: [0, 18], T: [12, -10], H: [12, 14] }, extra: e });
}
H['gioi-cau-20'] = graph({ xr: [-0.6, 5.4], yr: [-2.6, 3.8], sx: 62, sy: 46,
  fns: [], hl: [], dots: [[1, 2], [4, 3]], guides: [[1, 2], [4, 3]],
  xt: [{ v: 1, t: '1' }, { v: 4, t: '4' }], yt: [{ v: 2, t: '2' }, { v: 3, t: '3' }],
  texts: [[1, 2.35, 'A', {}], [4, 3.35, 'B', {}], [4.6, -0.45, 'sông', { it: false, size: 15, fill: '#1f5fa8' }]] })
  .replace('fill="#fff"/>', `fill="#fff"/><rect x="0" y="${26 + 3.8 * 46 - 7}" width="${6 * 62 + 52}" height="14" fill="#cfe8fb"/>`);

// =====================================================================
// MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(mc(R`Câu nào sau đây là một mệnh đề?`,
  'Hà Nội là thủ đô của Việt Nam.', ['Bạn có khỏe không?', 'Hôm nay trời đẹp quá!', R`$x+2>5$.`], 1,
  R`Mệnh đề là câu khẳng định có tính đúng hoặc sai xác định. "Hà Nội là thủ đô của Việt Nam" là mệnh đề đúng. Câu hỏi và câu cảm thán không phải mệnh đề; $x+2>5$ là mệnh đề chứa biến (chưa xác định đúng sai khi chưa biết $x$).`));
T1.push(mc(R`Cho hai tập hợp $A=[-2;3)$ và $B=(1;5]$. Tập hợp $A\cap B$ là`,
  '$(1;3)$', ['$[-2;5]$', '$[-2;1]$', '$[3;5]$'], 0,
  R`$A\cap B$ gồm các số thuộc cả hai tập: $x\ge-2$, $x<3$, $x>1$, $x\le5$, tức $1<x<3$. Vậy $A\cap B=(1;3)$. Phương án $[-2;5]$ là $A\cup B$.`));
T1.push(mc(R`Giá trị của $\sin150^\circ$ bằng`,
  R`$\dfrac12$`, [R`$-\dfrac12$`, R`$\dfrac{\sqrt3}{2}$`, R`$-\dfrac{\sqrt3}{2}$`], 3,
  R`Hai góc bù nhau có sin bằng nhau: $\sin150^\circ=\sin(180^\circ-30^\circ)=\sin30^\circ=\dfrac12$. Phương án $-\dfrac{\sqrt3}{2}$ là $\cos150^\circ$.`));
T1.push(mc(R`Tam giác $ABC$ có $AC=3$, $AB=5$ và $\widehat{A}=60^\circ$. Độ dài cạnh $BC$ bằng`,
  R`$\sqrt{19}$`, ['$7$', R`$\sqrt{34}$`, '$4$'], 2,
  R`Theo định lí côsin: $BC^2=AB^2+AC^2-2\cdot AB\cdot AC\cos A=25+9-2\cdot5\cdot3\cdot\dfrac12=19$, nên $BC=\sqrt{19}$. Phương án $\sqrt{34}$ là quên trừ $2bc\cos A$; phương án $7$ là dùng nhầm dấu cộng ($\sqrt{34+15}$).`));
T1.push(mc(R`Tam giác $ABC$ có $AB=6$, $AC=8$ và $\widehat{A}=30^\circ$. Diện tích tam giác $ABC$ bằng`,
  '$12$', ['$24$', R`$12\sqrt3$`, '$48$'], 0,
  R`$S=\dfrac12\cdot AB\cdot AC\cdot\sin A=\dfrac12\cdot6\cdot8\cdot\dfrac12=12$. Phương án $24$ là quên hệ số $\dfrac12$; phương án $12\sqrt3$ là dùng nhầm $\cos30^\circ$.`,
  { verify: '0.5*6*8*Math.round(Math.sin(Math.PI/6)*1e12)/1e12' }));
T1.push(mc(R`Cho hình bình hành $ABCD$. Vectơ $\overrightarrow{AB}+\overrightarrow{AD}$ bằng`,
  R`$\overrightarrow{AC}$`, [R`$\overrightarrow{BD}$`, R`$\overrightarrow{DB}$`, R`$\overrightarrow{CA}$`], 1,
  R`Theo quy tắc hình bình hành: $\overrightarrow{AB}+\overrightarrow{AD}=\overrightarrow{AC}$. Phương án $\overrightarrow{DB}$ là $\overrightarrow{AB}-\overrightarrow{AD}$.`));
T1.push(mc(R`Cho tam giác $ABC$ có trọng tâm $G$. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}=\vec0$`, [R`$\overrightarrow{GA}+\overrightarrow{GB}=\overrightarrow{GC}$`, R`$\overrightarrow{AG}=\dfrac23\overrightarrow{AB}$`, R`$\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}=3\overrightarrow{AG}$`], 3,
  R`Tính chất trọng tâm: $\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}=\vec0$. Phương án $\overrightarrow{GA}+\overrightarrow{GB}=\overrightarrow{GC}$ sai dấu (đúng phải là $\overrightarrow{GA}+\overrightarrow{GB}=\overrightarrow{CG}$).`));
T1.push(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho $\vec a=(1;-2)$ và $\vec b=(3;4)$. Tọa độ của vectơ $\vec a+2\vec b$ là`,
  '$(7;6)$', ['$(4;2)$', '$(5;10)$', '$(-5;-10)$'], 2,
  R`$2\vec b=(6;8)$, $\vec a+2\vec b=(1+6;-2+8)=(7;6)$. Phương án $(4;2)$ là $\vec a+\vec b$; $(-5;-10)$ là $\vec a-2\vec b$.`));
T1.push(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho $\vec u=(2;-1)$ và $\vec v=(3;4)$. Tích vô hướng $\vec u\cdot\vec v$ bằng`,
  '$2$', ['$10$', '$-2$', '$5$'], 1,
  R`$\vec u\cdot\vec v=2\cdot3+(-1)\cdot4=6-4=2$. Phương án $10$ là bỏ dấu trừ ($6+4$).`,
  { verify: '2*3+(-1)*4' }));
T1.push(mc(R`Cho tam giác $ABC$ đều có cạnh bằng $2$. Độ dài của vectơ $\overrightarrow{AB}+\overrightarrow{AC}$ bằng`,
  R`$2\sqrt3$`, ['$4$', '$2$', R`$\sqrt3$`], 0,
  R`Gọi $M$ là trung điểm $BC$: $\overrightarrow{AB}+\overrightarrow{AC}=2\overrightarrow{AM}$. Trung tuyến của tam giác đều cạnh $2$ là $AM=\dfrac{2\sqrt3}{2}=\sqrt3$, nên $\left|\overrightarrow{AB}+\overrightarrow{AC}\right|=2\sqrt3$. Phương án $4$ là cộng độ dài $AB+AC$; phương án $\sqrt3$ là quên hệ số $2$.`));
T1.push(mc(R`Số cuốn sách mỗi bạn trong một tổ đã đọc trong tháng là: $5;\ 7;\ 8;\ 9;\ 11$. Số trung bình của mẫu số liệu là`,
  '$8$', ['$9$', '$7$', R`$8{,}5$`], 3,
  R`$\bar x=\dfrac{5+7+8+9+11}{5}=\dfrac{40}{5}=8$.`,
  { verify: `${RAW}([5,7,8,9,11]).m` }));
T1.push(mc(R`Thời gian (phút) chạy hết một vòng sân của $6$ học sinh là: $3;\ 4;\ 6;\ 9;\ 12;\ 14$. Trung vị của mẫu số liệu là`,
  R`$7{,}5$`, ['$8$', '$6$', '$9$'], 2,
  R`Mẫu đã sắp xếp, có $6$ giá trị (số chẵn) nên trung vị là trung bình cộng của hai giá trị chính giữa: $M_e=\dfrac{6+9}{2}=7{,}5$. Phương án $8$ là số trung bình $\dfrac{48}{6}$, không phải trung vị.`,
  { verify: `${RAW}([3,4,6,9,12,14]).me` }));

T1.push(tf(R`Cho tam giác $ABC$ có $AC=3$, $AB=8$ và $\widehat{A}=60^\circ$.`,
  [R`$BC=7$.`, R`Diện tích tam giác $ABC$ bằng $6\sqrt3$.`, R`Bán kính đường tròn ngoại tiếp tam giác $ABC$ bằng $\dfrac72$.`, R`Bán kính đường tròn nội tiếp tam giác $ABC$ bằng $\dfrac{2\sqrt3}{3}$.`],
  [true, true, false, true],
  R`a) Đúng: $BC^2=64+9-2\cdot8\cdot3\cdot\dfrac12=49$. b) Đúng: $S=\dfrac12\cdot8\cdot3\cdot\sin60^\circ=6\sqrt3$. c) Sai: $R=\dfrac{BC}{2\sin A}=\dfrac{7}{\sqrt3}=\dfrac{7\sqrt3}{3}$. d) Đúng: nửa chu vi $p=\dfrac{7+3+8}{2}=9$, $r=\dfrac Sp=\dfrac{6\sqrt3}{9}=\dfrac{2\sqrt3}{3}$.`,
  { verify: '(()=>{const b=3,c=8,A=Math.PI/3,a=Math.sqrt(b*b+c*c-2*b*c*Math.cos(A)),S=0.5*b*c*Math.sin(A),n=(x,y)=>Math.abs(x-y)<1e-9;return [n(a,7), n(S,6*Math.sqrt(3)), n(a/(2*Math.sin(A)),3.5), n(S/((a+b+c)/2),2*Math.sqrt(3)/3)]})()' }));
T1.push(tf(R`Cho hình vuông $ABCD$ tâm $O$, cạnh bằng $2$ (hình bên).`,
  [R`$\overrightarrow{AB}=\overrightarrow{DC}$.`, R`$\left|\overrightarrow{AB}+\overrightarrow{AD}\right|=2\sqrt2$.`, R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=4$.`, R`$\overrightarrow{OA}\cdot\overrightarrow{OB}=2$.`],
  [true, true, true, false],
  R`a) Đúng: $ABCD$ là hình bình hành nên $\overrightarrow{AB}=\overrightarrow{DC}$. b) Đúng: $\overrightarrow{AB}+\overrightarrow{AD}=\overrightarrow{AC}$, $AC=2\sqrt2$. c) Đúng: $\overrightarrow{AB}\cdot\overrightarrow{AC}=AB\cdot AC\cdot\cos45^\circ=2\cdot2\sqrt2\cdot\dfrac{\sqrt2}{2}=4$. d) Sai: hai đường chéo hình vuông vuông góc nên $\overrightarrow{OA}\cdot\overrightarrow{OB}=0$.`,
  { verify: `(()=>{${V}const A=[0,2],B=[2,2],C=[2,0],D=[0,0],O=[1,1];return [eq(sub(B,A),sub(C,D)), near(len(add(sub(B,A),sub(D,A))),2*Math.SQRT2), near(dot(sub(B,A),sub(C,A)),4), near(dot(sub(A,O),sub(B,O)),2)]})()`, ...img('tb', 14) }));
T1.push(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(1;2)$, $B(3;-2)$, $C(-1;0)$.`,
  [R`$\overrightarrow{AB}=(2;-4)$.`, R`Trung điểm của đoạn $BC$ là $I(1;-1)$.`, R`Trọng tâm của tam giác $ABC$ là $G(3;0)$.`, R`Tứ giác $ABCD$ là hình bình hành khi $D(-3;4)$.`],
  [true, true, false, true],
  R`a) Đúng: $\overrightarrow{AB}=(3-1;-2-2)=(2;-4)$. b) Đúng: $I\left(\dfrac{3-1}{2};\dfrac{-2+0}{2}\right)=(1;-1)$. c) Sai: $G\left(\dfrac{1+3-1}{3};\dfrac{2-2+0}{3}\right)=(1;0)$; số $3$ là tổng hoành độ khi quên chia $3$. d) Đúng: $ABCD$ là hình bình hành $\Leftrightarrow\overrightarrow{AD}=\overrightarrow{BC}=(-4;2)\Leftrightarrow D(-3;4)$.`,
  { verify: `(()=>{${V}const A=[1,2],B=[3,-2],C=[-1,0];return [eq(sub(B,A),[2,-4]), eq(mul(0.5,add(B,C)),[1,-1]), eq(mul(1/3,add(add(A,B),C)),[3,0]), eq(sub([-3,4],A),sub(C,B))]})()` }));
T1.push(tf(R`Điểm kiểm tra môn Toán của $8$ bạn trong một nhóm là: $4;\ 6;\ 7;\ 7;\ 8;\ 9;\ 10;\ 13$ (thang điểm $15$).`,
  [R`Mốt của mẫu số liệu là $8$.`, R`Trung vị của mẫu số liệu là $7{,}5$.`, R`Khoảng tứ phân vị của mẫu số liệu là $3$.`, R`Phương sai của mẫu số liệu là $6{,}5$.`],
  [false, true, true, true],
  R`a) Sai: giá trị $7$ xuất hiện nhiều nhất ($2$ lần) nên mốt là $7$. b) Đúng: $n=8$, $M_e=\dfrac{7+8}{2}=7{,}5$. c) Đúng: nửa dưới $4;6;7;7$ có $Q_1=\dfrac{6+7}{2}=6{,}5$; nửa trên $8;9;10;13$ có $Q_3=\dfrac{9+10}{2}=9{,}5$; $\Delta_Q=3$. d) Đúng: $\bar x=\dfrac{64}{8}=8$; $s^2=\dfrac{16+4+1+1+0+1+4+25}{8}=\dfrac{52}{8}=6{,}5$.`,
  { verify: `(()=>{const r=${RAW}([4,6,7,7,8,9,10,13]);return [false, r.me===7.5, r.q3-r.q1===3, Math.abs(r.v-6.5)<1e-9]})()` }));

T1.push(sa(R`Cho $A=\{x\in\mathbb{N}\mid x<6\}$ và $B=\{2;4;6;8\}$. Tập hợp $A\cup B$ có bao nhiêu phần tử?`, ['8'],
  R`$A=\{0;1;2;3;4;5\}$. $A\cup B=\{0;1;2;3;4;5;6;8\}$ có $8$ phần tử (các phần tử chung $2$, $4$ chỉ tính một lần).`,
  { verify: 'new Set([0,1,2,3,4,5,2,4,6,8]).size' }));
T1.push(sa(R`Hai tàu thủy cùng xuất phát từ một cảng $O$, đi thẳng theo hai hướng tạo với nhau góc $60^\circ$ (hình bên). Tàu thứ nhất chạy với tốc độ $30$ km/h, tàu thứ hai chạy với tốc độ $40$ km/h. Sau $1$ giờ, khoảng cách giữa hai tàu là bao nhiêu ki-lô-mét (làm tròn đến hàng phần trăm)?`, ['36,06', '36.06'],
  R`Sau $1$ giờ, $OA=30$ km, $OB=40$ km, $\widehat{AOB}=60^\circ$. Theo định lí côsin: $AB^2=30^2+40^2-2\cdot30\cdot40\cdot\cos60^\circ=900+1600-1200=1300$, $AB=\sqrt{1300}\approx36{,}06$ (km).`,
  { verify: r2('Math.sqrt(900+1600-2*30*40*Math.cos(Math.PI/3))'), ...img('tb', 18) }));
T1.push(sa(R`Hai lực $\vec F_1$, $\vec F_2$ cùng tác dụng vào một vật, có phương vuông góc với nhau và có độ lớn lần lượt là $30$ N và $40$ N. Độ lớn của hợp lực $\vec F_1+\vec F_2$ bằng bao nhiêu niutơn?`, ['50'],
  R`Hợp lực là đường chéo của hình chữ nhật dựng trên hai lực: $\left|\vec F_1+\vec F_2\right|=\sqrt{30^2+40^2}=50$ (N).`,
  { verify: 'Math.hypot(30,40)' }));
T1.push(sa(R`Trong mặt phẳng tọa độ $Oxy$, cho hai điểm $A(1;3)$ và $B(4;-1)$. Tính độ dài đoạn thẳng $AB$.`, ['5'],
  R`$\overrightarrow{AB}=(3;-4)$, $AB=\sqrt{3^2+(-4)^2}=5$.`,
  { verify: 'Math.hypot(4-1,-1-3)' }));
T1.push(sa(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=3$, $AC=4$. Tính tích vô hướng $\overrightarrow{BA}\cdot\overrightarrow{BC}$.`, ['9'],
  R`$BC=5$, $\cos B=\dfrac{AB}{BC}=\dfrac35$. $\overrightarrow{BA}\cdot\overrightarrow{BC}=BA\cdot BC\cdot\cos B=3\cdot5\cdot\dfrac35=9$. (Hoặc: hình chiếu của $\overrightarrow{BC}$ lên $BA$ là $\overrightarrow{BA}$, nên tích bằng $BA^2=9$.)`,
  { verify: `(()=>{${V}const A=[0,0],B=[3,0],C=[0,4];return dot(sub(A,B),sub(C,B))})()` }));
T1.push(sa(R`Số giờ tự học trong một ngày của $5$ bạn là: $2;\ 4;\ 6;\ 8;\ 10$. Tính phương sai của mẫu số liệu.`, ['8'],
  R`$\bar x=\dfrac{30}{5}=6$. $s^2=\dfrac{(2-6)^2+(4-6)^2+0+(8-6)^2+(10-6)^2}{5}=\dfrac{16+4+0+4+16}{5}=8$.`,
  { verify: `${RAW}([2,4,6,8,10]).v` }));

// =====================================================================
// MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(mc(R`Mệnh đề phủ định của mệnh đề "$\forall x\in\mathbb{R},\ x^2-x+1>0$" là`,
  R`"$\exists x\in\mathbb{R},\ x^2-x+1\le0$"`, [R`"$\forall x\in\mathbb{R},\ x^2-x+1\le0$"`, R`"$\exists x\in\mathbb{R},\ x^2-x+1<0$"`, R`"$\exists x\in\mathbb{R},\ x^2-x+1>0$"`], 2,
  R`Phủ định của "$\forall x\in X,\ P(x)$" là "$\exists x\in X,\ \overline{P(x)}$"; phủ định của "$>0$" là "$\le0$". Phương án dùng "$<0$" bỏ sót trường hợp bằng $0$; phương án giữ "$\forall$" là không đổi lượng từ.`));
T2.push(mc(R`Cho $A=[-3;4)$ và $B=(2;7]$. Tập hợp $A\setminus B$ là`,
  '$[-3;2]$', ['$[-3;2)$', '$(4;7]$', '$[4;7]$'], 0,
  R`$A\setminus B$ gồm các phần tử thuộc $A$ nhưng không thuộc $B$: $-3\le x<4$ và ($x\le2$ hoặc $x>7$), tức $-3\le x\le2$. Vậy $A\setminus B=[-3;2]$ ($x=2$ thuộc $A$, không thuộc $B$ vì $B$ mở tại $2$). Phương án $[-3;2)$ là bỏ sót $x=2$; phương án $[4;7]$ là $B\setminus A$.`));
T2.push(mc(R`Cho góc $\alpha$ với $90^\circ<\alpha<180^\circ$ và $\cos\alpha=-\dfrac13$. Giá trị của $\tan\alpha$ bằng`,
  R`$-2\sqrt2$`, [R`$2\sqrt2$`, R`$-\dfrac{\sqrt2}{4}$`, R`$\dfrac{\sqrt2}{4}$`], 3,
  R`$\sin^2\alpha=1-\dfrac19=\dfrac89$, mà $\sin\alpha>0$ (góc tù) nên $\sin\alpha=\dfrac{2\sqrt2}{3}$. $\tan\alpha=\dfrac{\sin\alpha}{\cos\alpha}=-2\sqrt2$. Phương án $2\sqrt2$ quên dấu của $\cos\alpha$; phương án $-\dfrac{\sqrt2}{4}$ là $\cot\alpha$.`));
T2.push(mc(R`Tam giác $ABC$ có $\widehat{A}=45^\circ$, $\widehat{B}=60^\circ$ và $BC=6$. Độ dài cạnh $AC$ bằng`,
  R`$3\sqrt6$`, [R`$2\sqrt6$`, R`$3\sqrt2$`, R`$6\sqrt3$`], 1,
  R`Theo định lí sin: $\dfrac{AC}{\sin B}=\dfrac{BC}{\sin A}\Rightarrow AC=\dfrac{6\cdot\frac{\sqrt3}{2}}{\frac{\sqrt2}{2}}=\dfrac{6\sqrt3}{\sqrt2}=3\sqrt6$. Phương án $2\sqrt6$ là đảo ngược tỉ số ($\dfrac{6\sin A}{\sin B}$).`));
T2.push(mc(R`Một mảnh đất hình tam giác có ba cạnh dài $5$ m, $6$ m, $7$ m. Diện tích mảnh đất bằng`,
  R`$6\sqrt6$ m²`, [R`$12\sqrt6$ m²`, R`$3\sqrt6$ m²`, '$21$ m²'], 0,
  R`Nửa chu vi $p=\dfrac{5+6+7}{2}=9$. Theo công thức Heron: $S=\sqrt{9(9-5)(9-6)(9-7)}=\sqrt{216}=6\sqrt6$ (m²). Các phương án $12\sqrt6$ và $3\sqrt6$ là nhân đôi hoặc chia đôi kết quả do nhầm hệ số; không có công thức nào cho diện tích bằng $21$.`));
T2.push(mc(R`Cho tam giác $ABC$ có $M$ là trung điểm của $BC$. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{AM}=\dfrac12\overrightarrow{AB}+\dfrac12\overrightarrow{AC}$`, [R`$\overrightarrow{AM}=\dfrac12\overrightarrow{AB}-\dfrac12\overrightarrow{AC}$`, R`$\overrightarrow{AM}=\overrightarrow{AB}+\overrightarrow{AC}$`, R`$\overrightarrow{AM}=\dfrac12\left(\overrightarrow{AB}+\overrightarrow{BC}\right)$`], 3,
  R`Vì $M$ là trung điểm $BC$: $\overrightarrow{AB}+\overrightarrow{AC}=2\overrightarrow{AM}$, tức $\overrightarrow{AM}=\dfrac12\overrightarrow{AB}+\dfrac12\overrightarrow{AC}$. Phương án $\dfrac12\left(\overrightarrow{AB}+\overrightarrow{BC}\right)=\dfrac12\overrightarrow{AC}$ không phải $\overrightarrow{AM}$.`));
T2.push(mc(R`Cho tam giác $ABC$ đều cạnh $a$. Độ dài của vectơ $\overrightarrow{AB}-\overrightarrow{AC}$ bằng`,
  '$a$', [R`$a\sqrt3$`, '$2a$', '$0$'], 1,
  R`$\overrightarrow{AB}-\overrightarrow{AC}=\overrightarrow{CB}$ nên độ dài bằng $CB=a$. Phương án $a\sqrt3$ là độ dài $\left|\overrightarrow{AB}+\overrightarrow{AC}\right|$.`));
T2.push(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(1;2)$, $B(3;4)$, $C(m;-1)$. Giá trị của $m$ để ba điểm $A$, $B$, $C$ thẳng hàng là`,
  '$-2$', ['$2$', '$-4$', '$4$'], 2,
  R`$\overrightarrow{AB}=(2;2)$, $\overrightarrow{AC}=(m-1;-3)$. Ba điểm thẳng hàng $\Leftrightarrow$ hai vectơ cùng phương $\Leftrightarrow\dfrac{m-1}{2}=\dfrac{-3}{2}\Leftrightarrow m=-2$. Phương án $4$ là sai dấu ($m-1=3$).`,
  { verify: '(()=>{for(let m=-20;m<=20;m++){if(2*(-1-2)-2*(m-1)===0)return m}})()' }));
T2.push(mc(R`Trong mặt phẳng tọa độ $Oxy$, góc giữa hai vectơ $\vec u=(1;2)$ và $\vec v=(3;1)$ bằng`,
  R`$45^\circ$`, [R`$60^\circ$`, R`$135^\circ$`, R`$30^\circ$`], 0,
  R`$\cos(\vec u,\vec v)=\dfrac{1\cdot3+2\cdot1}{\sqrt5\cdot\sqrt{10}}=\dfrac{5}{5\sqrt2}=\dfrac{\sqrt2}{2}$, nên góc bằng $45^\circ$. Phương án $135^\circ$ ứng với $\cos=-\dfrac{\sqrt2}{2}$ (sai dấu).`));
T2.push(mc(R`Cho tam giác $ABC$ có trọng tâm $G$ và $M$ là điểm bất kì. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{MG}$`, [R`$\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=\overrightarrow{MG}$`, R`$\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{GM}$`, R`$\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=\vec0$`], 2,
  R`$\overrightarrow{MA}+\overrightarrow{MB}+\overrightarrow{MC}=3\overrightarrow{MG}+\left(\overrightarrow{GA}+\overrightarrow{GB}+\overrightarrow{GC}\right)=3\overrightarrow{MG}$. Phương án $3\overrightarrow{GM}$ ngược hướng; phương án $\vec0$ chỉ đúng khi $M\equiv G$.`));
T2.push(mc(R`Cho số gần đúng $a=2{,}71828$ với độ chính xác $d=0{,}01$. Số quy tròn của $a$ là`,
  R`$2{,}7$`, [R`$2{,}72$`, R`$2{,}718$`, '$3$'], 3,
  R`Quy tắc: quy tròn $a$ đến hàng thấp nhất mà $d$ nhỏ hơn một đơn vị của hàng đó. Hàng phần trăm có đơn vị $0{,}01$, không lớn hơn $d$; hàng phần mười có đơn vị $0{,}1>d$. Vậy quy tròn đến hàng phần mười: $a\approx2{,}7$. Phương án $2{,}72$ là quy tròn đến chính hàng của độ chính xác.`,
  { verify: '(()=>{const d=0.01;let u=1e-6;while(!(d<u))u*=10;return Math.round(2.71828/u)*u})()' }));
T2.push(mc(R`Điểm thi học kì của $10$ học sinh là: $12;\ 15;\ 17;\ 18;\ 20;\ 21;\ 23;\ 25;\ 28;\ 30$ (thang điểm $30$). Khoảng tứ phân vị của mẫu số liệu là`,
  '$8$', ['$18$', '$4$', '$9$'], 1,
  R`$n=10$. Nửa dưới $12;15;17;18;20$ có $Q_1=17$; nửa trên $21;23;25;28;30$ có $Q_3=25$. $\Delta_Q=25-17=8$. Phương án $18$ là khoảng biến thiên $30-12$.`,
  { verify: `(()=>{const r=${RAW}([12,15,17,18,20,21,23,25,28,30]);return r.q3-r.q1})()` }));

T2.push(tf(R`Để đo khoảng cách giữa hai điểm $A$, $B$ ở hai bên bờ một hồ nước, người ta chọn điểm $C$ trên bờ và đo được $CA=120$ m, $CB=150$ m, $\widehat{ACB}=70^\circ$ (hình bên).`,
  [R`$AB^2=CA^2+CB^2-2\cdot CA\cdot CB\cdot\cos70^\circ$.`, R`$AB\approx156{,}8$ m (làm tròn đến hàng phần chục).`, R`Diện tích tam giác $ABC$ xấp xỉ $8457$ m² (làm tròn đến hàng đơn vị).`, R`$\widehat{CAB}\approx46^\circ$ (làm tròn đến hàng đơn vị).`],
  [true, true, true, false],
  R`a) Đúng: định lí côsin trong tam giác $ABC$. b) Đúng: $AB^2=14400+22500-36000\cos70^\circ\approx24587{,}3$, $AB\approx156{,}8$ m. c) Đúng: $S=\dfrac12\cdot120\cdot150\cdot\sin70^\circ\approx8457$ m². d) Sai: $\cos\widehat{CAB}=\dfrac{AB^2+CA^2-CB^2}{2\cdot AB\cdot CA}\approx\dfrac{16487{,}3}{37632}\approx0{,}438$, nên $\widehat{CAB}\approx64^\circ$.`,
  { verify: '(()=>{const C=70*Math.PI/180,a=150,b=120,c=Math.sqrt(a*a+b*b-2*a*b*Math.cos(C)),S=0.5*a*b*Math.sin(C),A=Math.acos((c*c+b*b-a*a)/(2*c*b))*180/Math.PI;return [true, Math.round(c*10)/10===156.8, Math.round(S)===8457, Math.round(A)===46]})()', ...img('kha', 13) }));
T2.push(tf(R`Cho tam giác $ABC$ và điểm $M$ thuộc cạnh $BC$ sao cho $BM=2MC$.`,
  [R`$\overrightarrow{BM}=\dfrac23\overrightarrow{BC}$.`, R`$\overrightarrow{AM}=\dfrac13\overrightarrow{AB}+\dfrac23\overrightarrow{AC}$.`, R`Nếu tam giác $ABC$ đều cạnh $3$ thì $\overrightarrow{AM}\cdot\overrightarrow{BC}=3$.`, R`Nếu tam giác $ABC$ đều cạnh $3$ thì $AM=\sqrt7$.`],
  [true, true, false, true],
  R`a) Đúng: $M$ thuộc đoạn $BC$, $BM=\dfrac23BC$ và cùng hướng. b) Đúng: $\overrightarrow{AM}=\overrightarrow{AB}+\dfrac23\overrightarrow{BC}=\overrightarrow{AB}+\dfrac23(\overrightarrow{AC}-\overrightarrow{AB})=\dfrac13\overrightarrow{AB}+\dfrac23\overrightarrow{AC}$. c) Sai: với $\overrightarrow{AB}\cdot\overrightarrow{AC}=\dfrac92$: $\overrightarrow{AM}\cdot\overrightarrow{BC}=\left(\dfrac13\overrightarrow{AB}+\dfrac23\overrightarrow{AC}\right)\cdot(\overrightarrow{AC}-\overrightarrow{AB})=\dfrac13\cdot\dfrac92+\dfrac23\cdot9-\dfrac13\cdot9-\dfrac23\cdot\dfrac92=\dfrac32$. d) Đúng: $AM^2=\dfrac19\cdot9+\dfrac49\cdot9+2\cdot\dfrac13\cdot\dfrac23\cdot\dfrac92=1+4+2=7$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[3,0],C=[1.5,1.5*Math.sqrt(3)],M=add(B,mul(2/3,sub(C,B)));return [eq(sub(M,B),mul(2/3,sub(C,B))), eq(M,add(mul(1/3,B),mul(2/3,C))), near(dot(M,sub(C,B)),3), near(len(M),Math.sqrt(7))]})()` }));
T2.push(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(1;2)$, $B(4;3)$, $C(2;-1)$.`,
  [R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=0$.`, R`Tam giác $ABC$ là tam giác đều.`, R`Diện tích tam giác $ABC$ bằng $5$.`, R`Tâm đường tròn ngoại tiếp tam giác $ABC$ là điểm $I(3;1)$.`],
  [true, false, true, true],
  R`$\overrightarrow{AB}=(3;1)$, $\overrightarrow{AC}=(1;-3)$. a) Đúng: $3-3=0$. b) Sai: $AB=AC=\sqrt{10}$ và $AB\perp AC$ nên tam giác vuông cân tại $A$, $BC=2\sqrt5\neq\sqrt{10}$. c) Đúng: $S=\dfrac12AB\cdot AC=\dfrac12\cdot10=5$. d) Đúng: tam giác vuông tại $A$ nên tâm đường tròn ngoại tiếp là trung điểm cạnh huyền $BC$: $I(3;1)$.`,
  { verify: `(()=>{${V}const A=[1,2],B=[4,3],C=[2,-1],I=[3,1];const ab=len(sub(B,A)),bc=len(sub(C,B)),ac=len(sub(C,A));return [dot(sub(B,A),sub(C,A))===0, near(ab,bc)&&near(bc,ac), near(Math.abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))/2,5), near(len(sub(A,I)),len(sub(B,I)))&&near(len(sub(B,I)),len(sub(C,I)))]})()` }));
T2.push(tf(R`Điểm kiểm tra $5$ bài môn Toán của hai bạn được ghi lại: An: $7;\ 8;\ 9;\ 8;\ 8$; Bình: $6;\ 9;\ 10;\ 7;\ 8$.`,
  [R`Điểm trung bình của hai bạn bằng nhau.`, R`Phương sai điểm của An bằng $0{,}4$.`, R`Độ lệch chuẩn điểm của Bình xấp xỉ $1{,}41$ (làm tròn đến hàng phần trăm).`, R`Bình có kết quả học tập đồng đều hơn An.`],
  [true, true, true, false],
  R`a) Đúng: cả hai đều có điểm trung bình $\dfrac{40}{5}=8$. b) Đúng: $s_A^2=\dfrac{1+0+1+0+0}{5}=0{,}4$. c) Đúng: $s_B^2=\dfrac{4+1+4+1+0}{5}=2$, $s_B=\sqrt2\approx1{,}41$. d) Sai: độ lệch chuẩn của An là $\sqrt{0{,}4}\approx0{,}63<1{,}41$ nên An học đồng đều hơn.`,
  { verify: `(()=>{const a=${RAW}([7,8,9,8,8]),b=${RAW}([6,9,10,7,8]);return [a.m===b.m, Math.abs(a.v-0.4)<1e-9, ${r2('b.s')}===1.41, b.s<a.s]})()` }));

T2.push(sa(R`Cho hai tập hợp $A=(m-1;m+4)$ và $B=[-2;3]$, với $m$ là tham số. Có bao nhiêu số nguyên $m$ để $A\cap B\neq\varnothing$?`, ['9'],
  R`$A\cap B=\varnothing\Leftrightarrow m-1\ge3$ hoặc $m+4\le-2\Leftrightarrow m\ge4$ hoặc $m\le-6$. Do đó $A\cap B\neq\varnothing\Leftrightarrow-6<m<4$. Các số nguyên: $m\in\{-5;-4;\dots;3\}$, có $9$ giá trị.`,
  { verify: '(()=>{let c=0;for(let m=-50;m<=50;m++){let hit=false;for(let k=0;k<=500;k++){const x=-2+k/100;if(m-1<x&&x<m+4)hit=true}if(hit)c++}return c})()' }));
T2.push(sa(R`Từ điểm $A$ trên mặt đất, một người nhìn đỉnh $T$ của một tháp với góc nâng $60^\circ$. Lùi ra xa thêm $20$ m đến điểm $B$ (với $B$, $A$ và chân tháp $H$ thẳng hàng), người đó nhìn đỉnh tháp với góc nâng $30^\circ$ (hình bên). Tính chiều cao $TH$ của tháp (đơn vị: mét, làm tròn đến hàng phần trăm).`, ['17,32', '17.32'],
  R`Trong tam giác $ABT$: $\widehat{TBA}=30^\circ$, $\widehat{TAB}=180^\circ-60^\circ=120^\circ$ nên $\widehat{ATB}=30^\circ$. Tam giác $ABT$ cân tại $A$: $AT=AB=20$ m. Trong tam giác vuông $AHT$: $TH=AT\sin60^\circ=20\cdot\dfrac{\sqrt3}{2}=10\sqrt3\approx17{,}32$ (m).`,
  { verify: r2('20/(1/Math.tan(Math.PI/6)-1/Math.tan(Math.PI/3))'), ...img('kha', 18) }));
T2.push(sa(R`Ba lực $\vec F_1$, $\vec F_2$, $\vec F_3$ cùng tác dụng vào một vật tại điểm $O$ và vật đứng yên. Biết $\vec F_1$, $\vec F_2$ đều có độ lớn $50$ N và góc giữa chúng bằng $60^\circ$. Tính độ lớn của lực $\vec F_3$ (đơn vị: niutơn, làm tròn đến hàng phần mười).`, ['86,6', '86.6'],
  R`Vật đứng yên nên $\vec F_3=-\left(\vec F_1+\vec F_2\right)$. $\left|\vec F_1+\vec F_2\right|^2=50^2+50^2+2\cdot50\cdot50\cos60^\circ=7500$, nên $\left|\vec F_3\right|=\sqrt{7500}=50\sqrt3\approx86{,}6$ (N).`,
  { verify: r1('Math.sqrt(2500+2500+2*2500*Math.cos(Math.PI/3))') }));
T2.push(sa(R`Trên mặt phẳng tọa độ (đơn vị trên các trục là ki-lô-mét), một ca nô khởi hành lúc $7$ giờ từ vị trí $A(1;2)$, chuyển động thẳng đều với vectơ vận tốc (tính theo giờ) $\vec v=(3;4)$. Ca nô đến vị trí $C(13;18)$ lúc mấy giờ?`, ['11'],
  R`Sau $t$ giờ ca nô ở vị trí $A+t\vec v=(1+3t;2+4t)$. Đến $C(13;18)$ khi $1+3t=13$ và $2+4t=18$, tức $t=4$ (giờ). Vậy ca nô đến $C$ lúc $7+4=11$ giờ.`,
  { verify: '(()=>{for(let t=0;t<=24;t+=0.5){if(1+3*t===13&&2+4*t===18)return 7+t}})()' }));
T2.push(sa(R`Cho tam giác $ABC$ có $AB=4$, $AC=6$ và $\widehat{BAC}=60^\circ$. Tính tích vô hướng $\overrightarrow{AB}\cdot\overrightarrow{BC}$.`, ['-4'],
  R`$\overrightarrow{AB}\cdot\overrightarrow{BC}=\overrightarrow{AB}\cdot\left(\overrightarrow{AC}-\overrightarrow{AB}\right)=\overrightarrow{AB}\cdot\overrightarrow{AC}-AB^2=4\cdot6\cdot\dfrac12-16=12-16=-4$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[4,0],C=[3,3*Math.sqrt(3)];return Math.round(dot(sub(B,A),sub(C,B))*1e9)/1e9})()` }));
T2.push(sa(R`Thời gian (phút) chờ thanh toán của $9$ khách hàng là: $3;\ 5;\ 6;\ 6;\ 7;\ 8;\ 9;\ 10;\ 25$. Một giá trị $x$ được coi là bất thường nếu $x>Q_3+1{,}5\Delta_Q$ hoặc $x<Q_1-1{,}5\Delta_Q$. Tính ngưỡng trên $Q_3+1{,}5\Delta_Q$.`, ['15,5', '15.5'],
  R`$n=9$, trung vị là giá trị thứ $5$: $M_e=7$. Nửa dưới $3;5;6;6$ có $Q_1=\dfrac{5+6}{2}=5{,}5$; nửa trên $8;9;10;25$ có $Q_3=\dfrac{9+10}{2}=9{,}5$. $\Delta_Q=4$. Ngưỡng trên: $9{,}5+1{,}5\cdot4=15{,}5$ (do đó $25$ là giá trị bất thường).`,
  { verify: `(()=>{const r=${RAW}([3,5,6,6,7,8,9,10,25]);return r.q3+1.5*(r.q3-r.q1)})()` }));

// =====================================================================
// MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(mc(R`Mệnh đề nào sau đây đúng?`,
  R`"$\forall n\in\mathbb{N},\ n^2+n$ chia hết cho $2$"`, [R`"$\exists x\in\mathbb{Q},\ x^2=2$"`, R`"$\forall x\in\mathbb{R},\ x^2>x$"`, R`"$\forall x\in\mathbb{R},\ x>-2\Rightarrow x^2>4$"`], 0,
  R`$n^2+n=n(n+1)$ là tích hai số tự nhiên liên tiếp nên luôn chia hết cho $2$: mệnh đề đúng. Các mệnh đề còn lại sai: $x^2=2\Leftrightarrow x=\pm\sqrt2\notin\mathbb{Q}$; với $x=\dfrac12$ thì $x^2<x$; với $x=0>-2$ thì $x^2=0<4$.`));
T3.push(mc(R`Cho $A=[m;m+2]$ và $B=[-1;2]$. Tập hợp tất cả các giá trị của $m$ để $A\subset B$ là`,
  '$[-1;0]$', ['$(-1;0)$', '$[-3;2]$', '$[-1;2]$'], 2,
  R`$A\subset B\Leftrightarrow\begin{cases}m\ge-1\\m+2\le2\end{cases}\Leftrightarrow-1\le m\le0$. Phương án $(-1;0)$ bỏ sót hai trường hợp dấu bằng (khi đó $A$ vẫn nằm trong $B$); phương án $[-3;2]$ là điều kiện để $A\cap B\neq\varnothing$.`));
T3.push(mc(R`Tam giác $ABC$ có $BC=4$, $CA=5$, $AB=6$. Bán kính đường tròn ngoại tiếp tam giác $ABC$ bằng`,
  R`$\dfrac{8\sqrt7}{7}$`, [R`$\dfrac{4\sqrt7}{7}$`, R`$\dfrac{16\sqrt7}{7}$`, R`$\sqrt7$`], 3,
  R`$p=\dfrac{15}{2}$, $S=\sqrt{\dfrac{15}{2}\cdot\dfrac72\cdot\dfrac52\cdot\dfrac32}=\dfrac{15\sqrt7}{4}$. $R=\dfrac{abc}{4S}=\dfrac{120}{15\sqrt7}=\dfrac{8}{\sqrt7}=\dfrac{8\sqrt7}{7}$. Phương án $\dfrac{16\sqrt7}{7}$ là dùng nhầm $R=\dfrac{abc}{2S}$; phương án $\dfrac{4\sqrt7}{7}$ là dùng nhầm $R=\dfrac{abc}{8S}$.`));
T3.push(mc(R`Hai người đứng tại hai vị trí $A$, $B$ trên bờ biển cách nhau $100$ m cùng nhìn một hòn đảo nhỏ $C$; đo được $\widehat{CAB}=70^\circ$ và $\widehat{CBA}=60^\circ$ (hình bên). Khoảng cách $AC$ xấp xỉ bằng`,
  R`$113{,}1$ m`, [R`$122{,}7$ m`, R`$88{,}5$ m`, R`$100{,}0$ m`], 1,
  R`$\widehat{ACB}=180^\circ-70^\circ-60^\circ=50^\circ$. Theo định lí sin: $AC=\dfrac{AB\sin B}{\sin C}=\dfrac{100\sin60^\circ}{\sin50^\circ}\approx113{,}1$ (m). Phương án $122{,}7$ m là độ dài $BC=\dfrac{100\sin70^\circ}{\sin50^\circ}$; phương án $88{,}5$ m là đảo ngược tỉ số $\dfrac{\sin50^\circ}{\sin60^\circ}$.`));
T3.push(mc(R`Tam giác $ABC$ có các cạnh thỏa mãn $b^2+c^2-a^2=\sqrt3\,bc$ (với $a=BC$, $b=CA$, $c=AB$). Số đo góc $A$ bằng`,
  R`$30^\circ$`, [R`$60^\circ$`, R`$150^\circ$`, R`$45^\circ$`], 0,
  R`$\cos A=\dfrac{b^2+c^2-a^2}{2bc}=\dfrac{\sqrt3\,bc}{2bc}=\dfrac{\sqrt3}{2}$, nên $A=30^\circ$. Phương án $150^\circ$ ứng với $\cos A=-\dfrac{\sqrt3}{2}$; phương án $60^\circ$ là nhầm $\cos60^\circ=\dfrac{\sqrt3}{2}$.`));
T3.push(mc(R`Cho đoạn thẳng $AB$ và điểm $I$ thỏa mãn $\overrightarrow{IA}+2\overrightarrow{IB}=\vec0$. Khẳng định nào sau đây đúng?`,
  R`$\overrightarrow{AI}=\dfrac23\overrightarrow{AB}$`, [R`$\overrightarrow{AI}=\dfrac13\overrightarrow{AB}$`, R`$\overrightarrow{AI}=-\dfrac23\overrightarrow{AB}$`, R`$\overrightarrow{AI}=2\overrightarrow{AB}$`], 3,
  R`$\overrightarrow{IA}+2\overrightarrow{IB}=\vec0\Leftrightarrow-\overrightarrow{AI}+2\left(\overrightarrow{AB}-\overrightarrow{AI}\right)=\vec0\Leftrightarrow3\overrightarrow{AI}=2\overrightarrow{AB}\Leftrightarrow\overrightarrow{AI}=\dfrac23\overrightarrow{AB}$. Phương án $\dfrac13\overrightarrow{AB}$ là nhầm vai trò $A$, $B$ ($I$ gần $A$ hơn).`));
T3.push(mc(R`Cho đoạn thẳng $AB$. Tập hợp các điểm $M$ thỏa mãn $\left|\overrightarrow{MA}+\overrightarrow{MB}\right|=\left|\overrightarrow{MA}-\overrightarrow{MB}\right|$ là`,
  R`đường tròn đường kính $AB$`, [R`đường trung trực của đoạn $AB$`, R`đường thẳng $AB$`, R`đường tròn tâm $A$, bán kính $AB$`], 2,
  R`Gọi $I$ là trung điểm $AB$: $\overrightarrow{MA}+\overrightarrow{MB}=2\overrightarrow{MI}$ và $\overrightarrow{MA}-\overrightarrow{MB}=\overrightarrow{BA}$. Điều kiện trở thành $2MI=AB\Leftrightarrow MI=\dfrac{AB}{2}$: $M$ thuộc đường tròn tâm $I$ bán kính $\dfrac{AB}{2}$, tức đường tròn đường kính $AB$. Phương án "trung trực" ứng với điều kiện $MA=MB$.`));
T3.push(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho $A(1;2)$ và $B(3;-2)$. Điểm $M$ thuộc trục hoành sao cho $MA+MB$ nhỏ nhất có tọa độ là`,
  '$(2;0)$', ['$(1;0)$', '$(3;0)$', R`$\left(\dfrac52;0\right)$`], 2,
  R`$A$ và $B$ có tung độ trái dấu nên nằm về hai phía của trục hoành. Khi đó $MA+MB\ge AB$, dấu bằng khi $M$ là giao điểm của đoạn $AB$ với $Ox$. $M=A+t\overrightarrow{AB}=(1+2t;2-4t)$, tung độ bằng $0\Leftrightarrow t=\dfrac12$, nên $M(2;0)$ (trung điểm $AB$).`));
T3.push(mc(R`Cho hai vectơ $\vec a$, $\vec b$ thỏa mãn $|\vec a|=2$, $|\vec b|=3$ và $|\vec a+\vec b|=4$. Độ dài của vectơ $\vec a-\vec b$ bằng`,
  R`$\sqrt{10}$`, [R`$\sqrt{13}$`, '$1$', '$10$'], 1,
  R`$|\vec a+\vec b|^2=4+9+2\vec a\cdot\vec b=16\Rightarrow\vec a\cdot\vec b=\dfrac32$. $|\vec a-\vec b|^2=4+9-2\cdot\dfrac32=10$, nên $|\vec a-\vec b|=\sqrt{10}$. Phương án $\sqrt{13}$ là bỏ qua tích vô hướng (coi như $\vec a\perp\vec b$); phương án $10$ là quên lấy căn bậc hai.`));
T3.push(mc(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(0;3)$, $B(-1;0)$, $C(3;0)$. Trực tâm $H$ của tam giác $ABC$ có tọa độ là`,
  '$(0;1)$', ['$(0;-1)$', '$(1;0)$', R`$\left(\dfrac23;1\right)$`], 0,
  R`Đường cao từ $A$ vuông góc với $BC$ (trục hoành) nên là trục tung $x=0$; do đó $H(0;y)$. Điều kiện $\overrightarrow{BH}\perp\overrightarrow{AC}$: $\overrightarrow{BH}=(1;y)$, $\overrightarrow{AC}=(3;-3)$, $3-3y=0\Leftrightarrow y=1$. Vậy $H(0;1)$. Phương án $\left(\dfrac23;1\right)$ là trọng tâm $G$.`));
T3.push(mc(R`Một cây cầu được đo có chiều dài $l=152\text{ m}\pm0{,}2\text{ m}$; một cây cột được đo có chiều cao $h=15\text{ m}\pm0{,}05\text{ m}$. Khẳng định nào sau đây đúng?`,
  'Phép đo chiều dài cây cầu có độ chính xác cao hơn (sai số tương đối nhỏ hơn).', ['Phép đo chiều cao cây cột có độ chính xác cao hơn vì sai số tuyệt đối nhỏ hơn.', 'Hai phép đo có độ chính xác như nhau.', 'Không thể so sánh độ chính xác của hai phép đo vì chúng đo hai đại lượng khác nhau.'], 3,
  R`So sánh bằng sai số tương đối: $\delta_l\le\dfrac{0{,}2}{152}\approx0{,}13\%$, $\delta_h\le\dfrac{0{,}05}{15}\approx0{,}33\%$. Phép đo cây cầu có sai số tương đối nhỏ hơn nên chính xác hơn. Sai lầm thường gặp là chỉ so sánh sai số tuyệt đối ($0{,}05<0{,}2$).`));
T3.push(mc(R`Một mẫu số liệu gồm $5$ giá trị có số trung bình bằng $8$ và phương sai bằng $2$. Thêm vào mẫu một giá trị bằng $8$. Phương sai của mẫu số liệu mới bằng`,
  R`$\dfrac53$`, ['$2$', R`$\dfrac{12}{5}$`, R`$\dfrac85$`], 1,
  R`Tổng bình phương độ lệch so với trung bình của mẫu cũ là $5\cdot2=10$. Giá trị thêm vào bằng đúng số trung bình $8$ nên số trung bình không đổi và tổng bình phương độ lệch vẫn là $10$, nhưng cỡ mẫu là $6$: $s^2=\dfrac{10}{6}=\dfrac53$. Phương án $2$ là cho rằng phương sai không đổi.`));

T3.push(tf(R`Hai trạm quan sát $A$, $B$ trên bờ biển cách nhau $5$ km cùng theo dõi một con tàu tại $C$. Đo được $\widehat{CAB}=75^\circ$, $\widehat{CBA}=45^\circ$ (hình bên; coi bờ biển là đường thẳng $AB$).`,
  [R`$\widehat{ACB}=60^\circ$.`, R`$AC=\dfrac{5\sqrt6}{3}$ km.`, R`$BC\approx4{,}57$ km (làm tròn đến hàng phần trăm).`, R`Khoảng cách từ con tàu đến bờ biển lớn hơn $4$ km.`],
  [true, true, false, false],
  R`a) Đúng: $180^\circ-75^\circ-45^\circ=60^\circ$. b) Đúng: $AC=\dfrac{AB\sin45^\circ}{\sin60^\circ}=\dfrac{5\cdot\frac{\sqrt2}{2}}{\frac{\sqrt3}{2}}=\dfrac{5\sqrt2}{\sqrt3}=\dfrac{5\sqrt6}{3}\approx4{,}08$ km. c) Sai: $BC=\dfrac{5\sin75^\circ}{\sin60^\circ}\approx5{,}58$ km. d) Sai: khoảng cách từ $C$ đến $AB$ là $CH=AC\sin75^\circ\approx4{,}08\cdot0{,}966\approx3{,}94<4$ km.`,
  { verify: '(()=>{const d=x=>x*Math.PI/180,AC=5*Math.sin(d(45))/Math.sin(d(60)),BC=5*Math.sin(d(75))/Math.sin(d(60));return [180-75-45===60, Math.abs(AC-5*Math.sqrt(6)/3)<1e-9, Math.round(BC*100)/100===4.57, AC*Math.sin(d(75))>4]})()', ...img('gioi', 13) }));
T3.push(tf(R`Cho tam giác $ABC$ có $AB=2$, $AC=3$, $\widehat{BAC}=60^\circ$. Điểm $D$ thuộc cạnh $BC$ sao cho $BD=2DC$; điểm $E$ thỏa mãn $\overrightarrow{AE}=k\overrightarrow{AC}$ $(k\in\mathbb{R})$.`,
  [R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=3$.`, R`$\overrightarrow{AD}=\dfrac23\overrightarrow{AB}+\dfrac13\overrightarrow{AC}$.`, R`$AD=\dfrac{2\sqrt{13}}{3}$.`, R`$AD\perp BE$ khi và chỉ khi $k=\dfrac{10}{21}$.`],
  [true, false, true, true],
  R`a) Đúng: $2\cdot3\cdot\cos60^\circ=3$. b) Sai: $\overrightarrow{AD}=\overrightarrow{AB}+\dfrac23\overrightarrow{BC}=\dfrac13\overrightarrow{AB}+\dfrac23\overrightarrow{AC}$ (điểm $D$ gần $C$ hơn nên hệ số của $\overrightarrow{AC}$ lớn hơn). c) Đúng: $AD^2=\dfrac19\cdot4+\dfrac49\cdot9+2\cdot\dfrac13\cdot\dfrac23\cdot3=\dfrac49+4+\dfrac43=\dfrac{52}{9}$, $AD=\dfrac{2\sqrt{13}}{3}$. d) Đúng: $\overrightarrow{BE}=k\overrightarrow{AC}-\overrightarrow{AB}$; $\overrightarrow{AD}\cdot\overrightarrow{BE}=\dfrac k3\cdot3-\dfrac13\cdot4+\dfrac{2k}{3}\cdot9-\dfrac23\cdot3=7k-\dfrac{10}{3}=0\Leftrightarrow k=\dfrac{10}{21}$.`,
  { verify: `(()=>{${V}const A=[0,0],B=[2,0],C=[1.5,1.5*Math.sqrt(3)],D=add(B,mul(2/3,sub(C,B))),k=10/21,E=mul(k,C);return [near(dot(B,C),3), eq(D,add(mul(2/3,B),mul(1/3,C))), near(len(D),2*Math.sqrt(13)/3), near(dot(D,sub(E,B)),0)&&!near(dot(D,sub(mul(0.5,C),B)),0)]})()` }));
T3.push(tf(R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(1;3)$, $B(5;1)$, $C(3;-3)$.`,
  [R`$\overrightarrow{AB}=(4;-2)$.`, R`$\overrightarrow{AB}\cdot\overrightarrow{AC}=20$.`, R`$\widehat{BAC}=60^\circ$.`, R`Điểm $M$ thuộc trục hoành sao cho $MA^2+MB^2$ nhỏ nhất là $M(3;0)$.`],
  [true, true, false, true],
  R`a) Đúng. b) Đúng: $\overrightarrow{AC}=(2;-6)$, $4\cdot2+(-2)(-6)=20$. c) Sai: $\cos\widehat{BAC}=\dfrac{20}{\sqrt{20}\cdot\sqrt{40}}=\dfrac{20}{20\sqrt2}=\dfrac{\sqrt2}{2}$, nên $\widehat{BAC}=45^\circ$. d) Đúng: với $M(x;0)$: $MA^2+MB^2=(x-1)^2+9+(x-5)^2+1=2x^2-12x+36=2(x-3)^2+18\ge18$, nhỏ nhất khi $x=3$.`,
  { verify: `(()=>{${V}const A=[1,3],B=[5,1],C=[3,-3];const ang=Math.acos(dot(sub(B,A),sub(C,A))/len(sub(B,A))/len(sub(C,A)))*180/Math.PI;let bx=0,bv=Infinity;for(let i=-1000;i<=1000;i++){const x=i/100,v=(x-1)**2+9+(x-5)**2+1;if(v<bv){bv=v;bx=x}}return [eq(sub(B,A),[4,-2]), dot(sub(B,A),sub(C,A))===20, Math.abs(ang-60)<1e-6, bx===3]})()` }));
T3.push(tf(R`Số cây mỗi lớp trồng được trong đợt "Tết trồng cây" của $9$ lớp là: $2;\ 5;\ 6;\ 7;\ 8;\ 9;\ 10;\ 11;\ 30$.`,
  [R`Số trung bình của mẫu số liệu lớn hơn trung vị.`, R`Khoảng tứ phân vị của mẫu số liệu bằng $5$.`, R`Giá trị $30$ là giá trị bất thường của mẫu số liệu.`, R`Nếu loại bỏ giá trị $30$ thì trung vị của mẫu số liệu không thay đổi.`],
  [true, true, true, false],
  R`a) Đúng: $\bar x=\dfrac{88}{9}\approx9{,}78>M_e=8$. b) Đúng: nửa dưới $2;5;6;7$ có $Q_1=5{,}5$; nửa trên $9;10;11;30$ có $Q_3=10{,}5$; $\Delta_Q=5$. c) Đúng: $Q_3+1{,}5\Delta_Q=18<30$. d) Sai: mẫu mới $2;5;6;7;8;9;10;11$ có $8$ giá trị, trung vị $\dfrac{7+8}{2}=7{,}5\neq8$.`,
  { verify: `(()=>{const r=${RAW}([2,5,6,7,8,9,10,11,30]),s=${RAW}([2,5,6,7,8,9,10,11]);return [r.m>r.me, r.q3-r.q1===5, 30>r.q3+1.5*(r.q3-r.q1), s.me===r.me]})()` }));

T3.push(sa(R`Cho $A=[1;3]$ và $B=\{x\in\mathbb{R}\mid m<x<2m+3\}$ với $m$ là tham số. Có bao nhiêu số nguyên $m\in[-10;10]$ để $A\cap B=\varnothing$?`, ['18'],
  R`Trường hợp $B=\varnothing$ ($m\ge2m+3\Leftrightarrow m\le-3$): luôn có $A\cap B=\varnothing$; các số nguyên $m\in[-10;-3]$: $8$ giá trị. Trường hợp $B\neq\varnothing$ ($m>-3$): $A\cap B=\varnothing\Leftrightarrow2m+3\le1$ hoặc $m\ge3\Leftrightarrow m\le-1$ hoặc $m\ge3$; các số nguyên: $m\in\{-2;-1\}\cup\{3;4;\dots;10\}$: $10$ giá trị. Tổng cộng $18$ giá trị. (Sai lầm thường gặp: quên trường hợp $B$ là tập rỗng.)`,
  { verify: '(()=>{let c=0;for(let m=-10;m<=10;m++){let hit=false;for(let k=0;k<=2000;k++){const x=1+k/1000;if(m<x&&x<2*m+3)hit=true}if(!hit)c++}return c})()' }));
T3.push(sa(R`Để đo chiều cao một ngọn núi, người ta đứng tại $A$ nhìn đỉnh núi $T$ với góc nâng $35^\circ$, rồi tiến thêm $200$ m về phía chân núi đến $B$ thì nhìn đỉnh núi với góc nâng $50^\circ$ (hình bên; $A$, $B$ và chân đường vuông góc $H$ hạ từ $T$ thẳng hàng). Tính chiều cao $TH$ của ngọn núi (đơn vị: mét, làm tròn đến hàng đơn vị).`, ['340'],
  R`Trong tam giác $ABT$: $\widehat{TAB}=35^\circ$, $\widehat{ABT}=180^\circ-50^\circ=130^\circ$, nên $\widehat{ATB}=15^\circ$. Theo định lí sin: $BT=\dfrac{AB\sin35^\circ}{\sin15^\circ}=\dfrac{200\sin35^\circ}{\sin15^\circ}\approx443{,}2$ m. Trong tam giác vuông $BHT$: $TH=BT\sin50^\circ\approx443{,}2\cdot0{,}766\approx340$ (m).`,
  { verify: '(()=>{const d=x=>x*Math.PI/180;let lo=0,hi=5000;for(let i=0;i<200;i++){const h=(lo+hi)/2;const AB=h/Math.tan(d(35))-h/Math.tan(d(50));if(AB<200)lo=h;else hi=h}return Math.round(lo)})()', ...img('gioi', 18) }));
T3.push(sa(R`Một máy bay có vận tốc riêng $400$ km/h hướng về phía đông. Gió thổi theo hướng $\text{N}30^\circ\text{E}$ (hướng bắc lệch về phía đông $30^\circ$) với vận tốc $50$ km/h. Tính độ lớn vận tốc thực của máy bay (đơn vị: km/h, làm tròn đến hàng phần mười).`, ['427,2', '427.2'],
  R`Vận tốc thực $\vec v=\vec v_1+\vec v_2$. Góc giữa hướng đông và hướng $\text{N}30^\circ\text{E}$ là $90^\circ-30^\circ=60^\circ$. $|\vec v|^2=400^2+50^2+2\cdot400\cdot50\cos60^\circ=160000+2500+20000=182500$, $|\vec v|\approx427{,}2$ km/h.`,
  { verify: r1('Math.hypot(400+50*Math.sin(Math.PI/6),50*Math.cos(Math.PI/6))') }));
T3.push(sa(R`Trên mặt phẳng tọa độ $Oxy$ (đơn vị: km), một con sông thẳng chạy dọc trục hoành; hai làng ở vị trí $A(1;2)$ và $B(4;3)$ (hình bên). Người ta xây một trạm bơm $M$ bên bờ sông (trên trục hoành) rồi dẫn ống nước thẳng từ $M$ đến từng làng. Để tổng độ dài ống $MA+MB$ nhỏ nhất thì hoành độ của $M$ bằng bao nhiêu?`, ['2,2', '2.2'],
  R`$A$, $B$ nằm cùng phía với trục hoành. Lấy $A'(1;-2)$ đối xứng với $A$ qua $Ox$: $MA+MB=MA'+MB\ge A'B$, dấu bằng khi $M$ là giao điểm của $A'B$ với $Ox$. $\overrightarrow{A'B}=(3;5)$; điểm trên $A'B$: $(1+3t;-2+5t)$, tung độ bằng $0\Leftrightarrow t=\dfrac25$, hoành độ $1+\dfrac65=2{,}2$.`,
  { verify: '(()=>{let bx=0,bv=Infinity;for(let i=0;i<=5000;i++){const x=i/1000,v=Math.hypot(x-1,2)+Math.hypot(x-4,3);if(v<bv){bv=v;bx=x}}return bx})()', ...img('gioi', 20) }));
T3.push(sa(R`Cho tam giác $ABC$ đều cạnh $6$. Điểm $M$ thuộc cạnh $BC$ sao cho $BM=2$. Tính tích vô hướng $\overrightarrow{AM}\cdot\overrightarrow{AC}$.`, ['24'],
  R`$\overrightarrow{AM}=\overrightarrow{AB}+\dfrac13\overrightarrow{BC}$. $\overrightarrow{AM}\cdot\overrightarrow{AC}=\overrightarrow{AB}\cdot\overrightarrow{AC}+\dfrac13\overrightarrow{BC}\cdot\overrightarrow{AC}=6\cdot6\cdot\cos60^\circ+\dfrac13\cdot6\cdot6\cdot\cos60^\circ=18+6=24$ (góc giữa $\overrightarrow{BC}$ và $\overrightarrow{AC}$ bằng góc $\widehat{ACB}=60^\circ$).`,
  { verify: `(()=>{${V}const A=[0,0],B=[6,0],C=[3,3*Math.sqrt(3)],M=add(B,mul(1/3,sub(C,B)));return Math.round(dot(M,C)*1e9)/1e9})()` }));
T3.push(sa(R`Điểm của $5$ bài kiểm tra của một học sinh là $4;\ 6;\ x;\ 9;\ 10$, biết điểm trung bình là $7$. Tính độ lệch chuẩn của mẫu số liệu (làm tròn đến hàng phần trăm).`, ['2,19', '2.19'],
  R`$\dfrac{4+6+x+9+10}{5}=7\Rightarrow x=6$. $s^2=\dfrac{(4-7)^2+(6-7)^2+(6-7)^2+(9-7)^2+(10-7)^2}{5}=\dfrac{9+1+1+4+9}{5}=4{,}8$. $s=\sqrt{4{,}8}\approx2{,}19$.`,
  { verify: `(()=>{const x=35-(4+6+9+10);return ${r2(`${RAW}([4,6,x,9,10]).s`)}})()` }));

writeExams({
  outDir: resolve(here, '..'), grade: 10, topic: 'Ôn tập học kì I', slugBase: 'on-tap-hk1', figDir: 'hinh/on-tap-hk1', figs: H,
  levels: { tb: T1, kha: T2, gioi: T3 },
  desc: {
    tb: 'Đề luyện tập mức độ 1 (cơ bản), cấu trúc thi TN THPT, 90 phút: mệnh đề và tập hợp, hệ thức lượng trong tam giác, vectơ và tọa độ vectơ, tích vô hướng, các số đặc trưng của mẫu số liệu không ghép nhóm (hết Chương V).',
    kha: 'Đề luyện tập mức độ 2 (vận dụng), cấu trúc thi TN THPT, 90 phút: phủ định mệnh đề, phép toán tập hợp có tham số, định lí sin – côsin và đo đạc thực tế, biểu diễn vectơ, tọa độ và tích vô hướng, số gần đúng, giá trị bất thường (hết Chương V).',
    gioi: 'Đề luyện tập mức độ 3 (nâng cao), cấu trúc thi TN THPT, 90 phút: tập hợp có tham số (kể cả tập rỗng), giải tam giác trong đo đạc, quỹ tích và cực trị vectơ, tọa độ và đường đi ngắn nhất, sai số tương đối, phương sai khi thay đổi mẫu (hết Chương V).',
  },
});
