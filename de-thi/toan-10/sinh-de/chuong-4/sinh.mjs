// Sinh 3 đề (mức độ 1, 2, 3) cho mỗi bài từ các file nguồn *.txt cùng thư mục.
// Chép cả thư mục này vào de-thi/toan-<lớp>/sinh-de/chuong-<n>/ rồi chạy tại đó; lớp lấy từ tên thư mục toan-<lớp>.
//   node sinh.mjs             → ghi JSON + SVG của mọi bài vào de-thi/toan-<lớp>
//   node sinh.mjs --xem 33    → chỉ sinh và in gọn đề của bài có "33" trong tên file để soát
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { draw } from './hinh.mjs';
import * as HD from './hinh-dem.mjs';
import * as HT from './hinh-them.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../..');
const GRADE = Number(/^toan-(\d+)$/.exec(path.basename(OUT))?.[1]);
if (!(GRADE >= 6 && GRADE <= 12)) { console.error('LỖI chép bộ sinh vào de-thi/toan-<lớp>/sinh-de/chuong-<n>/ rồi mới chạy'); process.exit(2); }
const LV = { tb: ['1', 'mức độ 1 (cơ bản)'], kha: ['2', 'mức độ 2 (vận dụng)'], gioi: ['3', 'mức độ 3 (nâng cao)'] };
const die = (s) => { console.error('LỖI ' + s); process.exitCode = 1; };

