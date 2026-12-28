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

// ---- chữ: tự bọc $...$ cho tên điểm, tia, góc, số đo độ ----
const FR = /\[([^\[\]|]*)\|([^\[\]|]*)\]/g; // [a|b] là phân số
const inMath = (s0) => { let s = s0; while (FR.test(s)) s = s.replace(FR, '\\dfrac{$1}{$2}'); FR.lastIndex = 0; return s.replace(/ℕ/g, '\\mathbb{N}').replace(/ℤ/g, '\\mathbb{Z}').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ').replace(/⋮̸/g, '\\not\\vdots\\ ').replace(/⋮/g, '\\ \\vdots\\ ').replace(/"([^"]+)"/g, '\\text{$1}').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\\,').replace(/<(\w+)>/g, '\\widehat{$1}').replace(/(\d)°/g, '$1^\\circ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/\/\//g, '\\mathbin{/\\!/}').replace(/·/g, '\\cdot ').replace(/∈/g, '\\in ').replace(/∉/g, '\\notin ').replace(/Δ/g, '\\triangle ').replace(/~/g, '\\backsim '); };
const TOK = /<\w+>|(?<![\p{L}\p{N}])(?:[A-Z]{1,4}|O[xymntabc]|A[t]|[ABCM][xym]|xy)(?![\p{L}\p{N}])|\d+(?:,\d+)?°/gu;
export const tx = (s) => s.split(/(\$[^$]+\$)/).map((t) => (t.startsWith('$') ? '$' + inMath(t.slice(1, -1)) + '$' : t.replace(TOK, (m) => '$' + inMath(m) + '$'))).join('');

// ---- hình học để tính lại đáp án từ tọa độ trong hình ----
const GEO = 'const e0=1e-6,cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),dt=(o,a,b)=>(a[0]-o[0])*(b[0]-o[0])+(a[1]-o[1])*(b[1]-o[1]),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),col=(a,b,c)=>Math.abs(cr(a,b,c))<e0,btw=(m,a,b)=>col(a,m,b)&&dt(m,a,b)<-e0,ray=(p,o,a)=>col(o,a,p)&&dt(o,a,p)>=-e0,opp=(o,a,b)=>btw(o,a,b),mid=(m,a,b)=>btw(m,a,b)&&Math.abs(d(m,a)-d(m,b))<e0,par=(a,b,c,e)=>!col(a,b,c)&&Math.abs((b[0]-a[0])*(e[1]-c[1])-(b[1]-a[1])*(e[0]-c[0]))<e0,ang=(x,o,y)=>Math.round(1e6*Math.abs(Math.atan2(cr(o,x,y),dt(o,x,y)))*180/Math.PI)/1e6,ins=(p,x,o,y)=>{const s=Math.sign(cr(o,x,y));return s*cr(o,x,p)>e0&&s*cr(o,p,y)>e0},trip=L=>{let n=0;L.forEach((a,i)=>L.forEach((b,j)=>L.forEach((c,k)=>{if(i<j&&j<k&&col(a,b,c))n++})));return n},lines=L=>{const r=[];L.forEach((a,i)=>L.forEach((b,j)=>{if(i<j&&!r.some(([p,q])=>col(p,q,a)&&col(p,q,b)))r.push([a,b])}));return r.length};';
// ---- đại số: so sánh hai biểu thức tại nhiều giá trị của biến ----
const ALG = 'const ok=(a,b)=>Math.abs(a-b)<1e-7*(1+Math.abs(a)),same=(f,g)=>[1.37,-2.41,3.73,0.59,5.3,-0.77].every(x=>ok(f(x),g(x))),same2=(f,g)=>[[1.37,0.53],[-2.41,3.1],[3.73,-1.9],[0.59,2.2],[2.6,4.15]].every(([x,y])=>ok(f(x,y),g(x,y)));';
// ---- số học: rg(a,b) các số từ a đến b, gcd, lcm, dv ước, isP nguyên tố, dig chữ số, sum tổng, eqs hai tập bằng nhau ----
// sym(P) số trục đối xứng, cen(P) có tâm đối xứng hay không của đa giác P (danh sách đỉnh, không có đỉnh thừa)
const NUM = { sym: 'sym=P=>{const n=P.length,D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let c=0;for(let k=0;k<n;k++){let g=true;for(let i=0;i<n&&g;i++)for(let j=i+1;j<n;j++)if(Math.abs(D(P[i],P[j])-D(P[(k-i+n)%n],P[(k-j+n)%n]))>1e-3){g=false;break}if(g)c++}return c}', cen: 'cen=P=>{const n=P.length,h=n/2;return n%2===0&&P.every((q,i)=>Math.abs(q[0]+P[(i+h)%n][0]-P[0][0]-P[h][0])<1e-3&&Math.abs(q[1]+P[(i+h)%n][1]-P[0][1]-P[h][1])<1e-3)}', rg: 'rg=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i)', gcd: 'gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a)', lcm: 'lcm=(a,b)=>{let x=a,y=b;while(y)[x,y]=[y,x%y];return a*b/x}', dv: 'dv=n=>Array.from({length:n},(_,i)=>i+1).filter(k=>n%k===0)', isP: 'isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true}', dig: 'dig=n=>[...String(n)].map(Number)', sum: 'sum=a=>a.reduce((x,y)=>x+y,0)', eqs: 'eqs=(a,b)=>JSON.stringify([...new Set(a)].sort())===JSON.stringify([...new Set(b)].sort())' };
const mkV = (v0, pts) => { const u = Object.keys(NUM).filter((k) => new RegExp(`\\b${k}\\b`).test(v0)), r = mkV0(v0, pts); return u.length ? `(()=>{const ${u.map((k) => NUM[k]).join(',')};return ${r}})()` : r; };
const mkV0 = (v0, pts) => {
  const v = /\b(same2?|ok)\(/.test(v0) ? `(()=>{${ALG}return ${v0}})()` : v0;
  if (!/\b(d|col|btw|ray|opp|mid|par|ang|ins|trip|lines)\(/.test(v)) return v;
  const used = Object.entries(pts || {}).filter(([k]) => new RegExp(`(?<![\\w])${k}(?![\\w])`).test(v));
  return `(()=>{${GEO}const ${used.map(([k, c]) => `${k}=[${c[0]},${c[1]}]`).join(',')};return ${v}})()`;
};
const run = (e) => vm.runInNewContext(e, { Math, Number, Array, Set });
const num = (s) => {
  const t = s.replace(/[$]/g, '').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').trim();
  let m = t.match(/^(-?)(\d*)\[(-?\d+)\|(-?\d+)\](?:\s*%|\s.*)?$/);
  if (m) return (m[1] ? -1 : 1) * (Number(m[2] || 0) + Number(m[3]) / Number(m[4]));
  m = t.match(/^(-?\d+(?:,\d+)?)(?:°.*|\\?%(?:\s.*)?|\s.*)?$/);
  return m ? Number(m[1].replace(',', '.')) : null;
};
// D = số liệu lấy thẳng từ hình (biểu đồ, bảng) để đáp án luôn khớp hình; S tổng, R làm tròn, C đếm.
const cell = (c) => (/^[−-]?\d+(,\d+)?$/.test(c) ? Number(c.replace('−', '-').replace(',', '.')) : c);
const figD = (f) => (!f ? null : f.bd ? f.bd.map((r) => r.map(cell)) : f.cot || f.cay ? f.cot || f.cay : f.bar ? f.bar.v : f.pic ? f.pic.r.map((z) => z[1]) : f.tly ? f.tly.r.map((z) => z[1]) : f.spin ? f.spin.s : f.tab ? f.tab.map((r) => r.slice(1).map(cell)) : f.nl ? (f.nl.p ? f.nl.p : f.nl.mv) : f.ven ? f.ven : f.ven2 ? f.ven2 : f.box ? f.box.flatMap(([c, n]) => (n === 'the' ? [cell(c)] : Array(n).fill(c))) : f.thm ? f.thm.v : f.cl || f.dice || f.grid || f.tape || (f.lt ? f.lt.map((z) => z[0]) : f.pl ? f.pl.map((z) => z[0]) : null));
const wrapD = (v, f) => (!(f && f.p) && /\bD\b|\b[SRC]\(/.test(v) ? `(()=>{const D=${JSON.stringify(figD(f))},S=a=>a.reduce((x,y)=>x+y,0),R=(x,n)=>{const p=10**n;return Math.sign(x)*Math.round(Math.abs(x)*p+1e-7)/p},C=(a,f)=>a.filter(f).length;return ${v}})()` : v);

// Các điểm đặc biệt của tam giác: k.G('e') → [x, y, 'e!'] (nhãn, không chấm); thêm dấu . để chấm điểm; k.G() → điểm phụ.
const K = (A, B, C) => {
  const ad = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], D = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
  const foot = (q, u, v) => ad(u, v, ((q[0] - u[0]) * (v[0] - u[0]) + (q[1] - u[1]) * (v[1] - u[1])) / D(u, v) ** 2);
  const a = D(B, C), b = D(C, A), c = D(A, B), P = a + b + c;
  const I = [0, 1].map((i) => (a * A[i] + b * B[i] + c * C[i]) / P), G = [0, 1].map((i) => (A[i] + B[i] + C[i]) / 3);
  const w = [a * a * (b * b + c * c - a * a), b * b * (c * c + a * a - b * b), c * c * (a * a + b * b - c * c)], W = w[0] + w[1] + w[2];
  const O = [0, 1].map((i) => (w[0] * A[i] + w[1] * B[i] + w[2] * C[i]) / W), H = [0, 1].map((i) => 3 * G[i] - 2 * O[i]);
  const pts = { A, B, C, I, G, O, H, Ma: ad(B, C, 0.5), Mb: ad(C, A, 0.5), Mc: ad(A, B, 0.5), Ha: foot(A, B, C), Hb: foot(B, C, A), Hc: foot(C, A, B), Da: ad(B, C, c / (b + c)), Db: ad(C, A, a / (a + c)), Dc: ad(A, B, b / (a + b)), Ia: foot(I, B, C), Ib: foot(I, C, A), Ic: foot(I, A, B) };
  const r = {};
  for (const [n, q] of Object.entries(pts)) r[n] = (d) => (d ? [...q, d.endsWith('.') ? d.slice(0, -1) : d + '!'] : [...q]);
  r.on = (u, v, t, d) => { const q = ad(pts[u], pts[v], t); return d ? [...q, d.endsWith('.') ? d.slice(0, -1) : d + '!'] : q; };
  r.foot = (q, u, v, d) => { const z = foot(q, u, v); return d ? [...z, d + '!'] : z; };
  return r;
};

// NP(n, r, góc đầu, x, y): đỉnh đa giác đều; NG(..., tên): như trên, trả về điểm có nhãn hướng ra ngoài; RC(x,y,w,h): hình chữ nhật; GR(a,b,x,y): các nét lưới a × b
const NP = (n, r, st = 90, x = 0, y = 0) => Array.from({ length: n }, (_, i) => { const t = ((st - (i * 360) / n) * Math.PI) / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
const NG = (names, r, st = 90, x = 0, y = 0, dot = '!') => Object.fromEntries(NP(names.length, r, st, x, y).map((q, i) => [names[i], [...q, ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'][((Math.round((st - (i * 360) / names.length) / 45) % 8) + 8) % 8] + dot]]));
const RC = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const GR = (a, b, x = 0, y = 0) => [...Array.from({ length: a + 1 }, (_, i) => [x + i, y, x + i, y + b]), ...Array.from({ length: b + 1 }, (_, i) => [x, y + i, x + a, y + i])];

// ST(n,R,r): ngôi sao n cánh; AR(x,y,dài,rộng thân,đầu): mũi tên sang phải; MV(P,x,y,k): dời hình; BENT: mũi tên gấp khúc
const ST = (n, R, r, x = 0, y = 0, st = 90) => Array.from({ length: 2 * n }, (_, i) => { const t = ((st - (i * 180) / n) * Math.PI) / 180, q = i % 2 ? r : R; return [x + q * Math.cos(t), y + q * Math.sin(t)]; });
const AR = (x, y, k = 1) => [[0, 0.7], [1.6, 0.7], [1.6, 0], [3, 1.2], [1.6, 2.4], [1.6, 1.7], [0, 1.7]].map(([a, b]) => [x + a * k, y + b * k]);
const BENT = (x, y, k = 1) => [[0, 0], [0.6, 0], [0.6, 1.3], [1.4, 1.3], [1.4, 0.9], [2.1, 1.6], [1.4, 2.3], [1.4, 1.9], [0, 1.9]].map(([a, b]) => [x + a * k, y + b * k]);
const PL = (x, y, k = 1) => [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]].map(([a, b]) => [x + a * k, y + b * k]);

// FAN(n,x,y,k,màu[]): chong chóng n cánh (n đa giác)
const FAN = (n, x = 0, y = 0, k = 1, c = ['#90c2f2']) => Array.from({ length: n }, (_, i) => { const t = -(i * 2 * Math.PI) / n; return [[[0, 0], [-0.08, 1.05], [0.42, 0.95]].map(([a, b]) => [x + k * (a * Math.cos(t) - b * Math.sin(t)), y + k * (a * Math.sin(t) + b * Math.cos(t))]), c[i % c.length]]; });
const HB = (x, y, k = 1) => [[0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [3, 0], [3, 3], [2, 3], [2, 2], [1, 2], [1, 3], [0, 3]].map(([a, b]) => [x + a * k, y + b * k]);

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
    else if ((m = l.match(/^([QFPVEANM]) (.*)$/))) { q[m[1]] = q[m[1]] ? q[m[1]] + '\n' + m[2] : m[2]; }
    else if ((m = l.match(/^([*+-]) (.*)$/))) { q.o.push([m[1], m[2]]); }
    else die(`${file}: dòng lạ: ${l}`);
  }
  return doc;
}

function build(doc, ex, n) {
  let k = 0;
  return ex.qs.map((q, i) => {
    const at = `${doc.file} ${ex.lv} câu ${i + 1}`;
    if (!doc.tags[q.tag]) die(`${at}: thiếu nhãn ${q.tag}`);
    const kind = q.A != null ? 'short' : q.o.some(([c]) => c === '*') ? 'mcq' : 'tf';
    const fig = q.F ? vm.runInNewContext(`(${q.F})`, { FAN, HB, ST, AR, BENT, PL, K, NP, NG, RC, GR, Math }) : null;
    const pts = q.P ? vm.runInNewContext(`(${q.P})`) : fig?.p;
    const r = { kind, muc: q.muc, dang: doc.tags[q.tag][0], kien_thuc: doc.tags[q.tag][1], nang_luc: q.nl, thuc_te: q.tt, bam_may: q.bm, ...(q.N && { ly_do_khong_hinh: q.N }), ...(q.M && { ly_do_khong_bam_may: q.M }), prompt: tx(q.Q) };
    if (fig) {
      const name = `${ex.lv}-cau-${String(i + 1).padStart(2, '0')}.svg`;
      fs.writeFileSync(path.join(OUT, 'hinh', doc.hinh, name), draw(fig));
      r.image = `hinh/${doc.hinh}/${name}`;
    }
    let v;
    if (q.V) q.V = wrapD(q.V, fig);
    if (q.V) try { v = run(mkV(q.V, pts)); } catch (e) { die(`${at}: verify ${e.message}`); }
    if (kind === 'mcq') {
      const pos = 'ABCD'.indexOf(ex.seq[k++]);
      const raw = q.o.map((o) => o[1]);
      if (raw.length !== 4 || q.o[0][0] !== '*') { die(`${at}: cần 4 phương án`); return r; }
      const idx = [1, 2, 3]; idx.splice(pos, 0, 0);
      r.options = idx.map((j) => tx(raw[j])); r.answer = pos; r.points = 0.5;
      const let1 = (j) => 'ABCD'[idx.indexOf(Number(j))];
      const allNum = raw.every((s) => /^-?\d+(,\d+)?$/.test(s.replace(/\$/g, '').replace(/(\d) (?=\d{3}(?!\d))/g, '$1')));
      if (q.V) {
        if (Array.isArray(v)) { if (v.length !== 4 || v[0] !== true || v.slice(1).some((b) => b !== false)) die(`${at}: kiểm phương án = ${JSON.stringify(v)}`); if (allNum) r.verify = `[${raw.map(num).join(',')}][(${mkV(q.V, pts)}).indexOf(true)]`; }
        else {
          const vals = raw.map(num);
          if (vals[0] === null || Math.abs(vals[0] - v) > 1e-9) die(`${at}: verify ${v} ≠ ${raw[0]}`);
          if (vals.slice(1).some((x) => x !== null && Math.abs(x - v) < 1e-9)) die(`${at}: nhiễu trùng đáp án`);
          if (allNum) r.verify = mkV(q.V, pts);
        }
      } else if (allNum) die(`${at}: thiếu V`);
      r.explanation = tx(q.E).replace(/@([1234])/g, (_, j) => let1(j - 1)) + ` Chọn ${ex.seq[k - 1]}.`;
    } else if (kind === 'tf') {
      if (q.o.length !== 4) die(`${at}: cần 4 ý`);
      r.options = q.o.map(([, s]) => tx(s.split('||')[0].trim()));
      r.answer = q.o.map(([c]) => c === '+'); r.points = 2;
      if (!q.V) die(`${at}: thiếu V`); else { r.verify = mkV(q.V, pts); if (JSON.stringify(v) !== JSON.stringify(r.answer)) die(`${at}: verify ${JSON.stringify(v)}`); }
      r.explanation = (q.E ? tx(q.E) + '\n' : '') + q.o.map(([c, s], j) => { const e = s.split('||')[1]; if (!e) die(`${at}: ý ${j} thiếu lời giải`); return `${'abcd'[j]}) ${c === '+' ? 'Đúng' : 'Sai'}. ${tx((e || '').trim())}`; }).join('\n');
    } else {
      r.answer = q.A.includes(',') ? [q.A, q.A.replace(',', '.')] : [q.A]; r.points = 0.5;
      if (!q.V) die(`${at}: thiếu V`); else { r.verify = mkV(q.V, pts); if (Math.abs(v - Number(q.A.replace(',', '.'))) > 1e-9) die(`${at}: verify ${v} ≠ ${q.A}`); }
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
