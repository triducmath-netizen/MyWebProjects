#!/usr/bin/env node
// Sinh 20 đề cho Toán 12 · Bài 16. Công thức tính góc trong không gian (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-12/theo-bai/sinh-de/bai-16.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-12/theo-bai/hinh/bai-16/. Khuôn xuất ra (T16) để đề ôn tập chương V dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R, pick, int, intNZ, TF, dn, dot, comma, Q, fr, gcd, poly, place, numQ, idxVerify, build } from './chung-12.mjs';
import { sub, add, mul, cr, dt, nz, isPar, red, len2, T3, PL, khung3d } from './khong-gian.mjs';
import { PT, CT } from './bai-15.mjs';

const OXYZ = R`Trong không gian $Oxyz$, `;
const g3 = (v) => gcd(gcd(Math.abs(v[0]), Math.abs(v[1])), Math.abs(v[2]));
const vr = (m = 3) => [int(-m, m), int(-m, m), int(-m, m)];
const vnz = (m = 3) => [intNZ(-m, m), intNZ(-m, m), intNZ(-m, m)];
const nzc = (v) => v.filter((x) => x !== 0).length;
const DEG = 180 / Math.PI;
const nr = (v) => Math.sqrt(len2(v));
const csA = (u, v) => Math.min(1, Math.abs(dt(u, v)) / (nr(u) * nr(v)));
const gLL = (u, v) => Math.acos(csA(u, v)) * DEG; // góc giữa hai đường thẳng / hai mặt phẳng (qua hai vectơ)
const gLP = (u, v) => Math.asin(csA(u, v)) * DEG; // góc giữa đường thẳng và mặt phẳng
const r1 = (x) => Math.round(x * 10) / 10;
const ok1 = (x) => { const f = x * 10 - Math.floor(x * 10); return Math.abs(f - 0.5) > 0.06; }; // xa ngưỡng làm tròn
const DG = (x) => `${dn(x)}^\\circ`;
const AX = ['Ox', 'Oy', 'Oz'], E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], CPL = ['(Oyz)', '(Oxz)', '(Oxy)'];
const pz = (x) => (x < 0 ? `(${x})` : `${x}`);
const prod = (u, v) => u.map((x, i) => `${pz(x)}\\cdot ${pz(v[i])}`).join(' + ');
// √(A/B) rút gọn (A ≥ 0, B > 0 nguyên)
function sq(A, B) {
  if (A === 0) return '0';
  const g0 = gcd(A, B); A /= g0; B /= g0;
  let N = A * B, f = 1; for (let k = 2; k * k <= N; k++) while (N % (k * k) === 0) { N /= k * k; f *= k; }
  const g = gcd(f, B), a = f / g, b = B / g;
  const num = N === 1 ? `${a}` : `${a === 1 ? '' : a}\\sqrt{${N}}`;
  return b === 1 ? num : R`\dfrac{${num}}{${b}}`;
}
// √N rút gọn
const rt = (N) => { let f = 1, g = N; for (let k = 2; k * k <= g; k++) while (g % (k * k) === 0) { g /= k * k; f *= k; } return g === 1 ? `${f}` : `${f === 1 ? '' : f}\\sqrt{${g}}`; };
const sR = (S) => (Number.isInteger(Math.sqrt(S)) ? String(Math.sqrt(S)) : `\\sqrt{${S}}`);
// |cos(u, v)| viết đủ theo công thức
const cosTxt = (u, v) => { const d = dt(u, v); return R`\dfrac{\left|${prod(u, v)}\right|}{${sR(len2(u))}\cdot ${sR(len2(v))}} = ${sq(d * d, len2(u) * len2(v))}`; };
const ansN = (x) => (Number.isInteger(x) ? [String(x)] : [dot(x), comma(x)]);
const J = (v) => JSON.stringify(v);
// JS dùng trong verify
const VJS = 'const cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const dt=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];const nr=v=>Math.hypot(v[0],v[1],v[2]);const sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];const cs=(u,v)=>Math.min(1,Math.abs(dt(u,v))/(nr(u)*nr(v)));const gLL=(u,v)=>Math.acos(cs(u,v))*180/Math.PI;const gLP=(u,v)=>Math.asin(cs(u,v))*180/Math.PI;const r1=x=>Math.round(x*10)/10;';
// trắc nghiệm có phương án là giá trị số (nhãn tùy ý)
function valQ(c, ws, idx, tJS, gap = 1e-6) {
  const all = [c, ...ws];
  if (all.some((x) => !Number.isFinite(x[1]))) return null;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (Math.abs(all[i][1] - all[j][1]) < gap) return null;
  if (all.some((x) => /\d{5}/.test(x[0]))) return null;
  const o = place(c, ws, idx); if (!o) return null;
  const labs = o.map((x) => `$${x[0]}$`);
  return { options: labs, answer: idx, verify: idxVerify(labs, `(()=>{${VJS}const t=${tJS};return ${J(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-t)<1e-6);})()`) };
}
const degQ = (vals, idx, tJS, gap = 1) => valQ([DG(vals[0]), vals[0]], vals.slice(1).map((v) => [DG(v), v]), idx, tJS, gap);
// mặt phẳng có hệ số chứa căn: co[i] = {i: số nguyên} hoặc {r, sg}
function plS(co, e) {
  const V = ['x', 'y', 'z']; let s = '';
  co.forEach((c, i) => {
    let t, neg;
    if (c.r) { t = `\\sqrt{${c.r}}${V[i]}`; neg = c.sg < 0; } else if (c.i !== 0) { t = `${Math.abs(c.i) === 1 ? '' : Math.abs(c.i)}${V[i]}`; neg = c.i < 0; } else return;
    s += s ? (neg ? ` - ${t}` : ` + ${t}`) : (neg ? `-${t}` : t);
  });
  if (e) s += e < 0 ? ` - ${-e}` : ` + ${e}`;
  return s + ' = 0';
}
const vS = (co) => `(${co.map((c) => (c.r ? `${c.sg < 0 ? '-' : ''}\\sqrt{${c.r}}` : `${c.i}`)).join('; ')})`;

