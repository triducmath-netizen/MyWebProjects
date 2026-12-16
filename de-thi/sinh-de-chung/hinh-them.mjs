// Hàm vẽ hình bổ sung cho đề ôn tập (dùng kèm lib-hinh.mjs). Tọa độ ảnh: trục y hướng xuống.
// Gom từ các bộ đề Toán 6, Toán 7 (bộ 2). Chép file này vào de-thi/sinh-de-chung/ cùng lib-hinh.mjs.
import { text, line, dot, arrow, wrap } from './lib-hinh.mjs';

export const RED = '#c0392b', BLUE = '#1f5fa8', FILL = '#d6ef9e';
export const COLORS = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#edc948', '#b07aa1'];
export const rad = (d) => (d * Math.PI) / 180;

// ---- vectơ trên mặt phẳng ảnh ----
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const mul = (k, p) => [k * p[0], k * p[1]];
export const lerp = (p, q, t) => add(p, mul(t, sub(q, p)));
export const ang = (P, Q) => Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]); // góc của tia PQ theo chiều toán học (rad)
export const foot = (P, A, B) => { const d = sub(B, A), t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return add(A, mul(t, d)); };

// ---- nét vẽ ----
export const seg = (p, q, o) => line(p[0], p[1], q[0], q[1], o);
export const T = (p, s, dx = 0, dy = 0, o = {}) => text(p[0] + dx, p[1] + dy, s, o); // nhãn điểm (chữ nghiêng)
export const lbl = (x, y, s, o = {}) => text(x, y, s, { it: false, size: 16, ...o }); // nhãn số đo (chữ đứng)
export const poly = (pts, o = {}) => `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${o.fill || 'none'}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"/>`;

