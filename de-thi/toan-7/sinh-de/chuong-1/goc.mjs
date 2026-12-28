// Hình góc và đường thẳng song song (Chương III Toán 7)
const rad = (g) => (g * Math.PI) / 180, R = (v) => Math.round(v * 1e11) / 1e11;
const D8 = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'];
export const po = (g, r = 2.6, d, o = [0, 0]) => { const q = [R(o[0] + r * Math.cos(rad(g))), R(o[1] + r * Math.sin(rad(g)))]; return d ? [...q, d] : q; };
// ti({x:0,y:60}, r, gốc) → điểm cuối các tia, nhãn đặt ở đầu tia
export const ti = (m, r = 2.6, o = [0, 0]) => Object.fromEntries(Object.entries(m).map(([k, g]) => [k, po(g, r, D8[(((Math.round(g / 45) % 8) + 8) % 8)] + '!', o)]));
// SS: đường thẳng c (góc g so với phương ngang) cắt a (trên, tại A) và b (dưới, tại B). Đánh số góc: 1 dưới phải, 2 dưới trái, 3 trên trái, 4 trên phải.
// o: ten [A,B], dt [a,b,c], so 1 ghi số; gA/gB {số góc: 'nhãn'}; na, nb độ nghiêng của a, b; h khoảng cách; vA, vB góc vuông tại góc số ...
export function SS(o) {
  const g = o.g, h = o.h || 2, [A, B] = o.ten || ['A', 'B'], [a, b, c] = o.dt || ['a', 'b', 'c'], na = o.na || 0, nb = o.nb || 0, w = o.w || 2.6;
  const pB = [0, 0], pA = [R(h / Math.tan(rad(g))), h], p = {}, an = [], tx = [];
  p.Pa = po(na, w, 0, pA); p.Qa = po(na + 180, w, 0, pA); p.Pb = po(nb, w, 0, pB); p.Qb = po(nb + 180, w, 0, pB);
  p.Pc = po(g, 1.35, 0, pA); p.Qc = po(g + 180, 1.35, 0, pB);
  const put = (q, t) => t && tx.push([R(q[0]), R(q[1]), t]);
  const nh = (k, q, t, s) => { p[k] = [...q, s + '!']; };
  nh(a, p.Pa, a, 'e'); nh(b, p.Pb, b, 'e'); nh(c, p.Pc, c, g > 90 ? 'nw' : 'ne');
  const goc = (P, n, k) => { const L = { 1: [g + 180, n + 360], 2: [n + 180, g + 180], 3: [g, n + 180], 4: [n, g] }[k]; return (L[0] + L[1]) / 2; };
  const canh = { A: { 1: ['Pa', B], 2: ['Qa', B], 3: ['Qa', 'Pc'], 4: ['Pa', 'Pc'] }, B: { 1: ['Pb', 'Qc'], 2: ['Qb', 'Qc'], 3: ['Qb', A], 4: ['Pb', A] } };
  p[A] = [...pA, 'n!']; p[B] = [...pB, 'n!'];
  for (const [P, q, n, G, V] of [['A', pA, na, o.gA || {}, o.vA], ['B', pB, nb, o.gB || {}, o.vB]]) {
    const N = P === 'A' ? A : B, kb = [g > 90 ? 4 : 3, g > 90 ? 2 : 1].find((k) => !G[k]) || (g > 90 ? 4 : 3), big = goc(q, n, kb), wd = (k) => (k % 2 ? 180 - g + n : g - n);
    p[N] = [q[0], q[1]]; const v = po(big, o.so ? 0.78 : 0.42, 0, q); tx.push([R(v[0]), R(v[1]), N, 1]);
    if (o.so) for (const k of [1, 2, 3, 4]) if (!G[k]) { const e = po(goc(q, n, k), Math.max(0.36, 0.2 / Math.sin(rad(wd(k) / 2))), 0, q); tx.push([R(e[0]), R(e[1]), String(k)]); }
    for (const [k, t] of Object.entries(G)) an.push(`${canh[P][k][0]} ${N} ${canh[P][k][1]} ${t} 0.5`);
    if (V) an.push(`${canh[P][V][0]} ${N} ${canh[P][V][1]} v`);
  }
  return { p, sg: ['Qa Pa', 'Qb Pb', 'Qc Pc'], an, tx, u: o.u || 58, ...(o.them || {}) };
}

// tg(góc B, góc C, BC) → đỉnh A của tam giác có B(0;0), C(BC;0)
export const tg = (b, c, a) => po(b, (a * Math.sin(rad(c))) / Math.sin(rad(b + c)));
