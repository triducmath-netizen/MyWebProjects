#!/usr/bin/env node
// Sinh 20 đề cho Toán 6 · Bài 16. Phép nhân số nguyên (đề 1 là đề gốc, đề 2–20 cùng khuôn).
// Phạm vi: SGK KNTT tr. 70–72 (nhân khác dấu, cùng dấu, tính chất giao hoán–kết hợp–phân phối, tháp số, ném tiêu,
// sổ chi tiêu). Không dùng phép chia số nguyên / ước – bội số nguyên (Bài 17), không viết lũy thừa của số âm.
//   node sinh-de/bai-16-phep-nhan-so-nguyen.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-6/theo-bai/hinh/bai-16/.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const HINH = resolve(here, '..', 'hinh', 'bai-16');
mkdirSync(HINH, { recursive: true });
const [out1, out2, seedArg] = process.argv.slice(2);
const R = String.raw;

// ---------- Tiện ích ----------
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
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
function numQ(correct, wrongs, idx) {
  if (wrongs.length < 3) return null;
  const o = place([correct, correct], wrongs.slice(0, 3).map((w) => [w, w]), idx); if (!o) return null;
  return { options: o.map((x) => `$${x[0]}$`), answer: idx };
}
// các phương án nhiễu khác nhau, khác đáp án
const uniqW = (correct, cands) => [...new Set(cands.filter((x) => Number.isFinite(x) && x !== correct))];
const fig = (n, c) => `de-${String(n).padStart(2, '0')}-cau-${c}.svg`;
const imgPath = (n, c) => `../hinh/bai-16/${fig(n, c)}`;
const NAMES = ['An', 'Bình', 'Cường', 'Dũng', 'Hà', 'Lan', 'Mai', 'Minh', 'Nam', 'Phúc', 'Hùng', 'Khánh', 'Linh', 'Quân', 'Thảo', 'Vy'];

// ---------- Hình ----------
const HEAD = (W, H) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Times New Roman" font-size="18">
  <rect width="${W}" height="${H}" fill="#fff"/>`;
const neg = (v) => String(v).replace('-', '−');
// bảng ném tiêu: rings = điểm các vòng, rows = [[tên, [số phi tiêu mỗi vòng]], ...]
function dartsFig(file, rings, rows) {
  const c0 = 90, cw = 78, rh = 40, X = 20, Y = 20, W = c0 + cw * rings.length, H = rh * (rows.length + 1);
  let g = HEAD(X * 2 + W, Y * 2 + H);
  g += `<rect x="${X}" y="${Y}" width="${W}" height="${rh}" fill="#cfe3ff"/>`;
  g += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" stroke="#000" stroke-width="1.5"/>`;
  for (let i = 1; i <= rows.length; i++) g += `<line x1="${X}" y1="${Y + i * rh}" x2="${X + W}" y2="${Y + i * rh}" stroke="#000" stroke-width="1.2"/>`;
  for (let j = 0; j < rings.length; j++) g += `<line x1="${X + c0 + j * cw}" y1="${Y}" x2="${X + c0 + j * cw}" y2="${Y + H}" stroke="#000" stroke-width="1.2"/>`;
  g += `<text x="${X + c0 / 2}" y="${Y + rh / 2 + 6}" text-anchor="middle" font-weight="bold">Vòng</text>`;
  rings.forEach((r, j) => { g += `<text x="${X + c0 + j * cw + cw / 2}" y="${Y + rh / 2 + 6}" text-anchor="middle" font-size="16">${neg(r)} điểm</text>`; });
  rows.forEach(([name, cnt], i) => {
    const y = Y + (i + 1) * rh + rh / 2 + 6;
    g += `<text x="${X + c0 / 2}" y="${y}" text-anchor="middle">${name}</text>`;
    cnt.forEach((c, j) => { g += `<text x="${X + c0 + j * cw + cw / 2}" y="${y}" text-anchor="middle">${c}</text>`; });
  });
  writeFileSync(resolve(HINH, file), g + '</svg>\n');
}
// tháp số 4 hàng: hàng dưới cùng ghi số, các ô khác để trống, ô trên cùng ghi "?"
function pyramidFig(file, bottom) {
  const w = 72, h = 46, X = 20, Y = 20, W = 4 * w;
  let g = HEAD(X * 2 + W, Y * 2 + 4 * h);
  for (let r = 0; r < 4; r++) { // r = 0 là hàng trên cùng
    const cnt = r + 1, x0 = X + (W - cnt * w) / 2, y = Y + r * h;
    for (let k = 0; k < cnt; k++) {
      const fill = r === 3 ? '#ffd9e6' : r === 0 ? '#cfe3ff' : '#fff';
      g += `<rect x="${x0 + k * w}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#000" stroke-width="1.5"/>`;
      const t = r === 3 ? neg(bottom[k]) : r === 0 ? '?' : '';
      if (t) g += `<text x="${x0 + k * w + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle" font-size="20">${t}</text>`;
    }
  }
  writeFileSync(resolve(HINH, file), g + '</svg>\n');
}

