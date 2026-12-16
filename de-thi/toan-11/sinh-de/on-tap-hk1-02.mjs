// Sinh bộ 2 đề Ôn tập học kì I — Toán 11 (Đề 4, 5, 6), theo đề cương cuối kì I THPT Bắc Thăng Long (Hà Nội) 2026–2027:
// hàm số và phương trình lượng giác, dãy số – cấp số cộng – cấp số nhân, mẫu số liệu ghép nhóm,
// quan hệ song song trong không gian, giới hạn của dãy số (Bài 15).
// Cấu trúc thi TN THPT 12–4–6, 90 phút. Bộ 1 (Đề 1–3) ở on-tap-hk1.mjs (nhánh main).
//   node de-thi/toan-11/sinh-de/on-tap-hk1-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, STAT, QUART, MODE, SIGNCH, r2, PAR3, grp, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { draw, projector, mapPts } from '../../sinh-de-chung/lib-hinh.mjs';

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
const N3 = (expr) => `Math.round((${expr})*1e9)/1e9`;

// ---------------- HÌNH ----------------
const H = {};
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const cut = (p1, p2, p3, p4) => { // giao điểm hai đường thẳng p1p2, p3p4 trên hình
  const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
  return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
};
const blue = { color: '#1f5fa8' }, blueD = { dash: true, color: '#1f5fa8' }, red = { dash: '3 4', color: '#c0392b' }, thin = { w: 1.2, color: '#555' }, thinD = { w: 1.2, color: '#555', dash: true };
// Hình chóp S.ABCD đáy hình bình hành (D ở phía sau, các cạnh từ D khuất).
const PY = { S: [175, 15], A: [40, 235], B: [250, 235], C: [345, 165], D: [135, 165] };
const pyrSegs = [['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D', { dash: true }], ['A', 'B'], ['B', 'C'], ['C', 'D', { dash: true }], ['D', 'A', { dash: true }]];
const pyrLab = { S: [0, -14], A: [-14, 8], B: [6, 16], C: [15, 4], D: [-15, -6] };
// Tứ diện (B–D khuất).
const TD = { A: [175, 15], B: [40, 225], C: [190, 290], D: [330, 200] };
const tdSegs = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }]];
const tdLab = { A: [0, -14], B: [-14, 4], C: [0, 17], D: [15, 0] };
// Lăng trụ tam giác (A–C khuất).
const PR = (() => {
  const s = [25, -175], A = [40, 250], B = [190, 290], C = [300, 235];
  return { A, B, C, "A'": [A[0] + s[0], A[1] + s[1]], "B'": [B[0] + s[0], B[1] + s[1]], "C'": [C[0] + s[0], C[1] + s[1]] };
})();
const prSegs = [['A', 'B'], ['B', 'C'], ['A', 'C', { dash: true }], ["A'", "B'"], ["B'", "C'"], ["A'", "C'"], ['A', "A'"], ['B', "B'"], ['C', "C'"]];
const prLab = { A: [-14, 6], B: [0, 17], C: [15, 4], "A'": [-15, -4], "B'": [6, -15], "C'": [15, -4] };

