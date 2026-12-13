#!/usr/bin/env node
// Sinh 20 đề cho Toán 11 · Bài 16. Giới hạn của hàm số (đề 1 là đề gốc, đề 2–20 cùng khuôn).
//   node de-thi/toan-11/theo-bai/sinh-de/bai-16.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-11/theo-bai/hinh/bai-16/. Các khuôn được xuất ra (T16) để đề ôn tập chương V dùng lại.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { idxVerify, R, pick, int, intNZ, rnd, gcd, TF, dn, dot, comma, par, sgn, Q, fr, fv, isInt, poly, pt, LIM, Lx, LxInf, INF, place, numQ, axes, build } from './chung-chuong-5.mjs';

const CASES = (a, ca, b, cb) => R`f(x) = \begin{cases} ${a} & \text{nếu } ${ca} \\ ${b} & \text{nếu } ${cb} \end{cases}`;
const SYM = (fjs, a) => `((f,a)=>{const h=1e-4;return (f(a+h)+f(a-h))/2;})(${fjs},${a})`; // giới hạn hai phía của hàm trơn
const INFV = `(v=>Math.abs(v)>1e6?(v>0?Infinity:-Infinity):v)`;

export const T16 = [];
// 1. Giới hạn tại một điểm — thay trực tiếp (NB, bấm máy được)
T16[0] = (n, idx) => {
  const x0 = intNZ(-3, 3), b = intNZ(-6, 6), c = int(-9, 9), d = intNZ(-5, 5);
  if (x0 + d === 0 || d - x0 === 0 || x0 + d === 1) return null;
  const N = x0 * x0 + b * x0 + c, C = N / (x0 + d); if (!isInt(C) || C === 0) return null;
  const Cm = (x0 * x0 - b * x0 + c) / (d - x0); if (!isInt(Cm)) return null;
  const num = poly([[1, 'x^2'], [b, 'x'], [c, '']]), den = poly([[1, 'x'], [d, '']]);
  const q = numQ(C, [N, -C, Cm], idx, `((x)=>(x*x+(${b})*x+(${c}))/(x+(${d})))(${x0})`); if (!q) return null;
  return { ...q, _mkey: `${x0},${b},${c},${d}`, prompt: R`$${Lx(x0)} \dfrac{${num}}{${den}}$ bằng`,
    explanation: R`Mẫu số $${den}$ dần tới $${x0} ${sgn(d)} = ${x0 + d} \ne 0$ nên áp dụng quy tắc giới hạn của thương: $${Lx(x0)} \dfrac{${num}}{${den}} = \dfrac{${par(x0)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)} \cdot ${par(x0)}${c ? ' ' + sgn(c) : ''}}{${x0} ${sgn(d)}} = \dfrac{${N}}{${x0 + d}} = ${C}$. Phương án $${N}$ chỉ tính giới hạn của tử số; phương án $${Cm}$ thay nhầm $x = ${-x0}$.` };
};
// 2. Giới hạn tại vô cực của phân thức cùng bậc (NB, bấm máy được)
T16[1] = (n, idx) => {
  const a = intNZ(-7, 7), c = int(1, 7), b = intNZ(-9, 9), d = intNZ(-9, 9), sq = rnd() < 0.5, s = pick([1, -1]);
  if (Math.abs(a) === c || a * d === b * c || (sq && d === c)) return null;
  const num = sq ? poly([[a, 'x^2'], [b, 'x'], [1, '']]) : poly([[a, 'x'], [b, '']]), den = sq ? poly([[c, 'x^2'], [d, '']]) : poly([[c, 'x'], [d, '']]);
  const js = sq ? `(${a}*x*x+(${b})*x+1)/(${c}*x*x+(${d}))` : `(${a}*x+(${b}))/(${c}*x+(${d}))`;
  const w3 = sq ? Q(1, d) : Q(b, d);
  const q = numQ(Q(a, c), [Q(c, a), w3, 0], idx, `(x=>${js})(${s}*1e9)`); if (!q) return null;
  return { ...q, _mkey: `${a},${b},${c},${d},${sq},${s}`, prompt: R`$${LxInf(s)} \dfrac{${num}}{${den}}$ bằng`,
    explanation: R`Chia cả tử và mẫu cho $x${sq ? '^2' : ''}$: $\dfrac{${num}}{${den}} = \dfrac{${a} ${sq ? R`${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x} + \frac{1}{x^2}` : R`${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x}`}}{${c} ${d < 0 ? '-' : '+'} \frac{${Math.abs(d)}}{x${sq ? '^2' : ''}}} \to ${c === 1 ? a : R`\dfrac{${a}}{${c}} = ${fr(Q(a, c))}`}$ (vì $\lim \frac{1}{x^k} = 0$ khi $x \to ${INF(s)}$). Phương án $${fr(w3)}$ lấy tỉ số các hệ số tự do — sai.` };
};
// 3. Dạng 0/0 phân tích nhân tử (NB, bấm máy được)
T16[2] = (n, idx) => {
  const p = intNZ(-5, 5), q2 = intNZ(-6, 6); if (p === q2) return null;
  const num = poly([[1, 'x^2'], [-(p + q2), 'x'], [p * q2, '']]), den = poly([[1, 'x'], [-p, '']]);
  const q = numQ(p - q2, [0, p + q2, q2 - p], idx, SYM(`x=>(x*x-(${p + q2})*x+(${p * q2}))/(x-(${p}))`, p)); if (!q) return null;
  return { ...q, _mkey: `${p},${q2}`, prompt: R`$${Lx(p)} \dfrac{${num}}{${den}}$ bằng`,
    explanation: R`Tử và mẫu cùng dần tới $0$. Ta có $${num} = (${poly([[1, 'x'], [-p, '']])})(${poly([[1, 'x'], [-q2, '']])})$ nên với $x \ne ${p}$: $\dfrac{${num}}{${den}} = ${poly([[1, 'x'], [-q2, '']])}$. Do đó giới hạn bằng $${p} ${sgn(-q2)} = ${p - q2}$. Phương án $0$ là kết luận vội "tử bằng $0$"; phương án $${q2 - p}$ nhầm dấu.` };
};
// 4. Quy tắc giới hạn với hàm ẩn (NB)
T16[3] = (n, idx) => {
  const x0 = intNZ(-4, 5), a = intNZ(-6, 6), b = intNZ(-6, 6), p = int(2, 5);
  const cor = p * a + x0 * b;
  const q = numQ(cor, [p * a + b, a + x0 * b, p * (a + x0 * b)], idx, `((x)=>${p}*(${a}+(x-(${x0})))+x*(${b}-2*(x-(${x0}))))(${x0}+1e-9)`); if (!q) return null;
  return { ...q, _mkey: `${x0},${a},${b},${p}`, prompt: R`Cho hai hàm số $f(x)$, $g(x)$ thỏa mãn $${Lx(x0)} f(x) = ${a}$ và $${Lx(x0)} g(x) = ${b}$. Giá trị của $${Lx(x0)} \left[${p}f(x) + x \cdot g(x)\right]$ bằng`,
    explanation: R`Theo quy tắc tính giới hạn: $${Lx(x0)} \left[${p}f(x) + x \cdot g(x)\right] = ${p} \cdot ${Lx(x0)} f(x) + ${Lx(x0)} x \cdot ${Lx(x0)} g(x) = ${p} \cdot ${par(a)} + ${par(x0)} \cdot ${par(b)} = ${cor}$. Phương án $${p * a + b}$ quên nhân $\lim x = ${x0}$.` };
};
// 5. Đọc giới hạn một bên trên đồ thị (NB, hình)
function jumpFig(F, x0, L1, s1, L2, s2) {
  const A = axes({ W: 420, H: 330, xr: [-1, 5], yr: [-1, 6] });
  let g = A.g;
  g += A.curve((x) => L1 + s1 * (x - x0), -1, x0) + A.curve((x) => L2 + s2 * (x - x0), x0, 5);
  g += A.dash(x0, 0, x0, Math.max(L1, L2)) + A.dash(0, L1, x0, L1) + A.dash(0, L2, x0, L2);
  g += A.dotO(x0, L1) + A.dotF(x0, L2);
  const yv = L2 + s2 * (4.4 - x0), ly = s2 > 0 ? yv - 1.1 : yv + 0.6;
  g += A.text(4.4, Math.max(-0.6, Math.min(5.7, ly)), 'y = f(x)', -10, 0, 'font-style="italic" font-size="16"');
  F.write(g + A.end);
}
T16[4] = (n, idx, F) => {
  const x0 = pick([1, 2, 3]), L1 = int(1, 5), L2 = int(1, 5), s1 = pick([-1, 1]), s2 = pick([-1, 0, 1]), right = rnd() < 0.4;
  if (L1 === L2 || L1 === x0 || L2 === x0) return null;
  if (L1 + s1 * (-1 - x0) < -1 || L1 + s1 * (-1 - x0) > 6 || L2 + s2 * (5 - x0) < 0 || L2 + s2 * (5 - x0) > 6) return null;
  const cor = right ? L2 : L1, oth = right ? L1 : L2;
  const q = numQ(cor, [oth, x0, 0], idx, right ? `(${L2}+(${s2})*1e-9)` : `(${L1}+(${s1})*(-1e-9))`); if (!q) return null;
  return { ...q, _mkey: `${x0},${L1},${L2},${s1},${s2},${right}`, image: F.rel, _fig: () => jumpFig(F, x0, L1, s1, L2, s2),
    prompt: R`Cho hàm số $y = f(x)$ có đồ thị như hình bên. Giá trị của $${Lx(x0, right ? '+' : '-')} f(x)$ bằng`,
    explanation: R`Khi $x$ dần tới $${x0}$ từ bên ${right ? 'phải' : 'trái'} ($x ${right ? '>' : '<'} ${x0}$), điểm trên đồ thị chạy dọc nhánh ${right ? 'bên phải' : 'bên trái'} và tiến tới điểm $(${x0}; ${cor})$, nên $${Lx(x0, right ? '+' : '-')} f(x) = ${cor}$. Phương án $${oth}$ là giới hạn bên ${right ? 'trái' : 'phải'}; phương án $${x0}$ nhầm hoành độ với tung độ.` };
};
// 6. Quy tắc giới hạn vô cực (NB, trừu tượng)
T16[5] = (n, idx) => {
  const v = int(0, 2), L = intNZ(-6, 6), x0 = intNZ(-3, 4), sg = pick([1, -1]);
  const O = { pi: R`$+\infty$`, mi: R`$-\infty$`, z: '$0$', L: `$${L}$` };
  let corK, pr, expl, js;
  if (v === 0) {
    corK = L * sg > 0 ? 'pi' : 'mi';
    pr = R`$${Lx(x0)} f(x) = ${L}$, $${Lx(x0)} g(x) = 0$ và $g(x) ${sg > 0 ? '>' : '<'} 0$ với mọi $x \ne ${x0}$. Khi đó $${Lx(x0)} \dfrac{f(x)}{g(x)}$ bằng`;
    expl = R`Theo quy tắc tìm giới hạn của thương: tử dần tới $${L} ${L > 0 ? '> 0' : '< 0'}$, mẫu dần tới $0$ và mang dấu ${sg > 0 ? 'dương' : 'âm'}, nên $${Lx(x0)} \dfrac{f(x)}{g(x)} = ${INF(L * sg)}$.`;
    js = `(x=>(${L}+(x-(${x0})))/((${sg})*(x-(${x0}))*(x-(${x0}))))(${x0}+1e-5)`;
  } else if (v === 1) {
    corK = L * sg > 0 ? 'pi' : 'mi';
    pr = R`$${Lx(x0)} f(x) = ${L}$ và $${Lx(x0)} g(x) = ${INF(sg)}$. Khi đó $${Lx(x0)} \left[f(x)g(x)\right]$ bằng`;
    expl = R`Theo quy tắc tìm giới hạn của tích: $\lim f(x) = ${L} ${L > 0 ? '> 0' : '< 0'}$ và $\lim g(x) = ${INF(sg)}$ nên $\lim f(x)g(x) = ${INF(L * sg)}$.`;
    js = `(x=>(${L}+(x-(${x0})))*((${sg})/((x-(${x0}))*(x-(${x0})))))(${x0}+1e-5)`;
  } else {
    corK = 'z';
    pr = R`$${Lx(x0)} f(x) = ${L}$ và $${Lx(x0)} g(x) = ${INF(sg)}$. Khi đó $${Lx(x0)} \dfrac{f(x)}{g(x)}$ bằng`;
    expl = R`Theo quy tắc tìm giới hạn của thương: tử dần tới số $${L}$, mẫu dần tới $${INF(sg)}$ nên $\lim \dfrac{f(x)}{g(x)} = 0$.`;
    js = `(x=>(${L}+(x-(${x0})))/((${sg})/((x-(${x0}))*(x-(${x0})))))(${x0}+1e-5)`;
  }
  const keys = ['pi', 'mi', 'z', 'L'].filter((k) => k !== corK);
  const o = place([O[corK], corK], keys.map((k) => [O[k], k]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${v},${L},${x0},${sg}`,
    verify: idxVerify(o.map((x) => x[0]), `(()=>{const v=${js};const k=Math.abs(v)>1e6?(v>0?'pi':'mi'):Math.abs(v)<1e-6?'z':'L';return ${JSON.stringify(o.map((x) => x[1]))}.indexOf(k);})()`),
    prompt: R`Cho hai hàm số $f(x)$, $g(x)$ thỏa mãn ${pr}`, explanation: expl + R` Phương án $${L}$ là nhầm với giới hạn của $f(x)$.` };
};
// 7. Tìm a để giới hạn dạng 0/0 hữu hạn (TH)
T16[6] = (n, idx) => {
  const p = intNZ(-4, 4), a = intNZ(-7, 7), c = -p * p - a * p; if (c === 0) return null;
  const q = numQ(a, [-a, 2 * p + a, -2 * p - a], idx, `(()=>{let r=null;for(let a=-60;a<=60;a++){const f=x=>(x*x+a*x+(${c}))/(x-(${p}));if(Math.abs(f(${p}+1e-7))<1e4&&Math.abs(f(${p}-1e-7))<1e4)r=a;}return r;})()`); if (!q) return null;
  return { ...q, _mkey: `${p},${a}`, prompt: R`Biết $${Lx(p)} \dfrac{x^2 + ax ${sgn(c)}}{${poly([[1, 'x'], [-p, '']])}}$ là một số thực, với $a$ là hằng số. Giá trị của $a$ là`,
    explanation: R`Mẫu dần tới $0$ mà giới hạn hữu hạn nên tử cũng phải dần tới $0$: $${par(p)}^2 + ${par(p)}a ${sgn(c)} = 0$, suy ra $a = ${a}$. Khi đó $x^2 ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x ${sgn(c)} = (${poly([[1, 'x'], [-p, '']])})(${poly([[1, 'x'], [p + a, '']])})$ và giới hạn bằng $${2 * p + a}$. Phương án $${2 * p + a}$ là giá trị của giới hạn, không phải $a$.` };
};
// 8. Tìm a: lim (√(ax + b²) − b)/x = L (TH)
T16[7] = (n, idx) => {
  const b = int(1, 5), L = pick([1, 2, 3, 4, 5, -1, -2]), a = 2 * b * L;
  const q = numQ(a, [b * L, 2 * L, L * b * b], idx, `(()=>{let r=null;for(let a=-120;a<=120;a++){if(!a)continue;const v=${SYM(`x=>(Math.sqrt(a*x+${b * b})-${b})/x`, 0)};if(Math.abs(v-(${L}))<1e-5)r=a;}return r;})()`); if (!q) return null;
  return { ...q, _mkey: `${b},${L}`, prompt: R`Biết $${Lx(0)} \dfrac{\sqrt{ax + ${b * b}} - ${b}}{x} = ${L}$ với $a$ là hằng số khác $0$. Giá trị của $a$ là`,
    explanation: R`Nhân tử và mẫu với biểu thức liên hợp: $\dfrac{\sqrt{ax + ${b * b}} - ${b}}{x} = \dfrac{ax}{x\left(\sqrt{ax + ${b * b}} + ${b}\right)} = \dfrac{a}{\sqrt{ax + ${b * b}} + ${b}} \to \dfrac{a}{${2 * b}}$. Do đó $\dfrac{a}{${2 * b}} = ${L}$, $a = ${a}$. Phương án $${b * L}$ quên hệ số $2$ ở mẫu ($\sqrt{${b * b}} + ${b} = ${2 * b}$).` };
};
// 9. Thực tế: chi phí xử lí ô nhiễm (TH)
T16[8] = (n, idx) => {
  const k = pick([20, 30, 40, 45, 50, 60, 80, 90, 100, 120]), qv = pick([20, 50, 75, 80, 90]);
  const act = (k * qv) / (100 - qv), wv = (k * qv) / 100; if (Math.abs(act - wv) < 1e-9) return null;
  const C = `(p=>${k}*p/(100-p))`;
  const opts = [
    [R`$${LIM('p', '100^{-}')} C(p) = +\infty$`, `${C}(100-1e-9)>1e6`],
    [R`$${LIM('p', '100^{-}')} C(p) = -\infty$`, `${C}(100-1e-9)<-1e6`],
    [R`$${LIM('p', '0^{+}')} C(p) = ${k}$`, `Math.abs(${C}(1e-9)-${k})<1e-6`],
    [R`$C(${qv}) = ${dn(wv)}$`, `Math.abs(${C}(${qv})-${wv})<1e-9`],
  ];
  const o = place(opts[0], opts.slice(1), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${k},${qv}`,
    verify: `(()=>{const t=[${o.map((x) => `()=>${x[1]}`).join(',')}].map(f=>f());return t.filter(Boolean).length===1?t.indexOf(true):-1;})()`,
    prompt: R`Chi phí (triệu đồng) để loại bỏ $p\%$ chất gây ô nhiễm trong nước thải của một nhà máy được ước tính bởi $C(p) = \dfrac{${k}p}{100 - p}$, với $0 \le p < 100$. Khẳng định nào sau đây đúng?`,
    explanation: R`Khi $p \to 100^{-}$: tử $${k}p \to ${100 * k} > 0$, mẫu $100 - p \to 0$ và $100 - p > 0$, nên $${LIM('p', '100^{-}')} C(p) = +\infty$ (muốn loại bỏ gần hết chất ô nhiễm thì chi phí lớn vô cùng). Các khẳng định khác sai: $${LIM('p', '0^{+}')} C(p) = \dfrac{0}{100} = 0$; $C(${qv}) = \dfrac{${k} \cdot ${qv}}{${100 - qv}} = ${dn(act)}$.` };
};
// 10. Giới hạn tại −∞ có căn, đáp án chứa tham số (VD)
T16[9] = (n, idx) => {
  const m = int(1, 4), b = intNZ(-5, 5), c = int(1, 9), d = intNZ(-5, 5);
  const inner = poly([[m * m, 'x^2'], [b, 'x'], [c, '']]);
  const opts = [[`$k - ${m}$`, `K-${m}`], [`$k + ${m}$`, `K+${m}`], [`$${m} - k$`, `${m}-K`], [`$-k - ${m}$`, `-K-${m}`]];
  const o = place(opts[0], opts.slice(1), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${m},${b},${c},${d}`,
    verify: `(()=>{const K=0.37,X=-1e6;const v=(Math.sqrt(${m * m}*X*X+(${b})*X+${c})+K*X)/(X+(${d}));const o=[${o.map((x) => x[1]).join(',')}];return o.findIndex(w=>Math.abs(w-v)<1e-4);})()`,
    prompt: R`Cho $k$ là một số thực. Giới hạn $${LxInf(-1)} \dfrac{\sqrt{${inner}} + kx}{${poly([[1, 'x'], [d, '']])}}$ bằng`,
    explanation: R`Khi $x < 0$ thì $\sqrt{x^2} = |x| = -x$, nên $\sqrt{${inner}} = -x\sqrt{${m * m} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x} + \frac{${c}}{x^2}}$. Chia tử và mẫu cho $x$: $\dfrac{-\sqrt{${m * m} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x} + \frac{${c}}{x^2}} + k}{1 ${d < 0 ? '-' : '+'} \frac{${Math.abs(d)}}{x}} \to -${m} + k = k - ${m}$. Phương án $k + ${m}$ là quên $|x| = -x$ khi $x \to -\infty$.` };
};
// 11. Tìm m để tồn tại giới hạn tại điểm nối (VD)
T16[10] = (n, idx) => {
  const p = intNZ(-3, 3), q2 = intNZ(-5, 5), m = intNZ(-5, 5); if (p === q2) return null;
  const c = p - q2 - m * p;
  const e1 = (p + q2 - c) / p, e2 = (q2 - p - c) / p; if (!isInt(e1) || !isInt(e2)) return null;
  const top = poly([[1, 'x^2'], [-(p + q2), 'x'], [p * q2, '']]), bot = poly([[1, 'x'], [-p, '']]);
  const lin = c === 0 ? 'mx' : R`mx ${sgn(c)}`;
  const q = numQ(m, [e1, e2, -m], idx, `(()=>{let r=null;const R=(x=>(x*x-(${p + q2})*x+(${p * q2}))/(x-(${p})))(${p}+1e-6);for(let m=-60;m<=60;m++){const Lf=m*(${p}-1e-9)+(${c});if(Math.abs(Lf-R)<1e-4)r=m;}return r;})()`); if (!q) return null;
  return { ...q, _mkey: `${p},${q2},${m}`,
    prompt: R`Cho hàm số $${CASES(R`\dfrac{${top}}{${bot}}`, `x > ${p}`, lin, `x < ${p}`)}$ với $m$ là tham số. Biết $${Lx(p)} f(x)$ tồn tại. Giá trị của $m$ là`,
    explanation: R`$${Lx(p, '+')} f(x) = ${Lx(p, '+')} \dfrac{(${bot})(${poly([[1, 'x'], [-q2, '']])})}{${bot}} = ${p} ${sgn(-q2)} = ${p - q2}$; $${Lx(p, '-')} f(x) = ${par(p)}m ${sgn(c)}$. Giới hạn tồn tại khi hai giới hạn một bên bằng nhau: $${par(p)}m ${sgn(c)} = ${p - q2}$, suy ra $m = ${m}$. Phương án $${e1}$ là do tính nhầm giới hạn bên phải bằng $${p + q2}$.` };
};
// 12. Tam giác OAB (SGK Vận dụng): giới hạn liên quan chân đường cao H (VD, hình)
function oabFig(F, b) {
  const W = 420, H = 320, O = [60, 270], A = [360, 270], B = [60, 270 - 300 / 2.2]; // vẽ ứng với a = 2,2b
  const ax = A[0] - O[0], by = O[1] - B[1], t = (by * by) / (ax * ax + by * by);
  const Hp = [B[0] + t * (A[0] - B[0]), B[1] + t * (A[1] - B[1])];
  const f = (v) => v.toFixed(1);
  let g = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Times New Roman" font-size="18"><rect width="${W}" height="${H}" fill="#fff"/><defs><marker id="ar" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="#000"/></marker></defs>`;
  g += `<line x1="40" y1="270" x2="400" y2="270" stroke="#000" stroke-width="1.5" marker-end="url(#ar)"/><line x1="60" y1="295" x2="60" y2="20" stroke="#000" stroke-width="1.5" marker-end="url(#ar)"/>`;
  g += `<text x="392" y="292" font-style="italic">x</text><text x="68" y="28" font-style="italic">y</text><text x="42" y="290" font-style="italic">O</text>`;
  g += `<polygon points="${O.join(',')} ${A.join(',')} ${f(B[0])},${f(B[1])}" fill="#cfe3ff" fill-opacity="0.6" stroke="#1f4fa8" stroke-width="2"/>`;
  g += `<line x1="${O[0]}" y1="${O[1]}" x2="${f(Hp[0])}" y2="${f(Hp[1])}" stroke="#c0392b" stroke-width="2"/>`;
  // dấu góc vuông tại H
  const u = [(A[0] - B[0]), (A[1] - B[1])], ul = Math.hypot(...u), e = [u[0] / ul * 10, u[1] / ul * 10], v = [(O[0] - Hp[0]), (O[1] - Hp[1])], vl = Math.hypot(...v), w = [v[0] / vl * 10, v[1] / vl * 10];
  g += `<polyline points="${f(Hp[0] + e[0])},${f(Hp[1] + e[1])} ${f(Hp[0] + e[0] + w[0])},${f(Hp[1] + e[1] + w[1])} ${f(Hp[0] + w[0])},${f(Hp[1] + w[1])}" fill="none" stroke="#000" stroke-width="1.2"/>`;
  g += `<text x="${A[0] - 6}" y="292" font-style="italic">A</text><text x="${(O[0] + A[0]) / 2}" y="292" font-style="italic">a</text>`;
  g += `<text x="${B[0] + 8}" y="${f(B[1] - 8)}"><tspan font-style="italic">B</tspan>(0; ${b})</text>`;
  g += `<text x="${f(Hp[0] + 6)}" y="${f(Hp[1] - 8)}" font-style="italic">H</text><text x="${f((O[0] + Hp[0]) / 2 + 4)}" y="${f((O[1] + Hp[1]) / 2 + 16)}" font-style="italic">h</text>`;
  g += `<circle cx="${O[0]}" cy="${O[1]}" r="3"/><circle cx="${A[0]}" cy="${A[1]}" r="3"/><circle cx="${f(B[0])}" cy="${f(B[1])}" r="3"/><circle cx="${f(Hp[0])}" cy="${f(Hp[1])}" r="3"/>`;
  F.write(g + '</svg>\n');
}
T16[11] = (n, idx, F) => {
  const v = int(0, 3), b = v === 1 ? int(2, 4) : int(2, 9);
  const LA = LIM('a', R`+\infty`), L0 = LIM('a', '0^{+}');
  let ask, cor, w, js, expl;
  const HXY = R`Trong tam giác vuông $OAB$: $AB = \sqrt{a^2 + ${b * b}}$, $BH = \dfrac{OB^2}{AB} = \dfrac{${b * b}}{\sqrt{a^2 + ${b * b}}}$, nên $\dfrac{BH}{AB} = \dfrac{${b * b}}{a^2 + ${b * b}}$. Suy ra $x_H = a \cdot \dfrac{BH}{AB} = \dfrac{${b * b}a}{a^2 + ${b * b}}$ và $y_H = ${b} - ${b} \cdot \dfrac{BH}{AB} = \dfrac{${b}a^2}{a^2 + ${b * b}}$.`;
  if (v === 0) { ask = R`$${LA} \left(a \cdot x_H\right)$`; cor = [`$${b * b}$`, b * b]; w = [[`$${b}$`, b], ['$0$', 0], [R`$+\infty$`, 'I']]; js = 'a*xH'; expl = R`$a \cdot x_H = \dfrac{${b * b}a^2}{a^2 + ${b * b}} = \dfrac{${b * b}}{1 + \frac{${b * b}}{a^2}} \to ${b * b}$.`; }
  else if (v === 1) { ask = R`$${LA} \left[a^2\left(${b} - y_H\right)\right]$`; cor = [`$${b ** 3}$`, b ** 3]; w = [[`$${b * b}$`, b * b], ['$0$', 0], [R`$+\infty$`, 'I']]; js = `a*a*(${b}-yH)`; expl = R`$${b} - y_H = \dfrac{${b ** 3}}{a^2 + ${b * b}}$ nên $a^2(${b} - y_H) = \dfrac{${b ** 3}}{1 + \frac{${b * b}}{a^2}} \to ${b ** 3}$.`; }
  else if (v === 2) { ask = R`$${L0} \dfrac{y_H}{a^2}$`; cor = [R`$\dfrac{1}{${b}}$`, 1 / b]; w = [[`$${b}$`, b], ['$0$', 0], [R`$+\infty$`, 'I']]; js = 'yH/(a*a)'; expl = R`$\dfrac{y_H}{a^2} = \dfrac{${b}}{a^2 + ${b * b}} \to \dfrac{${b}}{${b * b}} = \dfrac{1}{${b}}$ khi $a \to 0^{+}$.`; }
  else { ask = R`$${LA} h$`; cor = [`$${b}$`, b]; w = [['$0$', 0], [b % 2 ? R`$\dfrac{${b}}{2}$` : `$${b / 2}$`, b / 2], [R`$+\infty$`, 'I']]; js = 'OH'; expl = R`$h = OH = \dfrac{OA \cdot OB}{AB} = \dfrac{${b}a}{\sqrt{a^2 + ${b * b}}} = \dfrac{${b}}{\sqrt{1 + \frac{${b * b}}{a^2}}} \to ${b}$: khi $A$ ra xa vô cực thì $H$ dần tới $B$.`; }
  const o = place(cor, w, idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${v},${b}`, image: F.rel, _fig: () => oabFig(F, b),
    verify: idxVerify(o.map((x) => x[0]), `(()=>{const a=${v === 2 ? '1e-5' : '1e5'},b=${b};const xH=a*b*b/(a*a+b*b),yH=a*a*b/(a*a+b*b),OH=a*b/Math.sqrt(a*a+b*b);const val=${js};const o=${JSON.stringify(o.map((x) => x[1]))};return o.findIndex(w=>w==='I'?val>1e6:Math.abs(w-val)<1e-4);})()`),
    prompt: R`Trong mặt phẳng tọa độ $Oxy$, cho tam giác $OAB$ vuông tại $O$ với $A(a; 0)$ $(a > 0)$ và $B(0; ${b})$ như hình bên. Gọi $H(x_H; y_H)$ là chân đường cao kẻ từ $O$ và $h = OH$. Giới hạn ${ask} bằng`,
    explanation: HXY + ' ' + expl };
};
// 13. Đúng/Sai: giới hạn một bên của hàm hai công thức (NB)
T16[12] = (n, pat) => {
  const x0 = intNZ(-2, 3), p = intNZ(-4, 4), q = int(-6, 6), r = int(-6, 6), dir = pick([1, -1]);
  const L1 = p * x0 + q, L2 = x0 * x0 + r; if (L1 === L2) return null;
  const lin = poly([[p, 'x'], [q, '']]), sq = poly([[1, 'x^2'], [r, '']]);
  const dTrue = dir < 0 ? (p > 0 ? -1 : 1) : 1; // x→−∞: px+q; x→+∞: x²+r
  const dS = pat[3] ? dTrue : -dTrue;
  return { answer: pat, _mkey: `${x0},${p},${q},${r},${dir}`,
    options: [R`a) $${Lx(x0, '-')} f(x) = ${pat[0] ? L1 : L2}$.`, R`b) $${Lx(x0, '+')} f(x) = ${pat[1] ? L2 : L1}$.`,
      pat[2] ? R`c) Không tồn tại $${Lx(x0)} f(x)$.` : R`c) $${Lx(x0)} f(x) = ${L2}$.`, R`d) $${LxInf(dir)} f(x) = ${INF(dS)}$.`],
    verify: `(()=>{const f=x=>x<${x0}?(${p})*x+(${q}):x*x+(${r});const l=f(${x0}-1e-9),rr=f(${x0}+1e-9),e=(u,v)=>Math.abs(u-v)<1e-6;const big=f(${dir}*1e9);return [e(l,${pat[0] ? L1 : L2}), e(rr,${pat[1] ? L2 : L1}), ${pat[2] ? '!e(l,rr)' : `e(l,rr)&&e(l,${L2})`}, (big>1e6?1:big<-1e6?-1:0)===${dS}];})()`,
    prompt: R`Cho hàm số $${CASES(lin, `x < ${x0}`, sq, R`x \ge ${x0}`)}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. Với $x < ${x0}$, $f(x) = ${lin}$ nên $${Lx(x0, '-')} f(x) = ${p} \cdot ${par(x0)}${q ? ' ' + sgn(q) : ''} = ${L1}$. b) ${TF(pat[1])}. Với $x > ${x0}$, $f(x) = ${sq}$ nên $${Lx(x0, '+')} f(x) = ${par(x0)}^2${r ? ' ' + sgn(r) : ''} = ${L2}$. c) ${TF(pat[2])}. Hai giới hạn một bên khác nhau ($${L1} \ne ${L2}$) nên không tồn tại $${Lx(x0)} f(x)$. d) ${TF(pat[3])}. ${dir < 0 ? R`Khi $x \to -\infty$ thì $f(x) = ${lin}$, hệ số của $x$ là $${p} ${p > 0 ? '> 0' : '< 0'}$ nên $f(x) \to ${INF(dTrue)}$.` : R`Khi $x \to +\infty$ thì $f(x) = ${sq} \to +\infty$.`}` };
};
// 14. Đúng/Sai: phân thức bậc nhất — giới hạn tại vô cực và giới hạn vô cực (TH)
T16[13] = (n, pat) => {
  const a = intNZ(-5, 5), b = int(-9, 9), p = intNZ(-4, 4), e = a * p + b; if (e === 0) return null;
  const s = Math.sign(e), num = poly([[a, 'x'], [b, '']]), den = poly([[1, 'x'], [-p, '']]);
  const aF = Q(-b, p); if (fv(aF) === a) return null;
  return { answer: pat, _mkey: `${a},${b},${p}`,
    options: [R`a) $${LxInf(1)} g(x) = ${pat[0] ? a : fr(aF)}$.`, R`b) $${Lx(p, '+')} g(x) = ${INF(pat[1] ? s : -s)}$.`, R`c) $${Lx(p, '-')} g(x) = ${INF(pat[2] ? -s : s)}$.`, R`d) $${LxInf(1)} x\left[g(x) ${sgn(-a)}\right] = ${pat[3] ? e : -e}$.`],
    verify: `(()=>{const g=x=>(${a}*x+(${b}))/(x-(${p})),c=v=>v>1e6?1:v<-1e6?-1:0,e=(u,v)=>Math.abs(u-v)<1e-5;return [e(g(1e9),${pat[0] ? a : fv(aF)}), c(g(${p}+1e-9))===${pat[1] ? s : -s}, c(g(${p}-1e-9))===${pat[2] ? -s : s}, e(1e8*(g(1e8)-(${a})),${pat[3] ? e : -e})];})()`,
    prompt: R`Cho hàm số $g(x) = \dfrac{${num}}{${den}}$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. Chia tử và mẫu cho $x$: $g(x) = \dfrac{${a} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x}}{1 ${p < 0 ? '+' : '-'} \frac{${Math.abs(p)}}{x}} \to ${a}$. b) ${TF(pat[1])}. Khi $x \to ${pt(p, '+')}$: tử $\to ${a} \cdot ${par(p)}${b ? ' ' + sgn(b) : ''} = ${e} ${e > 0 ? '> 0' : '< 0'}$, mẫu $\to 0$ và $x ${sgn(-p)} > 0$, nên $g(x) \to ${INF(s)}$. c) ${TF(pat[2])}. Khi $x \to ${pt(p, '-')}$: mẫu $\to 0$ và mang dấu âm, nên $g(x) \to ${INF(-s)}$. d) ${TF(pat[3])}. $g(x) ${sgn(-a)} = \dfrac{${e}}{${den}}$ nên $x\left[g(x) ${sgn(-a)}\right] = \dfrac{${e === 1 ? '' : e === -1 ? '-' : e}x}{${den}} \to ${e}$.` };
};
// 15. Đúng/Sai thực tế: khối lượng tương đối tính (VD)
const EIN = [[3, 5, 4], [4, 5, 3], [5, 13, 12], [12, 13, 5], [8, 17, 15], [15, 17, 8], [7, 25, 24], [24, 25, 7]]; // v/c = n/d, √(d²−n²) = m
const lcm = (a, b) => (a * b) / gcd(a, b);
T16[14] = (n, pat) => {
  const [nb, db, mb] = pick(EIN), [nd, dd, md] = pick(EIN); if (nb === nd && db === dd) return null;
  const base = lcm(mb, nb); if (base > 240) return null;
  const M = base * int(1, Math.floor(240 / base)); if (M < 12) return null;
  const mv = (M * db) / mb, mvF = (M * db) / nb;
  const rd = pat[3] ? [nd, dd] : [md, dd];
  return { answer: pat, _mkey: `${M},${nb},${db},${nd},${dd}`,
    options: [R`a) Hàm số $m(v)$ xác định trên nửa khoảng ${pat[0] ? '$[0; c)$' : '$[0; c]$'}.`,
      R`b) Khi vật chuyển động với vận tốc $v = \dfrac{${nb}}{${db}}c$ thì khối lượng của vật là $${dn(pat[1] ? mv : mvF)}$ kg.`,
      R`c) $${LIM('v', 'c^{-}')} m(v) = ${pat[2] ? R`+\infty` : '0'}$.`,
      R`d) Khối lượng của vật lớn hơn hoặc bằng $\dfrac{${dd}}{${md}}m_0$ khi và chỉ khi $v \ge \dfrac{${rd[0]}}{${rd[1]}}c$.`],
    verify: `(()=>{const m=v=>${M}/Math.sqrt(1-v*v);const e=(u,v)=>Math.abs(u-v)<1e-6;return [${pat[0] ? '!Number.isFinite(m(1))' : 'Number.isFinite(m(1))'}, e(m(${nb}/${db}),${pat[1] ? mv : mvF}), ${pat[2] ? 'm(1-1e-12)>1e5' : 'Math.abs(m(1-1e-12))<1e-6'}, e(m(${rd[0]}/${rd[1]}),${M}*${dd}/${md})];})()`,
    prompt: R`Theo thuyết tương đối của Einstein, khối lượng của một vật chuyển động với vận tốc $v$ là $m(v) = \dfrac{m_0}{\sqrt{1 - \frac{v^2}{c^2}}}$, trong đó $m_0$ là khối lượng của vật khi đứng yên, $c$ là vận tốc ánh sáng. Xét một vật có $m_0 = ${M}$ kg. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. Điều kiện $1 - \frac{v^2}{c^2} > 0$ và $v \ge 0$ cho $0 \le v < c$: tập xác định là $[0; c)$. b) ${TF(pat[1])}. $1 - \left(\frac{${nb}}{${db}}\right)^2 = \frac{${mb * mb}}{${db * db}}$ nên $m = ${M} \cdot \dfrac{${db}}{${mb}} = ${dn(mv)}$ (kg). c) ${TF(pat[2])}. Khi $v \to c^{-}$ thì $\sqrt{1 - \frac{v^2}{c^2}} \to 0^{+}$ và tử $= ${M} > 0$ nên $m(v) \to +\infty$. d) ${TF(pat[3])}. $m \ge \dfrac{${dd}}{${md}}m_0 \Leftrightarrow \sqrt{1 - \frac{v^2}{c^2}} \le \dfrac{${md}}{${dd}} \Leftrightarrow \dfrac{v^2}{c^2} \ge \dfrac{${nd * nd}}{${dd * dd}} \Leftrightarrow v \ge \dfrac{${nd}}{${dd}}c$.` };
};
// 16. Đúng/Sai: đọc đồ thị y = c + a/(x − b) (TH, hình)
function hypFig(F, b, c, k) {
  const yr = [Math.min(-4, c - 4), Math.max(5, c + 5)];
  const A = axes({ W: 440, H: 360, xr: [-5, 6], yr });
  let g = A.g;
  g += A.dash(b, yr[0], b, yr[1], '#1f4fa8') + A.dash(-5, c, 6, c, '#1f4fa8');
  g += A.curve((x) => c + k / (x - b), -5, b - 0.02) + A.curve((x) => c + k / (x - b), b + 0.02, 6);
  g += A.dash(b + 1, 0, b + 1, c + k) + A.dash(0, c + k, b + 1, c + k);
  g += A.dotF(b + 1, c + k);
  // nhãn M: bên phải điểm (bên trái nếu sát trục Oy), tránh nhánh đồ thị và trục Ox
  const left = b + 1 <= 0, mdy = k > 0 ? -10 : 22;
  g += A.text(b + 1, c + k, `M(${b + 1}; ${c + k})`, left ? -10 : 10, mdy, `font-size="16"${left ? ' text-anchor="end"' : ''}`);
  // nhãn tiệm cận: x = b ở phía trên, phía không có nhánh đồ thị; y = c ở bên phải, phía không có nhánh
  g += A.text(b, yr[1], `x = ${b}`, k > 0 ? -8 : 8, 20, `font-size="15" fill="#1f4fa8"${k > 0 ? ' text-anchor="end"' : ''}`);
  // bên phải: nhánh tiến tới y = c từ phía trên nếu a > 0 → nhãn đặt dưới; nếu nhãn lấn vào trục Ox thì chuyển sang mép trái, phía ngược lại
  const below = k > 0, toAxis = (below && c > 0 && c <= 1) || (!below && c < 0 && c >= -1);
  if (!toAxis) g += A.text(6, c, `y = ${c}`, -6, below ? 20 : -8, 'font-size="15" fill="#1f4fa8" text-anchor="end"');
  else g += A.text(-5, c, `y = ${c}`, 6, below ? -8 : 20, 'font-size="15" fill="#1f4fa8"');
  F.write(g + A.end);
}
T16[15] = (n, pat, F) => {
  const b = pick([-2, -1, 1, 2]), c = pick([-2, -1, 1, 2]), k = pick([-3, -2, -1, 1, 2, 3]);
  if (b + 1 === 0 || Math.abs(c + k) < 2) return null;
  const s = Math.sign(k), fx = R`${c} + \dfrac{a}{${poly([[1, 'x'], [-b, '']])}}`;
  return { answer: pat, _mkey: `${b},${c},${k}`, image: F.rel, _fig: () => hypFig(F, b, c, k),
    options: [R`a) $${LxInf(1)} f(x) = ${pat[0] ? c : c + k}$.`, R`b) $${Lx(b, '+')} f(x) = ${INF(pat[1] ? s : -s)}$.`, R`c) $${Lx(b, '-')} f(x) = ${INF(pat[2] ? -s : s)}$.`, R`d) $${LxInf(-1)} x\left[f(x) ${sgn(-c)}\right] = ${pat[3] ? k : -k}$.`],
    verify: `(()=>{const a=(${c + k})-(${c})*1;const f=x=>${c}+a/(x-(${b}));const cl=v=>v>1e6?1:v<-1e6?-1:0,e=(u,v)=>Math.abs(u-v)<1e-5;return [e(f(1e9),${pat[0] ? c : c + k}), cl(f(${b}+1e-9))===${pat[1] ? s : -s}, cl(f(${b}-1e-9))===${pat[2] ? -s : s}, e(-1e8*(f(-1e8)-(${c})),${pat[3] ? k : -k})];})()`,
    prompt: R`Cho hàm số $f(x) = ${fx}$ (với $a$ là hằng số) có đồ thị như hình bên; đồ thị đi qua điểm $M$. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`Đồ thị đi qua $M(${b + 1}; ${c + k})$ nên $${c} + \dfrac{a}{1} = ${c + k}$, suy ra $a = ${k}$. a) ${TF(pat[0])}. $\dfrac{${k}}{${poly([[1, 'x'], [-b, '']])}} \to 0$ khi $x \to +\infty$ nên $\lim f(x) = ${c}$ (đường nét đứt $y = ${c}$). b) ${TF(pat[1])}. Khi $x \to ${pt(b, '+')}$: $x ${sgn(-b)} \to 0$, $x ${sgn(-b)} > 0$, tử $${k} ${k > 0 ? '> 0' : '< 0'}$ nên $f(x) \to ${INF(s)}$. c) ${TF(pat[2])}. Khi $x \to ${pt(b, '-')}$: $x ${sgn(-b)} < 0$ nên $f(x) \to ${INF(-s)}$. d) ${TF(pat[3])}. $x\left[f(x) ${sgn(-c)}\right] = \dfrac{${k === 1 ? '' : k === -1 ? '-' : k}x}{${poly([[1, 'x'], [-b, '']])}} \to ${k}$.` };
};
// 17. Trả lời ngắn: quy tắc giới hạn với hàm ẩn (NB)
T16[16] = (n) => {
  const x0 = intNZ(-4, 4), a = intNZ(-6, 6), p = intNZ(-5, 5), ans = a * a + p * x0;
  return { answer: [String(ans)], _mkey: `${x0},${a},${p}`, verify: `((x)=>{const f=${a}+(x-(${x0}));return Math.round((f*f+(${p})*x)*1e6)/1e6;})(${x0}+1e-9)`,
    prompt: R`Cho hàm số $f(x)$ thỏa mãn $${Lx(x0)} f(x) = ${a}$. Tính $${Lx(x0)} \left[f^2(x) ${p < 0 ? '-' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x\right]$.`,
    explanation: R`Theo quy tắc tính giới hạn: $\lim f^2(x) = \left[\lim f(x)\right]^2 = ${par(a)}^2 = ${a * a}$ và $\lim ${Math.abs(p) === 1 ? '' : Math.abs(p)}x = ${Math.abs(p) * x0}$. Vậy giới hạn bằng $${a * a} ${p < 0 ? '-' : '+'} ${par(Math.abs(p) * x0)} = ${ans}$.` };
};
// 18. Trả lời ngắn: lim f/(x−p) = L ⇒ lim f/(x²−p²) (NB)
T16[17] = (n) => {
  const p = intNZ(-4, 4), h = intNZ(-14, 14), ans = h / 2, L = 2 * p * ans; if (!Number.isInteger(L) || Math.abs(L) > 60) return null;
  return { answer: [dot(ans), comma(ans)], _mkey: `${p},${L}`, verify: `Math.round(${SYM(`x=>(${L}*(x-(${p}))+(x-(${p}))*(x-(${p})))/(x*x-${p * p})`, p)}*1e6)/1e6`,
    prompt: R`Cho hàm số $f(x)$ thỏa mãn $${Lx(p)} \dfrac{f(x)}{${poly([[1, 'x'], [-p, '']])}} = ${L}$. Tính $${Lx(p)} \dfrac{f(x)}{x^2 - ${p * p}}$.`,
    explanation: R`Với $x \ne \pm ${Math.abs(p)}$: $\dfrac{f(x)}{x^2 - ${p * p}} = \dfrac{f(x)}{${poly([[1, 'x'], [-p, '']])}} \cdot \dfrac{1}{${poly([[1, 'x'], [p, '']])}}$. Do đó giới hạn bằng $${L} \cdot \dfrac{1}{${p} ${sgn(p)}} = \dfrac{${L}}{${2 * p}} = ${dn(ans)}$.` };
};
// 19. Trả lời ngắn thực tế: chi phí trung bình (TH)
const PROD = [['xe đạp điện', 'chiếc', [6, 7, 8, 9]], ['máy lọc nước', 'chiếc', [3, 4, 5]], ['quạt điện', 'chiếc', [0.4, 0.5, 0.6]], ['bàn ghế học sinh', 'bộ', [1.2, 1.5, 2]]];
T16[18] = (n) => {
  const [prod, cl, vs] = pick(PROD), v = pick(vs), Fc = pick([120, 150, 180, 200, 240, 300, 360, 400, 450, 500, 600]), d = pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]);
  const ans = Fc / d; if (!isInt(ans) || ans > 9999) return null;
  return { answer: [String(Math.round(ans))], _mkey: `${Fc},${d}`, verify: `(()=>{let x=1;while((${Fc}+${v}*x)/x-${v}>${d}+1e-12)x++;return x;})()`,
    prompt: R`Một xưởng sản xuất ${prod} có chi phí cố định là $${Fc}$ triệu đồng và chi phí sản xuất mỗi ${cl} là $${dn(v)}$ triệu đồng. Gọi $\overline{C}(x)$ là chi phí trung bình (triệu đồng) cho mỗi sản phẩm khi xưởng sản xuất $x$ sản phẩm và $L = ${LxInf(1)} \overline{C}(x)$. Xưởng cần sản xuất ít nhất bao nhiêu sản phẩm để chi phí trung bình cho mỗi sản phẩm không vượt quá $L + ${dn(d)}$ triệu đồng?`,
    explanation: R`Tổng chi phí khi sản xuất $x$ sản phẩm là $${Fc} + ${dn(v)}x$, nên $\overline{C}(x) = \dfrac{${Fc} + ${dn(v)}x}{x} = ${dn(v)} + \dfrac{${Fc}}{x}$ và $L = ${dn(v)}$. Cần $${dn(v)} + \dfrac{${Fc}}{x} \le ${dn(v)} + ${dn(d)} \Leftrightarrow x \ge \dfrac{${Fc}}{${dn(d)}} = ${Math.round(ans)}$. Vậy ít nhất $${Math.round(ans)}$ sản phẩm.` };
};
// 20. Trả lời ngắn: tìm a để lim (√(x²+ax+b) ∓ x) = L (TH)
T16[19] = (n) => {
  const L2 = intNZ(-12, 12), L = L2 / 2, b = int(1, 9), s = pick([1, -1]); // s=1: x→+∞, √−x; s=−1: x→−∞, √+x
  const a = s > 0 ? 2 * L : -2 * L;
  return { answer: [String(a)], _mkey: `${L2},${b},${s}`, verify: `(()=>{let r=null;for(let a=-40;a<=40;a++){const X=${s}*1e6;const v=Math.sqrt(X*X+a*X+${b})${s > 0 ? '-' : '+'}X;if(Math.abs(v-(${L}))<1e-3)r=a;}return r;})()`,
    prompt: R`Biết $${LxInf(s)} \left(\sqrt{x^2 + ax + ${b}} ${s > 0 ? '-' : '+'} x\right) = ${dn(L)}$ với $a$ là hằng số. Tìm $a$.`,
    explanation: s > 0 ? R`Nhân với liên hợp: $\sqrt{x^2 + ax + ${b}} - x = \dfrac{ax + ${b}}{\sqrt{x^2 + ax + ${b}} + x} = \dfrac{a + \frac{${b}}{x}}{\sqrt{1 + \frac{a}{x} + \frac{${b}}{x^2}} + 1} \to \dfrac{a}{2}$ (chia tử, mẫu cho $x > 0$). Do đó $\dfrac a2 = ${dn(L)}$, $a = ${a}$.`
      : R`Nhân với liên hợp: $\sqrt{x^2 + ax + ${b}} + x = \dfrac{ax + ${b}}{\sqrt{x^2 + ax + ${b}} - x}$. Với $x < 0$, chia tử và mẫu cho $x$ (chú ý $\sqrt{x^2} = -x$): $\dfrac{a + \frac{${b}}{x}}{-\sqrt{1 + \frac{a}{x} + \frac{${b}}{x^2}} - 1} \to -\dfrac{a}{2}$. Do đó $-\dfrac a2 = ${dn(L)}$, $a = ${a}$.` };
};
// 21. Trả lời ngắn thực tế: quần thể sinh vật P(t) = (at + b)/(t + c) (VD, hình)
const POP = ['một quần thể hươu', 'một quần thể chim', 'một đàn cá trong hồ', 'một quần thể cò'];
function popFig(F, L, P0, t1, P1, c) {
  const tmax = 12, ys = L > 12 ? 2 : 1;
  const A = axes({ W: 460, H: 340, xr: [0, tmax], yr: [0, L + 2 * ys], xstep: 1, ystep: ys, xlab: 't', ylab: 'P' });
  let g = A.g;
  g += A.dash(0, L, tmax, L, '#1f4fa8') + A.text(tmax, L, `P = ${L}`, -50, -6, 'font-size="15" fill="#1f4fa8"');
  g += A.curve((t) => (L * t + P0 * c) / (t + c), 0, tmax);
  g += A.dash(t1, 0, t1, P1) + A.dash(0, P1, t1, P1);
  g += A.dotF(0, P0) + A.dotF(t1, P1);
  g += A.text(0, P0, `(0; ${P0})`, 8, 18, 'font-size="15"') + A.text(t1, P1, `(${t1}; ${P1})`, 6, 18, 'font-size="15"');
  F.write(g + A.end);
}
T16[20] = (n, _k, F) => {
  const L = int(8, 20), P0 = int(1, L - 4), c = int(1, 8), t1 = int(1, 6), t2 = int(t1 + 1, 12);
  const P1 = (L * t1 + P0 * c) / (t1 + c); if (!isInt(P1) || P1 - P0 < 2 || L - P1 < 1) return null;
  const P2 = (L * t2 + P0 * c) / (t2 + c); if (!isInt(P2 * 10) || dot(P2).length > 4 || P2 === P1) return null;
  const who = pick(POP);
  return { answer: [dot(P2), comma(P2)], _mkey: `${L},${P0},${c},${t1},${t2}`, image: F.rel, _fig: () => popFig(F, L, P0, t1, P1, c),
    verify: `(()=>{const L=${L},P0=${P0},t1=${t1},P1=${P1};const c=t1*(L-P1)/(P1-P0);return Math.round((L*${t2}+P0*c)/(${t2}+c)*1e6)/1e6;})()`,
    prompt: R`Số lượng cá thể (nghìn con) của ${who} sau $t$ năm được mô hình hóa bởi hàm số $P(t) = \dfrac{at + b}{t + c}$ $(t \ge 0)$, với $a$, $b$, $c$ là các hằng số dương. Đồ thị của hàm số như hình bên, trong đó đường nét đứt $P = ${L}$ cho biết $${LIM('t', R`+\infty`)} P(t) = ${L}$. Tính $P(${t2})$ (nghìn con).`,
    explanation: R`$${LIM('t', R`+\infty`)} P(t) = ${LIM('t', R`+\infty`)} \dfrac{a + \frac{b}{t}}{1 + \frac{c}{t}} = a$ nên $a = ${L}$. Từ $P(0) = \dfrac{b}{c} = ${P0}$ được $b = ${P0}c$. Từ $P(${t1}) = ${P1}$: $\dfrac{${L * t1} + ${P0}c}{${t1} + c} = ${P1} \Leftrightarrow ${L * t1} + ${P0}c = ${P1 * t1} + ${P1}c \Leftrightarrow c = ${c}$, $b = ${P0 * c}$. Vậy $P(${t2}) = \dfrac{${L} \cdot ${t2} + ${P0 * c}}{${t2} + ${c}} = ${dn(P2)}$ (nghìn con).` };
};
// 22. Trả lời ngắn thực tế: nồng độ muối trong bể (VD)
T16[21] = (n) => {
  const V0 = pick([100, 200, 300, 400, 500, 600, 1000]), r = pick([5, 10, 20, 25, 50]), c = pick([20, 24, 25, 30, 40, 50]), X = int(2, c - 2);
  const t = (X * V0) / (r * (c - X)); if (!isInt(t) || t > 999 || t < 2) return null;
  return { answer: [String(t)], _mkey: `${V0},${r},${c},${X}`,
    verify: `(()=>{const C=t=>(${c}*${r}*t)/(${V0}+${r}*t);let lo=0,hi=1e5;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(C(m)<${X})lo=m;else hi=m;}return Math.round(lo*1e6)/1e6;})()`,
    prompt: R`Một bể chứa $${V0}$ lít nước tinh khiết. Người ta bơm vào bể nước muối có nồng độ không đổi với tốc độ $${r}$ lít/phút (muối hòa tan đều, bể đủ lớn). Biết rằng nếu bơm mãi thì nồng độ muối trong bể dần tới $${c}$ gam/lít. Sau bao nhiêu phút kể từ khi bắt đầu bơm thì nồng độ muối trong bể bằng $${X}$ gam/lít?`,
    explanation: R`Gọi $k$ (gam/lít) là nồng độ nước muối bơm vào. Sau $t$ phút, lượng muối là $${r}kt$ gam, thể tích là $${V0} + ${r}t$ lít, nên nồng độ $C(t) = \dfrac{${r}kt}{${V0} + ${r}t}$. Ta có $${LIM('t', R`+\infty`)} C(t) = ${LIM('t', R`+\infty`)} \dfrac{${r}k}{\frac{${V0}}{t} + ${r}} = k$, nên $k = ${c}$. Giải $\dfrac{${r * c}t}{${V0} + ${r}t} = ${X} \Leftrightarrow ${r * c}t = ${X * V0} + ${r * X}t \Leftrightarrow ${r * (c - X)}t = ${X * V0} \Leftrightarrow t = ${t}$ (phút).` };
};

export const META16 = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false], ['mcq', 'NB', false, false],
  ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', true, false], ['short', 'TH', false, false], ['short', 'VD', true, false], ['short', 'VD', true, false],
];

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const here = dirname(fileURLToPath(import.meta.url));
  const [out1, out2, seedArg] = process.argv.slice(2);
  build({ META: META16, T: T16, hinhDir: resolve(here, '..', 'hinh', 'bai-16'), hinhRel: '../hinh/bai-16',
    head: { grade: 11, chapter: 'Chương V. Giới hạn. Hàm số liên tục', topic: 'Bài 16. Giới hạn của hàm số', level: 'kha' },
    slugBase: 'toan11-bai16-gioi-han-cua-ham-so', titleBase: 'Bài 16. Giới hạn của hàm số',
    desc: 'Đề bài tập về nhà Bài 16 (Giới hạn của hàm số), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
    out1, out2, seed: Number(seedArg ?? 20261208) });
}
