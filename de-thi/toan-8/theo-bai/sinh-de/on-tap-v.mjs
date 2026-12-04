#!/usr/bin/env node
// Sinh 20 đề cho Toán 8 · Ôn tập chương V (Dữ liệu và biểu đồ) — đề 1 là đề gốc, đề 2–20 cùng khuôn.
// Phạm vi: SGK KNTT Toán 8 tr. 88–110 (Bài 18 thu thập, phân loại dữ liệu; Bài 19 biểu diễn bằng bảng, biểu đồ;
// Bài 20 phân tích số liệu dựa vào biểu đồ; Luyện tập chung; Bài tập cuối chương V). Không dùng số trung bình, xác suất.
//   node sinh-de/on-tap-v.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-8/theo-bai/hinh/on-tap-v/.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'on-tap-v';
const HINH = resolve(here, '..', 'hinh', DIRNAME);
mkdirSync(HINH, { recursive: true });
const [out1, out2, seedArg] = process.argv.slice(2);
const R = String.raw;

// ---------- Tiện ích ----------
const seed0 = Number(seedArg ?? 20261204);
const seeds = Array.from({ length: 23 }, (_, i) => (seed0 + i * 7919) % 2147483648);
let cur = 0;
const rnd = () => { seeds[cur] = (seeds[cur] * 1103515245 + 12345) % 2147483648; return seeds[cur] / 2147483648; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sample = (a, k) => shuffle(a).slice(0, k);
const TF = (b) => (b ? 'Đúng' : 'Sai');
const ABCD = 'ABCD';
const r1 = (v) => Math.round(v * 10) / 10;
const fmt = (v) => String(r1(v)).replace('.', ','); // chữ thường, trong hình
const tx = (v) => String(r1(v)).replace('.', '{,}'); // trong LaTeX
const uniq = (a) => new Set(a.map(String)).size === a.length;
const sum = (a) => a.reduce((s, x) => s + x, 0);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
function numQ(correct, wrongs, idx, unit = '') {
  const w = [...new Set(wrongs.filter((x) => Number.isFinite(x) && x !== correct))];
  if (w.length < 3) return null;
  const o = place([correct], w.slice(0, 3).map((x) => [x]), idx); if (!o) return null;
  return { options: o.map((x) => `$${tx(x[0])}$${unit}`), answer: idx, _vals: o.map((x) => x[0]) };
}
function textQ(correct, wrongs, idx) {
  const w = [...new Set(wrongs.filter((x) => x !== correct))];
  if (w.length < 3) return null;
  const o = place([correct], w.slice(0, 3).map((x) => [x]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _opts: o.map((x) => x[0]) };
}
// chia 100 thành k phần, mỗi phần là bội của step và ≥ mn
function comp(k, step, mn) {
  const units = 100 / step, base = mn / step; if (k * base > units) return null;
  const p = Array(k).fill(base); for (let r = units - k * base; r > 0; r--) p[int(0, k - 1)]++;
  return p.map((x) => x * step);
}
const fig = (n, c) => `de-${String(n).padStart(2, '0')}-cau-${c}.svg`;
const imgPath = (n, c) => `../hinh/${DIRNAME}/${fig(n, c)}`;
const save = (n, c, svg) => writeFileSync(resolve(HINH, fig(n, c)), svg);
const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Lan', 'Mai', 'Minh', 'Nam', 'Phúc', 'Hùng', 'Khánh', 'Linh', 'Quân', 'Thảo', 'Vy', 'Tuyết', 'Hải'];
const CLS = ['8A', '8B', '8C', '8D', '8E'];

// ---------- Hình ----------
const COL = ['#5b9bd5', '#e8604c', '#9bbb59', '#8064a2', '#f2c94c'];
const FONT = 'font-family="Times New Roman"';
const svgWrap = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} font-size="16">
  <rect width="${W}" height="${H}" fill="#fff"/>${body}</svg>\n`;
const nest = (x, y, svg) => svg.replace('<svg ', `<svg x="${x}" y="${y}" `).replace(/\n$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const frame = (W, H) => `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#888" stroke-width="1"/>`;
// Biểu đồ hình quạt tròn. items: [[nhãn, tỉ lệ %, chữ hiện (mặc định "p%")], ...]
function pieSVG(title, items, W = 560, H = 300) {
  const cx = 150, cy = 172, r = 108; let a = -90, body = '';
  body += `<text x="${W / 2}" y="30" text-anchor="middle" font-weight="bold" font-size="17">${esc(title)}</text>` + frame(W, H);
  const labels = [];
  items.forEach(([, p, show], i) => {
    const a2 = a + (p * 360) / 100, rad = (d) => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad(a)), y1 = cy + r * Math.sin(rad(a)), x2 = cx + r * Math.cos(rad(a2)), y2 = cy + r * Math.sin(rad(a2));
    const large = a2 - a > 180 ? 1 : 0;
    body += `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${COL[i]}" stroke="#fff" stroke-width="1.5"/>`;
    const m = rad((a + a2) / 2), t = show ?? `${fmt(p)}%`;
    if (p >= 9) labels.push(`<text x="${(cx + 0.62 * r * Math.cos(m)).toFixed(1)}" y="${(cy + 0.62 * r * Math.sin(m) + 6).toFixed(1)}" text-anchor="middle" font-size="16">${t}</text>`);
    else {
      const lx = cx + 1.2 * r * Math.cos(m), ly = cy + 1.2 * r * Math.sin(m);
      labels.push(`<line x1="${(cx + r * Math.cos(m)).toFixed(1)}" y1="${(cy + r * Math.sin(m)).toFixed(1)}" x2="${(cx + 1.08 * r * Math.cos(m)).toFixed(1)}" y2="${(cy + 1.08 * r * Math.sin(m)).toFixed(1)}" stroke="#555"/>`
        + `<text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="${Math.cos(m) < -0.2 ? 'end' : Math.cos(m) > 0.2 ? 'start' : 'middle'}" font-size="15">${t}</text>`);
    }
    a = a2;
  });
  body += labels.join('');
  const ly0 = cy - (items.length * 28) / 2 + 10;
  items.forEach(([name], i) => { body += `<rect x="300" y="${ly0 + i * 28}" width="15" height="15" fill="${COL[i]}"/><text x="323" y="${ly0 + i * 28 + 13}" font-size="16">${esc(name)}</text>`; });
  return svgWrap(W, H, body);
}
// thang chia trục đứng (gốc 0 hoặc không)
function scale(vals, from0) {
  const mx = Math.max(...vals), mn = Math.min(...vals);
  for (const st of [0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200]) {
    let hi = Math.ceil(mx / st - 1e-9) * st; if (hi - mx < st * 0.3) hi += st;
    const lo = from0 ? 0 : Math.max(0, Math.floor(mn / st + 1e-9) * st - st);
    if ((hi - lo) / st <= 7) return [lo, hi, st];
  }
}
// Biểu đồ đoạn thẳng. series: [{name, ys}], nhiều đường thì có chú giải
function lineSVG(title, xs, series, yName, xName, from0 = true, W = 580, H = 350) {
  const [lo, hi, st] = scale(series.flatMap((s) => s.ys), from0);
  const L = 78, Rr = W - 24, T = series.length > 1 ? 80 : 56, B = H - 58;
  const X = (i) => L + 34 + (i * (Rr - L - 68)) / (xs.length - 1), Y = (v) => B - ((v - lo) / (hi - lo)) * (B - T);
  let body = frame(W, H) + `<text x="${W / 2}" y="30" text-anchor="middle" font-weight="bold" font-size="17">${esc(title)}</text>`;
  for (let v = lo; v <= hi + 1e-9; v += st) {
    const y = Y(v).toFixed(1);
    body += `<line x1="${L}" y1="${y}" x2="${Rr}" y2="${y}" stroke="${v === lo ? '#000' : '#d0d0d0'}" stroke-width="${v === lo ? 1.5 : 1}"/><text x="${L - 7}" y="${(+y + 5).toFixed(1)}" text-anchor="end" font-size="14">${fmt(v)}</text>`;
  }
  body += `<line x1="${L}" y1="${B}" x2="${L}" y2="${T - 8}" stroke="#000" stroke-width="1.5"/>`;
  xs.forEach((x, i) => { body += `<line x1="${X(i)}" y1="${B}" x2="${X(i)}" y2="${B + 5}" stroke="#000"/><text x="${X(i)}" y="${B + 21}" text-anchor="middle" font-size="14">${esc(x)}</text>`; });
  body += `<text x="${(L + Rr) / 2}" y="${B + 44}" text-anchor="middle" font-size="15" fill="#1f4fa8">${esc(xName)}</text>`;
  body += `<text transform="translate(24,${(T + B) / 2}) rotate(-90)" text-anchor="middle" font-size="15" fill="#1f4fa8">${esc(yName)}</text>`;
  const SC = ['#1f6fd1', '#d0432c'];
  series.forEach((s, k) => {
    body += `<polyline points="${s.ys.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${SC[k]}" stroke-width="2.2"/>`;
    s.ys.forEach((v, i) => {
      body += k ? `<rect x="${(X(i) - 4).toFixed(1)}" y="${(Y(v) - 4).toFixed(1)}" width="8" height="8" fill="${SC[k]}"/>` : `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.2" fill="${SC[k]}"/>`;
      const other = series.length > 1 ? series[1 - k].ys[i] : null;
      let below = other !== null && v < other;
      if (other === null) { const p = s.ys[i - 1], q = s.ys[i + 1]; below = (p !== undefined && p > v) && (q !== undefined && q > v); }
      if (Y(v) + 20 > B - 6) below = false;
      if (Y(v) - 9 < T - 4) below = true;
      body += `<text x="${X(i).toFixed(1)}" y="${(Y(v) + (below ? 20 : -9)).toFixed(1)}" text-anchor="middle" font-size="14" fill="${SC[k]}">${fmt(v)}</text>`;
    });
  });
  if (series.length > 1) series.forEach((s, k) => {
    const x0 = W / 2 - 170 + k * 190;
    body += `<line x1="${x0}" y1="52" x2="${x0 + 26}" y2="52" stroke="${SC[k]}" stroke-width="2.2"/><text x="${x0 + 32}" y="57" font-size="15">${esc(s.name)}</text>`;
  });
  return svgWrap(W, H, body);
}
// Biểu đồ cột (đơn hoặc kép). sc = [gốc, đỉnh, bước]; labels: ghi số liệu trên đầu cột
function barSVG(title, cats, series, yName, xName, sc, labels = true, W = 580, H = 350) {
  const [lo, hi, st] = sc, ks = series.length;
  const L = 78, Rr = W - 24, T = ks > 1 ? 80 : 56, B = H - 58;
  const Y = (v) => B - ((v - lo) / (hi - lo)) * (B - T), gw = (Rr - L) / cats.length, bw = Math.min(58, (gw * 0.62) / ks);
  let body = frame(W, H) + `<text x="${W / 2}" y="30" text-anchor="middle" font-weight="bold" font-size="17">${esc(title)}</text>`;
  for (let v = lo; v <= hi + 1e-9; v += st) {
    const y = Y(v).toFixed(1);
    body += `<line x1="${L}" y1="${y}" x2="${Rr}" y2="${y}" stroke="${Math.abs(v - lo) < 1e-9 ? '#000' : '#d0d0d0'}" stroke-width="${Math.abs(v - lo) < 1e-9 ? 1.5 : 1}"/><text x="${L - 7}" y="${(+y + 5).toFixed(1)}" text-anchor="end" font-size="14">${fmt(v)}</text>`;
  }
  body += `<line x1="${L}" y1="${B}" x2="${L}" y2="${T - 8}" stroke="#000" stroke-width="1.5"/>`;
  cats.forEach((c, j) => {
    const cx = L + gw * (j + 0.5);
    series.forEach((s, k) => {
      const x = cx - (ks * bw) / 2 + k * bw, v = s.ys[j];
      body += `<rect x="${x.toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(B - Y(v)).toFixed(1)}" fill="${COL[ks > 1 ? k : 0]}"/>`;
      if (labels) body += `<text x="${(x + bw / 2).toFixed(1)}" y="${(Y(v) - 6).toFixed(1)}" text-anchor="middle" font-size="14">${fmt(v)}</text>`;
    });
    body += `<text x="${cx.toFixed(1)}" y="${B + 21}" text-anchor="middle" font-size="14">${esc(c)}</text>`;
  });
  body += `<text x="${(L + Rr) / 2}" y="${B + 44}" text-anchor="middle" font-size="15" fill="#1f4fa8">${esc(xName)}</text>`;
  body += `<text transform="translate(24,${(T + B) / 2}) rotate(-90)" text-anchor="middle" font-size="15" fill="#1f4fa8">${esc(yName)}</text>`;
  if (ks > 1) series.forEach((s, k) => {
    const x0 = W / 2 - 170 + k * 190;
    body += `<rect x="${x0}" y="45" width="15" height="15" fill="${COL[k]}"/><text x="${x0 + 22}" y="58" font-size="15">${esc(s.name)}</text>`;
  });
  return svgWrap(W, H, body);
}
// Biểu đồ tranh: rows [[nhãn, số biểu tượng (có thể lẻ 0,5)]], k = mỗi biểu tượng ứng với k bạn
function smile(x, y, half = false) {
  const r = 13;
  const face = half ? `<path d="M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r} Z" fill="#ffd84d" stroke="#b8860b" stroke-width="1.5"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd84d" stroke="#b8860b" stroke-width="1.5"/><circle cx="${x - 4.5}" cy="${y - 3}" r="1.8" fill="#333"/><circle cx="${x + 4.5}" cy="${y - 3}" r="1.8" fill="#333"/><path d="M${x - 6},${y + 4} Q${x},${y + 10} ${x + 6},${y + 4}" fill="none" stroke="#333" stroke-width="1.5"/>`;
  return half ? face + `<circle cx="${x - 4.5}" cy="${y - 3}" r="1.8" fill="#333"/><path d="M${x - 6},${y + 4} Q${x - 3},${y + 8} ${x},${y + 8}" fill="none" stroke="#333" stroke-width="1.5"/>` : face;
}
function pictoSVG(title, rows, k, who) {
  const c0 = 150, cw = 36, maxN = Math.ceil(Math.max(...rows.map((r) => r[1]))), W = Math.max(c0 + 30 + maxN * cw + 20, 440), rh = 44, T = 50, H = T + rows.length * rh + 56;
  let b = frame(W, H) + `<text x="${W / 2}" y="30" text-anchor="middle" font-weight="bold" font-size="17">${esc(title)}</text>`;
  rows.forEach(([name, v], i) => {
    const y = T + i * rh;
    b += `<rect x="20" y="${y}" width="${W - 40}" height="${rh}" fill="${i % 2 ? '#fff' : '#f4f8ff'}" stroke="#999"/><line x1="${20 + c0}" y1="${y}" x2="${20 + c0}" y2="${y + rh}" stroke="#999"/>`;
    b += `<text x="32" y="${y + rh / 2 + 6}" font-size="16">${esc(name)}</text>`;
    for (let j = 0; j < Math.floor(v); j++) b += smile(20 + c0 + 24 + j * cw, y + rh / 2);
    if (v % 1) b += smile(20 + c0 + 24 + Math.floor(v) * cw, y + rh / 2, true);
  });
  const yl = T + rows.length * rh + 30;
  b += smile(40, yl) + `<text x="60" y="${yl + 6}" font-size="16">ứng với ${k} ${esc(who)};</text>` + smile(200 + 12 * String(k).length + who.length * 6, yl, true)
    + `<text x="${220 + 12 * String(k).length + who.length * 6}" y="${yl + 6}" font-size="16">ứng với ${k / 2} ${esc(who)}</text>`;
  return svgWrap(W, H, b);
}
// Bảng thống kê. head: [tiêu đề cột 0 của dòng tiêu đề], cats: tiêu đề các cột, rows: [[tên dòng, [số liệu]]]
function tableSVG(head, cats, rows) {
  const c0 = Math.max(150, head.length * 8.6 + 20, ...rows.map((r) => r[0].length * 8.6 + 20)), cw = Math.max(90, ...cats.map((c) => c.length * 8.4 + 16)), rh = 40, X = 14, Y = 14, W = c0 + cw * cats.length, NR = rows.length + 1;
  let b = `<rect x="${X}" y="${Y}" width="${W}" height="${rh}" fill="#fff6d6"/><rect x="${X}" y="${Y}" width="${c0}" height="${rh * NR}" fill="#fff6d6"/>`;
  b += `<rect x="${X}" y="${Y}" width="${W}" height="${rh * NR}" fill="none" stroke="#000" stroke-width="1.5"/>`;
  for (let r = 1; r < NR; r++) b += `<line x1="${X}" y1="${Y + r * rh}" x2="${X + W}" y2="${Y + r * rh}" stroke="#000"/>`;
  b += `<text x="${X + c0 / 2}" y="${Y + rh / 2 + 6}" text-anchor="middle" font-weight="bold">${esc(head)}</text>`;
  cats.forEach((c, j) => {
    const x = X + c0 + j * cw;
    b += `<line x1="${x}" y1="${Y}" x2="${x}" y2="${Y + NR * rh}" stroke="#000"/><text x="${x + cw / 2}" y="${Y + rh / 2 + 6}" text-anchor="middle" font-weight="bold">${esc(c)}</text>`;
    rows.forEach(([, vals], r) => { b += `<text x="${x + cw / 2}" y="${Y + (r + 1.5) * rh + 6}" text-anchor="middle">${fmt(vals[j])}</text>`; });
  });
  rows.forEach(([name], r) => { b += `<text x="${X + c0 / 2}" y="${Y + (r + 1.5) * rh + 6}" text-anchor="middle">${esc(name)}</text>`; });
  return svgWrap(X * 2 + W, Y * 2 + rh * NR, b);
}

