#!/usr/bin/env node
// Sinh 20 đề cho Toán 12 · Bài 14. Phương trình mặt phẳng (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-12/theo-bai/sinh-de/bai-14.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-12/theo-bai/hinh/bai-14/. Khuôn xuất ra (T14) để đề ôn tập chương V dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R, pick, int, intNZ, rnd, TF, dn, dot, comma, Q, fr, fv, gcd, poly, place, numQ, idxVerify, build } from './chung-12.mjs';
import { sub, add, mul, cr, dt, nz, isPar, red, len2, pyth, PYTH, T3, PL, tm, sqrtFrac, DIST_JS, khung3d } from './khong-gian.mjs';

const L$ = (s) => `$${s}$`;
const OXYZ = R`Trong không gian $Oxyz$, `;
const vecJS = 'const cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const par=(u,v)=>cr(u,v).every(x=>Math.abs(x)<1e-9);const dt=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];const on=(p,M)=>Math.abs(dt(p[0],M)+p[1])<1e-9;';
// trắc nghiệm có phương án là phương trình mặt phẳng [n, d]; ok(p) (chuỗi JS) đúng với đúng một phương án
function planeQ(c, ws, idx, okJS) {
  const all = [c, ...ws];
  if (all.some((p) => !nz(p[0]))) return null;
  const labs = all.map((p) => L$(PL(p[0], p[1])));
  if (new Set(labs).size !== 4) return null;
  const o = place([labs[0], all[0]], ws.map((p, i) => [labs[i + 1], p]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${vecJS}const P=${JSON.stringify(o.map((x) => x[1]))};const ok=(p)=>${okJS};return P.findIndex(ok);})()`) };
}
const ptStr = (name, v) => R`${name}${T3(v)}`;
const par0 = (v) => (v < 0 ? `(${v})` : String(v));
// k·v ở dạng chữ: 2v, -v, v
const kv = (k, v) => (k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`);
// biểu thức a1·v1 + a2·v2 + a3·v3 (+ d), hiện đủ hệ số kể cả ±1
const subs = (a, v, d) => a.map((c, i) => (i === 0 ? (c < 0 ? '-' : '') : (c < 0 ? ' - ' : ' + ')) + Math.abs(c) + '\\cdot ' + par0(v[i])).join('') + (d === undefined || d === 0 ? '' : (d < 0 ? ' - ' : ' + ') + Math.abs(d));
// (x - a) với a = 0 thì chỉ là x
const sh = (x, a) => (a === 0 ? x : `(${x}${tm(-a, '')})`);

