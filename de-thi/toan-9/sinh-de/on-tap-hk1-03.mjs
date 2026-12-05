// Sinh 3 đề Ôn tập học kì I — Toán 9, bộ thứ ba (Đề 7, 8, 9), bám đề cương HK1 2025–2026 THCS Nguyễn Du
// (Dạng 3: rút gọn biểu thức chứa căn; Dạng 4: hình thực tế; Dạng 5: hình học) và đề HK1 Đông Anh 2024–2025.
// Cấu trúc TN 12–4–6, 90 phút. Chạy: node de-thi/toan-9/sinh-de/on-tap-hk1-03.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, r1, r2, mc, tf, sa } from '../../sinh-de-chung/lib-de.mjs';
import { draw, text, line, dot, wrap } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FIG = 'hinh/on-tap-hk1-03';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const rad = (d) => (d * Math.PI) / 180;
const arc = (c, r, a1, a2, col = '#c0392b') => {
  const p = (a) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
};
const lab = (c, r, a, s, o = {}) => text(c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a)), s, { it: false, size: 15, fill: '#c0392b', ...o });
const sq = (p, ux, uy, s = 11) => `<polyline points="${p[0] + ux[0] * s},${p[1] + ux[1] * s} ${p[0] + (ux[0] + uy[0]) * s},${p[1] + (ux[1] + uy[1]) * s} ${p[0] + uy[0] * s},${p[1] + uy[1] * s}" fill="none" stroke="#000" stroke-width="1.2"/>`;
const circ = (c, r, o = {}) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"/>`;
// Chèn phần nền (vùng tô màu) ngay sau nền trắng để không che nét vẽ và nhãn.
const bg = (svg, el) => svg.replace(/(<rect [^>]*fill="#fff"\/>)/, `$1${el}`);
const note = (x, y, s, o = {}) => text(x, y, s, { it: false, size: 16, ...o });
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
function chk(name, ok) { if (!ok) throw new Error(`Sai số liệu: ${name}`); }
// Giao điểm thứ hai của tia từ P theo hướng Q với đường tròn (O, r) — lấy giao điểm gần P hơn.
function hitCircle(P, Q, O, r) {
  const u = [Q[0] - P[0], Q[1] - P[1]], f = [P[0] - O[0], P[1] - O[1]];
  const a = u[0] ** 2 + u[1] ** 2, b = 2 * (u[0] * f[0] + u[1] * f[1]), c = f[0] ** 2 + f[1] ** 2 - r * r;
  const s = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  return [P[0] + s * u[0], P[1] + s * u[1]];
}
function tangents(O, r, d) {
  const t = Math.acos(r / d), A = [O[0] + d, O[1]];
  return { A, B: [O[0] + r * Math.cos(t), O[1] - r * Math.sin(t)], C: [O[0] + r * Math.cos(t), O[1] + r * Math.sin(t)], E: [O[0] + r * Math.cos(t), O[1]] };
}

// ---------------- HÌNH ----------------
const H = {};
{ // tb 15: hải đăng, góc 31°
  const Hh = [380, 230], T = [380, 230 - 130], S = [380 - 130 / Math.tan(rad(31)), 230];
  let e = `<rect x="368" y="${T[1] + 10}" width="24" height="120" fill="#eceff1" stroke="#607d8b"/><polygon points="364,${T[1] + 12} 396,${T[1] + 12} 380,${T[1] - 4}" fill="#c0392b"/>` + line(30, 230, 420, 230, { w: 2, color: '#1f5fa8' });
  e += line(...S, ...T, { dash: true, color: '#e67e22' }) + arc(S, 46, 0, 31) + lab(S, 64, 14, '31°') + note(418, 165, '22,1 m') + sq(Hh, [-1, 0], [0, -1]);
  e += `<path d="M ${S[0] - 26} ${S[1] - 3} L ${S[0] + 18} ${S[1] - 3} L ${S[0] + 12} ${S[1] + 7} L ${S[0] - 20} ${S[1] + 7} Z" fill="#7f8c8d"/>`;
  H['tb-cau-15'] = draw({ pts: { A: S, B: T, H: Hh, Z: [455, 250], Y: [30, 80] }, hide: ['Z', 'Y'], dots: ['A', 'B', 'H'], labels: { A: [0, -18], B: [-16, -6], H: [10, 16] }, extra: e });
}
{ // tb 16: hai tiếp tuyến, OM = 2R
  const O = [110, 150], r = 66, { A: M, B: A, C: B, E: Hh } = tangents(O, r, 132);
  H['tb-cau-16'] = draw({ hide: ['P1', 'P2', 'P3'], pts: { O, M, A, B, H: Hh, P1: [O[0] - r, O[1]], P2: [O[0], O[1] - r], P3: [O[0], O[1] + r] },
    segs: [['M', 'A'], ['M', 'B'], ['O', 'A'], ['O', 'B'], ['O', 'M', { dash: true }], ['A', 'B', { dash: true }]], dots: ['O', 'M', 'A', 'B', 'H'],
    labels: { O: [-12, 6], M: [14, 0], A: [2, -14], B: [2, 15], H: [11, 13] }, extra: circ(O, r), pad: 40 });
}
{ // tb 18 và kha 15: xích đu
  const swing = (ang) => {
    const O = [150, 40], L = 210, A = [O[0] + L * Math.sin(rad(ang)), O[1] + L * Math.cos(rad(ang))], Hh = [O[0], A[1]], Low = [O[0], O[1] + L];
    let e = `<rect x="40" y="25" width="220" height="10" fill="#8d6e63"/>` + line(...O, ...Low, { dash: '3 5', w: 1.2, color: '#1f5fa8' }) + line(...O, ...A, { w: 2.4, color: '#555' }) + line(...A, ...Hh, { dash: true });
    e += sq(Hh, [1, 0], [0, -1], 9) + arc(O, 42, 270, 270 + ang) + lab(O, 60, 270 + ang / 2, `${ang}°`) + `<rect x="${A[0] - 14}" y="${A[1] - 4}" width="28" height="8" fill="#e67e22"/>` + text(O[0] - 12, (O[1] + Low[1]) / 2 + 30, 'vị trí cân bằng', { it: false, size: 12, anchor: 'end', fill: '#1f5fa8' });
    return draw({ pts: { O, A, H: Hh, K: Low, Z: [300, 270], Y: [40, 15] }, hide: ['Z', 'Y'], dots: ['O', 'A', 'H', 'K'], labels: { O: [-14, 6], A: [14, 6], H: [-14, 0], K: [-14, 6] }, extra: e });
  };
  H['tb-cau-18'] = swing(43);
  H['kha-cau-15'] = swing(43);
}
{ // tb 19: ô tô leo dốc
  const A = [40, 230], C = [400, 230], B = [400, 230 - 360 * Math.tan(Math.acos(13 / 15))];
  let e = line(...A, ...C, { w: 2 }) + line(...A, ...B, { w: 2, color: '#1f5fa8' }) + line(...C, ...B, { dash: true }) + sq(C, [-1, 0], [0, -1]) + arc(A, 50, 0, 30) + lab(A, 68, 14, 'α') + note(220, 250, '13 km');
  e += `<rect x="70" y="${230 - 30 * Math.tan(Math.acos(13 / 15)) - 18}" width="34" height="14" rx="4" fill="#1f5fa8" transform="rotate(-30 87 ${230 - 30 * Math.tan(Math.acos(13 / 15)) - 11})"/>`;
  H['tb-cau-19'] = draw({ pts: { A, B, C }, dots: ['A', 'B', 'C'], labels: { A: [-6, 16], B: [12, -6], C: [10, 16] }, extra: e });
}
{ // tb 22: tòa tháp và bóng, 40°
  const B = [40, 230], Hh = [300, 230], A = [300, 230 - 260 * Math.tan(rad(40))];
  let e = line(20, 230, 340, 230, { w: 2 }) + `<rect x="290" y="${A[1]}" width="20" height="${230 - A[1]}" fill="#b0bec5" stroke="#607d8b"/>`;
  e += line(...B, ...A, { dash: true, color: '#e67e22' }) + arc(B, 46, 0, 40) + lab(B, 64, 18, '40°') + note(170, 250, '135 m') + note(338, (A[1] + 230) / 2, 'h') + sq(Hh, [-1, 0], [0, -1]);
  H['tb-cau-22'] = bg(draw({ pts: { A, B, H: Hh, Z: [355, 260] }, hide: ['Z'], dots: ['A', 'B', 'H'], labels: { A: [-14, -6], B: [-6, 16], H: [12, 16] }, extra: e }), '');
}
{ // kha 08: máy bay cất cánh 25°
  const A = [40, 230], Hh = [400, 230], B = [400, 230 - 360 * Math.tan(rad(25))];
  let e = line(20, 230, 430, 230, { w: 2 }) + line(...A, ...B, { color: '#1f5fa8', w: 2 }) + line(...B, ...Hh, { dash: true }) + sq(Hh, [-1, 0], [0, -1]) + arc(A, 50, 0, 25) + lab(A, 70, 11, '25°') + note(432, (B[1] + 230) / 2, '2000 m');
  e += `<path d="M ${B[0] - 16} ${B[1] + 5} L ${B[0] + 14} ${B[1] - 7} L ${B[0] + 6} ${B[1] + 3} Z" fill="#555"/>`;
  H['kha-cau-08'] = draw({ pts: { A, B, H: Hh, Z: [470, 250] }, hide: ['Z'], dots: ['A', 'B', 'H'], labels: { A: [-6, 16], B: [-14, -10], H: [10, 16] }, extra: e });
}
{ // kha 16: tiếp tuyến AB, AC, cát tuyến AMN đi qua O; R = 5, OA = 13
  const O = [120, 150], r = 60, d = 156, { A, B, C, E: Hh } = tangents(O, r, d), M = [O[0] + r, O[1]], N = [O[0] - r, O[1]];
  H['kha-cau-16'] = draw({ hide: ['P2', 'P3'], pts: { O, A, B, C, H: Hh, M, N, P2: [O[0], O[1] - r], P3: [O[0], O[1] + r] },
    segs: [['A', 'B'], ['A', 'C'], ['O', 'B'], ['O', 'C'], ['N', 'A'], ['B', 'C', { dash: true }]], dots: ['O', 'A', 'B', 'C', 'H', 'M', 'N'],
    labels: { O: [-14, -10], A: [14, 0], B: [2, -14], C: [2, 15], H: [10, 14], M: [12, -11], N: [-14, 0] }, extra: circ(O, r), pad: 40 });
}
{ // gioi 08: hải đăng, hai góc nâng 31° và 45°
  const h = 140, Hh = [400, 230], T = [400, 230 - h], B = [400 - h, 230], A = [400 - h / Math.tan(rad(31)), 230];
  let e = line(A[0] - 20, 230, 430, 230, { w: 2, color: '#1f5fa8' }) + `<rect x="390" y="${T[1] + 10}" width="20" height="${h - 10}" fill="#eceff1" stroke="#607d8b"/><polygon points="386,${T[1] + 12} 414,${T[1] + 12} 400,${T[1] - 4}" fill="#c0392b"/>`;
  e += line(...A, ...T, { dash: true, color: '#e67e22' }) + line(...B, ...T, { dash: true, color: '#e67e22' }) + arc(A, 46, 0, 31) + lab(A, 64, 14, '31°') + arc(B, 34, 0, 45) + lab(B, 52, 22, '45°') + note(440, 160, '22,1 m') + sq(Hh, [-1, 0], [0, -1]);
  H['gioi-cau-08'] = draw({ pts: { A, B, H: Hh, T, Z: [475, 250] }, hide: ['Z'], dots: ['A', 'B', 'T'], labels: { A: [0, 18], B: [0, 18], H: [12, 16], T: [-14, -6] }, extra: e });
}
{ // gioi 13: tiếp tuyến AB, AC; đường kính CD; AD cắt (O) tại E; R = 6, OA = 10
  const O = [130, 170], r = 84, { A, B, C, E: Hh } = tangents(O, r, 140), D = [2 * O[0] - C[0], 2 * O[1] - C[1]], E = hitCircle(A, D, O, r);
  H['gioi-cau-13'] = draw({ hide: ['P1'], pts: { O, A, B, C, D, E, H: Hh, P1: [O[0] - r, O[1]] },
    segs: [['A', 'B'], ['A', 'C'], ['C', 'D'], ['A', 'D'], ['B', 'D', { color: '#1f5fa8' }], ['O', 'A', { dash: true }], ['B', 'C', { dash: true }]], dots: ['O', 'A', 'B', 'C', 'D', 'E', 'H'],
    labels: { O: [-14, 4], A: [14, 0], B: [4, -14], C: [4, 15], D: [-8, -14], E: [-12, -10], H: [12, 13] }, extra: circ(O, r), pad: 40 });
}
{ // gioi 14: hình chữ nhật MNPQ trong tam giác đều cạnh 6
  const s = 50, B = [40, 330], C = [40 + 6 * s, 330], A = [40 + 3 * s, 330 - 3 * Math.sqrt(3) * s], x = 2.6 * s, h = (6 * s - x) * Math.sqrt(3) / 2;
  const M = [40 + 3 * s - x / 2, 330], N = [40 + 3 * s + x / 2, 330], P = [N[0], 330 - h], Q = [M[0], 330 - h];
  const e = `<polygon points="${M[0]},${M[1]} ${N[0]},${N[1]} ${P[0]},${P[1]} ${Q[0]},${Q[1]}" fill="#fff3e0" stroke="#e67e22" stroke-width="2"/>` + note(190, 352, '6 m');
  H['gioi-cau-14'] = bg(draw({ pts: { A, B, C, M, N, P, Q, Z: [40, 362] }, hide: ['Z'], segs: [['A', 'B'], ['B', 'C'], ['C', 'A']], dots: ['M', 'N', 'P', 'Q'], labels: { A: [0, -14], B: [-12, 8], C: [12, 8], M: [-6, 16], N: [6, 16], P: [14, -2], Q: [-14, -2] }, extra: '' }), e);
}
{ // gioi 16: quạt giấy
  const O = [200, 250], R1 = 180, r0 = 90, a1 = 15, a2 = 165;
  const p = (r, a) => [O[0] + r * Math.cos(rad(a)), O[1] - r * Math.sin(rad(a))];
  const [o1, o2, i1, i2] = [p(R1, a1), p(R1, a2), p(r0, a1), p(r0, a2)];
  let b = `<path d="M ${o1.map((v) => v.toFixed(1)).join(' ')} A ${R1} ${R1} 0 0 0 ${o2.map((v) => v.toFixed(1)).join(' ')} L ${i2.map((v) => v.toFixed(1)).join(' ')} A ${r0} ${r0} 0 0 1 ${i1.map((v) => v.toFixed(1)).join(' ')} Z" fill="#ef9a9a" stroke="#000" stroke-width="1.8"/>`;
  b += `<path d="M ${O.join(' ')} L ${i1.map((v) => v.toFixed(1)).join(' ')} A ${r0} ${r0} 0 0 0 ${i2.map((v) => v.toFixed(1)).join(' ')} Z" fill="#fff8e1" stroke="#000" stroke-width="1.5"/>`;
  b += dot(...O) + text(O[0], O[1] + 16, 'O') + arc(O, 30, a1, a2) + lab(O, 44, 90, '150°');
  b += line(...O, ...p(R1, 40), { w: 1, color: '#1f5fa8' }) + text(...p(R1 * 0.78, 46), '2 dm', { it: false, size: 15, fill: '#1f5fa8' }) + line(...O, ...p(r0, 152), { w: 1, color: '#1f5fa8' }) + text(...p(r0 * 0.7, 162), '1 dm', { it: false, size: 15, fill: '#1f5fa8' });
  H['gioi-cau-16'] = wrap(400, 220, b, 0, 50);
}
{ // gioi 21: MA, MB tiếp tuyến; đường kính AD; MD cắt (O) tại C; R = 5, OM = 13
  const O = [120, 150], r = 60, { A: M, B: A, C: B } = tangents(O, r, 156), D = [2 * O[0] - A[0], 2 * O[1] - A[1]], C = hitCircle(M, D, O, r);
  H['gioi-cau-21'] = draw({ hide: ['P1', 'P3'], pts: { O, M, A, B, D, C, P1: [O[0] - r, O[1]], P3: [O[0], O[1] + r] },
    segs: [['M', 'A'], ['M', 'B'], ['A', 'D'], ['M', 'D'], ['A', 'C', { dash: true, color: '#1f5fa8' }], ['O', 'M', { dash: true }]], dots: ['O', 'M', 'A', 'B', 'C', 'D'],
    labels: { O: [-14, 4], M: [14, 0], A: [4, -14], B: [4, 15], D: [-8, 14], C: [6, 15] }, extra: circ(O, r), pad: 40 });
}

