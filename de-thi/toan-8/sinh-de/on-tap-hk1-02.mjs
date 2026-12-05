// Sinh 3 đề Ôn tập học kì I — Toán 8, bộ thứ hai (Đề 4, 5, 6), phỏng theo dạng bài của đề cương HK1
// THCS Nguyễn Trường Tộ (Hà Nội) 2026–2027: Chương I–V (đa thức, hằng đẳng thức, tứ giác, định lí Thalès,
// dữ liệu và biểu đồ). Cấu trúc TN 12–4–6, 90 phút.
//   node de-thi/toan-8/sinh-de/on-tap-hk1-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, V, mc, tf, sa, table } from '../../sinh-de-chung/lib-de.mjs';
import { draw, text, line, wrap, dot, arrow } from '../../sinh-de-chung/lib-hinh.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(here, '..');
const FIG = 'hinh/on-tap-hk1-02';
const img = (lv, n) => ({ image: `${FIG}/${lv}-cau-${String(n).padStart(2, '0')}.svg` });
const f1 = (v) => Math.round(v * 10) / 10;
const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const blue = { color: '#1f5fa8', w: 2 };
// verify: chân đường phân giác từ P của tam giác PQR (giao với QR), tính bằng tọa độ
const BIS = 'const bis=(P,Q,R)=>{const u=sub(Q,P),v=sub(R,P),w=add(mul(1/len(u),u),mul(1/len(v),v)),d=sub(R,Q),t=((Q[0]-P[0])*w[1]-(Q[1]-P[1])*w[0])/(d[1]*w[0]-d[0]*w[1]);return add(Q,mul(t,d))};';

