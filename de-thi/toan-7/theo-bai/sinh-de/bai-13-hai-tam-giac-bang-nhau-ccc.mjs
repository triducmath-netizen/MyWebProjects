#!/usr/bin/env node
// Sinh 20 đề cho Toán 7 · Bài 13. Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất của tam giác.
// Phạm vi: SGK KNTT tr. 63–67 + Bài 12 + Chương III. Không dùng c.g.c, g.c.g, tam giác cân.
//   node sinh-de/bai-13-hai-tam-giac-bang-nhau-ccc.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, add, sub, mul, unit, lerp, angAt, triFromAngles, Fig, pairTri, sideLab, xform } from './hinh-hoc.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'bai-13';
const HINH = resolve(here, '..', 'hinh', DIRNAME);
mkdirSync(HINH, { recursive: true });
const [out1, out2, seedArg] = process.argv.slice(2);
const R = String.raw;
const seed0 = Number(seedArg ?? 20261129);
const seeds = Array.from({ length: 23 }, (_, i) => (seed0 + i * 7919) % 2147483648);
let cur = 0;
const rnd = () => { seeds[cur] = (seeds[cur] * 1103515245 + 12345) % 2147483648; return seeds[cur] / 2147483648; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const TF = (b) => (b ? 'Đúng' : 'Sai');
const ok = (...as) => as.every((a) => a >= 25 && a <= 115);
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
const uniqW = (c, a) => [...new Set(a.filter((x) => Number.isFinite(x) && x > 0 && x !== c))];
function valQ(correct, wrongs, idx, unit) { // unit: '°' hoặc ' cm'
  if (wrongs.length < 3) return null;
  const o = place([correct, correct], wrongs.slice(0, 3).map((w) => [w, w]), idx); if (!o) return null;
  return { options: o.map((x) => (unit === '°' ? R`$${x[0]}^\circ$` : `$${String(x[0]).replace('.', '{,}')}$ cm`)), answer: idx, _v: o.map((x) => x[0]) };
}
const vq = (q, expr) => `[${q._v}].indexOf(${expr})`;
function textQ(correct, wrongs, idx) {
  const o = place([correct], wrongs.slice(0, 3).map((w) => [w]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _o: o.map((x) => x[0]) };
}
const fig = (n, c) => `de-${String(n).padStart(2, '0')}-cau-${c}.svg`;
const imgPath = (n, c) => `../hinh/${DIRNAME}/${fig(n, c)}`;
const save = (n, c, F) => writeFileSync(resolve(HINH, fig(n, c)), F.render());
const NS = [['A', 'B', 'C'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['H', 'I', 'K'], ['Q', 'R', 'S']];
const two = () => { const [x, y] = shuffle(NS).slice(0, 2); return [x, y]; };
const h = (x) => R`\widehat{${x}}`, g1 = (x) => R`\hat{${x}}`, D_ = (v) => R`${v}^\circ`, lab = (v) => `${v}°`;
const tri = (s) => R`\Delta ${s}`;
const cm = (v) => `${v} cm`;
// tam giác biết ba cạnh: a = BC, b = CA, c = AB → [A, B, C]
function triSides(a, b, c) { const x = (c * c - b * b + a * a) / (2 * a), y = Math.sqrt(c * c - x * x); return [P(x, y), P(0, 0), P(a, 0)]; }
const angOk = (v) => ok(angAt(v[0], v[1], v[2]), angAt(v[1], v[0], v[2]), angAt(v[2], v[0], v[1]));
function sides3() { // ba cạnh nguyên, tam giác không quá dẹt
  for (;;) { const a = int(4, 12), b = int(4, 12), c = int(4, 12); if (a + b <= c || a + c <= b || b + c <= a || new Set([a, b, c]).size < 3) continue; const v = triSides(a, b, c); if (angOk(v)) return [a, b, c, v]; }
}
const pairFig = (v, nm1, nm2) => { const F = new Fig(520, 260); const r = pairTri(F, v, nm1, nm2, { flip: pick([true, false]), rot: pick([0, 20, -20, 35, -35]) }); return [F, r]; };
// hình diều: trục AC nằm ngang, aA = góc BAC, aC = góc BCA; D đối xứng B qua AC
function kite(aA, aC) { const t = triFromAngles(aA, aC); return { A: t.B, C: t.C, B: t.A, D: P(t.A.x, -t.A.y) }; }

const T = {};
// 1. Cạnh tương ứng
T[1] = (n, idx) => {
  const [X, Y] = two(), [i, j] = shuffle([0, 1, 2]).slice(0, 2), k = 3 - i - j;
  const corr = `${Y[i]}${Y[j]}`, wr = [`${Y[i]}${Y[k]}`, `${Y[j]}${Y[k]}`, `${X[i]}${X[k]}`];
  const q = textQ(`$${corr}$`, wr.map((s) => `$${s}$`), idx); if (!q) return null;
  const b = int(40, 75), c = int(40, 75); if (!ok(180 - b - c)) return null; const t = triFromAngles(b, c);
  const [F] = pairFig([t.A, t.B, t.C], X, Y);
  return { ...q, _mkey: `${X}${Y}${i}${j}`, image: imgPath(n, 1), _fig: () => save(n, 1, F), verify: `${JSON.stringify(q._o)}.indexOf('$${corr}$')`,
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$ (hình bên). Cạnh tương ứng với cạnh $${X[i]}${X[j]}$ là`,
    explanation: R`Theo thứ tự đỉnh trong kí hiệu: $${X[0]}$ ứng với $${Y[0]}$, $${X[1]}$ ứng với $${Y[1]}$, $${X[2]}$ ứng với $${Y[2]}$. Vậy cạnh $${X[i]}${X[j]}$ tương ứng với cạnh $${corr}$.` };
};
// 2. Góc tương ứng
T[2] = (n, idx) => {
  const [X, Y] = two(), i = int(0, 2), others = [0, 1, 2].filter((x) => x !== i);
  const corr = g1(Y[i]), wr = [g1(Y[others[0]]), g1(Y[others[1]]), g1(X[others[0]])];
  const q = textQ(`$${corr}$`, wr.map((s) => `$${s}$`), idx); if (!q) return null;
  const b = int(40, 75), c = int(40, 75); if (!ok(180 - b - c)) return null; const t = triFromAngles(b, c);
  const [F] = pairFig([t.A, t.B, t.C], X, Y);
  return { ...q, _mkey: `${X}${Y}${i}`, image: imgPath(n, 2), _fig: () => save(n, 2, F), verify: `${JSON.stringify(q._o)}.indexOf('$${corr.replace(/\\/g, '\\\\')}$')`,
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$ (hình bên). Góc tương ứng với góc $${X[i]}$ là`,
    explanation: R`Đỉnh $${X[i]}$ đứng ở vị trí thứ ${i + 1} trong $${tri(X.join(''))}$, ứng với đỉnh $${Y[i]}$ ở vị trí thứ ${i + 1} trong $${tri(Y.join(''))}$. Vậy $${g1(X[i])} = ${corr}$.` };
};
// 3. Viết đúng kí hiệu từ hình (SGK 4.4)
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
T[3] = (n, idx) => {
  const [X, Y0] = two(), pm = pick(PERMS), Y = pm.map((k) => Y0[k]); // Y[i]: tên đỉnh ứng với X[i]
  const sg = pick(PERMS), L = sg.map((k) => X[k]).join(''), Rr = sg.map((k) => Y[k]).join('');
  const wrongR = shuffle(PERMS.filter((p) => p.map((k) => Y[k]).join('') !== Rr)).slice(0, 3).map((p) => p.map((k) => Y[k]).join(''));
  const q = textQ(`$${tri(L)} = ${tri(Rr)}$`, wrongR.map((s) => `$${tri(L)} = ${tri(s)}$`), idx); if (!q) return null;
  const b = int(35, 80), c = int(35, 80); if (!ok(180 - b - c) || Math.abs(b - c) < 8) return null; const t = triFromAngles(b, c);
  const [F] = pairFig([t.A, t.B, t.C], X, Y);
  const map = Object.fromEntries(X.map((x, i) => [x, Y[i]]));
  return { ...q, _mkey: `${X}${Y}${sg}`, image: imgPath(n, 3), _fig: () => save(n, 3, F),
    verify: `(()=>{const m=${JSON.stringify(map)};const o=${JSON.stringify(q._o)};return o.findIndex(t=>{const s=t.replace(/[$\\\\]|Delta/g,'').split('=').map(x=>x.trim());return [...s[0]].map(c=>m[c]).join('')===s[1];});})()`,
    prompt: R`Cho hai tam giác có các cạnh bằng nhau được đánh dấu như hình bên. Khẳng định nào sau đây đúng?`,
    explanation: R`Theo các vạch đánh dấu: $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$, $${X[2]}${X[0]} = ${Y[2]}${Y[0]}$ nên các đỉnh tương ứng là $${X[0]}$ – $${Y[0]}$, $${X[1]}$ – $${Y[1]}$, $${X[2]}$ – $${Y[2]}$. Viết đúng thứ tự: $${tri(L)} = ${tri(Rr)}$.` };
};
// 4. Độ dài cạnh tương ứng
T[4] = (n, idx) => {
  const [X, Y] = two(), [a, b, c, v] = sides3(), i = int(0, 2); // i: hỏi cạnh nào của Y
  const sideN = [[1, 2], [2, 0], [0, 1]], L = [a, b, c], ans = L[i];
  const q = valQ(ans, uniqW(ans, [L[(i + 1) % 3], L[(i + 2) % 3], ans + 1, ans - 1]), idx, ' cm'); if (!q) return null;
  const [F, r] = pairFig(v, X, Y); [[1, 2, 0], [2, 0, 1], [0, 1, 2]].forEach(([p, s, o], k) => sideLab(F, r.v1[p], r.v1[s], r.v1[o], cm(L[k])));
  const [p, s] = sideN[i];
  return { ...q, _mkey: `${a},${b},${c},${i}`, image: imgPath(n, 4), _fig: () => save(n, 4, F), verify: vq(q, `${ans}`),
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$, độ dài các cạnh của tam giác $${X.join('')}$ như hình bên. Độ dài cạnh $${Y[p]}${Y[s]}$ là`,
    explanation: R`Cạnh $${Y[p]}${Y[s]}$ tương ứng với cạnh $${X[p]}${X[s]}$ nên $${Y[p]}${Y[s]} = ${X[p]}${X[s]} = ${ans}$ cm.` };
};
// 5. Góc tương ứng qua tổng ba góc (Luyện tập 1)
T[5] = (n, idx) => {
  const [X, Y] = two(), b = 5 * int(6, 18), c = 5 * int(6, 18), a = 180 - b - c; if (!ok(a, b, c) || a < 40) return null;
  const q = valQ(a, uniqW(a, [b, c, b + c, 180 - b]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const t = triFromAngles(b, c), [F, r] = pairFig([t.A, t.B, t.C], X, Y);
  F.arc(r.v1[1], r.v1[2], r.v1[0], lab(b)).arc(r.v1[2], r.v1[0], r.v1[1], lab(c)).arc(r.v2[0], r.v2[1], r.v2[2], '?');
  return { ...q, _mkey: `${b},${c}`, image: imgPath(n, 5), _fig: () => save(n, 5, F), verify: vq(q, `180-${b}-${c}`),
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$ như hình bên, biết $${g1(X[1])} = ${D_(b)}$, $${g1(X[2])} = ${D_(c)}$. Số đo góc $${h(Y[1] + Y[0] + Y[2])}$ là`,
    explanation: R`$${g1(X[0])} = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)}$. Vì $${tri(X.join(''))} = ${tri(Y.join(''))}$ nên $${h(Y[1] + Y[0] + Y[2])} = ${g1(X[0])} = ${D_(a)}$.` };
};
// 6. Chu vi qua các cạnh tương ứng
T[6] = (n, idx) => {
  const [X, Y] = two(), [a, b, c, v] = sides3(), p = a + b + c; // a = X1X2, b = X2X0, c = X0X1
  const q = valQ(p, uniqW(p, [b + c, 2 * p, a + c, p + 1]), idx, ' cm'); if (!q) return null;
  const [F, r] = pairFig(v, X, Y); sideLab(F, r.v1[0], r.v1[1], r.v1[2], cm(c)); sideLab(F, r.v2[1], r.v2[2], r.v2[0], cm(a)); sideLab(F, r.v2[2], r.v2[0], r.v2[1], cm(b));
  return { ...q, _mkey: `${a},${b},${c}`, image: imgPath(n, 6), _fig: () => save(n, 6, F), verify: vq(q, `${a}+${b}+${c}`),
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$ với $${X[0]}${X[1]} = ${c}$ cm, $${Y[1]}${Y[2]} = ${a}$ cm, $${Y[2]}${Y[0]} = ${b}$ cm (hình bên). Chu vi tam giác $${X.join('')}$ là`,
    explanation: R`$${X[1]}${X[2]} = ${Y[1]}${Y[2]} = ${a}$ cm, $${X[2]}${X[0]} = ${Y[2]}${Y[0]} = ${b}$ cm. Chu vi tam giác $${X.join('')}$ là $${c} + ${a} + ${b} = ${p}$ (cm).` };
};
// 7. Nhận ra cặp tam giác bằng nhau theo c.c.c (H.4.15)
T[7] = (n, idx) => {
  const names = shuffle(NS).slice(0, 3), [a, b, c] = sides3(), c2 = c + pick([-1, 1]);
  const vs = [triSides(a, b, c), triSides(b, c, a), triSides(a, b, c2)]; if (!angOk(vs[2]) || c2 === a || c2 === b) return null;
  const slot = shuffle([0, 1, 2]), L = [[a, b, c], [b, c, a], [a, b, c2]]; // slot[k]: vị trí vẽ của tam giác k
  const tri3 = [null, null, null]; slot.forEach((pos, k) => { tri3[pos] = k; });
  const F = new Fig(600, 240); let x0 = 0;
  for (let pos = 0; pos < 3; pos++) {
    const k = tri3[pos], vv = xform(vs[k], pick([0, 15, -15]), false), mn = Math.min(...vv.map((p) => p.x)), mx = Math.max(...vv.map((p) => p.x)), w = vv.map((p) => P(p.x - mn + x0, p.y));
    F.seg(w[0], w[1]).seg(w[1], w[2]).seg(w[2], w[0]); const cen = mul(add(add(w[0], w[1]), w[2]), 1 / 3); w.forEach((p, i) => F.label(p, names[pos][i], sub(p, cen)));
    [[1, 2, 0], [2, 0, 1], [0, 1, 2]].forEach(([p, s, o], j) => sideLab(F, w[p], w[s], w[o], String(L[k][j])));
    x0 += mx - mn + 3.5;
  }
  const nameOf = (pos) => tri(names[pos].join('')), pA = slot[0], pB = slot[1], pC = slot[2];
  const corr = R`$${nameOf(Math.min(pA, pB))}$ và $${nameOf(Math.max(pA, pB))}$`;
  const all = [[0, 1], [0, 2], [1, 2]].map(([u, v]) => R`$${nameOf(u)}$ và $${nameOf(v)}$`);
  const q = textQ(corr, [...all.filter((s) => s !== corr), 'Không có hai tam giác nào bằng nhau'], idx); if (!q) return null;
  return { ...q, _mkey: `${a},${b},${c},${c2}`, image: imgPath(n, 7), _fig: () => save(n, 7, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Trong hình bên (độ dài các cạnh tính theo cm), cặp tam giác nào bằng nhau?`,
    explanation: R`$${nameOf(pA)}$ có ba cạnh $${a}, ${b}, ${c}$; $${nameOf(pB)}$ cũng có ba cạnh $${b}, ${c}, ${a}$ nên hai tam giác này bằng nhau (c.c.c). $${nameOf(pC)}$ có ba cạnh $${a}, ${b}, ${c2}$, khác một cạnh nên không bằng hai tam giác kia.` };
};
// 8. Hình diều: AC là phân giác góc BAD
T[8] = (n, idx) => {
  const al = 2 * int(25, 55), gC = int(30, 60); if (!ok(al / 2 + 0, 180 - al / 2 - gC, gC)) return null;
  const K = kite(al / 2, gC), ans = al / 2;
  const q = valQ(ans, uniqW(ans, [al, 180 - al, 90 - al / 2, 180 - al / 2 - gC]).filter((x) => x !== ans), idx, '°'); if (!q) return null;
  const F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C, { dash: true }).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.A, K.D, 1).tick(K.C, K.B, 2).tick(K.C, K.D, 2).arc(K.A, K.D, K.B, lab(al), { r: 30, dy: -13 });
  return { ...q, _mkey: `${al},${gC}`, image: imgPath(n, 8), _fig: () => save(n, 8, F), verify: vq(q, `${al}/2`),
    prompt: R`Cho hình bên, biết $AB = AD$, $CB = CD$ và $${h('BAD')} = ${D_(al)}$. Số đo góc $${h('BAC')}$ là`,
    explanation: R`$${tri('ABC')}$ và $${tri('ADC')}$ có $AB = AD$, $CB = CD$, cạnh $AC$ chung nên $${tri('ABC')} = ${tri('ADC')}$ (c.c.c). Suy ra $${h('BAC')} = ${h('DAC')} = ${D_(al)} : 2 = ${D_(ans)}$.` };
};
// 9. Hai đoạn chéo nhau (Ví dụ 2): góc tương ứng
const crossPts = (al, be) => { const t = triFromAngles(al, be); return { A: t.B, B: t.C, C: t.A, D: P(10 - t.A.x, t.A.y) }; };
T[9] = (n, idx) => {
  const al = 5 * int(6, 10), be = 5 * int(9, 16); if (!ok(al, be, 180 - al - be) || be - al < 15) return null;
  const X = crossPts(al, be), q = valQ(be, uniqW(be, [al, 180 - al - be, al + be, be - al]), idx, '°'); if (!q) return null;
  const F = new Fig(); F.seg(X.A, X.B).seg(X.A, X.C).seg(X.B, X.C).seg(X.A, X.D).seg(X.B, X.D).label(X.A, 'A', P(-1, -0.3)).label(X.B, 'B', P(1, -0.3)).label(X.C, 'C', P(0.3, 1)).label(X.D, 'D', P(-0.3, 1))
    .tick(X.A, X.C, 1).tick(X.B, X.D, 1).tick(X.A, X.D, 2).tick(X.B, X.C, 2).arc(X.A, X.B, X.C, lab(al), { r: 44 }).arc(X.B, X.C, X.A, lab(be), { r: 30 }).arc(X.A, X.D, X.B, '?', { r: 24, color: '#c0392b' });
  return { ...q, _mkey: `${al},${be}`, image: imgPath(n, 9), _fig: () => save(n, 9, F), verify: vq(q, `${be}`),
    prompt: R`Cho hình bên, biết $AC = BD$, $AD = BC$, $${h('CAB')} = ${D_(al)}$ và $${h('CBA')} = ${D_(be)}$. Số đo góc $${h('DAB')}$ là`,
    explanation: R`$${tri('ACB')}$ và $${tri('BDA')}$ có $AC = BD$, $CB = DA$, cạnh $AB$ chung nên $${tri('ACB')} = ${tri('BDA')}$ (c.c.c). Góc $${h('CBA')}$ tương ứng với góc $${h('DAB')}$, nên $${h('DAB')} = ${D_(be)}$.` };
};
// 10. SGK 4.6: AB = CB, AD = CD, góc DAB vuông
const kite46 = (be) => { const t = triFromAngles(be, 90 - be); return { D: t.B, B: t.C, A: t.A, C: P(t.A.x, -t.A.y) }; };
T[10] = (n, idx) => {
  const be = int(25, 62), ans = 2 * (90 - be); if (be === 45 || be === 30) return null;
  const K = kite46(be), q = valQ(ans, uniqW(ans, [90 - be, 2 * be, 180 - be, 90 + be]), idx, '°'); if (!q) return null;
  const F = new Fig(); F.seg(K.D, K.A).seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.B).label(K.D, 'D', P(-1, 0)).label(K.A, 'A', P(0, 1)).label(K.B, 'B', P(1, 0)).label(K.C, 'C', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.C, K.B, 1).tick(K.D, K.A, 2).tick(K.D, K.C, 2).right(K.A, K.D, K.B).arc(K.D, K.B, K.C, lab(be), { r: 34 });
  return { ...q, _mkey: `${be}`, image: imgPath(n, 10), _fig: () => save(n, 10, F), verify: vq(q, `2*(90-${be})`),
    prompt: R`Cho hình bên, biết $AB = CB$, $AD = CD$, $${h('DAB')} = 90^\circ$ và $${h('BDC')} = ${D_(be)}$. Số đo góc $${h('ABC')}$ là`,
    explanation: R`$${tri('ABD')} = ${tri('CBD')}$ (c.c.c: $AB = CB$, $AD = CD$, $BD$ chung) nên $${h('ADB')} = ${h('CDB')} = ${D_(be)}$ và $${h('ABD')} = ${h('CBD')}$. Trong tam giác vuông $ABD$: $${h('ABD')} = 90^\circ - ${D_(be)} = ${D_(90 - be)}$. Vậy $${h('ABC')} = 2 \cdot ${D_(90 - be)} = ${D_(ans)}$.` };
};
// 11. Thực tế: khung diều
T[11] = (n, idx) => {
  const al = int(25, 45), be = int(80, 115), gC = 180 - al - be; if (!ok(al, be, gC) || gC > 55) return null;
  const ans = 2 * gC, K = kite(al, gC), q = valQ(ans, uniqW(ans, [gC, 2 * al, 180 - gC, 360 - 2 * be]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const F = new Fig(300, 420); const rot = (p) => P(-p.y, -p.x); const [A, B, C, D] = [K.A, K.B, K.C, K.D].map(rot);
  F.seg(A, B).seg(B, C).seg(C, D).seg(D, A).seg(A, C, { dash: true }).label(A, 'A', P(0, 1)).label(B, 'B', P(-1, 0)).label(C, 'C', P(0, -1)).label(D, 'D', P(1, 0))
    .tick(A, B, 1).tick(A, D, 1).tick(C, B, 2).tick(C, D, 2).arc(A, C, B, lab(al), { r: 30 }).arc(B, A, C, lab(be), { r: 24 });
  return { ...q, _mkey: `${al},${be}`, image: imgPath(n, 11), _fig: () => save(n, 11, F), verify: vq(q, `2*(180-${al}-${be})`),
    prompt: R`Khung một chiếc diều có dạng tứ giác $ABCD$ với $AB = AD$, $CB = CD$ (hình bên). Biết $${h('BAC')} = ${D_(al)}$, $${h('ABC')} = ${D_(be)}$. Số đo góc $${h('BCD')}$ là`,
    explanation: R`Trong tam giác $ABC$: $${h('BCA')} = 180^\circ - ${D_(al)} - ${D_(be)} = ${D_(gC)}$. $${tri('ABC')} = ${tri('ADC')}$ (c.c.c) nên $${h('DCA')} = ${h('BCA')} = ${D_(gC)}$. Vậy $${h('BCD')} = 2 \cdot ${D_(gC)} = ${D_(ans)}$.` };
};
// 12. Tứ giác có các cặp cạnh đối bằng nhau, đường chéo AC
const paraPts = (th, ph) => { const t = triFromAngles(th, ph); const A = t.B, C = t.C, B = t.A; return { A, B, C, D: sub(add(A, C), B) }; };
T[12] = (n, idx) => {
  const al = 5 * int(6, 12), be = 5 * int(14, 22), th = 180 - al - be; if (!ok(al, be, th)) return null;
  const K = paraPts(th, al), q = valQ(th, uniqW(th, [al, 180 - be, be - al, 180 - al]), idx, '°'); if (!q) return null;
  const F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.C, K.D, 1).tick(K.B, K.C, 2).tick(K.A, K.D, 2).arc(K.A, K.D, K.C, lab(al), { r: 34 }).arc(K.B, K.A, K.C, lab(be), { r: 24 });
  return { ...q, _mkey: `${al},${be}`, image: imgPath(n, 12), _fig: () => save(n, 12, F), verify: vq(q, `180-${al}-${be}`),
    prompt: R`Cho tứ giác $ABCD$ có $AB = CD$, $BC = DA$ (hình bên). Biết $${h('DAC')} = ${D_(al)}$ và $${h('ABC')} = ${D_(be)}$. Số đo góc $${h('BAC')}$ là`,
    explanation: R`$${tri('ABC')}$ và $${tri('CDA')}$ có $AB = CD$, $BC = DA$, $AC$ chung nên $${tri('ABC')} = ${tri('CDA')}$ (c.c.c). Suy ra $${h('BCA')} = ${h('DAC')} = ${D_(al)}$. Trong tam giác $ABC$: $${h('BAC')} = 180^\circ - ${D_(be)} - ${D_(al)} = ${D_(th)}$.` };
};
// 13. Đúng/Sai: cặp tam giác bằng nhau có độ dài
T[13] = (n, pat) => {
  const [X, Y] = two(), [a, b, c, v] = sides3(), [ta, tb, tc, td] = pat, A0 = Math.round(angAt(v[0], v[1], v[2]));
  const [F, r] = pairFig(v, X, Y); sideLab(F, r.v1[0], r.v1[1], r.v1[2], cm(c)); sideLab(F, r.v1[1], r.v1[2], r.v1[0], cm(a)); F.arc(r.v1[0], r.v1[1], r.v1[2], lab(A0));
  const sd = [1, 2, 0].map((k) => Y[k]).join(''), sw = [2, 1, 0].map((k) => Y[k]).join(''), Lx = [1, 2, 0].map((k) => X[k]).join('');
  return { answer: pat, _mkey: `${a},${b},${c}`, image: imgPath(n, 13), _fig: () => save(n, 13, F),
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$, tam giác $${X.join('')}$ có các số đo như hình bên. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${Y[0]}${Y[1]} = ${ta ? c : a}$ cm.`, R`b) $${Y[1]}${Y[2]} = ${tb ? a : c}$ cm.`, R`c) $${g1(Y[0])} = ${D_(tc ? A0 : 180 - A0)}$.`, R`d) $${tri(Lx)} = ${tri(td ? sd : sw)}$.`],
    verify: `(()=>{return [${ta ? c : a}===${c},${tb ? a : c}===${a},${tc ? A0 : 180 - A0}===${A0},'${td ? sd : sw}'==='${sd}'];})()`,
    explanation: R`Các cặp đỉnh tương ứng: $${X[0]}$ – $${Y[0]}$, $${X[1]}$ – $${Y[1]}$, $${X[2]}$ – $${Y[2]}$. a) ${TF(ta)}: $${Y[0]}${Y[1]} = ${X[0]}${X[1]} = ${c}$ cm. b) ${TF(tb)}: $${Y[1]}${Y[2]} = ${X[1]}${X[2]} = ${a}$ cm. c) ${TF(tc)}: $${g1(Y[0])} = ${g1(X[0])} = ${D_(A0)}$. d) ${TF(td)}: đổi thứ tự đỉnh ở hai vế như nhau thì $${tri(Lx)} = ${tri(sd)}$.` };
};
// 14. Đúng/Sai thực tế: tấm biển hình diều
T[14] = (n, pat) => {
  const al = 2 * int(25, 50), be = int(45, 90), gC = 180 - al / 2 - be, [ta, tb, tc, td] = pat; if (!ok(al / 2, be, gC) || gC === be || gC > 80) return null;
  const K = kite(al / 2, gC);
  const F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C, { dash: true }).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.A, K.D, 1).tick(K.C, K.B, 2).tick(K.C, K.D, 2).arc(K.A, K.D, K.B, lab(al), { r: 30, dy: -13 }).arc(K.B, K.A, K.C, lab(be), { r: 22 });
  return { answer: pat, _mkey: `${al},${be}`, image: imgPath(n, 14), _fig: () => save(n, 14, F),
    prompt: R`Một tấm biển trang trí có dạng tứ giác $ABCD$ với $AB = AD$, $CB = CD$, $${h('BAD')} = ${D_(al)}$, $${h('ABC')} = ${D_(be)}$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('ABC')} = ${tri(ta ? 'ADC' : 'ACD')}$.`, R`b) $${h('ADC')} = ${D_(tb ? be : gC)}$.`, R`c) $${h('BAC')} = ${D_(tc ? al / 2 : al)}$.`, R`d) $${h('BCA')} = ${D_(td ? gC : gC + 10)}$.`],
    verify: `(()=>{const gC=180-${al}/2-${be};return [${ta},${tb ? be : gC}===${be},${tc ? al / 2 : al}===${al}/2,${td ? gC : gC + 10}===gC];})()`,
    explanation: R`$AB = AD$, $CB = CD$, $AC$ chung nên $${tri('ABC')} = ${tri('ADC')}$ (c.c.c). a) ${TF(ta)}: ${ta ? 'viết đúng thứ tự đỉnh tương ứng' : R`$${tri('ACD')}$ sai thứ tự đỉnh (B ứng với D, C ứng với C)`}. b) ${TF(tb)}: $${h('ADC')} = ${h('ABC')} = ${D_(be)}$. c) ${TF(tc)}: $${h('BAC')} = ${h('DAC')} = ${D_(al)} : 2 = ${D_(al / 2)}$. d) ${TF(td)}: $${h('BCA')} = 180^\circ - ${D_(al / 2)} - ${D_(be)} = ${D_(gC)}$.` };
};
// 15. Đúng/Sai thực tế: giá đỡ hai thanh chéo (Ví dụ 2)
T[15] = (n, pat) => {
  const al = 5 * int(6, 10), be = 5 * int(9, 16), c = 180 - al - be, [ta, tb, tc, td] = pat; if (!ok(al, be, c) || be - al < 15 || c === be) return null;
  const X = crossPts(al, be);
  const F = new Fig(); F.seg(X.A, X.B, { w: 2.6 }).seg(X.A, X.C).seg(X.B, X.C).seg(X.A, X.D).seg(X.B, X.D).label(X.A, 'A', P(-1, -0.3)).label(X.B, 'B', P(1, -0.3)).label(X.C, 'C', P(0.3, 1)).label(X.D, 'D', P(-0.3, 1))
    .tick(X.A, X.C, 1).tick(X.B, X.D, 1).tick(X.A, X.D, 2).tick(X.B, X.C, 2).arc(X.A, X.B, X.C, lab(al), { r: 44 }).arc(X.B, X.C, X.A, lab(be), { r: 30 });
  return { answer: pat, _mkey: `${al},${be}`, image: imgPath(n, 15), _fig: () => save(n, 15, F),
    prompt: R`Một giá phơi đồ có hai thanh $AC$, $BD$ bằng nhau và hai thanh $AD$, $BC$ bằng nhau, cùng gắn trên thanh ngang $AB$ như hình bên. Biết $${h('CAB')} = ${D_(al)}$, $${h('CBA')} = ${D_(be)}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('ACB')} = ${tri(ta ? 'BDA' : 'ADB')}$.`, R`b) $${h('DBA')} = ${D_(tb ? al : be)}$.`, R`c) $${h('ADB')} = ${D_(tc ? c : be)}$.`, R`d) $${h('CAD')} = ${D_(td ? be - al : be + al)}$.`],
    verify: `(()=>{const c=180-${al}-${be};return [${ta},${tb ? al : be}===${al},${tc ? c : be}===c,${td ? be - al : be + al}===${be}-${al}];})()`,
    explanation: R`$AC = BD$, $CB = DA$, $AB$ chung nên $${tri('ACB')} = ${tri('BDA')}$ (c.c.c). a) ${TF(ta)}: ${ta ? 'đúng thứ tự đỉnh tương ứng' : R`$A$ ứng với $B$ nên $${tri('ADB')}$ sai thứ tự`}. b) ${TF(tb)}: $${h('DBA')} = ${h('CAB')} = ${D_(al)}$. c) ${TF(tc)}: $${h('ADB')} = ${h('BCA')} = 180^\circ - ${D_(al)} - ${D_(be)} = ${D_(c)}$. d) ${TF(td)}: $${h('DAB')} = ${h('CBA')} = ${D_(be)}$, tia $AC$ nằm giữa hai tia $AB$, $AD$ nên $${h('CAD')} = ${D_(be)} - ${D_(al)} = ${D_(be - al)}$.` };
};
// 16. Đúng/Sai: dựng tia phân giác bằng compa (Vận dụng)
T[16] = (n, pat) => {
  const al = 2 * int(25, 60), [ta, tb, tc, td] = pat, O = P(0, 0), A = P(5, 0), B = P(5 * Math.cos(al * Math.PI / 180), 5 * Math.sin(al * Math.PI / 180)), M = add(A, B);
  const F = new Fig(); F.seg(O, P(13, 0)).seg(O, mul(unit(B), 13)).seg(O, mul(unit(M), 14), { dash: true }).seg(A, M).seg(B, M).label(O, 'O', P(-1, -1)).label(A, 'A', P(0.3, -1)).label(B, 'B', P(-1, 0.3)).label(M, 'M', P(1, 0.4))
    .label(P(13, 0), 'x', P(0, -1)).label(mul(unit(B), 13), 'y', P(-1, 0)).label(mul(unit(M), 14), 'z', P(0, 1)).tick(O, A, 1).tick(O, B, 1).tick(A, M, 1).tick(B, M, 1).arc(O, P(1, 0), B, lab(al), { r: 26 });
  return { answer: pat, _mkey: `${al}`, image: imgPath(n, 16), _fig: () => save(n, 16, F),
    prompt: R`Để vẽ tia phân giác của góc $xOy$ có số đo $${D_(al)}$, bạn Minh vẽ đường tròn tâm $O$ cắt $Ox$, $Oy$ tại $A$, $B$; vẽ đường tròn tâm $A$ bán kính $AO$ và đường tròn tâm $B$ bán kính $BO$, chúng cắt nhau tại $M$ khác $O$; rồi vẽ tia $Oz$ đi qua $M$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $OA = OB$ và $AM = BM$.`.replace('$OA = OB$ và $AM = BM$', ta ? '$OA = OB$ và $AM = BM$' : '$OA = AM$ và $OB = OM$'), R`b) $${tri('OAM')} = ${tri(tb ? 'OBM' : 'OMB')}$ (c.c.c).`, R`c) $${h('xOM')} = ${D_(tc ? al / 2 : al)}$.`, R`d) $${h('OMA')} ${td ? '=' : '\\ne'} ${h('OMB')}$.`],
    verify: `(()=>{return [${ta},${tb},${tc ? al / 2 : al}===${al}/2,${td}];})()`,
    explanation: R`a) ${TF(ta)}: $OA = OB$ (bán kính đường tròn tâm $O$), $AM = AO$, $BM = BO$ nên $AM = BM$${ta ? '' : R`; còn $OM$ không bằng $OB$ (vì $OM$ lớn hơn)`}. b) ${TF(tb)}: $OA = OB$, $AM = BM$, $OM$ chung nên $${tri('OAM')} = ${tri('OBM')}$ (c.c.c)${tb ? '' : R`; $${tri('OMB')}$ sai thứ tự đỉnh`}. c) ${TF(tc)}: suy ra $${h('AOM')} = ${h('BOM')}$, nên $${h('xOM')} = ${D_(al)} : 2 = ${D_(al / 2)}$. d) ${TF(td)}: hai góc tương ứng $${h('OMA')} = ${h('OMB')}$.` };
};
// 17. Trả lời ngắn: cạnh từ chu vi
T[17] = (n) => {
  const [X, Y] = two(), [a, b, c, v] = sides3(), p = a + b + c;
  const [F, r] = pairFig(v, X, Y); sideLab(F, r.v1[0], r.v1[1], r.v1[2], cm(c)); sideLab(F, r.v1[2], r.v1[0], r.v1[1], cm(b)); sideLab(F, r.v2[1], r.v2[2], r.v2[0], '?');
  return { answer: [String(a)], _mkey: `${a},${b},${c}`, image: imgPath(n, 17), _fig: () => save(n, 17, F), verify: `${p}-${b}-${c}`,
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$ (hình bên). Biết chu vi tam giác $${X.join('')}$ bằng $${p}$ cm, $${X[0]}${X[1]} = ${c}$ cm, $${X[0]}${X[2]} = ${b}$ cm. Tính độ dài cạnh $${Y[1]}${Y[2]}$ (đơn vị: cm).`,
    explanation: R`$${X[1]}${X[2]} = ${p} - ${c} - ${b} = ${a}$ (cm). Cạnh $${Y[1]}${Y[2]}$ tương ứng với $${X[1]}${X[2]}$ nên $${Y[1]}${Y[2]} = ${a}$ cm.` };
};
// 18. Trả lời ngắn: góc tương ứng
T[18] = (n) => {
  const [X, Y] = two(), a = int(40, 90), e = int(30, 90), f = 180 - a - e; if (!ok(a, e, f)) return null;
  const t = triFromAngles(e, f), [F, r] = pairFig([t.A, t.B, t.C], X, Y); F.arc(r.v1[0], r.v1[1], r.v1[2], lab(a)).arc(r.v2[1], r.v2[2], r.v2[0], lab(e)).arc(r.v2[2], r.v2[0], r.v2[1], '?');
  return { answer: [String(f)], _mkey: `${a},${e}`, image: imgPath(n, 18), _fig: () => save(n, 18, F), verify: `180-${a}-${e}`,
    prompt: R`Cho $${tri(X.join(''))} = ${tri(Y.join(''))}$ như hình bên, biết $${g1(X[0])} = ${D_(a)}$, $${g1(Y[1])} = ${D_(e)}$. Tính số đo góc $${Y[2]}$ (đơn vị: độ).`,
    explanation: R`$${g1(Y[0])} = ${g1(X[0])} = ${D_(a)}$. Trong tam giác $${Y.join('')}$: $${g1(Y[2])} = 180^\circ - ${D_(a)} - ${D_(e)} = ${D_(f)}$.` };
};
// 19. Trả lời ngắn: hình diều, biết góc BAD và góc BCA
T[19] = (n) => {
  const al = 2 * int(25, 55), gC = int(25, 60), ans = 180 - al / 2 - gC; if (!ok(al / 2, gC, ans)) return null;
  const K = kite(al / 2, gC);
  const F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.A, K.D, 1).tick(K.C, K.B, 2).tick(K.C, K.D, 2).arc(K.A, K.D, K.B, lab(al), { r: 30, dy: -13 }).arc(K.C, K.B, K.A, lab(gC), { r: 30, dy: -6 }).arc(K.B, K.A, K.C, '?', { r: 20 });
  return { answer: [String(ans)], _mkey: `${al},${gC}`, image: imgPath(n, 19), _fig: () => save(n, 19, F), verify: `180-${al}/2-${gC}`,
    prompt: R`Cho hình bên, biết $AB = AD$, $CB = CD$, $${h('BAD')} = ${D_(al)}$ và $${h('BCA')} = ${D_(gC)}$. Tính số đo góc $${h('ABC')}$ (đơn vị: độ).`,
    explanation: R`$${tri('ABC')} = ${tri('ADC')}$ (c.c.c) nên $${h('BAC')} = ${h('DAC')} = ${D_(al)} : 2 = ${D_(al / 2)}$. Trong tam giác $ABC$: $${h('ABC')} = 180^\circ - ${D_(al / 2)} - ${D_(gC)} = ${D_(ans)}$.` };
};
// 20. Trả lời ngắn: SGK 4.6 với số liệu khác
T[20] = (n) => {
  const be = int(25, 62), ans = 2 * (90 - be), K = kite46(be); if (be === 45) return null;
  const F = new Fig(); F.seg(K.D, K.A).seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.B).label(K.D, 'D', P(-1, 0)).label(K.A, 'A', P(0, 1)).label(K.B, 'B', P(1, 0)).label(K.C, 'C', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.C, K.B, 1).tick(K.D, K.A, 2).tick(K.D, K.C, 2).right(K.C, K.D, K.B).arc(K.D, K.A, K.B, lab(be), { r: 34 });
  return { answer: [String(ans)], _mkey: `${be}`, image: imgPath(n, 20), _fig: () => save(n, 20, F), verify: `2*(90-${be})`,
    prompt: R`Cho hình bên, biết $AB = CB$, $AD = CD$, $${h('DCB')} = 90^\circ$ và $${h('ADB')} = ${D_(be)}$. Tính số đo góc $${h('ABC')}$ (đơn vị: độ).`,
    explanation: R`$${tri('ABD')} = ${tri('CBD')}$ (c.c.c) nên $${h('DAB')} = ${h('DCB')} = 90^\circ$ và $${h('ABD')} = ${h('CBD')}$. Tam giác $ABD$ vuông tại $A$: $${h('ABD')} = 90^\circ - ${D_(be)} = ${D_(90 - be)}$. Vậy $${h('ABC')} = 2 \cdot ${D_(90 - be)} = ${D_(ans)}$.` };
};
// 21. Trả lời ngắn thực tế: chiếc diều, biết góc ở đầu và đuôi
T[21] = (n) => {
  const al = 2 * int(25, 55), gC = 2 * int(15, 40), ans = 180 - al / 2 - gC / 2; if (!ok(al / 2, gC / 2, ans)) return null;
  const K = kite(al / 2, gC / 2), rot = (p) => P(-p.y, -p.x), [A, B, C, D] = [K.A, K.B, K.C, K.D].map(rot);
  const F = new Fig(300, 420); F.seg(A, B).seg(B, C).seg(C, D).seg(D, A).seg(A, C, { dash: true }).label(A, 'A', P(0, 1)).label(B, 'B', P(-1, 0)).label(C, 'C', P(0, -1)).label(D, 'D', P(1, 0))
    .tick(A, B, 1).tick(A, D, 1).tick(C, B, 2).tick(C, D, 2).arc(A, D, B, lab(al), { r: 28, dx: 18 }).arc(C, B, D, lab(gC), { r: 28, dx: 18 }).arc(B, A, C, '?', { r: 20 });
  return { answer: [String(ans)], _mkey: `${al},${gC}`, image: imgPath(n, 21), _fig: () => save(n, 21, F), verify: `180-${al}/2-${gC}/2`,
    prompt: R`Khung một chiếc diều có dạng tứ giác $ABCD$ với $AB = AD$, $CB = CD$ (hình bên). Biết $${h('BAD')} = ${D_(al)}$, $${h('BCD')} = ${D_(gC)}$. Tính số đo góc $${h('ABC')}$ (đơn vị: độ).`,
    explanation: R`$${tri('ABC')} = ${tri('ADC')}$ (c.c.c) nên $${h('BAC')} = ${D_(al / 2)}$ và $${h('BCA')} = ${D_(gC / 2)}$. Trong tam giác $ABC$: $${h('ABC')} = 180^\circ - ${D_(al / 2)} - ${D_(gC / 2)} = ${D_(ans)}$.` };
};
// 22. Trả lời ngắn: hai đoạn chéo nhau, góc CAD
T[22] = (n) => {
  const al = int(25, 50), be = int(55, 100), c = 180 - al - be; if (!ok(al, be, c) || be - al < 15) return null;
  const X = crossPts(al, be), F = new Fig(); F.seg(X.A, X.B).seg(X.A, X.C).seg(X.B, X.C).seg(X.A, X.D).seg(X.B, X.D).label(X.A, 'A', P(-1, -0.3)).label(X.B, 'B', P(1, -0.3)).label(X.C, 'C', P(0.3, 1)).label(X.D, 'D', P(-0.3, 1))
    .tick(X.A, X.C, 1).tick(X.B, X.D, 1).tick(X.A, X.D, 2).tick(X.B, X.C, 2).arc(X.A, X.B, X.C, lab(al), { r: 44 }).arc(X.B, X.C, X.A, lab(be), { r: 30 });
  return { answer: [String(be - al)], _mkey: `${al},${be}`, image: imgPath(n, 22), _fig: () => save(n, 22, F), verify: `${be}-${al}`,
    prompt: R`Cho hình bên, biết $AC = BD$, $AD = BC$, $${h('CAB')} = ${D_(al)}$, $${h('CBA')} = ${D_(be)}$. Tính số đo góc $${h('CAD')}$ (đơn vị: độ).`,
    explanation: R`$${tri('ACB')} = ${tri('BDA')}$ (c.c.c) nên $${h('DAB')} = ${h('CBA')} = ${D_(be)}$. Tia $AC$ nằm giữa hai tia $AB$ và $AD$ nên $${h('CAD')} = ${D_(be)} - ${D_(al)} = ${D_(be - al)}$.` };
};

