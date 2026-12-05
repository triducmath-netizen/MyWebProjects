// Hình vẽ cho 3 đề Ôn tập học kì I — Toán 12.
import { bbt, graph, draw, projector, mapPts, text, line, arrow, dot, wrap, head } from '../../sinh-de-chung/lib-hinh.mjs';

const cubeV = (a = 1, b = 1, c = 1) => ({
  A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], "A'": [0, 0, c], "B'": [a, 0, c], "C'": [a, b, c], "D'": [0, b, c],
});
const boxEdges = (hidden) => {
  const E = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['D', "D'"]];
  return E.map(([p, q]) => [p, q, p === hidden || q === hidden ? { dash: true } : {}]);
};

export const H = {};

// ---------- MỨC ĐỘ 1 ----------
H['tb-cau-01'] = bbt({ xs: ['−∞', '−2', '1', '+∞'], d: ['', '+', '0', '−', '0', '+', ''],
  y: [{ v: '−∞', pos: 'bot' }, { v: '3', pos: 'top' }, { v: '−1', pos: 'bot' }, { v: '+∞', pos: 'top' }] });

H['tb-cau-05'] = graph({ xr: [-2.3, 2.4], yr: [-3.3, 4.6], sx: 62, sy: 44,
  fns: [{ f: (x) => -(x ** 3) + 3 * x + 1 }], guides: [[1, 3], [-1, -1]], dots: [[1, 3], [-1, -1], [0, 1]],
  xt: [{ v: 1, t: '1', dy: 16, dx: 6 }, { v: -1, t: '−1', dy: -14 }], yt: [{ v: 3, t: '3' }, { v: 1, t: '1', dx: 14, dy: -10, anchor: 'start' }, { v: -1, t: '−1', dx: 8, anchor: 'start' }] });

{
  const P = projector([150, 0], [62, -48], [26, -125]);
  H['tb-cau-09'] = draw({ pts: mapPts(P, cubeV()), segs: boxEdges('D'),
    labels: { A: [-14, 12], B: [14, 12], C: [16, 4], D: [-16, -4], "A'": [-16, -4], "B'": [14, 10], "C'": [16, -6], "D'": [-10, -14] } });
}

{ // hình lập phương cạnh 2 gắn hệ trục
  const P = projector([-27, 27], [64, 0], [0, -64]);
  const pts = mapPts(P, { ...cubeV(2, 2, 2), X: [3.3, 0, 0], Y: [0, 3.3, 0], Z: [0, 0, 3.1] });
  const segs = boxEdges('A').concat([['B', 'X'], ['D', 'Y'], ["A'", 'Z']]);
  let extra = head(...pts.B, ...pts.X) + head(...pts.D, ...pts.Y) + head(...pts["A'"], ...pts.Z);
  extra += text(pts.X[0] - 6, pts.X[1] + 16, 'x') + text(pts.Y[0] + 4, pts.Y[1] + 17, 'y') + text(pts.Z[0] + 14, pts.Z[1] + 4, 'z');
  H['tb-cau-16'] = draw({ pts, segs, hide: ['X', 'Y', 'Z'], extra,
    labels: { A: [-20, -10], B: [-14, 6], C: [6, 16], D: [10, 15], "A'": [-18, -8], "B'": [-16, 4], "C'": [14, 10], "D'": [12, -12] } });
}

