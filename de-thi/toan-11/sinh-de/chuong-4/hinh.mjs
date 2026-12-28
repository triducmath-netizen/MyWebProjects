// Vẽ hình SVG cho Chương VI–VII Toán 10: hệ trục Oxy, đồ thị hàm số, đường thẳng, đường tròn, conic,
// bảng biến thiên, bảng xét dấu, và hình học phẳng (điểm, đoạn thẳng, góc, kích thước).
const f1 = (v) => Math.round(v * 10) / 10;
const BLUE = '#1565c0', RED = '#c62828';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DIR = { n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0], ne: [0.8, 0.8], nw: [-0.8, 0.8], se: [0.8, -0.8], sw: [-0.8, -0.8], nne: [0.55, 1.1], nnw: [-0.55, 1.1], sse: [0.55, -1.1], ssw: [-0.55, -1.1], ene: [1.1, 0.5], wnw: [-1.1, 0.5], ese: [1.1, -0.5], wsw: [-1.1, -0.5] };
// Nhãn: phần sau "_" viết chỉ số dưới (A_1), "'" giữ nguyên
const T = (x, y, s, o = {}) => {
  s = String(s); const m = s.match(/^([^_]+)_(.+)$/);
  const body = m ? `${esc(m[1])}<tspan font-size="${Math.round((o.size || 20) * 0.7)}" dy="5">${esc(m[2])}</tspan>` : esc(s);
  return `<text x="${f1(x)}" y="${f1(y + 6.5)}" font-family="Times New Roman" font-size="${o.size || 20}"${o.it === false ? '' : ' font-style="italic"'}${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'middle'}"${o.halo ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : ''} fill="${o.fill || '#000'}">${body}</text>`;
};
const Ln = (a, b, w = 2, c = '#000', dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
const arrowHead = (p, ux, uy, c = '#000', k = 11) => `<polygon points="${f1(p[0])},${f1(p[1])} ${f1(p[0] - ux * k - uy * k * 0.42)},${f1(p[1] - uy * k + ux * k * 0.42)} ${f1(p[0] - ux * k + uy * k * 0.42)},${f1(p[1] - uy * k - ux * k * 0.42)}" fill="${c}"/>`;
const svg = (x0, y0, x1, y1, body) => {
  let w = x1 - x0, h = y1 - y0;
  if (w < 360) { x0 -= (360 - w) / 2; w = 360; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${body}</svg>\n`;
};

// ---- khuôn hình không gian: m:['sa4',a,b,h] …; thêm p3, sg, ds, an… của riêng câu ----
// sa4: S.ABCD, SA ⊥ đáy, AB=a, AD=b, SA=h · sa3: S.ABC, SA=h, m:['sa3',[bx,by],c,h] (A gốc, C(0,c), B(bx,by))
// deu4: đáy vuông cạnh a, tâm O, SO=h (tuỳ chọn 4: có đường chéo) · deu3: đáy tam giác đều cạnh a, SO=h
// hop: ABCD.A'B'C'D' (ABCD ở trên) cạnh a (AB), b (AD), cao h, xiên [dx,dy] · lt3: ABC.A'B'C', m:['lt3',[bx,by],c,h,[dx,dy]]
// tu: tứ diện ABCD, A đỉnh, m:['tu',A,B,C,D] · hop0/lt30: đáy ABCD/ABC ở dưới
const KH = {
  sa4: ([a, b, h]) => ({ p3: { A: [0, 0, 0, 'nw!'], B: [a, 0, 0, 'w!'], C: [a, b, 0, 'se!'], D: [0, b, 0, 'e!'], S: [0, 0, h, 'n!'] }, sg: ['S B', 'S C', 'S D', 'B C', 'C D'], ds: ['S A', 'A B', 'A D'] }),
  sa3: ([b, c, h]) => ({ p3: { A: [0, 0, 0, 'w!'], B: [b[0], b[1], 0, 's!'], C: [0, c, 0, 'e!'], S: [0, 0, h, 'n!'] }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['A C'] }),
  deu4: ([a, h, x = 1]) => ({ p3: { A: [a, 0, 0, 'w!'], B: [a, a, 0, 'se!'], C: [0, a, 0, 'e!'], D: [0, 0, 0, x ? 'nw!' : 'se!'], S: [a / 2, a / 2, h, 'n!'], ...(x ? { O: [a / 2, a / 2, 0, 's!'] } : {}) }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['S D', 'A D', 'D C', ...(x ? ['A C', 'B D', 'S O'] : [])] }),
  deu3: ([a, h]) => { const k = (a * Math.sqrt(3)) / 2; return { p3: { A: [0, 0, 0, 'w!'], B: [k, a / 2, 0, 's!'], C: [0, a, 0, 'e!'], S: [k / 3, a / 2, h, 'n!'], O: [k / 3, a / 2, 0, 'e!'] }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['A C', 'S O'] }; },
  hop: ([a, b, h, [dx, dy] = [0, 0]]) => ({ p3: { "A'": [a, 0, 0, 'sw!'], "B'": [0, 0, 0, 'nw!'], "C'": [0, b, 0, 'e!'], "D'": [a, b, 0, 'se!'], A: [a + dx, dy, h, 'w!'], B: [dx, dy, h, 'nw!'], C: [dx, b + dy, h, 'ne!'], D: [a + dx, b + dy, h, 'e!'] }, sg: ['A B', 'B C', 'C D', 'D A', "A A'", "C C'", "D D'", "A' D'", "D' C'"], ds: ["A' B'", "B' C'", "B B'"] }),
  hop0: ([a, b, h, [dx, dy] = [0, 0]]) => ({ p3: { B: [a, 0, 0, 'sw!'], A: [0, 0, 0, 'nw!'], D: [0, b, 0, 'e!'], C: [a, b, 0, 'se!'], "B'": [a + dx, dy, h, 'w!'], "A'": [dx, dy, h, 'nw!'], "D'": [dx, b + dy, h, 'ne!'], "C'": [a + dx, b + dy, h, 'e!'] }, sg: ["A' B'", "B' C'", "C' D'", "D' A'", "B B'", "C C'", "D D'", 'B C', 'C D'], ds: ['A B', 'A D', "A A'"] }),
  lt3: ([b, c, h, [dx, dy] = [0, 0]]) => ({ p3: { "A'": [0, 0, 0, 'w!'], "B'": [b[0], b[1], 0, 's!'], "C'": [0, c, 0, 'e!'], A: [dx, dy, h, 'w!'], B: [b[0] + dx, b[1] + dy, h, 'n!'], C: [dx, c + dy, h, 'e!'] }, sg: ['A B', 'B C', 'A C', "A A'", "B B'", "C C'", "A' B'", "B' C'"], ds: ["A' C'"] }),
  lt30: ([b, c, h, [dx, dy] = [0, 0]]) => ({ p3: { A: [0, 0, 0, 'w!'], B: [b[0], b[1], 0, 's!'], C: [0, c, 0, 'e!'], "A'": [dx, dy, h, 'w!'], "B'": [b[0] + dx, b[1] + dy, h, 'n!'], "C'": [dx, c + dy, h, 'e!'] }, sg: ["A' B'", "B' C'", "A' C'", "A A'", "B B'", "C C'", 'A B', 'B C'], ds: ['A C'] }),
  // cut4: chóp cụt tứ giác đều ABCD.A'B'C'D', đáy dưới cạnh a, đáy trên cạnh c, cao h
  cut4: ([a, c, h]) => { const d = (a - c) / 2; return { p3: { A: [a, 0, 0, 'w!'], B: [a, a, 0, 'se!'], C: [0, a, 0, 'e!'], D: [0, 0, 0, 'se!'], "A'": [a - d, d, h, 'w!'], "B'": [a - d, a - d, h, 'se!'], "C'": [d, a - d, h, 'e!'], "D'": [d, d, h, 'n!'] }, sg: ["A' B'", "B' C'", "C' D'", "D' A'", "A A'", "B B'", "C C'", 'A B', 'B C'], ds: ['A D', 'D C', "D D'"] }; },
  // khuôn Chương IV (nhìn cùng một góc 0,55 – 0,3): bh/ht/tg = S.ABCD đáy bình hành / thang AB∥CD, AB=2CD / tứ giác AB∩CD; td = tứ diện ABCD; sabc = S.ABC
  bh: () => ({ p3: { A: [4, 0, 0, 'w!'], B: [4, 4.4, 0, 'se!'], C: [0, 4.4, 0, 'e!'], D: [0, 0, 0, 'nw!'], S: [2, 2.2, 4.2, 'n!'] }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['S D', 'A D', 'D C'] }),
  ht: ([k = 2] = []) => ({ p3: { A: [4, 0, 0, 'w!'], B: [4, 5, 0, 'se!'], C: [0, 1 + 5 / k, 0, 'e!'], D: [0, 1, 0, 'nw!'], S: [2, 2.3, 4.2, 'n!'] }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['S D', 'A D', 'D C'] }),
  tg: () => ({ p3: { A: [0, -2.8, 0, 'w!'], B: [0, 0.8, -1.2, 'sw!'], C: [0, 1.9, -0.7, 'ne!'], D: [0, -0.9, 1, 'nw!'], S: [0, 0.2, 3.8, 'n!'], E: [0, 5.0657, -2.6219] }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['S D', 'A D', 'D C'] }),
  td: () => ({ p3: { A: [1.5, 1.1, 4.1, 'n!'], B: [0, -2.6, 0, 'w!'], C: [4.8, 2.5, 0, 's!'], D: [0, 2.9, 0, 'e!'] }, sg: ['A B', 'A C', 'A D', 'B C', 'C D'], ds: ['B D'] }),
  sabc: () => ({ p3: { S: [1.5, 1.1, 4.1, 'n!'], A: [0, -2.6, 0, 'w!'], B: [4.8, 2.5, 0, 's!'], C: [0, 2.9, 0, 'e!'] }, sg: ['S A', 'S B', 'S C', 'A B', 'B C'], ds: ['A C'] }),
  tu0: () => ({ p3: {}, sg: [], ds: [] }),
  tu: ([A, B, C, D]) => ({ p3: { A: [...A, 'n!'], B: [...B, 'w!'], C: [...C, 's!'], D: [...D, 'e!'] }, sg: ['A B', 'A C', 'A D', 'B C', 'C D'], ds: ['B D'] }),
};
function khuon(s) {
  const k = s.m ? KH[s.m[0]](s.m.slice(1)) : { p3: {}, sg: [], ds: [] };
  const p3 = { ...k.p3 };
  for (const [n, v] of Object.entries(s.p3 || {})) { // ['S','C',0.5,'e'] = điểm chia đoạn SC theo tỉ số t; 'se' = chỉ đổi hướng nhãn
    if (typeof v === 'string') p3[n] = [...p3[n].slice(0, 3), v];
    else if (typeof v[0] === 'string') { const [a, b, t, d] = v; p3[n] = [...[0, 1, 2].map((i) => p3[a][i] + t * (p3[b][i] - p3[a][i])), d]; }
    else p3[n] = v;
  }
  const bo = s.bo || [];
  const kq = { deu4: [0.55, 0.3], tu: [0.2, 0.4], bh: [0.55, 0.3], ht: [0.55, 0.3], tg: [0.55, 0.3], td: [0.55, 0.3], sabc: [0.55, 0.3] }[s.m?.[0]];
  return { ...(kq ? { kx: kq[0], ky: kq[1] } : {}), ...s, p3, sg: [...k.sg.filter((x) => !bo.includes(x)), ...(s.sg || [])], ds: [...k.ds.filter((x) => !bo.includes(x)), ...(s.ds || [])] };
}

export function draw(s) {
  if (s.m) s = khuon(s);
  // 3D: p3:{A:[x,y,z,'nhãn']} chiếu xiên (trục x hướng xuống trái)
  const KX = s.kx ?? 0.5, KY = s.ky ?? 0.45;
  const pr = (v) => [v[1] - KX * v[0], v[2] - KY * v[0]];
  if (s.p3) { s.p = s.p || {}; for (const [n, v] of Object.entries(s.p3)) s.p[n] = [...pr(v), v[3]]; }
  if (s.tab) return bang(s.tab);
  if (s.bbt) return table(s.bbt, 'bbt');
  if (s.bxd) return table(s.bxd, 'bxd');
  const U = s.u || 40;
  const box = [1e9, 1e9, -1e9, -1e9];
  const see = (x, y, m = 12) => { box[0] = Math.min(box[0], x - m); box[1] = Math.min(box[1], y - m); box[2] = Math.max(box[2], x + m); box[3] = Math.max(box[3], y + m); };
  const S = ([x, y]) => [x * U, -y * U];
  const P = s.p || {};
  const pt = (k) => { if (Array.isArray(k)) return k; if (!P[k]) throw new Error('hình: không có điểm ' + k); return P[k]; };
  const ext = (a, b, e) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + ((b[0] - a[0]) * e) / L, b[1] + ((b[1] - a[1]) * e) / L]; };
  let b = '', late = '';
  const stroke = (p, q, w, c, dash) => { const a = S(p), z = S(q); see(...a, 4); see(...z, 4); b += Ln(a, z, w, c, dash); };
  const W = s.ax || [-1e3, 1e3, -1e3, 1e3]; // khung cắt cho đồ thị
  const path = (pts, c = BLUE, w = 2.2, dash) => { // pts: mảng [x,y]; cắt theo khung W
    let d = '', on = false;
    for (const p of pts) {
      const inside = p && isFinite(p[1]) && p[0] >= W[0] - 1e-9 && p[0] <= W[1] + 1e-9 && p[1] >= W[2] - 1e-9 && p[1] <= W[3] + 1e-9;
      if (!inside) { on = false; continue; }
      const q = S(p); d += `${on ? 'L' : 'M'}${f1(q[0])},${f1(q[1])}`; on = true; see(...q, 2);
    }
    if (d) b += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
  };
  const lab = (p, from, t) => {
    if (!t || t === '-') return;
    const L = Math.hypot(p[0] - from[0], p[1] - from[1]), ux = (p[0] - from[0]) / L, uy = (p[1] - from[1]) / L;
    let nx = -uy, ny = ux; if (ny < -1e-9 || (Math.abs(ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const q = S([p[0] - ux * 0.12 + (nx * 0.34 * 40) / U, p[1] - uy * 0.12 + (ny * 0.34 * 40) / U]);
    b += T(...q, t); see(...q);
  };
  // lưới
  if (s.g) {
    const [x0, y0, x1, y1] = s.g;
    for (let x = x0; x <= x1; x++) stroke([x, y0], [x, y1], 1, '#cfdbe6');
    for (let y = y0; y <= y1; y++) stroke([x0, y], [x1, y], 1, '#cfdbe6');
  }
  for (const f of s.fill || []) if (typeof f !== 'string') f.forEach((k) => see(...S(k), 2));
  for (const f of s.fill || []) b += `<polygon points="${(typeof f === 'string' ? f.split(' ').map(pt) : f).map((k) => S(k).map(f1).join(',')).join(' ')}" fill="#d9ecff"/>`;
  // vùng tô dưới/giữa đồ thị: {f:'x=>…', a, b, g:'x=>0'}
  for (const r of s.area || []) {
    const f = eval(r.f), g = eval(r.g || 'x=>0'), N = 200, up = [], dn = [];
    for (let i = 0; i <= N; i++) { const x = r.a + ((r.b - r.a) * i) / N; up.push(S([x, f(x)])); dn.unshift(S([x, g(x)])); }
    b += `<polygon points="${[...up, ...dn].map((q) => q.map(f1).join(',')).join(' ')}" fill="${r.c || '#d9ecff'}"/>`;
  }
  // hệ trục
  if (s.ax) {
    const [x0, x1, y0, y1] = s.ax, c = '#000';
    const A = S([x0, 0]), B = S([x1, 0]), C = S([0, y0]), D = S([0, y1]);
    b += Ln(A, B, 1.4, c) + arrowHead(B, 1, 0, c) + Ln(C, D, 1.4, c) + arrowHead(D, 0, -1, c);
    see(...A); see(...B); see(...C); see(...D);
    b += T(B[0] - 6, B[1] + 20, s.xn || 'x') + T(D[0] + 14, D[1] + 6, s.yn || 'y');
    if (s.O !== false) { const o = { ne: [12, -16], nw: [-13, -16], se: [12, 15] }[s.O] || [-13, 15]; late += T(...o, 'O', { halo: 1 }); }
    const tick = (v, isX) => {
      const [val, txt, side] = Array.isArray(v) ? v : [v, String(v).replace('-', '−').replace('.', ',')];
      const q = isX ? S([val, 0]) : S([0, val]);
      b += isX ? Ln([q[0], q[1] - 4], [q[0], q[1] + 4], 1.3) : Ln([q[0] - 4, q[1]], [q[0] + 4, q[1]], 1.3);
      if (txt !== '') {
        const it = /[a-z]/i.test(txt);
        late += isX ? T(q[0] + (typeof side === 'number' ? side : val < 0 ? -4 : 0), q[1] + (s.xb ? -14 : 17), txt, { it, size: 16, halo: 1 }) : (side === 'r' ? T(q[0] + 8, q[1] - 9, txt, { it, size: 16, anchor: 'start', halo: 1 }) : T(q[0] - 8, q[1], txt, { it, size: 16, anchor: 'end', halo: 1 }));
      }
    };
    for (const v of s.xt || []) tick(v, true);
    for (const v of s.yt || []) tick(v, false);
  }
  // hệ trục Oxyz: ax3:[xm, ym, zm]
  if (s.ax3) {
    const [xm, ym, zm] = s.ax3, o = S([0, 0]);
    for (const [v, t, dx, dy] of [[[xm, 0, 0], 'x', -4, 20], [[0, ym, 0], 'y', 4, 20], [[0, 0, zm], 'z', 16, 6]]) {
      const q = S(pr(v)), L = Math.hypot(q[0] - o[0], q[1] - o[1]);
      b += Ln(o, q, 1.4) + arrowHead(q, (q[0] - o[0]) / L, (q[1] - o[1]) / L); see(...q);
      late += T(q[0] + dx, q[1] + dy, t);
    }
    if (s.O !== false) late += T(-14, 14, 'O', { halo: 1 });
  }
  // mặt cầu sp:[[x,y,z,r]] (toạ độ 3D của tâm, bán kính theo đơn vị hình): đường viền + xích đạo (nửa sau nét đứt)
  for (const [x, y, z, r, noEq] of s.sp || []) {
    const c = pr([x, y, z]), fr = [], bk = [], all = [];
    for (let i = 0; i <= 720; i++) { const t = (i * Math.PI) / 360; all.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); }
    path(all, BLUE, 2.2);
    for (let i = 0; i <= 360; i++) { const t = (i * Math.PI) / 360; fr.push([c[0] + r * Math.cos(t), c[1] - 0.3 * r * Math.sin(t)]); bk.push([c[0] + r * Math.cos(t), c[1] + 0.3 * r * Math.sin(t)]); }
    if (!noEq) { path(fr, BLUE, 1.4); path(bk, BLUE, 1.2, true); }
  }
  // nhánh cây xác suất tr:['O A 0,4'] — đoạn O→A, nhãn xác suất ở giữa, lệch ra ngoài
  for (const l of s.tr || []) {
    const [A, B, t = ''] = l.split(' '); const a = pt(A), z = pt(B); stroke(a, z, 1.8, '#333');
    if (t) { const m = S([(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]), sd = z[0] < a[0] ? -1 : 1; late += T(m[0] + sd * 14, m[1] - 4, t.replace(/_/g, ' '), { it: false, size: 17, anchor: sd < 0 ? 'end' : 'start', fill: RED, halo: 1 }); see(m[0] + sd * 60, m[1]); }
  }
  // đồ thị hàm số: 'biểu thức theo x' hoặc {f, a, b, c, dash}
  for (const it of s.fn || []) {
    const o = typeof it === 'string' ? { f: it } : it;
    const f = eval('x=>' + o.f), a = o.a ?? W[0], z = o.b ?? W[1], N = 600, pts = [];
    for (let i = 0; i <= N; i++) { const x = a + ((z - a) * i) / N; pts.push([x, f(x)]); }
    path(pts, o.c || BLUE, o.w || 2.2, o.dash);
  }
  // đường cong tham số: {x:'t=>…', y:'t=>…', a, b} — dùng cho conic
  for (const o of s.cv || []) {
    const fx = eval('t=>' + o.x), fy = eval('t=>' + o.y), N = 600, pts = [];
    for (let i = 0; i <= N; i++) { const t = o.a + ((o.b - o.a) * i) / N; pts.push([fx(t), fy(t)]); }
    path(pts, o.c || BLUE, o.w || 2.2, o.dash);
  }
  // đường tròn [x, y, r]
  for (const [x, y, r, c] of s.ci || []) { const pts = []; for (let i = 0; i <= 720; i++) { const t = (i * Math.PI) / 360; pts.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } path(pts, c || BLUE); }
  // elip a, b tâm O; hypebol a, b; parabol y^2 = 2px
  for (const [a, bb] of s.el || []) { const pts = []; for (let i = 0; i <= 720; i++) { const t = (i * Math.PI) / 360; pts.push([a * Math.cos(t), bb * Math.sin(t)]); } path(pts); }
  for (const [a, bb] of s.hy || []) for (const sg of [1, -1]) { const pts = []; for (let i = -300; i <= 300; i++) { const t = i / 100; pts.push([sg * a * Math.cosh(t), bb * Math.sinh(t)]); } path(pts); }
  for (const p of s.pa || []) { const pts = []; for (let i = -300; i <= 300; i++) { const y = i / 30; pts.push([(y * y) / (2 * p), y]); } path(pts); }
  // đường thẳng ax + by + c = 0 cắt theo khung: 'a b c nhãn'
  for (const l of s.lw || []) {
    const [a, bb, c, t = '-', col] = l.split(' '); const A = +a, B = +bb, C = +c; const pts = [];
    if (Math.abs(B) > 1e-12) { for (let i = 0; i <= 400; i++) { const x = W[0] + ((W[1] - W[0]) * i) / 400; pts.push([x, (-C - A * x) / B]); } }
    else { for (let i = 0; i <= 400; i++) { const y = W[2] + ((W[3] - W[2]) * i) / 400; pts.push([-C / A, y]); } }
    const ins = pts.filter((p) => p[1] >= W[2] && p[1] <= W[3]);
    path(pts, col || '#000', 1.8);
    if (t !== '-' && ins.length) { const top = ins[ins.length - 1][1] >= ins[0][1]; const e = top ? ins[ins.length - 1] : ins[0], f = top ? ins[Math.max(0, ins.length - 12)] : ins[Math.min(ins.length - 1, 11)]; lab(e, f, t); }
  }
  for (const l of s.ln || []) {
    const [A, B, t = '-', ea = 0.8, eb = 0.8] = l.split(' ');
    const p = ext(pt(B), pt(A), Number(ea)), q = ext(pt(A), pt(B), Number(eb));
    stroke(p, q);
    const [t1, t2] = t.includes(',') ? t.split(',') : ['-', t];
    lab(p, q, t1); lab(q, p, t2);
  }
  for (const l of s.ds || []) { const [A, B] = l.split(' '); stroke(pt(A), pt(B), 1.5, '#333', true); }
  for (const l of s.sg || []) {
    const [A, B, n = 0, col] = l.split(' '); const a = pt(A), z = pt(B); stroke(a, z, 2, col || '#000');
    const m = S([(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]), sa = S(a), sz = S(z), L = Math.hypot(sz[0] - sa[0], sz[1] - sa[1]), ux = (sz[0] - sa[0]) / L, uy = (sz[1] - sa[1]) / L;
    for (let i = 0; i < Number(n); i++) { const o = (i - (Number(n) - 1) / 2) * 6; b += Ln([m[0] + ux * o - uy * 8, m[1] + uy * o + ux * 8], [m[0] + ux * o + uy * 8, m[1] + uy * o - ux * 8], 1.8); }
  }
  // vectơ 'A B nhãn'
  for (const l of s.vc || []) {
    const [A, B, t] = l.split(' '); const a = S(pt(A)), z = S(pt(B)), L = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / L, uy = (z[1] - a[1]) / L;
    b += Ln(a, [z[0] - ux * 6, z[1] - uy * 6], 2.2, RED) + arrowHead(z, ux, uy, RED, 13); see(...a); see(...z);
    if (t) { const m = [(a[0] + z[0]) / 2 - uy * 16, (a[1] + z[1]) / 2 + ux * 16]; b += T(...m, t, { fill: RED, bold: true }); see(...m); }
  }
  for (const l of s.an || []) {
    let [A, O, B, t = '-', r = 0.62] = l.split(' '); r = Number(r) * U; t = t.replace(/_/g, ' ');
    const o = S(pt(O)), u = (Q) => { const p = S(pt(Q)), L = Math.hypot(p[0] - o[0], p[1] - o[1]); return [(p[0] - o[0]) / L, (p[1] - o[1]) / L]; };
    let a = u(A), z = u(B);
    if (t === 'v') { const k = 13; b += `<polyline points="${f1(o[0] + a[0] * k)},${f1(o[1] + a[1] * k)} ${f1(o[0] + (a[0] + z[0]) * k)},${f1(o[1] + (a[1] + z[1]) * k)} ${f1(o[0] + z[0] * k)},${f1(o[1] + z[1] * k)}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>`; continue; }
    const sweep = a[0] * z[1] - a[1] * z[0] > 0 ? 1 : 0;
    b += `<path d="M${f1(o[0] + a[0] * r)},${f1(o[1] + a[1] * r)} A${f1(r)},${f1(r)} 0 0 ${sweep} ${f1(o[0] + z[0] * r)},${f1(o[1] + z[1] * r)}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`;
    if (t !== '-') { let m = [a[0] + z[0], a[1] + z[1]]; const L = Math.hypot(...m) || 1; const q = [o[0] + (m[0] / L) * (r + 20), o[1] + (m[1] / L) * (r + 18)]; b += T(...q, t, { it: false, size: 18, fill: BLUE }); see(...q); }
  }
  // cung có hướng (góc lượng giác) ar:[[x, y, bán kính, độ đầu, độ cuối, nhãn?, độ đặt nhãn?]] — mũi tên ở cuối
  for (const [x, y, r, d0, d1, t, dl] of s.ar || []) {
    const N = 240, at = (k) => { const d = ((d0 + (d1 - d0) * k) * Math.PI) / 180, R = r * (1 + (0.28 * Math.abs(d1 - d0) * k) / 360); return S([x + R * Math.cos(d), y + R * Math.sin(d)]); };
    const q = [...Array(N + 1)].map((_, i) => at(i / N)); q.forEach((z) => see(...z, 2));
    b += `<path d="M${q.map((z) => z.map(f1).join(',')).join('L')}" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
    const e = q[N], f = at(1 - Math.min(0.5, 8 / Math.abs(d1 - d0))), L = Math.hypot(e[0] - f[0], e[1] - f[1]); b += arrowHead(e, (e[0] - f[0]) / L, (e[1] - f[1]) / L, RED, 10);
    if (t) { const m = ((dl ?? (d0 + d1) / 2) * Math.PI) / 180, z = S([x + (r + 24 / U) * Math.cos(m), y + (r + 20 / U) * Math.sin(m)]); late += T(...z, t, { it: false, size: 17, fill: RED, halo: 1 }); see(...z); }
  }
  for (const l of s.dm || []) {
    const [A, B, t, off = -0.6] = l.split(' '); const a = pt(A), z = pt(B), o = Number(off);
    const L = Math.hypot(z[0] - a[0], z[1] - a[1]), n = [(-(z[1] - a[1]) / L) * o, ((z[0] - a[0]) / L) * o];
    const p = S([a[0] + n[0], a[1] + n[1]]), q = S([z[0] + n[0], z[1] + n[1]]), Lp = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / Lp, uy = (q[1] - p[1]) / Lp;
    b += Ln(p, q, 1.3, BLUE); see(...p); see(...q);
    for (const [e, d] of [[p, 1], [q, -1]]) b += arrowHead(e, -d * ux, -d * uy, BLUE, 9);
    const k = (Math.abs(o) + ((0.32 + 0.4 * Math.abs(uy)) * 46) / U) / Math.abs(o), m = S([(a[0] + z[0]) / 2 + n[0] * k, (a[1] + z[1]) / 2 + n[1] * k]);
    b += T(...m, t.replace(/_/g, ' '), { it: false, size: 18, fill: BLUE }); see(...m);
  }
  for (const [k, c] of Object.entries(P)) {
    if (!c[2]) continue; // điểm phụ
    const q = S(c), [dx, dy] = DIR[c[2].replace('!', '')];
    if (!c[2].includes('!')) b += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.6" fill="${BLUE}"/>`;
    b += T(q[0] + dx * 17, q[1] - dy * 17, k, { halo: 1 }); see(q[0] + dx * 17, q[1] - dy * 17);
  }
  for (const [x, y, t, o = {}] of s.tx || []) { const q = S([x, y]); b += T(...q, t, { it: o.it ?? false, size: o.size || 17, fill: o.c || '#000' }); const w = String(t).length * 4.6; see(q[0] - w, q[1], 8); see(q[0] + w, q[1], 8); }
  return svg(box[0] - 6, box[1] - 6, box[2] + 6, box[3] + 6, b + late);
}

// Bảng biến thiên / bảng xét dấu.
// bbt: {x:['−∞','2','+∞'], f:'f(x)', y:[['+∞','h'],['−1','l'],['+∞','h']]}  (h = dòng trên, l = dòng dưới)
// bxd: {x:['−∞','−1','3','+∞'], r:[['f(x)','+','0','−','0','+']]}  (r: dấu xen kẽ giá trị tại các mốc trong)
function table(t, mode) {
  const n = t.x.length, c0 = 90, cw = t.cw || 110, W = c0 + cw * (n - 1) + 52, rh = 44;
  const X = (i) => c0 + 26 + cw * i;
  const rows = mode === 'bbt' ? 1 : t.r.length, H = rh + (mode === 'bbt' ? 110 : rh * rows);
  let b = `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#000" stroke-width="1.5"/>` + Ln([c0, 0], [c0, H], 1.5) + Ln([0, rh], [W, rh], 1.5);
  const tt = (x, y, s, o = {}) => T(x, y, s, { it: false, size: 19, ...o });
  b += T(c0 / 2, rh / 2 - 6, 'x');
  t.x.forEach((s, i) => { b += tt(X(i), rh / 2 - 6, s); });
  if (mode === 'bbt') {
    b += T(c0 / 2, rh + 49, t.f || 'f(x)');
    const yy = (lv) => (lv === 'h' ? rh + 20 : rh + 90);
    t.y.forEach(([s, lv], i) => { b += tt(X(i), yy(lv) - 6, s); });
    for (let i = 0; i + 1 < n; i++) {
      const [, l1] = t.y[i], [, l2] = t.y[i + 1];
      const a = [X(i) + 22, yy(l1) + (l1 === 'h' ? 10 : -14)], z = [X(i + 1) - 22, yy(l2) + (l2 === 'h' ? 10 : -14)];
      const L = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / L, uy = (z[1] - a[1]) / L;
      b += Ln(a, [z[0] - ux * 5, z[1] - uy * 5], 1.6) + arrowHead(z, ux, uy, '#000', 10);
    }
  } else {
    t.r.forEach((r, k) => {
      const y0 = rh + rh * k; if (k) b += Ln([0, y0], [W, y0], 1);
      b += T(c0 / 2, y0 + rh / 2 - 6, r[0]);
      // r[1..]: dấu khoảng 0, giá trị mốc 1, dấu khoảng 1, ...
      for (let j = 1; j < r.length; j++) {
        const i = j - 1; // chỉ số trong dãy xen kẽ
        if (i % 2 === 0) b += tt((X(i / 2) + X(i / 2 + 1)) / 2, y0 + rh / 2 - 6, r[j]);
        else { const xi = X((i + 1) / 2); b += Ln([xi, y0], [xi, y0 + rh], 1, '#555', true); if (r[j] !== '|') b += `<rect x="${xi - 9}" y="${y0 + rh / 2 - 12}" width="18" height="22" fill="#fff"/>` + tt(xi, y0 + rh / 2 - 6, r[j]); }
      }
    });
  }
  return svg(-4, -4, W + 4, H + 4, b);
}

// Bảng số liệu: tab: [['Nhóm','[0; 10)'],['Tần số','5']] (cột đầu là tên đại lượng)
function bang(rows) {
  const n = rows[0].length, H = 42;
  const W = [...Array(n).keys()].map((j) => Math.max(58, ...rows.map((r) => r[j].length * 9 + 24)));
  const X = [0]; W.forEach((w) => X.push(X[X.length - 1] + w));
  let b = `<rect x="0" y="0" width="${W[0]}" height="${H * rows.length}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= rows.length; i++) b += Ln([0, i * H], [X[n], i * H], 1.5);
  for (const x of X) b += Ln([x, 0], [x, rows.length * H], 1.5);
  rows.forEach((r, i) => r.forEach((t, j) => { b += T((X[j] + X[j + 1]) / 2, i * H + H / 2, t, { it: j === 0 && t.length === 1, size: 19 }); }));
  return svg(-14, -14, X[n] + 14, rows.length * H + 14, b);
}