// =====================================================================
// MỨC ĐỘ 1 — Đề 7
// =====================================================================
const T1 = [];
T1.push(mc(R`Giá trị của biểu thức $A=\sqrt8-2\sqrt{18}+5\sqrt{32}-\sqrt{\left(\sqrt2-1\right)^2}$ là`,
  R`$15\sqrt2+1$`, [R`$15\sqrt2-1$`, R`$17\sqrt2-1$`, R`$16\sqrt2$`], 0,
  R`$\sqrt8=2\sqrt2$, $2\sqrt{18}=6\sqrt2$, $5\sqrt{32}=20\sqrt2$; vì $\sqrt2>1$ nên $\sqrt{\left(\sqrt2-1\right)^2}=\sqrt2-1$. Do đó $A=2\sqrt2-6\sqrt2+20\sqrt2-\sqrt2+1=15\sqrt2+1$. Phương án $17\sqrt2-1$ là viết sai $\sqrt{\left(\sqrt2-1\right)^2}=1-\sqrt2$; phương án $15\sqrt2-1$ là quên đổi dấu khi bỏ ngoặc.`));
chk('t1', near(Math.sqrt(8) - 2 * Math.sqrt(18) + 5 * Math.sqrt(32) - Math.abs(Math.SQRT2 - 1), 15 * Math.SQRT2 + 1));
T1.push(mc(R`Nghiệm của phương trình $\sqrt[3]{x-5}=2$ là`,
  '$13$', ['$9$', '$7$', '$3$'], 1,
  R`Lập phương hai vế: $x-5=2^3=8\Leftrightarrow x=13$. Phương án $9$ là bình phương thay cho lập phương ($x-5=4$); phương án $7$ là coi $\sqrt[3]{x-5}=x-5$.`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if(Math.abs(Math.cbrt(x-5)-2)<1e-12)return x})()' }));
T1.push(mc(R`Tập nghiệm của phương trình $\sqrt{x+1}=x-1$ là`,
  R`$\{3\}$`, [R`$\{0;3\}$`, R`$\{0\}$`, R`$\varnothing$`], 2,
  R`Điều kiện $x-1\ge0\Leftrightarrow x\ge1$. Bình phương hai vế: $x+1=x^2-2x+1\Leftrightarrow x^2-3x=0\Leftrightarrow x(x-3)=0\Leftrightarrow x=0$ hoặc $x=3$. Đối chiếu điều kiện, loại $x=0$ (khi đó vế phải bằng $-1<0$). Tập nghiệm $\{3\}$. Phương án $\{0;3\}$ là quên điều kiện vế phải không âm.`));
chk('t3', near(Math.sqrt(4), 2) && !near(Math.sqrt(1), -1));
T1.push(mc(R`Tập nghiệm của phương trình $x-3-3x(x-3)=0$ là`,
  R`$\left\{3;\dfrac13\right\}$`, [R`$\left\{3;-\dfrac13\right\}$`, R`$\left\{-3;\dfrac13\right\}$`, R`$\{3\}$`], 3,
  R`$x-3-3x(x-3)=(x-3)(1-3x)=0\Leftrightarrow x=3$ hoặc $x=\dfrac13$. Phương án $\{3\}$ là chia hai vế cho $x-3$ làm mất nghiệm; phương án $\left\{3;-\dfrac13\right\}$ là đặt nhân tử chung sai thành $(x-3)(1+3x)$.`));
chk('t4', near(1 / 3 - 3 - 3 * (1 / 3) * (1 / 3 - 3), 0));
T1.push(mc(R`Nghiệm của bất phương trình $\dfrac{4x-2}{3}+x\le\dfrac{1+5x}{4}$ là`,
  R`$x\le\dfrac{11}{13}$`, [R`$x\ge\dfrac{11}{13}$`, R`$x\le\dfrac{11}{2}$`, R`$x\le\dfrac{5}{13}$`], 0,
  R`Nhân hai vế với $12>0$: $4(4x-2)+12x\le3(1+5x)\Leftrightarrow28x-8\le15x+3\Leftrightarrow13x\le11\Leftrightarrow x\le\dfrac{11}{13}$. Phương án $x\le\dfrac{11}{2}$ là quên nhân hạng tử $x$ với $12$.`));
chk('t5', (() => { const f = (x) => (4 * x - 2) / 3 + x <= (1 + 5 * x) / 4 + 1e-12; return f(11 / 13) && !f(11 / 13 + 0.01); })());
T1.push(mc(R`Nghiệm của hệ phương trình $\begin{cases}2x-3y=-5\\-x+2y=3\end{cases}$ là`,
  '$(-1;1)$', ['$(1;-1)$', '$(1;1)$', '$(-1;-1)$'], 1,
  R`Từ phương trình thứ hai $x=2y-3$; thế vào phương trình thứ nhất: $2(2y-3)-3y=-5\Leftrightarrow y=1$, suy ra $x=-1$. Nghiệm $(-1;1)$. Phương án $(1;-1)$ là đổi dấu cả hai ẩn.`));
chk('t6', -2 - 3 === -5 && 1 + 2 === 3);
T1.push(mc(R`Giá trị của biểu thức $M=\sqrt{32}-3\sqrt8+6\sqrt{\dfrac12}+2\sqrt{50}$ là`,
  R`$11\sqrt2$`, [R`$13\sqrt2$`, R`$5\sqrt2$`, R`$8\sqrt2$`], 2,
  R`$\sqrt{32}=4\sqrt2$, $3\sqrt8=6\sqrt2$, $6\sqrt{\dfrac12}=\dfrac{6}{\sqrt2}=3\sqrt2$, $2\sqrt{50}=10\sqrt2$. Vậy $M=(4-6+3+10)\sqrt2=11\sqrt2$. Phương án $8\sqrt2$ là tính $6\sqrt{\dfrac12}=0$ hay bỏ sót hạng tử đó.`));
