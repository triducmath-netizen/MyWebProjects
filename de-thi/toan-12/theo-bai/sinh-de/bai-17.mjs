#!/usr/bin/env node
// Sinh 20 đề cho Toán 12 · Bài 17. Phương trình mặt cầu (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-12/theo-bai/sinh-de/bai-17.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-12/theo-bai/hinh/bai-17/. Khuôn xuất ra (T17) để đề ôn tập chương V dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R, pick, int, intNZ, TF, dn, dot, comma, Q, fr, gcd, poly, place, numQ, idxVerify, build, HEAD } from './chung-12.mjs';
import { sub, add, mul, dt, len2, pyth, PYTH, T3, PL, tm, DIST_JS, khung3d } from './khong-gian.mjs';
import { PT } from './bai-15.mjs';

const OXYZ = R`Trong không gian $Oxyz$, `;
const XYZ = ['x', 'y', 'z'];
const J = (v) => JSON.stringify(v);
const DEG = 180 / Math.PI;
const pz = (x) => (x < 0 ? `(${x})` : `${x}`);
const nzc = (v) => v.filter((x) => x !== 0).length;
// √N rút gọn
const rt = (N) => { let f = 1, g = N; for (let k = 2; k * k <= g; k++) while (g % (k * k) === 0) { g /= k * k; f *= k; } return g === 1 ? `${f}` : `${f === 1 ? '' : f}\\sqrt{${g}}`; };
// √(A/B) rút gọn (A ≥ 0, B > 0 nguyên)
function sq(A, B) {
  if (A === 0) return '0';
  const g0 = gcd(A, B); A /= g0; B /= g0;
  let N = A * B, f = 1; for (let k = 2; k * k <= N; k++) while (N % (k * k) === 0) { N /= k * k; f *= k; }
  const g = gcd(f, B), a = f / g, b = B / g;
  const num = N === 1 ? `${a}` : `${a === 1 ? '' : a}\\sqrt{${N}}`;
  return b === 1 ? num : R`\dfrac{${num}}{${b}}`;
}
const ansN = (x) => (Number.isInteger(x) ? [String(x)] : [dot(x), comma(x)]);
const r1 = (x) => Math.round(x * 10) / 10;
const ok1 = (x) => { const f = x * 10 - Math.floor(x * 10); return Math.abs(f - 0.5) > 0.06; }; // xa ngưỡng làm tròn
const sq2 = (v, a) => (a === 0 ? `${v}^2` : `(${v}${tm(-a, '')})^2`);
const SPH = (I, r2) => `${I.map((a, i) => sq2(XYZ[i], a)).join(' + ')} = ${r2}`;
const SPG = (I, d) => poly([[1, 'x^2'], [1, 'y^2'], [1, 'z^2'], [-2 * I[0], 'x'], [-2 * I[1], 'y'], [-2 * I[2], 'z'], [d, '']]) + ' = 0';
const IR = (I, rl) => R`I${T3(I)},\ R = ${rl}`;
const d2 = (P, Q) => len2(sub(P, Q));
// a1·x1 + a2·x2 + a3·x3 (bỏ hệ số 0)
const lin = (a, x) => a.map((c, i) => [c, x[i]]).filter(([c]) => c !== 0).map(([c, v], j) => (j === 0 ? (c < 0 ? '-' : '') : (c < 0 ? ' - ' : ' + ')) + Math.abs(c) + R`\cdot ` + pz(v)).join('');
const sqs = (v) => v.map((x) => `${pz(x)}^2`).join(' + ');
const SJS = 'const d2=(P,Q)=>(P[0]-Q[0])**2+(P[1]-Q[1])**2+(P[2]-Q[2])**2;const eq=(u,v)=>u.every((x,i)=>Math.abs(x-v[i])<1e-9);';
const T17 = [];

// trắc nghiệm: phương án [nhãn (không có $), dữ liệu]; okJS: hàm JS p=>bool, đúng với đúng một phương án
function choice(c, ws, idx, okJS, pre = '') {
  if (new Set([c, ...ws].map((x) => x[0])).size !== 4) return null;
  const o = place(c, ws, idx); if (!o) return null;
  const L = o.map((x) => `$${x[0]}$`);
  return { options: L, answer: idx, verify: idxVerify(L, `(()=>{${SJS}${pre}const P=${J(o.map((x) => x[1]))};const ok=${okJS};return P.findIndex(ok);})()`) };
}
// trắc nghiệm có phương án là số [nhãn, giá trị]; tJS tính đáp số độc lập
function valQ(c, ws, idx, tJS, unit = '') {
  const all = [c, ...ws];
  if (all.some((x) => !Number.isFinite(x[1]))) return null;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (Math.abs(all[i][1] - all[j][1]) < 1e-6) return null;
  const o = place(c, ws, idx); if (!o) return null;
  const L = o.map((x) => `$${x[0]}$${unit}`);
  return { options: L, answer: idx, verify: idxVerify(L, `(()=>{${SJS}const t=${tJS};return ${J(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-t)<1e-6);})()`) };
}
// mặt cầu: phần tâm và bán kính đọc từ dạng khai triển (dùng trong verify)
const geJS = (I, d) => `const A=${-2 * I[0]},B=${-2 * I[1]},C=${-2 * I[2]},dd=${d};const ctr=[-A/2,-B/2,-C/2],rr=(A*A+B*B+C*C)/4-dd;`;