// ---------- Kho dữ liệu (Bài 18) ----------
const TYPE = { d: 'số liệu rời rạc', c: 'số liệu liên tục', u: 'dữ liệu không là số, không thể sắp thứ tự', o: 'dữ liệu không là số, có thể sắp thứ tự' };
const DATA = [
  ['Số anh chị em ruột của mỗi bạn trong lớp', 'd'], ['Số bàn thắng của mỗi đội trong một trận đấu', 'd'], ['Số cuốn sách mỗi bạn đọc trong một tháng', 'd'],
  ['Số người dưới 18 tuổi trong mỗi gia đình', 'd'], ['Số huy chương vàng của mỗi đoàn tại SEA Games', 'd'], ['Số học sinh của mỗi lớp trong trường', 'd'],
  ['Số người bị cảm cúm trong gia đình của mỗi bạn', 'd'], ['Số câu lạc bộ mà mỗi bạn tham gia', 'd'],
  ['Chiều cao của mỗi bạn trong lớp', 'c'], ['Cân nặng của 200 con cá chép sau 6 tháng nuôi', 'c'], ['Nhiệt độ cao nhất mỗi ngày ở Nha Trang', 'c'],
  ['Thời gian chạy 1 000 m của mỗi bạn', 'c'], ['Lượng mưa mỗi tháng ở Huế', 'c'], ['Thời gian tự học ở nhà mỗi ngày của mỗi bạn', 'c'],
  ['Chiều cao của mỗi cây cau trong vườn', 'c'], ['Khối lượng giấy vụn mỗi lớp thu gom được', 'c'], ['Tốc độ gió mỗi tháng ở Hà Nội', 'c'], ['Cân nặng của thai nhi theo tuần tuổi', 'c'],
  ['Tên các vận động viên Việt Nam tham dự SEA Games', 'u'], ['Mạng điện thoại di động mỗi gia đình dùng', 'u'], ['Môn thể thao yêu thích của mỗi bạn', 'u'],
  ['Địa điểm tham quan mà mỗi bạn muốn đến', 'u'], ['Phương tiện đến trường của mỗi bạn', 'u'], ['Món ăn Việt Nam được ưa thích', 'u'], ['Tên 10 nước có diện tích lớn nhất thế giới', 'u'],
  ['Đánh giá hiệu quả chương trình dạy học trên truyền hình (tốt, khá, trung bình, kém)', 'o'], ['Đánh giá chất lượng dịch vụ của khách sạn (rất tốt, tốt, trung bình, kém)', 'o'],
  ['Độ khó của đề kiểm tra (dễ, trung bình, khó)', 'o'], ['Cỡ áo đồng phục của mỗi bạn (S, M, L)', 'o'], ['Hạng huy chương của mỗi vận động viên (vàng, bạc, đồng)', 'o'],
];
const byT = (ts) => DATA.filter((x) => ts.includes(x[1]));
const MET = [
  ['Đứng từ xa ghi lại xem bạn nào đi sang đường sử dụng cầu vượt khi tan trường', 'quan sat'], ['Đếm số xe máy đi qua cổng trường từ 6 giờ 30 đến 7 giờ', 'quan sat'],
  ['Ghi lại số bạn đến thư viện trường trong mỗi giờ ra chơi', 'quan sat'], ['Đếm số ô tô dừng chờ đèn đỏ ở ngã tư gần trường trong 10 phút', 'quan sat'],
  ['Trồng 5 cây đậu và đo chiều cao của chúng sau mỗi tuần', 'thi nghiem'], ['Gieo 20 hạt giống và đếm số hạt nảy mầm sau 3 ngày', 'thi nghiem'],
  ['Đun nóng một cốc nước và ghi lại nhiệt độ của nước sau mỗi phút', 'thi nghiem'], ['Thả một viên đá lạnh vào cốc nước và đo thời gian viên đá tan hết', 'thi nghiem'],
  ['Phát phiếu hỏi cho các bạn trong lớp về môn thể thao yêu thích', 'bang hoi'], ['Lập phiếu hỏi trực tuyến để các bạn chọn địa điểm tham quan', 'bang hoi'],
  ['Phát phiếu hỏi cho các bạn khối 8 dự đoán đội vô địch giải bóng đá', 'bang hoi'], ['Gửi phiếu hỏi cho phụ huynh về giờ đón con sau buổi học', 'bang hoi'],
  ['Tra cứu số dân của các tỉnh trên trang web của Cục Thống kê', 'nguon'], ['Tìm trên Internet tuổi thọ trung bình của một số nước Đông Nam Á', 'nguon'],
  ['Đọc báo để biết số huy chương của đoàn thể thao Việt Nam tại SEA Games', 'nguon'], ['Tìm trên Internet số giờ ban ngày theo tháng tại Hà Nội', 'nguon'],
  ['Ghi lại số người mua đồ uống ở căng tin trong mỗi giờ ra chơi', 'quan sat'], ['Thả một quả bóng từ độ cao 1 m nhiều lần và đo độ cao bóng nảy lên', 'thi nghiem'],
  ['Phát phiếu hỏi cho các bác nông dân trong xã về giống lúa đang trồng', 'bang hoi'], ['Gửi phiếu hỏi cho các hộ gia đình trong tổ dân phố về lượng nước dùng mỗi tháng', 'bang hoi'],
  ['Lấy nhiệt độ các ngày trong tháng từ bản tin thời tiết trên trang web của đài khí tượng', 'nguon'],
];
const METNAME = { 'quan sat': 'Quan sát', 'thi nghiem': 'Làm thí nghiệm', 'bang hoi': 'Lập bảng hỏi (phiếu hỏi)', nguon: 'Thu thập từ nguồn có sẵn' };