export const T14 = [];
// 1. Vectơ pháp tuyến đọc từ phương trình (NB)
T14[0] = (n, idx) => {
  const nn = [intNZ(-5, 5), int(-5, 5), intNZ(-5, 5)], d = intNZ(-9, 9), k = pick([1, -1, 2, -2, 3]);
  if (gcd(gcd(Math.abs(nn[0]), Math.abs(nn[1])), Math.abs(nn[2])) !== 1) return null;
  const c = mul(k, nn);
  const w = [[nn[0], nn[1], d], [nn[1], nn[2], d], nn[1] !== 0 ? [nn[0], -nn[1], nn[2]] : [-nn[0], nn[1], nn[2]]];
  if (w.some((v) => isPar(v, nn) || !nz(v))) return null;
  const labs = [c, ...w].map((v) => L$(R`\vec{n} = ${T3(v)}`));
  if (new Set(labs).size !== 4) return null;
  const o = place([labs[0], c], w.map((v, i) => [labs[i + 1], v]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${nn},${d},${k}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${vecJS}const n=${JSON.stringify(nn)};return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>par(v,n));})()`),
    prompt: R`${OXYZ}vectơ nào dưới đây là một vectơ pháp tuyến của mặt phẳng $(P): ${PL(nn, d)}$?`,
    explanation: R`Mặt phẳng $(P)$ có một vectơ pháp tuyến là $${T3(nn)}$; mọi vectơ $k${T3(nn)}$ với $k \ne 0$ cũng là vectơ pháp tuyến của $(P)$. ${k === 1 ? R`Phương án $${T3(c)}$ chính là vectơ pháp tuyến đó.` : R`Ta có $${T3(c)} = ${kv(k, T3(nn))}$.`} Các vectơ còn lại không cùng phương với $${T3(nn)}$.` };
};
// 2. Điểm thuộc mặt phẳng (NB, bấm máy được)
T14[1] = (n, idx) => {
  const nn = [intNZ(-4, 4), intNZ(-4, 4), intNZ(-4, 4)], M = [int(-4, 4), int(-4, 4), int(-4, 4)];
  const d = -dt(nn, M), i = int(0, 2), sg = pick([1, -1]);
  if (gcd(gcd(Math.abs(nn[0]), Math.abs(nn[1])), Math.abs(nn[2])) !== 1) return null;
  const e = [0, 0, 0]; e[i] = sg;
  const w = [add(M, e), mul(-1, M), [M[1], M[0], M[2]]];
  if (w.some((p) => dt(nn, p) + d === 0)) return null;
  const all = [M, ...w];
  if (new Set(all.map(String)).size !== 4) return null;
  const o = place([String(M), M], w.map((p) => [String(p), p]), idx); if (!o) return null;
  const names = ['E', 'F', 'H', 'K'];
  const labs = o.map((x, j) => L$(ptStr(names[j], x[1])));
  return { options: labs, answer: idx, _mkey: `${nn},${M}`,
    verify: idxVerify(labs, `(()=>{const P=${JSON.stringify(o.map((x) => x[1]))};return P.findIndex(p=>${nn[0]}*p[0]+${nn[1]}*p[1]+${nn[2]}*p[2]+${d}===0);})()`),
    prompt: R`${OXYZ}điểm nào dưới đây thuộc mặt phẳng $(P): ${PL(nn, d)}$?`,
    explanation: R`Thay tọa độ điểm $${ptStr(names[idx], M)}$ vào phương trình: $${subs(nn, M, d)} = 0$ nên $${names[idx]} \in (P)$. Thay các điểm còn lại đều được vế trái khác $0$.` };
};
// 3. Mặt phẳng qua M có vectơ pháp tuyến cho trước (NB)
T14[2] = (n, idx) => {
  const nn = [intNZ(-5, 5), int(-5, 5), intNZ(-5, 5)], M = [intNZ(-4, 4), intNZ(-4, 4), intNZ(-4, 4)];
  const d = -dt(nn, M), j = int(0, 2);
  if (d === 0 || nn[j] === 0 || isPar(M, nn)) return null;
  const w = [[nn, -d], [M, -dt(M, nn)], [nn, d + 2 * nn[j] * M[j]]];
  const q = planeQ([nn, d], w, idx, `par(p[0],${JSON.stringify(nn)})&&on(p,${JSON.stringify(M)})`);
  return q && { ...q, _mkey: `${nn},${M}`,
    prompt: R`${OXYZ}mặt phẳng đi qua điểm $M${T3(M)}$ và có vectơ pháp tuyến $\vec{n} = ${T3(nn)}$ có phương trình là`,
    explanation: R`Phương trình mặt phẳng: $${poly([[nn[0], sh('x', M[0])], [nn[1], sh('y', M[1])], [nn[2], sh('z', M[2])]])} = 0$ ⇔ $${PL(nn, d)}$.` };
};
// 4. Tích có hướng của hai vectơ (NB, bấm máy được)
T14[3] = (n, idx) => {
  const u = [int(-3, 3), int(-3, 3), int(-3, 3)], v = [int(-3, 3), int(-3, 3), int(-3, 3)];
  const c = cr(u, v);
  if (!nz(u) || !nz(v) || !nz(c) || c.filter((x) => x !== 0).length < 2) return null;
  const w = [mul(-1, c), [u[0] * v[0], u[1] * v[1], u[2] * v[2]].map((x) => x + 0), c[1] !== 0 ? [c[0], -c[1], c[2]] : [-c[0], c[1], c[2]]];
  const labs = [c, ...w].map((x) => L$(T3(x)));
  if (new Set(labs).size !== 4) return null;
  const o = place([labs[0], c], w.map((x, i) => [labs[i + 1], x]), idx); if (!o) return null;
  const det = (a, b, c2, d2) => `\\begin{vmatrix} ${a} & ${b} \\\\ ${c2} & ${d2} \\end{vmatrix}`;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${u},${v}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${vecJS}const c=cr(${JSON.stringify(u)},${JSON.stringify(v)});return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(x=>x.every((t,i)=>t===c[i]));})()`),
    prompt: R`${OXYZ}cho hai vectơ $\vec{u} = ${T3(u)}$ và $\vec{v} = ${T3(v)}$. Tọa độ của vectơ $[\vec{u}, \vec{v}]$ là`,
    explanation: R`$[\vec{u}, \vec{v}] = \left(${det(u[1], u[2], v[1], v[2])}; ${det(u[2], u[0], v[2], v[0])}; ${det(u[0], u[1], v[0], v[1])}\right) = ${T3(c)}$. Phương án $${T3(mul(-1, c))}$ là $[\vec{v}, \vec{u}]$.` };
};
// 5. Phương trình mặt phẳng theo đoạn chắn (NB, hình)
function chanFig(F, a, b, c) {
  const K = khung3d([[0, 0, 0], [a + 1.4, 0, 0], [0, b + 1.4, 0], [0, 0, c + 1.4]], { W: 400, H: 320 });
  const O = [0, 0, 0], A = [a, 0, 0], B = [0, b, 0], C = [0, 0, c];
  let g = K.head + K.poly([A, B, C], '#cfe3f5', 0.85);
  g += K.line(O, [a + 1.2, 0, 0], { arrow: true }) + K.line(O, [0, b + 1.2, 0], { arrow: true }) + K.line(O, [0, 0, c + 1.2], { arrow: true });
  g += K.line(A, B, { color: '#1f4fa8', w: 2 }) + K.line(B, C, { color: '#1f4fa8', w: 2 }) + K.line(C, A, { color: '#1f4fa8', w: 2 });
  g += K.dot(A) + K.dot(B) + K.dot(C);
  g += K.text([a + 1.2, 0, 0], 'x', -14, 4, 'font-style="italic"') + K.text([0, b + 1.2, 0], 'y', 4, 20, 'font-style="italic"') + K.text([0, 0, c + 1.2], 'z', 8, 6, 'font-style="italic"');
  g += K.text(O, 'O', 6, -6, 'font-style="italic"');
  g += K.text(A, `A(${a}; 0; 0)`, 10, 18, 'font-size="15"') + K.text(B, `B(0; ${b}; 0)`, 4, -10, 'font-size="15"') + K.text(C, `C(0; 0; ${c})`, 9, -4, 'font-size="15"');
  F.write(g + K.end);
}
T14[4] = (n, idx, F) => {
  const a = int(1, 6), b = int(1, 6), c = int(1, 6);
  if (a === b && b === c) return null;
  const fx = (p, v) => (p === 1 ? v : R`\dfrac{${v}}{${p}}`);
  const [s1, s2] = a !== b ? ['a', 'b'] : ['b', 'c'];
  const sw = { a, b, c }; const t = sw[s1]; sw[s1] = sw[s2]; sw[s2] = t;
  const opts = [
    [L$(`${fx(a, 'x')} + ${fx(b, 'y')} + ${fx(c, 'z')} = 1`), [[1 / a, 1 / b, 1 / c], -1]],
    [L$(`${fx(a, 'x')} + ${fx(b, 'y')} + ${fx(c, 'z')} = 0`), [[1 / a, 1 / b, 1 / c], 0]],
    [L$(`${poly([[a, 'x'], [b, 'y'], [c, 'z']])} = 1`), [[a, b, c], -1]],
    [L$(`${fx(sw.a, 'x')} + ${fx(sw.b, 'y')} + ${fx(sw.c, 'z')} = 1`), [[1 / sw.a, 1 / sw.b, 1 / sw.c], -1]],
  ];
  if (new Set(opts.map((x) => x[0])).size !== 4) return null;
  const o = place(opts[0], opts.slice(1), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, image: F.rel, _fig: () => chanFig(F, a, b, c), _mkey: `${a},${b},${c}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{const P=${JSON.stringify(o.map((x) => x[1]))};const on=(p,M)=>Math.abs(p[0][0]*M[0]+p[0][1]*M[1]+p[0][2]*M[2]+p[1])<1e-9;return P.findIndex(p=>on(p,[${a},0,0])&&on(p,[0,${b},0])&&on(p,[0,0,${c}]));})()`),
    prompt: R`${OXYZ}cho ba điểm $A(${a}; 0; 0)$, $B(0; ${b}; 0)$, $C(0; 0; ${c})$ (hình bên). Phương trình mặt phẳng $(ABC)$ là`,
    explanation: R`Mặt phẳng cắt ba trục tại $A(a; 0; 0)$, $B(0; b; 0)$, $C(0; 0; c)$ có phương trình đoạn chắn $\dfrac{x}{a} + \dfrac{y}{b} + \dfrac{z}{c} = 1$. Với $a = ${a}$, $b = ${b}$, $c = ${c}$: $(ABC): ${fx(a, 'x')} + ${fx(b, 'y')} + ${fx(c, 'z')} = 1$.` };
};
// 6. Khoảng cách từ điểm đến mặt phẳng (NB, bấm máy được)
T14[5] = (n, idx) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), d = intNZ(-9, 9), M = [int(-4, 4), int(-4, 4), int(-4, 4)];
  const num = Math.abs(dt(nn, M) + d), alt = Math.abs(dt(nn, M) - d);
  if (num === 0) return null;
  const q = numQ(Q(num, L), [num, Q(num, L * L), Q(alt, L)], idx, `(()=>{${DIST_JS}return dst(${JSON.stringify(nn)},${d},${JSON.stringify(M)});})()`);
  return q && { ...q, _mkey: `${nn},${d},${M}`,
    prompt: R`${OXYZ}khoảng cách từ điểm $M${T3(M)}$ đến mặt phẳng $(P): ${PL(nn, d)}$ bằng`,
    explanation: R`$d(M, (P)) = \dfrac{|${dt(nn, M) + d}|}{\sqrt{${nn.map((x) => (x < 0 ? `(${x})` : x) + '^2').join(' + ')}}} = \dfrac{${num}}{${L}}${fr(Q(num, L)) === `\\dfrac{${num}}{${L}}` ? '' : ` = ${fr(Q(num, L))}`}$.` };
};
// 7. Tìm m để hai mặt phẳng song song (TH)
T14[6] = (n, idx) => {
  const nn = [intNZ(-4, 4), intNZ(-4, 4), intNZ(-4, 4)], d1 = int(-6, 6), k = pick([2, -2, 3, -1, -3]), q0 = intNZ(-5, 5), d2 = intNZ(-9, 9);
  if (d2 === k * d1 || gcd(gcd(Math.abs(nn[0]), Math.abs(nn[1])), Math.abs(nn[2])) !== 1) return null;
  const m = k * nn[1] - q0;
  const qn = numQ(m, [nn[1] - q0, k * nn[1] + q0, -m], idx,
    `(()=>{${vecJS}for(let m=-80;m<=80;m++){const u=${JSON.stringify(nn)},v=[${k * nn[0]},m+(${q0}),${k * nn[2]}];if(par(u,v)&&!(${d2}===${k}*(${d1})))return m;}return null;})()`);
  return qn && { ...qn, _mkey: `${nn},${d1},${k},${q0},${d2}`,
    prompt: R`${OXYZ}cho hai mặt phẳng $(P): ${PL(nn, d1)}$ và $(Q): ${poly([[k * nn[0], 'x']])} + (m ${q0 > 0 ? '+' : '-'} ${Math.abs(q0)})y${tm(k * nn[2], 'z')}${tm(d2, '')} = 0$. Giá trị của $m$ để $(P)$ song song với $(Q)$ là`,
    explanation: R`$(P) \parallel (Q)$ thì hai vectơ pháp tuyến $\vec{n}_P = ${T3(nn)}$ và $\vec{n}_Q = (${k * nn[0]}; m ${q0 > 0 ? '+' : '-'} ${Math.abs(q0)}; ${k * nn[2]})$ cùng phương. So sánh hoành độ và cao độ: $\vec{n}_Q = ${kv(k, '\\vec{n}_P')}$, nên $m ${q0 > 0 ? '+' : '-'} ${Math.abs(q0)} = ${k} \cdot ${nn[1] < 0 ? `(${nn[1]})` : nn[1]} = ${k * nn[1]}$, tức $m = ${m}$. Khi đó $${d2} \ne ${k} \cdot ${d1 < 0 ? `(${d1})` : d1} = ${k * d1}$ nên $(Q)$ không trùng $(P)$; hai mặt phẳng song song.` };
};
// 8. Mặt phẳng đi qua ba điểm (TH)
T14[7] = (n, idx) => {
  const A = [int(-3, 3), int(-3, 3), int(-3, 3)], B = [int(-3, 4), int(-3, 4), int(-3, 4)], C = [int(-3, 4), int(-3, 4), int(-3, 4)];
  const c0 = cr(sub(B, A), sub(C, A));
  if (!nz(c0)) return null;
  const nn = red(c0); if (Math.max(...nn.map(Math.abs)) > 7 || nn.filter((x) => x !== 0).length < 3) return null;
  const d = -dt(nn, A), AB = red(sub(B, A));
  if (d === 0) return null;
  const nb = [nn[0], -nn[1], nn[2]];
  const w = [[nn, -d], [nb, -dt(nb, A)], [AB, -dt(AB, A)]];
  if (isPar(AB, nn)) return null;
  const q = planeQ([nn, d], w, idx, `on(p,${JSON.stringify(A)})&&on(p,${JSON.stringify(B)})&&on(p,${JSON.stringify(C)})`);
  return q && { ...q, _mkey: `${A},${B},${C}`,
    prompt: R`${OXYZ}cho ba điểm $A${T3(A)}$, $B${T3(B)}$, $C${T3(C)}$. Mặt phẳng $(ABC)$ có phương trình là`,
    explanation: R`$\overrightarrow{AB} = ${T3(sub(B, A))}$, $\overrightarrow{AC} = ${T3(sub(C, A))}$, $[\overrightarrow{AB}, \overrightarrow{AC}] = ${T3(c0)}$${String(c0) === String(nn) ? '' : R`, chọn vectơ pháp tuyến $\vec{n} = ${T3(nn)}$`}. Mặt phẳng qua $A$: $${PL(nn, d)}$. Kiểm tra lại: $B$, $C$ đều thỏa mãn.` };
};
// 9. Thực tế: điểm thi ba môn và các mặt phẳng song song (TH)
const s3 = (D) => (D % 3 === 0 ? (D / 3 === 1 ? R`\sqrt{3}` : R`${D / 3}\sqrt{3}`) : R`\dfrac{${D === 1 ? '' : D}\sqrt{3}}{3}`);
T14[8] = (n, idx) => {
  const S1 = int(15, 29), S2 = int(15, 29), D = Math.abs(S1 - S2);
  if (D === 0 || D > 9) return null;
  const r3 = Math.sqrt(3);
  const q = { c: [L$(s3(D)), D / r3], w: [[L$(fr(Q(D, 3))), D / 3], [L$(String(D)), D], [L$(D === 1 ? R`\sqrt{3}` : R`${D}\sqrt{3}`), D * r3]] };
  if (D === 3) q.w[0] = [L$('1'), 1];
  const o = place(q.c, q.w, idx); if (!o) return null;
  if (new Set(o.map((x) => x[0])).size !== 4) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${Math.min(S1, S2)},${Math.max(S1, S2)}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{${DIST_JS}const t=dst([1,1,1],${-S2},[${S1},0,0]);return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-t)<1e-9);})()`),
    prompt: R`Trong không gian $Oxyz$, mỗi thí sinh được biểu diễn bởi điểm $M(x; y; z)$, trong đó $x$, $y$, $z$ lần lượt là điểm thi môn Toán, Ngữ văn, Tiếng Anh của thí sinh đó. Các thí sinh có tổng điểm ba môn bằng $${S1}$ được biểu diễn bởi các điểm thuộc mặt phẳng $(P_1): x + y + z - ${S1} = 0$, các thí sinh có tổng điểm ba môn bằng $${S2}$ được biểu diễn bởi các điểm thuộc mặt phẳng $(P_2): x + y + z - ${S2} = 0$. Khoảng cách giữa hai mặt phẳng $(P_1)$ và $(P_2)$ bằng`,
    explanation: R`$(P_1) \parallel (P_2)$. Lấy $A(${S1}; 0; 0) \in (P_1)$, khoảng cách giữa hai mặt phẳng là $d(A, (P_2)) = \dfrac{|${S1} - ${S2}|}{\sqrt{1^2 + 1^2 + 1^2}} = \dfrac{${D}}{\sqrt{3}} = ${s3(D)}$.` };
};
// 10. Tham số trong khoảng cách giữa hai mặt phẳng song song (VD)
T14[9] = (n, idx) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), d = intNZ(-9, 9), k = int(1, 3);
  if (k * L > 22) return null;
  const prod = d * d - k * k * L * L;
  const q = numQ(prod, [2 * d, d * d + k * k * L * L, d * d - k * k], idx,
    `(()=>{${DIST_JS}const r=[];for(let m=-400;m<=400;m++){if(m===${d})continue;if(Math.abs(dst(${JSON.stringify(nn)},m,[${nn[0] !== 0 ? `${-d}/${nn[0]},0,0` : nn[1] !== 0 ? `0,${-d}/${nn[1]},0` : `0,0,${-d}/${nn[2]}`}])-${k})<1e-9)r.push(m);}return r.length===2?r[0]*r[1]:null;})()`);
  const nx = poly([[nn[0], 'x'], [nn[1], 'y'], [nn[2], 'z']]);
  return q && { ...q, _mkey: `${nn},${d},${k}`,
    prompt: R`${OXYZ}cho hai mặt phẳng $(P): ${PL(nn, d)}$ và $(Q): ${nx} + m = 0$. Biết khoảng cách giữa hai mặt phẳng $(P)$ và $(Q)$ bằng $${k}$. Tích tất cả các giá trị của $m$ bằng`,
    explanation: R`Với $m \ne ${d}$ thì $(P) \parallel (Q)$ và $d((P), (Q)) = \dfrac{|m ${d > 0 ? '-' : '+'} ${Math.abs(d)}|}{\sqrt{${len2(nn)}}} = \dfrac{|m ${d > 0 ? '-' : '+'} ${Math.abs(d)}|}{${L}}$. Từ $|m ${d > 0 ? '-' : '+'} ${Math.abs(d)}| = ${k * L}$ suy ra $m = ${d + k * L}$ hoặc $m = ${d - k * L}$. Tích các giá trị của $m$ là $${prod}$.` };
};
// 11. Mặt phẳng qua M vuông góc với hai mặt phẳng (VD)
T14[10] = (n, idx) => {
  const n1 = [intNZ(-3, 3), int(-3, 3), intNZ(-3, 3)], n2 = [int(-3, 3), intNZ(-3, 3), int(-3, 3)], M = [int(-3, 3), int(-3, 3), int(-3, 3)];
  const prim = (v) => gcd(gcd(Math.abs(v[0]), Math.abs(v[1])), Math.abs(v[2])) === 1;
  const c0 = cr(n1, n2); if (!nz(c0) || !prim(n1) || !prim(n2)) return null;
  const nn = red(c0); if (nn.filter((x) => x !== 0).length < 3 || Math.max(...nn.map(Math.abs)) > 9) return null;
  const d = -dt(nn, M), sN = red(add(n1, n2)); if (d === 0 || !nz(sN) || isPar(sN, nn)) return null;
  const nb = [nn[0], -nn[1], nn[2]];
  const w = [[nn, -d], [nb, -dt(nb, M)], [sN, -dt(sN, M)]];
  const q = planeQ([nn, d], w, idx, `on(p,${JSON.stringify(M)})&&Math.abs(dt(p[0],${JSON.stringify(n1)}))<1e-9&&Math.abs(dt(p[0],${JSON.stringify(n2)}))<1e-9`);
  return q && { ...q, _mkey: `${n1},${n2},${M}`,
    prompt: R`${OXYZ}mặt phẳng đi qua điểm $M${T3(M)}$ và vuông góc với cả hai mặt phẳng $(Q): ${PL(n1, int(-5, 5))}$, $(R): ${PL(n2, int(-5, 5))}$ có phương trình là`,
    explanation: R`$(Q)$, $(R)$ có vectơ pháp tuyến $\vec{n}_1 = ${T3(n1)}$, $\vec{n}_2 = ${T3(n2)}$. Mặt phẳng cần tìm có cặp vectơ chỉ phương $\vec{n}_1$, $\vec{n}_2$ nên có vectơ pháp tuyến $[\vec{n}_1, \vec{n}_2] = ${T3(c0)}$${String(c0) === String(nn) ? '' : R`, hay $${T3(nn)}$`}. Phương trình: $${PL(nn, d)}$.` };
};
// 12. Thực tế: khoảng cách từ bóng đèn đến tấm mái che phẳng qua ba đỉnh cột (VD, hình)
function maiFig(F, A, B, C, Lp) {
  const pts = [A, B, C, Lp, [A[0], A[1], 0], [B[0], B[1], 0], [C[0], C[1], 0], [0, 0, 0], [Math.max(A[0], B[0], C[0]) + 1.5, 0, 0], [0, Math.max(A[1], B[1], C[1]) + 1.5, 0], [0, 0, Math.max(A[2], B[2], C[2]) + 1.2]];
  const K = khung3d(pts, { W: 420, H: 330 });
  const xm = Math.max(A[0], B[0], C[0]) + 1.3, ym = Math.max(A[1], B[1], C[1]) + 1.3, zm = Math.max(A[2], B[2], C[2]) + 1;
  let g = K.head + K.line([0, 0, 0], [xm, 0, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, 0], [0, ym, 0], { arrow: true, w: 1.2 }) + K.line([0, 0, 0], [0, 0, zm], { arrow: true, w: 1.2 });
  g += K.text([xm, 0, 0], 'x', -12, 6, 'font-style="italic"') + K.text([0, ym, 0], 'y', 0, 18, 'font-style="italic"') + K.text([0, 0, zm], 'z', 8, 4, 'font-style="italic"');
  for (const P of [A, B, C]) g += K.line([P[0], P[1], 0], P, { color: '#7a5230', w: 3 });
  g += K.poly([A, B, C], '#cfe3f5', 0.85) + K.line(A, B, { color: '#1f4fa8', w: 2 }) + K.line(B, C, { color: '#1f4fa8', w: 2 }) + K.line(C, A, { color: '#1f4fa8', w: 2 });
  g += K.line([Lp[0], Lp[1], 0], Lp, { dash: true, color: '#888', w: 1 }) + K.dot(Lp, '#e08a00', 5);
  g += K.text([0, 0, 0], 'O', -16, 4, 'font-style="italic"');
  // nhãn đỉnh: đẩy ra xa tâm tam giác (trên hình chiếu)
  const G = [A, B, C].map(K.P), gx = (G[0][0] + G[1][0] + G[2][0]) / 3, gy = (G[0][1] + G[1][1] + G[2][1]) / 3;
  const labC = [];
  [[A, 'A'], [B, 'B'], [C, 'C']].forEach(([V, t], i) => {
    const dx = G[i][0] - gx, dy = G[i][1] - gy, r = Math.hypot(dx, dy) || 1;
    const ox = (dx / r) * 14 - 5, oy = (dy / r) * 14 + 6;
    labC.push([G[i][0] + ox + 5, G[i][1] + oy - 5]);
    g += K.text(V, t, ox, oy, 'font-style="italic"');
  });
  labC.push([K.P([0, 0, 0])[0] - 11, K.P([0, 0, 0])[1] - 1]);
  // nhãn L: chọn vị trí xa mọi nét vẽ nhất
  const segs = [[[0, 0, 0], [xm, 0, 0]], [[0, 0, 0], [0, ym, 0]], [[0, 0, 0], [0, 0, zm]], [A, B], [B, C], [C, A],
    ...[A, B, C].map((P) => [[P[0], P[1], 0], P]), [[Lp[0], Lp[1], 0], Lp]].map(([p, q]) => [K.P(p), K.P(q)]);
  const dseg = (X, [a, b]) => { const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1; const t = Math.max(0, Math.min(1, ((X[0] - a[0]) * vx + (X[1] - a[1]) * vy) / L2)); return Math.hypot(X[0] - a[0] - t * vx, X[1] - a[1] - t * vy); };
  const PL0 = K.P(Lp);
  let best = null;
  for (const [ox, oy] of [[10, 5], [-20, 5], [10, -8], [-20, -8], [-5, -14], [-5, 22]]) {
    const ctr = [PL0[0] + ox + 5, PL0[1] + oy - 5];
    const sc = Math.min(...segs.map((sg) => dseg(ctr, sg)), ...labC.map((q) => Math.hypot(ctr[0] - q[0], ctr[1] - q[1]) - 6));
    if (!best || sc > best[0]) best = [sc, ox, oy];
  }
  g += K.text(Lp, 'L', best[1], best[2], 'font-style="italic"');
  F.write(g + K.end);
}
T14[11] = (n, idx, F) => {
  const bases = [[2, 3, 6, 7], [3, 2, 6, 7], [1, 4, 8, 9], [4, 1, 8, 9], [2, 6, 9, 11], [6, 2, 9, 11], [0, 3, 4, 5], [3, 0, 4, 5], [0, 4, 3, 5], [4, 0, 3, 5], [0, 3, 4, 5], [3, 0, 4, 5], [0, 4, 3, 5], [4, 0, 3, 5]];
  const b = pick(bases), nn = [b[0] * pick([1, -1]), b[1] * pick([1, -1]), b[2]], Ln = b[3];
  // chọn bóng đèn và khoảng cách trước, rồi dựng mặt phẳng mái và ba đỉnh có nguyên tọa độ bao quanh bóng đèn
  const xl = int(3, 5), yl = int(3, 5), zl = int(1, 2), Lp = [xl, yl, zl];
  const dist = Ln === 5 ? pick([0.6, 0.8, 1.2, 1.4, 1.6, 1.8, 2.2, 2.4, 2.6, 2.8, 3.2]) : pick([2, 3]);
  const num = Math.round(dist * Ln), c = dt(nn, Lp) + num;
  const zOf = (x, y) => (c - nn[0] * x - nn[1] * y) / nn[2];
  if (zOf(xl, yl) > 5.5) return null;
  const cand = [];
  for (let x = 1; x <= 7; x++) for (let y = 1; y <= 7; y++) { const z = zOf(x, y); if (Number.isInteger(z) && z >= 2 && z <= 6) cand.push([x, y, z]); }
  if (cand.length < 3) return null;
  const crs = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const pr = (q) => [q[1] - 0.5 * q[0], -q[2] + 0.4 * q[0]];
  let A, B, C, area2, found = false;
  for (let t = 0; t < 300 && !found; t++) {
    A = pick(cand); B = pick(cand); C = pick(cand);
    if (new Set([A, B, C].map(String)).size < 3) continue;
    area2 = len2(cr(sub(B, A), sub(C, A)));
    if (area2 < 20 * len2(nn) / 49) continue;
    if ([[A, B], [B, C], [C, A]].some(([p2, q2]) => (p2[0] - q2[0]) ** 2 + (p2[1] - q2[1]) ** 2 < 5)) continue;
    const s1 = crs(A, B, Lp), s2 = crs(B, C, Lp), s3 = crs(C, A, Lp);
    if (!((s1 > 0 && s2 > 0 && s3 > 0) || (s1 < 0 && s2 < 0 && s3 < 0))) continue;
    const [a2, b2, c2] = [A, B, C].map(pr);
    const det = Math.abs((b2[0] - a2[0]) * (c2[1] - a2[1]) - (b2[1] - a2[1]) * (c2[0] - a2[0]));
    if (det < 0.45 * Math.sqrt(area2) || det < 6) continue;
    if ([a2, b2, c2].some((q2) => Math.hypot(q2[0], q2[1]) < 1.1)) continue;
    found = true;
  }
  if (!found) return null;
  const vert = zOf(xl, yl) - zl;
  const c0 = cr(sub(B, A), sub(C, A)), nr = red(c0);
  const q = numQ(dist, [num, Q(num, Ln * Ln), Number.isInteger(vert * 10) ? vert : Q(num, nn[2])], idx,
    `(()=>{${DIST_JS}${vecJS}const A=${JSON.stringify(A)},B=${JSON.stringify(B)},C=${JSON.stringify(C)};const n=cr([B[0]-A[0],B[1]-A[1],B[2]-A[2]],[C[0]-A[0],C[1]-A[1],C[2]-A[2]]);return dst(n,-dt(n,A),${JSON.stringify(Lp)});})()`, ' m');
  return q && { ...q, image: F.rel, _fig: () => maiFig(F, A, B, C, Lp), _mkey: `${A},${B},${C},${Lp}`,
    prompt: R`Một tấm mái che phẳng hình tam giác được đỡ bởi ba cột thẳng đứng. Chọn hệ trục tọa độ $Oxyz$ với mặt phẳng $(Oxy)$ là mặt đất (đơn vị: mét), ba đỉnh của tấm mái là $A${T3(A)}$, $B${T3(B)}$, $C${T3(C)}$. Một bóng đèn được treo tại điểm $L${T3(Lp)}$ (hình bên). Khoảng cách từ bóng đèn đến mặt phẳng chứa tấm mái bằng`,
    explanation: R`$\overrightarrow{AB} = ${T3(sub(B, A))}$, $\overrightarrow{AC} = ${T3(sub(C, A))}$, $[\overrightarrow{AB}, \overrightarrow{AC}] = ${T3(c0)}$ nên $(ABC)$ có vectơ pháp tuyến $${T3(nr)}$ và phương trình $${PL(nr, -dt(nr, A))}$. Khoảng cách $d(L, (ABC)) = \dfrac{|${dt(nr, Lp) - dt(nr, A)}|}{\sqrt{${len2(nr)}}} = ${dn(dist)}$ (m). Phương án $${Number.isInteger(vert * 10) ? dn(vert) : fr(Q(num, nn[2]))}$ m là khoảng cách theo phương thẳng đứng, không phải khoảng cách đến mặt phẳng.` };
};

// 13. Đúng/Sai: đọc thông tin từ phương trình mặt phẳng (NB)
T14[12] = (n, pat) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), M = [int(-3, 3), int(-3, 3), int(-3, 3)], d = -dt(nn, M), k = pick([2, -1, 3, -2]), k2 = pick([2, 3, -2]), dq = intNZ(-9, 9);
  if (d === 0) return null;
  const i = int(0, 2); if (nn[i] === 0) return null;
  const Mb = [...M]; Mb[i] += 1;
  const vF = [nn[0], nn[1], d]; if (isPar(vF, nn)) return null;
  const dQ = pat[2] ? (dq === k2 * d ? dq + 1 : dq) : k2 * d;
  const opt = [
    R`a) Vectơ $${T3(pat[0] ? mul(k, nn) : vF)}$ là một vectơ pháp tuyến của $(P)$.`,
    R`b) Điểm $M${T3(pat[1] ? M : Mb)}$ thuộc mặt phẳng $(P)$.`,
    R`c) Mặt phẳng $(Q): ${PL(mul(k2, nn), dQ)}$ song song với $(P)$.`,
    R`d) Khoảng cách từ gốc tọa độ $O$ đến $(P)$ bằng $${pat[3] ? fr(Q(Math.abs(d), L)) : Math.abs(d)}$.`];
  return { answer: pat, options: opt, _mkey: `${nn},${d}`,
    verify: `(()=>{${vecJS}${DIST_JS}const n=${JSON.stringify(nn)},d=${d};return [par(${JSON.stringify(pat[0] ? mul(k, nn) : vF)},n), dt(n,${JSON.stringify(pat[1] ? M : Mb)})+d===0, par(${JSON.stringify(mul(k2, nn))},n)&&!(${dQ}===${k2}*d), Math.abs(dst(n,d,[0,0,0])-${pat[3] ? Math.abs(d) / L : Math.abs(d)})<1e-9];})()`,
    prompt: R`${OXYZ}cho mặt phẳng $(P): ${PL(nn, d)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $(P)$ có vectơ pháp tuyến $${T3(nn)}$; ${pat[0] ? R`$${T3(mul(k, nn))} = ${k === -1 ? '-' : k}${T3(nn)}$ cùng phương với nó` : R`$${T3(vF)}$ không cùng phương với $${T3(nn)}$`}. b) ${TF(pat[1])}. Thay tọa độ vào vế trái được $${dt(nn, pat[1] ? M : Mb) + d}${pat[1] ? '' : R` \ne 0`}$. c) ${TF(pat[2])}. Vectơ pháp tuyến của $(Q)$ là $${k2}${T3(nn)}$ ${pat[2] ? R`và $${dQ} \ne ${k2} \cdot ${par0(d)}$ nên $(Q) \parallel (P)$` : R`và $${dQ} = ${k2} \cdot ${par0(d)}$ nên $(Q)$ trùng $(P)$, không song song`}. d) ${TF(pat[3])}. $d(O, (P)) = \dfrac{|${d}|}{\sqrt{${len2(nn)}}} = ${fr(Q(Math.abs(d), L))}$.` };
};
// 14. Đúng/Sai: hình hộp chữ nhật OABC.O'A'B'C' trong hệ tọa độ (TH, hình)
// b ≥ 0,8a để hình hộp không quá sâu theo Ox (tránh B' chồng lên O, O' trên hình)
const BOX = []; for (let a = 1; a <= 7; a++) for (let b = 1; b <= 7; b++) for (let c = 1; c <= 7; c++) { const S = (b * c) ** 2 + (a * c) ** 2 + (a * b) ** 2, r = Math.round(Math.sqrt(S)); if (r * r === S && a * b * c > 1 && Math.max(a, b, c) <= 3 * Math.min(a, b, c) && b >= 0.8 * a && !(a === b && b === c)) BOX.push([a, b, c, r]); }
function boxFig(F, a, b, c) {
  const K = khung3d([[0, 0, 0], [a + 1.3, 0, 0], [0, b + 1.3, 0], [0, 0, c + 1.3], [a, b, c]], { W: 420, H: 330 });
  const V = { O: [0, 0, 0], A: [a, 0, 0], B: [a, b, 0], C: [0, b, 0], "O'": [0, 0, c], "A'": [a, 0, c], "B'": [a, b, c], "C'": [0, b, c] };
  let g = K.head + K.poly([V.A, V.C, V["O'"]], '#cfe3f5', 0.75);
  g += K.line(V.O, V.A, { dash: true }) + K.line(V.O, V.C, { dash: true }) + K.line(V.O, V["O'"], { dash: true });
  g += K.line(V.A, [a + 1.2, 0, 0], { arrow: true, w: 1.2 }) + K.line(V.C, [0, b + 1.2, 0], { arrow: true, w: 1.2 }) + K.line(V["O'"], [0, 0, c + 1.2], { arrow: true, w: 1.2 });
  for (const [p, q] of [['A', 'B'], ['B', 'C'], ["O'", "A'"], ["A'", "B'"], ["B'", "C'"], ["C'", "O'"], ['A', "A'"], ['B', "B'"], ['C', "C'"]]) g += K.line(V[p], V[q]);
  g += K.line(V.A, V.C, { dash: true, color: '#1f4fa8' }) + K.line(V.C, V["O'"], { color: '#1f4fa8' }) + K.line(V["O'"], V.A, { color: '#1f4fa8' });
  const off = { O: [-16, 4], A: [-6, 20], B: [4, 18], C: [4, 18], "O'": [-22, -4], "A'": [-24, 4], "B'": [6, 16], "C'": [6, -6] };
  // nhãn B': chọn chỗ xa mọi nét nhất (đường O'C và các cạnh dễ đi sát B')
  { const E = [['O', 'A'], ['O', 'C'], ['O', "O'"], ['A', 'B'], ['B', 'C'], ["O'", "A'"], ["A'", "B'"], ["B'", "C'"], ["C'", "O'"], ['A', "A'"], ['B', "B'"], ['C', "C'"], ['A', 'C'], ['C', "O'"], ["O'", 'A']].map(([p, q]) => [K.P(V[p]), K.P(V[q])]);
    const dseg = (X, [a2, b2]) => { const vx = b2[0] - a2[0], vy = b2[1] - a2[1], L2 = vx * vx + vy * vy || 1; const t = Math.max(0, Math.min(1, ((X[0] - a2[0]) * vx + (X[1] - a2[1]) * vy) / L2)); return Math.hypot(X[0] - a2[0] - t * vx, X[1] - a2[1] - t * vy); };
    const Pb = K.P(V["B'"]); let best = null;
    for (const o of [[6, 16], [8, 5], [-26, -6], [-24, 16], [4, -8], [-10, 22]]) {
      const ctr = [Pb[0] + o[0] + 8, Pb[1] + o[1] - 5];
      const sc = Math.min(...E.map((sg) => dseg(ctr, sg)));
      if (!best || sc > best[0]) best = [sc, o];
    }
    off["B'"] = best[1]; }
  for (const k of Object.keys(V)) g += K.text(V[k], k, off[k][0], off[k][1], 'font-style="italic"');
  g += K.text([a + 1.2, 0, 0], 'x', -14, 4, 'font-style="italic"') + K.text([0, b + 1.2, 0], 'y', 0, 18, 'font-style="italic"') + K.text([0, 0, c + 1.2], 'z', 8, 6, 'font-style="italic"');
  F.write(g + K.end);
}
T14[13] = (n, pat, F) => {
  const [a, b, c, r] = pick(BOX);
  if (b === c && a === b) return null;
  const nr = red([b * c, a * c, a * b]), D = -dt(nr, [a, 0, 0]), Bp = [a, b, c];
  const dO = Q(a * b * c, r), dB = Q(2 * a * b * c, r);
  const Bw = b !== c ? [a, c, b] : [b, a, c];
  const opt = [
    R`a) Tọa độ điểm $B'$ là $${T3(pat[0] ? Bp : Bw)}$.`,
    R`b) Mặt phẳng $(ACO')$ có phương trình $${PL(nr, pat[1] ? D : -D)}$.`,
    R`c) Khoảng cách từ $B'$ đến mặt phẳng $(ACO')$ bằng $${fr(pat[2] ? dB : dO)}$.`,
    R`d) Mặt phẳng đi qua $B'$ và song song với $(ACO')$ có phương trình $${PL(nr, pat[3] ? -dt(nr, Bp) : dt(nr, Bp))}$.`];
  return { answer: pat, options: opt, image: F.rel, _fig: () => boxFig(F, a, b, c), _mkey: `${a},${b},${c}`,
    verify: `(()=>{${vecJS}${DIST_JS}const A=[${a},0,0],C=[0,${b},0],Op=[0,0,${c}],Bp=[${a},${b},${c}];const n=cr([C[0]-A[0],C[1]-A[1],C[2]-A[2]],[Op[0]-A[0],Op[1]-A[1],Op[2]-A[2]]);const d=-dt(n,A);const P2=[${JSON.stringify(nr)},${pat[1] ? D : -D}];const P4=[${JSON.stringify(nr)},${pat[3] ? -dt(nr, Bp) : dt(nr, Bp)}];return [${JSON.stringify(pat[0] ? Bp : Bw)}.every((v,i)=>v===Bp[i]), par(P2[0],n)&&on(P2,A), Math.abs(dst(n,d,Bp)-${fv(pat[2] ? dB : dO)})<1e-9, par(P4[0],n)&&on(P4,Bp)];})()`,
    prompt: R`${OXYZ}cho hình hộp chữ nhật $OABC.O'A'B'C'$ có $A(${a}; 0; 0)$, $C(0; ${b}; 0)$, $O'(0; 0; ${c})$ (hình bên). Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $\overrightarrow{OB'} = \overrightarrow{OA} + \overrightarrow{OC} + \overrightarrow{OO'}$ nên $B'${T3(Bp)}$. b) ${TF(pat[1])}. Phương trình đoạn chắn: $\dfrac{x}{${a}} + \dfrac{y}{${b}} + \dfrac{z}{${c}} = 1$ ⇔ $${PL(nr, D)}$. c) ${TF(pat[2])}. $d(B', (ACO')) = \dfrac{|${dt(nr, Bp) + D}|}{\sqrt{${len2(nr)}}} = ${fr(dB)}$ (còn $${fr(dO)}$ là khoảng cách từ $O$). d) ${TF(pat[3])}. Mặt phẳng song song với $(ACO')$ có dạng $${poly([[nr[0], 'x'], [nr[1], 'y'], [nr[2], 'z']])} + D' = 0$; đi qua $B'$ nên $D' = ${-dt(nr, Bp)}$.` };
};
// 15. Đúng/Sai thực tế: vật chuyển động M(t) luôn nằm trong một mặt phẳng (VD)
T14[14] = (n, pat) => {
  const u = [int(-2, 2), int(-2, 2), int(-2, 2)], v = [int(-2, 2), int(-2, 2), int(-2, 2)], P0 = [int(-3, 3), int(-3, 3), int(-3, 3)];
  const c0 = cr(u, v); if (!nz(u) || !nz(v) || !nz(c0)) return null;
  const nn = red(c0), D = -dt(nn, P0); if (D === 0 || nn.filter((x) => x !== 0).length < 2) return null;
  const S = len2(nn);
  const co = (i) => poly([[u[i], R`\cos t`], [v[i], R`\sin t`], [P0[i], '']]);
  const M1 = add(P0, u), M2 = add(P0, v), M3 = sub(P0, u), Mw = sub(P0, v);
  if (String(M2) === String(M1) || String(Mw) === String(M3)) return null;
  const opt = [
    R`a) Tại thời điểm $t = 0$, vật ở vị trí $M_1${T3(pat[0] ? M1 : M2)}$.`,
    R`b) Tại thời điểm $t = \pi$, vật ở vị trí $M_3${T3(pat[1] ? M3 : Mw)}$.`,
    R`c) Mặt phẳng đi qua ba vị trí của vật tại các thời điểm $t = 0$, $t = \dfrac{\pi}{2}$, $t = \pi$ có phương trình $${PL(nn, pat[2] ? D : -D)}$.`,
    R`d) Khoảng cách từ gốc tọa độ $O$ đến mặt phẳng chứa quỹ đạo chuyển động của vật bằng $${pat[3] ? sqrtFrac(Math.abs(D), S) : fr(Q(Math.abs(D), S))}$.`];
  return { answer: pat, options: opt, _mkey: `${u},${v},${P0}`,
    verify: `(()=>{${vecJS}${DIST_JS}const M=t=>[${[0, 1, 2].map((i) => `${u[i]}*Math.cos(t)+${v[i]}*Math.sin(t)+${P0[i]}`).join(',')}];const r=v=>v.map(x=>Math.round(x*1e9)/1e9);const A=M(0),B=M(Math.PI/2),C=M(Math.PI);const n=cr([B[0]-A[0],B[1]-A[1],B[2]-A[2]],[C[0]-A[0],C[1]-A[1],C[2]-A[2]]);const d=-dt(n,A);const P=[${JSON.stringify(nn)},${pat[2] ? D : -D}];const ok=[0.3,1.1,2.5,4].every(t=>Math.abs(dt(n,M(t))+d)<1e-6);return [String(r(A))===String(${JSON.stringify(pat[0] ? M1 : M2)}), String(r(C))===String(${JSON.stringify(pat[1] ? M3 : Mw)}), ok&&par(P[0],n)&&on(P,A), Math.abs(dst(n,d,[0,0,0])-${pat[3] ? Math.abs(D) / Math.sqrt(S) : Math.abs(D) / S})<1e-9];})()`,
    prompt: R`${OXYZ}một vật chuyển động có vị trí tại thời điểm $t$ là $M(${co(0)}; ${co(1)}; ${co(2)})$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $t = 0$: $\cos t = 1$, $\sin t = 0$ nên $M_1${T3(M1)}$. b) ${TF(pat[1])}. $t = \pi$: $\cos t = -1$, $\sin t = 0$ nên $M_3${T3(M3)}$. c) ${TF(pat[2])}. $t = \dfrac{\pi}{2}$ cho $M_2${T3(M2)}$; $\overrightarrow{M_1M_2} = ${T3(sub(M2, M1))}$, $\overrightarrow{M_1M_3} = ${T3(sub(M3, M1))}$, vectơ pháp tuyến $${T3(nn)}$, phương trình $${PL(nn, D)}$. d) ${TF(pat[3])}. Vì $\overrightarrow{M_0M} = \cos t\,\vec{u} + \sin t\,\vec{v}$ với $M_0${T3(P0)}$, $\vec{u} = ${T3(u)}$, $\vec{v} = ${T3(v)}$ nên vật luôn thuộc mặt phẳng trên; $d(O) = \dfrac{|${D}|}{\sqrt{${S}}} = ${sqrtFrac(Math.abs(D), S)}$.` };
};
// 16. Đúng/Sai: vị trí tương đối, khoảng cách (TH)
T14[15] = (n, pat) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), d1 = intNZ(-8, 8), k = pick([2, -2, 3, -1]), e = intNZ(-8, 8);
  const d2 = pat[0] ? (e === k * d1 ? e + 1 : e) : k * d1;
  const r = [int(-3, 3), int(-3, 3), int(-3, 3)], up = red(cr(nn, r)); if (!nz(up)) return null;
  const uq = pat[1] ? up : red(add(up, nn.map((x) => (x === 0 ? 0 : Math.sign(x))))); if (!pat[1] && dt(uq, nn) === 0) return null;
  const eq = int(-6, 6), A = [int(-3, 3), int(-3, 3), int(-3, 3)], num = Math.abs(dt(nn, A) + d1);
  if (num === 0 || num % L !== 0 && L !== 5) return null;
  const dA = Q(num, L), dW = Q(Math.abs(dt(nn, A) - d1), L);
  if (fv(dA) === fv(dW) || fv(dW) === 0) return null;
  const opt = [
    R`a) Hai mặt phẳng $(P)$ và $(R)$ song song với nhau.`,
    R`b) Hai mặt phẳng $(P)$ và $(Q)$ vuông góc với nhau.`,
    R`c) Khoảng cách từ điểm $A${T3(A)}$ đến $(P)$ bằng $${fr(pat[2] ? dA : dW)}$.`,
    R`d) Mặt phẳng đi qua $A$ và song song với $(P)$ có phương trình $${PL(nn, pat[3] ? -dt(nn, A) : dt(nn, A))}$.`];
  if (pat[3] && dt(nn, A) === 0) return null;
  if (!pat[3] && dt(nn, A) === 0) return null;
  return { answer: pat, options: opt, _mkey: `${nn},${d1},${A}`,
    verify: `(()=>{${vecJS}${DIST_JS}const n=${JSON.stringify(nn)};const R2=[${JSON.stringify(mul(k, nn))},${d2}],Qp=${JSON.stringify(uq)};const P4=[n,${pat[3] ? -dt(nn, A) : dt(nn, A)}];return [par(R2[0],n)&&!(${d2}===${k}*${d1}), dt(Qp,n)===0, Math.abs(dst(n,${d1},${JSON.stringify(A)})-${fv(pat[2] ? dA : dW)})<1e-9, on(P4,${JSON.stringify(A)})];})()`,
    prompt: R`${OXYZ}cho ba mặt phẳng $(P): ${PL(nn, d1)}$, $(Q): ${PL(uq, eq)}$ và $(R): ${PL(mul(k, nn), d2)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $\vec{n}_R = ${kv(k, '\\vec{n}_P')}$ với $\vec{n}_P = ${T3(nn)}$; ${pat[0] ? R`$${d2} \ne ${k} \cdot ${par0(d1)} = ${k * d1}$ nên $(R) \parallel (P)$` : R`$${d2} = ${k} \cdot ${par0(d1)}$ nên $(R)$ trùng $(P)$`}. b) ${TF(pat[1])}. $\vec{n}_P \cdot \vec{n}_Q = ${dt(nn, uq)}${pat[1] ? '$ nên $(P) \\perp (Q)$' : R` \ne 0$ nên $(P)$ không vuông góc với $(Q)$`}. c) ${TF(pat[2])}. $d(A, (P)) = \dfrac{|${dt(nn, A) + d1}|}{${L}} = ${fr(dA)}$. d) ${TF(pat[3])}. Mặt phẳng cần tìm có dạng $${poly([[nn[0], 'x'], [nn[1], 'y'], [nn[2], 'z']])} + D = 0$, đi qua $A$ nên $D = ${-dt(nn, A)}$.` };
};

