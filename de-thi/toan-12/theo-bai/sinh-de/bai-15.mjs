#!/usr/bin/env node
// Sinh 20 đề cho Toán 12 · Bài 15. Phương trình đường thẳng trong không gian (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-12/theo-bai/sinh-de/bai-15.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-12/theo-bai/hinh/bai-15/. Khuôn xuất ra (T15) để đề ôn tập chương V dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R, pick, int, intNZ, TF, dn, dot, comma, Q, fr, fv, gcd, poly, place, numQ, idxVerify, build } from './chung-12.mjs';
import { sub, add, mul, cr, dt, nz, isPar, red, len2, T3, PL, tm, khung3d } from './khong-gian.mjs';

const L$ = (s) => `$${s}$`;
const OXYZ = R`Trong không gian $Oxyz$, `;
const g3 = (v) => gcd(gcd(Math.abs(v[0]), Math.abs(v[1])), Math.abs(v[2]));
const allNZ = (v) => v.every((x) => x !== 0);
const par0 = (v) => (v < 0 ? `(${v})` : String(v));
const kv = (k, v) => (k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`);
const vrand = (m = 3) => [int(-m, m), int(-m, m), int(-m, m)];
const vnz = (m = 3) => [intNZ(-m, m), intNZ(-m, m), intNZ(-m, m)];
const P3 = (name, v) => R`${name}${T3(v)}`;
// phương trình tham số và chính tắc
const xyz = ['x', 'y', 'z'];
export const PT = (P, u, t = 't') => R`\begin{cases} x = ${poly([[P[0], ''], [u[0], t]])} \\ y = ${poly([[P[1], ''], [u[1], t]])} \\ z = ${poly([[P[2], ''], [u[2], t]])} \end{cases}`;
export const CT = (P, u) => P.map((p, i) => R`\dfrac{${xyz[i]}${tm(-p, '')}}{${u[i]}}`).join(' = ');
// JS dùng trong verify
const VJS = 'const cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const par=(u,v)=>cr(u,v).every(x=>Math.abs(x)<1e-9);const dt=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];const sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];const onL=(L,M)=>par(sb(M,L[0]),L[1]);const same=(L1,L2)=>par(L1[1],L2[1])&&onL(L1,L2[0]);';
// trắc nghiệm có phương án là đường thẳng [P, u]; hiển thị bằng show(P, u)
function lineQ(c, ws, idx, show, okJS) {
  const all = [c, ...ws];
  if (all.some((L) => !nz(L[1]))) return null;
  const labs = all.map((L) => L$(show(L[0], L[1])));
  if (new Set(labs).size !== 4) return null;
  const o = place([labs[0], all[0]], ws.map((L, i) => [labs[i + 1], L]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${VJS}const P=${JSON.stringify(o.map((x) => x[1]))};const ok=(L)=>${okJS};return P.findIndex(ok);})()`) };
}
// trắc nghiệm có phương án là điểm
function pointQ(c, ws, idx, names, okJS) {
  const all = [c, ...ws];
  if (new Set(all.map(String)).size !== 4) return null;
  const o = place([String(c), c], ws.map((p) => [String(p), p]), idx); if (!o) return null;
  const labs = o.map((x, j) => L$(names ? P3(names[j], x[1]) : T3(x[1])));
  return { options: labs, answer: idx, pts: o.map((x) => x[1]),
    verify: idxVerify(labs, `(()=>{${VJS}const P=${JSON.stringify(o.map((x) => x[1]))};const ok=(M)=>${okJS};return P.findIndex(ok);})()`) };
}

