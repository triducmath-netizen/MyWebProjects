// Hình thêm cho Toán 10 tập 1: trục số có gạch, biểu đồ Ven tô vùng, miền nghiệm, nửa đường tròn đơn vị, biểu đồ cột.
// Trả về chuỗi SVG hoặc đối tượng F cho draw().
const F = 'font-family="Times New Roman"';
const tx = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${F}${o.includes('font-size') ? '' : ' font-size="18"'} text-anchor="middle" ${o}>${s}</text>`;
const vo = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/>${b}</svg>\n`;
// truc([[a, moA, b, moB], …], {ten}) — phần KHÔNG bị gạch là hợp các khoảng; a = null nghĩa là −∞, b = null là +∞
// moA là '[' hoặc '(', moB là ']' hoặc ')'. m: mốc ghi thêm (không ngoặc). Mỗi phần tử của mảng ngoài là một trục nếu truyền {nhieu:true}
export function truc(ds, o = {}) {
  const W = 460, lines = o.nhieu ? ds : [ds], RH = 62; let b = '';
  const all = lines.flat().flatMap(([a, , c]) => [a, c]).filter((v) => v !== null).concat((o.m || []).map(Number));
  const lo = o.lo ?? Math.min(...all), hi = o.hi ?? Math.max(...all), x0 = 100, x1 = W - 110;
  const X = (v) => (hi === lo ? (x0 + x1) / 2 : x0 + ((v - lo) * (x1 - x0)) / (hi - lo));
  const lb = (v) => (o.nhan && o.nhan[v]) || String(v).replace('-', '−').replace('.', ',');
  lines.forEach((iv, k) => {
    const y = 28 + RH * k; const s = [...iv].sort((p, q) => (p[0] ?? -1e9) - (q[0] ?? -1e9));
    b += `<line x1="24" y1="${y}" x2="${W - 18}" y2="${y}" stroke="#000" stroke-width="1.8"/><polygon points="${W - 10},${y} ${W - 22},${y - 5} ${W - 22},${y + 5}"/>`;
    let from = 24; const gach = (a, c) => { for (let x = a + 4; x < c - 3; x += 6) b += `<line x1="${x}" y1="${y + 6}" x2="${x + 5}" y2="${y - 6}" stroke="#555" stroke-width="1.3"/>`; };
    for (const [a, ma, c, mc] of s) { if (a !== null) gach(from, X(a)); from = c === null ? null : X(c);
      for (const [v, m] of [[a, ma], [c, mc]]) if (v !== null) b += tx(X(v), y + 7, m, 'font-size="24" font-weight="bold" fill="#c62828"') + tx(X(v), y + 30, lb(v)); }
    if (from !== null) gach(from, W - 26);
    for (const v of o.m || []) b += `<line x1="${X(v)}" y1="${y - 5}" x2="${X(v)}" y2="${y + 5}" stroke="#000" stroke-width="1.6"/>` + tx(X(v), y + 30, lb(v));
    if (o.ten) b += tx(12, y + 6, o.ten[k], 'font-style="italic"');
  });
  return vo(W, 20 + RH * lines.length, b);
}
// Biểu đồ Ven hai tập A, B trong khung (nếu E): to = các vùng tô: 'a' chỉ A, 'g' giao, 'b' chỉ B, 'n' ngoài. so = [chỉ A, giao, chỉ B, ngoài]
export function ven2({ A = 'A', B = 'B', E = '', to = '', so = [] } = {}) {
  const W = 420, H = 250, c1 = [165, 125], c2 = [255, 125], r = 82, G = '#9ec9f5'; let b = '';
  const hasE = E !== '' || to.includes('n') || so[3];
  const L = `M${(c1[0] + c2[0]) / 2},${125 - Math.sqrt(r * r - 45 * 45)}`, p2 = `${(c1[0] + c2[0]) / 2},${125 + Math.sqrt(r * r - 45 * 45)}`;
  if (to.includes('n')) b += `<rect x="20" y="12" width="380" height="226" fill="${G}"/><circle cx="${c1[0]}" cy="125" r="${r}" fill="#fff"/><circle cx="${c2[0]}" cy="125" r="${r}" fill="#fff"/>`;
  if (to.includes('a')) b += `<path d="${L} A${r},${r} 0 1 0 ${p2} A${r},${r} 0 0 1 ${L.slice(1)}" fill="${G}"/>`;
  if (to.includes('b')) b += `<path d="${L} A${r},${r} 0 1 1 ${p2} A${r},${r} 0 0 0 ${L.slice(1)}" fill="${G}"/>`;
  if (to.includes('g')) b += `<path d="${L} A${r},${r} 0 0 1 ${p2} A${r},${r} 0 0 1 ${L.slice(1)}" fill="${G}"/>`;
  if (hasE) b += `<rect x="20" y="12" width="380" height="226" fill="none" stroke="#000" stroke-width="1.6"/>` + (E ? tx(38, 34, E, 'font-style="italic"') : '');
  for (const c of [c1, c2]) b += `<circle cx="${c[0]}" cy="125" r="${r}" fill="none" stroke="#000" stroke-width="1.8"/>`;
  const l = (s) => (s.length > 2 ? '' : 'font-style="italic"');
  b += tx(A.length > 2 ? 90 : 92, A.length > 2 ? 40 : 48, A, l(A)) + tx(B.length > 2 ? 332 : 330, B.length > 2 ? 40 : 48, B, l(B));
  [[122, 131], [210, 131], [298, 131], [368, 222]].forEach(([x, y], i) => { if (so[i] !== undefined && so[i] !== '') [].concat(so[i]).forEach((t, k, a) => { b += tx(x, y + (k - (a.length - 1) / 2) * 24, t); }); });
  return vo(W, H, b);
}
// Ven ba tập: so = {a,b,c,ab,ac,bc,abc,n}
export function ven3({ ten = ['A', 'B', 'C'], so = {}, khung = false } = {}) {
  const C = [[170, 125], [270, 125], [220, 212]], r = 85; let b = khung ? '<rect x="14" y="10" width="412" height="306" fill="none" stroke="#000" stroke-width="1.6"/>' : '';
  C.forEach((c, i) => { b += `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${['#1565c0', '#c62828', '#2e7d32'][i]}" fill-opacity="0.07" stroke="${['#1565c0', '#c62828', '#2e7d32'][i]}" stroke-width="2"/>`; });
  b += tx(80, 48, ten[0]) + tx(360, 48, ten[1]) + tx(ten[2].length > 3 ? 350 : 322, 270, ten[2]);
  const at = { a: [128, 112], b: [312, 112], c: [220, 262], ab: [220, 92], ac: [166, 184], bc: [274, 184], abc: [220, 156], n: [392, 304] };
  for (const [k, v] of Object.entries(so)) b += tx(at[k][0], at[k][1], v);
  return vo(440, 326, b);
}
// Miền nghiệm: mien([x0,x1,y0,y1], [[a,b,c],…]) với ax+by<=c; to = tô miền nghiệm (mặc định) ; o.nd: vẽ nét đứt cho chỉ số; o.them trộn vào hình
export function mien(ax, K, o = {}) {
  let P = [[ax[0], ax[2]], [ax[1], ax[2]], [ax[1], ax[3]], [ax[0], ax[3]]];
  for (const [a, b, c] of K) { const g = (p) => c - a * p[0] - b * p[1], R = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = g(p), v = g(q); if (u >= -1e-9) R.push(p); if ((u > 1e-9 && v < -1e-9) || (u < -1e-9 && v > 1e-9)) { const t = u / (u - v); R.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } }); P = R; }
  const lw = [], cv = [];
  K.forEach(([a, b, c], i) => { if ((o.an || []).includes(i)) return; const nh = (o.nhan || [])[i] || '-';
    if ((o.nd || []).includes(i)) cv.push(Math.abs(b) > 1e-9 ? { x: 't=>t'.slice(3), y: `(${c}-(${a})*t)/(${b})`, a: ax[0], b: ax[1], c: '#000', w: 1.8, dash: 1 } : { x: `${c / a}`, y: 't', a: ax[2], b: ax[3], c: '#000', w: 1.8, dash: 1 });
    else lw.push(`${a} ${b} ${-c} ${nh}`); });
  return { ax, fill: P.length > 2 ? [P] : [], lw, cv, u: o.u || 36, ...(o.them || {}) };
}
// Nửa đường tròn đơn vị với điểm M ứng với góc g (độ)
export function nuadt(g, o = {}) {
  const R = 1, a = (g * Math.PI) / 180, M = [Math.cos(a), Math.sin(a)], T = o.M || 'M';
  const p = { O: [0, 0], A: [1, 0], [T]: [...M, g < 90 ? 'ne' : g === 90 ? 'ne' : 'nw'] };
  const f = { ax: [-1.35, 1.4, -0.2, 1.35], xt: [-1, 1], yt: [[1, '1', 'r']], cv: [{ x: 'Math.cos(t)', y: 'Math.sin(t)', a: 0, b: Math.PI }], p, sg: [`O ${T}`], an: [`A O ${T} ${o.nhan || 'α'} 0.22`], ds: [], u: 130, tx: [] };
  if (o.chieu) { p.H = [M[0], 0]; p.K = [0, M[1]]; f.ds = [`${T} H`, `${T} K`]; if (o.x0) f.tx.push([M[0], -0.13, o.x0]); if (o.y0) f.tx.push([g < 90 ? -0.14 : 0.14, M[1], o.y0]); }
  return f;
}
// Biểu đồ cột: cot(['nhãn'…],[giá trị…],{tt:'tiêu đề', ty:'đơn vị trục đứng', buoc, an:[chỉ số không ghi số]})
export function cot(nh, gt, o = {}) {
  const W = Math.max(420, 80 + nh.length * (o.cw || 60)), H = 290, x0 = 56, y0 = 236, mx = o.max || Math.max(...gt), st = o.buoc || Math.ceil(mx / 5), top = Math.ceil(mx / st) * st, k = 180 / top; let b = '';
  for (let v = 0; v <= top; v += st) b += `<line x1="${x0}" y1="${y0 - v * k}" x2="${W - 14}" y2="${y0 - v * k}" stroke="${v ? '#d5dde5' : '#000'}" stroke-width="${v ? 1 : 1.6}"/><text x="${x0 - 8}" y="${y0 - v * k + 5}" ${F} font-size="16" text-anchor="end">${String(v).replace('.', ',')}</text>`;
  b += `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="38" stroke="#000" stroke-width="1.6"/>`;
  const cw = (W - 14 - x0) / nh.length;
  nh.forEach((t, i) => { const x = x0 + cw * (i + 0.5), h = gt[i] * k; b += `<rect x="${x - cw * 0.28}" y="${y0 - h}" width="${cw * 0.56}" height="${h}" fill="#7db3ea" stroke="#1565c0"/>` + tx(x, y0 + 20, t) + (o.an ? '' : tx(x, y0 - h - 6, String(gt[i]).replace('.', ','))); });
  if (o.ty) b += `<text x="8" y="24" ${F} font-size="16">${o.ty}</text>`;
  if (o.tx) b += tx(W / 2, y0 + 44, o.tx);
  return vo(W, H, b);
}
// Đu quay / vật quay quanh trục I: M lệch góc g (độ) so với vị trí thấp nhất A; o.r, o.h: nhãn bán kính và độ cao trục
export function duquay(g, o = {}) {
  const R = 1.7, a = (g * Math.PI) / 180, y = -(o.k || 2.1);
  return { p: { I: [0, 0, 'nw'], A: [0, -R, 'ne'], M: [R * Math.sin(a), -R * Math.cos(a), g < 90 ? 'se' : 'ne'], d1: [-2.9, y], d2: [2.9, y], c1: [-2.3, 0], c2: [-2.3, y] }, ci: [[0, 0, R]], sg: ['I A', 'I M', 'd1 d2'], ds: ['I c1'], an: [`A I M ${o.nhan || 'α'} 0.35`], dm: [`c1 c2 ${o.h || ''} -0.01`, ...(o.r ? [`I M ${o.r} ${o.lech || 0.25}`] : [])], tx: [[2.2, y - 0.25, 'mặt đất']], u: 50 };
}
// Tam giác theo độ dài BC = a, CA = b, AB = c. o.nhan = nhãn [a, b, c]; o.goc = nhãn góc [A, B, C] ('v' = vuông); o.ten; o.them trộn thêm
export function tg(a, b, c, o = {}) {
  const k = (o.co || 4.2) / Math.max(a, b, c), T = o.ten || ['A', 'B', 'C'], x = (a * a + c * c - b * b) / (2 * a), P = [[x * k, Math.sqrt(c * c - x * x) * k], [0, 0], [a * k, 0]];
  const G = [(P[0][0] + P[2][0]) / 3, P[0][1] / 3], p = { [T[0]]: [...P[0], 'n'], [T[1]]: [0, 0, 'sw'], [T[2]]: [a * k, 0, 'se'] }, tx = [];
  [[1, 2], [2, 0], [0, 1]].forEach(([i, j], t) => { const s = (o.nhan || [])[t]; if (!s) return; const m = [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2], d = [P[j][1] - P[i][1], P[i][0] - P[j][0]], L = Math.hypot(...d), w = 0.27 + (Math.abs(d[0]) / L) * String(s).length * 0.055, g = (m[0] - G[0]) * d[0] + (m[1] - G[1]) * d[1] > 0 ? 1 : -1; tx.push([m[0] + (g * w * d[0]) / L, m[1] + (g * w * d[1]) / L, String(s)]); });
  const an = [[1, 0, 2], [0, 1, 2], [0, 2, 1]].flatMap(([i, j, l], t) => { const s = (o.goc || [])[t]; return s ? [`${T[i]} ${T[j]} ${T[l]} ${s} ${o.r || 0.42}`] : []; });
  const h = o.them || {};
  return { u: 55, ...h, p: { ...p, ...(h.p ? (typeof h.p === 'function' ? h.p(P) : h.p) : {}) }, sg: [`${T[0]} ${T[1]}`, `${T[1]} ${T[2]}`, `${T[2]} ${T[0]}`, ...(h.sg || [])], an: [...an, ...(h.an || [])], tx: [...tx, ...(h.tx || [])] };
}
// Biểu đồ hộp: hop([Q1 − 1,5Δ hoặc min, Q1, Q2, Q3, Q3 + 1,5Δ hoặc max], {a, b, st: trục từ a đến b bước st, bt: [giá trị bất thường], nhan: true})
export function hop(q, o = {}) {
  const k = 7 / (o.b - o.a), X = (v) => (v - o.a) * k, p = {}, sg = [], tx = [], y = 1.1, h = 0.42;
  p.t0 = [-0.2, 0]; p.t1 = [7.2, 0]; sg.push('t0 t1');
  for (let v = o.a, i = 0; v <= o.b + 1e-9; v += o.st, i++) { p['u' + i] = [X(v), -0.08]; p['v' + i] = [X(v), 0.08]; sg.push(`u${i} v${i}`); tx.push([X(v), -0.3, String(v).replace('.', ',')]); }
  q.forEach((v, i) => { const d = i % 4 ? h : h * 0.6; p['a' + i] = [X(v), y - d]; p['b' + i] = [X(v), y + d]; p['m' + i] = [X(v), y]; sg.push(`a${i} b${i}`); if (o.nhan !== false) tx.push([X(v), y + h + 0.22, String(v).replace('.', ',')]); });
  sg.push('m0 m1', 'm3 m4', 'a1 a3', 'b1 b3');
  return { p, sg, tx, fill: ['a1 a3 b3 b1'], dot: (o.bt || []).map((v) => [X(v), y, '#c62828']), u: 52 };
}
// Biểu đồ chấm: cham([[giá trị, tần số]…], {a, b, ten})
export function cham(m, o = {}) {
  const a = o.a ?? Math.min(...m.map((x) => x[0])), b = o.b ?? Math.max(...m.map((x) => x[0])), k = o.k || 0.62, p = { t0: [-0.4, 0], t1: [(b - a) * k + 0.4, 0] }, sg = ['t0 t1'], tx = [], dot = [];
  for (let v = a; v <= b; v++) { p['u' + (v - a)] = [(v - a) * k, -0.07]; p['v' + (v - a)] = [(v - a) * k, 0.07]; sg.push(`u${v - a} v${v - a}`); tx.push([(v - a) * k, -0.32, String(v)]); }
  if (o.tx) tx.push([((b - a) * k) / 2, -0.72, o.tx]);
  m.forEach(([v, n], j) => { for (let i = 0; i < n; i++) dot.push([(v - a) * k, 0.26 + i * 0.27]); });
  return { p, sg, tx, dot, u: 52 };
}
// Ống đong: ong(giá trị đầu, bước vạch lớn, số vạch lớn, số khoảng nhỏ, mực nước)
export function ong(v0, st, n, m, muc) {
  const k = 0.9, Y = (v) => ((v - v0) / st) * k + 0.4, p = { a: [0, 0], b: [1.5, 0], c: [1.5, n * k + 0.1], d: [0, n * k + 0.1], w1: [0, Y(muc)], w2: [1.5, Y(muc)] }, sg = ['a b', 'b c', 'a d', 'w1 w2'], tx = [[-0.5, n * k + 0.05, 'cm³']];
  for (let i = 0; i <= (n - 1) * m; i++) { const y = 0.4 + (i / m) * k, L = i % m ? 0.22 : 0.45; p['u' + i] = [0, y]; p['v' + i] = [L, y]; sg.push(`u${i} v${i}`); if (i % m === 0) tx.push([-0.3, y, String(v0 + (i / m) * st)]); }
  return { p, sg, tx, fill: ['a b w2 w1'], u: 50 };
}