chk('t7', near(Math.sqrt(32) - 3 * Math.sqrt(8) + 6 * Math.sqrt(0.5) + 2 * Math.sqrt(50), 11 * Math.SQRT2));
T1.push(mc(R`Giá trị của biểu thức $A=\dfrac{\sqrt x-5}{\sqrt x+2}$ khi $x=4$ là`,
  R`$-0{,}75$`, [R`$0{,}75$`, R`$-0{,}5$`, R`$-0{,}25$`], 3,
  R`$\sqrt4=2$ nên $A=\dfrac{2-5}{2+2}=\dfrac{-3}{4}=-0{,}75$. Phương án $-0{,}25$ là thay nhầm $\sqrt x=x=4$: $\dfrac{4-5}{4}$.`,
  { verify: '(Math.sqrt(4)-5)/(Math.sqrt(4)+2)' }));
T1.push(mc(R`Cho tam giác $ABC$ vuông tại $A$ có $AC=8$ cm và $\widehat B=30^\circ$. Độ dài cạnh $BC$ là`,
  '$16$ cm', ['$4$ cm', R`$8\sqrt3$ cm`, R`$\dfrac{16\sqrt3}{3}$ cm`], 1,
  R`$AC$ là cạnh đối diện góc $B$: $\sin B=\dfrac{AC}{BC}\Rightarrow BC=\dfrac{8}{\sin30^\circ}=\dfrac{8}{0{,}5}=16$ (cm). Phương án $4$ cm là nhân thay cho chia ($8\cdot0{,}5$); phương án $8\sqrt3$ cm là độ dài $AB$; phương án $\dfrac{16\sqrt3}{3}$ cm là dùng nhầm $\cos30^\circ$.`));
chk('t9', near(8 / Math.sin(rad(30)), 16));
T1.push(mc(R`Mặt đĩa CD có dạng hình vành khuyên giới hạn bởi hai đường tròn bán kính $2{,}5$ cm và $8$ cm. Lấy $\pi\approx3{,}14$, diện tích hình vành khuyên (đơn vị: cm², làm tròn đến hàng phần mười) là`,
  R`$181{,}3$`, [R`$95{,}0$`, R`$201{,}0$`, R`$19{,}6$`], 2,
  R`$S=\pi\left(R^2-r^2\right)\approx3{,}14\cdot\left(64-6{,}25\right)=3{,}14\cdot57{,}75\approx181{,}3$ (cm²). Phương án $95{,}0$ là tính $\pi(R-r)^2$; $201{,}0$ là diện tích hình tròn lớn; $19{,}6$ là diện tích hình tròn nhỏ.`,
  { verify: r1('3.14*(64-6.25)') }));
T1.push(mc(R`Độ dài cung tròn của hình quạt có bán kính $2$ dm và góc ở tâm $150^\circ$ là`,
  R`$\dfrac{5\pi}{3}$ dm`, [R`$\dfrac{5\pi}{6}$ dm`, R`$\dfrac{10\pi}{3}$ dm`, R`$\dfrac{5\pi}{12}$ dm`], 3,
  R`$l=\dfrac{\pi Rn}{180}=\dfrac{\pi\cdot2\cdot150}{180}=\dfrac{5\pi}{3}$ (dm). Phương án $\dfrac{5\pi}{6}$ là dùng mẫu số $360$ (nhầm với công thức diện tích); $\dfrac{10\pi}{3}$ là dùng đường kính thay cho bán kính.`));
chk('t11', near(Math.PI * 2 * 150 / 180, 5 * Math.PI / 3));
T1.push(mc(R`Từ điểm $M$ nằm ngoài đường tròn $(O;R)$ với $OM=2R$, kẻ tiếp tuyến $MA$ ($A$ là tiếp điểm). Số đo góc $\widehat{AMO}$ là`,
  R`$30^\circ$`, [R`$60^\circ$`, R`$45^\circ$`, R`$120^\circ$`], 0,
  R`$OA\perp MA$ nên tam giác $OAM$ vuông tại $A$: $\sin\widehat{AMO}=\dfrac{OA}{OM}=\dfrac{R}{2R}=\dfrac12$, suy ra $\widehat{AMO}=30^\circ$. Phương án $60^\circ$ là số đo $\widehat{AOM}$ (hoặc $\widehat{AMB}$ khi kẻ thêm tiếp tuyến $MB$).`));
chk('t12', near(Math.asin(0.5), rad(30)));

T1.push(tf(R`Cho hai biểu thức $A=\dfrac{\sqrt x-3}{\sqrt x+2}$ và $B=\dfrac{2}{\sqrt x+2}-\dfrac{3}{2-\sqrt x}-\dfrac{12}{x-4}$ với $x\ge0$, $x\neq4$. Đặt $P=B:A$ (với $x\neq9$).`,
  [R`Khi $x=36$ thì $A=\dfrac38$.`, R`$B=\dfrac{5}{\sqrt x+2}$.`, R`$P=\dfrac{5}{\sqrt x+3}$.`, R`$P<0$ khi và chỉ khi $0\le x<9$ và $x\neq4$.`],
  [true, true, false, true],
  R`a) Đúng: $A=\dfrac{6-3}{6+2}=\dfrac38$. b) Đúng: $-\dfrac{3}{2-\sqrt x}=\dfrac{3}{\sqrt x-2}$, nên $B=\dfrac{2\left(\sqrt x-2\right)+3\left(\sqrt x+2\right)-12}{x-4}=\dfrac{5\sqrt x-10}{x-4}=\dfrac{5\left(\sqrt x-2\right)}{\left(\sqrt x-2\right)\left(\sqrt x+2\right)}=\dfrac{5}{\sqrt x+2}$. c) Sai: $P=\dfrac{5}{\sqrt x+2}\cdot\dfrac{\sqrt x+2}{\sqrt x-3}=\dfrac{5}{\sqrt x-3}$. d) Đúng: tử $5>0$ nên $P<0\Leftrightarrow\sqrt x<3\Leftrightarrow x<9$; kết hợp điều kiện được $0\le x<9$, $x\neq4$.`,
  { verify: '(()=>{const s=Math.sqrt,A=x=>(s(x)-3)/(s(x)+2),B=x=>2/(s(x)+2)-3/(2-s(x))-12/(x-4),P=x=>B(x)/A(x);let b=true,c=true,d=true;for(let i=0;i<=4000;i++){const x=i/100;if(x===4||x===9)continue;if(Math.abs(B(x)-5/(s(x)+2))>1e-7)b=false;if(Math.abs(P(x)-5/(s(x)+3))>1e-7)c=false;if((P(x)<0)!==(x<9))d=false}return [Math.abs(A(36)-3/8)<1e-12, b, c, d]})()' }));
T1.push(tf(R`Trong kì thi tuyển sinh vào lớp 10, trường A và trường B có tất cả $700$ học sinh lớp 9 dự thi, trong đó $500$ em đạt điểm trung bình các môn thi không dưới $8$. Tỉ lệ đó của trường A là $60\%$, của trường B là $80\%$. Gọi $x$, $y$ lần lượt là số học sinh dự thi của trường A, trường B.`,
  [R`$x$, $y$ thỏa mãn hệ $\begin{cases}x+y=700\\0{,}6x+0{,}8y=500\end{cases}$.`, R`Trường A có $300$ học sinh dự thi.`, R`Trường A có $200$ học sinh đạt điểm trung bình không dưới $8$.`, R`Tỉ lệ học sinh đạt điểm trung bình không dưới $8$ của cả hai trường lớn hơn $70\%$.`],
  [true, true, false, true],
  R`a) Đúng theo đề bài. b) Đúng: thế $y=700-x$: $0{,}6x+560-0{,}8x=500\Leftrightarrow0{,}2x=60\Leftrightarrow x=300$ (và $y=400$). c) Sai: trường A có $0{,}6\cdot300=180$ em đạt. d) Đúng: $\dfrac{500}{700}\approx71{,}4\%>70\%$.`,
  { verify: '(()=>{for(let x=0;x<=700;x++){const y=700-x;if(Math.abs(0.6*x+0.8*y-500)<1e-9)return [true, x===300, Math.abs(0.6*x-200)<1e-9, 500/700>0.7]}})()' }));
T1.push(tf(R`Ngọn hải đăng Tiên Nữ (quần đảo Trường Sa) cao $22{,}1$ m. Từ một con tàu tại điểm $A$, người ta nhìn thấy đỉnh $B$ của ngọn hải đăng theo góc $\alpha=31^\circ$ so với mặt nước; $H$ là chân ngọn hải đăng (hình bên).`,
  [R`$\tan\alpha=\dfrac{BH}{AH}$.`, R`Tàu cách chân ngọn hải đăng khoảng $36{,}8$ m (làm tròn đến hàng phần mười).`, R`Khoảng cách từ tàu đến đỉnh ngọn hải đăng khoảng $42{,}9$ m (làm tròn đến hàng phần mười).`, R`Nếu tàu tiến thêm $10$ m về phía ngọn hải đăng thì góc nhìn đỉnh ngọn hải đăng lớn hơn $40^\circ$.`],
  [true, true, true, false],
  R`a) Đúng: trong tam giác $ABH$ vuông tại $H$, $BH$ là cạnh đối, $AH$ là cạnh kề của góc $\alpha$. b) Đúng: $AH=\dfrac{22{,}1}{\tan31^\circ}\approx36{,}8$ m. c) Đúng: $AB=\dfrac{22{,}1}{\sin31^\circ}\approx42{,}9$ m. d) Sai: khi đó tàu cách chân hải đăng khoảng $36{,}78-10=26{,}78$ m, $\tan\beta=\dfrac{22{,}1}{26{,}78}\approx0{,}825$, $\beta\approx39{,}5^\circ<40^\circ$.`,
  { verify: '(()=>{const d=x=>x*Math.PI/180,AH=22.1/Math.tan(d(31));return [true, Math.round(AH*10)/10===36.8, Math.round(22.1/Math.sin(d(31))*10)/10===42.9, Math.atan(22.1/(AH-10))*180/Math.PI>40]})()', ...img('tb', 15) }));
T1.push(tf(R`Từ điểm $M$ nằm ngoài đường tròn $(O;R)$ kẻ các tiếp tuyến $MA$, $MB$ ($A$, $B$ là các tiếp điểm); $H$ là giao điểm của $MO$ và $AB$. Biết $OM=2R$ (hình bên).`,
  [R`Bốn điểm $M$, $A$, $O$, $B$ cùng thuộc đường tròn đường kính $MO$.`, R`$MO\perp AB$ tại $H$.`, R`$MA=R\sqrt2$.`, R`$\widehat{AMB}=60^\circ$.`],
  [true, true, false, true],
  R`a) Đúng: $\widehat{MAO}=\widehat{MBO}=90^\circ$ nên $A$, $B$ thuộc đường tròn đường kính $MO$ (trung tuyến ứng với cạnh huyền bằng nửa cạnh huyền). b) Đúng: $MA=MB$, $OA=OB$ nên $MO$ là đường trung trực của $AB$. c) Sai: $MA=\sqrt{OM^2-OA^2}=\sqrt{4R^2-R^2}=R\sqrt3$. d) Đúng: $\sin\widehat{AMO}=\dfrac{R}{2R}=\dfrac12\Rightarrow\widehat{AMO}=30^\circ$; $MO$ là tia phân giác của $\widehat{AMB}$ nên $\widehat{AMB}=60^\circ$.`,
  { verify: `(()=>{${V}const O=[0,0],M=[2,0],t=Math.acos(1/2),A=[Math.cos(t),Math.sin(t)],B=[A[0],-A[1]],I=[1,0];const ang=Math.acos(dot(sub(A,M),sub(B,M))/len(sub(A,M))/len(sub(B,M)))*180/Math.PI;return [near(len(sub(A,I)),1)&&near(len(sub(B,I)),1), near(dot(sub(M,O),sub(B,A)),0), near(len(sub(A,M)),Math.SQRT2), Math.abs(ang-60)<1e-9]})()`, ...img('tb', 16) }));

