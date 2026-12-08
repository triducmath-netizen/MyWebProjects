// Báo cáo tuần (dùng chung cho giáo viên và phụ huynh):
//   * bảng điểm tuần của lớp, phiếu điểm từng em (so với điểm trung bình lớp);
//   * phân tích từng bài: câu sai, dạng, kiến thức – kĩ năng, 5 năng lực cốt lõi môn Toán (CT GDPT 2018).
// Dữ liệu lấy từ hàm class_week_report / student_week_report (supabase/migrations/20261213000000_weekly_reports.sql).
// Trang in dựng bằng HTML (khổ A4) rồi in qua khung ẩn — trong hộp thoại in chọn "Lưu thành PDF" để gửi Zalo.
import { el, fmtNum, mondayOf, toISODate } from './common.js?v=20261212a';

// Mã · tên · gợi ý luyện tập.
export const NANG_LUC = [
  ['TD', 'Tư duy và lập luận toán học', 'Tập giải thích từng bước vì sao đúng/sai; luyện câu Đúng/Sai, so sánh, chứng minh ngắn.'],
  ['MH', 'Mô hình hoá toán học', 'Luyện bài toán thực tế: đọc đề, đặt ẩn, lập biểu thức/phương trình, đối chiếu kết quả với thực tế.'],
  ['GQ', 'Giải quyết vấn đề toán học', 'Luyện bài vận dụng nhiều bước: tóm tắt đề, chọn cách giải, kiểm tra lại đáp số.'],
  ['GT', 'Giao tiếp toán học', 'Nắm chắc định nghĩa, kí hiệu, thuật ngữ; đọc kĩ đề và hình vẽ; trình bày lời giải rõ ràng.'],
  ['CC', 'Sử dụng công cụ, phương tiện học toán', 'Luyện dùng máy tính cầm tay, thước, compa; đọc bảng số liệu, biểu đồ, đồ thị chính xác.'],
];
export const NL_NAME = Object.fromEntries(NANG_LUC.map(([c, n]) => [c, n]));
export const MUC_LABEL = { NB: 'Nhận biết', TH: 'Thông hiểu', VD: 'Vận dụng', VDC: 'Vận dụng cao' };
export const KIND_NAME = { mcq: 'Trắc nghiệm', tf: 'Đúng/Sai', short: 'Trả lời ngắn', paper: 'Bài giấy' };
export const SOURCE_NAME = { paper: 'Bài kiểm tra trên giấy', online: 'Bài trực tuyến', homework: 'Bài về nhà', practice: 'Tự luyện' };

// Câu chưa gắn năng lực: ước lượng theo mức độ (hoặc loại câu nếu chưa có mức độ).
export function suggestNangLuc(q) {
  const byMuc = { NB: ['GT'], TH: ['TD', 'GT'], VD: ['GQ', 'TD'], VDC: ['GQ', 'TD'] };
  if (q.muc && byMuc[q.muc]) return byMuc[q.muc];
  return { mcq: ['TD'], tf: ['TD', 'GT'], short: ['GQ'] }[q.kind] || ['GQ'];
}
export function nangLucOf(q) {
  return q.nang_luc?.length ? { codes: q.nang_luc, est: false } : { codes: suggestNangLuc(q), est: true };
}

// ---------- Tuần ----------
const dmy = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
const fromIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export function weekTitle(iso) {
  const a = fromIso(iso);
  return `Tuần từ ngày ${dmy(a)} đến ngày ${dmy(new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6))}`;
}
// Tuần hiện tại và các tuần trước (mới nhất trước).
export function weekOptions(n = 20) {
  const mon = mondayOf(new Date());
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() - 7 * i);
    const iso = toISODate(d);
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6);
    return { iso, label: `${i === 0 ? 'Tuần này' : i === 1 ? 'Tuần trước' : `Tuần ${dmy(d).slice(0, 5)}`}: ${dmy(d).slice(0, 5)} – ${dmy(end)}` };
  });
}
export function weekSelect(value, onchange) {
  const opts = weekOptions();
  if (value && !opts.some((o) => o.iso === value)) opts.push({ iso: value, label: weekTitle(value) });
  return el('select', { onchange: (e) => onchange(e.target.value) },
    opts.map((o) => el('option', { value: o.iso, selected: o.iso === value, text: o.label })));
}

