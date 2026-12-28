// Vẽ hình SVG cho Chương VIII Toán 6 (điểm, đường thẳng, tia, đoạn thẳng, góc, thước, thước đo góc, đồng hồ).
const f1 = (v) => Math.round(v * 10) / 10;
const BLUE = '#1565c0';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DIR = { n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0], ne: [0.8, 0.8], nw: [-0.8, 0.8], se: [0.8, -0.8], sw: [-0.8, -0.8], nne: [0.55, 1.1], nnw: [-0.55, 1.1], sse: [0.55, -1.1], ssw: [-0.55, -1.1], ene: [1.1, 0.5], wnw: [-1.1, 0.5], ese: [1.1, -0.5], wsw: [-1.1, -0.5] };
const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y + 6.5)}" font-family="Times New Roman" font-size="${o.size || 20}"${o.it === false ? '' : ' font-style="italic"'} text-anchor="middle"${o.halo ? ' stroke="#fff" stroke-width="5" paint-order="stroke"' : ''} fill="${o.fill || '#000'}">${esc(s)}</text>`;
const Ln = (a, b, w = 2, c = '#000', dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
const svg = (x0, y0, x1, y1, body) => {
  let w = x1 - x0, h = y1 - y0;
  if (w < 440) { x0 -= (440 - w) / 2; w = 440; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${body}</svg>\n`;
};

export function draw(s) {
  if (s.tab) return table(s.tab, s.deu);
  if (s.quay) return spinner(s);
  if (s.so) return axis(s.so);
  if (s.quat) return pie(s.quat);
  if (s.doan) return lines(s.doan);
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
  for (const l of s.ds || []) { const [A, B] = l.split(' '); stroke(pt(A), pt(B), 1.6, '#444', true); }
  for (const l of s.an || []) {
    let [A, O, B, t = '-', r = 0.62] = l.split(' '); r = Number(r) * U; t = t.replace(/_/g, ' ');
    const o = S(pt(O)), u = (P) => { const p = S(pt(P)), L = Math.hypot(p[0] - o[0], p[1] - o[1]); return [(p[0] - o[0]) / L, (p[1] - o[1]) / L]; };
    let a = u(A), z = u(B);
    if (t === 'v') { const k = 15; b += `<polyline points="${f1(o[0] + a[0] * k)},${f1(o[1] + a[1] * k)} ${f1(o[0] + (a[0] + z[0]) * k)},${f1(o[1] + (a[1] + z[1]) * k)} ${f1(o[0] + z[0] * k)},${f1(o[1] + z[1] * k)}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`; continue; }
    const sweep = a[0] * z[1] - a[1] * z[0] > 0 ? 1 : 0;
    b += `<path d="M${f1(o[0] + a[0] * r)},${f1(o[1] + a[1] * r)} A${f1(r)},${f1(r)} 0 0 ${sweep} ${f1(o[0] + z[0] * r)},${f1(o[1] + z[1] * r)}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`;
    if (t !== '-') { let m = [a[0] + z[0], a[1] + z[1]]; const L = Math.hypot(...m) || 1; const q = [o[0] + (m[0] / L) * (r + 20), o[1] + (m[1] / L) * (r + 18)]; if (t.length > 5) q[0] += Math.sign(Math.round(m[0] * 1e6)) * (t.length - 5) * 4.2; b += T(...q, t, { it: false, size: 18, fill: BLUE }); see(...q); }
  }
  for (const l of s.dm || []) {
    const [A, B, t, off = -0.6] = l.split(' '); const a = pt(A), z = pt(B), o = Number(off);
    const L = Math.hypot(z[0] - a[0], z[1] - a[1]), n = [(-(z[1] - a[1]) / L) * o, ((z[0] - a[0]) / L) * o];
    const p = S([a[0] + n[0], a[1] + n[1]]), q = S([z[0] + n[0], z[1] + n[1]]), Lp = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / Lp, uy = (q[1] - p[1]) / Lp;
    b += Ln(p, q, 1.3, BLUE); see(...p); see(...q);
    for (const [e, d] of [[p, 1], [q, -1]]) b += `<polygon points="${f1(e[0])},${f1(e[1])} ${f1(e[0] + d * ux * 9 - uy * 4)},${f1(e[1] + d * uy * 9 + ux * 4)} ${f1(e[0] + d * ux * 9 + uy * 4)},${f1(e[1] + d * uy * 9 - ux * 4)}" fill="${BLUE}"/>`;
    const k = (Math.abs(o) + (0.32 + 0.4 * Math.abs(uy)) * 46 / U) / Math.abs(o), m = S([(a[0] + z[0]) / 2 + n[0] * k, (a[1] + z[1]) / 2 + n[1] * k]);
    b += T(...m, t.replace(/_/g, ' '), { it: false, size: 18, fill: BLUE }); see(...m); see(m[0] - t.length * 4.6, m[1], 4); see(m[0] + t.length * 4.6, m[1], 4);
  }
  for (const [k, c] of Object.entries(s.p || {})) {
    if (!c[2]) continue; // điểm phụ: không vẽ
    const q = S(c), [dx, dy] = DIR[c[2].replace('!', '')];
    if (!c[2].includes('!')) b += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4" fill="${BLUE}"/>`;
    b += T(q[0] + dx * 18, q[1] - dy * 18, k); see(q[0] + dx * 18, q[1] - dy * 18);
  }
  for (const k of (s.dt || '').split(' ').filter(Boolean)) { const q = S(pt(k)); b += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4" fill="${BLUE}"/>`; }
  for (const [x, y, t, it] of s.tx || []) { const q = S([x, y]); b += T(...q, t, { it: it ? undefined : false, size: it ? 20 : 18, halo: !s.fill }); see(q[0], q[1], 8); see(q[0] - t.length * 4.4, q[1], 8); see(q[0] + t.length * 4.4, q[1], 8); }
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
function table(rows, deu) {
  const n = rows[0].length, H = 42;
  const W = [...Array(n).keys()].map((j) => Math.max(66, ...rows.map((r) => r[j].length * 10.5 + 26)));
  const X = [0]; W.forEach((w) => X.push(X[X.length - 1] + w));
  let b = deu ? '' : `<rect x="0" y="0" width="${W[0]}" height="${H * rows.length}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= rows.length; i++) b += Ln([0, i * H], [X[n], i * H], 1.5);
  for (const x of X) b += Ln([x, 0], [x, rows.length * H], 1.5);
  rows.forEach((r, i) => r.forEach((t, j) => { b += T((X[j] + X[j + 1]) / 2, i * H + H / 2, t, { it: j === 0 && /^[a-z]$/i.test(t), fill: t === '?' ? '#c62828' : '#000' }); }));
  return svg(-14, -14, X[n] + 14, rows.length * H + 14, b);
}

// Vòng quay chia đều: { quay: ['1','2',...], mau: ['#...'] theo từng phần, kim: chỉ số phần kim đang chỉ }
function spinner({ quay, mau, kim = 0 }) {
  const R = 135, n = quay.length, D = ['#ffd6d6', '#d9ecff', '#fff1c2', '#d8f2dc', '#ead9ff', '#ffe0c2', '#d2f3f3', '#f3f3f3', '#ffd9ef', '#e4ecc4'];
  const P = (deg, r) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)], st = 360 / n; let b = '';
  quay.forEach((t, i) => { const a = P(i * st, R), z = P((i + 1) * st, R); b += `<path d="M0,0 L${a.map(f1).join(',')} A${R},${R} 0 0 1 ${z.map(f1).join(',')} Z" fill="${(mau || D)[i % (mau || D).length]}" stroke="#333" stroke-width="1.6"/>`; });
  quay.forEach((t, i) => { b += T(...P((i + 0.5) * st, R * 0.72), t, { it: false, size: 22 }); });
  const g = (kim + 0.3) * st, q = P(g, 62), l = P(g - 8, 48), r = P(g + 8, 48);
  b += Ln([0, 0], q, 3.5, '#111') + `<polygon points="${[P(g, 72), l, r].map((c) => c.map(f1).join(',')).join(' ')}" fill="#111"/><circle cx="0" cy="0" r="7" fill="#fff" stroke="#111" stroke-width="2.5"/>`;
  return svg(-150, -150, 150, 150, b);
}

// Trục số: so: { a, b, n: số phần mỗi đơn vị, lab: {giá trị: 'nhãn'} (mặc định mọi số nguyên), p: {A: giá trị}, u, goc: false nếu không ghi O }
function axis({ a, b, n = 1, d = 1, lab, p = {}, u, goc = true, cung }) {
  const U = (u || Math.min(150, 620 / ((b - a) / d))) / d, X = (v) => (v - a) * U; let q = '';
  q += Ln([X(a) - 22, 0], [X(b) + 34, 0], 2) + `<polygon points="${f1(X(b) + 44)},0 ${f1(X(b) + 32)},-5 ${f1(X(b) + 32)},5" fill="#000"/>`;
  const L = lab || Object.fromEntries(Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => [Math.round((a + i * d) * 1e6) / 1e6, String(Math.round((a + i * d) * 1e6) / 1e6).replace('-', '−').replace('.', ',')]));
  const m = Math.round(((b - a) / d) * n);
  for (let i = 0; i <= m; i++) q += Ln([X(a + (i * d) / n), i % n ? -5 : -8], [X(a + (i * d) / n), i % n ? 5 : 8], i % n ? 1.2 : 1.8);
  for (const [v, t] of Object.entries(L)) q += T(X(Number(v)), 26, t, { it: false, size: 18 });
  if (goc && a <= 0 && b >= 0) q += `<circle cx="${f1(X(0))}" cy="0" r="3.5" fill="#000"/>` + T(X(0), -22, 'O');
  for (const [k, v] of Object.entries(p)) q += `<circle cx="${f1(X(v))}" cy="0" r="5" fill="${BLUE}"/>` + T(X(v), -22, k, { fill: BLUE });
  return svg(X(a) - 40, -48, X(b) + 60, 46, q);
}

const MAU = ['#8ec5ff', '#ffd27f', '#a8dfb0', '#f5a8a8', '#cdb7f2', '#d9d9d9'];
const wrap = (t, k) => { const r = ['']; for (const w of t.split(' ')) { if ((r[r.length - 1] + ' ' + w).length > k) r.push(w); else r[r.length - 1] = (r[r.length - 1] + ' ' + w).trim(); } return r; };
const TL = (x, y, s, o = {}) => T(x, y, s, { it: false, size: 17, ...o }).replace('text-anchor="middle"', `text-anchor="${o.a || 'start'}"`);
// Biểu đồ hình quạt tròn: quat: { t: tiêu đề, p: [['Tên', 40, 'nhãn' | '' ]], chia: số hình quạt chia sẵn (nét đứt), trong: true không tô màu }
function pie({ t, p, chia, trong }) {
  const R = 105, P = (v, r) => [r * Math.sin((v / 50) * Math.PI), -r * Math.cos((v / 50) * Math.PI)]; let q = '', s = 0;
  if (trong) q += `<circle cx="0" cy="0" r="${R}" fill="#fff" stroke="#333" stroke-width="1.6"/>`;
  else p.forEach(([n, v], i) => { const a = P(s, R), z = P(s + v, R); q += `<path d="M0,0 L${a.map(f1).join(',')} A${R},${R} 0 ${v > 50 ? 1 : 0} 1 ${z.map(f1).join(',')} Z" fill="${MAU[i]}" stroke="#333" stroke-width="1.4"/>`; s += v; });
  if (chia) for (let i = 0; i < chia; i++) q += Ln([0, 0], P((i * 100) / chia, R), 1, '#666', true);
  s = 0;
  if (!trong) p.forEach(([n, v, l], i) => { const nho = v < 7, c = P(s + v / 2, nho ? R + 22 : R * 0.63); if (l !== '') q += TL(c[0], c[1], l ?? String(v).replace('.', ',') + '%', { a: 'middle', fill: l === '?' ? '#c62828' : '#000' }); s += v; });
  const H = p.length * 32; let y = -H / 2 + 16;
  p.forEach(([n], i) => { q += `<rect x="150" y="${y - 8}" width="16" height="16" fill="${trong ? '#fff' : MAU[i]}" stroke="#333"/>` + TL(176, y, n); y += 32; });
  const w = Math.max(...p.map(([n]) => n.length)) * 8.6 + 190, tt = wrap(t, 44);
  tt.forEach((l, i) => { q += TL((w - 135) / 2, -R - 50 - (tt.length - 1 - i) * 23, l, { a: 'middle', size: 18 }).replace('<text', '<text font-weight="bold"'); });
  return svg(-145, -R - 68 - tt.length * 23, w + 10, R + 34, q);
}
// Biểu đồ đoạn thẳng: doan: { t, x: [...], y: [mốc trục đứng], ox, oy, d: [['tên', [giá trị], hiện nhãn 1/0]], rong }
function lines({ t, x, y, ox, oy, d, rong }) {
  const W = rong || Math.max(430, x.length * 72), H = 230, y0 = y[0], y1 = y[y.length - 1], Y = (v) => -((v - y0) / (y1 - y0)) * H, X = (i) => ((i + 0.5) * W) / x.length, C = ['#1565c0', '#d84315', '#2e7d32']; let q = '';
  const vn = (v) => String(v).replace('.', ',').replace('-', '−');
  y.forEach((v) => { q += Ln([0, Y(v)], [W, Y(v)], 1, '#bbb') + TL(-10, Y(v), vn(v), { a: 'end', size: 16 }); });
  q += Ln([0, 0], [W + 14, 0], 2) + Ln([0, 0], [0, -H - 14], 2);
  x.forEach((n, i) => { q += Ln([X(i), 0], [X(i), 5], 1.5) + TL(X(i), 20, n, { a: 'middle', size: 16 }); });
  d.forEach(([n, v, l], k) => {
    v.forEach((a, i) => { if (i && a !== null && v[i - 1] !== null) q += Ln([X(i - 1), Y(v[i - 1])], [X(i), Y(a)], 2.4, C[k]); });
    v.forEach((a, i) => { if (a === null) return; q += k === 1 ? `<rect x="${f1(X(i) - 4.5)}" y="${f1(Y(a) - 4.5)}" width="9" height="9" fill="${C[k]}"/>` : `<circle cx="${f1(X(i))}" cy="${f1(Y(a))}" r="4.8" fill="${C[k]}"/>`; const w = d.length === 2 ? d[1 - k][1][i] : null, up = w === null || w === undefined ? l > 0 : a > w || (a === w && k === 0) || Y(a) > -30; if (l && !(a === w && k)) q += TL(X(i), Y(a) + (up ? -18 : 20), vn(a), { a: 'middle', size: 16, fill: C[k], halo: true }); });
    if (d.length > 1) { const yy = -H / 2 + (k - (d.length - 1) / 2) * 30; q += Ln([W + 24, yy], [W + 54, yy], 2.4, C[k]) + (k === 1 ? `<rect x="${W + 34.5}" y="${yy - 4.5}" width="9" height="9" fill="${C[k]}"/>` : `<circle cx="${W + 39}" cy="${yy}" r="4.8" fill="${C[k]}"/>`) + TL(W + 62, yy, n, { size: 16 }); }
  });
  q += TL(W / 2, 46, ox, { a: 'middle', size: 16 }) + `<text transform="translate(-62,${-H / 2}) rotate(-90)" font-family="Times New Roman" font-size="16" text-anchor="middle">${esc(oy)}</text>`;
  const right = W + 24 + (d.length > 1 ? 52 + Math.max(...d.map((e) => e[0].length)) * 8.4 : 0);
  q += TL(W / 2, -H - 42, t, { a: 'middle', size: 18 }).replace('<text', '<text font-weight="bold"');
  return svg(-82, -H - 64, right, 62, q);
}
