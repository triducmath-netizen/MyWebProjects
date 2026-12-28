// Vẽ hình SVG cho Chương VIII Toán 6 (điểm, đường thẳng, tia, đoạn thẳng, góc, thước, thước đo góc, đồng hồ).
const f1 = (v) => Math.round(v * 10) / 10;
const BLUE = '#1565c0';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DIR = { ss: [0, -1.55], n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0], ne: [0.8, 0.8], nw: [-0.8, 0.8], se: [0.8, -0.8], sw: [-0.8, -0.8], nne: [0.55, 1.1], nnw: [-0.55, 1.1], sse: [0.55, -1.1], ssw: [-0.55, -1.1], ene: [1.1, 0.5], wnw: [-1.1, 0.5], ese: [1.1, -0.5], wsw: [-1.1, -0.5] };
const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y + 6.5)}" font-family="Times New Roman" font-size="${o.size || 20}"${o.it === false ? '' : ' font-style="italic"'} text-anchor="middle" fill="${o.fill || '#000'}">${esc(s)}</text>`;
const Ln = (a, b, w = 2, c = '#000', dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
const svg = (x0, y0, x1, y1, body) => {
  let w = x1 - x0, h = y1 - y0;
  if (w < 440) { x0 -= (440 - w) / 2; w = 440; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${body}</svg>\n`;
};

export function draw(s) {
  for (const k in EXTRA) if (s[k]) return EXTRA[k](s[k]);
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
  for (const [x, y] of s.cl || []) { const q = S([x, y + 1]); b += `<rect x="${f1(q[0])}" y="${f1(q[1])}" width="${U}" height="${U}" fill="#90c2f2"/>`; }
  if (s.g) {
    const [x0, y0, x1, y1] = s.g;
    for (let x = x0; x <= x1; x++) stroke([x, y0], [x, y1], 1, '#bcd');
    for (let y = y0; y <= y1; y++) stroke([x0, y], [x1, y], 1, '#bcd');
  }
  // ci: [[x, y, r, màu?, nét?]] hình tròn; pl: [[[x,y],...], màu?] đa giác; ls: [[x1,y1,x2,y2,'d'?|màu?]] đoạn thẳng theo tọa độ
  for (const [x, y, r, c = 'none', w = 2] of s.ci || []) { const q = S([x, y]); b += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * U)}" fill="${c}" stroke="#000" stroke-width="${w}"/>`; see(q[0] - r * U, q[1] - r * U, 4); see(q[0] + r * U, q[1] + r * U, 4); }
  for (const [P, c = 'none', w = 2] of s.pl || []) { b += `<polygon points="${P.map((q) => S(q).map(f1).join(',')).join(' ')}" fill="${c}" stroke="#000" stroke-width="${w}" stroke-linejoin="round"/>`; P.forEach((q) => see(...S(q), 4)); }
  for (const f of s.fill || []) b += `<polygon points="${f.split(' ').map((k) => S(pt(k)).map(f1).join(',')).join(' ')}" fill="#d9ecff"/>`;
  for (const l of s.ln || []) {
    const [A, B, t = '-', ea = 0.8, eb = 0.8] = l.split(' ');
    const p = ext(pt(B), pt(A), Number(ea)), q = ext(pt(A), pt(B), Number(eb));
    stroke(p, q);
    const [t1, t2] = t.includes(',') ? t.split(',') : ['-', t];
    lab(p, q, t1); lab(q, p, t2);
  }
  for (const [x1, y1, x2, y2, c] of s.ls || []) { stroke([x1, y1], [x2, y2], c && c !== 'd' ? 2.2 : 1.8, c && c !== 'd' ? c : '#000', c === 'd'); }
  // lt: [['H', x, y, cỡ]] chữ cái nét đều, khung 2 × 3; cl: ['x,y'...] ô lưới tô màu
  for (const [c, x, y, k = 0.6] of s.lt || []) {
    const L = { A: [[[0, 0], [1, 3], [2, 0]], [[0.4, 1.2], [1.6, 1.2]]], E: [[[2, 0], [0, 0], [0, 3], [2, 3]], [[0, 1.5], [1.7, 1.5]]], F: [[[0, 0], [0, 3], [2, 3]], [[0, 1.6], [1.6, 1.6]]], H: [[[0, 0], [0, 3]], [[2, 0], [2, 3]], [[0, 1.5], [2, 1.5]]], I: [[[1, 0], [1, 3]]], K: [[[0, 0], [0, 3]], [[1.9, 3], [0.35, 1.5], [1.9, 0]], [[0, 1.5], [0.4, 1.5]]], L: [[[0, 3], [0, 0], [1.8, 0]]], M: [[[0, 0], [0, 3], [1, 1.2], [2, 3], [2, 0]]], N: [[[0, 0], [0, 3], [2, 0], [2, 3]]], T: [[[0, 3], [2, 3]], [[1, 3], [1, 0]]], V: [[[0, 3], [1, 0], [2, 3]]], X: [[[0, 0], [2, 3]], [[0, 3], [2, 0]]], Y: [[[0, 3], [1, 1.5], [2, 3]], [[1, 1.5], [1, 0]]], Z: [[[0, 3], [2, 3], [0, 0], [2, 0]]] }[c];
    if (c === 'O') { const q = S([x + k, y + 1.5 * k]); b += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(1.05 * k * U)}" ry="${f1(1.5 * k * U)}" fill="none" stroke="${BLUE}" stroke-width="8"/>`; }
    else if (!L) throw new Error('chưa có chữ ' + c);
    else for (const P of L) b += `<polyline points="${P.map((q) => S([x + q[0] * k, y + q[1] * k]).map(f1).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="8" stroke-linejoin="miter" stroke-miterlimit="3"/>`;
    see(...S([x, y])); see(...S([x + 2 * k, y + 3 * k]));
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
    b += T(...m, t.replace(/_/g, ' '), { it: false, size: 18, fill: BLUE }); see(m[0] - t.length * 4.4, m[1], 8); see(m[0] + t.length * 4.4, m[1], 8); see(...m);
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
  const W = [...Array(n).keys()].map((j) => Math.max(rows[0].length > 9 ? 48 : 60, ...rows.map((r) => r[j].length * 9.2 + 22)));
  const X = [0]; W.forEach((w) => X.push(X[X.length - 1] + w));
  let b = `<rect x="0" y="0" width="${W[0]}" height="${H * rows.length}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= rows.length; i++) b += Ln([0, i * H], [X[n], i * H], 1.5);
  for (const x of X) b += Ln([x, 0], [x, rows.length * H], 1.5);
  rows.forEach((r, i) => r.forEach((t0, j) => { const t = t0.replace(/^-(?=\d)/, '−'); b += T((X[j] + X[j + 1]) / 2, i * H + H / 2, t, { it: false, size: 18, fill: t === '?' ? '#c62828' : '#000' }); }));
  return svg(-14, -14, X[n] + 14, rows.length * H + 14, b);
}

// ===== Hình cho Chương VI, VII, IX Toán 6: biểu đồ, bảng, vòng quay, tia số… =====
const TX = (x, y, s, o = {}) => T(x, y, s, { it: false, size: 17, ...o });
const TA = (x, y, s, a, size = 17) => `<text x="${f1(x)}" y="${f1(y + 6)}" font-family="Times New Roman" font-size="${size}" text-anchor="${a}" fill="#000">${esc(s)}</text>`;
const wd = (s, k = 8.6) => String(s).length * k;
const vn = (v) => String(Math.round(v * 1e6) / 1e6).replace('.', ',').replace('-', '−');
const COL = ['#4f9bd9', '#f2a541'];
// bar: {t, y, x, c:[nhãn], v:[số] | [[..],[..]], leg:[..], step, max, min, lb:0 (ẩn số), q:[chỉ số cột ghi "?"], w}
function bars({ t, y, x, c, v, leg, step, max, min = 0, lb = 1, q = [], w, brk }) {
  const two = Array.isArray(v[0]), V = two ? v : [v], n = c.length, bw = two ? 26 : 34, gw = w || Math.max(two ? 84 : 72, ...c.map((s) => Math.max(...s.split('|').map((z) => wd(z))) + 14));
  const lo = brk ?? min; max ??= lo + Math.ceil((Math.max(...V.flat()) - lo) / step) * step;
  const H = 230, k = H / (max - lo), X0 = 62, Y = (u) => (max - u) * k, base = brk ? H + 22 : Y(0), Wd = gw * n + 16;
  let b = '';
  for (let u = lo; u <= max + 1e-9; u += step) { b += Ln([X0, Y(u)], [X0 + Wd, Y(u)], 0.8, '#bbb') + TA(X0 - 9, Y(u), vn(u), 'end'); }
  if (brk) b += TA(X0 - 9, base, '0', 'end') + `<polyline points="${X0},${H} ${X0 - 6},${H + 6} ${X0 + 6},${H + 13} ${X0},${base}" fill="none" stroke="#000" stroke-width="1.8"/>`;
  V.forEach((r, j) => r.forEach((u, i) => {
    const cx = X0 + 8 + gw * (i + 0.5) + (two ? (j - 0.5) * bw : 0), id = two ? j * n + i : i;
    const y1 = Math.min(Y(u), base), h = Math.abs(base - Y(u));
    b += `<rect x="${f1(cx - bw / 2)}" y="${f1(y1)}" width="${bw}" height="${f1(h)}" fill="${COL[j]}" stroke="#333" stroke-width="1"/>`;
    const s = q.includes(id) ? '?' : lb ? vn(u) : null;
    if (s) b += TX(cx, u < 0 ? Y(u) + 11 : Y(u) - 11, s, { size: 16, fill: s === '?' ? '#c62828' : '#000' });
  }));
  b += Ln([X0, -14], [X0, brk ? H : Y(lo)], 1.8) + Ln([X0, base], [X0 + Wd + 8, base], 1.8);
  const yb = Math.max(base, Y(lo)) + 16; let ml = 1;
  c.forEach((s, i) => { const L = s.split('|'); ml = Math.max(ml, L.length); L.forEach((z, m) => { b += TX(X0 + 8 + gw * (i + 0.5), yb + m * 18 + (min < 0 ? 10 : 0), z, { size: 16 }); }); });
  let yy = yb + ml * 18 + (min < 0 ? 14 : 4);
  if (x) { b += TX(X0 + Wd / 2, yy, x, { size: 16, fill: '#555' }); yy += 22; }
  if (leg) { let xx = X0 + Wd / 2 - (wd(leg[0]) + wd(leg[1]) + 90) / 2; leg.forEach((s, j) => { b += `<rect x="${f1(xx)}" y="${f1(yy - 7)}" width="15" height="15" fill="${COL[j]}" stroke="#333"/>` + TA(xx + 21, yy, s, 'start', 16); xx += wd(s) + 60; }); yy += 20; }
  b += TA(4, -32, y || '', 'start', 16);
  const tl = (t || '').split('|'); tl.forEach((s, i) => { b += `<text x="${f1(X0 + Wd / 2 - 20)}" y="${-56 - (tl.length - 1 - i) * 21}" font-family="Times New Roman" font-size="19" font-weight="bold" text-anchor="middle">${esc(s)}</text>`; });
  const half = Math.max(...tl.map((s) => wd(s, 10))) / 2, mid = X0 + Wd / 2 - 20;
  return svg(Math.min(-14, mid - half), -62 - tl.length * 21, Math.max(X0 + Wd + 24, mid + half), yy + 2, b);
}
// Biểu tượng cho biểu đồ tranh, vẽ trong ô 26 × 26 quanh tâm
const IC = {
  xe: '<path d="M-13,5 V-1 L-8,-2 L-4,-8 H5 L9,-2 L13,-1 V5 Z" fill="#4f9bd9" stroke="#222"/><circle cx="-7" cy="6" r="3.4" fill="#222"/><circle cx="7" cy="6" r="3.4" fill="#222"/>',
  mat: '<circle r="11.5" fill="#ffd54f" stroke="#222"/><circle cx="-4" cy="-3" r="1.6"/><circle cx="4" cy="-3" r="1.6"/><path d="M-6,3 Q0,9 6,3" fill="none" stroke="#222" stroke-width="1.5"/>',
  hoa: '<g fill="#ef6c8f" stroke="#a03050" stroke-width=".7">' + [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(7 * Math.sin(a * Math.PI / 180))}" cy="${f1(-7 * Math.cos(a * Math.PI / 180))}" r="5"/>`).join('') + '</g><circle r="4" fill="#ffd54f" stroke="#a07000" stroke-width=".7"/>',
  sach: '<path d="M0,-7 Q-6,-11 -12,-8 V8 Q-6,5 0,9 Q6,5 12,8 V-8 Q6,-11 0,-7 Z" fill="#a5d6a7" stroke="#222"/><path d="M0,-7 V9" stroke="#222"/>',
  cay: '<rect x="-2" y="3" width="4" height="9" fill="#8d6e63"/><path d="M0,-12 L10,4 H-10 Z" fill="#43a047" stroke="#1b5e20"/>',
  ao: '<path d="M-5,-10 L-13,-5 L-10,1 L-7,-1 V10 H7 V-1 L10,1 L13,-5 L5,-10 Q0,-6 -5,-10 Z" fill="#90caf9" stroke="#222"/>',
  sao: '<path d="M0,-12 L3.5,-4 L12,-3.6 L5.4,1.8 L7.6,10 L0,5.4 L-7.6,10 L-5.4,1.8 L-12,-3.6 L-3.5,-4 Z" fill="#ffca28" stroke="#8d6e00"/>',
  hop: '<path d="M-7,-6 L0,-12 L7,-6 V11 H-7 Z" fill="#e3f2fd" stroke="#222"/><path d="M-7,-6 H7" stroke="#222"/><rect x="-4" y="0" width="8" height="6" fill="#4f9bd9"/>',
};
// pic: {r:[[nhãn, số biểu tượng (cho phép .5)]], ic, note:'10 học sinh', q:[hàng ghi ?]}
function picto({ r, ic, note, q = [] }) {
  const H = 38, w0 = Math.max(80, ...r.map(([s]) => wd(s, 9.4) + 24)), m = Math.max(...r.map((z) => z[1])), w1 = Math.max(170, Math.ceil(m) * 32 + 20);
  let b = `<rect x="0" y="0" width="${w0}" height="${H * r.length}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= r.length; i++) b += Ln([0, i * H], [w0 + w1, i * H], 1.3);
  for (const x of [0, w0, w0 + w1]) b += Ln([x, 0], [x, H * r.length], 1.3);
  r.forEach(([s, n], i) => {
    const y = (i + 0.5) * H; b += TX(w0 / 2, y, s, { size: 18 });
    if (q.includes(i)) { b += TX(w0 + 24, y, '?', { fill: '#c62828', size: 20 }); return; }
    for (let j = 0; j < Math.floor(n); j++) b += `<g transform="translate(${w0 + 26 + j * 32},${y})">${IC[ic]}</g>`;
    if (n % 1) b += `<clipPath id="h${i}"><rect x="-15" y="-15" width="15" height="30"/></clipPath><g transform="translate(${w0 + 26 + Math.floor(n) * 32},${y})"><g clip-path="url(#h${i})">${IC[ic]}</g></g>`;
  });
  const y = H * r.length + 28, L = 44 + 34 + wd('ứng với ' + note + ')', 8.4), x0 = (w0 + w1 - L) / 2;
  b += TA(x0, y, '(Mỗi', 'start', 18) + `<g transform="translate(${f1(x0 + 54)},${y})">${IC[ic]}</g>` + TA(x0 + 74, y, `ứng với ${note})`, 'start', 18);
  return svg(Math.min(-12, x0 - 8), -12, Math.max(w0 + w1 + 12, x0 + L + 20), y + 20, b);
}
// tly: {h:[..,..], r:[[nhãn, số]]} bảng kiểm đếm, mỗi gạch ứng với một lần
function tally({ h, r }) {
  const H = 38, w0 = Math.max(100, ...[h[0], ...r.map((z) => z[0])].map((s) => wd(s, 9.4) + 24)), w1 = Math.max(wd(h[1], 9.4) + 24, ...r.map((z) => Math.ceil(z[1] / 5) * 46 + 24));
  let b = `<rect x="0" y="0" width="${w0 + w1}" height="${H}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= r.length + 1; i++) b += Ln([0, i * H], [w0 + w1, i * H], 1.3);
  for (const x of [0, w0, w0 + w1]) b += Ln([x, 0], [x, H * (r.length + 1)], 1.3);
  b += TX(w0 / 2, H / 2, h[0], { size: 18 }) + TX(w0 + w1 / 2, H / 2, h[1], { size: 18 });
  r.forEach(([s, n], i) => {
    const y = (i + 1.5) * H; b += TX(w0 / 2, y, s, { size: 18 });
    for (let g = 0, x = w0 + 16; g < Math.ceil(n / 5); g++, x += 46) { const c = Math.min(5, n - g * 5); for (let j = 0; j < Math.min(c, 4); j++) b += Ln([x + j * 8, y + 10], [x + j * 8, y - 10], 2); if (c === 5) b += Ln([x - 5, y + 7], [x + 29, y - 7], 2); }
  });
  return svg(-12, -12, w0 + w1 + 12, H * (r.length + 1) + 12, b);
}
// spin: {s:[nhãn ô, theo chiều kim đồng hồ từ trên], w:[độ rộng], m:[màu], a:chỉ số ô mũi tên chỉ}
const PAL = ['#90caf9', '#ffcc80', '#a5d6a7', '#f48fb1', '#fff59d', '#ce93d8', '#80cbc4', '#ffab91', '#e6ee9c', '#b0bec5'];
const MAU = { 'Đỏ': '#ef9a9a', 'Xanh': '#90caf9', 'Vàng': '#fff59d', 'Tím': '#ce93d8', 'Trắng': '#fff', 'Lục': '#a5d6a7', 'Cam': '#ffcc80' };
function spinner({ s, w, a = 0 }) {
  const R = 118, W = w || s.map(() => 1), tot = W.reduce((x, y) => x + y, 0), names = [...new Set(s)]; let b = '', t = 0, mid;
  const P = (u, r) => [r * Math.sin(u * 2 * Math.PI), -r * Math.cos(u * 2 * Math.PI)];
  s.forEach((z, i) => {
    const u0 = t / tot, u1 = (t + W[i]) / tot, p = P(u0, R), q = P(u1, R), c = P((u0 + u1) / 2, R * 0.7); t += W[i];
    b += `<path d="M0,0 L${p.map(f1)} A${R},${R} 0 ${u1 - u0 > 0.5 ? 1 : 0} 1 ${q.map(f1)} Z" fill="${MAU[z] || PAL[names.indexOf(z) % 10]}" stroke="#333" stroke-width="1.3"/>` + TX(...c, z, { size: 19 });
    if (i === a) mid = (u0 + u1) / 2 - W[i] / tot * 0.18;
  });
  const e = P(mid, R * 0.52), l = P(mid + 0.035, R * 0.38), r = P(mid - 0.035, R * 0.38);
  b += Ln([0, 0], P(mid, R * 0.4), 4, '#c62828') + `<polygon points="${[e, l, r].map((z) => z.map(f1)).join(' ')}" fill="#c62828"/><circle r="7" fill="#fff" stroke="#333" stroke-width="2"/>`;
  return svg(-130, -130, 130, 130, b);
}
// nl: {a, b, n: số khoảng chia, lab:[số ghi nhãn], p:{A: giá trị}} tia số
function numline({ a, b: z, n, lab, p = {}, mv = [] }) {
  const Wd = 520, X = (v) => ((v - a) / (z - a)) * Wd; let b = Ln([-26, 0], [Wd + 30, 0], 2) + `<polygon points="${Wd + 38},0 ${Wd + 27},-5 ${Wd + 27},5"/>`;
  for (let i = 0; i <= n; i++) b += Ln([(i * Wd) / n, -7], [(i * Wd) / n, 7], 1.6);
  for (const v of lab) b += TX(X(v), 24, vn(v), { size: 19 });
  for (const [k, v] of Object.entries(p)) b += `<circle cx="${f1(X(v))}" cy="0" r="5" fill="${BLUE}"/>` + T(X(v), -24, k, { fill: BLUE });
  mv.forEach(([u, v], i) => { const y = -26 - i * 20, d = v > u ? -1 : 1, c = ['#c62828', BLUE][i % 2]; b += Ln([X(u), 0], [X(u), y], 1, '#999', 1) + Ln([X(v), 0], [X(v), y], 1, '#999', 1) + Ln([X(u), y], [X(v) + d * 6, y], 2.4, c) + `<polygon points="${f1(X(v))},${y} ${f1(X(v) + d * 11)},${y - 5} ${f1(X(v) + d * 11)},${y + 5}" fill="${c}"/>`; });
  return svg(-40, mv.length ? -40 - mv.length * 20 : -44, Wd + 50, 44, b);
}
// grid: {r, c, n} n ô tô màu đầu tiên (theo hàng)
function cells({ r, c, n }) {
  const k = c > 8 ? 22 : 40; let b = '';
  for (let i = 0; i < r * c; i++) b += `<rect x="${(i % c) * k}" y="${Math.floor(i / c) * k}" width="${k}" height="${k}" fill="${i < n ? '#90caf9' : '#fff'}" stroke="#333" stroke-width="1.2"/>`;
  return svg(-10, -10, c * k + 10, r * k + 10, b);
}
// tape: {n, k, t: chữ trên k phần tô, all: chữ dưới cả thanh}
function tape({ n, k, t, all }) {
  const w = Math.max(38, Math.min(80, 420 / n)), Wd = n * w; let b = '';
  for (let i = 0; i < n; i++) b += `<rect x="${f1(i * w)}" y="0" width="${f1(w)}" height="40" fill="${i < k ? '#90caf9' : '#fff'}" stroke="#333" stroke-width="1.4"/>`;
  const br = (x0, x1, y, d) => `<path d="M${f1(x0)},${y} v${-d * 9} H${f1(x1)} v${d * 9}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>`;
  if (t) b += br(1, k * w - 1, -5, 1) + TX((k * w) / 2, -28, t, { size: 18, fill: BLUE });
  if (all) b += br(1, Wd - 1, 45, -1) + TX(Wd / 2, 70, all, { size: 18, fill: BLUE });
  return svg(-14, t ? -46 : -10, Wd + 14, all ? 88 : 50, b);
}
// thm: {a, b, st, n: số khoảng nhỏ giữa hai số ghi, v} nhiệt kế
function thermo({ a, b: z, st, n, v }) {
  const H = 230, Y = (u) => H - ((u - a) / (z - a)) * H; let b = `<rect x="-9" y="-12" width="18" height="${H + 30}" rx="9" fill="#fff" stroke="#333" stroke-width="1.6"/><circle cx="0" cy="${H + 26}" r="16" fill="#e53935" stroke="#333" stroke-width="1.6"/><rect x="-4.5" y="${f1(Y(v))}" width="9" height="${f1(H + 20 - Y(v))}" fill="#e53935"/>`;
  const m = Math.round(((z - a) / st) * n);
  for (let i = 0; i <= m; i++) { const y = H - (i * H) / m, big = i % n === 0; b += Ln([11, y], [big ? 25 : 18, y], big ? 1.6 : 1); if (big) b += TA(31, y, vn(a + (i / n) * st), 'start'); }
  return svg(-60, -34, 90, H + 48, b + TX(20, -22, '°C'));
}
// bal: {l:[..], r:[..]} cân thăng bằng
function balance({ l, r }) {
  let b = Ln([-150, 0], [150, 0], 5, '#555') + Ln([0, 0], [0, 150], 6, '#555') + `<path d="M-50,158 H50 L36,146 H-36 Z" fill="#555"/><circle r="8" fill="#888"/>`;
  [[-150, l], [150, r]].forEach(([x, L]) => {
    b += Ln([x, 0], [x - 74, 92], 1.4) + Ln([x, 0], [x + 74, 92], 1.4) + `<path d="M${x - 84},92 H${x + 84} L${x + 66},106 H${x - 66} Z" fill="#b0bec5" stroke="#333"/>`;
    L.forEach((s, i) => { const w = Math.max(44, wd(s, 8) + 10), y = 92 - 26 * (i + 1); b += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" fill="${i ? '#ffe0b2' : '#ffab91'}" stroke="#333"/>` + TX(x, y + 13, s, { size: 16 }); });
  });
  return svg(-250, -20, 250, 168, b);
}
// dice: [3,5]
function dice(L) {
  const D = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  return svg(-50, -48, L.length * 100 - 50, 48, L.map((n, i) => `<g transform="translate(${i * 100},0)"><rect x="-36" y="-36" width="72" height="72" rx="12" fill="#fff" stroke="#333" stroke-width="2"/>${D[n].map(([x, y]) => `<circle cx="${x * 20}" cy="${y * 20}" r="7" fill="#222"/>`).join('')}</g>`).join(''));
}
// box: [['đỏ',3],['xanh',2]] hộp bi; hoặc [['1','the'],…] thẻ số
function box(L) {
  const C = { 'đỏ': '#ef5350', xanh: '#42a5f5', 'vàng': '#ffee58', 'trắng': '#fff', 'tím': '#ab47bc', 'đen': '#424242' };
  const all = L.flatMap(([c, n]) => (n === 'the' ? [[c, 1]] : Array(n).fill([c, 0]))), per = Math.min(all.length, all.length > 10 ? Math.ceil(all.length / 2) : 10), k = 48; let b = '';
  all.forEach(([c, the], i) => { const x = (i % per) * k + k / 2, y = Math.floor(i / per) * k + k / 2; b += the ? `<rect x="${x - 18}" y="${y - 20}" width="36" height="40" rx="4" fill="#fffde7" stroke="#333" stroke-width="1.5"/>` + TX(x, y, c, { size: 20 }) : `<circle cx="${x}" cy="${y}" r="18" fill="${C[c]}" stroke="#333" stroke-width="1.4"/>` + TX(x, y - 1, c, { size: 13, fill: c === 'đen' || c === 'tím' ? '#fff' : '#000' }); });
  const Wd = per * k, H = Math.ceil(all.length / per) * k;
  return svg(-20, -20, Wd + 20, H + 20, `<rect x="-10" y="-10" width="${Wd + 20}" height="${H + 20}" rx="10" fill="#f5f0e6" stroke="#8d6e63" stroke-width="2.5"/>` + b);
}
// sq: bánh vuông chia phần: các đa giác {q:[[pts], nhãn, tô]}
// ven: {n:'M', i:[phần tử trong], o:[phần tử ngoài]} tập hợp vẽ bằng vòng kín
const dotT = (x, y, t) => `<circle cx="${x}" cy="${y + 13}" r="3.4" fill="${BLUE}"/>` + TX(x, y - 3, t, { size: 19 });
function venn({ n, i, o = [] }) {
  const I = { 1: [[0, 0]], 2: [[-60, 0], [60, 0]], 3: [[-80, 0], [0, -32], [70, 14]], 4: [[-90, -8], [-10, -42], [82, -12], [-6, 34]], 5: [[-98, -6], [-34, -44], [52, -40], [96, 6], [-10, 28]], 6: [[-104, -4], [-46, -46], [38, -46], [102, -6], [-40, 28], [44, 30]], 7: [[-112, -4], [-58, -46], [22, -50], [92, -22], [-54, 32], [10, 4], [66, 34]], 8: [[-118, -4], [-66, -46], [6, -52], [76, -40], [120, 2], [-64, 34], [-4, 4], [54, 32]] }[i.length];
  let b = `<ellipse cx="0" cy="0" rx="160" ry="84" fill="#d9ecff" stroke="#1565c0" stroke-width="2"/>` + Ln([-148, -34], [-176, -58], 1.6) + T(-188, -66, n, { size: 23 });
  i.forEach((t, k) => { b += dotT(...I[k], t); });
  o.forEach((t, k) => { b += dotT(200 + 8 * (k % 2), -50 + k * 46, t); });
  return svg(-216, -100, 236, 100, b);
}
// ven2: {n:['A','B'], a:[chỉ thuộc A], c:[chung], b:[chỉ thuộc B], o:[ngoài], t:[chữ số lượng]} hai tập hợp
function venn2({ n, a, c, b: bb, o = [] }) {
  let b = `<ellipse cx="-72" cy="0" rx="140" ry="92" fill="#d9ecff" fill-opacity=".75" stroke="#1565c0" stroke-width="2"/><ellipse cx="72" cy="0" rx="140" ry="92" fill="#ffe3bf" fill-opacity=".6" stroke="#c77700" stroke-width="2"/>`;
  b += Ln([-178, -62], [-200, -84], 1.6) + T(-212, -92, n[0], { size: 23 }) + Ln([178, -62], [200, -84], 1.6) + T(212, -92, n[1], { size: 23 });
  const P = (L, x) => { const k = L.length, S = k <= 3 ? [[0, 0], [0, -44], [0, 44]].slice(0, k).map(([u, v]) => [u, k === 2 ? (v ? 24 : -26) : v]) : [[-24, -36], [24, -14], [-26, 14], [18, 40], [30, -54]].slice(0, k); L.forEach((t, j) => { b += dotT(x + S[j][0], S[j][1], t); }); };
  P(a, -138); P(c, 0); P(bb, 138); o.forEach((t, k) => { b += dotT(240, -30 + k * 46, t); });
  return svg(-236, -112, 262, 104, b);
}
// rclk: [giờ, phút] đồng hồ số La Mã
function romanClock([h, m]) {
  const R = 124, P = (g, r) => [r * Math.sin((g * Math.PI) / 180), -r * Math.cos((g * Math.PI) / 180)], L = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  let b = `<circle r="${R + 10}" fill="#8d6e63"/><circle r="${R}" fill="#fffdf5"/>`;
  for (let i = 0; i < 60; i++) b += Ln(P(i * 6, R - (i % 5 ? 6 : 12)), P(i * 6, R - 1), i % 5 ? 1 : 2.4);
  L.forEach((s, i) => { b += TX(...P(i * 30, R - 29), s, { size: 20 }); });
  b += Ln([0, 0], P(h * 30 + m / 2, 50), 7, '#222') + Ln([0, 0], P(m * 6, 78), 4, BLUE) + '<circle r="6" fill="#222"/>';
  return svg(-140, -140, 140, 140, b);
}
// dots: {r, c} các chấm xếp thành hàng
function dots({ r, c }) {
  let b = ''; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) b += `<circle cx="${j * 34}" cy="${i * 34}" r="8" fill="#43a047" stroke="#1b5e20"/>`;
  return svg(-24, -24, (c - 1) * 34 + 24, (r - 1) * 34 + 24, b);
}
// (bd)
// bd: [['24','51'],…] bàn cờ số (mọi ô như nhau)
function board(M) {
  const k = 62, h = 42, c = M[0].length; let b = '';
  M.forEach((r, i) => r.forEach((t0, j) => { const t = t0.replace(/^-(?=\d)/, '−'); b += `<rect x="${j * k}" y="${i * h}" width="${k}" height="${h}" fill="${(i + j) % 2 ? '#fff' : '#e8f3ff'}" stroke="#333" stroke-width="1.3"/>` + TX(j * k + k / 2, i * h + h / 2, t, { size: 19 }); }));
  return svg(-10, -10, c * k + 10, M.length * h + 10, b);
}
// cot: [['210','2'],['?','3'],…,['1','']] sơ đồ cột
function column(L) {
  let b = Ln([0, -4], [0, L.length * 34], 2);
  const it = (x, y, t) => (t === '?' || /^[a-z]$/.test(t) ? `<circle cx="${x}" cy="${y}" r="16" fill="#fff8e1" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="4 3"/>` : '') + (t ? TX(x, y, t, { size: 20 }) : '');
  L.forEach(([u, v], i) => { b += it(-34, i * 34 + 16, u) + it(32, i * 34 + 16, v); });
  return svg(-80, -14, 80, L.length * 34 + 12, b);
}
// cay: ['24',['2'],['12',['3'],['4',['2'],['2']]]] sơ đồ cây
function tree(N) {
  let b = '', e = '', mx = 0, my = 0, mn = 0; const w = (n) => (n.length > 1 ? n.slice(1).reduce((s, c) => s + w(c), 0) : 1);
  const go = (n, x0, y) => { const W = w(n) * 62, kids = n.slice(1); let x = x0, xs = []; for (const c of kids) { xs.push(go(c, x, y + 64)); x += w(c) * 62; } const cx = kids.length ? (xs[0] + xs[xs.length - 1]) / 2 : x0 + W / 2;
    for (const q of xs) e += Ln([cx, y], [q, y + 64], 1.8); for (let i = 1; i < xs.length; i++) b += TX((xs[i - 1] + xs[i]) / 2, y + 64, '×', { size: 18 });
    const un = n[0] === '?' || /^[a-z]$/.test(n[0]); b += `<circle cx="${f1(cx)}" cy="${y}" r="20" fill="${un ? '#fff8e1' : '#fff'}" stroke="${un ? BLUE : '#333'}" stroke-width="1.5"${un ? ' stroke-dasharray="4 3"' : ''}/>` + TX(cx, y, n[0], { size: 19 }); mx = Math.max(mx, cx); my = Math.max(my, y); return cx; };
  go(N, 0, 0); return svg(-4, -28, mx + 30, my + 28, e + b);
}
const EXTRA0 = { bd: board, cot: column, cay: tree, dots, ven: venn, ven2: venn2, rclk: romanClock, bar: bars, pic: picto, tly: tally, spin: spinner, nl: numline, grid: cells, tape, thm: thermo, bal: balance, dice, box };
const EXTRA = Object.fromEntries(Object.entries(EXTRA0).map(([k, f]) => [k, (o) => { const r = f(o); if (/NaN|undefined|Infinity/.test(r)) throw new Error('Hình lỗi NaN: ' + JSON.stringify(o)); return r; }]));
