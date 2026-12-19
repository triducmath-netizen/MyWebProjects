// Vẽ hình SVG (đã thêm đường tròn ci, cung ar cho Chương IX Toán 9) (điểm, đường thẳng, tia, đoạn thẳng, góc, thước, thước đo góc, đồng hồ).
const f1 = (v) => Math.round(v * 10) / 10;
const BLUE = '#1565c0';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DIR = { n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0], ne: [0.8, 0.8], nw: [-0.8, 0.8], se: [0.8, -0.8], sw: [-0.8, -0.8], nne: [0.55, 1.1], nnw: [-0.55, 1.1], sse: [0.55, -1.1], ssw: [-0.55, -1.1], ene: [1.1, 0.5], wnw: [-1.1, 0.5], ese: [1.1, -0.5], wsw: [-1.1, -0.5] };
const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y + 6.5)}" font-family="Times New Roman" font-size="${o.size || 20}"${o.it === false ? '' : ' font-style="italic"'} text-anchor="middle" fill="${o.fill || '#000'}">${esc(s)}</text>`;
const Ln = (a, b, w = 2, c = '#000', dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
const svg = (x0, y0, x1, y1, body) => {
  let w = x1 - x0, h = y1 - y0;
  if (w < 440) { x0 -= (440 - w) / 2; w = 440; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${body}</svg>\n`;
};

export function draw(s) {
  if (s.tab) return table(s.tab);
  if (s.clk) return clock(s.clk);
  if (s.prot) return protractor(s);
  if (s.rul) return ruler(s.rul);
  const U = s.u || 46;
  const box = [1e9, 1e9, -1e9, -1e9];
  const see = (x, y, m = 14) => { box[0] = Math.min(box[0], x - m); box[1] = Math.min(box[1], y - m); box[2] = Math.max(box[2], x + m); box[3] = Math.max(box[3], y + m); };
  const S = ([x, y]) => [x * U, -y * U];
  const pt = (k) => { if (!s.p[k]) throw new Error('hình: không có điểm ' + k); return s.p[k]; };
  const ext = (a, b, e) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + ((b[0] - a[0]) * e) / L, b[1] + ((b[1] - a[1]) * e) / L]; };
  let b = '';
  const stroke = (p, q, w, c, dash) => { const a = S(p), z = S(q); see(...a); see(...z); b += Ln(a, z, w, c, dash); };
  const lab = (p, from, t) => { // nhãn đặt lệch sang bên ở cuối đường
    if (!t || t === '-') return;
    const L = Math.hypot(p[0] - from[0], p[1] - from[1]), ux = (p[0] - from[0]) / L, uy = (p[1] - from[1]) / L;
    let nx = -uy, ny = ux; if (ny < -1e-9 || (Math.abs(ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const q = S([p[0] - ux * 0.12 + nx * 0.32, p[1] - uy * 0.12 + ny * 0.32]);
    b += T(...q, t); see(...q);
  };
  if (s.g) {
    const [x0, y0, x1, y1] = s.g;
    for (let x = x0; x <= x1; x++) stroke([x, y0], [x, y1], 1, '#bcd');
    for (let y = y0; y <= y1; y++) stroke([x0, y], [x1, y], 1, '#bcd');
  }
  for (const f of s.fill || []) b += `<polygon points="${f.split(' ').map((k) => S(pt(k)).map(f1).join(',')).join(' ')}" fill="#d9ecff"/>`;
  // đường tròn: ci:[[x,y,r]] (đơn vị hình); cung tô xanh: ar:[[x,y,r,độ đầu,độ cuối,'nhãn']] (đi ngược chiều kim đồng hồ)
  for (const [x, y, r] of s.ci || []) { const c = S([x, y]); b += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * U)}" fill="none" stroke="#000" stroke-width="2"/>`; see(c[0] - r * U, c[1] - r * U, 4); see(c[0] + r * U, c[1] + r * U, 4); }
  for (const [x, y, r, d0, d1] of s.arc || []) { const P = (dg) => S([x + r * Math.cos((dg * Math.PI) / 180), y + r * Math.sin((dg * Math.PI) / 180)]); const a = P(d0), z = P(d1), big = ((d1 - d0 + 360) % 360) > 180 ? 1 : 0; b += `<path d="M${f1(a[0])},${f1(a[1])} A${f1(r * U)},${f1(r * U)} 0 ${big} 0 ${f1(z[0])},${f1(z[1])}" fill="none" stroke="#000" stroke-width="2"/>`; for (let i = 0; i <= 8; i++) see(...P(d0 + (((d1 - d0 + 360) % 360) * i) / 8), 4); }
  for (const [x, y, r, d0, d1, t] of s.ar || []) {
    const P = (dg) => S([x + r * Math.cos((dg * Math.PI) / 180), y + r * Math.sin((dg * Math.PI) / 180)]); const a = P(d0), z = P(d1), big = ((d1 - d0 + 360) % 360) > 180 ? 1 : 0;
    b += `<path d="M${f1(a[0])},${f1(a[1])} A${f1(r * U)},${f1(r * U)} 0 ${big} 0 ${f1(z[0])},${f1(z[1])}" fill="none" stroke="${BLUE}" stroke-width="4"/>`;
    if (t) { const dm = d0 + ((d1 - d0 + 360) % 360) / 2, q = S([x + (r + 0.38) * Math.cos((dm * Math.PI) / 180), y + (r + 0.38) * Math.sin((dm * Math.PI) / 180)]); b += T(...q, t, { it: false, size: 18, fill: BLUE }); see(...q); }
  }
  for (const l of s.ln || []) {
    const [A, B, t = '-', ea = 0.8, eb = 0.8] = l.split(' ');
    const p = ext(pt(B), pt(A), Number(ea)), q = ext(pt(A), pt(B), Number(eb));
    stroke(p, q);
    const [t1, t2] = t.includes(',') ? t.split(',') : ['-', t];
    lab(p, q, t1); lab(q, p, t2);
  }
  for (const l of s.ry || []) { const [O, A, t = '-', e = 0.9] = l.split(' '); const q = ext(pt(O), pt(A), Number(e)); stroke(pt(O), q); lab(q, pt(O), t); }
  for (const l of s.sg || []) {
    const [A, B, n = 0] = l.split(' '); const a = pt(A), z = pt(B); stroke(a, z);
    const m = S([(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]), sa = S(a), sz = S(z), L = Math.hypot(sz[0] - sa[0], sz[1] - sa[1]), ux = (sz[0] - sa[0]) / L, uy = (sz[1] - sa[1]) / L;
    for (let i = 0; i < Number(n); i++) { const o = (i - (Number(n) - 1) / 2) * 6; b += Ln([m[0] + ux * o - uy * 8, m[1] + uy * o + ux * 8], [m[0] + ux * o + uy * 8, m[1] + uy * o - ux * 8], 1.8); }
  }
  for (const l of s.an || []) {
    let [A, O, B, t = '-', r = 0.62] = l.split(' '); r = Number(r) * U; t = t.replace(/_/g, ' ');
    const o = S(pt(O)), u = (P) => { const p = S(pt(P)), L = Math.hypot(p[0] - o[0], p[1] - o[1]); return [(p[0] - o[0]) / L, (p[1] - o[1]) / L]; };
    let a = u(A), z = u(B);
    if (t === 'v') { const k = 15; b += `<polyline points="${f1(o[0] + a[0] * k)},${f1(o[1] + a[1] * k)} ${f1(o[0] + (a[0] + z[0]) * k)},${f1(o[1] + (a[1] + z[1]) * k)} ${f1(o[0] + z[0] * k)},${f1(o[1] + z[1] * k)}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`; continue; }
    const sweep = a[0] * z[1] - a[1] * z[0] > 0 ? 1 : 0;
    b += `<path d="M${f1(o[0] + a[0] * r)},${f1(o[1] + a[1] * r)} A${f1(r)},${f1(r)} 0 0 ${sweep} ${f1(o[0] + z[0] * r)},${f1(o[1] + z[1] * r)}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`;
    if (t !== '-') { let m = [a[0] + z[0], a[1] + z[1]]; const L = Math.hypot(...m) || 1; const q = [o[0] + (m[0] / L) * (r + 20), o[1] + (m[1] / L) * (r + 18)]; b += T(...q, t, { it: false, size: 18, fill: BLUE }); see(...q); }
  }
  for (const l of s.dm || []) {
    const [A, B, t, off = -0.6] = l.split(' '); const a = pt(A), z = pt(B), o = Number(off);
    const L = Math.hypot(z[0] - a[0], z[1] - a[1]), n = [(-(z[1] - a[1]) / L) * o, ((z[0] - a[0]) / L) * o];
    const p = S([a[0] + n[0], a[1] + n[1]]), q = S([z[0] + n[0], z[1] + n[1]]), Lp = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / Lp, uy = (q[1] - p[1]) / Lp;
    b += Ln(p, q, 1.3, BLUE); see(...p); see(...q);
    for (const [e, d] of [[p, 1], [q, -1]]) b += `<polygon points="${f1(e[0])},${f1(e[1])} ${f1(e[0] + d * ux * 9 - uy * 4)},${f1(e[1] + d * uy * 9 + ux * 4)} ${f1(e[0] + d * ux * 9 + uy * 4)},${f1(e[1] + d * uy * 9 - ux * 4)}" fill="${BLUE}"/>`;
    const k = (Math.abs(o) + (0.32 + 0.4 * Math.abs(uy)) * 46 / U) / Math.abs(o), m = S([(a[0] + z[0]) / 2 + n[0] * k, (a[1] + z[1]) / 2 + n[1] * k]);
    b += T(...m, t.replace(/_/g, ' '), { it: false, size: 18, fill: BLUE }); see(...m);
  }
  for (const [k, c] of Object.entries(s.p || {})) {
    if (!c[2]) continue; // điểm phụ: không vẽ
    const q = S(c), [dx, dy] = DIR[c[2].replace('!', '')];
    if (!c[2].includes('!')) b += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4" fill="${BLUE}"/>`;
    b += T(q[0] + dx * 18, q[1] - dy * 18, k); see(q[0] + dx * 18, q[1] - dy * 18);
  }
  for (const k of (s.dt || '').split(' ').filter(Boolean)) { const q = S(pt(k)); b += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4" fill="${BLUE}"/>`; }
  for (const [x, y, t] of s.tx || []) { const q = S([x, y]); b += T(...q, t, { it: false, size: 18 }); see(q[0], q[1], 8); see(q[0] - t.length * 4.4, q[1], 8); see(q[0] + t.length * 4.4, q[1], 8); }
  return svg(box[0] - 8, box[1] - 8, box[2] + 8, box[3] + 8, b);
}

// Đồng hồ: [giờ, phút]
function clock([h, m]) {
  const R = 120; let b = `<circle cx="0" cy="0" r="${R + 10}" fill="#2f8f83"/><circle cx="0" cy="0" r="${R}" fill="#fff"/>`;
  const P = (deg, r) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
  for (let i = 0; i < 60; i++) b += Ln(P(i * 6, R - (i % 5 ? 6 : 12)), P(i * 6, R - 1), i % 5 ? 1 : 2.4);
  for (let i = 1; i <= 12; i++) { const q = P(i * 30, R - 26); b += T(...q, i, { it: false, size: 21 }); }
  b += Ln([0, 0], P(h * 30 + m / 2, 52), 7, '#222') + Ln([0, 0], P(m * 6, 76), 4, BLUE) + `<circle cx="0" cy="0" r="6" fill="#222"/>`;
  return svg(-140, -140, 140, 140, b);
}

// Thước đo góc: prot: [[độ tính từ bên phải, nhãn], ...]
function protractor(s) {
  const R = 190, r = 135; const P = (deg, k) => [k * Math.cos((deg * Math.PI) / 180), -k * Math.sin((deg * Math.PI) / 180)];
  let b = `<path d="M${-R},0 A${R},${R} 0 0 1 ${R},0 L${R},12 L${-R},12 Z" fill="#fdf6e3" stroke="#444" stroke-width="1.4"/><path d="M${-r + 22},0 A${r - 22},${r - 22} 0 0 1 ${r - 22},0 Z" fill="#fff" stroke="#444" stroke-width="1"/>`;
  for (let i = 0; i <= 180; i++) b += Ln(P(i, R - (i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6)), P(i, R), i % 10 ? 0.7 : 1.3, '#333');
  const rot = (deg, k, t) => { const q = P(deg, k), a = 90 - deg; return `<text transform="translate(${f1(q[0])},${f1(q[1])}) rotate(${a})" font-family="Arial" font-size="11.5" text-anchor="middle" dominant-baseline="central" y="4" stroke="#fdf6e3" stroke-width="4" paint-order="stroke" fill="#000">${t}</text>`; };
  for (const [deg] of s.prot) b += Ln([0, 0], P(deg, 232), 2.4, BLUE);
  for (let i = 0; i <= 180; i += 10) { b += rot(i, R - 24, 180 - i); b += rot(i, R - 44, i); }
  for (const [deg, t] of s.prot) { const q = P(deg, 232), n = deg <= 90 ? [q[0] + 12, q[1] - 10] : [q[0] - 12, q[1] - 10]; b += T(...n, t); }
  b += `<circle cx="0" cy="0" r="4" fill="${BLUE}"/>` + T(0, 26, s.o || 'O');
  return svg(-262, -262, 262, 46, b);
}

// Thước thẳng: { a, z: vạch đầu, vạch cuối; p: {A: vạch, ...} }
function ruler({ a = 0, z, p }) {
  const U = Math.min(52, 560 / (z - a)); const X = (v) => (v - a) * U;
  let b = `<rect x="-16" y="26" width="${f1(X(z) + 32)}" height="62" rx="4" fill="#f6dfb5" stroke="#b58b45"/>`;
  for (let i = 0; i <= (z - a) * 10; i++) { const x = (i * U) / 10; b += Ln([x, 26], [x, 26 + (i % 10 === 0 ? 20 : i % 5 === 0 ? 14 : 8)], i % 10 ? 0.8 : 1.5, '#333'); }
  for (let v = a; v <= z; v++) b += T(X(v), 60, v, { it: false, size: 17 });
  b += T(X(a) + U / 2, 76, 'cm', { it: false, size: 14 });
  const vs = Object.values(p); b += Ln([X(Math.min(...vs)), 12], [X(Math.max(...vs)), 12], 2.6, BLUE);
  for (const [k, v] of Object.entries(p)) b += Ln([X(v), 12], [X(v), 26], 1, BLUE, true) + `<circle cx="${f1(X(v))}" cy="12" r="4.5" fill="${BLUE}"/>` + T(X(v), -10, k);
  return svg(-30, -32, X(z) + 30, 100, b);
}

// Bảng giá trị: tab: [['x','2','4'],['y','−6','?']] (cột đầu là tên đại lượng)
function table(rows) {
  const n = rows[0].length, H = 42;
  const W = [...Array(n).keys()].map((j) => Math.max(66, ...rows.map((r) => r[j].length * 10.5 + 26)));
  const X = [0]; W.forEach((w) => X.push(X[X.length - 1] + w));
  let b = `<rect x="0" y="0" width="${W[0]}" height="${H * rows.length}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= rows.length; i++) b += Ln([0, i * H], [X[n], i * H], 1.5);
  for (const x of X) b += Ln([x, 0], [x, rows.length * H], 1.5);
  rows.forEach((r, i) => r.forEach((t, j) => { b += T((X[j] + X[j + 1]) / 2, i * H + H / 2, t, { it: j === 0 && t.length === 1, fill: t === '?' ? '#c62828' : '#000' }); }));
  return svg(-14, -14, X[n] + 14, rows.length * H + 14, b);
}
