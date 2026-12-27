// Hình khối (hộp, lăng trụ đứng) cho Toán 7: trả về đối tượng hình cho draw().
const R = (v) => Math.round(v * 1000) / 1000;
// V: đáy nhìn thấy (đa giác lồi, ngược chiều kim đồng hồ, toạ độ màn hình); s: vectơ tới đáy kia
// o: ten [tên đỉnh đáy thấy, tên đỉnh đáy kia]; e {i:'nhãn cạnh i'}; h nhãn cạnh bên; hi chỉ số cạnh bên ghi nhãn; cao [i, [x,y] chân, 'nhãn']; dac tô đáy
export function khoi(V, s, o = {}) {
  const n = V.length, p = {}, sg = [], ds = [], tx = [], an = [], fill = [], W = V.map((v) => [v[0] + s[0], v[1] + s[1]]);
  const vis = V.map((v, i) => { const w = V[(i + 1) % n]; return (w[1] - v[1]) * s[0] - (w[0] - v[0]) * s[1] > 1e-9; });
  const all = [...V, ...W], G = [0, 1].map((k) => all.reduce((t, q) => t + q[k], 0) / all.length), g = [0, 1].map((k) => V.reduce((t, q) => t + q[k], 0) / n);
  const dir = (q) => { const a = q[0] - G[0], b = q[1] - G[1]; return (Math.abs(b) > 0.12 ? (b > 0 ? 'n' : 's') : '') + (Math.abs(a) > 0.12 ? (a > 0 ? 'e' : 'w') : '') || 'n'; };
  const H = o.huong || {}, T = o.ten || [], N = (j, i) => (T[j] ? T[j][i] : 'vw'[j] + i);
  V.forEach((q, i) => { p[N(0, i)] = T[0] ? [R(q[0]), R(q[1]), (H[T[0][i]] || dir(q)) + '!'] : [R(q[0]), R(q[1])]; });
  W.forEach((q, i) => { p[N(1, i)] = T[1] ? [R(q[0]), R(q[1]), (H[T[1][i]] || dir(q)) + '!'] : [R(q[0]), R(q[1])]; });
  if (o.dac) fill.push(V.map((_, i) => N(0, i)).join(' '));
  V.forEach((_, i) => {
    const j = (i + 1) % n, k = (i + n - 1) % n;
    sg.push(`${N(0, i)} ${N(0, j)}`);
    (vis[i] ? sg : ds).push(`${N(1, i)} ${N(1, j)}`);
    (vis[i] || vis[k] ? sg : ds).push(`${N(0, i)} ${N(1, i)}`);
  });
  const put = (a, b, t, c, sign) => { // nhãn cạnh ab, lệch ra xa (sign 1) hoặc lại gần (−1) điểm c
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    if ((u[0] * (m[0] - c[0]) + u[1] * (m[1] - c[1])) * sign < 0) u = [-u[0], -u[1]];
    const k = 0.31 + 0.095 * t.length * Math.abs(u[0]); tx.push([R(m[0] + u[0] * k), R(m[1] + u[1] * k), t]);
  };
  for (const [i, t] of Object.entries(o.e || {})) vis[i] ? put(W[i], W[(+i + 1) % n], t, G, 1) : put(V[i], V[(+i + 1) % n], t, g, 1);
  for (const [i, t] of Object.entries(o.f || {})) put(W[i], W[(+i + 1) % n], t, G, 1); // cạnh đáy kia
  if (o.h) { const i = o.hi ?? 0; put(V[i], W[i], o.h, G, 1); }
  if (o.cao) { const [i, q, t] = o.cao; p.hh = [R(q[0]), R(q[1])]; ds.push(`${N(0, i)} hh`); const j = o.cao[3] ?? V.findIndex((z, k) => k !== i && Math.abs(z[1] - q[1]) < 1e-6 && Math.abs(z[0] - q[0]) > 1e-6); an.push(`${N(0, i)} hh ${N(0, j)} v`); tx.push([R(q[0] + 0.13 + 0.09 * t.length), R(q[1] + (V[i][1] - q[1]) * (V[i][1] > q[1] ? 0.27 : 0.55)), t]); }
  if (o.vuong) an.push(...o.vuong.map((i) => `${N(0, (i + n - 1) % n)} ${N(0, i)} ${N(0, (i + 1) % n)} v`));
  if (o.nuoc) { const [y0, y1] = [V[0][1], V[2][1]], y = y0 + (y1 - y0) * o.nuoc; Object.assign(p, { n0: [V[0][0], y], n1: [V[1][0], y], n2: [V[1][0] + s[0], y + s[1]], n3: [V[0][0] + s[0], y + s[1]], }); fill.push(`${N(0, 0)} ${N(0, 1)} ${N(1, 1)} n2 n3 n0`); sg.push('n0 n1', 'n1 n2'); ds.push('n2 n3', 'n3 n0'); }
  return { p, sg, ds, tx, an, fill, ...(o.them || {}) };
}
// Hộp chữ nhật dài a, rộng b, cao c. o.a, o.b, o.c nhãn; o.ten = 1 → ABCD.A'B'C'D' hoặc 8 tên; o.nuoc: tỉ lệ mực nước
export function HOP(a, b, c, o = {}) {
  const k = o.k || 4.4 / Math.max(a + 0.42 * b, c + 0.3 * b), A = a * k, C = c * k, s = [0.42 * b * k, 0.32 * b * k];
  const t = o.ten === 1 ? ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"] : o.ten;
  const r = khoi([[0, 0], [A, 0], [A, C], [0, C]], s, { huong: t && { [t[0]]: 'nw', [t[6]]: 'se' }, ten: t && [[t[1], t[2], t[6], t[5]], [t[0], t[3], t[7], t[4]]], h: o.b, hi: 1, nuoc: o.nuoc, them: o.them, dac: o.dac });
  if (o.a) r.tx.push([A / 2, -0.3, o.a]);
  if (o.c) r.tx.push([-0.24 - 0.095 * o.c.length, C / 2, o.c]);
  for (const d of o.dg || []) r.ds.push(d);
  return r;
}
// Lăng trụ nằm: đáy P (toạ độ thật) ở mặt trước, cao h
export function LN(P, h, o = {}) {
  const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), v = Math.max(...ys) - Math.min(...ys), hh = o.hv ?? h;
  const k = o.k || 4.8 / Math.max(w + 0.55 * hh, v + 0.28 * hh), m = (q) => [q[0] * k, q[1] * k];
  return khoi(P.map(m), [0.55 * hh * k, 0.26 * hh * k], { ...o, cao: o.cao && [o.cao[0], m(o.cao[1]), ...o.cao.slice(2)] });
}
// Lăng trụ đứng: đáy P nhìn từ trên (toạ độ thật), cao h; o.ten = [đáy trên, đáy dưới]
export function LD(P, h, o = {}) {
  const k = o.k || 1, m = (q) => [(q[0] + 0.35 * q[1]) * k, 0.42 * q[1] * k + h * k];
  return khoi(P.map(m), [0, -h * k], o);
}