// ---------------- công cụ vẽ ----------------
const sq = (p, ux, uy, s = 11) => `<polyline points="${f1(p[0] + ux[0] * s)},${f1(p[1] + ux[1] * s)} ${f1(p[0] + (ux[0] + uy[0]) * s)},${f1(p[1] + (ux[1] + uy[1]) * s)} ${f1(p[0] + uy[0] * s)},${f1(p[1] + uy[1] * s)}" fill="none" stroke="#000" stroke-width="1.2"/>`;
const unit = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
const sqAt = (p, q1, q2, s = 11) => sq(p, unit(p, q1), unit(p, q2), s);
const tick = (p, q, n = 1) => {
  const m = mid(p, q), u = unit(p, q), nrm = [-u[1], u[0]];
  let s = '';
  for (let k = 0; k < n; k++) { const c = [m[0] + u[0] * (k - (n - 1) / 2) * 5, m[1] + u[1] * (k - (n - 1) / 2) * 5]; s += line(c[0] - nrm[0] * 6, c[1] - nrm[1] * 6, c[0] + nrm[0] * 6, c[1] + nrm[1] * 6, { w: 1.4 }); }
  return s;
};
const segLab = (p, q, s, ref, d = 15, o = {}) => {
  const m = mid(p, q), u = unit(p, q); let n = [-u[1], u[0]];
  if ((ref[0] - m[0]) * n[0] + (ref[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
  return text(m[0] + n[0] * d, m[1] + n[1] * d, s, { it: false, size: 16, ...o });
};
const arc = (p, a, b, r = 26) => {
  const ua = unit(p, a), ub = unit(p, b);
  const s = [p[0] + ua[0] * r, p[1] + ua[1] * r], e = [p[0] + ub[0] * r, p[1] + ub[1] * r];
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  return `<path d="M${f1(s[0])},${f1(s[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${f1(e[0])},${f1(e[1])}" fill="none" stroke="#000" stroke-width="1.3"/>`;
};
const triPts = (a, b, c, k, ox, oy) => {
  const x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(c * c - x * x);
  const P = (u, v) => [ox + u * k, oy - v * k];
  return { A: P(x, y), B: P(0, 0), C: P(a, 0) };
};
const labAt = (p, q, t, s, ref, d = 15, o = {}) => { const m = mid(p, q, t), u = unit(p, q); let n = [-u[1], u[0]]; if ((ref[0] - m[0]) * n[0] + (ref[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]]; return text(m[0] + n[0] * d, m[1] + n[1] * d, s, { it: false, size: 16, ...o }); };
const cen = (...p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const addBg = (svg, bg) => svg.replace('fill="#fff"/>', `fill="#fff"/>${bg}`);

// ---------------- biểu đồ ----------------
const COLORS = ['#4a86c8', '#f0a04b', '#7cb860', '#c96a9b', '#9a8bd0'];
const fmtVN = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', ','));
function axes(x0, y0, x1, y1, ymin, ymax, step, ylab, xlab) {
  const Y = (v) => y0 - ((v - ymin) / (ymax - ymin)) * (y0 - y1);
  let b = '';
  for (let i = 0; ymin + i * step <= ymax + 1e-9; i++) {
    const v = ymin + i * step, yy = Y(v);
    if (i > 0) b += line(x0, yy, x1, yy, { w: 0.6, color: '#c8c8c8' });
    b += line(x0 - 4, yy, x0, yy, { w: 1.2 }) + text(x0 - 8, yy, fmtVN(Math.round(v * 100) / 100), { it: false, size: 14, anchor: 'end' });
  }
  b += line(x0, y0, x1 + 10, y0, { w: 1.4 }) + line(x0, y0, x0, y1 - 18, { w: 1.4 });
  b += `<polygon points="${x1 + 18},${y0} ${x1 + 8},${y0 - 4} ${x1 + 8},${y0 + 4}" fill="#000"/><polygon points="${x0},${y1 - 26} ${x0 - 4},${y1 - 16} ${x0 + 4},${y1 - 16}" fill="#000"/>`;
  b += text(x0 + 8, y1 - 24, ylab, { it: false, size: 14, anchor: 'start' });
  if (xlab) b += text(x1 + 16, y0 + 20, xlab, { it: false, size: 14, anchor: 'end' });
  return { b, Y };
}
function barChart({ title, cats, series, names, ymin = 0, ymax, step, ylab, xlab, w = 560 }) {
  const x0 = 70, y0 = 300, x1 = w - 40, y1 = 80;
  const { b: ax, Y } = axes(x0, y0, x1, y1, ymin, ymax, step, ylab, xlab);
  let b = text(w / 2, 20, title, { it: false, size: 16, bold: true }) + ax;
  const gw = (x1 - x0) / cats.length, bw = Math.min(46, (gw * 0.7) / series.length);
  cats.forEach((c, i) => {
    const cx = x0 + gw * (i + 0.5);
    series.forEach((s, j) => {
      const bx = cx - (bw * series.length) / 2 + j * bw, v = s[i];
      b += `<rect x="${f1(bx)}" y="${f1(Y(v))}" width="${f1(bw - 2)}" height="${f1(y0 - Y(v))}" fill="${COLORS[j]}" stroke="#333" stroke-width="0.8"/>`;
      b += text(bx + (bw - 2) / 2, Y(v) - 10, fmtVN(v), { it: false, size: 14 });
    });
    b += text(cx, y0 + 18, c, { it: false, size: 14 });
  });
  if (names) names.forEach((n, j) => { const lx = w - 300 + j * 140; b += `<rect x="${lx}" y="38" width="14" height="14" fill="${COLORS[j]}" stroke="#333" stroke-width="0.8"/>` + text(lx + 20, 46, n, { it: false, size: 14, anchor: 'start' }); });
  return wrap(w, 330, b);
}
function lineChart({ title, xs, series, names, ymin, ymax, step, ylab, xlab, w = 560, valPos }) {
  const x0 = 70, y0 = 300, x1 = w - 40, y1 = 80;
  const { b: ax, Y } = axes(x0, y0, x1, y1, ymin, ymax, step, ylab, xlab);
  let b = text(w / 2, 20, title, { it: false, size: 16, bold: true }) + ax;
  const gx = (x1 - x0) / xs.length, X = (i) => x0 + gx * (i + 0.5);
  xs.forEach((x, i) => { b += line(X(i), y0, X(i), y0 + 4, { w: 1.2 }) + text(X(i), y0 + 18, x, { it: false, size: 14 }); });
  series.forEach((s, j) => {
    const col = j ? '#d9822b' : '#1f5fa8';
    b += `<polyline points="${s.map((v, i) => `${f1(X(i))},${f1(Y(v))}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2.4"${j ? ' stroke-dasharray="8 5"' : ''}/>`;
    s.forEach((v, i) => {
      b += j ? `<rect x="${f1(X(i) - 4.5)}" y="${f1(Y(v) - 4.5)}" width="9" height="9" fill="${col}"/>` : dot(X(i), Y(v), { r: 4.5, color: col });
      const up = valPos ? valPos[j][i] : -1;
      b += text(X(i), Y(v) + up * 16, fmtVN(v), { it: false, size: 14, fill: col });
    });
  });
  if (names) names.forEach((n, j) => {
    const lx = w - 340 + j * 170, col = j ? '#d9822b' : '#1f5fa8';
    b += `<line x1="${lx}" y1="46" x2="${lx + 30}" y2="46" stroke="${col}" stroke-width="2.4"${j ? ' stroke-dasharray="8 5"' : ''}/>` + text(lx + 38, 46, n, { it: false, size: 14, anchor: 'start' });
  });
  return wrap(w, 330, b);
}
function pie({ title, parts, w = 520, h = 330 }) {
  const cx = w / 2, cy = h / 2 + 14, r = 110;
  let b = text(w / 2, 20, title, { it: false, size: 16, bold: true }), a = -Math.PI / 2;
  parts.forEach((p, i) => {
    const da = (p.v / 100) * 2 * Math.PI, a2 = a + da, big = da > Math.PI ? 1 : 0;
    const P = (t, rr = r) => [cx + rr * Math.cos(t), cy + rr * Math.sin(t)];
    const [sx, sy] = P(a), [ex, ey] = P(a2);
    b += `<path d="M${cx},${cy} L${f1(sx)},${f1(sy)} A${r},${r} 0 ${big} 1 ${f1(ex)},${f1(ey)} Z" fill="${COLORS[i]}" stroke="#fff" stroke-width="2"/>`;
    const am = a + da / 2, [lx, ly] = P(am, r - 10), [tx, ty] = P(am, r + 26), right = Math.cos(am) >= 0;
    b += line(lx, ly, tx, ty, { w: 1 }) + line(tx, ty, tx + (right ? 14 : -14), ty, { w: 1 });
    b += text(tx + (right ? 18 : -18), ty, p.label, { it: false, size: 15, anchor: right ? 'start' : 'end' });
    a = a2;
  });
  return wrap(w, h, b);
}

// =====================================================================
// HÌNH
// =====================================================================
const H = {};
{ // tb câu 10: tam giác ABC, MN // BC; AM=3, MB=2, AN=4,5, NC=x
  const k = 44, A = [200, 24], tB = (-115 * Math.PI) / 180, tC = (-62 * Math.PI) / 180;
  const B = [A[0] + 5 * k * Math.cos(tB), A[1] - 5 * k * Math.sin(tB)], C = [A[0] + 7.5 * k * Math.cos(tC), A[1] - 7.5 * k * Math.sin(tC)];
  const M = mid(A, B, 0.6), N = mid(A, C, 0.6), G = cen(A, B, C);
  H['tb-cau-10'] = draw({ pts: { A, B, C, M, N }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['M', 'N', blue]], dots: ['M', 'N'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], M: [-16, 4], N: [16, 4] },
    extra: segLab(A, M, '3', G) + segLab(M, B, '2', G) + segLab(A, N, '4,5', G, 18) + segLab(N, C, 'x', G, 15, { it: true, size: 18 }) });
}
{ // tb câu 11: mái nhà tam giác DEC, P trung điểm DC, Q trung điểm EC
  const D = [230, 40], E = [30, 200], C = [400, 200], P = mid(D, C), Q = mid(E, C);
  const house = `<rect x="70" y="200" width="290" height="110" fill="#f5ecd9" stroke="#8d6e63" stroke-width="1.5"/><rect x="190" y="235" width="50" height="75" fill="#c8a27a" stroke="#8d6e63"/><rect x="100" y="230" width="50" height="40" fill="#cfe3ff" stroke="#8d6e63"/><rect x="280" y="230" width="50" height="40" fill="#cfe3ff" stroke="#8d6e63"/>`;
  const svg = draw({ pts: { D, E, C, P, Q, Z: [30, 315] }, hide: ['Z'], segs: [['D', 'E', { w: 3 }], ['D', 'C', { w: 3 }], ['E', 'C', { w: 3 }], ['P', 'Q', { color: '#1f5fa8', w: 3 }]], dots: ['D', 'E', 'C', 'P', 'Q'],
    labels: { D: [0, -15], E: [-14, -6], C: [14, -6], P: [14, -6], Q: [-4, -15] },
    extra: tick(D, P, 1) + tick(P, C, 1) + tick(E, Q, 2) + tick(Q, C, 2) + text(250, 150, 'PQ = 1,8 m', { it: false, size: 15, fill: '#1f5fa8', anchor: 'end' }) });
  H['tb-cau-11'] = addBg(svg, house);
}
H['tb-cau-14'] = barChart({ title: 'Môn thể thao yêu thích của học sinh lớp 8A', cats: ['Bóng đá', 'Cầu lông', 'Bóng rổ', 'Bơi'], series: [[12, 9, 6, 8]], ymax: 14, step: 2, ylab: 'Số học sinh', xlab: 'Môn' });
{ // tb câu 15: tam giác ABC vuông tại A, AB=6, AC=8, M trung điểm BC, D đối xứng A qua M
  const k = 30, A = [40, 230], B = [40, 230 - 6 * k], C = [40 + 8 * k, 230], M = mid(B, C), D = [2 * M[0] - A[0], 2 * M[1] - A[1]];
  H['tb-cau-15'] = draw({ pts: { A, B, C, M, D, Z: [-15, 140] }, hide: ['Z'], segs: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['A', 'D', { dash: true }]], dots: ['M'],
    labels: { A: [-12, 10], B: [-12, -8], C: [12, 10], M: [0, -15], D: [12, -8] },
    extra: sqAt(A, B, C) + segLab(A, B, '6 cm', M, 24) + segLab(A, C, '8 cm', M, 16) });
}
{ // tb câu 16: tam giác ABC, AB=4, AC=6, BC=5, phân giác AD; DE // AB
  const { A, B, C } = triPts(5, 6, 4, 55, 40, 280), D = mid(B, C, 2 / 5), E = mid(C, A, 3 / 5), G = cen(A, B, C);
  const yd = B[1] + 34, dim = line(B[0], B[1] + 6, B[0], yd + 6, { w: 1 }) + line(C[0], C[1] + 6, C[0], yd + 6, { w: 1 }) + arrow((B[0] + C[0]) / 2 - 22, yd, B[0] + 1, yd, { w: 1.1, size: 9 }) + arrow((B[0] + C[0]) / 2 + 22, yd, C[0] - 1, yd, { w: 1.1, size: 9 }) + text((B[0] + C[0]) / 2, yd, '5 cm', { it: false, size: 16 });
  H['tb-cau-16'] = draw({ pts: { A, B, C, D, E, Z: [B[0], yd + 4] }, hide: ['Z'], segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D', blue], ['D', 'E', { dash: true }]], dots: ['D', 'E'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], D: [0, 17], E: [14, -4] },
    extra: arc(A, B, D, 24) + arc(A, D, C, 30) + segLab(A, B, '4 cm', G, 24) + labAt(A, C, 0.78, '6 cm', G, 24) + dim });
}
H['tb-cau-21'] = lineChart({ title: 'Số sách bán được của một nhà sách', xs: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5'], series: [[120, 150, 135, 180, 210]], ymin: 0, ymax: 240, step: 40, ylab: 'Số cuốn' });
H['tb-cau-22'] = pie({ title: 'Loại quả yêu thích của 40 học sinh lớp 8B', parts: [{ v: 25, label: 'Chuối 25%' }, { v: 35, label: 'Cam 35%' }, { v: 15, label: 'Lê 15%' }, { v: 25, label: 'Măng cụt 25%' }] });

{ // kha câu 10: tam giác MEF, ME=8, MF=12, EF=10, MK phân giác, EK=4
  const t = triPts(10, 12, 8, 30, 40, 300), M = t.A, E = t.B, F = t.C, K = mid(E, F, 0.4), G = cen(M, E, F);
  H['kha-cau-10'] = draw({ pts: { M, E, F, K }, segs: [['M', 'E'], ['E', 'F'], ['F', 'M'], ['M', 'K', blue]], dots: ['K'],
    labels: { M: [0, -14], E: [-12, 8], F: [12, 8], K: [0, 17] },
    extra: arc(M, E, K, 26) + arc(M, K, F, 26) + arc(M, E, K, 31) + arc(M, K, F, 31) + segLab(M, E, '8', G) + segLab(M, F, '12', G) + segLab(E, K, '4', G, 16) + segLab(K, F, 'x', G, 16, { it: true, size: 18 }) });
}
H['kha-cau-11'] = barChart({ title: 'Số học sinh giỏi của các lớp khối 8', cats: ['8A', '8B', '8C', '8D'], series: [[8, 10, 6, 9], [12, 11, 9, 8]], names: ['Học kì I', 'Học kì II'], ymax: 14, step: 2, ylab: 'Số học sinh', xlab: 'Lớp' });
{ // kha câu 15: tam giác ABC vuông tại B, AB=6, BC=8; E, F, M trung điểm AC, BC, AB
  const k = 30, B = [40, 230], A = [40, 230 - 6 * k], C = [40 + 8 * k, 230], E = mid(A, C), F = mid(B, C), M = mid(A, B);
  H['kha-cau-15'] = draw({ pts: { A, B, C, E, F, M }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['M', 'E', blue], ['E', 'F', blue], ['B', 'E', { dash: true }]], dots: ['E', 'F', 'M'],
    labels: { A: [-12, -8], B: [-12, 10], C: [12, 10], E: [12, -10], F: [0, 17], M: [-14, 0] },
    extra: sqAt(B, A, C) + sqAt(M, A, E, 9) + sqAt(F, E, C, 9) + tick(A, E, 2) + tick(E, C, 2) + tick(B, F, 1) + tick(F, C, 1) });
}
H['kha-cau-16'] = lineChart({ title: 'Sản lượng lúa của hai hợp tác xã', xs: ['2021', '2022', '2023', '2024'], series: [[120, 135, 150, 160], [140, 130, 145, 170]], names: ['Hợp tác xã A', 'Hợp tác xã B'], ymin: 100, ymax: 180, step: 10, ylab: 'Sản lượng (tấn)', xlab: 'Năm', valPos: [[1, -1, -1, 1], [-1, 1, 1, -1]] });
{ // kha câu 20: con dốc thẳng AB; MN, BC vuông góc với mặt đất; AM=12, MN=3, AB=40 (vẽ đúng tỉ lệ)
  const s = Math.asin(0.25), k = 9, A = [30, 250], B = [A[0] + 40 * k * Math.cos(s), 250 - 40 * k * Math.sin(s)], C = [B[0], 250], M = [A[0] + 12 * k * Math.cos(s), 250 - 12 * k * Math.sin(s)], N = [M[0], 250];
  const ground = `<polygon points="${A.join(',')} ${f1(B[0])},${f1(B[1])} ${f1(C[0])},250" fill="#e6dcc3"/>` + line(10, 250, C[0] + 30, 250, { w: 1.5, color: '#8d6e63' });
  const svg = draw({ pts: { A, B, C, M, N }, segs: [['A', 'B', { w: 2.5 }], ['B', 'C', { dash: true }], ['M', 'N', blue]], dots: ['M', 'B'],
    labels: { A: [-12, 6], B: [10, -12], C: [12, 12], M: [-6, -15], N: [0, 16] },
    extra: sqAt(N, M, C, 9) + sqAt(C, B, A, 9) + segLab(A, M, '12 m', [A[0] + 50, 300], 14) + text(M[0] + 16, (M[1] + 250) / 2 - 2, '3 m', { it: false, size: 15, anchor: 'start', fill: '#1f5fa8' }) });
  H['kha-cau-20'] = addBg(svg, ground);
}
H['kha-cau-21'] = pie({ title: 'Đồ uống được chọn của 200 khách hàng', parts: [{ v: 35, label: 'Trà sữa 35%' }, { v: 25, label: 'Nước ép 25%' }, { v: 25, label: 'Sinh tố ?' }, { v: 15, label: 'Cà phê 15%' }] });
{ // kha câu 22: tứ giác ABCD có AC ⊥ BD, AC=10, BD=16; M, N, P, Q trung điểm các cạnh
  const k = 18, O = [130, 160], A = [O[0] - 4 * k, O[1]], C = [O[0] + 6 * k, O[1]], B = [O[0], O[1] - 7 * k], D = [O[0], O[1] + 9 * k];
  const M = mid(A, B), N = mid(B, C), P = mid(C, D), Q = mid(D, A);
  H['kha-cau-22'] = draw({ pts: { A, B, C, D, M, N, P, Q }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', { dash: true }], ['B', 'D', { dash: true }], ['M', 'N', blue], ['N', 'P', blue], ['P', 'Q', blue], ['Q', 'M', blue]], dots: ['M', 'N', 'P', 'Q'],
    labels: { A: [-14, 0], B: [0, -14], C: [14, 0], D: [0, 16], M: [-12, -10], N: [12, -10], P: [12, 10], Q: [-12, 10] },
    extra: sq(O, [1, 0], [0, -1], 10) });
}

{ // gioi câu 9: tam giác ABC, DE // BC; AD=x, DB=2, AE=6, EC=x−1 (vẽ với x=4)
  const k = 34, A = [220, 24], tB = (-118 * Math.PI) / 180, tC = (-66 * Math.PI) / 180;
  const B = [A[0] + 6 * k * Math.cos(tB), A[1] - 6 * k * Math.sin(tB)], C = [A[0] + 9 * k * Math.cos(tC), A[1] - 9 * k * Math.sin(tC)];
  const D = mid(A, B, 4 / 6), E = mid(A, C, 6 / 9), G = cen(A, B, C);
  H['gioi-cau-09'] = draw({ pts: { A, B, C, D, E }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['D', 'E', blue]], dots: ['D', 'E'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], D: [-16, 4], E: [16, 4] },
    extra: segLab(A, D, 'x', G, 15, { it: true, size: 18 }) + segLab(D, B, '2', G) + segLab(A, E, '6', G) + segLab(E, C, 'x − 1', G, 28, { it: true, size: 17 }) });
}
{ // gioi câu 10: hình bình hành ABCD, E trung điểm CD, AE cắt BD tại I
  const k = 30, P = (x, y) => [30 + x * k, 200 - y * k];
  const A = P(0, 0), B = P(8, 0), D = P(2.5, 5), C = P(10.5, 5), E = mid(C, D), I = mid(D, B, 1 / 3);
  H['gioi-cau-10'] = draw({ pts: { A, B, C, D, E, I }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['B', 'D', { dash: true }], ['A', 'E', blue]], dots: ['E', 'I'],
    labels: { A: [-12, 8], B: [12, 8], C: [12, -8], D: [-12, -8], E: [0, -15], I: [-15, 2] }, extra: tick(D, E, 1) + tick(E, C, 1) });
}
H['gioi-cau-11'] = lineChart({ title: 'Điểm trung bình môn Toán của hai lớp', xs: ['Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Tháng 1'], series: [[6.5, 7.0, 6.8, 7.4, 7.9], [7.2, 7.0, 7.1, 7.3, 7.5]], names: ['Lớp 8A', 'Lớp 8B'], ymin: 6, ymax: 8.5, step: 0.5, ylab: 'Điểm', valPos: [[1, 1, 1, -1, -1], [-1, -1, -1, 1, 1]] });
H['gioi-cau-12'] = pie({ title: 'Môn thể thao yêu thích của 40 học sinh lớp 8C', parts: [{ v: 30, label: 'Bóng đá 30%' }, { v: 25, label: 'Cầu lông 25%' }, { v: 15, label: 'Bóng bàn x%' }, { v: 30, label: 'Bơi lội 2x%' }] });
{ // gioi câu 14: hình chữ nhật ABCD, AB=8, AD=6, DM=BN
  const k = 32, P = (x, y) => [40 + x * k, 230 - y * k], A = P(0, 6), B = P(8, 6), C = P(8, 0), D = P(0, 0), N = P(6, 6), M = P(2, 0), O = P(4, 3);
  H['gioi-cau-14'] = draw({ pts: { A, B, C, D, M, N, O }, segs: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C', { dash: true }], ['A', 'M', blue], ['N', 'C', blue], ['M', 'N', { dash: '3 4' }]], dots: ['M', 'N', 'O'],
    labels: { A: [-12, -10], B: [12, -10], C: [12, 10], D: [-12, 10], M: [0, 17], N: [0, -15], O: [16, 0] },
    extra: sqAt(A, B, D) + sqAt(B, A, C) + sqAt(C, B, D) + sqAt(D, C, A) + tick(D, M, 1) + tick(N, B, 1) });
}
{ // gioi câu 15: tam giác ABC, AB=6, AC=9, BC=10; các phân giác AD, BE, CF
  const { A, B, C } = triPts(10, 9, 6, 32, 40, 270), D = mid(B, C, 4 / 10), E = mid(A, C, 6 / 16), F = mid(A, B, 9 / 19);
  H['gioi-cau-15'] = draw({ pts: { A, B, C, D, E, F }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D', blue], ['B', 'E', blue], ['C', 'F', blue]], dots: ['D', 'E', 'F'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], D: [0, 17], E: [13, -6], F: [-13, -4] } });
}
H['gioi-cau-19'] = barChart({ title: 'Tỉ lệ các loại sách trong thư viện trường', cats: ['Sách giáo khoa', 'Truyện', 'Tham khảo', 'Báo, tạp chí'], series: [[45, 30, 15, 10]], ymax: 50, step: 10, ylab: 'Tỉ lệ (%)' });
{ // gioi câu 20: đo khoảng cách BC qua hồ; M ∈ AB, N ∈ AC, MN // BC; AM=20, MB=60, MN=25
  const A = [230, 24], B = [50, 274], C = [410, 274], M = mid(A, B, 0.25), N = mid(A, C, 0.25), G = [230, 200];
  const lake = `<ellipse cx="230" cy="272" rx="135" ry="30" fill="#bfe0f5" stroke="#5a9bd4"/>` + text(230, 290, 'Hồ', { it: false, size: 15, fill: '#2a6aa8' });
  const svg = draw({ pts: { A, B, C, M, N }, segs: [['A', 'B'], ['A', 'C'], ['M', 'N', blue], ['B', 'C', { dash: '5 5' }]], dots: ['A', 'B', 'C', 'M', 'N'],
    labels: { A: [0, -14], B: [-12, 8], C: [12, 8], M: [-16, 2], N: [16, 2] },
    extra: segLab(A, M, '20 m', G, 22) + segLab(M, B, '60 m', G, 22) + text(230, M[1] - 12, '25 m', { it: false, size: 15, fill: '#1f5fa8' }) });
  H['gioi-cau-20'] = addBg(svg, lake);
}
{ // gioi câu 21: tam giác ABC vuông tại B, AB=10, BC=24; E, F trung điểm AC, BC; G đối xứng E qua F
  const k = 12, B = [40, 190], A = [40, 190 - 10 * k], C = [40 + 24 * k, 190], E = mid(A, C), F = mid(B, C), G = [2 * F[0] - E[0], 2 * F[1] - E[1]];
  H['gioi-cau-21'] = draw({ pts: { A, B, C, E, F, G }, segs: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['B', 'E', blue], ['B', 'G', blue], ['C', 'G', blue], ['E', 'G', { dash: true }]], dots: ['E', 'F', 'G'],
    labels: { A: [-12, -8], B: [-12, 10], C: [12, 8], E: [6, -14], F: [14, 12], G: [0, 16] },
    extra: sqAt(B, A, C) + tick(A, E, 2) + tick(E, C, 2) + tick(E, F, 1) + tick(F, G, 1) });
}

// =====================================================================
// MỨC ĐỘ 1 — Đề 4
// =====================================================================
const T1 = [];
T1.push(mc(R`Tích của đa thức $2x^2-x$ và đa thức $x+3$ là`,
  R`$2x^3+5x^2-3x$`, [R`$2x^3+5x^2+3x$`, R`$2x^3+7x^2-3x$`, R`$2x^3+6x^2-3x$`], 2,
  R`$(2x^2-x)(x+3)=2x^3+6x^2-x^2-3x=2x^3+5x^2-3x$. Phương án $2x^3+5x^2+3x$ sai dấu của tích $(-x)\cdot 3$; phương án $2x^3+7x^2-3x$ cộng nhầm $6x^2+x^2$; phương án $2x^3+6x^2-3x$ quên hạng tử $-x\cdot x=-x^2$.`));
T1.push(mc(R`Kết quả của phép chia $12x^4y^3:\left(-4x^2y\right)$ là`,
  R`$-3x^2y^2$`, [R`$3x^2y^2$`, R`$-3x^2y^3$`, R`$-8x^2y^2$`], 0,
  R`Chia hệ số cho hệ số, lũy thừa của từng biến cho nhau: $12:(-4)=-3$; $x^4:x^2=x^2$; $y^3:y=y^2$. Kết quả $-3x^2y^2$. Phương án $3x^2y^2$ quên dấu "$-$"; phương án $-8x^2y^2$ lấy hiệu $12-4$ thay cho thương.`));
T1.push(mc(R`Đẳng thức nào sau đây là sai?`,
  R`$(a-b)^3=(b-a)^3$`, [R`$(a-b)^2=(b-a)^2$`, R`$(-a-b)^2=(a+b)^2$`, R`$(a+b)^2-(a-b)^2=4ab$`], 1,
  R`Vì $a-b=-(b-a)$ nên $(a-b)^3=-(b-a)^3$; đẳng thức $(a-b)^3=(b-a)^3$ sai (chẳng hạn $a=1$, $b=0$: vế trái bằng $1$, vế phải bằng $-1$). Các đẳng thức còn lại đúng: lũy thừa bậc chẵn của hai số đối nhau thì bằng nhau; $(a+b)^2-(a-b)^2=\left(a^2+2ab+b^2\right)-\left(a^2-2ab+b^2\right)=4ab$.`));
T1.push(mc(R`Giá trị của biểu thức $9x^2-y^2$ tại $x=334$; $y=1001$ là`,
  '$2003$', ['$-2003$', '$1$', '$2001$'], 3,
  R`$9x^2-y^2=(3x-y)(3x+y)$. Tại $x=334$, $y=1001$: $3x=1002$, nên giá trị là $(1002-1001)(1002+1001)=1\cdot 2003=2003$. Phương án $-2003$ do viết nhầm thành $(y-3x)(3x+y)$; phương án $1$ chỉ tính thừa số $3x-y$.`,
  { verify: '9*334**2-1001**2' }));
T1.push(mc(R`Đa thức $x^3+27$ bằng`,
  R`$(x+3)\left(x^2-3x+9\right)$`, [R`$(x+3)^3$`, R`$(x+3)\left(x^2+3x+9\right)$`, R`$(x+3)\left(x^2-6x+9\right)$`], 1,
  R`Tổng hai lập phương: $a^3+b^3=(a+b)\left(a^2-ab+b^2\right)$ với $a=x$, $b=3$: $x^3+27=(x+3)\left(x^2-3x+9\right)$. Phương án $(x+3)\left(x^2+3x+9\right)$ nhầm dấu của hạng tử $ab$; phương án $(x+3)\left(x^2-6x+9\right)$ nhầm $ab$ thành $2ab$; $(x+3)^3$ còn thêm các hạng tử $9x^2+27x$.`));
T1.push(mc(R`Phân tích đa thức $5x^2y-10xy^2$ thành nhân tử ta được`,
  R`$5xy(x-2y)$`, [R`$5xy(x+2y)$`, R`$5xy(x-10y)$`, R`$5x^2y(1-2y)$`], 0,
  R`Nhân tử chung là $5xy$: $5x^2y-10xy^2=5xy\cdot x-5xy\cdot 2y=5xy(x-2y)$. Phương án $5xy(x-10y)$ quên chia $10$ cho $5$; phương án $5x^2y(1-2y)$ khai triển ra $5x^2y-10x^2y^2$, khác đa thức đã cho.`));
T1.push(mc(R`Các giá trị của $x$ thỏa mãn $x(x-4)-x+4=0$ là`,
  R`$x=1$ hoặc $x=4$`, [R`$x=4$`, R`$x=-1$ hoặc $x=-4$`, R`$x=0$ hoặc $x=4$`], 2,
  R`$x(x-4)-x+4=x(x-4)-(x-4)=(x-4)(x-1)=0\Leftrightarrow x=4$ hoặc $x=1$. Phương án chỉ có $x=4$ bỏ sót nghiệm $x=1$; phương án $x=0$ hoặc $x=4$ chỉ xét $x(x-4)=0$ mà quên phần $-x+4$.`));
T1.push(mc(R`Hình bình hành $ABCD$ là hình chữ nhật nếu`,
  R`$AC=BD$`, [R`$AB=CD$`, R`$AC\perp BD$`, R`$AB\parallel CD$`], 2,
  R`Hình bình hành có hai đường chéo bằng nhau là hình chữ nhật. Các điều kiện $AB=CD$, $AB\parallel CD$ đúng với mọi hình bình hành; điều kiện $AC\perp BD$ cho ta hình thoi.`));
T1.push(mc(R`Khẳng định nào sau đây là sai?`,
  'Tứ giác có hai cạnh đối bằng nhau là hình bình hành.',
  ['Hình thang có hai đường chéo bằng nhau là hình thang cân.', 'Hình thoi có hai đường chéo bằng nhau là hình vuông.', 'Hình bình hành có hai cạnh kề bằng nhau là hình thoi.'], 3,
  R`Tứ giác chỉ có một cặp cạnh đối bằng nhau chưa chắc là hình bình hành: chẳng hạn hình thang cân có hai cạnh bên bằng nhau nhưng không là hình bình hành (dấu hiệu đúng là: các cạnh đối bằng nhau từng đôi một). Ba khẳng định còn lại đều là dấu hiệu nhận biết đúng.`));
T1.push(mc(R`Cho tam giác $ABC$ có $MN\parallel BC$ ($M\in AB$, $N\in AC$) với các độ dài (cm) như hình bên. Giá trị của $x$ là`,
  '$3$', ['$2$', R`$6{,}75$`, R`$7{,}5$`], 0,
  R`Theo định lí Thalès: $\dfrac{AM}{MB}=\dfrac{AN}{NC}\Rightarrow \dfrac32=\dfrac{4{,}5}{x}\Rightarrow x=\dfrac{4{,}5\cdot 2}{3}=3$. Phương án $6{,}75$ do lập tỉ số ngược $\dfrac{AM}{MB}=\dfrac{x}{AN}$; phương án $7{,}5$ là độ dài $AC$.`,
  { verify: '(()=>{for(let k=1;k<=1000;k++){const x=k/100;if(Math.abs(3/2-4.5/x)<1e-12)return x}})()', ...img('tb', 10) }));
T1.push(mc(R`Để thiết kế mặt tiền một căn nhà mái thái, người thợ đo được đoạn $PQ=1{,}8$ m, trong đó $P$ là trung điểm của $DC$, $Q$ là trung điểm của $EC$ (hình bên). Chiều dài mái $DE$ (đơn vị: mét) là`,
  R`$3{,}6$`, [R`$0{,}9$`, R`$1{,}8$`, R`$2{,}7$`], 1,
  R`$PQ$ nối trung điểm hai cạnh $CD$, $CE$ của tam giác $CDE$ nên $PQ$ là đường trung bình: $PQ=\dfrac12 DE$, suy ra $DE=2\cdot 1{,}8=3{,}6$ m. Phương án $0{,}9$ chia đôi thay vì nhân đôi; phương án $1{,}8$ nhầm $DE$ bằng $PQ$.`,
  { verify: '2*1.8', ...img('tb', 11) }));
T1.push(mc(R`Để biểu diễn sự thay đổi của một đại lượng theo thời gian (ví dụ nhiệt độ trong ngày), người ta thường dùng`,
  'biểu đồ đoạn thẳng', ['biểu đồ tranh', 'biểu đồ cột', 'biểu đồ hình quạt tròn'], 3,
  R`Biểu đồ đoạn thẳng cho thấy rõ xu thế tăng, giảm của một đại lượng theo thời gian. Biểu đồ hình quạt tròn dùng để biểu diễn tỉ lệ các phần trong tổng thể; biểu đồ tranh và biểu đồ cột dùng để so sánh số liệu giữa các đối tượng.`));

T1.push(tf(R`Cho biểu thức $P=(2x+1)^2-(2x-1)(2x+1)$.`,
  [R`Thu gọn được $P=4x+2$.`, R`Giá trị của $P$ tại $x=2$ bằng $8$.`, R`$P$ là đa thức bậc hai.`, R`Với mọi số nguyên $x$, giá trị của $P$ là một số chẵn.`],
  [true, false, false, true],
  R`a) Đúng: $P=\left(4x^2+4x+1\right)-\left(4x^2-1\right)=4x+2$.
b) Sai: tại $x=2$, $P=4\cdot 2+2=10$.
c) Sai: sau khi thu gọn, $P=4x+2$ là đa thức bậc nhất.
d) Đúng: $P=2(2x+1)$ chia hết cho $2$ với mọi số nguyên $x$.`,
  { verify: '(()=>{const P=x=>(2*x+1)**2-(2*x-1)*(2*x+1);return [[-3,0,1,5,8].every(x=>P(x)===4*x+2), P(2)===8, P(1)+P(-1)-2*P(0)!==0, [...Array(41)].map((_,i)=>i-20).every(x=>P(x)%2===0)]})()' }));
T1.push(tf(R`Mỗi học sinh lớp 8A chọn đúng một môn thể thao yêu thích. Kết quả được biểu diễn bằng biểu đồ cột ở hình bên.`,
  ['Môn được nhiều bạn chọn nhất là bóng đá.', 'Lớp 8A có $35$ học sinh.', 'Số học sinh chọn cầu lông gấp $1{,}5$ lần số học sinh chọn bóng rổ.', 'Số học sinh chọn bơi chiếm hơn $25\\%$ số học sinh cả lớp.'],
  [true, true, true, false],
  R`Đọc biểu đồ: bóng đá $12$, cầu lông $9$, bóng rổ $6$, bơi $8$ học sinh.
a) Đúng: $12$ là số lớn nhất.
b) Đúng: $12+9+6+8=35$ học sinh.
c) Đúng: $9:6=1{,}5$.
d) Sai: $\dfrac{8}{35}\cdot 100\%\approx 22{,}9\%<25\%$.`,
  { verify: '(()=>{const v=[12,9,6,8],N=v.reduce((a,b)=>a+b,0);return [v.indexOf(Math.max(...v))===0, N===35, v[1]/v[2]===1.5, v[3]/N>0.25]})()', ...img('tb', 14) }));
T1.push(tf(R`Cho tam giác $ABC$ vuông tại $A$ có $AB=6$ cm, $AC=8$ cm, $BC=10$ cm. Gọi $M$ là trung điểm của $BC$, $D$ là điểm đối xứng với $A$ qua $M$ (hình bên).`,
  [R`Tứ giác $ABDC$ là hình bình hành.`, R`Tứ giác $ABDC$ là hình chữ nhật.`, R`$AM=10$ cm.`, R`Diện tích tứ giác $ABDC$ bằng $48$ cm².`],
  [true, true, false, true],
  R`a) Đúng: hai đường chéo $AD$ và $BC$ cắt nhau tại trung điểm $M$ của mỗi đường.
b) Đúng: hình bình hành $ABDC$ có $\widehat{BAC}=90^\circ$ nên là hình chữ nhật.
c) Sai: hai đường chéo của hình chữ nhật bằng nhau nên $AD=BC=10$ cm, do đó $AM=\dfrac{AD}{2}=5$ cm.
d) Đúng: diện tích hình chữ nhật $ABDC$ là $AB\cdot AC=6\cdot 8=48$ cm².`,
  { verify: `(()=>{${V}const A=[0,0],B=[0,6],C=[8,0],M=mul(0.5,add(B,C)),D=sub(mul(2,M),A);return [eq(sub(B,A),sub(D,C)), near(dot(sub(B,A),sub(C,A)),0)&&eq(sub(B,A),sub(D,C)), near(len(sub(M,A)),10), near(len(sub(B,A))*len(sub(C,A)),48)]})()`, ...img('tb', 15) }));
T1.push(tf(R`Cho tam giác $ABC$ có $AB=4$ cm, $AC=6$ cm, $BC=5$ cm; $AD$ là tia phân giác của góc $BAC$ ($D\in BC$). Đường thẳng qua $D$ song song với $AB$ cắt $AC$ tại $E$ (hình bên).`,
  [R`$\dfrac{DB}{DC}=\dfrac23$.`, R`$BD=2{,}5$ cm.`, R`$DC=3$ cm.`, R`$DE=2{,}4$ cm.`],
  [true, false, true, true],
  R`a) Đúng: theo tính chất đường phân giác, $\dfrac{DB}{DC}=\dfrac{AB}{AC}=\dfrac46=\dfrac23$.
b) Sai: $BD=\dfrac{2}{2+3}\cdot BC=\dfrac25\cdot 5=2$ cm ($2{,}5$ cm là độ dài khi coi $D$ là trung điểm của $BC$).
c) Đúng: $DC=5-2=3$ cm.
d) Đúng: $DE\parallel AB$, theo hệ quả của định lí Thalès trong tam giác $CAB$: $\dfrac{DE}{AB}=\dfrac{CD}{CB}=\dfrac35$, nên $DE=\dfrac35\cdot 4=2{,}4$ cm.`,
  { verify: `(()=>{${V}${BIS}const a=5,b=6,c=4,x=(a*a+c*c-b*b)/(2*a),A=[x,Math.sqrt(c*c-x*x)],B=[0,0],C=[5,0],D=bis(A,B,C),BD=len(sub(D,B)),DC=len(sub(C,D)),E=add(C,mul(DC/5,sub(A,C)));return [near(BD/DC,2/3), near(BD,2.5), near(DC,3), near(len(sub(E,D)),2.4)&&near(dot(sub(E,D),[-(B[1]-A[1]),B[0]-A[0]]),0)]})()`, ...img('tb', 16) }));

T1.push(sa(R`Tính nhanh: $2025^2-2024\cdot 2026$.`, ['1'],
  R`$2024\cdot 2026=(2025-1)(2025+1)=2025^2-1$. Do đó $2025^2-2024\cdot 2026=2025^2-\left(2025^2-1\right)=1$.`,
  { verify: '2025**2-2024*2026' }));
T1.push(sa(R`Tìm $x$, biết $(x+3)^2-x(x+2)=21$.`, ['3'],
  R`$x^2+6x+9-x^2-2x=21\Leftrightarrow 4x+9=21\Leftrightarrow 4x=12\Leftrightarrow x=3$.`,
  { verify: '(()=>{const s=[];for(let x=-100;x<=100;x+=0.5)if((x+3)**2-x*(x+2)===21)s.push(x);return s.length===1?s[0]:NaN})()' }));
T1.push(sa(R`Biết $x^3-6x^2+12x-8=(x+a)^3$ với mọi $x$. Tìm số $a$.`, ['-2'],
  R`$x^3-6x^2+12x-8=x^3-3\cdot x^2\cdot 2+3\cdot x\cdot 2^2-2^3=(x-2)^3$. Vậy $a=-2$.`,
  { verify: '(()=>{const s=[];for(let a=-10;a<=10;a++)if([-3,-1,0,2,5].every(x=>x**3-6*x*x+12*x-8===(x+a)**3))s.push(a);return s.length===1?s[0]:NaN})()' }));
T1.push(sa(R`Một mảnh vườn hình thoi $ABCD$ có đường chéo $AC=10$ m và diện tích bằng $120$ m². Tính độ dài đường chéo $BD$ (đơn vị: mét).`, ['24'],
  R`Hai đường chéo của hình thoi vuông góc với nhau nên diện tích hình thoi bằng nửa tích hai đường chéo: $S=\dfrac{AC\cdot BD}{2}$. Suy ra $BD=\dfrac{2S}{AC}=\dfrac{2\cdot 120}{10}=24$ m.`,
  { verify: '2*120/10' }));
T1.push(sa(R`Biểu đồ đoạn thẳng ở hình bên cho biết số sách bán được của một nhà sách trong $5$ tháng đầu năm. Số sách bán được trong tháng 5 tăng bao nhiêu phần trăm so với tháng 1?`, ['75'],
  R`Đọc biểu đồ: tháng 1 bán $120$ cuốn, tháng 5 bán $210$ cuốn. Số sách tăng thêm $210-120=90$ cuốn, bằng $\dfrac{90}{120}\cdot 100\%=75\%$ so với tháng 1.
Đáp số: $75$.`,
  { verify: '(210-120)/120*100', ...img('tb', 21) }));
T1.push(sa(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ phần trăm loại quả yêu thích của $40$ học sinh lớp 8B (mỗi bạn chọn đúng một loại). Số học sinh thích cam nhiều hơn số học sinh thích lê là bao nhiêu bạn?`, ['8'],
  R`Số học sinh thích cam: $40\cdot 35\%=14$ bạn; thích lê: $40\cdot 15\%=6$ bạn. Số học sinh thích cam nhiều hơn thích lê là $14-6=8$ bạn.`,
  { verify: '40*35/100-40*15/100', ...img('tb', 22) }));

// =====================================================================
// MỨC ĐỘ 2 — Đề 5
// =====================================================================
const T2 = [];
T2.push(mc(R`Thu gọn biểu thức $(x-2y)(x+2y)-(x-y)^2$ ta được`,
  R`$2xy-5y^2$`, [R`$2xy-3y^2$`, R`$-2xy-5y^2$`, R`$-2xy-3y^2$`], 1,
  R`$(x-2y)(x+2y)-(x-y)^2=x^2-4y^2-\left(x^2-2xy+y^2\right)=x^2-4y^2-x^2+2xy-y^2=2xy-5y^2$. Phương án $2xy-3y^2$ do quên đổi dấu $y^2$ khi bỏ ngoặc; phương án $-2xy-5y^2$ do quên đổi dấu $-2xy$.`));
T2.push(mc(R`Giá trị của $m$ để đa thức $x^2+(m-1)x-6$ chia hết cho đa thức $x-2$ là`,
  '$2$', ['$-2$', '$4$', '$3$'], 3,
  R`Đa thức chia hết cho $x-2$ khi viết được dưới dạng $(x-2)(x+c)=x^2+(c-2)x-2c$. So sánh hệ số tự do: $-2c=-6\Rightarrow c=3$; so sánh hệ số của $x$: $m-1=c-2=1\Rightarrow m=2$. Kiểm tra: $x^2+x-6=(x-2)(x+3)$. Phương án $-2$ do giải sai dấu.`,
  { verify: '[2,-2,4,3].find(m=>4+(m-1)*2-6===0)' }));
T2.push(mc(R`Khai triển $(x+2y)^3$ ta được`,
  R`$x^3+6x^2y+12xy^2+8y^3$`, [R`$x^3+8y^3$`, R`$x^3+6x^2y+6xy^2+8y^3$`, R`$x^3+3x^2y+3xy^2+8y^3$`], 0,
  R`$(a+b)^3=a^3+3a^2b+3ab^2+b^3$ với $a=x$, $b=2y$: $x^3+3x^2\cdot 2y+3x\cdot 4y^2+8y^3=x^3+6x^2y+12xy^2+8y^3$. Phương án $x^3+6x^2y+6xy^2+8y^3$ quên bình phương hệ số $2$ ở hạng tử $3ab^2$; phương án $x^3+3x^2y+3xy^2+8y^3$ quên nhân hệ số $2$ của $b=2y$.`));
T2.push(mc(R`Phân tích đa thức $x^2-2x-15$ thành nhân tử ta được`,
  R`$(x+3)(x-5)$`, [R`$(x-3)(x+5)$`, R`$(x-3)(x-5)$`, R`$(x+3)(x+5)$`], 2,
  R`Tách hạng tử: $x^2-2x-15=x^2+3x-5x-15=x(x+3)-5(x+3)=(x+3)(x-5)$. Phương án $(x-3)(x+5)$ khai triển ra $x^2+2x-15$ (sai dấu hạng tử bậc nhất); hai phương án còn lại có hệ số tự do $+15$.`));
T2.push(mc(R`Biết $x-y=4$ và $xy=5$. Giá trị của $x^2+y^2$ là`,
  '$26$', ['$16$', '$6$', '$21$'], 0,
  R`$x^2+y^2=(x-y)^2+2xy=16+10=26$. Phương án $6$ do dùng nhầm $(x-y)^2-2xy$; phương án $16$ do cho rằng $x^2+y^2=(x-y)^2$; phương án $21$ do quên hệ số $2$.`,
  { verify: '(()=>{const x=5,y=1;return x-y===4&&x*y===5?x*x+y*y:NaN})()' }));
T2.push(mc(R`Số giá trị của $x$ thỏa mãn $x^3-4x=0$ là`,
  '$3$', ['$2$', '$1$', '$4$'], 3,
  R`$x^3-4x=x\left(x^2-4\right)=x(x-2)(x+2)=0\Leftrightarrow x\in\{0;2;-2\}$: có $3$ giá trị. Phương án $2$ do chia hai vế cho $x$ làm mất nghiệm $x=0$ (hoặc quên nghiệm âm $x=-2$).`,
  { verify: '(()=>{let c=0;for(let x=-100;x<=100;x+=0.5)if(x**3-4*x===0)c++;return c})()' }));
T2.push(mc(R`Giá trị nhỏ nhất của biểu thức $4x^2-4x+5$ là`,
  '$4$', ['$5$', R`$\frac12$`, '$1$'], 1,
  R`$4x^2-4x+5=(2x-1)^2+4\ge 4$, dấu "$=$" xảy ra khi $x=\dfrac12$. Giá trị nhỏ nhất là $4$. Phương án $\dfrac12$ là giá trị của $x$ tại đó biểu thức nhỏ nhất; phương án $5$ là giá trị của biểu thức tại $x=0$.`,
  { verify: '(()=>{let m=Infinity;for(let i=-5000;i<=5000;i++){const x=i/1000;m=Math.min(m,4*x*x-4*x+5)}return Math.round(m*1e9)/1e9})()' }));
T2.push(mc(R`Hình thang cân $ABCD$ ($AB\parallel CD$) có $\widehat{ADC}=65^\circ$. Số đo góc $ABC$ (đơn vị: độ) là`,
  '$115$', ['$65$', '$25$', '$130$'], 2,
  R`Hình thang cân có hai góc kề một đáy bằng nhau: $\widehat{BCD}=\widehat{ADC}=65^\circ$. Vì $AB\parallel CD$ nên $\widehat{ABC}+\widehat{BCD}=180^\circ$ (hai góc trong cùng phía), suy ra $\widehat{ABC}=180^\circ-65^\circ=115^\circ$. Phương án $65$ là số đo góc $BCD$; phương án $25$ do lấy $90^\circ-65^\circ$; phương án $130$ do nhân đôi $65^\circ$.`,
  { verify: '180-65' }));
T2.push(mc(R`Hình thoi $ABCD$ có $AB=6$ cm và $\widehat{BAD}=60^\circ$. Độ dài đường chéo $BD$ (đơn vị: cm) là`,
  '$6$', ['$3$', '$12$', R`$6\sqrt3$`], 1,
  R`Tam giác $ABD$ có $AB=AD$ (cạnh hình thoi) và $\widehat{BAD}=60^\circ$ nên là tam giác đều, suy ra $BD=AB=6$ cm. Phương án $6\sqrt3$ là độ dài đường chéo $AC$; phương án $3$ là nửa đường chéo $BD$; phương án $12$ là hai lần cạnh.`,
  { verify: '(()=>{const t=Math.PI/3,B=[6,0],D=[6*Math.cos(t),6*Math.sin(t)];return Math.round(Math.hypot(B[0]-D[0],B[1]-D[1])*1e9)/1e9})()' }));
T2.push(mc(R`Cho tam giác $MEF$ có $MK$ là tia phân giác của góc $EMF$ ($K\in EF$) với các độ dài (cm) như hình bên. Giá trị của $x$ là`,
  '$6$', [R`$\frac83$`, '$4$', '$9$'], 0,
  R`Theo tính chất đường phân giác: $\dfrac{KE}{KF}=\dfrac{ME}{MF}\Rightarrow \dfrac{4}{x}=\dfrac{8}{12}\Rightarrow x=\dfrac{4\cdot 12}{8}=6$. Phương án $\dfrac83$ do lập tỉ số ngược $\dfrac{x}{4}=\dfrac{8}{12}$; phương án $4$ do cho rằng $K$ là trung điểm của $EF$.`,
  { verify: `(()=>{${V}${BIS}const a=10,b=12,c=8,x=(a*a+c*c-b*b)/(2*a),M=[x,Math.sqrt(c*c-x*x)],E=[0,0],F=[10,0],K=bis(M,E,F);return Math.round(len(sub(F,K))*1e9)/1e9})()`, ...img('kha', 10) }));
T2.push(mc(R`Biểu đồ cột kép ở hình bên biểu diễn số học sinh giỏi của bốn lớp khối 8 trong hai học kì. Lớp nào có số học sinh giỏi ở học kì II giảm so với học kì I?`,
  'Lớp 8D', ['Lớp 8A', 'Lớp 8B', 'Lớp 8C'], 3,
  R`Đọc biểu đồ (học kì I $\to$ học kì II): 8A: $8\to 12$; 8B: $10\to 11$; 8C: $6\to 9$; 8D: $9\to 8$. Chỉ có lớp 8D giảm (từ $9$ xuống $8$ học sinh).`, img('kha', 11)));
T2.push(mc(R`Trong các dữ liệu sau, dữ liệu nào là dữ liệu định lượng (số liệu)?`,
  'Chiều cao (cm) của các học sinh trong lớp', ['Môn thể thao yêu thích của các học sinh', 'Tên các tỉnh, thành phố ở miền Bắc', 'Mức độ hài lòng của khách hàng: tốt, khá, trung bình'], 2,
  R`Dữ liệu định lượng là dữ liệu được biểu diễn bằng số (đo, đếm được), như chiều cao. Môn thể thao, tên tỉnh là dữ liệu định tính; mức độ hài lòng là dữ liệu định tính có thể sắp thứ tự, không phải số liệu.`));

T2.push(tf(R`Cho hai số $x$, $y$ thỏa mãn $x-y=3$ và $xy=10$.`,
  [R`$x^2+y^2=29$.`, R`$(x+y)^2=49$.`, R`$x^3-y^3=117$.`, R`$x+y=7$.`],
  [true, true, true, false],
  R`a) Đúng: $x^2+y^2=(x-y)^2+2xy=9+20=29$.
b) Đúng: $(x+y)^2=(x-y)^2+4xy=9+40=49$.
c) Đúng: $x^3-y^3=(x-y)^3+3xy(x-y)=27+90=117$.
d) Sai: từ $(x+y)^2=49$ chỉ suy ra $x+y=7$ hoặc $x+y=-7$. Chẳng hạn $x=-2$, $y=-5$ thỏa mãn $x-y=3$, $xy=10$ nhưng $x+y=-7$.`,
  { verify: '(()=>{const P=[];for(let x=-20;x<=20;x++)for(let y=-20;y<=20;y++)if(x-y===3&&x*y===10)P.push([x,y]);return [P.every(([x,y])=>x*x+y*y===29), P.every(([x,y])=>(x+y)**2===49), P.every(([x,y])=>x**3-y**3===117), P.length>0&&P.every(([x,y])=>x+y===7)]})()' }));
T2.push(tf(R`Một mảnh vườn hình vuông có cạnh $x$ (m) ($x>3$). Người ta tăng một cạnh thêm $3$ m và giảm cạnh kia đi $3$ m để được một mảnh vườn hình chữ nhật; gọi $S$ (m²) là diện tích mảnh vườn mới.`,
  [R`$S=x^2-9$.`, R`Diện tích mảnh vườn mới nhỏ hơn diện tích mảnh vườn ban đầu $9$ m².`, R`Với $x=20$ thì $S=400$.`, R`Nếu thay vào đó tăng cả hai cạnh thêm $3$ m thì diện tích tăng thêm $6x+9$ (m²).`],
  [true, true, false, true],
  R`a) Đúng: $S=(x+3)(x-3)=x^2-9$.
