// Bảng và biểu đồ cho Chương V Toán 8: bảng, cột, cột kép, đoạn thẳng (một hoặc hai đường), quạt tròn, tranh.
const f1 = (v) => Math.round(v * 10) / 10, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BLUE = '#1565c0', MAU = ['#64b5f6', '#ffb74d', '#81c784', '#e57373', '#ba68c8', '#fff176'];
const so = (v) => { let [a, b] = String(Math.round(v * 1e6) / 1e6).split('.'); if (a.length > 3) a = a.replace(/\B(?=(\d{3})+$)/g, '\u00a0'); return (a + (b ? ',' + b : '')).replace('-', '−'); };
const HAI_MAU = ['#64b5f6', '#ffb74d'], HAI_NET = ['#1565c0', '#d9730d'];
const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y + (o.size || 18) * 0.33)}" font-family="Times New Roman" font-size="${o.size || 18}"${o.it ? ' font-style="italic"' : ''}${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'middle'}"${o.vien ? ' stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"' : ''}${o.rot ? ` transform="rotate(-90 ${f1(x)} ${f1(y)})"` : ''} fill="${o.fill || '#000'}">${esc(s)}</text>`;
const L = (x1, y1, x2, y2, w = 1.5, c = '#000') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"/>`;
const svg = (x0, y0, x1, y1, b, min = 440) => { let w = x1 - x0; const h = y1 - y0; if (w < min) { x0 -= (min - w) / 2; w = min; } return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${b}</svg>\n`; };
// tab: [[…],[…]]; cheo:['Lần 1','Lần 2'] → ô góc có gạch chéo (dưới trái, trên phải)
export function bang(rows, cheo) {
  const n = rows[0].length, H = 40, W = [...Array(n).keys()].map((j) => Math.max(j ? 50 : 70, ...rows.map((r) => String(r[j]).length * 8.6 + 22))), X = [0];
  if (cheo) W[0] = Math.max(W[0], (cheo[0].length + cheo[1].length) * 8 + 24);
  W.forEach((w) => X.push(X[X.length - 1] + w));
  let b = `<rect x="0" y="0" width="${W[0]}" height="${H * rows.length}" fill="#eaf3ff"/>`; if (cheo) b += `<rect x="0" y="0" width="${X[n]}" height="${H}" fill="#eaf3ff"/>`;
  for (let i = 0; i <= rows.length; i++) b += L(0, i * H, X[n], i * H); for (const x of X) b += L(x, 0, x, rows.length * H);
  rows.forEach((r, i) => r.forEach((t, j) => { if (cheo && !i && !j) return; b += T((X[j] + X[j + 1]) / 2, i * H + H / 2, t, { fill: t === '?' ? '#c62828' : '#000' }); }));
  if (cheo) b += L(0, 0, W[0], H, 1.2) + T(6, H - 11, cheo[0], { anchor: 'start', size: 15 }) + T(W[0] - 6, 11, cheo[1], { anchor: 'end', size: 15 });
  return svg(-10, -10, X[n] + 10, rows.length * H + 10, b);
}
// khung biểu đồ: yn tên trục đứng, xn tên trục ngang, st bước chia, top giá trị lớn nhất, td tiêu đề, pt: ghi %
const khung = (o, W, H, k, top) => {
  let b = '';
  const lo = o.lo || 0; for (let v = lo; v <= top + 1e-9; v += o.st) b += L(0, -(v - lo) * k, W, -(v - lo) * k, 1, '#cfdbe6') + T(-8, -(v - lo) * k, so(v) + (o.pt ? '%' : ''), { anchor: 'end', size: 16 });
  b += L(0, 8, 0, -H - 14) + L(-4, 0, W + 10, 0);
  if (o.td) b += T(W / 2, -H - 36, o.td, { bold: true, size: 19 });
  if (o.yn) b += T(-58, -H / 2, o.yn, { rot: 1, size: 16 });
  if (o.xn) b += T(W / 2, o.nhan2 ? 64 : 46, o.xn, { size: 16 });
  return b;
};
const topOf = (o) => o.top || Math.ceil(Math.max(...o.y.concat(o.y2 || []).filter((v) => v != null)) / o.st - 1e-9) * o.st;
const giaTri = (o, i) => (o.so === false || (Array.isArray(o.an) && o.an.includes(i)) ? '' : so(o.y[i]) + (o.pt ? '%' : ''));
const chuGiai = (o, W, M) => (o.y2 ? o.ten.map((t, i) => { const y = -190 + i * 28; return `<rect x="${W + 22}" y="${y - 8}" width="16" height="16" fill="${M[i]}" stroke="#333"/>` + T(W + 46, y, t, { anchor: 'start', size: 16 }); }).join('') : '');
const rongCG = (o) => (o.y2 ? 64 + Math.max(...o.ten.map((t) => t.length)) * 8 : 16);
// cot: {x, y, y2, ten:[2 tên], st, lo (mốc đầu trục đứng, mặc định 0), top, yn, xn, td, pt, so:false, an:[chỉ số không ghi số]}
export function cot(o) {
  const lo = o.lo || 0, top = topOf(o), H = 220, k = H / (top - lo), w = o.w || Math.max(o.y2 ? 96 : 76, ...o.x.map((s) => String(s).length * 8.4 + 14)), n = o.y.length, W = w * n;
  let b = khung(o, W, H, k, top);
  o.y.forEach((v, i) => {
    const x0 = i * w, S = o.y2 ? [[v, x0 + w * 0.12, w * 0.38], [o.y2[i], x0 + w * 0.5, w * 0.38]] : [[v, x0 + w * 0.24, w * 0.52]];
    S.forEach(([u, x, ww], q) => {
      if (u == null) { b += T(x + ww / 2, -14, '?', { fill: '#c62828', size: 22 }); return; }
      b += `<rect x="${f1(x)}" y="${f1(-(u - lo) * k)}" width="${f1(ww)}" height="${f1((u - lo) * k)}" fill="${HAI_MAU[q]}" stroke="#333" stroke-width="1.2"/>`;
      if (o.so !== false && !(o.an || []).includes(i)) b += T(x + ww / 2, -(u - lo) * k - 11, so(u) + (o.pt ? '%' : ''), { size: 16 });
    });
    b += T(x0 + w / 2, 18, o.x[i], { size: 16 });
  });
  return svg(-78, -H - (o.td ? 54 : 26), W + rongCG(o), o.xn ? 62 : 34, b + chuGiai(o, W, HAI_MAU));
}
// dt: biểu đồ đoạn thẳng, cùng tham số với cot; tx: hoành độ thật (khoảng cách không đều)
export function dt(o) {
  const lo = o.lo || 0, top = topOf(o), H = 220, k = H / (top - lo), w = o.w || Math.max(68, ...o.x.map((s) => String(s).length * 8.4 + 14)), W = w * o.y.length;
  let b = khung(o, W, H, k, top), nhan = '';
  o.x.forEach((t, i) => { b += L(w * (i + 0.5), 0, w * (i + 0.5), 5) + T(w * (i + 0.5), 19, t, { size: 16 }); });
  const D = o.y2 ? [o.y, o.y2] : [o.y];
  D.forEach((Y, q) => {
    const P = Y.map((v, i) => [w * (i + 0.5), -(v - lo) * k]), c = HAI_NET[q];
    b += `<polyline points="${P.map((p) => p.map(f1).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.4"/>`;
    P.forEach((p, i) => {
      const day = Y[i - 1] > Y[i] && Y[i + 1] > Y[i], up = o.y2 ? Y[i] >= D[1 - q][i] : !day, s = o.so === false || (o.an || []).includes(i) ? '' : so(Y[i]) + (o.pt ? '%' : '');
      const l = up && (Y[i - 1] ?? -1e9) > Y[i], r = up && (Y[i + 1] ?? -1e9) > Y[i], d = Math.max(13, s.length * 4 + 4);
      b += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.5" fill="${c}"/>`; nhan += T(p[0] + (l ? d : 0) - (r ? d : 0), p[1] + (up ? -14 : 17), s, { size: 16, fill: o.y2 ? c : '#000', vien: 1 });
    });
  });
  b += nhan;
  return svg(-78, -H - (o.td ? 54 : 26), W + rongCG(o), o.xn ? 62 : 34, b + chuGiai(o, W, HAI_NET));
}
// tranh: {x:[tên hàng], n:[số biểu tượng, có thể lẻ nửa], moi:'Mỗi ● ứng với 5 học sinh', td}
export function tranh(o) {
  const w0 = Math.max(...o.x.map((t) => t.length)) * 8.6 + 26, H = 42, W = w0 + Math.max(4, Math.ceil(Math.max(...o.n))) * 36 + 20; let b = '';
  o.x.forEach((t, i) => {
    b += T(w0 / 2, i * H + H / 2, t, { size: 17 }); const y = i * H + H / 2;
    for (let j = 0; j < Math.floor(o.n[i]); j++) b += `<circle cx="${w0 + 26 + j * 36}" cy="${y}" r="13" fill="#64b5f6" stroke="${BLUE}" stroke-width="1.5"/>`;
    if (o.n[i] % 1) { const x = w0 + 26 + Math.floor(o.n[i]) * 36; b += `<path d="M${x},${y - 13} A13,13 0 0 0 ${x},${y + 13} Z" fill="#64b5f6" stroke="${BLUE}" stroke-width="1.5"/>`; }
  });
  const h = H * o.x.length; for (let i = 0; i <= o.x.length; i++) b += L(0, i * H, W, i * H); for (const x of [0, w0, W]) b += L(x, 0, x, h);
  if (o.td) b += T(W / 2, -20, o.td, { bold: true, size: 18 });
  b += `<circle cx="${W / 2 - o.moi.length * 3.9 - 10}" cy="${h + 24}" r="9" fill="#64b5f6" stroke="${BLUE}" stroke-width="1.5"/>` + T(W / 2 + 10, h + 24, o.moi, { size: 17 });
  return svg(-10, o.td ? -40 : -10, W + 10, h + 44, b);
}
// hai: đặt hai biểu đồ trên dưới (dễ xem trên điện thoại), ghi a) b)
export function hai(A, B) {
  const g = (s) => { const [, x, y, w, h] = s.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/).map(Number); return { x, y, w, h, b: s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') }; };
  const a = g(A), c = g(B), W = Math.max(a.w, c.w), m = (q, y) => `<g transform="translate(${f1((W - q.w) / 2 - q.x)} ${f1(y - q.y)})">${q.b}</g>`;
  return svg(0, 0, W, a.h + c.h + 68, m(a, 0) + T(W / 2, a.h + 12, 'a)') + m(c, a.h + 34) + T(W / 2, a.h + c.h + 48, 'b)'));
}
// quat: {v:[%…], n:[tên…], td, an:[chỉ số ghi '?'], goc:{chỉ số:'90°'}}
export function quat(o) {
  const R = 105, tot = o.v.reduce((a, c) => a + c, 0); let a0 = -Math.PI / 2, b = '';
  o.v.forEach((v, i) => {
    const a1 = a0 + (v / tot) * 2 * Math.PI, m = (a0 + a1) / 2, big = a1 - a0 > Math.PI ? 1 : 0;
    b += `<path d="M0,0 L${f1(R * Math.cos(a0))},${f1(R * Math.sin(a0))} A${R},${R} 0 ${big} 1 ${f1(R * Math.cos(a1))},${f1(R * Math.sin(a1))} Z" fill="${MAU[i]}" stroke="#333" stroke-width="1.4"/>`;
    const lab = o.goc?.[i] ?? (o.an?.includes(i) ? '?' : so(v) + '%'); b += lab === '' ? '' : T(R * (v / tot < 0.09 ? 0.82 : 0.66) * Math.cos(m), R * (v / tot < 0.09 ? 0.82 : 0.66) * Math.sin(m), lab, { bold: lab === '?', size: 17 });
    const y = -((o.v.length - 1) * 30) / 2 + i * 30; b += `<rect x="140" y="${y - 8}" width="16" height="16" fill="${MAU[i]}" stroke="#333"/>` + T(164, y, o.n[i], { anchor: 'start', size: 17 }); a0 = a1;
  });
  const w = Math.max(...o.n.map((s) => s.length)) * 8.4;
  if (o.td) b += T((56 + w) / 2, -R - 26, o.td, { bold: true, size: 19 });
  return svg(-R - 14, -R - (o.td ? 46 : 14), 178 + w, R + 14, b);
}
