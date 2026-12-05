#!/usr/bin/env node
// Sinh 20 đề cho Toán 6 · Bài 17. Phép chia hết. Ước và bội của một số nguyên (đề 1 là đề gốc, đề 2–20 cùng khuôn).
// Phạm vi: SGK KNTT tr. 73–74. Kiến thức trước: Bài 13–16, Chương II (ƯCLN, BCNN trong ℕ). Không có hình.
//   node sinh-de/bai-17-phep-chia-het-uoc-va-boi.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
import { writeFileSync } from 'node:fs';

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
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const sgn = () => pick([1, -1]);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const divs = (n) => { const r = []; for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) r.push(d); return r; }; // ước dương
const DV = R`\,\vdots\,`; // dấu chia hết
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
const uniqW = (c, a) => [...new Set(a.filter((x) => Number.isFinite(x) && x !== c))];
function numQ(correct, wrongs, idx) {
  if (wrongs.length < 3) return null;
  const o = place([correct, correct], wrongs.slice(0, 3).map((w) => [w, w]), idx); if (!o) return null;
  return { options: o.map((x) => `$${x[0]}$`), answer: idx };
}
function texQ(correct, wrongs, idx, math = true) { // phương án là chữ / công thức; verify trả chỉ số
  if (wrongs.length < 3) return null;
  const o = place([correct], wrongs.slice(0, 3).map((w) => [w]), idx); if (!o) return null;
  return { options: o.map((x) => (math ? `$${x[0]}$` : x[0])), answer: idx, _o: o.map((x) => x[0]) };
}
const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Lan', 'Mai', 'Minh', 'Nam', 'Phúc', 'Hùng', 'Khánh', 'Linh', 'Quân'];
const NICE = [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 44, 45, 48, 50, 54, 56, 60, 63, 64, 66, 70, 72, 75, 78, 80, 84, 88, 90, 96, 98, 100];

