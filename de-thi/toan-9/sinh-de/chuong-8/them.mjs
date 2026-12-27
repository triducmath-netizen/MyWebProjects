// Hình thêm cho Toán 9 tập 2: bảng, biểu đồ cột / đoạn thẳng / quạt tròn, đĩa quay, thẻ, bóng.
const f1 = (v) => Math.round(v * 10) / 10, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const BLUE = '#1565c0', MAU = ['#64b5f6', '#ffb74d', '#81c784', '#e57373', '#ba68c8', '#fff176'];
const so = (v) => String(v).replace('.', ',').replace('-', '−');
const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y + (o.size || 18) * 0.33)}" font-family="Times New Roman" font-size="${o.size || 18}"${o.it ? ' font-style="italic"' : ''}${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'middle'}"${o.rot ? ` transform="rotate(-90 ${f1(x)} ${f1(y)})"` : ''} fill="${o.fill || '#000'}">${esc(s)}</text>`;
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
  for (let v = 0; v <= top + 1e-9; v += o.st) b += L(0, -v * k, W, -v * k, 1, '#cfdbe6') + T(-8, -v * k, so(v) + (o.pt ? '%' : ''), { anchor: 'end', size: 16 });
  b += L(0, 8, 0, -H - 14) + L(-4, 0, W + 10, 0);
  if (o.td) b += T(W / 2, -H - 36, o.td, { bold: true, size: 19 });
  if (o.yn) b += T(-58, -H / 2, o.yn, { rot: 1, size: 16 });
  if (o.xn) b += T(W / 2, o.nhan2 ? 64 : 46, o.xn, { size: 16 });
  return b;
};
const topOf = (o) => o.top || Math.ceil(Math.max(...o.y.filter((v) => v != null)) / o.st - 1e-9) * o.st;
const giaTri = (o, i) => (o.so === false || (Array.isArray(o.an) && o.an.includes(i)) ? '' : so(o.y[i]) + (o.pt ? '%' : ''));
// cot: {x,y,st,yn,xn,td,pt,so:false,an:[chỉ số không ghi số]}; ke:[mốc…] → các cột liền nhau (ghép nhóm)
export function cot(o) {
  const top = topOf(o), H = 220, k = H / top, w = o.w || (o.ke ? 70 : Math.max(76, ...o.x.map((s) => String(s).length * 8.4 + 14))), n = o.y.length, off = o.ke ? 26 : 0, W = w * n + off * 2;
  let b = khung(o, W, H, k, top);
  o.y.forEach((v, i) => {
    const x0 = off + i * w, a = o.ke ? 0 : w * 0.24; if (v == null) { b += T(x0 + w / 2, -14, '?', { fill: '#c62828', size: 22 }); } else {
      b += `<rect x="${f1(x0 + a)}" y="${f1(-v * k)}" width="${f1(w - 2 * a)}" height="${f1(v * k)}" fill="#64b5f6" stroke="${BLUE}" stroke-width="1.5"/>` + T(x0 + w / 2, -v * k - 11, giaTri(o, i), { size: 16 }); }
    if (!o.ke) b += T(x0 + w / 2, 18, o.x[i], { size: 16 });
  });
  if (o.ke) o.ke.forEach((m, i) => { b += L(off + i * w, 0, off + i * w, 6) + T(off + i * w, 20, so(m), { size: 16 }); });
  return svg(-78, -H - (o.td ? 54 : 26), W + 16, o.xn ? 62 : 34, b);
}
// dt: biểu đồ dạng đoạn thẳng, cùng tham số với cot
export function dt(o) {
  const top = topOf(o), H = 220, k = H / top, w = o.w || Math.max(72, ...o.x.map((s) => String(s).length * 8.4 + 14)), W = w * o.y.length;
  let b = khung(o, W, H, k, top); const P = o.y.map((v, i) => [w * (i + 0.5), -v * k]);
  b += `<polyline points="${P.map((p) => p.map(f1).join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="2.4"/>`;
  P.forEach((p, i) => { const up = !(o.y[i - 1] > o.y[i] && o.y[i + 1] > o.y[i]); b += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.5" fill="${BLUE}"/>` + L(p[0], 0, p[0], 5) + T(p[0] + (up ? ((o.y[i - 1] ?? -1e9) > o.y[i] ? Math.max(13, giaTri(o, i).length * 4 + 4) : 0) - ((o.y[i + 1] ?? -1e9) > o.y[i] ? Math.max(13, giaTri(o, i).length * 4 + 4) : 0) : 0), p[1] + (up ? -14 : 17), giaTri(o, i), { size: 16 }) + T(p[0], 19, o.x[i], { size: 16 }); });
  return svg(-78, -H - (o.td ? 54 : 26), W + 16, o.xn ? 62 : 34, b);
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
// dia: danh sách đĩa quay, mỗi đĩa là mảng nhãn các hình quạt bằng nhau; mau: màu theo nhãn; ten: tên từng đĩa
export function dia(ds, o = {}) {
  const R = 88, M = { xanh: '#90caf9', đỏ: '#ef9a9a', vàng: '#fff59d', tím: '#ce93d8', trắng: '#fff', lục: '#a5d6a7' }; let b = '';
  ds.forEach((d, q) => {
    const cx = q * 230, n = d.length;
    d.forEach((t, i) => {
      const a0 = -Math.PI / 2 + ((i - 0.5) * 2 * Math.PI) / n, a1 = a0 + (2 * Math.PI) / n, m = (a0 + a1) / 2, c = M[String(t).toLowerCase()];
      b += `<path d="M${cx},0 L${f1(cx + R * Math.cos(a0))},${f1(R * Math.sin(a0))} A${R},${R} 0 ${n < 2 ? 1 : 0} 1 ${f1(cx + R * Math.cos(a1))},${f1(R * Math.sin(a1))} Z" fill="${c || (n % 2 ? MAU : ['#cfe6ff', '#fff'])[i % (n % 2 ? 6 : 2)]}" stroke="#333" stroke-width="1.5"/>` + T(cx + R * 0.68 * Math.cos(m), R * 0.68 * Math.sin(m), t, { size: c ? 16 : 21 });
    });
    // mũi tên cố định, đặt ở phía trên, chỉ vào đĩa
    b += `<polygon points="${cx},${-R + 13} ${cx - 8},${-R - 13} ${cx + 8},${-R - 13}" fill="#c62828"/><circle cx="${cx}" cy="0" r="5" fill="#333"/>`;
    if (o.ten) b += T(cx, R + 22, o.ten[q]);
  });
  return svg(-R - 14, -R - 24, (ds.length - 1) * 230 + R + 14, R + (o.ten ? 38 : 12), b, 360);
}
// the: hàng thẻ [['1','2'],['3']]; ten: tên từng hàng
export function the(rows, o = {}) {
  const w = Math.max(48, ...rows.flat().map((t) => String(t).length * 11 + 18)); let b = '', m = 0;
  rows.forEach((r, i) => { if (o.ten) b += T(-14, i * 68 + 26, o.ten[i], { anchor: 'end' }); r.forEach((t, j) => { const x = j * (w + 12); m = Math.max(m, x + w); b += `<rect x="${x}" y="${i * 68}" width="${w}" height="52" rx="7" fill="#eaf3ff" stroke="${BLUE}" stroke-width="1.8"/>` + T(x + w / 2, i * 68 + 26, t, { size: 21 }); }); });
  return svg(o.ten ? -22 - Math.max(...o.ten.map((t) => t.length)) * 8.4 : -10, -10, m + 10, rows.length * 68 - 6, b, 360);
}
// bong: [[màu,'1','2'],…]; ten: tên từng hàng
export function bong(rows, o = {}) {
  const MB = { xanh: '#90caf9', do: '#ef9a9a', vang: '#fff176', trang: '#fff', den: '#9e9e9e', tim: '#ce93d8', luc: '#a5d6a7' }; let b = '', m = 0;
  rows.forEach((r, i) => { if (o.ten) b += T(-36, i * 58, o.ten[i], { anchor: 'end' }); r.slice(1).forEach((t, j) => { m = Math.max(m, j * 56); const [c, s] = t.includes(':') ? t.split(':') : [r[0], t]; b += `<circle cx="${j * 56}" cy="${i * 58}" r="22" fill="${MB[c]}" stroke="#333" stroke-width="1.6"/>` + T(j * 56, i * 58, s); }); });
  return svg(o.ten ? -44 - Math.max(...o.ten.map((t) => t.length)) * 8.4 : -32, -32, m + 32, rows.length * 58 - 26, b, 360);
}
