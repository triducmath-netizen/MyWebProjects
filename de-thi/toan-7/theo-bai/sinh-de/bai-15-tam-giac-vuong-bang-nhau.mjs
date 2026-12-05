#!/usr/bin/env node
// Sinh 20 đề cho Toán 7 · Bài 15. Các trường hợp bằng nhau của tam giác vuông.
// Phạm vi: SGK KNTT tr. 75–79 + Bài 12–14 + Chương III. Không dùng định lí Pythagore, tam giác cân.
//   node sinh-de/bai-15-tam-giac-vuong-bang-nhau.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, add, sub, mul, unit, triFromAngles, Fig, pairTri, sideLab, foot } from './hinh-hoc.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'bai-15';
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
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
const uniqW = (c, a) => [...new Set(a.filter((x) => Number.isFinite(x) && x > 0 && x !== c))];
const fmt = (v) => String(v).replace('.', '{,}');
function valQ(correct, wrongs, idx, unit) {
  if (wrongs.length < 3) return null;
  const o = place([correct, correct], wrongs.slice(0, 3).map((w) => [w, w]), idx); if (!o) return null;
  return { options: o.map((x) => (unit === '°' ? R`$${x[0]}^\circ$` : `$${fmt(x[0])}$${unit}`)), answer: idx, _v: o.map((x) => x[0]) };
}
const vq = (q, expr) => `[${q._v}].indexOf(${expr})`;
function textQ(correct, wrongs, idx) {
  const o = place([correct], wrongs.slice(0, 3).map((w) => [w]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _o: o.map((x) => x[0]) };
}
const fig = (n, c) => `de-${String(n).padStart(2, '0')}-cau-${c}.svg`;
const imgPath = (n, c) => `../hinh/${DIRNAME}/${fig(n, c)}`;
const save = (n, c, F) => writeFileSync(resolve(HINH, fig(n, c)), F.render());
const NS = [['A', 'B', 'C'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['H', 'I', 'K'], ['Q', 'R', 'S'], ['E', 'G', 'H'], ['I', 'K', 'L'], ['P', 'Q', 'R'], ['T', 'U', 'V']];
const two = () => { for (;;) { const [x, y] = shuffle(NS).slice(0, 2); if (!x.some((c) => y.includes(c))) return [x, y]; } };
const h = (x) => R`\widehat{${x}}`, g1 = (x) => R`\hat{${x}}`, D_ = (v) => R`${v}^\circ`, lab = (v) => `${v}°`, tri = (s) => R`\Delta ${s}`, cm = (v) => `${String(v).replace('.', ',')} cm`;
// cặp tam giác vuông tại đỉnh 0, góc tại đỉnh 1 = b
const rightPair = (b, X, Y, marks) => { const t = triFromAngles(b, 90 - b), F = new Fig(520, 260); const r = pairTri(F, [t.A, t.B, t.C], X, Y, { flip: pick([true, false]), rot: pick([0, 15, -15, 25]), marks }); F.right(r.v1[0], r.v1[1], r.v1[2]).right(r.v2[0], r.v2[1], r.v2[2]); return [F, r]; };
const CASEM = { cgv2: { t: [[0, 1, 1], [0, 2, 2]] }, cgvgn: { t: [[0, 1, 1]], a: [[1, 1]] }, chgn: { t: [[1, 2, 1]], a: [[1, 1]] }, chcgv: { t: [[1, 2, 1], [0, 1, 2]] } };
const CASEN = { cgv2: 'Hai cạnh góc vuông', cgvgn: 'Cạnh góc vuông – góc nhọn kề cạnh ấy', chgn: 'Cạnh huyền – góc nhọn', chcgv: 'Cạnh huyền – cạnh góc vuông' };
// hình diều vuông tại B và D: trục AC, aA = góc BAC (góc BCA = 90 − aA)
const kiteR = (aA) => { const t = triFromAngles(aA, 90 - aA); return { A: t.B, C: t.C, B: t.A, D: P(t.A.x, -t.A.y), E: P(t.A.x, 0) }; };
const kiteFig = (K, marks = {}) => { const F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1)).right(K.B, K.A, K.C).right(K.D, K.C, K.A); return F; };
// tia phân giác Oz của góc xOy = al, M thuộc Oz, A, B là chân đường vuông góc
const bis = (al) => { const O = P(0, 0), u = P(Math.cos(al * Math.PI / 360), Math.sin(al * Math.PI / 360)), M = mul(u, 8), X = P(12, 0), Y = mul(P(Math.cos(al * Math.PI / 180), Math.sin(al * Math.PI / 180)), 12); return { O, M, X, Y, Z: mul(u, 12), A: foot(M, O, X), B: foot(M, O, Y) }; };
const bisFig = (K) => new Fig().seg(K.O, K.X).seg(K.O, K.Y).seg(K.O, K.Z).seg(K.M, K.A).seg(K.M, K.B).label(K.O, 'O', P(-1, -1)).label(K.X, 'x', P(0, -1)).label(K.Y, 'y', P(-1, 0)).label(K.Z, 'z', P(1, 0)).label(K.M, 'M', P(1, 0.3)).label(K.A, 'A', P(0, -1)).label(K.B, 'B', P(-1, 0.5)).right(K.A, K.M, K.O).right(K.B, K.O, K.M);
// hình 4.21 (chữ X): E gốc, góc ABE = be
function bow(be) { const q = Math.tan(((90 - be) / 2) * Math.PI / 180), p = 1, lam = (p * p + q * q) / (p * p - q * q); return { E: P(0, 0), A: P(-p, q), D: P(p, q), C: mul(P(p, -q), lam), B: mul(P(-p, -q), lam) }; }
const bowFig = (K) => new Fig().seg(K.A, K.C).seg(K.B, K.D).seg(K.A, K.B).seg(K.D, K.C).label(K.A, 'A').label(K.B, 'B').label(K.C, 'C').label(K.D, 'D').label(K.E, 'E', P(0, 1)).right(K.A, K.B, K.C).right(K.D, K.C, K.B).tick(K.A, K.B, 1).tick(K.D, K.C, 1);
// hình chữ nhật ABCD (A trên trái, B dưới trái), M trung điểm BC, góc BAM = th
const rect = (th) => { const AB = 5, BM = AB * Math.tan(th * Math.PI / 180); return { A: P(0, AB), B: P(0, 0), C: P(2 * BM, 0), D: P(2 * BM, AB), M: P(BM, 0) }; };
const rectFig = (K) => new Fig().seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.M).seg(K.D, K.M).label(K.A, 'A', P(-1, 1)).label(K.B, 'B', P(-1, -1)).label(K.C, 'C', P(1, -1)).label(K.D, 'D', P(1, 1)).label(K.M, 'M', P(0, -1)).tick(K.B, K.M, 1).tick(K.M, K.C, 1).right(K.B, K.C, K.A).right(K.C, K.D, K.B);

