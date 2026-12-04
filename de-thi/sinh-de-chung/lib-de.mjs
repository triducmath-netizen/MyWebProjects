// Công cụ dùng chung để sinh đề (cấu trúc thi TN THPT 12–4–6, 90 phút).
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

export const R = String.raw;
const LETTER = 'ABCD';

// ---- đoạn mã dùng trong verify (tính lại đáp án độc lập) ----
// Mẫu số liệu ghép nhóm: đầu mút u (k+1 số), tần số n (k số).
export const STAT = '((u,n)=>{const N=n.reduce((a,b)=>a+b,0),c=u.slice(0,-1).map((x,i)=>(x+u[i+1])/2),m=c.reduce((s,x,i)=>s+x*n[i],0)/N,v=c.reduce((s,x,i)=>s+n[i]*x*x,0)/N-m*m;return {N,m,v,s:Math.sqrt(v)}})';
export const QUART = '((u,n,p)=>{const N=n.reduce((a,b)=>a+b,0);let C=0;for(let i=0;i<n.length;i++){if(C+n[i]>=p*N)return u[i]+(p*N-C)/n[i]*(u[i+1]-u[i]);C+=n[i]}})';
export const MODE = '((u,n)=>{let j=0;n.forEach((x,i)=>{if(x>n[j])j=i});const a=n[j]-(n[j-1]||0),b=n[j]-(n[j+1]||0);return u[j]+a/(a+b)*(u[j+1]-u[j])})';
// Mẫu số liệu không ghép nhóm (SGK Toán 10 KNTT): trung bình, trung vị, tứ phân vị, phương sai.
export const RAW = '(a=>{const x=[...a].sort((p,q)=>p-q),n=x.length,med=y=>{const k=y.length;return k%2?y[(k-1)/2]:(y[k/2-1]+y[k/2])/2},m=x.reduce((s,t)=>s+t,0)/n,lo=x.slice(0,Math.floor(n/2)),hi=x.slice(Math.ceil(n/2));const v=x.reduce((s,t)=>s+(t-m)**2,0)/n;return {m,me:med(x),q1:med(lo),q3:med(hi),v,s:Math.sqrt(v)}})';
export const SIGNCH = (f, a, b) => `(()=>{const f=${f};let c=0;const h=1e-3;for(let x=${a}+0.00037;x<${b};x+=h){if(f(x)*f(x+h)<0)c++}return c})()`;
export const GMAX = (f, a, b, k) => `(()=>{const f=${f};let m=-Infinity;for(let i=Math.round(${a}*${k});i<=Math.round(${b}*${k});i++){m=Math.max(m,f(i/${k}))}return m})()`;
export const GMIN = (f, a, b, k) => `(()=>{const f=${f};let m=Infinity;for(let i=Math.round(${a}*${k});i<=Math.round(${b}*${k});i++){m=Math.min(m,f(i/${k}))}return m})()`;
export const r1 = (e) => `Math.round((${e})*10)/10`;
export const r2 = (e) => `Math.round((${e})*100)/100`;
// Vectơ (2 hoặc 3 chiều): hiệu, tổng, nhân số, tích vô hướng, độ dài, so sánh, cùng phương, tích có hướng.
export const V = 'const sub=(p,q)=>p.map((x,i)=>x-q[i]),add=(p,q)=>p.map((x,i)=>x+q[i]),mul=(k,p)=>p.map(x=>k*x),dot=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0),len=p=>Math.sqrt(dot(p,p)),eq=(p,q)=>p.every((x,i)=>Math.abs(x-q[i])<1e-9),cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],par=(p,q)=>len(cr(p,q))<1e-9,near=(a,b)=>Math.abs(a-b)<1e-9,deg=t=>t*Math.PI/180;';
// Quan hệ song song bằng tọa độ: đường thẳng (P,u) song song mặt phẳng (A,B,C) khi u ⊥ pháp tuyến và P không thuộc mặt phẳng.
export const PAR3 = V + 'const nrm=(A,B,C)=>cr(sub(B,A),sub(C,A)),lineParPlane=(P,u,A,B,C)=>{const n=nrm(A,B,C);return near(dot(u,n),0)&&!near(dot(sub(P,A),n),0)},planePar=(A,B,C,D,E,F)=>{const n=nrm(A,B,C),m=nrm(D,E,F);return par(n,m)&&!near(dot(sub(D,A),n),0)};';

// Bảng số liệu bằng KaTeX.
export function table(head, cols, rows) {
  const spec = '|c|' + cols.map(() => 'c').join('|') + '|';
  const body = rows.map(([lab, vals]) => R`\text{${lab}} & ${vals.join(' & ')} \\\hline`).join(' ');
  return R`$$\begin{array}{${spec}}\hline \text{${head}} & ${cols.join(' & ')} \\\hline ${body}\end{array}$$`;
}
export const dec = (x) => String(x).replace('.', '{,}');
export const grp = (u) => u.slice(0, -1).map((x, i) => `[${dec(x)};${dec(u[i + 1])})`);

// ---- dựng câu hỏi ----
export function mc(prompt, correct, distractors, pos, explanation, extra = {}) {
  const options = [...distractors];
  options.splice(pos, 0, correct);
  return { kind: 'mcq', prompt, options, answer: pos, points: 0.25, explanation: `${explanation} Chọn ${LETTER[pos]}.`, ...extra };
}
export const tf = (prompt, options, answer, explanation, extra = {}) => ({ kind: 'tf', prompt, options, answer, points: 1, explanation, ...extra });
export const sa = (prompt, answer, explanation, extra = {}) => ({ kind: 'short', prompt, answer, points: 0.5, explanation, ...extra });

// Ghi 3 file đề (mỗi mức một đề) + hình.
export function writeExams({ outDir, grade, topic, slugBase, figDir, figs, levels, desc }) {
  mkdirSync(resolve(outDir, figDir), { recursive: true });
  for (const [k, svg] of Object.entries(figs)) writeFileSync(resolve(outDir, figDir, `${k}.svg`), svg);
  const num = { tb: 1, kha: 2, gioi: 3 };
  for (const [lv, qs] of Object.entries(levels)) {
    const counts = [0, 1, 2, 3].map((p) => qs.filter((q) => q.kind === 'mcq' && q.answer === p).length);
    const doc = { grade, topic, exams: [{ slug: `toan${grade}-${slugBase}-${lv}-01`, title: `${topic} — Đề ${num[lv]}`, level: lv, sort_order: 1, time_limit_min: 90, description: desc[lv], questions: qs }] };
    writeFileSync(resolve(outDir, `${slugBase}-${lv}.json`), JSON.stringify(doc, null, 2) + '\n');
    console.log(`toán ${grade} ${lv}: ${qs.length} câu; đáp án TN A/B/C/D = ${counts.join('/')}`);
  }
}
