#!/usr/bin/env node
// Sinh 20 đề cho Toán 7 · Bài 12. Tổng các góc trong một tam giác (đề 1 là đề gốc, đề 2–20 cùng khuôn).
// Phạm vi: SGK KNTT tr. 60–62 + Chương III (kề bù, đối đỉnh, phân giác, song song). Không dùng tam giác bằng nhau, tam giác cân.
//   node sinh-de/bai-12-tong-cac-goc-trong-tam-giac.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, add, sub, mul, unit, dist, triFromAngles, foot, bisectFoot, incenter, Fig, triBase } from './hinh-hoc.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'bai-12';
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
const TF = (b) => (b ? 'Đúng' : 'Sai');
const ok = (...as) => as.every((a) => a >= 25 && a <= 115); // tam giác không quá dẹt
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
const uniqW = (c, a) => [...new Set(a.filter((x) => Number.isFinite(x) && x > 0 && x < 180 && x !== c))];
function degQ(correct, wrongs, idx) { // phương án là số đo độ → verify trả chỉ số
  if (wrongs.length < 3) return null;
  const o = place([correct, correct], wrongs.slice(0, 3).map((w) => [w, w]), idx); if (!o) return null;
  return { options: o.map((x) => R`$${x[0]}^\circ$`), answer: idx, _v: o.map((x) => x[0]) };
}
const vq = (q, expr) => `[${q._v}].indexOf(${expr})`; // verify cho phương án độ
function textQ(correct, wrongs, idx) {
  const o = place([correct], wrongs.slice(0, 3).map((w) => [w]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _o: o.map((x) => x[0]) };
}
const fig = (n, c) => `de-${String(n).padStart(2, '0')}-cau-${c}.svg`;
const imgPath = (n, c) => `../hinh/${DIRNAME}/${fig(n, c)}`;
const save = (n, c, F) => writeFileSync(resolve(HINH, fig(n, c)), F.render());
const NAMESETS = [['A', 'B', 'C'], ['M', 'N', 'P'], ['D', 'E', 'F'], ['H', 'I', 'K'], ['Q', 'R', 'S']];
const h = (x) => R`\widehat{${x}}`; // kí hiệu góc 3 chữ
const g1 = (x) => R`\hat{${x}}`; // góc tại một đỉnh
const D_ = (v) => R`${v}^\circ`;
const lab = (v) => `${v}°`;

// Hình tam giác minh họa đúng tỉ lệ: góc tại đỉnh nm[1] = b, nm[2] = c; lab = {0|1|2: nhãn góc}; ext = 'C' | 'B' vẽ góc ngoài
function tfig(n, cau, nm, b, c, lab = {}, o = {}) {
  const t = triFromAngles(b, c), V = [t.A, t.B, t.C], F = triBase(new Fig(), t.A, t.B, t.C, nm);
  if (o.right !== undefined) F.right(V[o.right], V[(o.right + 1) % 3], V[(o.right + 2) % 3]);
  const nb = [[1, 2], [2, 0], [0, 1]];
  for (const [i, s] of Object.entries(lab)) { const k = +i; if (o.right === k) continue; F.arc(V[k], V[nb[k][0]], V[nb[k][1]], s, { it: s === 'x' }); }
  if (o.ext === 'C') { const X = add(t.C, mul(sub(t.C, t.B), 0.45)); F.seg(t.C, X).label(X, 'x', P(0, -1)).arc(t.C, X, t.A, o.extLab ?? '?', { r: 22 }); }
  if (o.ext === 'B') { const X = add(t.B, mul(sub(t.B, t.C), 0.45)); F.seg(t.B, X).label(X, 'y', P(0, -1)).arc(t.B, t.A, X, o.extLab ?? '?', { r: 22 }); }
  return { image: imgPath(n, cau), _fig: () => save(n, cau, F) };
}
const T = {};
// 1. Tính góc thứ ba (bấm máy được)
T[1] = (n, idx) => {
  const [A, B, C] = pick(NAMESETS), a = 5 * int(6, 20), b = 5 * int(6, 20), c = 180 - a - b; if (!ok(a, b, c)) return null;
  const q = degQ(c, uniqW(c, [180 - a, a + b, 180 - b, 90 - a]), idx); if (!q) return null;
  return { ...q, _mkey: `${a},${b}`, verify: vq(q, `180-${a}-${b}`), ...tfig(n, 1, [A, B, C], b, c, { 0: lab(a), 1: lab(b), 2: '?' }),
    prompt: R`Tam giác $${A}${B}${C}$ có $${g1(A)} = ${D_(a)}$, $${g1(B)} = ${D_(b)}$ (hình bên). Số đo góc $${C}$ là`,
    explanation: R`Tổng ba góc của tam giác bằng $180^\circ$ nên $${g1(C)} = 180^\circ - ${D_(a)} - ${D_(b)} = ${D_(c)}$. Phương án $${D_(a + b)}$ là tổng hai góc đã cho (đó là góc ngoài tại $${C}$).` };
};
// 2. Hai góc nhọn của tam giác vuông phụ nhau (bấm máy được)
T[2] = (n, idx) => {
  const [A, B, C] = pick(NAMESETS), b = int(26, 64), c = 90 - b; if (b === 45) return null;
  const q = degQ(c, uniqW(c, [180 - b, b, 90 + b]), idx); if (!q) return null;
  return { ...q, _mkey: `${b}`, verify: vq(q, `90-${b}`), ...tfig(n, 2, [A, B, C], b, c, { 1: lab(b), 2: '?' }, { right: 0 }),
    prompt: R`Tam giác $${A}${B}${C}$ vuông tại $${A}$ có $${g1(B)} = ${D_(b)}$ (hình bên). Số đo góc $${C}$ là`,
    explanation: R`Trong tam giác vuông, hai góc nhọn phụ nhau: $${g1(B)} + ${g1(C)} = 90^\circ$, nên $${g1(C)} = 90^\circ - ${D_(b)} = ${D_(c)}$. Phương án $${D_(180 - b)}$ quên góc vuông.` };
};
// 3. Phân loại tam giác
const KIND = ['Tam giác nhọn', 'Tam giác vuông', 'Tam giác tù', 'Không có tam giác nào như vậy'];
T[3] = (n, idx) => {
  const [A, B, C] = pick(NAMESETS), a = int(25, 70), b = int(25, 70), c = 180 - a - b; if (!ok(a, b, c) || Math.abs(c - 90) < 4 && c !== 90) return null;
  const kind = c < 90 ? 0 : c === 90 ? 1 : 2;
  const q = textQ(KIND[kind], KIND.filter((_, i) => i !== kind), idx); if (!q) return null;
  return { ...q, _mkey: `${a},${b}`, verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(KIND)}[(c=>c<90?0:c===90?1:2)(180-${a}-${b})])`,
    ...tfig(n, 3, [A, B, C], b, c, { 0: lab(a), 1: lab(b) }),
    prompt: R`Tam giác $${A}${B}${C}$ có $${g1(A)} = ${D_(a)}$, $${g1(B)} = ${D_(b)}$ (hình bên). Tam giác $${A}${B}${C}$ là`,
    explanation: R`$${g1(C)} = 180^\circ - ${D_(a)} - ${D_(b)} = ${D_(c)}$. ${c < 90 ? 'Ba góc đều nhọn nên là tam giác nhọn' : c === 90 ? R`$${g1(C)} = 90^\circ$ nên là tam giác vuông` : R`$${g1(C)} > 90^\circ$ là góc tù nên là tam giác tù`}.` };
};
// 4. Đọc hình: tìm x
T[4] = (n, idx) => {
  const b = 5 * int(5, 20), c = 5 * int(5, 20), a = 180 - b - c; if (!ok(a, b, c)) return null;
  const nm = pick(NAMESETS), { A, B, C } = triFromAngles(b, c);
  const q = degQ(a, uniqW(a, [180 - b, b + c, 180 - c, 90 - c]), idx); if (!q) return null;
  const F = triBase(new Fig(), A, B, C, nm).arc(A, B, C, 'x', { it: true }).arc(B, C, A, lab(b)).arc(C, A, B, lab(c));
  return { ...q, _mkey: `${b},${c}`, image: imgPath(n, 4), _fig: () => save(n, 4, F), verify: vq(q, `180-${b}-${c}`),
    prompt: R`Cho hình bên. Số đo $x$ của góc $${nm[0]}$ là`,
    explanation: R`Trong tam giác $${nm.join('')}$: $x = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)}$.` };
};
// 5. Góc ngoài trên hình
T[5] = (n, idx) => {
  const b = 5 * int(5, 18), c = 5 * int(6, 20), a = 180 - b - c; if (!ok(a, b, c)) return null;
  const nm = pick(NAMESETS), { A, B, C } = triFromAngles(b, c), X = add(C, mul(sub(C, B), 0.45));
  const ext = a + b, q = degQ(ext, uniqW(ext, [c, 180 - a, 180 - b, 2 * a]), idx); if (!q) return null;
  const F = triBase(new Fig(), A, B, C, nm).seg(C, X).label(X, 'x', P(0, -1)).arc(A, B, C, lab(a)).arc(B, C, A, lab(b)).arc(C, X, A, '?', { r: 22 });
  return { ...q, _mkey: `${a},${b}`, image: imgPath(n, 5), _fig: () => save(n, 5, F), verify: vq(q, `${a}+${b}`),
    prompt: R`Cho hình bên, trong đó $${nm[2]}x$ là tia đối của tia $${nm[2]}${nm[1]}$. Số đo góc $${nm[0]}${nm[2]}x$ là`,
    explanation: R`$${h(nm[0] + nm[2] + 'x')}$ là góc ngoài tại $${nm[2]}$ của tam giác $${nm.join('')}$ nên bằng tổng hai góc trong không kề với nó: $${D_(a)} + ${D_(b)} = ${D_(ext)}$. Phương án $${D_(c)}$ là góc trong $${nm[2]}$.` };
};
// 6. Cạnh huyền của tam giác vuông (có đường cao)
T[6] = (n, idx) => {
  const nm = pick(NAMESETS), b = int(30, 60), Hn = pick(['H', 'K', 'O']); if (b === 45 || nm.includes(Hn)) return null;
  const v = pick([0, 1]); // 0: hỏi cạnh huyền, 1: hỏi cạnh góc vuông
  const [A, B, C] = nm, hyp = `${B}${C}`, legs = [`${A}${B}`, `${A}${C}`];
  const corr = v ? pick(legs) : hyp, wr = v ? [hyp, `${A}${Hn}`, `${B}${Hn}`] : [...legs, `${A}${Hn}`];
  const q = textQ(`$${corr}$`, wr.map((s) => `$${s}$`), idx); if (!q) return null;
  const t = triFromAngles(b, 90 - b), Hp = foot(t.A, t.B, t.C);
  const F = triBase(new Fig(), t.A, t.B, t.C, nm).seg(t.A, Hp, { dash: true }).label(Hp, Hn, P(0, -1)).right(t.A, t.B, t.C).right(Hp, t.C, t.A);
  return { ...q, _mkey: `${nm},${b},${v},${corr}`, image: imgPath(n, 6), _fig: () => save(n, 6, F), verify: `${JSON.stringify(q._o)}.indexOf('$${corr}$')`,
    prompt: v ? R`Cho tam giác $${A}${B}${C}$ vuông tại $${A}$, đường cao $${A}${Hn}$ (hình bên). Đoạn thẳng nào sau đây là một cạnh góc vuông của tam giác $${A}${B}${C}$?` : R`Cho tam giác $${A}${B}${C}$ vuông tại $${A}$, đường cao $${A}${Hn}$ (hình bên). Cạnh huyền của tam giác $${A}${B}${C}$ là`,
    explanation: R`Tam giác $${A}${B}${C}$ vuông tại $${A}$: hai cạnh góc vuông là $${A}${B}$, $${A}${C}$; cạnh huyền là cạnh đối diện góc vuông, $${hyp}$. $${A}${Hn}$, $${B}${Hn}$ không phải cạnh của tam giác $${A}${B}${C}$.` };
};
// 7. B = kC, biết A
T[7] = (n, idx) => {
  const [A, B, C] = pick(NAMESETS), k = pick([2, 3, 4]), c = int(10, 40), a = 180 - (k + 1) * c, b = k * c; if (!ok(a, b, c)) return null;
  const q = degQ(c, uniqW(c, [b, (180 - a) / k, (180 - a) / 2, c + 10, c - 5]).filter(Number.isInteger), idx); if (!q) return null;
  return { ...q, _mkey: `${k},${a}`, verify: vq(q, `(180-${a})/${k + 1}`), ...tfig(n, 7, [A, B, C], b, c, { 0: lab(a) }),
    prompt: R`Tam giác $${A}${B}${C}$ có $${g1(A)} = ${D_(a)}$ và $${g1(B)} = ${k}${g1(C)}$ (hình bên). Số đo góc $${C}$ là`,
    explanation: R`$${g1(B)} + ${g1(C)} = 180^\circ - ${D_(a)} = ${D_(180 - a)}$, mà $${g1(B)} = ${k}${g1(C)}$ nên $${k + 1}${g1(C)} = ${D_(180 - a)}$, $${g1(C)} = ${D_(c)}$. Phương án $${D_(b)}$ là số đo góc $${B}$.` };
};
// 8. A − B = d, biết C
T[8] = (n, idx) => {
  const [A, B, C] = pick(NAMESETS), c = int(30, 90), d = int(4, 40), s = 180 - c; if ((s + d) % 2) return null;
  const a = (s + d) / 2, b = (s - d) / 2; if (!ok(a, b, c)) return null;
  const q = degQ(a, uniqW(a, [b, s, a + d, s - d]), idx); if (!q) return null;
  return { ...q, _mkey: `${c},${d}`, verify: vq(q, `(180-${c}+${d})/2`), ...tfig(n, 8, [A, B, C], b, c, { 2: lab(c) }),
    prompt: R`Tam giác $${A}${B}${C}$ có $${g1(C)} = ${D_(c)}$ và $${g1(A)} - ${g1(B)} = ${D_(d)}$ (hình bên). Số đo góc $${A}$ là`,
    explanation: R`$${g1(A)} + ${g1(B)} = 180^\circ - ${D_(c)} = ${D_(s)}$ và $${g1(A)} - ${g1(B)} = ${D_(d)}$ nên $${g1(A)} = (${s}^\circ + ${D_(d)}) : 2 = ${D_(a)}$. Phương án $${D_(b)}$ là góc $${B}$.` };
};
// 9. Tia phân giác: góc ADC / ADB
T[9] = (n, idx) => {
  const b = 5 * int(6, 16), c = 5 * int(6, 16), a = 180 - b - c, v = pick([0, 1]); if (!ok(a, b, c) || a % 2 || b === c) return null;
  const nm = pick(NAMESETS.filter((x) => !x.includes('D'))), Dn = 'D', { A, B, C } = triFromAngles(b, c), D = bisectFoot(A, B, C);
  const ans = v ? b + a / 2 : c + a / 2; // ADC (góc ngoài tam giác ABD) hoặc ADB
  const q = degQ(ans, uniqW(ans, [180 - ans, a / 2, v ? c + a / 2 : b + a / 2, v ? b + a : c + a]), idx); if (!q) return null;
  const F = triBase(new Fig(), A, B, C, nm).seg(A, D).label(D, Dn, P(0, -1)).arc(B, C, A, lab(b)).arc(C, A, B, lab(c)).arc(A, B, D, '', { r: 30 }).arc(A, D, C, '', { r: 34 });
  F.arc(D, v ? C : B, A, '?', { r: 20 });
  return { ...q, _mkey: `${b},${c},${v}`, image: imgPath(n, 9), _fig: () => save(n, 9, F), verify: vq(q, `${v ? b : c}+(180-${b}-${c})/2`),
    prompt: R`Cho tam giác $${nm.join('')}$ có $${g1(nm[1])} = ${D_(b)}$, $${g1(nm[2])} = ${D_(c)}$; tia phân giác của góc $${nm[0]}$ cắt $${nm[1]}${nm[2]}$ tại $D$ (hình bên). Số đo góc $${h(nm[0] + 'D' + (v ? nm[2] : nm[1]))}$ là`,
    explanation: R`$${g1(nm[0])} = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)}$ nên $${h(nm[1] + nm[0] + 'D')} = ${h('D' + nm[0] + nm[2])} = ${D_(a / 2)}$. Trong tam giác $${nm[0]}D${v ? nm[2] : nm[1]}$: $${h(nm[0] + 'D' + (v ? nm[2] : nm[1]))} = 180^\circ - ${D_(v ? c : b)} - ${D_(a / 2)} = ${D_(ans)}$.` };
};
// 10. Đường thẳng qua A song song BC (cách chứng minh định lí)
T[10] = (n, idx) => {
  const b = 5 * int(6, 16), c = 5 * int(6, 16), a = 180 - b - c; if (!ok(a, b, c) || b === c) return null;
  const nm = pick(NAMESETS), { A, B, C } = triFromAngles(b, c), dir = unit(sub(C, B)), X = sub(A, mul(dir, 4)), Y = add(A, mul(dir, 4));
  const q = degQ(a, uniqW(a, [180 - b, b + c, 180 - c, b]), idx); if (!q) return null;
  const F = triBase(new Fig(), A, B, C, nm).seg(X, Y).label(X, 'x', P(0, 1)).label(Y, 'y', P(0, 1)).arc(A, X, B, lab(b), { r: 24 }).arc(C, A, B, lab(c)).arc(A, B, C, '?', { r: 20 });
  return { ...q, _mkey: `${b},${c}`, image: imgPath(n, 10), _fig: () => save(n, 10, F), verify: vq(q, `180-${b}-${c}`),
    prompt: R`Cho hình bên, trong đó đường thẳng $xy$ đi qua $${nm[0]}$ và song song với $${nm[1]}${nm[2]}$. Biết $${h('x' + nm[0] + nm[1])} = ${D_(b)}$ và $${g1(nm[2])} = ${D_(c)}$. Số đo góc $${h(nm[1] + nm[0] + nm[2])}$ là`,
    explanation: R`$xy \parallel ${nm[1]}${nm[2]}$ nên $${g1(nm[1])} = ${h('x' + nm[0] + nm[1])} = ${D_(b)}$ (so le trong). Do đó $${h(nm[1] + nm[0] + nm[2])} = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)}$. Phương án $${D_(180 - b)}$ quên góc $${nm[2]}$.` };
};
// 11. Thực tế: thang dựa vào tường
T[11] = (n, idx) => {
  const al = int(50, 78), be = 90 - al, ctx = pick(['Một chiếc thang', 'Một thanh gỗ', 'Một chiếc cầu trượt']);
  const q = degQ(be, uniqW(be, [180 - al, al, 90 + al - 90 === al ? 180 - 2 * al : 180 - 2 * al, 45]), idx); if (!q) return null;
  const W = P(0, 0), Gp = P(Math.cos(al * Math.PI / 180) * 10, 0), Tp = P(0, Math.sin(al * Math.PI / 180) * 10);
  const F = new Fig(360, 320).seg(P(-1, 0), add(Gp, P(2, 0)), { w: 2.4 }).seg(W, P(0, Tp.y + 1.2), { w: 2.4 }).seg(Gp, Tp, { color: '#8a5a00', w: 2.6 })
    .label(Tp, 'A', P(-1, 0.3)).label(Gp, 'B', P(0.3, -1)).label(W, 'C', P(-1, -1)).right(W, Gp, Tp).arc(Gp, Tp, W, lab(al)).arc(Tp, W, Gp, '?', { r: 30 })
    .text(P(-0.6, Tp.y * 0.55), 'tường', { size: 15 }).text(P(Gp.x * 0.5, -0.9), 'mặt đất', { size: 15 });
  return { ...q, _mkey: `${al}`, image: imgPath(n, 11), _fig: () => save(n, 11, F), verify: vq(q, `90-${al}`),
    prompt: R`${ctx} $AB$ dựa vào bức tường thẳng đứng như hình bên; $C$ là chân tường, tường vuông góc với mặt đất. Biết $AB$ tạo với mặt đất góc $${h('ABC')} = ${D_(al)}$. Số đo góc $${h('BAC')}$ giữa ${ctx.toLowerCase().replace('một ', '')} và bức tường là`,
    explanation: R`Tam giác $ABC$ vuông tại $C$ nên hai góc nhọn phụ nhau: $${h('BAC')} = 90^\circ - ${D_(al)} = ${D_(be)}$. Phương án $${D_(180 - al)}$ quên góc vuông.` };
};
// 12. Góc ngoài và quan hệ A = kB
T[12] = (n, idx) => {
  const [A, B, C] = pick(NAMESETS), k = pick([2, 3, 4]), b = int(25, 38), a = k * b, e = a + b, c = 180 - e; if (!ok(a, b, c)) return null;
  const q = degQ(b, uniqW(b, [a, e / k, c, b + 10, b - 5]).filter(Number.isInteger), idx); if (!q) return null;
  return { ...q, _mkey: `${k},${e}`, verify: vq(q, `${e}/${k + 1}`), ...tfig(n, 12, [A, B, C], b, c, {}, { ext: 'C', extLab: lab(e) }),
    prompt: R`Tam giác $${A}${B}${C}$ có góc ngoài tại đỉnh $${C}$ bằng $${D_(e)}$ ($${C}x$ là tia đối của tia $${C}${B}$, hình bên) và $${g1(A)} = ${k}${g1(B)}$. Số đo góc $${B}$ là`,
    explanation: R`Góc ngoài tại $${C}$ bằng tổng hai góc trong không kề với nó: $${g1(A)} + ${g1(B)} = ${D_(e)}$. Mà $${g1(A)} = ${k}${g1(B)}$ nên $${k + 1}${g1(B)} = ${D_(e)}$, $${g1(B)} = ${D_(b)}$. Phương án $${D_(a)}$ là góc $${A}$.` };
};
// 13. Đúng/Sai: tam giác cho hai góc trên hình
T[13] = (n, pat) => {
  const a = 5 * int(5, 22), b = 5 * int(5, 20), c = 180 - a - b, [ta, tb, tc, td] = pat; if (!ok(a, b, c) || c === 90 || a === 90 || b === 90) return null;
  const nm = pick(NAMESETS), t = triFromAngles(b, c), kind = Math.max(a, b, c) > 90 ? 'tù' : 'nhọn', wk = kind === 'tù' ? 'nhọn' : 'tù';
  const F = triBase(new Fig(), t.A, t.B, t.C, nm).arc(t.A, t.B, t.C, lab(a)).arc(t.B, t.C, t.A, lab(b));
  const vc = ta ? c : c + 10, vext = tc ? b + c : 180 - a + 10, vsum = td ? 180 + c : 180 - c;
  return { answer: pat, _mkey: `${a},${b}`, image: imgPath(n, 13), _fig: () => save(n, 13, F),
    prompt: R`Cho tam giác $${nm.join('')}$ như hình bên. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${g1(nm[2])} = ${D_(vc)}$.`, R`b) Tam giác $${nm.join('')}$ là tam giác ${tb ? kind : wk}.`, R`c) Góc ngoài tại đỉnh $${nm[0]}$ bằng $${D_(vext)}$.`, R`d) Tổng hai góc ngoài tại đỉnh $${nm[0]}$ và đỉnh $${nm[1]}$ bằng $${D_(vsum)}$.`],
    verify: `(()=>{const a=${a},b=${b},c=180-a-b;return [c===${vc},${tb ? `'${kind}'` : `'${wk}'`}===(Math.max(a,b,c)>90?'tù':'nhọn'),b+c===${vext},(b+c)+(a+c)===${vsum}];})()`,
    explanation: R`a) ${TF(ta)}: $${g1(nm[2])} = 180^\circ - ${D_(a)} - ${D_(b)} = ${D_(c)}$. b) ${TF(tb)}: ${kind === 'tù' ? R`tam giác có góc $${D_(Math.max(a, b, c))}$ là góc tù nên là tam giác tù` : 'ba góc đều nhọn nên là tam giác nhọn'}. c) ${TF(tc)}: góc ngoài tại $${nm[0]}$ bằng $${g1(nm[1])} + ${g1(nm[2])} = ${D_(b + c)}$. d) ${TF(td)}: tổng hai góc ngoài là $(${D_(b)} + ${D_(c)}) + (${D_(a)} + ${D_(c)}) = 180^\circ + ${D_(c)} = ${D_(180 + c)}$.` };
};
// 14. Đúng/Sai: tam giác vuông có đường cao
T[14] = (n, pat) => {
  const b = int(26, 64), c = 90 - b, [ta, tb, tc, td] = pat; if (Math.abs(b - 45) < 4) return null;
  const nm = pick(NAMESETS.filter((x) => !x.includes('H'))), t = triFromAngles(b, c), Hp = foot(t.A, t.B, t.C), [A, B, C] = nm;
  const F = triBase(new Fig(), t.A, t.B, t.C, nm).seg(t.A, Hp).label(Hp, 'H', P(0, -1)).right(t.A, t.B, t.C).right(Hp, t.C, t.A).arc(t.B, t.C, t.A, lab(b));
  return { answer: pat, _mkey: `${b}`, image: imgPath(n, 14), _fig: () => save(n, 14, F),
    prompt: R`Cho tam giác $${A}${B}${C}$ vuông tại $${A}$ có $${g1(B)} = ${D_(b)}$, $${A}H$ vuông góc với $${B}${C}$ tại $H$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${g1(C)} = ${D_(ta ? c : 180 - b)}$.`, R`b) $${h(B + A + 'H')} = ${D_(tb ? c : b)}$.`, R`c) $${h('H' + A + C)} = ${D_(tc ? b : c)}$.`, R`d) $${h(B + A + 'H')} ${td === c < b ? '<' : '>'} ${h('H' + A + C)}$.`],
    verify: `(()=>{const b=${b},c=90-b,bah=90-b,hac=90-c;return [c===${ta ? c : 180 - b},bah===${tb ? c : b},hac===${tc ? b : c},${td === c < b ? 'bah<hac' : 'bah>hac'}];})()`,
    explanation: R`a) ${TF(ta)}: hai góc nhọn của tam giác vuông phụ nhau nên $${g1(C)} = 90^\circ - ${D_(b)} = ${D_(c)}$. b) ${TF(tb)}: tam giác $${A}H${B}$ vuông tại $H$ nên $${h(B + A + 'H')} = 90^\circ - ${D_(b)} = ${D_(c)}$. c) ${TF(tc)}: tam giác $${A}H${C}$ vuông tại $H$ nên $${h('H' + A + C)} = 90^\circ - ${D_(c)} = ${D_(b)}$. d) ${TF(td)}: $${h(B + A + 'H')} = ${D_(c)}$ ${c < b ? '<' : '>'} $${D_(b)} = ${h('H' + A + C)}$.` };
};
// 15. Đúng/Sai thực tế: khung mái nhà có cột chống thẳng đứng
T[15] = (n, pat) => {
  const al = int(25, 44), be = int(25, 44), a = 180 - al - be, [ta, tb, tc, td] = pat; if (!ok(a) || al === be || a <= 90) return null;
  const t = triFromAngles(al, be), Hp = foot(t.A, t.B, t.C), kind = a > 90 ? 'tù' : a === 90 ? 'vuông' : 'nhọn', wk = kind === 'tù' ? 'nhọn' : 'tù';
  const F = triBase(new Fig(460, 260), t.A, t.B, t.C).seg(t.A, Hp, { dash: true }).label(Hp, 'H', P(0, -1)).right(Hp, t.C, t.A).arc(t.B, t.C, t.A, lab(al), { r: 40 }).arc(t.C, t.A, t.B, lab(be), { r: 40 });
  return { answer: pat, _mkey: `${al},${be}`, image: imgPath(n, 15), _fig: () => save(n, 15, F),
    prompt: R`Một khung mái nhà có dạng tam giác $ABC$ với $${g1('B')} = ${D_(al)}$, $${g1('C')} = ${D_(be)}$; cột chống $AH$ vuông góc với xà ngang $BC$ tại $H$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${h('BAC')} = ${D_(ta ? a : a - 10)}$.`, R`b) $${h('BAH')} = ${D_(tb ? 90 - al : 90 - be)}$.`, R`c) $${h('BAH')} + ${h('HAC')} = ${D_(tc ? a : 90)}$.`, R`d) Tam giác $ABC$ là tam giác ${td ? kind : wk}.`],
    verify: `(()=>{const a=180-${al}-${be};return [a===${ta ? a : a - 10},90-${al}===${tb ? 90 - al : 90 - be},(90-${al})+(90-${be})===${tc ? a : 90},(a>90?'tù':a===90?'vuông':'nhọn')==='${td ? kind : wk}'];})()`,
    explanation: R`a) ${TF(ta)}: $${h('BAC')} = 180^\circ - ${D_(al)} - ${D_(be)} = ${D_(a)}$. b) ${TF(tb)}: tam giác $AHB$ vuông tại $H$ nên $${h('BAH')} = 90^\circ - ${D_(al)} = ${D_(90 - al)}$. c) ${TF(tc)}: $${h('BAH')} + ${h('HAC')} = ${h('BAC')} = ${D_(a)}$ (cũng bằng $${D_(90 - al)} + ${D_(90 - be)}$). d) ${TF(td)}: $${h('BAC')} = ${D_(a)}$ nên tam giác $ABC$ là tam giác ${kind}.` };
};
// 16. Đúng/Sai thực tế: thanh chống là tia phân giác
T[16] = (n, pat) => {
  const a = 5 * int(6, 18), b = 10 * int(3, 9), c = 180 - a - b, [ta, tb, tc, td] = pat; if (!ok(a, b, c)) return null;
  const t = triFromAngles(b, c), D = bisectFoot(t.B, t.A, t.C), adb = 180 - a - b / 2; if (adb === 90) return null;
  const F = triBase(new Fig(), t.A, t.B, t.C).seg(t.B, D).label(D, 'D', unit(sub(D, t.B))).arc(t.A, t.B, t.C, lab(a)).arc(t.B, t.C, D, '', { r: 30 }).arc(t.B, D, t.A, '', { r: 34 }).text(t.B, lab(b), { dx: 46, dy: -8, size: 15, color: '#1f4fa8' });
  return { answer: pat, _mkey: `${a},${b}`, image: imgPath(n, 16), _fig: () => save(n, 16, F),
    prompt: R`Một khung sắt hình tam giác $ABC$ có $${g1('A')} = ${D_(a)}$, $${h('ABC')} = ${D_(b)}$; thanh chống $BD$ ($D$ thuộc $AC$) là tia phân giác của góc $ABC$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${h('ABD')} = ${D_(ta ? b / 2 : b)}$.`, R`b) $${g1('C')} = ${D_(tb ? c : 180 - a)}$.`, R`c) $${h('ADB')} = ${D_(tc ? adb : adb + b / 2)}$.`, R`d) $${h('BDC')} = ${D_(td ? 180 - adb : adb)}$.`],
    verify: `(()=>{const a=${a},b=${b},c=180-a-b,adb=180-a-b/2;return [b/2===${ta ? b / 2 : b},c===${tb ? c : 180 - a},adb===${tc ? adb : adb + b / 2},180-adb===${td ? 180 - adb : adb}];})()`,
    explanation: R`a) ${TF(ta)}: $BD$ là tia phân giác nên $${h('ABD')} = ${D_(b)} : 2 = ${D_(b / 2)}$. b) ${TF(tb)}: $${g1('C')} = 180^\circ - ${D_(a)} - ${D_(b)} = ${D_(c)}$. c) ${TF(tc)}: trong tam giác $ABD$, $${h('ADB')} = 180^\circ - ${D_(a)} - ${D_(b / 2)} = ${D_(adb)}$. d) ${TF(td)}: $${h('BDC')}$ kề bù với $${h('ADB')}$ nên bằng $180^\circ - ${D_(adb)} = ${D_(180 - adb)}$.` };
};
// 17. Trả lời ngắn: góc ngoài trên hình → góc trong
T[17] = (n) => {
  const a = 5 * int(6, 18), b = 5 * int(6, 18), c = 180 - a - b, e = a + b; if (!ok(a, b, c) || a === b) return null;
  const nm = pick(NAMESETS), t = triFromAngles(b, c), X = add(t.C, mul(sub(t.C, t.B), 0.45));
  const F = triBase(new Fig(), t.A, t.B, t.C, nm).seg(t.C, X).label(X, 'x', P(0, -1)).arc(t.A, t.B, t.C, lab(a)).arc(t.C, X, t.A, lab(e), { r: 22 }).arc(t.B, t.C, t.A, '?');
  return { answer: [String(b)], _mkey: `${a},${e}`, image: imgPath(n, 17), _fig: () => save(n, 17, F), verify: `${e}-${a}`,
    prompt: R`Cho hình bên, trong đó $${nm[2]}x$ là tia đối của tia $${nm[2]}${nm[1]}$, $${h(nm[0] + nm[2] + 'x')} = ${D_(e)}$, $${g1(nm[0])} = ${D_(a)}$. Tính số đo góc $${nm[1]}$ (đơn vị: độ).`,
    explanation: R`Góc ngoài tại $${nm[2]}$: $${h(nm[0] + nm[2] + 'x')} = ${g1(nm[0])} + ${g1(nm[1])}$, nên $${g1(nm[1])} = ${D_(e)} - ${D_(a)} = ${D_(b)}$.` };
};
// 18. Trả lời ngắn: góc ngoài tại B của tam giác vuông tại A
T[18] = (n) => {
  const [A, B, C] = pick(NAMESETS), c = int(26, 64), ans = 90 + c;
  return { answer: [String(ans)], _mkey: `${c}`, verify: `180-(90-${c})`, ...tfig(n, 18, [A, B, C], 90 - c, c, { 2: lab(c) }, { right: 0, ext: 'B' }),
    prompt: R`Tam giác $${A}${B}${C}$ vuông tại $${A}$ có $${g1(C)} = ${D_(c)}$; $${B}y$ là tia đối của tia $${B}${C}$ (hình bên). Tính số đo góc ngoài $${h(A + B + 'y')}$ tại đỉnh $${B}$ (đơn vị: độ).`,
    explanation: R`Góc ngoài tại $${B}$ bằng tổng hai góc trong không kề với nó: $${g1(A)} + ${g1(C)} = 90^\circ + ${D_(c)} = ${D_(ans)}$.` };
};
// 19. Trả lời ngắn: B = pA, C = qA → góc lớn nhất
T[19] = (n) => {
  const [A, B, C] = pick(NAMESETS), d = int(-20, 50), e = int(5, 60); if (!d || d === e || (180 - d - e) % 3) return null;
  const a = (180 - d - e) / 3, b = a + d, c = a + e, ans = Math.max(a, b, c); if (!ok(a, b, c)) return null;
  const sg = (x) => (x > 0 ? `+ ${D_(x)}` : `- ${D_(-x)}`);
  return { answer: [String(ans)], _mkey: `${d},${e}`, verify: `(()=>{const a=(180-(${d})-(${e}))/3;return Math.max(a,a+(${d}),a+(${e}));})()`, ...tfig(n, 19, [A, B, C], b, c),
    prompt: R`Tam giác $${A}${B}${C}$ (hình bên) có $${g1(B)} = ${g1(A)} ${sg(d)}$ và $${g1(C)} = ${g1(A)} ${sg(e)}$. Tính số đo góc lớn nhất của tam giác (đơn vị: độ).`,
    explanation: R`$${g1(A)} + ${g1(B)} + ${g1(C)} = 3${g1(A)} ${sg(d + e)} = 180^\circ$ nên $${g1(A)} = ${D_(a)}$, $${g1(B)} = ${D_(b)}$, $${g1(C)} = ${D_(c)}$. Góc lớn nhất là $${D_(ans)}$.` };
};
// 20. Trả lời ngắn: hai tia phân giác góc B, C cắt nhau tại I → góc BIC
T[20] = (n) => {
  const b = 2 * int(15, 45), c = 2 * int(15, 45), a = 180 - b - c; if (!ok(a, b, c) || b === c) return null;
  const nm = pick(NAMESETS.filter((x) => !x.includes('I'))), t = triFromAngles(b, c), I = incenter(t.A, t.B, t.C), ans = 180 - b / 2 - c / 2;
  const F = triBase(new Fig(), t.A, t.B, t.C, nm).seg(t.B, I).seg(t.C, I).label(I, 'I', P(0, 1)).arc(t.A, t.B, t.C, lab(a)).arc(t.B, t.C, I, '', { r: 28 }).arc(t.B, I, t.A, '', { r: 32 }).arc(t.C, t.A, I, '', { r: 28, n: 2 }).arc(t.C, I, t.B, '', { r: 28, n: 2 }).arc(I, t.B, t.C, '?', { r: 16 });
  return { answer: [String(ans)], _mkey: `${a}`, image: imgPath(n, 20), _fig: () => save(n, 20, F), verify: `90+${a}/2`,
    prompt: R`Cho tam giác $${nm.join('')}$ có $${g1(nm[0])} = ${D_(a)}$. Các tia phân giác của góc $${nm[1]}$ và góc $${nm[2]}$ cắt nhau tại $I$ (hình bên). Tính số đo góc $${h(nm[1] + 'I' + nm[2])}$ (đơn vị: độ).`,
    explanation: R`$${g1(nm[1])} + ${g1(nm[2])} = 180^\circ - ${D_(a)} = ${D_(180 - a)}$, nên $${h('I' + nm[1] + nm[2])} + ${h('I' + nm[2] + nm[1])} = ${D_(180 - a)} : 2 = ${D_((180 - a) / 2)}$. Trong tam giác $I${nm[1]}${nm[2]}$: $${h(nm[1] + 'I' + nm[2])} = 180^\circ - ${D_((180 - a) / 2)} = ${D_(ans)}$.` };
};
// 21. Trả lời ngắn: góc giữa đường cao và phân giác
T[21] = (n) => {
  const b = int(35, 80), c = int(30, 75), a = 180 - b - c; if (!ok(a, b, c) || (b - c) % 2 || Math.abs(b - c) < 16 || a % 2) return null;
  const nm = pick(NAMESETS.filter((x) => !x.includes('H') && !x.includes('D'))), t = triFromAngles(b, c), Hp = foot(t.A, t.B, t.C), D = bisectFoot(t.A, t.B, t.C), ans = Math.abs(b - c) / 2;
  const F = triBase(new Fig(), t.A, t.B, t.C, nm).seg(t.A, Hp, { dash: true }).seg(t.A, D).label(Hp, 'H', P(0, -1)).label(D, 'D', P(0, -1)).right(Hp, t.C, t.A).arc(t.B, t.C, t.A, lab(b)).arc(t.C, t.A, t.B, lab(c));
  return { answer: [String(ans)], _mkey: `${b},${c}`, image: imgPath(n, 21), _fig: () => save(n, 21, F), verify: `Math.abs((90-${b})-(180-${b}-${c})/2)`,
    prompt: R`Cho tam giác $${nm.join('')}$ có $${g1(nm[1])} = ${D_(b)}$, $${g1(nm[2])} = ${D_(c)}$; $${nm[0]}H$ vuông góc với $${nm[1]}${nm[2]}$ tại $H$, $${nm[0]}D$ là tia phân giác của góc $${nm[0]}$ ($D$ thuộc $${nm[1]}${nm[2]}$) như hình bên. Tính số đo góc $${h('H' + nm[0] + 'D')}$ (đơn vị: độ).`,
    explanation: R`$${g1(nm[0])} = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)}$, nên $${h(nm[1] + nm[0] + 'D')} = ${D_(a / 2)}$. Tam giác $${nm[0]}H${nm[1]}$ vuông tại $H$: $${h(nm[1] + nm[0] + 'H')} = 90^\circ - ${D_(b)} = ${D_(90 - b)}$. Vậy $${h('H' + nm[0] + 'D')} = |${D_(a / 2)} - ${D_(90 - b)}| = ${D_(ans)}$.` };
};
// 22. Trả lời ngắn thực tế: giá đỡ chữ X (hai góc đối đỉnh)
T[22] = (n) => {
  const a = 5 * int(9, 16), b = 5 * int(8, 14), c = 180 - a - b, d = 5 * int(6, 18), e = 180 - c - d; if (!ok(a, b, c, d, e) || a === b || d === a || d === b) return null;
  const t = triFromAngles(b, c); const C = t.C, uA = unit(sub(C, t.A)), uB = unit(sub(C, t.B)), CD = 7, D = add(C, mul(uA, CD)), CE = (CD * Math.sin(d * Math.PI / 180)) / Math.sin(e * Math.PI / 180), E = add(C, mul(uB, CE));
  const F = new Fig(480, 300).seg(t.A, D).seg(t.B, E).seg(t.A, t.B).seg(D, E).label(t.A, 'A').label(t.B, 'B').label(C, 'C', P(0, 1)).label(D, 'D').label(E, 'E')
    .arc(t.A, t.B, C, lab(a)).arc(t.B, C, t.A, lab(b)).arc(D, C, E, lab(d)).arc(E, D, C, '?');
  return { answer: [String(e)], _mkey: `${a},${b},${d}`, image: imgPath(n, 22), _fig: () => save(n, 22, F), verify: `180-(180-${a}-${b})-${d}`,
    prompt: R`Một giá đỡ gồm hai thanh thẳng $AD$ và $BE$ bắt chéo nhau tại $C$, hai đầu được nối bằng các thanh $AB$ và $DE$ như hình bên. Biết $${h('BAC')} = ${D_(a)}$, $${h('ABC')} = ${D_(b)}$, $${h('CDE')} = ${D_(d)}$. Tính số đo góc $${h('CED')}$ (đơn vị: độ).`,
    explanation: R`Trong tam giác $ABC$: $${h('ACB')} = 180^\circ - ${D_(a)} - ${D_(b)} = ${D_(c)}$. $${h('DCE')} = ${h('ACB')} = ${D_(c)}$ (đối đỉnh). Trong tam giác $CDE$: $${h('CED')} = 180^\circ - ${D_(c)} - ${D_(d)} = ${D_(e)}$.` };
};

// ---------- Thông tin câu ----------
const META = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false],
  ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', false, false],
  ['mcq', 'TH', false, false], ['mcq', 'VD', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', true, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', false, false], ['short', 'VD', false, false],
  ['short', 'VD', false, false], ['short', 'VD', true, false],
];
const PTS = { mcq: 0.25, tf: 1, short: 0.5 };
const MCQ_BASE = [0, 1, 2, 3, 2, 0, 3, 1, 0, 2, 3, 1];
const PATTERNS = [[1, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map((p) => p.map(Boolean));
const qkey = (q) => q._mkey ?? q.prompt.replace(/\s+/g, '');
const seen = new Set(), shortSeen = META.map(() => new Set()), exams = [];
for (let n = 1; n <= 20; n++) {
  const qs = META.map(([kind, muc, thuc_te, bam_may], i) => {
    for (let tries = 0; tries < 20000; tries++) {
      const key = kind === 'mcq' ? (MCQ_BASE[i] + n - 1) % 4 : kind === 'tf' ? PATTERNS[(n * 3 + (i - 12) * 5) % PATTERNS.length] : null;
      cur = i + 1;
      const q = T[i + 1](n, key); if (!q) continue;
      const k = `${i}|` + qkey(q); if (seen.has(k)) continue;
      if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 15000) continue;
      seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
      const fg = q._fig; if (fg) fg();
      return { kind, muc, thuc_te, bam_may, prompt: q.prompt, ...(q.image ? { image: q.image } : {}), ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
    }
    throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
  });
  const nn = String(n).padStart(2, '0');
  exams.push({ slug: `toan7-bai12-tong-cac-goc-trong-tam-giac-${nn}`, title: `Bài 12. Tổng các góc trong một tam giác — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 12 (Tổng các góc trong một tam giác), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 7, chapter: 'Chương IV. Tam giác bằng nhau', topic: 'Bài 12. Tổng các góc trong một tam giác', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu)`);
