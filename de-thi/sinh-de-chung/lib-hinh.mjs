// Thư viện vẽ hình SVG cho đề Toán 12 (bảng biến thiên, đồ thị, hình không gian).
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f1 = (v) => Math.round(v * 10) / 10;

export function text(x, y, s, o = {}) {
  return `<text x="${f1(x)}" y="${f1(y)}" font-family="Times New Roman" font-size="${o.size || 19}"${o.it === false ? '' : ' font-style="italic"'}${o.bold ? ' font-weight="bold"' : ''} text-anchor="${o.anchor || 'middle'}" dominant-baseline="middle" fill="${o.fill || '#000'}">${esc(s)}</text>`;
}
export function line(x1, y1, x2, y2, o = {}) {
  return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.8}"${o.dash ? ` stroke-dasharray="${o.dash === true ? '7 5' : o.dash}"` : ''} stroke-linecap="round"/>`;
}
export function head(x1, y1, x2, y2, o = {}) {
  const L = o.size || 11, W = (o.size || 11) * 0.42;
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const bx = x2 - ux * L, by = y2 - uy * L;
  return `<polygon points="${f1(x2)},${f1(y2)} ${f1(bx - uy * W)},${f1(by + ux * W)} ${f1(bx + uy * W)},${f1(by - ux * W)}" fill="${o.color || '#000'}"/>`;
}
export const arrow = (x1, y1, x2, y2, o = {}) => line(x1, y1, x2, y2, o) + head(x1, y1, x2, y2, o);
export const dot = (x, y, o = {}) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${o.r || 3.2}" fill="${o.color || '#000'}"/>`;
export function wrap(w, h, body, minX = 0, minY = 0) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f1(minX)} ${f1(minY)} ${f1(w)} ${f1(h)}" width="${Math.round(w)}" height="${Math.round(h)}"><rect x="${f1(minX)}" y="${f1(minY)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>${body}</svg>`;
}

// Bảng biến thiên. xs: nhãn của x; d: dãy dấu đạo hàm dài 2n-1 (vị trí chẵn tại các điểm: '', '0', '||');
// y: mỗi điểm {v, pos:'top'|'bot'} hoặc {L:{v,pos}, R:{v,pos}} tại điểm hàm không xác định.
export function bbt({ xs, d, y, w = 600, labels = ['x', "f′(x)", 'f(x)'] }) {
  const lc = 80, top = 10, r1 = 44, r2 = 44, r3 = 120, H = top + r1 + r2 + r3 + 10;
  const n = xs.length, x0 = lc + 42, x1 = w - 34;
  const X = (i) => x0 + (i * (x1 - x0)) / (n - 1);
  const yX = top + r1 / 2, yD = top + r1 + r2 / 2, yT = top + r1 + r2 + 24, yB = top + r1 + r2 + r3 - 22;
  let b = '';
  b += line(10, top, w - 10, top, { w: 1.4 }) + line(10, top + r1, w - 10, top + r1, { w: 1.4 }) + line(10, top + r1 + r2, w - 10, top + r1 + r2, { w: 1.4 });
  b += line(10, top + r1 + r2 + r3, w - 10, top + r1 + r2 + r3, { w: 1.4 });
  b += line(10, top, 10, top + r1 + r2 + r3, { w: 1.4 }) + line(w - 10, top, w - 10, top + r1 + r2 + r3, { w: 1.4 });
  b += line(lc, top, lc, top + r1 + r2 + r3, { w: 1.4 });
  b += text(lc / 2 + 5, yX, labels[0]) + text(lc / 2 + 5, yD, labels[1]) + text(lc / 2 + 5, (top + r1 + r2 + top + r1 + r2 + r3) / 2, labels[2]);
  xs.forEach((s, i) => { b += text(X(i), yX, s, { it: false }); });
  d.forEach((s, k) => {
    if (!s) return;
    const xx = k % 2 === 0 ? X(k / 2) : (X((k - 1) / 2) + X((k + 1) / 2)) / 2;
    if (s === '||') {
      b += line(xx - 3, top + r1, xx - 3, top + r1 + r2 + r3, { w: 1.4 }) + line(xx + 3, top + r1, xx + 3, top + r1 + r2 + r3, { w: 1.4 });
    } else b += text(xx, yD, s, { it: false, size: 21 });
  });
  const lvl = (p) => (p === 'top' ? yT : yB);
  // các mốc giá trị: mỗi mốc có x, ytext, phía (trái/phải) để nối mũi tên
  const marks = [];
  y.forEach((e, i) => {
    if (e.L) {
      b += text(X(i) - 9, lvl(e.L.pos), e.L.v, { it: false, anchor: 'end' });
      b += text(X(i) + 9, lvl(e.R.pos), e.R.v, { it: false, anchor: 'start' });
      marks.push({ x: X(i) - 9, pos: e.L.pos, side: 'L', w: 26 }, { x: X(i) + 9, pos: e.R.pos, side: 'R', w: 26 });
    } else {
      const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
      const xx = i === 0 ? X(i) - 14 : i === n - 1 ? X(i) + 14 : X(i);
      b += text(xx, lvl(e.pos), e.v, { it: false, anchor });
      marks.push({ x: xx, pos: e.pos, side: 'C', w: 14, anchor });
    }
  });
  // nối mũi tên giữa các mốc liên tiếp (bỏ qua cặp L-R tại cùng một điểm gián đoạn)
  for (let k = 0; k + 1 < marks.length; k++) {
    const a = marks[k], c = marks[k + 1];
    if (a.side === 'L' && c.side === 'R') continue;
    const ax = a.anchor === 'start' ? a.x + 30 : a.side === 'R' ? a.x + 30 : a.x + 18;
    const cx = c.anchor === 'end' ? c.x - 30 : c.side === 'L' ? c.x - 30 : c.x - 18;
    const ay = a.pos === 'top' ? yT + 12 : yB - 12, cy = c.pos === 'top' ? yT + 12 : yB - 12;
    b += arrow(ax, ay, cx, cy, { w: 1.5 });
  }
  return wrap(w, H, b);
}

// Đồ thị hàm số trên hệ trục Oxy.
export function graph(o) {
  const [x0, x1] = o.xr, [y0, y1] = o.yr, sx = o.sx, sy = o.sy || o.sx, pad = o.pad ?? 26;
  const W = (x1 - x0) * sx + 2 * pad, H = (y1 - y0) * sy + 2 * pad;
  const X = (x) => pad + (x - x0) * sx, Y = (y) => pad + (y1 - y) * sy;
  let b = '';
  b += arrow(X(x0) - 6, Y(0), X(x1) + 14, Y(0), { w: 1.3 }) + arrow(X(0), Y(y0) + 6, X(0), Y(y1) - 14, { w: 1.3 });
  b += text(X(x1) + 10, Y(0) + 16, 'x') + text(X(0) + 14, Y(y1) - 10, 'y') + text(X(0) + (o.oPos?.[0] ?? -11), Y(0) + (o.oPos?.[1] ?? 14), 'O');
  for (const v of o.vl || []) b += line(X(v), Y(y0), X(v), Y(y1), { dash: '6 5', w: 1.3 });
  for (const v of o.hl || []) b += line(X(x0), Y(v), X(x1), Y(v), { dash: '6 5', w: 1.3 });
  for (const [m, c, a = x0, z = x1] of o.ll || []) b += line(X(a), Y(m * a + c), X(z), Y(m * z + c), { dash: '6 5', w: 1.3 });
  for (const [x, y] of o.guides || []) b += line(X(x), Y(y), X(x), Y(0), { dash: '4 4', w: 1.1 }) + line(X(x), Y(y), X(0), Y(y), { dash: '4 4', w: 1.1 });
  for (const fn of o.fns) {
    const a = fn.dom?.[0] ?? x0, z = fn.dom?.[1] ?? x1, N = 600;
    let path = '', pen = false;
    for (let k = 0; k <= N; k++) {
      const x = a + ((z - a) * k) / N, y = fn.f(x);
      if (!Number.isFinite(y) || y < y0 - 0.02 || y > y1 + 0.02) { pen = false; continue; }
      path += `${pen ? 'L' : 'M'}${f1(X(x))},${f1(Y(y))} `; pen = true;
    }
    b += `<path d="${path}" fill="none" stroke="${fn.color || '#c0392b'}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  for (const t of o.xt || []) b += line(X(t.v), Y(0) - 4, X(t.v), Y(0) + 4, { w: 1.3 }) + text(X(t.v) + (t.dx || 0), Y(0) + (t.dy || 16), t.t, { it: false, size: 17 });
  for (const t of o.yt || []) b += line(X(0) - 4, Y(t.v), X(0) + 4, Y(t.v), { w: 1.3 }) + text(X(0) + (t.dx || -8), Y(t.v) + (t.dy || 0), t.t, { it: false, size: 17, anchor: t.anchor || 'end' });
  for (const [x, y] of o.dots || []) b += dot(X(x), Y(y));
  for (const [x, y, s, opt] of o.texts || []) b += text(X(x), Y(y), s, opt || {});
  return wrap(W, H, b);
}