export const T16 = [];
// 1. Côsin góc giữa hai đường thẳng (NB, bấm máy)
T16[0] = (n, idx) => {
  const u = vr(3), v = vnz(3), P = vr(4), Qp = vr(4);
  if (nzc(u) < 2 || g3(u) !== 1 || g3(v) !== 1 || isPar(u, v) || !nz(P) || nzc(Qp) < 2 || isPar(Qp, v)) return null;
  const d = dt(u, v), S1 = len2(u), S2 = len2(v), dq = dt(u, Qp), S3 = len2(Qp);
  if (d === 0 || dq === 0 || d * d === S1 * S2) return null;
  const c = [sq(d * d, S1 * S2), Math.abs(d) / Math.sqrt(S1 * S2)];
  const w = [[sq(dq * dq, S1 * S3), Math.abs(dq) / Math.sqrt(S1 * S3)], [sq(S1 * S2 - d * d, S1 * S2), Math.sqrt(1 - (d * d) / (S1 * S2))], [fr(Q(Math.abs(d), S1 * S2)), Math.abs(d) / (S1 * S2)]];
  const q = valQ(c, w, idx, `cs(${J(u)},${J(v)})`, 1e-3); if (!q) return null;
  return { ...q, _mkey: `${u},${v},${P},${Qp}`,
    prompt: R`${OXYZ}cho hai đường thẳng $\Delta_1: ${PT(P, u)}$ và $\Delta_2: ${CT(Qp, v)}$. Côsin của góc giữa hai đường thẳng $\Delta_1$ và $\Delta_2$ bằng`,
    explanation: R`$\Delta_1$ có vectơ chỉ phương $\vec{u} = ${T3(u)}$; $\Delta_2$ có vectơ chỉ phương $\vec{v} = ${T3(v)}$ (lấy các mẫu số, không lấy tọa độ điểm $${T3(Qp)}$). Do đó $\cos(\Delta_1, \Delta_2) = \left|\cos(\vec{u}, \vec{v})\right| = ${cosTxt(u, v)}$.` };
};
// 2. Nhận biết công thức sin của góc giữa đường thẳng và mặt phẳng (NB)
T16[1] = (n, idx) => {
  const u = vr(3), nn = vr(3);
  if (nzc(u) < 2 || nzc(nn) < 2 || g3(u) !== 1 || g3(nn) !== 1 || isPar(u, nn)) return null;
  const d = dt(u, nn), S1 = len2(u), S2 = len2(nn); if (d >= 0) return null;
  const ex = (abs) => (abs ? R`\left|${prod(u, nn)}\right|` : prod(u, nn));
  const sinL = R`\sin\big(\Delta, (P)\big)`, cosL = R`\cos\big(\Delta, (P)\big)`;
  const fq = (t) => R`\dfrac{${t}}{${sR(S1)}\cdot ${sR(S2)}}`;
  const c = [`${sinL} = ${fq(ex(true))}`, [1, Math.abs(d) / Math.sqrt(S1 * S2)]];
  const w = [[`${cosL} = ${fq(ex(true))}`, [0, Math.abs(d) / Math.sqrt(S1 * S2)]],
    [`${sinL} = ${fq(ex(false))}`, [1, d / Math.sqrt(S1 * S2)]],
    [R`${sinL} = \dfrac{${ex(true)}}{${S1}\cdot ${S2}}`, [1, Math.abs(d) / (S1 * S2)]]];
  const o = place(c, w, idx); if (!o) return null;
  const labs = o.map((x) => `$${x[0]}$`);
  return { options: labs, answer: idx, _mkey: `${u},${nn}`,
    verify: idxVerify(labs, `(()=>{${VJS}const t=cs(${J(u)},${J(nn)});return ${J(o.map((x) => x[1]))}.findIndex(o=>o[0]===1&&Math.abs(o[1]-t)<1e-9);})()`),
    prompt: R`${OXYZ}cho đường thẳng $\Delta$ có một vectơ chỉ phương $\vec{u} = ${T3(u)}$ và mặt phẳng $(P)$ có một vectơ pháp tuyến $\vec{n} = ${T3(nn)}$. Khẳng định nào sau đây đúng?`,
    explanation: R`Theo công thức, $${sinL} = \left|\cos(\vec{u}, \vec{n})\right| = \dfrac{|\vec{u}\cdot\vec{n}|}{|\vec{u}|\cdot|\vec{n}|} = ${fq(ex(true))}$. Công thức cho $\sin$ (không phải $\cos$) của góc; tử số có dấu giá trị tuyệt đối (ở đây $\vec{u}\cdot\vec{n} = ${d} < 0$); mẫu số là tích hai độ dài vectơ.` };
};
// 3. Côsin góc giữa hai mặt phẳng (NB, bấm máy)
T16[2] = (n, idx) => {
  const n1 = vr(3), n2 = vr(3), e1 = int(-6, 6), e2 = int(-6, 6);
  if (nzc(n1) < 2 || nzc(n2) < 2 || g3(n1) !== 1 || g3(n2) !== 1 || isPar(n1, n2)) return null;
  const d = dt(n1, n2), S = len2(n1) * len2(n2); if (d === 0) return null;
  const k = [0, 1, 2].find((i) => n1[i] * n2[i] !== 0 && Math.abs(d - 2 * n1[i] * n2[i]) !== Math.abs(d) && d !== 2 * n1[i] * n2[i]);
  if (k === undefined) return null;
  const d2 = d - 2 * n1[k] * n2[k];
  const c = [sq(d * d, S), Math.abs(d) / Math.sqrt(S)];
  const w = [[sq(S - d * d, S), Math.sqrt(1 - (d * d) / S)], [sq(d2 * d2, S), Math.abs(d2) / Math.sqrt(S)], [fr(Q(Math.abs(d), S)), Math.abs(d) / S]];
  const q = valQ(c, w, idx, `cs(${J(n1)},${J(n2)})`, 1e-3); if (!q) return null;
  return { ...q, _mkey: `${n1},${n2},${e1},${e2}`,
    prompt: R`${OXYZ}cho hai mặt phẳng $(P): ${PL(n1, e1)}$ và $(Q): ${PL(n2, e2)}$. Côsin của góc giữa hai mặt phẳng $(P)$ và $(Q)$ bằng`,
    explanation: R`$(P)$, $(Q)$ có các vectơ pháp tuyến $\vec{n} = ${T3(n1)}$, $\vec{n'} = ${T3(n2)}$. Do đó $\cos\big((P), (Q)\big) = \left|\cos(\vec{n}, \vec{n'})\right| = ${cosTxt(n1, n2)}$.` };
};
// 4. Góc đặc biệt giữa hai đường thẳng (NB, bấm máy)
const ANG = [30, 45, 60, 90], C2 = [[3, 4], [1, 2], [1, 4], [0, 1]];
T16[3] = (n, idx) => {
  const u = vr(3), v = vr(3), P = vr(4), Qp = vr(4);
  if (nzc(u) < 2 || nzc(v) < 2 || g3(u) !== 1 || g3(v) !== 1 || isPar(u, v) || !nz(P) || !nz(Qp)) return null;
  const d = dt(u, v), S = len2(u) * len2(v), [p, q] = C2[idx];
  if (d * d * q !== p * S) return null;
  const labs = ANG.map((a) => `$${a}^\\circ$`);
  return { options: labs, answer: idx, _mkey: `${u},${v},${P},${Qp}`,
    verify: idxVerify(labs, `(()=>{${VJS}return [30,45,60,90].indexOf(Math.round(gLL(${J(u)},${J(v)})));})()`),
    prompt: R`${OXYZ}góc giữa hai đường thẳng $d_1: ${PT(P, u)}$ và $d_2: ${PT(Qp, v, 's')}$ bằng`,
    explanation: R`$d_1$, $d_2$ có các vectơ chỉ phương $\vec{u} = ${T3(u)}$, $\vec{v} = ${T3(v)}$. $\cos(d_1, d_2) = ${cosTxt(u, v)}$. Vậy $(d_1, d_2) = ${ANG[idx]}^\circ$.` };
};
// các cặp (vectơ chỉ phương, vectơ pháp tuyến) tạo góc 30° hoặc 60°
const LP_NICE = (() => { const L = [], R3 = [-3, -2, -1, 0, 1, 2, 3], V = [];
  for (const x of R3) for (const y of R3) for (const z of R3) { const v = [x, y, z]; if (nzc(v) >= 2 && g3(v) === 1) V.push(v); }
  for (const u of V) for (const m of V) { const d = dt(u, m), S = len2(u) * len2(m); if (d === 0) continue; if (4 * d * d === S) L.push([30, u, m]); else if (4 * d * d === 3 * S) L.push([60, u, m]); }
  return L; })();