T1.push(sa(R`Tìm $x$, biết $5\sqrt{2x}+2\sqrt{8x}-\sqrt{18x}=12$.`, ['2'],
  R`Điều kiện $x\ge0$. $2\sqrt{8x}=4\sqrt{2x}$, $\sqrt{18x}=3\sqrt{2x}$. Phương trình trở thành $(5+4-3)\sqrt{2x}=12\Leftrightarrow\sqrt{2x}=2\Leftrightarrow2x=4\Leftrightarrow x=2$ (thỏa mãn).`,
  { verify: '(()=>{for(let i=0;i<=10000;i++){const x=i/100;if(Math.abs(5*Math.sqrt(2*x)+2*Math.sqrt(8*x)-Math.sqrt(18*x)-12)<1e-9)return x}})()' }));
T1.push(sa(R`Trong trò chơi xích đu, dây xích đu $OA=3$ m (căng, không dãn) tạo với phương thẳng đứng một góc $\widehat{AOH}=43^\circ$. Tính khoảng cách $AH$ từ em bé đến phương thẳng đứng đi qua $O$ (đơn vị: m, làm tròn đến hàng phần trăm; hình bên).`, ['2,05', '2.05'],
  R`Tam giác $AOH$ vuông tại $H$, $AH$ là cạnh đối diện góc $43^\circ$: $AH=OA\cdot\sin43^\circ=3\sin43^\circ\approx2{,}05$ (m).`,
  { verify: r2('3*Math.sin(43*Math.PI/180)'), ...img('tb', 18) }));
T1.push(sa(R`Một ô tô leo dốc thẳng với vận tốc $60$ km/h trong $15$ phút thì lên tới đỉnh dốc. Biết chiều dài con dốc theo phương ngang là $13$ km (hình bên). Tính góc $\alpha$ tạo bởi mặt dốc và phương ngang (đơn vị: độ, làm tròn đến hàng đơn vị).`, ['30'],
  R`Quãng đường ô tô đi trên mặt dốc: $AB=60\cdot\dfrac{15}{60}=15$ km. Tam giác $ABC$ vuông tại $C$: $\cos\alpha=\dfrac{AC}{AB}=\dfrac{13}{15}$, suy ra $\alpha\approx29{,}9^\circ\approx30^\circ$.`,
  { verify: 'Math.round(Math.acos(13/15)*180/Math.PI)', ...img('tb', 19) }));
T1.push(sa(R`Một mảnh giấy có dạng một phần tư hình vành khuyên, trong đó hình vành khuyên giới hạn bởi hai đường tròn cùng tâm có bán kính $4{,}5$ dm và $6$ dm. Tính diện tích mảnh giấy (đơn vị: dm², làm tròn đến hàng phần mười).`, ['12,4', '12.4'],
  R`Diện tích hình vành khuyên: $\pi\left(6^2-4{,}5^2\right)=15{,}75\pi$. Mảnh giấy là một phần tư: $S=\dfrac{15{,}75\pi}{4}\approx12{,}4$ (dm²).`,
  { verify: r1('Math.PI*(36-20.25)/4') }));
T1.push(sa(R`Tính giá trị của biểu thức $B=\left(\sqrt7-3\right)\cdot\sqrt{\left(3+\sqrt7\right)^2}$.`, ['-2'],
  R`Vì $3+\sqrt7>0$ nên $\sqrt{\left(3+\sqrt7\right)^2}=3+\sqrt7$. Do đó $B=\left(\sqrt7-3\right)\left(\sqrt7+3\right)=7-9=-2$.`,
  { verify: 'Math.round((Math.sqrt(7)-3)*Math.abs(3+Math.sqrt(7))*1e9)/1e9' }));
T1.push(sa(R`Khi tia nắng mặt trời tạo với mặt đất một góc $40^\circ$ thì bóng của một tòa tháp trên mặt đất dài $135$ m (hình bên). Tính chiều cao $h$ của tòa tháp (đơn vị: m, làm tròn đến hàng phần mười).`, ['113,3', '113.3'],
  R`Tam giác vuông tạo bởi tháp, bóng và tia nắng: $\tan40^\circ=\dfrac{h}{135}\Rightarrow h=135\tan40^\circ\approx113{,}3$ (m).`,
  { verify: r1('135*Math.tan(40*Math.PI/180)'), ...img('tb', 22) }));

// =====================================================================
// MỨC ĐỘ 2 — Đề 8
// =====================================================================
const T2 = [];
T2.push(mc(R`Giá trị của biểu thức $C=\sqrt{\left(1-\sqrt5\right)^2}-6\sqrt5-\dfrac{\sqrt{55}}{\sqrt{11}}+1$ là`,
  R`$-6\sqrt5$`, [R`$2-6\sqrt5$`, R`$-4\sqrt5$`, R`$6\sqrt5$`], 2,
  R`Vì $1<\sqrt5$ nên $\sqrt{\left(1-\sqrt5\right)^2}=\sqrt5-1$; $\dfrac{\sqrt{55}}{\sqrt{11}}=\sqrt5$. Do đó $C=\sqrt5-1-6\sqrt5-\sqrt5+1=-6\sqrt5$. Phương án $2-6\sqrt5$ là viết sai $\sqrt{\left(1-\sqrt5\right)^2}=1-\sqrt5$ rồi tính tiếp.`));
chk('k1', near(Math.abs(1 - Math.sqrt(5)) - 6 * Math.sqrt(5) - Math.sqrt(55) / Math.sqrt(11) + 1, -6 * Math.sqrt(5)));
T2.push(mc(R`Nghiệm của phương trình $\sqrt{4y-20}+\sqrt{y-5}-\dfrac13\sqrt{9y-45}=4$ là`,
  '$y=9$', ['$y=7$', '$y=21$', '$y=5$'], 0,
  R`Điều kiện $y\ge5$. $\sqrt{4y-20}=2\sqrt{y-5}$, $\dfrac13\sqrt{9y-45}=\sqrt{y-5}$. Phương trình trở thành $2\sqrt{y-5}=4\Leftrightarrow\sqrt{y-5}=2\Leftrightarrow y-5=4\Leftrightarrow y=9$ (thỏa mãn). Phương án $y=7$ là quên bình phương ($y-5=2$); $y=21$ là tính sai thành $\sqrt{y-5}=4$.`));
chk('k2', near(Math.sqrt(16) + Math.sqrt(4) - Math.sqrt(36) / 3, 4));
T2.push(mc(R`Tập nghiệm của phương trình $\sqrt{x^2+5}=\sqrt{4x+1}$ là`,
  R`$\{2\}$`, [R`$\{-2\}$`, R`$\{-2;2\}$`, R`$\varnothing$`], 1,
  R`Điều kiện $4x+1\ge0$. Bình phương hai vế: $x^2+5=4x+1\Leftrightarrow x^2-4x+4=0\Leftrightarrow(x-2)^2=0\Leftrightarrow x=2$ (thỏa mãn $4\cdot2+1>0$). Phương án $\{-2;2\}$ là giải nhầm $x^2=4$.`));
chk('k3', near(Math.sqrt(9), Math.sqrt(9)));
T2.push(mc(R`Tập nghiệm của phương trình $\dfrac{x+2}{x-2}-\dfrac{2}{x^2-2x}=\dfrac1x$ là`,
  R`$\{-1\}$`, [R`$\{0;-1\}$`, R`$\{0\}$`, R`$\varnothing$`], 3,
  R`Điều kiện $x\neq0$, $x\neq2$; mẫu chung $x(x-2)$. Khử mẫu: $x(x+2)-2=x-2\Leftrightarrow x^2+x=0\Leftrightarrow x(x+1)=0\Leftrightarrow x=0$ hoặc $x=-1$. Loại $x=0$. Tập nghiệm $\{-1\}$. Phương án $\{0;-1\}$ là quên đối chiếu điều kiện.`));
chk('k4', near((-1 + 2) / (-3) - 2 / (1 + 2), 1 / -1));
T2.push(mc(R`Biết hệ phương trình $\begin{cases}x+y=6\\2x-y=a\end{cases}$ có nghiệm $(x;y)$ thỏa mãn $x=2y$. Giá trị của $a$ là`,
  '$6$', ['$10$', '$2$', '$8$'], 0,
  R`Từ $x+y=6$ và $x=2y$ suy ra $3y=6$, $y=2$, $x=4$. Thay vào phương trình thứ hai: $a=2\cdot4-2=6$. Phương án $10$ là tính $2x+y$; phương án $8$ là quên trừ $y$.`,
  { verify: '(()=>{for(let y=-20;y<=20;y++){const x=2*y;if(x+y===6)return 2*x-y}})()' }));
T2.push(mc(R`Cho $a>b>0$. Khẳng định nào sau đây đúng?`,
  R`$a^2>ab$`, [R`$a^2<ab$`, R`$a^2=ab$`, 'Không so sánh được $a^2$ và $ab$'], 1,
  R`Nhân hai vế của $a>b$ với số dương $a$ thì bất đẳng thức giữ nguyên chiều: $a\cdot a>a\cdot b$, tức $a^2>ab$. Phương án $a^2<ab$ là đổi chiều sai (chỉ đổi chiều khi nhân với số âm).`));
T2.push(mc(R`Cho $Q=\dfrac{\sqrt x-5}{\sqrt x+4}$ với $x\ge0$. Khẳng định nào sau đây đúng?`,
  R`$Q<1$ với mọi $x\ge0$`, [R`$Q>1$ với mọi $x\ge0$`, R`$Q=1$ khi $x=25$`, R`$Q<1$ chỉ khi $x<25$`], 2,
  R`$Q-1=\dfrac{\sqrt x-5-\sqrt x-4}{\sqrt x+4}=\dfrac{-9}{\sqrt x+4}<0$ với mọi $x\ge0$, nên $Q<1$. Khi $x=25$ thì $Q=0$ chứ không bằng $1$; phương án "$Q<1$ chỉ khi $x<25$" là nhầm điều kiện $Q<0$.`));
chk('k7', [0, 1, 25, 100].every((x) => (Math.sqrt(x) - 5) / (Math.sqrt(x) + 4) < 1));
T2.push(mc(R`Một máy bay cất cánh theo đường thẳng tạo với phương ngang góc $25^\circ$. Để đạt độ cao $2000$ m, máy bay phải bay một quãng đường $AB$ dài bao nhiêu mét (làm tròn đến hàng phần mười; hình bên)?`,
  R`$4732{,}4$`, [R`$2206{,}8$`, R`$4289{,}0$`, R`$845{,}2$`], 3,
  R`Tam giác $ABH$ vuông tại $H$, $BH=2000$ m là cạnh đối diện góc $25^\circ$: $AB=\dfrac{2000}{\sin25^\circ}\approx4732{,}4$ (m). Phương án $2206{,}8$ là dùng nhầm $\cos$; $4289{,}0$ là $AH=\dfrac{2000}{\tan25^\circ}$; $845{,}2$ là nhân thay cho chia ($2000\sin25^\circ$).`,
  { verify: r1('2000/Math.sin(25*Math.PI/180)'), ...img('kha', 8) }));