b) Đúng: $x^2-S=x^2-\left(x^2-9\right)=9$ (m²).
c) Sai: với $x=20$, $S=400-9=391$ (m²).
d) Đúng: diện tích mới là $(x+3)^2=x^2+6x+9$, tăng thêm $6x+9$ (m²).`,
  { verify: '(()=>{const S=x=>(x+3)*(x-3);return [[4,7,20].every(x=>S(x)===x*x-9), [4,7,20].every(x=>x*x-S(x)===9), S(20)===400, [4,7,20].every(x=>(x+3)**2-x*x===6*x+9)]})()' }));
T2.push(tf(R`Cho tam giác $ABC$ vuông tại $B$ có $AB=6$ cm, $BC=8$ cm, $AC=10$ cm. Gọi $E$, $F$ lần lượt là trung điểm của $AC$, $BC$. Đường thẳng qua $E$ song song với $BC$ cắt $AB$ tại $M$ (hình bên).`,
  [R`Tứ giác $BMEF$ là hình chữ nhật.`, R`$EF=4$ cm.`, R`$BE=5$ cm.`, R`Diện tích tứ giác $BMEF$ bằng $24$ cm².`],
  [true, false, true, false],
  R`a) Đúng: $EF$ là đường trung bình của tam giác $ABC$ nên $EF\parallel AB$, do đó $EF\perp BC$; $ME\parallel BC$ nên $ME\perp AB$. Tứ giác $BMEF$ có ba góc vuông ($\widehat B$, $\widehat M$, $\widehat F$) nên là hình chữ nhật.
