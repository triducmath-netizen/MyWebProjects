// Sinh 3 đề (mức độ 1, 2, 3) cho mỗi bài từ các file nguồn *.txt cùng thư mục.
// Chép cả thư mục này vào de-thi/toan-<lớp>/sinh-de/chuong-<n>/ rồi chạy tại đó; lớp lấy từ tên thư mục toan-<lớp>.
//   node sinh.mjs             → ghi JSON + SVG của mọi bài vào de-thi/toan-<lớp>
//   node sinh.mjs --xem 33    → chỉ sinh và in gọn đề của bài có "33" trong tên file để soát
import * as BD from './bieu-do.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { draw } from './hinh.mjs';
import { macro, RT, same as dsSame } from './dai-so.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../..');
const GRADE = Number(/^toan-(\d+)$/.exec(path.basename(OUT))?.[1]);
if (!(GRADE >= 6 && GRADE <= 12)) { console.error('LỖI chép bộ sinh vào de-thi/toan-<lớp>/sinh-de/chuong-<n>/ rồi mới chạy'); process.exit(2); }
const LV = { tb: ['1', 'mức độ 1 (cơ bản)'], kha: ['2', 'mức độ 2 (vận dụng)'], gioi: ['3', 'mức độ 3 (nâng cao)'] };
const die = (s) => { console.error('LỖI ' + s); process.exitCode = 1; };

