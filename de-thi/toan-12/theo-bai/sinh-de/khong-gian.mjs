// Tiện ích chung cho Chương V (Toán 12): vectơ, mặt phẳng, chữ, hình không gian (phép chiếu xiên kiểu SGK).
import { R, pick, int, dn, gcd, poly, HEAD } from './chung-12.mjs';

// ---------- Vectơ ----------
export const sub = (P, Q) => [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]];
export const add = (P, Q) => [P[0] + Q[0], P[1] + Q[1], P[2] + Q[2]];
export const mul = (k, v) => v.map((x) => k * x + 0);
export const cr = (u, v) => [u[1] * v[2] - u[2] * v[1] + 0, u[2] * v[0] - u[0] * v[2] + 0, u[0] * v[1] - u[1] * v[0] + 0];
export const dt = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
export const nz = (v) => v.some((x) => x !== 0);
export const isPar = (u, v) => cr(u, v).every((x) => Math.abs(x) < 1e-9);
export const g3 = (v) => v.reduce((a, b) => gcd(a, Math.abs(b)), 0) || 1;
// rút gọn: chia ƯCLN, thành phần khác 0 đầu tiên dương
export const red = (v) => { let w = v.map((x) => x / g3(v)); const f = w.find((x) => x !== 0); if (f < 0) w = w.map((x) => -x); return w.map((x) => x + 0); };
export const len2 = (v) => dt(v, v);
// bộ ba Pitago (độ dài nguyên)
export const PYTH = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [0, 3, 4, 5], [3, 4, 12, 13], [2, 10, 11, 15]];
export function pyth(list = PYTH) {
  const b = pick(list), L = b[3], p = pick([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
  const n = p.map((i) => b[i] * (rnd2() ? -1 : 1) + 0);
  return { n: red(n), L };
}
const rnd2 = () => int(0, 1) === 1;

// ---------- Chữ ----------
export const T3 = (v) => `(${v.map((x) => dn(x)).join('; ')})`;
export const PL = (n, d) => poly([[n[0], 'x'], [n[1], 'y'], [n[2], 'z'], [d, '']]) + ' = 0';
// hạng tử có dấu đứng sau: " + 3z", " - z"
export const tm = (c, v) => (c === 0 ? '' : (c < 0 ? ' - ' : ' + ') + (Math.abs(c) === 1 && v ? '' : dn(Math.abs(c))) + v);
// p/√S rút gọn (p > 0, S > 0 nguyên)
export function sqrtFrac(p, S) {
  let f = 1, g = S; for (let k = 2; k * k <= g; k++) while (g % (k * k) === 0) { g /= k * k; f *= k; }
  // p/(f√g) = p√g/(f g)
  if (g === 1) { const q = gcd(p, f); return f / q === 1 ? `${p / q}` : R`\dfrac{${p / q}}{${f / q}}`; }
  const num = p, den = f * g, q = gcd(num, den);
  const a = num / q, b = den / q;
  return b === 1 ? R`${a === 1 ? '' : a}\sqrt{${g}}` : R`\dfrac{${a === 1 ? '' : a}\sqrt{${g}}}{${b}}`;
}
// khoảng cách điểm–mặt phẳng tính độc lập (qua hình chiếu vuông góc), dùng trong verify
export const DIST_JS = 'const dst=(n,d,M)=>{const t=-(n[0]*M[0]+n[1]*M[1]+n[2]*M[2]+d)/(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);const H=[M[0]+t*n[0],M[1]+t*n[1],M[2]+t*n[2]];return Math.hypot(H[0]-M[0],H[1]-M[1],H[2]-M[2]);};';

// ---------- Hình không gian (chiếu xiên: Ox chéo xuống bên trái, Oy sang phải, Oz lên trên) ----------
export function khung3d(pts, { W = 420, H = 320, pad = 36, kx = [-0.5, 0.4] } = {}) {
  const raw = ([x, y, z]) => [y + kx[0] * x, -z + kx[1] * x];
  const ps = pts.map(raw), xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
  const ox = pad + ((W - 2 * pad) - (x1 - x0) * s) / 2, oy = pad + ((H - 2 * pad) - (y1 - y0) * s) / 2;
  const P = (p) => { const r = raw(p); return [ox + (r[0] - x0) * s, oy + (r[1] - y0) * s]; };
  const f = (v) => v.toFixed(1);
  return {
    s, P, head: HEAD(W, H), end: '</svg>\n',
    line: (A, B, { dash = false, color = '#000', w = 1.6, arrow = false } = {}) => { const [a, b] = [P(A), P(B)];
      return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${color}" stroke-width="${w}"${dash ? ' stroke-dasharray="6 4"' : ''}${arrow ? ' marker-end="url(#ar)"' : ''}/>`; },
    poly: (L, fill = '#f9d3b4', op = 0.8) => `<polygon points="${L.map((p) => P(p).map(f).join(',')).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="none"/>`,
    text: (A, t, dx = 0, dy = 0, extra = '') => { const a = P(A); return `<text x="${f(a[0] + dx)}" y="${f(a[1] + dy)}" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ${extra.includes("font-size") ? "" : "font-size=\"16\""} ${extra}>${t}</text>`; },
    dot: (A, color = '#000', r = 3) => { const a = P(A); return `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${r}" fill="${color}"/>`; },
  };
}
