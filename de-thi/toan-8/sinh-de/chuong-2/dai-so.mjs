// Đọc biểu thức (viết như trong đề) → hàm JS và đa thức, để máy tự kiểm từng phương án.
const V = 'abcdhkmnpqtuvxyzARSVPQMN';
export function clean(s) {
  const m = s.match(/\$([^$]+)\$/); if (m) s = m[1];
  let p; do { p = s; s = s.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, '(($1)/($2))').replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } while (p !== s);
  return s.replace(/\\left|\\right|\\,|\s/g, '').replace(/\{,\}/g, '.').replace(/(\d),(\d)/g, '$1.$2').replace(/\\cdot|·|×/g, '*').replace(/[−–]/g, '-').replace(/:/g, '/').replace(/\[/g, '(').replace(/\]/g, ')').replace(/\\pi/g, 'π');
}
export function ast(src) {
  const s = clean(src); let i = 0;
  const bad = () => { throw new Error(`không đọc được "${src}" tại ${i}: ${s.slice(i)}`); };
  const E = () => { let l; if (s[i] === '-') { i++; l = ['-', 0, T()]; } else { if (s[i] === '+') i++; l = T(); } while (s[i] === '+' || s[i] === '-') { const o = s[i++]; l = [o, l, T()]; } return l; };
  const T = () => { let l = F(); for (;;) { const c = s[i]; if (c === '*' || c === '/') { i++; let r = s[i] === '-' ? (i++, ['-', 0, F()]) : F(); if (c === '/') while (s[i] && s[i] !== '*' && s[i] !== '/' && /[0-9(π]/.test(s[i]) === false && V.includes(s[i])) r = ['*', r, F()]; l = [c, l, r]; } else if (c && (/[0-9(π]/.test(c) || V.includes(c))) l = ['*', l, F()]; else return l; } };
  const F = () => { let b; const c = s[i]; if (c === '(') { i++; b = E(); if (s[i++] !== ')') bad(); } else if (/[0-9]/.test(c || '')) { const m = /^\d+(\.\d+)?/.exec(s.slice(i)); i += m[0].length; b = Number(m[0]); } else if (c === 'π') { i++; b = Math.PI; } else if (c && V.includes(c)) { i++; b = c; } else bad(); while (s[i] === '^') { i++; let e; if (s[i] === '{') { const j = s.indexOf('}', i); const t = s.slice(i + 1, j); i = j + 1; e = /^\d+$/.test(t) ? Number(t) : ast(t); } else if (/\d/.test(s[i])) e = Number(s[i++]); else e = s[i++]; b = ['^', b, e]; } return b; };
  const r = E(); if (i < s.length) bad(); return r;
}
const js = (t) => (Array.isArray(t) ? (t[0] === '^' ? `Math.pow(${js(t[1])},${js(t[2])})` : `(${js(t[1])}${t[0]}${js(t[2])})`) : String(t));
const vars = (t, S = new Set()) => { if (Array.isArray(t)) { vars(t[1], S); vars(t[2], S); } else if (typeof t === 'string') S.add(t); return S; };
export const toJs = (s) => { const t = ast(s); return `(({${[...vars(t)].join(',')}})=>${js(t)})`; };
// đa thức: Map "x2y1" → hệ số
const key = (o) => Object.keys(o).filter((k) => o[k]).sort().map((k) => k + o[k]).join(' ');
const un = (k) => Object.fromEntries(k.split(' ').filter(Boolean).map((t) => [t[0], Number(t.slice(1))]));
export function poly(t) {
  if (typeof t === 'number') return new Map(t ? [['', t]] : []);
  if (typeof t === 'string') return new Map([[t + '1', 1]]);
  const [o, a, b] = t, A = poly(a);
  if (o === '^') { let r = new Map([['', 1]]); for (let i = 0; i < b; i++) r = mul(r, A); return r; }
  const B = poly(b), r = new Map(A);
  if (o === '*') return mul(A, B);
  if (o === '/') { if (B.size !== 1) throw new Error('chia cho đa thức'); const [[k, c]] = B, d = un(k), q = new Map(); for (const [k2, c2] of A) { const u = un(k2); for (const v in d) { u[v] = (u[v] || 0) - d[v]; if (u[v] < 0) throw new Error('không chia hết'); } q.set(key(u), c2 / c); } return q; }
  for (const [k, c] of B) r.set(k, (r.get(k) || 0) + (o === '+' ? c : -c));
  for (const [k, c] of r) if (Math.abs(c) < 1e-9) r.delete(k);
  return r;
}
function mul(A, B) { const r = new Map(); for (const [k, c] of A) for (const [l, d] of B) { const u = un(k), v = un(l); for (const x in v) u[x] = (u[x] || 0) + v[x]; const q = key(u); r.set(q, (r.get(q) || 0) + c * d); } for (const [k, c] of r) if (Math.abs(c) < 1e-9) r.delete(k); return r; }
export const P = (s) => poly(ast(s));
export const deg = (s) => Math.max(...[...P(s).keys()].map((k) => Object.values(un(k)).reduce((a, b) => a + b, 0)));
export const nt = (s) => P(s).size;
export const coef = (s, m) => { const [[k]] = P(m || '1'); return Math.round((P(s).get(k) || 0) * 1e9) / 1e9; };
export const same = (a, b) => { const f = eval(toJs(a)), g = eval(toJs(b)); return [1.37, -2.41, 0.59, 3.1].every((s) => { const o = {}; [...V].forEach((v, i) => (o[v] = s + 0.317 * ((i * 7) % 11) + 0.1 * i)); const p = f(o), q = g(o); return Math.abs(p - q) < 1e-7 * (1 + Math.abs(p)); }); };
const Q = String.raw`'([^']*)'`;
// thay các hàm eq('..','..'), at('..',{..}), deg('..'), nt('..'), coef('..','..') trong dòng V
export const macro = (v) => v
  .replace(new RegExp(`\\beq\\(${Q},${Q}\\)`, 'g'), (_, a, b) => `EQ(${toJs(a)},${toJs(b)})`)
  .replace(new RegExp(`\\bat\\(${Q},`, 'g'), (_, a) => `AT(${toJs(a)},`)
  .replace(new RegExp(`\\bdeg\\(${Q}\\)`, 'g'), (_, a) => deg(a)).replace(new RegExp(`\\bnt\\(${Q}\\)`, 'g'), (_, a) => nt(a))
  .replace(new RegExp(`\\bcoef\\(${Q},${Q}\\)`, 'g'), (_, a, b) => `(${coef(a, b)})`);
export const RT = `const AT=(f,o)=>Math.round(f(o)*1e9)/1e9,EQ=(f,g)=>[1.37,-2.41,0.59,3.1].every(s=>{const o={};[...'${V}'].forEach((v,i)=>{o[v]=s+0.317*((i*7)%11)+0.1*i});const p=f(o),q=g(o);return Math.abs(p-q)<1e-7*(1+Math.abs(p))});`;
