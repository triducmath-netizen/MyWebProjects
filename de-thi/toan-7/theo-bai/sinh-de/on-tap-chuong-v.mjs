#!/usr/bin/env node
// Sinh 20 đề cho Toán 7 · Ôn tập chương V (Thu thập và biểu diễn dữ liệu) — đề 1 là đề gốc, đề 2–20 cùng khuôn.
// Phạm vi: SGK KNTT tr. 88–109 (Bài 17 phân loại dữ liệu, tính đại diện; Bài 18 biểu đồ hình quạt tròn;
// Bài 19 biểu đồ đoạn thẳng; Luyện tập chung; Bài tập cuối chương). Không dùng số trung bình, xác suất, góc ở tâm.
//   node sinh-de/on-tap-chuong-v.mjs <file-đề-01.json> <file-đề-02-20.json> [hạt-giống]
// Hình ghi vào de-thi/toan-7/theo-bai/hinh/on-tap-chuong-v/.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DIRNAME = 'on-tap-chuong-v';
const HINH = resolve(here, '..', 'hinh', DIRNAME);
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
const r1 = (v) => Math.round(v * 10) / 10;
const fmt = (v) => String(r1(v)).replace('.', ','); // chữ thường, trong hình
const tx = (v) => String(r1(v)).replace('.', '{,}'); // trong LaTeX
const uniq = (a) => new Set(a.map(String)).size === a.length;
function place(correct, wrongs, idx) {
  const all = [correct, ...wrongs];
  if (new Set(all.map((x) => String(x[0]))).size !== 4) return null;
  const out = []; let k = 0;
  for (let i = 0; i < 4; i++) out.push(i === idx ? correct : wrongs[k++]);
  return out;
}
const uniqW = (correct, cands) => [...new Set(cands.filter((x) => Number.isFinite(x) && x !== correct))];
function numQ(correct, wrongs, idx, unit = '') {
  if (wrongs.length < 3) return null;
  const o = place([correct, correct], wrongs.slice(0, 3).map((w) => [w, w]), idx); if (!o) return null;
  return { options: o.map((x) => `$${tx(x[0])}$${unit}`), answer: idx, _vals: o.map((x) => x[0]) };
}
function textQ(correct, wrongs, idx) {
  if (wrongs.length < 3) return null;
  const o = place([correct], wrongs.slice(0, 3).map((w) => [w]), idx); if (!o) return null;
  return { options: o.map((x) => x[0]), answer: idx, _opts: o.map((x) => x[0]) };
}
// chia 100 thành k phần, mỗi phần là bội của step và ≥ mn
function comp(k, step, mn) {
  const units = 100 / step, base = mn / step; if (k * base > units) return null;
  const p = Array(k).fill(base); for (let r = units - k * base; r > 0; r--) p[int(0, k - 1)]++;
  return p.map((x) => x * step);
}
// chia tỉ lệ theo ngữ cảnh: nhóm C.big (nếu có) luôn chiếm tỉ lệ lớn nhất cho hợp thực tế
function compC(C, step, mn) {
  const p = comp(C.cats.length, step, mn);
  if (p && C.big !== undefined) { const m = p.indexOf(Math.max(...p)); [p[m], p[C.big]] = [p[C.big], p[m]]; if (p[C.big] < C.bigMin) return null; }
  return p;
}
const fig = (n, c) => `de-${String(n).padStart(2, '0')}-cau-${c}.svg`;
const imgPath = (n, c) => `../hinh/${DIRNAME}/${fig(n, c)}`;
const save = (n, c, svg) => writeFileSync(resolve(HINH, fig(n, c)), svg);
const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Lan', 'Mai', 'Minh', 'Nam', 'Phúc', 'Hùng', 'Khánh', 'Linh', 'Quân', 'Thảo', 'Vy', 'Vân', 'Tú'];

// ---------- Hình ----------
const COL = ['#6cc4a0', '#f08a6c', '#8b6bb8', '#f2c94c', '#5b9bd5', '#c0504d'];
const FONT = 'font-family="Times New Roman"';
const svgWrap = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} font-size="16">
  <rect width="${W}" height="${H}" fill="#fff"/>${body}</svg>\n`;
const nest = (x, y, svg) => svg.replace('<svg ', `<svg x="${x}" y="${y}" `).replace(/\n$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Biểu đồ hình quạt tròn. items: [[nhãn, tỉ lệ %, hiện chữ (mặc định "p%")], ...]
function pieSVG(title, items, W = 540, H = 300) {
  const cx = 150, cy = 172, r = 108; let a = -90, body = '';
  body += `<text x="${W / 2}" y="30" text-anchor="middle" font-weight="bold" font-size="17">${esc(title)}</text>`;
  body += `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#888" stroke-width="1"/>`;
  const labels = [];
  items.forEach(([name, p, show], i) => {
    const a2 = a + (p * 360) / 100, rad = (d) => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad(a)), y1 = cy + r * Math.sin(rad(a)), x2 = cx + r * Math.cos(rad(a2)), y2 = cy + r * Math.sin(rad(a2));
    const large = a2 - a > 180 ? 1 : 0;
    body += p >= 100 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COL[i]}"/>`
      : `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${COL[i]}" stroke="#fff" stroke-width="1.5"/>`;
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
// thang chia trục đứng
function scale(vals, from0) {
  const mx = Math.max(...vals), mn = Math.min(...vals);
  for (const st of [0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200]) {
    let hi = Math.ceil(mx / st - 1e-9) * st; if (hi - mx < st * 0.3) hi += st;
    const lo = from0 ? 0 : Math.max(0, Math.floor(mn / st + 1e-9) * st - st);
    if ((hi - lo) / st <= 7) return [lo, hi, st];
  }
}
// Biểu đồ đoạn thẳng. series: [{name, ys}], nhiều đường thì có chú giải
function lineSVG(title, xs, series, yName, xName, from0 = true, W = 560, H = 340) {
  const all = series.flatMap((s) => s.ys), sc = scale(all, from0);
  if (yName.includes('%')) sc[1] = Math.min(sc[1], 100); // tỉ lệ không vượt quá 100%
  const [lo, hi, st] = sc;
  const L = 78, Rr = W - 24, T = series.length > 1 ? 78 : 56, B = H - 58;
  const X = (i) => L + 34 + (i * (Rr - L - 68)) / (xs.length - 1), Y = (v) => B - ((v - lo) / (hi - lo)) * (B - T);
  let body = `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#888" stroke-width="1"/>`;
  body += `<text x="${W / 2}" y="30" text-anchor="middle" font-weight="bold" font-size="17">${esc(title)}</text>`;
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
      if (Y(v) + 20 > B - 6) below = false; // sát trục ngang thì ghi phía trên
      if (Y(v) - 9 < T - 4) below = true; // sát mép trên thì ghi phía dưới
      body += `<text x="${X(i).toFixed(1)}" y="${(Y(v) + (below ? 20 : -9)).toFixed(1)}" text-anchor="middle" font-size="14" fill="${SC[k]}">${fmt(v)}</text>`;
    });
  });
  if (series.length > 1) series.forEach((s, k) => {
    const x0 = W / 2 - 150 + k * 170;
    body += `<line x1="${x0}" y1="50" x2="${x0 + 26}" y2="50" stroke="${SC[k]}" stroke-width="2.2"/><text x="${x0 + 32}" y="55" font-size="15">${esc(s.name)}</text>`;
  });
  return svgWrap(W, H, body);
}
// Bảng thống kê: hai dòng (tiêu đề cột + số liệu)
function tableSVG(head, cats, vals) {
  const c0 = 150, cw = Math.max(96, ...cats.map((c) => c.length * 8.4 + 16)), rh = 42, X = 14, Y = 14, W = c0 + cw * cats.length;
  let b = `<rect x="${X}" y="${Y}" width="${c0}" height="${rh * 2}" fill="#fff6d6"/>`;
  b += `<rect x="${X}" y="${Y}" width="${W}" height="${rh * 2}" fill="none" stroke="#000" stroke-width="1.5"/><line x1="${X}" y1="${Y + rh}" x2="${X + W}" y2="${Y + rh}" stroke="#000"/>`;
  cats.forEach((c, j) => { const x = X + c0 + j * cw; b += `<line x1="${x}" y1="${Y}" x2="${x}" y2="${Y + 2 * rh}" stroke="#000"/><text x="${x + cw / 2}" y="${Y + rh / 2 + 6}" text-anchor="middle">${esc(c)}</text><text x="${x + cw / 2}" y="${Y + rh * 1.5 + 6}" text-anchor="middle">${fmt(vals[j])}</text>`; });
  b += `<text x="${X + c0 / 2}" y="${Y + rh / 2 + 6}" text-anchor="middle">${esc(head[0])}</text><text x="${X + c0 / 2}" y="${Y + rh * 1.5 + 6}" text-anchor="middle">${esc(head[1])}</text>`;
  return svgWrap(X * 2 + W, Y * 2 + rh * 2, b);
}