b) Sai: $EF=\dfrac12 AB=3$ cm.
c) Đúng: $BE$ là đường trung tuyến ứng với cạnh huyền nên $BE=\dfrac12 AC=5$ cm.
d) Sai: đường thẳng qua trung điểm $E$ của $AC$ và song song với $BC$ đi qua trung điểm của $AB$, nên $M$ là trung điểm $AB$: $BM=3$ cm, $BF=4$ cm; diện tích $BMEF$ là $3\cdot 4=12$ cm².`,
  { verify: `(()=>{${V}const B=[0,0],A=[0,6],C=[8,0],E=mul(0.5,add(A,C)),F=mul(0.5,add(B,C)),M=[0,E[1]];return [near(dot(sub(M,B),sub(F,B)),0)&&eq(sub(M,B),sub(E,F)), near(len(sub(F,E)),4), near(len(sub(E,B)),5), near(len(sub(M,B))*len(sub(F,B)),24)]})()`, ...img('kha', 15) }));
T2.push(tf(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn sản lượng lúa (tấn) của hai hợp tác xã A và B trong các năm từ 2021 đến 2024.`,
  ['Năm 2024, sản lượng lúa của hợp tác xã B lớn hơn của hợp tác xã A.', 'Sản lượng lúa của hợp tác xã A tăng liên tục từ năm 2021 đến năm 2024.', 'Tổng sản lượng lúa của hợp tác xã B trong bốn năm là $575$ tấn.', 'Sản lượng lúa năm 2024 của hợp tác xã A tăng hơn $30\\%$ so với năm 2021.'],
  [true, true, false, true],
  R`Đọc biểu đồ: A: $120$; $135$; $150$; $160$ (tấn). B: $140$; $130$; $145$; $170$ (tấn).
a) Đúng: năm 2024, $170>160$.
b) Đúng: $120<135<150<160$.
c) Sai: $140+130+145+170=585$ tấn.
d) Đúng: $\dfrac{160-120}{120}\cdot 100\%\approx 33{,}3\%>30\%$.`,
  { verify: '(()=>{const A=[120,135,150,160],B=[140,130,145,170];return [B[3]>A[3], A.every((v,i)=>i===0||v>A[i-1]), B.reduce((s,v)=>s+v,0)===575, (A[3]-A[0])/A[0]>0.3]})()', ...img('kha', 16) }));

