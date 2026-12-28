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
const inMath = (s) => s.replace(/(\d)°/g, '$1^\\circ').replace(/(\d),(\d)/g, '$1{,}$2').replace(/·/g, '\\cdot ').replace(/∈/g, '\\in ').replace(/∉/g, '\\notin ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ').replace(/∞/g, '\\infty ').replace(/ℝ/g, '\\mathbb{R}').replace(/→/g, '\\to ');
const TOK = /(?<![\p{L}\p{N}\\])(?:[A-Z]{1,3}|Oxyz|Oxy|Oxz|Oyz|Ox|Oy|Oz|[A-Z]_\d)(?![\p{L}\p{N}])|\d+(?:,\d+)?°/gu;
export const tx = (s) => s.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((t) => (t.startsWith('$$') && /^\$\$[^$]+\$\$$/.test(t) ? t : /^\$[^$]+\$$/.test(t) ? '$' + inMath(t.slice(1, -1)) + '$' : t.replace(TOK, (m) => '$' + inMath(m) + '$'))).join('');

// ---- hàm trợ giúp cho biểu thức V (được chép vào verify khi dùng tới) ----
const HELP = {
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
  // số nghiệm trên đoạn [a;b] (đổi dấu hoặc chạm 0) của hàm f
  zs: 'zs=(f,a,b,n=20011)=>{const r=[],h=(b-a)/n,A=x=>Math.abs(f(x));for(let i=0;i<=n;i++){const x=a+i*h;let l=Math.max(a,x-h),u=Math.min(b,x+h);if(A(x)>A(l)+1e-15||A(x)>A(u)+1e-15)continue;for(let k=0;k<100;k++){const p=l+(u-l)/3,q=u-(u-l)/3;A(p)<A(q)?u=q:l=p}const z=(l+u)/2;if(A(z)<1e-6&&!r.some(t=>Math.abs(t-z)<h))r.push(z)}return r}',
  kg: "kg=(h,x={},r=2)=>{const T={bh:[{A:[0,0,0],B:[6,0,0],C:[8,5,0],D:[2,5,0],S:[3,2,7]},'SA SB SC SD AB BC CD DA'],ht:[{A:[0,0,0],B:[6,0,0],C:[1+6/r,5,0],D:[1,5,0],S:[3,2,7]},'SA SB SC SD AB BC CD DA'],tg:[{A:[0,0,0],B:[6,0,0],C:[7,4,0],D:[1,6,0],S:[3,2,7]},'SA SB SC SD AB BC CD DA'],tu:[{A:[1,2,7],B:[0,0,0],C:[5,1,0],D:[2,6,0]},'AB AC AD BC CD DB'],sabc:[{S:[1,2,7],A:[0,0,0],B:[5,1,0],C:[2,6,0]},'SA SB SC AB BC CA'],lt:[{A:[0,0,0],B:[5,1,0],C:[2,6,0],\"A'\":[1,1,7],\"B'\":[6,2,7],\"C'\":[3,7,7]},\"AB BC CA A'B' B'C' C'A' AA' BB' CC'\"],hop:[{A:[0,0,0],B:[6,0,0],C:[8,5,0],D:[2,5,0],\"A'\":[1,1,7],\"B'\":[7,1,7],\"C'\":[9,6,7],\"D'\":[3,6,7]},\"AB BC CD DA A'B' B'C' C'D' D'A' AA' BB' CC' DD'\"]},[P0,E]=typeof h==='string'?T[h]:h,P={...P0},t=s=>s.match(/[A-Z]['\\d]*/g).map(k=>P[k]),s=(a,b)=>b.map((v,i)=>v-a[i]),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=a=>Math.sqrt(d(a,a)),z=v=>Math.abs(v)<1e-7,at=(a,u,k)=>a.map((v,i)=>v+k*u[i]),N=q=>c(s(q[0],q[1]),s(q[0],q[2])),lp=(l,q)=>{const m=N(q),u=s(l[0],l[1]);return at(l[0],u,d(m,s(l[0],q[0]))/d(m,u))},ll=(l,m)=>{const u=s(l[0],l[1]),v=s(m[0],m[1]),w=c(u,v);return at(l[0],u,d(c(s(l[0],m[0]),v),w)/d(w,w))};for(const[k,v]of Object.entries(x)){if(typeof v[0]==='number')P[k]=v;else if(v.length===1){const q=t(v[0]);P[k]=[0,1,2].map(i=>q.reduce((a,b)=>a+b[i],0)/q.length)}else if(v.length===3)P[k]=at(P[v[0]],s(P[v[0]],P[v[1]]),v[2]);else{const a=t(v[0]),b=t(v[1]);P[k]=b.length===2?ll(a,b):lp(a,b)}}const vt=(a,b)=>{const[A,B]=t(a),[C,D]=t(b),u=s(A,B),v=s(C,D);if(n(c(u,v))<1e-7)return n(c(u,s(A,C)))<1e-7?'trùng':'ss';return z(d(c(u,v),s(A,C)))?'cắt':'chéo'},vm=(a,b)=>{const[A,B]=t(a),q=t(b),m=N(q),o=z(d(m,s(q[0],A)));return z(d(m,s(A,B)))?(o?'trong':'ss'):'cắt'},mm=(a,b)=>{const p=t(a),q=t(b),m=N(p);return n(c(m,N(q)))<1e-7?(z(d(m,s(p[0],q[0])))?'trùng':'ss'):'cắt'},gt=(a,b,l)=>vm(l,a)==='trong'&&vm(l,b)==='trong',dp=a=>{const q=t(a);let i=2;while(i<q.length&&n(c(s(q[0],q[1]),s(q[0],q[i])))<1e-7)i++;return i>=q.length||q.every(v=>z(d(c(s(q[0],q[1]),s(q[0],q[i])),s(q[0],v))))},th=a=>{const q=t(a);return q.every(v=>n(c(s(q[0],q[1]),s(q[0],v)))<1e-7)},D=a=>{const[A,B]=t(a);return n(s(A,B))},td=a=>{const q=t(a),m=N(q),f=v=>d(m,s(q[0],v)),R=[];for(const e of E.split(' ')){const[A,B]=t(e),u=f(A),v=f(B);let w=[];if(z(u))w.push(A);if(z(v))w.push(B);if(!z(u)&&!z(v)&&u*v<0)w=[at(A,s(A,B),u/(u-v))];for(const y of w)if(!R.some(r=>n(s(r,y))<1e-6))R.push(y)}const G=[0,1,2].map(i=>R.reduce((a,b)=>a+b[i],0)/R.length),e1=s(G,R[0]),e2=c(m,e1),an=y=>Math.atan2(d(s(G,y),e2)/n(e2),d(s(G,y),e1)/n(e1));R.sort((a,b)=>an(a)-an(b));const K=R.map((y,i)=>s(y,R[(i+1)%R.length]));return{n:R.length,cv:K.reduce((a,b)=>a+n(b),0),dt:n(R.reduce((a,y,i)=>at(a,c(s(G,y),s(G,R[(i+1)%R.length])),1),[0,0,0]))/2}};return{P,vt,vm,mm,gt,dp,th,d:D,td}}", // hình không gian theo tên điểm: vt, vm, mm, gt, dp, th, d, td
  eq: 'eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)',
  // ---- hình không gian: điểm là mảng [x,y,z]; góc trả về độ ----
  gdd: 'gdd=(A,B,C,D)=>{const u=A.map((x,i)=>B[i]-x),v=C.map((x,i)=>D[i]-x),d=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);return Math.round(1e4*Math.acos(Math.min(1,Math.abs(d(u,v))/Math.sqrt(d(u,u)*d(v,v))))*180/Math.PI)/1e4}',
  gdm: 'gdm=(A,B,P,Q,R)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=s(A,B),n=c(s(P,Q),s(P,R));return Math.round(1e4*Math.asin(Math.min(1,Math.abs(d(u,n))/Math.sqrt(d(u,u)*d(n,n))))*180/Math.PI)/1e4}',
  gmm: 'gmm=(P,Q,R,X,Y,Z)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],u=c(s(X,Y),s(X,Z)),n=c(s(P,Q),s(P,R));return Math.round(1e4*Math.acos(Math.min(1,Math.abs(d(u,n))/Math.sqrt(d(u,u)*d(n,n))))*180/Math.PI)/1e4}',
  nd: 'nd=(M,A,B,N)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),e=s(A,B),q=X=>{const w=s(A,X),k=d(w,e)/d(e,e);return w.map((x,i)=>x-k*e[i])},u=q(M),v=q(N);return Math.round(1e4*Math.acos(Math.max(-1,Math.min(1,d(u,v)/Math.sqrt(d(u,u)*d(v,v)))))*180/Math.PI)/1e4}',
  kdm: 'kdm=(M,P,Q,R)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=c(s(P,Q),s(P,R));return Math.abs(d(s(P,M),n))/Math.sqrt(d(n,n))}',
  kdd: 'kdd=(A,B,C,D)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),d=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=c(s(A,B),s(C,D));return Math.abs(d(s(A,C),n))/Math.sqrt(d(n,n))}',
  kdt: 'kdt=(M,A,B)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];return Math.hypot(...c(s(A,M),s(A,B)))/Math.hypot(...s(A,B))}',
  kcd: 'kcd=(A,B)=>Math.hypot(...A.map((x,i)=>B[i]-x))',
  vtd: 'vtd=(A,B,C,D)=>{const s=(X,Y)=>X.map((x,i)=>Y[i]-x),c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=c(s(A,B),s(A,C));return Math.abs(s(A,D).reduce((t,x,i)=>t+x*n[i],0))/6}',
  td: 'td=(A,B,t=0.5)=>A.map((x,i)=>x+t*(B[i]-x))',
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
const num = (s) => { const m = s.replace(/[$]/g, '').match(/^(-?\d+(?:,\d+)?)(?:°|\^\\circ|\s.*)?$/); return m ? Number(m[1].replace(',', '.')) : null; };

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
      const fig = vm.runInNewContext(`(${q.F})`, { Math });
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