// ---------- Ngữ cảnh biểu đồ ----------
const CH = { t: 'Biểu đồ tranh', c: 'Biểu đồ cột', d: 'Biểu đồ đoạn thẳng', q: 'Biểu đồ hình quạt tròn', k: 'Biểu đồ cột kép' };
const SCEN = [
  ['biểu diễn tỉ lệ phần trăm số học sinh lớp 8A theo phương tiện đến trường (đi bộ, xe đạp, xe buýt) so với cả lớp', 'q'],
  ['biểu diễn tỉ lệ các loại sách (sách giáo khoa, sách tham khảo, truyện) trong tổng số sách của thư viện', 'q'],
  ['biểu diễn tỉ lệ đóng góp của từng lĩnh vực (nông nghiệp, công nghiệp, dịch vụ) trong tổng GDP của một tỉnh', 'q'],
  ['biểu diễn tỉ lệ khối lượng mỗi loại quả trong tổng khối lượng quả một cửa hàng bán được', 'q'],
  ['biểu diễn tỉ lệ khách hàng đánh giá ở mỗi mức (rất tốt, tốt, trung bình, kém) trong tổng số khách hàng được hỏi', 'q'],
  ['biểu diễn tỉ lệ các thành phần rác (hữu cơ, nhựa, giấy, loại khác) trong tổng khối lượng rác của một khu phố', 'q'],
  ['biểu diễn tỉ lệ người thuộc mỗi nhóm tuổi (0 – 14 tuổi, 15 – 64 tuổi, trên 64 tuổi) trong dân số của một tỉnh', 'q'],
  ['biểu diễn sự thay đổi nhiệt độ trung bình các tháng trong năm ở Đà Lạt', 'd'],
  ['biểu diễn sự thay đổi doanh thu hằng năm của một cửa hàng từ năm 2013 đến năm 2024', 'd'],
  ['biểu diễn sự thay đổi cân nặng của một em bé qua 12 tháng tuổi đầu tiên', 'd'],
  ['biểu diễn sự thay đổi số dân của một tỉnh qua các năm từ năm 2010 đến năm 2024', 'd'],
  ['biểu diễn sự thay đổi lượng mưa các tháng trong năm ở Huế', 'd'],
  ['biểu diễn sự thay đổi tỉ lệ đóng góp của Việt Nam vào GDP toàn cầu từ năm 2011 đến năm 2024', 'd'],
  ['biểu diễn sự thay đổi chiều cao của một cây đậu qua 15 ngày liên tiếp', 'd'],
  ['biểu diễn sự thay đổi số giờ ban ngày các tháng trong năm ở Hà Nội', 'd'],
  ['so sánh số huy chương vàng, bạc, đồng mà hai đoàn thể thao đạt được tại một giải đấu', 'k'],
  ['so sánh số học sinh nam và số học sinh nữ của lớp 8A mặc mỗi cỡ áo (S, M, L)', 'k'],
  ['so sánh doanh thu của hai chi nhánh một công ty trong mỗi quý của năm 2024', 'k'],
  ['so sánh số học sinh tham gia câu lạc bộ Thể thao và câu lạc bộ Nghệ thuật ở từng lớp khối 8', 'k'],
  ['so sánh mật độ dân số năm 2009 và năm 2019 của từng vùng kinh tế', 'k'],
  ['so sánh số cây xanh mỗi khối lớp trồng được trong hai năm 2023 và 2024', 'k'],
  ['so sánh thị phần xuất khẩu gạo của Việt Nam và Thái Lan trong từng năm từ 2017 đến 2020', 'k'],
];
const WHY3 = { q: 'muốn biểu diễn tỉ lệ các phần trong tổng thể', d: 'muốn biểu diễn sự thay đổi của một đại lượng theo thời gian (nhiều thời điểm quan sát)', k: 'muốn so sánh hai tập dữ liệu với nhau' };
const DIS3 = { q: ['t', 'c', 'd', 'k'], d: ['t', 'q', 'k'], k: ['t', 'd', 'q'] };
// Biểu đồ cột đọc số (giá trị là bội của bước chia)
const BARS = [
  { title: 'Tiền bán phế liệu của các bạn trong nhóm', cats: () => sample(NAMES, 5), yName: 'Số tiền (nghìn đồng)', xName: 'Tên', st: [10, 20], unit: 'nghìn đồng', what: (c) => `số tiền bạn ${c} có được`, all: 'tổng số tiền cả nhóm có được' },
  { title: 'Khối lượng giấy vụn các lớp khối 8 thu gom được', cats: () => ['8A', '8B', '8C', '8D', '8E'], yName: 'Khối lượng (kg)', xName: 'Lớp', st: [2, 5], unit: 'kg', what: (c) => `khối lượng giấy vụn lớp ${c} thu gom được`, all: 'tổng khối lượng giấy vụn cả khối 8 thu gom được' },
  { title: 'Số cây xanh các khối lớp trồng được', cats: () => ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'], yName: 'Số cây', xName: 'Khối', st: [5, 10], unit: 'cây', what: (c) => `số cây ${low(c)} trồng được`, all: 'tổng số cây cả trường trồng được' },
  { title: 'Số học sinh đăng kí giải chạy việt dã', cats: () => ['Đoàn Kết', 'Bình Minh', 'Hòa Bình', 'Quang Trung'], yName: 'Số học sinh', xName: 'Trường', st: [10, 20], unit: 'học sinh', what: (c) => `số học sinh trường ${c} đăng kí`, all: 'tổng số học sinh của bốn trường đăng kí' },
  { title: 'Số lượt mượn sách của thư viện trong một tuần', cats: () => ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu'], yName: 'Số lượt mượn', xName: 'Ngày', st: [5, 10], unit: 'lượt', what: (c) => `số lượt mượn sách vào ${low(c)}`, all: 'tổng số lượt mượn sách cả tuần' },
  { title: 'Số vé bán được của một trận bóng đá', cats: () => ['Vé loại A', 'Vé loại B', 'Vé loại C', 'Vé loại D'], yName: 'Số vé (nghìn vé)', xName: 'Loại vé', st: [1, 2], unit: 'nghìn vé', what: (c) => `số ${low(c)} bán được`, all: 'tổng số vé bán được' },
];
function barData(C) {
  const cats = C.cats(), st = pick(C.st), u = cats.map(() => int(1, 8));
  return { cats, st, ys: u.map((x) => x * st), sc: [0, st * (Math.max(...u) + 1), st] };
}
// Biểu đồ quạt (tỉ lệ bội của 5)
const PIES = [
  { title: 'Tỉ lệ mỗi loại quả bán được', desc: 'khối lượng mỗi loại quả một cửa hàng bán được', cats: ['Lê', 'Táo', 'Nhãn', 'Nho'], tot: (N) => `một cửa hàng bán được $${N}$ kg quả các loại`, ask: (c) => `khối lượng ${low(c)} cửa hàng bán được`, unit: 'kg' },
  { title: 'Tỉ lệ các loại sách trong thư viện', desc: 'số cuốn sách mỗi loại trong thư viện của một trường', cats: ['Sách giáo khoa', 'Sách tham khảo', 'Truyện', 'Sách khác'], tot: (N) => `thư viện có $${N}$ cuốn sách`, ask: (c) => `số cuốn sách thuộc loại "${c}"`, unit: 'cuốn' },
  { title: 'Phương tiện đến trường của học sinh khối 8', desc: 'số học sinh khối 8 của một trường theo phương tiện đến trường', cats: ['Đi bộ', 'Xe đạp', 'Xe buýt', 'Bố mẹ đưa đón'], tot: (N) => `khối 8 của trường có $${N}$ học sinh`, ask: (c) => `số học sinh khối 8 ${{ 'Đi bộ': 'đi bộ đến trường', 'Xe đạp': 'đi xe đạp đến trường', 'Xe buýt': 'đi xe buýt đến trường', 'Bố mẹ đưa đón': 'được bố mẹ đưa đón' }[c]}`, unit: 'học sinh' },
  { title: 'Học sinh khối 8 tham gia các câu lạc bộ', desc: 'số học sinh khối 8 tham gia mỗi câu lạc bộ (mỗi bạn tham gia đúng một câu lạc bộ)', cats: ['Bóng đá', 'Cầu lông', 'Cờ vua', 'Mĩ thuật'], tot: (N) => `có $${N}$ học sinh khối 8 tham gia câu lạc bộ, mỗi bạn tham gia đúng một câu lạc bộ`, ask: (c) => `số học sinh tham gia câu lạc bộ ${c}`, unit: 'học sinh' },
  { title: 'Đánh giá chất lượng dịch vụ của khách sạn', desc: 'số khách hàng đánh giá chất lượng dịch vụ của một khách sạn theo từng mức', cats: ['Rất tốt', 'Tốt', 'Trung bình', 'Kém'], tot: (N) => `có $${N}$ khách hàng tham gia đánh giá, mỗi người chọn đúng một mức`, ask: (c) => `số khách hàng đánh giá ở mức "${c}"`, unit: 'khách hàng' },
  { title: 'Thành phần rác thải trong một ngày của khu phố', desc: 'khối lượng mỗi loại rác một khu phố thải ra trong một ngày', cats: ['Rác hữu cơ', 'Rác nhựa', 'Giấy', 'Loại khác'], tot: (N) => `trong một ngày khu phố thải ra $${N}$ kg rác`, ask: (c) => `khối lượng rác thuộc nhóm "${c}"`, unit: 'kg' },
  { title: 'Số cuốn sách người trẻ tuổi đọc trong tháng trước', desc: 'số người trẻ tuổi theo số cuốn sách đã đọc trong tháng trước', cats: ['Không đọc', 'Đọc 1 – 2 cuốn', 'Đọc trên 2 cuốn'], tot: (N) => `nhóm nghiên cứu đã phỏng vấn $${N}$ người trẻ tuổi`, ask: (c) => `số người trẻ tuổi thuộc nhóm "${c}"`, unit: 'người' },
];
const pies4 = PIES.filter((p) => p.cats.length >= 4);
// Biểu đồ đoạn thẳng theo năm
const YEARS = (k) => { const s = int(2013, 2025 - k); return Array.from({ length: k }, (_, i) => String(s + i)); };
const LINES = [
  { title: 'Doanh thu của một cửa hàng', yName: 'Doanh thu (triệu đồng)', noun: 'doanh thu của cửa hàng', unit: 'triệu đồng', lo: 40, hi: 160, st: 5 },
  { title: 'Số lượt khách tham quan một bảo tàng', yName: 'Lượt khách (nghìn lượt)', noun: 'số lượt khách tham quan bảo tàng', unit: 'nghìn lượt', lo: 20, hi: 95, st: 1 },
  { title: 'Sản lượng cà phê của một hợp tác xã', yName: 'Sản lượng (tấn)', noun: 'sản lượng cà phê của hợp tác xã', unit: 'tấn', lo: 30, hi: 120, st: 2 },
  { title: 'Số học sinh tham gia câu lạc bộ cờ vua', yName: 'Số học sinh', noun: 'số học sinh tham gia câu lạc bộ cờ vua', unit: 'học sinh', lo: 10, hi: 60, st: 1 },
  { title: 'Doanh thu của một nhà máy', yName: 'Doanh thu (tỉ đồng)', noun: 'doanh thu của nhà máy', unit: 'tỉ đồng', lo: 20, hi: 90, st: 1 },
];
function randVals(c, k) {
  const span = Math.floor((c.hi - c.lo) / c.st), jump = Math.max(2, Math.round(span / 4));
  const v = [int(0, span)];
  for (let i = 1; i < k; i++) v.push(Math.min(span, Math.max(0, v[i - 1] + int(-jump, jump))));
  return v.map((x) => c.lo + c.st * x);
}
// Bảng hai dòng (SGK Bảng 5.2, Bài 5.27)
const TWO = [
  { head: 'Câu lạc bộ / Lớp', cats: ['8A', '8B', '8C', '8D'], rows: ['Thể thao', 'Nghệ thuật'], colW: 'lớp', lo: 4, hi: 16,
    intro: 'Bảng ở hình bên cho biết số học sinh của các lớp khối 8 tham gia câu lạc bộ Thể thao và câu lạc bộ Nghệ thuật của trường',
    cmp: 'so sánh số học sinh tham gia hai câu lạc bộ ở từng lớp', cell: (r, c, v) => `Lớp ${c} có $${v}$ học sinh tham gia câu lạc bộ ${r}.`,
    most: (r, c) => `Trong các lớp, lớp ${c} có nhiều học sinh tham gia câu lạc bộ ${r} nhất.`, ratio: (r) => `biểu diễn tỉ lệ học sinh của mỗi lớp trong tổng số học sinh khối 8 tham gia câu lạc bộ ${r}` },
  { head: 'Giới tính / Cỡ áo', cats: ['Cỡ S', 'Cỡ M', 'Cỡ L'], rows: ['Nam', 'Nữ'], colW: 'cỡ áo', lo: 3, hi: 14,
    intro: 'Bảng ở hình bên cho biết số học sinh nam, nữ của khối 8 đăng kí mỗi cỡ áo đồng phục',
    cmp: 'so sánh số học sinh nam và số học sinh nữ đăng kí từng cỡ áo', cell: (r, c, v) => `Có $${v}$ học sinh ${low(r)} đăng kí ${low(c)}.`,
    most: (r, c) => `Trong các cỡ áo, ${low(c)} được nhiều học sinh ${low(r)} đăng kí nhất.`, ratio: (r) => `biểu diễn tỉ lệ học sinh ${low(r)} đăng kí mỗi cỡ áo trong tổng số học sinh ${low(r)}` },
  { head: 'Đoàn / Huy chương', cats: ['Vàng', 'Bạc', 'Đồng'], rows: ['Trường Kim Đồng', 'Trường Lê Lợi'], colW: 'loại huy chương', lo: 3, hi: 15,
    intro: 'Bảng ở hình bên cho biết số huy chương mỗi loại mà đoàn của hai trường đạt được tại Hội khỏe Phù Đổng cấp huyện',
    cmp: 'so sánh số huy chương mỗi loại của hai trường', cell: (r, c, v) => `${r} đạt $${v}$ huy chương ${low(c)}.`,
    most: (r, c) => `${r} đạt huy chương ${low(c)} nhiều hơn mỗi loại huy chương còn lại.`, ratio: (r) => `biểu diễn tỉ lệ mỗi loại huy chương trong tổng số huy chương của ${r}` },
  { head: 'Năm / Khối', cats: ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'], rows: ['Năm 2023', 'Năm 2024'], colW: 'khối', lo: 10, hi: 40,
    intro: 'Bảng ở hình bên cho biết số cây xanh mỗi khối lớp của một trường trồng được trong hai năm 2023 và 2024',
    cmp: 'so sánh số cây trồng được trong hai năm của từng khối', cell: (r, c, v) => `${r}, ${low(c)} trồng được $${v}$ cây.`,
    most: (r, c) => `${r}, ${low(c)} trồng được nhiều cây nhất.`, ratio: (r) => `biểu diễn tỉ lệ số cây của mỗi khối trong tổng số cây cả trường trồng được ${low(r)}` },
];
// Biểu đồ cột kép
const DBL = [
  { title: 'Số huy chương của hai trường tại Hội khỏe Phù Đổng', cats: ['Vàng', 'Bạc', 'Đồng'], s: ['Trường Kim Đồng', 'Trường Lê Lợi'], yName: 'Số huy chương', xName: 'Loại huy chương', lo: 4, hi: 30, catW: (c) => `huy chương ${low(c)}`, unit: 'huy chương', sw: ['Trường Kim Đồng', 'Trường Lê Lợi'], more: 'Trường Kim Đồng đạt nhiều hơn Trường Lê Lợi bao nhiêu huy chương' },
  { title: 'Số học sinh tham gia câu lạc bộ', cats: ['8A', '8B', '8C', '8D'], s: ['Thể thao', 'Nghệ thuật'], yName: 'Số học sinh', xName: 'Lớp', lo: 4, hi: 18, catW: (c) => `lớp ${c}`, unit: 'học sinh', sw: ['câu lạc bộ Thể thao', 'câu lạc bộ Nghệ thuật'], more: 'câu lạc bộ Thể thao có nhiều hơn câu lạc bộ Nghệ thuật bao nhiêu học sinh' },
  { title: 'Doanh thu của hai chi nhánh', cats: ['Quý I', 'Quý II', 'Quý III', 'Quý IV'], s: ['Chi nhánh Hà Nội', 'Chi nhánh Huế'], yName: 'Doanh thu (tỉ đồng)', xName: 'Quý', lo: 5, hi: 30, catW: (c) => low(c), unit: 'tỉ đồng', sw: ['Chi nhánh Hà Nội', 'Chi nhánh Huế'], more: 'doanh thu của Chi nhánh Hà Nội nhiều hơn doanh thu của Chi nhánh Huế bao nhiêu tỉ đồng' },
  { title: 'Số cây xanh trồng được', cats: ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'], s: ['Năm 2023', 'Năm 2024'], yName: 'Số cây', xName: 'Khối', lo: 10, hi: 40, catW: (c) => low(c), unit: 'cây', sw: ['năm 2023', 'năm 2024'], more: 'số cây trồng được trong năm 2023 nhiều hơn trong năm 2024 bao nhiêu cây' },
];

// ---------- Khuôn từng câu ----------
const T = {};
// 1. Nhận biết số liệu liên tục (5.19)
T[1] = (n, idx) => {
  const c = pick(byT(['c'])), w = sample(byT(['d', 'u', 'o']), 3);
  const q = textQ(c[0] + '.', w.map((x) => x[0] + '.'), idx); if (!q) return null;
  const all = q._opts.map((o) => DATA.find((d) => d[0] + '.' === o));
  return { ...q, _mkey: q._opts.slice().sort().join('|'),
    verify: `${JSON.stringify(all.map((x) => x[1]))}.indexOf('c')`,
    prompt: pick(['Dữ liệu nào sau đây là số liệu liên tục?', 'Trong các dữ liệu sau, dữ liệu nào là số liệu liên tục?', 'Loại dữ liệu nào dưới đây là số liệu liên tục?']),
    explanation: all.map((x, i) => `${ABCD[i]}. ${x[0]}: ${TYPE[x[1]]}.`).join(' ') + ` Số liệu liên tục là số liệu đo được (chiều dài, khối lượng, thời gian, nhiệt độ…). Chọn ${ABCD[idx]}.` };
};
// 2. Phương pháp thu thập (5.20)
T[2] = (n, idx) => {
  const c = pick(MET), rest = Object.keys(METNAME).filter((k) => k !== c[1]);
  const o = place([c[1]], shuffle(rest).map((k) => [k]), idx); if (!o) return null;
  const who = pick(NAMES);
  return { options: o.map((k) => METNAME[k[0]] + '.'), answer: idx, _mkey: c[0],
    verify: `${JSON.stringify(o.map((x) => x[0]))}.indexOf(${JSON.stringify(c[1])})`,
    prompt: `Bạn ${who} thu thập dữ liệu bằng cách: ${low(c[0])}. Phương pháp ${who} thu thập dữ liệu là`,
    explanation: `Việc "${low(c[0])}" là ${{ 'quan sat': 'quan sát rồi ghi chép lại', 'thi nghiem': 'tự làm thí nghiệm rồi đo, đếm kết quả', 'bang hoi': 'dùng phiếu hỏi để người được hỏi tự trả lời', nguon: 'lấy dữ liệu đã có sẵn từ sách, báo, Internet' }[c[1]]}, nên phương pháp là: ${low(METNAME[c[1]])}.` };
};
// 3. Chọn biểu đồ theo mục đích (5.22, 5.23)
T[3] = (n, idx) => {
  const [sc, t] = pick(SCEN), w = sample(DIS3[t], 3);
  const o = place([t], w.map((x) => [x]), idx); if (!o) return null;
  return { options: o.map((x) => CH[x[0]] + '.'), answer: idx, _mkey: sc,
    verify: `${JSON.stringify(o.map((x) => x[0]))}.indexOf(${JSON.stringify(t)})`,
    prompt: `Để ${sc}, ta nên dùng loại biểu đồ nào sau đây?`,
    explanation: `Vì ${WHY3[t]} nên dùng ${low(CH[t])}. ${t === 'q' ? 'Biểu đồ hình quạt tròn biểu diễn tỉ lệ các phần trong tổng thể (tổng là 100%).' : t === 'd' ? 'Biểu đồ đoạn thẳng cho thấy rõ xu thế tăng, giảm của đại lượng theo thời gian.' : 'Biểu đồ cột kép đặt hai cột của hai tập dữ liệu cạnh nhau nên dễ so sánh.'} Chọn ${ABCD[idx]}.` };
};
// 4. Đọc biểu đồ cột (không ghi số trên cột)
T[4] = (n, idx) => {
  const C = pick(BARS), { cats, st, ys, sc } = barData(C);
  if (!uniq(ys)) return null;
  const j = int(0, cats.length - 1), others = cats.map((_, i) => i).filter((i) => i !== j);
  const q = numQ(ys[j], [...shuffle(others).slice(0, 2).map((i) => ys[i]), ys[j] + pick([-1, 1]) * st, ys[j] + st, ys[j] - st].filter((x) => x > 0), idx, ` ${C.unit}`); if (!q) return null;
  return { ...q, _mkey: `${C.title},${cats},${ys},${j}`, image: imgPath(n, 4), _fig: () => save(n, 4, barSVG(C.title, cats, [{ ys }], C.yName, C.xName, sc, false)),
    verify: `[${ys}][${j}]`,
    prompt: `Biểu đồ cột ở hình bên biểu diễn ${low(C.title)}. Theo biểu đồ, ${C.what(cats[j])} là`,
    explanation: `Mỗi vạch chia trên trục đứng ứng với $${st}$ ${C.unit}. Đỉnh cột "${cats[j]}" ngang vạch $${ys[j]}$, nên ${C.what(cats[j])} là $${ys[j]}$ ${C.unit}.` };
};
// 5. Biểu đồ tranh (5.4)
const PICT = [['Số học sinh lớp 8A tham gia các câu lạc bộ', ['Tiếng Anh', 'Võ thuật', 'Nghệ thuật', 'Bóng rổ'], 'bạn', (c) => `số học sinh tham gia câu lạc bộ ${c}`],
  ['Số học sinh được khen thưởng của các lớp', ['8A', '8B', '8C', '8D'], 'bạn', (c) => `số học sinh lớp ${c} được khen thưởng`],
  ['Số cây xanh các tổ trồng được', ['Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4'], 'cây', (c) => `số cây ${low(c)} trồng được`],
  ['Số bạn chọn mỗi môn thể thao yêu thích', ['Bóng đá', 'Cầu lông', 'Bơi lội', 'Cờ vua'], 'bạn', (c) => `số bạn chọn môn ${low(c)}`]];
T[5] = (n, idx) => {
  const [title, cats, who, ask] = pick(PICT), k = pick([2, 4, 6, 10]), v = cats.map(() => int(3, 13) / 2);
  if (!uniq(v)) return null;
  const j = int(0, 3), cnt = v.map((x) => x * k), others = [0, 1, 2, 3].filter((i) => i !== j);
  const icons = Math.ceil(v[j]);
  const q = numQ(cnt[j], [icons, v[j] * k + k / 2 * (v[j] % 1 ? 1 : -1), cnt[pick(others)], icons * k, cnt[j] + k], idx); if (!q) return null;
  return { ...q, _mkey: `${title},${v},${k},${j}`, image: imgPath(n, 5), _fig: () => save(n, 5, pictoSVG(title, cats.map((c, i) => [c, v[i]]), k, who)),
    verify: `${k}*[${v}][${j}]`,
    prompt: `Biểu đồ tranh ở hình bên biểu diễn ${low(title)}. Theo biểu đồ, ${ask(cats[j])} là`,
    explanation: `Mỗi biểu tượng (cả hình tròn) ứng với $${k}$ ${who}, nửa biểu tượng ứng với $${k / 2}$ ${who}. Dòng "${cats[j]}" có ${Math.floor(v[j])} biểu tượng${v[j] % 1 ? ' và nửa biểu tượng' : ''}, nên ${ask(cats[j])} là $${tx(v[j])} \\cdot ${k} = ${cnt[j]}$. Phương án $${icons}$ chỉ đếm số biểu tượng.` };
};
// 6. Gốc trục đứng khác 0 (Bài 20, Ví dụ 1; 5.10)
const BASE = [
  { title: 'Tiền bán phế liệu của các bạn trong nhóm', cats: () => sample(NAMES, 5), yName: 'Số tiền (nghìn đồng)', xName: 'Tên', lo: 200, st: 20, noun: (c) => `số tiền của ${c}` },
  { title: 'Món ăn Việt Nam được ưa thích', cats: () => sample(['Phở', 'Nem', 'Bánh mì', 'Bún chả', 'Cơm tấm', 'Bánh xèo'], 4), yName: 'Số lượt bình chọn', xName: 'Món ăn', lo: 900, st: 10, noun: (c) => `số lượt bình chọn món ${c}` },
  { title: 'Doanh thu trong tháng của các cửa hàng', cats: () => ['Cửa hàng 1', 'Cửa hàng 2', 'Cửa hàng 3', 'Cửa hàng 4'], yName: 'Doanh thu (triệu đồng)', xName: 'Cửa hàng', lo: 100, st: 10, noun: (c) => `doanh thu của ${low(c)}` },
  { title: 'Số học sinh dự thi của các trường', cats: () => ['Trường A', 'Trường B', 'Trường C', 'Trường D'], yName: 'Số học sinh', xName: 'Trường', lo: 300, st: 10, noun: (c) => `số học sinh dự thi của ${low(c)}` },
];
const frac = (a, b) => { const g = gcd(a, b); return b / g === 1 ? `${a / g}` : R`\dfrac{${a / g}}{${b / g}}`; };
T[6] = (n, idx) => {
  const C = pick(BASE), cats = C.cats(), k = pick([2, 3]), h = int(1, k === 2 ? 3 : 2);
  const u = cats.map(() => int(1, 7)); const pi = int(0, cats.length - 1); let qi = int(0, cats.length - 1); if (qi === pi) return null;
  u[pi] = k * h; u[qi] = h; if (!uniq(u)) return null;
  const ys = u.map((x) => C.lo + x * C.st), P = ys[pi], Q = ys[qi], who = pick(NAMES);
  const cand = [[frac(P, Q), P / Q], [String(k), k], [frac(Q, P), Q / P], [frac(P - Q, Q), (P - Q) / Q]];
  if (new Set(cand.map((x) => x[1].toFixed(9))).size < 4) return null;
  const o = place(cand[0], cand.slice(1), idx); if (!o) return null;
  return { options: o.map((x) => `$${x[0]}$`), answer: idx, _mkey: `${C.title},${cats},${ys},${pi},${qi}`, image: imgPath(n, 6),
    _fig: () => save(n, 6, barSVG(C.title, cats, [{ ys }], C.yName, C.xName, [C.lo, C.lo + 8 * C.st, C.st], true)),
    verify: `(()=>{const y=[${ys}];const r=y[${pi}]/y[${qi}];return [${o.map((x) => x[1])}].findIndex(v=>Math.abs(v-r)<1e-9);})()`,
    prompt: `Biểu đồ ở hình bên biểu diễn ${low(C.title)}. Bạn ${who} nhận xét: "Cột ${cats[pi]} cao gấp ${k === 2 ? 'đôi' : 'ba lần'} cột ${cats[qi]}". Thực tế, ${C.noun(cats[pi])} gấp bao nhiêu lần ${C.noun(cats[qi])}?`,
    explanation: R`Gốc của trục đứng là $${C.lo}$ (khác $0$) nên tỉ lệ chiều cao hai cột không bằng tỉ lệ hai số liệu. Đọc biểu đồ: ${C.noun(cats[pi])} là $${P}$, ${C.noun(cats[qi])} là $${Q}$. Tỉ số: $\dfrac{${P}}{${Q}} = ${frac(P, Q)}$. Phương án $${k}$ là tỉ lệ chiều cao hai cột ($${P} - ${C.lo} = ${P - C.lo}$ so với $${Q} - ${C.lo} = ${Q - C.lo}$), không phải tỉ lệ số liệu.` };
};
// 7. Khoảng thời gian tăng nhiều nhất (biểu đồ đoạn thẳng)
T[7] = (n, idx) => {
  const C = pick(LINES), k = 6, xs = YEARS(k), ys = randVals(C, k);
  const d = ys.slice(1).map((y, i) => y - ys[i]), mx = Math.max(...d); if (mx <= 0 || d.filter((x) => x === mx).length > 1 || d.filter((x) => x > 0).length < 2) return null;
  const j = d.indexOf(mx);
  if (ys[j + 1] === Math.max(...ys) && pick([0, 1])) return null;
  const lab = (i) => `Từ năm ${xs[i]} đến năm ${xs[i + 1]}.`;
  const q = textQ(lab(j), shuffle([0, 1, 2, 3, 4].filter((i) => i !== j)).map(lab), idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${xs},${ys}`, image: imgPath(n, 7), _fig: () => save(n, 7, lineSVG(C.title, xs, [{ ys }], C.yName, 'Năm')),
    verify: `(()=>{const y=[${ys}],x=${JSON.stringify(xs)};const d=y.slice(1).map((v,i)=>v-y[i]);const j=d.indexOf(Math.max(...d));return ${JSON.stringify(q._opts)}.indexOf('Từ năm '+x[j]+' đến năm '+x[j+1]+'.');})()`,
    prompt: `Biểu đồ ở hình bên biểu diễn ${C.noun} từ năm ${xs[0]} đến năm ${xs[k - 1]}. Trong khoảng thời gian nào sau đây, ${C.noun} tăng nhiều nhất so với năm liền trước?`,
    explanation: R`Mức thay đổi so với năm liền trước: ${d.map((x, i) => `năm ${xs[i + 1]}: $${x > 0 ? '+' : ''}${x}$`).join('; ')} (${C.unit}). Tăng nhiều nhất là $${mx}$ ${C.unit}, từ năm ${xs[j]} đến năm ${xs[j + 1]}.` };
};
// 8. Biểu đồ quạt + tổng số → số lượng (5.9, 5.13)
T[8] = (n, idx) => {
  const C = pick(PIES), k = C.cats.length, p = comp(k, 5, 10), N = 20 * int(5, 25); if (!p || !uniq(p)) return null;
  const j = int(0, k - 1), o = pick([...Array(k).keys()].filter((i) => i !== j)), c = p.map((x) => (N * x) / 100);
  const q = numQ(c[j], [p[j], c[o], N - c[j], c[j] * 2], idx, ` ${C.unit}`); if (!q) return null;
  return { ...q, _mkey: `${C.title},${p},${N},${j}`, image: imgPath(n, 8), _fig: () => save(n, 8, pieSVG(C.title, C.cats.map((x, i) => [x, p[i]]))),
    verify: `${N}*[${p}][${j}]/100`,
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}. Biết ${C.tot(N)}. ${up(C.ask(C.cats[j]))} là`,
    explanation: R`"${C.cats[j]}" chiếm $${p[j]}\%$. Vậy ${C.ask(C.cats[j])} là $${N} \cdot ${p[j]}\% = \dfrac{${N} \cdot ${p[j]}}{100} = ${c[j]}$ (${C.unit}). Phương án $${p[j]}$ lấy nhầm tỉ lệ phần trăm làm số lượng.` };
};
// 9. Cột kép: chênh lệch lớn nhất (5.6, 5.14)
T[9] = (n, idx) => {
  const C = pick(DBL), a = C.cats.map(() => int(C.lo, C.hi)), b = C.cats.map(() => int(C.lo, C.hi));
  const d = a.map((v, i) => Math.abs(v - b[i])), mx = Math.max(...d); if (d.filter((x) => x === mx).length > 1 || d.some((x) => x === 0)) return null;
  const j = d.indexOf(mx), big = [...a, ...b].indexOf(Math.max(...a, ...b)) % C.cats.length; if (big === j && pick([0, 1, 2])) return null;
  const wr = C.cats.filter((_, i) => i !== j);
  const lab = (c) => up(C.catW(c)) + '.';
  const extra = C.cats.length === 3 ? ['Chênh lệch ở mọi ' + low(C.xName) + ' đều bằng nhau.'] : [];
  const q = textQ(lab(C.cats[j]), [...wr.map(lab), ...extra], idx); if (!q) return null;
  const [lo, hi, st] = scale([...a, ...b], true);
  return { ...q, _mkey: `${C.title},${a},${b}`, image: imgPath(n, 9), _fig: () => save(n, 9, barSVG(C.title, C.cats, [{ name: C.s[0], ys: a }, { name: C.s[1], ys: b }], C.yName, C.xName, [lo, hi, st], true)),
    verify: `(()=>{const a=[${a}],b=[${b}],c=${JSON.stringify(C.cats.map(lab))};const d=a.map((v,i)=>Math.abs(v-b[i]));return ${JSON.stringify(q._opts)}.indexOf(c[d.indexOf(Math.max(...d))]);})()`,
    prompt: `Biểu đồ cột kép ở hình bên biểu diễn ${low(C.title)}. Ở ${low(C.xName)} nào, số liệu của ${C.sw[0]} và của ${C.sw[1]} chênh lệch nhau nhiều nhất?`,
    explanation: R`Chênh lệch ở từng ${low(C.xName)}: ${C.cats.map((c, i) => `${C.catW(c)}: $${Math.max(a[i], b[i])} - ${Math.min(a[i], b[i])} = ${d[i]}$`).join('; ')}. Lớn nhất là $${mx}$ ở ${C.catW(C.cats[j])}.` };
};
// 10. Quạt bị che một phần + tổng số
T[10] = (n, idx) => {
  const C = pick(pies4), k = C.cats.length, p = comp(k, 5, 10), N = 20 * int(5, 25); if (!p || !uniq(p)) return null;
  const mi = int(0, k - 1), c = p.map((x) => (N * x) / 100), rest = 100 - p[mi];
  const q = numQ(c[mi], [p[mi], (N * rest) / 100, c[(mi + 1) % k], N - c[(mi + 2) % k]], idx, ` ${C.unit}`); if (!q) return null;
  return { ...q, _mkey: `${C.title},${p},${N},${mi}`, image: imgPath(n, 10), _fig: () => save(n, 10, pieSVG(C.title, C.cats.map((x, i) => [x, p[i], i === mi ? '?' : undefined]))),
    verify: `(()=>{const p=[${p}];const m=100-p.filter((_,i)=>i!==${mi}).reduce((s,x)=>s+x,0);return ${N}*m/100;})()`,
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}, trong đó tỉ lệ của nhóm "${C.cats[mi]}" bị che (dấu "?"). Biết ${C.tot(N)}. ${up(C.ask(C.cats[mi]))} là`,
    explanation: R`Nhóm "${C.cats[mi]}" chiếm $100\% - (${p.filter((_, i) => i !== mi).map((x) => R`${x}\%`).join(' + ')}) = ${p[mi]}\%$. Vậy ${C.ask(C.cats[mi])} là $${N} \cdot ${p[mi]}\% = ${c[mi]}$ (${C.unit}). Phương án $${(N * rest) / 100}$ là tổng của ba nhóm còn lại.` };
};
// 11. Phiếu hỏi được chọn nhiều phương án (Luyện tập chung, Ví dụ 1)
const MULTI = [['Em lo lắng điều gì khi mùa thi đến gần?', ['Không đủ thời gian ôn tập', 'Bị áp lực điểm số', 'Mất ngủ']],
  ['Em thích tham gia hoạt động nào trong dịp hè?', ['Học bơi', 'Đi du lịch', 'Đọc sách']],
  ['Em thường dùng điện thoại để làm gì?', ['Học trực tuyến', 'Xem phim', 'Chơi trò chơi']],
  ['Em muốn căng tin bán thêm món nào?', ['Bánh mì', 'Sữa chua', 'Hoa quả']],
  ['Em muốn trường tổ chức hoạt động ngoại khóa nào?', ['Cắm trại', 'Tham quan bảo tàng', 'Hội thao']]];
T[11] = (n, idx) => {
  const [ques, ch] = pick(MULTI), N = pick([200, 250, 400, 500]), pp = [0, 1, 2].map(() => 2 * int(15, 40));
  if (!uniq(pp) || sum(pp) <= 100) return null;
  const cnt = pp.map((x) => (N * x) / 100), S = sum(cnt), j = int(0, 2), pS = (cnt[j] * 100) / S; if (!Number.isInteger(pS)) return null;
  const who = pick(NAMES), L = ['A', 'B', 'C'];
  const cand = [[`Biểu đồ cột; $${pp[j]}\\%$.`], [`Biểu đồ hình quạt tròn; $${pp[j]}\\%$.`], [`Biểu đồ cột; $${pS}\\%$.`], [`Biểu đồ hình quạt tròn; $${pS}\\%$.`]];
  const o = place(cand[0], cand.slice(1), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _mkey: `${ques},${N},${pp},${j}`,
    verify: `(()=>{const c=[${cnt}],N=${N};const p=c[${j}]*100/N;return ${JSON.stringify(o.map((x) => x[0]))}.findIndex(s=>s.startsWith('Biểu đồ cột')&&s.includes('$'+p+'\\\\%'));})()`,
    prompt: `Bạn ${who} phát phiếu hỏi "${ques} (Có thể chọn nhiều phương án)" cho $${N}$ bạn với ba lựa chọn: A. ${ch[0]}; B. ${ch[1]}; C. ${ch[2]}. Kết quả có $${cnt[0]}$ lựa chọn A, $${cnt[1]}$ lựa chọn B và $${cnt[2]}$ lựa chọn C. Để biểu diễn tỉ lệ số bạn đã chọn mỗi phương án so với số bạn được hỏi, ${who} nên dùng loại biểu đồ nào và tỉ lệ số bạn chọn phương án ${L[j]} là bao nhiêu?`,
    explanation: R`Tổng số lựa chọn là $${cnt.join(' + ')} = ${S} > ${N}$ vì mỗi bạn có thể chọn nhiều phương án, nên các tỉ lệ cộng lại vượt $100\%$: không dùng biểu đồ hình quạt tròn mà dùng biểu đồ cột. Tỉ lệ số bạn chọn ${L[j]}: $\dfrac{${cnt[j]}}{${N}} \cdot 100\% = ${pp[j]}\%$. Phương án $${pS}\%$ chia nhầm cho tổng số lựa chọn $${S}$.` };
};
// 12. Cột kép nam/nữ → tỉ lệ phần trăm trong cả lớp (Bảng 5.2)
const MF = [{ title: 'Cỡ áo của học sinh lớp', cats: ['Cỡ S', 'Cỡ M', 'Cỡ L'], xName: 'Cỡ áo', what: (c) => `mặc ${low(c)}` },
  { title: 'Phương tiện đến trường của học sinh lớp', cats: ['Đi bộ', 'Xe đạp', 'Bố mẹ đưa'], xName: 'Phương tiện', what: (c) => ({ 'Đi bộ': 'đi bộ đến trường', 'Xe đạp': 'đi xe đạp đến trường', 'Bố mẹ đưa': 'được bố mẹ đưa đến trường' })[c] },
  { title: 'Môn thể thao yêu thích của học sinh lớp', cats: ['Bóng đá', 'Cầu lông', 'Bơi lội'], xName: 'Môn thể thao', what: (c) => `yêu thích môn ${low(c)} nhất` }];
T[12] = (n, idx) => {
  const C = pick(MF), cl = pick(CLS), tot = pick([25, 40, 50]), f = 100 / tot;
  const a = C.cats.map(() => int(2, 12)), b = C.cats.map(() => int(2, 12)); if (sum(a) + sum(b) !== tot) return null;
  const j = int(0, 2), o2 = (j + 1 + int(0, 1)) % 3, p = (a[j] + b[j]) * f;
  if (![p, a[j] * f, b[j] * f, (a[o2] + b[o2]) * f].every(Number.isInteger)) return null;
  const q = numQ(p, [a[j] * f, b[j] * f, (a[o2] + b[o2]) * f, a[j] + b[j]], idx); if (!q) return null;
  q.options = q.options.map((s) => s.replace(/\$$/, R`\%$`));
  const [lo, hi, st] = scale([...a, ...b], true);
  return { ...q, _mkey: `${C.title},${a},${b},${j}`, image: imgPath(n, 12),
    _fig: () => save(n, 12, barSVG(`${C.title} ${cl}`, C.cats, [{ name: 'Nam', ys: a }, { name: 'Nữ', ys: b }], 'Số học sinh', C.xName, [lo, hi, st], true)),
    verify: `(()=>{const a=[${a}],b=[${b}];return (a[${j}]+b[${j}])*100/(a.reduce((s,x)=>s+x,0)+b.reduce((s,x)=>s+x,0));})()`,
    prompt: `Biểu đồ cột kép ở hình bên biểu diễn ${low(C.title)} ${cl} (mỗi học sinh chỉ được tính ở một nhóm). Số học sinh ${C.what(C.cats[j])} chiếm bao nhiêu phần trăm số học sinh cả lớp ${cl}?`,
    explanation: R`Số học sinh cả lớp: $(${a.join(' + ')}) + (${b.join(' + ')}) = ${tot}$. Số học sinh ${C.what(C.cats[j])}: $${a[j]} + ${b[j]} = ${a[j] + b[j]}$ (cả nam và nữ). Tỉ lệ: $\dfrac{${a[j] + b[j]}}{${tot}} \cdot 100\% = ${p}\%$. Phương án $${a[j] * f}\%$ chỉ tính học sinh nam.` };
};
// 13. Đúng/Sai: bảng hai dòng (5.27, Bảng 5.2)
T[13] = (n, pat) => {
  const C = pick(TWO), [ta, tb, tc, td] = pat, k = C.cats.length;
  const r0 = C.cats.map(() => int(C.lo, C.hi)), r1v = C.cats.map(() => int(C.lo, C.hi)); if (!uniq(r0)) return null;
  const vals = [r0, r1v], ri = int(0, 1), ci = int(0, k - 1), shownB = tb ? vals[ri][ci] : vals[1 - ri][ci]; if (!tb && shownB === vals[ri][ci]) return null;
  const mx = r0.indexOf(Math.max(...r0)), cc = tc ? mx : pick([...Array(k).keys()].filter((i) => i !== mx));
  return { answer: pat, _mkey: `${C.head},${r0},${r1v},${ri},${ci}`, image: imgPath(n, 13), _fig: () => save(n, 13, tableSVG(C.head, C.cats, [[C.rows[0], r0], [C.rows[1], r1v]])),
    prompt: `${C.intro}. Xét tính đúng, sai của các khẳng định sau.`,
    options: [`a) Để ${C.cmp}, nên dùng ${ta ? 'biểu đồ cột kép' : 'biểu đồ hình quạt tròn'}.`, `b) ${C.cell(C.rows[ri], C.cats[ci], shownB)}`,
      `c) ${C.most(C.rows[0], C.cats[cc])}`, `d) Để ${C.ratio(C.rows[0])}, nên dùng ${td ? 'biểu đồ hình quạt tròn' : 'biểu đồ đoạn thẳng'}.`],
    verify: `(()=>{const v=[[${r0}],[${r1v}]];return [${ta},v[${ri}][${ci}]===${shownB},v[0].indexOf(Math.max(...v[0]))===${cc},${td}];})()`,
    explanation: `a) ${TF(ta)}. Muốn so sánh hai tập dữ liệu (hai dòng của bảng) ở từng ${C.colW} thì dùng biểu đồ cột kép; biểu đồ hình quạt tròn chỉ biểu diễn tỉ lệ các phần trong một tổng thể. b) ${TF(tb)}. Đọc bảng: ${C.cell(C.rows[ri], C.cats[ci], vals[ri][ci]).replace(/\.$/, '')}. c) ${TF(tc)}. Dòng "${C.rows[0]}": ${C.cats.map((c, i) => `${c}: $${r0[i]}$`).join('; ')}; lớn nhất là ${C.cats[mx]}. d) ${TF(td)}. Biểu diễn tỉ lệ các phần trong tổng thể thì dùng biểu đồ hình quạt tròn; biểu đồ đoạn thẳng dùng cho sự thay đổi theo thời gian.` };
};
// 14. Đúng/Sai thực tế: biểu đồ quạt + tổng số (5.13, Ví dụ 3)
T[14] = (n, pat) => {
  const C = pick(pies4), k = C.cats.length, p = comp(k, 5, 10), N = 20 * int(5, 25), [ta, tb, tc, td] = pat; if (!p || !uniq(p)) return null;
  const c = p.map((x) => (N * x) / 100), mx = p.indexOf(Math.max(...p));
  const ia = ta ? mx : pick([...Array(k).keys()].filter((i) => i !== mx));
  const ib = int(0, k - 1), vb = tb ? c[ib] : c[ib] + pick([-1, 1]) * N / 20; if (vb <= 0) return null;
  const [i1, i2] = sample([...Array(k).keys()], 2), dif = Math.abs(c[i1] - c[i2]), hiI = c[i1] > c[i2] ? i1 : i2, loI = hiI === i1 ? i2 : i1, vc = tc ? dif : dif + N / 10;
  const pairs = []; for (let x = 0; x < k; x++) for (let y = x + 1; y < k; y++) if (p[x] + p[y] !== 50 && (p[x] + p[y] > 50) === td) pairs.push([x, y]);
  if (!pairs.length) return null; const [d1, d2] = pick(pairs);
  return { answer: pat, _mkey: `${C.title},${p},${N}`, image: imgPath(n, 14), _fig: () => save(n, 14, pieSVG(C.title, C.cats.map((x, i) => [x, p[i]]))),
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}. Biết ${C.tot(N)}. Xét tính đúng, sai của các khẳng định sau.`,
    options: [`a) Nhóm "${C.cats[ia]}" chiếm tỉ lệ lớn nhất.`, R`b) ${up(C.ask(C.cats[ib]))} là $${vb}$ ${C.unit}.`,
      R`c) ${up(C.ask(C.cats[hiI]))} nhiều hơn ${C.ask(C.cats[loI])} là $${vc}$ ${C.unit}.`, `d) Hai nhóm "${C.cats[d1]}" và "${C.cats[d2]}" chiếm hơn một nửa tổng thể.`],
    verify: `(()=>{const p=[${p}];const c=p.map(x=>${N}*x/100);return [p.indexOf(Math.max(...p))===${ia},c[${ib}]===${vb},c[${hiI}]-c[${loI}]===${vc},p[${d1}]+p[${d2}]>50];})()`,
    explanation: R`a) ${TF(ta)}. Tỉ lệ lớn nhất là $${p[mx]}\%$ của nhóm "${C.cats[mx]}". b) ${TF(tb)}. $${N} \cdot ${p[ib]}\% = ${c[ib]}$ (${C.unit}). c) ${TF(tc)}. $${N} \cdot ${p[hiI]}\% - ${N} \cdot ${p[loI]}\% = ${c[hiI]} - ${c[loI]} = ${dif}$ (${C.unit}). d) ${TF(td)}. $${p[d1]}\% + ${p[d2]}\% = ${p[d1] + p[d2]}\%$, ${p[d1] + p[d2] > 50 ? 'lớn hơn' : 'nhỏ hơn'} $50\%$.` };
};
// 15. Đúng/Sai thực tế: hai đường trên cùng biểu đồ (Ví dụ 4, Luyện tập chung Ví dụ 2)
const TWOL = [['Số lượt khách du lịch đến hai điểm tham quan', ['Điểm A', 'Điểm B'], 'Lượt khách (nghìn lượt)', 'số lượt khách'],
  ['Doanh thu của hai cửa hàng', ['Cửa hàng 1', 'Cửa hàng 2'], 'Doanh thu (triệu đồng)', 'doanh thu'],
  ['Số học sinh đăng kí hai câu lạc bộ', ['CLB Bóng rổ', 'CLB Cờ vua'], 'Số học sinh', 'số học sinh đăng kí'],
  ['Sản lượng lúa của hai hợp tác xã', ['HTX Hòa Bình', 'HTX Thắng Lợi'], 'Sản lượng (tấn)', 'sản lượng lúa']];