// ---- chữ: tự bọc $...$ cho tên điểm, tia, góc, số đo độ ----
const FR = /\[([^\[\]|]*)\|([^\[\]|]*)\]/g; // [a|b] là phân số
const inMath = (s0) => { let s = s0; while (FR.test(s)) s = s.replace(FR, '\\dfrac{$1}{$2}'); FR.lastIndex = 0; return s.replace(/<(\w+)>/g, '\\widehat{$1}').replace(/(\d)°/g, '$1^\\circ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/\/\//g, '\\mathbin{/\\!/}').replace(/·/g, '\\cdot ').replace(/∈/g, '\\in ').replace(/∉/g, '\\notin ').replace(/Δ/g, '\\triangle ').replace(/~/g, '\\backsim '); };
const TOK = /<\w+>|(?<![\p{L}\p{N}])(?:[A-Z]{1,4}|O[xymntabc]|A[t]|[ABCM][xym]|xy)(?![\p{L}\p{N}])|\d+(?:,\d+)?°/gu;
export const tx = (s) => s.split(/(\$[^$]+\$)/).map((t) => (t.startsWith('$') ? '$' + inMath(t.slice(1, -1)) + '$' : t.replace(TOK, (m) => '$' + inMath(m) + '$'))).join('');

// ---- hình học để tính lại đáp án từ tọa độ trong hình ----
const GEO = 'const e0=1e-6,cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),dt=(o,a,b)=>(a[0]-o[0])*(b[0]-o[0])+(a[1]-o[1])*(b[1]-o[1]),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),col=(a,b,c)=>Math.abs(cr(a,b,c))<e0,btw=(m,a,b)=>col(a,m,b)&&dt(m,a,b)<-e0,ray=(p,o,a)=>col(o,a,p)&&dt(o,a,p)>=-e0,opp=(o,a,b)=>btw(o,a,b),mid=(m,a,b)=>btw(m,a,b)&&Math.abs(d(m,a)-d(m,b))<e0,par=(a,b,c,e)=>!col(a,b,c)&&Math.abs((b[0]-a[0])*(e[1]-c[1])-(b[1]-a[1])*(e[0]-c[0]))<e0,ang=(x,o,y)=>Math.round(1e6*Math.abs(Math.atan2(cr(o,x,y),dt(o,x,y)))*180/Math.PI)/1e6,ins=(p,x,o,y)=>{const s=Math.sign(cr(o,x,y));return s*cr(o,x,p)>e0&&s*cr(o,p,y)>e0},trip=L=>{let n=0;L.forEach((a,i)=>L.forEach((b,j)=>L.forEach((c,k)=>{if(i<j&&j<k&&col(a,b,c))n++})));return n},lines=L=>{const r=[];L.forEach((a,i)=>L.forEach((b,j)=>{if(i<j&&!r.some(([p,q])=>col(p,q,a)&&col(p,q,b)))r.push([a,b])}));return r.length};';
// ---- đại số: so sánh hai biểu thức tại nhiều giá trị của biến ----
const ALG = 'const ok=(a,b)=>Math.abs(a-b)<1e-7*(1+Math.abs(a)),same=(f,g)=>[1.37,-2.41,3.73,0.59,5.3,-0.77].every(x=>ok(f(x),g(x))),same2=(f,g)=>[[1.37,0.53],[-2.41,3.1],[3.73,-1.9],[0.59,2.2],[2.6,4.15]].every(([x,y])=>ok(f(x,y),g(x,y)));';
const mkV = (v00, pts) => {
  let v0 = macro(v00); if (/\b(EQ|AT)\(/.test(v0)) v0 = `(()=>{${RT}return ${v0}})()`;
  const v = /\b(same2?|ok)\(/.test(v0) ? `(()=>{${ALG}return ${v0}})()` : v0;
  if (!/\b(d|col|btw|ray|opp|mid|par|ang|ins|trip|lines)\(/.test(v)) return v;
  const used = Object.entries(pts || {}).filter(([k]) => new RegExp(`(?<![\\w])${k}(?![\\w])`).test(v));
  return `(()=>{${GEO}const ${used.map(([k, c]) => `${k}=[${c[0]},${c[1]}]`).join(',')};return ${v}})()`;
};
const run = (e) => vm.runInNewContext(e, { Math, Number, Array, Set });
const num = (s) => { const m = s.replace(/[$]/g, '').match(/^(-?\d+(?:,\d+)?)(?:°|\s.*)?$/); return m ? Number(m[1].replace(',', '.')) : null; };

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

// hộp chữ nhật vẽ phối cảnh: góc trái dưới mặt trước (x,y), rộng w, cao h, sâu (dx,dy); nhãn rộng, cao, sâu
let nid = 0;
const H3 = (x, y, w, h, dx, dy, lw = '', lh = '', ld = '') => {
  const i = 'h' + nid++ + '_', q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + dx, y + h + dy]];
  const p = Object.fromEntries(q.map((c, j) => [i + j, c])), e = (a, b) => i + a + ' ' + i + b, tx = [];
  if (lw) tx.push([x + w / 2, y - 0.32, lw]); if (lh) tx.push([x - 0.2 - lh.length * 0.11, y + h / 2, lh]); if (ld) tx.push([x + w + dx / 2 + 0.22 + ld.length * 0.11, y + dy / 2 - 0.12, ld]);
  return { p, sg: [e(0, 1), e(1, 2), e(2, 3), e(3, 0), e(1, 5), e(5, 6), e(6, 2), e(6, 7), e(7, 3)], ds: [e(0, 4), e(4, 5), e(4, 7)], tx };
};
// chữ nhật tô màu: R4(x,y,w,h,màu)
const R4 = (x, y, w, h, c = '#fff') => { const i = 'r' + nid++ + '_', p = { [i + 0]: [x, y], [i + 1]: [x + w, y], [i + 2]: [x + w, y + h], [i + 3]: [x, y + h] }; return { p, fl: [[[0, 1, 2, 3].map((k) => i + k).join(' '), c]], sg: [0, 1, 2, 3].map((k) => i + k + ' ' + i + ((k + 1) % 4)) }; };
const JN = (...L) => { const r = { p: {} }; for (const o of L) for (const [k, v] of Object.entries(o)) { if (k === 'p') Object.assign(r.p, v); else if (Array.isArray(v)) r[k] = [...(r[k] || []), ...v]; else r[k] = v; } return r; };

// ---- đa giác theo số liệu thật: PP({A:[x,y],...}) → .on(tên,u,v,t) .X(tên,a,b,c,d) giao điểm .H(tên,q,u,v) chân đường vuông góc .F('A nw,B ne,O n.', {sg,...})
const sv = (f) => (...a) => ({ svg: f(...a) }), BT = sv(BD.bang), COT = sv(BD.cot), DT = sv(BD.dt), QT = sv(BD.quat), TR = sv(BD.tranh), HAI = (a, b) => ({ svg: BD.hai(a.svg, b.svg) });
const PP = (P) => {
  const g = (u) => (typeof u === 'string' ? P[u] : u);
  const k = {
    on(n, u, v, t = 0.5) { const a = g(u), b = g(v); P[n] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return k; },
    X(n, a, b, c, d) { [a, b, c, d] = [a, b, c, d].map(g); const D = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]), t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / D; P[n] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return k; },
    H(n, q, u, v) { [q, u, v] = [q, u, v].map(g); const t = ((q[0] - u[0]) * (v[0] - u[0]) + (q[1] - u[1]) * (v[1] - u[1])) / ((v[0] - u[0]) ** 2 + (v[1] - u[1]) ** 2); P[n] = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; return k; },
    ray(n, o, a, deg, r = 1) { o = g(o); a = g(a); const t = Math.atan2(a[1] - o[1], a[0] - o[0]) + deg * Math.PI / 180; P[n] = [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t)]; return k; },
    bis(n, a, o, b, r = 1) { a = g(a); o = g(o); b = g(b); const u = (p) => { const L = Math.hypot(p[0] - o[0], p[1] - o[1]); return [(p[0] - o[0]) / L, (p[1] - o[1]) / L]; }, x = u(a), y = u(b), L = Math.hypot(x[0] + y[0], x[1] + y[1]); P[n] = [o[0] + r * (x[0] + y[0]) / L, o[1] + r * (x[1] + y[1]) / L]; return k; },
    pt(n, x, y) { P[n] = [x, y]; return k; },
    F(lab, o = {}) {
      const p = Object.fromEntries(Object.entries(P).map(([n, c]) => [n, [...c]])), r = { p };
      for (const l of lab.split(',').filter(Boolean)) { const [n, w] = l.trim().split(' '); if (!p[n]) die('PP: không có điểm ' + n); p[n] = [...P[n], w.endsWith('.') ? w.slice(0, -1) : w + '!']; }
      for (const [f, v] of Object.entries(o)) r[f] = typeof v === 'string' && f !== 'dt' && f !== 'tg' ? v.split(',').map((s) => s.trim()) : v;
      if (o.tg) { r.sg = [...o.tg.split(' ').flatMap((t) => [...t].map((c, i) => c + ' ' + t[(i + 1) % t.length])), ...(r.sg || [])]; delete r.tg; }
      return r;
    },
  };
  return k;
};
const rd = (x) => (x * Math.PI) / 180;
// tứ giác ABCD (A trái trên, B phải trên): góc A, B và AB, AD, BC
const Q4 = (a, b, AB, AD, BC) => PP({ A: [0, 0], B: [AB, 0], D: [AD * Math.cos(rd(a)), -AD * Math.sin(rd(a))], C: [AB - BC * Math.cos(rd(b)), -BC * Math.sin(rd(b))] });
// tứ giác theo ba góc A, B, D và AB, AD
const T4 = (a, b, e, AB, AD) => { const D = [AD * Math.cos(rd(a)), -AD * Math.sin(rd(a))], t2 = rd(180 - a - e); const k = PP({ A: [0, 0], B: [AB, 0], D }); k.X('C', 'D', [D[0] + Math.cos(t2), D[1] + Math.sin(t2)], 'B', [AB - Math.cos(rd(b)), -Math.sin(rd(b))]); return k; };
// hình thang AB//CD: đáy nhỏ, đáy lớn, chiều cao, lệch trái (mặc định cân)
const HT = (n, l, h, x = (l - n) / 2) => PP({ A: [x, h], B: [x + n, h], C: [l, 0], D: [0, 0] });
// hình bình hành theo AB, AD, góc D (độ)
const BH = (AB, AD, g) => { const x = AD * Math.cos(rd(g)), y = AD * Math.sin(rd(g)); return PP({ A: [x, y], B: [x + AB, y], C: [AB, 0], D: [0, 0] }); };
const CN = (w, h) => PP({ A: [0, h], B: [w, h], C: [w, 0], D: [0, 0] });
// hình thoi / cái diều: A trên, B phải, C dưới, D trái
const TH = (oa, ob, oc = oa) => PP({ A: [0, oa], B: [ob, 0], C: [0, -oc], D: [-ob, 0] });
// Tam giác ABC đáy BC = a nằm ngang, AB = c, AC = b, chân đường phân giác của góc A đặt tên n
const TG = (a, c, b, n) => { const x = (a * a + c * c - b * b) / (2 * a); return PP({ B: [0, 0], C: [a, 0], A: [x, Math.sqrt(c * c - x * x)] }).on(n, 'B', 'C', c / (b + c)); };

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
    const fig = q.F ? vm.runInNewContext(`(${q.F})`, { K, Math, H3, JN, R4, PP, Q4, T4, HT, BH, CN, TH, TG, BT, COT, DT, QT, TR, HAI, tan: (x) => Math.tan(rd(x)) }) : null;
    const pts = q.P ? vm.runInNewContext(`(${q.P})`) : fig?.p;
    const r = { kind, muc: q.muc, dang: doc.tags[q.tag][0], kien_thuc: doc.tags[q.tag][1], nang_luc: q.nl, thuc_te: q.tt, bam_may: q.bm, ...(q.N && { ly_do_khong_hinh: q.N }), ...(q.M && { ly_do_khong_bam_may: q.M }), prompt: tx(q.Q) };
    if (fig) {
      const name = `${ex.lv}-cau-${String(i + 1).padStart(2, '0')}.svg`;
      fs.writeFileSync(path.join(OUT, 'hinh', doc.hinh, name), draw(fig));
      r.image = `hinh/${doc.hinh}/${name}`;
    }
    let v;
    if (q.V?.startsWith('~')) { try { v = q.o.map(([, s]) => dsSame(q.V.slice(1), s)); } catch (e) { die(`${at}: ${e.message}`); } }
    else if (q.V) try { v = run(mkV(q.V, pts)); } catch (e) { die(`${at}: verify ${e.message}`); }
    if (kind === 'mcq') {
      const pos = 'ABCD'.indexOf(ex.seq[k++]);
      const raw = q.o.map((o) => o[1]);
      if (raw.length !== 4 || q.o[0][0] !== '*') { die(`${at}: cần 4 phương án`); return r; }
      const idx = [1, 2, 3]; idx.splice(pos, 0, 0);
      r.options = idx.map((j) => tx(raw[j])); r.answer = pos; r.points = 0.5;
      const let1 = (j) => 'ABCD'[idx.indexOf(Number(j))];
      const allNum = raw.every((s) => /^-?\d+(,\d+)?$/.test(s.replace(/\$/g, '')));
      if (q.V) {
        if (Array.isArray(v)) { if (v.length !== 4 || v[0] !== true || v.slice(1).some((b) => b !== false)) die(`${at}: kiểm phương án = ${JSON.stringify(v)}`); }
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
      if (!q.V) die(`${at}: thiếu V`); else { r.verify = mkV(q.V, pts); if (!(Math.abs(v - Number(q.A.replace(',', '.'))) <= 1e-9)) die(`${at}: verify ${v} ≠ ${q.A}`); }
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
