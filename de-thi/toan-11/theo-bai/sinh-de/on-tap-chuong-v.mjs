#!/usr/bin/env node
// Sinh 20 đề cho Toán 11 · Ôn tập chương V (Giới hạn. Hàm số liên tục) — đề 1 là đề gốc, đề 2–20 cùng khuôn.
//   node de-thi/toan-11/theo-bai/sinh-de/on-tap-chuong-v.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Dùng lại khuôn Bài 16 (T16), Bài 17 (T17) và chép lại một số khuôn Bài 15 (giới hạn dãy số).
// Hình ghi vào de-thi/toan-11/theo-bai/hinh/on-tap-chuong-v/.
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { R, pick, int, rnd, gcd, TF, dn, par, Q, fr, fv, poly, place, build } from './chung-chuong-5.mjs';
import { T16 } from './bai-16.mjs';
import { T17 } from './bai-17.mjs';

// ---------- Tiện ích dãy số (Bài 15) ----------
const L = R`\lim\limits_{n \to +\infty}`;
const qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const qadd = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qsub = (a, b) => qadd(a, [-b[0], b[1]]);
const qdiv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const fopt = (q) => [`$${fr(q)}$`, fv(q)];
function valQ(correct, wrongs, idx, target) {
  if (wrongs.some((w) => Math.abs(w[1] - correct[1]) < 1e-9)) return null;
  if (new Set(wrongs.map((w) => Math.round(w[1] * 1e9))).size !== 3) return null;
  const o = place(correct, wrongs, idx); if (!o) return null;
  const isNum = /^\$-?\d+\$$/.test(correct[0]);
  return { options: o.map((x) => x[0]), answer: idx, verify: isNum ? `(()=>{const t=${target};return Math.round(t*1e4)/1e4;})()` : `(()=>{const t=${target};return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-t)<1e-6);})()` };
}
const HEAD = (W, H) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Times New Roman" font-size="18"><rect width="${W}" height="${H}" fill="#fff"/>`;
function tileFig(F, lab) { // H.5.2: chia 4, tô góc dưới trái, lặp ở góc trên phải
  const O = 40, S = 300; let g = HEAD(400, 380);
  let x = O, y = O, s = S;
  for (let i = 0; i < 6; i++) {
    const h = s / 2;
    g += `<rect x="${x}" y="${y + h}" width="${h}" height="${h}" fill="#f6c343" stroke="#555" stroke-width="1.2"/>`;
    g += `<rect x="${x + h}" y="${y + h}" width="${h}" height="${h}" fill="none" stroke="#555" stroke-width="1.2"/>`;
    g += `<rect x="${x}" y="${y}" width="${h}" height="${h}" fill="none" stroke="#555" stroke-width="1.2"/>`;
    x += h; s = h;
  }
  g += `<rect x="${O}" y="${O}" width="${S}" height="${S}" fill="none" stroke="#000" stroke-width="2"/>`;
  g += `<text x="${O + S / 2}" y="${O + S + 28}" text-anchor="middle">${lab}</text>`;
  F.write(g + '</svg>\n');
}
function nestFig(F, tri, lab) {
  let g = HEAD(400, 380);
  if (!tri) {
    let P = [[60, 40], [340, 40], [340, 320], [60, 320]];
    g += `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="#cfe3ff" stroke="#1f4fa8" stroke-width="2"/>`;
    for (let i = 0; i < 6; i++) {
      P = P.map((p, j) => { const q = P[(j + 1) % 4]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
      g += `<polygon points="${P.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${i % 2 ? '#cfe3ff' : '#ffffff'}" stroke="#1f4fa8" stroke-width="1.6"/>`;
    }
    g += `<text x="200" y="350" text-anchor="middle">${lab}</text>`;
  } else {
    let P = [[200, 30], [360, 307], [40, 307]];
    g += `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="#cfe3ff" stroke="#1f4fa8" stroke-width="2"/>`;
    for (let i = 0; i < 5; i++) {
      P = P.map((p, j) => { const q = P[(j + 1) % 3]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
      g += `<polygon points="${P.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${i % 2 ? '#cfe3ff' : '#ffffff'}" stroke="#1f4fa8" stroke-width="1.6"/>`;
    }
    g += `<text x="200" y="345" text-anchor="middle">${lab}</text>`;
  }
  F.write(g + '</svg>\n');
}

// ---------- Khuôn dãy số (từ Bài 15) ----------
const S = {};
// Giới hạn phân thức cùng bậc của dãy số (NB, bấm máy được)
S.lim = (n, idx) => {
  const a = pick([1, 2, 3, 4, 5, 6, 7, -1, -2, -3, -4, -5]), c = int(1, 7), b = int(-9, 9), d = int(-9, 9), sq = rnd() < 0.5;
  if (b === 0 || d === 0 || Math.abs(a) === c || a * d === b * c) return null;
  const num = sq ? poly([[a, 'n^2'], [b, 'n'], [1, '']]) : poly([[a, 'n'], [b, '']]), den = sq ? poly([[c, 'n^2'], [d, '']]) : poly([[c, 'n'], [d, '']]);
  const js = sq ? `(${a}*n*n+${b}*n+1)/(${c}*n*n+(${d}))` : `(${a}*n+(${b}))/(${c}*n+(${d}))`;
  const q = valQ(fopt(Q(a, c)), [fopt(Q(c, a)), fopt(Q(sq ? 1 : b, d)), ['$0$', 0]], idx, `(n=>${js})(1e10)`);
  return q && { ...q, prompt: R`$${L} \dfrac{${num}}{${den}}$ bằng`,
    explanation: R`Chia cả tử và mẫu cho $n${sq ? '^2' : ''}$: $${L} \dfrac{${num}}{${den}} = ${c === 1 ? '' : R`\dfrac{${a}}{${c}} = `}${fr(Q(a, c))}$ (vì $\lim \frac{1}{n^k} = 0$). Phương án $${fr(Q(sq ? 1 : b, d))}$ là lấy tỉ số các hệ số tự do — sai.` };
};
// Tổng cấp số nhân lùi vô hạn (NB, bấm máy được)
S.sum = (n, idx) => {
  const u1 = int(1, 9), p = int(1, 4), t = int(p + 1, 6), s = pick([1, -1]); if (gcd(p, t) !== 1) return null;
  const q = Q(s * p, t), Sm = qdiv([u1, 1], qsub([1, 1], q));
  const q2 = valQ(fopt(Sm), [fopt(qdiv([u1, 1], qadd([1, 1], q))), fopt(qmul([u1, 1], qdiv(q, qsub([1, 1], q)))), fopt(qdiv([u1, 1], q))], idx, `${u1}/(1-(${fv(q)}))`);
  return q2 && { ...q2, prompt: R`Tổng của cấp số nhân lùi vô hạn $(u_n)$ có $u_1 = ${u1}$ và công bội $q = ${fr(q)}$ bằng`,
    explanation: R`$S = \dfrac{u_1}{1 - q} = \dfrac{${u1}}{1 - ${q[0] < 0 ? `\\left(${fr(q)}\\right)` : fr(q)}} = ${fr(Sm)}$. Phương án $${fr(qdiv([u1, 1], qadd([1, 1], q)))}$ dùng nhầm $1 + q$ ở mẫu.` };
};
// Tìm a: lim(√(n² + an + b) − n) = L (TH)
S.root = (n, idx) => {
  const Lm = pick([1, 2, 3, 4, 5, -1, -2, -3, -4]), b = int(1, 9);
  const a = 2 * Lm;
  const o = place([`$${a}$`, a], [[`$${Lm}$`, Lm], [`$${fr(Q(Lm, 2))}$`, Lm / 2], [`$${4 * Lm}$`, 4 * Lm]], idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${Lm},${b}`,
    verify: `(()=>{let r=null;for(let a=-30;a<=30;a++){const N=1e9;const v=(a*N+${b})/(Math.sqrt(N*N+a*N+${b})+N);if(Math.abs(v-(${Lm}))<1e-6)r=a;}return r;})()`,
    prompt: R`Biết $${L} \left(\sqrt{n^2 + an + ${b}} - n\right) = ${Lm}$ với $a$ là hằng số. Giá trị của $a$ là`,
    explanation: R`Nhân và chia với biểu thức liên hợp: $\sqrt{n^2 + an + ${b}} - n = \dfrac{an + ${b}}{\sqrt{n^2 + an + ${b}} + n} = \dfrac{a + \frac{${b}}{n}}{\sqrt{1 + \frac{a}{n} + \frac{${b}}{n^2}} + 1} \to \dfrac{a}{2}$. Do đó $\dfrac a2 = ${Lm}$, $a = ${a}$. Phương án $${Lm}$ quên chia cho $2$.` };
};
// Thực tế: lượng thuốc trong cơ thể sau thời gian dài (TH)
S.med = (n, idx) => {
  const r = pick([10, 20, 25, 40, 50]), Lm = pick([100, 150, 200, 250, 300, 400, 500]), D = Lm * (100 - r) / 100; if (!Number.isInteger(D)) return null;
  const med = pick(['viên thuốc', 'liều thuốc']);
  const w = [D * (100 + r) / 100, D, Lm * (100 + r) / 100];
  const o = place([`$${Lm}$ mg`, Lm], w.map((x) => [`$${dn(x)}$ mg`, x]), idx); if (!o) return null;
  if (new Set(o.map((x) => x[1])).size < 4) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${D},${r}`,
    verify: `(()=>{let x=0;for(let i=0;i<500;i++)x=x*${r / 100}+${D};return ${JSON.stringify(o.map((x) => x[1]))}.findIndex(v=>Math.abs(v-x)<1e-6);})()`,
    prompt: R`Một bệnh nhân hằng ngày phải uống một ${med} $${D}$ mg. Sau ngày đầu, trước mỗi lần uống, lượng thuốc cũ trong cơ thể vẫn còn $${r}\%$. Nếu bệnh nhân dùng thuốc trong một thời gian dài thì lượng thuốc có trong cơ thể ngay sau khi uống thuốc ước tính là`,
    explanation: R`Ngay sau lần uống thứ $n$, lượng thuốc là $${D} + ${D} \cdot ${dn(r / 100)} + ${D} \cdot ${dn(r / 100)}^2 + \dots + ${D} \cdot ${dn(r / 100)}^{n-1}$. Khi $n \to +\infty$ đây là tổng cấp số nhân lùi vô hạn $u_1 = ${D}$, $q = ${dn(r / 100)}$: $\dfrac{${D}}{1 - ${dn(r / 100)}} = ${Lm}$ (mg). Phương án $${dn(w[0])}$ mg chỉ tính hai lần uống.` };
};
// Đúng/Sai: hình vuông tô màu (H.5.2) (TH, hình)
S.tile = (n, pat, F) => {
  const Lc = 3 * int(1, 20), u = pick(['cm', 'dm']);
  const aV = pat[0] ? Q(Lc, 2) : Q(Lc, 4), bV = pat[1] ? Q(1, 2) : Q(1, 4), cV = pat[2] ? Lc : 2 * Lc, dV = pat[3] ? Q(Lc * Lc, 3) : Q(Lc * Lc, 4);
  return { answer: pat, image: F.rel, _fig: () => tileFig(F, `${Lc} ${u}`), _mkey: `${Lc}`,
    options: [R`a) $u_1 = ${fr(aV)}$ ${u}.`, R`b) $(u_n)$ là cấp số nhân với công bội $${fr(bV)}$.`, R`c) Tổng độ dài cạnh của tất cả các hình vuông được tô màu bằng $${cV}$ ${u}.`, R`d) Tổng diện tích của tất cả các hình vuông được tô màu bằng $${fr(dV)}$ ${u}².`],
    verify: `(()=>{const e=(p,q)=>Math.abs(p-q)<1e-9;let s=0,a=0,x=${Lc}/2;const u1=x;for(let i=0;i<200;i++){s+=x;a+=x*x;x/=2;}return [e(u1,${fv(aV)}), e(0.5,${fv(bV)}), e(s,${cV}), e(a,${fv(dV)})];})()`,
    prompt: R`Cho hình vuông cạnh $${Lc}$ ${u}. Chia hình vuông đó thành bốn hình vuông nhỏ bằng nhau rồi tô màu hình vuông nhỏ ở góc dưới bên trái; lặp lại thao tác này với hình vuông nhỏ ở góc trên bên phải, và cứ tiếp tục vô hạn lần (như hình bên). Gọi $u_1, u_2, \dots, u_n, \dots$ lần lượt là độ dài cạnh của các hình vuông được tô màu. Xét tính đúng, sai của các khẳng định sau.`,
    explanation: R`a) ${TF(pat[0])}. $u_1 = \dfrac{${Lc}}{2} = ${fr(Q(Lc, 2))}$ (${u}). b) ${TF(pat[1])}. Mỗi lần chia, cạnh giảm một nửa nên $(u_n)$ là cấp số nhân, công bội $\dfrac12$. c) ${TF(pat[2])}. Tổng các cạnh $\dfrac{u_1}{1 - \frac12} = ${Lc}$ (${u}). d) ${TF(pat[3])}. Diện tích các hình tô màu $u_n^2$ lập thành cấp số nhân với $u_1^2 = ${fr(Q(Lc * Lc, 4))}$, công bội $\dfrac14$; tổng là $\dfrac{${fr(Q(Lc * Lc, 4))}}{1 - \frac14} = ${fr(Q(Lc * Lc, 3))}$ (${u}²).` };
};
// Trả lời ngắn: lim(u_n v_n − m√u_n) với dữ kiện ẩn (NB)
S.hid = (n) => {
  const r = int(1, 6), a = r * r, b = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7]), m = int(1, 4);
  const ans = a * b - m * r;
  return { answer: [String(ans)], verify: `(()=>{const N=1e8,u=${a}+1/N,v=${b}+1/N;return Math.round(u*v-${m}*Math.sqrt(u));})()`,
    prompt: R`Cho dãy số không âm $(u_n)$ và dãy số $(v_n)$ thỏa mãn $${L} u_n = ${a}$, $${L} v_n = ${b}$. Tính $${L} \left(u_n v_n - ${m === 1 ? '' : m}\sqrt{u_n}\right)$.`,
    explanation: R`$\lim(u_nv_n) = ${a} \cdot ${par(b)} = ${a * b}$; vì $u_n \ge 0$ nên $\lim\sqrt{u_n} = \sqrt{${a}} = ${r}$. Do đó giới hạn cần tìm bằng $${a * b} - ${m === 1 ? '' : `${m} \\cdot `}${r} = ${ans}$.` };
};
// Thực tế: hoa văn lồng nhau — tổng diện tích (VD, hình)
S.nest = (n, _k, F) => {
  const tri = rnd() < 0.5, who = pick(['Một họa sĩ', 'Một kiến trúc sư', 'Một nhà thiết kế', 'Một người thợ lát gạch']);
  if (!tri) {
    const a = int(2, 20), ans = 2 * a * a;
    return { answer: [String(ans)], image: F.rel, _fig: () => nestFig(F, false, `cạnh hình vuông lớn nhất: ${a} dm`), _mkey: `v${a}`,
      verify: `(()=>{let s=0,x=${a * a};for(let i=0;i<300;i++){s+=x;x/=2;}return Math.round(s*1e6)/1e6;})()`,
      prompt: R`${who} vẽ một hoa văn như sau: vẽ hình vuông cạnh $${a}$ dm; nối trung điểm các cạnh của nó được hình vuông thứ hai; nối trung điểm các cạnh của hình vuông thứ hai được hình vuông thứ ba, và cứ tiếp tục vô hạn lần (như hình bên). Tính tổng diện tích của tất cả các hình vuông đó (đơn vị: dm²).`,
      explanation: R`Hình vuông mới có cạnh bằng $\dfrac{\sqrt2}{2}$ cạnh hình vuông trước nên diện tích bằng $\dfrac12$ diện tích hình trước. Các diện tích lập thành cấp số nhân lùi vô hạn $u_1 = ${a * a}$, $q = \dfrac12$; tổng $\dfrac{${a * a}}{1 - \frac12} = ${ans}$ (dm²).` };
  }
  const A = 3 * int(1, 30), ans = 4 * A / 3;
  return { answer: [String(ans)], image: F.rel, _fig: () => nestFig(F, true, `diện tích tam giác lớn nhất: ${A} cm²`), _mkey: `t${A}`,
    verify: `(()=>{let s=0,x=${A};for(let i=0;i<300;i++){s+=x;x/=4;}return Math.round(s*1e6)/1e6;})()`,
    prompt: R`${who} vẽ một hoa văn như sau: vẽ tam giác đều có diện tích $${A}$ cm²; nối trung điểm các cạnh của nó được tam giác thứ hai; nối trung điểm các cạnh của tam giác thứ hai được tam giác thứ ba, và cứ tiếp tục vô hạn lần (như hình bên). Tính tổng diện tích của tất cả các tam giác đó (đơn vị: cm²).`,
    explanation: R`Tam giác mới có cạnh bằng một nửa cạnh tam giác trước (đường trung bình) nên diện tích bằng $\dfrac14$ diện tích tam giác trước. Các diện tích lập thành cấp số nhân lùi vô hạn $u_1 = ${A}$, $q = \dfrac14$; tổng $\dfrac{${A}}{1 - \frac14} = ${ans}$ (cm²).` };
};

// ---------- Ma trận đề ôn tập ----------
// [khuôn, kind, muc, thuc_te, bam_may]
const PLAN = [
  [S.lim, 'mcq', 'NB', false, true],      // 1. giới hạn dãy số (B15)
  [S.sum, 'mcq', 'NB', false, true],      // 2. tổng CSN lùi vô hạn (B15)
  [T16[1], 'mcq', 'NB', false, true],     // 3. giới hạn tại vô cực (B16)
  [T16[5], 'mcq', 'NB', false, false],    // 4. quy tắc giới hạn vô cực (B16)
  [T17[1], 'mcq', 'NB', false, false],    // 5. khoảng liên tục (B17)
  [T17[3], 'mcq', 'NB', false, false],    // 6. giá trị hàm liên tục từ giới hạn (B17)
  [S.root, 'mcq', 'TH', false, false],    // 7. tìm a, dãy có căn (B15)
  [T16[6], 'mcq', 'TH', false, false],    // 8. tìm a để giới hạn 0/0 hữu hạn (B16)
  [S.med, 'mcq', 'TH', true, false],      // 9. thực tế: lượng thuốc (B15)
  [T16[9], 'mcq', 'VD', false, false],    // 10. giới hạn tại −∞ có căn (B16)
  [T17[10], 'mcq', 'VD', false, false],   // 11. điểm nối là tham số (B17)
  [T17[11], 'mcq', 'VD', true, false],    // 12. thực tế: nhiệt độ, giá trị trung gian (B17)
  [T16[12], 'tf', 'NB', false, false],    // 13. giới hạn một bên (B16)
  [S.tile, 'tf', 'TH', false, false],     // 14. hình vuông tô màu (B15, hình)
  [T17[14], 'tf', 'VD', true, false],     // 15. thực tế: cước taxi (B17)
  [T17[15], 'tf', 'TH', false, false],    // 16. đồ thị có bước nhảy (B17, hình)
  [S.hid, 'short', 'NB', false, false],   // 17. dãy số với dữ kiện ẩn (B15)
  [T17[17], 'short', 'NB', false, false], // 18. điểm gián đoạn (B17)
  [T16[18], 'short', 'TH', true, false],  // 19. thực tế: chi phí trung bình (B16)
  [T16[19], 'short', 'TH', false, false], // 20. tìm a, hàm có căn (B16)
  [S.nest, 'short', 'VD', true, false],   // 21. thực tế: hoa văn lồng nhau (B15, hình)
  [T17[21], 'short', 'VD', true, false],  // 22. thực tế: thuế lũy tiến (B17)
];
export const METAV = PLAN.map((p) => p.slice(1));
export const TV = PLAN.map((p) => p[0]);

const here = dirname(fileURLToPath(import.meta.url));
const [out1, out2, seedArg] = process.argv.slice(2);
build({ META: METAV, T: TV, hinhDir: resolve(here, '..', 'hinh', 'on-tap-chuong-v'), hinhRel: '../hinh/on-tap-chuong-v',
  head: { grade: 11, chapter: 'Chương V. Giới hạn. Hàm số liên tục', topic: 'Ôn tập chương V', level: 'kha' },
  slugBase: 'toan11-on-tap-chuong-5', titleBase: 'Ôn tập chương V',
  desc: 'Đề bài tập về nhà Ôn tập chương V (Giới hạn. Hàm số liên tục), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.',
  avoid: ['bai-15-gioi-han-cua-day-so', 'bai-16-gioi-han-cua-ham-so', 'bai-17-ham-so-lien-tuc'].map((b) => resolve(here, '..', `${b}.json`)),
  out1, out2, seed: Number(seedArg ?? 20261210) });
