#!/usr/bin/env node
// Sinh 20 đề cho Toán 7 · Bài 16. Tam giác cân. Đường trung trực của đoạn thẳng.
// Phạm vi: SGK KNTT tr. 80–84 + Bài 12–15 + Chương III. Không dùng định lí Pythagore.
//   node sinh-de/bai-16-tam-giac-can-trung-truc.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, add, sub, mul, unit, lerp, triFromAngles, Fig, triBase, sideLab, foot, bisectFoot } from './hinh-hoc.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'bai-16';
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
const h = (x) => R`\widehat{${x}}`, g1 = (x) => R`\hat{${x}}`, D_ = (v) => R`${v}^\circ`, lab = (v) => `${v}°`, tri = (s) => R`\Delta ${s}`, cm = (v) => `${String(v).replace('.', ',')} cm`;
// tam giác cân tại đỉnh 0 (đỉnh trên), góc đáy b
const iso = (b) => triFromAngles(b, b);
const isoFig = (t, nm) => triBase(new Fig(), t.A, t.B, t.C, nm).tick(t.A, t.B, 1).tick(t.A, t.C, 1);
// đoạn AB nằm ngang, trung trực d, M trên d với góc MAB = al
const perp = (al) => { const A = P(0, 0), B = P(10, 0), O = P(5, 0), M = P(5, 5 * Math.tan(al * Math.PI / 180)); return { A, B, O, M, d1: P(5, Math.min(-2, -0.3 * M.y)), d2: P(5, M.y + 2) }; };
const perpFig = (K, nm = ['A', 'B', 'M']) => new Fig().seg(K.A, K.B).seg(K.d1, K.d2).seg(K.M, K.A).seg(K.M, K.B).label(K.A, nm[0], P(-1, 0)).label(K.B, nm[1], P(1, 0)).label(K.M, nm[2], P(1, 0.4)).label(K.O, 'O', P(1, -1)).label(K.d1, 'd', P(1, 0)).right(K.O, K.B, K.d2).tick(K.A, K.O, 2).tick(K.O, K.B, 2);