chk('k8', Math.round(2000 / Math.cos(rad(25)) * 10) / 10 === 2206.8 && Math.round(2000 / Math.tan(rad(25)) * 10) / 10 === 4289 && Math.round(2000 * Math.sin(rad(25)) * 10) / 10 === 845.2);
T2.push(mc(R`Cho tam giác $ABC$ vuông tại $A$, đường cao $AH$ có $BH=4$ cm, $CH=9$ cm. Độ dài $AH$ (đơn vị: cm) là`,
  '$6$', [R`$6{,}5$`, '$36$', '$5$'], 0,
  R`Hai tam giác vuông $HBA$ và $HAC$ đồng dạng (cùng phụ với góc $B$) nên $\dfrac{AH}{CH}=\dfrac{BH}{AH}$, tức $AH^2=BH\cdot CH=36$, $AH=6$ cm. Phương án $36$ là quên khai căn; $6{,}5$ là nửa cạnh huyền $\dfrac{13}{2}$.`,
  { verify: 'Math.sqrt(4*9)' }));
T2.push(mc(R`Hai tiếp tuyến tại $A$ và $B$ của đường tròn $(O;4\text{ cm})$ cắt nhau tại $M$. Biết $\widehat{AOB}=120^\circ$. Độ dài $MA$ là`,
  R`$4\sqrt3$ cm`, ['$4$ cm', '$8$ cm', R`$\dfrac{4\sqrt3}{3}$ cm`], 1,
  R`$OM$ là tia phân giác của $\widehat{AOB}$ nên $\widehat{AOM}=60^\circ$. Tam giác $OAM$ vuông tại $A$: $MA=OA\cdot\tan60^\circ=4\sqrt3$ cm. Phương án $8$ cm là độ dài $OM$; $\dfrac{4\sqrt3}{3}$ cm là dùng $\tan30^\circ$.`));
chk('k10', near(4 * Math.tan(rad(60)), 4 * Math.sqrt(3)));
T2.push(mc(R`Một chiếc quạt giấy khi mở ra có dạng hình quạt tròn bán kính $2$ dm, góc ở tâm $150^\circ$. Diện tích hình quạt (đơn vị: dm², làm tròn đến hàng phần trăm) là`,
  R`$5{,}24$`, [R`$2{,}62$`, R`$10{,}47$`, R`$12{,}57$`], 2,
  R`$S=\dfrac{\pi R^2n}{360}=\dfrac{\pi\cdot4\cdot150}{360}=\dfrac{5\pi}{3}\approx5{,}24$ (dm²). Phương án $10{,}47$ là dùng mẫu số $180$; $12{,}57$ là diện tích cả hình tròn; $2{,}62$ là chia đôi thêm một lần.`,
  { verify: r2('Math.PI*4*150/360') }));
T2.push(mc(R`Cho hai đường tròn $(O;5\text{ cm})$ và $(O';3\text{ cm})$ với $OO'=8$ cm. Vị trí tương đối của hai đường tròn là`,
  'tiếp xúc ngoài', ['cắt nhau', 'tiếp xúc trong', 'ở ngoài nhau'], 3,
  R`$OO'=8=5+3=R+r$ nên hai đường tròn tiếp xúc ngoài. Phương án "ở ngoài nhau" ứng với $OO'>R+r$; "tiếp xúc trong" ứng với $OO'=R-r=2$.`));

T2.push(tf(R`Cho hai biểu thức $A=\dfrac{\sqrt x-5}{\sqrt x+2}$ và $B=\dfrac{\sqrt x}{\sqrt x+4}-\dfrac{2}{\sqrt x-4}-\dfrac{4\sqrt x}{16-x}$ với $x\ge0$, $x\neq16$. Đặt $Q=A\cdot B$.`,
  [R`Khi $x=4$ thì $A=-\dfrac34$.`, R`$B=\dfrac{\sqrt x+2}{\sqrt x+4}$.`, R`$Q^2=2Q$ khi và chỉ khi $x=25$.`, R`Số nguyên $x$ nhỏ nhất để $Q\ge-\dfrac23$ là $x=3$.`],
  [true, true, true, false],
  R`a) Đúng: $A=\dfrac{2-5}{2+2}=-\dfrac34$. b) Đúng: $B=\dfrac{\sqrt x\left(\sqrt x-4\right)-2\left(\sqrt x+4\right)+4\sqrt x}{x-16}=\dfrac{x-2\sqrt x-8}{x-16}=\dfrac{\left(\sqrt x-4\right)\left(\sqrt x+2\right)}{\left(\sqrt x-4\right)\left(\sqrt x+4\right)}=\dfrac{\sqrt x+2}{\sqrt x+4}$. c) Đúng: $Q=\dfrac{\sqrt x-5}{\sqrt x+4}$; $Q^2=2Q\Leftrightarrow Q(Q-2)=0$. Vì $Q=1-\dfrac{9}{\sqrt x+4}<1$ nên $Q\neq2$; $Q=0\Leftrightarrow x=25$. d) Sai: $Q\ge-\dfrac23\Leftrightarrow3\left(\sqrt x-5\right)\ge-2\left(\sqrt x+4\right)\Leftrightarrow5\sqrt x\ge7\Leftrightarrow x\ge1{,}96$; số nguyên nhỏ nhất là $x=2$.`,
  { verify: '(()=>{const s=Math.sqrt,A=x=>(s(x)-5)/(s(x)+2),B=x=>s(x)/(s(x)+4)-2/(s(x)-4)-4*s(x)/(16-x),Q=x=>A(x)*B(x);let b=true;const roots=[];for(let i=0;i<=10000;i++){const x=i/100;if(x===16)continue;if(Math.abs(B(x)-(s(x)+2)/(s(x)+4))>1e-7)b=false;if(Math.abs(Q(x)**2-2*Q(x))<1e-9)roots.push(x)}let m=null;for(let x=0;x<=100&&m===null;x++)if(x!==16&&Q(x)>=-2/3)m=x;return [Math.abs(A(4)+0.75)<1e-12, b, roots.length===1&&roots[0]===25, m===3]})()' }));
T2.push(tf(R`Một mảnh vườn hình chữ nhật có chu vi $34$ m. Nếu tăng chiều dài thêm $3$ m và tăng chiều rộng thêm $2$ m thì diện tích tăng thêm $45$ m². Gọi $x$, $y$ (m) lần lượt là chiều dài và chiều rộng ban đầu.`,
  [R`$x+y=17$.`, R`$2x+3y=39$.`, R`Chiều rộng ban đầu của mảnh vườn là $6$ m.`, R`Diện tích mảnh vườn sau khi mở rộng là $105$ m².`],
  [true, true, false, true],
  R`a) Đúng: nửa chu vi là $17$ m. b) Đúng: $(x+3)(y+2)-xy=45\Leftrightarrow2x+3y+6=45\Leftrightarrow2x+3y=39$. c) Sai: thế $x=17-y$: $34-2y+3y=39\Leftrightarrow y=5$, nên chiều rộng là $5$ m (chiều dài $12$ m). d) Đúng: $(12+3)(5+2)=105$ m².`,
  { verify: '(()=>{for(let y=1;y<17;y++){const x=17-y;if((x+3)*(y+2)-x*y===45)return [x+y===17, 2*x+3*y===39, y===6, (x+3)*(y+2)===105]}})()' }));
T2.push(tf(R`Trong trò chơi xích đu, dây xích đu $OA=3$ m (căng, không dãn) tạo với phương thẳng đứng một góc $\widehat{AOH}=43^\circ$; $H$ là hình chiếu của em bé $A$ trên phương thẳng đứng $OK$, $K$ là vị trí thấp nhất của em bé (vị trí cân bằng, $OK=OA$; hình bên).`,
  [R`$AH\approx2{,}05$ m (làm tròn đến hàng phần trăm).`, R`$OH\approx2{,}19$ m (làm tròn đến hàng phần trăm).`, R`Em bé ở vị trí $A$ cao hơn vị trí cân bằng khoảng $0{,}81$ m (làm tròn đến hàng phần trăm).`, R`Nếu góc $\widehat{AOH}=60^\circ$ thì em bé cao hơn vị trí cân bằng $1{,}6$ m.`],
  [true, true, true, false],
  R`Tam giác $AOH$ vuông tại $H$. a) Đúng: $AH=3\sin43^\circ\approx2{,}05$ m. b) Đúng: $OH=3\cos43^\circ\approx2{,}19$ m. c) Đúng: độ cao so với vị trí cân bằng là $HK=OK-OH=3-3\cos43^\circ\approx0{,}81$ m. d) Sai: $3-3\cos60^\circ=3-1{,}5=1{,}5$ m.`,
  { verify: '(()=>{const d=x=>x*Math.PI/180,R=v=>Math.round(v*100)/100;return [R(3*Math.sin(d(43)))===2.05, R(3*Math.cos(d(43)))===2.19, R(3-3*Math.cos(d(43)))===0.81, Math.abs(3-3*Math.cos(d(60))-1.6)<1e-9]})()', ...img('kha', 15) }));
T2.push(tf(R`Cho đường tròn $(O;5\text{ cm})$ và điểm $A$ với $OA=13$ cm. Kẻ các tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm); $H$ là giao điểm của $OA$ và $BC$. Tia $AO$ cắt đường tròn tại $M$ và $N$ ($M$ nằm giữa $A$ và $N$; hình bên).`,
  [R`$AB=12$ cm.`, R`$AH=\dfrac{25}{13}$ cm.`, R`$AM\cdot AN=AH\cdot AO$.`, R`$BC\approx9{,}2$ cm (làm tròn đến hàng phần mười).`],
  [true, false, true, true],
  R`a) Đúng: $AB=\sqrt{OA^2-OB^2}=\sqrt{169-25}=12$ cm. b) Sai: tam giác $OBA$ vuông tại $B$, đường cao $BH$: $AH=\dfrac{AB^2}{AO}=\dfrac{144}{13}$ cm (còn $\dfrac{25}{13}$ là $OH$). c) Đúng: $AM=13-5=8$, $AN=13+5=18$, $AM\cdot AN=144$; $AH\cdot AO=AB^2=144$. d) Đúng: $BH=\dfrac{OB\cdot AB}{OA}=\dfrac{60}{13}$, $BC=2BH=\dfrac{120}{13}\approx9{,}2$ cm.`,
  { verify: `(()=>{${V}const O=[0,0],A=[13,0],t=Math.acos(5/13),B=[5*Math.cos(t),5*Math.sin(t)],C=[B[0],-B[1]],Hh=[B[0],0],M=[5,0],N=[-5,0];return [near(len(sub(B,A)),12), near(len(sub(Hh,A)),25/13), near(len(sub(M,A))*len(sub(N,A)),len(sub(Hh,A))*len(sub(O,A))), Math.round(len(sub(C,B))*10)/10===9.2]})()`, ...img('kha', 16) }));