T2.push(sa(R`Tính giá trị của biểu thức $x^3+3x^2+3x+1$ tại $x=19$.`, ['8000'],
  R`$x^3+3x^2+3x+1=(x+1)^3$. Tại $x=19$: $(19+1)^3=20^3=8000$.`,
  { verify: '19**3+3*19**2+3*19+1' }));
T2.push(sa(R`Tìm $x$, biết $(2x+3)^2-\left(4x^2-9\right)=0$ (viết kết quả dưới dạng số thập phân).`, ['-1,5', '-1.5'],
  R`$(2x+3)^2-(2x-3)(2x+3)=(2x+3)\left[(2x+3)-(2x-3)\right]=6(2x+3)=0\Leftrightarrow x=-\dfrac32=-1{,}5$.`,
  { verify: '(()=>{const s=[];for(let k=-400;k<=400;k++){const x=k/20;if(Math.abs((2*x+3)**2-(4*x*x-9))<1e-9)s.push(x)}return s.length===1?s[0]:NaN})()' }));
T2.push(sa(R`Tính tổng các giá trị của $x$ thỏa mãn $x^3+2x^2-x-2=0$.`, ['-2'],
  R`$x^3+2x^2-x-2=x^2(x+2)-(x+2)=(x+2)\left(x^2-1\right)=(x+2)(x-1)(x+1)=0\Leftrightarrow x\in\{-2;1;-1\}$. Tổng các giá trị là $-2+1+(-1)=-2$.`,
  { verify: '(()=>{let s=0;for(let k=-2000;k<=2000;k++){const x=k/100;if(Math.abs(x**3+2*x*x-x-2)<1e-9)s+=x}return Math.round(s*1e9)/1e9})()' }));