export const T15 = [];
// 1. Vectơ chỉ phương đọc từ phương trình tham số (NB)
T15[0] = (n, idx) => {
  const u = vrand(5), P = vrand(5), k = pick([1, -1, 2, -2, 3]);
  if (!nz(u) || g3(u) !== 1 || u.filter((x) => x !== 0).length < 2 || !nz(P)) return null;
  const c = mul(k, u);
  const w = [P, u[1] !== 0 ? [u[0], -u[1], u[2]] : [-u[0], u[1], u[2]], [u[1], u[0], u[2]]];
  if (w.some((v) => !nz(v) || isPar(v, u))) return null;
  const labs = [c, ...w].map((v) => L$(R`\vec{u} = ${T3(v)}`));
  if (new Set(labs).size !== 4) return null;
  const o = place([labs[0], c], w.map((v, i) => [labs[i + 1], v]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${u},${P},${k}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${VJS}const u=${JSON.stringify(u)};return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>par(v,u));})()`),
    prompt: R`${OXYZ}vectơ nào dưới đây là một vectơ chỉ phương của đường thẳng $\Delta: ${PT(P, u)}$?`,
    explanation: R`Đường thẳng $\Delta$ đi qua điểm $${T3(P)}$ và có một vectơ chỉ phương $${T3(u)}$ (các hệ số của $t$). ${k === 1 ? R`Phương án $${T3(c)}$ chính là vectơ đó.` : R`Vectơ $${T3(c)} = ${kv(k, T3(u))}$ cũng là một vectơ chỉ phương của $\Delta$.`} Vectơ $${T3(P)}$ là tọa độ một điểm thuộc $\Delta$; các vectơ còn lại không cùng phương với $${T3(u)}$.` };
};
// 2. Điểm thuộc đường thẳng cho bởi phương trình chính tắc (NB, bấm máy được)
T15[1] = (n, idx) => {
  const u = vnz(4), P = vrand(4), t0 = pick([-2, -1, 1, 2]);
  if (g3(u) !== 1) return null;
  const M = add(P, mul(t0, u)), i = int(0, 2), e = [0, 0, 0]; e[i] = pick([1, -1]);
  const w = [add(M, e), [P[0] + t0 * u[0], P[1] + t0 * u[1], P[2] - t0 * u[2]], u];
  if (w.some((p) => isPar(sub(p, P), u))) return null;
  const q = pointQ(M, w, idx, ['E', 'F', 'H', 'K'], `onL([${JSON.stringify(P)},${JSON.stringify(u)}],M)`);
  if (!q) return null;
  const nm = ['E', 'F', 'H', 'K'][idx];
  return { ...q, pts: undefined, _mkey: `${u},${P},${t0}`,
    prompt: R`${OXYZ}điểm nào dưới đây thuộc đường thẳng $\Delta: ${CT(P, u)}$?`,
    explanation: R`Thay tọa độ điểm $${P3(nm, M)}$ vào phương trình: $${M.map((m, j) => R`\dfrac{${par0(m)} - ${par0(P[j])}}{${u[j]}}`).join(' = ')} = ${t0}$ nên $${nm} \in \Delta$. Với các điểm còn lại, ba tỉ số không bằng nhau.` };
};
// 3. Phương trình tham số của đường thẳng qua M có vectơ chỉ phương u (NB)
T15[2] = (n, idx) => {
  const M = vnz(4), u = vrand(4);
  if (!nz(u) || g3(u) !== 1 || u.filter((x) => x !== 0).length < 2 || isPar(M, u)) return null;
  const j = [0, 1, 2].find((i) => u[i] !== 0), uf = [...u]; uf[j] = -uf[j];
  const w = [[u, M], [mul(-1, M), u], [M, uf]];
  const q = lineQ([M, u], w, idx, PT, `same(L,[${JSON.stringify(M)},${JSON.stringify(u)}])`);
  return q && { ...q, _mkey: `${M},${u}`,
    prompt: R`${OXYZ}đường thẳng đi qua điểm $M${T3(M)}$ và có vectơ chỉ phương $\vec{u} = ${T3(u)}$ có phương trình tham số là`,
    explanation: R`Đường thẳng qua $M(x_0; y_0; z_0)$ có vectơ chỉ phương $(a; b; c)$ có phương trình tham số $x = x_0 + at$, $y = y_0 + bt$, $z = z_0 + ct$. Vậy phương trình cần tìm là $${PT(M, u)}$.` };
};
// 4. Phương trình chính tắc của đường thẳng qua hai điểm (NB)
T15[3] = (n, idx) => {
  const A = vnz(4), d = vnz(3), B = add(A, d);
  if (g3(d) !== 1 || !allNZ(B) || isPar(A, d) || isPar(B, d)) return null;
  const w = [[d, A], [A, B], [mul(-1, A), d]];
  if (!allNZ(w[0][1]) || !allNZ(w[1][1])) return null;
  const q = lineQ([A, d], w, idx, CT, `same(L,[${JSON.stringify(A)},${JSON.stringify(d)}])`);
  return q && { ...q, _mkey: `${A},${B}`,
    prompt: R`${OXYZ}cho hai điểm $A${T3(A)}$ và $B${T3(B)}$. Phương trình chính tắc của đường thẳng $AB$ là`,
    explanation: R`Đường thẳng $AB$ đi qua $A${T3(A)}$ và có vectơ chỉ phương $\overrightarrow{AB} = ${T3(d)}$, nên có phương trình chính tắc $${CT(A, d)}$.` };
};
// 5. Đường thẳng qua M vuông góc với mặt phẳng (NB)
T15[4] = (n, idx) => {
  const M = vnz(4), nn = vrand(4), dd = int(-7, 7);
  if (!nz(nn) || g3(nn) !== 1 || nn.filter((x) => x !== 0).length < 2 || isPar(M, nn)) return null;
  const j = [0, 1, 2].find((i) => nn[i] !== 0), nf = [...nn]; nf[j] = -nf[j];
  const w = [[nn, M], [mul(-1, M), nn], [M, nf]];
  const q = lineQ([M, nn], w, idx, PT, `same(L,[${JSON.stringify(M)},${JSON.stringify(nn)}])`);
  return q && { ...q, _mkey: `${M},${nn}`,
    prompt: R`${OXYZ}đường thẳng đi qua điểm $M${T3(M)}$ và vuông góc với mặt phẳng $(P): ${PL(nn, dd)}$ có phương trình tham số là`,
    explanation: R`Mặt phẳng $(P)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$. Đường thẳng vuông góc với $(P)$ nhận $\vec{n}$ làm vectơ chỉ phương, nên có phương trình $${PT(M, nn)}$.` };
};
// 6. Đường thẳng nào vuông góc với Δ (NB, bấm máy được)
T15[5] = (n, idx) => {
  const u = vnz(3), P = vrand(3);
  if (g3(u) !== 1) return null;
  const cands = [];
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let c = -4; c <= 4; c++) { const v = [a, b, c]; if (allNZ(v) && g3(v) === 1) cands.push(v); }
  const perp = cands.filter((v) => dt(v, u) === 0), np = cands.filter((v) => dt(v, u) !== 0 && !isPar(v, u));
  if (!perp.length) return null;
  const v = pick(perp), w1 = pick(np), w2 = pick(np), w3 = [v[0], -v[1], v[2]];
  if (dt(w3, u) === 0) return null;
  const pts = [vrand(3), vrand(3), vrand(3), vrand(3)];
  const all = [[pts[0], v], [pts[1], w1], [pts[2], w2], [pts[3], w3]];
  if (new Set(all.map((L) => String(L[1]))).size !== 4) return null;
  const q = lineQ(all[0], all.slice(1), idx, CT, `Math.abs(dt(L[1],${JSON.stringify(u)}))<1e-9`);
  return q && { ...q, _mkey: `${u},${v}`,
    prompt: R`${OXYZ}cho đường thẳng $\Delta: ${CT(P, u)}$. Đường thẳng nào dưới đây vuông góc với $\Delta$?`,
    explanation: R`$\Delta$ có vectơ chỉ phương $\vec{u} = ${T3(u)}$. Hai đường thẳng vuông góc khi tích vô hướng hai vectơ chỉ phương bằng $0$. Với $\vec{v} = ${T3(v)}$: $\vec{u} \cdot \vec{v} = ${u.map((x, i) => `${par0(x)}\\cdot ${par0(v[i])}`).join(' + ')} = 0$. Các phương án còn lại cho tích vô hướng khác $0$.` };
};
// 7. Giao điểm của đường thẳng với một mặt phẳng tọa độ (TH)
T15[6] = (n, idx) => {
  const k = int(0, 2), names = ['(Oyz)', '(Oxz)', '(Oxy)'], eqs = ['x = 0', 'y = 0', 'z = 0'];
  const u = vnz(3), t1 = pick([-3, -2, 2, 3]), B = vrand(4); B[k] = 0;
  if (g3(u) !== 1) return null;
  const A = sub(B, mul(t1, u)); // A + t1 u = B
  if (A[k] === 0 || Math.max(...A.map(Math.abs)) > 9) return null;
  const Bw = add(A, mul(-t1, u)), Ak = [...A]; Ak[k] = 0; const Bs = add(A, u);
  const q = pointQ(B, [Bw, Ak, Bs], idx, null, `Math.abs(M[${k}])<1e-9&&onL([${JSON.stringify(A)},${JSON.stringify(u)}],M)`);
  return q && { options: q.options, answer: q.answer, verify: q.verify, _mkey: `${A},${u},${k}`,
    prompt: R`${OXYZ}đường thẳng $d: ${PT(A, u)}$ cắt mặt phẳng $${names[k]}$ tại điểm có tọa độ là`,
    explanation: R`Mặt phẳng $${names[k]}$ có phương trình $${eqs[k]}$. Thay vào phương trình của $d$: $${poly([[A[k], ''], [u[k], 't']])} = 0$ ⇔ $t = ${t1}$. Giao điểm là $${T3(B)}$.` };
};
// 8. Vị trí tương đối của hai đường thẳng (TH); thứ tự phương án cố định, đáp án = trường hợp
T15[7] = (n, idx) => {
  const u1 = vnz(3), A1 = vrand(3);
  if (g3(u1) !== 1) return null;
  let u2, A2;
  if (idx <= 1) {
    u2 = mul(pick([2, -1, -2]), u1);
    A2 = idx === 1 ? add(A1, mul(pick([1, -1, 2]), u1)) : add(A1, pick([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]]));
    if (idx === 0 && isPar(sub(A2, A1), u1)) return null;
  } else {
    u2 = vrand(3); if (!nz(u2) || isPar(u1, u2) || g3(u2) !== 1) return null;
    const t0 = pick([-2, -1, 1, 2]), s0 = pick([-2, -1, 1, 2]);
    A2 = sub(add(A1, mul(t0, u1)), mul(s0, u2));
    if (idx === 3) { A2 = add(A2, pick([[1, 0, 0], [0, 1, 0], [0, 0, 1]])); if (dt(sub(A2, A1), cr(u1, u2)) === 0) return null; }
  }
  if (Math.max(...A2.map(Math.abs)) > 9) return null;
  const opts = ['Song song.', 'Trùng nhau.', 'Cắt nhau.', 'Chéo nhau.'];
  const c = cr(u1, u2), A12 = sub(A2, A1), m = dt(A12, c);
  const why = [R`$\vec{u}_2 = ${kv(u2[0] / u1[0], R`\vec{u}_1`)}$ (cùng phương) và điểm $A_1${T3(A1)} \in \Delta_1$ không thuộc $\Delta_2$ nên $\Delta_1 \parallel \Delta_2$.`,
    R`$\vec{u}_2 = ${kv(u2[0] / u1[0], R`\vec{u}_1`)}$ (cùng phương) và điểm $A_2${T3(A2)} \in \Delta_2$ cũng thuộc $\Delta_1$ nên hai đường thẳng trùng nhau.`,
    R`$[\vec{u}_1, \vec{u}_2] = ${T3(c)} \ne \vec{0}$, $\overrightarrow{A_1A_2} = ${T3(A12)}$ và $\overrightarrow{A_1A_2} \cdot [\vec{u}_1, \vec{u}_2] = 0$ nên hai đường thẳng cắt nhau.`,
    R`$[\vec{u}_1, \vec{u}_2] = ${T3(c)}$, $\overrightarrow{A_1A_2} = ${T3(A12)}$ và $\overrightarrow{A_1A_2} \cdot [\vec{u}_1, \vec{u}_2] = ${m} \ne 0$ nên hai đường thẳng chéo nhau.`][idx];
  return { options: opts, answer: idx, _mkey: `${A1},${u1},${A2},${u2}`,
    verify: idxVerify(opts, `(()=>{${VJS}const u1=${JSON.stringify(u1)},u2=${JSON.stringify(u2)},A1=${JSON.stringify(A1)},A2=${JSON.stringify(A2)};if(par(u1,u2))return onL([A1,u1],A2)?1:0;return Math.abs(dt(sb(A2,A1),cr(u1,u2)))<1e-9?2:3;})()`),
    prompt: R`${OXYZ}cho hai đường thẳng $\Delta_1: ${PT(A1, u1)}$ và $\Delta_2: ${PT(A2, u2, 's')}$. Vị trí tương đối của $\Delta_1$ và $\Delta_2$ là`,
    explanation: R`$\Delta_1$ qua $A_1${T3(A1)}$, có vectơ chỉ phương $\vec{u}_1 = ${T3(u1)}$; $\Delta_2$ qua $A_2${T3(A2)}$, có vectơ chỉ phương $\vec{u}_2 = ${T3(u2)}$. ${why}` };
};
// 9. Thực tế: viên đạn bay trong T giây trúng mục tiêu nào (TH)
T15[8] = (n, idx) => {
  const A = [int(0, 4), int(0, 4), int(1, 5)], v = [int(-3, 4), int(-3, 4), int(1, 6)], T = int(2, 4);
  if (v.filter((x) => x !== 0).length < 3) return null;
  const t1 = int(1, T), M = add(A, mul(t1, v));
  const far = add(A, mul(T + pick([1, 2]), v)), back = sub(A, v), off = add(M, pick([[1, 0, 0], [0, 1, 0], [0, -1, 0]]));
  const q = pointQ(M, [far, back, off], idx, ['M', 'N', 'P', 'Q'], `(()=>{const A=${JSON.stringify(A)},v=${JSON.stringify(v)};const t=(M[2]-A[2])/v[2];return t>0&&t<=${T}&&[0,1,2].every(i=>Math.abs(A[i]+t*v[i]-M[i])<1e-9);})()`);
  if (!q) return null;
  const nm = ['M', 'N', 'P', 'Q'];
  const tf = (p) => (p[2] - A[2]) / v[2];
  return { options: q.options, answer: q.answer, verify: q.verify, _mkey: `${A},${v},${T}`,
    prompt: R`Trong không gian $Oxyz$ (đơn vị trên mỗi trục là mét), một viên đạn được bắn ra từ điểm $A${T3(A)}$ và trong $${T}$ giây đầu, đầu đạn chuyển động thẳng với vectơ vận tốc (trên giây) không đổi $\vec{v} = ${T3(v)}$. Hỏi trong $${T}$ giây đó, viên đạn bắn trúng mục tiêu đặt tại điểm nào dưới đây?`,
    explanation: R`Sau $t$ giây ($0 < t \le ${T}$), đầu đạn ở vị trí $${PT(A, v)}$. Điểm $${nm[idx]}${T3(M)}$ ứng với $t = ${t1}$ nên bị bắn trúng. Điểm $${T3(far)}$ ứng với $t = ${tf(far)} > ${T}$, điểm $${T3(back)}$ ứng với $t = -1 < 0$; điểm $${T3(off)}$ không thuộc đường thẳng chứa đường đi của đầu đạn.` };
};
// 10. Tìm m để hai đường thẳng cắt nhau (VD)
T15[9] = (n, idx) => {
  const u1 = vnz(3), A1 = vrand(3), u2 = vnz(3);
  if (g3(u1) !== 1 || g3(u2) !== 1 || isPar(u1, u2)) return null;
  if (u1[0] * u2[1] - u1[1] * u2[0] === 0) return null;
  const t0 = pick([-2, -1, 1, 2]), s0 = pick([-2, -1, 1, 2]), I = add(A1, mul(t0, u1));
  const p = I[0] - u2[0] * s0, q0 = I[1] - u2[1] * s0, m = I[2] - u2[2] * s0;
  if (Math.abs(m) > 15 || Math.abs(p) > 9 || Math.abs(q0) > 9) return null;
  const q = numQ(m, [I[2] + u2[2] * s0, -m, I[2]], idx,
    `(()=>{const u1=${JSON.stringify(u1)},A1=${JSON.stringify(A1)},u2=${JSON.stringify(u2)};const D=u1[0]*(-u2[1])-(-u2[0])*u1[1];const bx=${p}-A1[0],by=${q0}-A1[1];const t=(bx*(-u2[1])-(-u2[0])*by)/D;const s=(u1[0]*by-u1[1]*bx)/D;return A1[2]+t*u1[2]-u2[2]*s;})()`);
  const z2 = R`m${tm(u2[2], 's')}`;
  return q && { ...q, _mkey: `${A1},${u1},${u2},${p},${q0}`,
    prompt: R`${OXYZ}cho hai đường thẳng $\Delta_1: ${PT(A1, u1)}$ và $\Delta_2: \begin{cases} x = ${poly([[p, ''], [u2[0], 's']])} \\ y = ${poly([[q0, ''], [u2[1], 's']])} \\ z = ${z2} \end{cases}$ ($m$ là tham số). Giá trị của $m$ để $\Delta_1$ và $\Delta_2$ cắt nhau là`,
    explanation: R`Hai vectơ chỉ phương $${T3(u1)}$ và $${T3(u2)}$ không cùng phương. $\Delta_1$ cắt $\Delta_2$ khi hệ $${poly([[A1[0], ''], [u1[0], 't']])} = ${poly([[p, ''], [u2[0], 's']])}$, $${poly([[A1[1], ''], [u1[1], 't']])} = ${poly([[q0, ''], [u2[1], 's']])}$, $${poly([[A1[2], ''], [u1[2], 't']])} = ${z2}$ có nghiệm. Hai phương trình đầu cho $t = ${t0}$, $s = ${s0}$; thay vào phương trình thứ ba: $${I[2]} = m${tm(u2[2] * s0, '')}$ ⇔ $m = ${m}$.` };
};
// 11. Đường thẳng qua M, song song với mặt phẳng (P) và vuông góc với d (VD)
T15[10] = (n, idx) => {
  const nn = vrand(3), ud = vnz(3), M = vnz(3), P0 = vrand(3), dd = int(-6, 6);
  if (!nz(nn) || g3(nn) !== 1 || nn.filter((x) => x !== 0).length < 2 || g3(ud) !== 1 || isPar(nn, ud)) return null;
  const c0 = cr(nn, ud), w = red(c0);
  if (w.filter((x) => x !== 0).length < 2 || Math.max(...w.map(Math.abs)) > 9 || isPar(M, w)) return null;
  if (dt(nn, M) + dd === 0) return null; // M ∉ (P) để đường thẳng song song (không nằm trong) (P)
  const wf = [w[0], -w[1], w[2]];
  const q = lineQ([M, w], [[M, nn], [M, ud], [M, isPar(wf, w) ? [-w[0], w[1], w[2]] : wf]], idx, PT, `same(L,[${JSON.stringify(M)},${JSON.stringify(w)}])`);
  return q && { ...q, _mkey: `${nn},${ud},${M}`,
    prompt: R`${OXYZ}cho mặt phẳng $(P): ${PL(nn, dd)}$ và đường thẳng $d: ${CT(P0, ud)}$. Đường thẳng $\Delta$ đi qua điểm $M${T3(M)}$, song song với $(P)$ và vuông góc với $d$ có phương trình là`,
    explanation: R`$(P)$ có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$, $d$ có vectơ chỉ phương $\vec{u}_d = ${T3(ud)}$. Vectơ chỉ phương của $\Delta$ vuông góc với cả $\vec{n}$ và $\vec{u}_d$ nên chọn $[\vec{n}, \vec{u}_d] = ${T3(c0)}$${String(c0) === String(w) ? '' : R`, hay $${T3(w)}$`}. Điểm $M \notin (P)$ nên $\Delta \parallel (P)$. Vậy $\Delta: ${PT(M, w)}$.` };
};
// 12. Thực tế: hai flycam bay thẳng, đường bay cắt nhau tại điểm nào (VD, hình)
function flyFig(F, A, B, v1, v2, t1, t2) {
  const E1 = add(A, mul(t1 + 1.2, v1)), E2 = add(B, mul(t2 + 1.2, v2));
  const pts = [[0, 0, 0], A, B, E1, E2, [A[0], A[1], 0], [B[0], B[1], 0]];
  const mx = Math.max(...pts.map((p) => p[0])) + 1.5, my = Math.max(...pts.map((p) => p[1])) + 1.5, mz = Math.max(...pts.map((p) => p[2])) + 1.2;
  pts.push([mx, 0, 0], [0, my, 0], [0, 0, mz]);
  const K = khung3d(pts, { W: 420, H: 330 });
  let g = K.head + K.line([0, 0, 0], [mx, 0, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, 0], [0, my, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, 0], [0, 0, mz], { arrow: true, w: 1.2 });
  g += K.text([mx, 0, 0], 'x', -12, 6, 'font-style="italic"') + K.text([0, my, 0], 'y', 0, 18, 'font-style="italic"') + K.text([0, 0, mz], 'z', 8, 4, 'font-style="italic"');
  g += K.line([A[0], A[1], 0], A, { dash: true, color: '#888', w: 1 }) + K.line([B[0], B[1], 0], B, { dash: true, color: '#888', w: 1 });
  const pre1 = add(A, mul(t1 + 0.9, v1)), pre2 = add(B, mul(t2 + 0.9, v2));
  g += K.line(A, E1, { color: '#1f4fa8', w: 2 }) + K.line(B, E2, { color: '#c0392b', w: 2 });
  g += K.line(pre1, E1, { color: '#1f4fa8', w: 1.2, arrow: true }) + K.line(pre2, E2, { color: '#c0392b', w: 1.2, arrow: true });
  g += K.dot(A, '#1f4fa8', 4) + K.dot(B, '#c0392b', 4) + K.text([0, 0, 0], 'O', -16, 4, 'font-style="italic"');
  g += K.text(A, 'A', -16, 4, 'font-style="italic"') + K.text(B, 'B', 8, 14, 'font-style="italic"');
  F.write(g + K.end);
}
T15[11] = (n, idx, F) => {
  const A = [int(0, 5), int(0, 3), int(1, 4)];
  const t1 = int(2, 4), t2 = int(2, 4);
  if (t1 === t2) return null;
  const v1 = [int(-1, 2), int(1, 3), int(0, 2)];
  const I = add(A, mul(t1, v1));
  const v2 = [int(-2, 2), int(-3, -1), int(-1, 2)];
  if (isPar(v1, v2) || v2.filter((x) => x !== 0).length < 2) return null;
  const B = sub(I, mul(t2, v2));
  if (B[2] < 1 || B[2] > 6 || Math.min(B[0], B[1]) < 0 || Math.max(B[0], B[1]) > 12 || B[1] <= A[1] + 2) return null;
  if (I[2] < 2 || I[2] > 12 || Math.min(I[0], I[1]) < 0 || Math.max(I[0], I[1]) > 12) return null;
  // bố cục hình: chiếu u = y − 0,5x, v = −z + 0,4x (như khung3d)
  const pj = (p) => [p[1] - 0.5 * p[0], -p[2] + 0.4 * p[0]], dd2 = (p, q) => Math.hypot(pj(p)[0] - pj(q)[0], pj(p)[1] - pj(q)[1]);
  const O3 = [0, 0, 0];
  if (dd2(A, O3) < 2 || dd2(B, O3) < 2 || dd2(I, O3) < 2 || dd2(A, B) < 3.5 || dd2(A, I) < 2.5 || dd2(B, I) < 2.5) return null;
  { const a = pj(sub(I, A)), b = pj(sub(I, B)); if (Math.abs(a[0] * b[1] - a[1] * b[0]) / (Math.hypot(...a) * Math.hypot(...b)) < 0.4) return null;
    if (a[1] > 0.6 * Math.hypot(...a) || b[1] > 0.6 * Math.hypot(...b)) return null; } // không chúc thẳng xuống trên hình
  { const ray = (X, d) => { const L = Math.hypot(...d), t = Math.max(0, (X[0] * d[0] + X[1] * d[1]) / L); return Math.hypot(X[0] - t * d[0] / L, X[1] - t * d[1] / L); };
    const ax = (p) => { const X = pj(p); return Math.min(ray(X, [1, 0]), ray(X, [0, -1]), ray(X, [-0.5, 0.4])); };
    if ([A, B, I].some((p) => ax(p) < 1) || [add(A, mul(t1 + 1.2, v1)), add(B, mul(t2 + 1.2, v2))].some((p) => ax(p) < 0.6)) return null; }
  const w1 = add(A, mul(t2, v1)), w2 = add(B, mul(t1, v2)), w3 = add(I, [0, 0, 1]);
  const q = pointQ(I, [w1, w2, w3], idx, null, `onL([${JSON.stringify(A)},${JSON.stringify(v1)}],M)&&onL([${JSON.stringify(B)},${JSON.stringify(v2)}],M)`);
  if (!q) return null;
  return { options: q.options, answer: q.answer, verify: q.verify, image: F.rel, _fig: () => flyFig(F, A, B, v1, v2, t1, t2), _mkey: `${A},${B},${v1},${v2}`,
    prompt: R`Trong không gian $Oxyz$ (đơn vị trên mỗi trục là mét), hai flycam lần lượt xuất phát cùng lúc từ $A${T3(A)}$ và $B${T3(B)}$, bay thẳng với vectơ vận tốc (trên giây) không đổi tương ứng là $\vec{v}_1 = ${T3(v1)}$ và $\vec{v}_2 = ${T3(v2)}$ (hình bên). Hai đường bay cắt nhau tại điểm`,
    explanation: R`Đường bay thứ nhất: $${PT(A, v1)}$, đường bay thứ hai: $${PT(B, v2, 's')}$. Giải hệ ta được $t = ${t1}$, $s = ${t2}$, nên hai đường bay cắt nhau tại $I${T3(I)}$. (Flycam thứ nhất qua $I$ sau $${t1}$ giây, flycam thứ hai sau $${t2}$ giây nên hai flycam không va chạm.)` };
};

// 13. Đúng/Sai: đọc thông tin từ phương trình chính tắc (NB)
T15[12] = (n, pat) => {
  const u = vnz(4), P = vrand(4), k = pick([2, -1, -2, 3]);
  if (g3(u) !== 1) return null;
  const ua = pat[0] ? mul(k, u) : [u[0], u[1], -u[2]];
  const Mt = add(P, mul(pick([1, -1, 2]), u)), Mf = add(Mt, [0, 0, 1]);
  const Pb = add(P, u), Pw = mul(-1, P);
  if (!nz(Pw) || String(Pw) === String(P)) return null;
  const cand = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) { const v = [a, b, c]; if (nz(v) && g3(v) === 1 && (dt(v, u) === 0) === pat[3]) cand.push(v); }
  if (!cand.length) return null;
  const w = pick(cand), Q0 = vrand(3);
  const opt = [
    R`a) Vectơ $${T3(ua)}$ là một vectơ chỉ phương của $\Delta$.`,
    R`b) Điểm $M${T3(pat[1] ? Mt : Mf)}$ thuộc $\Delta$.`,
    R`c) $\Delta$ có phương trình tham số $${PT(pat[2] ? Pb : Pw, u)}$`,
    R`d) $\Delta$ vuông góc với đường thẳng $d: ${PT(Q0, w, 's')}$`];
  return { answer: pat, options: opt, _mkey: `${u},${P}`,
    verify: `(()=>{${VJS}const L=[${JSON.stringify(P)},${JSON.stringify(u)}];return [par(${JSON.stringify(ua)},L[1]), onL(L,${JSON.stringify(pat[1] ? Mt : Mf)}), same(L,[${JSON.stringify(pat[2] ? Pb : Pw)},L[1]]), Math.abs(dt(${JSON.stringify(w)},L[1]))<1e-9];})()`,
    prompt: R`${OXYZ}cho đường thẳng $\Delta: ${CT(P, u)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`$\Delta$ đi qua $A${T3(P)}$ và có vectơ chỉ phương $\vec{u} = ${T3(u)}$. a) ${TF(pat[0])}. ${pat[0] ? R`$${T3(ua)} = ${kv(k, R`\vec{u}`)}$` : R`$${T3(ua)}$ không cùng phương với $\vec{u}$`}. b) ${TF(pat[1])}. ${pat[1] ? R`Ba tỉ số khi thay $M$ đều bằng nhau` : R`Thay tọa độ $M$, ba tỉ số không bằng nhau`}. c) ${TF(pat[2])}. ${pat[2] ? R`Điểm $${T3(Pb)}$ thuộc $\Delta$ (ứng với giá trị chung của các tỉ số bằng $1$) và vectơ chỉ phương là $\vec{u}$` : R`Điểm $${T3(Pw)}$ không thuộc $\Delta$`}. d) ${TF(pat[3])}. $d$ có vectơ chỉ phương $${T3(w)}$, $\vec{u} \cdot ${T3(w)} = ${dt(u, w)}$${pat[3] ? ' nên $\\Delta \\perp d$' : ''}.` };
};
// 14. Đúng/Sai: hình hộp chữ nhật, các đường chéo (TH, hình)
function hopFig(F, a, b, c) {
  const K = khung3d([[0, 0, 0], [a + 1.3, 0, 0], [0, b + 1.3, 0], [0, 0, c + 1.3], [a, b, c]], { W: 420, H: 330 });
  const V = { O: [0, 0, 0], A: [a, 0, 0], B: [a, b, 0], C: [0, b, 0], "O'": [0, 0, c], "A'": [a, 0, c], "B'": [a, b, c], "C'": [0, b, c] };
  let g = K.head + K.line(V.O, V.A, { dash: true }) + K.line(V.O, V.C, { dash: true }) + K.line(V.O, V["O'"], { dash: true });
  g += K.line(V.A, [a + 1.2, 0, 0], { arrow: true, w: 1.2 }) + K.line(V.C, [0, b + 1.2, 0], { arrow: true, w: 1.2 }) + K.line(V["O'"], [0, 0, c + 1.2], { arrow: true, w: 1.2 });
  for (const [p, q] of [['A', 'B'], ['B', 'C'], ["O'", "A'"], ["A'", "B'"], ["B'", "C'"], ["C'", "O'"], ['A', "A'"], ['B', "B'"], ['C', "C'"]]) g += K.line(V[p], V[q]);
  g += K.line(V.O, V["B'"], { dash: true, color: '#1f4fa8' }) + K.line(V.C, V["A'"], { dash: true, color: '#c0392b' });
  const off = { O: [-16, 4], A: [-6, 20], B: [4, 18], C: [4, 18], "O'": [-22, -4], "A'": [-24, 4], "B'": [6, 16], "C'": [6, -6] };
  for (const k of Object.keys(V)) g += K.text(V[k], k, off[k][0], off[k][1], 'font-style="italic"');
  g += K.text([a + 1.2, 0, 0], 'x', -14, 4, 'font-style="italic"') + K.text([0, b + 1.2, 0], 'y', 0, 18, 'font-style="italic"') + K.text([0, 0, c + 1.2], 'z', 8, 6, 'font-style="italic"');
  F.write(g + K.end);
}
T15[13] = (n, pat, F) => {
  const a = int(2, 6), b = int(2, 7), c = int(2, 6);
  if (new Set([a, b, c]).size < 3 || b < 0.8 * a || Math.max(a, b, c) > 3 * Math.min(a, b, c)) return null;
  { // hai đường chéo OB', CA' phải cắt nhau rõ trên hình (chiếu u = y − 0,5x, v = −z + 0,4x)
    const p1 = [b - 0.5 * a, -c + 0.4 * a], p2 = [-b - 0.5 * a, -c + 0.4 * a];
    if (Math.abs(p1[0] * p2[1] - p1[1] * p2[0]) / (Math.hypot(...p1) * Math.hypot(...p2)) < 0.45) return null; }
  const h = (v) => fr(Q(v, 2));
  const opt = [
    R`a) Đường thẳng $OB'$ có một vectơ chỉ phương là $${T3(pat[0] ? [a, b, c] : [a, c, b])}$.`,
    R`b) Đường thẳng $CA'$ có phương trình chính tắc $${CT([0, b, 0], [a, pat[1] ? -b : b, c])}$.`,
    R`c) Hai đường thẳng $OB'$ và $CA'$ cắt nhau tại điểm $I\left(${pat[2] ? h(a) : h(b)}; ${pat[2] ? h(b) : h(a)}; ${h(c)}\right)$.`,
    R`d) Hai đường thẳng ${pat[3] ? R`$AC$ và $O'B'$` : R`$AC$ và $A'C'$`} chéo nhau.`];
  const d3 = pat[3] ? [[a, 0, 0], [-a, b, 0], [0, 0, c], [a, b, 0]] : [[a, 0, 0], [-a, b, 0], [a, 0, c], [-a, b, 0]];
  return { answer: pat, options: opt, image: F.rel, _fig: () => hopFig(F, a, b, c), _mkey: `${a},${b},${c}`,
    verify: `(()=>{${VJS}const a=${a},b=${b},c=${c};const I=[${pat[2] ? `a/2,b/2` : `b/2,a/2`},c/2];const L1=[[0,0,0],[a,b,c]],L2=[[0,b,0],[a,-b,c]];const D=${JSON.stringify(d3)};return [par(${JSON.stringify(pat[0] ? [a, b, c] : [a, c, b])},[a,b,c]), same([[0,b,0],[a,${pat[1] ? -b : b},c]],L2), onL(L1,I)&&onL(L2,I), Math.abs(dt(sb(D[2],D[0]),cr(D[1],D[3])))>1e-9];})()`,
    prompt: R`${OXYZ}cho hình hộp chữ nhật $OABC.O'A'B'C'$ có $A(${a}; 0; 0)$, $C(0; ${b}; 0)$, $O'(0; 0; ${c})$ (hình bên). Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`Ta có $B(${a}; ${b}; 0)$, $A'(${a}; 0; ${c})$, $B'(${a}; ${b}; ${c})$, $C'(0; ${b}; ${c})$. a) ${TF(pat[0])}. $\overrightarrow{OB'} = (${a}; ${b}; ${c})$. b) ${TF(pat[1])}. $\overrightarrow{CA'} = (${a}; -${b}; ${c})$ nên $CA': ${CT([0, b, 0], [a, -b, c])}$. c) ${TF(pat[2])}. Hai đường chéo của hình hộp cắt nhau tại trung điểm $I\left(${h(a)}; ${h(b)}; ${h(c)}\right)$ của mỗi đường. d) ${TF(pat[3])}. ${pat[3] ? R`$\overrightarrow{AC} = (-${a}; ${b}; 0)$, $\overrightarrow{O'B'} = (${a}; ${b}; 0)$ không cùng phương; $\overrightarrow{AO'} = (-${a}; 0; ${c})$ và $\overrightarrow{AO'} \cdot [\overrightarrow{AC}, \overrightarrow{O'B'}] = ${-2 * a * b * c} \ne 0$ nên $AC$ và $O'B'$ chéo nhau` : R`$\overrightarrow{A'C'} = \overrightarrow{AC}$ và $A' \notin AC$ nên $AC \parallel A'C'$, không chéo nhau`}.` };
};
// 15. Đúng/Sai thực tế: hai con đường ở nút giao thông (VD)
T15[14] = (n, pat) => {
  const u1 = vrand(3), u2 = vnz(3);
  if (!nz(u1) || u1[2] === 0 || g3(u1) !== 1 || g3(u2) !== 1 || isPar(u1, u2)) return null;
  if ((dt(u1, u2) === 0) !== pat[0]) return null;
  const t1 = pick([-2, -1, 1, 2]), Bz = [int(-4, 4), int(-4, 4), 0], A1 = sub(Bz, mul(t1, u1));
  const t0 = pick([-1, 1, 2]), s0 = pick([-2, -1, 1]);
  let A2 = sub(add(A1, mul(t0, u1)), mul(s0, u2));
  if (pat[1]) { A2 = add(A2, pick([[1, 0, 0], [0, 1, 0], [0, 0, 1]])); if (dt(sub(A2, A1), cr(u1, u2)) === 0) return null; }
  if ([...A1, ...A2].some((x) => Math.abs(x) > 9)) return null;
  const Bw = add(Bz, [0, 1, 0]);
  const Mt = add(A2, mul(pick([1, -1]), u2)), Mf = add(Mt, [1, 0, 0]);
  const opt = [
    R`a) Hai con đường vuông góc với nhau.`,
    R`b) Nút giao thông trên là nút giao thông khác mức (hai đường thẳng $\Delta_1$, $\Delta_2$ chéo nhau).`,
    R`c) Đường thẳng $\Delta_1$ cắt mặt phẳng $(Oxy)$ tại điểm $${T3(pat[2] ? Bz : Bw)}$.`,
    R`d) Điểm $${T3(pat[3] ? Mt : Mf)}$ thuộc đường thẳng $\Delta_2$.`];
  const c = cr(u1, u2), A12 = sub(A2, A1);
  return { answer: pat, options: opt, _mkey: `${A1},${u1},${A2},${u2}`,
    verify: `(()=>{${VJS}const u1=${JSON.stringify(u1)},u2=${JSON.stringify(u2)},A1=${JSON.stringify(A1)},A2=${JSON.stringify(A2)};const t=-A1[2]/u1[2];const Bz=[A1[0]+t*u1[0],A1[1]+t*u1[1],0];return [Math.abs(dt(u1,u2))<1e-9, Math.abs(dt(sb(A2,A1),cr(u1,u2)))>1e-9, String(Bz)===String(${JSON.stringify(pat[2] ? Bz : Bw)}), onL([A2,u2],${JSON.stringify(pat[3] ? Mt : Mf)})];})()`,
    prompt: R`Tại một nút giao thông có hai con đường. Trên bản thiết kế, trong không gian $Oxyz$, hai con đường đó thuộc hai đường thẳng $\Delta_1: ${PT(A1, u1)}$ và $\Delta_2: ${CT(A2, u2)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`$\vec{u}_1 = ${T3(u1)}$, $\vec{u}_2 = ${T3(u2)}$, $A_1${T3(A1)} \in \Delta_1$, $A_2${T3(A2)} \in \Delta_2$. a) ${TF(pat[0])}. $\vec{u}_1 \cdot \vec{u}_2 = ${dt(u1, u2)}$. b) ${TF(pat[1])}. $[\vec{u}_1, \vec{u}_2] = ${T3(c)}$, $\overrightarrow{A_1A_2} = ${T3(A12)}$, $\overrightarrow{A_1A_2} \cdot [\vec{u}_1, \vec{u}_2] = ${dt(A12, c)}${pat[1] ? R` \ne 0$ nên hai đường thẳng chéo nhau` : R`$ nên hai đường thẳng cắt nhau (nút giao cùng mức)`}. c) ${TF(pat[2])}. $${poly([[A1[2], ''], [u1[2], 't']])} = 0$ ⇔ $t = ${t1}$, giao điểm là $${T3(Bz)}$. d) ${TF(pat[3])}. ${pat[3] ? 'Ba tỉ số khi thay tọa độ điểm đều bằng nhau' : 'Thay tọa độ điểm, ba tỉ số không bằng nhau'}.` };
};
// 16. Đúng/Sai: hai đường thẳng song song và mặt phẳng chứa chúng (TH)
T15[15] = (n, pat) => {
  const u = vnz(3), A1 = vrand(3), k = pick([2, -1, -2]), e = pick([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1]]);
  if (g3(u) !== 1) return null;
  const A2 = add(add(A1, mul(pick([1, -1]), u)), e);
  if (isPar(sub(A2, A1), u)) return null;
  const c0 = cr(u, sub(A2, A1)), nn = red(c0), D = -dt(nn, A1);
  if (D === 0 || Math.max(...nn.map(Math.abs)) > 12) return null;
  const sw = [u[1], u[0], u[2]]; if (isPar(sw, u)) return null;
  const uf = [u[0], u[1], -u[2]];
  const opt = [
    R`a) Vectơ $${T3(pat[0] ? mul(-k, u) : sw)}$ là một vectơ chỉ phương của $\Delta_2$.`,
    R`b) Hai đường thẳng $\Delta_1$ và $\Delta_2$ ${pat[1] ? 'song song với nhau' : 'trùng nhau'}.`,
    R`c) Mặt phẳng chứa hai đường thẳng $\Delta_1$ và $\Delta_2$ có phương trình $${PL(nn, pat[2] ? D : -D)}$.`,
    R`d) Đường thẳng đi qua gốc tọa độ $O$ và song song với $\Delta_1$ có phương trình tham số $${PT([0, 0, 0], pat[3] ? u : uf)}$`];
  return { answer: pat, options: opt, _mkey: `${A1},${u},${A2}`,
    verify: `(()=>{${VJS}const L1=[${JSON.stringify(A1)},${JSON.stringify(u)}],L2=[${JSON.stringify(A2)},${JSON.stringify(mul(k, u))}];const n=${JSON.stringify(nn)},d=${pat[2] ? D : -D};const onP=(M)=>Math.abs(dt(n,M)+d)<1e-9;const par2=par(L1[1],L2[1])&&!onL(L1,L2[0]);return [par(${JSON.stringify(pat[0] ? mul(-k, u) : sw)},L2[1]), ${pat[1] ? 'par2' : '!par2&&same(L1,L2)'}, onP(L1[0])&&onP(L2[0])&&Math.abs(dt(n,L1[1]))<1e-9, same([[0,0,0],${JSON.stringify(pat[3] ? u : uf)}],[[0,0,0],L1[1]])];})()`,
    prompt: R`${OXYZ}cho hai đường thẳng $\Delta_1: ${CT(A1, u)}$ và $\Delta_2: ${CT(A2, mul(k, u))}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`$\vec{u}_1 = ${T3(u)}$, $\vec{u}_2 = ${T3(mul(k, u))} = ${kv(k, R`\vec{u}_1`)}$. a) ${TF(pat[0])}. ${pat[0] ? R`$${T3(mul(-k, u))} = -\vec{u}_2$` : R`$${T3(sw)}$ không cùng phương với $\vec{u}_2$`}. b) ${TF(pat[1])}. $\vec{u}_1$, $\vec{u}_2$ cùng phương và $A_1${T3(A1)} \in \Delta_1$ không thuộc $\Delta_2$ nên $\Delta_1 \parallel \Delta_2$. c) ${TF(pat[2])}. $A_2${T3(A2)}$, $\overrightarrow{A_1A_2} = ${T3(sub(A2, A1))}$, $[\vec{u}_1, \overrightarrow{A_1A_2}] = ${T3(c0)}$; mặt phẳng qua $A_1$ có phương trình $${PL(nn, D)}$. d) ${TF(pat[3])}. Đường thẳng cần tìm qua $O$, nhận $\vec{u}_1 = ${T3(u)}$ làm vectơ chỉ phương.` };
};

// 17. Trả lời ngắn: điểm thuộc Δ có hoành độ cho trước (NB)
T15[16] = (n) => {
  const u = vnz(4), P = vrand(5), t0 = pick([-3, -2, 2, 3]);
  if (g3(u) !== 1) return null;
  const M = add(P, mul(t0, u)), ans = M[1] + M[2];
  return { answer: [String(ans)], _mkey: `${u},${P},${t0}`,
    verify: `(()=>{const P=${JSON.stringify(P)},u=${JSON.stringify(u)};const t=(${M[0]}-P[0])/u[0];return P[1]+t*u[1]+P[2]+t*u[2];})()`,
    prompt: R`${OXYZ}cho đường thẳng $\Delta: ${CT(P, u)}$. Điểm $M$ thuộc $\Delta$ có hoành độ bằng $${M[0]}$. Tính tổng tung độ và cao độ của điểm $M$.`,
    explanation: R`Đặt các tỉ số bằng $t$: $x = ${poly([[P[0], ''], [u[0], 't']])}$, $y = ${poly([[P[1], ''], [u[1], 't']])}$, $z = ${poly([[P[2], ''], [u[2], 't']])}$. Từ $x = ${M[0]}$ suy ra $t = ${t0}$, nên $M${T3(M)}$. Tổng tung độ và cao độ bằng $${M[1]} + ${par0(M[2])} = ${ans}$.` };
};
// 18. Trả lời ngắn: tìm m để hai đường thẳng vuông góc (NB)
T15[17] = (n) => {
  const u1 = vnz(4), A1 = vrand(3), A2 = vrand(3), p = intNZ(-5, 5), q0 = intNZ(-4, 4), r = int(-4, 4);
  if (g3(u1) !== 1) return null;
  const num = -(u1[1] * q0 + u1[2] * r);
  if (num % u1[0] !== 0) return null;
  const m = num / u1[0] - p; if (Math.abs(m) > 25) return null;
  const xs = R`(m ${p > 0 ? '+' : '-'} ${Math.abs(p)})s`;
  return { answer: [String(m)], _mkey: `${u1},${p},${q0},${r}`,
    verify: `(()=>{for(let m=-60;m<=60;m++){if(${u1[0]}*(m+(${p}))+${u1[1]}*(${q0})+${u1[2]}*(${r})===0)return m;}return null;})()`,
    prompt: R`${OXYZ}cho hai đường thẳng $\Delta_1: ${CT(A1, u1)}$ và $\Delta_2: \begin{cases} x = ${A2[0] === 0 ? xs : `${A2[0]} + ${xs}`} \\ y = ${poly([[A2[1], ''], [q0, 's']])} \\ z = ${poly([[A2[2], ''], [r, 's']])} \end{cases}$. Tìm $m$ để $\Delta_1$ vuông góc với $\Delta_2$.`,
    explanation: R`$\vec{u}_1 = ${T3(u1)}$, $\vec{u}_2 = (m ${p > 0 ? '+' : '-'} ${Math.abs(p)}; ${q0}; ${r})$. $\Delta_1 \perp \Delta_2$ ⇔ $\vec{u}_1 \cdot \vec{u}_2 = 0$ ⇔ $${u1[0] === 1 ? '' : u1[0] === -1 ? '-' : u1[0]}(m ${p > 0 ? '+' : '-'} ${Math.abs(p)})${(u1[1] < 0 ? ' - ' : ' + ') + Math.abs(u1[1]) + '\\cdot ' + par0(q0)}${(u1[2] < 0 ? ' - ' : ' + ') + Math.abs(u1[2]) + '\\cdot ' + par0(r)} = 0$ ⇔ $m = ${m}$.` };
};
// 19. Trả lời ngắn thực tế: tấm bìa che tầm nhìn — khoảng cách từ giao điểm D đến tâm O (TH)
T15[18] = (n) => {
  const D = [int(-6, 6), int(-6, 6), 0], w = [int(-2, 2), int(-2, 2), int(2, 4)], s1 = int(1, 2), s2 = int(2, 3);
  if (w[0] === 0 && w[1] === 0) return null; // MN không thẳng đứng
  const M = sub(D, mul(s1, w)), N = add(D, mul(s2, w));
  const r2 = D[0] ** 2 + D[1] ** 2, od = Math.sqrt(r2), ans = Math.round(od * 10) / 10;
  if (r2 < 4 || Math.abs(od * 10 - Math.floor(od * 10) - 0.5) < 0.03 || [...M, ...N].some((x) => Math.abs(x) > 12)) return null;
  return { answer: Number.isInteger(ans) ? [String(ans)] : [dot(ans), comma(ans)], _mkey: `${M},${N}`,
    verify: `(()=>{const M=${JSON.stringify(M)},N=${JSON.stringify(N)};const t=-M[2]/(N[2]-M[2]);const D=[M[0]+t*(N[0]-M[0]),M[1]+t*(N[1]-M[1])];return Math.round(Math.hypot(D[0],D[1])*10)/10;})()`,
    prompt: R`Trong không gian $Oxyz$ (đơn vị: dm), mắt một người quan sát đặt ở điểm $M${T3(M)}$ và vật cần quan sát đặt tại điểm $N${T3(N)}$. Một tấm bìa chắn đường truyền ánh sáng có dạng hình tròn tâm $O(0; 0; 0)$ đặt trong mặt phẳng $(Oxy)$. Đường thẳng $MN$ cắt mặt phẳng $(Oxy)$ tại điểm $D$. Tính độ dài đoạn $OD$ (đơn vị: dm, làm tròn kết quả đến hàng phần mười).`,
    explanation: R`$\overrightarrow{MN} = ${T3(sub(N, M))}$, đường thẳng $MN$: $${PT(M, sub(N, M))}$. Giao với $(Oxy)$: $${poly([[M[2], ''], [N[2] - M[2], 't']])} = 0$ ⇔ $t = ${fr(Q(-M[2], N[2] - M[2]))}$, nên $D${T3(D)}$. Do đó $OD = \sqrt{${r2}} ${Number.isInteger(od) ? '=' : '\\approx'} ${dn(ans)}$ (dm). (Tấm bìa che tầm nhìn khi bán kính của nó lớn hơn $OD$.)` };
};
// 20. Trả lời ngắn: giao điểm của đường thẳng với mặt phẳng (TH)
T15[19] = (n) => {
  const u = vrand(3), nn = vrand(3), I = vrand(4), t1 = pick([-3, -2, -1, 1, 2, 3]);
  if (!nz(u) || g3(u) !== 1 || !nz(nn) || g3(nn) !== 1 || dt(u, nn) === 0 || nn.filter((x) => x !== 0).length < 2) return null;
  const A = sub(I, mul(t1, u)), D = -dt(nn, I), ans = I[0] + I[1] + I[2];
  if (Math.max(...A.map(Math.abs)) > 9) return null;
  return { answer: [String(ans)], _mkey: `${A},${u},${nn}`,
    verify: `(()=>{const A=${JSON.stringify(A)},u=${JSON.stringify(u)},n=${JSON.stringify(nn)},D=${D};const t=-(n[0]*A[0]+n[1]*A[1]+n[2]*A[2]+D)/(n[0]*u[0]+n[1]*u[1]+n[2]*u[2]);return A[0]+A[1]+A[2]+t*(u[0]+u[1]+u[2]);})()`,
    prompt: R`${OXYZ}đường thẳng $d: ${PT(A, u)}$ cắt mặt phẳng $(P): ${PL(nn, D)}$ tại điểm $I(a; b; c)$. Tính $a + b + c$.`,
    explanation: R`Thay $x = ${poly([[A[0], ''], [u[0], 't']])}$, $y = ${poly([[A[1], ''], [u[1], 't']])}$, $z = ${poly([[A[2], ''], [u[2], 't']])}$ vào phương trình $(P)$: $${dt(nn, u) === 1 ? '' : dt(nn, u) === -1 ? '-' : dt(nn, u)}t${tm(dt(nn, A) + D, '')} = 0$ ⇔ $t = ${t1}$. Vậy $I${T3(I)}$ và $a + b + c = ${ans}$.` };
};
// 21. Trả lời ngắn thực tế: tia nắng qua đỉnh cột chạm bức tường (VD, hình)
// bức tường: đoạn quanh H theo trục x, không phủ lên cây cột trên hình (chiếu u = y − 0,5x)
const tuong = (p, q, w) => { const Hx = p * w / q; return { Hx, x0: Hx - 2, x1: Math.min(Hx + 2, 2 * w - 1.6) }; };
function nangFig(F, h, p, q, w, zH) {
  const { x0, x1 } = tuong(p, q, w);
  const pts = [[0, 0, 0], [0, 0, h + 1], [p, q, 0], [p + 1, 0, 0], [0, q + 1.5, 0], [x0, w, h + 1], [x1, w, 0]];
  const K = khung3d(pts, { W: 420, H: 330 });
  const xm = p + 1.2, ym = q + 1.2, zm = h + 1.2;
  let g = K.head + K.poly([[x0, w, 0], [x1, w, 0], [x1, w, h + 0.6], [x0, w, h + 0.6]], '#e9dcc4', 0.85);
  g += K.line([x0, w, 0], [x1, w, 0], { color: '#8a6d3b' }) + K.line([x1, w, 0], [x1, w, h + 0.6], { color: '#8a6d3b' }) + K.line([x0, w, h + 0.6], [x1, w, h + 0.6], { color: '#8a6d3b' }) + K.line([x0, w, 0], [x0, w, h + 0.6], { color: '#8a6d3b' });
  g += K.line([0, 0, 0], [xm, 0, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, 0], [0, ym, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, 0], [0, 0, zm], { arrow: true, w: 1.2 });
  g += K.line([0, 0, 0], [0, 0, h], { color: '#7a5230', w: 4 });
  const Hp = [p * w / q, w, zH];
  g += K.line([0, 0, h], Hp, { color: '#e08a00', w: 2 }) + K.line(Hp, [p, q, 0], { dash: true, color: '#e08a00', w: 1.4 });
  g += K.dot([0, 0, h], '#000', 3.5) + K.dot(Hp, '#c0392b', 4) + K.dot([p, q, 0], '#000', 3.5);
  g += K.text([0, 0, h], 'A', -18, 4, 'font-style="italic"') + K.text(Hp, 'H', 8, -6, 'font-style="italic"') + K.text([p, q, 0], "A'", 6, 16, 'font-style="italic"') + K.text([0, 0, 0], 'O', -16, 14, 'font-style="italic"');
  g += K.text([xm, 0, 0], 'x', -12, 6, 'font-style="italic"') + K.text([0, ym, 0], 'y', 0, 18, 'font-style="italic"') + K.text([0, 0, zm], 'z', 8, 4, 'font-style="italic"');
  F.write(g + K.end);
}
T15[20] = (n, _k, F) => {
  const h = int(4, 8), p = int(2, 6), q = int(5, 10), w = int(2, q - 2);
  const zH = h * (1 - w / q), ans = Math.round(zH * 10) / 10;
  { const { Hx, x1 } = tuong(p, q, w); if (x1 < Hx + 1 || zH - 0.4 * Hx < 0.8) return null; }
  if (zH < 1 || Math.abs(zH * 10 - Math.floor(zH * 10) - 0.5) < 0.02 || comma(ans).length > 4) return null;
  return { answer: Number.isInteger(ans) ? [String(ans)] : [dot(ans), comma(ans)], image: F.rel, _fig: () => nangFig(F, h, p, q, w, zH), _mkey: `${h},${p},${q},${w}`,
    verify: `(()=>{const A=[0,0,${h}],u=[${p},${q},${-h}];const t=${w}/u[1];return Math.round((A[2]+t*u[2])*10)/10;})()`,
    prompt: R`Trên mặt đất phẳng có một cây cột thẳng đứng cao $${h}$ m, chân cột đặt tại $O$. Chọn hệ trục $Oxyz$ có mặt phẳng $(Oxy)$ là mặt đất, tia $Oz$ chứa cây cột, đơn vị đo là mét. Tại một thời điểm, nếu không bị che thì bóng của đỉnh cột $A$ trên mặt đất là điểm $A'(${p}; ${q}; 0)$. Tuy nhiên, phía trước có một bức tường thẳng đứng nằm trong mặt phẳng $y = ${w}$ nên tia nắng đi qua đỉnh cột chạm vào tường tại điểm $H$ (hình bên). Tính độ cao (mét) của điểm $H$ so với mặt đất (làm tròn kết quả đến hàng phần mười).`,
    explanation: R`$A(0; 0; ${h})$, tia nắng qua $A$ có vectơ chỉ phương $\overrightarrow{AA'} = (${p}; ${q}; -${h})$, phương trình $${PT([0, 0, h], [p, q, -h])}$. Điểm $H$ thuộc mặt phẳng $y = ${w}$: $${q}t = ${w}$ ⇔ $t = ${fr(Q(w, q))}$. Độ cao của $H$: $z = ${h} - ${h}\cdot ${fr(Q(w, q))} = ${fr(Q(h * (q - w), q))}${Number.isInteger(zH) ? '' : ` ${Math.abs(zH - ans) < 1e-9 ? '=' : '\\approx'} ${dn(ans)}`}$ (m).` };
};
// 22. Trả lời ngắn: hình chiếu vuông góc của điểm trên đường thẳng (VD)
T15[21] = (n) => {
  const u = vrand(3), P = vrand(4), t0 = pick([-2, -1, 1, 2, 3]), r = vrand(2);
  if (!nz(u) || g3(u) !== 1 || u.filter((x) => x !== 0).length < 2) return null;
  const wv = cr(u, r); if (!nz(wv) || Math.max(...wv.map(Math.abs)) > 6) return null;
  const H = add(P, mul(t0, u)), A = add(H, wv), ans = H[0] + H[1] + H[2];
  if (Math.max(...A.map(Math.abs)) > 12) return null;
  const AP = sub(P, A);
  return { answer: [String(ans)], _mkey: `${P},${u},${A}`,
    verify: `(()=>{const P=${JSON.stringify(P)},u=${JSON.stringify(u)},A=${JSON.stringify(A)};const t=((A[0]-P[0])*u[0]+(A[1]-P[1])*u[1]+(A[2]-P[2])*u[2])/(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);return P[0]+P[1]+P[2]+t*(u[0]+u[1]+u[2]);})()`,
    prompt: R`${OXYZ}cho điểm $A${T3(A)}$ và đường thẳng $d: ${PT(P, u)}$. Đường thẳng $\Delta$ đi qua $A$, cắt và vuông góc với $d$ tại điểm $H(a; b; c)$. Tính $a + b + c$.`,
    explanation: R`$H \in d$ nên $H(${poly([[P[0], ''], [u[0], 't']])}; ${poly([[P[1], ''], [u[1], 't']])}; ${poly([[P[2], ''], [u[2], 't']])})$, $\overrightarrow{AH} = (${poly([[AP[0], ''], [u[0], 't']])}; ${poly([[AP[1], ''], [u[1], 't']])}; ${poly([[AP[2], ''], [u[2], 't']])})$. $AH \perp d$ ⇔ $\overrightarrow{AH} \cdot \vec{u} = 0$ ⇔ $${len2(u)}t${tm(dt(AP, u), '')} = 0$ ⇔ $t = ${t0}$. Vậy $H${T3(H)}$ và $a + b + c = ${ans}$.` };
};

export const META15 = [
  ['mcq', 'NB', false, false], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', true, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', false, false],
];

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META15, T: T15, hinhDir: resolve(here, '..', 'hinh', 'bai-15'), hinhRel: '../hinh/bai-15',
    head: { grade: 12, chapter: 'Chương V. Phương pháp tọa độ trong không gian', topic: 'Bài 15. Phương trình đường thẳng trong không gian', level: 'kha' },
    slugBase: 'toan12-bai15-phuong-trinh-duong-thang', titleBase: 'Bài 15. Phương trình đường thẳng trong không gian',
    desc: 'Đề bài tập về nhà Bài 15 (Phương trình đường thẳng trong không gian), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261216) });
}