T2.push(sa(R`Tính tổng các giá trị của $x$ thỏa mãn $\sqrt{9x^2-12x+4}=\sqrt{x^2}$.`, ['1,5', '1.5'],
  R`$\sqrt{9x^2-12x+4}=\sqrt{(3x-2)^2}=|3x-2|$ và $\sqrt{x^2}=|x|$. Phương trình $|3x-2|=|x|\Leftrightarrow3x-2=x$ hoặc $3x-2=-x\Leftrightarrow x=1$ hoặc $x=0{,}5$. Tổng bằng $1{,}5$.`,
  { verify: '(()=>{let s=0;for(let i=-4000;i<=4000;i++){const x=i/100;if(Math.abs(Math.sqrt(9*x*x-12*x+4)-Math.sqrt(x*x))<1e-9)s+=x}return Math.round(s*1e9)/1e9})()' }));
T2.push(sa(R`Cho $A=\dfrac{\sqrt x-3}{\sqrt x-2}$ và $B=\dfrac{\sqrt x-1}{\sqrt x+2}+\dfrac{5\sqrt x-2}{x-4}$ với $x\ge0$, $x\neq4$, $x\neq9$. Đặt $P=B:A$. Có bao nhiêu giá trị nguyên của $x$ để $P<1$?`, ['8'],
  R`$B=\dfrac{\left(\sqrt x-1\right)\left(\sqrt x-2\right)+5\sqrt x-2}{x-4}=\dfrac{x+2\sqrt x}{x-4}=\dfrac{\sqrt x}{\sqrt x-2}$. $P=\dfrac{\sqrt x}{\sqrt x-2}\cdot\dfrac{\sqrt x-2}{\sqrt x-3}=\dfrac{\sqrt x}{\sqrt x-3}$. $P-1=\dfrac{3}{\sqrt x-3}<0\Leftrightarrow\sqrt x<3\Leftrightarrow x<9$. Kết hợp điều kiện: $x\in\{0;1;2;3;5;6;7;8\}$, có $8$ giá trị.`,
  { verify: '(()=>{const s=Math.sqrt,A=x=>(s(x)-3)/(s(x)-2),B=x=>(s(x)-1)/(s(x)+2)+(5*s(x)-2)/(x-4);let c=0;for(let x=0;x<=1000;x++){if(x===4||x===9)continue;if(B(x)/A(x)<1)c++}return c})()' }));
T2.push(sa(R`Tìm $x$, biết $\sqrt[3]{2x+1}=-3$.`, ['-14'],
  R`Lập phương hai vế: $2x+1=(-3)^3=-27\Leftrightarrow2x=-28\Leftrightarrow x=-14$. Phương trình chứa căn bậc ba không cần điều kiện xác định.`,
  { verify: '(()=>{for(let x=-50;x<=50;x++)if(Math.abs(Math.cbrt(2*x+1)+3)<1e-12)return x})()' }));
T2.push(sa(R`Tính giá trị của biểu thức $H=\left(\dfrac{2}{\sqrt3-1}+\dfrac{3}{\sqrt3-2}+\dfrac{15}{3-\sqrt3}\right)\cdot\dfrac{1}{\sqrt3+5}$.`, ['0,5', '0.5'],
  R`Trục căn thức ở mẫu: $\dfrac{2}{\sqrt3-1}=\sqrt3+1$; $\dfrac{3}{\sqrt3-2}=\dfrac{3\left(\sqrt3+2\right)}{3-4}=-3\sqrt3-6$; $\dfrac{15}{3-\sqrt3}=\dfrac{15\left(3+\sqrt3\right)}{6}=\dfrac{15+5\sqrt3}{2}$. Tổng trong ngoặc: $\sqrt3+1-3\sqrt3-6+\dfrac{15+5\sqrt3}{2}=\dfrac{\sqrt3+5}{2}$. Vậy $H=\dfrac{\sqrt3+5}{2}\cdot\dfrac{1}{\sqrt3+5}=0{,}5$.`,
  { verify: 'Math.round((2/(Math.sqrt(3)-1)+3/(Math.sqrt(3)-2)+15/(3-Math.sqrt(3)))/(Math.sqrt(3)+5)*1e9)/1e9' }));
T2.push(sa(R`Từ điểm $M$ nằm ngoài đường tròn $(O;3\text{ cm})$ với $OM=6$ cm, kẻ các tiếp tuyến $MA$, $MB$ ($A$, $B$ là các tiếp điểm). Tính diện tích tứ giác $MAOB$ (đơn vị: cm², làm tròn đến hàng phần mười).`, ['15,6', '15.6'],
  R`$MA=\sqrt{36-9}=3\sqrt3$ cm. Tứ giác $MAOB$ gồm hai tam giác vuông bằng nhau $OAM$ và $OBM$: $S=2\cdot\dfrac12\cdot OA\cdot MA=3\cdot3\sqrt3=9\sqrt3\approx15{,}6$ (cm²).`,
  { verify: r1('2*0.5*3*Math.sqrt(36-9)') }));
T2.push(sa(R`Bánh xe của một chiếc xe đạp có đường kính $650$ mm. Khi bánh xe lăn đúng $100$ vòng thì xe đi được quãng đường bao nhiêu mét (làm tròn đến hàng phần mười)?`, ['204,2', '204.2'],
  R`Chu vi bánh xe: $C=\pi d=0{,}65\pi$ (m). Sau $100$ vòng xe đi được $100\cdot0{,}65\pi=65\pi\approx204{,}2$ (m).`,
  { verify: r1('100*Math.PI*0.65') }));

// =====================================================================
// MỨC ĐỘ 3 — Đề 9
// =====================================================================
const T3 = [];
T3.push(mc(R`Giá trị của biểu thức $D=\dfrac{3+2\sqrt3}{\sqrt3}+\dfrac{2+\sqrt2}{\sqrt2+1}-\left(2+\sqrt3\right)$ là`,
  R`$\sqrt2$`, [R`$2+\sqrt2$`, R`$2\sqrt3+\sqrt2$`, '$0$'], 0,
  R`$\dfrac{3+2\sqrt3}{\sqrt3}=\dfrac{\sqrt3\left(\sqrt3+2\right)}{\sqrt3}=\sqrt3+2$; $\dfrac{2+\sqrt2}{\sqrt2+1}=\dfrac{\sqrt2\left(\sqrt2+1\right)}{\sqrt2+1}=\sqrt2$. Vậy $D=\sqrt3+2+\sqrt2-2-\sqrt3=\sqrt2$. Phương án $2+\sqrt2$ là quên trừ số $2$ trong ngoặc.`));
chk('g1', near((3 + 2 * Math.sqrt(3)) / Math.sqrt(3) + (2 + Math.SQRT2) / (Math.SQRT2 + 1) - 2 - Math.sqrt(3), Math.SQRT2));
T3.push(mc(R`Giá trị của biểu thức $E=\left(\dfrac{\sqrt{14}-\sqrt7}{1-\sqrt2}+\dfrac{\sqrt{15}-\sqrt5}{1-\sqrt3}\right):\dfrac{1}{\sqrt7-\sqrt5}$ là`,
  '$-2$', ['$2$', '$-12$', '$12$'], 1,
  R`$\dfrac{\sqrt{14}-\sqrt7}{1-\sqrt2}=\dfrac{\sqrt7\left(\sqrt2-1\right)}{1-\sqrt2}=-\sqrt7$; $\dfrac{\sqrt{15}-\sqrt5}{1-\sqrt3}=\dfrac{\sqrt5\left(\sqrt3-1\right)}{1-\sqrt3}=-\sqrt5$. Vậy $E=-\left(\sqrt7+\sqrt5\right)\left(\sqrt7-\sqrt5\right)=-(7-5)=-2$. Phương án $2$ là quên dấu "$-$" khi rút gọn; $-12$ là tính nhầm $(7+5)$.`,
  { verify: 'Math.round(((Math.sqrt(14)-Math.sqrt(7))/(1-Math.sqrt(2))+(Math.sqrt(15)-Math.sqrt(5))/(1-Math.sqrt(3)))*(Math.sqrt(7)-Math.sqrt(5))*1e9)/1e9' }));
T3.push(mc(R`Giá trị của biểu thức $G=\sqrt[3]{\left(1-\sqrt2\right)^3}-2\sqrt8+6$ là`,
  R`$7-5\sqrt2$`, [R`$5-3\sqrt2$`, R`$7-3\sqrt2$`, R`$5-5\sqrt2$`], 2,
  R`$\sqrt[3]{a^3}=a$ với mọi $a$ (kể cả $a<0$), nên $\sqrt[3]{\left(1-\sqrt2\right)^3}=1-\sqrt2$. $2\sqrt8=4\sqrt2$. Vậy $G=1-\sqrt2-4\sqrt2+6=7-5\sqrt2$. Phương án $5-3\sqrt2$ là lấy nhầm $\sqrt[3]{\left(1-\sqrt2\right)^3}=\sqrt2-1$ (giống quy tắc căn bậc hai).`));
chk('g3', near(Math.cbrt((1 - Math.SQRT2) ** 3) - 2 * Math.sqrt(8) + 6, 7 - 5 * Math.SQRT2));
T3.push(mc(R`Cho hệ phương trình $\begin{cases}mx-y=1\\x+my=3\end{cases}$ ($m$ là tham số). Hệ có nghiệm $(x;y)$ thỏa mãn $x>0$ và $y>0$ khi và chỉ khi`,
  R`$m>\dfrac13$`, [R`$m>-3$`, R`$-3<m<\dfrac13$`, R`$m<\dfrac13$`], 3,
  R`Từ phương trình thứ nhất $y=mx-1$; thế vào phương trình thứ hai: $x+m(mx-1)=3\Leftrightarrow\left(m^2+1\right)x=m+3\Leftrightarrow x=\dfrac{m+3}{m^2+1}$ (luôn có nghiệm duy nhất vì $m^2+1>0$), $y=\dfrac{m(m+3)}{m^2+1}-1=\dfrac{3m-1}{m^2+1}$. $x>0\Leftrightarrow m>-3$; $y>0\Leftrightarrow m>\dfrac13$. Kết hợp: $m>\dfrac13$. Phương án $m>-3$ chỉ xét điều kiện $x>0$.`));
chk('g4', [-2, 0, 0.3, 0.34, 1, 5].every((m) => { const x = (m + 3) / (m * m + 1), y = (3 * m - 1) / (m * m + 1); return near(m * x - y, 1) && near(x + m * y, 3) && ((x > 0 && y > 0) === (m > 1 / 3)); }));
T3.push(mc(R`Cho $Q=\dfrac{\sqrt x-5}{\sqrt x+4}$ với $x\ge0$. Có bao nhiêu số thực $x$ để $Q$ nhận giá trị nguyên?`,
  '$2$', ['$1$', '$3$', '$0$'], 0,
  R`$Q=1-\dfrac{9}{\sqrt x+4}$. Vì $\sqrt x+4\ge4$ nên $0<\dfrac{9}{\sqrt x+4}\le\dfrac94$, do đó $-\dfrac54\le Q<1$. $Q$ nguyên khi $Q=0$ hoặc $Q=-1$: $Q=0\Leftrightarrow\sqrt x=5\Leftrightarrow x=25$; $Q=-1\Leftrightarrow\sqrt x+4=4{,}5\Leftrightarrow x=0{,}25$. Có $2$ giá trị. Phương án $1$ là chỉ xét $x$ nguyên.`,
  { verify: '(()=>{let c=0;for(let k=-10;k<=10;k++){if(k===1)continue;const t=9/(1-k)-4;if(t>=0&&Math.abs((t-5)/(t+4)-k)<1e-12)c++}return c})()' }));