T2.push(sa(R`Một con dốc thẳng $AB$. Người ta dựng hai cột $MN$ và $BC$ vuông góc với mặt đất nằm ngang ($M$ nằm trên dốc; $N$, $C$ nằm trên mặt đất đi qua chân dốc $A$) như hình bên. Biết $AM=12$ m, $MN=3$ m và chiều dài con dốc $AB=40$ m. Tính độ cao $BC$ của đỉnh dốc so với mặt đất (đơn vị: mét).`, ['10'],
  R`$MN$ và $BC$ cùng vuông góc với $AC$ nên $MN\parallel BC$. Theo hệ quả của định lí Thalès trong tam giác $ABC$: $\dfrac{MN}{BC}=\dfrac{AM}{AB}\Rightarrow BC=\dfrac{MN\cdot AB}{AM}=\dfrac{3\cdot 40}{12}=10$ m.`,
  { verify: '(()=>{const s=Math.asin(3/12);return Math.round(40*Math.sin(s)*1e9)/1e9})()', ...img('kha', 20) }));
T2.push(sa(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ phần trăm các loại đồ uống được chọn của $200$ khách hàng (mỗi người chọn đúng một loại). Có bao nhiêu khách hàng chọn sinh tố?`, ['50'],
  R`Tỉ lệ khách chọn sinh tố là $100\%-(35\%+25\%+15\%)=25\%$. Số khách hàng chọn sinh tố là $200\cdot 25\%=50$ người.`,
  { verify: '200*(100-35-25-15)/100', ...img('kha', 21) }));
T2.push(sa(R`Tứ giác $ABCD$ có hai đường chéo $AC$ và $BD$ vuông góc với nhau, $AC=10$ cm, $BD=16$ cm. Gọi $M$, $N$, $P$, $Q$ lần lượt là trung điểm của $AB$, $BC$, $CD$, $DA$ (hình bên). Tính diện tích tứ giác $MNPQ$ (đơn vị: cm²).`, ['40'],
  R`$MN$, $QP$ là đường trung bình của các tam giác $ABC$, $ADC$ nên $MN\parallel AC$, $QP\parallel AC$ và $MN=QP=\dfrac{AC}{2}=5$ cm; tương tự $NP\parallel BD$, $MQ\parallel BD$, $NP=MQ=\dfrac{BD}{2}=8$ cm. Do đó $MNPQ$ là hình bình hành; vì $AC\perp BD$ nên $MN\perp NP$, tức $MNPQ$ là hình chữ nhật. Diện tích: $5\cdot 8=40$ cm².`,
  { verify: `(()=>{${V}const A=[-4,0],C=[6,0],B=[0,7],D=[0,-9],M=mul(0.5,add(A,B)),N=mul(0.5,add(B,C)),P=mul(0.5,add(C,D)),Q=mul(0.5,add(D,A));return Math.abs([M,N,P,Q].reduce((s,p,i,a)=>{const q=a[(i+1)%4];return s+p[0]*q[1]-q[0]*p[1]},0))/2})()`, ...img('kha', 22) }));

// =====================================================================
// MỨC ĐỘ 3 — Đề 6
// =====================================================================
const T3 = [];
T3.push(mc(R`Biểu thức nào sau đây có giá trị không phụ thuộc vào giá trị của biến $x$?`,
  R`$(x+1)^3-x\left(x^2+3x+3\right)$`, [R`$(x-1)^2-x(x+2)$`, R`$(x+2)(x-2)-x^2+4x$`, R`$x(x+1)-(x+1)^2$`], 3,
  R`$(x+1)^3-x\left(x^2+3x+3\right)=x^3+3x^2+3x+1-x^3-3x^2-3x=1$, không phụ thuộc $x$. Các biểu thức khác: $(x-1)^2-x(x+2)=-4x+1$; $(x+2)(x-2)-x^2+4x=4x-4$; $x(x+1)-(x+1)^2=-x-1$ đều còn chứa $x$.`));
T3.push(mc(R`Biết $a+b=5$ và $ab=2$. Giá trị của $a^3+b^3$ là`,
  '$95$', ['$125$', '$155$', '$115$'], 1,
  R`$a^3+b^3=(a+b)^3-3ab(a+b)=125-3\cdot 2\cdot 5=95$. Phương án $125$ do cho rằng $a^3+b^3=(a+b)^3$; phương án $155$ do cộng thay vì trừ; phương án $115$ do quên hệ số $3$.`,
  { verify: '(()=>{const a=(5+Math.sqrt(17))/2,b=(5-Math.sqrt(17))/2;return Math.round((a**3+b**3)*1e9)/1e9})()' }));
T3.push(mc(R`Giá trị lớn nhất của biểu thức $-x^2+6x-4$ là`,
  '$5$', ['$-4$', '$3$', '$13$'], 0,
  R`$-x^2+6x-4=-\left(x^2-6x+9\right)+5=5-(x-3)^2\le 5$, dấu "$=$" khi $x=3$. Giá trị lớn nhất là $5$. Phương án $3$ là giá trị của $x$; phương án $13$ do biến đổi sai thành $-(x-3)^2+9+4$; phương án $-4$ là giá trị tại $x=0$.`,
  { verify: '(()=>{let m=-Infinity;for(let i=-10000;i<=10000;i++){const x=i/1000;m=Math.max(m,-x*x+6*x-4)}return Math.round(m*1e9)/1e9})()' }));
T3.push(mc(R`Phân tích đa thức $x^3-3x^2+3x-1-8y^3$ thành nhân tử ta được`,
  R`$(x-1-2y)\left[(x-1)^2+2y(x-1)+4y^2\right]$`,
  [R`$(x-1-2y)\left[(x-1)^2-2y(x-1)+4y^2\right]$`, R`$(x-1+2y)\left[(x-1)^2-2y(x-1)+4y^2\right]$`, R`$(x-1-2y)^3$`], 2,
  R`$x^3-3x^2+3x-1=(x-1)^3$, nên đa thức bằng $(x-1)^3-(2y)^3$. Áp dụng hiệu hai lập phương $a^3-b^3=(a-b)\left(a^2+ab+b^2\right)$ với $a=x-1$, $b=2y$ ta được $(x-1-2y)\left[(x-1)^2+2y(x-1)+4y^2\right]$. Phương án thứ nhất nhầm dấu của hạng tử $ab$; phương án $(x-1+2y)[\dots]$ là dạng của tổng hai lập phương.`));
T3.push(mc(R`Tam giác có độ dài ba cạnh $a$, $b$, $c$ thỏa mãn $a^2+b^2+c^2=ab+bc+ca$ là`,
  'tam giác đều', ['tam giác vuông', 'tam giác cân nhưng không đều', 'tam giác vuông cân'], 0,
  R`Nhân hai vế với $2$ rồi chuyển vế: $2a^2+2b^2+2c^2-2ab-2bc-2ca=0\Leftrightarrow (a-b)^2+(b-c)^2+(c-a)^2=0$. Tổng các bình phương bằng $0$ khi và chỉ khi $a=b=c$, nên tam giác là tam giác đều.`));
T3.push(mc(R`Cho hai số $a$, $b$ thỏa mãn $2a^2+2b^2=5ab$ và $a>b>0$. Giá trị của biểu thức $P=\dfrac{a+b}{a-b}$ là`,
  '$3$', ['$2$', '$-3$', R`$\frac13$`], 1,
  R`$2a^2-5ab+2b^2=0\Leftrightarrow 2a^2-4ab-ab+2b^2=0\Leftrightarrow (a-2b)(2a-b)=0$. Vì $a>b>0$ nên $2a-b>0$, suy ra $a=2b$. Khi đó $P=\dfrac{2b+b}{2b-b}=\dfrac{3b}{b}=3$. Phương án $-3$ ứng với trường hợp $b=2a$ (bị loại vì $a>b$).`,
  { verify: '(()=>{const s=[];for(let i=1;i<=400;i++)for(let j=1;j<i;j++){const a=i/20,b=j/20;if(Math.abs(2*a*a+2*b*b-5*a*b)<1e-9)s.push(Math.round((a+b)/(a-b)*1e9)/1e9)}return s.every(v=>v===s[0])?s[0]:NaN})()' }));
T3.push(mc(R`Cho tứ giác $ABCD$; $M$, $N$, $P$, $Q$ lần lượt là trung điểm của $AB$, $BC$, $CD$, $DA$. Tứ giác $MNPQ$ là hình chữ nhật khi và chỉ khi`,
  R`$AC\perp BD$`, [R`$AC=BD$`, R`$AB\parallel CD$`, R`$AB=CD$`], 3,
  R`Theo tính chất đường trung bình, $MN\parallel AC\parallel QP$ và $NP\parallel BD\parallel MQ$, nên $MNPQ$ luôn là hình bình hành. Hình bình hành này là hình chữ nhật khi $MN\perp NP$, tức là $AC\perp BD$. Điều kiện $AC=BD$ cho $MN=NP$, khi đó $MNPQ$ là hình thoi.`));
T3.push(mc(R`Một hình vuông có độ dài đường chéo bằng $6$ cm. Diện tích của hình vuông đó (đơn vị: cm²) là`,
  '$18$', ['$36$', '$9$', '$24$'], 2,
  R`Hình vuông là một hình thoi nên diện tích bằng nửa tích hai đường chéo; hai đường chéo của hình vuông bằng nhau nên diện tích là $\dfrac{6\cdot 6}{2}=18$ cm². Phương án $36$ do coi đường chéo là cạnh; phương án $9$ do tính $\left(\dfrac62\right)^2$.`,
  { verify: '6**2/2' }));
T3.push(mc(R`Cho tam giác $ABC$ có $DE\parallel BC$ ($D\in AB$, $E\in AC$) với các độ dài (cm) như hình bên. Giá trị của $x$ là`,
  '$4$', ['$3$', '$6$', '$-3$'], 1,
  R`Theo định lí Thalès: $\dfrac{AD}{DB}=\dfrac{AE}{EC}\Rightarrow \dfrac{x}{2}=\dfrac{6}{x-1}\Rightarrow x(x-1)=12\Leftrightarrow x^2-x-12=0\Leftrightarrow (x-4)(x+3)=0$. Vì độ dài $x-1$ phải dương nên $x>1$, do đó $x=4$. Phương án $-3$ là nghiệm bị loại.`,
  { verify: '(()=>{const s=[];for(let k=1;k<=4000;k++){const x=k/100;if(x>1&&Math.abs(x/2-6/(x-1))<1e-9)s.push(x)}return s.length===1?s[0]:NaN})()', ...img('gioi', 9) }));
T3.push(mc(R`Cho hình bình hành $ABCD$ có $BD=12$ cm; $E$ là trung điểm của $CD$, đoạn $AE$ cắt $BD$ tại $I$ (hình bên). Độ dài đoạn $DI$ (đơn vị: cm) là`,
  '$4$', ['$6$', '$3$', '$8$'], 3,
  R`Vì $DE\parallel AB$ (cạnh $CD\parallel AB$) nên theo hệ quả của định lí Thalès: $\dfrac{DI}{IB}=\dfrac{DE}{AB}=\dfrac12$ (do $DE=\dfrac12 CD=\dfrac12 AB$). Suy ra $DI=\dfrac13 BD=4$ cm. Phương án $6$ do coi $I$ là trung điểm $BD$; phương án $8$ là độ dài $IB$; phương án $3$ là độ dài $DE$ khi nhầm $DE=\dfrac14 BD$.`,
  { verify: '(()=>{const A=[0,0],B=[8,0],D=[2.5,5],C=[10.5,5],E=[(C[0]+D[0])/2,(C[1]+D[1])/2],u=[B[0]-D[0],B[1]-D[1]],w=[E[0]-A[0],E[1]-A[1]],rx=A[0]-D[0],ry=A[1]-D[1],det=-u[0]*w[1]+w[0]*u[1],t=(-rx*w[1]+w[0]*ry)/det;return Math.round(t*12*1e9)/1e9})()', ...img('gioi', 10) }));
T3.push(mc(R`Biểu đồ đoạn thẳng ở hình bên biểu diễn điểm trung bình môn Toán của hai lớp 8A và 8B qua các tháng. Khẳng định nào sau đây là đúng?`,
  'Tháng 10, điểm trung bình của hai lớp bằng nhau.',
  ['Điểm trung bình của lớp 8A tăng liên tục từ tháng 9 đến tháng 1.', 'Trong cả năm tháng, điểm trung bình của lớp 8B luôn cao hơn lớp 8A.', 'Từ tháng 9 đến tháng 1, điểm trung bình của lớp 8B tăng nhiều hơn lớp 8A.'], 2,
  R`Đọc biểu đồ: 8A: $6{,}5$; $7{,}0$; $6{,}8$; $7{,}4$; $7{,}9$. 8B: $7{,}2$; $7{,}0$; $7{,}1$; $7{,}3$; $7{,}5$. Tháng 10 cả hai lớp đều đạt $7{,}0$ điểm. Các khẳng định khác sai: tháng 11 điểm lớp 8A giảm ($7{,}0\to 6{,}8$); tháng 12 và tháng 1 lớp 8A cao hơn 8B; từ tháng 9 đến tháng 1 lớp 8A tăng $1{,}4$ điểm, lớp 8B chỉ tăng $0{,}3$ điểm.`, img('gioi', 11)));
T3.push(mc(R`Biểu đồ hình quạt tròn ở hình bên biểu diễn tỉ lệ phần trăm môn thể thao yêu thích của $40$ học sinh lớp 8C (mỗi bạn chọn đúng một môn). Số học sinh chọn bơi lội là`,
  '$12$', ['$6$', '$15$', '$18$'], 0,
  R`Tổng các tỉ lệ bằng $100\%$: $30+25+x+2x=100\Rightarrow 3x=45\Rightarrow x=15$. Tỉ lệ chọn bơi lội là $2x\%=30\%$, ứng với $40\cdot 30\%=12$ học sinh. Phương án $6$ là số học sinh chọn bóng bàn ($15\%$); phương án $15$ là giá trị của $x$.`,
  { verify: '(()=>{for(let x=1;x<=50;x++)if(30+25+x+2*x===100)return 40*2*x/100})()', ...img('gioi', 12) }));

T3.push(tf(R`Cho hai số thực $x$, $y$ thỏa mãn $x^2+y^2+xy-3x-3y+3=0$. Đặt $E=x^2+y^2+xy-3x-3y+3$.`,
  [R`$4E=3(x+y-2)^2+(x-y)^2$ với mọi $x$, $y$.`, R`$x=y=1$.`, R`$x+y=1$.`, R`Giá trị của biểu thức $P=(3x+2y-6)^{2025}+(x-y)^{2026}+2026$ là $2025$.`],
  [true, true, false, true],
  R`a) Đúng: $3(x+y-2)^2+(x-y)^2=3\left(x^2+y^2+4+2xy-4x-4y\right)+x^2-2xy+y^2=4x^2+4y^2+4xy-12x-12y+12=4E$.
b) Đúng: $E=0$ nên $3(x+y-2)^2+(x-y)^2=0$, suy ra $x+y=2$ và $x=y$, tức $x=y=1$.
c) Sai: $x+y=2$.
d) Đúng: $3x+2y-6=-1$, $x-y=0$ nên $P=(-1)^{2025}+0+2026=-1+2026=2025$.`,
  { verify: '(()=>{const E=(x,y)=>x*x+y*y+x*y-3*x-3*y+3;const pts=[[0,0],[2,-1],[3,5],[-4,7]];let sol=[];for(let i=-40;i<=40;i++)for(let j=-40;j<=40;j++){const x=i/10,y=j/10;if(Math.abs(E(x,y))<1e-9)sol.push([x,y])}const [x,y]=sol[0];return [pts.every(([a,b])=>Math.abs(4*E(a,b)-(3*(a+b-2)**2+(a-b)**2))<1e-9), sol.length===1&&x===1&&y===1, x+y===1, (3*x+2*y-6)**2025+(x-y)**2026+2026===2025]})()' }));
T3.push(tf(R`Cho hình chữ nhật $ABCD$ có $AB=8$ cm, $AD=6$ cm; $O$ là giao điểm của hai đường chéo. Lấy điểm $M$ thuộc cạnh $CD$ và điểm $N$ thuộc cạnh $AB$ sao cho $DM=BN=2$ cm (hình bên).`,
  [R`Tứ giác $ANCM$ là hình bình hành.`, R`Ba điểm $M$, $O$, $N$ thẳng hàng.`, R`Tứ giác $ANCM$ là hình thoi.`, R`Diện tích tứ giác $ANCM$ bằng $36$ cm².`],
  [true, true, false, true],
  R`a) Đúng: $AN=AB-BN=6$ cm, $CM=CD-DM=6$ cm và $AN\parallel CM$, nên $ANCM$ là hình bình hành.
