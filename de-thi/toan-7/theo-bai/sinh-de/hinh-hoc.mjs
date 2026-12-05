// Thư viện vẽ hình phẳng SVG dùng chung cho các khuôn Toán 7 Chương IV (Bài 12–16).
// Tọa độ toán học (y hướng lên) → tự co giãn vào khung; hình đúng tỉ lệ với số đo góc / độ dài.
export const rad = (d) => (d * Math.PI) / 180;
export const P = (x, y) => ({ x, y });
export const add = (a, b) => P(a.x + b.x, a.y + b.y);
export const sub = (a, b) => P(a.x - b.x, a.y - b.y);
export const mul = (a, k) => P(a.x * k, a.y * k);
export const len = (a) => Math.hypot(a.x, a.y);
export const unit = (a) => mul(a, 1 / len(a));
export const dist = (a, b) => len(sub(a, b));
export const lerp = (a, b, t) => add(a, mul(sub(b, a), t));
export const angAt = (v, p, q) => { const a = unit(sub(p, v)), b = unit(sub(q, v)); return (Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y))) * 180) / Math.PI; };
// tam giác có đáy BC nằm ngang, góc B, C cho trước (độ), BC = base
export function triFromAngles(Bd, Cd, base = 10) {
  const Ad = 180 - Bd - Cd, AB = (base * Math.sin(rad(Cd))) / Math.sin(rad(Ad));
  return { A: P(AB * Math.cos(rad(Bd)), AB * Math.sin(rad(Bd))), B: P(0, 0), C: P(base, 0) };
}
// chân đường vuông góc từ p xuống đường thẳng ab
export const foot = (p, a, b) => { const d = sub(b, a), t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / (d.x * d.x + d.y * d.y); return add(a, mul(d, t)); };
// giao điểm tia phân giác góc tại v (tạo bởi vp, vq) với đoạn pq
export const bisectFoot = (v, p, q) => { const a = dist(v, p), b = dist(v, q); return lerp(p, q, a / (a + b)); };
export const incenter = (A, B, C) => { const a = dist(B, C), b = dist(A, C), c = dist(A, B), s = a + b + c; return P((a * A.x + b * B.x + c * C.x) / s, (a * A.y + b * B.y + c * C.y) / s); };