// 5. Góc đặc biệt giữa đường thẳng và mặt phẳng (NB)
T16[4] = (n, idx) => {
  const [th, u, nn] = pick(LP_NICE), P = vr(4), e = int(-6, 6);
  if (!nz(P)) return null;
  const q = degQ([th, 90 - th, 90 + th, 180 - th], idx, `Math.round(gLP(${J(u)},${J(nn)}))`); if (!q) return null;
  return { ...q, _mkey: `${u},${nn},${P},${e}`,
    prompt: R`${OXYZ}góc giữa đường thẳng $\Delta: ${PT(P, u)}$ và mặt phẳng $(P): ${PL(nn, e)}$ bằng`,
    explanation: R`$\Delta$ có vectơ chỉ phương $\vec{u} = ${T3(u)}$, $(P)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$. $\sin\big(\Delta, (P)\big) = \left|\cos(\vec{u}, \vec{n})\right| = ${cosTxt(u, nn)}$. Vậy góc giữa $\Delta$ và $(P)$ bằng $${th}^\circ$ (chú ý: công thức cho $\sin$ của góc, không phải $\cos$).` };
};
// 6. Góc giữa mặt phẳng (hệ số có căn) và mặt phẳng tọa độ (NB)
T16[5] = (n, idx) => {
  const k = int(0, 2), th = pick([30, 45, 60]), [p, q] = { 30: [3, 4], 45: [1, 2], 60: [1, 4] }[th];
  const s = intNZ(-3, 3), m = int(-3, 3), r = (s * s * q) / p - s * s - m * m;
  if (!Number.isInteger(r) || r < 2 || r > 15 || r % 4 === 0 || r % 9 === 0) return null;
  const oth = [0, 1, 2].filter((i) => i !== k), sw = int(0, 1), j = oth[sw], l = oth[1 - sw], sg = pick([1, -1]), e = int(-5, 5);
  const co = []; co[k] = { i: s }; co[j] = { i: m }; co[l] = { r, sg };
  const nNum = co.map((c) => (c.r ? c.sg * Math.sqrt(c.r) : c.i)), T = s * s + m * m + r;
  const qq = degQ(th === 45 ? [45, 135, 90, 60] : [th, 90 - th, 180 - th, 90], idx, `Math.round(gLL(${J(E[k])},${J(nNum)}))`); if (!qq) return null;
  return { ...qq, _mkey: `${k},${s},${m},${r},${sg},${j},${e}`,
    prompt: R`${OXYZ}góc giữa mặt phẳng $(P): ${plS(co, e)}$ và mặt phẳng tọa độ $${CPL[k]}$ bằng`,
    explanation: R`$(P)$ có vectơ pháp tuyến $\vec{n} = ${vS(co)}$, mặt phẳng $${CPL[k]}$ có vectơ pháp tuyến $${T3(E[k])}$. $\cos\big((P), ${CPL[k]}\big) = \dfrac{|${s}|}{\sqrt{${s * s} + ${m * m} + ${r}}} = ${sq(s * s, T)}$. Vậy góc cần tìm bằng $${th}^\circ$.` };
};
// 7. Góc giữa hai đường thẳng AB, CD (TH)
T16[6] = (n, idx) => {
  const A = vr(4), u = vr(3), C = vr(4), v = vr(3);
  if (nzc(u) < 2 || nzc(v) < 2 || isPar(u, v)) return null;
  const B = add(A, u), D = add(C, v), AC = sub(C, A);
  if (dt(u, v) >= 0 || !nz(AC) || isPar(AC, u)) return null;
  const th = gLL(u, v), th3 = gLL(u, AC);
  if (th < 15 || th > 80 || !ok1(th) || !ok1(th3)) return null;
  const q = degQ([r1(th), r1(180 - th), r1(90 - th), r1(th3)], idx, `r1(gLL(sb(${J(B)},${J(A)}),sb(${J(D)},${J(C)})))`); if (!q) return null;
  return { ...q, _mkey: `${A},${B},${C},${D}`,
    prompt: R`${OXYZ}cho bốn điểm $A${T3(A)}$, $B${T3(B)}$, $C${T3(C)}$, $D${T3(D)}$. Góc giữa hai đường thẳng $AB$ và $CD$ (làm tròn kết quả đến hàng phần mười của độ) bằng`,
    explanation: R`$\overrightarrow{AB} = ${T3(u)}$, $\overrightarrow{CD} = ${T3(v)}$. $\cos(AB, CD) = \left|\cos(\overrightarrow{AB}, \overrightarrow{CD})\right| = ${cosTxt(u, v)}$. Vậy $(AB, CD) \approx ${DG(r1(th))}$. (Góc giữa hai vectơ là $${DG(r1(180 - th))}$, nhưng góc giữa hai đường thẳng không vượt quá $90^\circ$.)` };
};
// 8. Góc giữa đường thẳng và mặt phẳng (TH)
T16[7] = (n, idx) => {
  const u = vnz(3), P = vr(4), nn = vr(3), e = int(-6, 6);
  if (g3(u) !== 1 || nzc(nn) < 2 || g3(nn) !== 1 || nzc(P) < 2) return null;
  const d = dt(u, nn), dp = dt(P, nn); if (d >= 0 || dp === 0 || isPar(P, u)) return null;
  const th = gLP(u, nn), th3 = gLP(P, nn);
  if (th < 10 || th > 75 || !ok1(th) || !ok1(th3)) return null;
  const q = degQ([r1(th), r1(90 - th), r1(90 + th), r1(th3)], idx, `r1(gLP(${J(u)},${J(nn)}))`); if (!q) return null;
  return { ...q, _mkey: `${u},${P},${nn},${e}`,
    prompt: R`${OXYZ}góc giữa đường thẳng $d: ${CT(P, u)}$ và mặt phẳng $(P): ${PL(nn, e)}$ (làm tròn kết quả đến hàng phần mười của độ) bằng`,
    explanation: R`$d$ có vectơ chỉ phương $\vec{u} = ${T3(u)}$, $(P)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$. $\sin\big(d, (P)\big) = \left|\cos(\vec{u}, \vec{n})\right| = ${cosTxt(u, nn)}$. Vậy $\big(d, (P)\big) \approx ${DG(r1(th))}$.` };
};
// 9. Thực tế: đường trượt zipline tạo với mặt đất (TH)
T16[8] = (n, idx) => {
  const h = int(20, 40), c = int(2, 10), a = 5 * int(6, 18), b = 5 * int(4, 16);
  const u = [a, b, c - h], L = Math.hypot(a, b, h - c);
  const th = Math.asin((h - c) / L) * DEG, th3 = Math.asin(h / Math.hypot(a, b, h)) * DEG;
  if (th < 8 || th > 35 || !ok1(th) || !ok1(th3)) return null;
  const q = degQ([r1(th), r1(90 - th), r1(th3), r1(90 - th3)], idx, `r1(gLP(${J(u)},[0,0,1]))`); if (!q) return null;
  const S = a * a + b * b + (h - c) * (h - c);
  return { ...q, _mkey: `${h},${c},${a},${b}`,
    prompt: R`Một đường trượt zipline được căng thẳng từ đỉnh $A$ của một tháp cao $${h}$ m xuống điểm $B$ trên một gò đất. Chọn hệ trục $Oxyz$ có gốc $O$ là chân tháp, mặt phẳng $(Oxy)$ là mặt đất nằm ngang, tia $Oz$ chứa tháp, đơn vị đo là mét; khi đó $B(${a}; ${b}; ${c})$. Coi đường trượt là đoạn thẳng $AB$. Góc giữa đường trượt và mặt đất (làm tròn kết quả đến hàng phần mười của độ) bằng`,
    explanation: R`$A(0; 0; ${h})$, $\overrightarrow{AB} = (${a}; ${b}; ${c - h})$; mặt đất $(Oxy)$ có vectơ pháp tuyến $\vec{k} = (0; 0; 1)$. $\sin\big(AB, (Oxy)\big) = \dfrac{|${c - h}|}{\sqrt{${S}}\cdot 1} = \dfrac{${h - c}}{\sqrt{${S}}}$. Vậy góc cần tìm $\approx ${DG(r1(th))}$.` };
};
// hệ số của phương trình bậc hai theo m khi góc giữa hai vectơ (n1, n2 chứa m ở vị trí k) bằng góc có cos² = N/D
function quadM(n1, k, oth, p2, q2, N, D) {
  const al = n1[oth[0]] * p2 + n1[oth[1]] * q2, be = n1[k], ga = p2 * p2 + q2 * q2, S1 = len2(n1);
  return { al, be, ga, S1, A: D * be * be - N * S1, B: 2 * D * al * be, C: D * al * al - N * S1 * ga };
}
const mVec = (k, oth, p2, q2, sym = 'm') => { const v = []; v[k] = sym; v[oth[0]] = p2; v[oth[1]] = q2; return v; };
const mVerify = (n1, k, oth, p2, q2, N, D, th) => `(()=>{${VJS}const n1=${J(n1)};const mk=m=>{const v=[];v[${k}]=m;v[${oth[0]}]=${p2};v[${oth[1]}]=${q2};return v;};const f=m=>${D}*dt(n1,mk(m))**2-${N}*dt(n1,n1)*dt(mk(m),mk(m));const c0=f(0),c1=f(1),cm=f(-1);const a=(c1+cm)/2-c0,b=(c1-cm)/2;const ds=b*b-4*a*c0;if(ds<=0)return NaN;const ms=[(-b+Math.sqrt(ds))/(2*a),(-b-Math.sqrt(ds))/(2*a)];if(ms.some(m=>Math.abs(gLL(n1,mk(m))-${th})>1e-6))return NaN;return ms[0]+ms[1];})()`;
const eqTxt = (z) => { const g = gcd(gcd(Math.abs(z.A), Math.abs(z.B)), Math.abs(z.C)) * Math.sign(z.A); return poly([[z.A / g, 'm^2'], [z.B / g, 'm'], [z.C / g, '']]); };
const cosTh = { 45: R`\dfrac{\sqrt{2}}{2}`, 60: R`\dfrac{1}{2}` };
// 10. Tổng các giá trị m để góc giữa hai mặt phẳng bằng 45°/60° (VD)
T16[9] = (n, idx) => {
  const n1 = vr(3), k = int(0, 2), oth = [0, 1, 2].filter((i) => i !== k), p2 = int(-3, 3), q2 = int(-3, 3), e1 = int(-5, 5), e2 = int(-5, 5);
  if (nzc(n1) < 2 || g3(n1) !== 1 || n1[k] === 0 || (p2 === 0 && q2 === 0)) return null;
  const th = pick([45, 60]), [N, D] = th === 45 ? [1, 2] : [1, 4];
  const z = quadM(n1, k, oth, p2, q2, N, D), z2 = quadM(n1, k, oth, p2, q2, th === 45 ? 1 : 1, th === 45 ? 4 : 2);
  if (z.A === 0 || z.B === 0 || z.B * z.B - 4 * z.A * z.C <= 0 || z2.A === 0) return null;
  const sum = Q(-z.B, z.A); if (sum[1] > 10 || Math.abs(sum[0]) > 30) return null;
  const q = numQ(sum, [Q(z.B, z.A), Q(z.C, z.A), Q(-z2.B, z2.A)], idx, mVerify(n1, k, oth, p2, q2, N, D, th)); if (!q) return null;
  const n2 = mVec(k, oth, p2, q2), V = ['x', 'y', 'z'];
  const Qeq = poly([0, 1, 2].map((i) => (i === k ? [1, `m${V[i]}`] : [n2[i], V[i]])).concat([[e2, '']])) + ' = 0';
  return { ...q, _mkey: `${n1},${k},${p2},${q2},${th},${e1},${e2}`,
    prompt: R`${OXYZ}cho hai mặt phẳng $(P): ${PL(n1, e1)}$ và $(Q): ${Qeq}$ ($m$ là tham số). Tổng tất cả các giá trị của $m$ để góc giữa hai mặt phẳng $(P)$ và $(Q)$ bằng $${th}^\circ$ là`,
    explanation: R`$\vec{n}_1 = ${T3(n1)}$, $\vec{n}_2 = (${n2.join('; ')})$. Góc bằng $${th}^\circ$ ⇔ $\dfrac{\left|${poly([[z.be, 'm'], [z.al, '']])}\right|}{\sqrt{${z.S1}}\cdot\sqrt{m^2 + ${z.ga}}} = ${cosTh[th]}$ ⇔ $${D}(${poly([[z.be, 'm'], [z.al, '']])})^2 = ${z.S1}(m^2 + ${z.ga})$ ⇔ $${eqTxt(z)} = 0$. Phương trình này có biệt thức dương nên có hai nghiệm phân biệt, tổng hai nghiệm bằng $${fr(sum)}$.` };
};
// đặt nhãn điểm: thử 8 vị trí, chọn vị trí mà khung chữ cách các đoạn thẳng đã vẽ và các nhãn khác xa nhất
function nhan(K, segs, pts) {
  const S2 = segs.map(([a, b]) => [K.P(a), K.P(b)]);
  const dSeg = (p, [a, b]) => { const vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy || 1; let t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy); };
  const CAND = [[-20, -6], [6, -6], [6, 18], [-20, 18], [-6, -10], [-6, 24], [9, 6], [-24, 6]];
  const placed = []; let g = '';
  for (const [nm, P] of pts) {
    const p = K.P(P), w = nm.length > 1 ? 16 : 11; let best = null, bs = -Infinity;
    for (const [dx, dy] of CAND) {
      const c = [p[0] + dx + w / 2, p[1] + dy - 5];
      const smp = [c, [c[0] - w / 2, c[1] - 7], [c[0] + w / 2, c[1] - 7], [c[0] - w / 2, c[1] + 7], [c[0] + w / 2, c[1] + 7]];
      let m = Infinity; for (const sg of S2) for (const q of smp) m = Math.min(m, dSeg(q, sg));
      for (const q of placed) m = Math.min(m, Math.hypot(c[0] - q[0], c[1] - q[1]) - 14);
      if (m > bs + 0.5) { bs = m; best = [dx, dy, c]; }
    }
    placed.push(best[2]); g += K.text(P, nm, best[0], best[1], 'font-style="italic"');
  }
  return g;
}
// hình hộp: A ở góc trước bên trái, D là góc khuất (gốc của phép chiếu)
const HOP = (a, b, c) => ({ A: [b, 0, 0], B: [b, a, 0], C: [0, a, 0], D: [0, 0, 0], "A'": [b, 0, c], "B'": [b, a, c], "C'": [0, a, c], "D'": [0, 0, c] });
function hopFig(F, a, b, c) {
  const V = HOP(a, b, c), K = khung3d(Object.values(V), { W: 400, H: 320 });
  const red = '#c0392b';
  let g = K.head + K.poly([V["A'"], V.B, V.D], '#f6c9a8', 0.75);
  const an = [['D', 'A'], ['D', 'C'], ['D', "D'"]], hien = [['A', 'B'], ['B', 'C'], ['A', "A'"], ['B', "B'"], ['C', "C'"], ["A'", "B'"], ["B'", "C'"], ["C'", "D'"], ["D'", "A'"]];
  for (const [p, q] of an) g += K.line(V[p], V[q], { dash: true });
  for (const [p, q] of hien) g += K.line(V[p], V[q]);
  g += K.line(V.B, V.D, { dash: true, color: red }) + K.line(V["A'"], V.D, { dash: true, color: red }) + K.line(V["A'"], V.B, { color: red });
  const segs = [...an, ...hien, ['B', 'D'], ["A'", 'D'], ["A'", 'B']].map(([p, q]) => [V[p], V[q]]);
  g += nhan(K, segs, Object.keys(V).map((k) => [k, V[k]]));
  F.write(g + K.end);
}
// 11. Hình hộp chữ nhật: góc giữa (A'BD) và (ABCD) (VD)
T16[10] = (n, idx, F) => {
  const a = int(2, 8), b = int(2, 8), c = int(2, 8);
  if (a === b && b === c) return null;
  if (Math.max(a, b, c) > 2.5 * Math.min(a, b, c)) return null;
  { const pj = (p) => [p[1] - 0.5 * p[0], -p[2] + 0.4 * p[0]], P8 = Object.values(HOP(a, b, c)).map(pj), M = Math.max(a, b, c);
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (Math.hypot(P8[i][0] - P8[j][0], P8[i][1] - P8[j][1]) < 0.3 * M) return null;
    const H = HOP(a, b, c), t = [pj(H["A'"]), pj(H.B), pj(H.D)];
    if (Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0])) / 2 < 0.12 * M * M) return null; }
  const S = a * a * b * b + b * b * c * c + c * c * a * a;
  const th = Math.acos((a * b) / Math.sqrt(S)) * DEG, t2 = Math.acos((a * c) / Math.sqrt(S)) * DEG, t3 = Math.atan(c / Math.hypot(a, b)) * DEG;
  if (![th, t2, t3].every(ok1)) return null;
  const q = degQ([r1(th), r1(90 - th), r1(t2), r1(t3)], idx, `(()=>{const n=cr(sb([${a},0,0],[0,0,${c}]),sb([0,${b},0],[0,0,${c}]));return r1(gLL(n,[0,0,1]));})()`); if (!q) return null;
  return { ...q, image: F.rel, _fig: () => hopFig(F, a, b, c), _mkey: `${a},${b},${c}`,
    prompt: R`Cho hình hộp chữ nhật $ABCD.A'B'C'D'$ có $AB = ${a}$ cm, $AD = ${b}$ cm, $AA' = ${c}$ cm (hình bên). Góc giữa hai mặt phẳng $(A'BD)$ và $(ABCD)$ (làm tròn kết quả đến hàng phần mười của độ) bằng`,
    explanation: R`Chọn hệ trục $Oxyz$ có $O \equiv A$, các tia $Ox, Oy, Oz$ lần lượt chứa $B, D, A'$: $B(${a}; 0; 0)$, $D(0; ${b}; 0)$, $A'(0; 0; ${c})$. Mặt phẳng $(A'BD)$: $\dfrac{x}{${a}} + \dfrac{y}{${b}} + \dfrac{z}{${c}} = 1$ có vectơ pháp tuyến $\vec{n} = (${b * c}; ${a * c}; ${a * b})$; $(ABCD) \equiv (Oxy)$ có vectơ pháp tuyến $\vec{k} = (0; 0; 1)$. $\cos\varphi = \dfrac{${a * b}}{\sqrt{${S}}}$ nên $\varphi \approx ${DG(r1(th))}$.` };
};
function thapFig(F, s, h) {
  const V = { S: [0, 0, h], A: [s, -s, 0], B: [s, s, 0], C: [-s, s, 0], D: [-s, -s, 0] };
  const K = khung3d(Object.values(V), { W: 380, H: 320 });
  let g = K.head + K.poly([V.S, V.A, V.B], '#f2c46b', 0.6) + K.poly([V.S, V.B, V.C], '#e8796b', 0.5);
  for (const [p, q] of [['S', 'D'], ['A', 'D'], ['C', 'D']]) g += K.line(V[p], V[q], { dash: true });
  for (const [p, q] of [['S', 'A'], ['S', 'B'], ['S', 'C'], ['A', 'B'], ['B', 'C']]) g += K.line(V[p], V[q]);
  const off = { S: [6, -6], A: [-8, 20], B: [4, 18], C: [6, 6], D: [-20, 2] };
  for (const k of Object.keys(V)) g += K.text(V[k], k, off[k][0], off[k][1], 'font-style="italic"');
  F.write(g + K.end);
}
// 12. Thực tế: kim tự tháp, góc giữa hai mặt bên (VD)
T16[11] = (n, idx, F) => {
  const s = int(50, 120), a = 2 * s, l = int(Math.ceil(0.82 * a), Math.floor(0.98 * a)), H = l * l - 2 * s * s;
  if (H <= 0) return null;
  const th = Math.acos((s * s) / (H + s * s)) * DEG, be = Math.atan(Math.sqrt(H) / s) * DEG, ga = Math.atan(Math.sqrt(H) / (s * Math.SQRT2)) * DEG;
  if (![th, be, ga].every(ok1)) return null;
  const q = degQ([r1(th), r1(180 - th), r1(be), r1(ga)], idx, `(()=>{const s=${s},h=Math.sqrt(${l}*${l}-2*s*s);const S=[0,0,h],A=[s,-s,0],B=[s,s,0],C=[-s,s,0];return r1(gLL(cr(sb(A,S),sb(B,S)),cr(sb(B,S),sb(C,S))));})()`); if (!q) return null;
  const g = gcd(s * s, H + s * s);
  return { ...q, image: F.rel, _fig: () => thapFig(F, s, Math.sqrt(H)), _mkey: `${s},${l}`,
    prompt: R`Một kim tự tháp có dạng hình chóp tứ giác đều $S.ABCD$, đáy là hình vuông cạnh $${a}$ m, các cạnh bên bằng nhau và dài $${l}$ m (hình bên). Góc giữa hai mặt phẳng $(SAB)$ và $(SBC)$ (làm tròn kết quả đến hàng phần mười của độ) bằng`,
    explanation: R`Gọi $O$ là tâm đáy, $SO = \sqrt{${l}^2 - 2\cdot ${s}^2} = ${rt(H)}$ (m). Chọn hệ trục $Oxyz$ với $A(${s}; -${s}; 0)$, $B(${s}; ${s}; 0)$, $C(-${s}; ${s}; 0)$, $S(0; 0; ${rt(H)})$. Mặt phẳng $(SAB)$ có vectơ pháp tuyến $\vec{n}_1 = (${rt(H)}; 0; ${s})$, mặt phẳng $(SBC)$ có vectơ pháp tuyến $\vec{n}_2 = (0; ${rt(H)}; ${s})$. $\cos\varphi = \dfrac{${s * s}}{${H} + ${s * s}} = ${fr(Q(s * s, H + s * s))}$, suy ra $\varphi \approx ${DG(r1(th))}$.` };
};
// 13. Đúng/Sai: hai đường thẳng (NB)
T16[12] = (n, pat) => {
  const u = vr(3), P = vr(4), v = vnz(3), Qp = vr(4), Rp = vr(4), w = vr(3);
  if (nzc(u) < 2 || g3(u) !== 1 || g3(v) !== 1 || isPar(u, v) || nzc(Qp) < 2 || isPar(Qp, v) || !nz(P) || !nz(Rp) || nzc(w) < 2 || g3(w) !== 1) return null;
  const d = dt(u, v), S = len2(u) * len2(v); if (d === 0) return null;
  if ((dt(w, u) === 0) !== Boolean(pat[3]) || isPar(w, u)) return null;
  const th = gLL(u, v); if (!ok1(th) || th < 20 || th > 80 || Math.abs(th - 45) < 1 || Math.abs(th - Math.round(th)) < 1e-6) return null;
  const cosT = sq(d * d, S), cosF = sq(S - d * d, S); if (/\d{5}/.test(cosT + cosF)) return null;
  const opt = [
    R`a) Đường thẳng $\Delta_2$ có một vectơ chỉ phương là $${T3(pat[0] ? v : Qp)}$.`,
    R`b) $\cos(\Delta_1, \Delta_2) = ${pat[1] ? cosT : cosF}$.`,
    R`c) Góc giữa hai đường thẳng $\Delta_1$ và $\Delta_2$ xấp xỉ $${DG(pat[2] ? r1(th) : r1(90 - th))}$ (làm tròn đến hàng phần mười).`,
    R`d) Góc giữa hai đường thẳng $\Delta_1$ và $\Delta_3$ bằng $90^\circ$.`];
  const cv = pat[1] ? Math.abs(d) / Math.sqrt(S) : Math.sqrt(1 - (d * d) / S);
  return { answer: pat, options: opt, _mkey: `${u},${P},${v},${Qp},${w}`,
    verify: `(()=>{${VJS}const u=${J(u)},v=${J(v)},w=${J(w)};return [Math.abs(nr(cr(${J(pat[0] ? v : Qp)},v)))<1e-9, Math.abs(cs(u,v)-${cv})<1e-9, r1(gLL(u,v))===${pat[2] ? r1(th) : r1(90 - th)}, dt(u,w)===0];})()`,
    prompt: R`${OXYZ}cho ba đường thẳng $\Delta_1: ${PT(P, u)}$, $\Delta_2: ${CT(Qp, v)}$ và $\Delta_3: ${PT(Rp, w, 's')}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. Một vectơ chỉ phương của $\Delta_2$ là $\vec{v} = ${T3(v)}$${pat[0] ? '' : R`; $${T3(Qp)}$ là tọa độ một điểm thuộc $\Delta_2$`}. b) ${TF(pat[1])}. $\vec{u} = ${T3(u)}$, $\cos(\Delta_1, \Delta_2) = ${cosTxt(u, v)}$. c) ${TF(pat[2])}. $(\Delta_1, \Delta_2) \approx ${DG(r1(th))}$. d) ${TF(pat[3])}. $\Delta_3$ có vectơ chỉ phương $\vec{w} = ${T3(w)}$, $\vec{u}\cdot\vec{w} = ${dt(u, w)}${pat[3] ? R`$ nên $\Delta_1 \perp \Delta_3$.` : R` \ne 0$ nên góc giữa $\Delta_1$ và $\Delta_3$ khác $90^\circ$.`}` };
};
// 14. Đúng/Sai: đường thẳng và mặt phẳng (TH)
T16[13] = (n, pat) => {
  const u = vnz(3), P = vr(3), nn = vr(3), t0 = pick([-2, -1, 1, 2]);
  if (g3(u) !== 1 || nzc(nn) < 2 || g3(nn) !== 1) return null;
  const d = dt(u, nn); if (d === 0) return null;
  const M = add(P, mul(t0, u)), e = -dt(nn, M); if (Math.max(...M.map(Math.abs)) > 8 || Math.abs(e) > 12) return null;
  const nF = [nn[1], nn[0], nn[2]]; if (isPar(nF, nn)) return null;
  const M2 = add(M, u), S = len2(u) * len2(nn);
  const th = gLP(u, nn); if (!ok1(th) || th < 15 || th > 75 || Math.abs(th - 45) < 1 || Math.abs(th - Math.round(th)) < 1e-6) return null;
  const opt = [
    R`a) Mặt phẳng $(P)$ có một vectơ pháp tuyến là $${T3(pat[0] ? nn : nF)}$.`,
    R`b) Đường thẳng $d$ cắt mặt phẳng $(P)$ tại điểm $${T3(pat[1] ? M : M2)}$.`,
    R`c) $\sin\big(d, (P)\big) = ${pat[2] ? sq(d * d, S) : sq(S - d * d, S)}$.`,
    R`d) Góc giữa đường thẳng $d$ và mặt phẳng $(P)$ xấp xỉ $${DG(pat[3] ? r1(th) : r1(90 - th))}$ (làm tròn đến hàng phần mười).`];
  if (/\d{5}/.test(sq(d * d, S) + sq(S - d * d, S))) return null;
  const sv = pat[2] ? Math.abs(d) / Math.sqrt(S) : Math.sqrt(1 - (d * d) / S), Mx = pat[1] ? M : M2;
  return { answer: pat, options: opt, _mkey: `${u},${P},${nn},${t0}`,
    verify: `(()=>{${VJS}const u=${J(u)},P=${J(P)},n=${J(nn)},e=${e};const M=${J(Mx)};const onP=dt(n,M)+e===0;const onD=nr(cr(sb(M,P),u))<1e-9;return [nr(cr(${J(pat[0] ? nn : nF)},n))<1e-9, onP&&onD, Math.abs(cs(u,n)-${sv})<1e-9, r1(gLP(u,n))===${pat[3] ? r1(th) : r1(90 - th)}];})()`,
    prompt: R`${OXYZ}cho đường thẳng $d: ${CT(P, u)}$ và mặt phẳng $(P): ${PL(nn, e)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $(P)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$. b) ${TF(pat[1])}. Thay $x = ${poly([[P[0], ''], [u[0], 't']])}$, $y = ${poly([[P[1], ''], [u[1], 't']])}$, $z = ${poly([[P[2], ''], [u[2], 't']])}$ vào phương trình $(P)$ được $t = ${t0}$, giao điểm là $${T3(M)}$. c) ${TF(pat[2])}. $\vec{u} = ${T3(u)}$, $\sin\big(d, (P)\big) = ${cosTxt(u, nn)}$. d) ${TF(pat[3])}. $\big(d, (P)\big) \approx ${DG(r1(th))}$.` };
};
function beFig(F, hA, hB, hC, hD) {
  const W = 100, K = khung3d([[0, 0, 0], [W, W, W], [W + 25, 0, 0], [0, W + 25, 0], [0, 0, W + 22]], { W: 400, H: 340 });
  let g = K.head;
  g += K.poly([[W, 0, 0], [W, W, 0], [W, W, hC], [W, 0, hB]], '#7fb8e6', 0.45) + K.poly([[0, W, 0], [W, W, 0], [W, W, hC], [0, W, hD]], '#7fb8e6', 0.35);
  g += K.poly([[0, 0, hA], [W, 0, hB], [W, W, hC], [0, W, hD]], '#3d8fd1', 0.55);
  for (const [p, q] of [[[0, 0, 0], [W, 0, 0]], [[0, 0, 0], [0, W, 0]], [[0, 0, 0], [0, 0, W]], [[0, 0, hA], [W, 0, hB]], [[0, 0, hA], [0, W, hD]]]) g += K.line(p, q, { dash: true });
  for (const [p, q] of [[[W, 0, 0], [W, W, 0]], [[0, W, 0], [W, W, 0]], [[W, 0, 0], [W, 0, W]], [[W, W, 0], [W, W, W]], [[0, W, 0], [0, W, W]], [[0, 0, W], [W, 0, W]], [[W, 0, W], [W, W, W]], [[W, W, W], [0, W, W]], [[0, W, W], [0, 0, W]]]) g += K.line(p, q);
  g += K.line([W, 0, hB], [W, W, hC], { color: '#1f4fa8' }) + K.line([W, W, hC], [0, W, hD], { color: '#1f4fa8' });
  g += K.line([W, 0, 0], [W + 22, 0, 0], { arrow: true, w: 1.2 }) + K.line([0, W, 0], [0, W + 22, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, W], [0, 0, W + 20], { arrow: true, w: 1.2 });
  for (const [p, t] of [[[0, 0, hA], 'A'], [[W, 0, hB], 'B'], [[W, W, hC], 'C'], [[0, W, hD], 'D']]) g += K.dot(p, '#000', 2.5);
  const cO = (hB + hC) / 2 >= 40 ? [4, 16] : [-16, -6], cC = hC >= 40 ? [-16, -6] : [7, 16];
  g += K.text([0, 0, hA], 'A', -18, -4, 'font-style="italic"') + K.text([W, 0, hB], 'B', -18, 6, 'font-style="italic"') + K.text([W, W, hC], 'C', cC[0], cC[1], 'font-style="italic"') + K.text([0, W, hD], 'D', 7, -6, 'font-style="italic"');
  g += K.text([0, 0, 0], 'O', cO[0], cO[1], 'font-style="italic"') + K.text([W + 22, 0, 0], 'x', -14, 4, 'font-style="italic"') + K.text([0, W + 22, 0], 'y', 0, 18, 'font-style="italic"') + K.text([0, 0, W + 20], 'z', 8, 6, 'font-style="italic"');
  F.write(g + K.end);
}
// 15. Đúng/Sai thực tế: bể nước nghiêng (VD)
T16[14] = (n, pat, F) => {
  const hA = int(20, 50), d1 = int(2, 12), d2 = int(2, 12);
  if (d1 === d2 || Math.abs(d1 - d2) < 2) return null;
  const hB = hA + d1, hC = hB + d2, hD = hA + d2; if (hC > 85) return null;
  const th = Math.acos(100 / Math.sqrt(10000 + d1 * d1 + d2 * d2)) * DEG, thF = Math.atan(Math.max(d1, d2) / 100) * DEG;
  if (!ok1(th) || !ok1(thF) || Math.abs(r1(th) - r1(thF)) < 0.5) return null;
  const hDF = hB + hC - hA, IF = (hA + hB) / 2, I = (hA + hC) / 2; if (IF === I) return null;
  const opt = [
    R`a) Khoảng cách từ điểm $D$ đến đáy bể bằng $${pat[0] ? hD : hDF}$ cm.`,
    R`b) Mặt phẳng $(ABCD)$ có một vectơ pháp tuyến là $${T3(pat[1] ? [d1, d2, -100] : [d2, d1, -100])}$.`,
    R`c) Giao điểm $I$ của hai đường chéo $AC$ và $BD$ cách đáy bể $${dn(pat[2] ? I : IF)}$ cm.`,
    R`d) Đáy bể nghiêng so với mặt phẳng nằm ngang một góc xấp xỉ $${DG(pat[3] ? r1(th) : r1(thF))}$ (làm tròn đến hàng phần mười).`];
  return { answer: pat, options: opt, image: F.rel, _fig: () => beFig(F, hA, hB, hC, hD), _mkey: `${hA},${d1},${d2}`,
    verify: `(()=>{${VJS}const A=[0,0,${hA}],B=[100,0,${hB}],C=[100,100,${hC}];const D=[A[0]+C[0]-B[0],A[1]+C[1]-B[1],A[2]+C[2]-B[2]];const n=cr(sb(B,A),sb(D,A));const I=[(A[0]+C[0])/2,(A[1]+C[1])/2,(A[2]+C[2])/2];return [D[2]===${pat[0] ? hD : hDF}, nr(cr(n,${J(pat[1] ? [d1, d2, -100] : [d2, d1, -100])}))<1e-9, Math.abs(I[2]-${pat[2] ? I : IF})<1e-9, r1(gLL(n,[0,0,1]))===${pat[3] ? r1(th) : r1(thF)}];})()`,
    prompt: R`Một bể nước có dạng hình lập phương cạnh $1$ m, bên trong chứa một ít nước. Người ta đặt đáy bể nghiêng so với mặt phẳng nằm ngang. Khi đó mặt nước có dạng hình bình hành $ABCD$ với $A, B, C, D$ lần lượt nằm trên bốn cạnh bên của bể; khoảng cách từ $A, B, C$ đến đáy bể lần lượt là $${hA}$ cm, $${hB}$ cm, $${hC}$ cm. Chọn hệ trục $Oxyz$ như hình bên (đơn vị cm): $O$ là một đỉnh của đáy bể, đáy bể nằm trong mặt phẳng $(Oxy)$, $A(0; 0; ${hA})$, $B(100; 0; ${hB})$, $C(100; 100; ${hC})$. Mặt nước luôn nằm ngang. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $ABCD$ là hình bình hành nên $\overrightarrow{AD} = \overrightarrow{BC} = (0; 100; ${d2})$, suy ra $D(0; 100; ${hD})$: $D$ cách đáy $${hD}$ cm. b) ${TF(pat[1])}. $\overrightarrow{AB} = (100; 0; ${d1})$, $\overrightarrow{AD} = (0; 100; ${d2})$, $[\overrightarrow{AB}, \overrightarrow{AD}] = (${-100 * d1}; ${-100 * d2}; 10000)$ nên $(ABCD)$ có vectơ pháp tuyến $\vec{n} = (${d1}; ${d2}; -100)$. c) ${TF(pat[2])}. $I$ là trung điểm của $AC$ nên cách đáy $\dfrac{${hA} + ${hC}}{2} = ${dn(I)}$ cm. d) ${TF(pat[3])}. Mặt nước nằm ngang nên góc giữa đáy bể và mặt phẳng nằm ngang bằng góc giữa $(Oxy)$ và $(ABCD)$: $\cos\varphi = \dfrac{100}{\sqrt{${d1 * d1} + ${d2 * d2} + 10000}}$, $\varphi \approx ${DG(r1(th))}$.` };
};
// 16. Đúng/Sai: hai mặt phẳng (TH)
T16[15] = (n, pat) => {
  const n1 = vr(3), n2 = vr(3), n3 = vr(3), e1 = int(-6, 6), e2 = int(-6, 6), e3 = int(-6, 6);
  if ([n1, n2, n3].some((v) => nzc(v) < 2 || g3(v) !== 1) || isPar(n1, n2) || isPar(n1, n3) || isPar(n2, n3) || n1[2] === 0) return null;
  const d = dt(n1, n2), S = len2(n1) * len2(n2); if (d === 0 || /\d{5}/.test(sq(d * d, S) + sq(S - d * d, S))) return null;
  if ((dt(n1, n3) === 0) !== Boolean(pat[3])) return null;
  const th = gLL(n1, n2), ps = gLL(n1, [0, 0, 1]);
  if ([th, ps].some((x) => Math.abs(x - Math.round(x)) < 1e-6) || !ok1(th) || !ok1(ps) || th < 20 || th > 80 || ps < 15 || ps > 75 || Math.abs(th - 45) < 1 || Math.abs(ps - 45) < 1) return null;
  const opt = [
    R`a) $\cos\big((P), (Q)\big) = ${pat[0] ? sq(d * d, S) : sq(S - d * d, S)}$.`,
    R`b) Góc giữa hai mặt phẳng $(P)$ và $(Q)$ xấp xỉ $${DG(pat[1] ? r1(th) : r1(90 - th))}$ (làm tròn đến hàng phần mười).`,
    R`c) Góc giữa mặt phẳng $(P)$ và mặt phẳng $(Oxy)$ xấp xỉ $${DG(pat[2] ? r1(ps) : r1(90 - ps))}$ (làm tròn đến hàng phần mười).`,
    R`d) Góc giữa hai mặt phẳng $(P)$ và $(R)$ bằng $90^\circ$.`];
  const cv = pat[0] ? Math.abs(d) / Math.sqrt(S) : Math.sqrt(1 - (d * d) / S);
  return { answer: pat, options: opt, _mkey: `${n1},${n2},${n3},${e1},${e2},${e3}`,
    verify: `(()=>{${VJS}const a=${J(n1)},b=${J(n2)},c=${J(n3)};return [Math.abs(cs(a,b)-${cv})<1e-9, r1(gLL(a,b))===${pat[1] ? r1(th) : r1(90 - th)}, r1(gLL(a,[0,0,1]))===${pat[2] ? r1(ps) : r1(90 - ps)}, dt(a,c)===0];})()`,
    prompt: R`${OXYZ}cho ba mặt phẳng $(P): ${PL(n1, e1)}$, $(Q): ${PL(n2, e2)}$ và $(R): ${PL(n3, e3)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`$\vec{n}_P = ${T3(n1)}$, $\vec{n}_Q = ${T3(n2)}$, $\vec{n}_R = ${T3(n3)}$. a) ${TF(pat[0])}. $\cos\big((P), (Q)\big) = ${cosTxt(n1, n2)}$. b) ${TF(pat[1])}. $\big((P), (Q)\big) \approx ${DG(r1(th))}$. c) ${TF(pat[2])}. $(Oxy)$ có vectơ pháp tuyến $\vec{k} = (0; 0; 1)$, $\cos\big((P), (Oxy)\big) = ${cosTxt(n1, [0, 0, 1])}$ nên góc đó $\approx ${DG(r1(ps))}$. d) ${TF(pat[3])}. $\vec{n}_P \cdot \vec{n}_R = ${dt(n1, n3)}${pat[3] ? R`$ nên $(P) \perp (R)$.` : R` \ne 0$ nên góc giữa $(P)$ và $(R)$ khác $90^\circ$.`}` };
};
// 17. Trả lời ngắn: góc giữa đường thẳng và trục tọa độ (NB)
T16[16] = (n) => {
  const u = vnz(4), P = vr(4), k = int(0, 2);
  if (g3(u) !== 1 || !nz(P)) return null;
  const th = gLL(u, E[k]); if (!ok1(th) || th < 10 || th > 85) return null;
  return { answer: ansN(r1(th)), _mkey: `${u},${P},${k}`,
    verify: `(()=>{${VJS}return r1(gLL(${J(u)},${J(E[k])}));})()`,
    prompt: R`${OXYZ}tính góc giữa đường thẳng $d: ${CT(P, u)}$ và trục $${AX[k]}$ (đơn vị: độ, làm tròn kết quả đến hàng phần mười).`,
    explanation: R`$d$ có vectơ chỉ phương $\vec{u} = ${T3(u)}$, trục $${AX[k]}$ có vectơ chỉ phương $${T3(E[k])}$. $\cos\big(d, ${AX[k]}\big) = ${cosTxt(u, E[k])}$. Vậy góc cần tìm $\approx ${DG(r1(th))}$.` };
};
// 18. Trả lời ngắn: góc giữa mặt phẳng và mặt phẳng tọa độ (NB)
T16[17] = (n) => {
  const nn = vr(5), e = int(-8, 8), k = int(0, 2);
  if (nzc(nn) < 3 || g3(nn) !== 1) return null;
  const th = gLL(nn, E[k]); if (!ok1(th) || th < 10 || th > 85) return null;
  return { answer: ansN(r1(th)), _mkey: `${nn},${e},${k}`,
    verify: `(()=>{${VJS}return r1(gLL(${J(nn)},${J(E[k])}));})()`,
    prompt: R`${OXYZ}tính góc giữa mặt phẳng $(P): ${PL(nn, e)}$ và mặt phẳng tọa độ $${CPL[k]}$ (đơn vị: độ, làm tròn kết quả đến hàng phần mười).`,
    explanation: R`$(P)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$, $${CPL[k]}$ có vectơ pháp tuyến $${T3(E[k])}$. $\cos\big((P), ${CPL[k]}\big) = ${cosTxt(nn, E[k])}$. Vậy góc cần tìm $\approx ${DG(r1(th))}$.` };
};
// 19. Trả lời ngắn: góc giữa mặt phẳng (ABC) và mặt phẳng (Q) (TH)
T16[18] = (n) => {
  const A = vr(4), B = vr(4), C = vr(4), m = vr(3), e = int(-6, 6);
  if (nzc(m) < 2 || g3(m) !== 1) return null;
  const AB = sub(B, A), AC = sub(C, A), c0 = cr(AB, AC); if (!nz(c0)) return null;
  const nn = red(c0); if (Math.max(...nn.map(Math.abs)) > 6 || isPar(nn, m) || dt(nn, m) === 0) return null;
  const th = gLL(nn, m); if (!ok1(th) || th < 10 || th > 85) return null;
  return { answer: ansN(r1(th)), _mkey: `${A},${B},${C},${m},${e}`,
    verify: `(()=>{${VJS}const A=${J(A)},B=${J(B)},C=${J(C)};return r1(gLL(cr(sb(B,A),sb(C,A)),${J(m)}));})()`,
    prompt: R`${OXYZ}cho ba điểm $A${T3(A)}$, $B${T3(B)}$, $C${T3(C)}$ và mặt phẳng $(Q): ${PL(m, e)}$. Tính góc giữa hai mặt phẳng $(ABC)$ và $(Q)$ (đơn vị: độ, làm tròn kết quả đến hàng phần mười).`,
    explanation: R`$\overrightarrow{AB} = ${T3(AB)}$, $\overrightarrow{AC} = ${T3(AC)}$, $[\overrightarrow{AB}, \overrightarrow{AC}] = ${T3(c0)}$ nên $(ABC)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$; $(Q)$ có vectơ pháp tuyến $\vec{m} = ${T3(m)}$. $\cos\big((ABC), (Q)\big) = ${cosTxt(nn, m)}$. Vậy góc cần tìm $\approx ${DG(r1(th))}$.` };
};
function chopFig(F, a, b, h) {
  const K = khung3d([[0, 0, 0], [a, b, 0], [a, 0, 0], [0, b, 0], [0, 0, h]], { W: 380, H: 330 });
  const V = { S: [0, 0, h], A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0] };
  let g = K.head + K.poly([V.S, V.A, V.B], '#f6c9a8', 0.6);
  for (const [p, q] of [['S', 'A'], ['A', 'B'], ['A', 'D']]) g += K.line(V[p], V[q], { dash: true });
  for (const [p, q] of [['S', 'B'], ['S', 'D'], ['B', 'C'], ['C', 'D']]) g += K.line(V[p], V[q]);
  g += K.line(V.S, V.C, { color: '#c0392b', w: 2 });
  g += nhan(K, [['S', 'A'], ['A', 'B'], ['A', 'D'], ['S', 'B'], ['S', 'D'], ['B', 'C'], ['C', 'D'], ['S', 'C']].map(([p, q]) => [V[p], V[q]]), Object.keys(V).map((k) => [k, V[k]]));
  F.write(g + K.end);
}
// 20. Trả lời ngắn: hình chóp có cạnh bên vuông góc với đáy, góc giữa SC và (SAB) (TH)
T16[19] = (n, _k, F) => {
  const a = int(2, 9), b = int(2, 9), h = int(2, 9);
  if (Math.max(a, b) > 2.5 * Math.min(a, b) || h > 2.2 * Math.max(a, b) || h < 0.6 * Math.min(a, b)) return null;
  // hình chiếu: C không được nằm gần đường thẳng SA (u = y − 0,5x), nếu không SC đè lên SA
  if (Math.abs(b - 0.5 * a) < 0.3 * Math.max(a, b)) return null;
  const S = a * a + b * b + h * h, th = Math.asin(b / Math.sqrt(S)) * DEG;
  if (!ok1(th)) return null;
  return { answer: ansN(r1(th)), image: F.rel, _fig: () => chopFig(F, a, b, h), _mkey: `${a},${b},${h}`,
    verify: `(()=>{${VJS}const S=[0,0,${h}],A=[0,0,0],B=[${a},0,0],C=[${a},${b},0];return r1(gLP(sb(C,S),cr(sb(A,S),sb(B,S))));})()`,
    prompt: R`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật, $AB = ${a}$ cm, $AD = ${b}$ cm, cạnh bên $SA$ vuông góc với mặt phẳng đáy và $SA = ${h}$ cm (hình bên). Tính góc giữa đường thẳng $SC$ và mặt phẳng $(SAB)$ (đơn vị: độ, làm tròn kết quả đến hàng phần mười).`,
    explanation: R`Chọn hệ trục $Oxyz$ có $O \equiv A$, các tia $Ox, Oy, Oz$ lần lượt chứa $B, D, S$: $B(${a}; 0; 0)$, $C(${a}; ${b}; 0)$, $S(0; 0; ${h})$. Mặt phẳng $(SAB)$ là mặt phẳng $(Oxz)$, có vectơ pháp tuyến $\vec{j} = (0; 1; 0)$; $\overrightarrow{SC} = (${a}; ${b}; -${h})$. $\sin\big(SC, (SAB)\big) = \dfrac{${b}}{\sqrt{${S}}}$ nên góc cần tìm $\approx ${DG(r1(th))}$.` };
};
function maiFig(F, s, h1, h2, h3) {
  const r3 = Math.sqrt(3), A = [0, 0, 0], B = [s, 0, 0], C = [s / 2, (s * r3) / 2, 0], A1 = [0, 0, h1], B1 = [s, 0, h2], C1 = [s / 2, (s * r3) / 2, h3];
  const K = khung3d([A, B, C, A1, B1, C1, [s + 0.3, 0, 0]], { W: 380, H: 340 });
  let g = K.head + K.poly([A, B, C], '#ddd', 0.7);
  g += K.line(A, B, { color: '#666' }) + K.line(B, C, { color: '#666' }) + K.line(C, A, { color: '#666', dash: true });
  for (const [p, q] of [[A, A1], [B, B1], [C, C1]]) g += K.line(p, q, { color: '#8a5a2b', w: 5 });
  g += K.poly([A1, B1, C1], '#e8796b', 0.55) + K.line(A1, B1, { color: '#a83226' }) + K.line(B1, C1, { color: '#a83226' }) + K.line(C1, A1, { color: '#a83226' });
  const lab = (T, nm, bias, w) => { const p = T.map(K.P), g0 = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    return T.map((V, i) => { let d = [p[i][0] - g0[0], p[i][1] - g0[1]]; const L = Math.hypot(...d) || 1; d = [d[0] / L, d[1] / L + bias]; const L2 = Math.hypot(...d);
      return K.text(V, nm[i], (17 * d[0]) / L2 - w, (17 * d[1]) / L2 + 6, 'font-style="italic"'); }).join(''); };
  g += lab([A, B, C], ['A', 'B', 'C'], 0.7, 6) + lab([A1, B1, C1], ["A'", "B'", "C'"], -0.7, 9);
  F.write(g + K.end);
}
// 21. Trả lời ngắn thực tế: mái nhà trên ba cột (VD)
T16[20] = (n, _k, F) => {
  const s = int(3, 8), h1 = int(3, 9), h2 = int(3, 9), h3 = int(3, 9);
  if (new Set([h1, h2, h3]).size < 3) return null;
  const d2 = h2 - h1, d3 = h3 - h1, X = 3 * d2 * d2 + (d2 - 2 * d3) ** 2 + 3 * s * s;
  const th = Math.acos((Math.sqrt(3) * s) / Math.sqrt(X)) * DEG; if (!ok1(th) || th < 5 || th > 40) return null;
  { // diện tích hình chiếu của mái so với nền (chiếu u = y − 0,5x, v = −z + 0,4x)
    const r3 = Math.sqrt(3), pj = (p) => [p[1] - 0.5 * p[0], -p[2] + 0.4 * p[0]], ar = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
    const fl = ar(pj([0, 0, 0]), pj([s, 0, 0]), pj([s / 2, (s * r3) / 2, 0])), rf = ar(pj([0, 0, h1]), pj([s, 0, h2]), pj([s / 2, (s * r3) / 2, h3]));
    if (rf < 0.45 * fl) return null; }
  const k3 = (c) => (c === 0 ? '0' : c === 1 ? R`\sqrt{3}` : c === -1 ? R`-\sqrt{3}` : R`${c}\sqrt{3}`);
  return { answer: ansN(r1(th)), image: F.rel, _fig: () => maiFig(F, s, h1, h2, h3), _mkey: `${s},${h1},${h2},${h3}`,
    verify: `(()=>{${VJS}const s=${s},r=Math.sqrt(3);const A=[0,0,${h1}],B=[s,0,${h2}],C=[s/2,s*r/2,${h3}];return r1(gLL(cr(sb(B,A),sb(C,A)),[0,0,1]));})()`,
    prompt: R`Một mái nhà phẳng được đặt trên ba cây cột trụ vuông góc với mặt sàn nhà phẳng. Ba chân cột $A, B, C$ là ba đỉnh của một tam giác đều cạnh $${s}$ m trên mặt sàn; các cột $AA'$, $BB'$, $CC'$ có chiều cao lần lượt là $${h1}$ m, $${h2}$ m, $${h3}$ m (hình bên). Mái nhà nghiêng so với mặt sàn một góc bao nhiêu độ (làm tròn kết quả đến hàng phần mười)?`,
    explanation: R`Chọn hệ trục $Oxyz$ có $O \equiv A$, mặt sàn là $(Oxy)$, tia $Ox$ chứa $B$: $A'(0; 0; ${h1})$, $B'(${s}; 0; ${h2})$, $C'\left(${fr(Q(s, 2))}; ${s % 2 === 0 ? (s / 2 === 1 ? '' : s / 2) + R`\sqrt{3}` : R`\dfrac{${s}\sqrt{3}}{2}`}; ${h3}\right)$. $\overrightarrow{A'B'} = (${s}; 0; ${d2})$, $\overrightarrow{A'C'} = \left(${fr(Q(s, 2))}; ${s % 2 === 0 ? (s / 2 === 1 ? '' : s / 2) + R`\sqrt{3}` : R`\dfrac{${s}\sqrt{3}}{2}`}; ${d3}\right)$; mái nhà có vectơ pháp tuyến $\vec{n} = \dfrac{2}{${s}}[\overrightarrow{A'B'}, \overrightarrow{A'C'}] = (${k3(-d2)}; ${d2 - 2 * d3}; ${k3(s)})$. Mặt sàn có vectơ pháp tuyến $\vec{k} = (0; 0; 1)$. $\cos\varphi = \dfrac{${s}\sqrt{3}}{\sqrt{${3 * d2 * d2} + ${(d2 - 2 * d3) ** 2} + ${3 * s * s}}} = \dfrac{${s}\sqrt{3}}{\sqrt{${X}}}$ nên $\varphi \approx ${DG(r1(th))}$.` };
};
// 22. Trả lời ngắn: tổng các giá trị m để góc giữa hai đường thẳng bằng 45°/60° (VD)
T16[21] = (n) => {
  const u = vr(3), k = int(0, 2), oth = [0, 1, 2].filter((i) => i !== k), p2 = int(-3, 3), q2 = int(-3, 3), P = vr(4), Qp = vr(4);
  if (nzc(u) < 2 || g3(u) !== 1 || u[k] === 0 || (p2 === 0 && q2 === 0) || !nz(P) || !nz(Qp)) return null;
  const th = pick([45, 60]), [N, D] = th === 45 ? [1, 2] : [1, 4];
  const z = quadM(u, k, oth, p2, q2, N, D);
  if (z.A === 0 || z.B === 0 || z.B * z.B - 4 * z.A * z.C <= 0) return null;
  const sum = -z.B / z.A; if (!Number.isFinite(sum) || Math.abs(sum * 100 - Math.round(sum * 100)) > 1e-9 || comma(sum).length > 4 || Math.abs(sum) > 30) return null;
  const v = mVec(k, oth, p2, q2), V = ['x', 'y', 'z'];
  const d2s = R`\begin{cases} ${[0, 1, 2].map((i) => `${V[i]} = ${poly([[Qp[i], ''], ...(i === k ? [[1, 'ms']] : [[v[i], 's']])])}`).join(R` \\ `)} \end{cases}`;
  return { answer: ansN(sum), _mkey: `${u},${k},${p2},${q2},${th},${P},${Qp}`,
    verify: mVerify(u, k, oth, p2, q2, N, D, th),
    prompt: R`${OXYZ}cho hai đường thẳng $d_1: ${PT(P, u)}$ và $d_2: ${d2s}$ ($m$ là tham số). Tính tổng tất cả các giá trị của $m$ để góc giữa hai đường thẳng $d_1$ và $d_2$ bằng $${th}^\circ$.`,
    explanation: R`$\vec{u}_1 = ${T3(u)}$, $\vec{u}_2 = (${v.join('; ')})$. Góc bằng $${th}^\circ$ ⇔ $\dfrac{\left|${poly([[z.be, 'm'], [z.al, '']])}\right|}{\sqrt{${z.S1}}\cdot\sqrt{m^2 + ${z.ga}}} = ${cosTh[th]}$ ⇔ $${D}(${poly([[z.be, 'm'], [z.al, '']])})^2 = ${z.S1}(m^2 + ${z.ga})$ ⇔ $${eqTxt(z)} = 0$. Phương trình có biệt thức dương nên có hai nghiệm phân biệt, tổng hai nghiệm bằng $${dn(sum)}$.` };
};

export const META16 = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', false, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', false, false],
];

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META16, T: T16, hinhDir: resolve(here, '..', 'hinh', 'bai-16'), hinhRel: '../hinh/bai-16',
    head: { grade: 12, chapter: 'Chương V. Phương pháp tọa độ trong không gian', topic: 'Bài 16. Công thức tính góc trong không gian', level: 'kha' },
    slugBase: 'toan12-bai16-cong-thuc-tinh-goc', titleBase: 'Bài 16. Công thức tính góc trong không gian',
    desc: 'Đề bài tập về nhà Bài 16 (Công thức tính góc trong không gian), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261217) });
}
