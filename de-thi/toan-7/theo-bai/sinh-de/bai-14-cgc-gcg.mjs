#!/usr/bin/env node
// Sinh 20 đề cho Toán 7 · Bài 14. Trường hợp bằng nhau thứ hai và thứ ba của tam giác (c.g.c, g.c.g).
// Phạm vi: SGK KNTT tr. 70–74 + Bài 12–13 + Chương III. Không dùng tam giác vuông bằng nhau (Bài 15), tam giác cân (Bài 16).
//   node sinh-de/bai-14-cgc-gcg.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, add, sub, mul, unit, angAt, triFromAngles, Fig, pairTri, sideLab, triBase } from './hinh-hoc.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'bai-14';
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
const randTri = () => { for (;;) { const b = int(35, 85), c = int(35, 85); if (ok(180 - b - c) && Math.abs(b - c) > 6) return triFromAngles(b, c); } };
const pairFig = (v, X, Y, marks, W = 520) => { const F = new Fig(W, 260); const r = pairTri(F, v, X, Y, { flip: pick([true, false]), rot: pick([0, 20, -20, 30, -30]), marks }); return [F, r]; };
const lbl = (F, p, s, d) => F.label(p, s, d);
// hình 4.32: O đỉnh, A B C D thẳng hàng; AD = L, BC = m
const fig432 = (L, m) => ({ O: P(0, L * 0.42), A: P(-L / 2, 0), B: P(-m / 2, 0), C: P(m / 2, 0), D: P(L / 2, 0) });
// hai đoạn AC, BD cắt nhau tại trung điểm chung O (hình bình hành ABCD: A trên trái, B trên phải, C dưới phải, D dưới trái)
const figPar = (w, s, hh) => { const A = P(s, hh), B = P(w + s, hh), C = P(w, 0), D = P(0, 0); return { A, B, C, D, O: mul(add(A, C), 0.5) }; };
// hình chữ Z (H.4.36): A C D thẳng hàng, B C E thẳng hàng, CA = CD
const figZ = (al, ga) => { const t = triFromAngles(al, ga); const A = t.B, C = t.C, B = t.A; return { A, B, C, D: sub(mul(C, 2), A), E: sub(mul(C, 2), B) }; };
// hình diều c.g.c (Ví dụ 1): trục AC, aA = góc BAC
function kite(aA, aC) { const t = triFromAngles(aA, aC); return { A: t.B, C: t.C, B: t.A, D: P(t.A.x, -t.A.y) }; }
// bài 4.19: Oz phân giác góc xOy (= al), C thuộc Oz, A thuộc Ox, B thuộc Oy, góc CAO = be
function fig419(al, be) { const t = triFromAngles(al / 2, be); const O = t.B, C = t.A, A0 = t.C; const u = unit(C), A = A0, B = sub(mul(u, 2 * (A.x * u.x + A.y * u.y)), A); return { O, A, B, C }; }