const T = {};
// 1. Thương hai số khác dấu (bấm máy được)
T[1] = (n, idx) => {
  const b = int(3, 15), q = int(6, 25), v = pick([0, 1]), a = b * q; if (a > 400) return null;
  const E = v ? R`(-${a}) : ${b}` : R`${a} : (-${b})`;
  const q2 = numQ(-q, [q, -(a - b), -b * 2 === -q ? q + 1 : -(q + 1)], idx); if (!q2) return null;
  return { ...q2, _mkey: `${a},${b}`, verify: v ? `(-${a})/${b}` : `${a}/(-${b})`, prompt: R`Kết quả của phép chia $${E}$ là`,
    explanation: R`Vì $${a} = ${b} \cdot ${q}$ nên $${a} : ${b} = ${q}$. Thương của hai số nguyên khác dấu là số âm: $${E} = -${q}$. Phương án $${q}$ sai dấu.` };
};
// 2. Thương hai số âm (bấm máy được)
T[2] = (n, idx) => {
  const b = int(3, 15), q = int(6, 25), a = b * q; if (a > 400) return null;
  const q2 = numQ(q, [-q, q + 1, -(q + 1)], idx); if (!q2) return null;
  return { ...q2, _mkey: `${a},${b}`, verify: `(-${a})/(-${b})`, prompt: R`Kết quả của phép chia $(-${a}) : (-${b})$ là`,
    explanation: R`$${a} : ${b} = ${q}$ vì $${a} = ${b} \cdot ${q}$. Thương của hai số nguyên cùng dấu là số dương: $(-${a}) : (-${b}) = ${q}$.` };
};
// 3. Suy ra phép chia hết từ một phép chia số tự nhiên (bấm máy được khi thử phương án)
T[3] = (n, idx) => {
  const r = int(3, 14), s = int(4, 19), p = r * s, v = int(0, 2); if (p > 250) return null;
  const forms = [[R`(-${p}) : ${r}`, -s], [R`${p} : (-${r})`, -s], [R`(-${p}) : (-${r})`, s]];
  const [eq, val] = forms[v], wr = forms.filter((_, i) => i !== v).map(([e, x]) => R`${e} = ${-x}`);
  const q = texQ(R`${eq} = ${val}`, [...wr, R`${eq} = ${-val}`], idx); if (!q) return null;
  return { ...q, _mkey: `${p},${r},${v}`,
    verify: `(()=>{const o=${JSON.stringify(q._o)};const ev=t=>{const m=t.replace(/[()]/g,'').split('=');const [x,y]=m[0].split(':').map(Number);return x/y===Number(m[1]);};return o.findIndex(ev);})()`,
    prompt: R`Biết $${p} : ${r} = ${s}$. Phép chia nào sau đây đúng?`,
    explanation: R`Từ $${p} : ${r} = ${s}$ suy ra $(-${p}) : ${r} = -${s}$; $${p} : (-${r}) = -${s}$; $(-${p}) : (-${r}) = ${s}$ (thương hai số cùng dấu là số dương, khác dấu là số âm). Vậy $${eq} = ${val}$ đúng.` };
};
// 4. Tính chất của bội (dữ kiện chữ)
T[4] = (n, idx) => {
  const k = int(2, 15), v = pick([0, 1]);
  const good = v ? `$-x$ là một bội của $${k}$` : `$x$ là một bội của $${-k}$`;
  const wr = [`$${k}$ là một bội của $x$`, `$x$ là một ước của $${k}$`, `$${k + 1}$ là một ước của $x$`];
  const q = texQ(good, wr, idx, false); if (!q) return null;
  return { ...q, _mkey: `${k},${v}`, verify: `${JSON.stringify(q._o)}.findIndex(t=>/^\\$-?x\\$ là một bội/.test(t))`,
    prompt: R`Cho $x$ là một số nguyên khác $0$ và là một bội của $${k}$. Khẳng định nào sau đây luôn đúng?`,
    explanation: v
      ? R`$x$ là bội của $${k}$ thì $x = ${k}q$ nên $-x = ${k} \cdot (-q)$: $-x$ cũng là bội của $${k}$. Các khẳng định khác không luôn đúng, chẳng hạn $x = ${2 * k}$ thì $${k}$ không là bội của $x$, $x$ không là ước của $${k}$${(2 * k) % (k + 1) ? R`, $${k + 1}$ không là ước của $x$` : ''}.`
      : R`$x = ${k}q = (${-k}) \cdot (-q)$ nên $x$ cũng là bội của $${-k}$. Các khẳng định khác không luôn đúng, chẳng hạn $x = ${2 * k}$ thì $${k}$ không là bội của $x$, $x$ không là ước của $${k}$${(2 * k) % (k + 1) ? R`, $${k + 1}$ không là ước của $x$` : ''}.` };
};
// 5. Số ước của một số nguyên âm
T[5] = (n, idx) => {
  const N = pick(NICE), d = divs(N).length, ans = 2 * d;
  const q = numQ(ans, [d, ans - 1, ans + 2], idx); if (!q) return null;
  return { ...q, _mkey: `${N}`, verify: `(()=>{let c=0;for(let x=-${N};x<=${N};x++)if(x!==0&&(-${N})%x===0)c++;return c;})()`,
    prompt: R`Số $-${N}$ có tất cả bao nhiêu ước?`,
    explanation: R`Các ước dương của $${N}$ là $${divs(N).join('; ')}$ ($${d}$ số). Các ước của $-${N}$ gồm các ước dương đó và các số đối của chúng, nên có $2 \cdot ${d} = ${ans}$ ước. Phương án $${d}$ quên các ước âm.` };
};
// 6. Số phần tử của tập bội trong khoảng (SGK 3.41)
T[6] = (n, idx) => {
  const k = int(3, 9), a = k * int(2, 6), b = k * int(2, 6), le = pick([0, 1]);
  const lo = -a, hi = b; // x ∈ [lo, hi) nếu le, (lo, hi) nếu không; hi là bội nên loại
  let c = 0; for (let x = lo; x < hi; x++) if (x % k === 0 && (le || x > lo)) c++;
  const q = numQ(c, uniqW(c, [c - 1, c + 1, a / k + b / k + 1, c + 2]), idx); if (!q) return null;
  return { ...q, _mkey: `${k},${a},${b},${le}`, verify: `(()=>{let c=0;for(let x=${lo};x<${hi};x++)if(x%${k}===0&&(${le}||x>${lo}))c++;return c;})()`,
    prompt: R`Tập hợp $M = \{x \in \mathbb{Z} \mid x ${DV} ${k}\ \text{và}\ ${lo} ${le ? R`\le` : '<'} x < ${hi}\}$ có bao nhiêu phần tử?`,
    explanation: R`Các bội của $${k}$ thỏa mãn là $${le ? lo : lo + k}; ${le ? lo + k : lo + 2 * k}; \ldots; 0; \ldots; ${hi - k}$ (có cả số $0$). Đếm được $${c}$ phần tử. ${le ? `Số $${lo}$ được lấy` : `Số $${lo}$ bị loại`} vì dấu "$${le ? R`\le` : '<'}$"; số $${hi}$ bị loại vì dấu "$<$".` };
};
// 7. Số ước chung của hai số nguyên
T[7] = (n, idx) => {
  const g = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18]), p = int(2, 7), r = int(2, 7); if (gcd(p, r) !== 1 || p === r) return null;
  const A = g * p, B = g * r; if (A > 120 || B > 120) return null;
  const d = divs(g).length, ans = 2 * d;
  const q = numQ(ans, [d, ans + 2, 2 * (divs(A).length)], idx); if (!q) return null;
  const sA = sgn();
  return { ...q, _mkey: `${A},${B}`, verify: `(()=>{let c=0;for(let x=-200;x<=200;x++)if(x!==0&&${sA * A}%x===0&&${-B}%x===0)c++;return c;})()`,
    prompt: R`Hai số $${sA * A}$ và $-${B}$ có bao nhiêu ước chung?`,
    explanation: R`Ước chung của $${sA * A}$ và $-${B}$ là ước chung của $${A}$ và $${B}$ cùng các số đối. ƯCLN$(${A}, ${B}) = ${g}$, ${g} có các ước dương $${divs(g).join('; ')}$. Vậy có $2 \cdot ${d} = ${ans}$ ước chung. Phương án $${d}$ chỉ đếm ước dương.` };
};
// 8. Thực tế: nhiệt độ giảm đều, tìm mức thay đổi mỗi giờ
const PLACE8 = ['một kho lạnh', 'một tủ cấp đông', 'một phòng thí nghiệm lạnh'];
T[8] = (n, idx) => {
  const h = int(3, 9), d = int(2, 5), T0 = int(2, 12), T1 = T0 - h * d, ctx = pick(PLACE8); if (T1 < -25) return null;
  const q = numQ(-d, uniqW(-d, [d, T1 / h === Math.trunc(T1 / h) ? T1 / h : -d - 1, -(d + 1), -h]), idx); if (!q) return null;
  return { ...q, _mkey: `${h},${d},${T0}`, verify: `(${T1}-${T0})/${h}`,
    prompt: R`Nhiệt độ trong ${ctx} lúc 7 giờ là $${T0}$ °C. Máy làm lạnh chạy, nhiệt độ giảm đều và đến $${7 + h}$ giờ thì nhiệt độ là $${T1}$ °C. Mỗi giờ nhiệt độ thay đổi bao nhiêu độ C (biểu diễn bằng số nguyên)?`,
    explanation: R`Sau $${h}$ giờ nhiệt độ thay đổi $${T1} - ${T0} = ${T1 - T0}$ (°C). Mỗi giờ thay đổi $(${T1 - T0}) : ${h} = ${-d}$ (°C), tức giảm $${d}$ °C. Phương án $${d}$ sai dấu.` };
};
// 9. Tính chất chia hết của tổng, hiệu (SGK 3.43)
T[9] = (n, idx) => {
  const k = int(3, 9), c = int(2, 5), v = pick([0, 1]);
  const good = v ? R`a - ${c}b` : R`${c}a + b`;
  const wr = [R`a + ${k + 1}`, R`a + b + 1`, R`a \cdot b + ${k - 1}`];
  const q = texQ(good, wr, idx); if (!q) return null;
  return { ...q, _mkey: `${k},${c},${v}`,
    verify: `(()=>{const o=${JSON.stringify(q._o)};const f=t=>{const s=t.replace(/\\\\cdot/g,'*').replace(/(\\d)([ab])/g,'$1*$2');return [[${k},${-2 * k}],[${-3 * k},${5 * k}]].every(([a,b])=>Function('a','b','return '+s)(a,b)%${k}===0);};return o.findIndex(f);})()`,
    prompt: R`Cho $a$ và $b$ là hai số nguyên cùng chia hết cho $${-k}$. Số nào sau đây chắc chắn chia hết cho $${-k}$?`,
    explanation: R`$a ${DV} (${-k})$ và $b ${DV} (${-k})$ nên mọi tổng, hiệu của các bội của $a$, $b$ đều chia hết cho $${-k}$: $${good}$ chia hết cho $${-k}$. Các số còn lại không chắc chắn, chẳng hạn $a = ${k}$, $b = ${-2 * k}$ thì $a + ${k + 1} = ${2 * k + 1}$, $a + b + 1 = ${1 - k}$, $a \cdot b + ${k - 1} = ${-2 * k * k + k - 1}$ không chia hết cho $${k}$.` };
};
// 10. Thực tế: tàu lặn đều (dùng phép chia rồi phép nhân)
T[10] = (n, idx) => {
  const v = int(2, 9), t = int(4, 10), t2 = int(2, t - 1), D = v * t, ans = -v * t2, ctx = pick(['Một tàu ngầm', 'Một robot dưới nước', 'Một tàu thăm dò']);
  const q = numQ(ans, uniqW(ans, [-D, v * t2, -(D - v * t2), -v]), idx); if (!q) return null;
  return { ...q, _mkey: `${v},${t},${t2}`, verify: `(-${D})/${t}*${t2}`,
    prompt: R`${ctx} lặn từ mặt nước biển (độ cao $0$ m) xuống đều đặn, sau $${t}$ phút thì ở độ cao $-${D}$ m. Hỏi sau $${t2}$ phút kể từ lúc bắt đầu lặn, nó ở độ cao bao nhiêu mét?`,
    explanation: R`Mỗi phút độ cao thay đổi $(-${D}) : ${t} = ${-v}$ (m). Sau $${t2}$ phút: $${t2} \cdot (${-v}) = ${ans}$ (m). Phương án $${v * t2}$ sai dấu; phương án $${-(D - v * t2)}$ là độ cao còn phải lặn thêm.` };
};
// 11. Đếm số nguyên n để n + c là ước của N
T[11] = (n, idx) => {
  const N = pick(NICE.filter((x) => x <= 60)), c = sgn() * int(1, 9), d = divs(N).length, ans = 2 * d;
  const q = numQ(ans, [d, ans - 1, ans + 1], idx); if (!q) return null;
  const E = c > 0 ? `n + ${c}` : `n - ${-c}`;
  return { ...q, _mkey: `${N},${c}`, verify: `(()=>{let k=0;for(let n=-200;n<=200;n++){const m=n+(${c});if(m!==0&&${N}%m===0)k++;}return k;})()`,
    prompt: R`Có bao nhiêu số nguyên $n$ sao cho $${E}$ là một ước của $${N}$?`,
    explanation: R`$${E}$ phải là một trong các ước của $${N}$: $\pm ${divs(N).join('; \\pm ')}$ ($${ans}$ ước). Mỗi ước cho đúng một giá trị $n$, nên có $${ans}$ số nguyên $n$. Phương án $${d}$ quên các ước âm.` };
};
// 12. Bội chung trong khoảng
T[12] = (n, idx) => {
  const a = pick([4, 6, 8, 9, 10, 12, 15]), b = pick([6, 9, 10, 12, 14, 15, 18]), l = (a * b) / gcd(a, b), m = int(2, 4) * l + int(1, l - 1);
  if (a === b || a % b === 0 || b % a === 0 || l > 60) return null;
  let c = 0; for (let x = -m + 1; x < m; x++) if (x % a === 0 && x % b === 0) c++;
  const q = numQ(c, uniqW(c, [c - 1, (c - 1) / 2, c + 2]).filter((x) => Number.isInteger(x) && x > 0), idx); if (!q) return null;
  return { ...q, _mkey: `${a},${b},${m}`, verify: `(()=>{let c=0;for(let x=-${m}+1;x<${m};x++)if(x%${a}===0&&x%${b}===0)c++;return c;})()`,
    prompt: R`Có bao nhiêu số nguyên $x$ vừa là bội của $${-a}$ vừa là bội của $${b}$, đồng thời $-${m} < x < ${m}$?`,
    explanation: R`$x$ là bội chung của $${a}$ và $${b}$, tức là bội của BCNN$(${a}, ${b}) = ${l}$: $0; \pm ${l}; \pm ${2 * l}; \ldots$ Các số thỏa mãn $-${m} < x < ${m}$ là $0$ và $\pm ${l}${Math.floor((m - 1) / l) > 1 ? R`; \ldots; \pm ${Math.floor((m - 1) / l) * l}` : ''}$: có $${c}$ số. Phương án $${c - 1}$ quên số $0$.` };
};
// 13. Đúng/Sai: phép chia hết với số cụ thể
T[13] = (n, pat) => {
  const b = int(3, 13), q0 = int(4, 12), a = -b * q0, [ta, tb, tc, td] = pat, other = int(5, 11); if (other === b || a % other === 0 === !td && false) return null;
  const notDiv = [b + 1, b + 2, b + 3].find((x) => a % x !== 0); if (!notDiv) return null;
  return { answer: pat, _mkey: `${b},${q0}`,
    prompt: R`Cho $a = ${a}$ và $b = ${b}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $a ${DV} b$.`, R`b) $a : b = ${tb ? -q0 : q0}$.`, R`c) $${tc ? -b : -notDiv}$ là một ước của $a$.`, R`d) $${td ? -2 * a : a + b + 1}$ là một bội của $b$.`].map((s, i) => (i === 0 && !ta ? R`a) $a ${DV} ${notDiv}$.` : s)),
    verify: `(()=>{const a=${a},b=${b};return [${ta ? 'a%b===0' : `a%${notDiv}===0`},a/b===${tb ? -q0 : q0},a%(${tc ? -b : -notDiv})===0,(${td ? -2 * a : a + b + 1})%b===0];})()`,
    explanation: R`a) ${TF(ta)}: ${ta ? R`$${a} = ${b} \cdot (${-q0})$ nên $a ${DV} b$` : R`$${a}$ không chia hết cho $${notDiv}$`}. b) ${TF(tb)}: $a : b = (${a}) : ${b} = ${-q0}$ (khác dấu nên thương âm). c) ${TF(tc)}: ${tc ? R`$b$ là ước của $a$ nên $-b = ${-b}$ cũng là ước của $a$` : R`$${a}$ không chia hết cho $${-notDiv}$`}. d) ${TF(td)}: ${td ? R`$a$ là bội của $b$ nên $-2a = ${-2 * a}$ cũng là bội của $b$` : R`$a + b + 1 = ${a + b + 1}$ chia cho $${b}$ không hết vì $a + b$ chia hết cho $${b}$ còn $1$ thì không`}.` };
};
// 14. Đúng/Sai: tập các ước của một số nguyên âm
T[14] = (n, pat) => {
  const N = pick(NICE), D = divs(N), d = D.length, [ta, tb, tc, td] = pat, k = pick([2, 3, 5]); if (N % k !== 0) return null;
  const mk = D.filter((x) => x % k === 0).length * 2, va = ta ? 2 * d : d, vc = tc ? -N : -1, vd = td ? mk : mk / 2;
  if (va === 2 * d && !ta) return null;
  return { answer: pat, _mkey: `${N},${k}`,
    prompt: R`Gọi $A$ là tập hợp tất cả các ước của $-${N}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Tập hợp $A$ có $${va}$ phần tử.`, R`b) Tổng tất cả các phần tử của $A$ bằng $${tb ? 0 : -D.reduce((s, x) => s + x, 0)}$.`,
      R`c) Số nhỏ nhất trong tập hợp $A$ là $${vc}$.`, R`d) Tập hợp $A$ có đúng $${vd}$ phần tử chia hết cho $${k}$.`],
    verify: `(()=>{const A=[];for(let x=-${N};x<=${N};x++)if(x!==0&&${N}%x===0)A.push(x);return [A.length===${va},A.reduce((s,x)=>s+x,0)===${tb ? 0 : -D.reduce((s, x) => s + x, 0)},Math.min(...A)===${vc},A.filter(x=>x%${k}===0).length===${vd}];})()`,
    explanation: R`Các ước dương của $${N}$: $${D.join('; ')}$. $A$ gồm các số này và các số đối của chúng. a) ${TF(ta)}: $A$ có $2 \cdot ${d} = ${2 * d}$ phần tử. b) ${TF(tb)}: mỗi ước đi cùng số đối của nó nên tổng bằng $0$. c) ${TF(tc)}: số nhỏ nhất là $-${N}$. d) ${TF(td)}: các ước dương chia hết cho $${k}$ là $${D.filter((x) => x % k === 0).join('; ')}$, kể cả số đối có $${mk}$ phần tử.` };
};
// 15. Đúng/Sai thực tế: lỗ / lãi đều theo tháng
T[15] = (n, pat) => {
  const who = pick(['Một cửa hàng', 'Một xưởng may', 'Một quán ăn']), m1 = int(3, 6), l = int(2, 9), m2 = int(2, 5), g = int(3, 12), [ta, tb, tc, td] = pat;
  const L = -l * m1, G = g * m2, tot = L + G, need = l * m1; // tổng
  const wa = ta ? -l : l, wb = tb ? G / m2 : G - m2, wc = tc ? tot : -L + G;
  const mth = Math.ceil((need + 1) / g); // số tháng lãi cần để tổng dương
  const wd = td ? mth : mth + 1;
  return { answer: pat, _mkey: `${m1},${l},${m2},${g}`,
    prompt: R`${who} ghi lợi nhuận mỗi tháng bằng số nguyên (đơn vị: triệu đồng; lỗ ghi số âm). Trong $${m1}$ tháng đầu năm, mỗi tháng lỗ như nhau và tổng lợi nhuận là $${L}$. Trong $${m2}$ tháng tiếp theo, mỗi tháng lãi như nhau và tổng lợi nhuận là $${G}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Lợi nhuận mỗi tháng trong $${m1}$ tháng đầu là $${wa}$ triệu đồng.`, R`b) Mỗi tháng trong $${m2}$ tháng tiếp theo lãi $${wb}$ triệu đồng.`,
      R`c) Tổng lợi nhuận của $${m1 + m2}$ tháng là $${wc}$ triệu đồng.`, R`d) Nếu các tháng sau vẫn lãi như các tháng thứ $${m1 + 1}$ đến $${m1 + m2}$ thì tính từ đầu năm, sau ít nhất $${wd}$ tháng lãi, tổng lợi nhuận mới là số dương.`],
    verify: `(()=>{const l=${L}/${m1},g=${G}/${m2};let k=0;while(${L}+k*g<=0)k++;return [l===${wa},g===${wb},${L}+${G}===${wc},k===${wd}];})()`,
    explanation: R`a) ${TF(ta)}: $(${L}) : ${m1} = ${-l}$ (triệu đồng). b) ${TF(tb)}: $${G} : ${m2} = ${g}$ (triệu đồng). c) ${TF(tc)}: $${L} + ${G} = ${tot}$ (triệu đồng). d) ${TF(td)}: cần $k$ tháng lãi với $${L} + ${g}k > 0$, tức $${g}k > ${need}$; số $k$ nhỏ nhất là $${mth}$ (vì $${g} \cdot ${mth - 1} = ${g * (mth - 1)} \le ${need}$ còn $${g} \cdot ${mth} = ${g * mth} > ${need}$).` };
};
// 16. Đúng/Sai: ước chung, bội chung của hai số nguyên
T[16] = (n, pat) => {
  const g = pick([3, 4, 5, 6, 7, 8, 9, 10, 12]), p = int(2, 6), r = int(2, 7), [ta, tb, tc, td] = pat; if (gcd(p, r) !== 1 || p === r) return null;
  const A = g * p, B = g * r, l = g * p * r, nd = divs(g).length; if (A > 90 || B > 90 || l > 200) return null;
  const va = ta ? -g : -(g + 1), vb = tb ? 2 * nd : nd, vc = tc ? l : A * B, M = 3 * l + int(1, l - 1);
  let cnt = 0; for (let x = 1; x < M; x++) if (x % l === 0) cnt++;
  const vd = td ? cnt : cnt + 1;
  if (!ta && A % (g + 1) === 0 && B % (g + 1) === 0) return null; if (!tc && A * B === l) return null;
  return { answer: pat, _mkey: `${A},${B}`,
    prompt: R`Cho hai số nguyên $-${A}$ và $${B}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $${va}$ là một ước chung của $-${A}$ và $${B}$.`, R`b) $-${A}$ và $${B}$ có tất cả $${vb}$ ước chung.`,
      R`c) Bội chung dương nhỏ nhất của $-${A}$ và $${B}$ là $${vc}$.`, R`d) Có đúng $${vd}$ số nguyên dương nhỏ hơn $${M}$ là bội chung của $-${A}$ và $${B}$.`],
    verify: `(()=>{const A=-${A},B=${B};let c=0;for(let x=-300;x<=300;x++)if(x&&A%x===0&&B%x===0)c++;let m=1;while(m%A!==0||m%B!==0)m++;let k=0;for(let x=1;x<${M};x++)if(x%A===0&&x%B===0)k++;return [A%(${va})===0&&B%(${va})===0,c===${vb},m===${vc},k===${vd}];})()`,
    explanation: R`ƯCLN$(${A}, ${B}) = ${g}$, BCNN$(${A}, ${B}) = ${l}$. a) ${TF(ta)}: ${ta ? R`$${g}$ là ước chung nên $${-g}$ cũng là ước chung` : R`$${A}$ hoặc $${B}$ không chia hết cho $${g + 1}$`}. b) ${TF(tb)}: các ước chung là các ước của $${g}$ và số đối: $2 \cdot ${nd} = ${2 * nd}$ số. c) ${TF(tc)}: bội chung dương nhỏ nhất là $${l}$. d) ${TF(td)}: các bội chung dương nhỏ hơn $${M}$ là ${Array.from({ length: cnt }, (_, i) => `$${l * (i + 1)}$`).join(', ')}: có $${cnt}$ số.` };
};
// 17. Trả lời ngắn: tìm số bị chia từ thương
T[17] = (n) => {
  const k = int(3, 15), q = sgn() * int(4, 30), x = -k * q; if (Math.abs(x) > 400) return null;
  return { answer: [String(x)], _mkey: `${k},${q}`, verify: `(-${k})*(${q})`,
    prompt: R`Tìm số nguyên $x$, biết $x ${DV} (-${k})$ và $x : (-${k}) = ${q}$.`,
    explanation: R`Theo định nghĩa phép chia hết, $x = (-${k}) \cdot ${par(q)} = ${x}$.` };
};
// 18. Trả lời ngắn: bội có hai chữ số lớn nhất / nhỏ nhất
T[18] = (n) => {
  const k = int(6, 30), v = pick([0, 1]);
  const ans = v ? Math.floor(99 / k) * k : -Math.floor(99 / k) * k; // lớn nhất có hai chữ số / nhỏ nhất có hai chữ số (số âm)
  return { answer: [String(ans)], _mkey: `${k},${v}`,
    verify: v ? `(()=>{for(let x=99;x>=10;x--)if(x%(-${k})===0)return x;})()` : `(()=>{for(let x=-99;x<=-10;x++)if(x%${k}===0)return x;})()`,
    prompt: v ? R`Tìm số nguyên lớn nhất có hai chữ số là bội của $-${k}$.` : R`Tìm số nguyên nhỏ nhất có hai chữ số là bội của $${k}$.`,
    explanation: v ? R`Bội của $-${k}$ cũng là bội của $${k}$. Bội dương lớn nhất của $${k}$ không vượt quá $99$ là $${ans}$.` : R`Số nguyên có hai chữ số nhỏ nhất là $-99$. Bội của $${k}$ nhỏ nhất mà không nhỏ hơn $-99$ là $${ans}$ (vì $${ans} = ${k} \cdot (${ans / k})$ và $${ans - k} < -99$).` };
};
// 19. Trả lời ngắn: hai ước có tổng cho trước (SGK 3.42) → tích
T[19] = (n) => {
  const N = pick([12, 15, 18, 20, 21, 24, 28, 30, 35, 36, 40, 42, 45, 50]), all = divs(N).flatMap((d) => [d, -d]);
  const pairs = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) pairs.push([all[i], all[j]]);
  const [u, w] = pick(pairs), S = u + w; if (S === 0 || u === -w) return null;
  const same = pairs.filter(([x, y]) => x + y === S); if (same.length !== 1) return null;
  return { answer: [String(u * w)], _mkey: `${N},${S}`,
    verify: `(()=>{const a=[];for(let x=-${N};x<=${N};x++)if(x&&${N}%x===0)a.push(x);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]+a[j]===${S})return a[i]*a[j];})()`,
    prompt: R`Hai ước khác nhau của $${N}$ có tổng bằng $${S}$. Tính tích của hai ước đó.`,
    explanation: R`Các ước của $${N}$: $\pm ${divs(N).join('; \\pm ')}$. Chỉ có cặp $${u}$ và $${w}$ có tổng $${u} + ${par(w)} = ${S}$. Tích: $${par(u)} \cdot ${par(w)} = ${u * w}$.` };
};
// 20. Trả lời ngắn thực tế: mực nước giảm đều
T[20] = (n) => {
  const d = int(2, 9), t = int(3, 9), ctx = pick([['Mực nước trong một hồ chứa', 'ngày'], ['Mực nước trong một bể bơi khi xả nước', 'giờ'], ['Mực nước của một con sông vào mùa khô', 'tuần']]);
  const D = d * t;
  return { answer: [String(-d)], _mkey: `${d},${t}`, verify: `(-${D})/${t}`,
    prompt: R`${ctx[0]} giảm đều, sau $${t}$ ${ctx[1]} mực nước thay đổi $-${D}$ cm. Trung bình mỗi ${ctx[1]}, mực nước thay đổi bao nhiêu xăng-ti-mét? (Biểu diễn bằng số nguyên.)`,
    explanation: R`Mỗi ${ctx[1]} mực nước thay đổi $(-${D}) : ${t} = ${-d}$ (cm), tức giảm $${d}$ cm.` };
};
// 21. Trả lời ngắn: tổng các phần tử của tập bội trong khoảng
T[21] = (n) => {
  const k = int(3, 9), a = int(3, 8), b = int(2, 8), le = pick([0, 1]); if (a === b) return null;
  const lo = -a * k - (le ? 0 : int(1, k - 1)), hi = b * k + int(1, k - 1);
  let s = 0; for (let x = lo; x <= hi; x++) if (x % k === 0) s += x;
  return { answer: [String(s)], _mkey: `${k},${lo},${hi}`, verify: `(()=>{let s=0;for(let x=${lo};x<=${hi};x++)if(x%${k}===0)s+=x;return s;})()`,
    prompt: R`Tính tổng tất cả các số nguyên $x$ thỏa mãn $x ${DV} ${k}$ và $${lo} \le x \le ${hi}$.`,
    explanation: R`Các bội của $${k}$ trong đoạn là $${Math.ceil(lo / k) * k}; \ldots; 0; \ldots; ${Math.floor(hi / k) * k}$. Mỗi số dương $m$ ghép với số đối $-m$ có tổng $0$. ${s > 0 ? R`Còn lại các bội dương không có số đối: tổng là $${s}$.` : s < 0 ? R`Còn lại các bội âm không có số đối: tổng là $${s}$.` : 'Tổng bằng $0$.'}` };
};
// 22. Trả lời ngắn: đếm n nguyên dương để n + c là ước của N
T[22] = (n) => {
  const N = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60]), c = int(2, 9), dv = divs(N).flatMap((d) => [d, -d]);
  const ok = dv.filter((d) => d - c > 0); const ans = ok.length; if (ans < 1) return null;
  return { answer: [String(ans)], _mkey: `${N},${c}`, verify: `(()=>{let k=0;for(let n=1;n<=200;n++)if(${N}%(n+${c})===0)k++;return k;})()`,
    prompt: R`Có bao nhiêu số nguyên dương $n$ sao cho $n + ${c}$ là một ước của $${N}$?`,
    explanation: R`$n > 0$ nên $n + ${c} > ${c}$; mặt khác $n + ${c}$ là ước của $${N}$. Các ước của $${N}$ lớn hơn $${c}$ là $${ok.sort((x, y) => x - y).join('; ')}$, ứng với $n = ${ok.map((d) => d - c).join('; ')}$. Có $${ans}$ số.` };
};

// ---------- Thông tin câu ----------
const META = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false],
  ['mcq', 'NB', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false],
  ['mcq', 'TH', false, false], ['mcq', 'VD', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', false, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'TH', false, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', false, false], ['short', 'NB', true, false],
  ['short', 'VD', false, false], ['short', 'VD', false, false],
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
      const k = `${i}|` + qkey(q); if (seen.has(k)) continue; delete q._mkey; delete q._o;
      if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 15000) continue;
      seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
      return { kind, muc, thuc_te, bam_may, prompt: q.prompt, ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
    }
    throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
  });
  const nn = String(n).padStart(2, '0');
  exams.push({ slug: `toan6-bai17-phep-chia-het-uoc-va-boi-${nn}`, title: `Bài 17. Phép chia hết. Ước và bội của một số nguyên — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 17 (Phép chia hết. Ước và bội của một số nguyên), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 6, chapter: 'Chương III. Số nguyên', topic: 'Bài 17. Phép chia hết. Ước và bội của một số nguyên', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu)`);