// ---------- Khuôn từng câu ----------
const T = {};
// 1. Nhân hai số khác dấu (bấm máy được)
T[1] = (n, idx) => {
  const a = int(11, 39), b = int(2, 9), v = pick([0, 1]); if (a % 10 === 0) return null;
  const E = v ? R`${a} \cdot (-${b})` : R`(-${a}) \cdot ${b}`, ans = -a * b, sum = v ? a - b : b - a;
  const q = numQ(ans, [a * b, sum, -(a + b)], idx); if (!q) return null;
  return { ...q, _mkey: `${a},${b}`, verify: v ? `${a}*(-${b})` : `(-${a})*${b}`,
    prompt: R`Kết quả của phép nhân $${E}$ là`,
    explanation: R`Nhân hai số nguyên khác dấu: nhân phần số tự nhiên rồi đặt dấu "$-$" trước kết quả: $${E} = -(${a} \cdot ${b}) = ${ans}$. Phương án $${a * b}$ quên dấu "$-$"; phương án $${sum}$ là kết quả của phép cộng chứ không phải phép nhân.` };
};
// 2. Nhân hai số nguyên âm (bấm máy được)
T[2] = (n, idx) => {
  const a = int(11, 35), b = int(2, 9); if (a % 10 === 0) return null;
  const ans = a * b;
  const q = numQ(ans, [-ans, -(a + b), a + b], idx); if (!q) return null;
  return { ...q, _mkey: `${a},${b}`, verify: `(-${a})*(-${b})`,
    prompt: R`Kết quả của phép nhân $(-${a}) \cdot (-${b})$ là`,
    explanation: R`Nhân hai số nguyên âm: nhân phần số tự nhiên của chúng: $(-${a}) \cdot (-${b}) = ${a} \cdot ${b} = ${ans}$. Tích hai số cùng dấu là số dương nên $${-ans}$ sai; $${-(a + b)}$ là kết quả của phép cộng $(-${a}) + (-${b})$.` };
};
// 3. Tính hợp lí tích ba thừa số (bấm máy được)
T[3] = (n, idx) => {
  const [p1, p2] = pick([[-25, 4], [4, -25], [-4, 25], [25, -4], [-50, 2], [2, -50], [-5, 20], [20, -5], [-20, 5]]);
  const k = int(3, 49), s = sgn(); if (k % 10 === 0) return null;
  const ks = s * k, ans = p1 * p2 * ks; // p1*p2 = -100
  const E = R`${par(p1)} \cdot ${par(ks)} \cdot ${par(p2)}`;
  const q = numQ(ans, [-ans, ans / 10, -ans / 10], idx); if (!q) return null;
  return { ...q, _mkey: `${p1},${p2},${ks}`, verify: `${par(p1)}*${par(ks)}*${par(p2)}`,
    prompt: R`Giá trị của tích $${E}$ bằng`,
    explanation: R`Dùng tính chất giao hoán và kết hợp: $${E} = [${par(p1)} \cdot ${par(p2)}] \cdot ${par(ks)} = (-100) \cdot ${par(ks)} = ${ans}$. Phương án $${-ans}$ sai dấu (tích có ${s < 0 ? 'hai' : 'một'} thừa số âm nên tích ${s < 0 ? 'dương' : 'âm'}); phương án $${ans / 10}$ do tính nhầm $${par(p1)} \cdot ${par(p2)} = -10$.` };
};
// 4. Dấu của tích theo số thừa số âm (SGK 3.34)
T[4] = (n, idx) => {
  const N = int(4, 9), k = int(1, N - 1), pos = k % 2 === 0;
  const OPT = ['là số nguyên dương', 'là số nguyên âm', 'bằng $0$', 'có dấu không xác định được'];
  const correct = pos ? OPT[0] : OPT[1];
  const o = place([correct], OPT.filter((x) => x !== correct).map((x) => [x]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${N},${k}`,
    verify: `(()=>{let p=1;for(let i=0;i<${N};i++)p*=i<${k}?-2:3;const o=${JSON.stringify(o.map((x) => x[0]))};return o.findIndex(t=>t.includes(p>0?'dương':'âm'));})()`,
    prompt: R`Một tích gồm $${N}$ thừa số là các số nguyên khác $0$, trong đó có đúng $${k}$ thừa số mang dấu âm, các thừa số còn lại đều dương. Tích đó`,
    explanation: R`Tích của các số khác $0$ thì khác $0$. Mỗi cặp hai thừa số âm có tích dương. Có $${k}$ thừa số âm (số ${pos ? 'chẵn' : 'lẻ'}) nên ${pos ? `ghép được thành $${k / 2}$ cặp, tích dương` : 'ghép thành từng cặp còn thừa một thừa số âm, tích âm'}. Vậy tích ${correct}.` };
};
// 5. x âm: số nào dương / âm
T[5] = (n, idx) => {
  const a = int(2, 9), b = int(2, 9), c = int(2, 9), d = int(2, 9), v = pick([0, 1]); if (c === d) return null;
  const opts = v
    ? [[R`(-${a}) \cdot x`, `(-${a})*x`], [R`${b} \cdot x`, `${b}*x`], [R`x \cdot 0`, `x*0`], [R`(-${c}) \cdot (-${d}) \cdot x`, `(-${c})*(-${d})*x`]]
    : [[R`${b} \cdot x`, `${b}*x`], [R`(-${a}) \cdot x`, `(-${a})*x`], [R`x \cdot 0`, `x*0`], [R`(-${c}) \cdot ${d} \cdot x`, `(-${c})*${d}*x`]];
  const o = place(opts[0], opts.slice(1), idx); if (!o) return null;
  return { options: o.map((x) => `$${x[0]}$`), answer: idx, _mkey: `${a},${b},${c},${d},${v}`,
    verify: `(()=>{const x=-3;const o=[${o.map((x) => `x=>${x[1]}`).join(',')}];return o.findIndex(f=>${v ? 'f(x)>0' : 'f(x)<0'});})()`,
    prompt: R`Cho $x$ là một số nguyên âm. Số nào sau đây là số nguyên ${v ? 'dương' : 'âm'}?`,
    explanation: v
      ? R`$x < 0$. $(-${a}) \cdot x$ là tích hai số âm nên dương. $${b} \cdot x$ là tích hai số khác dấu nên âm; $x \cdot 0 = 0$; $(-${c}) \cdot (-${d}) \cdot x = ${c * d} \cdot x$ âm. Chọn $(-${a}) \cdot x$.`
      : R`$x < 0$. $${b} \cdot x$ là tích hai số khác dấu nên âm. $(-${a}) \cdot x$ là tích hai số âm nên dương; $x \cdot 0 = 0$; $(-${c}) \cdot ${d} \cdot x = (-${c * d}) \cdot x$ dương. Chọn $${b} \cdot x$.` };
};
// 6. Đổi dấu một số thừa số của tích đã biết giá trị (Luyện tập 3)
const LET = ['a', 'b', 'c', 'd', 'e'];
T[6] = (n, idx) => {
  const N = int(3, 5), V = sgn() * int(2, 60), k = int(2, N);
  const flips = shuffle([...Array(N).keys()]).slice(0, k).sort();
  const P = LET.slice(0, N).join(R` \cdot `);
  const E = LET.slice(0, N).map((l, i) => (flips.includes(i) ? `(-${l})` : l)).join(R` \cdot `);
  const ans = k % 2 ? -V : V;
  const q = numQ(ans, [-ans, k * V, -k * V], idx); if (!q) return null;
  return { ...q, _mkey: `${N},${flips},${V}`,
    verify: `(()=>{const x=[${V},${Array(N - 1).fill(1)}];const f=[${flips}];return x.reduce((p,v,i)=>p*(f.includes(i)?-v:v),1);})()`,
    prompt: R`Cho các số nguyên $${LET.slice(0, N).join(', ')}$ thỏa mãn $${P} = ${V}$. Giá trị của $${E}$ bằng`,
    explanation: R`Mỗi lần đổi dấu một thừa số thì tích đổi dấu. Ở đây đổi dấu $${k}$ thừa số (số ${k % 2 ? 'lẻ' : 'chẵn'} lần) nên $${E} = ${k % 2 ? '-' : ''}(${P}) = ${ans}$. Phương án $${k * V}$ hay $${-k * V}$ do nhầm là nhân thêm $${k}$.` };
};
// 7. Tính chất phân phối với phép trừ, dữ kiện ẩn
T[7] = (n, idx) => {
  const p = sgn() * int(3, 40), q0 = sgn() * int(3, 40); if (Math.abs(p) === Math.abs(q0)) return null;
  const ans = p - q0;
  const q = numQ(ans, [p + q0, q0 - p, -p - q0], idx); if (!q) return null;
  return { ...q, _mkey: `${p},${q0}`, verify: `(()=>{const a=1,b=${p},c=${q0};return a*(b-c);})()`,
    prompt: R`Cho các số nguyên $a, b, c$ thỏa mãn $a \cdot b = ${p}$ và $a \cdot c = ${q0}$. Giá trị của $a \cdot (b - c)$ bằng`,
    explanation: R`Theo tính chất phân phối của phép nhân đối với phép trừ: $a \cdot (b - c) = a \cdot b - a \cdot c = ${p} - ${par(q0)} = ${ans}$. Phương án $${p + q0}$ do dùng nhầm $a \cdot b + a \cdot c$; phương án $${q0 - p}$ do trừ ngược.` };
};
// 8. Thực tế: tàu lặn xuống
const SHIP = ['Một tàu ngầm', 'Một tàu thăm dò đáy biển', 'Một robot thăm dò biển'];
T[8] = (n, idx) => {
  const h = int(2, 9) * 5, d = int(2, 9), t = int(3, 12), ctx = pick(SHIP);
  const ans = -h - d * t;
  const q = numQ(ans, uniqW(ans, [d * t - h, -d * t, -(h + d) * t]), idx); if (!q) return null;
  return { ...q, _mkey: `${h},${d},${t}`, verify: `-${h}+(-${d})*${t}`,
    prompt: R`${ctx} đang ở độ cao $-${h}$ m (so với mực nước biển) thì bắt đầu lặn xuống sâu hơn, mỗi phút lặn xuống thêm $${d}$ m. Sau $${t}$ phút, độ cao của nó so với mực nước biển là bao nhiêu mét?`,
    explanation: R`Mỗi phút độ cao thay đổi $-${d}$ m, nên sau $${t}$ phút độ cao thay đổi $(-${d}) \cdot ${t} = ${-d * t}$ (m). Độ cao lúc đó là $-${h} + (${-d * t}) = ${ans}$ (m). Phương án $${-d * t}$ quên độ cao ban đầu; phương án $${d * t - h}$ coi lặn xuống là tăng độ cao.` };
};
// 9. Đếm số nguyên x trong đoạn sao cho tích có dấu cho trước
T[9] = (n, idx) => {
  const m = int(3, 12), N = int(3, 12), a = int(2, 9), v = pick([0, 1]); if (m === N) return null;
  const ans = v ? m : N, other = v ? N : m;
  const q = numQ(ans, [ans + 1, other, m + N + 1], idx); if (!q) return null;
  return { ...q, _mkey: `${m},${N},${v}`,
    verify: `(()=>{let c=0;for(let x=-${m};x<=${N};x++)if((-${a})*x${v ? '>' : '<'}0)c++;return c;})()`,
    prompt: R`Có bao nhiêu số nguyên $x$ thỏa mãn $-${m} \le x \le ${N}$ và $(-${a}) \cdot x ${v ? '>' : '<'} 0$?`,
    explanation: R`$-${a}$ là số âm. Tích $(-${a}) \cdot x$ ${v ? 'dương khi hai thừa số cùng dấu, tức $x < 0$' : 'âm khi hai thừa số khác dấu, tức $x > 0$'}; với $x = 0$ thì tích bằng $0$. Các số nguyên thỏa mãn là ${v ? `$-${m}, -${m - 1}, \ldots, -1$` : `$1, 2, \ldots, ${N}$`}: có $${ans}$ số. Phương án $${ans + 1}$ do tính cả $x = 0$.` };
};
// 10. Thực tế: ném phi tiêu, đọc bảng (SGK 3.38)
const RINGS = [[10, 7, 3, -1, -3], [10, 5, 2, -1, -2], [9, 6, 3, -2, -4], [8, 5, 2, -1, -3], [10, 6, 2, -2, -3], [12, 8, 4, -1, -5], [10, 8, 5, -2, -5], [9, 5, 1, -1, -4]];
function counts5() { const c = [0, 0, 0, 0, 0]; for (let i = 0; i < 5; i++) c[int(0, 4)]++; return c; }
T[10] = (n, idx) => {
  const rings = pick(RINGS), names = shuffle(NAMES).slice(0, 3);
  const rows = names.map((nm) => [nm, counts5()]);
  if (rows.filter(([, c]) => c[3] + c[4] > 0).length < 2) return null;
  const sc = rows.map(([, c]) => c.reduce((s, x, j) => s + x * rings[j], 0));
  const abs = rows.map(([, c]) => c.reduce((s, x, j) => s + x * Math.abs(rings[j]), 0));
  const best = sc.indexOf(Math.max(...sc)); if (sc.filter((x) => x === sc[best]).length > 1 || abs[best] === sc[best]) return null;
  const ans = sc[best];
  const q = numQ(ans, uniqW(ans, [abs[best], ...sc.filter((_, i) => i !== best), abs[(best + 1) % 3]]), idx); if (!q) return null;
  const nm = names.join(', ').replace(/, ([^,]*)$/, ' và $1');
  return { ...q, _mkey: `${rings}|${rows.map((r) => r[1])}`, image: imgPath(n, '10'), _fig: () => dartsFig(fig(n, '10'), rings, rows),
    verify: `(()=>{const r=[${rings}],c=${JSON.stringify(rows.map((x) => x[1]))};return Math.max(...c.map(k=>k.reduce((s,x,j)=>s+x*r[j],0)));})()`,
    prompt: R`Ba bạn ${nm} chơi ném phi tiêu vào một bia có năm vòng, mỗi bạn ném $5$ phi tiêu. Số điểm của mỗi vòng và số phi tiêu mỗi bạn ném trúng vòng đó được ghi trong bảng bên. Số điểm của bạn đạt điểm cao nhất là`,
    explanation: rows.map(([name, c], i) => R`${name}: $${c.map((x, j) => (x ? R`${x} \cdot ${par(rings[j])}` : '')).filter(Boolean).join(' + ')} = ${sc[i]}$`).join('; ') + R`. Bạn ${names[best]} đạt điểm cao nhất với $${ans}$ điểm. Phương án $${abs[best]}$ do coi điểm của các vòng âm là điểm cộng.` };
};
// 11. Chọn hai số để tích lớn nhất / nhỏ nhất
function distinctNZ(cnt, negCnt, lo, hi) {
  const s = []; while (s.length < cnt) { const v = int(lo, hi) * (s.length < negCnt ? -1 : 1); if (!s.includes(v)) s.push(v); }
  return s.sort((x, y) => x - y);
}
T[11] = (n, idx) => {
  const xs = distinctNZ(5, int(2, 3), 1, 12), v = pick([0, 1]);
  const prods = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) prods.push(xs[i] * xs[j]);
  const ans = v ? Math.max(...prods) : Math.min(...prods);
  const [s1, s2] = xs, [l2, l1] = xs.slice(-2);
  if (s1 * s2 === l1 * l2) return null;
  const cands = v ? [l1 * l2, s1 * s2, s1 * l1, -s1 * s2] : [s1 * s2, l1 * l2, s2 * l1, s1 * l2, -s1 * l1];
  const q = numQ(ans, uniqW(ans, cands), idx); if (!q) return null;
  const list = xs.join(R`;\ `);
  return { ...q, _mkey: `${xs},${v}`,
    verify: `(()=>{const x=[${xs}];let r=${v ? '-Infinity' : 'Infinity'};for(let i=0;i<x.length;i++)for(let j=i+1;j<x.length;j++)r=Math.${v ? 'max' : 'min'}(r,x[i]*x[j]);return r;})()`,
    prompt: R`Chọn hai số khác nhau trong năm số $${list}$ rồi nhân chúng với nhau. Tích ${v ? 'lớn' : 'nhỏ'} nhất có thể nhận được là`,
    explanation: v
      ? R`Tích lớn nhất phải là số dương, tức là tích hai số cùng dấu. Hai số dương lớn nhất cho $${l2} \cdot ${l1} = ${l1 * l2}$; hai số âm cho tích lớn nhất là $${par(s1)} \cdot ${par(s2)} = ${s1 * s2}$. So sánh: tích lớn nhất là $${ans}$.${ans !== l1 * l2 ? R` Phương án $${l1 * l2}$ do chỉ xét các số dương.` : R` Phương án $${s1 * s2}$ nhỏ hơn.`}`
      : R`Tích nhỏ nhất phải là số âm, tức là tích hai số khác dấu; để nhỏ nhất thì phần số tự nhiên của tích phải lớn nhất: lấy số âm nhỏ nhất $${s1}$ và số dương lớn nhất $${l1}$: $${par(s1)} \cdot ${l1} = ${ans}$. Phương án $${s1 * s2}$ do nhân hai số nhỏ nhất (tích hai số âm là số dương).` };
};
// 12. Thực tế: chấm điểm trắc nghiệm, tìm số câu sai
T[12] = (n, idx) => {
  const N = pick([10, 12, 15, 20, 25]), a = int(2, 5), b = int(1, a - 1), w = int(2, N - 2), who = pick(NAMES);
  const S = (N - w) * a - w * b;
  const c2 = (N * a - S) % a === 0 ? (N * a - S) / a : NaN;
  const q = numQ(w, uniqW(w, [N - w, c2, w + 1, w - 1]).filter((x) => x > 0 && x < N), idx); if (!q) return null;
  return { ...q, _mkey: `${N},${a},${b},${w}`,
    verify: `(()=>{for(let w=0;w<=${N};w++)if((${N}-w)*${a}+w*(-${b})===${S})return w;})()`,
    prompt: R`Một bài thi trắc nghiệm có $${N}$ câu hỏi. Mỗi câu trả lời đúng được $${a}$ điểm, mỗi câu trả lời sai được $-${b}$ điểm. Bạn ${who} đã trả lời tất cả các câu và được tổng cộng $${S}$ điểm. Số câu bạn ${who} trả lời sai là`,
    explanation: R`Nếu đúng cả $${N}$ câu thì được $${N} \cdot ${a} = ${N * a}$ điểm. Mỗi câu đúng đổi thành câu sai thì mất $${a}$ điểm và nhận thêm $-${b}$ điểm, tức tổng điểm giảm $${a + b}$ điểm. Điểm bị giảm là $${N * a} - ${par(S)} = ${N * a - S}$, nên số câu sai là $${N * a - S} : ${a + b} = ${w}$. Kiểm tra: $${N - w} \cdot ${a} + ${w} \cdot (-${b}) = ${(N - w) * a} + (${-w * b}) = ${S}$. Phương án $${N - w}$ là số câu đúng.` };
};
// 13. Đúng/Sai: a, b, c cho trước
T[13] = (n, pat) => {
  const p = int(2, 15), qv = int(2, 15), r = int(2, 15), [ta, tb, tc, td] = pat; if (qv === r) return null;
  const a = -p, b = qv, c = -r, bc = a * (b + c), wrongC = a * (b - c), dd = pick([0, 1]);
  const dExpr = dd ? R`(-a) \cdot b \cdot c` : R`a \cdot b \cdot c \cdot (-1)`, dVal = dd ? -a * b * c : -a * b * c;
  const dTrueWord = dVal > 0 ? 'dương' : 'âm', dWord = td ? dTrueWord : (dVal > 0 ? 'âm' : 'dương');
  return { answer: pat, _mkey: `${p},${qv},${r},${dd}`,
    prompt: R`Cho ba số nguyên $a = ${a}$, $b = ${b}$, $c = ${c}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $a \cdot b$ là số nguyên ${ta ? 'âm' : 'dương'}.`, R`b) $a \cdot c = ${tb ? p * r : -p * r}$.`,
      R`c) $a \cdot (b + c) = ${tc ? bc : wrongC}$.`, R`d) $${dExpr}$ là số nguyên ${dWord}.`],
    verify: `(()=>{const a=${a},b=${b},c=${c};return [${ta ? 'a*b<0' : 'a*b>0'},a*c===${tb ? p * r : -p * r},a*(b+c)===${tc ? bc : wrongC},(${dd ? '(-a)*b*c' : 'a*b*c*(-1)'})${dWord === 'dương' ? '>' : '<'}0];})()`,
    explanation: R`a) ${TF(ta)}: $a < 0$, $b > 0$ khác dấu nên $a \cdot b$ là số âm. b) ${TF(tb)}: $a \cdot c = (-${p}) \cdot (-${r}) = ${p * r}$ (tích hai số âm). c) ${TF(tc)}: $a \cdot (b + c) = (-${p}) \cdot [${b} + (-${r})] = (-${p}) \cdot ${par(b + c)} = ${bc}$${tc ? '' : R`; giá trị $${wrongC}$ là của $a \cdot (b - c)$`}. d) ${TF(td)}: ${dd ? R`$-a = ${p} > 0$, $b > 0$, $c < 0$: tích có một thừa số âm` : R`$a < 0$, $b > 0$, $c < 0$, $-1 < 0$: tích có ba thừa số âm`} (số lẻ) nên là số âm.` };
};
// 14. Đúng/Sai: dữ kiện ẩn x·y = P, x·z = Q
T[14] = (n, pat) => {
  const P = sgn() * int(4, 40), Q = sgn() * int(4, 40), [ta, tb, tc, td] = pat; if (Math.abs(P) === Math.abs(Q)) return null;
  const va = ta ? P : -P, vb = tb ? -Q : Q, vc = tc ? P + Q : P - Q, vd = td ? P - Q : Q - P;
  return { answer: pat, _mkey: `${P},${Q}`,
    prompt: R`Cho các số nguyên $x, y, z$ thỏa mãn $x \cdot y = ${P}$ và $x \cdot z = ${Q}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) $(-x) \cdot (-y) = ${va}$.`, R`b) $x \cdot (-z) = ${vb}$.`, R`c) $x \cdot (y + z) = ${vc}$.`, R`d) $(-x) \cdot (z - y) = ${vd}$.`],
    verify: `(()=>{const x=1,y=${P},z=${Q};return [(-x)*(-y)===${va},x*(-z)===${vb},x*(y+z)===${vc},(-x)*(z-y)===${vd}];})()`,
    explanation: R`a) ${TF(ta)}: đổi dấu cả hai thừa số thì tích không đổi: $(-x) \cdot (-y) = x \cdot y = ${P}$. b) ${TF(tb)}: đổi dấu một thừa số thì tích đổi dấu: $x \cdot (-z) = -(x \cdot z) = ${-Q}$. c) ${TF(tc)}: $x \cdot (y + z) = x \cdot y + x \cdot z = ${P} + ${par(Q)} = ${P + Q}$. d) ${TF(td)}: $(-x) \cdot (z - y) = x \cdot (y - z) = x \cdot y - x \cdot z = ${P} - ${par(Q)} = ${P - Q}$.` };
};
// 15. Đúng/Sai thực tế: nhiệt độ kho lạnh
const STORE = [['một kho lạnh', 'kho'], ['một tủ cấp đông', 'tủ'], ['một kho bảo quản thủy sản', 'kho']];
T[15] = (n, pat) => {
  const t0 = int(3, 12), d = int(2, 5), H = int(3, 9), [ta, tb, tc, td] = pat, [ctx, sh] = pick(STORE);
  const Tm = d * H - t0; if (Tm <= 0 || Tm > 25) return null;
  const h1 = int(2, 5), h2 = int(2, H), h3 = int(2, H); if (t0 - d * h2 >= 0 || h2 === h3 || h1 === h2) return null;
  const v2 = t0 - d * h2, w2 = -t0 - d * h2, v3 = t0 - d * h3, e = int(1, 3), X = tc ? v3 + e : v3 - e;
  const Hd = td ? H : (pick([0, 1]) ? H + 1 : H - 1);
  if (new Set([h2, h3, H, Hd]).size !== (td ? 3 : 4)) return null; // mỗi ý hỏi một mốc giờ khác, ý này không lộ đáp án ý kia
  return { answer: pat, _mkey: `${t0},${d},${H},${h1},${h2},${h3}`,
    prompt: R`Lúc $8$ giờ sáng, nhiệt độ trong ${ctx} là $${t0}$ °C. Sau đó máy làm lạnh chạy liên tục, mỗi giờ nhiệt độ trong ${sh} giảm đều $${d}$ °C. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Sự thay đổi nhiệt độ sau $${h1}$ giờ được biểu diễn bởi số nguyên $${ta ? -d * h1 : d * h1}$ (°C).`,
      R`b) Lúc $${8 + h2}$ giờ, nhiệt độ trong ${sh} là $${tb ? v2 : w2}$ °C.`,
      R`c) Lúc $${8 + h3}$ giờ, nhiệt độ trong ${sh} thấp hơn $${X}$ °C.`,
      R`d) Đến đúng $${8 + Hd}$ giờ thì nhiệt độ trong ${sh} bằng $${-Tm}$ °C.`],
    verify: `(()=>{const t=h=>${t0}+(-${d})*h;return [${ta ? -d * h1 : d * h1}===(-${d})*${h1},t(${h2})===${tb ? v2 : w2},t(${h3})<${X},t(${Hd})===${-Tm}];})()`,
    explanation: R`Nhiệt độ giảm nên mỗi giờ thay đổi $-${d}$ °C; sau $h$ giờ nhiệt độ là $${t0} + (-${d}) \cdot h$ (°C). a) ${TF(ta)}: thay đổi $(-${d}) \cdot ${h1} = ${-d * h1}$ (°C). b) ${TF(tb)}: lúc $${8 + h2}$ giờ ($h = ${h2}$): $${t0} + (-${d}) \cdot ${h2} = ${t0} + (${-d * h2}) = ${v2}$ °C. c) ${TF(tc)}: lúc $${8 + h3}$ giờ nhiệt độ là $${t0} + (${-d * h3}) = ${v3}$ °C, ${v3 < X ? 'thấp hơn' : 'cao hơn'} $${X}$ °C. d) ${TF(td)}: $${t0} + (-${d}) \cdot ${H} = ${t0} + (${-d * H}) = ${-Tm}$, nên nhiệt độ bằng $${-Tm}$ °C lúc $${8 + H}$ giờ${td ? '' : R`, không phải lúc $${8 + Hd}$ giờ`}.` };
};
// 16. Đúng/Sai thực tế: sổ chi tiêu (bài toán mở đầu)
T[16] = (n, pat) => {
  const who = pick(NAMES), k = int(2, 6), x = pick([10, 15, 20, 25, 30, 35, 40, 45]), m = int(1, 3), y = pick([20, 30, 40, 50, 60, 80, 100]);
  const S = pick([100, 150, 200, 250, 300]), net = m * y - k * x, [ta, tb, tc, td] = pat; if (net === 0 || S + net <= 0 || S - net <= 0) return null;
  const dirT = net > 0 ? 'tăng' : 'giảm', dirF = net > 0 ? 'giảm' : 'tăng';
  return { answer: pat, _mkey: `${k},${x},${m},${y},${S}`,
    prompt: R`Bạn ${who} ghi sổ chi tiêu (đơn vị: nghìn đồng): khoản chi ghi bằng số nguyên âm, khoản nhận được ghi bằng số nguyên dương. Cuối tháng, trong sổ có $${k}$ lần ghi $-${x}$ và $${m}$ lần ghi $${y}$. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Mỗi lần ghi $-${x}$ nghĩa là bạn ${who} ${ta ? 'đã chi' : 'nhận được'} $${x}$ nghìn đồng.`,
      R`b) Tổng các lần ghi $-${x}$ là $${k} \cdot (-${x}) = ${tb ? -k * x : -(k + x)}$.`,
      R`c) Trong tháng, số tiền của bạn ${who} ${tc ? dirT : dirF} $${Math.abs(net)}$ nghìn đồng.`,
      R`d) Nếu đầu tháng bạn ${who} có $${S}$ nghìn đồng thì cuối tháng còn $${td ? S + net : S - net}$ nghìn đồng.`],
    verify: `(()=>{const net=${m}*${y}+${k}*(-${x});return [${!!ta},${k}*(-${x})===${tb ? -k * x : -(k + x)},${tc ? (net > 0 ? 'net>0' : 'net<0') : (net > 0 ? 'net<0' : 'net>0')},${S}+net===${td ? S + net : S - net}];})()`,
    explanation: R`a) ${TF(ta)}: số âm ghi khoản chi, nên $-${x}$ nghĩa là chi $${x}$ nghìn đồng. b) ${TF(tb)}: $${k} \cdot (-${x}) = -(${k} \cdot ${x}) = ${-k * x}$. c) ${TF(tc)}: số tiền thay đổi $${m} \cdot ${y} + ${k} \cdot (-${x}) = ${m * y} + (${-k * x}) = ${net}$, tức ${dirT} $${Math.abs(net)}$ nghìn đồng. d) ${TF(td)}: cuối tháng còn $${S} + ${par(net)} = ${S + net}$ nghìn đồng.` };
};
// 17. Trả lời ngắn: biết n·m (SGK 3.36)
T[17] = (n) => {
  const a = int(2, 12), b = int(2, 12), v = pick([0, 1, 2]), P = a * b; if (a === b) return null;
  const E = [R`(-n) \cdot (-m)`, R`n \cdot (-m)`, R`(-n) \cdot m`][v], ans = v === 0 ? P : -P;
  return { answer: [String(ans)], _mkey: `${P},${v}`,
    verify: `(()=>{const n=${a},m=${b};return ${['(-n)*(-m)', 'n*(-m)', '(-n)*m'][v]};})()`,
    prompt: R`Cho $n$ và $m$ là hai số tự nhiên có tích $n \cdot m = ${P}$. Tính $${E}$.`,
    explanation: v === 0 ? R`Nhân hai số nguyên âm: $(-n) \cdot (-m) = n \cdot m = ${P}$.` : R`Nhân hai số nguyên khác dấu: $${E} = -(n \cdot m) = ${-P}$.` };
};
// 18. Trả lời ngắn: số đối và các số nguyên âm đặc biệt
const SPEC = [['số nguyên âm nhỏ nhất có hai chữ số', -99], ['số nguyên âm lớn nhất có hai chữ số', -10], ['số nguyên âm nhỏ nhất có một chữ số', -9], ['số nguyên âm lớn nhất có ba chữ số', -100]];
T[18] = (n) => {
  const [txt, f] = pick(SPEC), p = sgn() * int(2, f <= -99 ? 9 : 60), ans = -p * f;
  if (String(ans).length > 4) return null;
  return { answer: [String(ans)], _mkey: `${p},${f}`, verify: `(-(${p}))*(${f})`,
    prompt: R`Tính tích của số đối của $${p}$ với ${txt}.`,
    explanation: R`Số đối của $${p}$ là $${-p}$; ${txt} là $${f}$. Tích: $${par(-p)} \cdot (${f}) = ${ans}$ (${-p < 0 ? 'hai số âm, tích dương' : 'hai số khác dấu, tích âm'}).` };
};
// 19. Trả lời ngắn: phân phối ngược, dữ kiện ẩn
T[19] = (n) => {
  const p = int(2, 15), s = sgn() * int(3, 20), v = pick([0, 1]), ans = -p * s;
  const E = v ? R`x \cdot y - x \cdot z` : R`x \cdot y + x \cdot z`, cond = v ? R`y - z = ${s}` : R`y + z = ${s}`;
  return { answer: [String(ans)], _mkey: `${p},${s}`,
    verify: `(()=>{const x=-${p},z=-3,y=${v ? `${s}+z` : `${s}-z`};return ${v ? 'x*y-x*z' : 'x*y+x*z'};})()`,
    prompt: R`Cho các số nguyên $x, y, z$ thỏa mãn $x = -${p}$ và $${cond}$. Tính giá trị của biểu thức $${E}$.`,
    explanation: R`Theo tính chất phân phối: $${E} = x \cdot (${v ? 'y - z' : 'y + z'}) = (-${p}) \cdot ${par(s)} = ${ans}$.` };
};
// 20. Trả lời ngắn thực tế: mực nước thay đổi
const WATER = [['một hồ chứa nước', 'hồ'], ['một bể chứa nước mưa', 'bể'], ['một ao nuôi cá', 'ao']];
T[20] = (n) => {
  const n1 = int(2, 9), d = int(2, 9), n2 = int(2, 9), u = int(2, 12), [ctx, sh] = pick(WATER), ans = n2 * u - n1 * d;
  if (ans === 0 || n1 === n2) return null;
  return { answer: [String(ans)], _mkey: `${n1},${d},${n2},${u}`, verify: `${n1}*(-${d})+${n2}*${u}`,
    prompt: R`Trong $${n1}$ ngày nắng liên tiếp, mỗi ngày mực nước trong ${ctx} giảm $${d}$ cm. Trong $${n2}$ ngày mưa tiếp theo, mỗi ngày mực nước tăng $${u}$ cm. Sau $${n1 + n2}$ ngày đó, mực nước trong ${sh} thay đổi bao nhiêu xăng-ti-mét? (Ghi số âm nếu mực nước giảm.)`,
    explanation: R`Biểu diễn mức giảm $${d}$ cm là $-${d}$. Sự thay đổi: $${n1} \cdot (-${d}) + ${n2} \cdot ${u} = ${-n1 * d} + ${n2 * u} = ${ans}$ (cm), tức mực nước ${ans > 0 ? 'tăng' : 'giảm'} $${Math.abs(ans)}$ cm.` };
};
// 21. Trả lời ngắn: tích lớn nhất của ba số
T[21] = (n) => {
  const xs = distinctNZ(6, int(2, 3), 1, 12);
  const top3 = xs[3] * xs[4] * xs[5], negPair = xs[0] * xs[1] * xs[5];
  let best = -Infinity; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) best = Math.max(best, xs[i] * xs[j] * xs[k]);
  if (top3 === negPair || best > 9999 || xs[3] < 0) return null;
  const list = xs.join(R`;\ `);
  return { answer: [String(best)], _mkey: `${xs}`,
    verify: `(()=>{const x=[${xs}];let r=-Infinity;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++)r=Math.max(r,x[i]*x[j]*x[k]);return r;})()`,
    prompt: R`Chọn ba số khác nhau trong sáu số $${list}$ rồi nhân chúng với nhau. Tìm tích lớn nhất có thể nhận được.`,
    explanation: R`Tích lớn nhất phải dương, nên ba thừa số gồm ba số dương hoặc hai số âm và một số dương. Ba số dương lớn nhất: $${xs[3]} \cdot ${xs[4]} \cdot ${xs[5]} = ${top3}$. Hai số âm nhỏ nhất (phần số tự nhiên lớn nhất) với số dương lớn nhất: $${par(xs[0])} \cdot ${par(xs[1])} \cdot ${xs[5]} = ${negPair}$. So sánh, tích lớn nhất là $${best}$.` };
};
// 22. Trả lời ngắn: tháp số (Thử thách nhỏ H.3.18)
T[22] = (n) => {
  const a = sgn() * int(1, 3), b = sgn() * int(1, 2), c = sgn() * int(1, 2), d = sgn() * int(1, 3);
  const B = [a, b, c, d]; if (B.filter((x) => x < 0).length < 2 || B.filter((x) => Math.abs(x) > 1).length < 2) return null;
  const r3 = [a * b, b * c, c * d], r2 = [r3[0] * r3[1], r3[1] * r3[2]], top = r2[0] * r2[1];
  return { answer: [String(top)], _mkey: `${B}`, image: imgPath(n, '22'), _fig: () => pyramidFig(fig(n, '22'), B),
    verify: `(()=>{let r=[${B}];while(r.length>1)r=r.slice(1).map((v,i)=>v*r[i]);return r[0];})()`,
    prompt: R`Trong tháp số ở hình bên, số ở mỗi ô của hàng trên bằng tích các số ở hai ô kề với nó ở hàng ngay dưới. Tìm số ở ô trên cùng (ô có dấu "?").`,
    explanation: R`Hàng thứ ba (từ trên xuống): $${par(a)} \cdot ${par(b)} = ${r3[0]}$; $${par(b)} \cdot ${par(c)} = ${r3[1]}$; $${par(c)} \cdot ${par(d)} = ${r3[2]}$. Hàng thứ hai: $${par(r3[0])} \cdot ${par(r3[1])} = ${r2[0]}$; $${par(r3[1])} \cdot ${par(r3[2])} = ${r2[1]}$. Ô trên cùng: $${par(r2[0])} \cdot ${par(r2[1])} = ${top}$.` };
};

// ---------- Thông tin câu (đề gốc) ----------
const META = [
  ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, true], ['mcq', 'NB', false, false],
  ['mcq', 'NB', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', false, false], ['mcq', 'TH', true, false],
  ['mcq', 'TH', false, false], ['mcq', 'VD', true, false], ['mcq', 'VD', false, false], ['mcq', 'VD', true, false],
  ['tf', 'NB', false, false], ['tf', 'TH', false, false], ['tf', 'VD', true, false], ['tf', 'NB', true, false],
  ['short', 'NB', false, false], ['short', 'NB', false, false], ['short', 'TH', false, false], ['short', 'TH', true, false],
  ['short', 'VD', false, false], ['short', 'VD', false, false],
];
const PTS = { mcq: 0.25, tf: 1, short: 0.5 };
const MCQ_BASE = [0, 1, 2, 3, 2, 0, 3, 1, 0, 2, 3, 1];
const PATTERNS = [[1, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map((p) => p.map(Boolean));
const qkey = (q) => q._mkey ?? q.prompt.replace(/\s+/g, '');
const seen = new Set();
const shortSeen = META.map(() => new Set());
const exams = [];
for (let n = 1; n <= 20; n++) {
  const qs = META.map(([kind, muc, thuc_te, bam_may], i) => {
    for (let tries = 0; tries < 6000; tries++) {
      const key = kind === 'mcq' ? (MCQ_BASE[i] + n - 1) % 4 : kind === 'tf' ? PATTERNS[(n * 3 + (i - 12) * 5) % PATTERNS.length] : null;
      cur = i + 1;
      const q = T[i + 1](n, key); if (!q) continue;
      const k = `${i}|` + qkey(q); if (seen.has(k)) continue; delete q._mkey;
      if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 4000) continue;
      seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
      const fg = q._fig; delete q._fig; if (fg) fg();
      return { kind, muc, thuc_te, bam_may, prompt: q.prompt, ...(q.image ? { image: q.image } : {}),
        ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
    }
    throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
  });
  const nn = String(n).padStart(2, '0');
  exams.push({ slug: `toan6-bai16-phep-nhan-so-nguyen-${nn}`, title: `Bài 16. Phép nhân số nguyên — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Bài 16 (Phép nhân số nguyên), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 6, chapter: 'Chương III. Số nguyên', topic: 'Bài 16. Phép nhân số nguyên', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu): ${out1}, ${out2}`);