// ---------- Hình ----------
// đường viền của mặt cầu trên hình chiếu xiên: ảnh của mặt cầu qua phép chiếu tuyến tính là một elip
function cau(K, I, Rr, { fill = '#d6e8f7', op = 0.55, stroke = '#2c6fa8' } = {}) {
  const a = 1.25, b = -0.2, c = 1.16, sd = Math.sqrt(a * c - b * b), tt = Math.sqrt(a + c + 2 * sd);
  const S = [[(a + sd) / tt, b / tt], [b / tt, (c + sd) / tt]], P0 = K.P(I), k = K.s * Rr, pts = [];
  for (let i = 0; i < 90; i++) { const t = (i / 90) * 2 * Math.PI, w = [Math.cos(t), Math.sin(t)]; pts.push([P0[0] + k * (S[0][0] * w[0] + S[0][1] * w[1]), P0[1] + k * (S[1][0] * w[0] + S[1][1] * w[1])]); }
  return `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="1.6"/>`;
}
// đường tròn nằm ngang (song song với (Oxy)) tâm C bán kính r
function vong(K, C, r, { dash = true, color = '#2c6fa8', w = 1.2 } = {}) {
  const pts = []; for (let i = 0; i < 90; i++) { const t = (i / 90) * 2 * Math.PI; pts.push(K.P([C[0] + r * Math.cos(t), C[1] + r * Math.sin(t), C[2]])); }
  return `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
}
const box = (I, r) => [-1, 1].flatMap((sx) => [-1, 1].flatMap((sy) => [-1, 1].map((sz) => [I[0] + sx * r, I[1] + sy * r, I[2] + sz * r])));
const it = 'font-style="italic"';

// 1. Tâm và bán kính từ phương trình (x − a)² + (y − b)² + (z − c)² = R² (NB)
T17[0] = (n, idx) => {
  const I = [int(-5, 5), int(-5, 5), int(-5, 5)], R2 = pick([4, 9, 16, 25, 5, 7, 8, 10, 12, 13]);
  if (nzc(I) < 2) return null;
  const mI = mul(-1, I);
  const q = choice([IR(I, rt(R2)), [I, R2]], [[IR(mI, rt(R2)), [mI, R2]], [IR(I, R2), [I, R2 * R2]], [IR(mI, R2), [mI, R2 * R2]]], idx,
    `p=>eq(p[0],${J(I)})&&p[1]===${R2}`);
  return q && { ...q, _mkey: `${I},${R2}`,
    prompt: R`${OXYZ}cho mặt cầu $(S): ${SPH(I, R2)}$. Tâm $I$ và bán kính $R$ của $(S)$ lần lượt là`,
    explanation: R`Mặt cầu $(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2$ có tâm $I(a; b; c)$ và bán kính $R$. Ở đây $a = ${I[0]}$, $b = ${I[1]}$, $c = ${I[2]}$ và $R^2 = ${R2}$ nên $I${T3(I)}$, $R = ${rt(R2)}$.` };
};
// 2. Phương trình mặt cầu biết tâm và bán kính (NB)
T17[1] = (n, idx) => {
  const I = [int(-5, 5), int(-5, 5), int(-5, 5)], r = int(2, 6);
  if (nzc(I) < 2) return null;
  const mI = mul(-1, I);
  const q = choice([SPH(I, r * r), [I, r * r]], [[SPH(mI, r * r), [mI, r * r]], [SPH(I, r), [I, r]], [SPH(mI, r), [mI, r]]], idx,
    `p=>eq(p[0],${J(I)})&&p[1]===${r}**2`);
  return q && { ...q, _mkey: `${I},${r}`,
    prompt: R`${OXYZ}mặt cầu có tâm $I${T3(I)}$ và bán kính $R = ${r}$ có phương trình là`,
    explanation: R`Mặt cầu tâm $I(a; b; c)$, bán kính $R$ có phương trình $(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2$. Vậy phương trình cần tìm là $${SPH(I, r * r)}$.` };
};
// 3. Tâm và bán kính từ dạng khai triển (NB)
T17[2] = (n, idx) => {
  const I = [int(-4, 4), int(-4, 4), int(-4, 4)], r = int(2, 6), S = len2(I), d = S - r * r, W = S + d;
  if (nzc(I) < 2 || d === 0 || W <= 0 || W === r * r) return null;
  const mI = mul(-1, I);
  const q = choice([IR(I, r), [I, r * r]], [[IR(mI, r), [mI, r * r]], [IR(I, rt(W)), [I, W]], [IR(mI, rt(W)), [mI, W]]], idx,
    `p=>eq(p[0],ctr)&&Math.abs(p[1]-rr)<1e-9`, geJS(I, d));
  return q && { ...q, _mkey: `${I},${r}`,
    prompt: R`${OXYZ}cho mặt cầu $(S): ${SPG(I, d)}$. Tâm $I$ và bán kính $R$ của $(S)$ lần lượt là`,
    explanation: R`Phương trình có dạng $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ với $a = ${I[0]}$, $b = ${I[1]}$, $c = ${I[2]}$, $d = ${d}$. Tâm $I${T3(I)}$, bán kính $R = \sqrt{a^2 + b^2 + c^2 - d} = \sqrt{${sqs(I)} - ${pz(d)}} = \sqrt{${r * r}} = ${r}$.` };
};
// 4. Điểm nằm trong mặt cầu (NB, bấm máy được)
T17[3] = (n, idx) => {
  const I = [int(-3, 3), int(-3, 3), int(-3, 3)], R2 = int(8, 20);
  const cand = (ok) => { for (let t = 0; t < 400; t++) { const p = add(I, [int(-4, 4), int(-4, 4), int(-4, 4)]); if (ok(d2(p, I))) return p; } return null; };
  const c = cand((v) => v < R2 && v >= R2 - 7 && v > 0); if (!c) return null; const dc = d2(c, I);
  const ws = [0, 1, 2].map(() => cand((v) => v > R2 && v <= R2 + 10)); if (ws.some((p) => !p)) return null;
  const o = place([String(c), c], ws.map((p) => [String(p), p]), idx); if (!o) return null;
  const nm = ['E', 'F', 'H', 'K'], labs = o.map((x, j) => `$${nm[j]}${T3(x[1])}$`);
  return { options: labs, answer: idx, _mkey: `${I},${R2},${c}`,
    verify: idxVerify(labs, `(()=>{${SJS}const I=${J(I)};const P=${J(o.map((x) => x[1]))};return P.findIndex(p=>d2(p,I)<${R2});})()`),
    prompt: R`${OXYZ}cho mặt cầu $(S): ${SPH(I, R2)}$. Điểm nào sau đây nằm trong mặt cầu $(S)$?`,
    explanation: R`$(S)$ có tâm $I${T3(I)}$, $R^2 = ${R2}$. Điểm $M$ nằm trong $(S)$ khi $IM^2 < R^2$. Ta có ${o.map((x, j) => `$I${nm[j]}^2 = ${d2(x[1], I)}$`).join(', ')}; chỉ có $I${nm[idx]}^2 = ${dc} < ${R2}$ nên điểm $${nm[idx]}$ nằm trong $(S)$.` };
};
// 5. Phương trình nào là phương trình mặt cầu (NB)
T17[4] = (n, idx) => {
  const I1 = [int(-4, 4), int(-4, 4), int(-4, 4)], r = int(1, 5), d1 = len2(I1) - r * r;
  const I2 = [int(-3, 3), int(-3, 3), int(-3, 3)], k = int(1, 9), dd2 = len2(I2) + k;
  const I3 = [int(-3, 3), int(-3, 3), int(-3, 3)], s = pick([1, -1, 2]), d3 = int(-9, 9);
  const I4 = [int(-3, 3), int(-3, 3), int(-3, 3)], d4 = int(-9, 9), sq4 = pick(['x', 'y', 'z']);
  if (nzc(I1) < 2 || nzc(I2) < 2 || nzc(I3) < 1 || nzc(I4) < 1 || d1 === 0) return null;
  const lab1 = SPG(I1, d1), lab2 = SPG(I2, dd2);
  const lab3 = poly([[1, 'x^2'], [1, 'y^2'], [1, 'z^2'], [2 * s, 'xy'], [-2 * I3[0], 'x'], [-2 * I3[1], 'y'], [-2 * I3[2], 'z'], [d3, '']]) + ' = 0';
  const lab4 = poly([[sq4 === 'x' ? 2 : 1, 'x^2'], [sq4 === 'y' ? 2 : 1, 'y^2'], [sq4 === 'z' ? 2 : 1, 'z^2'], [-2 * I4[0], 'x'], [-2 * I4[1], 'y'], [-2 * I4[2], 'z'], [d4, '']]) + ' = 0';
  const g = (I, d) => ({ t: 'g', A: -2 * I[0], B: -2 * I[1], C: -2 * I[2], d });
  const q = choice([lab1, g(I1, d1)], [[lab2, g(I2, dd2)], [lab3, { t: 'xy' }], [lab4, { t: 'he so' }]], idx, `p=>p.t==='g'&&(p.A*p.A+p.B*p.B+p.C*p.C)/4-p.d>0`);
  return q && { ...q, _mkey: `${I1},${r},${I2},${k}`,
    prompt: R`${OXYZ}phương trình nào sau đây là phương trình của một mặt cầu?`,
    explanation: R`Phương trình $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ là phương trình mặt cầu khi và chỉ khi $a^2 + b^2 + c^2 - d > 0$. Phương trình $${lab1}$ có $a^2 + b^2 + c^2 - d = ${sqs(I1)} - ${pz(d1)} = ${r * r} > 0$ nên là phương trình mặt cầu (tâm $${T3(I1)}$, bán kính $${r}$). Phương trình $${lab2}$ có $a^2 + b^2 + c^2 - d = ${-k} < 0$. Phương trình $${lab3}$ chứa hạng tử $xy$; phương trình $${lab4}$ có hệ số của $${sq4}^2$ khác hệ số của hai bình phương còn lại. Ba phương trình này không phải phương trình mặt cầu.` };
};
// 6. Bán kính mặt cầu đường kính AB (NB, bấm máy được)
T17[5] = (n, idx) => {
  const A = [int(-4, 4), int(-4, 4), int(-4, 4)], B = [int(-4, 4), int(-4, 4), int(-4, 4)], N = d2(A, B), u = sub(B, A);
  if (N < 6 || N > 60 || nzc(u) < 2) return null;
  const q = valQ([sq(N, 4), Math.sqrt(N) / 2], [[rt(N), Math.sqrt(N)], [sq(N, 16), Math.sqrt(N) / 4], [fr(Q(N, 4)), N / 4]], idx, `Math.sqrt(d2(${J(A)},${J(B)}))/2`);
  return q && { ...q, _mkey: `${A},${B}`,
    prompt: R`${OXYZ}cho hai điểm $A${T3(A)}$ và $B${T3(B)}$. Bán kính của mặt cầu đường kính $AB$ bằng`,
    explanation: R`$AB = \sqrt{${sqs(u)}} = ${rt(N)}$. Mặt cầu đường kính $AB$ có bán kính $R = \dfrac{AB}{2} = ${sq(N, 4)}$.` };
};
// 7. Phương trình mặt cầu đường kính AB (TH)
T17[6] = (n, idx) => {
  const A = [int(-4, 4), int(-4, 4), int(-4, 4)], o = [int(-3, 3), int(-3, 3), int(-3, 3)], B = add(A, mul(2, o)), Jm = add(A, o), r2 = len2(o);
  if (nzc(o) < 2 || nzc(Jm) < 2 || J(o) === J(Jm) || J(o) === J(mul(-1, Jm))) return null;
  const q = choice([SPH(Jm, r2), [Jm, r2]], [[SPH(Jm, 4 * r2), [Jm, 4 * r2]], [SPH(o, r2), [o, r2]], [SPH(mul(-1, Jm), r2), [mul(-1, Jm), r2]]], idx,
    `p=>eq(p[0],[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2])&&Math.abs(p[1]-d2(A,B)/4)<1e-9`, `const A=${J(A)},B=${J(B)};`);
  return q && { ...q, _mkey: `${A},${B}`,
    prompt: R`${OXYZ}cho hai điểm $A${T3(A)}$ và $B${T3(B)}$. Phương trình mặt cầu đường kính $AB$ là`,
    explanation: R`Tâm mặt cầu là trung điểm $I${T3(Jm)}$ của $AB$; bán kính $R = \dfrac{AB}{2} = \dfrac{\sqrt{${4 * r2}}}{2}$ nên $R^2 = ${r2}$. Phương trình: $${SPH(Jm, r2)}$.` };
};
// 8. Mặt cầu tâm I có bán kính bằng khoảng cách từ I đến (P) (TH)
T17[7] = (n, idx) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), I = [int(-4, 4), int(-4, 4), int(-4, 4)], k = int(2, 4), s = pick([1, -1]);
  const d = s * k * L - dt(nn, I);
  if (nzc(I) < 2 || L === 1) return null;
  const mI = mul(-1, I), K2 = (k * L) ** 2;
  const q = choice([SPH(I, k * k), [I, k * k]], [[SPH(I, k), [I, k]], [SPH(mI, k * k), [mI, k * k]], [SPH(I, K2), [I, K2]]], idx,
    `p=>eq(p[0],I)&&Math.abs(p[1]-dst(n,dd,I)**2)<1e-9`, `${DIST_JS}const I=${J(I)},n=${J(nn)},dd=${d};`);
  return q && { ...q, _mkey: `${nn},${I},${k},${s}`,
    prompt: R`${OXYZ}cho điểm $I${T3(I)}$ và mặt phẳng $(P): ${PL(nn, d)}$. Mặt cầu tâm $I$ có bán kính bằng khoảng cách từ $I$ đến $(P)$ có phương trình là`,
    explanation: R`Bán kính $R = d\big(I, (P)\big) = \dfrac{|${lin(nn, I)}${tm(d, '')}|}{\sqrt{${len2(nn)}}} = \dfrac{${k * L}}{${L}} = ${k}$. Phương trình mặt cầu: $${SPH(I, k * k)}$.` };
};
// 9. Thực tế: vị trí nào không thuộc vùng phủ sóng của thiết bị phát (TH)
T17[8] = (n, idx) => {
  const A = [int(-3, 3), int(-3, 3), int(0, 3)], r = int(3, 5), r2 = r * r;
  const cand = (ok) => { for (let t = 0; t < 400; t++) { const p = add(A, [int(-5, 5), int(-5, 5), int(-3, 3)]); if (ok(d2(p, A))) return p; } return null; };
  const c = cand((v) => v > r2 && v <= r2 + 8); if (!c) return null; const dc = d2(c, A);
  const ws = [0, 1, 2].map(() => cand((v) => v <= r2 && v >= r2 - 10)); if (ws.some((p) => !p)) return null;
  const o = place([String(c), c], ws.map((p) => [String(p), p]), idx); if (!o) return null;
  const nm = ['M', 'N', 'P', 'Q'], labs = o.map((x, j) => `$${nm[j]}${T3(x[1])}$`);
  return { options: labs, answer: idx, _mkey: `${A},${r},${c}`,
    verify: idxVerify(labs, `(()=>{${SJS}const A=${J(A)};const P=${J(o.map((x) => x[1]))};return P.findIndex(p=>Math.sqrt(d2(p,A))>${r});})()`),
    prompt: R`Trong không gian $Oxyz$ (đơn vị trên mỗi trục là kilômét), một thiết bị phát sóng được đặt tại vị trí $A${T3(A)}$. Vùng phủ sóng của thiết bị là khối cầu tâm $A$ bán kính $${r}$ km (kể cả các điểm trên mặt cầu). Vị trí nào sau đây không thuộc vùng phủ sóng của thiết bị?`,
    explanation: R`Vị trí $M$ thuộc vùng phủ sóng khi $AM \le ${r}$, tức là $AM^2 \le ${r2}$. Ta có ${o.map((x, j) => `$A${nm[j]}^2 = ${d2(x[1], A)}$`).join(', ')}. Chỉ có $A${nm[idx]}^2 = ${dc} > ${r2}$ nên vị trí $${nm[idx]}$ không thuộc vùng phủ sóng.` };
};
// 10. Số giá trị nguyên của m để phương trình là phương trình mặt cầu (VD)
T17[9] = (n, idx) => {
  const s = intNZ(-3, 3), q0 = intNZ(-3, 3), r0 = intNZ(-3, 3), K = int(3, 40), sK = Math.floor(Math.sqrt(K));
  if (sK * sK === K) return null;
  const k = 2 * s * s + q0 * q0 + r0 * r0 - K, cnt = 2 * sK + 1;
  const eqs = R`x^2 + y^2 + z^2 - 2(${poly([[1, 'm'], [s, '']])})x${tm(2 * q0, 'y')}${tm(-2 * r0, 'z')} + 2m^2${tm(k, '')} = 0`;
  const q = numQ(cnt, [cnt - 1, cnt + 1, cnt + 2], idx, `(()=>{let c=0;for(let m=-60;m<=60;m++){const a=m+${s},b=${-q0},cc=${r0},d=2*m*m+${k};if(a*a+b*b+cc*cc-d>0)c++;}return c;})()`);
  return q && { ...q, _mkey: `${s},${q0},${r0},${K}`,
    prompt: R`${OXYZ}có bao nhiêu giá trị nguyên của tham số $m$ để phương trình $${eqs}$ là phương trình của một mặt cầu?`,
    explanation: R`Phương trình có dạng $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ với $a = ${poly([[1, 'm'], [s, '']])}$, $b = ${-q0}$, $c = ${r0}$, $d = 2m^2${tm(k, '')}$. Điều kiện: $a^2 + b^2 + c^2 - d > 0$ ⇔ $(${poly([[1, 'm'], [s, '']])})^2 + ${q0 * q0} + ${r0 * r0} - 2m^2${tm(-k, '')} > 0$ ⇔ $${poly([[-1, 'm^2'], [2 * s, 'm'], [s * s + q0 * q0 + r0 * r0 - k, '']])} > 0$ ⇔ $(${poly([[1, 'm'], [-s, '']])})^2 < ${K}$ ⇔ $-\sqrt{${K}} < ${poly([[1, 'm'], [-s, '']])} < \sqrt{${K}}$. Vì $${sK} < \sqrt{${K}} < ${sK + 1}$ nên $m$ nguyên thỏa mãn là $${s - sK} \le m \le ${s + sK}$: có $${cnt}$ giá trị.` };
};
// 11. Mặt cầu đi qua A, B và có tâm thuộc trục Ox: bán kính (VD)
T17[10] = (n, idx) => {
  const t = intNZ(-4, 4), I = [t, 0, 0], A = [int(-4, 4), int(-4, 4), int(-4, 4)], v = sub(A, I), R2 = len2(v);
  if (R2 < 6 || R2 > 40 || nzc(v) < 2) return null;
  const pm = pick([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]), sg = [pick([1, -1]), pick([1, -1]), pick([1, -1])];
  const B = add(I, pm.map((j, i) => sg[i] * v[j]));
  if (B[0] === A[0] || J(B) === J(A)) return null;
  const OA2 = len2(A), AB2 = d2(A, B);
  const q = valQ([rt(R2), Math.sqrt(R2)], [[rt(OA2), Math.sqrt(OA2)], [sq(AB2, 4), Math.sqrt(AB2) / 2], [String(Math.abs(t)), Math.abs(t)]], idx,
    `(()=>{const A=${J(A)},B=${J(B)};const tt=((B[0]**2+B[1]**2+B[2]**2)-(A[0]**2+A[1]**2+A[2]**2))/(2*(B[0]-A[0]));return Math.sqrt(d2(A,[tt,0,0]));})()`);
  return q && { ...q, _mkey: `${A},${B}`,
    prompt: R`${OXYZ}cho hai điểm $A${T3(A)}$ và $B${T3(B)}$. Mặt cầu $(S)$ đi qua hai điểm $A$, $B$ và có tâm thuộc trục $Ox$. Bán kính của $(S)$ bằng`,
    explanation: R`Tâm $I(t; 0; 0)$. $IA = IB$ ⇔ $${sq2('t', A[0])} + ${A[1] * A[1] + A[2] * A[2]} = ${sq2('t', B[0])} + ${B[1] * B[1] + B[2] * B[2]}$ ⇔ $${2 * (B[0] - A[0])}t = ${len2(B) - OA2}$ ⇔ $t = ${t}$. Vậy $I(${t}; 0; 0)$ và $R = IA = \sqrt{${sqs(v)}} = ${rt(R2)}$.` };
};
// 12. Thực tế: rô-bốt chạy thẳng qua vùng phủ sóng wifi (VD, hình)
function robotFig(F, A, B, I, R2, E1, E2) {
  const Rr = Math.sqrt(R2), K = khung3d([A, B, ...box(I, Rr)], { W: 430, H: 330 });
  const fl = Math.sqrt(R2 - I[2] * I[2]);
  let g = K.head + cau(K, I, Rr) + vong(K, [I[0], I[1], 0], fl, { color: '#5b8fbf' });
  g += K.line(A, E1, { w: 2 }) + K.line(E2, B, { w: 2 }) + K.line(E1, E2, { color: '#c0392b', w: 3 });
  g += K.line(I, [I[0], I[1], 0], { dash: true, color: '#555', w: 1.2 });
  g += K.dot(A) + K.dot(B) + K.dot(I, '#c0392b', 3.5) + K.dot(E1, '#c0392b') + K.dot(E2, '#c0392b');
  const pa = K.P(A), pb = K.P(B), dir = [pb[0] - pa[0], pb[1] - pa[1]], Ld = Math.hypot(...dir), nv = [-dir[1] / Ld, dir[0] / Ld];
  const off = (P, sgn) => { const p = K.P(P); const v = nv[1] > 0 ? [-nv[0], -nv[1]] : nv; return [p[0] + sgn * 0 + v[0] * 16 - 6, p[1] + v[1] * 16 + 6]; };
  const tx = (P, t, sh) => { const o = off(P, 1); return `<text x="${(o[0] + (sh || 0)).toFixed(1)}" y="${o[1].toFixed(1)}" paint-order="stroke" stroke="#fff" stroke-width="4" font-size="16" ${it}>${t}</text>`; };
  g += tx(A, 'A', -dir[0] / Ld * 10) + tx(B, 'B', dir[0] / Ld * 10) + K.text(I, 'I', 8, -6, it);
  F.write(g + K.end);
}
T17[11] = (n, idx, F) => {
  const u = pick([[-3, 4, 0], [-4, 3, 0], [3, -4, 0], [4, -3, 0]]), H = [int(0, 6), int(0, 6), 0], hz = int(2, 4), j = pick([0, 0, 1, -1]);
  const w = [-u[1] * j, u[0] * j, hz], I = add(H, w), s = int(3, 8), R2 = len2(w) + s * s, al = int(2, 3), be = int(2, 3);
  const A = sub(H, mul(al, u)), B = add(H, mul(be, u)), L = 5 * (al + be), ans = 2 * s;
  const E1 = sub(H, mul(s / 5, u)), E2 = add(H, mul(s / 5, u));
  { // trên hình chiếu (u = y − 0,5x, v = −z + 0,4x), A và B phải nằm ngoài elip viền của mặt cầu
    const a = 1.25, b = -0.2, c = 1.16, det = a * c - b * b, pj = (p) => [p[1] - 0.5 * p[0], -p[2] + 0.4 * p[0]], ci = pj(I);
    const out = (p) => { const q = pj(p), x = q[0] - ci[0], y = q[1] - ci[1]; return (c * x * x - 2 * b * x * y + a * y * y) / det > 1.3 * R2; };
    if (!out(A) || !out(B)) return null; }
  const q = valQ([String(ans), ans], [[String(s), s], [String(L - ans), L - ans], [rt(4 * R2), 2 * Math.sqrt(R2)]], idx,
    `(()=>{const A=${J(A)},B=${J(B)},I=${J(I)},R2=${R2};const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],m=[A[0]-I[0],A[1]-I[1],A[2]-I[2]];const a=u[0]*u[0]+u[1]*u[1]+u[2]*u[2],b=2*(m[0]*u[0]+m[1]*u[1]+m[2]*u[2]),c=d2(A,I)-R2;const D=Math.sqrt(b*b-4*a*c);const t1=Math.max(0,(-b-D)/(2*a)),t2=Math.min(1,(-b+D)/(2*a));return (t2-t1)*Math.sqrt(a);})()`, ' m');
  return q && { ...q, image: F.rel, _fig: () => robotFig(F, A, B, I, R2, E1, E2), _mkey: `${u},${H},${hz},${j},${s},${al},${be}`,
    prompt: R`Trong một nhà kho, người ta gắn hệ trục $Oxyz$ (đơn vị trên mỗi trục là mét) sao cho mặt phẳng $(Oxy)$ là mặt sàn. Bộ phát wifi đặt tại điểm $I${T3(I)}$, vùng phủ sóng là khối cầu tâm $I$ bán kính $${rt(R2)}$ m. Một rô-bốt chạy thẳng trên sàn từ vị trí $A${T3(A)}$ đến vị trí $B${T3(B)}$ (hình bên). Quãng đường rô-bốt chạy trong vùng phủ sóng dài bao nhiêu mét?`,
    explanation: R`$\overrightarrow{AB} = ${T3(sub(B, A))} = ${al + be}\vec{u}$ với $\vec{u} = ${T3(u)}$, $|\vec{u}| = 5$. Đường thẳng $AB$: $${PT(A, u)}$; điểm $M$ thuộc đoạn $AB$ ứng với $0 \le t \le ${al + be}$. Khi đó $IM^2 = 25(t - ${al})^2 + ${len2(w)}$. $M$ thuộc vùng phủ sóng ⇔ $IM^2 \le ${R2}$ ⇔ $(t - ${al})^2 \le ${fr(Q(s * s, 25))}$ ⇔ $${fr(Q(5 * al - s, 5))} \le t \le ${fr(Q(5 * al + s, 5))}$ (thỏa mãn $0 \le t \le ${al + be}$). Quãng đường cần tìm: $${fr(Q(2 * s, 5))} \cdot |\vec{u}| = ${fr(Q(2 * s, 5))} \cdot 5 = ${ans}$ (m).` };
};

// 13. Đúng/Sai: đọc thông tin từ phương trình (x − a)² + … = R² (NB)
T17[12] = (n, pat) => {
  const I = [int(-4, 4), int(-4, 4), int(-4, 4)], o = [int(-3, 3), int(-3, 3), int(-3, 3)], R2 = len2(o), M = add(I, o);
  if (nzc(I) < 2 || R2 < 5 || R2 > 20 || len2(I) === R2) return null;
  const e = [0, 0, 0]; e[int(0, 2)] = pick([1, -1]); const Mb = add(M, e); if (d2(Mb, I) === R2) return null;
  const out = len2(I) > R2, word = pat[3] === out ? 'nằm ngoài' : 'nằm trong';
  const Ic = pat[0] ? I : mul(-1, I), rl = pat[1] ? rt(R2) : String(R2), Mm = pat[2] ? M : Mb;
  if (!pat[1] && rt(R2) === String(R2)) return null;
  return { answer: pat, _mkey: `${I},${o}`,
    options: [R`a) Tâm của $(S)$ là điểm $${T3(Ic)}$.`, R`b) Bán kính của $(S)$ bằng $${rl}$.`, R`c) Điểm $M${T3(Mm)}$ thuộc mặt cầu $(S)$.`, R`d) Gốc tọa độ $O$ ${word} mặt cầu $(S)$.`],
    verify: `(()=>{${SJS}const I=${J(I)},R2=${R2};return [eq(${J(Ic)},I), Math.abs(${rl.includes('sqrt') ? Math.sqrt(R2) : Number(rl)}-Math.sqrt(R2))<1e-9, d2(${J(Mm)},I)===R2, (d2([0,0,0],I)>R2)===${word === 'nằm ngoài'}];})()`,
    prompt: R`${OXYZ}cho mặt cầu $(S): ${SPH(I, R2)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. Tâm của $(S)$ là $I${T3(I)}$. b) ${TF(pat[1])}. $R^2 = ${R2}$ nên $R = ${rt(R2)}$. c) ${TF(pat[2])}. $IM^2 = ${d2(Mm, I)}$${pat[2] ? ` = R^2` : R` \ne ${R2}`}. d) ${TF(pat[3])}. $OI^2 = ${len2(I)} ${out ? '>' : '<'} ${R2}$ nên $O$ ${out ? 'nằm ngoài' : 'nằm trong'} $(S)$.` };
};
// 14. Đúng/Sai: mặt cầu cho ở dạng khai triển (TH)
T17[13] = (n, pat) => {
  const I = [int(-4, 4), int(-4, 4), intNZ(-5, 5)], r = int(2, 5), S = len2(I), d = S - r * r;
  if (nzc(I) < 2 || d === 0 || Math.abs(I[2]) === r) return null;
  const W = S + d, rWrong = W > 0 && W !== r * r ? rt(W) : String(r + 1), rWv = W > 0 && W !== r * r ? Math.sqrt(W) : r + 1;
  const A = add(I, [int(-3, 3), int(-3, 3), int(-3, 3)]), dA = d2(A, I);
  if (dA === r * r || dA === 0 || (dA < r * r) !== pat[2] || Math.abs(dA - r * r) > 9) return null;
  const big = Math.abs(I[2]) > r, word = pat[3] === big ? 'lớn hơn' : 'nhỏ hơn';
  const Ic = pat[0] ? I : mul(-1, I);
  return { answer: pat, _mkey: `${I},${r},${A}`,
    options: [R`a) Tâm của $(S)$ là điểm $I${T3(Ic)}$.`, R`b) Bán kính của $(S)$ bằng $${pat[1] ? r : rWrong}$.`, R`c) Điểm $A${T3(A)}$ nằm trong mặt cầu $(S)$.`, R`d) Khoảng cách từ tâm của $(S)$ đến mặt phẳng $(Oxy)$ ${word} bán kính của $(S)$.`],
    verify: `(()=>{${SJS}${geJS(I, d)}const R=Math.sqrt(rr);return [eq(${J(Ic)},ctr), Math.abs(${pat[1] ? r : rWv}-R)<1e-9, d2(${J(A)},ctr)<rr, (Math.abs(ctr[2])>R)===${word === 'lớn hơn'}];})()`,
    prompt: R`${OXYZ}cho mặt cầu $(S): ${SPG(I, d)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`$(S)$ có $a = ${I[0]}$, $b = ${I[1]}$, $c = ${I[2]}$, $d = ${d}$. a) ${TF(pat[0])}. Tâm $I${T3(I)}$. b) ${TF(pat[1])}. $R = \sqrt{${sqs(I)} - ${pz(d)}} = ${r}$. c) ${TF(pat[2])}. $IA^2 = ${dA} ${dA < r * r ? '<' : '>'} ${r * r} = R^2$ nên $A$ ${dA < r * r ? 'nằm trong' : 'nằm ngoài'} $(S)$. d) ${TF(pat[3])}. Khoảng cách từ $I$ đến $(Oxy)$ bằng $|${I[2]}| = ${Math.abs(I[2])}$, ${big ? 'lớn hơn' : 'nhỏ hơn'} $R = ${r}$.` };
};
// 15. Đúng/Sai thực tế: định vị GPS (VD)
const QUAD = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 10, 11, 15]];
T17[14] = (n, pat) => {
  const qd = pick(QUAD), L = qd[3], pm = pick([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
  const p = [qd[pm[0]] * pick([1, -1]), qd[pm[1]] * pick([1, -1]), qd[pm[2]]], a = int(2, 4), b = int(2, 4);
  const PA = Q(L * (1 + a * a) - 2 * a * p[0], L), PB = Q(L * (1 + b * b) - 2 * b * p[1], L);
  const al = r1(Math.asin(p[2] / L) * DEG), alW = r1(Math.acos(p[2] / L) * DEG);
  if (!ok1(Math.asin(p[2] / L) * DEG) || Math.abs(al - alW) < 1) return null;
  const xS = pat[0] ? Q(p[0], L) : Q(-p[0], L), yS = pat[1] ? Q(p[1], L) : Q(2 * p[1], L), zS = pat[2] ? Q(p[2], L) : Q(-p[2], L), aS = pat[3] ? al : alW;
  const v = (f) => f[0] / f[1];
  return { answer: pat, _mkey: `${p},${a},${b}`,
    options: [R`a) Hoành độ của điểm $P$ bằng $${fr(xS)}$.`, R`b) Tung độ của điểm $P$ bằng $${fr(yS)}$.`, R`c) Cao độ của điểm $P$ bằng $${fr(zS)}$.`, R`d) Vĩ độ của vị trí $P$ xấp xỉ $${dn(aS)}^\circ N$ (làm tròn đến hàng phần mười).`],
    verify: `(()=>{const PA2=${v(PA)},PB2=${v(PB)};const x=(1+${a * a}-PA2)/${2 * a},y=(1+${b * b}-PB2)/${2 * b},z=Math.sqrt(1-x*x-y*y);const al=Math.round(Math.asin(z)*1800/Math.PI)/10;return [Math.abs(x-(${v(xS)}))<1e-9, Math.abs(y-(${v(yS)}))<1e-9, Math.abs(z-(${v(zS)}))<1e-9, Math.abs(al-${aS})<1e-9];})()`,
    prompt: R`Trong không gian $Oxyz$, xét Trái Đất có tâm $O$, bề mặt Trái Đất có phương trình $x^2 + y^2 + z^2 = 1$ (1 đơn vị dài ứng với $6\,371$ km), tia $Oz$ chứa cực Bắc. Vị trí có vĩ độ $\alpha^\circ N$ có cao độ bằng $\sin\alpha^\circ$. Tại một thời điểm, một thiết bị GPS ở vị trí $P(x; y; z)$ trên mặt đất thuộc bán cầu Bắc xác định được khoảng cách từ nó tới hai vệ tinh $A(${a}; 0; 0)$, $B(0; ${b}; 0)$ lần lượt là $PA = ${sq(PA[0], PA[1])}$, $PB = ${sq(PB[0], PB[1])}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`$P$ thuộc mặt đất: $x^2 + y^2 + z^2 = 1$ (1). $PA^2 = ${fr(PA)}$: $(x - ${a})^2 + y^2 + z^2 = ${fr(PA)}$ (2). Trừ vế (2) cho (1): $-${2 * a}x + ${a * a} = ${fr(PA)} - 1$ nên $x = ${fr(Q(p[0], L))}$. Tương tự từ $PB^2 = ${fr(PB)}$: $-${2 * b}y + ${b * b} = ${fr(PB)} - 1$ nên $y = ${fr(Q(p[1], L))}$. Thay vào (1): $z^2 = ${fr(Q(p[2] * p[2], L * L))}$, $P$ thuộc bán cầu Bắc nên $z = ${fr(Q(p[2], L))}$. a) ${TF(pat[0])}. b) ${TF(pat[1])}. c) ${TF(pat[2])}. d) ${TF(pat[3])}. $\sin\alpha^\circ = ${fr(Q(p[2], L))}$ nên $\alpha \approx ${dn(al)}$, vĩ độ của $P$ xấp xỉ $${dn(al)}^\circ N$.` };
};
// 16. Đúng/Sai: mặt cầu đường kính AB (TH)
T17[15] = (n, pat) => {
  const Jm = [int(-3, 3), int(-3, 3), int(-3, 3)], o = [int(-3, 3), int(-3, 3), int(-3, 3)], r2 = len2(o), A = sub(Jm, o), B = add(Jm, o);
  if (nzc(o) < 2 || nzc(Jm) < 2 || r2 > 20 || J(o) === J(Jm)) return null;
  const pm = pick([[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]]), sg = [pick([1, -1]), pick([1, -1]), pick([1, -1])];
  const o2 = pm.map((j, i) => sg[i] * o[j]); if (J(o2) === J(o) || J(o2) === J(mul(-1, o))) return null;
  const C = add(Jm, o2), e = [0, 0, 0]; e[int(0, 2)] = pick([1, -1]); const Cb = add(C, e); if (d2(Cb, Jm) === r2) return null;
  const Cc = pat[2] ? C : Cb, dT = len2(Jm) - r2, dW = len2(Jm) + r2;
  return { answer: pat, _mkey: `${Jm},${o}`,
    options: [R`a) Tâm của $(S)$ là điểm $${T3(pat[0] ? Jm : o)}$.`, R`b) Bán kính của $(S)$ bằng $${pat[1] ? rt(r2) : rt(4 * r2)}$.`, R`c) Điểm $C${T3(Cc)}$ thuộc mặt cầu $(S)$.`, R`d) Phương trình của $(S)$ có dạng $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ với $d = ${pat[3] ? dT : dW}$.`],
    verify: `(()=>{${SJS}const A=${J(A)},B=${J(B)};const M=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],rr=d2(A,B)/4;return [eq(${J(pat[0] ? Jm : o)},M), Math.abs(${pat[1] ? Math.sqrt(r2) : 2 * Math.sqrt(r2)}-Math.sqrt(rr))<1e-9, Math.abs(d2(${J(Cc)},M)-rr)<1e-9, ${pat[3] ? dT : dW}===M[0]**2+M[1]**2+M[2]**2-rr];})()`,
    prompt: R`${OXYZ}cho hai điểm $A${T3(A)}$, $B${T3(B)}$. Gọi $(S)$ là mặt cầu đường kính $AB$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. Tâm của $(S)$ là trung điểm $I${T3(Jm)}$ của $AB$. b) ${TF(pat[1])}. $AB = ${rt(4 * r2)}$ nên $R = \dfrac{AB}{2} = ${rt(r2)}$. c) ${TF(pat[2])}. $IC^2 = ${d2(Cc, Jm)}$${pat[2] ? ` = R^2` : R` \ne ${r2} = R^2`}. d) ${TF(pat[3])}. $(S): ${SPH(Jm, r2)}$ ⇔ $${SPG(Jm, dT)}$, nên $d = ${dT}$.` };
};

// 17. Trả lời ngắn: tâm và bán kính từ dạng khai triển (NB)
T17[16] = (n) => {
  const I = [int(-5, 5), int(-5, 5), int(-5, 5)], r = int(2, 7), d = len2(I) - r * r, ans = I[0] + I[1] + I[2] + r;
  if (nzc(I) < 2 || d === 0) return null;
  return { answer: [String(ans)], _mkey: `${I},${r}`,
    verify: `(()=>{${geJS(I, d)}return ctr[0]+ctr[1]+ctr[2]+Math.sqrt(rr);})()`,
    prompt: R`${OXYZ}cho mặt cầu $(S): ${SPG(I, d)}$ có tâm $I(a; b; c)$ và bán kính $R$. Tính $a + b + c + R$.`,
    explanation: R`$a = ${I[0]}$, $b = ${I[1]}$, $c = ${I[2]}$, $R = \sqrt{${sqs(I)} - ${pz(d)}} = ${r}$. Vậy $a + b + c + R = ${ans}$.` };
};
// 18. Trả lời ngắn: mặt cầu tâm I đi qua A (NB)
T17[17] = (n) => {
  const I = [int(-4, 4), int(-4, 4), int(-4, 4)], A = [int(-4, 4), int(-4, 4), int(-4, 4)], k = d2(A, I);
  if (nzc(I) < 2 || nzc(sub(A, I)) < 2 || k > 60) return null;
  return { answer: [String(k)], _mkey: `${I},${A}`,
    verify: `(()=>{const I=${J(I)},A=${J(A)};return Math.hypot(A[0]-I[0],A[1]-I[1],A[2]-I[2])**2;})()`,
    prompt: R`${OXYZ}mặt cầu $(S)$ có tâm $I${T3(I)}$ và đi qua điểm $A${T3(A)}$ có phương trình $${I.map((a, i) => sq2(XYZ[i], a)).join(' + ')} = k$. Tìm $k$.`,
    explanation: R`Bán kính $R = IA$, nên $k = R^2 = IA^2 = ${sqs(sub(A, I))} = ${k}$.` };
};
// 19. Trả lời ngắn: bán kính bằng khoảng cách từ I đến (P), dạng khai triển (TH)
T17[18] = (n) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), I = [int(-4, 4), int(-4, 4), int(-4, 4)], k = int(1, 5), s = pick([1, -1]);
  const d = s * k * L - dt(nn, I), m = len2(I) - k * k;
  if (nzc(I) < 2 || L === 1 || m === 0) return null;
  return { answer: [String(m)], _mkey: `${nn},${I},${k},${s}`,
    verify: `(()=>{${DIST_JS}const I=${J(I)};const R=dst(${J(nn)},${d},I);return Math.round((I[0]**2+I[1]**2+I[2]**2-R*R)*1e6)/1e6;})()`,
    prompt: R`${OXYZ}cho điểm $I${T3(I)}$ và mặt phẳng $(P): ${PL(nn, d)}$. Mặt cầu $(S)$ tâm $I$ có bán kính bằng khoảng cách từ $I$ đến $(P)$ có phương trình $x^2 + y^2 + z^2${tm(-2 * I[0], 'x')}${tm(-2 * I[1], 'y')}${tm(-2 * I[2], 'z')} + m = 0$. Tìm $m$.`,
    explanation: R`$R = d\big(I, (P)\big) = \dfrac{|${dt(nn, I) + d}|}{\sqrt{${len2(nn)}}} = ${k}$. $(S): ${SPH(I, k * k)}$ ⇔ $${SPG(I, m)}$. Vậy $m = ${sqs(I)} - ${k * k} = ${m}$.` };
};
// 20. Trả lời ngắn: mặt cầu đi qua O, A, B, C (TH, hình)
function oabcFig(F, a, b, c) {
  const I = [a / 2, b / 2, c / 2], Rr = Math.sqrt(a * a + b * b + c * c) / 2;
  const K = khung3d([[0, 0, 0], [a + 1, 0, 0], [0, b + 1, 0], [0, 0, c + 1], ...box(I, Rr)], { W: 420, H: 360 });
  const O = [0, 0, 0], A = [a, 0, 0], B = [0, b, 0], C = [0, 0, c];
  let g = K.head + cau(K, I, Rr, { op: 0.35 });
  g += K.line(O, [a + Rr * 0.6, 0, 0], { arrow: true, w: 1.1 }) + K.line(O, [0, b + Rr * 0.5, 0], { arrow: true, w: 1.1 }) + K.line(O, [0, 0, c + Rr * 0.5], { arrow: true, w: 1.1 });
  g += K.line(A, B) + K.line(B, C) + K.line(C, A) + K.line(O, I, { dash: true, color: '#c0392b', w: 1.2 });
  g += [O, A, B, C].map((P) => K.dot(P)).join('') + K.dot(I, '#c0392b', 3.5);
  g += K.text(O, 'O', -18, 4, it) + K.text(A, 'A', -20, 4, it) + K.text(B, 'B', 4, 20, it) + K.text(C, 'C', 8, -4, it) + K.text(I, 'I', 8, -6, it);
  g += K.text([a + Rr * 0.6, 0, 0], 'x', -14, 6, it) + K.text([0, b + Rr * 0.5, 0], 'y', 2, 18, it) + K.text([0, 0, c + Rr * 0.5], 'z', 8, 4, it);
  F.write(g + K.end);
}
T17[19] = (n, _k, F) => {
  const a = int(2, 8), b = int(2, 8), c = int(2, 8), S = a * a + b * b + c * c, Rv = Math.sqrt(S) / 2, ans = r1(Rv);
  if (!ok1(Rv) || Math.max(a, b, c) > 3 * Math.min(a, b, c) || Math.abs(b - a / 2) < 0.3 * Math.max(a, b)) return null;
  const ex = Math.abs(Rv - ans) < 1e-9;
  return { answer: ansN(ans), image: F.rel, _fig: () => oabcFig(F, a, b, c), _mkey: `${a},${b},${c}`,
    verify: `(()=>{const P=[[0,0,0],[${a},0,0],[0,${b},0],[0,0,${c}]];const I=[${a}/2,${b}/2,${c}/2];const R=Math.hypot(I[0],I[1],I[2]);if(P.some(p=>Math.abs(Math.hypot(p[0]-I[0],p[1]-I[1],p[2]-I[2])-R)>1e-9))return NaN;return Math.round(R*10)/10;})()`,
    prompt: R`${OXYZ}cho ba điểm $A(${a}; 0; 0)$, $B(0; ${b}; 0)$, $C(0; 0; ${c})$ (hình bên). Tính bán kính của mặt cầu đi qua bốn điểm $O$, $A$, $B$, $C$${ex ? '' : ' (làm tròn kết quả đến hàng phần mười)'}.`,
    explanation: R`Gọi $(S): x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ (ở đây $a, b, c$ là tọa độ tâm). $O \in (S)$ nên $d = 0$. $A \in (S)$: $${a * a} - ${2 * a}a = 0$ nên tâm có hoành độ $${dn(a / 2)}$; tương tự tung độ $${dn(b / 2)}$, cao độ $${dn(c / 2)}$. Tâm $I(${dn(a / 2)}; ${dn(b / 2)}; ${dn(c / 2)})$, $R = OI = \dfrac{\sqrt{${a * a} + ${b * b} + ${c * c}}}{2} = ${sq(S, 4)}${ex ? '' : R` \approx ${dn(ans)}`}$.` };
};
// 21. Trả lời ngắn thực tế: khoảng cách trên mặt đất giữa hai vị trí (VD)
const geo = (al, be, E) => { const r = Math.PI / 180; return [Math.cos(al * r) * Math.cos(be * r), (E ? 1 : -1) * Math.cos(al * r) * Math.sin(be * r), Math.sin(al * r)]; };
// hình: Trái Đất, xích đạo, hai vị trí P, Q và cung nhỏ PQ; phần khuất vẽ nét đứt
function traiDatFig(F, P, Qv) {
  const K = khung3d([...box([0, 0, 0], 1), [1.5, 0, 0], [0, 1.5, 0], [0, 0, 1.45]], { W: 400, H: 370 });
  const vis = (p) => p[0] + 0.5 * p[1] + 0.4 * p[2] > 0;
  const path = (pts, color, w) => { let g = '', cur = [], cv = null; const flush = () => { if (cur.length > 1) g += `<polyline points="${cur.map((p) => K.P(p).map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${cv ? w : w * 0.8}"${cv ? '' : ' stroke-dasharray="5 4"'}/>`; };
    for (const p of pts) { const v = vis(p); if (cv !== null && v !== cv) { cur.push(p); flush(); cur = [p]; } else cur.push(p); cv = v; } flush(); return g; };
  const ring = (fn) => Array.from({ length: 121 }, (_, i) => fn((i / 120) * 2 * Math.PI));
  let g = K.head + cau(K, [0, 0, 0], 1, { op: 0.45 });
  g += path(ring((t) => [Math.cos(t), Math.sin(t), 0]), '#2c6fa8', 1.3) + path(ring((t) => [Math.cos(t), 0, Math.sin(t)]), '#7a9cc0', 1.1);
  const ang = Math.acos(Math.max(-1, Math.min(1, dt(P, Qv)))), sl = (t) => P.map((x, i) => (Math.sin((1 - t) * ang) * x + Math.sin(t * ang) * Qv[i]) / Math.sin(ang));
  g += path(Array.from({ length: 61 }, (_, i) => sl(i / 60)), '#c0392b', 2.6);
  g += K.line([0, 0, 0], P, { dash: true, color: '#555', w: 1.1 }) + K.line([0, 0, 0], Qv, { dash: true, color: '#555', w: 1.1 });
  g += K.line([1, 0, 0], [1.5, 0, 0], { arrow: true, w: 1.1 }) + K.line([0, 1, 0], [0, 1.5, 0], { arrow: true, w: 1.1 }) + K.line([0, 0, 1], [0, 0, 1.45], { arrow: true, w: 1.1 });
  g += K.line([0, 0, 0], [1, 0, 0], { dash: true, w: 0.9 }) + K.line([0, 0, 0], [0, 1, 0], { dash: true, w: 0.9 }) + K.line([0, 0, 0], [0, 0, 1], { dash: true, w: 0.9 });
  g += K.dot([0, 0, 0]) + K.dot(P, '#c0392b', 3.5) + K.dot(Qv, '#c0392b', 3.5);
  const lab = (p, t) => { const c = K.P([0, 0, 0]), q = K.P(p), d = [q[0] - c[0], q[1] - c[1]], L = Math.hypot(...d) || 1; return K.text(p, t, (14 * d[0]) / L - 6, (14 * d[1]) / L + 6, it); };
  g += lab(P, 'P') + lab(Qv, 'Q') + K.text([0, 0, 0], 'O', -18, 16, it);
  g += K.text([1.5, 0, 0], 'x', -14, 6, it) + K.text([0, 1.5, 0], 'y', 2, 18, it) + K.text([0, 0, 1.45], 'z', 8, 4, it);
  F.write(g + K.end);
}
T17[20] = (n, _k, F) => {
  const a1 = 5 * int(1, 15), b1 = 5 * int(1, 34), E1 = pick([true, false]), a2 = 5 * int(1, 15), b2 = 5 * int(1, 34), E2 = pick([true, true, false]);
  const P = geo(a1, b1, E1), Qv = geo(a2, b2, E2), cs = dt(P, Qv), th = Math.acos(cs) * DEG, D = (th / 180) * Math.PI * 6371, ans = Math.round(D);
  const f = D - Math.floor(D); if (D < 1000 || D > 9999 || Math.abs(f - 0.5) < 0.2 || Math.abs(cs) < 0.05) return null;
  const pos = (al, be, E) => R`$${al}^\circ N$, $${be}^\circ ${E ? 'E' : 'W'}$`;
  const co = (al, be, E) => R`\left(\cos ${al}^\circ\cos ${be}^\circ; ${E ? '' : '-'}\cos ${al}^\circ\sin ${be}^\circ; \sin ${al}^\circ\right)`;
  if (Math.hypot(...sub(P, Qv)) < 0.35) return null;
  return { answer: [String(ans)], image: F.rel, _fig: () => traiDatFig(F, P, Qv), _mkey: `${a1},${b1},${E1},${a2},${b2},${E2}`,
    verify: `(()=>{const r=Math.PI/180;const g=(a,b,s)=>[Math.cos(a*r)*Math.cos(b*r),s*Math.cos(a*r)*Math.sin(b*r),Math.sin(a*r)];const P=g(${a1},${b1},${E1 ? 1 : -1}),Q=g(${a2},${b2},${E2 ? 1 : -1});const c=P[0]*Q[0]+P[1]*Q[1]+P[2]*Q[2];return Math.round(Math.acos(c)*6371);})()`,
    prompt: R`Trong không gian $Oxyz$, xét Trái Đất có tâm $O$, bề mặt Trái Đất có phương trình $x^2 + y^2 + z^2 = 1$ (1 đơn vị dài ứng với $6\,371$ km). Vị trí có vĩ độ $\alpha^\circ N$, kinh độ $\beta^\circ E$ có tọa độ $(\cos\alpha^\circ\cos\beta^\circ; \cos\alpha^\circ\sin\beta^\circ; \sin\alpha^\circ)$; vị trí có vĩ độ $\alpha^\circ N$, kinh độ $\beta^\circ W$ có tọa độ $(\cos\alpha^\circ\cos\beta^\circ; -\cos\alpha^\circ\sin\beta^\circ; \sin\alpha^\circ)$. Khoảng cách trên mặt đất giữa hai vị trí $P$, $Q$ là độ dài cung nhỏ $PQ$ của đường tròn tâm $O$ đi qua $P$, $Q$. Tính khoảng cách trên mặt đất (đơn vị: km) từ vị trí $P$: ${pos(a1, b1, E1)} đến vị trí $Q$: ${pos(a2, b2, E2)} (hình bên; làm tròn kết quả đến hàng đơn vị).`,
    explanation: R`$\overrightarrow{OP} = ${co(a1, b1, E1)}$, $\overrightarrow{OQ} = ${co(a2, b2, E2)}$. Vì $|\overrightarrow{OP}| = |\overrightarrow{OQ}| = 1$ nên $\cos\widehat{POQ} = \overrightarrow{OP}\cdot\overrightarrow{OQ} \approx ${dn(Math.round(cs * 1e4) / 1e4)}$, suy ra $\widehat{POQ} \approx ${dn(Math.round(th * 1e4) / 1e4)}^\circ$. Cung nhỏ $PQ$ dài $\dfrac{\widehat{POQ}}{360^\circ}\cdot 2\pi \approx ${dn(Math.round((th / 180) * Math.PI * 1e4) / 1e4)}$ (đơn vị), ứng với khoảng $${dn(Math.round((th / 180) * Math.PI * 1e4) / 1e4)} \cdot 6\,371 \approx ${ans}$ km.` };
};
// 22. Trả lời ngắn thực tế: đường chân trời (VD, hình)
function chanTroiFig(F, OB) {
  const W = 360, H = 360, pad = 34, sc = (H - 2 * pad) / (OB + 1.15), cx = W / 2, cy = pad + OB * sc;
  const P = (x, y) => [cx + x * sc, cy - y * sc], f = (v) => v.toFixed(1);
  const ph = Math.acos(1 / OB), A1 = [-Math.sin(ph), Math.cos(ph)], A2 = [Math.sin(ph), Math.cos(ph)];
  const [o, b, a1, a2] = [P(0, 0), P(0, OB), P(...A1), P(...A2)];
  let g = HEAD(W, H) + `<circle cx="${f(o[0])}" cy="${f(o[1])}" r="${f(sc)}" fill="#d6e8f7" stroke="#2c6fa8" stroke-width="1.6"/>`;
  const ex = Math.sin(ph) * sc, ey = 0.22 * ex, c0 = P(0, Math.cos(ph));
  g += `<path d="M ${f(c0[0] - ex)} ${f(c0[1])} A ${f(ex)} ${f(ey)} 0 0 0 ${f(c0[0] + ex)} ${f(c0[1])}" fill="none" stroke="#c0392b" stroke-width="2"/>`;
  g += `<path d="M ${f(c0[0] - ex)} ${f(c0[1])} A ${f(ex)} ${f(ey)} 0 0 1 ${f(c0[0] + ex)} ${f(c0[1])}" fill="none" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  g += `<line x1="${f(b[0])}" y1="${f(b[1])}" x2="${f(a1[0])}" y2="${f(a1[1])}" stroke="#000" stroke-width="1.6"/><line x1="${f(b[0])}" y1="${f(b[1])}" x2="${f(a2[0])}" y2="${f(a2[1])}" stroke="#000" stroke-width="1.6"/>`;
  g += `<line x1="${f(o[0])}" y1="${f(o[1])}" x2="${f(a1[0])}" y2="${f(a1[1])}" stroke="#555" stroke-width="1.3" stroke-dasharray="6 4"/><line x1="${f(o[0])}" y1="${f(o[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="#555" stroke-width="1.3" stroke-dasharray="6 4"/>`;
  // dấu góc vuông tại A
  const ua = [(o[0] - a1[0]) / sc, (o[1] - a1[1]) / sc], lb = Math.hypot(b[0] - a1[0], b[1] - a1[1]), ub = [(b[0] - a1[0]) / lb, (b[1] - a1[1]) / lb], m = 11;
  g += `<path d="M ${f(a1[0] + ua[0] * m)} ${f(a1[1] + ua[1] * m)} L ${f(a1[0] + (ua[0] + ub[0]) * m)} ${f(a1[1] + (ua[1] + ub[1]) * m)} L ${f(a1[0] + ub[0] * m)} ${f(a1[1] + ub[1] * m)}" fill="none" stroke="#000" stroke-width="1.1"/>`;
  g += [o, b, a1].map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="#000"/>`).join('');
  const tx = (p, t, dx, dy) => `<text x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" paint-order="stroke" stroke="#fff" stroke-width="4" font-size="17" ${it}>${t}</text>`;
  g += tx(o, 'O', 6, 18) + tx(b, 'B', 8, 4) + tx(a1, 'A', -20, 4);
  F.write(g + '</svg>\n');
}
T17[21] = (n, _k, F) => {
  const B = [int(-4, 4), int(-4, 4), int(-4, 4)], N = len2(B), v = Math.sqrt(N - 1), ans = r1(v);
  if (N < 3 || N > 40 || nzc(B) < 2 || !ok1(v)) return null;
  const ex = Math.abs(v - ans) < 1e-9;
  return { answer: ansN(ans), image: F.rel, _fig: () => chanTroiFig(F, Math.sqrt(N)), _mkey: `${N}`,
    verify: `(()=>{const B=${J(B)};const OB=Math.hypot(B[0],B[1],B[2]);const ph=Math.acos(1/OB);const A=[Math.sin(ph),0,Math.cos(ph)];const d=Math.hypot(A[0],A[1],A[2]-OB);return Math.round(d*10)/10;})()`,
    prompt: R`Đứng ở một vị trí $B$ nhìn ra xa, ta thấy đường chân trời: đó là tập hợp những điểm $A$ trên bề mặt Trái Đất sao cho $\widehat{BAO} = 90^\circ$, với $O$ là tâm Trái Đất (hình bên). Trong không gian $Oxyz$, giả sử bề mặt Trái Đất có phương trình $x^2 + y^2 + z^2 = 1$ và người quan sát ở vị trí $B${T3(B)}$. Gọi $A$ là một vị trí bất kì trên đường chân trời đối với người quan sát ở $B$. Tính khoảng cách $AB$${ex ? '' : ' (làm tròn kết quả đến hàng phần mười)'}.`,
    explanation: R`Mặt cầu có tâm $O$, bán kính $1$ nên $OA = 1$; $OB = \sqrt{${sqs(B)}} = ${rt(N)}$. Tam giác $OAB$ vuông tại $A$ nên $AB = \sqrt{OB^2 - OA^2} = \sqrt{${N} - 1} = ${rt(N - 1)}${ex ? '' : R` \approx ${dn(ans)}`}$.` };
};

export const META17 = [
  ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', false, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', true, false],
];
export { T17, SPH, SPG, cau, vong, box };

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META17, T: T17, hinhDir: resolve(here, '..', 'hinh', 'bai-17'), hinhRel: '../hinh/bai-17',
    head: { grade: 12, chapter: 'Chương V. Phương pháp tọa độ trong không gian', topic: 'Bài 17. Phương trình mặt cầu', level: 'kha' },
    slugBase: 'toan12-bai17-phuong-trinh-mat-cau', titleBase: 'Bài 17. Phương trình mặt cầu',
    desc: 'Đề bài tập về nhà Bài 17 (Phương trình mặt cầu), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261218) });
}