const T = {};
// 1. Nhận ra trường hợp bằng nhau của tam giác vuông
T[1] = (n, idx) => {
  const [X, Y] = two(), cs = pick(Object.keys(CASEN)), b = int(30, 60); if (b === 45) return null;
  const q = textQ(CASEN[cs], Object.values(CASEN).filter((s) => s !== CASEN[cs]), idx); if (!q) return null;
  const [F] = rightPair(b, X, Y, CASEM[cs]);
  return { ...q, _mkey: `${X}${Y}${cs}`, image: imgPath(n, 1), _fig: () => save(n, 1, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(CASEN[cs])})`,
    prompt: R`Hai tam giác vuông $${X.join('')}$ (vuông tại $${X[0]}$) và $${Y.join('')}$ (vuông tại $${Y[0]}$) có các yếu tố bằng nhau được đánh dấu như hình bên. Hai tam giác đó bằng nhau theo trường hợp nào?`,
    explanation: { cgv2: R`Hình cho $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${X[0]}${X[2]} = ${Y[0]}${Y[2]}$: hai cạnh góc vuông bằng nhau.`, cgvgn: R`Hình cho cạnh góc vuông $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$ và góc nhọn kề cạnh đó $${g1(X[1])} = ${g1(Y[1])}$.`, chgn: R`Hình cho cạnh huyền $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$ và góc nhọn $${g1(X[1])} = ${g1(Y[1])}$.`, chcgv: R`Hình cho cạnh huyền $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$ và cạnh góc vuông $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$.` }[cs] + ' Chọn: ' + CASEN[cs].toLowerCase() + '.' };
};
// 2. Thêm điều kiện: cạnh huyền – cạnh góc vuông
T[2] = (n, idx) => {
  const [X, Y] = two(), i = pick([1, 2]), j = 3 - i, b = int(30, 60);
  const corr = `$${X[0]}${X[i]} = ${Y[0]}${Y[i]}$`, wr = [`$${g1(X[i])} = ${g1(Y[i])}$`, `$${X[0]}${X[i]} = ${Y[1]}${Y[2]}$`, `$${X[0]}${X[i]} = ${Y[0]}${Y[j]}$`];
  const q = textQ(corr, wr, idx); if (!q) return null; const [F] = rightPair(b, X, Y, { t: [[1, 2, 1]] });
  return { ...q, _mkey: `${X}${Y}${i}`, image: imgPath(n, 2), _fig: () => save(n, 2, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Hai tam giác $${X.join('')}$ vuông tại $${X[0]}$ và $${Y.join('')}$ vuông tại $${Y[0]}$ có $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$ (hình bên). Cần thêm điều kiện nào để $${tri(X.join(''))} = ${tri(Y.join(''))}$ theo trường hợp cạnh huyền – cạnh góc vuông?`,
    explanation: R`$${X[1]}${X[2]}$, $${Y[1]}${Y[2]}$ là hai cạnh huyền. Cần thêm một cặp cạnh góc vuông tương ứng bằng nhau: $${X[0]}${X[i]} = ${Y[0]}${Y[i]}$. Điều kiện $${g1(X[i])} = ${g1(Y[i])}$ cho trường hợp cạnh huyền – góc nhọn, không phải trường hợp được hỏi.` };
};
// 3. Thêm điều kiện: cạnh góc vuông – góc nhọn kề
T[3] = (n, idx) => {
  const [X, Y] = two(), i = pick([1, 2]), j = 3 - i, b = int(30, 60);
  const corr = `$${g1(X[i])} = ${g1(Y[i])}$`, wr = [`$${g1(X[j])} = ${g1(Y[j])}$`, `$${X[0]}${X[j]} = ${Y[1]}${Y[2]}$`, `$${X[1]}${X[2]} = ${Y[0]}${Y[i]}$`];
  const q = textQ(corr, wr, idx); if (!q) return null; const [F] = rightPair(b, X, Y, { t: [[0, i, 1]] });
  return { ...q, _mkey: `${X}${Y}${i}`, image: imgPath(n, 3), _fig: () => save(n, 3, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Hai tam giác $${X.join('')}$ vuông tại $${X[0]}$ và $${Y.join('')}$ vuông tại $${Y[0]}$ có $${X[0]}${X[i]} = ${Y[0]}${Y[i]}$ (hình bên). Cần thêm điều kiện nào để $${tri(X.join(''))} = ${tri(Y.join(''))}$ theo trường hợp cạnh góc vuông – góc nhọn kề cạnh ấy?`,
    explanation: R`Góc nhọn kề cạnh góc vuông $${X[0]}${X[i]}$ là góc $${X[i]}$. Cần thêm $${g1(X[i])} = ${g1(Y[i])}$. Góc $${X[j]}$ không kề cạnh $${X[0]}${X[i]}$.` };
};
// 4. Độ dài cạnh tương ứng (cạnh huyền – góc nhọn)
T[4] = (n, idx) => {
  const [X, Y] = two(), b = int(28, 62), L = int(5, 15); if (b === 45) return null;
  const q = valQ(L, uniqW(L, [L + 2, L - 2, 2 * L, L + 1]), idx, ' cm'); if (!q) return null;
  const [F, r] = rightPair(b, X, Y, { t: [[1, 2, 1]], a: [[1, 1]] }); sideLab(F, r.v1[0], r.v1[2], r.v1[1], cm(L)); sideLab(F, r.v2[0], r.v2[2], r.v2[1], '?');
  return { ...q, _mkey: `${b},${L},${X}`, image: imgPath(n, 4), _fig: () => save(n, 4, F), verify: vq(q, `${L}`),
    prompt: R`Cho hai tam giác vuông $${X.join('')}$ (vuông tại $${X[0]}$) và $${Y.join('')}$ (vuông tại $${Y[0]}$) có $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$, $${g1(X[1])} = ${g1(Y[1])}$ và $${X[0]}${X[2]} = ${L}$ cm (hình bên). Độ dài cạnh $${Y[0]}${Y[2]}$ là`,
    explanation: R`Hai tam giác vuông có cạnh huyền $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$ và góc nhọn $${g1(X[1])} = ${g1(Y[1])}$ nên $${tri(X.join(''))} = ${tri(Y.join(''))}$ (cạnh huyền – góc nhọn). Suy ra $${Y[0]}${Y[2]} = ${X[0]}${X[2]} = ${L}$ cm.` };
};
// 5. Thực tế: hai chiếc thang (Thử thách nhỏ)
const ladders = (al) => { const L = 6, hh = L * Math.sin(al * Math.PI / 180), d = L * Math.cos(al * Math.PI / 180), H1 = P(0, 0), H2 = P(d + 5, 0); return { A: P(-d, 0), B: P(0, hh), H: H1, A2: P(H2.x - d, 0), B2: P(H2.x, hh), H2 }; };
const ladFig = (K) => new Fig(520, 260).seg(P(K.A.x - 1, 0), P(K.H2.x + 1, 0), { w: 2.4 }).seg(K.H, P(0, K.B.y + 1)).seg(K.H2, P(K.H2.x, K.B.y + 1)).seg(K.A, K.B, { color: '#8a5a00', w: 2.6 }).seg(K.A2, K.B2, { color: '#8a5a00', w: 2.6 })
  .label(K.A, 'A', P(0, -1)).label(K.B, 'B', P(1, 0)).label(K.H, 'H', P(1, -1)).label(K.A2, "A'", P(0, -1)).label(K.B2, "B'", P(1, 0)).label(K.H2, "H'", P(1, -1)).right(K.H, K.A, K.B).right(K.H2, K.A2, K.B2).tick(K.A, K.B, 1).tick(K.A2, K.B2, 1).tick(K.H, K.B, 2).tick(K.H2, K.B2, 2);
T[5] = (n, idx) => {
  const al = int(50, 72), q = valQ(al, uniqW(al, [90 - al, 180 - al, al + 10, al - 10]), idx, '°'); if (!q) return null;
  const K = ladders(al), F = ladFig(K).arc(K.A, K.H, K.B, lab(al));
  return { ...q, _mkey: `${al}`, image: imgPath(n, 5), _fig: () => save(n, 5, F), verify: vq(q, `${al}`),
    prompt: R`Hai chiếc thang dài bằng nhau ($AB = A'B'$) dựa vào hai bức tường thẳng đứng với cùng độ cao $BH = B'H'$ (hình bên). Biết $${h('BAH')} = ${D_(al)}$. Số đo góc $${h("B'A'H'")}$ là`,
    explanation: R`Hai tam giác vuông $ABH$ (vuông tại $H$) và $A'B'H'$ (vuông tại $H'$) có cạnh huyền $AB = A'B'$ và cạnh góc vuông $BH = B'H'$ nên bằng nhau (cạnh huyền – cạnh góc vuông). Suy ra $${h("B'A'H'")} = ${h('BAH')} = ${D_(al)}$.` };
};
// 6. Ví dụ 1 (H.4.49): góc BCD
T[6] = (n, idx) => {
  const a = int(25, 55), ans = 2 * (90 - a); const K = kiteR(a);
  const q = valQ(ans, uniqW(ans, [90 - a, 2 * a, 180 - a, 90 + a]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const F = kiteFig(K).arc(K.A, K.C, K.B, lab(a), { r: 30 }).arc(K.A, K.D, K.C, '', { r: 30 }).arc(K.C, K.B, K.D, '?', { r: 22, dy: -10 });
  return { ...q, _mkey: `${a}`, image: imgPath(n, 6), _fig: () => save(n, 6, F), verify: vq(q, `2*(90-${a})`),
    prompt: R`Cho hình bên, biết $AB \perp BC$, $AD \perp CD$ và $${h('BAC')} = ${h('DAC')} = ${D_(a)}$. Số đo góc $${h('BCD')}$ là`,
    explanation: R`$${tri('BAC')} = ${tri('DAC')}$ (cạnh huyền $AC$ chung – góc nhọn) nên $${h('BCA')} = ${h('DCA')}$. Trong tam giác vuông $ABC$: $${h('BCA')} = 90^\circ - ${D_(a)} = ${D_(90 - a)}$. Vậy $${h('BCD')} = 2 \cdot ${D_(90 - a)} = ${D_(ans)}$.` };
};
// 7. Luyện tập 2 (H.4.50): MA = MB
T[7] = (n, idx) => {
  const al = 2 * int(25, 55), L = int(6, 30) / 2;
  const q = valQ(L, uniqW(L, [2 * L, L + 1, L / 2, L + 2]), idx, ' cm'); if (!q) return null;
  const K = bis(al), F = bisFig(K).arc(K.O, K.X, K.Z, '', { r: 26, color: '#c0392b' }).arc(K.O, K.Z, K.Y, '', { r: 30, color: '#c0392b' }); sideLab(F, K.M, K.A, K.O, cm(L));
  return { ...q, _mkey: `${al},${L}`, image: imgPath(n, 7), _fig: () => save(n, 7, F), verify: vq(q, `${L}`),
    prompt: R`Cho $Oz$ là tia phân giác của góc $xOy$. Lấy điểm $M$ trên tia $Oz$, $A$, $B$ lần lượt trên $Ox$, $Oy$ sao cho $MA \perp Ox$, $MB \perp Oy$ (hình bên). Biết $MA = ${fmt(L)}$ cm. Độ dài $MB$ là`,
    explanation: R`Hai tam giác vuông $OMA$ (vuông tại $A$) và $OMB$ (vuông tại $B$) có cạnh huyền $OM$ chung, $${h('MOA')} = ${h('MOB')}$ nên bằng nhau (cạnh huyền – góc nhọn). Suy ra $MB = MA = ${fmt(L)}$ cm.` };
};
// 8. Ví dụ 2 (H.4.53): góc BCA
T[8] = (n, idx) => {
  const al = 2 * int(25, 55), ans = 90 - al / 2, K = kiteR(al / 2);
  const q = valQ(ans, uniqW(ans, [al / 2, al, 90 - al, 180 - al]), idx, '°'); if (!q) return null;
  const F = kiteFig(K).tick(K.A, K.B, 1).tick(K.A, K.D, 1).arc(K.A, K.D, K.B, lab(al), { r: 30, dy: -12 }).arc(K.C, K.B, K.A, '?', { r: 24 });
  return { ...q, _mkey: `${al}`, image: imgPath(n, 8), _fig: () => save(n, 8, F), verify: vq(q, `90-${al}/2`),
    prompt: R`Cho tam giác $ABC$ vuông tại $B$, tam giác $ADC$ vuông tại $D$, $AB = AD$ và $${h('BAD')} = ${D_(al)}$ (hình bên). Số đo góc $${h('BCA')}$ là`,
    explanation: R`$${tri('ABC')} = ${tri('ADC')}$ (cạnh huyền $AC$ chung – cạnh góc vuông $AB = AD$) nên $${h('BAC')} = ${h('DAC')} = ${D_(al / 2)}$. Tam giác $ABC$ vuông tại $B$: $${h('BCA')} = 90^\circ - ${D_(al / 2)} = ${D_(ans)}$.` };
};
// 9. Thực tế: hai con dốc (H.4.47)
const slopes = (al) => { const L = 6, hh = L * Math.sin(al * Math.PI / 180), d = L * Math.cos(al * Math.PI / 180); return { B: P(0, 0), A: P(d, 0), C: P(d, hh), B2: P(d + 3, 0), A2: P(2 * d + 3, 0), C2: P(2 * d + 3, hh) }; };
T[9] = (n, idx) => {
  const al = int(10, 30), hh = int(12, 60) / 10, q = valQ(hh, uniqW(hh, [Math.round(hh * 20) / 10, Math.round((hh + 0.5) * 10) / 10, Math.round((hh - 0.5) * 10) / 10]), idx, ' m'); if (!q) return null;
  const K = slopes(al < 20 ? al + 10 : al), F = new Fig(560, 220).poly([K.B, K.A, K.C], { fill: '#f6d5c3' }).poly([K.B2, K.A2, K.C2], { fill: '#f6d5c3' }).seg(K.B, K.C, { color: '#c0392b', w: 2.2 }).seg(K.A, K.C).seg(K.B, K.A).seg(K.B2, K.C2, { color: '#c0392b', w: 2.2 }).seg(K.A2, K.C2).seg(K.B2, K.A2)
    .label(K.B, 'B', P(-1, -1)).label(K.A, 'A', P(0, -1)).label(K.C, 'C', P(0, 1)).label(K.B2, "B'", P(-1, -1)).label(K.A2, "A'", P(0, -1)).label(K.C2, "C'", P(0, 1)).right(K.A, K.B, K.C).right(K.A2, K.B2, K.C2)
    .tick(K.B, K.C, 1).tick(K.B2, K.C2, 1).arc(K.B, K.A, K.C, '', { r: 40 }).arc(K.B2, K.A2, K.C2, '', { r: 40 }); sideLab(F, K.A, K.C, K.B, `${String(hh).replace('.', ',')} m`);
  return { ...q, _mkey: `${hh},${al}`, image: imgPath(n, 9), _fig: () => save(n, 9, F), verify: vq(q, `${hh}`),
    prompt: R`Hai con dốc được mô phỏng bởi các đoạn thẳng $BC$, $B'C'$ có chiều dài bằng nhau và có cùng độ dốc $${g1('B')} = ${g1("B'")}$ (hình bên); $AC$, $A'C'$ vuông góc với mặt đất mô tả độ cao của hai con dốc. Biết con dốc thứ nhất cao $AC = ${fmt(hh)}$ m. Độ cao $A'C'$ của con dốc thứ hai là`,
    explanation: R`Hai tam giác vuông $ABC$ và $A'B'C'$ có cạnh huyền $BC = B'C'$ và góc nhọn $${g1('B')} = ${g1("B'")}$ nên bằng nhau (cạnh huyền – góc nhọn). Vậy $A'C' = AC = ${fmt(hh)}$ m.` };
};
// 10. Bài 4.21: góc DCE
T[10] = (n, idx) => {
  const be = int(22, 44), K = bow(be), q = valQ(be, uniqW(be, [90 - be, 180 - be, 90 + be, 2 * be]), idx, '°'); if (!q) return null;
  const F = bowFig(K).arc(K.B, K.A, K.E, lab(be), { r: 30 }).arc(K.C, K.E, K.D, '?', { r: 30 });
  return { ...q, _mkey: `${be}`, image: imgPath(n, 10), _fig: () => save(n, 10, F), verify: vq(q, `${be}`),
    prompt: R`Cho hình bên, biết $AB = CD$, $${h('BAC')} = ${h('BDC')} = 90^\circ$, $AC$ cắt $BD$ tại $E$ và $${h('ABE')} = ${D_(be)}$. Số đo góc $${h('DCE')}$ là`,
    explanation: R`Hai tam giác vuông $ABE$ và $DCE$ có $AB = DC$, $${h('AEB')} = ${h('DEC')}$ (đối đỉnh) nên $${h('ABE')} = 90^\circ - ${h('AEB')} = 90^\circ - ${h('DEC')} = ${h('DCE')}$, do đó $${tri('ABE')} = ${tri('DCE')}$ (cạnh góc vuông – góc nhọn kề). Vậy $${h('DCE')} = ${D_(be)}$.` };
};
// 11. Bài 4.22: hình chữ nhật, M trung điểm BC
T[11] = (n, idx) => {
  const th = int(30, 60), ans = 2 * th; if (th === 45) return null;
  const K = rect(th), q = valQ(ans, uniqW(ans, [th, 90 - th, 180 - 2 * th, 90 + th]), idx, '°'); if (!q) return null;
  const F = rectFig(K).arc(K.A, K.M, K.B, lab(th), { r: 28 }).arc(K.M, K.D, K.A, '?', { r: 22 });
  return { ...q, _mkey: `${th}`, image: imgPath(n, 11), _fig: () => save(n, 11, F), verify: vq(q, `2*${th}`),
    prompt: R`Cho hình chữ nhật $ABCD$, $M$ là trung điểm của cạnh $BC$ (hình bên). Biết $${h('BAM')} = ${D_(th)}$. Số đo góc $${h('AMD')}$ là`,
    explanation: R`$${tri('ABM')} = ${tri('DCM')}$ (hai cạnh góc vuông: $AB = DC$, $BM = CM$) nên $${h('BMA')} = ${h('CMD')} = 90^\circ - ${D_(th)} = ${D_(90 - th)}$. Vậy $${h('AMD')} = 180^\circ - 2 \cdot ${D_(90 - th)} = ${D_(ans)}$.` };
};
// 12. Ví dụ 1: góc EBC
T[12] = (n, idx) => {
  const a = int(25, 60), K = kiteR(a), q = valQ(a, uniqW(a, [90 - a, 2 * a, 180 - 2 * a, 90 + a]), idx, '°'); if (!q) return null;
  const F = kiteFig(K).seg(K.B, K.D).label(K.E, 'E', P(0.6, 0.8)).arc(K.A, K.C, K.B, lab(a), { r: 30 }).arc(K.A, K.D, K.C, '', { r: 30 }).arc(K.B, K.E, K.C, '?', { r: 22 });
  return { ...q, _mkey: `${a}`, image: imgPath(n, 12), _fig: () => save(n, 12, F), verify: vq(q, `${a}`),
    prompt: R`Cho hình bên, biết $AB \perp BC$, $AD \perp CD$, $${h('BAC')} = ${h('DAC')} = ${D_(a)}$, $AC$ cắt $BD$ tại $E$. Số đo góc $${h('EBC')}$ là`,
    explanation: R`$${tri('BAC')} = ${tri('DAC')}$ (cạnh huyền – góc nhọn) nên $AB = AD$. $${tri('BAE')} = ${tri('DAE')}$ (c.g.c) nên $${h('BEA')} = ${h('DEA')} = 90^\circ$. Tam giác $ABE$ vuông tại $E$: $${h('ABE')} = 90^\circ - ${D_(a)}$, nên $${h('EBC')} = 90^\circ - ${h('ABE')} = ${D_(a)}$.` };
};
// 13. Đúng/Sai: cạnh huyền – cạnh góc vuông
T[13] = (n, pat) => {
  const [X, Y] = two(), b = int(28, 62), L = int(4, 12), [ta, tb, tc, td] = pat; if (Math.abs(b - 45) < 3) return null;
  const [F, r] = rightPair(b, X, Y, { t: [[1, 2, 1], [0, 1, 2]] }); F.arc(r.v1[1], r.v1[2], r.v1[0], lab(b)); sideLab(F, r.v1[0], r.v1[2], r.v1[1], cm(L));
  return { answer: pat, _mkey: `${X}${Y},${b},${L}`, image: imgPath(n, 13), _fig: () => save(n, 13, F),
    prompt: R`Cho hai tam giác $${X.join('')}$ vuông tại $${X[0]}$ và $${Y.join('')}$ vuông tại $${Y[0]}$ có $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$, $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${g1(X[1])} = ${D_(b)}$, $${X[0]}${X[2]} = ${L}$ cm (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Hai tam giác bằng nhau theo trường hợp ${ta ? 'cạnh huyền – cạnh góc vuông' : 'hai cạnh góc vuông'}.`, R`b) $${Y[0]}${Y[2]} = ${tb ? L : L + 2}$ cm.`, R`c) $${g1(Y[2])} = ${D_(tc ? 90 - b : b)}$.`, R`d) $${tri(X[1] + X[0] + X[2])} = ${tri(td ? Y[1] + Y[0] + Y[2] : Y[2] + Y[0] + Y[1])}$.`],
    verify: `(()=>{return [${ta},${tb ? L : L + 2}===${L},${tc ? 90 - b : b}===${90 - b},${td}];})()`,
    explanation: R`a) ${TF(ta)}: $${X[1]}${X[2]}$, $${Y[1]}${Y[2]}$ là cạnh huyền, $${X[0]}${X[1]}$, $${Y[0]}${Y[1]}$ là cạnh góc vuông nên hai tam giác bằng nhau theo trường hợp cạnh huyền – cạnh góc vuông. b) ${TF(tb)}: $${Y[0]}${Y[2]} = ${X[0]}${X[2]} = ${L}$ cm. c) ${TF(tc)}: $${g1(Y[2])} = ${g1(X[2])} = 90^\circ - ${D_(b)} = ${D_(90 - b)}$. d) ${TF(td)}: đỉnh tương ứng $${X[1]}$ – $${Y[1]}$, $${X[0]}$ – $${Y[0]}$, $${X[2]}$ – $${Y[2]}$.` };
};
// 14. Đúng/Sai: Ví dụ 2 (H.4.53)
T[14] = (n, pat) => {
  const ga = 2 * int(25, 60), al = 180 - ga, L = int(4, 12), [ta, tb, tc, td] = pat, K = kiteR(al / 2); if (ga === 90) return null;
  const F = kiteFig(K).tick(K.A, K.B, 1).tick(K.A, K.D, 1).arc(K.C, K.B, K.D, lab(ga), { r: 24, dy: -10 }); sideLab(F, K.B, K.C, K.A, cm(L));
  return { answer: pat, _mkey: `${ga},${L}`, image: imgPath(n, 14), _fig: () => save(n, 14, F),
    prompt: R`Cho tam giác $ABC$ vuông tại $B$ và tam giác $ADC$ vuông tại $D$ có $AB = AD$ (hình bên). Biết $${h('BCD')} = ${D_(ga)}$ và $BC = ${L}$ cm. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('ABC')} = ${tri(ta ? 'ADC' : 'ACD')}$.`, R`b) $DC = ${tb ? L : L + 1}$ cm.`, R`c) $${h('BCA')} = ${D_(tc ? ga / 2 : ga)}$.`, R`d) $${h('BAD')} = ${D_(td ? al : 90 - ga / 2)}$.`],
    verify: `(()=>{return [${ta},${tb ? L : L + 1}===${L},${tc ? ga / 2 : ga}===${ga / 2},${td ? al : 90 - ga / 2}===${al}];})()`,
    explanation: R`a) ${TF(ta)}: cạnh huyền $AC$ chung, cạnh góc vuông $AB = AD$ nên $${tri('ABC')} = ${tri('ADC')}$${ta ? '' : R` ($${tri('ACD')}$ sai thứ tự đỉnh)`}. b) ${TF(tb)}: $DC = BC = ${L}$ cm. c) ${TF(tc)}: $${h('BCA')} = ${h('DCA')} = ${D_(ga)} : 2 = ${D_(ga / 2)}$. d) ${TF(td)}: $${h('BAC')} = 90^\circ - ${D_(ga / 2)} = ${D_(90 - ga / 2)}$ nên $${h('BAD')} = 2 \cdot ${D_(90 - ga / 2)} = ${D_(al)}$.` };
};
// 15. Đúng/Sai thực tế: hai cột và bóng nắng (mở đầu)
T[15] = (n, pat) => {
  const al = int(30, 60), hh = int(20, 60) / 10, [ta, tb, tc, td] = pat; if (al === 45) return null;
  // bóng khớp hình thật: AC = AB·tan(ABC), làm tròn 0,1 m
  const s = Math.round(hh * Math.tan(al * Math.PI / 180) * 10) / 10; if (s < 1.2 || s > 8) return null;
  const C1 = P(0, 0), T1 = P(0, 4), S1 = P(-4 * Math.tan(al * Math.PI / 180), 0), sh = 4 * Math.tan(al * Math.PI / 180), C2 = P(sh + 2.5, 0), T2 = P(sh + 2.5, 4), S2 = P(2.5, 0);
  const F = new Fig(520, 260).seg(P(S1.x - 0.5, 0), P(C2.x + 1, 0), { w: 2.2 }).seg(C1, T1, { w: 4, color: '#555' }).seg(C2, T2, { w: 4, color: '#555' }).seg(T1, S1, { dash: true, color: '#d08c00' }).seg(T2, S2, { dash: true, color: '#d08c00' })
    .label(C1, 'A', P(1, -1)).label(T1, 'B', P(1, 0)).label(S1, 'C', P(0, -1)).label(C2, "A'", P(1, -1)).label(T2, "B'", P(1, 0)).label(S2, "C'", P(0, -1)).arc(T1, C1, S1, lab(al), { r: 30 }).arc(T2, C2, S2, lab(al), { r: 30 }).right(C1, S1, T1).right(C2, S2, T2);
  return { answer: pat, _mkey: `${al},${s},${hh}`, image: imgPath(n, 15), _fig: () => save(n, 15, F),
    prompt: R`Hai chiếc cột $AB$, $A'B'$ dựng thẳng đứng, cao bằng nhau ($AB = A'B' = ${fmt(hh)}$ m). Buổi chiều, tia nắng tạo với hai cột các góc $${h('ABC')} = ${h("A'B'C'")} = ${D_(al)}$; $AC$, $A'C'$ là bóng của hai cột trên mặt đất (hình bên). Biết bóng cột thứ nhất dài $AC = ${fmt(s)}$ m. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('ABC')} = ${tri("A'B'C'")}$ theo trường hợp ${ta ? 'cạnh góc vuông – góc nhọn kề cạnh ấy' : 'cạnh huyền – góc nhọn'}.`, R`b) Bóng cột thứ hai dài $${tb ? fmt(s) : fmt(Math.round((s + 0.5) * 10) / 10)}$ m.`, R`c) Tia nắng tạo với mặt đất góc $${h('ACB')} = ${D_(tc ? 90 - al : al)}$.`, R`d) $BC = A'C'$.`.replace("A'C'", td ? "B'C'" : "A'C'")],
    verify: `(()=>{return [${ta},${tb},${tc},${td}];})()`,
    explanation: R`a) ${TF(ta)}: cạnh góc vuông $AB = A'B'$ và góc nhọn kề cạnh đó $${h('ABC')} = ${h("A'B'C'")}$ nên hai tam giác vuông bằng nhau theo trường hợp cạnh góc vuông – góc nhọn kề${ta ? '' : R`; $AB$ không phải cạnh huyền`}. b) ${TF(tb)}: $A'C' = AC = ${fmt(s)}$ m. c) ${TF(tc)}: tam giác $ABC$ vuông tại $A$ nên $${h('ACB')} = 90^\circ - ${D_(al)} = ${D_(90 - al)}$. d) ${TF(td)}: ${td ? R`$BC = B'C'$ là hai cạnh tương ứng` : R`$BC$ là cạnh huyền còn $A'C'$ là cạnh góc vuông của hai tam giác bằng nhau, $BC = B'C' > A'C'$`}.` };
};
// 16. Đúng/Sai: Luyện tập 2 (tia phân giác)
T[16] = (n, pat) => {
  const al = 2 * int(25, 55), L = int(4, 12), [ta, tb, tc, td] = pat, K = bis(al); if (al === 60 || al === 90) return null;
  const F = bisFig(K).arc(K.O, K.X, K.Y, lab(al), { r: 22 }); sideLab(F, K.M, K.A, K.O, cm(L));
  return { answer: pat, _mkey: `${al},${L}`, image: imgPath(n, 16), _fig: () => save(n, 16, F),
    prompt: R`Cho góc $xOy$ có số đo $${D_(al)}$, $Oz$ là tia phân giác của góc đó. Điểm $M$ thuộc $Oz$, $MA \perp Ox$ tại $A$, $MB \perp Oy$ tại $B$, $MA = ${L}$ cm (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('OMA')} = ${tri(ta ? 'OMB' : 'OBM')}$.`, R`b) $MB = ${tb ? L : 2 * L}$ cm.`, R`c) $${h('AMO')} = ${D_(tc ? 90 - al / 2 : al / 2)}$.`, R`d) $${h('AMB')} = ${D_(td ? 180 - al : 90 + al / 2)}$.`],
    verify: `(()=>{return [${ta},${tb ? L : 2 * L}===${L},${tc ? 90 - al / 2 : al / 2}===${90 - al / 2},${td ? 180 - al : 90 + al / 2}===${180 - al}];})()`,
    explanation: R`a) ${TF(ta)}: hai tam giác vuông $OMA$, $OMB$ có cạnh huyền $OM$ chung, $${h('MOA')} = ${h('MOB')} = ${D_(al / 2)}$ nên $${tri('OMA')} = ${tri('OMB')}$ (cạnh huyền – góc nhọn)${ta ? '' : R`; viết $${tri('OBM')}$ sai thứ tự đỉnh`}. b) ${TF(tb)}: $MB = MA = ${L}$ cm. c) ${TF(tc)}: $${h('AMO')} = 90^\circ - ${D_(al / 2)} = ${D_(90 - al / 2)}$. d) ${TF(td)}: $${h('AMB')} = 2 \cdot ${D_(90 - al / 2)} = ${D_(180 - al)}$.` };
};
// 17. Trả lời ngắn: góc nhọn tương ứng
T[17] = (n) => {
  const [X, Y] = two(), b = int(25, 65); if (b === 45) return null;
  const [F, r] = rightPair(b, X, Y, { t: [[1, 2, 1], [0, 2, 2]] }); F.arc(r.v1[1], r.v1[2], r.v1[0], lab(b)).arc(r.v2[2], r.v2[0], r.v2[1], '?');
  return { answer: [String(90 - b)], _mkey: `${X}${Y},${b}`, image: imgPath(n, 17), _fig: () => save(n, 17, F), verify: `90-${b}`,
    prompt: R`Cho hai tam giác $${X.join('')}$ vuông tại $${X[0]}$ và $${Y.join('')}$ vuông tại $${Y[0]}$ có $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$, $${X[0]}${X[2]} = ${Y[0]}${Y[2]}$ và $${g1(X[1])} = ${D_(b)}$ (hình bên). Tính số đo góc $${Y[2]}$ (đơn vị: độ).`,
    explanation: R`$${tri(X.join(''))} = ${tri(Y.join(''))}$ (cạnh huyền – cạnh góc vuông) nên $${g1(Y[2])} = ${g1(X[2])} = 90^\circ - ${D_(b)} = ${D_(90 - b)}$.` };
};
// 18. Trả lời ngắn: chu vi tam giác DCM (bài 4.22)
T[18] = (n) => {
  // bộ ba (AB, BM, AM) đúng với hình thật (học sinh không cần tính AM, đề cho sẵn)
  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [20, 21, 29]].flatMap(([p, q, r]) => [1, 2, 3, 4, 5, 6].flatMap((k) => [[k * p, k * q, k * r], [k * q, k * p, k * r]])).filter(([a, b]) => a <= 30 && b <= 30);
  const [AB, BM, AM] = pick(TRI), BC = 2 * BM; if (BM / AB > 2.5 || AB / BM > 2.5) return null;
  const th = Math.atan((BC / 2) / AB) * 180 / Math.PI, K = rect(th), F = rectFig(K); sideLab(F, K.A, K.B, K.C, cm(AB)); sideLab(F, K.A, K.M, K.D, cm(AM));
  const ans = AM + AB + BC / 2;
  return { answer: [String(ans)], _mkey: `${AB},${BC},${AM}`, image: imgPath(n, 18), _fig: () => save(n, 18, F), verify: `${AM}+${AB}+${BC}/2`,
    prompt: R`Cho hình chữ nhật $ABCD$ có $AB = ${AB}$ cm, $BC = ${BC}$ cm; $M$ là trung điểm của $BC$ và $AM = ${AM}$ cm (hình bên). Tính chu vi tam giác $DCM$ (đơn vị: cm).`,
    explanation: R`$${tri('ABM')} = ${tri('DCM')}$ (hai cạnh góc vuông: $AB = DC$, $BM = CM$) nên $DM = AM = ${AM}$ cm. Chu vi tam giác $DCM$: $DM + DC + CM = ${AM} + ${AB} + ${BC / 2} = ${ans}$ (cm).` };
};
// 19. Trả lời ngắn: Ví dụ 1, góc BCD khi biết góc BAD
T[19] = (n) => {
  const al = 2 * int(25, 60), K = kiteR(al / 2), F = kiteFig(K).arc(K.A, K.D, K.B, lab(al), { r: 30, dy: -12 }).arc(K.C, K.B, K.D, '?', { r: 22, dy: -10 });
  return { answer: [String(180 - al)], _mkey: `${al}`, image: imgPath(n, 19), _fig: () => save(n, 19, F), verify: `2*(90-${al}/2)`,
    prompt: R`Cho hình bên, biết $AB \perp BC$, $AD \perp CD$, tia $AC$ là tia phân giác của góc $BAD$ và $${h('BAD')} = ${D_(al)}$. Tính số đo góc $${h('BCD')}$ (đơn vị: độ).`,
    explanation: R`$${tri('BAC')} = ${tri('DAC')}$ (cạnh huyền – góc nhọn) nên $${h('BCA')} = ${h('DCA')} = 90^\circ - ${D_(al / 2)} = ${D_(90 - al / 2)}$. Vậy $${h('BCD')} = 2 \cdot ${D_(90 - al / 2)} = ${D_(180 - al)}$.` };
};
// 20. Trả lời ngắn thực tế: hai thang, góc với tường
T[20] = (n) => {
  const al = int(50, 75), K = ladders(al), F = ladFig(K).arc(K.A, K.H, K.B, lab(al)).arc(K.B2, K.A2, K.H2, '?', { r: 30 });
  return { answer: [String(90 - al)], _mkey: `${al}`, image: imgPath(n, 20), _fig: () => save(n, 20, F), verify: `90-${al}`,
    prompt: R`Hai chiếc thang dài bằng nhau ($AB = A'B'$) dựa vào tường thẳng đứng với cùng độ cao $BH = B'H'$ (hình bên). Thang thứ nhất tạo với mặt đất góc $${h('BAH')} = ${D_(al)}$. Tính góc $${h("A'B'H'")}$ giữa thang thứ hai và bức tường (đơn vị: độ).`,
    explanation: R`$${tri('ABH')} = ${tri("A'B'H'")}$ (cạnh huyền – cạnh góc vuông) nên $${h("B'A'H'")} = ${D_(al)}$. Tam giác $A'B'H'$ vuông tại $H'$: $${h("A'B'H'")} = 90^\circ - ${D_(al)} = ${D_(90 - al)}$.` };
};
// 21. Trả lời ngắn thực tế: giá đỡ chữ X (bài 4.21), góc BEC
T[21] = (n) => {
  const be = int(22, 44), K = bow(be), F = bowFig(K).arc(K.B, K.A, K.E, lab(be), { r: 30 }).arc(K.E, K.B, K.C, '?', { r: 20 });
  return { answer: [String(90 + be)], _mkey: `${be}`, image: imgPath(n, 21), _fig: () => save(n, 21, F), verify: `180-(90-${be})`,
    prompt: R`Một giá đỡ có hai thanh $AC$, $BD$ bắt chéo nhau tại $E$; hai thanh $AB$, $DC$ dài bằng nhau và $${h('BAC')} = ${h('BDC')} = 90^\circ$ (hình bên). Biết $${h('ABE')} = ${D_(be)}$. Tính số đo góc $${h('BEC')}$ (đơn vị: độ).`,
    explanation: R`Tam giác $ABE$ vuông tại $A$: $${h('AEB')} = 90^\circ - ${D_(be)} = ${D_(90 - be)}$. $${h('BEC')}$ kề bù với $${h('AEB')}$ nên $${h('BEC')} = 180^\circ - ${D_(90 - be)} = ${D_(90 + be)}$.` };
};
// 22. Trả lời ngắn: Luyện tập 2, góc AMB
T[22] = (n) => {
  const al = int(50, 130), K = bis(al), F = bisFig(K).arc(K.O, K.X, K.Y, lab(al), { r: 22 }).arc(K.M, K.A, K.B, '?', { r: 18 });
  return { answer: [String(180 - al)], _mkey: `${al}`, image: imgPath(n, 22), _fig: () => save(n, 22, F), verify: `2*(90-${al}/2)`,
    prompt: R`Cho góc $xOy$ có số đo $${D_(al)}$, $Oz$ là tia phân giác của góc đó. Điểm $M$ thuộc $Oz$, $MA \perp Ox$ tại $A$, $MB \perp Oy$ tại $B$ (hình bên). Tính số đo góc $${h('AMB')}$ (đơn vị: độ).`,
    explanation: R`$${tri('OMA')} = ${tri('OMB')}$ (cạnh huyền – góc nhọn) nên $${h('AMO')} = ${h('BMO')} = 90^\circ - ${D_(al / 2)}$. Vậy $${h('AMB')} = 2(90^\circ - ${D_(al / 2)}) = ${D_(180 - al)}$.`.replace(`${D_(al / 2)}`, R`\frac{${al}^\circ}{2}`) };
};

// ---------- Thông tin câu ----------
const META = [
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false],
  ['mcq', 'NB', true], ['mcq', 'TH', false], ['mcq', 'TH', false], ['mcq', 'TH', false],
  ['mcq', 'NB', true], ['mcq', 'VD', false], ['mcq', 'VD', false], ['mcq', 'VD', false],
  ['tf', 'NB', false], ['tf', 'TH', false], ['tf', 'VD', true], ['tf', 'TH', false],
  ['short', 'NB', false], ['short', 'TH', false], ['short', 'TH', false], ['short', 'TH', true],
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
  exams.push({ slug: `toan7-bai15-tam-giac-vuong-bang-nhau-${nn}`, title: `Bài 15. Các trường hợp bằng nhau của tam giác vuông — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 15 (Các trường hợp bằng nhau của tam giác vuông), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 7, chapter: 'Chương IV. Tam giác bằng nhau', topic: 'Bài 15. Các trường hợp bằng nhau của tam giác vuông', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu)`);