// Hình vẽ từ các điểm trên mặt phẳng ảnh: pts {A:[x,y]}, segs [[P,Q,{dash,color,w}]], nhãn tự đặt ra xa tâm hình.
export function draw({ pts, segs = [], dots = [], labels, extra = '', pad = 30, hide = [] }) {
  const names = Object.keys(pts);
  const cx = names.reduce((s, k) => s + pts[k][0], 0) / names.length, cy = names.reduce((s, k) => s + pts[k][1], 0) / names.length;
  let b = '';
  for (const [p, q, o = {}] of segs) b += line(...pts[p], ...pts[q], o);
  for (const k of dots) b += dot(...pts[k]);
  const lab = labels || {};
  for (const k of names) {
    if (hide.includes(k) || lab[k] === null) continue;
    let off = lab[k];
    if (!off) { const dx = pts[k][0] - cx, dy = pts[k][1] - cy, d = Math.hypot(dx, dy) || 1; off = [(dx / d) * 17, (dy / d) * 17]; }
    b += text(pts[k][0] + off[0], pts[k][1] + off[1], k);
  }
  b += extra;
  const xs = names.map((k) => pts[k][0]), ys = names.map((k) => pts[k][1]);
  const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad, maxX = Math.max(...xs) + pad, maxY = Math.max(...ys) + pad;
  return wrap(maxX - minX, maxY - minY, b, minX, minY);
}

// Phép chiếu song song: điểm (x,y,z) → ảnh p = x·ex + y·ey + z·ez.
export const projector = (ex, ey, ez) => (x, y, z) => [x * ex[0] + y * ey[0] + z * ez[0], x * ex[1] + y * ey[1] + z * ez[1]];
export const mapPts = (P, obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, P(...v)]));