const T = {};
// 1. Góc ở đáy khi biết góc ở đỉnh
T[1] = (n, idx) => {
  const nm = pick(NS), a = 2 * int(15, 60), b = (180 - a) / 2; if (b < 25) return null;
  const q = valQ(b, uniqW(b, [180 - a, a, 90 - a / 2 === b ? b + 10 : 90 - a / 2, 180 - 2 * a].filter((x) => x < 180)), idx, '°'); if (!q) return null;
  const t = iso(b), F = isoFig(t, nm).arc(t.A, t.B, t.C, lab(a)).arc(t.B, t.C, t.A, '?');
  return { ...q, _mkey: `${nm},${a}`, image: imgPath(n, 1), _fig: () => save(n, 1, F), verify: vq(q, `(180-${a})/2`),
    prompt: R`Cho tam giác $${nm.join('')}$ cân tại $${nm[0]}$ có $${g1(nm[0])} = ${D_(a)}$ (hình bên). Số đo góc $${nm[1]}$ là`,
    explanation: R`Tam giác cân tại $${nm[0]}$ nên hai góc ở đáy bằng nhau: $${g1(nm[1])} = ${g1(nm[2])} = (180^\circ - ${D_(a)}) : 2 = ${D_(b)}$. Phương án $${D_(180 - a)}$ là tổng hai góc ở đáy.` };
};
// 2. Góc ở đỉnh khi biết góc ở đáy
T[2] = (n, idx) => {
  const nm = pick(NS), b = int(30, 75), a = 180 - 2 * b; if (b === 60) return null;
  const q = valQ(a, uniqW(a, [180 - b, b, 90 - b, 2 * b].filter((x) => x < 180)), idx, '°'); if (!q) return null;
  const t = iso(b), F = isoFig(t, nm).arc(t.C, t.A, t.B, lab(b)).arc(t.A, t.B, t.C, '?');
  return { ...q, _mkey: `${nm},${b}`, image: imgPath(n, 2), _fig: () => save(n, 2, F), verify: vq(q, `180-2*${b}`),
    prompt: R`Cho tam giác $${nm.join('')}$ cân tại $${nm[0]}$ có $${g1(nm[2])} = ${D_(b)}$ (hình bên). Số đo góc $${nm[0]}$ là`,
    explanation: R`$${g1(nm[1])} = ${g1(nm[2])} = ${D_(b)}$ (hai góc ở đáy) nên $${g1(nm[0])} = 180^\circ - 2 \cdot ${D_(b)} = ${D_(a)}$. Phương án $${D_(180 - b)}$ quên một góc ở đáy.` };
};
// 3. Cạnh đáy, cạnh bên
T[3] = (n, idx) => {
  const nm = pick(NS), v = int(0, 2), [X, Y, Z] = [nm[v], nm[(v + 1) % 3], nm[(v + 2) % 3]], ask = pick([0, 1]);
  const corr = ask ? `$${Y}${Z}$` : `$${X}${Y}$ và $${X}${Z}$`, wr = ask ? [`$${X}${Y}$`, `$${X}${Z}$`, `$${X}${Y}$ và $${Y}${Z}$`] : [`$${Y}${Z}$ và $${X}${Y}$`, `$${Y}${Z}$ và $${X}${Z}$`, `$${Y}${Z}$`];
  const q = textQ(corr, wr, idx); if (!q) return null;
  const t = iso(int(50, 70)), F = triBase(new Fig(), t.A, t.B, t.C, [X, Y, Z]).tick(t.A, t.B, 1).tick(t.A, t.C, 1);
  return { ...q, _mkey: `${nm},${v},${ask}`, image: imgPath(n, 3), _fig: () => save(n, 3, F), verify: `${JSON.stringify(q._o)}.indexOf(${JSON.stringify(corr)})`,
    prompt: R`Cho tam giác $${nm.join('')}$ cân tại $${X}$ (hình bên). ${ask ? 'Cạnh đáy' : 'Hai cạnh bên'} của tam giác là`,
    explanation: R`Tam giác cân tại $${X}$ có hai cạnh bên $${X}${Y} = ${X}${Z}$ (xuất phát từ đỉnh $${X}$) và cạnh đáy $${Y}${Z}$ (đối diện đỉnh $${X}$).` };
};
// 4. Điểm trên trung trực cách đều hai mút
T[4] = (n, idx) => {
  const al = int(40, 75), L = int(5, 30) / 2, K = perp(al), q = valQ(L, uniqW(L, [2 * L, L / 2, L + 1, L + 2]), idx, ' cm'); if (!q) return null;
  const F = perpFig(K); sideLab(F, K.M, K.A, K.B, cm(L)); F.text(lerp(K.M, K.B, 0.5), '?', { dx: 12, color: '#1f4fa8' });
  return { ...q, _mkey: `${al},${L}`, image: imgPath(n, 4), _fig: () => save(n, 4, F), verify: vq(q, `${L}`),
    prompt: R`Cho đường thẳng $d$ là đường trung trực của đoạn thẳng $AB$, điểm $M$ thuộc $d$ và $MA = ${fmt(L)}$ cm (hình bên). Độ dài $MB$ là`,
    explanation: R`Điểm nằm trên đường trung trực của một đoạn thẳng thì cách đều hai mút của đoạn thẳng đó, nên $MB = MA = ${fmt(L)}$ cm.` };
};
// 5. Tam giác cân có một góc 60° là tam giác đều
T[5] = (n, idx) => {
  const nm = pick(NS), x = int(3, 15), v = pick([0, 1]); // v=1: góc ở đỉnh 60°, v=0: góc ở đáy 60°
  const q = valQ(x, uniqW(x, [2 * x, x / 2, x + 2, 3 * x]), idx, ' cm'); if (!q) return null;
  const t = iso(60), F = isoFig(t, nm); if (v) F.arc(t.A, t.B, t.C, '60°'); else F.arc(t.B, t.C, t.A, '60°'); sideLab(F, t.A, t.B, t.C, cm(x));
  return { ...q, _mkey: `${nm},${x},${v}`, image: imgPath(n, 5), _fig: () => save(n, 5, F), verify: vq(q, `${x}`),
    prompt: R`Tam giác $${nm.join('')}$ cân tại $${nm[0]}$ có $${v ? g1(nm[0]) : g1(nm[1])} = 60^\circ$ và $${nm[0]}${nm[1]} = ${x}$ cm (hình bên). Độ dài cạnh $${nm[1]}${nm[2]}$ là`,
    explanation: v ? R`$${g1(nm[1])} = ${g1(nm[2])} = (180^\circ - 60^\circ) : 2 = 60^\circ$ nên tam giác có ba góc bằng nhau, là tam giác đều. Vậy $${nm[1]}${nm[2]} = ${nm[0]}${nm[1]} = ${x}$ cm.` : R`$${g1(nm[2])} = ${g1(nm[1])} = 60^\circ$ nên $${g1(nm[0])} = 60^\circ$: tam giác đều. Vậy $${nm[1]}${nm[2]} = ${nm[0]}${nm[1]} = ${x}$ cm.` };
};
// 6. Thực tế: ngôi nhà hình chữ A (mở đầu)
const house = (b) => { const t = iso(b); return { C: t.A, A: t.B, B: t.C }; };
const houseFig = (K) => { const F = new Fig(); F.poly([K.A, K.B, K.C], { fill: '#f2c98a', op: 0.6 }).seg(K.A, K.B, { w: 2.4 }).seg(K.A, K.C, { w: 2.4, color: '#2e7d32' }).seg(K.B, K.C, { w: 2.4, color: '#2e7d32' }).label(K.A, 'A').label(K.B, 'B').label(K.C, 'C'); return F; };
T[6] = (n, idx) => {
  const b = int(55, 78), c = 180 - 2 * b, K = house(b), q = valQ(c, uniqW(c, [b, 180 - b, 90 - b, 2 * b].filter((x) => x < 180)), idx, '°'); if (!q) return null;
  const F = houseFig(K).arc(K.A, K.B, K.C, lab(b)).arc(K.C, K.A, K.B, '?', { r: 22 });
  return { ...q, _mkey: `${b}`, image: imgPath(n, 6), _fig: () => save(n, 6, F), verify: vq(q, `180-2*${b}`),
    prompt: R`Mặt trước một ngôi nhà có dạng tam giác $ABC$ với hai mái $CA$, $CB$ nghiêng như nhau so với mặt sàn $AB$, tức là $${h('CAB')} = ${h('CBA')} = ${D_(b)}$ (hình bên). Số đo góc $${h('ACB')}$ ở đỉnh mái là`,
    explanation: R`Tổng ba góc của tam giác $ABC$: $${h('ACB')} = 180^\circ - 2 \cdot ${D_(b)} = ${D_(c)}$. (Tam giác $ABC$ có hai góc bằng nhau nên cân tại $C$.)` };
};
// 7. Bài 4.23: hai đường cao BE, CF; góc EBC
T[7] = (n, idx) => {
  const a = 2 * int(15, 40), b = (180 - a) / 2, ans = a / 2; if (b < 30) return null;
  const t = iso(b), E = foot(t.B, t.A, t.C), Fp = foot(t.C, t.A, t.B), q = valQ(ans, uniqW(ans, [a, b, 90 - a, 90 - ans]), idx, '°'); if (!q) return null;
  const F = isoFig(t, ['A', 'B', 'C']).seg(t.B, E).seg(t.C, Fp).label(E, 'E', P(1, 0.3)).label(Fp, 'F', P(-1, 0.3)).right(E, t.C, t.B).right(Fp, t.C, t.A).arc(t.A, t.B, t.C, lab(a)).arc(t.B, t.C, E, '?', { r: 30 });
  return { ...q, _mkey: `${a}`, image: imgPath(n, 7), _fig: () => save(n, 7, F), verify: vq(q, `90-(180-${a})/2`),
    prompt: R`Cho tam giác $ABC$ cân tại $A$ có $${g1('A')} = ${D_(a)}$; $E$, $F$ lần lượt thuộc $AC$, $AB$ sao cho $BE \perp AC$, $CF \perp AB$ (hình bên). Số đo góc $${h('EBC')}$ là`,
    explanation: R`$${g1('C')} = (180^\circ - ${D_(a)}) : 2 = ${D_(b)}$. Tam giác $BEC$ vuông tại $E$ nên $${h('EBC')} = 90^\circ - ${D_(b)} = ${D_(ans)}$.` };
};
// 8. Bài 4.24: trung điểm M của BC, góc BAM
T[8] = (n, idx) => {
  const b = int(35, 75), ans = 90 - b, t = iso(b), M = lerp(t.B, t.C, 0.5); if (b === 45 || b === 60) return null;
  const q = valQ(ans, uniqW(ans, [b, 180 - 2 * b, 2 * ans, 90 + b - 90 === b ? b + 5 : b + 5]), idx, '°'); if (!q) return null;
  const F = isoFig(t, ['A', 'B', 'C']).seg(t.A, M).label(M, 'M', P(0, -1)).tick(t.B, M, 2).tick(M, t.C, 2).arc(t.B, t.C, t.A, lab(b)).arc(t.A, t.B, M, '?', { r: 30 });
  return { ...q, _mkey: `${b}`, image: imgPath(n, 8), _fig: () => save(n, 8, F), verify: vq(q, `(180-2*${b})/2`),
    prompt: R`Cho tam giác $ABC$ cân tại $A$ có $${g1('B')} = ${D_(b)}$, $M$ là trung điểm của $BC$ (hình bên). Số đo góc $${h('BAM')}$ là`,
    explanation: R`$${tri('ABM')} = ${tri('ACM')}$ (c.c.c) nên $${h('BAM')} = ${h('CAM')}$, tức $AM$ là tia phân giác của góc $A$. Mà $${g1('A')} = 180^\circ - 2 \cdot ${D_(b)} = ${D_(180 - 2 * b)}$, nên $${h('BAM')} = ${D_(ans)}$.` };
};
// 9. Trung trực: góc AMB
T[9] = (n, idx) => {
  const al = int(35, 66), ans = 180 - 2 * al, K = perp(al); if (al === 60) return null;
  const q = valQ(ans, uniqW(ans, [al, 180 - al, 90 - al, 2 * al].filter((x) => x < 180)), idx, '°'); if (!q) return null;
  const F = perpFig(K).arc(K.A, K.B, K.M, lab(al)).arc(K.M, K.A, K.B, '?', { r: 20, dx: 14 });
  return { ...q, _mkey: `${al}`, image: imgPath(n, 9), _fig: () => save(n, 9, F), verify: vq(q, `180-2*${al}`),
    prompt: R`Cho $M$ là một điểm nằm trên đường trung trực $d$ của đoạn thẳng $AB$, $M$ không thuộc $AB$, $${h('MAB')} = ${D_(al)}$ (hình bên). Số đo góc $${h('AMB')}$ là`,
    explanation: R`$M$ thuộc trung trực của $AB$ nên $MA = MB$, tam giác $MAB$ cân tại $M$, do đó $${h('MBA')} = ${h('MAB')} = ${D_(al)}$. Vậy $${h('AMB')} = 180^\circ - 2 \cdot ${D_(al)} = ${D_(ans)}$.` };
};
// 10. Cân tại A, BD là phân giác góc B: góc ADB
T[10] = (n, idx) => {
  const a = 4 * int(5, 28), b = (180 - a) / 2, ans = 180 - a - b / 2; if (b < 30 || b % 2) return null;
  const t = iso(b), D = bisectFoot(t.B, t.A, t.C), q = valQ(ans, uniqW(ans, [180 - ans, b, b / 2 + 90 - a / 2 === ans ? ans + 10 : 180 - b / 2 - b, ans - 10]), idx, '°'); if (!q) return null;
  const F = isoFig(t, ['A', 'B', 'C']).seg(t.B, D).label(D, 'D', P(1, 0.3)).arc(t.A, t.B, t.C, lab(a)).arc(t.B, t.C, D, '', { r: 28 }).arc(t.B, D, t.A, '', { r: 32 }).arc(D, t.A, t.B, '?', { r: 18 });
  return { ...q, _mkey: `${a}`, image: imgPath(n, 10), _fig: () => save(n, 10, F), verify: vq(q, `180-${a}-(180-${a})/4`),
    prompt: R`Cho tam giác $ABC$ cân tại $A$ có $${g1('A')} = ${D_(a)}$. Tia phân giác của góc $B$ cắt $AC$ tại $D$ (hình bên). Số đo góc $${h('ADB')}$ là`,
    explanation: R`$${g1('B')} = (180^\circ - ${D_(a)}) : 2 = ${D_(b)}$ nên $${h('ABD')} = ${D_(b / 2)}$. Trong tam giác $ABD$: $${h('ADB')} = 180^\circ - ${D_(a)} - ${D_(b / 2)} = ${D_(ans)}$.` };
};
// 11. Thực tế: vì kèo mái nhà, cột CH vuông góc AB
T[11] = (n, idx) => {
  const c = 2 * int(30, 55), b = (180 - c) / 2, ans = c / 2, K = house(b), Hp = lerp(K.A, K.B, 0.5);
  const q = valQ(ans, uniqW(ans, [c, b, 90 - c / 2 === b ? 180 - c : 180 - c, 90 + ans].filter((x) => x < 180)), idx, '°'); if (!q) return null;
  const F = houseFig(K).seg(K.C, Hp, { dash: true }).label(Hp, 'H', P(0, -1)).right(Hp, K.B, K.C).arc(K.C, K.A, K.B, lab(c), { r: 26, dx: 22 }).arc(K.C, K.A, Hp, '?', { r: 40 });
  return { ...q, _mkey: `${c}`, image: imgPath(n, 11), _fig: () => save(n, 11, F), verify: vq(q, `${c}/2`),
    prompt: R`Một vì kèo mái nhà có dạng tam giác $ABC$ cân tại $C$ với góc ở đỉnh $${h('ACB')} = ${D_(c)}$; cột chống $CH$ vuông góc với xà ngang $AB$ tại $H$ (hình bên). Góc $${h('ACH')}$ giữa mái $CA$ và cột chống bằng`,
    explanation: R`Hai tam giác vuông $ACH$ và $BCH$ có cạnh huyền $CA = CB$, cạnh góc vuông $CH$ chung nên bằng nhau. Suy ra $${h('ACH')} = ${h('BCH')} = ${D_(c)} : 2 = ${D_(ans)}$.` };
};
// 12. Cân tại A, D thuộc AC với BD = BC: góc ABD
T[12] = (n, idx) => {
  const a = 2 * int(14, 26), b = (180 - a) / 2, v = pick([0, 1]); if (b - a < 10) return null;
  const ans = v ? 180 - b : b - a; // v=1: hỏi góc ADB (kề bù với BDC)
  const t = iso(b), D = add(t.C, mul(unit(sub(t.A, t.C)), 2 * 10 * Math.cos(b * Math.PI / 180))); // CD = 2·BC·cos C vì BD = BC
  const q = valQ(ans, uniqW(ans, v ? [b, 180 - a, 90 + a, ans + 10] : [a, b, 180 - 2 * b === a ? b - a / 2 : 180 - 2 * b, ans + 10]).filter(Number.isInteger), idx, '°'); if (!q) return null;
  const F = isoFig(t, ['A', 'B', 'C']).seg(t.B, D).label(D, 'D', P(1, 0.3)).tick(t.B, D, 2).tick(t.B, t.C, 2).arc(t.A, t.B, t.C, lab(a));
  if (v) F.arc(D, t.A, t.B, '?', { r: 16, dx: -6, dy: 14 }); else F.arc(t.B, t.A, D, '?', { r: 30 });
  const ask = v ? h('ADB') : h('ABD');
  return { ...q, _mkey: `${a},${v}`, image: imgPath(n, 12), _fig: () => save(n, 12, F), verify: vq(q, v ? `180-(180-${a})/2` : `(180-${a})/2-${a}`),
    prompt: R`Cho tam giác $ABC$ cân tại $A$ có $${g1('A')} = ${D_(a)}$. Lấy điểm $D$ trên cạnh $AC$ sao cho $BD = BC$ (hình bên). Số đo góc $${ask}$ là`,
    explanation: R`$${g1('C')} = ${g1('B')} = (180^\circ - ${D_(a)}) : 2 = ${D_(b)}$. Tam giác $BCD$ cân tại $B$ nên $${h('BDC')} = ${g1('C')} = ${D_(b)}$` + (v
      ? R`. Góc $${h('ADB')}$ kề bù với $${h('BDC')}$ nên $${h('ADB')} = 180^\circ - ${D_(b)} = ${D_(ans)}$.`
      : R`, suy ra $${h('DBC')} = 180^\circ - 2 \cdot ${D_(b)} = ${D_(a)}$. Vậy $${h('ABD')} = ${D_(b)} - ${D_(a)} = ${D_(ans)}$.`) };
};
// 13. Đúng/Sai: tam giác cân cơ bản
T[13] = (n, pat) => {
  const nm = pick(NS), a = 2 * int(15, 55), b = (180 - a) / 2, x = int(4, 15), [ta, tb, tc, td] = pat; if (b < 25 || a === 60) return null;
  const t = iso(b), F = isoFig(t, nm).arc(t.A, t.B, t.C, lab(a)); sideLab(F, t.A, t.B, t.C, cm(x));
  return { answer: pat, _mkey: `${nm},${a},${x}`, image: imgPath(n, 13), _fig: () => save(n, 13, F),
    prompt: R`Cho tam giác $${nm.join('')}$ cân tại $${nm[0]}$ có $${g1(nm[0])} = ${D_(a)}$ và $${nm[0]}${nm[1]} = ${x}$ cm (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${nm[0]}${nm[2]} = ${ta ? x : x + 2}$ cm.`, R`b) $${g1(nm[1])} = ${D_(tb ? b : a)}$.`, R`c) $${g1(nm[2])} ${tc ? '=' : '\\ne'} ${g1(nm[1])}$.`, R`d) Tam giác $${nm.join('')}$ là tam giác ${td ? (a > 90 ? 'tù' : a === 90 ? 'vuông' : 'nhọn') : (a > 90 ? 'nhọn' : 'tù')}.`],
    verify: `(()=>{return [${ta},${tb ? b : a}===${b},${tc},${td}];})()`,
    explanation: R`a) ${TF(ta)}: hai cạnh bên bằng nhau: $${nm[0]}${nm[2]} = ${nm[0]}${nm[1]} = ${x}$ cm. b) ${TF(tb)}: $${g1(nm[1])} = (180^\circ - ${D_(a)}) : 2 = ${D_(b)}$. c) ${TF(tc)}: hai góc ở đáy bằng nhau. d) ${TF(td)}: góc lớn nhất là $${D_(Math.max(a, b))}$ nên tam giác là tam giác ${a > 90 ? 'tù' : a === 90 ? 'vuông' : 'nhọn'}.` };
};
// 14. Đúng/Sai: bài 4.23
T[14] = (n, pat) => {
  const a = 2 * int(15, 40), b = (180 - a) / 2, x = int(4, 12), [ta, tb, tc, td] = pat; if (b < 30 || a === 60) return null;
  const t = iso(b), E = foot(t.B, t.A, t.C), Fp = foot(t.C, t.A, t.B);
  const F = isoFig(t, ['A', 'B', 'C']).seg(t.B, E).seg(t.C, Fp).label(E, 'E', P(1, 0.3)).label(Fp, 'F', P(-1, 0.3)).right(E, t.C, t.B).right(Fp, t.C, t.A).arc(t.A, t.B, t.C, lab(a));
  return { answer: pat, _mkey: `${a},${x}`, image: imgPath(n, 14), _fig: () => save(n, 14, F),
    prompt: R`Cho tam giác $ABC$ cân tại $A$ có $${g1('A')} = ${D_(a)}$; $BE \perp AC$ tại $E$, $CF \perp AB$ tại $F$, $BE = ${x}$ cm (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${tri('BEC')} = ${tri(ta ? 'CFB' : 'BFC')}$.`, R`b) $CF = ${tb ? x : x + 1}$ cm.`, R`c) $${h('FCB')} = ${D_(tc ? a / 2 : b)}$.`, R`d) $${h('ABE')} = ${D_(td ? 90 - a : a / 2)}$.`],
    verify: `(()=>{return [${ta},${tb ? x : x + 1}===${x},${tc ? a / 2 : b}===${a / 2},${td ? 90 - a : a / 2}===${90 - a}];})()`,
    explanation: R`a) ${TF(ta)}: hai tam giác vuông $BEC$, $CFB$ có cạnh huyền $BC$ chung, $${h('ECB')} = ${h('FBC')}$ (góc ở đáy) nên $${tri('BEC')} = ${tri('CFB')}$ (cạnh huyền – góc nhọn)${ta ? '' : R`; $${tri('BFC')}$ sai thứ tự đỉnh`}. b) ${TF(tb)}: $CF = BE = ${x}$ cm. c) ${TF(tc)}: $${h('FCB')} = 90^\circ - ${D_(b)} = ${D_(a / 2)}$. d) ${TF(td)}: tam giác $ABE$ vuông tại $E$: $${h('ABE')} = 90^\circ - ${D_(a)} = ${D_(90 - a)}$.` };
};
// 15. Đúng/Sai thực tế: ngôi nhà hình chữ A
T[15] = (n, pat) => {
  const w = int(3, 8), hh = int(4, 9), b = int(55, 78), [ta, tb, tc, td] = pat, K = house(b), Hp = lerp(K.A, K.B, 0.5); if (b === 60) return null;
  const F = houseFig(K).seg(K.C, Hp, { dash: true }).label(Hp, 'H', P(-0.7, -1)).right(Hp, K.B, K.C).arc(K.A, K.B, K.C, lab(b)).tick(K.C, K.A, 1).tick(K.C, K.B, 1).text(Hp, `AB = ${w} m`, { dy: 40, color: '#1f4fa8' });
  return { answer: pat, _mkey: `${w},${hh},${b}`, image: imgPath(n, 15), _fig: () => save(n, 15, F),
    prompt: R`Mặt trước một ngôi nhà hình chữ A có dạng tam giác $ABC$ cân tại $C$, mặt sàn $AB = ${w}$ m, $${h('CAB')} = ${D_(b)}$; $CH$ vuông góc với $AB$ tại $H$ (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $AH = ${ta ? fmt(w / 2) : fmt(w)}$ m.`, tb ? R`b) Đường thẳng $CH$ là đường trung trực của đoạn thẳng $AB$.` : R`b) Đường thẳng $CH$ là đường trung trực của đoạn thẳng $CA$.`, R`c) $${h('ACB')} = ${D_(tc ? 180 - 2 * b : 180 - b)}$.`, R`d) $${h('ACH')} = ${D_(td ? 90 - b : b)}$.`],
    verify: `(()=>{return [${ta},${tb},${tc ? 180 - 2 * b : 180 - b}===${180 - 2 * b},${td ? 90 - b : b}===${90 - b}];})()`,
    explanation: R`Hai tam giác vuông $CHA$, $CHB$ có cạnh huyền $CA = CB$, $CH$ chung nên bằng nhau, suy ra $HA = HB$. a) ${TF(ta)}: $AH = ${w} : 2 = ${fmt(w / 2)}$ m. b) ${TF(tb)}: ${tb ? 'CH vuông góc với AB tại trung điểm H nên là đường trung trực của AB' : R`đường trung trực của $CA$ đi qua trung điểm của $CA$ và vuông góc với $CA$; đường thẳng $CH$ đi qua $C$, nếu nó đi qua cả trung điểm của $CA$ thì trùng với đường thẳng $CA$, không thể vuông góc với $CA$`}. c) ${TF(tc)}: $${h('ACB')} = 180^\circ - 2 \cdot ${D_(b)} = ${D_(180 - 2 * b)}$. d) ${TF(td)}: tam giác $ACH$ vuông tại $H$: $${h('ACH')} = 90^\circ - ${D_(b)} = ${D_(90 - b)}$.` };
};
// 16. Đúng/Sai: điểm trên trung trực
T[16] = (n, pat) => {
  const x = int(5, 14), y = int(4, 2 * x - 2), [ta, tb, tc, td] = pat; if (y % 2 || y === x) return null;
  // hình đúng tỉ lệ: cos(MAB) = (AB/2) : MA
  const al = Math.acos(y / 2 / x) * 180 / Math.PI, K = perp(al); if (al < 35 || al > 78) return null;
  const F = perpFig(K); sideLab(F, K.M, K.A, K.B, cm(x)); F.text(K.B, `AB = ${cm(y)}`, { dx: al > 55 ? 16 : -20, dy: 30, color: '#1f4fa8' });
  return { answer: pat, _mkey: `${x},${y}`, image: imgPath(n, 16), _fig: () => save(n, 16, F),
    prompt: R`Cho đoạn thẳng $AB = ${y}$ cm, đường thẳng $d$ là đường trung trực của $AB$, cắt $AB$ tại $O$. Điểm $M$ thuộc $d$ và $MA = ${x}$ cm (hình bên). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $MB = ${ta ? x : y}$ cm.`, R`b) $OA = ${tb ? y / 2 : y}$ cm.`, R`c) $${h('MOA')} = ${tc ? '90^\\circ' : '60^\\circ'}$.`, R`d) Chu vi tam giác $MAB$ bằng $${td ? 2 * x + y : x + y}$ cm.`],
    verify: `(()=>{return [${ta},${tb},${tc},${td ? 2 * x + y : x + y}===${2 * x + y}];})()`,
    explanation: R`a) ${TF(ta)}: $M$ thuộc trung trực của $AB$ nên $MB = MA = ${x}$ cm. b) ${TF(tb)}: $O$ là trung điểm của $AB$ nên $OA = ${y} : 2 = ${y / 2}$ cm. c) ${TF(tc)}: $d \perp AB$ tại $O$ nên $${h('MOA')} = 90^\circ$. d) ${TF(td)}: chu vi $MA + MB + AB = ${x} + ${x} + ${y} = ${2 * x + y}$ (cm).` };
};
// 17. Trả lời ngắn: góc ở đỉnh từ góc ở đáy
T[17] = (n) => {
  const nm = pick(NS), b = int(28, 80), a = 180 - 2 * b; if (b === 60) return null;
  const t = iso(b), F = isoFig(t, nm).arc(t.B, t.C, t.A, lab(b)).arc(t.A, t.B, t.C, '?');
  return { answer: [String(a)], _mkey: `${b}`, image: imgPath(n, 17), _fig: () => save(n, 17, F), verify: `180-2*${b}`,
    prompt: R`Cho tam giác $${nm.join('')}$ cân tại $${nm[0]}$ có $${g1(nm[1])} = ${D_(b)}$ (hình bên). Tính số đo góc $${nm[0]}$ (đơn vị: độ).`,
    explanation: R`$${g1(nm[2])} = ${g1(nm[1])} = ${D_(b)}$ nên $${g1(nm[0])} = 180^\circ - 2 \cdot ${D_(b)} = ${D_(a)}$.` };
};
// 18. Trả lời ngắn: chu vi tam giác đều
T[18] = (n) => {
  const nm = pick(NS), x = int(3, 40) / 2, v = pick([0, 1]), ans = 3 * x;
  const t = iso(60), F = isoFig(t, nm); if (v) F.arc(t.A, t.B, t.C, '60°'); else F.arc(t.C, t.A, t.B, '60°'); sideLab(F, t.A, t.B, t.C, cm(x));
  return { answer: [String(ans), String(ans).replace('.', ',')], _mkey: `${x}`, image: imgPath(n, 18), _fig: () => save(n, 18, F), verify: `3*${x}`,
    prompt: R`Tam giác $${nm.join('')}$ cân tại $${nm[0]}$ có $${v ? g1(nm[0]) : g1(nm[2])} = 60^\circ$ và $${nm[0]}${nm[1]} = ${fmt(x)}$ cm (hình bên). Tính chu vi tam giác $${nm.join('')}$ (đơn vị: cm).`,
    explanation: R`Tam giác cân có một góc bằng $60^\circ$ là tam giác đều, nên ba cạnh bằng nhau và bằng $${fmt(x)}$ cm. Chu vi: $3 \cdot ${fmt(x)} = ${fmt(ans)}$ (cm).` };
};
// 19. Trả lời ngắn: góc ngoài tại đỉnh → góc ở đáy
T[19] = (n) => {
  const nm = pick(NS), b = int(28, 80), e = 2 * b, a = 180 - 2 * b; if (b === 60 || a < 20) return null;
  const t = iso(b), X = add(t.A, mul(sub(t.A, t.B), 0.4)), F = isoFig(t, nm).seg(t.A, X).label(X, 'x', P(1, 0)).arc(t.A, X, t.C, lab(e), { r: 24 }).arc(t.C, t.A, t.B, '?');
  { const la = F.items.find((i) => i.t === 'lab' && i.p === t.A); if (la) la.dir = P(-1, 0.25); } // nhãn đỉnh sang trái, tránh tia Ax
  return { answer: [String(b)], _mkey: `${b}`, image: imgPath(n, 19), _fig: () => save(n, 19, F), verify: `${e}/2`,
    prompt: R`Cho tam giác $${nm.join('')}$ cân tại $${nm[0]}$; $${nm[0]}x$ là tia đối của tia $${nm[0]}${nm[1]}$ và $${h('x' + nm[0] + nm[2])} = ${D_(e)}$ (hình bên). Tính số đo góc $${nm[2]}$ (đơn vị: độ).`,
    explanation: R`Góc ngoài tại $${nm[0]}$ bằng tổng hai góc trong không kề với nó: $${g1(nm[1])} + ${g1(nm[2])} = ${D_(e)}$. Mà $${g1(nm[1])} = ${g1(nm[2])}$ nên $${g1(nm[2])} = ${D_(e)} : 2 = ${D_(b)}$.` };
};
// 20. Trả lời ngắn thực tế: góc nghiêng của mái nhà
T[20] = (n) => {
  const c = 2 * int(20, 60), b = (180 - c) / 2, K = house(b), F = houseFig(K).arc(K.C, K.A, K.B, lab(c), { r: 24 }).arc(K.A, K.B, K.C, '?').tick(K.C, K.A, 1).tick(K.C, K.B, 1);
  return { answer: [String(b)], _mkey: `${c}`, image: imgPath(n, 20), _fig: () => save(n, 20, F), verify: `(180-${c})/2`,
    prompt: R`Mặt trước một ngôi nhà có dạng tam giác $ABC$ với hai mái $CA = CB$ và góc ở đỉnh mái $${h('ACB')} = ${D_(c)}$ (hình bên). Tính góc nghiêng $${h('CAB')}$ của mái so với mặt sàn (đơn vị: độ).`,
    explanation: R`Tam giác $ABC$ cân tại $C$ nên $${h('CAB')} = ${h('CBA')} = (180^\circ - ${D_(c)}) : 2 = ${D_(b)}$.` };
};
// 21. Trả lời ngắn: D trên tia đối của tia BC với BD = BA, góc DAC
T[21] = (n) => {
  const a = 4 * int(6, 30), b = (180 - a) / 2, ans = b / 2 + a; if (b < 25 || b % 2 || a > 110) return null;
  const t = iso(b), D = add(t.B, mul(unit(sub(t.B, t.C)), 10 / (2 * Math.cos(b * Math.PI / 180))));
  const F = isoFig(t, ['A', 'B', 'C']).seg(D, t.B).seg(D, t.A).label(D, 'D', P(-1, -1)).tick(D, t.B, 2).tick(t.B, t.A, 2).arc(t.A, t.B, t.C, lab(a), { r: 22 }).arc(t.A, D, t.C, '', { r: 58, color: '#c0392b' });
  return { answer: [String(ans)], _mkey: `${a}`, image: imgPath(n, 21), _fig: () => save(n, 21, F), verify: `(180-${a})/4+${a}`,
    prompt: R`Cho tam giác $ABC$ cân tại $A$ có $${g1('A')} = ${D_(a)}$. Trên tia đối của tia $BC$ lấy điểm $D$ sao cho $BD = BA$ (hình bên). Tính số đo góc $${h('DAC')}$ (đơn vị: độ).`,
    explanation: R`$${h('ABC')} = (180^\circ - ${D_(a)}) : 2 = ${D_(b)}$. Tam giác $BAD$ cân tại $B$ có góc ngoài tại $B$ là $${h('ABC')}$ nên $${h('BAD')} = ${h('BDA')} = ${D_(b)} : 2 = ${D_(b / 2)}$. Vậy $${h('DAC')} = ${D_(b / 2)} + ${D_(a)} = ${D_(ans)}$.` };
};
// 22. Trả lời ngắn: trung trực của AB cắt BC tại M, góc MAC
T[22] = (n) => {
  const b = int(25, 50), c = int(30, 70), a = 180 - b - c, ans = a - b; if (ans < 15 || a > 115 || b === c) return null;
  const t = triFromAngles(b, c), O = lerp(t.A, t.B, 0.5), u = unit(sub(t.B, t.A)), nrm = P(-u.y, u.x);
  // giao của trung trực AB với BC
  const s = ((t.B.x - O.x) * (t.C.y - t.B.y) - (t.B.y - O.y) * (t.C.x - t.B.x)) / (nrm.x * (t.C.y - t.B.y) - nrm.y * (t.C.x - t.B.x)), M = add(O, mul(nrm, s));
  const F = triBase(new Fig(), t.A, t.B, t.C, ['A', 'B', 'C']).seg(add(O, mul(nrm, -2)), add(M, mul(unit(sub(M, O)), 2)), { dash: true }).seg(t.A, M).label(M, 'M', P(0, -1)).label(O, 'O', P(-1, 0.4)).right(O, t.B, M).tick(t.A, O, 1).tick(O, t.B, 1)
    .arc(t.B, t.C, t.A, lab(b)).arc(t.C, t.A, t.B, lab(c)).arc(t.A, M, t.C, '?', { r: 26 });
  return { answer: [String(ans)], _mkey: `${b},${c}`, image: imgPath(n, 22), _fig: () => save(n, 22, F), verify: `180-${b}-${c}-${b}`,
    prompt: R`Cho tam giác $ABC$ có $${g1('B')} = ${D_(b)}$, $${g1('C')} = ${D_(c)}$. Đường trung trực của đoạn thẳng $AB$ cắt $BC$ tại $M$ (hình bên). Tính số đo góc $${h('MAC')}$ (đơn vị: độ).`,
    explanation: R`$M$ thuộc trung trực của $AB$ nên $MA = MB$, tam giác $MAB$ cân tại $M$, $${h('MAB')} = ${g1('B')} = ${D_(b)}$. Mà $${h('BAC')} = 180^\circ - ${D_(b)} - ${D_(c)} = ${D_(a)}$, nên $${h('MAC')} = ${D_(a)} - ${D_(b)} = ${D_(ans)}$.` };
};

// ---------- Thông tin câu ----------
const META = [
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false],
  ['mcq', 'NB', false], ['mcq', 'TH', true], ['mcq', 'TH', false], ['mcq', 'TH', false],
  ['mcq', 'TH', false], ['mcq', 'VD', false], ['mcq', 'VD', true], ['mcq', 'VD', false],
  ['tf', 'NB', false], ['tf', 'TH', false], ['tf', 'VD', true], ['tf', 'TH', false],
  ['short', 'NB', false], ['short', 'NB', false], ['short', 'TH', false], ['short', 'TH', true],
  ['short', 'VD', false], ['short', 'VD', false],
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
  exams.push({ slug: `toan7-bai16-tam-giac-can-trung-truc-${nn}`, title: `Bài 16. Tam giác cân. Đường trung trực của đoạn thẳng — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 16 (Tam giác cân. Đường trung trực của đoạn thẳng), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 7, chapter: 'Chương IV. Tam giác bằng nhau', topic: 'Bài 16. Tam giác cân. Đường trung trực của đoạn thẳng', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu)`);