T3.push(mc(R`Cho $P=\dfrac{5}{\sqrt x-3}$ với $x\ge0$, $x\neq4$, $x\neq9$. Có bao nhiêu số nguyên $x$ để $P$ nhận giá trị nguyên âm?`,
  '$0$', ['$1$', '$2$', '$3$'], 1,
  R`$P<0\Leftrightarrow0\le x<9$. Với $x$ nguyên mà $\sqrt x$ vô tỉ thì $P$ vô tỉ, nên $\sqrt x\in\{0;1;2\}$ (đã có $x<9$), tức $x\in\{0;1;4\}$: $P=-\dfrac53$, $P=-\dfrac52$, $P=-5$. Chỉ $x=4$ cho $P$ nguyên nhưng $x=4$ bị loại theo điều kiện. Vậy không có giá trị nào. Phương án $1$ là quên điều kiện $x\neq4$.`,
  { verify: '(()=>{let c=0;for(let x=0;x<=1000;x++){if(x===4||x===9)continue;const v=5/(Math.sqrt(x)-3);if(v<0&&Math.abs(v-Math.round(v))<1e-9)c++}return c})()' }));
T3.push(mc(R`Cho $P=\dfrac{5}{\sqrt x-3}$ với $x\ge0$, $x\neq4$, $x\neq9$. Có bao nhiêu số nguyên tố $x$ thỏa mãn $|P|=-P$?`,
  '$4$', ['$3$', '$5$', '$2$'], 2,
  R`$|P|=-P\Leftrightarrow P\le0\Leftrightarrow\sqrt x-3<0\Leftrightarrow x<9$ (vì tử $5>0$, $P\neq0$). Các số nguyên tố nhỏ hơn $9$ là $2;3;5;7$ (đều khác $4$): có $4$ số. Phương án $3$ là bỏ sót số $2$.`,
  { verify: '(()=>{const pr=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true};let c=0;for(let x=0;x<=1000;x++){if(x===4||x===9||!pr(x))continue;const v=5/(Math.sqrt(x)-3);if(Math.abs(v)===-v)c++}return c})()' }));
T3.push(mc(R`Một con tàu nhìn đỉnh ngọn hải đăng Tiên Nữ cao $22{,}1$ m theo góc $31^\circ$. Tàu tiến thẳng về phía hải đăng thì nhìn đỉnh hải đăng theo góc $45^\circ$ (hình bên). Quãng đường tàu đã đi giữa hai lần quan sát (đơn vị: m, làm tròn đến hàng phần mười) là`,
  R`$14{,}7$`, [R`$36{,}8$`, R`$22{,}1$`, R`$11{,}7$`], 3,
  R`Lần đầu tàu cách chân hải đăng $\dfrac{22{,}1}{\tan31^\circ}\approx36{,}78$ m; lần sau cách $\dfrac{22{,}1}{\tan45^\circ}=22{,}1$ m. Quãng đường đã đi $\approx36{,}78-22{,}1\approx14{,}7$ m. Phương án $36{,}8$ và $22{,}1$ là khoảng cách ở từng lần quan sát; $11{,}7$ là hiệu khoảng cách từ tàu đến đỉnh hải đăng ở hai lần ($\dfrac{22{,}1}{\sin31^\circ}-\dfrac{22{,}1}{\sin45^\circ}\approx42{,}91-31{,}25$).`,
  { verify: r1('22.1/Math.tan(31*Math.PI/180)-22.1'), ...img('gioi', 8) }));
T3.push(mc(R`Cho góc nhọn $\alpha$ thỏa mãn $\sin\alpha+\cos\alpha=1{,}4$. Giá trị của $\sin\alpha\cdot\cos\alpha$ là`,
  R`$0{,}48$`, [R`$0{,}96$`, R`$0{,}98$`, R`$0{,}2$`], 0,
  R`Bình phương hai vế: $\sin^2\alpha+2\sin\alpha\cos\alpha+\cos^2\alpha=1{,}96$. Vì $\sin^2\alpha+\cos^2\alpha=1$ nên $2\sin\alpha\cos\alpha=0{,}96$, suy ra $\sin\alpha\cos\alpha=0{,}48$. Phương án $0{,}96$ là quên chia $2$; $0{,}98$ là chia $1{,}96$ cho $2$ mà quên trừ $1$.`,
  { verify: '(()=>{let a=0.01;for(;a<Math.PI/4;a+=1e-6){if(Math.sin(a)+Math.cos(a)>=1.4)break}return Math.round(Math.sin(a)*Math.cos(a)*1000)/1000})()' }));
T3.push(mc(R`Cho đường tròn $(O;5\text{ cm})$ đường kính $AB$. Trên tia đối của tia $AB$ lấy điểm $P$ sao cho $PA=3$ cm. Kẻ tiếp tuyến $PK$ với đường tròn ($K$ là tiếp điểm). Độ dài $PK$ là`,
  R`$\sqrt{39}$ cm`, ['$8$ cm', R`$\sqrt{89}$ cm`, '$39$ cm'], 1,
  R`$PO=PA+AO=3+5=8$ cm. Tam giác $OKP$ vuông tại $K$: $PK=\sqrt{PO^2-OK^2}=\sqrt{64-25}=\sqrt{39}$ cm. Cũng có thể kiểm tra $PK^2=PA\cdot PB=3\cdot13=39$. Phương án $8$ cm là độ dài $PO$; $\sqrt{89}$ là cộng $64+25$; $39$ là quên khai căn.`));
chk('g10', near(64 - 25, 3 * 13));
T3.push(mc(R`Cho hai đường tròn $(O;6\text{ cm})$ và $(O';2\text{ cm})$ với $OO'=d$ (cm), $0<d\le10$. Có bao nhiêu giá trị nguyên của $d$ để hai đường tròn không có điểm chung?`,
  '$5$', ['$2$', '$3$', '$7$'], 2,
  R`Hai đường tròn không có điểm chung khi ở ngoài nhau ($d>R+r=8$) hoặc đựng nhau ($d<R-r=4$). Với $d$ nguyên, $0<d\le10$: $d\in\{9;10\}$ hoặc $d\in\{1;2;3\}$, có $5$ giá trị. Phương án $2$ là chỉ xét trường hợp ở ngoài nhau; $3$ là chỉ xét trường hợp đựng nhau.`,
  { verify: '(()=>{let c=0;for(let d=1;d<=10;d++)if(d>8||d<4)c++;return c})()' }));
T3.push(mc(R`Cho đường tròn $(O;6\text{ cm})$ và dây $AB$ với $\widehat{AOB}=90^\circ$. Diện tích hình viên phân giới hạn bởi dây $AB$ và cung nhỏ $AB$ (đơn vị: cm², làm tròn đến hàng phần trăm) là`,
  R`$10{,}27$`, [R`$28{,}27$`, R`$46{,}27$`, R`$9{,}42$`], 3,
  R`Diện tích hình quạt $AOB$: $\dfrac{\pi\cdot36\cdot90}{360}=9\pi$. Diện tích tam giác $AOB$ vuông tại $O$: $\dfrac12\cdot6\cdot6=18$. Diện tích hình viên phân: $9\pi-18\approx10{,}27$ (cm²). Phương án $28{,}27$ là diện tích hình quạt; $46{,}27$ là cộng thay cho trừ; $9{,}42$ là độ dài cung $3\pi$.`,
  { verify: r2('Math.PI*36*90/360-18') }));

T3.push(tf(R`Cho đường tròn $(O;6\text{ cm})$ và điểm $A$ với $OA=10$ cm. Kẻ các tiếp tuyến $AB$, $AC$ ($B$, $C$ là các tiếp điểm); $H$ là giao điểm của $AO$ và $BC$. Kẻ đường kính $CD$; $AD$ cắt đường tròn tại điểm thứ hai $E$ (hình bên).`,
  [R`$AO\parallel BD$.`, R`$AD\cdot AE=AH\cdot AO$.`, R`$AH=6{,}4$ cm.`, R`$AE=5$ cm.`],
  [true, true, true, false],
  R`a) Đúng: tam giác $BCD$ có trung tuyến $BO=\dfrac{CD}{2}$ nên vuông tại $B$, tức $BD\perp BC$; lại có $AO\perp BC$, suy ra $AO\parallel BD$. b) Đúng: tam giác $ACD$ vuông tại $C$, đường cao $CE$ (vì $\widehat{CED}=90^\circ$ theo lập luận tương tự) nên $AD\cdot AE=AC^2$; tam giác $ACO$ vuông tại $C$, đường cao $CH$ nên $AH\cdot AO=AC^2$. c) Đúng: $AC=\sqrt{100-36}=8$, $AH=\dfrac{AC^2}{AO}=\dfrac{64}{10}=6{,}4$ cm. d) Sai: $AD=\sqrt{AC^2+CD^2}=\sqrt{64+144}=\sqrt{208}$, $AE=\dfrac{64}{\sqrt{208}}\approx4{,}44$ cm.`,
  { verify: `(()=>{${V}const O=[0,0],A=[10,0],t=Math.acos(6/10),B=[6*Math.cos(t),6*Math.sin(t)],C=[B[0],-B[1]],D=[-C[0],-C[1]],Hh=[B[0],0];const u=sub(D,A),qa=dot(u,u),qb=2*dot(u,A),qc=dot(A,A)-36,s=(-qb-Math.sqrt(qb*qb-4*qa*qc))/(2*qa),E=add(A,mul(s,u));return [Math.abs(cr([...sub(O,A),0],[...sub(D,B),0])[2])<1e-9, near(len(sub(D,A))*len(sub(E,A)),len(sub(Hh,A))*len(sub(O,A))), near(len(sub(Hh,A)),6.4), near(len(sub(E,A)),5)]})()`, ...img('gioi', 13) }));
T3.push(tf(R`Đoàn Thanh niên trang trí cổng trại hình tam giác đều $ABC$ cạnh $6$ m. Cần làm cửa ra vào hình chữ nhật $MNPQ$ với $M$, $N$ nằm trên cạnh $BC$; $P$, $Q$ lần lượt nằm trên cạnh $AC$, $AB$ (hình bên). Đặt $MN=x$ (m) với $0<x<6$.`,
  [R`Khi $x=2$ thì chiều cao $MQ$ của cửa là $2\sqrt3$ m.`, R`Diện tích cửa là $S=\dfrac{\sqrt3}{2}x(6-x)$ (m²).`, R`Diện tích cửa lớn nhất khoảng $7{,}79$ m² (làm tròn đến hàng phần trăm).`, R`Khi diện tích cửa lớn nhất thì $MNPQ$ là hình vuông.`],
  [true, true, true, false],
  R`$QP\parallel BC$ nên tam giác $AQP$ đều, $AQ=QP=x$, suy ra $BQ=6-x$. Tam giác $BMQ$ vuông tại $M$, $\widehat B=60^\circ$: $MQ=BQ\sin60^\circ=\dfrac{\sqrt3}{2}(6-x)$. a) Đúng: $MQ=\dfrac{\sqrt3}{2}\cdot4=2\sqrt3$. b) Đúng: $S=MN\cdot MQ=\dfrac{\sqrt3}{2}x(6-x)$. c) Đúng: $x(6-x)=9-(x-3)^2\le9$, nên $S\le\dfrac{9\sqrt3}{2}\approx7{,}79$, dấu bằng khi $x=3$. d) Sai: khi $x=3$ thì $MQ=\dfrac{3\sqrt3}{2}\approx2{,}6\neq3$.`,
  { verify: '(()=>{const h=x=>Math.sqrt(3)/2*(6-x),S=x=>x*h(x);let bx=0,bs=-1;for(let i=1;i<60000;i++){const x=i/10000;if(S(x)>bs){bs=S(x);bx=x}}return [Math.abs(h(2)-2*Math.sqrt(3))<1e-12, [1,2.5,4].every(x=>Math.abs(S(x)-Math.sqrt(3)/2*x*(6-x))<1e-12), Math.round(bs*100)/100===7.79, Math.abs(h(bx)-bx)<1e-3]})()', ...img('gioi', 14) }));