b) Đúng: hai đường chéo $AC$, $MN$ của hình bình hành $ANCM$ cắt nhau tại trung điểm mỗi đường; trung điểm của $AC$ là $O$ nên $MN$ đi qua $O$.
c) Sai: tam giác $NBC$ vuông tại $B$ nên cạnh huyền $NC$ lớn hơn cạnh góc vuông $BC=6$ cm, tức $NC>6=AN$; hình bình hành $ANCM$ có hai cạnh kề không bằng nhau nên không là hình thoi.
d) Đúng: hình bình hành $ANCM$ có cạnh đáy $AN=6$ cm, chiều cao tương ứng là khoảng cách giữa $AB$ và $CD$, bằng $AD=6$ cm. Diện tích: $6\cdot 6=36$ cm² (cũng bằng $48-\dfrac12\cdot 2\cdot 6-\dfrac12\cdot 2\cdot 6=36$ cm²).`,
  { verify: `(()=>{${V}const A=[0,6],B=[8,6],C=[8,0],D=[0,0],O=[4,3],f=t=>({N:[8-t,6],M:[t,0]});const {N,M}=f(2);const Q=[A,N,C,M],S=Math.abs(Q.reduce((s,p,i)=>{const q=Q[(i+1)%4];return s+p[0]*q[1]-q[0]*p[1]},0))/2;return [eq(sub(N,A),sub(C,M)), near(cr([...sub(O,M),0],[...sub(N,M),0])[2],0), near(len(sub(N,A)),len(sub(C,N))), near(S,36)]})()`, ...img('gioi', 14) }));
T3.push(tf(R`Cho tam giác $ABC$ có $AB=6$ cm, $AC=9$ cm, $BC=10$ cm và các đường phân giác $AD$, $BE$, $CF$ ($D\in BC$, $E\in CA$, $F\in AB$) như hình bên.`,
  [R`$\dfrac{DB}{DC}=\dfrac23$.`, R`$\dfrac{DB}{DC}\cdot\dfrac{EC}{EA}\cdot\dfrac{FA}{FB}=1$.`, R`Tỉ số diện tích của tam giác $ABD$ và tam giác $ACD$ bằng $\dfrac23$.`, R`$EA=3{,}6$ cm.`],
  [true, true, true, false],
  R`a) Đúng: $\dfrac{DB}{DC}=\dfrac{AB}{AC}=\dfrac69=\dfrac23$.