const T = {};
// 1. Góc xen giữa hai cạnh
T[1] = (n, idx) => {
  const X = pick(NS), i = int(0, 2), j = (i + 1) % 3, k = (i + 2) % 3;
  const corr = `$${h(X[j] + X[i] + X[k])}$`, wr = [`$${h(X[i] + X[j] + X[k])}$`, `$${h(X[i] + X[k] + X[j])}$`, `Góc ngoài tại đỉnh $${X[i]}$`];
  const q = textQ(corr, wr, idx); if (!q) return null; const t = randTri(), F = triBase(new Fig(), t.A, t.B, t.C, X);
  return { ...q, _mkey: `${X}${i}`, image: imgPath(n, 1), _fig: () => save(n, 1, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Cho tam giác $${X.join('')}$ (hình bên). Góc xen giữa hai cạnh $${X[i]}${X[j]}$ và $${X[i]}${X[k]}$ là`,
    explanation: R`Góc xen giữa hai cạnh $${X[i]}${X[j]}$ và $${X[i]}${X[k]}$ là góc tạo bởi hai cạnh đó, có đỉnh là đỉnh chung $${X[i]}$: $${h(X[j] + X[i] + X[k])}$.` };
};
// 2. Hai góc kề một cạnh
T[2] = (n, idx) => {
  const X = pick(NS), i = int(0, 2), j = (i + 1) % 3, k = (i + 2) % 3, A = (a, b) => `$${g1(a)}$ và $${g1(b)}$`;
  const corr = A(X[j], X[k]), wr = [A(X[i], X[j]), A(X[i], X[k]), `$${g1(X[i])}$, $${g1(X[j])}$ và $${g1(X[k])}$`];
  const q = textQ(corr, wr, idx); if (!q) return null; const t = randTri(), F = triBase(new Fig(), t.A, t.B, t.C, X);
  return { ...q, _mkey: `${X}${i}`, image: imgPath(n, 2), _fig: () => save(n, 2, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Cho tam giác $${X.join('')}$ (hình bên). Hai góc kề cạnh $${X[j]}${X[k]}$ là`,
    explanation: R`Hai góc kề cạnh $${X[j]}${X[k]}$ là hai góc có đỉnh tại hai đầu mút của cạnh đó: $${g1(X[j])}$ và $${g1(X[k])}$.` };
};
// 3. Nhận ra trường hợp bằng nhau từ kí hiệu trên hình
const CASES = { ccc: { t: [[0, 1, 1], [1, 2, 2], [2, 0, 3]] }, cgc: { t: [[0, 1, 1], [0, 2, 2]], a: [[0, 1]] }, gcg: { t: [[1, 2, 1]], a: [[1, 1], [2, 2]] } };
const CNAME = { ccc: 'c.c.c', cgc: 'c.g.c', gcg: 'g.c.g' };
T[3] = (n, idx) => {
  const [X, Y] = two(), cs = pick(['cgc', 'gcg', 'cgc', 'gcg', 'ccc']), t = randTri();
  const q = textQ(`Cạnh – góc – cạnh (c.g.c)`.replace(/.*/, cs === 'cgc' ? 'Cạnh – góc – cạnh (c.g.c)' : cs === 'gcg' ? 'Góc – cạnh – góc (g.c.g)' : 'Cạnh – cạnh – cạnh (c.c.c)'),
    ['Cạnh – góc – cạnh (c.g.c)', 'Góc – cạnh – góc (g.c.g)', 'Cạnh – cạnh – cạnh (c.c.c)', 'Chưa đủ điều kiện để kết luận'].filter((s) => !s.includes(CNAME[cs])), idx); if (!q) return null;
  const [F] = pairFig([t.A, t.B, t.C], X, Y, CASES[cs]);
  return { ...q, _mkey: `${X}${Y}${cs}`, image: imgPath(n, 3), _fig: () => save(n, 3, F), verify: `${JSON.stringify(q._o)}.findIndex(s=>s.includes('${CNAME[cs]}'))`,
    prompt: R`Hai tam giác $${X.join('')}$ và $${Y.join('')}$ ở hình bên có các cạnh, góc bằng nhau được đánh dấu giống nhau. Hai tam giác đó bằng nhau theo trường hợp nào?`,
    explanation: cs === 'cgc' ? R`Hình cho $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${X[0]}${X[2]} = ${Y[0]}${Y[2]}$ và góc xen giữa $${g1(X[0])} = ${g1(Y[0])}$ nên hai tam giác bằng nhau theo trường hợp c.g.c.`
      : cs === 'gcg' ? R`Hình cho $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$ và hai góc kề cạnh đó: $${g1(X[1])} = ${g1(Y[1])}$, $${g1(X[2])} = ${g1(Y[2])}$ nên hai tam giác bằng nhau theo trường hợp g.c.g.`
        : R`Hình cho ba cặp cạnh bằng nhau nên hai tam giác bằng nhau theo trường hợp c.c.c.` };
};
// 4. Thêm điều kiện để bằng nhau theo c.g.c
T[4] = (n, idx) => {
  const [X, Y] = two(), i = int(0, 2), j = (i + 1) % 3, k = (i + 2) % 3; // biết X_iX_j = Y_iY_j, góc X_j = Y_j → cần X_jX_k = Y_jY_k
  const corr = `$${X[j]}${X[k]} = ${Y[j]}${Y[k]}$`, wr = [`$${X[i]}${X[k]} = ${Y[i]}${Y[k]}$`, `$${g1(X[i])} = ${g1(Y[i])}$`, `$${g1(X[k])} = ${g1(Y[k])}$`];
  const q = textQ(corr, wr, idx); if (!q) return null; const t = randTri();
  const ii = [i, j, k]; const [F] = pairFig([t.A, t.B, t.C], X, Y, { t: [[i, j, 1]], a: [[j, 1]] });
  return { ...q, _mkey: `${X}${Y}${i}`, image: imgPath(n, 4), _fig: () => save(n, 4, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Hai tam giác $${X.join('')}$ và $${Y.join('')}$ có $${X[i]}${X[j]} = ${Y[i]}${Y[j]}$, $${g1(X[j])} = ${g1(Y[j])}$ (hình bên). Cần thêm điều kiện nào để $${tri(X.join(''))} = ${tri(Y.join(''))}$ theo trường hợp cạnh – góc – cạnh?`,
    explanation: R`Góc $${X[j]}$ phải là góc xen giữa hai cạnh, nên cạnh còn lại là $${X[j]}${X[k]}$: cần $${X[j]}${X[k]} = ${Y[j]}${Y[k]}$. Các điều kiện $${X[i]}${X[k]} = ${Y[i]}${Y[k]}$ (góc $${X[j]}$ không xen giữa) hay về góc không cho trường hợp c.g.c.` };
};
// 5. Thêm điều kiện để bằng nhau theo g.c.g
T[5] = (n, idx) => {
  const [X, Y] = two(), i = int(0, 2), j = (i + 1) % 3, k = (i + 2) % 3; // biết góc X_j, cạnh X_jX_k → cần góc X_k
  const corr = `$${g1(X[k])} = ${g1(Y[k])}$`, wr = [`$${g1(X[i])} = ${g1(Y[i])}$`, `$${X[i]}${X[k]} = ${Y[i]}${Y[k]}$`, `$${X[i]}${X[j]} = ${Y[i]}${Y[j]}$`];
  const q = textQ(corr, wr, idx); if (!q) return null; const t = randTri();
  const [F] = pairFig([t.A, t.B, t.C], X, Y, { t: [[j, k, 1]], a: [[j, 1]] });
  return { ...q, _mkey: `${X}${Y}${i}`, image: imgPath(n, 5), _fig: () => save(n, 5, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Hai tam giác $${X.join('')}$ và $${Y.join('')}$ có $${g1(X[j])} = ${g1(Y[j])}$, $${X[j]}${X[k]} = ${Y[j]}${Y[k]}$ (hình bên). Cần thêm điều kiện nào để $${tri(X.join(''))} = ${tri(Y.join(''))}$ theo trường hợp góc – cạnh – góc?`,
    explanation: R`Trường hợp g.c.g cần cạnh $${X[j]}${X[k]}$ và hai góc kề cạnh đó: đã có $${g1(X[j])} = ${g1(Y[j])}$, cần thêm $${g1(X[k])} = ${g1(Y[k])}$. Điều kiện $${X[i]}${X[j]} = ${Y[i]}${Y[j]}$ cho trường hợp c.g.c, không phải g.c.g.` };
};
// 6. Hai đoạn cắt nhau tại trung điểm chung (SGK 4.13)
T[6] = (n, idx) => {
  const w = int(6, 10), s = int(2, 5), hh = int(4, 6), K = figPar(w, s, hh), al = Math.round(angAt(K.A, K.O, K.B)), be = Math.round(angAt(K.B, K.O, K.A));
  if (al === be) return null;
  const q = valQ(al, uniqW(al, [be, 180 - al, 180 - al - be, al + be]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const F = new Fig(); F.seg(K.A, K.B).seg(K.C, K.D).seg(K.A, K.C).seg(K.B, K.D).label(K.A, 'A', P(-1, 1)).label(K.B, 'B', P(1, 1)).label(K.C, 'C', P(1, -1)).label(K.D, 'D', P(-1, -1)).label(K.O, 'O', P(0, 1.2))
    .tick(K.O, K.A, 1).tick(K.O, K.C, 1).tick(K.O, K.B, 2).tick(K.O, K.D, 2).arc(K.A, K.O, K.B, lab(al), { r: 30 }).arc(K.C, K.O, K.D, '?', { r: 24 });
  return { ...q, _mkey: `${w},${s},${hh}`, image: imgPath(n, 6), _fig: () => save(n, 6, F), verify: vq(q, `${al}`),
    prompt: R`Hai đoạn thẳng $AC$ và $BD$ cắt nhau tại $O$ sao cho $OA = OC$, $OB = OD$ (hình bên). Biết $${h('OAB')} = ${D_(al)}$. Số đo góc $${h('OCD')}$ là`,
    explanation: R`$${tri('OAB')}$ và $${tri('OCD')}$ có $OA = OC$, $${h('AOB')} = ${h('COD')}$ (đối đỉnh), $OB = OD$ nên $${tri('OAB')} = ${tri('OCD')}$ (c.g.c). Suy ra $${h('OCD')} = ${h('OAB')} = ${D_(al)}$.` };
};
// 7. Thực tế: khung chữ Z (Ví dụ 2), độ dài tương ứng
T[7] = (n, idx) => {
  const al = int(30, 55), ga = int(40, 80), d = int(8, 25) * 5; if (!ok(al, ga, 180 - al - ga)) return null;
  const Z = figZ(al, ga), q = valQ(d, uniqW(d, [d * 2, d + 10, d - 10, d / 2]).filter(Number.isInteger), idx, ' cm'); if (!q) return null;
  const F = new Fig(); F.seg(Z.A, Z.D).seg(Z.B, Z.E).seg(Z.A, Z.B, { w: 2.4 }).seg(Z.D, Z.E, { w: 2.4 }).label(Z.A, 'A').label(Z.B, 'B').label(Z.C, 'C', P(0.2, 1)).label(Z.D, 'D').label(Z.E, 'E')
    .tick(Z.A, Z.C, 1).tick(Z.C, Z.D, 1).arc(Z.A, Z.B, Z.C, '', { color: '#c0392b' }).arc(Z.D, Z.E, Z.C, '', { color: '#c0392b' }); sideLab(F, Z.A, Z.B, Z.C, cm(d));
  return { ...q, _mkey: `${al},${ga},${d}`, image: imgPath(n, 7), _fig: () => save(n, 7, F), verify: vq(q, `${d}`),
    prompt: R`Một khung kim loại hình chữ Z gồm thanh $AB$, thanh $DE$ và hai thanh $AD$, $BE$ cắt nhau tại $C$ như hình bên, với $CA = CD$, $${h('BAC')} = ${h('EDC')}$. Biết $AB = ${d}$ cm. Độ dài thanh $DE$ là`,
    explanation: R`$${tri('ABC')}$ và $${tri('DEC')}$ có $${h('BAC')} = ${h('EDC')}$, $AC = DC$, $${h('ACB')} = ${h('DCE')}$ (đối đỉnh) nên $${tri('ABC')} = ${tri('DEC')}$ (g.c.g). Suy ra $DE = AB = ${d}$ cm.` };
};
// 8. Luyện tập 1: tính góc còn lại để nhận ra c.g.c
T[8] = (n, idx) => {
  const [X, Y] = two(), b = int(35, 80), c = int(35, 80), a = 180 - b - c; if (!ok(a) || Math.abs(b - c) < 8) return null;
  const t = triFromAngles(b, c), q = valQ(c, uniqW(c, [b, a, 180 - c, b + c]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const [F, r] = pairFig([t.A, t.B, t.C], X, Y, { t: [[0, 1, 1], [0, 2, 2]] });
  F.arc(r.v1[0], r.v1[1], r.v1[2], lab(a)).arc(r.v2[1], r.v2[2], r.v2[0], lab(b)).arc(r.v2[2], r.v2[0], r.v2[1], lab(c)).arc(r.v1[2], r.v1[0], r.v1[1], '?');
  return { ...q, _mkey: `${b},${c}`, image: imgPath(n, 8), _fig: () => save(n, 8, F), verify: vq(q, `180-${a}-${b}`),
    prompt: R`Cho hình bên, biết $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${X[0]}${X[2]} = ${Y[0]}${Y[2]}$, $${g1(X[0])} = ${D_(a)}$, $${g1(Y[1])} = ${D_(b)}$ và $${g1(Y[2])} = ${D_(c)}$. Số đo góc $${X[2]}$ là`,
    explanation: R`Trong $${tri(Y.join(''))}$: $${g1(Y[0])} = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)} = ${g1(X[0])}$. Hai tam giác có hai cạnh và góc xen giữa bằng nhau nên $${tri(X.join(''))} = ${tri(Y.join(''))}$ (c.g.c). Suy ra $${g1(X[2])} = ${g1(Y[2])} = ${D_(c)}$.`.replace(R`$${g1(Y[2])} = ${D_(c)}$.` + 'X', '') };
};
// 9. Hình diều c.g.c (Ví dụ 1)
T[9] = (n, idx) => {
  const al = 2 * int(25, 50), be = int(45, 100), gC = 180 - al / 2 - be; if (!ok(al / 2, be, gC) || gC > 75) return null;
  const K = kite(al / 2, gC), q = valQ(gC, uniqW(gC, [be, al / 2, gC + 10, 2 * gC, gC - 10]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.A, K.D, 1).arc(K.A, K.C, K.B, '', { r: 26, color: '#c0392b' }).arc(K.A, K.D, K.C, '', { r: 26, color: '#c0392b' }).arc(K.B, K.A, K.C, lab(be), { r: 22 }).arc(K.C, K.A, K.D, '?', { r: 26 });
  return { ...q, _mkey: `${al},${be}`, image: imgPath(n, 9), _fig: () => save(n, 9, F), verify: vq(q, `180-${al}/2-${be}`),
    prompt: R`Cho hình bên, biết $AB = AD$, $${h('BAC')} = ${h('DAC')}$, $${h('BAD')} = ${D_(al)}$ và $${h('ABC')} = ${D_(be)}$. Số đo góc $${h('ACD')}$ là`,
    explanation: R`$${tri('ABC')} = ${tri('ADC')}$ (c.g.c: $AB = AD$, $${h('BAC')} = ${h('DAC')}$, $AC$ chung) nên $${h('ACD')} = ${h('ACB')}$. Mà $${h('BAC')} = ${D_(al / 2)}$, nên $${h('ACB')} = 180^\circ - ${D_(al / 2)} - ${D_(be)} = ${D_(gC)}$.` };
};
// 10. H.4.32: AC = DB
T[10] = (n, idx) => {
  const m = int(2, 8), L = m + 2 * int(3, 9), ans = (L + m) / 2, ab = (L - m) / 2;
  const K = fig432(L, m), q = valQ(ans, uniqW(ans, [ab, L, m, L - m]), idx, ' cm'); if (!q) return null;
  const F = new Fig(); F.seg(K.A, K.D).seg(K.O, K.A).seg(K.O, K.B).seg(K.O, K.C).seg(K.O, K.D).label(K.O, 'O', P(0, 1)).label(K.A, 'A', P(-1, -1)).label(K.B, 'B', P(0, -1)).label(K.C, 'C', P(0, -1)).label(K.D, 'D', P(1, -1))
    .tick(K.O, K.A, 1).tick(K.O, K.D, 1).tick(K.A, K.B, 2).tick(K.C, K.D, 2).arc(K.A, K.B, K.O, '', { color: '#c0392b' }).arc(K.D, K.O, K.C, '', { color: '#c0392b' });
  return { ...q, _mkey: `${L},${m}`, image: imgPath(n, 10), _fig: () => save(n, 10, F), verify: vq(q, `(${L}+${m})/2`),
    prompt: R`Cho hình bên, biết $${h('OAB')} = ${h('ODC')}$, $OA = OD$, $AB = CD$, bốn điểm $A, B, C, D$ thẳng hàng theo thứ tự đó, $AD = ${L}$ cm và $BC = ${m}$ cm. Độ dài đoạn $DB$ là`,
    explanation: R`$AB = CD = (${L} - ${m}) : 2 = ${fmt(ab)}$ (cm). $${tri('OAC')} = ${tri('ODB')}$ (c.g.c: $OA = OD$, $${h('OAC')} = ${h('ODB')}$, $AC = DB$ vì $AC = AB + BC = CD + BC = DB$). Vậy $DB = AC = ${fmt(ab)} + ${m} = ${fmt(ans)}$ (cm).` };
};
// 11. Thực tế: đo khoảng cách qua ao
const pond = (F, A, B) => { const c = mul(add(A, B), 0.5), d = unit(sub(B, A)), nn = P(-d.y, d.x), L = Math.hypot(B.x - A.x, B.y - A.y); const ps = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * 2 * Math.PI; ps.push(add(c, add(mul(d, Math.cos(t) * L * 0.33), mul(nn, Math.sin(t) * L * 0.16)))); } F.poly(ps, { fill: '#9fd3f5', op: 0.7 }); return F; };
T[11] = (n, idx) => {
  const d = int(15, 45), a = int(12, 30), b = int(12, 30); if (a === b || Math.abs(a - b) < 3) return null;
  const K = figPar(9, int(2, 4), 5), q = valQ(d, uniqW(d, [a + b, a, b, 2 * d]), idx, ' m'); if (!q) return null;
  const F = pond(new Fig(), K.A, K.B); F.seg(K.A, K.B, { dash: true }).seg(K.C, K.D).seg(K.A, K.C).seg(K.B, K.D).label(K.A, 'A', P(-1, 1)).label(K.B, 'B', P(1, 1)).label(K.C, 'C', P(1, -1)).label(K.D, 'D', P(-1, -1)).label(K.O, 'O', P(0, 1.2))
    .tick(K.O, K.A, 1).tick(K.O, K.C, 1).tick(K.O, K.B, 2).tick(K.O, K.D, 2).text(mul(add(K.A, K.B), 0.5), 'ao', { dy: 6, size: 15 });
  return { ...q, _mkey: `${d},${a},${b}`, image: imgPath(n, 11), _fig: () => save(n, 11, F), verify: vq(q, `${d}`),
    prompt: R`Để đo khoảng cách giữa hai cây $A$ và $B$ ở hai đầu một cái ao, người ta chọn điểm $O$ trên bờ, đo được $OA = ${a}$ m, $OB = ${b}$ m; rồi lấy điểm $C$ trên tia đối của tia $OA$ sao cho $OC = OA$, điểm $D$ trên tia đối của tia $OB$ sao cho $OD = OB$ (hình bên). Đo được $CD = ${d}$ m. Khoảng cách $AB$ là`,
    explanation: R`$${tri('OAB')}$ và $${tri('OCD')}$ có $OA = OC$, $${h('AOB')} = ${h('COD')}$ (đối đỉnh), $OB = OD$ nên $${tri('OAB')} = ${tri('OCD')}$ (c.g.c). Suy ra $AB = CD = ${d}$ m. Phương án $${a + b}$ m là $OA + OB$.` };
};
// 12. Bài 4.19: Oz là phân giác, góc CAO = góc CBO
T[12] = (n, idx) => {
  const al = 2 * int(25, 50), be = int(40, 90), c = 180 - al / 2 - be; if (!ok(al / 2, be, c) || c < 30 || c > 75) return null;
  const K = fig419(al, be), ans = 2 * c, q = valQ(ans, uniqW(ans, [c, 180 - al, 2 * be, 180 - be]).filter((x) => x < 180), idx, '°'); if (!q) return null;
  const xP = P(Math.max(K.A.x, 6) * 1.3, 0), yP = mul(unit(K.B), Math.hypot(xP.x, xP.y)), zP = mul(unit(K.C), Math.hypot(K.C.x, K.C.y) * 1.35);
  const F = new Fig(); F.seg(K.O, xP).seg(K.O, yP).seg(K.O, zP, { dash: true }).seg(K.A, K.C).seg(K.B, K.C).label(K.O, 'O', P(-1, -1)).label(K.A, 'A', P(0, -1)).label(K.B, 'B', P(-1, 0.4)).label(K.C, 'C', P(0.6, 1))
    .label(xP, 'x', P(0, -1)).label(yP, 'y', P(-1, 0)).label(zP, 'z', P(1, 0)).arc(K.O, xP, yP, lab(al), { r: 22 }).arc(K.A, K.C, K.O, lab(be), { r: 22 }).arc(K.B, K.O, K.C, '', { r: 22, color: '#c0392b' }).arc(K.C, K.A, K.B, '?', { r: 18 });
  return { ...q, _mkey: `${al},${be}`, image: imgPath(n, 12), _fig: () => save(n, 12, F), verify: vq(q, `2*(180-${al}/2-${be})`),
    prompt: R`Cho góc $xOy$ có số đo $${D_(al)}$, tia $Oz$ là tia phân giác của góc đó. Các điểm $A, B, C$ lần lượt thuộc các tia $Ox, Oy, Oz$ sao cho $${h('CAO')} = ${h('CBO')} = ${D_(be)}$ (hình bên). Số đo góc $${h('ACB')}$ là`,
    explanation: R`Trong tam giác $OAC$: $${h('ACO')} = 180^\circ - ${D_(al / 2)} - ${D_(be)} = ${D_(c)}$; tương tự $${h('BCO')} = ${D_(c)}$ (hoặc vì $${tri('OAC')} = ${tri('OBC')}$ theo g.c.g). Vậy $${h('ACB')} = 2 \cdot ${D_(c)} = ${D_(ans)}$.` };
};
// 13. Đúng/Sai: c.g.c với số đo
T[13] = (n, pat) => {
  const [X, Y] = two(), b = int(40, 80), c = int(35, 80), a = 180 - b - c, [ta, tb, tc, td] = pat; if (!ok(a) || Math.abs(b - c) < 8 || Math.abs(a - c) < 5) return null;
  const t = triFromAngles(b, c), L = int(5, 12), [F, r] = pairFig([t.A, t.B, t.C], X, Y, { t: [[0, 1, 1], [1, 2, 2]], a: [[1, 1]] });
  F.arc(r.v1[2], r.v1[0], r.v1[1], lab(c), { r: 30 }); sideLab(F, r.v1[2], r.v1[0], r.v1[1], cm(L));
  return { answer: pat, _mkey: `${b},${c},${L}`, image: imgPath(n, 13), _fig: () => save(n, 13, F),
    prompt: R`Cho hai tam giác $${X.join('')}$ và $${Y.join('')}$ có $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${g1(X[1])} = ${g1(Y[1])}$, $${X[1]}${X[2]} = ${Y[1]}${Y[2]}$, $${X[2]}${X[0]} = ${L}$ cm và $${g1(X[2])} = ${D_(c)}$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri(X.join(''))} = ${tri(ta ? Y.join('') : Y[0] + Y[2] + Y[1])}$.`, R`b) $${Y[2]}${Y[0]} = ${tb ? L : L + 1}$ cm.`, R`c) $${g1(Y[2])} = ${D_(tc ? c : a)}$.`, R`d) Hai tam giác bằng nhau theo trường hợp ${td ? 'cạnh – góc – cạnh' : 'góc – cạnh – góc'}.`],
    verify: `(()=>{return [${ta},${tb ? L : L + 1}===${L},${tc ? c : a}===${c},${td}];})()`,
    explanation: R`Góc $${X[1]}$ xen giữa hai cạnh $${X[0]}${X[1]}$, $${X[1]}${X[2]}$ nên $${tri(X.join(''))} = ${tri(Y.join(''))}$ (c.g.c). a) ${TF(ta)}: ${ta ? 'đúng thứ tự đỉnh' : 'sai thứ tự đỉnh tương ứng'}. b) ${TF(tb)}: $${Y[2]}${Y[0]} = ${X[2]}${X[0]} = ${L}$ cm. c) ${TF(tc)}: $${g1(Y[2])} = ${g1(X[2])} = ${D_(c)}$. d) ${TF(td)}: trường hợp cạnh – góc – cạnh.` };
};
// 14. Đúng/Sai thực tế: giá treo chữ Z
T[14] = (n, pat) => {
  const al = int(30, 55), ga = int(40, 80), b = 180 - al - ga, d = int(6, 20) * 5, [ta, tb, tc, td] = pat; if (!ok(al, ga, b) || b === ga) return null;
  const Z = figZ(al, ga), F = new Fig(); F.seg(Z.A, Z.D).seg(Z.B, Z.E).seg(Z.A, Z.B, { w: 2.4 }).seg(Z.D, Z.E, { w: 2.4 }).label(Z.A, 'A').label(Z.B, 'B').label(Z.C, 'C', P(0.2, 1)).label(Z.D, 'D').label(Z.E, 'E')
    .tick(Z.A, Z.C, 1).tick(Z.C, Z.D, 1).arc(Z.A, Z.B, Z.C, lab(al)).arc(Z.D, Z.E, Z.C, '', { color: '#c0392b' }).arc(Z.C, Z.A, Z.B, lab(ga), { r: 22 }); sideLab(F, Z.A, Z.B, Z.C, cm(d));
  return { answer: pat, _mkey: `${al},${ga},${d}`, image: imgPath(n, 14), _fig: () => save(n, 14, F),
    prompt: R`Một giá treo có dạng như hình bên: hai thanh $AD$ và $BE$ cắt nhau tại $C$, $CA = CD$, $${h('BAC')} = ${h('EDC')} = ${D_(al)}$, $${h('ACB')} = ${D_(ga)}$, $AB = ${d}$ cm. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${h('DCE')} = ${D_(ta ? ga : 180 - ga)}$.`, R`b) $${tri('ABC')} = ${tri(tb ? 'DEC' : 'DCE')}$.`, R`c) $DE = ${tc ? d : d + 5}$ cm.`, R`d) $${h('DEC')} = ${D_(td ? b : ga)}$.`],
    verify: `(()=>{const b=180-${al}-${ga};return [${ta ? ga : 180 - ga}===${ga},${tb},${tc ? d : d + 5}===${d},${td ? b : ga}===b];})()`,
    explanation: R`a) ${TF(ta)}: $${h('DCE')} = ${h('ACB')} = ${D_(ga)}$ (đối đỉnh). b) ${TF(tb)}: $${h('BAC')} = ${h('EDC')}$, $AC = DC$, $${h('ACB')} = ${h('DCE')}$ nên $${tri('ABC')} = ${tri('DEC')}$ (g.c.g)${tb ? '' : R`; viết $${tri('DCE')}$ sai thứ tự đỉnh`}. c) ${TF(tc)}: $DE = AB = ${d}$ cm. d) ${TF(td)}: $${h('DEC')} = ${h('ABC')} = 180^\circ - ${D_(al)} - ${D_(ga)} = ${D_(b)}$.` };
};
// 15. Đúng/Sai thực tế: đo khoảng cách qua ao
T[15] = (n, pat) => {
  const d = int(15, 45), [ta, tb, tc, td] = pat, K = figPar(9, int(2, 4), 5), al = Math.round(angAt(K.A, K.O, K.B)); if (Math.abs(angAt(K.O, K.A, K.B) - 90) < 4 || al === 90) return null;
  const F = pond(new Fig(), K.A, K.B); F.seg(K.A, K.B, { dash: true }).seg(K.C, K.D).seg(K.A, K.C).seg(K.B, K.D).label(K.A, 'A', P(-1, 1)).label(K.B, 'B', P(1, 1)).label(K.C, 'C', P(1, -1)).label(K.D, 'D', P(-1, -1)).label(K.O, 'O', P(0, 1.2))
    .tick(K.O, K.A, 1).tick(K.O, K.C, 1).tick(K.O, K.B, 2).tick(K.O, K.D, 2).arc(K.C, K.O, K.D, lab(al), { r: 26 });
  return { answer: pat, _mkey: `${d},${al}`, image: imgPath(n, 15), _fig: () => save(n, 15, F),
    prompt: R`Để đo khoảng cách $AB$ giữa hai điểm ở hai đầu một cái ao, bạn Nam chọn điểm $O$, lấy $C$ trên tia đối của tia $OA$ và $D$ trên tia đối của tia $OB$ sao cho $OC = OA$, $OD = OB$ (hình bên). Đo được $CD = ${d}$ m và $${h('OCD')} = ${D_(al)}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${h('AOB')} = ${h('COD')}$.`.replace(h('COD'), ta ? h('COD') : h('BOC')), R`b) $${tri('OAB')} = ${tri(tb ? 'OCD' : 'ODC')}$.`, R`c) $AB = ${tc ? d : 2 * d}$ m.`, R`d) $${h('OAB')} = ${D_(td ? al : 180 - al)}$, do đó $AB$ song song với $CD$.`],
    verify: `(()=>{return [${ta},${tb},${tc ? d : 2 * d}===${d},${td}];})()`,
    explanation: R`a) ${TF(ta)}: ${ta ? R`$${h('AOB')}$ và $${h('COD')}$ là hai góc đối đỉnh nên bằng nhau` : R`$${h('AOB')}$ và $${h('BOC')}$ là hai góc kề bù, chỉ bằng nhau khi cùng bằng $90^\circ$`}. b) ${TF(tb)}: $OA = OC$, $${h('AOB')} = ${h('COD')}$, $OB = OD$ nên $${tri('OAB')} = ${tri('OCD')}$ (c.g.c)${tb ? '' : R`; $${tri('ODC')}$ sai thứ tự đỉnh`}. c) ${TF(tc)}: $AB = CD = ${d}$ m. d) ${TF(td)}: $${h('OAB')} = ${h('OCD')} = ${D_(al)}$; hai góc này ở vị trí so le trong nên $AB$ song song với $CD$.` };
};
// 16. Đúng/Sai: hai đoạn cắt nhau tại trung điểm chung (4.13)
T[16] = (n, pat) => {
  const w = int(6, 10), s = int(2, 5), hh = int(4, 6), K = figPar(w, s, hh), AB = int(5, 14), AD = int(4, 12), [ta, tb, tc, td] = pat; if (AB === AD) return null;
  const F = new Fig(); F.seg(K.A, K.B).seg(K.C, K.D).seg(K.A, K.D).seg(K.B, K.C).seg(K.A, K.C).seg(K.B, K.D).label(K.A, 'A', P(-1, 1)).label(K.B, 'B', P(1, 1)).label(K.C, 'C', P(1, -1)).label(K.D, 'D', P(-1, -1)).label(K.O, 'O', P(0, 1.2))
    .tick(K.O, K.A, 1).tick(K.O, K.C, 1).tick(K.O, K.B, 2).tick(K.O, K.D, 2);
  return { answer: pat, _mkey: `${w},${s},${hh},${AB},${AD}`, image: imgPath(n, 16), _fig: () => save(n, 16, F),
    prompt: R`Hai đoạn thẳng $AC$ và $BD$ cắt nhau tại $O$ sao cho $OA = OC$, $OB = OD$ (hình bên). Biết $AB = ${AB}$ cm, $AD = ${AD}$ cm. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('OAB')} = ${tri(ta ? 'OCD' : 'ODC')}$.`, R`b) $CD = ${tb ? AB : AD}$ cm.`, R`c) $BC = ${tc ? AD : AB}$ cm.`, R`d) $${tri('DAB')} = ${tri(td ? 'BCD' : 'BDC')}$.`],
    verify: `(()=>{return [${ta},${tb ? AB : AD}===${AB},${tc ? AD : AB}===${AD},${td}];})()`,
    explanation: R`a) ${TF(ta)}: $OA = OC$, $${h('AOB')} = ${h('COD')}$ (đối đỉnh), $OB = OD$ nên $${tri('OAB')} = ${tri('OCD')}$ (c.g.c)${ta ? '' : R`; viết $${tri('ODC')}$ sai thứ tự đỉnh`}. b) ${TF(tb)}: suy ra $CD = AB = ${AB}$ cm. c) ${TF(tc)}: tương tự $${tri('OAD')} = ${tri('OCB')}$ nên $BC = AD = ${AD}$ cm. d) ${TF(td)}: $AB = CD$, $AD = CB$, $BD$ chung nên $${tri('DAB')} = ${tri('BCD')}$ (c.c.c).` };
};
// 17. Trả lời ngắn: SGK 4.16
T[17] = (n) => {
  const [X, Y] = two(), a = int(40, 80), b = int(35, 75), c = 180 - a - b; if (!ok(a, b, c)) return null;
  const t = triFromAngles(b, c), [F, r] = pairFig([t.A, t.B, t.C], X, Y, { t: [[0, 1, 1], [0, 2, 2]] });
  F.arc(r.v1[0], r.v1[1], r.v1[2], lab(a)).arc(r.v1[1], r.v1[2], r.v1[0], lab(b)).arc(r.v2[0], r.v2[1], r.v2[2], lab(a)).arc(r.v2[2], r.v2[0], r.v2[1], '?');
  return { answer: [String(c)], _mkey: `${a},${b}`, image: imgPath(n, 17), _fig: () => save(n, 17, F), verify: `180-${a}-${b}`,
    prompt: R`Cho hai tam giác $${X.join('')}$ và $${Y.join('')}$ có $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${X[0]}${X[2]} = ${Y[0]}${Y[2]}$, $${g1(X[0])} = ${g1(Y[0])} = ${D_(a)}$ và $${g1(X[1])} = ${D_(b)}$ (hình bên). Tính số đo góc $${h(Y[0] + Y[2] + Y[1])}$ (đơn vị: độ).`,
    explanation: R`$${tri(X.join(''))} = ${tri(Y.join(''))}$ (c.g.c) nên $${g1(Y[1])} = ${g1(X[1])} = ${D_(b)}$. Do đó $${h(Y[0] + Y[2] + Y[1])} = 180^\circ - ${D_(a)} - ${D_(b)} = ${D_(c)}$.` };
};
// 18. Trả lời ngắn: SGK 4.17 (g.c.g)
T[18] = (n) => {
  const [X, Y] = two(), a = int(40, 80), b = int(40, 80), L = int(8, 40) / 2; if (!ok(a, b, 180 - a - b)) return null;
  const t = triFromAngles(b, 180 - a - b), [F, r] = pairFig([t.A, t.B, t.C], X, Y, { t: [[0, 1, 1]] });
  F.arc(r.v1[0], r.v1[1], r.v1[2], lab(a)).arc(r.v1[1], r.v1[2], r.v1[0], lab(b)).arc(r.v2[0], r.v2[1], r.v2[2], lab(a)).arc(r.v2[1], r.v2[2], r.v2[0], lab(b)); sideLab(F, r.v1[2], r.v1[0], r.v1[1], cm(L)); sideLab(F, r.v2[2], r.v2[0], r.v2[1], '?');
  return { answer: [String(L), String(L).replace('.', ',')], _mkey: `${a},${b},${L}`, image: imgPath(n, 18), _fig: () => save(n, 18, F), verify: `${L}`,
    prompt: R`Cho hai tam giác $${X.join('')}$ và $${Y.join('')}$ có $${X[0]}${X[1]} = ${Y[0]}${Y[1]}$, $${g1(X[0])} = ${g1(Y[0])} = ${D_(a)}$, $${g1(X[1])} = ${g1(Y[1])} = ${D_(b)}$, $${X[0]}${X[2]} = ${fmt(L)}$ cm (hình bên). Tính độ dài cạnh $${Y[0]}${Y[2]}$ (đơn vị: cm).`,
    explanation: R`Cạnh $${X[0]}${X[1]}$ và hai góc kề $${X[0]}$, $${X[1]}$ bằng cạnh $${Y[0]}${Y[1]}$ và hai góc kề tương ứng, nên $${tri(X.join(''))} = ${tri(Y.join(''))}$ (g.c.g). Suy ra $${Y[0]}${Y[2]} = ${X[0]}${X[2]} = ${fmt(L)}$ cm.` };
};
// 19. Trả lời ngắn: hình diều c.g.c → góc BCD
T[19] = (n) => {
  const al = 2 * int(25, 50), be = int(55, 105), gC = 180 - al / 2 - be; if (!ok(al / 2, be, gC) || gC > 70) return null;
  const K = kite(al / 2, gC), F = new Fig(); F.seg(K.A, K.B).seg(K.B, K.C).seg(K.C, K.D).seg(K.D, K.A).seg(K.A, K.C, { dash: true }).label(K.A, 'A', P(-1, 0)).label(K.B, 'B', P(0, 1)).label(K.C, 'C', P(1, 0)).label(K.D, 'D', P(0, -1))
    .tick(K.A, K.B, 1).tick(K.A, K.D, 1).arc(K.A, K.D, K.B, lab(al), { r: 30, dy: -13 }).arc(K.B, K.A, K.C, lab(be), { r: 22 }).arc(K.C, K.B, K.D, '?', { r: 22, dy: -6 });
  return { answer: [String(2 * gC)], _mkey: `${al},${be}`, image: imgPath(n, 19), _fig: () => save(n, 19, F), verify: `2*(180-${al}/2-${be})`,
    prompt: R`Cho tứ giác $ABCD$ có $AB = AD$, tia $AC$ là tia phân giác của góc $BAD$ (hình bên). Biết $${h('BAD')} = ${D_(al)}$, $${h('ABC')} = ${D_(be)}$. Tính số đo góc $${h('BCD')}$ (đơn vị: độ).`,
    explanation: R`$${tri('ABC')} = ${tri('ADC')}$ (c.g.c) nên $${h('ACD')} = ${h('ACB')} = 180^\circ - ${D_(al / 2)} - ${D_(be)} = ${D_(gC)}$. Vậy $${h('BCD')} = 2 \cdot ${D_(gC)} = ${D_(2 * gC)}$.` };
};
// 20. Trả lời ngắn: H.4.32, độ dài AB
T[20] = (n) => {
  const m = int(2, 9), L = m + int(4, 20), ab = (L - m) / 2; if (!Number.isInteger(ab * 2)) return null;
  const K = fig432(L, m), F = new Fig(); F.seg(K.A, K.D).seg(K.O, K.A).seg(K.O, K.B).seg(K.O, K.C).seg(K.O, K.D).label(K.O, 'O', P(0, 1)).label(K.A, 'A', P(-1, -1)).label(K.B, 'B', P(0, -1)).label(K.C, 'C', P(0, -1)).label(K.D, 'D', P(1, -1))
    .tick(K.O, K.A, 1).tick(K.O, K.D, 1).tick(K.O, K.B, 2).tick(K.O, K.C, 2);
  return { answer: [String(ab), String(ab).replace('.', ',')], _mkey: `${L},${m}`, image: imgPath(n, 20), _fig: () => save(n, 20, F), verify: `(${L}-${m})/2`,
    prompt: R`Cho hình bên, bốn điểm $A, B, C, D$ thẳng hàng theo thứ tự đó, $OA = OD$, $OB = OC$ và $${tri('OAB')} = ${tri('ODC')}$. Biết $AD = ${L}$ cm, $BC = ${m}$ cm. Tính độ dài đoạn $AB$ (đơn vị: cm).`,
    explanation: R`$${tri('OAB')} = ${tri('ODC')}$ nên $AB = DC$. Mà $AB + BC + CD = AD$ nên $2AB = ${L} - ${m} = ${L - m}$, $AB = ${fmt(ab)}$ cm.` };
};
// 21. Trả lời ngắn thực tế: đo bằng bước chân
T[21] = (n) => {
  const k = int(30, 80), step = pick([0.5, 0.6]), ans = Math.round(k * step * 10) / 10;
  const K = figPar(9, int(2, 4), 5), F = pond(new Fig(), K.A, K.B); F.seg(K.A, K.B, { dash: true }).seg(K.C, K.D).seg(K.A, K.C).seg(K.B, K.D).label(K.A, 'A', P(-1, 1)).label(K.B, 'B', P(1, 1)).label(K.C, 'C', P(1, -1)).label(K.D, 'D', P(-1, -1)).label(K.O, 'O', P(0, 1.2))
    .tick(K.O, K.A, 1).tick(K.O, K.C, 1).tick(K.O, K.B, 2).tick(K.O, K.D, 2);
  return { answer: [String(ans), String(ans).replace('.', ',')], _mkey: `${k},${step}`, image: imgPath(n, 21), _fig: () => save(n, 21, F), verify: `Math.round(${k}*${step}*10)/10`,
    prompt: R`Hai bạn muốn biết khoảng cách giữa hai cột mốc $A$, $B$ ở hai đầu một cái ao. Các bạn chọn điểm $O$, lấy $C$, $D$ sao cho $O$ là trung điểm của $AC$ và của $BD$ (hình bên), rồi đi bộ từ $C$ đến $D$ hết $${k}$ bước chân, mỗi bước dài $${fmt(step)}$ m. Tính khoảng cách $AB$ (đơn vị: mét).`,
    explanation: R`$${tri('OAB')} = ${tri('OCD')}$ (c.g.c: $OA = OC$, $${h('AOB')} = ${h('COD')}$ đối đỉnh, $OB = OD$) nên $AB = CD = ${k} \cdot ${fmt(step)} = ${fmt(ans)}$ (m).` };
};
// 22. Trả lời ngắn: bài 4.19, góc OBC
T[22] = (n) => {
  const al = 2 * int(25, 50), ga = int(40, 75), be = 180 - al / 2 - ga; if (!ok(al / 2, be, ga)) return null;
  const K = fig419(al, be), xP = P(Math.max(K.A.x, 6) * 1.3, 0), yP = mul(unit(K.B), Math.hypot(xP.x, xP.y)), zP = mul(unit(K.C), Math.hypot(K.C.x, K.C.y) * 1.35);
  const F = new Fig(); F.seg(K.O, xP).seg(K.O, yP).seg(K.O, zP, { dash: true }).seg(K.A, K.C).seg(K.B, K.C).label(K.O, 'O', P(-1, -1)).label(K.A, 'A', P(0, -1)).label(K.B, 'B', P(-1, 0.4)).label(K.C, 'C', P(0.6, 1))
    .label(xP, 'x', P(0, -1)).label(yP, 'y', P(-1, 0)).label(zP, 'z', P(1, 0)).arc(K.O, xP, yP, lab(al), { r: 22 }).arc(K.C, K.O, K.A, lab(ga), { r: 20 }).arc(K.B, K.O, K.C, '?', { r: 22 });
  return { answer: [String(be)], _mkey: `${al},${ga}`, image: imgPath(n, 22), _fig: () => save(n, 22, F), verify: `180-${al}/2-${ga}`,
    prompt: R`Cho góc $xOy$ có số đo $${D_(al)}$, tia $Oz$ là tia phân giác của góc đó. Các điểm $A, B, C$ lần lượt thuộc các tia $Ox, Oy, Oz$ sao cho $${h('CAO')} = ${h('CBO')}$, biết $${h('ACO')} = ${D_(ga)}$ (hình bên). Tính số đo góc $${h('OBC')}$ (đơn vị: độ).`,
    explanation: R`Trong tam giác $OAC$: $${h('CAO')} = 180^\circ - ${D_(al / 2)} - ${D_(ga)} = ${D_(be)}$. Mà $${h('CBO')} = ${h('CAO')}$ nên $${h('OBC')} = ${D_(be)}$.` };
};

// ---------- Thông tin câu ----------
const META = [
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false],
  ['mcq', 'NB', false], ['mcq', 'TH', false], ['mcq', 'TH', true], ['mcq', 'TH', false],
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
  exams.push({ slug: `toan7-bai14-cgc-gcg-${nn}`, title: `Bài 14. Trường hợp bằng nhau thứ hai và thứ ba của tam giác — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 14 (Trường hợp bằng nhau c.g.c và g.c.g), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 7, chapter: 'Chương IV. Tam giác bằng nhau', topic: 'Bài 14. Trường hợp bằng nhau thứ hai và thứ ba của tam giác', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu)`);