T3.push(tf(R`Hai người cùng làm một công việc thì sau $6$ giờ xong. Nếu người thứ nhất làm trong $4$ giờ và người thứ hai làm trong $9$ giờ thì cũng xong công việc đó. Gọi $x$, $y$ (giờ) lần lượt là thời gian người thứ nhất, người thứ hai làm một mình xong công việc.`,
  [R`Người thứ nhất làm một mình xong công việc trong $10$ giờ.`, R`Người thứ hai làm một mình xong công việc trong $15$ giờ.`, R`Mỗi giờ người thứ hai làm được $\dfrac{1}{12}$ công việc.`, R`Nếu người thứ nhất làm $3$ giờ rồi nghỉ, người thứ hai làm tiếp thì cần thêm $10{,}5$ giờ nữa để xong.`],
  [true, true, false, true],
  R`Ta có $\begin{cases}\dfrac1x+\dfrac1y=\dfrac16\\[4pt]\dfrac4x+\dfrac9y=1\end{cases}$. Đặt $u=\dfrac1x$, $v=\dfrac1y$: $4u+9\left(\dfrac16-u\right)=1\Leftrightarrow-5u=-\dfrac12\Leftrightarrow u=\dfrac{1}{10}$, $v=\dfrac16-\dfrac1{10}=\dfrac{1}{15}$. a) Đúng: $x=10$. b) Đúng: $y=15$. c) Sai: mỗi giờ người thứ hai làm $\dfrac{1}{15}$ công việc. d) Đúng: người thứ nhất làm $3$ giờ được $\dfrac{3}{10}$, còn $\dfrac{7}{10}$ công việc; người thứ hai cần $\dfrac{7}{10}\cdot15=10{,}5$ giờ.`,
  { verify: '(()=>{for(let x=1;x<=100;x++)for(let y=1;y<=100;y++)if(Math.abs(1/x+1/y-1/6)<1e-12&&Math.abs(4/x+9/y-1)<1e-12)return [x===10, y===15, Math.abs(1/y-1/12)<1e-12, Math.abs((1-3/x)*y-10.5)<1e-9]})()' }));
T3.push(tf(R`Một chiếc quạt giấy khi mở ra có dạng hình quạt tròn tâm $O$, bán kính $2$ dm, góc ở tâm $150^\circ$. Phần dán giấy là phần hình vành khuyên giới hạn bởi hai cung tròn bán kính $1$ dm và $2$ dm (hình bên).`,
  [R`Diện tích hình quạt bán kính $2$ dm khoảng $5{,}24$ dm² (làm tròn đến hàng phần trăm).`, R`Độ dài cung lớn của quạt khoảng $2{,}62$ dm (làm tròn đến hàng phần trăm).`, R`Diện tích phần dán giấy khoảng $3{,}93$ dm² (làm tròn đến hàng phần trăm).`, R`Phần dán giấy chiếm hơn $80\%$ diện tích hình quạt bán kính $2$ dm.`],
  [true, false, true, false],
  R`a) Đúng: $S=\dfrac{\pi\cdot2^2\cdot150}{360}=\dfrac{5\pi}{3}\approx5{,}24$ dm². b) Sai: $l=\dfrac{\pi\cdot2\cdot150}{180}=\dfrac{5\pi}{3}\approx5{,}24$ dm. c) Đúng: $S_{\text{giấy}}=\dfrac{150}{360}\pi\left(2^2-1^2\right)=\dfrac{5\pi}{4}\approx3{,}93$ dm². d) Sai: tỉ lệ $\dfrac{4-1}{4}=75\%<80\%$.`,
  { verify: '(()=>{const R2=v=>Math.round(v*100)/100,S=Math.PI*4*150/360,G=Math.PI*(4-1)*150/360;return [R2(S)===5.24, R2(Math.PI*2*150/180)===2.62, R2(G)===3.93, G/S>0.8]})()', ...img('gioi', 16) }));

T3.push(sa(R`Tìm $x$, biết $\sqrt[3]{2x-5}=-\sqrt[3]{x-1}$.`, ['2'],
  R`$-\sqrt[3]{x-1}=\sqrt[3]{1-x}$. Lập phương hai vế: $2x-5=1-x\Leftrightarrow3x=6\Leftrightarrow x=2$. Kiểm tra: $\sqrt[3]{-1}=-1=-\sqrt[3]{1}$.`,
  { verify: '(()=>{for(let i=-5000;i<=5000;i++){const x=i/100;if(Math.abs(Math.cbrt(2*x-5)+Math.cbrt(x-1))<1e-9)return x}})()' }));
T3.push(sa(R`Tìm $x$, biết $\sqrt{x+1}=x-5$.`, ['8'],
  R`Điều kiện $x\ge5$. Bình phương: $x+1=x^2-10x+25\Leftrightarrow x^2-11x+24=0\Leftrightarrow(x-3)(x-8)=0$. Loại $x=3$ (không thỏa $x\ge5$). Vậy $x=8$ (kiểm tra: $\sqrt9=3=8-5$).`,
  { verify: '(()=>{const r=[];for(let i=-100;i<=10000;i++){const x=i/100;if(x+1>=0&&Math.abs(Math.sqrt(x+1)-(x-5))<1e-9)r.push(x)}return r.length===1?r[0]:NaN})()' }));
T3.push(sa(R`Tìm giá trị nhỏ nhất của biểu thức $Q=\dfrac{\sqrt x-5}{\sqrt x+4}$ với $x\ge0$.`, ['-1,25', '-1.25'],
  R`$Q=1-\dfrac{9}{\sqrt x+4}$. Vì $\sqrt x+4\ge4$ nên $\dfrac{9}{\sqrt x+4}\le\dfrac94$, suy ra $Q\ge1-\dfrac94=-\dfrac54=-1{,}25$; dấu bằng khi $x=0$.`,
  { verify: '(()=>{let m=Infinity;for(let i=0;i<=100000;i++){const x=i/100;m=Math.min(m,(Math.sqrt(x)-5)/(Math.sqrt(x)+4))}return Math.round(m*1e9)/1e9})()' }));
T3.push(sa(R`Bác Ba dùng $60$ m lưới rào một mảnh vườn hình chữ nhật, một cạnh dựa vào bức tường có sẵn (cạnh đó không cần rào). Diện tích lớn nhất của mảnh vườn là bao nhiêu mét vuông?`, ['450'],
  R`Gọi $y$ (m) là độ dài mỗi cạnh vuông góc với tường, cạnh song song với tường dài $60-2y$ ($0<y<30$). Diện tích $S=y(60-2y)=-2\left(y^2-30y\right)=450-2(y-15)^2\le450$; dấu bằng khi $y=15$ (cạnh dọc tường $30$ m). Diện tích lớn nhất là $450$ m².`,
  { verify: '(()=>{let m=0;for(let i=1;i<3000;i++){const y=i/100;m=Math.max(m,y*(60-2*y))}return Math.round(m*1e6)/1e6})()' }));
T3.push(sa(R`Từ điểm $M$ nằm ngoài đường tròn $(O;5\text{ cm})$ với $OM=13$ cm kẻ các tiếp tuyến $MA$, $MB$ ($A$, $B$ là các tiếp điểm). Kẻ đường kính $AD$; đoạn $MD$ cắt đường tròn tại điểm thứ hai $C$ (hình bên). Tính độ dài $AC$ (đơn vị: cm, làm tròn đến hàng phần trăm).`, ['7,68', '7.68'],
  R`$MA=\sqrt{169-25}=12$, $AD=10$. Tam giác $MAD$ vuông tại $A$ ($MA\perp AD$): $MD=\sqrt{144+100}=\sqrt{244}$. Tam giác $ACD$ có trung tuyến $CO=\dfrac{AD}{2}$ nên vuông tại $C$, tức $AC$ là đường cao của tam giác $MAD$: $AC=\dfrac{MA\cdot AD}{MD}=\dfrac{120}{\sqrt{244}}\approx7{,}68$ cm.`,
  { verify: `(()=>{${V}const O=[0,0],M=[13,0],t=Math.acos(5/13),A=[5*Math.cos(t),5*Math.sin(t)],D=[-A[0],-A[1]];const u=sub(D,M),qa=dot(u,u),qb=2*dot(u,M),qc=dot(M,M)-25,s=(-qb-Math.sqrt(qb*qb-4*qa*qc))/(2*qa),C=add(M,mul(s,u));return Math.round(len(sub(C,A))*100)/100})()`, ...img('gioi', 21) }));
T3.push(sa(R`Kim giờ của một chiếc đồng hồ dài $6$ cm. Từ lúc $1$ giờ đến lúc $4$ giờ $30$ phút, đầu mút kim giờ vạch nên một cung tròn dài bao nhiêu centimét (làm tròn đến hàng phần mười)?`, ['11', '11,0', '11.0'],
  R`Kim giờ quay một vòng ($360^\circ$) trong $12$ giờ, tức $30^\circ$ mỗi giờ. Từ $1$ giờ đến $4$ giờ $30$ phút là $3{,}5$ giờ, kim giờ quay $105^\circ$. Độ dài cung: $l=\dfrac{\pi\cdot6\cdot105}{180}=3{,}5\pi\approx11{,}0$ (cm).`,
  { verify: r1('Math.PI*6*(3.5*30)/180') }));

// ---------------- GHI FILE ----------------
const outDir = resolve(here, '..');
mkdirSync(resolve(outDir, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(outDir, FIG, `${k}.svg`), svg);
const topic = 'Ôn tập học kì I', num = { tb: 7, kha: 8, gioi: 9 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn), theo đề cương ôn tập học kì I: tính giá trị và rút gọn biểu thức chứa căn, phương trình chứa căn, phương trình tích, hệ phương trình, bài toán tuyển sinh lập hệ, tỉ số lượng giác trong thực tế (xích đu, hải đăng, con dốc, bóng tháp), hình vành khuyên, hình quạt, hai tiếp tuyến cắt nhau (Chương I–V).',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút, theo đề cương ôn tập học kì I: rút gọn biểu thức chứa căn và câu hỏi phụ, phương trình chứa căn, phương trình chứa ẩn ở mẫu, lập hệ phương trình, máy bay cất cánh và xích đu, hệ thức trong tam giác vuông, tiếp tuyến và cát tuyến qua tâm, vị trí tương đối của hai đường tròn (Chương I–V).',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút, theo đề cương ôn tập học kì I: biểu thức chứa căn bậc hai, căn bậc ba, giá trị nguyên và giá trị nhỏ nhất, hệ có tham số, bài toán công việc, cửa trại lớn nhất, hai góc nâng, quạt giấy, hình viên phân, tiếp tuyến – đường kính – cát tuyến (Chương I–V).',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 9, topic, exams: [{ slug: `toan9-on-tap-hk1-${lv}-03`, title: `${topic} — Đề ${num[lv]}`, level: lv, sort_order: 3, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(outDir, `on-tap-hk1-03-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`toán 9 ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