T[15] = (n, pat) => {
  const [title, nm, yName, what] = pick(TWOL), xs = YEARS(6), [ta, tb, tc, td] = pat;
  const a = [int(20, 35)]; for (let i = 1; i < 6; i++) a.push(a[i - 1] + int(2, 9));
  const b = [int(45, 70)]; for (let i = 1; i < 6; i++) b.push(b[i - 1] - int(2, 9));
  if (b[5] < 10 || !(a[0] < b[0] && a[5] > b[5]) || a.some((v, i) => Math.abs(v - b[i]) < 3)) return null;
  const up1 = pick([0, 1]); // a) nói về đường nào
  const sa = sum(a), sb = sum(b); if (sa === sb) return null;
  const m = a.filter((v, i) => v > b[i]).length, mS = tb ? m : m + pick([-1, 1]); if (mS < 0 || mS > 6) return null;
  const d = a.map((v, i) => Math.abs(v - b[i])), mx = Math.max(...d); if (d.filter((x) => x === mx).length > 1) return null;
  const jm = d.indexOf(mx), jc = tc ? jm : pick([0, 1, 2, 3, 4, 5].filter((i) => i !== jm));
  const aBig = sa > sb, dClaim = td ? aBig : !aBig;
  return { answer: pat, _mkey: `${title},${a},${b}`, image: imgPath(n, 15), _fig: () => save(n, 15, lineSVG(title, xs, [{ name: nm[0], ys: a }, { name: nm[1], ys: b }], yName, 'Năm')),
    prompt: `Biểu đồ ở hình bên biểu diễn ${low(title)} từ năm ${xs[0]} đến năm ${xs[5]}. Xét tính đúng, sai của các khẳng định sau.`,
    options: [`a) Từ năm ${xs[0]} đến năm ${xs[5]}, ${what} của ${nm[up1]} có xu hướng ${(up1 === 0) === ta ? 'tăng' : 'giảm'}.`,
      `b) Có đúng ${mS} năm ${what} của ${nm[0]} lớn hơn của ${nm[1]}.`,
      `c) Năm ${xs[jc]} là năm ${what} của ${nm[0]} và ${nm[1]} chênh lệch nhau nhiều nhất.`,
      `d) Tính chung cả sáu năm, tổng ${what} của ${nm[0]} ${dClaim ? 'lớn hơn' : 'nhỏ hơn'} của ${nm[1]}.`],
    verify: `(()=>{const a=[${a}],b=[${b}];const y=${up1}===0?a:b,w=${JSON.stringify((up1 === 0) === ta ? 'tăng' : 'giảm')};const inc=y.every((v,i)=>i===0||v>y[i-1]),dec=y.every((v,i)=>i===0||v<y[i-1]);const d=a.map((v,i)=>Math.abs(v-b[i]));const s=x=>x.reduce((p,q)=>p+q,0);return [w==='tăng'?inc:dec,a.filter((v,i)=>v>b[i]).length===${mS},d.indexOf(Math.max(...d))===${jc},(s(a)>s(b))===${dClaim}];})()`,
    explanation: R`a) ${TF(ta)}. Đường của ${nm[0]} đi lên từ trái sang phải (xu hướng tăng), đường của ${nm[1]} đi xuống (xu hướng giảm). b) ${TF(tb)}. ${nm[0]} lớn hơn ${nm[1]} ở các năm ${xs.filter((_, i) => a[i] > b[i]).join(', ')}: có ${m} năm. c) ${TF(tc)}. Chênh lệch từng năm: ${xs.map((x, i) => `${x}: $${d[i]}$`).join('; ')}; lớn nhất vào năm ${xs[jm]}. d) ${TF(td)}. Tổng của ${nm[0]}: $${a.join(' + ')} = ${sa}$; của ${nm[1]}: $${b.join(' + ')} = ${sb}$; ${nm[0]} ${aBig ? 'lớn hơn' : 'nhỏ hơn'}.` };
};
// 16. Đúng/Sai: hai biểu đồ cùng dữ liệu, gốc trục khác nhau (Bài 20, LT1; 5.11; 5.24)
const PAIR = [
  { title: 'Món ăn Việt Nam được ưa thích', cats: () => sample(['Phở', 'Nem', 'Bánh mì', 'Bún chả', 'Cơm tấm'], 3), yName: 'Số lượt bình chọn', xName: 'Món ăn', lo: 950, st: 5, noun: (c) => `số lượt bình chọn món ${c}`, u: 'lượt' },
  { title: 'Số học sinh dự thi của ba trường', cats: () => ['Trường A', 'Trường B', 'Trường C'], yName: 'Số học sinh', xName: 'Trường', lo: 400, st: 10, noun: (c) => `số học sinh dự thi của ${low(c)}`, u: 'học sinh' },
  { title: 'Doanh thu của ba cửa hàng', cats: () => ['Cửa hàng 1', 'Cửa hàng 2', 'Cửa hàng 3'], yName: 'Doanh thu (triệu đồng)', xName: 'Cửa hàng', lo: 200, st: 10, noun: (c) => `doanh thu của ${low(c)}`, u: 'triệu đồng' },
  { title: 'Số lượt khách tham quan trong ba tháng', cats: () => ['Tháng 6', 'Tháng 7', 'Tháng 8'], yName: 'Lượt khách (nghìn lượt)', xName: 'Tháng', lo: 60, st: 2, noun: (c) => `số lượt khách ${low(c)}`, u: 'nghìn lượt' },
];
T[16] = (n, pat) => {
  const C = pick(PAIR), cats = C.cats(), [ta, tb, tc, td] = pat, k = pick([2, 3]), h = int(1, 2);
  const u = [0, 0, 0], pi = int(0, 2), qi = (pi + int(1, 2)) % 3, ri = 3 - pi - qi; u[pi] = k * h; u[qi] = h; u[ri] = int(1, 6); if (!uniq(u)) return null;
  const ys = u.map((x) => C.lo + x * C.st), P = ys[pi], Q = ys[qi], dif = P - Q, vc = tc ? dif : dif + C.st, kd = td ? k : k + 1;
  const scB = scale(ys, true);
  const draw = () => {
    const A = barSVG(C.title, cats, [{ ys }], C.yName, C.xName, [C.lo, C.lo + 7 * C.st, C.st], true, 480, 340), Bc = barSVG(C.title, cats, [{ ys }], C.yName, C.xName, scB, true, 480, 340);
    save(n, 16, svgWrap(980, 380, nest(0, 0, A) + nest(500, 0, Bc) + `<text x="240" y="368" text-anchor="middle" font-style="italic" font-size="17">a)</text><text x="740" y="368" text-anchor="middle" font-style="italic" font-size="17">b)</text>`));
  };
  return { answer: pat, _mkey: `${C.title},${cats},${ys}`, image: imgPath(n, 16), _fig: draw,
    prompt: `Hai biểu đồ a) và b) ở hình bên cùng biểu diễn ${low(C.title)}. Xét tính đúng, sai của các khẳng định sau.`,
    options: [`a) Hai biểu đồ biểu diễn ${ta ? 'cùng một' : 'hai'} dãy số liệu${ta ? '' : ' khác nhau'}.`,
      `b) Trong biểu đồ ${tb ? 'b)' : 'a)'}, tỉ lệ chiều cao của cột ${cats[pi]} và cột ${cats[qi]} bằng tỉ lệ hai số liệu mà hai cột đó biểu diễn.`,
      R`c) ${up(C.noun(cats[pi]))} nhiều hơn ${C.noun(cats[qi])} là $${vc}$ ${C.u}.`,
      `d) Trong biểu đồ a), cột ${cats[pi]} cao gấp ${kd} lần cột ${cats[qi]}.`],
    verify: `(()=>{const y=[${ys}],lo=${C.lo};return [${ta},${tb},y[${pi}]-y[${qi}]===${vc},(y[${pi}]-lo)/(y[${qi}]-lo)===${kd}];})()`,
    explanation: R`a) ${TF(ta)}. Hai biểu đồ ghi cùng các số liệu ${cats.map((c, i) => `${c}: $${ys[i]}$`).join('; ')}, chỉ khác thang chia trục đứng. b) ${TF(tb)}. Biểu đồ b) có gốc trục đứng là $0$ nên tỉ lệ chiều cao cột bằng tỉ lệ số liệu; biểu đồ a) có gốc là $${C.lo}$ (khác $0$) nên tỉ lệ chiều cao cột không bằng tỉ lệ số liệu. c) ${TF(tc)}. $${P} - ${Q} = ${dif}$ (${C.u}). d) ${TF(td)}. Trong biểu đồ a), chiều cao cột tính từ vạch $${C.lo}$: $${P} - ${C.lo} = ${P - C.lo}$ và $${Q} - ${C.lo} = ${Q - C.lo}$, nên cột ${cats[pi]} cao gấp $${k}$ lần cột ${cats[qi]}, dù số liệu chỉ gấp $${frac(P, Q)}$ lần.` };
};
// 17. Trả lời ngắn: lập bảng từ dãy dữ liệu (5.26)
T[17] = (n) => {
  const L = ['A', 'B', 'C', 'D', 'E'], N = int(20, 26), w = shuffle([5, 4, 2, 1, 1]);
  const list = Array.from({ length: N }, () => { let r = rnd() * 13; for (let i = 0; i < 5; i++) { r -= w[i]; if (r < 0) return L[i]; } return 'E'; });
  const j = int(0, 4), ans = list.filter((x) => x === L[j]).length; if (ans < 2) return null;
  const who = pick(NAMES);
  return { answer: [String(ans)], _mkey: list.join(''),
    verify: `${JSON.stringify(list)}.filter(x=>x===${JSON.stringify(L[j])}).length`,
    prompt: `Khối 8 tổ chức giải bóng đá với 5 đội là đội các lớp 8A, 8B, 8C, 8D, 8E (kí hiệu lần lượt là A, B, C, D, E). Bạn ${who} hỏi $${N}$ bạn dự đoán đội vô địch và thu được kết quả: ${list.join(', ')}. Khi lập bảng thống kê số lượt dự đoán vô địch cho mỗi đội, số lượt dự đoán đội ${L[j]} vô địch là bao nhiêu?`,
    explanation: R`Đếm trong dãy: ${L.map((x) => `${x}: $${list.filter((y) => y === x).length}$`).join('; ')} (tổng $${N}$). Đội ${L[j]} có $${ans}$ lượt dự đoán vô địch.` };
};
// 18. Trả lời ngắn: tổng từ biểu đồ cột
T[18] = (n) => {
  const C = pick(BARS), { cats, st, ys, sc } = barData(C), ans = sum(ys); if (ans > 999) return null;
  return { answer: [String(ans)], _mkey: `${C.title},${cats},${ys}`, image: imgPath(n, 18), _fig: () => save(n, 18, barSVG(C.title, cats, [{ ys }], C.yName, C.xName, sc, false)),
    verify: `[${ys}].reduce((s,x)=>s+x,0)`,
    prompt: `Biểu đồ cột ở hình bên biểu diễn ${low(C.title)}. Tính ${C.all} (đơn vị: ${C.unit}).`,
    explanation: R`Mỗi vạch chia ứng với $${st}$ ${C.unit}. Đọc biểu đồ: ${cats.map((c, i) => `${c}: $${ys[i]}$`).join('; ')}. Tổng: $${ys.join(' + ')} = ${ans}$ (${C.unit}).` };
};
// 19. Trả lời ngắn: bảng → tỉ lệ phần trăm (Bài 19, Ví dụ 2)
T[19] = (n) => {
  const C = pick(PIES), k = C.cats.length, N = pick([40, 50, 200, 250, 400, 500]), p = comp(k, N === 40 ? 5 : 2, 10); if (!p || !uniq(p)) return null;
  if (C.unit === 'kg' && N < 200) return null;
  const c = p.map((x) => (N * x) / 100); if (c.some((x) => !Number.isInteger(x))) return null;
  const j = int(0, k - 1), head = { kg: 'Khối lượng (kg)', cuốn: 'Số cuốn', 'học sinh': 'Số học sinh', 'khách hàng': 'Số khách hàng', người: 'Số người' }[C.unit];
  return { answer: [String(p[j])], _mkey: `${C.title},${c}`, image: imgPath(n, 19), _fig: () => save(n, 19, tableSVG(' ', C.cats, [[head, c]])),
    verify: `(()=>{const c=[${c}];return c[${j}]*100/c.reduce((s,x)=>s+x,0);})()`,
    prompt: `Bảng thống kê ở hình bên cho biết ${C.desc}. Khi biểu diễn bảng này bằng biểu đồ hình quạt tròn, nhóm "${C.cats[j]}" chiếm bao nhiêu phần trăm? (Chỉ ghi số, không ghi dấu %.)`,
    explanation: R`Tổng: $${c.join(' + ')} = ${N}$. Nhóm "${C.cats[j]}" chiếm $\dfrac{${c[j]}}{${N}} \cdot 100\% = ${p[j]}\%$.` };
};
// 20. Trả lời ngắn: cột kép → hiệu hai tổng (5.6)
T[20] = (n) => {
  const C = pick(DBL), a = C.cats.map(() => int(C.lo, C.hi)), b = C.cats.map(() => int(C.lo, C.hi)), ans = sum(a) - sum(b);
  if (ans <= 0 || a.some((v, i) => v === b[i])) return null;
  const [lo, hi, st] = scale([...a, ...b], true);
  return { answer: [String(ans)], _mkey: `${C.title},${a},${b}`, image: imgPath(n, 20), _fig: () => save(n, 20, barSVG(C.title, C.cats, [{ name: C.s[0], ys: a }, { name: C.s[1], ys: b }], C.yName, C.xName, [lo, hi, st], true)),
    verify: `[${a}].reduce((s,x)=>s+x,0)-[${b}].reduce((s,x)=>s+x,0)`,
    prompt: `Biểu đồ cột kép ở hình bên biểu diễn ${low(C.title)}. Tính chung tất cả các ${low(C.xName)}, ${C.more}?`,
    explanation: R`${C.s[0]}: $${a.join(' + ')} = ${sum(a)}$. ${C.s[1]}: $${b.join(' + ')} = ${sum(b)}$. Hiệu: $${sum(a)} - ${sum(b)} = ${ans}$ (${C.unit}).` };
};
// 21. Trả lời ngắn thực tế: hai biểu đồ quạt hai năm (Bài 20, Ví dụ 3)
const PIE2 = [
  { t: (y) => `Phương tiện đến trường năm ${y}`, cats: ['Đi bộ', 'Xe đạp', 'Xe buýt', 'Bố mẹ đưa đón'], tot: (y, N) => `năm ${y} trường có $${N}$ học sinh`, ask: (c) => `số học sinh ${{ 'Đi bộ': 'đi bộ đến trường', 'Xe đạp': 'đi xe đạp đến trường', 'Xe buýt': 'đi xe buýt đến trường', 'Bố mẹ đưa đón': 'được bố mẹ đưa đón' }[c]}`, unit: 'học sinh', who: 'tỉ lệ học sinh của một trường THCS theo phương tiện đến trường' },
  { t: (y) => `Các loại sách trong thư viện năm ${y}`, cats: ['Sách giáo khoa', 'Sách tham khảo', 'Truyện', 'Sách khác'], tot: (y, N) => `năm ${y} thư viện có $${N}$ cuốn sách`, ask: (c) => `số cuốn sách loại "${c}"`, unit: 'cuốn', who: 'tỉ lệ các loại sách trong thư viện của một trường' },
  { t: (y) => `Diện tích cây trồng năm ${y}`, cats: ['Lúa', 'Ngô', 'Rau màu', 'Cây ăn quả'], tot: (y, N) => `năm ${y} tổng diện tích cây trồng của xã là $${N}$ ha`, ask: (c) => `diện tích trồng ${low(c)}`, unit: 'ha', who: 'tỉ lệ diện tích các loại cây trồng của một xã' },
];
T[21] = (n) => {
  const C = pick(PIE2), y1 = int(2019, 2023), y2 = y1 + 1, N1 = 20 * int(15, 40), N2 = N1 + 20 * int(1, 4), p1 = comp(4, 5, 10), j = int(0, 3);
  if (!p1 || N2 > 999) return null;
  const p2 = [...p1], o = pick([0, 1, 2, 3].filter((i) => i !== j)), dlt = pick([5, 10]); p2[j] += dlt; p2[o] -= dlt; if (p2[o] < 5) return null;
  const c1 = (N1 * p1[j]) / 100, c2 = (N2 * p2[j]) / 100, ans = c2 - c1; if (ans <= 0) return null;
  const draw = () => { const a = pieSVG(C.t(y1), C.cats.map((c, i) => [c, p1[i]]), 490, 300), b = pieSVG(C.t(y2), C.cats.map((c, i) => [c, p2[i]]), 490, 300); save(n, 21, svgWrap(1000, 300, nest(0, 0, a) + nest(510, 0, b))); };
  return { answer: [String(ans)], _mkey: `${C.who},${p1},${p2},${N1},${N2},${j}`, image: imgPath(n, 21), _fig: draw,
    verify: `${N2}*${p2[j]}/100-${N1}*${p1[j]}/100`,
    prompt: R`Hai biểu đồ ở hình bên cho biết ${C.who} trong hai năm ${y1} và ${y2}. Biết ${C.tot(y1, N1)} và ${C.tot(y2, N2)}. Năm ${y2}, ${C.ask(C.cats[j])} tăng thêm bao nhiêu ${C.unit} so với năm ${y1}?`,
    explanation: R`Năm ${y1}: $${N1} \cdot ${p1[j]}\% = ${c1}$ (${C.unit}). Năm ${y2}: $${N2} \cdot ${p2[j]}\% = ${c2}$ (${C.unit}). Tăng thêm: $${c2} - ${c1} = ${ans}$ (${C.unit}). Không được trừ hai tỉ lệ phần trăm vì tổng số của hai năm khác nhau.` };
};
// 22. Trả lời ngắn thực tế: phần trăm tăng từ biểu đồ đoạn thẳng
T[22] = (n) => {
  const C = pick(LINES), xs = YEARS(6), f = pick([20, 25, 40, 50, 60, 80]), r = 5 * int(2, 16), last = (f * (100 + r)) / 100;
  if (!Number.isInteger(last) || f < C.lo || last > C.hi + 20) return null;
  const ys = [f]; for (let i = 1; i < 5; i++) ys.push(int(Math.min(f, last) - 4, Math.max(f, last) + 4)); ys.push(last);
  if (ys.some((v) => v <= 0)) return null;
  return { answer: [String(r)], _mkey: `${C.title},${xs},${ys}`, image: imgPath(n, 22), _fig: () => save(n, 22, lineSVG(C.title, xs, [{ ys }], C.yName, 'Năm')),
    verify: `([${ys}][5]-[${ys}][0])*100/[${ys}][0]`,
    prompt: `Biểu đồ ở hình bên biểu diễn ${C.noun} từ năm ${xs[0]} đến năm ${xs[5]}. Năm ${xs[5]}, ${C.noun} tăng bao nhiêu phần trăm so với năm ${xs[0]}? (Chỉ ghi số, không ghi dấu %.)`,
    explanation: R`Đọc biểu đồ: năm ${xs[0]} là $${f}$, năm ${xs[5]} là $${last}$ (${C.unit}). Tăng thêm $${last} - ${f} = ${last - f}$, bằng $\dfrac{${last - f}}{${f}} \cdot 100\% = ${r}\%$ so với năm ${xs[0]}.` };
};