// Đề 4
H['tb-cau-09'] = draw({ pts: TD, segs: tdSegs, labels: tdLab });
{
  const M = mid(PY.S, PY.A), N = mid(PY.S, PY.D);
  H['tb-cau-10'] = draw({ pts: { ...PY, M, N }, segs: pyrSegs.concat([['M', 'N', blueD]]), dots: ['M', 'N'], labels: { ...pyrLab, M: [-16, -2], N: [16, -2] } });
}
{
  const P = projector([150, 0], [62, -48], [26, -125]);
  const v = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], "A'": [0, 0, 1], "B'": [1, 0, 1], "C'": [1, 1, 1], "D'": [0, 1, 1] };
  const E = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['D', "D'"]];
  const segs = E.map(([p, q]) => [p, q, p === 'D' || q === 'D' ? { dash: true } : {}]);
  H['tb-cau-11'] = draw({ pts: mapPts(P, v), segs, labels: { A: [-14, 12], B: [14, 12], C: [16, 4], D: [-16, -4], "A'": [-16, -4], "B'": [14, 10], "C'": [16, -6], "D'": [-10, -14] } });
}
{
  const O = mid(PY.A, PY.C), M = mid(PY.S, PY.C);
  H['tb-cau-15'] = draw({ pts: { ...PY, O, M }, segs: pyrSegs.concat([['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['O', 'M', blueD], ['M', 'B', blue], ['M', 'D', blueD]]),
    dots: ['O', 'M'], labels: { ...pyrLab, O: [2, 15], M: [15, -4] } });
}
{
  const T = { S: [175, 15], A: [40, 225], B: [190, 290], C: [330, 200] };
  const M = mid(T.S, T.A, 2 / 3), N = mid(T.S, T.B, 2 / 3), P = mid(T.S, T.C, 2 / 3);
  H['tb-cau-21'] = draw({ pts: { ...T, M, N, P }, segs: [['S', 'A'], ['S', 'B'], ['S', 'C'], ['A', 'B'], ['B', 'C'], ['A', 'C', { dash: true }], ['M', 'N', blue], ['N', 'P', blue], ['M', 'P', blueD]],
    dots: ['M', 'N', 'P'], labels: { S: [0, -14], A: [-14, 4], B: [0, 17], C: [15, 0], M: [-15, -4], N: [13, 10], P: [14, -6] } });
}
// Đề 5
{
  const B5 = { S: [175, 15], A: [40, 240], B: [340, 240], C: [255, 170], D: [130, 170] };
  const I = cut(B5.A, B5.D, B5.B, B5.C);
  H['kha-cau-09'] = draw({ pts: { ...B5, I }, segs: [['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D', { dash: true }], ['A', 'B'], ['B', 'C'], ['C', 'D', { dash: true }], ['A', 'D', { dash: true }],
    ['D', 'I', thinD], ['C', 'I', thinD], ['S', 'I', thinD]], dots: ['I'], labels: { S: [-10, -12], A: [-14, 8], B: [14, 8], C: [16, 2], D: [-16, 2], I: [14, -4] } });
}
{
  const M = mid(TD.A, TD.B), G1 = mid(M, TD.C, 1 / 3), G2 = mid(M, TD.D, 1 / 3);
  H['kha-cau-10'] = draw({ pts: { ...TD, M, G1, G2 }, segs: tdSegs.concat([['C', 'M', thin], ['D', 'M', thinD], ['G1', 'G2', blueD]]),
    dots: ['M', 'G1', 'G2'], labels: { ...tdLab, M: [-14, -6], G1: [-6, 15], G2: [4, -14] }, hide: ['G1', 'G2'],
    extra: `<text x="${(G1[0] - 4).toFixed(1)}" y="${(G1[1] + 17).toFixed(1)}" font-family="Times New Roman" font-size="19" font-style="italic" text-anchor="middle" dominant-baseline="middle">G<tspan font-size="13" dy="5">1</tspan></text>`
      + `<text x="${(G2[0] + 6).toFixed(1)}" y="${(G2[1] - 15).toFixed(1)}" font-family="Times New Roman" font-size="19" font-style="italic" text-anchor="middle" dominant-baseline="middle">G<tspan font-size="13" dy="5">2</tspan></text>` });
}
{
  const M = mid(PR.B, PR.C), Mp = mid(PR["B'"], PR["C'"]);
  H['kha-cau-12'] = draw({ pts: { ...PR, M, "M'": Mp }, segs: prSegs.concat([['A', 'M', blueD], ["A'", "M'", blue], ['M', "M'", blue]]), dots: ['M', "M'"], labels: { ...prLab, M: [12, 12], "M'": [10, -14] } });
}
{
  const T5 = { S: [195, -30], A: [40, 195], D: [360, 195], B: [115, 265], C: [275, 265] };
  const O = cut(T5.A, T5.C, T5.B, T5.D), M = mid(T5.S, T5.C, 2 / 3);
  H['kha-cau-15'] = draw({ pts: { ...T5, O, M }, segs: [['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'D', { dash: true }],
    ['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['O', 'M', blueD]], dots: ['O', 'M'], labels: { S: [0, -14], A: [-15, 0], D: [15, 0], B: [-10, 15], C: [10, 15], O: [0, -14], M: [15, 0] } });
}
{
  const M = mid(TD.A, TD.C, 2 / 3), N = mid(TD.C, TD.B, 1 / 3), P = mid(TD.D, TD.B, 1 / 3), Q = mid(TD.A, TD.D, 2 / 3);
  H['kha-cau-21'] = draw({ pts: { ...TD, M, N, P, Q }, segs: tdSegs.concat([['M', 'N', blue], ['M', 'Q', blue], ['N', 'P', blueD], ['P', 'Q', blueD]]),
    dots: ['M', 'N', 'P', 'Q'], labels: { ...tdLab, M: [-15, -10], N: [-6, 15], P: [4, 15], Q: [15, -4] } });
}
// Đề 6
{
  const O = mid(PY.A, PY.C), M = mid(PY.S, PY.A), N = mid(PY.S, PY.C), I = mid(PY.S, O), P = mid(PY.S, PY.D, 1 / 3);
  H['gioi-cau-07'] = draw({ pts: { ...PY, O, M, N, I, P }, segs: pyrSegs.concat([['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['S', 'O', { dash: true }], ['M', 'N', blueD], ['B', 'M', blue], ['B', 'N', blue], ['B', 'P', blueD], ['M', 'P', blueD], ['N', 'P', blueD]]),
    dots: ['O', 'M', 'N', 'I', 'P'], labels: { ...pyrLab, O: [2, 15], M: [-16, -2], N: [15, -4], I: [-13, 6], P: [-11, 10] } });
}
{
  const H6 = mid(PR["A'"], PR["B'"]), O = mid(PR.A, PR["C'"]);
  H['gioi-cau-08'] = draw({ pts: { ...PR, H: H6, O }, segs: prSegs.concat([['A', 'H', blue], ['H', "C'", blue], ['A', "C'", blueD], ["B'", 'C', red], ["A'", 'C', thinD], ['H', 'O', thinD]]),
    dots: ['H', 'O'], labels: { ...prLab, H: [-4, -15], O: [14, 6] } });
}
{
  const P6 = { S: [175, -70], A: [40, 235], B: [250, 235], C: [320, 165], D: [110, 165] };
  const I = mid(P6.A, P6.B), Jm = mid(P6.A, P6.D), G1 = mid(P6.S, I, 2 / 3), G2 = mid(P6.S, Jm, 2 / 3);
  const sub = (p, k, dx, dy) => `<text x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy).toFixed(1)}" font-family="Times New Roman" font-size="19" font-style="italic" text-anchor="middle" dominant-baseline="middle">G<tspan font-size="13" dy="5">${k}</tspan></text>`;
  H['gioi-cau-15'] = draw({ pts: { ...P6, I, J: Jm, G1, G2 }, segs: pyrSegs.concat([['B', 'D', { dash: true }], ['S', 'I', thin], ['S', 'J', thinD], ['I', 'J', thinD], ['G1', 'G2', blueD]]),
    dots: ['I', 'J', 'G1', 'G2'], labels: { ...pyrLab, I: [0, 16], J: [-14, 4] }, hide: ['G1', 'G2'], extra: sub(G1, 1, 16, 2) + sub(G2, 2, -17, -6) });
}
{
  const M = mid(PY.A, PY.B, 1 / 3), N = mid(PY.D, PY.C, 1 / 3), Q = mid(PY.B, PY.S, 2 / 3), P = mid(PY.C, PY.S, 2 / 3);
  const poly = [M, Q, P, N].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const s = draw({ pts: { ...PY, M, N, P, Q }, segs: pyrSegs.concat([['M', 'Q', blue], ['Q', 'P', blue], ['P', 'N', blueD], ['N', 'M', blueD]]),
    dots: ['M', 'N', 'P', 'Q'], labels: { ...pyrLab, M: [0, 16], N: [0, 15], P: [14, -4], Q: [-14, 4] } });
  H['gioi-cau-21'] = s.replace('fill="#fff"/>', `fill="#fff"/><polygon points="${poly}" fill="#1f5fa8" fill-opacity="0.12"/>`);
}

// ---------------- tọa độ để kiểm tra quan hệ song song ----------------
const PYC = 'const A=[0,0,0],B=[4,0,0],D=[1,3,0],C=[5,3,0],S=[1.5,1,4],O=mul(0.5,add(A,C));';
const lineOf = 'const meet=(A1,B1,C1,A2,B2,C2)=>cr(nrm(A1,B1,C1),nrm(A2,B2,C2));';

// =====================================================================
// ĐỀ 4 — MỨC ĐỘ 1
// =====================================================================
const T1 = [];
T1.push(L(mc(R`Đổi số đo góc $\dfrac{5\pi}{6}$ rad sang đơn vị độ ta được`,
  R`$150^\circ$`, [R`$120^\circ$`, R`$300^\circ$`, R`$135^\circ$`], 2,
  R`Vì $\pi$ rad $=180^\circ$ nên $\dfrac{5\pi}{6}$ rad $=\dfrac{5\cdot180^\circ}{6}=150^\circ$. Phương án $120^\circ$ ứng với $\dfrac{2\pi}{3}$ rad; phương án $135^\circ$ ứng với $\dfrac{3\pi}{4}$ rad; phương án $300^\circ$ là chia nhầm cho $3$ thay vì cho $6$.`,
  { chk: ['5*180/6', 150] }), 'NB', 'Đổi đơn vị đo góc', 'Đơn vị radian; đổi số đo góc giữa độ và radian', ['GQ']));
T1.push(L(mc(R`Trong các hàm số sau, hàm số nào là hàm số lẻ?`,
  R`$y=\sin x$`, [R`$y=\cos x$`, R`$y=\sin^2x$`, R`$y=1+\tan x$`], 1,
  R`Hàm số $y=\sin x$ có tập xác định $\mathbb{R}$ và $\sin(-x)=-\sin x$ nên là hàm số lẻ. Hàm số $y=\cos x$ và $y=\sin^2x$ là hàm số chẵn (vì $\cos(-x)=\cos x$, $\sin^2(-x)=\sin^2x$). Hàm số $y=1+\tan x$ không chẵn, không lẻ: tại $x=\dfrac{\pi}{4}$ nhận giá trị $2$, tại $x=-\dfrac{\pi}{4}$ nhận giá trị $0$.`,
  { chk: ['Math.sin(-0.7)+Math.sin(0.7)', 0] }), 'NB', 'Nhận biết hàm số chẵn, hàm số lẻ', 'Tính chẵn, lẻ của các hàm số lượng giác', ['TD']));
T1.push(L(mc(R`Nghiệm của phương trình $\cos x=\cos\dfrac{\pi}{3}$ là`,
  R`$x=\pm\dfrac{\pi}{3}+k2\pi\ (k\in\mathbb{Z})$`, [R`$x=\dfrac{\pi}{3}+k2\pi$, $x=\dfrac{2\pi}{3}+k2\pi\ (k\in\mathbb{Z})$`, R`$x=\pm\dfrac{\pi}{3}+k\pi\ (k\in\mathbb{Z})$`, R`$x=\dfrac{\pi}{3}+k\pi\ (k\in\mathbb{Z})$`], 3,
  R`$\cos x=\cos\alpha\Leftrightarrow x=\pm\alpha+k2\pi\ (k\in\mathbb{Z})$, nên $x=\pm\dfrac{\pi}{3}+k2\pi$. Phương án có $\dfrac{2\pi}{3}$ là dùng nhầm công thức nghiệm của phương trình $\sin x=\sin\alpha$; các phương án có $k\pi$ sai chu kì (hàm côsin có chu kì $2\pi$).`,
  { chk: ['Math.cos(-Math.PI/3+2*Math.PI)-0.5', 0] }), 'NB', 'Giải phương trình lượng giác cơ bản', 'Phương trình cos x = cos α', ['GQ']));
T1.push(L(mc(R`Dãy số nào sau đây là một cấp số cộng?`,
  R`$5;\ 2;\ -1;\ -4;\ -7$`, [R`$1;\ 4;\ 9;\ 16;\ 25$`, R`$2;\ 4;\ 8;\ 16;\ 32$`, R`$1;\ \dfrac12;\ \dfrac13;\ \dfrac14;\ \dfrac15$`], 2,
  R`Dãy $5;\ 2;\ -1;\ -4;\ -7$ có mỗi số hạng (từ số hạng thứ hai) bằng số hạng đứng trước cộng với $-3$, nên là cấp số cộng với công sai $d=-3$. Dãy $1;\ 4;\ 9;\ 16;\ 25$ có các hiệu $3;\ 5;\ 7;\ 9$ không bằng nhau; dãy $2;\ 4;\ 8;\ 16;\ 32$ là cấp số nhân; dãy cuối có các hiệu không bằng nhau.`,
  { chk: ['[5,2,-1,-4,-7].every((x,i,a)=>i===0||x-a[i-1]===-3)?1:0', 1] }), 'NB', 'Nhận biết cấp số cộng', 'Định nghĩa cấp số cộng; công sai', ['TD']));
T1.push(L(mc(R`Cho cấp số nhân $(u_n)$ có $u_1=3$ và công bội $q=-2$. Số hạng $u_4$ bằng`,
  '$-24$', ['$24$', '$48$', '$12$'], 0,
  R`$u_4=u_1q^3=3\cdot(-2)^3=-24$. Phương án $24$ quên dấu của $(-2)^3$; phương án $48$ là $u_5=3\cdot(-2)^4$; phương án $12$ là $u_3=3\cdot(-2)^2$.`,
  { verify: '3*(-2)**3' }), 'NB', 'Tìm số hạng của cấp số nhân', 'Số hạng tổng quát của cấp số nhân', ['GQ']));
T1.push(L(mc(R`Giới hạn $\lim\dfrac{4n^2-1}{2n^2+n}$ bằng`,
  '$2$', ['$4$', R`$\dfrac12$`, '$0$'], 1,
  R`Chia cả tử và mẫu cho $n^2$: $\lim\dfrac{4-\frac{1}{n^2}}{2+\frac1n}=\dfrac{4-0}{2+0}=2$. Phương án $4$ chỉ lấy hệ số của tử; phương án $\dfrac12$ là lấy nhầm tỉ số hệ số của mẫu chia cho tử.`,
  { verify: '(n=>Math.round((4*n*n-1)/(2*n*n+n)*1e6)/1e6)(1e7)' }), 'TH', 'Tính giới hạn dãy số dạng phân thức', 'Giới hạn hữu hạn của dãy số; chia tử và mẫu cho lũy thừa bậc cao nhất', ['GQ']));
{
  const u = [0, 20, 40, 60, 80, 100], n = [6, 10, 13, 7, 4];
  T1.push(L(mc(R`Thời gian tập thể dục mỗi ngày của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: phút; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Giá trị đại diện của nhóm $[40;60)$ là`,
    '$50$', ['$40$', '$60$', '$13$'], 0,
    R`Giá trị đại diện của nhóm $[a;b)$ là trung điểm $\dfrac{a+b}{2}$, nên giá trị đại diện của nhóm $[40;60)$ là $\dfrac{40+60}{2}=50$. Phương án $40$, $60$ là hai đầu mút của nhóm; phương án $13$ là tần số của nhóm.`,
    { verify: '(40+60)/2' }), 'NB', 'Xác định giá trị đại diện của nhóm', 'Mẫu số liệu ghép nhóm; giá trị đại diện của nhóm', ['GT']));
}
T1.push(L(mc(R`Trong không gian, một mặt phẳng được xác định duy nhất nếu biết`,
  'hai đường thẳng cắt nhau nằm trong mặt phẳng đó.', ['ba điểm phân biệt nằm trong mặt phẳng đó.', 'một điểm và một đường thẳng nằm trong mặt phẳng đó.', 'bốn điểm phân biệt nằm trong mặt phẳng đó.'], 3,
  R`Hai đường thẳng cắt nhau xác định duy nhất một mặt phẳng. Ba điểm phân biệt có thể thẳng hàng (khi đó có vô số mặt phẳng đi qua); một điểm và một đường thẳng chỉ xác định mặt phẳng khi điểm không nằm trên đường thẳng; bốn điểm phân biệt cũng có thể cùng nằm trên một đường thẳng.`), 'NB', 'Cách xác định mặt phẳng', 'Các tính chất thừa nhận; ba cách xác định một mặt phẳng', ['TD']));
T1.push(L(mc(R`Cho tứ diện $ABCD$ (hình bên). Cặp đường thẳng nào sau đây chéo nhau?`,
  R`$AB$ và $CD$`, [R`$AB$ và $AC$`, R`$BC$ và $BD$`, R`$AD$ và $CD$`], 1,
  R`Nếu $AB$ và $CD$ cùng nằm trong một mặt phẳng thì bốn điểm $A$, $B$, $C$, $D$ đồng phẳng, trái với giả thiết $ABCD$ là tứ diện. Vậy $AB$ và $CD$ chéo nhau. Các cặp còn lại có điểm chung (lần lượt là $A$, $B$, $D$) nên cắt nhau.`,
  img('tb', 9)), 'NB', 'Nhận biết hai đường thẳng chéo nhau', 'Vị trí tương đối của hai đường thẳng trong không gian', ['TD', 'GT']));
T1.push(L(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$, $N$ lần lượt là trung điểm của $SA$, $SD$ (hình bên). Đường thẳng $MN$ song song với mặt phẳng nào sau đây?`,
  R`$(SBC)$`, [R`$(SAB)$`, R`$(SCD)$`, R`$(SAD)$`], 0,
  R`$MN$ là đường trung bình của tam giác $SAD$ nên $MN\parallel AD$. Mà $AD\parallel BC$ và $BC\subset(SBC)$, $MN\not\subset(SBC)$, nên $MN\parallel(SBC)$. Đường thẳng $MN$ cắt $(SAB)$ tại $M$, cắt $(SCD)$ tại $N$ và nằm trong $(SAD)$.`,
  { chk: [`(()=>{${PAR3}${PYC}const M=mul(0.5,add(S,A)),N=mul(0.5,add(S,D));return [lineParPlane(M,sub(N,M),S,B,C),lineParPlane(M,sub(N,M),S,A,B)||lineParPlane(N,sub(N,M),S,A,B),lineParPlane(N,sub(M,N),S,C,D)||lineParPlane(M,sub(M,N),S,C,D)]})()`, [true, false, false]], ...img('tb', 10) }),
  'TH', 'Chứng minh đường thẳng song song với mặt phẳng', 'Điều kiện để đường thẳng song song với mặt phẳng; đường trung bình', ['TD', 'GT']));
T1.push(L(mc(R`Cho hình hộp $ABCD.A'B'C'D'$ (hình bên). Mặt phẳng $(ABB'A')$ song song với mặt phẳng nào sau đây?`,
  R`$(DCC'D')$`, [R`$(BCC'B')$`, R`$(ADD'A')$`, R`$(A'B'C'D')$`], 3,
  R`Hai mặt đối diện của hình hộp nằm trên hai mặt phẳng song song, nên $(ABB'A')\parallel(DCC'D')$. Ba mặt phẳng còn lại có chung với $(ABB'A')$ lần lượt các đường thẳng $BB'$, $AA'$, $A'B'$ nên cắt $(ABB'A')$.`,
  img('tb', 11)), 'NB', 'Nhận biết hai mặt phẳng song song trong hình hộp', 'Hai mặt phẳng song song; hình lăng trụ và hình hộp', ['GT']));
{
  const u = [2, 4, 6, 8, 10, 12], n = [6, 10, 14, 7, 3];
  T1.push(L(mc(R`Quãng đường đi bộ mỗi tuần của $40$ người được cho trong bảng sau (hàng trên là các nhóm quãng đường, đơn vị: km; hàng dưới là số người tương ứng):` + bang(u, n) + R`Số trung bình của mẫu số liệu ghép nhóm trên là`,
    R`$6{,}55$`, ['$7$', R`$7{,}55$`, R`$5{,}55$`], 2,
    R`Giá trị đại diện của các nhóm lần lượt là $3;\ 5;\ 7;\ 9;\ 11$. Số trung bình $\bar x=\dfrac{6\cdot3+10\cdot5+14\cdot7+7\cdot9+3\cdot11}{40}=\dfrac{262}{40}=6{,}55$ (km). Phương án $7$ là giá trị đại diện của nhóm có tần số lớn nhất; phương án $7{,}55$ và $5{,}55$ là dùng nhầm đầu mút phải hoặc đầu mút trái của các nhóm thay cho giá trị đại diện.`,
    { verify: `${STAT}(${J(u)},${J(n)}).m` }), 'TH', 'Tính số trung bình của mẫu số liệu ghép nhóm', 'Số trung bình của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}

T1.push(L(tf(R`Cho góc $\alpha$ thỏa mãn $\cos\alpha=\dfrac{12}{13}$ và $-\dfrac{\pi}{2}<\alpha<0$.`,
  [R`$\sin\alpha=-\dfrac{5}{13}$.`, R`$\tan\alpha=\dfrac{5}{12}$.`, R`$\cos2\alpha=\dfrac{119}{169}$.`, R`$\sin(\pi-\alpha)=\dfrac{5}{13}$.`],
  [true, false, true, false],
  R`a) Đúng: $\sin^2\alpha=1-\dfrac{144}{169}=\dfrac{25}{169}$; vì $-\dfrac{\pi}{2}<\alpha<0$ nên $\sin\alpha<0$, do đó $\sin\alpha=-\dfrac{5}{13}$. b) Sai: $\tan\alpha=\dfrac{\sin\alpha}{\cos\alpha}=-\dfrac{5}{12}$. c) Đúng: $\cos2\alpha=2\cos^2\alpha-1=\dfrac{288}{169}-1=\dfrac{119}{169}$. d) Sai: $\sin(\pi-\alpha)=\sin\alpha=-\dfrac{5}{13}$.`,
  { verify: '(()=>{const a=-Math.acos(12/13),n=(x,y)=>Math.abs(x-y)<1e-9;return [n(Math.sin(a),-5/13),n(Math.tan(a),5/12),n(Math.cos(2*a),119/169),n(Math.sin(Math.PI-a),5/13)]})()' }),
  'TH', 'Tính giá trị lượng giác khi biết một giá trị lượng giác', 'Hệ thức lượng giác cơ bản; công thức nhân đôi; giá trị lượng giác của các góc có liên quan đặc biệt', ['GQ', 'TD']));
T1.push(L(tf(R`Cho cấp số cộng $(u_n)$ có $u_3=7$ và $u_8=22$.`,
  [R`Công sai của cấp số cộng là $d=3$.`, R`$u_1=1$.`, R`Tổng $10$ số hạng đầu tiên của cấp số cộng bằng $155$.`, R`Số $100$ là số hạng thứ $34$ của cấp số cộng.`],
  [true, true, false, true],
  R`a) Đúng: $u_8-u_3=5d=15$ nên $d=3$. b) Đúng: $u_1=u_3-2d=7-6=1$. c) Sai: $S_{10}=\dfrac{10\left(2u_1+9d\right)}{2}=5\cdot(2+27)=145$. d) Đúng: $u_n=1+3(n-1)=3n-2=100\Leftrightarrow n=34$.`,
  { verify: '(()=>{const d=(22-7)/5,u1=7-2*d,u=n=>u1+(n-1)*d;let s=0;for(let k=1;k<=10;k++)s+=u(k);return [d===3,u1===1,s===155,u(34)===100]})()' }),
  'TH', 'Xác định cấp số cộng khi biết hai số hạng', 'Số hạng tổng quát và tổng n số hạng đầu của cấp số cộng', ['GQ']));
T1.push(L(tf(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M$ là trung điểm của cạnh $SC$ (hình bên).`,
  [R`$OM\parallel SA$.`, R`$SA\parallel(MBD)$.`, R`Giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ song song với $AD$.`, R`$BM\parallel(SAD)$.`],
  [true, true, false, false],
  R`a) Đúng: $O$, $M$ lần lượt là trung điểm của $AC$, $SC$ nên $OM$ là đường trung bình của tam giác $SAC$, suy ra $OM\parallel SA$. b) Đúng: $SA\parallel OM$, $OM\subset(MBD)$ và $SA\not\subset(MBD)$. c) Sai: hai mặt phẳng có điểm chung $S$ và lần lượt chứa $AB\parallel CD$, nên giao tuyến là đường thẳng đi qua $S$ và song song với $AB$; vì $AB$ và $AD$ cắt nhau nên giao tuyến này không song song với $AD$. d) Sai: trong mặt phẳng $(SBC)$, giao tuyến của $(SBC)$ và $(SAD)$ là đường thẳng $d$ đi qua $S$ và song song với $BC$; $BM$ không song song với $BC$ nên $BM$ cắt $d$, tức $BM$ cắt mặt phẳng $(SAD)$.`,
  { verify: `(()=>{${PAR3}${lineOf}${PYC}const M=mul(0.5,add(S,C));return [par(sub(M,O),sub(A,S)),lineParPlane(S,sub(A,S),M,B,D),par(meet(S,A,B,S,C,D),sub(D,A)),lineParPlane(B,sub(M,B),S,A,D)]})()`, ...img('tb', 15) }),
  'TH', 'Quan hệ song song trong hình chóp', 'Đường trung bình; đường thẳng song song với mặt phẳng; giao tuyến của hai mặt phẳng', ['TD', 'GT']));
{
  const u = [20, 40, 60, 80, 100, 120], n = [5, 9, 14, 8, 4];
  T1.push(L(tf(R`Thời gian tự học mỗi ngày của $40$ học sinh lớp 11A được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: phút; hàng dưới là số học sinh tương ứng):` + bang(u, n),
    [R`Giá trị đại diện của nhóm $[60;80)$ là $60$.`, R`Nhóm chứa trung vị của mẫu số liệu là nhóm $[60;80)$.`, R`Mốt của mẫu số liệu xấp xỉ bằng $69{,}1$ phút (làm tròn đến hàng phần mười).`, R`Tứ phân vị thứ nhất của mẫu số liệu xấp xỉ bằng $52{,}2$ phút (làm tròn đến hàng phần mười).`],
    [false, true, true, false],
    R`a) Sai: giá trị đại diện của nhóm $[60;80)$ là $\dfrac{60+80}{2}=70$. b) Đúng: tần số tích lũy là $5;\ 14;\ 28;\ 36;\ 40$; trung vị là trung bình cộng của giá trị thứ $20$ và $21$, đều thuộc nhóm $[60;80)$. c) Đúng: nhóm $[60;80)$ có tần số lớn nhất, $M_0=60+\dfrac{14-9}{(14-9)+(14-8)}\cdot20=60+\dfrac{100}{11}\approx69{,}1$. d) Sai: $\dfrac{n}{4}=10$, $Q_1$ thuộc nhóm $[40;60)$: $Q_1=40+\dfrac{10-5}{9}\cdot20=40+\dfrac{100}{9}\approx51{,}1$.`,
    { verify: `(()=>{const r=x=>Math.round(x*10)/10,me=${QUART}(${J(u)},${J(n)},0.5);return [(60+80)/2===60, me>=60&&me<80, r(${MODE}(${J(u)},${J(n)}))===69.1, r(${QUART}(${J(u)},${J(n)},0.25))===52.2]})()` }),
    'TH', 'Đọc và tính các số đặc trưng của mẫu số liệu ghép nhóm', 'Giá trị đại diện, trung vị, mốt, tứ phân vị của mẫu số liệu ghép nhóm', ['GT', 'GQ']));
}

T1.push(L(sa(R`Số giờ có ánh sáng mặt trời của một thành phố vào ngày thứ $t$ của một năm không nhuận được tính bởi $d(t)=4\sin\left[\dfrac{\pi}{182}(t-80)\right]+12$, với $t\in\mathbb{Z}$ và $0<t\le365$. Vào ngày thứ bao nhiêu trong năm thì thành phố có nhiều giờ ánh sáng mặt trời nhất?`, ['171'],
  R`Vì $\sin\left[\dfrac{\pi}{182}(t-80)\right]\le1$ nên $d(t)\le16$; dấu bằng xảy ra khi $\dfrac{\pi}{182}(t-80)=\dfrac{\pi}{2}+k2\pi$, tức $t=171+364k$ $(k\in\mathbb{Z})$. Với $0<t\le365$ chỉ có $t=171$. Vậy ngày thứ $171$ có nhiều giờ ánh sáng mặt trời nhất ($16$ giờ).`,
  { verify: '(()=>{let b=1;for(let t=1;t<=365;t++)if(Math.sin(Math.PI/182*(t-80))>Math.sin(Math.PI/182*(b-80)))b=t;return b})()' }),
  'VD', 'Bài toán thực tế về hàm số lượng giác', 'Hàm số y = sin x: tập giá trị, giá trị lớn nhất', ['MH', 'GQ']));
T1.push(L(sa(R`Một mẻ nuôi cấy ban đầu có $500$ con vi khuẩn. Cứ sau mỗi giờ, số vi khuẩn tăng gấp đôi. Hỏi sau $6$ giờ, mẻ nuôi cấy có bao nhiêu con vi khuẩn?`, ['32000'],
  R`Số vi khuẩn sau $1$ giờ, $2$ giờ, $3$ giờ, … lập thành cấp số nhân với số hạng đầu $u_1=500\cdot2=1000$ và công bội $q=2$. Sau $6$ giờ có $u_6=1000\cdot2^5=500\cdot2^6=32000$ con vi khuẩn.`,
  { verify: '500*2**6' }), 'TH', 'Bài toán thực tế về cấp số nhân', 'Số hạng tổng quát của cấp số nhân', ['MH', 'GQ']));
T1.push(L(sa(R`Tính giới hạn $\lim\dfrac{(2n+1)(3n-2)}{n^2+5}$.`, ['6'],
  R`$\dfrac{(2n+1)(3n-2)}{n^2+5}=\dfrac{6n^2-n-2}{n^2+5}$. Chia cả tử và mẫu cho $n^2$: $\lim\dfrac{6-\frac1n-\frac{2}{n^2}}{1+\frac{5}{n^2}}=6$.`,
  { verify: '(n=>Math.round((2*n+1)*(3*n-2)/(n*n+5)*1e5)/1e5)(1e7)' }), 'TH', 'Tính giới hạn dãy số dạng phân thức', 'Giới hạn hữu hạn của dãy số', ['GQ']));
T1.push(L(sa(R`Tính tổng $S=3+1+\dfrac13+\dfrac19+\dots+\dfrac{3}{3^{n-1}}+\dots$`, ['4,5', '4.5'],
  R`$S$ là tổng của cấp số nhân lùi vô hạn có $u_1=3$ và công bội $q=\dfrac13$ ($|q|<1$). Do đó $S=\dfrac{u_1}{1-q}=\dfrac{3}{1-\frac13}=\dfrac{9}{2}=4{,}5$.`,
  { verify: N3('3/(1-1/3)') }), 'TH', 'Tính tổng của cấp số nhân lùi vô hạn', 'Cấp số nhân lùi vô hạn và tổng của nó', ['GQ']));
T1.push(L(sa(R`Cho hình chóp $S.ABC$. Điểm $M$ thuộc cạnh $SA$ sao cho $SM=2MA$. Mặt phẳng đi qua $M$ và song song với mặt phẳng $(ABC)$ cắt các cạnh $SB$, $SC$ lần lượt tại $N$, $P$ (hình bên). Biết $BC=9$ cm. Tính độ dài đoạn thẳng $NP$ (đơn vị: cm).`, ['6'],
  R`Mặt phẳng $(MNP)\parallel(ABC)$, nên giao tuyến của chúng với mặt phẳng $(SAB)$ song song: $MN\parallel AB$; tương tự $NP\parallel BC$. Theo định lí Thalès: $\dfrac{SN}{SB}=\dfrac{SM}{SA}=\dfrac23$ và $\dfrac{NP}{BC}=\dfrac{SN}{SB}=\dfrac23$. Vậy $NP=\dfrac23\cdot9=6$ (cm).`,
  { verify: `(()=>{${PAR3}const S=[1,1,5],A=[0,0,0],B=[6,0,0],C=[2,5,0],M=add(S,mul(2/3,sub(A,S))),n=nrm(A,B,C),t=dot(sub(M,S),n)/dot(sub(B,S),n),N=add(S,mul(t,sub(B,S))),P=add(S,mul(t,sub(C,S)));return Math.round(len(sub(P,N))/len(sub(C,B))*9*1e9)/1e9})()`, ...img('tb', 21) }),
  'TH', 'Tính độ dài nhờ hai mặt phẳng song song', 'Hai mặt phẳng song song; định lí Thalès trong không gian', ['GQ', 'TD']));
{
  const u = [0, 5, 10, 15, 20, 25], n = [8, 14, 10, 6, 2];
  T1.push(L(sa(R`Thời gian chờ xe buýt của $40$ hành khách được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: phút; hàng dưới là số hành khách tương ứng):` + bang(u, n) + R`Tính trung vị của mẫu số liệu ghép nhóm trên (đơn vị: phút, làm tròn đến hàng phần trăm).`, ['9,29', '9.29'],
    R`$n=40$, tần số tích lũy: $8;\ 22;\ 32;\ 38;\ 40$. Trung vị là trung bình cộng của giá trị thứ $20$ và $21$, thuộc nhóm $[5;10)$: $M_e=5+\dfrac{20-8}{14}\cdot5=5+\dfrac{30}{7}\approx9{,}29$ (phút).`,
    { verify: r2(`${QUART}(${J(u)},${J(n)},0.5)`) }), 'TH', 'Tính trung vị của mẫu số liệu ghép nhóm', 'Trung vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}

// =====================================================================
// ĐỀ 5 — MỨC ĐỘ 2
// =====================================================================
const T2 = [];
T2.push(L(mc(R`Tập xác định của hàm số $y=\dfrac{1+\cos x}{\sin x}$ là`,
  R`$D=\mathbb{R}\setminus\{k\pi\mid k\in\mathbb{Z}\}$`, [R`$D=\mathbb{R}\setminus\left\{\dfrac{\pi}{2}+k\pi\mid k\in\mathbb{Z}\right\}$`, R`$D=\mathbb{R}\setminus\{k2\pi\mid k\in\mathbb{Z}\}$`, R`$D=\mathbb{R}\setminus\{\pi+k2\pi\mid k\in\mathbb{Z}\}$`], 0,
  R`Hàm số xác định khi $\sin x\neq0\Leftrightarrow x\neq k\pi\ (k\in\mathbb{Z})$. Phương án $\dfrac{\pi}{2}+k\pi$ là điều kiện $\cos x\neq0$; phương án $k2\pi$ bỏ sót các điểm $\pi+k2\pi$ (cũng làm $\sin x=0$); phương án $\pi+k2\pi$ là giải nhầm điều kiện $1+\cos x\neq0$ ở tử.`,
  { chk: ['Math.abs(Math.sin(3*Math.PI))<1e-9&&Math.abs(Math.sin(Math.PI/2))>0.5?1:0', 1] }), 'TH', 'Tìm tập xác định của hàm số lượng giác', 'Hàm số y = tan x, y = cot x và tập xác định của hàm số lượng giác', ['TD']));
T2.push(L(mc(R`Nghiệm của phương trình $\tan\left(x+\dfrac{\pi}{6}\right)=\sqrt3$ là`,
  R`$x=\dfrac{\pi}{6}+k\pi\ (k\in\mathbb{Z})$`, [R`$x=\dfrac{\pi}{3}+k\pi\ (k\in\mathbb{Z})$`, R`$x=\dfrac{\pi}{6}+k2\pi\ (k\in\mathbb{Z})$`, R`$x=\dfrac{\pi}{2}+k\pi\ (k\in\mathbb{Z})$`], 3,
  R`$\tan\left(x+\dfrac{\pi}{6}\right)=\tan\dfrac{\pi}{3}\Leftrightarrow x+\dfrac{\pi}{6}=\dfrac{\pi}{3}+k\pi\Leftrightarrow x=\dfrac{\pi}{6}+k\pi\ (k\in\mathbb{Z})$. Phương án $\dfrac{\pi}{3}+k\pi$ quên trừ $\dfrac{\pi}{6}$; phương án $\dfrac{\pi}{2}+k\pi$ là cộng thêm $\dfrac{\pi}{6}$ thay vì trừ đi (khi đó $\tan\left(x+\dfrac{\pi}{6}\right)=\tan\dfrac{2\pi}{3}=-\sqrt3$); phương án $k2\pi$ sai chu kì (hàm tang có chu kì $\pi$).`,
  { chk: ['Math.tan(Math.PI/6+Math.PI+Math.PI/6)-Math.sqrt(3)', 0] }), 'TH', 'Giải phương trình lượng giác cơ bản', 'Phương trình tan x = tan α', ['GQ']));
T2.push(L(mc(R`Rút gọn biểu thức $A=\sin(\pi-x)+\cos\left(\dfrac{\pi}{2}-x\right)+\sin(\pi+x)$ ta được`,
  R`$A=\sin x$`, [R`$A=3\sin x$`, R`$A=-\sin x$`, '$A=0$'], 1,
  R`$\sin(\pi-x)=\sin x$, $\cos\left(\dfrac{\pi}{2}-x\right)=\sin x$, $\sin(\pi+x)=-\sin x$. Do đó $A=\sin x+\sin x-\sin x=\sin x$. Phương án $3\sin x$ là quên dấu của $\sin(\pi+x)$.`,
  { chk: ['Math.sin(Math.PI-0.7)+Math.cos(Math.PI/2-0.7)+Math.sin(Math.PI+0.7)-Math.sin(0.7)', 0] }), 'TH', 'Rút gọn biểu thức lượng giác', 'Giá trị lượng giác của các góc có liên quan đặc biệt', ['GQ']));
T2.push(L(mc(R`Cho dãy số $(u_n)$ xác định bởi $u_1=2$ và $u_{n+1}=2u_n-1$ với mọi $n\ge1$. Số hạng $u_4$ bằng`,
  '$9$', ['$5$', '$17$', '$7$'], 2,
  R`$u_2=2\cdot2-1=3$, $u_3=2\cdot3-1=5$, $u_4=2\cdot5-1=9$. Phương án $5$ là $u_3$; phương án $17$ là $u_5$.`,
  { verify: '(()=>{let u=2;for(let n=1;n<4;n++)u=2*u-1;return u})()' }), 'TH', 'Tìm số hạng của dãy số cho bởi hệ thức truy hồi', 'Dãy số cho bằng hệ thức truy hồi', ['GQ']));
T2.push(L(mc(R`Cho cấp số cộng $(u_n)$ có $u_1=-3$ và tổng $10$ số hạng đầu tiên $S_{10}=105$. Công sai $d$ của cấp số cộng là`,
  '$3$', [R`$\dfrac83$`, '$4$', '$2$'], 0,
  R`$S_{10}=\dfrac{10\left(2u_1+9d\right)}{2}=5(-6+9d)=105\Leftrightarrow-6+9d=21\Leftrightarrow d=3$. Phương án $\dfrac83$ là dùng nhầm $S_{10}=5(u_1+9d)$.`,
  { verify: '(()=>{for(let d=-10;d<=10;d+=0.5){let s=0;for(let k=0;k<10;k++)s+=-3+k*d;if(s===105)return d}})()' }), 'TH', 'Tìm công sai từ tổng các số hạng', 'Tổng n số hạng đầu của cấp số cộng', ['GQ']));
T2.push(L(mc(R`Cho cấp số nhân $(u_n)$ có $u_1=2$ và $u_4=-54$. Tổng $5$ số hạng đầu tiên của cấp số nhân đó bằng`,
  '$122$', ['$-122$', '$242$', '$162$'], 1,
  R`$u_4=u_1q^3\Rightarrow q^3=-27\Rightarrow q=-3$. $S_5=u_1\cdot\dfrac{1-q^5}{1-q}=2\cdot\dfrac{1+243}{4}=122$. Phương án $242$ là lấy nhầm $q=3$; phương án $162$ là $u_5=2\cdot(-3)^4$.`,
  { verify: '[0,1,2,3,4].reduce((s,k)=>s+2*(-3)**k,0)' }), 'TH', 'Tính tổng các số hạng của cấp số nhân', 'Số hạng tổng quát và tổng n số hạng đầu của cấp số nhân', ['GQ']));
T2.push(L(mc(R`Giới hạn $\lim\dfrac{\sqrt{4n^2+1}-n}{3n+2}$ bằng`,
  R`$\dfrac13$`, ['$1$', R`$\dfrac23$`, '$0$'], 3,
  R`Chia cả tử và mẫu cho $n$: $\lim\dfrac{\sqrt{4+\frac{1}{n^2}}-1}{3+\frac2n}=\dfrac{2-1}{3}=\dfrac13$. Phương án $\dfrac23$ là quên số hạng $-n$ ở tử; phương án $1$ là đưa nhầm $\sqrt{4n^2}=4n$.`,
  { chk: ['(n=>Math.round((Math.sqrt(4*n*n+1)-n)/(3*n+2)*1e6)/1e6)(1e8)', 0.333333] }), 'TH', 'Tính giới hạn dãy số chứa căn thức', 'Giới hạn hữu hạn của dãy số', ['GQ']));
{
  const u = [0, 1, 2, 3, 4, 5], n = [6, 15, 20, 7, 2];
  T2.push(L(mc(R`Thời gian sử dụng mạng xã hội mỗi ngày của $50$ học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: giờ; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Mốt của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần trăm) là`,
    R`$2{,}28$`, [R`$2{,}5$`, R`$2{,}72$`, R`$2{,}25$`], 2,
    R`Nhóm $[2;3)$ có tần số lớn nhất ($20$). $M_0=2+\dfrac{20-15}{(20-15)+(20-7)}\cdot1=2+\dfrac{5}{18}\approx2{,}28$ (giờ). Phương án $2{,}5$ là giá trị đại diện của nhóm $[2;3)$; phương án $2{,}72$ là đổi chỗ hai hiệu tần số ($2+\frac{13}{18}$).`,
    { verify: r2(`${MODE}(${J(u)},${J(n)})`) }), 'TH', 'Tính mốt của mẫu số liệu ghép nhóm', 'Mốt của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}
T2.push(L(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang với $AB\parallel CD$. Gọi $I$ là giao điểm của $AD$ và $BC$ (hình bên). Giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ là`,
  R`đường thẳng đi qua $S$ và song song với $AB$`, [R`đường thẳng $SI$`, R`đường thẳng đi qua $S$ và song song với $AD$`, R`đường thẳng $SO$, với $O$ là giao điểm của $AC$ và $BD$`], 1,
  R`Hai mặt phẳng $(SAB)$ và $(SCD)$ có điểm chung $S$ và lần lượt chứa hai đường thẳng song song $AB$, $CD$, nên giao tuyến của chúng là đường thẳng đi qua $S$ và song song với $AB$ (và $CD$). Đường thẳng $SI$ là giao tuyến của $(SAD)$ và $(SBC)$; đường thẳng $SO$ là giao tuyến của $(SAC)$ và $(SBD)$.`,
  img('kha', 9)), 'TH', 'Tìm giao tuyến của hai mặt phẳng chứa hai đường thẳng song song', 'Hai đường thẳng song song; định lí về giao tuyến của ba mặt phẳng', ['TD', 'GT']));
T2.push(L(mc(R`Cho tứ diện $ABCD$. Gọi $G_1$, $G_2$ lần lượt là trọng tâm của các tam giác $ABC$, $ABD$ (hình bên). Khẳng định nào sau đây đúng?`,
  R`$G_1G_2\parallel(BCD)$`, [R`$G_1G_2\parallel AB$`, R`$G_1G_2$ cắt mặt phẳng $(ACD)$`, R`$G_1G_2\parallel BC$`], 0,
  R`Gọi $M$ là trung điểm của $AB$. Khi đó $G_1\in CM$, $G_2\in DM$ và $\dfrac{MG_1}{MC}=\dfrac{MG_2}{MD}=\dfrac13$, nên $G_1G_2\parallel CD$ (định lí Thalès đảo trong tam giác $MCD$). Vì $CD\subset(BCD)$ và $G_1G_2\not\subset(BCD)$ nên $G_1G_2\parallel(BCD)$. Tương tự $G_1G_2\parallel(ACD)$, nên phương án "cắt $(ACD)$" sai; $G_1G_2$ song song với $CD$ nên không song song với $AB$ hay $BC$.`,
  { chk: [`(()=>{${PAR3}const A=[0,0,4],B=[0,0,0],C=[5,0,0],D=[1,4,0],G1=mul(1/3,add(add(A,B),C)),G2=mul(1/3,add(add(A,B),D)),u=sub(G2,G1);return [lineParPlane(G1,u,B,C,D),par(u,sub(B,A)),!lineParPlane(G1,u,A,C,D),par(u,sub(C,B))]})()`, [true, false, false, false]], ...img('kha', 10) }),
  'TH', 'Chứng minh đường thẳng song song với mặt phẳng', 'Trọng tâm tam giác; đường thẳng song song với mặt phẳng', ['TD', 'GT']));
T2.push(L(mc(R`Xét phép chiếu song song có phương chiếu không song song với các đường thẳng và các mặt phẳng chứa hình đang xét. Khẳng định nào sau đây đúng?`,
  'Hình chiếu song song của một hình bình hành là một hình bình hành.', ['Hình chiếu song song của một hình vuông luôn là một hình vuông.', 'Phép chiếu song song không giữ nguyên tỉ số độ dài của hai đoạn thẳng nằm trên cùng một đường thẳng.', 'Hình chiếu song song của hai đường thẳng chéo nhau luôn là hai đường thẳng song song.'], 2,
  R`Phép chiếu song song biến hai đường thẳng song song thành hai đường thẳng song song (hoặc trùng nhau), nên hình bình hành biến thành hình bình hành. Phép chiếu song song không giữ góc và độ dài nên hình vuông có thể biến thành hình bình hành bất kì; nó giữ nguyên tỉ số độ dài của hai đoạn thẳng cùng nằm trên một đường thẳng; hình chiếu của hai đường thẳng chéo nhau có thể là hai đường thẳng cắt nhau.`), 'TH', 'Tính chất của phép chiếu song song', 'Phép chiếu song song và hình biểu diễn của một hình không gian', ['TD']));
T2.push(L(mc(R`Cho hình lăng trụ tam giác $ABC.A'B'C'$. Gọi $M$, $M'$ lần lượt là trung điểm của các cạnh $BC$, $B'C'$ (hình bên). Khẳng định nào sau đây sai?`,
  R`$MM'\parallel(ABC)$`, [R`$MM'\parallel AA'$`, R`Tứ giác $AMM'A'$ là hình bình hành`, R`$AM\parallel A'M'$`], 3,
  R`$BCC'B'$ là hình bình hành, $M$, $M'$ là trung điểm của $BC$, $B'C'$ nên $MM'\parallel BB'\parallel AA'$ và $MM'=BB'=AA'$; do đó $AMM'A'$ là hình bình hành và $AM\parallel A'M'$. Đường thẳng $MM'$ đi qua điểm $M$ thuộc mặt phẳng $(ABC)$ nên không song song với $(ABC)$: khẳng định "$MM'\parallel(ABC)$" sai.`,
  img('kha', 12)), 'TH', 'Quan hệ song song trong hình lăng trụ', 'Hình lăng trụ; hai đường thẳng song song; đường thẳng song song với mặt phẳng', ['TD', 'GT']));

T2.push(L(tf(R`Cho phương trình $2\sin^2x+\sin x-1=0$.`,
  [R`Đặt $t=\sin x$, phương trình trở thành $2t^2+t-1=0$ và có hai nghiệm $t=\dfrac12$, $t=-1$.`, R`Phương trình có các nghiệm $x=-\dfrac{\pi}{2}+k2\pi\ (k\in\mathbb{Z})$.`, R`Phương trình có $4$ nghiệm thuộc đoạn $[0;2\pi]$.`, R`Tổng các nghiệm thuộc đoạn $[0;2\pi]$ của phương trình bằng $\dfrac{5\pi}{2}$.`],
  [true, true, false, true],
  R`a) Đúng: $2t^2+t-1=(2t-1)(t+1)=0\Leftrightarrow t=\dfrac12$ hoặc $t=-1$ (đều thuộc $[-1;1]$). b) Đúng: $\sin x=-1\Leftrightarrow x=-\dfrac{\pi}{2}+k2\pi$. c) Sai: trên $[0;2\pi]$, $\sin x=\dfrac12$ cho $x=\dfrac{\pi}{6}$, $x=\dfrac{5\pi}{6}$; $\sin x=-1$ cho $x=\dfrac{3\pi}{2}$. Phương trình có $3$ nghiệm. d) Đúng: $\dfrac{\pi}{6}+\dfrac{5\pi}{6}+\dfrac{3\pi}{2}=\pi+\dfrac{3\pi}{2}=\dfrac{5\pi}{2}$.`,
  { verify: `(()=>{const f=x=>2*Math.sin(x)**2+Math.sin(x)-1,near=(a,b)=>Math.abs(a-b)<1e-9,r=[Math.asin(0.5),Math.PI-Math.asin(0.5),3*Math.PI/2];let mx=-9;for(let i=0;i<=200000;i++)mx=Math.max(mx,f(3*Math.PI/2+(i-100000)*1e-6));const c=${SIGNCH('x=>2*Math.sin(x)**2+Math.sin(x)-1','0','2*Math.PI')}+(r.every(x=>near(f(x),0))&&mx<=1e-12?1:0);return [near(2*0.25+0.5-1,0)&&near(2-1-1,0), near(f(-Math.PI/2+2*Math.PI),0), c===4, near(r.reduce((s,x)=>s+x,0),5*Math.PI/2)]})()` }),
  'VD', 'Giải phương trình lượng giác quy về bậc hai', 'Phương trình sin x = m; đặt ẩn phụ; nghiệm trên một đoạn', ['GQ', 'TD']));
T2.push(L(tf(R`Năm $2026$, dân số của một xã là $20\,000$ người. Giả sử mỗi năm dân số của xã tăng thêm $1{,}5\%$ so với năm trước.`,
  [R`Dân số của xã năm $2027$ là $20\,300$ người.`, R`Dân số của xã năm $2026+n$ là $20\,000\cdot1{,}015^n$ người.`, R`Dân số của xã năm $2036$ là khoảng $23\,100$ người (làm tròn đến hàng trăm).`, R`Năm $2040$ là năm đầu tiên dân số của xã vượt quá $24\,000$ người.`],
  [true, true, false, false],
  R`a) Đúng: $20\,000\cdot1{,}015=20\,300$. b) Đúng: dân số các năm $2026$, $2027$, … lập thành cấp số nhân với công bội $1{,}015$. c) Sai: năm $2036$ ứng với $n=10$: $20\,000\cdot1{,}015^{10}\approx23\,211$, làm tròn đến hàng trăm là $23\,200$ người. d) Sai: $20\,000\cdot1{,}015^{12}\approx23\,912<24\,000$ và $20\,000\cdot1{,}015^{13}\approx24\,271>24\,000$, nên năm đầu tiên vượt $24\,000$ người là năm $2026+13=2039$.`,
  { verify: '(()=>{const p=n=>20000*1.015**n;let k=0;while(p(k)<=24000)k++;return [Math.abs(p(1)-20300)<1e-6, true&&Math.abs(p(3)-20000*1.015*1.015*1.015)<1e-9, Math.round(p(10)/100)*100===23100, 2026+k===2040]})()' }),
  'VD', 'Bài toán tăng trưởng dân số', 'Cấp số nhân; số hạng tổng quát của cấp số nhân', ['MH', 'GQ', 'CC']));
T2.push(L(tf(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang với $AD\parallel BC$ và $AD=2BC$. Gọi $O$ là giao điểm của $AC$ và $BD$, $M$ là điểm trên cạnh $SC$ sao cho $SM=2MC$ (hình bên).`,
  [R`$OA=2OC$.`, R`$OM\parallel SB$.`, R`$OM\parallel(SAB)$.`, R`Giao tuyến của hai mặt phẳng $(SAD)$ và $(SBC)$ là đường thẳng đi qua $S$ và song song với $AB$.`],
  [true, false, true, false],
  R`a) Đúng: $AD\parallel BC$ nên tam giác $OAD$ đồng dạng với tam giác $OCB$, suy ra $\dfrac{OA}{OC}=\dfrac{AD}{BC}=2$. b) Sai: từ a) có $\dfrac{CO}{CA}=\dfrac13=\dfrac{CM}{CS}$, nên $OM\parallel SA$ (định lí Thalès đảo trong tam giác $SAC$); $OM$ và $SB$ không song song. c) Đúng: $OM\parallel SA\subset(SAB)$ và $OM\not\subset(SAB)$. d) Sai: hai mặt phẳng có điểm chung $S$ và lần lượt chứa $AD\parallel BC$, nên giao tuyến là đường thẳng đi qua $S$ và song song với $AD$.`,
  { verify: `(()=>{${PAR3}${lineOf}const A=[0,0,0],D=[4,0,0],B=[1,2,0],C=[3,2,0],S=[1,1,3],t=(()=>{const u=sub(C,A),v=sub(D,B),w=sub(B,A);return (w[0]*v[1]-w[1]*v[0])/(u[0]*v[1]-u[1]*v[0])})(),O=add(A,mul(t,sub(C,A))),M=add(S,mul(2/3,sub(C,S)));return [near(len(sub(A,O)),2*len(sub(C,O))),par(sub(M,O),sub(B,S)),lineParPlane(O,sub(M,O),S,A,B),par(meet(S,A,D,S,B,C),sub(B,A))]})()`, ...img('kha', 15) }),
  'VD', 'Quan hệ song song trong hình chóp đáy hình thang', 'Định lí Thalès; đường thẳng song song với mặt phẳng; giao tuyến của hai mặt phẳng', ['TD', 'GT']));
{
  const u = [10, 14, 18, 22, 26, 30], n = [5, 12, 16, 11, 6];
  T2.push(L(tf(R`Chiều cao của $50$ cây giống trong một vườn ươm được cho trong bảng sau (hàng trên là các nhóm chiều cao, đơn vị: cm; hàng dưới là số cây tương ứng):` + bang(u, n),
    [R`Chiều cao trung bình của $50$ cây giống là $20{,}08$ cm.`, R`Nhóm chứa tứ phân vị thứ ba là nhóm $[26;30)$.`, R`Tứ phân vị thứ nhất của mẫu số liệu là $Q_1=16{,}5$ cm.`, R`Trung vị của mẫu số liệu là $M_e=20$ cm.`],
    [true, false, true, true],
    R`Giá trị đại diện các nhóm: $12;\ 16;\ 20;\ 24;\ 28$; tần số tích lũy: $5;\ 17;\ 33;\ 44;\ 50$. a) Đúng: $\bar x=\dfrac{5\cdot12+12\cdot16+16\cdot20+11\cdot24+6\cdot28}{50}=\dfrac{1004}{50}=20{,}08$. b) Sai: $\dfrac{3n}{4}=37{,}5$, mà $33<37{,}5\le44$ nên $Q_3$ thuộc nhóm $[22;26)$. c) Đúng: $\dfrac{n}{4}=12{,}5$, $Q_1$ thuộc nhóm $[14;18)$: $Q_1=14+\dfrac{12{,}5-5}{12}\cdot4=16{,}5$. d) Đúng: $\dfrac n2=25$, $M_e$ thuộc nhóm $[18;22)$: $M_e=18+\dfrac{25-17}{16}\cdot4=20$.`,
    { verify: `(()=>{const q=p=>${QUART}(${J(u)},${J(n)},p),n=(a,b)=>Math.abs(a-b)<1e-9,q3=q(0.75);return [n(${STAT}(${J(u)},${J(n)}).m,20.08), q3>=26&&q3<30, n(q(0.25),16.5), n(q(0.5),20)]})()` }),
    'VD', 'Tính các số đặc trưng của mẫu số liệu ghép nhóm', 'Số trung bình, trung vị, tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}

T2.push(L(sa(R`Nhiệt độ ngoài trời (đơn vị: $^\circ$C) của một thành phố vào thời điểm $t$ giờ trong một ngày được mô hình hóa bởi $T(t)=25+4\sin\dfrac{\pi(t-9)}{12}$, với $0\le t<24$. Nhiệt độ cao nhất trong ngày đạt được vào lúc mấy giờ?`, ['15'],
  R`Vì $\sin\dfrac{\pi(t-9)}{12}\le1$ nên $T(t)\le29$; dấu bằng xảy ra khi $\dfrac{\pi(t-9)}{12}=\dfrac{\pi}{2}+k2\pi\Leftrightarrow t=15+24k$. Với $0\le t<24$ chỉ có $t=15$. Nhiệt độ cao nhất ($29^\circ$C) đạt được lúc $15$ giờ.`,
  { verify: '(()=>{let b=0;for(let i=0;i<24000;i++){const t=i/1000;if(Math.sin(Math.PI*(t-9)/12)>Math.sin(Math.PI*(b-9)/12))b=t}return Math.round(b*1e6)/1e6})()' }),
  'VD', 'Bài toán thực tế về hàm số lượng giác', 'Hàm số y = sin x: giá trị lớn nhất; phương trình sin x = 1', ['MH', 'GQ']));
T2.push(L(sa(R`Một đội thợ khoan giếng tính tiền công như sau: mét khoan đầu tiên giá $80$ nghìn đồng, mỗi mét khoan tiếp theo giá cao hơn mét liền trước $5$ nghìn đồng. Hỏi khoan một cái giếng sâu $20$ m thì tiền công là bao nhiêu nghìn đồng?`, ['2550'],
  R`Giá của các mét khoan lập thành cấp số cộng với $u_1=80$, $d=5$. Tiền công khoan $20$ m là $S_{20}=\dfrac{20\left(2u_1+19d\right)}{2}=10\cdot(160+95)=2550$ (nghìn đồng).`,
  { verify: '(()=>{let s=0;for(let k=0;k<20;k++)s+=80+5*k;return s})()' }), 'VD', 'Bài toán thực tế về cấp số cộng', 'Tổng n số hạng đầu của cấp số cộng', ['MH', 'GQ']));
T2.push(L(sa(R`Tìm số thực $a$ để $\lim\dfrac{an^2+3n}{2n^2-1}=3$.`, ['6'],
  R`Chia cả tử và mẫu cho $n^2$: $\lim\dfrac{a+\frac3n}{2-\frac{1}{n^2}}=\dfrac a2$. Từ $\dfrac a2=3$ suy ra $a=6$.`,
  { verify: '(()=>{for(let a=-20;a<=20;a++){if(Math.abs((a*1e8*1e8+3e8)/(2e16-1)-3)<1e-6)return a}})()' }), 'TH', 'Tìm tham số khi biết giới hạn của dãy số', 'Giới hạn hữu hạn của dãy số', ['GQ', 'TD']));
T2.push(L(sa(R`Cho hình vuông $C_1$ có cạnh bằng $4$. Nối trung điểm bốn cạnh của $C_1$ được hình vuông $C_2$; nối trung điểm bốn cạnh của $C_2$ được hình vuông $C_3$; cứ tiếp tục như vậy mãi. Tính tổng diện tích của tất cả các hình vuông $C_1$, $C_2$, $C_3$, …`, ['32'],
  R`Cạnh của $C_2$ bằng $\dfrac{4}{\sqrt2}$, nên diện tích của mỗi hình vuông bằng $\dfrac12$ diện tích hình vuông liền trước. Diện tích các hình vuông lập thành cấp số nhân lùi vô hạn với $u_1=16$, $q=\dfrac12$. Tổng diện tích là $S=\dfrac{16}{1-\frac12}=32$.`,
  { verify: '(()=>{let s=0,a=16;for(let k=0;k<200;k++){s+=a;a/=2}return Math.round(s*1e9)/1e9})()' }), 'VD', 'Bài toán thực tế về cấp số nhân lùi vô hạn', 'Tổng của cấp số nhân lùi vô hạn', ['MH', 'GQ']));
T2.push(L(sa(R`Cho tứ diện $ABCD$ có $AB=6$, $CD=9$. Điểm $M$ thuộc cạnh $AC$ sao cho $AM=2MC$. Mặt phẳng $(\alpha)$ đi qua $M$, song song với $AB$ và $CD$, cắt các cạnh $BC$, $BD$, $AD$ lần lượt tại $N$, $P$, $Q$ (hình bên). Tính chu vi của tứ giác $MNPQ$.`, ['16'],
  R`$(\alpha)\parallel AB$ nên $MN\parallel AB$ và $PQ\parallel AB$; $(\alpha)\parallel CD$ nên $MQ\parallel CD$ và $NP\parallel CD$. Do đó $MNPQ$ là hình bình hành. Trong tam giác $ABC$: $\dfrac{MN}{AB}=\dfrac{CM}{CA}=\dfrac13$, $MN=2$. Trong tam giác $ACD$: $\dfrac{MQ}{CD}=\dfrac{AM}{AC}=\dfrac23$, $MQ=6$. Chu vi $MNPQ$ bằng $2(MN+MQ)=2(2+6)=16$.`,
  { verify: `(()=>{${PAR3}const A=[0,0,6],B=[6,0,0],C=[0,5,0],D=[3,4,2],sc=6/len(sub(B,A)),sd=9/len(sub(D,C));const M=add(A,mul(2/3,sub(C,A))),n=cr(sub(B,A),sub(D,C)),hit=(P,Q)=>{const t=dot(sub(M,P),n)/dot(sub(Q,P),n);return add(P,mul(t,sub(Q,P)))},N=hit(C,B),P=hit(B,D),Q=hit(A,D);return Math.round((len(sub(N,M))*sc+len(sub(Q,M))*sd)*2*1e9)/1e9})()`, ...img('kha', 21) }),
  'VD', 'Thiết diện song song với hai đường thẳng chéo nhau', 'Đường thẳng song song với mặt phẳng; định lí Thalès; thiết diện', ['GQ', 'TD']));
{
  const u = [0, 5, 10, 15, 20, 25], n = [4, 9, 15, 8, 4];
  T2.push(L(sa(R`Quãng đường chạy bộ mỗi tuần của $40$ người được cho trong bảng sau (hàng trên là các nhóm quãng đường, đơn vị: km; hàng dưới là số người tương ứng):` + bang(u, n) + R`Tính tứ phân vị thứ ba $Q_3$ của mẫu số liệu ghép nhóm trên (đơn vị: km).`, ['16,25', '16.25'],
    R`$n=40$, tần số tích lũy: $4;\ 13;\ 28;\ 36;\ 40$. $\dfrac{3n}{4}=30$, mà $28<30\le36$ nên $Q_3$ thuộc nhóm $[15;20)$: $Q_3=15+\dfrac{30-28}{8}\cdot5=16{,}25$ (km).`,
    { verify: `${QUART}(${J(u)},${J(n)},0.75)` }), 'VD', 'Tính tứ phân vị của mẫu số liệu ghép nhóm', 'Tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}

// =====================================================================
// ĐỀ 6 — MỨC ĐỘ 3
// =====================================================================
const T3 = [];
T3.push(L(mc(R`Giá trị lớn nhất của hàm số $y=\sin x+\sqrt3\cos x$ bằng`,
  '$2$', [R`$1+\sqrt3$`, R`$\sqrt3$`, '$4$'], 1,
  R`$y=2\left(\dfrac12\sin x+\dfrac{\sqrt3}{2}\cos x\right)=2\left(\sin x\cos\dfrac{\pi}{3}+\cos x\sin\dfrac{\pi}{3}\right)=2\sin\left(x+\dfrac{\pi}{3}\right)\le2$, dấu bằng khi $x=\dfrac{\pi}{6}+k2\pi$. Phương án $1+\sqrt3$ là cộng giá trị lớn nhất của từng số hạng, nhưng $\sin x$ và $\cos x$ không đồng thời bằng $1$.`,
  { chk: ['(()=>{let m=-9;for(let i=0;i<100000;i++){const x=2*Math.PI*i/100000;m=Math.max(m,Math.sin(x)+Math.sqrt(3)*Math.cos(x))}return Math.round(m*1e6)/1e6})()', 2] }), 'VD', 'Tìm giá trị lớn nhất của biểu thức lượng giác', 'Công thức cộng; tập giá trị của hàm số y = sin x', ['TD', 'GQ']));
T3.push(L(mc(R`Tổng các nghiệm thuộc đoạn $[0;2\pi]$ của phương trình $\cos2x=\cos\left(x+\dfrac{\pi}{3}\right)$ bằng`,
  R`$4\pi$`, [R`$\dfrac{11\pi}{3}$`, R`$\dfrac{35\pi}{9}$`, R`$3\pi$`], 0,
  R`$\cos2x=\cos\left(x+\dfrac{\pi}{3}\right)\Leftrightarrow2x=x+\dfrac{\pi}{3}+k2\pi$ hoặc $2x=-x-\dfrac{\pi}{3}+k2\pi$, tức $x=\dfrac{\pi}{3}+k2\pi$ hoặc $x=-\dfrac{\pi}{9}+\dfrac{k2\pi}{3}$. Trên $[0;2\pi]$: họ thứ nhất cho $\dfrac{\pi}{3}$; họ thứ hai cho $\dfrac{5\pi}{9}$, $\dfrac{11\pi}{9}$, $\dfrac{17\pi}{9}$. Tổng các nghiệm: $\dfrac{3\pi+5\pi+11\pi+17\pi}{9}=4\pi$. Phương án $\dfrac{11\pi}{3}$ bỏ sót họ nghiệm thứ nhất; phương án $\dfrac{35\pi}{9}$ tính thêm $-\dfrac{\pi}{9}\notin[0;2\pi]$.`,
  { chk: ['(()=>{const f=x=>Math.cos(2*x)-Math.cos(x+Math.PI/3),N=400000;let s=0;for(let i=0;i<N;i++){const a=2*Math.PI*i/N,b=2*Math.PI*(i+1)/N;if(f(a)*f(b)<0)s+=(a+b)/2}return Math.round(s/Math.PI*1e4)/1e4})()', 4] }), 'VD', 'Tính tổng các nghiệm của phương trình lượng giác trên một đoạn', 'Phương trình cos u = cos v; nghiệm thuộc một đoạn', ['GQ', 'TD']));
T3.push(L(mc(R`Ba số dương theo thứ tự lập thành một cấp số nhân có tích bằng $216$ và tổng bằng $21$. Số lớn nhất trong ba số đó là`,
  '$12$', ['$9$', '$15$', '$6$'], 3,
  R`Gọi ba số là $\dfrac bq$, $b$, $bq$ ($b>0$, $q>0$). Tích $b^3=216\Rightarrow b=6$. Khi đó $\dfrac6q+6q=15\Leftrightarrow2q^2-5q+2=0\Leftrightarrow q=2$ hoặc $q=\dfrac12$. Ba số là $3;\ 6;\ 12$ (hoặc $12;\ 6;\ 3$). Số lớn nhất là $12$. Phương án $6$ là số hạng giữa.`,
  { verify: '(()=>{for(let a=1;a<=21;a++)for(let c=a;c<=21;c++){const b=21-a-c;if(b>0&&a*b*c===216&&b*b===a*c)return c}})()' }), 'VD', 'Tìm các số hạng của cấp số nhân từ tổng và tích', 'Tính chất ba số hạng liên tiếp của cấp số nhân', ['TD', 'GQ']));
T3.push(L(mc(R`Giới hạn $\lim\dfrac{1+2+3+\dots+n}{n^2+1}$ bằng`,
  R`$\dfrac12$`, ['$1$', '$0$', R`$+\infty$`], 2,
  R`$1+2+\dots+n=\dfrac{n(n+1)}{2}$ (tổng của cấp số cộng), nên $\lim\dfrac{n^2+n}{2\left(n^2+1\right)}=\lim\dfrac{1+\frac1n}{2+\frac{2}{n^2}}=\dfrac12$. Phương án $0$ là tính giới hạn từng số hạng $\dfrac{k}{n^2+1}\to0$ rồi cộng lại, sai vì số số hạng tăng theo $n$.`,
  { chk: ['(n=>Math.round(n*(n+1)/2/(n*n+1)*1e6)/1e6)(1e7)', 0.5] }), 'VD', 'Tính giới hạn của dãy số có tổng', 'Tổng n số hạng đầu của cấp số cộng; giới hạn của dãy số', ['TD', 'GQ']));
T3.push(L(mc(R`Biết $\lim\left(\sqrt{an^2+3n}-2n\right)=b$, với $a$, $b$ là các số thực và $b$ hữu hạn. Giá trị của $a+b$ bằng`,
  R`$\dfrac{19}{4}$`, [R`$\dfrac{11}{2}$`, '$4$', '$7$'], 1,
  R`Nếu $a>4$ thì $\sqrt{an^2+3n}-2n=n\left(\sqrt{a+\frac3n}-2\right)\to+\infty$; nếu $0\le a<4$ thì giới hạn là $-\infty$ (với $a<0$ biểu thức không xác định khi $n$ lớn). Vậy $a=4$, khi đó $\sqrt{4n^2+3n}-2n=\dfrac{3n}{\sqrt{4n^2+3n}+2n}=\dfrac{3}{\sqrt{4+\frac3n}+2}\to\dfrac34$. Do đó $b=\dfrac34$ và $a+b=\dfrac{19}{4}$. Phương án $\dfrac{11}{2}$ ứng với $b=\dfrac32$ (quên số hạng $2n$ ở mẫu sau khi nhân liên hợp).`,
  { chk: ['(n=>4+Math.round((Math.sqrt(4*n*n+3*n)-2*n)*1e5)/1e5)(1e7)', 19 / 4] }), 'VDC', 'Tìm tham số để giới hạn dãy số hữu hạn', 'Giới hạn hữu hạn, giới hạn vô cực của dãy số; nhân liên hợp', ['TD', 'GQ']));
{
  const u = [0, 10, 20, 30, 40, 50];
  T3.push(L(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $x$ là số nguyên dương và $x<15$):` + R`$$\begin{array}{|c|c|c|c|c|}\hline [0;10) & [10;20) & [20;30) & [30;40) & [40;50) \\\hline 5 & x & 15 & 10 & 4 \\\hline\end{array}$$` + R`Biết mốt của mẫu số liệu bằng $25$. Giá trị của $x$ là`,
    '$10$', ['$5$', '$12$', '$8$'], 0,
    R`Vì $x<15$ nên nhóm $[20;30)$ có tần số lớn nhất. $M_0=20+\dfrac{15-x}{(15-x)+(15-10)}\cdot10=25\Leftrightarrow\dfrac{15-x}{20-x}=\dfrac12\Leftrightarrow30-2x=20-x\Leftrightarrow x=10$.`,
    { verify: `(()=>{for(let x=1;x<15;x++)if(Math.abs(${MODE}(${J(u)},[5,x,15,10,4])-25)<1e-9)return x})()` }), 'VD', 'Tìm tần số chưa biết từ mốt', 'Mốt của mẫu số liệu ghép nhóm', ['TD', 'GQ']));
}
T3.push(L(mc(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$, $N$ lần lượt là trung điểm của $SA$, $SC$. Mặt phẳng $(BMN)$ cắt cạnh $SD$ tại $P$ (hình bên). Tỉ số $\dfrac{SP}{SD}$ bằng`,
  R`$\dfrac13$`, [R`$\dfrac12$`, R`$\dfrac23$`, R`$\dfrac14$`], 3,
  R`Gọi $O$ là tâm hình bình hành. $MN$ là đường trung bình của tam giác $SAC$ nên cắt $SO$ tại trung điểm $I$ của $SO$. Trong mặt phẳng $(SBD)$, $P$ là giao điểm của $BI$ và $SD$. Kẻ $OK\parallel BP$ ($K\in SD$): vì $O$ là trung điểm $BD$ nên $K$ là trung điểm $PD$; vì $I$ là trung điểm $SO$ và $IP\parallel OK$ nên $P$ là trung điểm $SK$. Do đó $SP=PK=KD$, tức $\dfrac{SP}{SD}=\dfrac13$.`,
  { chk: [`(()=>{${PAR3}${PYC}const M=mul(0.5,add(S,A)),N=mul(0.5,add(S,C)),n=nrm(B,M,N),t=dot(sub(B,S),n)/dot(sub(D,S),n);return Math.round(t*1e9)/1e9})()`, 1 / 3], ...img('gioi', 7) }),
  'VD', 'Tìm giao điểm của đường thẳng và mặt phẳng, tính tỉ số', 'Giao điểm của đường thẳng và mặt phẳng; đường trung bình; định lí Thalès', ['TD', 'GQ']));
T3.push(L(mc(R`Cho hình lăng trụ tam giác $ABC.A'B'C'$. Gọi $H$ là trung điểm của cạnh $A'B'$ (hình bên). Đường thẳng $B'C$ song song với mặt phẳng nào sau đây?`,
  R`$(AHC')$`, [R`$(ABC')$`, R`$(A'BC')$`, R`$(BHC')$`], 0,
  R`Gọi $O$ là giao điểm của $AC'$ và $A'C$ ($O$ là tâm hình bình hành $ACC'A'$, nên $O$ là trung điểm của $A'C$). Trong tam giác $A'B'C$, $HO$ là đường trung bình nên $HO\parallel B'C$. Vì $HO\subset(AHC')$ và $B'C\not\subset(AHC')$ nên $B'C\parallel(AHC')$. Các mặt phẳng còn lại đều cắt đường thẳng $B'C$.`,
  { chk: [`(()=>{${PAR3}const A=[0,0,0],B=[4,0,0],C=[1,3,0],h=[0.5,0.5,3],A1=add(A,h),B1=add(B,h),C1=add(C,h),Hm=mul(0.5,add(A1,B1)),u=sub(C,B1);return [lineParPlane(B1,u,A,Hm,C1),lineParPlane(B1,u,A,B,C1),lineParPlane(B1,u,A1,B,C1),lineParPlane(C,u,B,Hm,C1)]})()`, [true, false, false, false]], ...img('gioi', 8) }),
  'VD', 'Chứng minh đường thẳng song song với mặt phẳng trong lăng trụ', 'Đường trung bình; đường thẳng song song với mặt phẳng; hình lăng trụ', ['TD', 'GT']));
T3.push(L(mc(R`Cho tứ diện $ABCD$. Điểm $M$ thuộc cạnh $AB$. Mặt phẳng đi qua $M$ và song song với mặt phẳng $(BCD)$ cắt tứ diện theo một tam giác có diện tích bằng $\dfrac14$ diện tích tam giác $BCD$. Tỉ số $\dfrac{AM}{AB}$ bằng`,
  R`$\dfrac12$`, [R`$\dfrac14$`, R`$\dfrac1{16}$`, R`$\dfrac34$`], 2,
  R`Mặt phẳng qua $M$ song song với $(BCD)$ cắt $AC$, $AD$ tại $N$, $P$ với $MN\parallel BC$, $NP\parallel CD$, $PM\parallel DB$ và $\dfrac{MN}{BC}=\dfrac{NP}{CD}=\dfrac{PM}{DB}=\dfrac{AM}{AB}=k$. Tam giác $MNP$ đồng dạng với tam giác $BCD$ theo tỉ số $k$ nên $\dfrac{S_{MNP}}{S_{BCD}}=k^2=\dfrac14$, suy ra $k=\dfrac12$. Phương án $\dfrac14$ là nhầm tỉ số diện tích bằng tỉ số độ dài.`,
  { chk: [`(()=>{${PAR3}const A=[1,1,5],B=[0,0,0],C=[6,0,0],D=[2,4,0],area=(P,Q,R)=>len(cr(sub(Q,P),sub(R,P)))/2;for(const k of [0.25,0.5,0.75,1/16]){const M=add(A,mul(k,sub(B,A))),N=add(A,mul(k,sub(C,A))),P=add(A,mul(k,sub(D,A)));if(Math.abs(area(M,N,P)/area(B,C,D)-0.25)<1e-9)return k}})()`, 0.5] }),
  'VD', 'Tỉ số trong thiết diện song song với mặt đáy', 'Hai mặt phẳng song song; định lí Thalès; tam giác đồng dạng', ['TD', 'GQ']));
T3.push(L(mc(R`Cho cấp số cộng $(u_n)$ có tổng $n$ số hạng đầu tiên là $S_n=2n^2+3n$ với mọi $n\in\mathbb{N}^*$. Số hạng $u_{10}$ bằng`,
  '$41$', ['$230$', '$23$', '$38$'], 2,
  R`$u_{10}=S_{10}-S_9=(200+30)-(162+27)=230-189=41$. (Có thể thấy $u_1=S_1=5$, $d=4$, $u_{10}=5+9\cdot4=41$.) Phương án $230$ là $S_{10}$; phương án $23$ là $\dfrac{S_{10}}{10}$ (trung bình cộng của $10$ số hạng đầu).`,
  { verify: '(()=>{const S=n=>2*n*n+3*n;return S(10)-S(9)})()' }), 'VD', 'Tìm số hạng của cấp số cộng khi biết công thức tổng', 'Tổng n số hạng đầu của cấp số cộng; u_n = S_n − S_(n−1)', ['TD', 'GQ']));
{
  const u = [0, 2, 4, 6, 8, 10], n = [8, 16, 20, 10, 6];
  T3.push(L(mc(R`Thời gian tự học ở nhà mỗi tuần của $60$ học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: giờ; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Tứ phân vị thứ ba của mẫu số liệu ghép nhóm trên là`,
    R`$6{,}2$`, ['$7$', R`$6{,}5$`, R`$5{,}9$`], 1,
    R`$n=60$, tần số tích lũy: $8;\ 24;\ 44;\ 54;\ 60$. $\dfrac{3n}{4}=45$, mà $44<45\le54$ nên $Q_3$ thuộc nhóm $[6;8)$: $Q_3=6+\dfrac{45-44}{10}\cdot2=6{,}2$ (giờ). Phương án $7$ là giá trị đại diện của nhóm $[6;8)$.`,
    { verify: N3(`${QUART}(${J(u)},${J(n)},0.75)`) }), 'VD', 'Tính tứ phân vị của mẫu số liệu ghép nhóm', 'Tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT']));
}
{
  const u = [10, 20, 30, 40, 50];
  T3.push(L(mc(R`Cho mẫu số liệu ghép nhóm sau (hàng trên là các nhóm; hàng dưới là tần số tương ứng, $x$ là số nguyên dương):` + R`$$\begin{array}{|c|c|c|c|}\hline [10;20) & [20;30) & [30;40) & [40;50) \\\hline 5 & x & 15 & 5 \\\hline\end{array}$$` + R`Biết số trung bình của mẫu số liệu bằng $30$. Giá trị của $x$ là`,
    '$15$', ['$10$', '$20$', '$12$'], 3,
    R`Giá trị đại diện các nhóm: $15;\ 25;\ 35;\ 45$. $\bar x=\dfrac{5\cdot15+25x+15\cdot35+5\cdot45}{25+x}=\dfrac{825+25x}{25+x}=30\Leftrightarrow825+25x=750+30x\Leftrightarrow x=15$.`,
    { verify: `(()=>{for(let x=1;x<=100;x++)if(Math.abs(${STAT}(${J(u)},[5,x,15,5]).m-30)<1e-9)return x})()` }), 'VD', 'Tìm tần số chưa biết từ số trung bình', 'Số trung bình của mẫu số liệu ghép nhóm', ['TD', 'GQ']));
}

