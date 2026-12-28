// Sinh 3 đề (mức độ 1, 2, 3) cho mỗi bài từ các file nguồn *.txt cùng thư mục.
// Chép cả thư mục này vào de-thi/toan-<lớp>/sinh-de/chuong-<n>/ rồi chạy tại đó; lớp lấy từ tên thư mục toan-<lớp>.
//   node sinh.mjs             → ghi JSON + SVG của mọi bài vào de-thi/toan-<lớp>
//   node sinh.mjs --xem 33    → chỉ sinh và in gọn đề của bài có "33" trong tên file để soát
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { draw } from './hinh.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../..');
const GRADE = Number(/^toan-(\d+)$/.exec(path.basename(OUT))?.[1]);
if (!(GRADE >= 6 && GRADE <= 12)) { console.error('LỖI chép bộ sinh vào de-thi/toan-<lớp>/sinh-de/chuong-<n>/ rồi mới chạy'); process.exit(2); }
const LV = { tb: ['1', 'mức độ 1 (cơ bản)'], kha: ['2', 'mức độ 2 (vận dụng)'], gioi: ['3', 'mức độ 3 (nâng cao)'] };
const die = (s) => { console.error('LỖI ' + s); process.exitCode = 1; };

// ---- chữ: trong $...$ đổi viết tắt; ngoài $ tự bọc tên điểm in hoa và Oxy ----
const inMath = (s) => s.replace(/ \/\/ /g, ' \\mathbin{/\\!/} ').replace(/(\d)°/g, '$1^\\circ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/·/g, '\\cdot ').replace(/∈/g, '\\in ').replace(/∉/g, '\\notin ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ').replace(/∞/g, '\\infty ').replace(/ℝ/g, '\\mathbb{R}').replace(/→/g, '\\to ');
const TOK = /(?<![\p{L}\p{N}\\])(?:[A-Z]{1,3}|Oxyz|Oxy|Oxz|Oyz|Ox|Oy|Oz|[A-Z]_\d)(?![\p{L}\p{N}])|\d+(?:,\d+)?°/gu;
export const tx = (s) => s.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((t) => (t.startsWith('$$') && /^\$\$[^$]+\$\$$/.test(t) ? t : /^\$[^$]+\$$/.test(t) ? '$' + inMath(t.slice(1, -1)) + '$' : t.replace(TOK, (m) => '$' + inMath(m) + '$'))).join('');

// ---- hàm trợ giúp cho biểu thức V (được chép vào verify khi dùng tới) ----
// Điểm trên đường tròn: pc(x,y,r,độ,'nhãn'); giao hai đường thẳng: xl(P,Q,R,S,'nhãn')
const pc = (x, y, r, dg, lab) => { const q = [x + r * Math.cos((dg * Math.PI) / 180), y + r * Math.sin((dg * Math.PI) / 180)]; return lab ? [...q, lab] : q; };
const xl = (P, Q, R, S, lab) => { const d1 = [Q[0] - P[0], Q[1] - P[1]], d2 = [S[0] - R[0], S[1] - R[1]], t = ((R[0] - P[0]) * d2[1] - (R[1] - P[1]) * d2[0]) / (d1[0] * d2[1] - d1[1] * d2[0]); const q = [P[0] + t * d1[0], P[1] + t * d1[1]]; return lab ? [...q, lab] : q; };
// Tam giác vuông tại đỉnh thứ nhất: tv(cạnh ngang, cạnh đứng, {n:'A B C', ab, ac, bc: nhãn cạnh, u, an, p, sg, ds, tx})
const tv = (c, b, e = {}) => {
  const [A, B, C] = (e.n || 'A B C').split(' '), u = e.u || 40, h = Math.hypot(b, c), t = [];
  if (e.ab) t.push([c / 2, -20 / u, e.ab]);
  if (e.ac) t.push([-(12 + 4.6 * e.ac.length) / u, b / 2, e.ac]);
  if (e.bc) { const k = (12 + 4.6 * e.bc.length * (b / h)) / u; t.push([c / 2 + (b / h) * k, b / 2 + (c / h) * k, e.bc]); }
  return { u, p: { [A]: [0, 0, 'sw'], [B]: [c, 0, 'se'], [C]: [0, b, 'n'], ...e.p }, sg: [`${A} ${B}`, `${B} ${C}`, `${C} ${A}`, ...(e.sg || [])], ds: e.ds, an: [`${B} ${A} ${C} v`, ...(e.an || [])], tx: [...t, ...(e.tx || [])], dm: e.dm };
};
// Hệ trục Oxy vẽ tay: oxy(n, {u, ci, p, sg, ds, tx}) — trục từ −n đến n
const oxy = (n, e = {}) => ({ ...e, u: e.u || 26, p: { X1: [-n, 0], X2: [n, 0], Y1: [0, -n], Y2: [0, n], ...e.p }, sg: ['X1 X2', 'Y1 Y2', ...(e.sg || [])], tx: [[n, -0.02, '▶'], [0, n, '▲'], [n, -0.6, 'x'], [0.55, n, 'y'], [-0.4, -0.5, 'O'], [1, -0.55, '1'], [-0.4, 1, '1'], [1, 0.02, '|'], [0, 0.98, '–'], ...(e.tx || [])] });
const HELP = {
  sn: 'sn=(x)=>Math.sin(x*Math.PI/180)',
  cs: 'cs=(x)=>Math.cos(x*Math.PI/180)',
  tn: 'tn=(x)=>Math.tan(x*Math.PI/180)',
  as: 'as=(x)=>Math.asin(x)*180/Math.PI',
  ac: 'ac=(x)=>Math.acos(x)*180/Math.PI',
  at: 'at=(x)=>Math.atan(x)*180/Math.PI',
  sq: 'sq=Math.sqrt',
  cb: 'cb=Math.cbrt',
  rg: 'rg=(E,F,xs)=>F.map(f=>xs.every(x=>Math.abs(E(x)-f(x))<1e-9))',
  ok: 'ok=(a,b)=>Math.abs(a-b)<1e-9',
  rd: 'rd=(x,k=0)=>Math.round(x*10**k+1e-9)/10**k',
  dist: 'dist=(a,b,c,d)=>Math.hypot(a-c,b-d)',
  dl: 'dl=(a,b,c,x,y)=>Math.abs(a*x+b*y+c)/Math.hypot(a,b)',
  agl: 'agl=(a1,b1,a2,b2)=>Math.round(1e6*Math.acos(Math.min(1,Math.abs(a1*a2+b1*b2)/Math.hypot(a1,b1)/Math.hypot(a2,b2)))*180/Math.PI)/1e6',
  rts: 'rts=(a,b,c)=>{const D=b*b-4*a*c;if(D<-1e-12)return[];if(Math.abs(D)<1e-12)return[-b/2/a];const s=Math.sqrt(D);return[(-b-s)/2/a,(-b+s)/2/a].sort((x,y)=>x-y)}',
  same: 'same=(f,g)=>[-2.3,-1.1,0.4,1.7,2.9,4.2].every(x=>Math.abs(f(x)-g(x))<1e-9)',
  cnt: 'cnt=(f,a=-60,b=60)=>{let n=0;for(let x=a;x<=b;x++)if(f(x))n++;return n}',
  ints: 'ints=(f,a=-60,b=60)=>{const r=[];for(let x=a;x<=b;x++)if(f(x))r.push(x);return r}',
  sol: 'sol=(g,ps)=>ps.map(p=>[...Array(4001)].every((_,i)=>{const x=-20+i/100;return !!g(x)===!!p(x)}))',
  tong: 'tong=(a)=>a.reduce((x,y)=>x+y,0)',
  day: 'day=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)',
  dem: 'dem=(A,B,f)=>{let n=0;for(const x of A)for(const y of B)if(f(x,y))n++;return n}',
  nt: 'nt=(n)=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true}',
  he: 'he=(a,b,c,d,e,f)=>{const D=a*e-b*d;return[(c*e-b*f)/D,(a*f-c*d)/D]}',
  la: 'la=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-9)',
  eq: 'eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)',
};
const mkV = (v) => {
  const used = Object.keys(HELP).filter((k) => new RegExp(`(?<![\\w])${k}\\(`).test(v));
  if (!used.length) return v;
  // ints dùng bởi cnt? độc lập; rts có thể được same dùng — thêm đủ phụ thuộc đơn giản
  return `(()=>{const ${used.map((k) => HELP[k]).join(',')};return ${v}})()`;
};
const run = (e) => vm.runInNewContext(e, { Math, Number, Array, JSON });
function toNumber(s) {
  if (typeof s !== 'string') return null;
  let t = s.replace(/\$/g, '').replace(/\\,|\\;|\\!|\s/g, '').replace(/[−–]/g, '-').replace(/\{,\}/g, '.').replace(/,/g, '.');
  t = t.replace(/^\\left\(|\\right\)$/g, '').replace(/^\((-?[\d.]+)\)$/, '$1');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
// giá trị phương án để so với V: số, phần trăm, phân số, hệ số của π; pi đánh dấu loại để không so 6 với 6π
const num2 = (s) => {
  const m = s.replace(/[$]/g, '').match(/^(-?)(?:\\dfrac\{(\d+)(?:\\pi)?\}\{(\d+)\}|(\d+(?:,\d+)?))?(\\pi)?(%|\\%|°|\^\\circ|\s.*)?$/);
  if (!m || (m[2] == null && m[4] == null && !m[5])) return null;
  const v = m[2] != null ? m[2] / m[3] : m[4] != null ? Number(m[4].replace(',', '.')) : 1;
  return { v: m[1] ? -v : v, pi: /\\pi/.test(s) };
};
const num = (s) => num2(s)?.v ?? null;

function parse(file) {
  const L = fs.readFileSync(path.join(HERE, file), 'utf8').split(/\r?\n/);
  const doc = { tags: {}, exams: [] };
  let ex, q;
  for (const l of L) {
    if (!l.trim() || l.startsWith('//')) continue;
    let m;
    if ((m = l.match(/^@(\w+)\s+(.*)$/))) { if (/^t\d/.test(m[1])) { const [a, b] = m[2].split('|').map((s) => s.trim()); doc.tags[m[1]] = [a, b]; } else doc[m[1]] = m[2].trim(); }
    else if ((m = l.match(/^## (\w+) ([ABCD]{8}) (.*)$/))) { ex = { lv: m[1], seq: m[2], desc: m[3], qs: [] }; doc.exams.push(ex); }
    else if ((m = l.match(/^#(NB|TH|VD|VDC) (t\d) ([A-Z,]+)((?: (?:tt|bm))*)$/))) { q = { muc: m[1], tag: m[2], nl: m[3].split(','), tt: / tt/.test(m[4]), bm: / bm/.test(m[4]), o: [] }; ex.qs.push(q); }
    else if ((m = l.match(/^([QFVEANM]) (.*)$/))) { q[m[1]] = q[m[1]] ? q[m[1]] + '\n' + m[2] : m[2]; }
    else if ((m = l.match(/^([*+-]) (.*)$/))) { q.o.push([m[1], m[2]]); }
    else die(`${file}: dòng lạ: ${l}`);
  }
  return doc;
}

function build(doc, ex) {
  let k = 0;
  const kinds = ex.qs.map((q) => (q.A != null ? 'short' : q.o.some(([c]) => c === '*') ? 'mcq' : 'tf')).join('');
  if (kinds !== 'mcq'.repeat(8) + 'tf'.repeat(2) + 'short'.repeat(4)) die(`${doc.file} ${ex.lv}: cấu trúc sai (${ex.qs.length} câu)`);
  for (const c of 'ABCD') if ([...ex.seq].filter((x) => x === c).length !== 2) die(`${doc.file} ${ex.lv}: mỗi chữ cái đáp án đúng 2 lần`);
  return ex.qs.map((q, i) => {
    const at = `${doc.file} ${ex.lv} câu ${i + 1}`;
    if (!doc.tags[q.tag]) die(`${at}: thiếu nhãn ${q.tag}`);
    const kind = q.A != null ? 'short' : q.o.some(([c]) => c === '*') ? 'mcq' : 'tf';
    const r = { kind, muc: q.muc, dang: doc.tags[q.tag][0], kien_thuc: doc.tags[q.tag][1], nang_luc: q.nl, thuc_te: q.tt, bam_may: q.bm, ...(q.N && { ly_do_khong_hinh: q.N }), ...(q.M && { ly_do_khong_bam_may: q.M }), prompt: tx(q.Q) };
    if (q.F) {
      const fig = vm.runInNewContext(`(${q.F})`, { Math, pc, tv, xl, oxy });
      const name = `${ex.lv}-cau-${String(i + 1).padStart(2, '0')}.svg`;
      fs.writeFileSync(path.join(OUT, 'hinh', doc.hinh, name), draw(fig));
      r.image = `hinh/${doc.hinh}/${name}`;
    }
    let v;
    if (q.V) try { v = run(mkV(q.V)); } catch (e) { die(`${at}: verify ${e.message}`); }
    if (kind === 'mcq') {
      const pos = 'ABCD'.indexOf(ex.seq[k++]);
      const raw = q.o.map((o) => o[1]);
      if (raw.length !== 4 || q.o[0][0] !== '*') { die(`${at}: cần 4 phương án, đúng viết đầu`); return r; }
      const idx = [1, 2, 3]; idx.splice(pos, 0, 0);
      r.options = idx.map((j) => tx(raw[j])); r.answer = pos; r.points = 0.5;
      const let1 = (j) => 'ABCD'[idx.indexOf(Number(j) - 1)];
      const nums = r.options.map(toNumber);
      if (q.V) {
        if (Array.isArray(v)) { if (v.length !== 4 || v[0] !== true || v.slice(1).some((b) => b !== false)) die(`${at}: kiểm phương án = ${JSON.stringify(v)}`); }
        else {
          const vals = raw.map(num);
          if (vals[0] === null || Math.abs(vals[0] - v) > 1e-9) die(`${at}: verify ${v} ≠ ${raw[0]}`);
          if (raw.slice(1).some((x) => { const n = num2(x); return n && n.pi === num2(raw[0]).pi && Math.abs(n.v - v) < 1e-9; })) die(`${at}: nhiễu trùng đáp án`);
          if (nums[pos] !== null) r.verify = mkV(q.V);
        }
      } else if (nums.every((x) => x !== null)) die(`${at}: thiếu V`);

      r.explanation = tx(q.E).replace(/@([1234])/g, (_, j) => let1(j)) + ` Chọn ${ex.seq[k - 1]}.`;
    } else if (kind === 'tf') {
      if (q.o.length !== 4) die(`${at}: cần 4 ý`);
      r.options = q.o.map(([, s]) => tx(s.split('||')[0].trim()));
      r.answer = q.o.map(([c]) => c === '+'); r.points = 2;
      if (!q.V) die(`${at}: thiếu V`); else { r.verify = mkV(q.V); if (JSON.stringify(v) !== JSON.stringify(r.answer)) die(`${at}: verify ${JSON.stringify(v)} ≠ ${JSON.stringify(r.answer)}`); }
      r.explanation = (q.E ? tx(q.E) + '\n' : '') + q.o.map(([c, s], j) => { const e = s.split('||')[1]; if (!e) die(`${at}: ý ${j} thiếu lời giải`); return `${'abcd'[j]}) ${c === '+' ? 'Đúng' : 'Sai'}. ${tx((e || '').trim())}`; }).join('\n');
    } else {
      if (!/^-?\d+(,\d+)?$/.test(q.A) || q.A.length > 6) die(`${at}: đáp số "${q.A}"`);
      r.answer = q.A.includes(',') ? [q.A, q.A.replace(',', '.')] : [q.A]; r.points = 0.5;
      if (!q.V) die(`${at}: thiếu V`); else { r.verify = mkV(q.V); if (typeof v !== 'number' || Math.abs(v - Number(q.A.replace(',', '.'))) > 1e-9) die(`${at}: verify ${v} ≠ ${q.A}`); }
      r.explanation = tx(q.E);
    }
    return r;
  });
}

const xem = process.argv.indexOf('--xem');
for (const file of fs.readdirSync(HERE).filter((f) => f.endsWith('.txt')).sort()) {
  if (xem > 0 && !file.includes(process.argv[xem + 1])) continue;
  const doc = parse(file);
  for (const k of ['chapter', 'topic', 'file', 'slug', 'hinh']) if (!doc[k]) die(`${file}: thiếu dòng @${k}`);
  if (process.exitCode) process.exit(1);
  fs.mkdirSync(path.join(OUT, 'hinh', doc.hinh), { recursive: true });
  for (const f of fs.readdirSync(path.join(OUT, 'hinh', doc.hinh))) if (/^(tb|kha|gioi)-cau-\d\d\.svg$/.test(f)) fs.unlinkSync(path.join(OUT, 'hinh', doc.hinh, f));
  for (const ex of doc.exams) {
    const questions = build(doc, ex);
    const j = { grade: GRADE, chapter: doc.chapter, topic: doc.topic, exams: [{ slug: `toan${GRADE}-${doc.slug}-${ex.lv}-01`, title: `${doc.topic} — Đề ${LV[ex.lv][0]}`, level: ex.lv, sort_order: 1, time_limit_min: 45, description: `Đề luyện tập ${LV[ex.lv][1]}: ${ex.desc}`, questions }] };
    fs.writeFileSync(path.join(OUT, `${doc.file}-${ex.lv}.json`), JSON.stringify(j, null, 2) + '\n');
    if (xem > 0) questions.forEach((q, i) => console.log(`\n[${ex.lv} ${i + 1}]${q.image ? ' (hình)' : ''} ${q.prompt}\n${(q.options || []).map((o, t) => `  ${'ABCD'[t]}${(q.kind === 'mcq' ? q.answer === t : q.answer[t]) ? '*' : ''} ${o}`).join('\n')}${q.kind === 'short' ? '  = ' + q.answer[0] : ''}\n  → ${q.explanation}`));
  }
  console.log(file, doc.exams.map((e) => `${e.lv}:${e.qs.length} câu/${e.qs.filter((q) => q.F).length} hình`).join(' · '));
}