// ---------- Thông tin câu (đề gốc) ----------
const META = [
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', false],
  ['mcq', 'NB', false], ['mcq', 'TH', false], ['mcq', 'TH', true], ['mcq', 'TH', true],
  ['mcq', 'TH', false], ['mcq', 'VD', true], ['mcq', 'VD', false], ['mcq', 'VD', true],
  ['tf', 'NB', false], ['tf', 'TH', true], ['tf', 'VD', true], ['tf', 'TH', false],
  ['short', 'NB', false], ['short', 'NB', false], ['short', 'TH', false], ['short', 'NB', false],
  ['short', 'VD', true], ['short', 'VD', true],
];
const PTS = { mcq: 0.25, tf: 1, short: 0.5 };
const MCQ_BASE = [0, 1, 2, 3, 2, 0, 3, 1, 0, 2, 3, 1];
const PATTERNS = [[1, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map((p) => p.map(Boolean));
const qkey = (q) => q._mkey ?? q.prompt.replace(/\s+/g, '');
const seen = new Set();
const shortSeen = META.map(() => new Set());
const exams = [];
for (let n = 1; n <= 20; n++) {
  const qs = META.map(([kind, muc, thuc_te], i) => {
    for (let tries = 0; tries < 20000; tries++) {
      const key = kind === 'mcq' ? (MCQ_BASE[i] + n - 1) % 4 : kind === 'tf' ? PATTERNS[(n * 3 + (i - 12) * 5) % PATTERNS.length] : null;
      cur = i + 1;
      const q = T[i + 1](n, key); if (!q) continue;
      const k = `${i}|` + qkey(q); if (seen.has(k)) continue;
      if (q._vals && !/^\$[-\d{},.]+\$$/.test(q.options[0])) q.verify = `(()=>{const r=(${q.verify});return [${q._vals}].findIndex(x=>Math.abs(x-r)<1e-9);})()`;
      delete q._mkey; delete q._opts; delete q._vals;
      if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 15000) continue;
      seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
      const fg = q._fig; delete q._fig; if (fg) fg();
      return { kind, muc, thuc_te, bam_may: false, prompt: q.prompt, ...(q.image ? { image: q.image } : {}),
        ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
    }
    throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
  });
  const nn = String(n).padStart(2, '0');
  exams.push({ slug: `toan8-on-tap-chuong-5-${nn}`, title: `Ôn tập chương V — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Ôn tập chương V (Dữ liệu và biểu đồ), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 8, chapter: 'Chương V. Dữ liệu và biểu đồ', topic: 'Ôn tập chương V', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu): ${out1}, ${out2}`);