T3.push(L(tf(R`Cho hàm số $f(x)=\sqrt3\sin2x+\cos2x$.`,
  [R`$f(x)=2\sin\left(2x+\dfrac{\pi}{6}\right)$ với mọi $x\in\mathbb{R}$.`, R`Giá trị nhỏ nhất của hàm số $f(x)$ bằng $-1-\sqrt3$.`, R`Phương trình $f(x)=1$ có các nghiệm $x=k\pi$ và $x=\dfrac{\pi}{3}+k\pi\ (k\in\mathbb{Z})$.`, R`Phương trình $f(x)=1$ có $4$ nghiệm thuộc đoạn $[0;2\pi]$.`],
  [true, false, true, false],
  R`a) Đúng: $f(x)=2\left(\sin2x\cdot\dfrac{\sqrt3}{2}+\cos2x\cdot\dfrac12\right)=2\left(\sin2x\cos\dfrac{\pi}{6}+\cos2x\sin\dfrac{\pi}{6}\right)=2\sin\left(2x+\dfrac{\pi}{6}\right)$. b) Sai: $f(x)\ge-2$, dấu bằng khi $\sin\left(2x+\dfrac{\pi}{6}\right)=-1$; giá trị nhỏ nhất là $-2$. c) Đúng: $\sin\left(2x+\dfrac{\pi}{6}\right)=\dfrac12\Leftrightarrow2x+\dfrac{\pi}{6}=\dfrac{\pi}{6}+k2\pi$ hoặc $2x+\dfrac{\pi}{6}=\dfrac{5\pi}{6}+k2\pi$, tức $x=k\pi$ hoặc $x=\dfrac{\pi}{3}+k\pi$. d) Sai: trên $[0;2\pi]$ có các nghiệm $0;\ \dfrac{\pi}{3};\ \pi;\ \dfrac{4\pi}{3};\ 2\pi$, tức $5$ nghiệm.`,
  { verify: `(()=>{const f=x=>Math.sqrt(3)*Math.sin(2*x)+Math.cos(2*x),near=(a,b)=>Math.abs(a-b)<1e-9;let mn=9;for(let i=0;i<100000;i++)mn=Math.min(mn,f(Math.PI*i/100000));const roots=[0,Math.PI/3,Math.PI,4*Math.PI/3,2*Math.PI];return [[0.3,1.1,2.5].every(x=>near(f(x),2*Math.sin(2*x+Math.PI/6))), near(Math.round(mn*1e6)/1e6,-1-Math.sqrt(3)), [0,1,-1,2].every(k=>near(f(k*Math.PI),1)&&near(f(Math.PI/3+k*Math.PI),1)), roots.every(x=>near(f(x),1))&&${SIGNCH('x=>Math.sqrt(3)*Math.sin(2*x)+Math.cos(2*x)-1', '0.01', '2*Math.PI-0.01')}+2===4]})()` }),
  'VD', 'Biến đổi biểu thức lượng giác và giải phương trình', 'Công thức cộng; phương trình sin x = m; nghiệm thuộc một đoạn', ['TD', 'GQ']));