// ---- chữ: trong $...$ đổi viết tắt; ngoài $ tự bọc tên điểm in hoa và Oxy ----
// viết tắt thêm: «AB» vectơ, [[a|b]] phân số, <ABC> góc
const inMath = (s) => s.replace(/(?<![\\a-zA-Z])(sin|cos|tan|cot)(?![a-zA-Z])/g, '\\$1 ').replace(/√\{/g, '\\sqrt{').replace(/α/g, '\\alpha ').replace(/β/g, '\\beta ').replace(/\{\{(.+?)\}\}/g, (_, t) => '\\begin{cases} ' + t.split('|').map((x) => x.trim()).join(' \\\\ ') + ' \\end{cases}').replace(/\[\[([^\[\]|]*)\|([^\[\]|]*)\]\]/g, '\\dfrac{$1}{$2}').replace(/«([^»]+)»/g, (_, t) => (/^[a-z]$/.test(t) || t === '0' ? `\\vec{${t}}` : `\\overrightarrow{${t}}`)).replace(/<([A-Zxy]{1,3})>/g, '\\widehat{$1}').replace(/∀/g, '\\forall ').replace(/∃/g, '\\exists ').replace(/∪/g, '\\cup ').replace(/∩/g, '\\cap ').replace(/⊂/g, '\\subset ').replace(/∅/g, '\\varnothing ').replace(/⇒/g, '\\Rightarrow ').replace(/⇔/g, '\\Leftrightarrow ').replace(/ℕ/g, '\\mathbb{N}').replace(/ℤ/g, '\\mathbb{Z}').replace(/ℚ/g, '\\mathbb{Q}').replace(/⊥/g, '\\perp ').replace(/(\d)°(?=[A-Z])/g, '$1^\\circ ').replace(/(\d)°/g, '$1^\\circ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/·/g, '\\cdot ').replace(/∈/g, '\\in ').replace(/∉/g, '\\notin ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ').replace(/∞/g, '\\infty ').replace(/ℝ/g, '\\mathbb{R}').replace(/→/g, '\\to ');
const TOK = /(?<![\p{L}\p{N}\\])(?:[A-Z]{1,3}|Oxyz|Oxy|Oxz|Oyz|Ox|Oy|Oz|[A-Z]_\d)(?![\p{L}\p{N}])|\d+(?:,\d+)?°/gu;
export const tx = (s0) => s0.replace(/(\d+(?:,\d+)?) ?°C(?![\p{L}])/gu, (_, n) => `$${n}^\\circ\\text{C}$`).split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((t) => (t.startsWith('$$') && /^\$\$[^$]+\$\$$/.test(t) ? t : /^\$[^$]+\$$/.test(t) ? '$' + inMath(t.slice(1, -1)) + '$' : t.replace(TOK, (m) => '$' + inMath(m) + '$'))).join('').replace(/(\d|\})\$ \$([NJ])\$/g, '$1$$ $2').replace(/\(\$([NJ])\$\)/g, '($1)'); // đơn vị niutơn, jun: chữ đứng

// ---- hàm trợ giúp cho biểu thức V (được chép vào verify khi dùng tới) ----
const HELP = {
  // lượng giác theo độ; tam giác; thống kê; quy hoạch tuyến tính
  sd: 'sd=x=>Math.sin(x*Math.PI/180)', cd: 'cd=x=>Math.cos(x*Math.PI/180)', td: 'td=x=>Math.tan(x*Math.PI/180)',
  gc: 'gc=(a,b,c)=>Math.acos((b*b+c*c-a*a)/(2*b*c))*180/Math.PI', // góc đối diện cạnh a
  hr: 'hr=(a,b,c)=>{const p=(a+b+c)/2;return Math.sqrt(p*(p-a)*(p-b)*(p-c))}',
  sx: 'sx=a=>[...a].sort((x,y)=>x-y)',
  tbc: 'tbc=a=>a.reduce((x,y)=>x+y,0)/a.length',
  tvi: 'tvi=a=>{const s=sx(a),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2}',
  tpv: 'tpv=a=>{const s=sx(a),n=s.length,h=Math.floor(n/2);return [tvi(s.slice(0,h)),tvi(s),tvi(s.slice(n-h))]}',
  ps: 'ps=a=>{const m=tbc(a);return tbc(a.map(x=>(x-m)*(x-m)))}',
  mot: 'mot=a=>{const c={};a.forEach(x=>c[x]=(c[x]||0)+1);const m=Math.max(...Object.values(c));return sx(Object.keys(c).filter(k=>c[k]===m).map(Number))}',
  bt: 'bt=o=>o.flatMap(([x,n])=>Array(n).fill(x))', // bảng tần số → mẫu
  // lp(ràng buộc [a,b,c] nghĩa là ax+by<=c, f) → [min, max] trên các đỉnh; dn = các đỉnh
  dn: 'dn=K=>{const r=[];K.forEach((p,i)=>K.forEach((q,j)=>{if(j<=i)return;const D=p[0]*q[1]-p[1]*q[0];if(Math.abs(D)<1e-9)return;const x=(p[2]*q[1]-p[1]*q[2])/D,y=(p[0]*q[2]-p[2]*q[0])/D;if(K.every(k=>k[0]*x+k[1]*y<=k[2]+1e-9)&&!r.some(v=>Math.abs(v[0]-x)+Math.abs(v[1]-y)<1e-7))r.push([x,y])}));return r}',
  lp: 'lp=(K,f)=>{const v=dn(K).map(p=>f(p[0],p[1]));return [Math.min(...v),Math.max(...v)].map(x=>Math.round(x*1e9)/1e9)}',
  dt: 'dt=v=>{const g=v.reduce((s,p)=>[s[0]+p[0]/v.length,s[1]+p[1]/v.length],[0,0]);const w=[...v].sort((a,b)=>Math.atan2(a[1]-g[1],a[0]-g[0])-Math.atan2(b[1]-g[1],b[0]-g[0]));return Math.round(1e9*Math.abs(w.reduce((s,p,i)=>{const q=w[(i+1)%w.length];return s+p[0]*q[1]-p[1]*q[0]},0))/2)/1e9}', // diện tích đa giác lồi
  // vectơ
  vv: 'vv=(p,q)=>[q[0]-p[0],q[1]-p[1]]', cg: 'cg=(...a)=>a.reduce((s,v)=>[s[0]+v[0],s[1]+v[1]],[0,0])', nh: 'nh=(k,v)=>[k*v[0],k*v[1]]', dd: 'dd=v=>Math.hypot(v[0],v[1])', tvh: 'tvh=(u,v)=>u[0]*v[0]+u[1]*v[1]', bn: 'bn=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])<1e-9', cp: 'cp=(u,v)=>Math.abs(u[0]*v[1]-u[1]*v[0])<1e-9',
  ut: 'ut=(a,b)=>b?ut(b,a%b):a', nt: 'nt=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true}',
  gr: 'gr=(f,g)=>{for(let x=-20;x<=20;x+=0.5)for(let y=-20;y<=20;y+=0.5)if(!!f(x,y)!==!!g(x,y))return false;return true}', // hai hệ cùng miền nghiệm
  dc: 'dc=f=>{let n=0;for(let x=-40;x<=40;x++)for(let y=-40;y<=40;y++)if(f(x,y))n++;return n}', // đếm cặp số nguyên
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
  // đếm: C, A, gt (giai thừa); tc = số tập con k phần tử của {1..n} thoả f; ch = số bộ thứ tự k phần tử khác nhau của {1..n};
  // bo = số bộ (mỗi vị trí một mảng) thoả f; xx = k con xúc xắc; so = số tự nhiên từ a đến b, f(mảng chữ số, số); kd = các chữ số khác nhau; kt = hệ số của (ax+b)^n theo luỹ thừa tăng của x
  C: 'C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)}',
  A: 'A=(n,k)=>{let r=1;for(let i=0;i<k;i++)r*=n-i;return r}',
  gt: 'gt=n=>n<2?1:n*gt(n-1)',
  tc: 'tc=(n,k,f)=>{let r=0;const g=(s,i)=>{if(s.length===k){if(f(s))r++;return}for(let j=i;j<=n;j++)g([...s,j],j+1)};g([],1);return r}',
  ch: 'ch=(n,k,f)=>{let r=0;const g=s=>{if(s.length===k){if(f(s))r++;return}for(let j=1;j<=n;j++)if(!s.includes(j))g([...s,j])};g([]);return r}',
  bo: 'bo=(m,f=()=>true)=>{let r=0;const g=s=>{if(s.length===m.length){if(f(s))r++;return}for(const x of m[s.length])g([...s,x])};g([]);return r}',
  xx: 'xx=(k,f)=>{let r=0;const g=s=>{if(s.length===k){if(f(s))r++;return}for(let x=1;x<=6;x++)g([...s,x])};g([]);return r}',
  so: 'so=(a,b,f)=>{let r=0;for(let n=a;n<=b;n++)if(f([...String(n)].map(Number),n))r++;return r}',
  kd: 'kd=d=>d.every((x,i)=>d.indexOf(x)===i)',
  kt: 'kt=(a,b,n)=>{let p=[1];for(let i=0;i<n;i++){const q=Array(p.length+1).fill(0);p.forEach((c,j)=>{q[j]+=c*b;q[j+1]+=c*a});p=q}return p}',
  eq: 'eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)',
};
const mkV = (v) => {
  const has = (k, t) => new RegExp(`(?<!\\w|(?<!\\.\\.)\\.)${k}(?=\\(|[,)])`).test(t);
  let used = Object.keys(HELP).filter((k) => has(k, v));
  for (let n = -1; n !== used.length;) { n = used.length; const body = used.map((k) => HELP[k].slice(k.length + 1)).join(' '); used = Object.keys(HELP).filter((k) => used.includes(k) || has(k, body)); }
  if (!used.length) return v;
  // ints dùng bởi cnt? độc lập; rts có thể được same dùng — thêm đủ phụ thuộc đơn giản
  return `(()=>{const ${used.map((k) => HELP[k]).join(',')};return ${v}})()`;
};
const run = (e) => vm.runInNewContext(e, { Math, Number, Array, JSON, Object, String, Set });
function toNumber(s) {
  if (typeof s !== 'string') return null;
  let t = s.replace(/\$/g, '').replace(/\\,|\\;|\\!|\s/g, '').replace(/[−–]/g, '-').replace(/\{,\}/g, '.').replace(/,/g, '.');
  t = t.replace(/^\\left\(|\\right\)$/g, '').replace(/^\((-?[\d.]+)\)$/, '$1');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
const num = (s) => { const fr = s.replace(/[$]/g, '').match(/^(-?)\\dfrac\{(\d+)\}\{(\d+)\}$/); if (fr) return ((fr[1] ? -1 : 1) * fr[2]) / fr[3]; const m = s.replace(/[$]/g, '').match(/^(-?\d+(?:,\d+)?)(?:°|\^\\circ|\s.*)?$/); return m ? Number(m[1].replace(',', '.')) : null; };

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
      const fig = vm.runInNewContext(`(${q.F})`, { Math, ...HD, ...HT });
      const name = `${ex.lv}-cau-${String(i + 1).padStart(2, '0')}.svg`;
      fs.writeFileSync(path.join(OUT, 'hinh', doc.hinh, name), typeof fig === 'string' ? fig : draw(fig));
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
          if (vals.slice(1).some((x) => x !== null && Math.abs(x - v) < 1e-9)) die(`${at}: nhiễu trùng đáp án`);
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
