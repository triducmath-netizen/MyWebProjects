// Hình thêm cho Toán 8 tập 2: bảng, đĩa quay, thẻ số, quả bóng, biểu đồ cột, hình chóp đều, khối ghép.
const f1 = (v) => Math.round(v * 10) / 10, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BLUE = '#1565c0';
const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y + (o.size || 20) * 0.33)}" font-family="Times New Roman" font-size="${o.size || 20}"${o.it ? ' font-style="italic"' : ''}${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'middle'}" fill="${o.fill || '#000'}">${esc(s)}</text>`;
const L = (x1, y1, x2, y2, w = 1.5, c = '#000') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"/>`;
const svg = (x0, y0, x1, y1, b) => { let w = x1 - x0; const h = y1 - y0; if (w < 400) { x0 -= (400 - w) / 2; w = 400; } return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${b}</svg>\n`; };
// tab: hàng đầu / cột đầu là tên; dấu '?' tô đỏ
export function bang(rows) {
  const n = rows[0].length, H = 42, W = [...Array(n).keys()].map((j) => Math.max(j ? 52 : 66, ...rows.map((r) => String(r[j]).length * 9.6 + 24))), X = [0]; W.forEach((w) => X.push(X[X.length - 1] + w));
  let b = `<rect x="0" y="0" width="${W[0]}" height="${H * rows.length}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= rows.length; i++) b += L(0, i * H, X[n], i * H); for (const x of X) b += L(x, 0, x, rows.length * H);
  rows.forEach((r, i) => r.forEach((t, j) => { b += T((X[j] + X[j + 1]) / 2, i * H + H / 2, t, { it: j === 0 && String(t).length === 1, fill: t === '?' ? '#c62828' : '#000' }); }));
  return svg(-12, -12, X[n] + 12, rows.length * H + 12, b);
}
// dia: ['1','2',…] các hình quạt như nhau, theo chiều kim đồng hồ từ trên; mau: màu từng quạt
const PAL = ['#ffe0b2', '#bbdefb', '#c8e6c9', '#f8bbd0', '#fff59d', '#d1c4e9'];
export function dia(lb, mau) {
  const n = lb.length, R = 130; let b = ''; const P = (i, r) => [r * Math.sin((2 * Math.PI * i) / n), -r * Math.cos((2 * Math.PI * i) / n)];
  lb.forEach((t, i) => { const a = P(i, R), z = P(i + 1, R), m = P(i + 0.5, 100); b += `<path d="M0,0 L${a.map(f1)} A${R},${R} 0 0 1 ${z.map(f1)} Z" fill="${mau ? mau[i] : (n % 2 && i === n - 1 ? PAL[2] : PAL[i % 2])}" stroke="#333" stroke-width="1.5"/>` + T(m[0], m[1], t, { size: n > 12 ? 17 : 20 }); });
  const q = P(0.5, 66), l = Math.hypot(...q), ux = q[0] / l, uy = q[1] / l; b += L(0, 0, q[0], q[1], 3, '#c62828') + `<polygon points="${f1(q[0] + ux * 13)},${f1(q[1] + uy * 13)} ${f1(q[0] - uy * 7)},${f1(q[1] + ux * 7)} ${f1(q[0] + uy * 7)},${f1(q[1] - ux * 7)}" fill="#c62828"/><circle cx="0" cy="0" r="7" fill="#333"/>`;
  return svg(-145, -142, 145, 142, b);
}
// the: [['1','2'],['3']] các tấm thẻ
export function the(rows, w = 50) { let b = ''; const m = Math.max(...rows.map((r) => r.length)); rows.forEach((r, i) => r.forEach((t, j) => { const x = j * (w + 12) + ((m - r.length) * (w + 12)) / 2; b += `<rect x="${x}" y="${i * 66}" width="${w}" height="54" rx="7" fill="#eaf3ff" stroke="${BLUE}" stroke-width="1.8"/>` + T(x + w / 2, i * 66 + 27, t, { size: 22 }); })); return svg(-12, -12, m * (w + 12), rows.length * 66, b); }
// bong: [[màu, '1','2'],…] mỗi hàng một màu
const MB = { xanh: '#90caf9', do: '#ef9a9a', vang: '#fff176', trang: '#ffffff', den: '#9e9e9e', tim: '#ce93d8', luc: '#a5d6a7' };
export function bong(rows) { let b = ''; const m = Math.max(...rows.map((r) => r.length - 1)); rows.forEach((r, i) => r.slice(1).forEach((t, j) => { const x = j * 54 + ((m - r.length + 1) * 54) / 2; b += `<circle cx="${x}" cy="${i * 54}" r="22" fill="${MB[r[0]]}" stroke="#333" stroke-width="1.6"/>` + T(x, i * 54, t); })); return svg(-34, -34, m * 54 - 20, rows.length * 54 - 20, b); }
// cot: {x:[…], y:[…], yn, xn, st bước chia, so: ghi số trên cột (mặc định có)}
export function cot({ x, y, yn, xn, st, so = true }) {
  const top = Math.ceil(Math.max(...y) / st) * st, H = 210, k = H / top, w = 74; let b = '';
  for (let v = 0; v <= top; v += st) b += L(0, -v * k, w * x.length + 14, -v * k, 1, '#cfdbe6') + T(-9, -v * k, v, { anchor: 'end', size: 17 });
  y.forEach((v, i) => { b += `<rect x="${i * w + 20}" y="${f1(-v * k)}" width="42" height="${f1(v * k)}" fill="#90caf9" stroke="${BLUE}"/>` + (so ? T(i * w + 41, -v * k - 12, v, { size: 17 }) : '') + T(i * w + 41, 17, x[i], { size: 17 }); });
  b += L(0, 0, w * x.length + 14, 0) + L(0, 0, 0, -H - 14) + T(-30, -H - 32, yn, { anchor: 'start', size: 17 }) + T((w * x.length) / 2, 42, xn || '', { size: 17 });
  return svg(-52, -H - 50, w * x.length + 26, xn ? 58 : 34, b);
}
// ---- hình chóp đều: trả về đối tượng cho draw() ----
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
function nhan(r, a, b, t, c) { const m = mid(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; if (u[0] * (m[0] - c[0]) + u[1] * (m[1] - c[1]) < 0) u = [-u[0], -u[1]]; const k = 0.33 + 0.1 * t.length * Math.abs(u[0]); r.tx.push([m[0] + u[0] * k, m[1] + u[1] * k, t]); }
const tren = (r, a, b, t, s = 0.5) => r.tx.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, t, { halo: 1, c: BLUE }]);
// CH3(cạnh đáy, chiều cao, o): o.t 5–6 chữ: đỉnh, đáy trái, đáy trước, đáy phải, tâm, chân trung đoạn (giữa cạnh trước–phải)
// o.a nhãn cạnh đáy (trái–trước), o.b nhãn cạnh bên trái, o.h nhãn đường cao, o.d nhãn trung đoạn; o.cao / o.td: chỉ vẽ
export function CH3(a, h, o = {}) {
  const k = o.k || 4.4 / Math.max(a, h + 0.12 * a), A = a * k, n = (o.t || 'SCABOH').split('');
  const B = [0, 0], F = [0.22 * A, -0.36 * A], C = [A, 0], O = [(B[0] + F[0] + C[0]) / 3, (B[1] + F[1] + C[1]) / 3], S = [O[0], O[1] + h * k], M = mid(F, C), G = mid(S, O);
  const w = o.ten === 0 ? undefined : 1, q = (z, d) => (w ? [...z, d + '!'] : [...z]);
  const r = { p: { [n[0]]: q(S, 'n'), [n[1]]: q(B, 'w'), [n[2]]: q(F, 's'), [n[3]]: q(C, 'e') }, sg: [`${n[0]} ${n[1]}`, `${n[0]} ${n[2]}`, `${n[0]} ${n[3]}`, `${n[1]} ${n[2]}`, `${n[2]} ${n[3]}`], ds: [`${n[1]} ${n[3]}`], tx: [], an: [], u: 48 };
  if (o.h || o.cao) { const N = mid(F, C); r.p[n[4]] = q(O, 'e'); r.p.zz = N; r.ds.push(`${n[0]} ${n[4]}`, `${n[1]} zz`, `${n[2]} zy`); r.p.zy = mid(B, C); if (o.h) r.tx.push([O[0] + 0.14 + 0.1 * o.h.length, O[1] + 0.36 * h * k, o.h, { halo: 1, c: BLUE }]); }
  if (o.d || o.td) { r.p[n[5]] = q(M, 'se'); r.sg.push(`${n[0]} ${n[5]}`); r.an.push(`${n[0]} ${n[5]} ${n[3]} v`); if (o.d) tren(r, S, M, o.d, 0.66); }
  if (o.a) nhan(r, B, F, o.a, G); if (o.b) nhan(r, S, B, o.b, G);
  return r;
}
// CH4: o.t: đỉnh, sau trái, trước trái, trước phải, sau phải, tâm, chân trung đoạn (giữa cạnh trước)
export function CH4(a, h, o = {}) {
  const k = o.k || 4.6 / Math.max(1.42 * a, h + 0.15 * a), A = a * k, y0 = o.y0 || 0, n = (o.t || 'SADCBOH').split(''), s = [0.42 * A, 0.3 * A];
  const B = [0, y0], C = [A, y0], D = [A + s[0], y0 + s[1]], Z = [s[0], y0 + s[1]], O = mid(B, D), S = [O[0], O[1] + h * k], M = mid(B, C), G = mid(S, O);
  const q = (z, d) => (o.ten === 0 ? [...z] : [...z, d + '!']);
  const r = { p: { [n[0]]: q(S, 'n'), [n[1]]: q(Z, h / a < 0.85 ? 's' : 'nw'), [n[2]]: q(B, 'sw'), [n[3]]: q(C, 's'), [n[4]]: q(D, 'e') }, sg: [`${n[0]} ${n[2]}`, `${n[0]} ${n[3]}`, `${n[0]} ${n[4]}`, `${n[2]} ${n[3]}`, `${n[3]} ${n[4]}`], ds: [`${n[0]} ${n[1]}`, `${n[1]} ${n[2]}`, `${n[1]} ${n[4]}`], tx: [], an: [], u: 48 };
  if (o.h || o.cao) { r.p[n[5]] = q(O, 'ene'); r.ds.push(`${n[0]} ${n[5]}`, `${n[1]} ${n[3]}`, `${n[2]} ${n[4]}`); if (o.h && !(o.td && !o.d)) tren(r, S, O, o.h, 0.6); }
  if (o.d || o.td) { r.p[n[6]] = q(M, 's'); r.sg.push(`${n[0]} ${n[6]}`); r.an.push(`${n[0]} ${n[6]} ${n[2]} v`); if (o.d) { const m = [S[0] + (M[0] - S[0]) * 0.62, S[1] + (M[1] - S[1]) * 0.62]; r.tx.push([m[0] - (o.h ? 0.12 + 0.1 * o.d.length : 0), m[1], o.d, { halo: 1, c: BLUE }]); } }
  if (o.a) (o.d || o.td) ? nhan(r, C, D, o.a, G) : nhan(r, B, C, o.a, G); if (o.b) nhan(r, S, D, o.b, G);
  return r;
}
// KH: hộp đáy vuông cạnh a cao c, phía trên là hình chóp tứ giác đều cao h. Nhãn o.a, o.c, o.h
export function KH(a, c, h, o = {}) {
  const k = 4.8 / Math.max(1.42 * a, c + h), A = a * k, C = c * k, r = CH4(a, h, { k, y0: C, ten: 0, t: 'SABCDOH' }), s = [0.42 * A, 0.3 * A];
  Object.assign(r.p, { x1: [0, 0], x2: [A, 0], x3: [A + s[0], s[1]], x4: [...s] });
  r.sg.push('x1 x2', 'x2 x3', 'B x1', 'C x2', 'D x3'); r.ds.push('x4 x1', 'x4 x3', 'A x4');
  if (o.a) r.tx.push([A / 2, -0.33, o.a]); if (o.c) r.tx.push([-0.25 - 0.1 * o.c.length, C / 2, o.c]);
  if (o.h) { const S = r.p.S; r.p.y1 = [0.71 * A, C + 0.15 * A]; r.ds.push('S y1'); tren(r, S, r.p.y1, o.h, 0.6); }
  if (o.all) { r.p.y2 = [1.42 * A + 0.7, r.p.S[1]]; r.p.y3 = [1.42 * A + 0.7, 0.15 * A]; r.ds.push('S y2'); r.dm = [`y3 y2 ${o.all.replace(/ /g, '_')} -0.01`]; }
  return r;
}
// Hình khai triển: KT4 (vuông cạnh a, tam giác cao d), KT3 (tam giác đều cạnh a, mặt bên cao d)
export function KT4(a, d, o = {}) { const k = 5 / (a + 2 * d), A = a * k, D = d * k, r = { p: { A: [0, 0], B: [A, 0], C: [A, A], E: [0, A], M: [A / 2, -D], N: [A + D, A / 2], P: [A / 2, A + D], Q: [-D, A / 2], H: [A / 2, 0] }, sg: ['A M', 'M B', 'B N', 'N C', 'C P', 'P E', 'E Q', 'Q A'], ds: ['A B', 'B C', 'C E', 'E A'], tx: [], an: [], u: 48 }; if (o.d) { r.sg.push('M H'); r.an.push('M H B v'); tren(r, r.p.M, r.p.H, o.d, 0.66); } if (o.a) r.tx.push([A / 2, A - 0.28, o.a]); return r; }
export function KT3(a, d, o = {}) { const k = 4.6 / Math.max(a + 1.2 * d, 0.87 * a + 1.5 * d), A = a * k, D = d * k, q = Math.sqrt(3) / 2, r = { p: { B: [0, 0], C: [A, 0], A: [A / 2, A * q], M: [A / 2, -D], N: [0.75 * A + q * D, 0.5 * q * A + D / 2], P: [0.25 * A - q * D, 0.5 * q * A + D / 2], H: [A / 2, 0] }, sg: ['B M', 'M C', 'C N', 'N A', 'A P', 'P B'], ds: ['A B', 'B C', 'C A'], tx: [], an: [], u: 48 }; if (o.d) { r.sg.push('M H'); r.an.push('M H C v'); tren(r, r.p.M, r.p.H, o.d, 0.62); } if (o.a) r.tx.push([A / 2, 0.27, o.a]); return r; }