T3.push(L(tf(R`Bác An gửi $100$ triệu đồng vào ngân hàng với lãi suất $6\%$ một năm theo hình thức lãi kép (tiền lãi của năm trước được cộng vào vốn của năm sau) và không rút tiền ra.`,
  [R`Sau $1$ năm, số tiền của bác An là $106$ triệu đồng.`, R`Số tiền của bác An sau $1$ năm, $2$ năm, $3$ năm, … lập thành một cấp số nhân có công bội $1{,}06$.`, R`Sau $5$ năm, số tiền của bác An là khoảng $130$ triệu đồng (làm tròn đến hàng đơn vị).`, R`Sau ít nhất $11$ năm thì số tiền của bác An đạt từ $200$ triệu đồng trở lên.`],
  [true, true, false, false],
  R`a) Đúng: $100\cdot(1+0{,}06)=106$. b) Đúng: số tiền sau mỗi năm bằng $1{,}06$ lần số tiền năm trước, sau $n$ năm là $100\cdot1{,}06^n$. c) Sai: $100\cdot1{,}06^5\approx133{,}82$, làm tròn là $134$ triệu đồng. d) Sai: $100\cdot1{,}06^{11}\approx189{,}83<200$ và $100\cdot1{,}06^{12}\approx201{,}22\ge200$, nên cần ít nhất $12$ năm.`,
  { verify: '(()=>{const p=n=>100*1.06**n;let k=0;while(p(k)<200)k++;return [Math.abs(p(1)-106)<1e-9, Math.abs(p(4)/p(3)-1.06)<1e-12, Math.round(p(5))===130, k===11]})()' }),
  'VD', 'Bài toán lãi kép', 'Cấp số nhân; số hạng tổng quát của cấp số nhân', ['MH', 'GQ', 'CC']));