// ---------- Tính toán ----------
const r2 = (x) => Math.round(x * 100) / 100;
export const on10 = (sc) => (sc?.status === 'done' && Number(sc.max) > 0 ? (Number(sc.score) / Number(sc.max)) * 10 : null);
export function scoreOf(report, key, sid) { return report.scores.find((s) => s.key === key && s.student_id === sid) || null; }
export function statusText(sc) {
  if (!sc) return '—';
  return { done: `${fmtNum(sc.score)}/${fmtNum(sc.max)}`, missed: 'Không nộp', doing: 'Đang làm', todo: 'Chưa làm', pending: 'Chưa chấm' }[sc.status] || '—';
}
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
// Bài tự luyện của một em trong tuần, mỗi lần làm một mục (giống một bài).
export function practiceOf(report, sid) {
  return (report.practice || []).filter((p) => p.student_id === sid)
    .map((p) => ({ it: { key: p.key, kind: 'practice', title: p.title, topic: p.topic, avg10: p.avg10, max: p.max }, sc: p }));
}
// Điểm tự luyện của em (thang 10, trung bình các lần làm trong tuần) — tính như một bài.
export function practiceAvg(report, sid) { return mean(practiceOf(report, sid).map((x) => on10(x.sc)).filter((x) => x != null)); }
export function classPracticeAvg(report) { return mean((report.practice || []).map(on10).filter((x) => x != null)); }
// "TB của em": các bài trong tuần + (nếu có) điểm tự luyện tính như một bài.
export function weekAvg(report, sid) {
  const xs = report.items.map((it) => on10(scoreOf(report, it.key, sid))).filter((x) => x != null);
  const p = practiceAvg(report, sid);
  if (p != null) xs.push(p);
  return mean(xs);
}
// Trung bình lớp của "TB của em" các em có ít nhất một bài.
export function classWeekAvg(report) {
  const ids = [...new Set([...report.scores, ...(report.practice || [])].map((s) => s.student_id))];
  const xs = ids.map((id) => weekAvg(report, id)).filter((x) => x != null);
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

// Danh sách câu của một bài em đã làm, kèm điểm đạt và nhãn. null = chưa có chi tiết (lí do ở .why).
export function questionsOf(report, item, sc) {
  if (!sc || sc.status !== 'done') return null;
  if (item.kind === 'paper') {
    const items = Array.isArray(item.items) ? item.items : [];
    if (!items.length) return { why: 'Giáo viên chưa khai báo các câu của bài này.' };
    const wrong = new Set(Array.isArray(sc.wrong_items) ? sc.wrong_items : []);
    if (!Array.isArray(sc.wrong_items)) return { why: 'Giáo viên chưa đánh dấu câu sai.' };
    return { list: items.map((it, i) => {
      const pts = Number(it.points) > 0 ? Number(it.points) : 1;
      return { no: i + 1, label: it.label || `Câu ${i + 1}`, kind: 'paper', points: pts, earned: wrong.has(i) ? 0 : pts,
        muc: it.muc || null, dang: it.dang || null, kien_thuc: it.kien_thuc || null, nang_luc: it.nang_luc || null };
    }) };
  }
  const qs = report.analysis?.[String(sc.attempt_id)];
  if (!qs) {
    if (sc.mode === 'manual') return { why: 'Bài chấm tay, giáo viên chưa đánh dấu câu sai.' };
    return { why: report.full ? 'Chưa có chi tiết từng câu.' : 'Phân tích từng câu hiện sau hạn nộp bài.' };
  }
  return { list: qs.map((q) => ({ ...q, label: `Câu ${q.no}`, points: Number(q.points), earned: Number(q.earned ?? 0) })) };
}
const isWrong = (q) => q.earned < q.points - 1e-9;

// Tổng hợp năng lực: tỉ lệ điểm đạt trên các câu có năng lực đó.
export function competencies(lists) {
  const acc = Object.fromEntries(NANG_LUC.map(([c]) => [c, { points: 0, earned: 0, est: false, wrong: 0 }]));
  for (const q of lists.flat()) {
    const { codes, est } = nangLucOf(q);
    for (const c of codes) {
      if (!acc[c]) continue;
      acc[c].points += q.points; acc[c].earned += q.earned;
      if (est) acc[c].est = true;
      if (isWrong(q)) acc[c].wrong += 1;
    }
  }
  return NANG_LUC.map(([code, name, tip]) => {
    const a = acc[code];
    const rate = a.points > 0 ? a.earned / a.points : null;
    const level = rate == null ? 'Chưa đánh giá' : rate >= 0.8 ? 'Tốt' : rate >= 0.5 ? 'Đạt' : 'Cần bổ sung';
    return { code, name, tip, rate, level, est: a.est, wrong: a.wrong };
  });
}

// ---------- HTML trang in ----------
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n2 = (x) => (x == null ? '—' : fmtNum(r2(x)));
const LOGO = new URL('../assets/logo-mark.svg', import.meta.url).href;

const CSS = `
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Be Vietnam Pro', Arial, sans-serif; color: #111; font-size: 11.5pt; line-height: 1.45; background: #fff; }
.page { padding: 4mm 2mm; }
.page + .page { page-break-before: always; break-before: page; }
.top { display: flex; align-items: center; gap: 10px; border-bottom: 2px solid #13294B; padding-bottom: 6px; }
.top img { width: 40px; height: 40px; }
.brand { font-weight: 700; color: #13294B; font-size: 13pt; letter-spacing: .02em; }
.brand small { display: block; font-weight: 500; color: #555; font-size: 9pt; letter-spacing: 0; }
.top .kind { margin-left: auto; font-weight: 600; color: #8a6d1d; font-size: 10pt; text-align: right; }
h1 { font-size: 15pt; text-align: center; margin: 10px 0 2px; color: #13294B; text-transform: uppercase; }
.week { text-align: center; margin: 0 0 8px; font-weight: 600; }
.info { display: flex; gap: 18px; flex-wrap: wrap; margin: 4px 0 8px; }
.info b { color: #13294B; }
h2 { font-size: 11.5pt; margin: 12px 0 4px; color: #13294B; text-transform: uppercase; }
h3 { font-size: 11pt; margin: 8px 0 3px; }
table { width: 100%; border-collapse: collapse; margin: 4px 0 6px; font-size: 10.5pt; }
th, td { border: 1px solid #777; padding: 3px 6px; vertical-align: top; }
th { background: #eef1f6; color: #13294B; text-align: center; }
td.c { text-align: center; white-space: nowrap; }
tr { page-break-inside: avoid; break-inside: avoid; }
tr.avg td { background: #fbf8ef; font-weight: 700; }
.up { color: #0b6b2f; } .down { color: #b3261e; }
.muted { color: #555; font-size: 9.5pt; }
.ok { color: #0b6b2f; }
.note { margin: 2px 0 6px; padding: 6px 10px; border-left: 3px solid #C9A23F; background: #fbf8ef; }
.need { color: #b3261e; font-weight: 600; }
.item { page-break-inside: avoid; break-inside: avoid; }
ul { margin: 2px 0 6px 18px; padding: 0; }
.sign { display: flex; justify-content: space-around; margin-top: 16px; text-align: center; }
.sign div { min-width: 40%; } .sign i { display: block; color: #555; font-size: 9.5pt; margin-bottom: 40px; }
@page { size: A4 portrait; margin: 12mm; }
`;

function header(kind) {
  return `<div class="top"><img src="${esc(LOGO)}" alt=""><div class="brand">TRÍ ĐỨC MATH<small>triducmath.vn · 0904 440 886</small></div>
<div class="kind">${esc(kind)}</div></div>`;
}
function doc(title, body, { landscape = false } = {}) {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${CSS}${landscape ? '@page { size: A4 landscape; margin: 10mm; }' : ''}</style></head><body>${body}</body></html>`;
}
const diffCell = (mine, avg) => {
  if (mine == null || avg == null) return '<td class="c">—</td>';
  const d = r2(mine - avg);
  return `<td class="c ${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' : ''}${fmtNum(d)}</td>`;
};

// Bảng điểm cả lớp.
export function classSheetHtml(report) {
  const cls = report.class?.name ?? '';
  const items = report.items;
  const hasP = (report.practice || []).length > 0;
  const head = `<tr><th>STT</th><th>Mã HS</th><th>Họ và tên</th>${items.map((it) =>
    `<th>${esc(it.title)}<br><span class="muted">${esc(SOURCE_NAME[it.kind])}</span></th>`).join('')}${
    hasP ? '<th>Tự luyện<br><span class="muted">TB các lần làm</span></th>' : ''}<th>TB của em</th></tr>`;
  const pCell = (sid) => { if (!hasP) return ''; const n = practiceOf(report, sid).length;
    return `<td class="c">${n ? `${n2(practiceAvg(report, sid))}<br><span class="muted">${n} bài</span>` : '—'}</td>`; };
  const rows = report.students.map((s, i) => `<tr><td class="c">${i + 1}</td><td class="c">${esc(s.code)}</td><td>${esc(s.full_name)}</td>${
    items.map((it) => { const sc = scoreOf(report, it.key, s.id); const x = on10(sc);
      return `<td class="c">${x != null ? n2(x) : esc(statusText(sc))}</td>`; }).join('')}${pCell(s.id)}<td class="c"><b>${n2(weekAvg(report, s.id))}</b></td></tr>`).join('');
  const avg = `<tr class="avg"><td colspan="3">Điểm trung bình của lớp</td>${items.map((it) => `<td class="c">${n2(it.avg10)}</td>`).join('')}${hasP ? `<td class="c">${n2(classPracticeAvg(report))}</td>` : ''}<td class="c">${n2(classWeekAvg(report))}</td></tr>`;
  const body = `<div class="page">${header('BẢNG ĐIỂM TUẦN')}
<h1>Bảng điểm lớp ${esc(cls)}</h1><p class="week">${esc(weekTitle(report.week_start))}</p>
${items.length || hasP ? `<table><thead>${head}</thead><tbody>${rows}${avg}</tbody></table>
<p class="muted">Điểm quy về thang 10. "TB của em" gồm các bài trong tuần và điểm tự luyện (tính như một bài). Điểm trung bình không tính bài không nộp, bài chưa làm, chưa chấm.</p>`
    : '<p>Tuần này lớp chưa có bài nào.</p>'}
<p class="muted">Ngày in: ${dmy(new Date())}</p></div>`;
  return doc(`Bảng điểm ${cls} — ${weekTitle(report.week_start)}`, body, { landscape: items.length + (hasP ? 1 : 0) > 4 });
}

function itemAnalysisHtml(report, it, sc, idx) {
  const x = on10(sc);
  const headLine = `<h3>${idx}. ${esc(it.title)} <span class="muted">(${esc(SOURCE_NAME[it.kind])}${it.topic ? ' · ' + esc(it.topic) : ''})</span> — ${
    sc?.status === 'done' ? `${fmtNum(sc.score)}/${fmtNum(sc.max)} điểm (thang 10: ${n2(x)}; TB lớp ${n2(it.avg10)})` : esc(statusText(sc))}</h3>`;
  const res = questionsOf(report, it, sc);
  if (!res) return `<div class="item">${headLine}</div>`;
  if (!res.list) return `<div class="item">${headLine}<p class="muted">${esc(res.why)}</p></div>`;
  const wrong = res.list.filter(isWrong);
  if (!wrong.length) return `<div class="item">${headLine}<p class="ok">Em làm đúng tất cả ${res.list.length} câu.</p></div>`;
  const rows = wrong.map((q) => {
    const nl = nangLucOf(q);
    return `<tr><td class="c">${esc(q.label)}</td><td>${esc(KIND_NAME[q.kind] || '')}${q.muc ? ' · ' + esc(MUC_LABEL[q.muc]) : ''}${
      q.sai_y ? `<br><span class="muted">sai ý ${esc(q.sai_y)}</span>` : ''}</td><td>${esc(q.dang || '—')}</td><td>${esc(q.kien_thuc || it.topic || '—')}</td><td>${
      nl.codes.map((c) => esc(NL_NAME[c])).join('; ')}${nl.est ? ' *' : ''}</td><td class="c">${fmtNum(r2(q.earned))}/${fmtNum(q.points)}</td></tr>`;
  }).join('');
  return `<div class="item">${headLine}<p>Em làm sai/chưa trọn điểm <b>${wrong.length}/${res.list.length}</b> câu:</p>
<table><thead><tr><th>Câu</th><th>Loại · mức độ</th><th>Dạng bài</th><th>Kiến thức – kĩ năng</th><th>Năng lực</th><th>Điểm</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

// Các bài của em trong tuần: bài giáo viên giao (theo thứ tự) rồi các lần tự luyện.
export function entriesOf(report, sid) {
  return [...report.items.map((it) => ({ it, sc: scoreOf(report, it.key, sid) })), ...practiceOf(report, sid)];
}

// Tổng hợp tuần của một em (dùng cho phiếu và lời nhận xét tự soạn).
export function weekSummary(report, sid) {
  const entries = entriesOf(report, sid);
  const lists = [];
  const kt = new Map();
  for (const { it, sc } of entries) {
    const res = questionsOf(report, it, sc);
    if (!res?.list) continue;
    lists.push(res.list);
    for (const q of res.list.filter(isWrong)) {
      const k = q.kien_thuc || it.topic; // chỉ kiến thức thật (không lấy tên bài)
      if (k) kt.set(k, (kt.get(k) || 0) + 1);
    }
  }
  return { entries, lists, kt: [...kt].sort((a, b) => b[1] - a[1]), comps: competencies(lists) };
}

// Lời nhận xét máy soạn sẵn (giáo viên sửa / thêm lời dặn trước khi in hoặc gửi).
export function autoComment(report, sid) {
  const s = report.students.find((x) => x.id === sid);
  const { entries, kt, comps, lists } = weekSummary(report, sid);
  const given = entries.filter((e) => e.it.kind !== 'practice' && e.sc);
  const done = given.filter((e) => e.sc?.status === 'done');
  const missed = given.filter((e) => e.sc?.status === 'missed');
  const nPractice = entries.length - given.length;
  const mine = weekAvg(report, sid);
  const cls = classWeekAvg(report);
  const name = s ? s.full_name.trim().split(/\s+/).pop() : 'Em';
  const out = [];
  if (!entries.length) return `Tuần này ${name} chưa có bài làm nào được ghi nhận.`;
  let first = `Tuần này ${name} đã làm ${done.length}/${given.length} bài giáo viên giao`;
  if (nPractice) first += ` và tự luyện ${nPractice} bài`;
  if (mine != null) {
    first += `, điểm trung bình ${n2(mine)}/10`;
    if (cls != null) {
      const d = mine - cls;
      first += Math.abs(d) < 0.25 ? ` (ngang trung bình lớp ${n2(cls)})` : d > 0 ? ` (cao hơn trung bình lớp ${n2(cls)})` : ` (thấp hơn trung bình lớp ${n2(cls)})`;
    }
  }
  out.push(`${first}.`);
  if (missed.length) out.push(`Em chưa nộp: ${missed.map((e) => e.it.title).join('; ')} — cần nộp bài đúng hạn.`);
  if (kt.length) out.push(`Cần ôn lại: ${kt.slice(0, 3).map(([k]) => k).join('; ')}.`);
  const weak = comps.filter((c) => c.level === 'Cần bổ sung');
  const good = comps.filter((c) => c.level === 'Tốt');
  if (weak.length) out.push(`Năng lực cần bổ sung: ${weak.map((c) => c.name.toLowerCase()).join('; ')}.`);
  else if (lists.length && good.length) out.push(`Em làm tốt về ${good.map((c) => c.name.toLowerCase()).join('; ')}.`);
  if (mine != null && mine >= 8 && !missed.length) out.push('Em giữ vững phong độ nhé!');
  return out.join(' ');
}
// Lời nhận xét tuần: giáo viên đã lưu thì dùng, chưa có thì máy soạn.
export function savedReport(report, sid) { return (report.reports || []).find((r) => r.student_id === sid) || null; }
export function weekComment(report, sid) { return savedReport(report, sid)?.comment ?? autoComment(report, sid); }

// Phần thân phiếu của một em (một trang).
function studentPage(report, sid) {
  const s = report.students.find((x) => x.id === sid);
  if (!s) return '';
  const entries = entriesOf(report, sid);
  const mine = weekAvg(report, sid);
  const clsAvg = classWeekAvg(report);
  const rows = entries.map(({ it, sc }, i) => {
    const x = on10(sc);
    return `<tr><td class="c">${i + 1}</td><td>${esc(it.title)}<br><span class="muted">${esc(SOURCE_NAME[it.kind])}</span></td><td class="c">${esc(statusText(sc))}</td>
<td class="c"><b>${n2(x)}</b></td><td class="c">${n2(it.avg10)}</td>${diffCell(x, it.avg10)}</tr>`;
  }).join('');
  const lists = [];
  const kt = new Map(); // kiến thức – kĩ năng → { n câu sai, dạng }
  entries.forEach(({ it, sc }) => {
    const res = questionsOf(report, it, sc);
    if (!res?.list) return;
    lists.push(res.list);
    for (const q of res.list.filter(isWrong)) {
      const k = q.kien_thuc || it.topic || it.title;
      if (!kt.has(k)) kt.set(k, { n: 0, dang: new Set() });
      kt.get(k).n += 1;
      if (q.dang) kt.get(k).dang.add(q.dang);
    }
  });
  const comps = competencies(lists);
  const anyEst = comps.some((c) => c.est);
  const comments = entries.filter((x) => x.sc?.comment);
  const note = weekComment(report, sid);
  return `<div class="page">${header('PHIẾU BÁO ĐIỂM TUẦN')}
<h1>Phiếu báo điểm và nhận xét học tập</h1><p class="week">${esc(weekTitle(report.week_start))}</p>
<div class="info"><span>Họ và tên: <b>${esc(s.full_name)}</b></span><span>Mã HS: <b>${esc(s.code)}</b></span><span>Lớp: <b>${esc(report.class?.name ?? '')}</b></span></div>
<h2>1. Điểm các bài trong tuần</h2>
${entries.length ? `<table><thead><tr><th>STT</th><th>Bài</th><th>Điểm của em</th><th>Thang 10</th><th>TB lớp (thang 10)</th><th>So với TB lớp</th></tr></thead>
<tbody>${rows}<tr class="avg"><td colspan="3">Điểm trung bình của em</td><td class="c">${n2(mine)}</td><td class="c">${n2(clsAvg)}</td>${diffCell(mine, clsAvg)}</tr></tbody></table>
<p class="muted">Điểm trung bình chỉ tính các bài đã làm và đã chấm (không tính bài chưa làm, không nộp, chưa chấm); điểm tự luyện tính như một bài.</p>`
    : '<p>Tuần này lớp chưa có bài nào.</p>'}
<h2>Nhận xét của giáo viên</h2>
${note ? `<p class="note">${esc(note).replace(/\n/g, '<br>')}</p>` : ''}
${comments.length ? `<ul>${comments.map(({ it, sc }) => `<li><b>${esc(it.title)}:</b> ${esc(sc.comment)}</li>`).join('')}</ul>` : ''}
<h2>2. Phân tích từng bài làm</h2>
${entries.length ? entries.map(({ it, sc }, i) => itemAnalysisHtml(report, it, sc, i + 1)).join('') : '<p class="muted">—</p>'}
<h2>3. Tổng hợp tuần: kiến thức – kĩ năng cần bổ sung</h2>
${kt.size ? `<ul>${[...kt].sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `<li><b>${esc(k)}</b> — ${v.n} câu sai${v.dang.size ? ` (dạng: ${esc([...v.dang].join('; '))})` : ''}</li>`).join('')}</ul>`
    : `<p>${lists.length ? 'Không có câu sai trong các bài đã phân tích.' : 'Chưa có dữ liệu phân tích từng câu trong tuần.'}</p>`}
<h2>4. Tổng hợp tuần: năng lực cốt lõi môn Toán</h2>
${lists.length ? `<table><thead><tr><th>Năng lực</th><th>Tỉ lệ điểm đạt</th><th>Đánh giá</th><th>Gợi ý luyện tập</th></tr></thead><tbody>${
  comps.map((c) => `<tr><td>${esc(c.name)}${c.est ? ' *' : ''}</td><td class="c">${c.rate == null ? '—' : `${Math.round(c.rate * 100)}%`}</td>
<td class="c ${c.level === 'Cần bổ sung' ? 'need' : c.level === 'Tốt' ? 'ok' : ''}">${esc(c.level)}</td><td>${c.level === 'Cần bổ sung' || c.level === 'Đạt' ? esc(c.tip) : ''}</td></tr>`).join('')}</tbody></table>
<p class="muted">Tỉ lệ điểm đạt trên các câu đòi hỏi năng lực đó: từ 80% "Tốt", 50–80% "Đạt", dưới 50% "Cần bổ sung".${anyEst ? ' (*) Có câu chưa được giáo viên gắn nhãn năng lực — ước lượng theo mức độ câu hỏi.' : ''}</p>`
    : '<p class="muted">Chưa có dữ liệu phân tích từng câu trong tuần.</p>'}
<div class="sign"><div><i>Giáo viên</i></div><div><i>Phụ huynh đã xem</i></div></div>
<p class="muted">Ngày in: ${dmy(new Date())}</p></div>`;
}

export function studentSheetsHtml(report, ids) {
  const name = ids.length === 1 ? report.students.find((s) => s.id === ids[0])?.full_name : `lớp ${report.class?.name ?? ''}`;
  return doc(`Phiếu điểm ${name ?? ''} — ${weekTitle(report.week_start)}`, ids.map((id) => studentPage(report, id)).join(''));
}

// ---------- In / xem trước ----------
// In qua khung ẩn (không bị chặn cửa sổ bật lên, dùng được trên điện thoại). Chọn "Lưu thành PDF" để có file.
export function printHtml(html) {
  const frame = el('iframe', { style: 'position:fixed;right:0;bottom:0;width:0;height:0;border:0', 'aria-hidden': 'true' });
  document.body.append(frame);
  frame.contentDocument.open(); frame.contentDocument.write(html); frame.contentDocument.close();
  const go = () => { frame.contentWindow.focus(); frame.contentWindow.print(); setTimeout(() => frame.remove(), 60000); };
  // Chờ logo và phông chữ tải xong.
  const ready = frame.contentDocument.fonts?.ready ?? Promise.resolve();
  Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]).then(() => setTimeout(go, 300));
}
// Xem trước ngay trong trang.
export function previewFrame(html) {
  const frame = el('iframe', { class: 'report-preview', title: 'Xem trước', srcdoc: html,
    style: 'width:100%;min-height:480px;border:1px solid #d6dbe4;border-radius:8px;background:#fff' });
  frame.addEventListener('load', () => {
    const fit = () => { frame.style.height = `${frame.contentDocument.documentElement.scrollHeight + 8}px`; };
    fit(); setTimeout(fit, 600);
  });
  return frame;
}