{ // tấm bìa cắt góc
  const s = 22, a = 12 * s, x = 2.4 * s, o = 30;
  let b = `<rect x="${o}" y="${o}" width="${a}" height="${a}" fill="#f4ead2" stroke="#000" stroke-width="1.8"/>`;
  for (const [cx, cy] of [[o, o], [o + a - x, o], [o, o + a - x], [o + a - x, o + a - x]]) b += `<rect x="${cx}" y="${cy}" width="${x}" height="${x}" fill="#fff" stroke="#000" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  b += `<rect x="${o + x}" y="${o + x}" width="${a - 2 * x}" height="${a - 2 * x}" fill="none" stroke="#555" stroke-width="1.2" stroke-dasharray="7 5"/>`;
  b += text(o + x / 2, o - 12, 'x') + text(o - 14, o + x / 2, 'x') + text(o + a / 2, o + a + 20, '12 cm', { it: false });
  H['tb-cau-18'] = wrap(a + 2 * o, a + 2 * o + 14, b);
}

// ---------- MỨC ĐỘ 2 ----------
H['kha-cau-02'] = graph({ xr: [-2.7, 3.5], yr: [-4.6, 4.6], sx: 58, sy: 30,
  fns: [{ f: (x) => (-(x + 2) * x * x * (x - 3)) / 4 }],
  xt: [{ v: -2, t: '−2', dx: -10, dy: -14 }, { v: 3, t: '3', dx: 8, dy: -14 }], texts: [[-1.5, 3.2, 'y = f′(x)', { size: 18 }]] });

H['kha-cau-05'] = graph({ xr: [-3.6, 4.6], yr: [-3.6, 6.8], sx: 44, sy: 34,
  fns: [{ f: (x) => (2 * x + 1) / (x - 1), dom: [-3.6, 0.999] }, { f: (x) => (2 * x + 1) / (x - 1), dom: [1.001, 4.6] }],
  vl: [1], hl: [2], dots: [[0, -1]], oPos: [11, 14],
  xt: [{ v: 1, t: '1', dx: 9, dy: 15 }], yt: [{ v: 2, t: '2', dx: -8, dy: -11 }, { v: -1, t: '−1', dx: 10, dy: 2, anchor: 'start' }] });

H['kha-cau-09'] = draw({ pts: { A: [140, 15], B: [30, 220], C: [160, 290], D: [340, 200] },
  segs: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }]],
  extra: (() => { const G = [(30 + 160 + 340) / 3, (220 + 290 + 200) / 3]; return line(140, 15, ...G, { dash: true, color: '#1f5fa8' }) + dot(...G) + text(G[0] + 4, G[1] + 17, 'G'); })(),
  labels: { A: [0, -14], B: [-14, 4], C: [0, 17], D: [15, 0] } });

{
  const P = projector([145, 0], [58, -46], [0, -145]);
  const pts = mapPts(P, cubeV());
  H['kha-cau-10'] = draw({ pts, segs: boxEdges('D').concat([['A', 'C', { dash: true, color: '#1f5fa8' }], ["A'", 'D', { dash: true, color: '#1f5fa8' }]]),
    labels: { A: [-14, 12], B: [14, 12], C: [16, 4], D: [12, -13], "A'": [-16, -4], "B'": [14, 10], "C'": [16, -6], "D'": [-10, -14] } });
}

H['kha-cau-13'] = bbt({ xs: ['−∞', '−1', '1', '3', '+∞'], d: ['', '+', '0', '−', '||', '−', '0', '+', ''],
  y: [{ v: '−∞', pos: 'bot' }, { v: '−2', pos: 'top' }, { L: { v: '−∞', pos: 'bot' }, R: { v: '+∞', pos: 'top' } }, { v: '6', pos: 'bot' }, { v: '+∞', pos: 'top' }], w: 640 });

{ // căn phòng
  const P = projector([52, 0], [24, -17], [0, -58]);
  const pts = mapPts(P, { O: [0, 0, 0], E1: [6, 0, 0], E2: [6, 4, 0], E3: [0, 4, 0], P: [0, 0, 3], F1: [6, 0, 3], F2: [6, 4, 3], F3: [0, 4, 3], I: [3, 2, 3], L: [3, 2, 2], M: [6, 4, 0], X: [7.3, 0, 0], Y: [0, 5.6, 0], Z: [0, 0, 4.1] });
  const segs = [['O', 'E1'], ['E1', 'E2'], ['E2', 'E3', { dash: true }], ['E3', 'O', { dash: true }], ['P', 'F1'], ['F1', 'F2'], ['F2', 'F3'], ['F3', 'P'],
    ['O', 'P'], ['E1', 'F1'], ['E2', 'F2'], ['E3', 'F3', { dash: true }], ['E1', 'X'], ['E3', 'Y'], ['P', 'Z'], ['I', 'L', { w: 1.3 }],
    ['P', 'L', { dash: '3 4', color: '#1f5fa8', w: 1.4 }], ['P', 'M', { dash: '3 4', color: '#1f5fa8', w: 1.4 }]];
  let extra = head(...pts.E1, ...pts.X) + head(...pts.E3, ...pts.Y) + head(...pts.P, ...pts.Z);
  extra += text(pts.X[0] + 2, pts.X[1] + 17, 'x') + text(pts.Y[0] + 13, pts.Y[1] + 4, 'y') + text(pts.Z[0] + 14, pts.Z[1] + 2, 'z');
  extra += `<circle cx="${pts.L[0]}" cy="${pts.L[1] + 7}" r="7" fill="#f1c40f" stroke="#000" stroke-width="1"/>`;
  extra += text((pts.O[0] + pts.E1[0]) / 2, pts.O[1] + 17, '6 m', { it: false, size: 16 }) + text((pts.E1[0] + pts.E2[0]) / 2 + 22, (pts.E1[1] + pts.E2[1]) / 2 + 6, '4 m', { it: false, size: 16 }) + text(pts.O[0] - 22, (pts.O[1] + pts.P[1]) / 2, '3 m', { it: false, size: 16 });
  H['kha-cau-15'] = draw({ pts, segs, dots: ['P', 'M', 'L'], hide: ['E1', 'E2', 'E3', 'F1', 'F2', 'F3', 'I', 'X', 'Y', 'Z'],
    labels: { O: [-12, 12], P: [-14, -10], L: [16, 6], M: [12, 12] }, extra, pad: 48 });
}

// ---------- MỨC ĐỘ 3 ----------
{ // hải đăng
  const s = 46, o = 70, Hx = o, by = 230, A = [Hx, by - 4 * s], B = [Hx + 7 * s, by], M = [Hx + 3.6 * s, by];
  let b = `<rect x="${o - 40}" y="10" width="${7 * s + 80}" height="${by - 10}" fill="#dceefb"/>`;
  b += `<rect x="${o - 40}" y="${by}" width="${7 * s + 80}" height="62" fill="#f3e3b3"/>`;
  b += line(o - 40, by, o + 7 * s + 40, by, { w: 2 });
  b += line(...A, Hx, by, { dash: true }) + line(...A, ...M, { color: '#1f5fa8', w: 2 }) + line(...M, ...B, { color: '#1f5fa8', w: 2 });
  b += `<polyline points="${Hx},${by - 12} ${Hx + 12},${by - 12} ${Hx + 12},${by}" fill="none" stroke="#000" stroke-width="1.2"/>`;
  b += dot(...A) + dot(Hx, by) + dot(...M) + dot(...B);
  b += text(A[0] + 14, A[1] - 6, 'A') + text(Hx - 12, by + 16, 'H') + text(M[0], by + 16, 'M') + text(B[0] + 12, by + 16, 'B');
  b += text(Hx - 28, (A[1] + by) / 2, '4 km', { it: false, size: 16 }) + text((Hx + M[0]) / 2, by - 13, 'x', { size: 18 });
  b += arrow(Hx + 60, by + 42, Hx, by + 42, { w: 1.2, size: 8 }) + arrow(B[0] - 60, by + 42, B[0], by + 42, { w: 1.2, size: 8 }) + line(Hx + 60, by + 42, B[0] - 60, by + 42, { w: 1.2 });
  b += `<rect x="${(Hx + B[0]) / 2 - 24}" y="${by + 32}" width="48" height="20" fill="#f3e3b3"/>` + text((Hx + B[0]) / 2, by + 42, '7 km', { it: false, size: 16 });
  b += text(A[0] + 170, 34, 'Biển', { it: false, size: 16 }) + text(B[0] - 4, by - 14, 'Bờ biển', { it: false, size: 15 });
  H['gioi-cau-04'] = wrap(7 * s + 110, by + 66, b);
}

H['gioi-cau-05'] = graph({ xr: [-2.5, 3.4], yr: [-6.4, 8.9], sx: 52, sy: 17,
  fns: [{ f: (x) => -(x ** 3) + 1.5 * x * x + 6 * x - 2 }], guides: [[-1, -5.5], [2, 8]],
  xt: [{ v: -1, t: '−1', dy: -14 }, { v: 2, t: '2', dy: 16, dx: 8 }] });

H['gioi-cau-09'] = draw({ pts: { A: [165, 15], B: [35, 225], C: [190, 290], D: [330, 200], M: [100, 120], N: [260, 245] },
  segs: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }], ['M', 'N', { dash: true, color: '#1f5fa8' }]],
  dots: ['M', 'N'], labels: { A: [0, -14], B: [-14, 4], C: [0, 17], D: [15, 0], M: [-16, -2], N: [8, 16] } });

{
  const P = projector([-46, 40], [165, 0], [0, -118]);
  const pts = mapPts(P, { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], S: [0, 0, Math.SQRT2] });
  H['gioi-cau-10'] = draw({ pts, segs: [['S', 'A', { dash: true }], ['A', 'B', { dash: true }], ['A', 'D', { dash: true }], ['B', 'C'], ['C', 'D'], ['S', 'B'], ['S', 'C'], ['S', 'D']],
    labels: { S: [0, -14], A: [-14, -14], B: [-12, 10], C: [8, 15], D: [15, 4] } });
}

H['gioi-cau-13'] = graph({ xr: [-2.3, 2.4], yr: [-3.3, 4.6], sx: 62, sy: 44,
  fns: [{ f: (x) => x ** 3 - 3 * x + 1 }], guides: [[-1, 3], [1, -1]], dots: [[-1, 3], [1, -1], [0, 1]],
  xt: [{ v: -1, t: '−1', dy: 16, dx: -8 }, { v: 1, t: '1', dy: -14 }], yt: [{ v: 3, t: '3', dx: 8, anchor: 'start' }, { v: 1, t: '1', dx: -8, dy: -10 }, { v: -1, t: '−1', dx: -8 }] });

{ // đèn treo bởi ba dây
  const cx = 200, cy = 60, rx = 150, ry = 38, O = [200, 220];
  const ang = [200, 320, 80].map((d) => (d * Math.PI) / 180);
  const T = ang.map((t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
  let b = `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 25}" ry="${ry + 12}" fill="#eeeeee" stroke="#000" stroke-width="1.5"/>`;
  b += `<polygon points="${T.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#777" stroke-width="1" stroke-dasharray="4 4"/>`;
  T.forEach((p, i) => { b += line(...p, ...O, { w: 1.8 }) + dot(...p) + text(p[0] + (i === 0 ? -14 : i === 1 ? 6 : 16), p[1] + (i === 2 ? 10 : -12), ['A', 'B', 'C'][i]); });
  b += line(cx, cy, ...O, { dash: true, color: '#1f5fa8' }) + dot(cx, cy) + text(cx + 14, cy - 8, 'I');
  { const u = [T[0][0] - O[0], T[0][1] - O[1]], d = Math.hypot(...u), e = [O[0] + 46 * u[0] / d, O[1] + 46 * u[1] / d];
    b += `<path d="M ${O[0]} ${O[1] - 46} A 46 46 0 0 0 ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="#c0392b" stroke-width="1.6"/>`;
    const m = [u[0] / d, u[1] / d - 1], dm = Math.hypot(...m);
    b += text(O[0] + 64 * m[0] / dm, O[1] + 64 * m[1] / dm, '30°', { it: false, size: 16, fill: '#c0392b' }); }
  b += dot(...O) + text(O[0] - 16, O[1] - 2, 'O');
  b += `<path d="M ${O[0] - 30} ${O[1] + 30} Q ${O[0]} ${O[1] - 4} ${O[0] + 30} ${O[1] + 30} Z" fill="#f1c40f" stroke="#000" stroke-width="1.2"/>` + line(O[0], O[1], O[0], O[1] + 6);
  b += arrow(O[0], O[1] + 34, O[0], O[1] + 95, { color: '#c0392b', w: 2 }) + text(O[0] + 16, O[1] + 88, 'P', { fill: '#c0392b' });
  H['gioi-cau-15'] = wrap(400, 330, b);
}