// ---------- Thông tin câu ----------
const META = [
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false],
  ['mcq', 'NB', false], ['mcq', 'TH', false], ['mcq', 'TH', false], ['mcq', 'TH', false],
  ['mcq', 'TH', false], ['mcq', 'VD', false], ['mcq', 'VD', true], ['mcq', 'VD', false],
  ['tf', 'NB', false], ['tf', 'TH', true], ['tf', 'VD', true], ['tf', 'TH', false],
  ['short', 'NB', false], ['short', 'NB', false], ['short', 'TH', false], ['short', 'TH', false],
  ['short', 'VD', true], ['short', 'VD', false],
];
const PTS = { mcq: 0.25, tf: 1, short: 0.5 };
const MCQ_BASE = [0, 1, 2, 3, 2, 0, 3, 1, 0, 2, 3, 1];
const PATTERNS = [[1, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map((p) => p.map(Boolean));
const qkey = (q) => q._mkey ?? q.prompt.replace(/\s+/g, '');
const seen = new Set(), shortSeen = META.map(() => new Set()), exams = [];
for (let n = 1; n <= 20; n++) {
  const qs = META.map(([kind, muc, thuc_te], i) => {
    for (let tries = 0; tries < 20000; tries++) {
      const key = kind === 'mcq' ? (MCQ_BASE[i] + n - 1) % 4 : kind === 'tf' ? PATTERNS[(n * 3 + (i - 12) * 5) % PATTERNS.length] : null;
      cur = i + 1;
      const q = T[i + 1](n, key); if (!q) continue;
      const k = `${i}|` + qkey(q); if (seen.has(k)) continue;
      if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 15000) continue;
      seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
      if (q._fig) q._fig();
      return { kind, muc, thuc_te, bam_may: false, prompt: q.prompt, ...(q.image ? { image: q.image } : {}), ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
    }
    throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
  });
  const nn = String(n).padStart(2, '0');
  exams.push({ slug: `toan7-bai13-hai-tam-giac-bang-nhau-ccc-${nn}`, title: `Bài 13. Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất của tam giác — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 13 (Hai tam giác bằng nhau, trường hợp c.c.c), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 7, chapter: 'Chương IV. Tam giác bằng nhau', topic: 'Bài 13. Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất của tam giác', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu)`);