T3.push(L(tf(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $G_1$, $G_2$ lần lượt là trọng tâm của các tam giác $SAB$, $SAD$; $I$, $J$ lần lượt là trung điểm của $AB$, $AD$ (hình bên).`,
  [R`$G_1G_2\parallel BD$.`, R`$G_1G_2\parallel(SBD)$.`, R`$G_1G_2=\dfrac12BD$.`, R`Mặt phẳng $(AG_1G_2)$ cắt cạnh $SC$ tại điểm $P$ thỏa mãn $SC=3SP$.`],
  [true, true, false, true],
  R`a) Đúng: $\dfrac{SG_1}{SI}=\dfrac{SG_2}{SJ}=\dfrac23$ nên $G_1G_2\parallel IJ$; mà $IJ$ là đường trung bình của tam giác $ABD$ nên $IJ\parallel BD$. b) Đúng: $G_1G_2\parallel BD\subset(SBD)$ và $G_1G_2\not\subset(SBD)$. c) Sai: $G_1G_2=\dfrac23IJ=\dfrac23\cdot\dfrac12BD=\dfrac13BD$. d) Đúng: đường thẳng $AG_1$ đi qua trung điểm $E$ của $SB$, đường thẳng $AG_2$ đi qua trung điểm $F$ của $SD$, nên $(AG_1G_2)=(AEF)$. $EF$ là đường trung bình của tam giác $SBD$, cắt $SO$ ($O$ là tâm đáy) tại trung điểm $K$ của $SO$. Trong tam giác $SAC$, $P$ là giao điểm của $AK$ và $SC$; kẻ $OL\parallel AP$ ($L\in SC$) thì $L$ là trung điểm $PC$ và $P$ là trung điểm $SL$, nên $SP=PL=LC$, tức $SC=3SP$.`,
  { verify: `(()=>{${PAR3}${PYC}const G1=mul(1/3,add(add(S,A),B)),G2=mul(1/3,add(add(S,A),D)),u=sub(G2,G1),n=nrm(A,G1,G2),t=dot(sub(A,S),n)/dot(sub(C,S),n);return [par(u,sub(D,B)), lineParPlane(G1,u,S,B,D), near(len(u),len(sub(D,B))/2), near(t,1/3)]})()`, ...img('gioi', 15) }),
  'VDC', 'Quan hệ song song với trọng tâm tam giác trong hình chóp', 'Trọng tâm tam giác; đường thẳng song song với mặt phẳng; giao điểm của đường thẳng và mặt phẳng', ['TD', 'GT']));
{
  const u = [5, 10, 15, 20, 25, 30], n = [8, 15, 18, 7, 2];
  T3.push(L(tf(R`Mức lương hằng tháng của $50$ nhân viên một công ty được cho trong bảng sau (hàng trên là các nhóm mức lương, đơn vị: triệu đồng; hàng dưới là số nhân viên tương ứng):` + bang(u, n),
    [R`Mức lương trung bình của $50$ nhân viên là $15{,}5$ triệu đồng.`, R`Mốt của mẫu số liệu xấp xỉ bằng $16{,}7$ triệu đồng (làm tròn đến hàng phần mười).`, R`Trung vị của mẫu số liệu nhỏ hơn số trung bình.`, R`Công ty thưởng cho $25\%$ nhân viên có mức lương cao nhất. Tính theo tứ phân vị thứ ba, ngưỡng lương để được thưởng là khoảng $19{,}03$ triệu đồng (làm tròn đến hàng phần trăm).`],
    [true, false, false, true],
    R`Giá trị đại diện các nhóm: $7{,}5;\ 12{,}5;\ 17{,}5;\ 22{,}5;\ 27{,}5$; tần số tích lũy: $8;\ 23;\ 41;\ 48;\ 50$. a) Đúng: $\bar x=\dfrac{8\cdot7{,}5+15\cdot12{,}5+18\cdot17{,}5+7\cdot22{,}5+2\cdot27{,}5}{50}=\dfrac{775}{50}=15{,}5$. b) Sai: $M_0=15+\dfrac{18-15}{(18-15)+(18-7)}\cdot5=15+\dfrac{15}{14}\approx16{,}1$. c) Sai: $M_e=15+\dfrac{25-23}{18}\cdot5\approx15{,}56>15{,}5$. d) Đúng: $\dfrac{3n}{4}=37{,}5$, $Q_3$ thuộc nhóm $[15;20)$: $Q_3=15+\dfrac{37{,}5-23}{18}\cdot5\approx19{,}03$.`,
    { verify: `(()=>{const m=${STAT}(${J(u)},${J(n)}).m;return [Math.abs(m-15.5)<1e-9, Math.round(${MODE}(${J(u)},${J(n)})*10)/10===16.7, ${QUART}(${J(u)},${J(n)},0.5)<m, Math.round(${QUART}(${J(u)},${J(n)},0.75)*100)/100===19.03]})()` }),
    'VD', 'Vận dụng các số đặc trưng của mẫu số liệu ghép nhóm', 'Số trung bình, mốt, trung vị, tứ phân vị của mẫu số liệu ghép nhóm', ['GQ', 'GT', 'MH']));
}

T3.push(L(sa(R`Phương trình $\cos2x+5\sin x-3=0$ có bao nhiêu nghiệm thuộc đoạn $[-2\pi;4\pi]$?`, ['6'],
  R`$\cos2x=1-2\sin^2x$, phương trình trở thành $2\sin^2x-5\sin x+2=0\Leftrightarrow\sin x=\dfrac12$ hoặc $\sin x=2$ (loại). $\sin x=\dfrac12\Leftrightarrow x=\dfrac{\pi}{6}+k2\pi$ hoặc $x=\dfrac{5\pi}{6}+k2\pi$. Trên $[-2\pi;4\pi]$: họ thứ nhất cho $-\dfrac{11\pi}{6}$, $\dfrac{\pi}{6}$, $\dfrac{13\pi}{6}$; họ thứ hai cho $-\dfrac{7\pi}{6}$, $\dfrac{5\pi}{6}$, $\dfrac{17\pi}{6}$. Có $6$ nghiệm.`,
  { verify: SIGNCH('x=>Math.cos(2*x)+5*Math.sin(x)-3', '-2*Math.PI', '4*Math.PI') }), 'VD', 'Đếm nghiệm của phương trình lượng giác trên một đoạn', 'Công thức nhân đôi; phương trình sin x = m', ['GQ', 'TD']));
T3.push(L(sa(R`Một người được nhận vào làm việc với mức lương khởi điểm $8$ triệu đồng mỗi tháng. Cứ sau $3$ năm làm việc, mức lương mỗi tháng lại tăng thêm $10\%$ so với mức lương của $3$ năm trước đó. Tính tổng số tiền lương người đó nhận được sau đúng $12$ năm làm việc (đơn vị: triệu đồng, làm tròn đến hàng đơn vị).`, ['1337'],
  R`$12$ năm gồm $4$ giai đoạn, mỗi giai đoạn $36$ tháng. Mức lương mỗi tháng trong các giai đoạn lập thành cấp số nhân với $u_1=8$, $q=1{,}1$. Tổng lương: $36\left(u_1+u_2+u_3+u_4\right)=36\cdot8\cdot\dfrac{1{,}1^4-1}{1{,}1-1}=288\cdot4{,}641=1336{,}608\approx1337$ (triệu đồng).`,
  { verify: 'Math.round([0,1,2,3].reduce((s,k)=>s+36*8*1.1**k,0))' }), 'VDC', 'Bài toán thực tế về tổng cấp số nhân', 'Tổng n số hạng đầu của cấp số nhân', ['MH', 'GQ', 'CC']));
T3.push(L(sa(R`Tìm số thực $a$ để $\lim\dfrac{an^3+2n^2-1}{(a-1)n^3+n}=\dfrac32$.`, ['3'],
  R`Nếu $a=1$ thì giới hạn bằng $\lim\dfrac{n^3+2n^2-1}{n}=+\infty$, không thỏa mãn. Với $a\neq1$, chia cả tử và mẫu cho $n^3$: giới hạn bằng $\dfrac{a}{a-1}$. Từ $\dfrac{a}{a-1}=\dfrac32$ suy ra $2a=3a-3$, $a=3$.`,
  { verify: '(()=>{for(let a=-20;a<=20;a++){if(a===1)continue;if(Math.abs(a/(a-1)-1.5)<1e-12)return a}})()' }), 'VD', 'Tìm tham số khi biết giới hạn của dãy số', 'Giới hạn hữu hạn của dãy số', ['TD', 'GQ']));
T3.push(L(sa(R`Một quả bóng được thả rơi thẳng đứng từ độ cao $10$ m so với mặt đất. Mỗi lần chạm đất, quả bóng nảy lên theo phương thẳng đứng một độ cao bằng $\dfrac23$ độ cao lần rơi ngay trước đó. Giả sử quả bóng cứ chuyển động như vậy mãi mãi. Tính tổng quãng đường quả bóng di chuyển được (đơn vị: mét).`, ['50'],
  R`Quãng đường rơi lần đầu là $10$ m. Các độ cao nảy lên $\dfrac{20}{3};\ \dfrac{40}{9};\ \dots$ lập thành cấp số nhân lùi vô hạn với $u_1=\dfrac{20}{3}$, $q=\dfrac23$, tổng bằng $\dfrac{20/3}{1-2/3}=20$. Mỗi lần nảy lên rồi lại rơi xuống cùng độ cao đó, nên tổng quãng đường là $10+2\cdot20=50$ (m).`,
  { verify: '(()=>{let s=10,h=10;for(let k=0;k<300;k++){h*=2/3;s+=2*h}return Math.round(s*1e9)/1e9})()' }), 'VD', 'Bài toán thực tế về cấp số nhân lùi vô hạn', 'Tổng của cấp số nhân lùi vô hạn', ['MH', 'GQ']));
T3.push(L(sa(R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $6$ cm và tam giác $SAD$ đều. Điểm $M$ thuộc cạnh $AB$ sao cho $AM=2$ cm. Mặt phẳng $(\alpha)$ đi qua $M$ và song song với mặt phẳng $(SAD)$ cắt hình chóp theo một thiết diện (hình bên). Tính diện tích của thiết diện đó (đơn vị: cm$^2$, làm tròn đến hàng phần trăm).`, ['13,86', '13.86'],
  R`$(\alpha)\parallel(SAD)$ cắt $CD$, $SC$, $SB$ lần lượt tại $N$, $P$, $Q$ với $MN\parallel AD$, $NP\parallel SD$, $MQ\parallel SA$; $PQ\parallel BC\parallel AD$. Thiết diện là hình thang $MNPQ$ ($MN\parallel PQ$). Ta có $MN=6$; $\dfrac{BM}{BA}=\dfrac46=\dfrac23$ nên $MQ=\dfrac23SA=4$ và $\dfrac{SQ}{SB}=\dfrac13$, suy ra $PQ=\dfrac13BC=2$; tương tự $NP=\dfrac23SD=4$. Hình thang cân $MNPQ$ có chiều cao $h=\sqrt{4^2-\left(\dfrac{6-2}{2}\right)^2}=\sqrt{12}=2\sqrt3$. Diện tích: $\dfrac{(6+2)\cdot2\sqrt3}{2}=8\sqrt3\approx13{,}86$ (cm$^2$).`,
  { verify: `(()=>{${PAR3}const A=[0,0,0],B=[6,0,0],C=[6,6,0],D=[0,6,0],S=[0,3,3*Math.sqrt(3)],M=[2,0,0],n=cr(sub(D,A),sub(S,A)),hit=(P,Q)=>{const t=dot(sub(M,P),n)/dot(sub(Q,P),n);return add(P,mul(t,sub(Q,P)))},N=hit(D,C),P=hit(S,C),Q=hit(S,B),area=(X,Y,Z)=>len(cr(sub(Y,X),sub(Z,X)))/2;return Math.round((area(M,N,P)+area(M,P,Q))*100)/100})()`, ...img('gioi', 21) }),
  'VDC', 'Tính diện tích thiết diện song song với một mặt phẳng', 'Hai mặt phẳng song song; thiết diện; định lí Thalès', ['GQ', 'TD']));
{
  const u = [12, 13, 14, 15, 16, 17], n = [5, 10, 13, 8, 4];
  T3.push(L(sa(R`Thời gian chạy $100$ m của $40$ học sinh được cho trong bảng sau (hàng trên là các nhóm thời gian, đơn vị: giây; hàng dưới là số học sinh tương ứng):` + bang(u, n) + R`Học sinh được xếp loại giỏi nếu thuộc nhóm $25\%$ học sinh chạy nhanh nhất. Tính theo tứ phân vị của mẫu số liệu ghép nhóm, ngưỡng thời gian để đạt loại giỏi là bao nhiêu giây?`, ['13,5', '13.5'],
    R`Chạy nhanh nhất là thời gian ít nhất, nên ngưỡng là tứ phân vị thứ nhất $Q_1$. $n=40$, tần số tích lũy: $5;\ 15;\ 28;\ 36;\ 40$. $\dfrac{n}{4}=10$, mà $5<10\le15$ nên $Q_1$ thuộc nhóm $[13;14)$: $Q_1=13+\dfrac{10-5}{10}\cdot1=13{,}5$ (giây).`,
    { verify: `${QUART}(${J(u)},${J(n)},0.25)` }), 'VD', 'Vận dụng tứ phân vị vào bài toán thực tế', 'Tứ phân vị của mẫu số liệu ghép nhóm và ý nghĩa', ['MH', 'GQ']));
}

// ---------------- GHI FILE ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const num = { tb: 4, kha: 5, gioi: 6 }, mucDo = { tb: 1, kha: 2, gioi: 3 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập cuối học kì I: góc lượng giác, hàm số và phương trình lượng giác cơ bản, cấp số cộng, cấp số nhân, giới hạn của dãy số, mẫu số liệu ghép nhóm, quan hệ song song trong không gian.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập cuối học kì I: phương trình lượng giác quy về bậc hai, cấp số và bài toán tăng trưởng, cấp số nhân lùi vô hạn, mốt và tứ phân vị, giao tuyến, thiết diện và quan hệ song song.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), cấu trúc thi TN THPT, 90 phút, theo đề cương ôn tập cuối học kì I: biến đổi lượng giác và đếm nghiệm, bài toán lãi kép và tiền lương, giới hạn có tham số, số đặc trưng có tham số, tỉ số và diện tích thiết diện.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 11, topic: 'Ôn tập học kì I', exams: [{ slug: `toan11-on-tap-hk1-${lv}-02`, title: `Ôn tập học kì I — Đề ${num[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`Đề ${num[lv]} (mức ${mucDo[lv]}): ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