// 17. Trả lời ngắn: mặt phẳng qua M vuông góc AB (NB)
T14[16] = (n) => {
  const b = int(-4, 4), c = intNZ(-4, 4), t = pick([1, -1, 2, -2]), A = [int(-3, 3), int(-3, 3), int(-3, 3)], M = [int(-4, 4), int(-4, 4), int(-4, 4)];
  const B = add(A, mul(t, [1, b, c])), d = -(M[0] + b * M[1] + c * M[2]), ans = b + c + d;
  return { answer: [String(ans)], _mkey: `${A},${B},${M}`,
    verify: `(()=>{const A=${JSON.stringify(A)},B=${JSON.stringify(B)},M=${JSON.stringify(M)};const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];const k=1/u[0];const n=u.map(x=>x*k);const d=-(n[0]*M[0]+n[1]*M[1]+n[2]*M[2]);return Math.round(n[1]+n[2]+d);})()`,
    prompt: R`${OXYZ}cho hai điểm $A${T3(A)}$, $B${T3(B)}$ và điểm $M${T3(M)}$. Mặt phẳng đi qua $M$ và vuông góc với đường thẳng $AB$ có phương trình $x + by + cz + d = 0$. Tính $b + c + d$.`,
    explanation: R`$\overrightarrow{AB} = ${T3(sub(B, A))}${t === 1 ? '' : R` = ${kv(t, T3([1, b, c]))}`}$, chọn vectơ pháp tuyến $${T3([1, b, c])}$. Mặt phẳng: $${poly([[1, sh('x', M[0])], [b, sh('y', M[1])], [c, sh('z', M[2])]])} = 0$ ⇔ $${PL([1, b, c], d)}$. Vậy $b + c + d = ${ans}$.` };
};
// 18. Trả lời ngắn: khoảng cách giữa hai mặt phẳng song song (NB)
T14[17] = (n) => {
  const { n: nn, L } = pyth(PYTH.slice(0, 6)), d1 = int(-9, 9), k = pick([2, -2, 3]), e = int(-12, 12);
  if (e === d1) return null;
  const ans = Math.abs(e - d1) / L; if (Math.abs(ans * 10 - Math.round(ans * 10)) > 1e-9) return null;
  return { answer: Number.isInteger(ans) ? [String(ans)] : [dot(ans), comma(ans)], _mkey: `${nn},${d1},${k},${e}`,
    verify: `(()=>{${DIST_JS}const n=${JSON.stringify(nn)};const i=n.findIndex(x=>x!==0);const A=[0,0,0];A[i]=${-d1}/n[i];return Math.round(dst(n.map(x=>x*${k}),${k * e},A)*10)/10;})()`,
    prompt: R`${OXYZ}cho hai mặt phẳng song song $(P): ${PL(nn, d1)}$ và $(Q): ${PL(mul(k, nn), k * e)}$. Tính khoảng cách giữa hai mặt phẳng $(P)$ và $(Q)$${Number.isInteger(ans) ? '' : ' (viết dưới dạng số thập phân)'}.`,
    explanation: R`$(Q): ${PL(nn, e)}$. Lấy điểm $A$ thuộc $(P)$, khoảng cách cần tìm là $d(A, (Q)) = \dfrac{|${e} - ${par0(d1)}|}{\sqrt{${len2(nn)}}} = \dfrac{${Math.abs(e - d1)}}{${L}} = ${dn(ans)}$.` };
};
// 19. Trả lời ngắn thực tế: khoảng cách từ flycam đến sườn đồi (TH)
T14[18] = (n) => {
  const bases = [[2, 3, 6, 7], [3, 2, 6, 7], [1, 4, 8, 9], [4, 1, 8, 9], [2, 6, 9, 11], [6, 2, 9, 11], [4, 4, 7, 9], [3, 4, 12, 13]];
  const b = pick(bases), nn = [b[0] * pick([1, -1]), b[1] * pick([1, -1]), b[2]], Ln = b[3];
  const Fp = [int(5, 40), int(5, 40), int(30, 90)], c = int(-60, 60);
  const val = dt(nn, Fp) + c; if (val <= 0 || val % Ln !== 0) return null;
  const ans = val / Ln; if (ans > 80 || ans < 5) return null;
  return { answer: [String(ans)], _mkey: `${nn},${Fp},${c}`,
    verify: `(()=>{${DIST_JS}return Math.round(dst(${JSON.stringify(nn)},${c},${JSON.stringify(Fp)}));})()`,
    prompt: R`Một sườn đồi được mô hình hóa bởi mặt phẳng $(P): ${PL(nn, c)}$ trong không gian $Oxyz$ (đơn vị: mét). Một chiếc flycam đang bay ở vị trí $F${T3(Fp)}$. Tính khoảng cách (mét) từ flycam đến sườn đồi.`,
    explanation: R`$d(F, (P)) = \dfrac{|${nn.map((x, i) => `${x < 0 ? `(${x})` : x}\\cdot ${Fp[i]}`).join(' + ')} ${c < 0 ? '-' : '+'} ${Math.abs(c)}|}{\sqrt{${len2(nn)}}} = \dfrac{${val}}{${Ln}} = ${ans}$ (m).` };
};
// 20. Trả lời ngắn: tìm m để hai mặt phẳng vuông góc (TH)
T14[19] = (n) => {
  const nn = [intNZ(-3, 3), int(-4, 4), int(-4, 4)], d = int(-6, 6), p = intNZ(-5, 5), q0 = int(-4, 4), r = int(-4, 4), s = int(-6, 6);
  if (nn[1] === 0 && nn[2] === 0) return null;
  const num = -(nn[1] * q0 + nn[2] * r);
  if (num % nn[0] !== 0 || (q0 === 0 && r === 0)) return null;
  const m = num / nn[0] - p; if (Math.abs(m) > 30) return null;
  return { answer: [String(m)], _mkey: `${nn},${p},${q0},${r}`,
    verify: `(()=>{for(let m=-60;m<=60;m++){if(${nn[0]}*(m+(${p}))+${nn[1]}*(${q0})+${nn[2]}*(${r})===0)return m;}return null;})()`,
    prompt: R`${OXYZ}cho hai mặt phẳng $(P): ${PL(nn, d)}$ và $(Q): (m ${p > 0 ? '+' : '-'} ${Math.abs(p)})x${tm(q0, 'y')}${tm(r, 'z')}${tm(s, '')} = 0$. Tìm $m$ để $(P)$ vuông góc với $(Q)$.`,
    explanation: R`$(P) \perp (Q)$ ⇔ $\vec{n}_P \cdot \vec{n}_Q = 0$ ⇔ $${nn[0] === 1 ? '' : nn[0] === -1 ? '-' : nn[0]}(m ${p > 0 ? '+' : '-'} ${Math.abs(p)})${nn[1] === 0 ? '' : (nn[1] < 0 ? ' - ' : ' + ') + Math.abs(nn[1]) + '\\cdot ' + par0(q0)}${nn[2] === 0 ? '' : (nn[2] < 0 ? ' - ' : ' + ') + Math.abs(nn[2]) + '\\cdot ' + par0(r)} = 0$ ⇔ $m = ${m}$.` };
};
// 21. Trả lời ngắn thực tế: vùng quan sát của camera (VD, hình)
function camFig(F, th) {
  const W = 460, H = 320, cx = 230, top = 52, h = 190, r = h * Math.tan((th / 2) * Math.PI / 180), rr = Math.min(r, 140), ry = 0.22 * rr;
  const hh = rr / Math.tan((th / 2) * Math.PI / 180), cy = top + hh;
  const f1 = (v) => v.toFixed(1), yb = cy + ry + 24, yt = cy - ry - 24;
  let g = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Times New Roman" font-size="18"><rect width="${W}" height="${H}" fill="#fff"/>`;
  // mặt phẳng (P) luôn chứa trọn vùng quan sát
  g += `<polygon points="${f1(cx - rr - 75)},${f1(yb)} ${f1(cx - rr - 15)},${f1(yt)} ${f1(cx + rr + 75)},${f1(yt)} ${f1(cx + rr + 15)},${f1(yb)}" fill="#eef3e6" stroke="#555"/>`;
  g += `<ellipse cx="${cx}" cy="${cy}" rx="${rr.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#cfe3f5" stroke="#1f4fa8" stroke-dasharray="6 4"/>`;
  g += `<line x1="${cx}" y1="${top}" x2="${(cx - rr).toFixed(1)}" y2="${cy}" stroke="#000" stroke-width="1.4"/><line x1="${cx}" y1="${top}" x2="${(cx + rr).toFixed(1)}" y2="${cy}" stroke="#000" stroke-width="1.4"/>`;
  g += `<line x1="${cx}" y1="${top}" x2="${cx}" y2="${cy}" stroke="#555" stroke-dasharray="5 4"/><circle cx="${cx}" cy="${cy}" r="3" fill="#000"/>`;
  g += `<rect x="${cx - 9}" y="${top - 30}" width="18" height="26" rx="3" fill="#666"/><circle cx="${cx}" cy="${top}" r="4" fill="#000"/>`;
  const a1 = Math.PI / 2 + (th / 2) * Math.PI / 180, a2 = Math.PI / 2 - (th / 2) * Math.PI / 180, ra = 34;
  g += `<path d="M ${(cx + ra * Math.cos(a1)).toFixed(1)} ${(top + ra * Math.sin(a1)).toFixed(1)} A ${ra} ${ra} 0 0 0 ${(cx + ra * Math.cos(a2)).toFixed(1)} ${(top + ra * Math.sin(a2)).toFixed(1)}" fill="none" stroke="#c0392b" stroke-width="1.5"/>`;
  g += `<text x="${cx + 40}" y="${top + 22}" fill="#c0392b" font-size="16">${th}°</text><text x="${cx + 12}" y="${top - 8}" font-style="italic" font-size="16">C</text><text x="${f1(cx - rr - 52)}" y="${f1(yb - 8)}" font-style="italic" font-size="16">(P)</text>`;
  F.write(g + '</svg>\n');
}
T14[20] = (n, _k, F) => {
  const b = pick([[1, 2, 2, 3], [2, 1, 2, 3], [2, 3, 6, 7], [3, 2, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [0, 3, 4, 5]]);
  const nn = [b[0] * pick([1, -1]), b[1] * pick([1, -1]), b[2]], Ln = b[3], th = pick([60, 70, 80, 90, 100, 110, 115, 120]);
  const C = [int(-3, 5), int(-3, 5), int(3, 9)], c = int(-9, 9), val = dt(nn, C) + c;
  if (val <= 0) return null;
  const h = val / Ln; if (h < 2 || h > 9 || Math.abs(h * 10 - Math.round(h * 10)) > 1e-9) return null;
  const r = h * Math.tan((th / 2) * Math.PI / 180), ans = Math.round(r * 10) / 10;
  if (Math.abs(r * 10 - Math.round(r * 10) - 0.5) < 0.02 || comma(ans).length > 4) return null;
  return { answer: Number.isInteger(ans) ? [String(ans)] : [dot(ans), comma(ans)], image: F.rel, _fig: () => camFig(F, th), _mkey: `${nn},${C},${c},${th}`,
    verify: `(()=>{${DIST_JS}const h=dst(${JSON.stringify(nn)},${c},${JSON.stringify(C)});return Math.round(h*Math.tan(${th / 2}*Math.PI/180)*10)/10;})()`,
    prompt: R`Một camera có góc quan sát $${th}^\circ$ (hình bên). Trong không gian $Oxyz$ (đơn vị: mét), camera được đặt tại điểm $C${T3(C)}$ và chiếu thẳng về phía mặt phẳng $(P): ${PL(nn, c)}$ (trục của camera vuông góc với $(P)$). Vùng quan sát được trên mặt phẳng $(P)$ là hình tròn. Tính bán kính của hình tròn đó (đơn vị: mét, làm tròn kết quả đến hàng phần mười).`,
    explanation: R`Khoảng cách từ camera đến $(P)$: $h = d(C, (P)) = \dfrac{|${val}|}{${Ln}} = ${dn(h)}$. Tâm vùng quan sát là hình chiếu của $C$ trên $(P)$, bán kính $r = h\tan ${dn(th / 2)}^\circ \approx ${dn(ans)}$ (m).` };
};
// 22. Trả lời ngắn: điểm trên Ox cách đều hai mặt phẳng (VD)
T14[21] = (n) => {
  const b = pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [3, 4, 12, 13]]);
  const perm = () => { const p = pick([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]); return p.map((i) => b[i] * pick([1, -1])); };
  const n1 = perm(), n2 = perm(), d1 = int(-9, 9), d2 = int(-9, 9);
  if (Math.abs(n1[0]) === Math.abs(n2[0]) || n1[0] === 0 || n2[0] === 0 || isPar(n1, n2)) return null;
  const x1 = (d2 - d1) / (n1[0] - n2[0]), x2 = -(d1 + d2) / (n1[0] + n2[0]), S = x1 + x2;
  if (Math.abs(x1 - x2) < 1e-9 || Math.abs(S * 10 - Math.round(S * 10)) > 1e-9 || comma(S).length > 4) return null;
  return { answer: Number.isInteger(S) ? [String(S)] : [dot(S), comma(S)], _mkey: `${n1},${n2},${d1},${d2}`,
    verify: `(()=>{${DIST_JS}const f=x=>dst(${JSON.stringify(n1)},${d1},[x,0,0])-dst(${JSON.stringify(n2)},${d2},[x,0,0]);let s=0,c=0;for(let i=-4000;i<4000;i++){const a=i/40,b2=(i+1)/40;const fa=f(a),fb=f(b2);if(fa===0||fa*fb<0){let lo=a,hi=b2;for(let k=0;k<60;k++){const m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m;}s+=(lo+hi)/2;c++;}}return c===2?Math.round(s*10)/10:null;})()`,
    prompt: R`${OXYZ}cho hai mặt phẳng $(P): ${PL(n1, d1)}$ và $(Q): ${PL(n2, d2)}$. Có hai điểm $M$ thuộc trục $Ox$ cách đều hai mặt phẳng $(P)$ và $(Q)$. Tính tổng hoành độ của hai điểm đó${Number.isInteger(S) ? '' : ' (viết dưới dạng số thập phân)'}.`,
    explanation: R`$M(x; 0; 0)$. Hai vectơ pháp tuyến có cùng độ dài $\sqrt{${len2(n1)}} = ${b[3]}$ nên $d(M, (P)) = d(M, (Q))$ ⇔ $|${poly([[n1[0], 'x'], [d1, '']])}| = |${poly([[n2[0], 'x'], [d2, '']])}|$ ⇔ $x = ${fr(Q(d2 - d1, n1[0] - n2[0]))}$ hoặc $x = ${fr(Q(-(d1 + d2), n1[0] + n2[0]))}$. Tổng hai hoành độ bằng $${dn(S)}$.` };
};

export const META14 = [
  ['mcq', 'NB', false, false], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, true],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', true, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', false, false],
];

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META14, T: T14, hinhDir: resolve(here, '..', 'hinh', 'bai-14'), hinhRel: '../hinh/bai-14',
    head: { grade: 12, chapter: 'Chương V. Phương pháp tọa độ trong không gian', topic: 'Bài 14. Phương trình mặt phẳng', level: 'kha' },
    slugBase: 'toan12-bai14-phuong-trinh-mat-phang', titleBase: 'Bài 14. Phương trình mặt phẳng',
    desc: 'Đề bài tập về nhà Bài 14 (Phương trình mặt phẳng), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261215) });
}