// OX(x0,x1,y0,y1,{…}): hệ trục có lưới và mốc nguyên khác 0
export function OX(x0, x1, y0, y1, o = {}) { const r = (a, b) => { const v = []; for (let i = a; i <= b; i++) if (i) v.push(i); return v; }; return { ax: [x0 - 0.6, x1 + 0.7, y0 - 0.6, y1 + 0.7], g: [x0, y0, x1, y1], xt: r(x0, x1), yt: r(y0, y1), u: 34, ...o }; }
const md = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// LP(nhãn): khối lập phương, bên trong là hình chóp có đáy là mặt dưới, đỉnh là tâm mặt trên
export function LP(t) { const A = 3.6, s = [1.3, 0.95], q = (x, y) => [x, y]; const r = { p: { a: q(0, 0), b: q(A, 0), c: q(A + s[0], s[1]), d: q(...s), e: q(0, A), f: q(A, A), g: q(A + s[0], A + s[1]), h: q(s[0], A + s[1]), s: q((A + s[0]) / 2, A + s[1] / 2) }, fill: ['a b c s'], sg: ['a b', 'b c', 'a e', 'b f', 'c g', 'e f', 'f g', 'g h', 'h e'], ds: ['a d', 'd c', 'd h', 's a', 's b', 's c', 's d'], tx: [[A / 2, -0.33, t]], u: 46 }; return r; }
// KV(a, d, {s, a, d}): hình khai triển của hình chóp tứ giác đều đặt trong tấm bìa hình vuông cạnh a + 2d
export function KV(a, d, o = {}) { const r = KT4(a, d, { a: o.a, d: o.d }), k = 5 / (a + 2 * d), D = d * k, A = a * k; r.fill = [['M', 'B', 'N', 'C', 'P', 'E', 'Q', 'A'].join(' ')]; Object.assign(r.p, { k1: [-D, -D], k2: [A + D, -D], k3: [A + D, A + D], k4: [-D, A + D] }); r.sg.push('k1 k2', 'k2 k3', 'k3 k4', 'k4 k1'); if (o.s) r.tx.push([A / 2, -D - 0.35, o.s]); return r; }
// CAT(a, h, t, o): hình chóp tứ giác đều bị cắt bởi mặt phẳng song song với đáy, SM = t·SA
export function CAT(a, h, t, o = {}) { const r = CH4(a, h, { ...o, t: 'SABCDOH' }), S = r.p.S, P = (z) => md(S, z, t); Object.assign(r.p, { M: [...P(r.p.A), 'se!'], N: [...P(r.p.B), 'w!'], P: [...P(r.p.C), 'se!'], Q: [...P(r.p.D), 'ne!'] }); r.sg.push('N P', 'P Q'); r.ds.push('M N', 'M Q'); return r; }
// HC(a, h, o): hai hình chóp tứ giác đều chung đáy, đỉnh S ở trên, T ở dưới
export function HC(a, h, o = {}) { const r = CH4(a, h, { k: 2.7 / Math.max(h, 0.7 * a), t: 'SABCDOH', cao: 1 }), S = r.p.S, O = r.p.O; r.p.O = [O[0], O[1]]; r.p.T = [O[0], 2 * O[1] - S[1], 's!']; r.p.C = [r.p.C[0], r.p.C[1], 'se!']; r.p.B = [r.p.B[0], r.p.B[1], 'w!']; r.sg.push('T B', 'T C', 'T D'); r.ds.push('T A', 'O T'); return r; }
