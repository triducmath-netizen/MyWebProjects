// Hình cho bài toán đếm, xác suất: trả về đối tượng F cho draw(). Dùng trong dòng F của file .txt.
const w = (t) => Math.max(0.3, String(t).length * 0.115 + 0.22);
// Sơ đồ hình cây: nút = 'chữ' hoặc ['chữ', con1, con2…]; gốc '' là chấm tròn
export function cay(root, o = {}) {
  const dx = o.dx || 2.6, dy = o.dy || 0.75, p = {}, sg = [], tx = []; let leaf = 0, id = 0;
  const go = (n, d) => {
    const [t, ...ch] = Array.isArray(n) ? n : [n];
    const ys = ch.map((c) => go(c, d + 1));
    const y = ch.length ? (ys[0].y + ys[ys.length - 1].y) / 2 : -dy * leaf++;
    const me = { x: d * dx, y, t, k: 'n' + id++ };
    if (t) tx.push([me.x, y, t]);
    p[me.k + 'r'] = [me.x + (t ? w(t) : 0), y]; p[me.k + 'l'] = [me.x - w(t), y];
    for (const c of ys) sg.push(`${me.k}r ${c.k}l 0 #1565c0`);
    return me;
  };
  go(root, 0);
  (o.cot || []).forEach((t, i) => t && tx.push([(i + 1) * dx, dy * 1.1, t, { c: '#c62828' }]));
  return { p, sg, tx, u: 40 };
}
// Bản đồ đường đi: diem {A:[x,y,'n']}, tuyen ['A','B',số đường, độ cong lệch]
export function duong(diem, tuyen) {
  const cv = [];
  for (const [a, b, n, lech = 0] of tuyen) {
    const [x0, y0] = diem[a], [x1, y1] = diem[b], L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (let i = 0; i < n; i++) {
      const h = lech + (i - (n - 1) / 2) * 0.55;
      cv.push({ x: `${x0}+${x1 - x0}*t+${nx * h}*Math.sin(Math.PI*t)`, y: `${y0}+${y1 - y0}*t+${ny * h}*Math.sin(Math.PI*t)`, a: 0, b: 1, c: '#444', w: 1.8 });
    }
  }
  return { p: diem, cv, u: 45 };
}
// Bảng chữ: hàng đầu và cột đầu tô nhạt nếu dau = true
export function bang(rows, o = {}) {
  const cw = o.cw || rows[0].map((_, j) => Math.max(0.9, ...rows.map((r) => 2 * w(r[j]) + 0.3))), rh = 0.8, xs = [0]; cw.forEach((c) => xs.push(xs[xs.length - 1] + c));
  const p = {}, sg = [], tx = [], fill = [], X = xs[xs.length - 1], Y = -rh * rows.length;
  if (o.dau) { fill.push([[0, 0], [X, 0], [X, -rh], [0, -rh]], [[0, 0], [xs[1], 0], [xs[1], Y], [0, Y]]); }
  xs.forEach((x, j) => { p['a' + j] = [x, 0]; p['b' + j] = [x, Y]; sg.push(`a${j} b${j}`); });
  for (let i = 0; i <= rows.length; i++) { p['c' + i] = [0, -rh * i]; p['d' + i] = [X, -rh * i]; sg.push(`c${i} d${i}`); }
  rows.forEach((r, i) => r.forEach((t, j) => t !== '' && tx.push([(xs[j] + xs[j + 1]) / 2, -rh * (i + 0.5), String(t)])));
  return { p, sg, tx, fill, u: 45 };
}
// Biểu đồ Ven hai tập: tên hai tập, chữ trong ba vùng, tổng ngoài khung
export function ven(a, b, [x, y, z] = ['', '', ''], ngoai = '') {
  const tx = [[-1.9, 2.05, a, { c: '#1565c0' }], [1.9, 2.05, b, { c: '#c62828' }]];
  if (x) tx.push([-1.7, 0, x]); if (y) tx.push([0, 0, y]); if (z) tx.push([1.7, 0, z]); if (ngoai) tx.push([2.9, -2, ngoai]);
  return { p: { a: [-3.9, 2.6], b: [3.9, 2.6], c: [3.9, -2.4], d: [-3.9, -2.4] }, sg: ['a b', 'b c', 'c d', 'd a'], ci: [[-0.95, 0, 1.65], [0.95, 0, 1.65, '#c62828']], tx, u: 40 };
}
// Vòng quay chia đều
export function quat(nhan) {
  const n = nhan.length, R = 2, p = { O: [0, 0], m: [0, R + 0.05], m1: [-0.18, R + 0.5], m2: [0.18, R + 0.5] }, sg = ['m m1', 'm m2', 'm1 m2'], tx = [];
  nhan.forEach((t, i) => { const g = Math.PI / 2 - (2 * Math.PI * i) / n, h = g - Math.PI / n; p['q' + i] = [R * Math.cos(g + Math.PI / n), R * Math.sin(g + Math.PI / n)]; sg.push(`O q${i}`); tx.push([1.35 * Math.cos(g), 1.35 * Math.sin(g), String(t)]); void h; });
  return { p, sg, tx, ci: [[0, 0, R]], u: 42 };
}
// Đa giác đều n đỉnh; ten = chuỗi tên đỉnh (bỏ trống thì không ghi)
export function dagiac(n, ten = '', o = {}) {
  const R = o.R || 2, p = {}, sg = [], D = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'];
  for (let i = 0; i < n; i++) { const g = Math.PI / 2 + (o.xoay || 0) + (2 * Math.PI * i) / n; const k = ten[i] || 'v' + i; p[k] = [R * Math.cos(g), R * Math.sin(g), ...(ten[i] ? [D[((Math.round(g / (Math.PI / 4)) % 8) + 8) % 8]] : [])]; }
  const K = Object.keys(p); if (o.canh !== false) K.forEach((k, i) => sg.push(`${k} ${K[(i + 1) % n]}`));
  return { p, sg, u: 42, ...(o.tron && { ci: [[0, 0, R]] }) };
}