// ---------- Ngữ cảnh ----------
// Biểu đồ quạt: title, cats, head (tiêu đề bảng), tot(N) câu nêu tổng số, noun, est (dự đoán → "khoảng")
const PIES = [
  { title: 'Tỉ lệ các loại kem bán được trong một ngày', cats: ['Đậu xanh', 'Ốc quế', 'Sô cô la', 'Sữa dừa'], head: ['Loại kem', 'Số que'], tot: (N) => `trong ngày đó cửa hàng bán được $${N}$ que kem`, noun: 'que kem', est: false },
  { title: 'Tỉ lệ các loại sách trong thư viện', cats: ['Sách giáo khoa', 'Sách tham khảo', 'Sách truyện', 'Sách khác'], head: ['Loại sách', 'Số cuốn'], tot: (N) => `thư viện có $${N}$ cuốn sách`, noun: 'cuốn sách', est: false },
  { title: 'Hoạt động trong thời gian rảnh rỗi', cats: ['Nghe nhạc', 'Xem ti vi', 'Chơi thể thao', 'Đọc sách'], head: ['Hoạt động', 'Số bạn'], tot: (N) => `khối 7 của trường có $${N}$ học sinh`, noun: 'học sinh', est: true },
  { title: 'Tỉ lệ thành viên theo nhóm máu', cats: ['Nhóm máu A', 'Nhóm máu B', 'Nhóm máu AB', 'Nhóm máu O'], head: ['Nhóm máu', 'Số người'], tot: (N) => `đội hiến máu có $${N}$ tình nguyện viên`, noun: 'người', est: false },
  { title: 'Phương tiện đến trường của học sinh', cats: ['Đi bộ', 'Xe đạp', 'Xe buýt', 'Bố mẹ đưa đón'], head: ['Phương tiện', 'Số bạn'], tot: (N) => `trường có $${N}$ học sinh`, noun: 'học sinh', est: true },
  { title: 'Môn thể thao yêu thích của học sinh khối 7', cats: ['Bóng đá', 'Cầu lông', 'Bơi lội', 'Bóng rổ'], head: ['Môn', 'Số bạn'], tot: (N) => `khối 7 có $${N}$ học sinh`, noun: 'học sinh', est: true },
  { title: 'Tỉ lệ cỡ áo đồng phục của học sinh khối 7', cats: ['Cỡ S', 'Cỡ M', 'Cỡ L', 'Cỡ XL'], head: ['Cỡ áo', 'Số áo'], tot: (N) => `khối 7 đặt may $${N}$ áo đồng phục`, noun: 'áo', est: false },
  { title: 'Loại trái cây được yêu thích', cats: ['Cam', 'Xoài', 'Chuối', 'Dưa hấu'], head: ['Trái cây', 'Số bạn'], tot: (N) => `có $${N}$ bạn tham gia khảo sát`, noun: 'bạn', est: false },
  { title: 'Kết quả phổ cập bơi của học sinh tiểu học', cats: ['Bơi thành thạo', 'Biết bơi', 'Chưa biết bơi'], head: ['Tình trạng', 'Số học sinh'], tot: (N) => `xã có $${N}$ học sinh tiểu học`, noun: 'học sinh', est: true },
  { title: 'Thể trạng của học sinh Trung học cơ sở', cats: ['Béo phì', 'Bình thường', 'Còi xương'], head: ['Thể trạng', 'Số học sinh'], tot: (N) => `một trường có $${N}$ học sinh`, noun: 'học sinh', est: true, big: 1, bigMin: 60 },
];
const pies4 = PIES.filter((p) => p.cats.length >= 4);
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// Biểu đồ đoạn thẳng số nguyên theo năm / tháng
const YEARS = (n) => { const s = int(2013, 2024 - n); return Array.from({ length: n }, (_, i) => String(s + i)); };
const MONTHS = ['Một', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám'];
const LINES = [
  { title: 'Số trận thắng của một đội bóng', yName: 'Số trận thắng', noun: 'số trận thắng của đội bóng', unit: 'trận', lo: 12, hi: 48, st: 1, years: true },
  { title: 'Số lượt khách tham quan một bảo tàng', yName: 'Lượt khách (nghìn lượt)', noun: 'số lượt khách tham quan bảo tàng', unit: 'nghìn lượt', lo: 20, hi: 95, st: 1, years: true },
  { title: 'Số sách thư viện cho mượn', yName: 'Số sách (cuốn)', noun: 'số sách thư viện cho mượn', unit: 'cuốn', lo: 40, hi: 160, st: 5, years: false },
  { title: 'Lượng mưa trung bình tháng ở một tỉnh', yName: 'Lượng mưa (mm)', noun: 'lượng mưa', unit: 'mm', lo: 20, hi: 300, st: 10, years: false },
  { title: 'Số học sinh tham gia câu lạc bộ cờ vua', yName: 'Số học sinh', noun: 'số học sinh tham gia câu lạc bộ cờ vua', unit: 'học sinh', lo: 10, hi: 45, st: 1, years: true },
  { title: 'Sản lượng cà phê của một hợp tác xã', yName: 'Sản lượng (tấn)', noun: 'sản lượng cà phê của hợp tác xã', unit: 'tấn', lo: 30, hi: 120, st: 2, years: true },
];
const xsOf = (c, n) => (c.years ? YEARS(n) : MONTHS.slice(0, n));
const xName = (c) => (c.years ? 'Năm' : 'Tháng');
const xWord = (c, x) => (c.years ? `năm ${x}` : `tháng ${x}`);
// số liệu thay đổi từ từ (bước đi ngẫu nhiên), không nhảy vọt vô lí
function randVals(c, n) {
  const span = Math.floor((c.hi - c.lo) / c.st), jump = Math.max(2, Math.round(span / 4));
  const v = [int(0, span)];
  for (let i = 1; i < n; i++) v.push(Math.min(span, Math.max(0, v[i - 1] + int(-jump, jump))));
  return v.map((x) => c.lo + c.st * x);
}

// ---------- Khuôn từng câu ----------
const T = {};
const lst = (n, lo, hi) => Array.from({ length: n }, () => int(lo, hi)).join('; ');
const NUMDATA = [
  () => `Cân nặng (kg) của năm bạn trong lớp: ${lst(5, 35, 55)}`,
  () => `Chiều cao (cm) của bốn bạn: ${lst(4, 135, 162)}`,
  () => `Số giờ tự học mỗi ngày của năm bạn: ${lst(5, 1, 4)}`,
  () => `Số anh chị em ruột của năm bạn: ${lst(5, 0, 3)}`,
  () => `Nhiệt độ cao nhất (°C) trong bốn ngày: ${lst(4, 25, 37)}`,
  () => `Điểm kiểm tra môn Toán của năm bạn: ${lst(5, 5, 10)}`,
  () => `Số quyển sách mỗi bạn đọc trong tháng: ${lst(5, 0, 7)}`,
];
const UNORDERED = ['Tên một số tỉnh: Ninh Bình; Hưng Yên; Bắc Ninh', 'Môn học yêu thích của bốn bạn: Toán; Ngữ văn; Tiếng Anh; Tin học',
  'Màu sắc yêu thích của bốn bạn: xanh; đỏ; trắng; vàng', 'Phương tiện đến trường của bốn bạn: xe đạp; đi bộ; xe buýt; xe đạp',
  'Vật nuôi yêu thích của bốn bạn: chó; mèo; cá; chim', 'Quê quán của bốn bạn: Hà Nội; Nam Định; Thái Bình; Hải Phòng'];
const ORDERED = ['Mức độ hài lòng của khách: Rất hài lòng; Hài lòng; Không hài lòng', 'Cỡ áo của bốn bạn: S; M; L; XL',
  'Xếp loại học lực của bốn bạn: Tốt; Khá; Đạt; Chưa đạt', 'Mức độ tập thể dục buổi sáng: rất thường xuyên; thường xuyên; không thường xuyên',
  'Đánh giá chất lượng dịch vụ khách sạn: Rất tốt; Tốt; Trung bình; Kém', 'Mức độ yêu thích môn Toán: Rất thích; Thích; Không thích',
  'Loại huy chương của ba bạn: vàng; bạc; đồng'];
// 1. Nhận ra dãy số liệu
T[1] = (n, idx) => {
  const g = pick(NUMDATA)(), w = shuffle([...UNORDERED, ...ORDERED]).slice(0, 3);
  const q = textQ(g, w, idx); if (!q) return null;
  return { ...q, _mkey: g, verify: `${JSON.stringify(q._opts)}.findIndex(t=>/^[0-9; ]+$/.test(t.split(': ')[1]))`,
    prompt: R`Dãy dữ liệu nào sau đây là dãy số liệu?`,
    explanation: R`Dãy số liệu là dãy dữ liệu là số. Chỉ có dãy "${g}" gồm các số (đo, đếm được). Các dãy còn lại là dữ liệu không là số (tên, mức độ, loại…).` };
};
// 2. Dữ liệu không là số, có thể sắp thứ tự
T[2] = (n, idx) => {
  const g = pick(ORDERED), w = [...shuffle(UNORDERED).slice(0, 2), pick(NUMDATA)()];
  const q = textQ(g, shuffle(w), idx); if (!q) return null;
  return { ...q, _mkey: q._opts.join('|'), verify: `(()=>{const ord=${JSON.stringify(ORDERED)};return ${JSON.stringify(q._opts)}.findIndex(t=>ord.includes(t));})()`,
    prompt: R`Dữ liệu nào sau đây là dữ liệu không là số, có thể sắp thứ tự?`,
    explanation: R`"${g}" không phải là số nhưng các mức có thứ tự từ cao đến thấp nên là dữ liệu không là số, có thể sắp thứ tự. Các dữ liệu về tên, màu sắc, phương tiện, quê quán… không thể sắp thứ tự; dãy gồm các số là số liệu.` };
};
// 3. Tính đại diện
const GOALS = [['tìm hiểu thời gian sử dụng Internet vào cuối tuần', 'câu lạc bộ Tin học'], ['đánh giá thể lực', 'câu lạc bộ bóng đá'],
  ['tìm hiểu mức độ thường xuyên lên thư viện', 'câu lạc bộ Đọc sách'], ['tìm hiểu môn thể thao yêu thích', 'câu lạc bộ bóng rổ'],
  ['tìm hiểu sức bật cao', 'câu lạc bộ bóng rổ'], ['tìm hiểu thời gian tự học ở nhà', 'câu lạc bộ Toán học'], ['tìm hiểu sở thích vẽ tranh', 'câu lạc bộ Mĩ thuật']];
T[3] = (n, idx) => {
  const [goal, club] = pick(GOALS), c = int(18, 36), m = int(4, 10), cls = pick(['6A', '7B', '8C', '9A', '7D']), sx = pick(['nam', 'nữ']);
  const q = textQ(`Chọn ngẫu nhiên $${m}$ học sinh ở mỗi lớp trong $${c}$ lớp của trường để phát phiếu hỏi`,
    [`Phát phiếu hỏi cho tất cả các bạn trong ${club} của trường`, `Phỏng vấn $${m * c}$ bạn ${sx} được chọn ngẫu nhiên trong trường`, `Phát phiếu hỏi cho tất cả học sinh lớp ${cls}`], idx); if (!q) return null;
  return { ...q, _mkey: `${goal},${c},${m}`, verify: `${JSON.stringify(q._opts)}.findIndex(t=>t.startsWith('Chọn ngẫu nhiên')&&t.includes('mỗi lớp'))`,
    prompt: R`Một trường có $${c}$ lớp. Để ${goal} của học sinh toàn trường, cách thu thập dữ liệu nào sau đây đảm bảo tính đại diện?`,
    explanation: R`Đối tượng cần quan tâm là toàn bộ học sinh của trường nên phải chọn ngẫu nhiên ở mọi lớp. Chỉ hỏi ${club}, chỉ hỏi bạn ${sx} hoặc chỉ hỏi lớp ${cls} thì dữ liệu không đại diện cho toàn trường.` };
};
// 4. Đọc biểu đồ quạt: loại chiếm tỉ lệ lớn nhất / nhỏ nhất
T[4] = (n, idx) => {
  const C = pick(pies4), p = compC(C, 1, 6), v = pick([0, 1]); if (!p) return null;
  const ext = v ? Math.max(...p) : Math.min(...p); if (p.filter((x) => x === ext).length > 1) return null;
  const ci = p.indexOf(ext), wr = shuffle(C.cats.filter((_, i) => i !== ci)).slice(0, 3);
  const q = textQ(C.cats[ci], wr, idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${p}`, image: imgPath(n, 4), _fig: () => save(n, 4, pieSVG(C.title, C.cats.map((c, i) => [c, p[i]]))), verify: `${idx}`,
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}. Loại nào chiếm tỉ lệ ${v ? 'lớn' : 'nhỏ'} nhất?`,
    explanation: R`Các tỉ lệ đọc được: ${C.cats.map((c, i) => `${c}: $${p[i]}\%$`).join('; ')}. Tỉ lệ ${v ? 'lớn' : 'nhỏ'} nhất là $${ext}\%$ của ${C.cats[ci]}.` };
};
// 5. Đọc giá trị trên biểu đồ đoạn thẳng
T[5] = (n, idx) => {
  const C = pick(LINES), k = int(5, 6), xs = xsOf(C, k), ys = randVals(C, k); if (!uniq(ys)) return null;
  const i = int(1, k - 1), ans = ys[i];
  const q = numQ(ans, uniqW(ans, [ys[i - 1], ys[(i + 1) % k], ys[(i + 2) % k], ys[(i + 3) % k]]), idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${ys}`, image: imgPath(n, 5), _fig: () => save(n, 5, lineSVG(C.title, xs, [{ ys }], C.yName, xName(C))),
    verify: `${JSON.stringify(ys)}[${i}]`,
    prompt: R`Biểu đồ đoạn thẳng ở hình bên biểu diễn ${C.noun} trong một số ${C.years ? 'năm' : 'tháng'}. Theo biểu đồ, ${C.noun} ${xWord(C, xs[i])} là (đơn vị: ${C.unit})`,
    explanation: R`Điểm ứng với ${xWord(C, xs[i])} trên trục ngang có giá trị $${ans}$ nên ${C.noun} ${xWord(C, xs[i])} là $${ans}$ ${C.unit}. Các phương án khác là giá trị của các ${C.years ? 'năm' : 'tháng'} khác.` };
};
// 6. Xu thế tăng / giảm
const TREND = ['Tăng', 'Giảm', 'Không thay đổi', 'Lúc đầu tăng, sau đó giảm'];
T[6] = (n, idx) => {
  const C = pick(LINES), k = int(5, 7), xs = xsOf(C, k), up = pick([0, 1]);
  const ys = randVals(C, k).sort((a, b) => (up ? a - b : b - a)); if (!uniq(ys)) return null;
  const corr = up ? 'Tăng' : 'Giảm';
  const q = textQ(corr, TREND.filter((t) => t !== corr), idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${ys}`, image: imgPath(n, 6), _fig: () => save(n, 6, lineSVG(C.title, xs, [{ ys }], C.yName, xName(C))),
    verify: `(()=>{const y=${JSON.stringify(ys)};const o=${JSON.stringify(q._opts)};const up=y.every((v,i)=>!i||v>y[i-1]),dn=y.every((v,i)=>!i||v<y[i-1]);return o.indexOf(up?'Tăng':dn?'Giảm':'?');})()`,
    prompt: R`Biểu đồ ở hình bên biểu diễn ${C.noun} từ ${xWord(C, xs[0])} đến ${xWord(C, xs[k - 1])}. Trong giai đoạn này, ${C.noun} có xu hướng`,
    explanation: R`Các điểm trên biểu đồ lần lượt là $${ys.join(';\\ ')}$: điểm sau luôn ${up ? 'cao' : 'thấp'} hơn điểm trước, đường biểu diễn đi ${up ? 'lên' : 'xuống'}. Vậy ${C.noun} có xu hướng ${up ? 'tăng' : 'giảm'}.` };
};
// 7. Tỉ lệ còn thiếu trên biểu đồ quạt
T[7] = (n, idx) => {
  const C = pick(PIES), k = C.cats.length, p = compC(C, 1, 6), mi = int(0, k - 1); if (!p) return null;
  const ans = p[mi], known = 100 - ans;
  const q = numQ(ans, uniqW(ans, [known, ans + 10, ans - 5 > 0 ? ans - 5 : ans + 5, ans + 5]), idx, '%'); if (!q) return null;
  return { ...q, _mkey: `${C.title},${p},${mi}`, image: imgPath(n, 7), _fig: () => save(n, 7, pieSVG(C.title, C.cats.map((c, i) => [c, p[i], i === mi ? '?' : undefined]))),
    verify: `[${q._vals}].indexOf(100-(${p.filter((_, i) => i !== mi).join('+')}))`,
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}, trong đó tỉ lệ của ${C.cats[mi]} bị che (dấu "?"). Tỉ lệ của ${C.cats[mi]} là`,
    explanation: R`Cả hình tròn biểu diễn $100\%$. Tỉ lệ của ${C.cats[mi]} là $100\% - (${p.filter((_, i) => i !== mi).map((x) => `${x}\%`).join(' + ')}) = ${ans}\%$. Phương án $${known}\%$ là tổng các tỉ lệ đã biết.` };
};
// 8. Thực tế: biểu đồ quạt + tổng số → số lượng hai loại
T[8] = (n, idx) => {
  const C = pick(pies4), k = C.cats.length, p = compC(C, 5, 10), N = 20 * int(5, 30); if (!p) return null;
  const [a, b] = shuffle([...Array(k).keys()]).slice(0, 2).sort(), ans = (N * (p[a] + p[b])) / 100;
  const q = numQ(ans, uniqW(ans, [(N * p[a]) / 100, p[a] + p[b], N - ans, (N * p[b]) / 100]), idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${p},${N},${a},${b}`, image: imgPath(n, 8), _fig: () => save(n, 8, pieSVG(C.title, C.cats.map((c, i) => [c, p[i]]))),
    verify: `${N}*(${p[a]}+${p[b]})/100`,
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}. Biết ${C.tot(N)}. Số ${C.noun} thuộc nhóm "${C.cats[a]}" hoặc "${C.cats[b]}" ${C.est ? 'ước lượng ' : ''}là`,
    explanation: R`${C.cats[a]} và ${C.cats[b]} chiếm $${p[a]}\% + ${p[b]}\% = ${p[a] + p[b]}\%$. Số ${C.noun} là $${N} \cdot ${p[a] + p[b]}\% = ${N} \cdot \dfrac{${p[a] + p[b]}}{100} = ${ans}$. Phương án $${p[a] + p[b]}$ nhầm tỉ lệ với số lượng; phương án $${(N * p[a]) / 100}$ chỉ tính ${C.cats[a]}.` };
};
// 9. Khoảng thời gian tăng / giảm nhiều nhất
T[9] = (n, idx) => {
  const C = pick(LINES), xs = xsOf(C, 5), ys = randVals(C, 5), v = pick([0, 1]);
  const d = ys.slice(1).map((y, i) => y - ys[i]); if (!d.some((x) => x > 0) || !d.some((x) => x < 0)) return null;
  const ext = v ? Math.max(...d) : Math.min(...d); if (d.filter((x) => x === ext).length > 1) return null;
  const j = d.indexOf(ext), lab = (i) => `Từ ${xWord(C, xs[i])} đến ${xWord(C, xs[i + 1])}`;
  const q = textQ(lab(j), [0, 1, 2, 3].filter((i) => i !== j).map(lab), idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${ys},${v}`, image: imgPath(n, 9), _fig: () => save(n, 9, lineSVG(C.title, xs, [{ ys }], C.yName, xName(C))),
    verify: `(()=>{const y=${JSON.stringify(ys)};const d=y.slice(1).map((v,i)=>v-y[i]);const j=d.indexOf(Math.${v ? 'max' : 'min'}(...d));const o=${JSON.stringify(q._opts)};return o.findIndex(t=>t.includes('${C.years ? 'năm' : 'tháng'} '+${JSON.stringify(xs)}[j]+' đến'));})()`,
    prompt: R`Biểu đồ ở hình bên biểu diễn ${C.noun}. Trong khoảng thời gian nào ${C.noun} ${v ? 'tăng' : 'giảm'} nhiều nhất so với ${C.years ? 'năm' : 'tháng'} liền trước?`,
    explanation: R`Sự thay đổi qua từng khoảng: ${d.map((x, i) => `${lab(i).toLowerCase()}: $${x > 0 ? '+' : ''}${x}$`).join('; ')}. ${v ? 'Tăng' : 'Giảm'} nhiều nhất là $${Math.abs(ext)}$ ${C.unit}, ${lab(j).toLowerCase()} (đoạn thẳng dốc ${v ? 'lên' : 'xuống'} nhiều nhất).` };
};
// 10. Bảng số liệu → tỉ lệ để vẽ biểu đồ quạt
T[10] = (n, idx) => {
  const C = pick(PIES), k = C.cats.length, p = compC(C, 5, 10), N = pick([40, 60, 80, 120, 160, 200, 240, 300, 400, 500]); if (!p) return null;
  const cnt = p.map((x) => (N * x) / 100); if (cnt.some((x) => !Number.isInteger(x)) || new Set(p).size < 3) return null;
  const j = int(0, k - 1), ans = p[j];
  const q = numQ(ans, uniqW(ans, [cnt[j], 100 - ans, p[(j + 1) % k], ans + 10]).filter((x) => x <= 100), idx, '%'); if (!q) return null;
  return { ...q, _mkey: `${C.title},${cnt}`, image: imgPath(n, 10), _fig: () => save(n, 10, tableSVG(C.head, C.cats, cnt)),
    verify: `(()=>{const c=${JSON.stringify(cnt)};return [${q._vals}].indexOf(Math.round(c[${j}]/c.reduce((a,b)=>a+b,0)*100));})()`,
    prompt: R`Bảng ở hình bên cho biết số liệu thu được khi khảo sát ${low(C.title).replace(/^tỉ lệ /, '')}. Khi biểu diễn bảng này bằng biểu đồ hình quạt tròn, hình quạt biểu diễn ${C.cats[j]} ứng với tỉ lệ`,
    explanation: R`Tổng số: $${cnt.join(' + ')} = ${N}$. Tỉ lệ của ${C.cats[j]}: $\dfrac{${cnt[j]}}{${N}} = ${ans}\%$. Phương án $${cnt[j]}\%$ nhầm số lượng với tỉ lệ.` };
};
// 11. Thực tế: biểu đồ đoạn thẳng tổng + biểu đồ quạt cơ cấu (SGK 5.19)
const MIX = [
  { line: 'Doanh thu của một công ty', yName: 'Doanh thu (tỉ đồng)', unit: 'tỉ đồng', what: 'doanh thu', pie: (y) => `Cơ cấu doanh thu năm ${y}`, cats: ['Bán lẻ', 'Bán buôn', 'Dịch vụ'] },
  { line: 'Sản lượng lúa của một tỉnh', yName: 'Sản lượng (nghìn tấn)', unit: 'nghìn tấn', what: 'sản lượng lúa', pie: (y) => `Sản lượng lúa năm ${y} theo vụ`, cats: ['Vụ đông xuân', 'Vụ hè thu', 'Vụ mùa'] },
  { line: 'Số lượt khách du lịch đến một tỉnh', yName: 'Lượt khách (nghìn lượt)', unit: 'nghìn lượt', what: 'số lượt khách du lịch', pie: (y) => `Cơ cấu khách du lịch năm ${y}`, cats: ['Khách trong tỉnh', 'Khách ngoại tỉnh', 'Khách quốc tế'] },
];
T[11] = (n, idx) => {
  const C = pick(MIX), xs = YEARS(5), ys = [20 * int(6, 15)], p = comp(3, 5, 10);
  for (let i = 1; i < 5; i++) ys.push(Math.min(400, Math.max(100, ys[i - 1] + 20 * int(-2, 3)))); if (!p || !uniq(ys)) return null;
  const j = int(0, 2), last = ys[4], ans = (last * p[j]) / 100, Y = xs[4];
  const q = numQ(ans, uniqW(ans, [(ys[3] * p[j]) / 100, (last * p[(j + 1) % 3]) / 100, last - ans, p[j]]).filter(Number.isInteger), idx); if (!q) return null;
  const draw = () => { const a = lineSVG(C.line, xs, [{ ys }], C.yName, 'Năm', true, 500, 320), b = pieSVG(C.pie(Y), C.cats.map((c, i) => [c, p[i]]), 470, 320); save(n, 11, svgWrap(980, 320, nest(0, 0, a) + nest(510, 0, b))); };
  return { ...q, _mkey: `${C.line},${ys},${p},${j}`, image: imgPath(n, 11), _fig: draw,
    verify: `${JSON.stringify(ys)}[4]*${p[j]}/100`,
    prompt: R`Hình bên gồm biểu đồ đoạn thẳng biểu diễn ${C.what} từ năm ${xs[0]} đến năm ${Y} và biểu đồ hình quạt tròn biểu diễn cơ cấu ${C.what} năm ${Y}. Năm ${Y}, phần ${low(C.cats[j])} đạt bao nhiêu ${C.unit}?`,
    explanation: R`Từ biểu đồ đoạn thẳng, năm ${Y} ${C.what} là $${last}$ ${C.unit}. Từ biểu đồ quạt, ${low(C.cats[j])} chiếm $${p[j]}\%$. Vậy phần ${low(C.cats[j])} đạt $${last} \cdot ${p[j]}\% = ${ans}$ (${C.unit}). Phương án $${(ys[3] * p[j]) / 100}$ do đọc nhầm năm ${xs[3]}.` };
};
// 12. Hai đường: năm chênh lệch nhiều nhất
const TWO = [
  { title: 'Tỉ lệ học sinh biết bơi', yName: 'Tỉ lệ (%)', names: ['Tỉnh A', 'Tỉnh B'], what: 'tỉ lệ học sinh biết bơi của hai tỉnh A và B' },
  { title: 'Tỉ lệ học sinh đạt chuẩn thể lực', yName: 'Tỉ lệ (%)', names: ['Trường A', 'Trường B'], what: 'tỉ lệ học sinh đạt chuẩn thể lực của hai trường A và B' },
  { title: 'Tỉ lệ hộ gia đình dùng điện mặt trời', yName: 'Tỉ lệ (%)', names: ['Xã A', 'Xã B'], what: 'tỉ lệ hộ gia đình dùng điện mặt trời của hai xã A và B' },
];
T[12] = (n, idx) => {
  const C = pick(TWO), xs = YEARS(5), a = Array.from({ length: 5 }, () => int(20, 95)).sort((x, y) => x - y), b = Array.from({ length: 5 }, () => int(15, 90)).sort((x, y) => x - y);
  if (!uniq(a) || !uniq(b) || a.some((v, i) => Math.abs(v - b[i]) < 4)) return null; // hai nhãn cùng năm không sát nhau
  const d = a.map((v, i) => Math.abs(v - b[i])), mx = Math.max(...d); if (d.filter((x) => x === mx).length > 1) return null;
  const j = d.indexOf(mx), big = a.indexOf(Math.max(...a)); if (j === 4 && pick([0, 1])) return null; // hạn chế đáp án luôn là năm cuối
  const wr = shuffle([0, 1, 2, 3, 4].filter((i) => i !== j)).slice(0, 3).map((i) => `Năm ${xs[i]}`);
  const q = textQ(`Năm ${xs[j]}`, wr, idx); if (!q) return null;
  return { ...q, _mkey: `${C.title},${a},${b}`, image: imgPath(n, 12), _fig: () => save(n, 12, lineSVG(C.title, xs, [{ name: C.names[0], ys: a }, { name: C.names[1], ys: b }], C.yName, 'Năm')),
    verify: `(()=>{const a=${JSON.stringify(a)},b=${JSON.stringify(b)},x=${JSON.stringify(xs)};const d=a.map((v,i)=>Math.abs(v-b[i]));const j=d.indexOf(Math.max(...d));return ${JSON.stringify(q._opts)}.indexOf('Năm '+x[j]);})()`,
    prompt: R`Biểu đồ ở hình bên biểu diễn ${C.what} từ năm ${xs[0]} đến năm ${xs[4]}. Năm nào tỉ lệ của hai ${C.names[0].split(' ')[0].toLowerCase()} chênh lệch nhau nhiều nhất?`,
    explanation: R`Hiệu hai tỉ lệ theo từng năm: ${xs.map((x, i) => `năm ${x}: $${Math.max(a[i], b[i])} - ${Math.min(a[i], b[i])} = ${d[i]}$`).join('; ')} (đơn vị %). Chênh lệch nhiều nhất là $${mx}\%$ vào năm ${xs[j]}${j !== big ? R`; không phải năm có tỉ lệ cao nhất` : ''}.` };
};
// 13. Đúng/Sai: phiếu hỏi + biểu đồ quạt (Luyện tập chung, Ví dụ 1)
const SURVEY = [['bóng đá', 'xem bóng đá hoặc đá bóng', 'Cầu thủ yêu thích nhất của bạn là ai?', 'các bạn nam', 'câu lạc bộ bóng đá'], ['đọc sách', 'đọc sách', 'Cuốn sách bạn yêu thích nhất là cuốn nào?', 'các bạn nữ', 'câu lạc bộ Đọc sách'],
  ['cầu lông', 'chơi cầu lông', 'Vận động viên cầu lông yêu thích nhất của bạn là ai?', 'các bạn nam', 'câu lạc bộ cầu lông'], ['vẽ tranh', 'vẽ tranh', 'Họa sĩ yêu thích nhất của bạn là ai?', 'các bạn nữ', 'câu lạc bộ Mĩ thuật'],
  ['bơi lội', 'bơi', 'Vận động viên bơi yêu thích nhất của bạn là ai?', 'các bạn nam', 'câu lạc bộ bơi']];