// Cung đánh dấu góc tại P giữa hai tia PQ1, PQ2 (luôn lấy góc nhỏ hơn 180°); nhãn trên tia phân giác, cách P một khoảng lr.
export function arc(P, Q1, Q2, r, label, lr = r + 18, o = {}) {
  const a1 = ang(P, Q1);
  let d = ang(P, Q2) - a1; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
  const s = [P[0] + r * Math.cos(a1), P[1] - r * Math.sin(a1)], e = [P[0] + r * Math.cos(a1 + d), P[1] - r * Math.sin(a1 + d)];
  let out = `<path d="M ${s[0].toFixed(1)} ${s[1].toFixed(1)} A ${r} ${r} 0 0 ${d > 0 ? 0 : 1} ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${o.color || RED}" stroke-width="1.5"/>`;
  if (label) { const m = a1 + d / 2; out += text(P[0] + lr * Math.cos(m), P[1] - lr * Math.sin(m), label, { it: false, size: 15, fill: o.color || RED }); }
  return out;
}
// Kí hiệu góc vuông tại P giữa hai tia PQ1, PQ2.
export function right(P, Q1, Q2, s = 11) {
  const u = (Q) => { const d = sub(Q, P), L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
  const a = add(P, mul(s, u(Q1))), b = add(P, mul(s, u(Q2))), c = add(a, mul(s, u(Q2)));
  return `<polyline points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}" fill="none" stroke="#000" stroke-width="1.2"/>`;
}
// Vạch đánh dấu hai đoạn thẳng bằng nhau (n vạch ở trung điểm đoạn pq).
export function tick(p, q, n = 1) {
  const m = lerp(p, q, 0.5), d = sub(q, p), L = Math.hypot(...d), u = [d[0] / L, d[1] / L], nr = [-u[1], u[0]];
  let s = '';
  for (let k = 0; k < n; k++) { const c = add(m, mul((k - (n - 1) / 2) * 5, u)); s += line(c[0] - nr[0] * 6, c[1] - nr[1] * 6, c[0] + nr[0] * 6, c[1] + nr[1] * 6, { w: 1.4 }); }
  return s;
}
// Đường kích thước có mũi tên hai đầu, nhãn ở giữa (dùng khi nhãn đặt sát cạnh dễ bị hiểu là độ dài một phần cạnh).
export const dimH = (x1, x2, y, s) => arrow((x1 + x2) / 2, y, x1, y, { w: 1.1, size: 8 }) + arrow((x1 + x2) / 2, y, x2, y, { w: 1.1, size: 8 }) + line(x1, y - 6, x1, y + 6, { w: 1 }) + line(x2, y - 6, x2, y + 6, { w: 1 }) + `<rect x="${(x1 + x2) / 2 - 26}" y="${y - 10}" width="52" height="20" fill="#fff"/>` + lbl((x1 + x2) / 2, y, s, { size: 15 });
export const dimV = (x, y1, y2, s) => arrow(x, (y1 + y2) / 2, x, y1, { w: 1.1, size: 8 }) + arrow(x, (y1 + y2) / 2, x, y2, { w: 1.1, size: 8 }) + line(x - 6, y1, x + 6, y1, { w: 1 }) + line(x - 6, y2, x + 6, y2, { w: 1 }) + `<rect x="${x - 24}" y="${(y1 + y2) / 2 - 10}" width="48" height="20" fill="#fff"/>` + lbl(x, (y1 + y2) / 2, s, { size: 15 });

// ---- biểu đồ ----
// Biểu đồ hình quạt tròn. items: [[tên, chữ hiện trên quạt, giá trị % thật để vẽ]].
export function pie(title, items) {
  const c = [150, 175], r = 110;
  let b = text(250, 22, title, { it: false, size: 16, bold: true }), a = 90;
  items.forEach(([name, shown, val], i) => {
    const a2 = a - val * 3.6, p = (t) => [c[0] + r * Math.cos(rad(t)), c[1] - r * Math.sin(rad(t))];
    const [x1, y1] = p(a), [x2, y2] = p(a2), large = val > 50 ? 1 : 0;
    b += `<path d="M ${c[0]} ${c[1]} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${COLORS[i]}" stroke="#fff" stroke-width="2"/>`;
    const m = (a + a2) / 2, q = [c[0] + r * 0.62 * Math.cos(rad(m)), c[1] - r * 0.62 * Math.sin(rad(m))];
    b += text(q[0], q[1], shown, { it: false, size: 15, fill: '#fff', bold: true });
    b += `<rect x="300" y="${80 + i * 30}" width="16" height="16" fill="${COLORS[i]}"/>` + text(324, 88 + i * 30, name, { it: false, size: 15, anchor: 'start' });
    a = a2;
  });
  return wrap(520, 300, b);
}
// Biểu đồ đoạn thẳng. suf: hậu tố sau số (ví dụ '%').
export function lineChart(title, cats, vals, { yMax, yStep, unit, xName, suf = '' }) {
  const x0 = 70, y0 = 260, w = 420, h = 200, X = (i) => x0 + 30 + (i * (w - 60)) / (cats.length - 1), Y = (v) => y0 - (v / yMax) * h;
  let b = text(280, 20, title, { it: false, size: 16, bold: true });
  for (let v = 0; v <= yMax; v += yStep) b += line(x0, Y(v), x0 + w, Y(v), { w: 0.6, color: '#ccc' }) + text(x0 - 8, Y(v), String(v) + suf, { it: false, size: 13, anchor: 'end' });
  b += line(x0, y0, x0 + w + 10, y0, { w: 1.4 }) + line(x0, y0, x0, Y(yMax) - 10, { w: 1.4 }) + text(x0 + 4, Y(yMax) - 22, unit, { it: false, size: 13, anchor: 'start' }) + text(x0 + w + 10, y0 + 30, xName, { it: false, size: 13, anchor: 'end' });
  let path = '';
  cats.forEach((cname, i) => { b += text(X(i), y0 + 16, cname, { it: false, size: 13 }); path += `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(vals[i]).toFixed(1)} `; });
  b += `<path d="${path}" fill="none" stroke="#e8711a" stroke-width="2.5"/>`;
  vals.forEach((v, i) => { b += dot(X(i), Y(v), { r: 4, color: '#e8711a' }) + text(X(i), Y(v) - 14, String(v).replace('.', ',') + suf, { it: false, size: 13 }); });
  return wrap(540, 300, b);
}
// Trục số: vạch từ a đến b (mỗi vạch 1 đơn vị), ghi số ở các giá trị trong shown, các điểm có tên đặt phía trên.
export function numberLine(a, b, shown, points) {
  const u = 42, x0 = 40, X = (v) => x0 + (v - a) * u, y = 70;
  let s = arrow(x0 - 25, y, X(b) + 40, y, { w: 1.6 });
  for (let v = a; v <= b; v++) s += line(X(v), y - 6, X(v), y + 6, { w: 1.4 });
  for (const v of shown) s += lbl(X(v), y + 24, String(v).replace('-', '−'), { size: 17 });
  for (const [k, v] of Object.entries(points)) s += dot(X(v), y, { r: 4.5, color: RED }) + text(X(v), y - 22, k, { size: 19 });
  return wrap(X(b) + 70, 110, s);
}
// Hình thang cân có đáy lớn bot, đáy nhỏ top, chiều cao h (đơn vị unit), tỉ lệ k px/đơn vị; có đường cao nét đứt.
export function trapezoid(bot, top, h, unit, k) {
  const x0 = 50, yB = 40 + h * k, off = ((bot - top) / 2) * k;
  const D = [x0, yB], C = [x0 + bot * k, yB], B = [x0 + off + top * k, 40], A = [x0 + off, 40], H = [x0 + off, yB];
  let s = poly([A, B, C, D], { fill: '#fbe3c4', w: 2 }) + seg(A, H, { dash: '6 4', w: 1.4 }) + right(H, A, C, 10);
  s += lbl((A[0] + B[0]) / 2, 24, `${top} ${unit}`) + lbl((C[0] + D[0]) / 2, yB + 22, `${bot} ${unit}`) + lbl(A[0] + 8, (A[1] + yB) / 2, `${h} ${unit}`, { anchor: 'start' });
  return wrap(C[0] + 50, yB + 45, s);
}
// Hình chữ nhật L×W, khu hình chữ nhật l×w ở chính giữa (khu vườn, lối đi…).
export function garden(L, W, l, w, k, inner, outer) {
  const x0 = 50, y0 = 40, X1 = x0 + L * k, Y1 = y0 + W * k, ix = x0 + ((L - l) / 2) * k, iy = y0 + ((W - w) / 2) * k;
  let s = `<rect x="${x0}" y="${y0}" width="${L * k}" height="${W * k}" fill="#e7e2d6" stroke="#000" stroke-width="2"/>`;
  s += `<rect x="${ix}" y="${iy}" width="${l * k}" height="${w * k}" fill="#9fd67a" stroke="#2e7d32" stroke-width="2"/>`;
  s += lbl((x0 + X1) / 2, y0 - 16, `${L} m`) + lbl(x0 - 10, (y0 + Y1) / 2, `${W} m`, { anchor: 'end' });
  s += lbl(ix + (l * k) / 2, iy + 16, `${l} m`) + lbl(ix + 8, iy + (w * k) / 2 + 18, `${w} m`, { anchor: 'start' });
  s += lbl(ix + (l * k) / 2, iy + (w * k) / 2, inner, { size: 15, bold: true }) + lbl((x0 + X1) / 2, Y1 - 13, outer, { size: 15 });
  return wrap(X1 + 50, Y1 + 30, s);
}