b) Đúng: $\dfrac{DB}{DC}=\dfrac{AB}{AC}$, $\dfrac{EC}{EA}=\dfrac{BC}{BA}$, $\dfrac{FA}{FB}=\dfrac{CA}{CB}$; nhân ba đẳng thức được $\dfrac{AB}{AC}\cdot\dfrac{BC}{BA}\cdot\dfrac{CA}{CB}=1$.
c) Đúng: hai tam giác $ABD$, $ACD$ có chung đường cao kẻ từ $A$ nên tỉ số diện tích bằng $\dfrac{BD}{CD}=\dfrac23$.
d) Sai: $\dfrac{EA}{EC}=\dfrac{BA}{BC}=\dfrac{6}{10}=\dfrac35$, nên $EA=\dfrac38\cdot AC=\dfrac38\cdot 9=3{,}375$ cm.`,
  { verify: `(()=>{${V}${BIS}const a=10,b=9,c=6,x=(a*a+c*c-b*b)/(2*a),A=[x,Math.sqrt(c*c-x*x)],B=[0,0],C=[10,0];const D=bis(A,B,C),E=bis(B,C,A),F=bis(C,A,B);const L=(p,q)=>len(sub(p,q));const area=(p,q,r)=>Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2;return [near(L(D,B)/L(D,C),2/3), near(L(D,B)/L(D,C)*L(E,C)/L(E,A)*L(F,A)/L(F,B),1), near(area(A,B,D)/area(A,C,D),2/3), near(L(E,A),3.6)]})()`, ...img('gioi', 15) }));
T3.push(tf(R`Bảng thống kê sau cho biết tỉ lệ học sinh đạt kết quả học tập tốt của một trường THCS qua các năm:
${table('Năm', ['2020', '2021', '2022', '2023', '2024', '2025'], [['Tỉ lệ (\\%)', ['18', '20', '21', '23', '26', '30']]])}`,
  ['Biểu đồ đoạn thẳng là loại biểu đồ phù hợp để biểu diễn bảng thống kê này.', 'Tỉ lệ học sinh đạt kết quả tốt của trường có xu thế tăng.', 'Năm 2025 là năm có tỉ lệ tăng nhiều nhất so với năm liền trước.', 'Giả sử năm nào trường cũng có $800$ học sinh. Khi đó số học sinh đạt kết quả tốt năm 2025 nhiều hơn năm 2020 là $100$ học sinh.'],
  [true, true, true, false],
  R`a) Đúng: dữ liệu là một đại lượng thay đổi theo thời gian, nên dùng biểu đồ đoạn thẳng.
b) Đúng: tỉ lệ tăng liên tục từ $18\%$ lên $30\%$.
c) Đúng: mức tăng so với năm liền trước lần lượt là $2$; $1$; $2$; $3$; $4$ (điểm phần trăm), lớn nhất ở năm 2025.
d) Sai: số học sinh đạt kết quả tốt tăng thêm $800\cdot(30\%-18\%)=800\cdot 12\%=96$ học sinh.`,
  { verify: '(()=>{const v=[18,20,21,23,26,30],d=v.slice(1).map((x,i)=>x-v[i]);return [true, d.every(x=>x>0), d.indexOf(Math.max(...d))===d.length-1&&d.filter(x=>x===Math.max(...d)).length===1, Math.round(800*(v[5]-v[0])/100)===100]})()' }));

T3.push(sa(R`Cho các số thực $a$, $b$ thỏa mãn $a^3-3a^2+5a=5$ và $b^3+3b^2+5b=-5$. Tính giá trị của biểu thức $M=a^2+2ab+b^2+6a+6b+9$.`, ['9'],
  R`Ta có $a^3-3a^2+5a-5=(a-1)^3+2(a-1)-2$, nên $(a-1)^3+2(a-1)=2$. Tương tự $b^3+3b^2+5b+5=(b+1)^3+2(b+1)+2$, nên $(b+1)^3+2(b+1)=-2$.
Đặt $u=a-1$, $v=b+1$: $u^3+2u=2$ và $v^3+2v=-2$. Cộng lại: $u^3+v^3+2(u+v)=0\Leftrightarrow (u+v)\left(u^2-uv+v^2+2\right)=0$. Vì $u^2-uv+v^2+2=\left(u-\dfrac v2\right)^2+\dfrac{3v^2}{4}+2>0$ nên $u+v=0$, tức $a+b=0$.
Vậy $M=(a+b)^2+6(a+b)+9=(a+b+3)^2=9$.`,
  { verify: '(()=>{const solve=(f)=>{let lo=-10,hi=10;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}return (lo+hi)/2};const a=solve(x=>x**3-3*x*x+5*x-5),b=solve(x=>x**3+3*x*x+5*x+5);return Math.round((a*a+2*a*b+b*b+6*a+6*b+9)*1e6)/1e6})()' }));
T3.push(sa(R`Cho hai số thực không âm $a$, $b$ thỏa mãn $a+b=3$. Tính tổng giá trị lớn nhất và giá trị nhỏ nhất của biểu thức $P=(a+2)(b+1)$.`, ['14'],
  R`Từ $b=3-a$ ($0\le a\le 3$): $P=(a+2)(4-a)=-a^2+2a+8=9-(a-1)^2$.
• $P\le 9$, dấu "$=$" khi $a=1$, $b=2$: giá trị lớn nhất là $9$.
• Vì $0\le a\le 3$ nên $-1\le a-1\le 2$, suy ra $(a-1)^2\le 4$ và $P\ge 5$, dấu "$=$" khi $a=3$, $b=0$: giá trị nhỏ nhất là $5$.
Tổng: $9+5=14$.`,
  { verify: '(()=>{let M=-Infinity,m=Infinity;for(let i=0;i<=3000;i++){const a=i/1000,b=3-a,P=(a+2)*(b+1);M=Math.max(M,P);m=Math.min(m,P)}return Math.round((M+m)*1e9)/1e9})()' }));
T3.push(sa(R`Biểu đồ cột ở hình bên biểu diễn tỉ lệ phần trăm các loại sách trong thư viện của một trường. Biết thư viện có tất cả $2400$ cuốn sách. Số cuốn truyện nhiều hơn số cuốn sách tham khảo là bao nhiêu cuốn?`, ['360'],
  R`Đọc biểu đồ: truyện chiếm $30\%$, sách tham khảo chiếm $15\%$. Số cuốn truyện nhiều hơn sách tham khảo là $2400\cdot(30\%-15\%)=2400\cdot 15\%=360$ cuốn.`,
  { verify: '2400*30/100-2400*15/100', ...img('gioi', 19) }));
T3.push(sa(R`Để đo khoảng cách giữa hai điểm $B$ và $C$ bị ngăn cách bởi một hồ nước, người ta chọn điểm $A$ rồi xác định $M$ thuộc $AB$, $N$ thuộc $AC$ sao cho $MN\parallel BC$ như hình bên. Đo được $AM=20$ m, $MB=60$ m, $MN=25$ m. Tính khoảng cách $BC$ (đơn vị: mét).`, ['100'],
  R`$AB=AM+MB=80$ m. Vì $MN\parallel BC$, theo hệ quả của định lí Thalès: $\dfrac{MN}{BC}=\dfrac{AM}{AB}=\dfrac{20}{80}=\dfrac14$, nên $BC=4\cdot 25=100$ m.`,
  { verify: '25*(20+60)/20', ...img('gioi', 20) }));
T3.push(sa(R`Cho tam giác $ABC$ vuông tại $B$ có $AB=10$ cm, $BC=24$ cm, $AC=26$ cm. Gọi $E$, $F$ lần lượt là trung điểm của $AC$, $BC$; $G$ là điểm sao cho $F$ là trung điểm của $EG$ (hình bên). Tính chu vi tứ giác $BGCE$ (đơn vị: cm).`, ['52'],
  R`Tứ giác $BGCE$ có hai đường chéo $BC$, $EG$ cắt nhau tại trung điểm $F$ của mỗi đường nên là hình bình hành. $BE$ là đường trung tuyến ứng với cạnh huyền của tam giác vuông $ABC$ nên $BE=EC=\dfrac{AC}{2}$, do đó hình bình hành $BGCE$ là hình thoi. Cạnh hình thoi $BE=\dfrac{26}{2}=13$ cm, chu vi là $4\cdot 13=52$ cm.`,
  { verify: `(()=>{${V}const B=[0,0],A=[0,10],C=[24,0],E=mul(0.5,add(A,C)),F=mul(0.5,add(B,C)),G=sub(mul(2,F),E);return Math.round((len(sub(G,B))+len(sub(C,G))+len(sub(E,C))+len(sub(B,E)))*1e9)/1e9})()`, ...img('gioi', 21) }));
T3.push(sa(R`Tìm giá trị nhỏ nhất của biểu thức $Q=x^2+2y^2+2xy-2x-6y+2035$.`, ['2030'],
  R`$Q=\left(x^2+2xy+y^2-2x-2y+1\right)+\left(y^2-4y+4\right)+2030=(x+y-1)^2+(y-2)^2+2030\ge 2030$. Dấu "$=$" khi $y=2$ và $x+y=1$, tức $x=-1$, $y=2$. Giá trị nhỏ nhất của $Q$ là $2030$.`,
  { verify: '(()=>{let m=Infinity;for(let i=-60;i<=60;i++)for(let j=-60;j<=60;j++){const x=i/10,y=j/10;m=Math.min(m,x*x+2*y*y+2*x*y-2*x-6*y+2035)}return Math.round(m*1e9)/1e9})()' }));

// =====================================================================
// GHI FILE
// =====================================================================
mkdirSync(resolve(OUT, FIG), { recursive: true });
for (const [k, svg] of Object.entries(H)) writeFileSync(resolve(OUT, FIG, `${k}.svg`), svg);
const topic = 'Ôn tập học kì I', num = { tb: 4, kha: 5, gioi: 6 };
const desc = {
  tb: 'Đề luyện tập mức độ 1 (cơ bản), 90 phút (12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn): nhân, chia đa thức; hằng đẳng thức đáng nhớ; phân tích đa thức thành nhân tử, tìm x; dấu hiệu nhận biết tứ giác; định lí Thalès, đường trung bình, tính chất đường phân giác; đọc biểu đồ cột, biểu đồ đoạn thẳng, biểu đồ hình quạt tròn.',
  kha: 'Đề luyện tập mức độ 2 (vận dụng), 90 phút: thu gọn biểu thức, tìm tham số để đa thức chia hết, hằng đẳng thức và tính giá trị biểu thức, giá trị nhỏ nhất; hình thang cân, hình thoi, hình chữ nhật; tính chất đường phân giác, đo độ cao con dốc bằng định lí Thalès; phân loại dữ liệu, biểu đồ cột kép, biểu đồ đoạn thẳng, biểu đồ hình quạt tròn.',
  gioi: 'Đề luyện tập mức độ 3 (nâng cao), 90 phút: biểu thức không phụ thuộc biến, hằng đẳng thức nâng cao, giá trị lớn nhất – nhỏ nhất, tính giá trị biểu thức từ điều kiện; tứ giác có các trung điểm, hình thoi trong tam giác vuông; định lí Thalès có ẩn, ba đường phân giác, đo khoảng cách qua hồ; phân tích xu thế từ bảng và biểu đồ.',
};
for (const [lv, qs] of Object.entries({ tb: T1, kha: T2, gioi: T3 })) {
  const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
  const doc = { grade: 8, topic, exams: [{ slug: `toan8-on-tap-hk1-${lv}-02`, title: `${topic} — Đề ${num[lv]}`, level: lv, sort_order: 2, time_limit_min: 90, description: desc[lv], questions: qs }] };
  writeFileSync(resolve(OUT, `on-tap-hk1-02-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
  console.log(`toán 8 ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
}