// Bản vẽ: gom đối tượng theo tọa độ toán, cuối cùng co giãn vào khung W×H
export class Fig {
  constructor(W = 440, H = 300, pad = 46) { Object.assign(this, { W, H, pad, items: [], pts: [] }); }
  fit(...ps) { this.pts.push(...ps); return this; }
  seg(a, b, o = {}) { this.fit(a, b); this.items.push({ t: 'seg', a, b, o }); return this; }
  poly(ps, o = {}) { this.fit(...ps); this.items.push({ t: 'poly', ps, o }); return this; }
  label(p, s, dir = null, o = {}) { this.items.push({ t: 'lab', p, s, dir, o }); return this; }
  // cung góc tại v giữa tia vp, vq; n cung; nhãn đặt trên tia phân giác
  arc(v, p, q, s = '', o = {}) { this.items.push({ t: 'arc', v, p, q, s, o }); return this; }
  right(v, p, q) { this.items.push({ t: 'right', v, p, q }); return this; }
  tick(a, b, n = 1) { this.items.push({ t: 'tick', a, b, n }); return this; }
  dot(p) { this.items.push({ t: 'dot', p }); return this; }
  text(p, s, o = {}) { this.items.push({ t: 'txt', p, s, o }); return this; }
  render() {
    const xs = this.pts.map((p) => p.x), ys = this.pts.map((p) => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min((this.W - 2 * this.pad) / (x1 - x0 || 1), (this.H - 2 * this.pad) / (y1 - y0 || 1));
    const ox = (this.W - k * (x1 - x0)) / 2, oy = (this.H - k * (y1 - y0)) / 2;
    const S = (p) => [ox + (p.x - x0) * k, this.H - (oy + (p.y - y0) * k)];
    const f = (v) => v.toFixed(1);
    const cen = this.pts.reduce((s, p) => add(s, p), P(0, 0)); const C0 = mul(cen, 1 / this.pts.length);
    let g = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.W} ${this.H}" font-family="Times New Roman" font-size="18"><rect width="${this.W}" height="${this.H}" fill="#fff"/>`;
    for (const it of this.items) {
      if (it.t === 'seg') { const [a, b] = [S(it.a), S(it.b)]; g += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${it.o.color ?? '#000'}" stroke-width="${it.o.w ?? 1.8}"${it.o.dash ? ' stroke-dasharray="6,4"' : ''}/>`; }
      if (it.t === 'poly') g += `<polygon points="${it.ps.map((p) => S(p).map(f).join(',')).join(' ')}" fill="${it.o.fill ?? '#cfe3ff'}" fill-opacity="${it.o.op ?? 0.5}" stroke="none"/>`;
      if (it.t === 'arc') {
        const [vx, vy] = S(it.v), a1 = Math.atan2(-(S(it.p)[1] - vy), S(it.p)[0] - vx), a2 = Math.atan2(-(S(it.q)[1] - vy), S(it.q)[0] - vx);
        let d = a2 - a1; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
        const r0 = it.o.r ?? 26, n = it.o.n ?? 1, col = it.o.color ?? '#1f4fa8';
        for (let i = 0; i < n; i++) { const r = r0 + i * 5, p1 = [vx + r * Math.cos(a1), vy - r * Math.sin(a1)], p2 = [vx + r * Math.cos(a1 + d), vy - r * Math.sin(a1 + d)]; g += `<path d="M${f(p1[0])},${f(p1[1])} A${r},${r} 0 0 ${d > 0 ? 0 : 1} ${f(p2[0])},${f(p2[1])}" fill="none" stroke="${col}" stroke-width="1.4"/>`; }
        if (it.s) { const m = a1 + d / 2, rr = r0 + (n - 1) * 5 + (it.o.lr ?? 16) + Math.max(0, 10 - Math.abs(d) * 8); g += `<text x="${f(vx + rr * Math.cos(m) + (it.o.dx ?? 0))}" y="${f(vy - rr * Math.sin(m) + 6 + (it.o.dy ?? 0))}" text-anchor="middle" font-size="16" fill="${col}"${it.o.it ? ' font-style="italic"' : ''}>${it.s}</text>`; }
      }
      if (it.t === 'right') { const [v, a, b] = [S(it.v), S(it.p), S(it.q)], u = (p) => { const dx = p[0] - v[0], dy = p[1] - v[1], l = Math.hypot(dx, dy); return [(dx / l) * 12, (dy / l) * 12]; }; const [ua, ub] = [u(a), u(b)]; g += `<path d="M${f(v[0] + ua[0])},${f(v[1] + ua[1])} L${f(v[0] + ua[0] + ub[0])},${f(v[1] + ua[1] + ub[1])} L${f(v[0] + ub[0])},${f(v[1] + ub[1])}" fill="none" stroke="#000" stroke-width="1.3"/>`; }
      if (it.t === 'tick') { const [a, b] = [S(it.a), S(it.b)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy * 7, ny = ux * 7; for (let i = 0; i < it.n; i++) { const o = (i - (it.n - 1) / 2) * 5; g += `<line x1="${f(m[0] + ux * o - nx)}" y1="${f(m[1] + uy * o - ny)}" x2="${f(m[0] + ux * o + nx)}" y2="${f(m[1] + uy * o + ny)}" stroke="#c0392b" stroke-width="1.6"/>`; } }
      if (it.t === 'dot') { const p = S(it.p); g += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" fill="#000"/>`; }
      if (it.t === 'lab') { // tên điểm: đẩy ra xa trọng tâm (hoặc theo hướng dir)
        const p = S(it.p), dirv = it.dir ? [it.dir.x, -it.dir.y] : (() => { const c = S(C0), dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; })();
        const l = Math.hypot(dirv[0], dirv[1]) || 1, r = it.o.r ?? 15; g += `<text x="${f(p[0] + (dirv[0] / l) * r)}" y="${f(p[1] + (dirv[1] / l) * r + 6)}" text-anchor="middle" font-style="italic" font-size="19">${it.s}</text>`;
      }
      if (it.t === 'slab') { const p = S(it.m), d = [it.dir.x, -it.dir.y]; g += `<text x="${f(p[0] + d[0] * 24)}" y="${f(p[1] + d[1] * 24 + 6)}" text-anchor="middle" font-size="16" fill="#1f4fa8">${it.s}</text>`; }
      if (it.t === 'txt') { const p = S(it.p); g += `<text x="${f(p[0] + (it.o.dx ?? 0))}" y="${f(p[1] + (it.o.dy ?? 0))}" text-anchor="middle" font-size="${it.o.size ?? 16}" fill="${it.o.color ?? '#000'}">${it.s}</text>`; }
    }
    return g + '</svg>\n';
  }
}
// vẽ tam giác cơ bản với nhãn đỉnh
export function triBase(F, A, B, C, names = ['A', 'B', 'C']) {
  F.seg(A, B).seg(B, C).seg(C, A).label(A, names[0]).label(B, names[1]).label(C, names[2]);
  return F;
}
export const deg = (v) => `${v}°`;
// ghi độ dài cạnh ab, đẩy ra xa điểm thứ ba c (phía ngoài tam giác)
export function sideLab(F, a, b, c, s) {
  const m = lerp(a, b, 0.5), d = sub(b, a), nrm = unit(P(-d.y, d.x)), toC = sub(c, m), sgn = nrm.x * toC.x + nrm.y * toC.y > 0 ? -1 : 1;
  F.items.push({ t: 'slab', m, dir: mul(nrm, sgn), s }); return F;
}
// phép biến hình: quay góc th (độ), có thể lật, rồi tịnh tiến
export const xform = (ps, th, flip) => ps.map((p) => { const q = flip ? P(-p.x, p.y) : p, c = Math.cos(rad(th)), s = Math.sin(rad(th)); return P(q.x * c - q.y * s, q.x * s + q.y * c); });
export function placeRight(ps1, ps2, gap) { // đặt ps2 bên phải ps1, cùng đáy
  const mx = Math.max(...ps1.map((p) => p.x)), mn = Math.min(...ps2.map((p) => p.x)), y1 = Math.min(...ps1.map((p) => p.y)), y2 = Math.min(...ps2.map((p) => p.y));
  return ps2.map((p) => P(p.x - mn + mx + gap, p.y - y2 + y1));
}
// Cặp tam giác bằng nhau: v1 = [đỉnh 0,1,2], names1/names2 (names2[i] ứng với names1[i]); đánh dấu cạnh bằng vạch.
export function pairTri(F, v1, names1, names2, o = {}) {
  const base = Math.max(...v1.map((p) => p.x)) - Math.min(...v1.map((p) => p.x));
  const v2 = placeRight(v1, xform(v1, o.rot ?? 0, o.flip ?? false), base * 0.35);
  for (const [v, nm] of [[v1, names1], [v2, names2]]) {
    F.seg(v[0], v[1]).seg(v[1], v[2]).seg(v[2], v[0]);
    const cen = mul(add(add(v[0], v[1]), v[2]), 1 / 3);
    v.forEach((p, i) => F.label(p, nm[i], sub(p, cen)));
    if (o.marks) { // đánh dấu riêng: t = [[i, j, số vạch]], a = [[đỉnh, số cung]]
      for (const [i, j, k] of o.marks.t ?? []) F.tick(v[i], v[j], k);
      for (const [k, cnt] of o.marks.a ?? []) F.arc(v[k], v[(k + 1) % 3], v[(k + 2) % 3], '', { r: 20, n: cnt, color: '#c0392b' });
    } else if (o.ticks !== false) { F.tick(v[0], v[1], 1); F.tick(v[1], v[2], 2); F.tick(v[2], v[0], 3); }
  }
  return { v1, v2 };
}