{ // cửa sổ
  const r = 80, o = 30, h = 120;
  let b = `<path d="M ${o} ${o + r} A ${r} ${r} 0 0 1 ${o + 2 * r} ${o + r} L ${o + 2 * r} ${o + r + h} L ${o} ${o + r + h} Z" fill="#e3f1fb" stroke="#000" stroke-width="2"/>`;
  b += line(o, o + r, o + 2 * r, o + r, { w: 1.3 }) + line(o + r, o + r, o + r + r * Math.cos(-0.9), o + r + r * Math.sin(-0.9), { w: 1.3, dash: '5 4' }) + dot(o + r, o + r);
  b += text(o + r + 30, o + r - 30, 'r') + text(o + r, o + r + h + 18, '2r') + text(o + 2 * r + 16, o + r + h / 2, 'h');
  H['gioi-cau-18'] = wrap(2 * r + 2 * o + 10, r + h + 2 * o + 10, b);
}

{ // hai cột và sợi dây
  const P = projector([0, 0], [13, 0], [0, -11]);
  const Q = (x, y, z) => [x * 10 + y * 7, -x * 5 + y * 5 - z * 11];
  const pts = { O: Q(0, 0, 0), A: Q(0, 0, 12), H: Q(12, 16, 0), B: Q(12, 16, 9), M: Q(6.86, 9.14, 0) };
  void P;
  let extra = `<polygon points="${[Q(-3, -2, 0), Q(16, -2, 0), Q(16, 19, 0), Q(-3, 19, 0)].map((p) => p.join(',')).join(' ')}" fill="#e8f3e0" stroke="#7a9d6a" stroke-width="1"/>`;
  const body = draw({ pts, segs: [['O', 'A', { w: 4, color: '#555' }], ['H', 'B', { w: 4, color: '#555' }], ['A', 'M', { dash: true, color: '#1f5fa8' }], ['M', 'B', { dash: true, color: '#1f5fa8' }]],
    dots: ['A', 'B', 'M', 'O', 'H'], labels: { O: [-14, 8], A: [-14, -4], H: [14, 8], B: [14, -6], M: [0, 17] },
    extra: text(pts.O[0] - 26, (pts.O[1] + pts.A[1]) / 2, '12 m', { it: false, size: 15 }) + text(pts.H[0] + 26, (pts.H[1] + pts.B[1]) / 2, '9 m', { it: false, size: 15 }), pad: 60 });
  H['gioi-cau-20'] = body.replace('fill="#fff"/>', `fill="#fff"/>${extra}`);
}

H['gioi-cau-21'] = draw({ pts: { A: [140, 15], B: [30, 220], C: [160, 290], D: [340, 200] },
  segs: [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['C', 'D'], ['B', 'D', { dash: true }]],
  extra: (() => {
    const G = [(30 + 160 + 340) / 3, (220 + 290 + 200) / 3], M = [140 + 0.75 * (G[0] - 140), 15 + 0.75 * (G[1] - 15)];
    return line(140, 15, ...G, { dash: true, color: '#1f5fa8' }) + dot(...G) + dot(...M) + text(G[0] + 4, G[1] + 17, 'G') + text(M[0] - 15, M[1] - 2, 'M');
  })(),
  labels: { A: [0, -14], B: [-14, 4], C: [0, 17], D: [15, 0] } });