T[13] = (n, pat) => {
  const [act, verb, who, grp, club] = pick(SURVEY), name = pick(NAMES), N = 10 * int(3, 10), [ta, tb, tc, td] = pat;
  const p = comp(3, 10, 10); if (!p || p[0] + p[1] < 60) return null;
  const cnt = p.map((x) => (N * x) / 100), group = td ? `$${N}$ học sinh được chọn ngẫu nhiên trong trường` : `$${N}$ ${pick([grp, `bạn trong ${club}`])}`;
  const cShown = tc ? cnt[1] : cnt[1] + pick([-1, 1]) * N / 10; if (cShown <= 0) return null;
  return { answer: pat, _mkey: `${act},${N},${p},${td}`, image: imgPath(n, 13), _fig: () => save(n, 13, pieSVG(`Mức độ yêu thích ${act}`, [['Rất thích', p[0]], ['Thích', p[1]], ['Không thích', p[2]]])),
    prompt: R`Bạn ${name} lập phiếu hỏi gồm ba câu: (1) Bạn có yêu thích ${act} không? (Rất thích / Thích / Không thích); (2) Mỗi tuần bạn dành mấy giờ để ${verb}?; (3) ${who} ${name} phát phiếu cho ${group}. Biểu đồ ở hình bên cho biết tỉ lệ lựa chọn các phương án của câu (1). Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Dữ liệu thu được từ câu (2) ${ta ? 'là số liệu' : 'không phải là số liệu'}.`,
      R`b) Dữ liệu thu được từ câu (1) là dữ liệu không là số, ${tb ? 'có thể' : 'không thể'} sắp thứ tự.`,
      R`c) Có $${cShown}$ bạn chọn phương án "Thích".`,
      R`d) Từ kết quả này, kết luận "Đa phần học sinh trong trường yêu thích ${act}" là hợp lí.`],
    verify: `(()=>{const c=${N}*${p[1]}/100;return [${!!ta},${!!tb},c===${cShown},${!!td}];})()`,
    explanation: R`a) ${TF(ta)}: câu (2) hỏi số giờ nên dữ liệu là số liệu. b) ${TF(tb)}: các mức Rất thích, Thích, Không thích không phải là số nhưng sắp được thứ tự. c) ${TF(tc)}: số bạn chọn "Thích" là $${N} \cdot ${p[1]}\% = ${cnt[1]}$. d) ${TF(td)}: ${td ? R`các bạn được chọn ngẫu nhiên trong toàn trường nên dữ liệu có tính đại diện, và có $${p[0]}\% + ${p[1]}\% = ${p[0] + p[1]}\%$ bạn rất thích hoặc thích (hơn một nửa), nên kết luận hợp lí` : R`chỉ khảo sát một nhóm học sinh nên dữ liệu không đại diện cho toàn trường, kết luận chung cho cả trường là không hợp lí`}.` };
};
// 14. Đúng/Sai thực tế: biểu đồ quạt có một phần bị che + tổng số
T[14] = (n, pat) => {
  const C = pick(pies4), k = C.cats.length, p = compC(C, 5, 10), N = 20 * int(5, 30), [ta, tb, tc, td] = pat; if (!p || !uniq(p)) return null;
  const mi = int(0, k - 1), others = shuffle([...Array(k).keys()].filter((i) => i !== mi)), [A, B, D] = others, c = p.map((x) => (N * x) / 100);
  const pa = ta ? p[mi] : p[mi] + pick([-5, 5]), vb = tb ? c[A] : p[A], vc = tc ? c[mi] + c[B] : c[mi] + c[B] + N / 20, diff = Math.abs(c[mi] - c[D]), vd = td ? diff : diff + N / 10;
  if (pa <= 0) return null;
  const kh = C.est ? 'khoảng ' : '';
  return { answer: pat, _mkey: `${C.title},${p},${mi},${N}`, image: imgPath(n, 14), _fig: () => save(n, 14, pieSVG(C.title, C.cats.map((x, i) => [x, p[i], i === mi ? '?' : undefined]))),
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}, trong đó tỉ lệ của ${C.cats[mi]} bị che (dấu "?"). Biết ${C.tot(N)}. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) ${C.cats[mi]} chiếm $${pa}\%$.`, R`b) Có ${kh}$${vb}$ ${C.noun} thuộc nhóm "${C.cats[A]}".`,
      R`c) Có ${kh}$${vc}$ ${C.noun} thuộc nhóm "${C.cats[mi]}" hoặc "${C.cats[B]}".`, R`d) Số ${C.noun} thuộc nhóm "${C.cats[mi]}" và số ${C.noun} thuộc nhóm "${C.cats[D]}" chênh lệch nhau ${kh}$${vd}$.`],
    verify: `(()=>{const p=${JSON.stringify(p)};const m=100-p.filter((_,i)=>i!==${mi}).reduce((a,b)=>a+b,0);const c=p.map((x,i)=>${N}*(i===${mi}?m:x)/100);return [m===${pa},c[${A}]===${vb},c[${mi}]+c[${B}]===${vc},Math.abs(c[${mi}]-c[${D}])===${vd}];})()`,
    explanation: R`a) ${TF(ta)}: ${C.cats[mi]} chiếm $100\% - (${p.filter((_, i) => i !== mi).map((x) => `${x}\%`).join(' + ')}) = ${p[mi]}\%$. b) ${TF(tb)}: $${N} \cdot ${p[A]}\% = ${c[A]}$${tb ? '' : R` (không phải $${p[A]}$)`}. c) ${TF(tc)}: $${N} \cdot (${p[mi]}\% + ${p[B]}\%) = ${c[mi] + c[B]}$. d) ${TF(td)}: ${C.cats[mi]}: $${c[mi]}$, ${C.cats[D]}: $${c[D]}$, chênh lệch $${diff}$.` };
};
// 15. Đúng/Sai thực tế: nhiệt độ theo giờ (SGK 5.12)
const TEMP = [['Hà Nội', 'mùa thu', 18], ['Đà Nẵng', 'mùa hè', 24], ['Sa Pa', 'mùa xuân', 8], ['Cần Thơ', 'mùa khô', 23], ['Huế', 'mùa thu', 19]];
T[15] = (n, pat) => {
  const [city, season, base] = pick(TEMP), hs = [8, 10, 12, 14, 16, 18, 20], pk = int(2, 4), [ta, tb, tc, td] = pat;
  const t = [base + int(0, 3)]; for (let i = 1; i < 7; i++) t.push(t[i - 1] + (i <= pk ? int(1, 3) : -int(1, 3)));
  const d = t.slice(1).map((v, i) => v - t[i]), mnD = Math.min(...d); if (d.filter((x) => x === mnD).length > 1 || !uniq(t.slice(pk))) return null;
  const jd = d.indexOf(mnD), M = Math.max(...t), hM = hs[t.indexOf(M)];
  const ia = int(0, 6), va = ta ? t[ia] : t[(ia + 1) % 7]; if (!ta && va === t[ia]) return null;
  const hb = tb ? hM : hs[t.indexOf(M) + pick([-1, 1])];
  const [i1, i2] = [int(0, 2), int(4, 6)], dc = t[i2] - t[i1]; if (dc === 0) return null;
  const vc = tc ? Math.abs(dc) : Math.abs(dc) + 2;
  const others = d.map((x, i) => i).filter((i) => i !== jd); const jdShown = td ? jd : pick(others);
  return { answer: pat, _mkey: `${city},${t}`, image: imgPath(n, 15), _fig: () => save(n, 15, lineSVG(`Nhiệt độ ở ${city} vào một ngày ${season}`, hs.map(String), [{ ys: t }], 'Nhiệt độ (°C)', 'Thời điểm (giờ)', false)),
    prompt: R`Biểu đồ ở hình bên biểu diễn nhiệt độ ở ${city} tại một số thời điểm trong một ngày ${season}. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Lúc $${hs[ia]}$ giờ, nhiệt độ là $${va}$ °C.`, R`b) Trong các thời điểm đo, nhiệt độ cao nhất là $${M}$ °C, lúc $${hb}$ giờ.`,
      R`c) Từ $${hs[i1]}$ giờ đến $${hs[i2]}$ giờ, nhiệt độ ${dc > 0 ? 'tăng' : 'giảm'} $${vc}$ °C.`,
      R`d) Giữa hai lần đo liên tiếp, nhiệt độ giảm nhiều nhất là từ $${hs[jdShown]}$ giờ đến $${hs[jdShown + 1]}$ giờ.`],
    verify: `(()=>{const t=${JSON.stringify(t)},h=${JSON.stringify(hs)};const d=t.slice(1).map((v,i)=>v-t[i]);const j=d.indexOf(Math.min(...d));const M=Math.max(...t);return [t[${ia}]===${va},h[t.indexOf(M)]===${hb},Math.abs(t[${i2}]-t[${i1}])===${vc},j===${jdShown}];})()`,
    explanation: R`Đọc biểu đồ: ${hs.map((h, i) => `$${h}$ giờ: $${t[i]}$ °C`).join('; ')}. a) ${TF(ta)}: lúc $${hs[ia]}$ giờ nhiệt độ là $${t[ia]}$ °C. b) ${TF(tb)}: cao nhất $${M}$ °C lúc $${hM}$ giờ. c) ${TF(tc)}: $${t[i2]} - ${t[i1]} = ${dc}$, nhiệt độ ${dc > 0 ? 'tăng' : 'giảm'} $${Math.abs(dc)}$ °C. d) ${TF(td)}: giảm nhiều nhất là $${-mnD}$ °C, từ $${hs[jd]}$ giờ đến $${hs[jd + 1]}$ giờ.` };
};
// 16. Đúng/Sai thực tế: cách khảo sát (Bài 17)
const PLAN = [['thời gian (giờ) sử dụng Internet vào hai ngày cuối tuần', 'câu lạc bộ Tin học', true], ['số giờ ngủ mỗi đêm', 'đội tuyển học sinh giỏi', true],
  ['môn thể thao yêu thích', 'câu lạc bộ bóng đá', false], ['phương tiện đến trường', 'lớp 7A', false], ['số quyển sách đọc trong một tháng', 'câu lạc bộ Đọc sách', true],
  ['món ăn yêu thích ở căng tin', 'lớp 6B', false]];
T[16] = (n, pat) => {
  const [topic, club, isNum] = pick(PLAN), name = pick(NAMES), N = 50 * int(12, 30), c = int(20, 36), m = int(3, 8), k = int(20, 40), [ta, tb, tc, td] = pat;
  const rand = tc; // c) đúng khi khảo sát ngẫu nhiên
  const asked = rand ? m * c : k, shown = td ? asked : asked + pick([-1, 1]) * (rand ? c : 5);
  const how = rand ? `chọn ngẫu nhiên $${m}$ bạn ở mỗi lớp (trường có $${c}$ lớp)` : `chỉ phát phiếu hỏi cho $${k}$ bạn trong ${club}`;
  return { answer: pat, _mkey: `${topic},${N},${rand ? `${c},${m}` : k}`,
    prompt: R`Để tìm hiểu ${topic} của $${N}$ học sinh trong trường, bạn ${name} ${how}. Xét tính đúng sai của các mệnh đề sau.`,
    options: [R`a) Dữ liệu ${name} thu được ${ta === isNum ? 'là số liệu' : 'không phải là số liệu'}.`,
      R`b) Đối tượng ${name} cần quan tâm là ${tb ? `toàn bộ $${N}$ học sinh của trường` : `chỉ những bạn được hỏi`}.`,
      R`c) Dữ liệu ${name} thu được đảm bảo tính đại diện cho học sinh toàn trường.`, R`d) Số bạn ${name} đã hỏi là $${shown}$.`],
    verify: `(()=>{return [${ta === isNum ? isNum : !isNum},${!!tb},${rand},${asked}===${shown}];})()`,
    explanation: R`a) ${TF(ta)}: dữ liệu về ${topic} ${isNum ? 'là số nên là số liệu' : 'không phải là số'}. b) ${TF(tb)}: đối tượng cần quan tâm là toàn bộ $${N}$ học sinh của trường. c) ${TF(tc)}: ${rand ? 'các bạn được chọn ngẫu nhiên ở tất cả các lớp nên dữ liệu đảm bảo tính đại diện' : `chỉ hỏi các bạn trong ${club} nên dữ liệu không đại diện cho toàn trường`}. d) ${TF(td)}: số bạn được hỏi là ${rand ? R`$${m} \cdot ${c} = ${asked}$` : `$${k}$`}.` };
};
// 17. Trả lời ngắn: hiệu hai giá trị thập phân đọc trên biểu đồ
const DEC = [
  { title: 'Chiều cao của cây đậu', yName: 'Chiều cao (cm)', xs: ['1', '2', '3', '4', '5'], xN: 'Ngày', w: (x) => `ngày ${x}`, up: true, a: 0.3, b: 4.5, ask: 'chiều cao của cây đậu tăng thêm bao nhiêu xăng-ti-mét' },
  { title: 'Thành tích chạy 1 500 m của một vận động viên', yName: 'Thời gian (phút)', xs: ['1', '2', '3', '4', '5', '6'], xN: 'Tuần', w: (x) => `tuần ${x}`, up: false, a: 5.5, b: 9.5, ask: 'thời gian chạy của vận động viên giảm được bao nhiêu phút' },
  { title: 'Cân nặng của một em bé', yName: 'Cân nặng (kg)', xs: ['1', '2', '3', '4', '5', '6'], xN: 'Tháng tuổi', w: (x) => `tháng tuổi thứ ${x}`, up: true, a: 3.5, b: 8.5, ask: 'cân nặng của em bé tăng thêm bao nhiêu ki-lô-gam' },
];
T[17] = (n) => {
  const C = pick(DEC), k = C.xs.length, vs = Array.from({ length: k }, () => r1(C.a + int(0, Math.round((C.b - C.a) * 10)) / 10)).sort((x, y) => (C.up ? x - y : y - x));
  if (!uniq(vs)) return null;
  const ans = r1(Math.abs(vs[k - 1] - vs[0]));
  return { answer: [String(ans), fmt(ans)], _mkey: `${C.title},${vs}`, image: imgPath(n, 17), _fig: () => save(n, 17, lineSVG(C.title, C.xs, [{ ys: vs }], C.yName, C.xN, false)),
    verify: `Math.round(Math.abs(${vs[k - 1]}-${vs[0]})*10)/10`,
    prompt: R`Biểu đồ ở hình bên biểu diễn ${low(C.title)}. Từ ${C.w(C.xs[0])} đến ${C.w(C.xs[k - 1])}, ${C.ask}?`,
    explanation: R`Đọc biểu đồ: ${C.w(C.xs[0])} là $${tx(vs[0])}$, ${C.w(C.xs[k - 1])} là $${tx(vs[k - 1])}$. ${C.up ? 'Tăng thêm' : 'Giảm được'}: $${tx(Math.max(vs[0], vs[k - 1]))} - ${tx(Math.min(vs[0], vs[k - 1]))} = ${tx(ans)}$.` };
};
// 18. Trả lời ngắn: bảng số lượng → tỉ lệ phần trăm (Bài 18, Ví dụ 2)
T[18] = (n) => {
  const C = pick(PIES), k = C.cats.length, p = compC(C, 1, 5), N = pick([200, 300, 400, 500]); if (!p) return null;
  const cnt = p.map((x) => (N * x) / 100), j = int(0, k - 1);
  return { answer: [String(p[j])], _mkey: `${C.title},${cnt}`, image: imgPath(n, 18), _fig: () => save(n, 18, tableSVG(C.head, C.cats, cnt)),
    verify: `(()=>{const c=${JSON.stringify(cnt)};return c[${j}]*100/c.reduce((a,b)=>a+b,0);})()`,
    prompt: R`Bảng ở hình bên là kết quả khảo sát về ${low(C.title).replace(/^tỉ lệ /, '')}. Tính tỉ lệ phần trăm của ${C.cats[j]} trên tổng số (chỉ ghi số, không ghi dấu %).`,
    explanation: R`Tổng số: $${cnt.join(' + ')} = ${N}$. Tỉ lệ của ${C.cats[j]}: $\dfrac{${cnt[j]}}{${N}} \cdot 100\% = ${p[j]}\%$.` };
};
// 19. Trả lời ngắn thực tế: phần bị che + tổng số → hiệu hai số lượng
T[19] = (n) => {
  const C = pick(pies4), k = C.cats.length, p = compC(C, 5, 10), N = 20 * int(10, 40); if (!p) return null;
  const mi = int(0, k - 1), oth = [...Array(k).keys()].filter((i) => i !== mi && p[i] < p[mi]); if (!oth.length) return null;
  const o = pick(oth), ans = (N * (p[mi] - p[o])) / 100;
  return { answer: [String(ans)], _mkey: `${C.title},${p},${mi},${N},${o}`, image: imgPath(n, 19), _fig: () => save(n, 19, pieSVG(C.title, C.cats.map((x, i) => [x, p[i], i === mi ? '?' : undefined]))),
    verify: `(()=>{const p=${JSON.stringify(p)};const m=100-p.filter((_,i)=>i!==${mi}).reduce((a,b)=>a+b,0);return ${N}*m/100-${N}*p[${o}]/100;})()`,
    prompt: R`Biểu đồ hình quạt tròn ở hình bên biểu diễn ${low(C.title)}, trong đó tỉ lệ của ${C.cats[mi]} bị che (dấu "?"). Biết ${C.tot(N)}. Số ${C.noun} thuộc nhóm "${C.cats[mi]}" nhiều hơn số ${C.noun} thuộc nhóm "${C.cats[o]}" ${C.est ? 'khoảng ' : ''}bao nhiêu?`,
    explanation: R`${C.cats[mi]} chiếm $100\% - (${p.filter((_, i) => i !== mi).map((x) => `${x}\%`).join(' + ')}) = ${p[mi]}\%$. Số ${C.noun} loại ${C.cats[mi]}: $${N} \cdot ${p[mi]}\% = ${(N * p[mi]) / 100}$; loại ${C.cats[o]}: $${N} \cdot ${p[o]}\% = ${(N * p[o]) / 100}$. Hiệu: $${(N * p[mi]) / 100} - ${(N * p[o]) / 100} = ${ans}$.` };
};
// 20. Trả lời ngắn thực tế: mức tăng lớn nhất giữa hai thời điểm liên tiếp (SGK 5.13)
T[20] = (n) => {
  const C = pick(LINES), k = int(6, 8), xs = xsOf(C, k), ys = randVals(C, k);
  const d = ys.slice(1).map((y, i) => y - ys[i]), mx = Math.max(...d); if (mx <= 0 || d.filter((x) => x === mx).length > 1 || d.filter((x) => x > 0).length < 2) return null;
  const j = d.indexOf(mx);
  if (ys[j + 1] === Math.max(...ys) && pick([0, 1])) return null;
  return { answer: [String(mx)], _mkey: `${C.title},${ys}`, image: imgPath(n, 20), _fig: () => save(n, 20, lineSVG(C.title, xs, [{ ys }], C.yName, xName(C))),
    verify: `(()=>{const y=${JSON.stringify(ys)};return Math.max(...y.slice(1).map((v,i)=>v-y[i]));})()`,
    prompt: R`Biểu đồ ở hình bên biểu diễn ${C.noun}. So với ${C.years ? 'năm' : 'tháng'} liền trước, ${C.noun} tăng nhiều nhất là bao nhiêu ${C.unit}?`,
    explanation: R`Mức tăng (giảm) so với ${C.years ? 'năm' : 'tháng'} liền trước: ${d.map((x, i) => `${xWord(C, xs[i + 1])}: $${x > 0 ? '+' : ''}${x}$`).join('; ')}. Tăng nhiều nhất là $${mx}$ ${C.unit} (${xWord(C, xs[j + 1])} so với ${xWord(C, xs[j])}).` };
};
// 21. Trả lời ngắn thực tế: hai biểu đồ quạt nam / nữ (SGK 5.18)
const DREAM = [['Mơ ước nghề nghiệp', ['Bác sĩ', 'Công an', 'Giáo viên', 'Kĩ sư', 'Nghề khác'], 'có mơ ước trở thành', ['bác sĩ', 'công an', 'giáo viên', 'kĩ sư']],
  ['Môn học yêu thích', ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên', 'Môn khác'], 'yêu thích nhất môn', ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên']]];
T[21] = (n) => {
  const [ttl, cats, verb, ask] = pick(DREAM), pb = comp(5, 5, 5), pg = comp(5, 5, 5), B = 20 * int(4, 9), G = 20 * int(4, 9), j = int(0, 3); if (!pb || !pg || pb[j] === pg[j]) return null;
  const ans = (B * pb[j] + G * pg[j]) / 100, all = B + G;
  const draw = () => { const a = pieSVG(`${ttl} của các bạn nam`, cats.map((c, i) => [c, pb[i]]), 480, 300), b = pieSVG(`${ttl} của các bạn nữ`, cats.map((c, i) => [c, pg[i]]), 480, 300); save(n, 21, svgWrap(970, 300, nest(0, 0, a) + nest(490, 0, b))); };
  return { answer: [String(ans)], _mkey: `${ttl},${pb},${pg},${B},${G},${j}`, image: imgPath(n, 21), _fig: draw,
    verify: `${B}*${pb[j]}/100+${G}*${pg[j]}/100`,
    prompt: R`Một nhóm nghiên cứu khảo sát ${low(ttl)} của học sinh khối 7 trong một tỉnh và thu được kết quả như hai biểu đồ ở hình bên. Một trường của tỉnh này có $${all}$ học sinh khối 7, gồm $${B}$ bạn nam và $${G}$ bạn nữ. Hãy dự đoán số học sinh khối 7 của trường ${verb} ${ask[j]}.`,
    explanation: R`Bạn nam ${verb} ${ask[j]}: $${pb[j]}\%$, bạn nữ: $${pg[j]}\%$. Dự đoán: $${B} \cdot ${pb[j]}\% + ${G} \cdot ${pg[j]}\% = ${(B * pb[j]) / 100} + ${(G * pg[j]) / 100} = ${ans}$ (học sinh). Không được lấy chung một tỉ lệ cho cả $${all}$ bạn vì tỉ lệ của nam và nữ khác nhau.` };
};
// 22. Trả lời ngắn thực tế: hai đường trên một biểu đồ (SGK Bài 19, Ví dụ 2)
const SHOP = [['Số lượng máy tính bán được', 'Máy để bàn', 'Máy xách tay', 'máy tính xách tay', 'máy tính để bàn', 'chiếc'],
  ['Số lượng xe bán được ở một cửa hàng', 'Xe đạp', 'Xe đạp điện', 'xe đạp điện', 'xe đạp', 'chiếc'],
  ['Số lượng sách bán được ở một nhà sách', 'Sách in', 'Sách điện tử', 'sách điện tử', 'sách in', 'cuốn']];
T[22] = (n) => {
  const [ttl, n1, n2, w2, w1, u] = pick(SHOP), xs = MONTHS.slice(0, 6);
  const a = Array.from({ length: 6 }, () => 5 * int(1, 17)).sort((x, y) => y - x), b = Array.from({ length: 6 }, () => 5 * int(4, 12)).sort((x, y) => x - y);
  if (!uniq(a) || !uniq(b) || a.some((v, i) => v === b[i])) return null;
  const sa = a.reduce((s, x) => s + x, 0), sb = b.reduce((s, x) => s + x, 0), ans = sb - sa; if (ans <= 0) return null;
  return { answer: [String(ans)], _mkey: `${ttl},${a},${b}`, image: imgPath(n, 22), _fig: () => save(n, 22, lineSVG(ttl, xs, [{ name: n1, ys: a }, { name: n2, ys: b }], 'Số lượng', 'Tháng')),
    verify: `(()=>{const a=${JSON.stringify(a)},b=${JSON.stringify(b)};return b.reduce((s,x)=>s+x,0)-a.reduce((s,x)=>s+x,0);})()`,
    prompt: R`Biểu đồ ở hình bên biểu diễn số ${w1} và số ${w2} một cửa hàng bán được trong sáu tháng đầu năm. Trong sáu tháng đó, tổng số ${w2} bán được nhiều hơn tổng số ${w1} bao nhiêu ${u}?`,
    explanation: R`Tổng số ${w2}: $${b.join(' + ')} = ${sb}$. Tổng số ${w1}: $${a.join(' + ')} = ${sa}$. Hiệu: $${sb} - ${sa} = ${ans}$ (${u}).` };
};

// ---------- Thông tin câu (đề gốc) ----------
const META = [
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'NB', true], ['mcq', 'NB', false],
  ['mcq', 'NB', false], ['mcq', 'NB', false], ['mcq', 'TH', false], ['mcq', 'TH', true],
  ['mcq', 'TH', false], ['mcq', 'TH', false], ['mcq', 'VD', true], ['mcq', 'VD', false],
  ['tf', 'TH', true], ['tf', 'TH', true], ['tf', 'VD', true], ['tf', 'NB', true],
  ['short', 'NB', false], ['short', 'NB', false], ['short', 'VD', true], ['short', 'TH', false],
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
      const k = `${i}|` + qkey(q); if (seen.has(k)) continue; delete q._mkey; delete q._opts; delete q._vals;
      if (kind === 'short' && shortSeen[i].has(q.answer[0]) && tries < 15000) continue;
      seen.add(k); if (kind === 'short') shortSeen[i].add(q.answer[0]);
      const fg = q._fig; delete q._fig; if (fg) fg();
      return { kind, muc, thuc_te, bam_may: false, prompt: q.prompt, ...(q.image ? { image: q.image } : {}),
        ...(q.options ? { options: q.options } : {}), answer: q.answer, points: PTS[kind], verify: q.verify, explanation: q.explanation };
    }
    throw new Error(`Đề ${n} câu ${i + 1}: không tìm được bộ số`);
  });
  const nn = String(n).padStart(2, '0');
  exams.push({ slug: `toan7-on-tap-chuong-5-${nn}`, title: `Ôn tập chương V — Đề ${n}`, sort_order: n, time_limit_min: 90,
    description: 'Đề bài tập về nhà Ôn tập chương V (Thu thập và biểu diễn dữ liệu), cấu trúc THPT: 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn.', questions: qs });
}
const head = { grade: 7, chapter: 'Chương V. Thu thập và biểu diễn dữ liệu', topic: 'Ôn tập chương V', level: 'kha' };
writeFileSync(out1, JSON.stringify({ ...head, exams: exams.slice(0, 1) }, null, 2) + '\n', 'utf8');
writeFileSync(out2, JSON.stringify({ ...head, exams: exams.slice(1) }, null, 2) + '\n', 'utf8');
console.log(`Đã sinh ${exams.length} đề (${exams.length * 22} câu): ${out1}, ${out2}`);
