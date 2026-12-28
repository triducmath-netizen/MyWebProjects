// Trang giáo viên — Ngân hàng đề: Khối → Chương → Bài/Chuyên đề, thu gọn mặc định,
// tìm kiếm + lọc theo loại đề và mức độ; nút "Giao bài" ngay cạnh từng đề.
// Giáo viên: xem, sửa, giao đề. Chỉ quản trị viên: ẩn/hiện, xóa đề.
// Quyền được kiểm tra trên máy chủ (RLS); giao diện chỉ ẩn nút cho gọn.
import { sb, el, toast, errMsg, askConfirm, openDialog } from '../portal/common.js?v=20261219j';
import { rpcAll } from '../portal/rpc-all.js?v=20261228a';
import { fmtDeadline } from '../portal/quiz-common.js?v=20261219j';
import { renderQuizEditor, deleteQuiz } from './quiz.js?v=20261225a';

export const LEVELS = [['tb', 'Mức độ 1'], ['kha', 'Mức độ 2'], ['gioi', 'Mức độ 3']];
export const levelName = (lv) => LEVELS.find((l) => l[0] === lv)?.[1] ?? lv;
const KINDS = [['practice', 'Luyện tập chuyên đề'], ['homework', 'Về nhà theo bài'], ['review', 'Ôn tập học kì']];
const REVIEW_KEY = '~review';

let ctx; // { state, rerender, isAdmin }

export function renderBankTab(view, context) {
  ctx = context;
  ctx.state.bank ??= { grade: '', q: '', kind: '', level: '', open: new Set() };
  if (ctx.state.bankQuizId) {
    return renderQuizEditor(view, ctx.state.bankQuizId, context, {
      bank: true,
      back: () => { ctx.state.bankQuizId = null; ctx.rerender(); },
    });
  }
  return renderList(view);
}

// Bỏ dấu, chữ thường — để tìm "so nguyen" vẫn ra "Số nguyên".
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
const kindOf = (z) => (z.usage === 'homework' ? 'homework' : /^ôn tập/i.test(z.topic) ? 'review' : 'practice');
const ROMAN = { I: 1, V: 5, X: 10, L: 50 };
const roman = (s) => [...s].reduce((acc, ch, i, a) => acc + (ROMAN[ch] < (ROMAN[a[i + 1]] || 0) ? -ROMAN[ch] : ROMAN[ch]), 0);
const chapterNo = (c) => { const m = /^Chương\s+([IVXL]+)\b/i.exec(c || ''); return m ? roman(m[1].toUpperCase()) : null; };
const chapterName = (c) => String(c || '').replace(/^Chương\s+[IVXL0-9]+\s*[.:–-]?\s*/i, '').trim();
const vnSort = (a, b) => a.localeCompare(b, 'vi', { numeric: true });

async function renderList(view) {
  const f = ctx.state.bank;
  const box = el('div', { class: 'section-gap' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  const head = el('div', { class: 'panel bank-tools' });
  const given = el('div', { class: 'section-gap', hidden: true });
  view.append(head, given, box);

  const myClasses = ctx.state.classes.filter((c) => c.active);
  const [{ data: all, error }, assigned] = await Promise.all([rpcAll(sb, 'bank_quizzes'), loadAssigned(myClasses)]);
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }

  // ----- Khối lớp: mặc định khối của lớp thầy cô đang chọn -----
  const grades = [...new Set(all.map((z) => z.grade))].sort((a, b) => a - b);
  if (!grades.includes(Number(f.grade))) {
    const cur = ctx.state.classes.find((c) => c.id === ctx.state.classId)?.grade;
    f.grade = String(grades.includes(cur) ? cur : grades.includes(myClasses[0]?.grade) ? myClasses[0].grade : grades[0] ?? '');
  }
  const inGrade = all.filter((z) => z.grade === Number(f.grade));

  // ----- Thanh công cụ -----
  const search = el('input', { type: 'search', placeholder: 'Tìm tên đề, bài, chương…', value: f.q });
  let timer;
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { f.q = search.value; draw(); }, 200); });
  const pick = (label, key, opts) => el('label', { class: 'field' }, label,
    el('select', { onchange: (e) => { f[key] = e.target.value; draw(); } },
      el('option', { value: '', text: 'Tất cả' }),
      opts.map(([v, t]) => el('option', { value: v, selected: f[key] === v, text: t }))));
  head.replaceChildren(
    el('div', { class: 'bank-head' },
      el('h2', { text: 'Ngân hàng đề' }),
      el('div', { class: 'grade-chips', role: 'tablist' }, grades.map((g) => el('button', {
        class: 'chip', role: 'tab', 'aria-selected': String(String(g) === f.grade), text: `Toán ${g}`,
        onclick: () => { f.grade = String(g); f.open.clear(); ctx.rerender(); } })))),
    el('div', { class: 'row bank-filters' },
      el('label', { class: 'field bank-search' }, 'Tìm kiếm', search),
      pick('Loại đề', 'kind', KINDS),
      pick('Mức độ', 'level', LEVELS)),
    el('p', { class: 'muted small', text: 'Bấm tên chương để mở. "Giao bài" chép đề thành bài của lớp — theo dõi kết quả ở tab "Bài tập trực tuyến". Đề về nhà theo bài: mỗi học sinh nhận ngẫu nhiên một đề riêng. Bài đang còn hạn thì không giao lại được.' }));

  // ----- Gom nhóm Chương → (luyện tập | về nhà theo bài) -----
  // Đề luyện tập chuyên đề không ghi chương: khớp theo tên chương của đề về nhà cùng khối.
  const chapterOfTopic = new Map();
  for (const z of inGrade) if (z.usage === 'homework' && z.chapter) chapterOfTopic.set(norm(chapterName(z.chapter)), z.chapter);
  const groupKey = (z) => {
    const k = kindOf(z);
    if (k === 'review') return REVIEW_KEY;
    if (k === 'homework') return z.chapter || 'Chưa ghi chương';
    return chapterOfTopic.get(norm(z.topic)) || z.topic;
  };

  function draw() {
    const q = norm(f.q.trim());
    const list = inGrade.filter((z) => (!f.kind || kindOf(z) === f.kind) && (!f.level || z.level === f.level)
      && (!q || norm(`${z.title} ${z.topic} ${z.chapter || ''}`).includes(q)));
    if (!list.length) {
      box.replaceChildren(el('div', { class: 'panel empty' },
        el('h3', { text: inGrade.length ? 'Không có đề nào khớp tìm kiếm / bộ lọc' : `Toán ${f.grade} chưa có đề nào` })));
      return;
    }
    const groups = new Map();
    for (const z of list) {
      const k = groupKey(z);
      if (!groups.has(k)) groups.set(k, { key: k, practice: [], review: [], lessons: new Map(), minLesson: 9999 });
      const g = groups.get(k);
      const kind = kindOf(z);
      if (kind === 'homework') {
        if (!g.lessons.has(z.topic)) g.lessons.set(z.topic, []);
        g.lessons.get(z.topic).push(z);
        g.minLesson = Math.min(g.minLesson, z.lesson_no ?? 9999);
      } else g[kind].push(z);
    }
    const order = (g) => (g.key === REVIEW_KEY ? -1 : chapterNo(g.key) ?? (g.minLesson < 9999 ? 100 + g.minLesson : 10000));
    const sorted = [...groups.values()].sort((a, b) => order(a) - order(b) || vnSort(a.key, b.key));
    box.replaceChildren(...sorted.map((g) => groupBlock(g, !!q, assigned)));
  }
  draw();
  renderGiven(given, myClasses.filter((c) => c.grade === Number(f.grade)));
}

// ---------- Bài đang giao cho các lớp của khối đang xem ----------
// Gồm đề của lớp (từ ngân hàng hoặc tự soạn) và bài về nhà, chưa thu hồi.
// Bài quá hạn xếp riêng, thu gọn: vẫn thu hồi hoặc gia hạn được.
const classLabel = (name) => (/^lớp\s/i.test(name) ? name : `Lớp ${name}`); // tên lớp có thể đã ghi sẵn chữ "Lớp"
async function renderGiven(box, classes) {
  if (!classes.length) return;
  const f = ctx.state.bank;
  const ids = classes.map((c) => c.id);
  const submitted = (z) => !!z.quiz_attempts?.some((a) => a.submitted_at);
  const [{ data: qz, error: e1 }, { data: hw, error: e2 }] = await Promise.all([
    sb.from('quizzes').select('id, title, class_id, due_at, time_limit_min, source_quiz_id, quiz_attempts(submitted_at)')
      .in('class_id', ids).is('homework_id', null).eq('published', true),
    sb.from('homework').select('id, lesson, class_id, due_at, time_limit_min, quizzes(id, quiz_attempts(submitted_at))')
      .in('class_id', ids).eq('published', true),
  ]);
  box.hidden = false;
  if (e1 || e2) {
    box.replaceChildren(el('div', { class: 'panel' }, el('p', { class: 'error-text', text: errMsg(e1 || e2) })));
    return;
  }
  const rows = [
    ...qz.map((z) => ({ id: z.id, class_id: z.class_id, due_at: z.due_at, limit: z.time_limit_min, name: z.title, isLesson: false,
      key: `q${z.source_quiz_id ?? `-${z.id}`}`, kind: 'Cả lớp chung đề', done: `Đã nộp ${(z.quiz_attempts || []).filter((a) => a.submitted_at).length}` })),
    ...hw.map((h) => ({ id: h.id, class_id: h.class_id, due_at: h.due_at, limit: h.time_limit_min, name: h.lesson, isLesson: true,
      key: `h${h.lesson}`, kind: 'Về nhà theo bài', done: `Đã nộp ${(h.quizzes || []).filter(submitted).length}/${h.quizzes?.length ?? 0}` })),
  ].map((x) => ({ ...x, cname: classLabel(classes.find((c) => c.id === x.class_id).name), late: !!x.due_at && new Date(x.due_at) <= new Date() }));
  // Hạn gần nhất lên trước, không hạn xuống cuối; bài quá hạn thì mới quá hạn lên trước.
  const time = (x) => (x.due_at ? new Date(x.due_at).getTime() : Infinity);
  const active = rows.filter((x) => !x.late).sort((a, b) => (time(a) === time(b) ? 0 : time(a) - time(b)));
  const late = rows.filter((x) => x.late).sort((a, b) => time(b) - time(a));
  // Bài quá hạn đã giao lại lượt mới: không gia hạn lượt cũ, tránh lớp có hai lượt cùng một bài.
  const again = new Set(active.map((x) => `${x.class_id}|${x.key}`));

  const row = (x) => {
    const blocked = x.late && again.has(`${x.class_id}|${x.key}`);
    return el('div', { class: 'bank-row' },
      el('div', { class: 'bank-main' },
        el('b', { text: x.name }),
        el('span', { class: `badge${x.late ? ' warn' : ''}`, text: x.due_at ? `${x.late ? 'Quá hạn' : 'Hạn'} ${fmtDeadline(x.due_at)}` : 'Không hạn' }),
        el('span', { class: 'muted small', text: `${x.kind} · ${x.done}` })),
      el('div', { class: 'acts' },
        el('button', { class: 'btn btn-navy btn-sm', text: x.due_at ? 'Gia hạn' : 'Đặt hạn', disabled: blocked,
          title: blocked ? 'Lớp đang có lượt giao mới của bài này.' : null, onclick: () => extendDialog(x) }),
        el('button', { class: 'btn btn-outline btn-sm', text: 'Thu hồi', onclick: () => revokeOne(x) })));
  };
  const byClass = (list) => classes.flatMap((c) => {
    const mine = list.filter((x) => x.class_id === c.id);
    return mine.length ? [el('h4', { class: 'bank-sub', text: `${classLabel(c.name)} · ${mine.length} bài` }), ...mine.map(row)] : [];
  });
  const lateBox = late.length ? el('details', { class: 'given-late', open: !!f.openLate },
    el('summary', { class: 'muted small', text: `${late.length} bài đã quá hạn, chưa thu hồi (bấm để xem)` }), ...byClass(late)) : null;
  lateBox?.addEventListener('toggle', () => { f.openLate = lateBox.open; });
  box.replaceChildren(el('div', { class: 'panel given' },
    el('h3', { text: `Bài đang giao · Toán ${f.grade}` }),
    active.length ? null : el('p', { class: 'muted small', text: `Không có bài nào còn hạn ở ${classes.map((c) => classLabel(c.name)).join(', ')}.` }),
    ...byClass(active), lateBox));
}

async function revokeOne(x) {
  if (!await askConfirm(`Thu hồi "${x.name}" ở ${x.cname}? Bài không còn ở mục "Bài giáo viên giao" của học sinh. Bài đã làm và điểm vẫn được giữ.`)) return;
  const { data, error } = x.isLesson
    ? await sb.rpc('homework_set_published', { p_homework: x.id, p_published: false })
    : await sb.from('quizzes').update({ published: false }).eq('id', x.id).select('id');
  if (error || (!x.isLesson && !data?.length)) { toast(error ? errMsg(error) : 'Không thu hồi được bài này.', 'error'); return; }
  toast(`Đã thu hồi ở ${x.cname}.`);
  ctx.rerender();
}

function extendDialog(x) {
  // Bài còn hạn: cộng thêm từ hạn cũ. Bài quá hạn hoặc chưa có hạn: cộng từ hôm nay, giữ giờ của hạn cũ (mặc định 21:00).
  const old = x.due_at ? new Date(x.due_at) : null;
  const plus = (days) => {
    const d = old && !x.late ? new Date(old) : new Date();
    if (!old) d.setHours(21, 0, 0, 0); else if (x.late) d.setHours(old.getHours(), old.getMinutes(), 0, 0);
    d.setDate(d.getDate() + days);
    return toLocalInput(d);
  };
  const due = el('input', { type: 'datetime-local', value: plus(1) });
  const btn = el('button', { class: 'btn btn-gold', type: 'button', text: 'Lưu hạn mới' });
  const dlg = openDialog(x.due_at ? 'Gia hạn bài đã giao' : 'Đặt hạn nộp', el('div', { class: 'form-grid' },
    el('p', {}, el('b', { text: x.name }), el('br'), el('span', { class: 'muted small',
      text: `${x.cname} · ${x.due_at ? `hạn hiện tại ${fmtDeadline(x.due_at)}` : 'chưa đặt hạn'}` })),
    el('div', { class: 'row' }, [[1, '+1 ngày'], [3, '+3 ngày'], [7, '+1 tuần']].map(([n, t]) =>
      el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: t, onclick: () => { due.value = plus(n); } }))),
    el('label', { class: 'field' }, 'Hạn nộp mới', due),
    el('div', { class: 'row' }, btn, el('button', { class: 'btn btn-outline', type: 'button', text: 'Hủy', onclick: () => dlg.close() }))));
  btn.addEventListener('click', async () => {
    if (!due.value) { toast('Chọn hạn nộp mới.', 'error'); return; }
    const dueAt = new Date(due.value).toISOString();
    if (new Date(dueAt) <= new Date()) { toast('Hạn nộp phải sau thời điểm hiện tại.', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Đang lưu…';
    const { data, error } = x.isLesson
      ? await sb.rpc('homework_update', { p_homework: x.id, p_due: dueAt, p_time_limit: x.limit })
      : await sb.from('quizzes').update({ due_at: dueAt }).eq('id', x.id).select('id');
    if (error || (!x.isLesson && !data?.length)) {
      toast(error ? errMsg(error) : 'Không đổi được hạn của bài này.', 'error');
      btn.disabled = false; btn.textContent = 'Lưu hạn mới'; return;
    }
    dlg.close();
    toast(`${x.cname}: hạn mới ${fmtDeadline(dueAt)}.`);
    ctx.rerender();
  });
}

// Bài đã giao cho các lớp thầy cô dạy: để hiện "Đã giao: 6A" và khóa nút "Giao bài".
// out.quiz / out.lesson: tên lớp đã giao (chưa thu hồi). out.open*: lớp đang còn hiệu lực
// (chưa quá hạn hoặc không đặt hạn) — khóa → hạn nộp; các lớp này không giao lại được.
async function loadAssigned(classes) {
  // out.rows*: các lượt giao chưa thu hồi { id, class_id, due_at } — dùng cho nút "Thu hồi".
  const out = { quiz: new Map(), lesson: new Map(), openQuiz: new Map(), openLesson: new Map(), rowsQuiz: new Map(), rowsLesson: new Map() };
  if (!classes.length) return out;
  const ids = classes.map((c) => c.id);
  const name = new Map(classes.map((c) => [c.id, c.name]));
  const add = (map, k, cls) => { if (!map.has(k)) map.set(k, new Set()); map.get(k).add(name.get(cls)); };
  const addRow = (map, k, r) => { if (!map.has(k)) map.set(k, []); map.get(k).push(r); };
  const addOpen = (map, k, r) => {
    if (r.due_at && new Date(r.due_at) <= new Date()) return;
    if (!map.has(k)) map.set(k, new Map());
    map.get(k).set(r.class_id, r.due_at);
  };
  const [{ data: qz, error: e1 }, { data: hw, error: e2 }] = await Promise.all([
    sb.from('quizzes').select('id, source_quiz_id, class_id, due_at').in('class_id', ids).is('homework_id', null)
      .eq('published', true).not('source_quiz_id', 'is', null),
    sb.from('homework').select('id, grade, lesson, class_id, due_at').in('class_id', ids).eq('published', true),
  ]);
  for (const r of qz || []) {
    add(out.quiz, r.source_quiz_id, r.class_id);
    addOpen(out.openQuiz, r.source_quiz_id, r);
    addRow(out.rowsQuiz, r.source_quiz_id, r);
  }
  for (const r of hw || []) {
    const k = `${r.grade}|${r.lesson}`;
    add(out.lesson, k, r.class_id);
    addOpen(out.openLesson, k, r);
    addRow(out.rowsLesson, k, r);
  }
  out.error = e1 || e2 || null;
  return out;
}

// Nút "Giao bài" mất tác dụng khi mọi lớp cùng khối (không có thì mọi lớp) đang còn bài này.
function assignButton(grade, open, onclick) {
  const active = ctx.state.classes.filter((c) => c.active);
  const same = active.filter((c) => c.grade === grade);
  const targets = same.length ? same : active;
  const locked = targets.length > 0 && targets.every((c) => open?.has(c.id));
  return el('button', { class: 'btn btn-gold btn-sm', text: locked ? 'Đã giao' : 'Giao bài', disabled: locked,
    title: locked ? 'Bài còn hiệu lực. Chỉ giao lại khi đã hết hạn hoặc đã thu hồi.' : 'Giao bài cho lớp', onclick });
}

function groupBlock(g, forceOpen, assigned) {
  const f = ctx.state.bank;
  const isReview = g.key === REVIEW_KEY;
  const title = isReview ? 'Ôn tập học kì' : g.key;
  const nPractice = g.practice.length + g.review.length;
  const counts = [nPractice ? `${nPractice} đề luyện tập` : null, g.lessons.size ? `${g.lessons.size} bài có đề về nhà` : null]
    .filter(Boolean).join(' · ');
  const det = el('details', { class: 'bank-group', open: forceOpen || f.open.has(g.key) },
    el('summary', {}, el('span', { class: 'bank-group-title', text: title }), el('span', { class: 'muted small', text: counts })));
  det.addEventListener('toggle', () => { if (det.open) f.open.add(g.key); else f.open.delete(g.key); });

  const lvIdx = (lv) => LEVELS.findIndex((l) => l[0] === lv);
  const byLevel = (a, b) => lvIdx(a.level) - lvIdx(b.level) || a.sort_order - b.sort_order || a.id - b.id;
  const singles = [...g.practice, ...g.review].sort((a, b) => vnSort(a.topic, b.topic) || byLevel(a, b));
  if (singles.length) {
    if (g.lessons.size) det.append(el('h4', { class: 'bank-sub', text: 'Luyện tập chuyên đề' }));
    det.append(...singles.map((z) => quizRow(z, assigned.quiz.get(z.id), assigned.openQuiz.get(z.id), assigned.rowsQuiz.get(z.id))));
  }
  if (g.lessons.size) {
    det.append(el('h4', { class: 'bank-sub', text: 'Về nhà theo bài · mỗi học sinh nhận ngẫu nhiên một đề' }));
    const lessons = [...g.lessons.entries()].sort((a, b) => (a[1][0].lesson_no ?? 9999) - (b[1][0].lesson_no ?? 9999) || vnSort(a[0], b[0]));
    det.append(...lessons.map(([lesson, vs]) => {
      const k = `${vs[0].grade}|${lesson}`;
      return lessonRow(lesson, vs.sort(byLevel), assigned.lesson.get(k), assigned.openLesson.get(k), assigned.rowsLesson.get(k));
    }));
  }
  return det;
}

const givenBadge = (set) => (set?.size ? el('span', { class: 'badge', text: `Đã giao: ${[...set].sort(vnSort).join(', ')}` }) : null);

function quizRow(z, given, open, rows) {
  const meta = [`${z.question_count} câu`, z.time_limit_min ? `${z.time_limit_min} phút` : null,
    z.submitted_count ? `${z.submitted_count} lượt luyện` : null].filter(Boolean).join(' · ');
  const canAssign = z.published && z.question_count > 0;
  return el('div', { class: 'bank-row' },
    el('div', { class: 'bank-main' },
      el('span', { class: `lv lv-${z.level}`, text: levelName(z.level) }),
      el('b', { text: z.title }),
      el('span', { class: 'muted small', text: meta }),
      z.published ? null : el('span', { class: 'badge warn', text: 'Đang ẩn' }),
      givenBadge(given)),
    el('div', { class: 'acts' },
      canAssign ? assignButton(z.grade, open, () => assignDialog({ quiz: z }, open)) : null,
      revokeButton(z.title, rows, false),
      el('button', { class: 'btn btn-outline btn-sm', text: 'Xem / sửa', onclick: () => openQuiz(z) }),
      adminMenu(z)));
}

function lessonRow(lesson, variants, given, open, rows) {
  const pub = variants.filter((v) => v.published);
  const nq = variants[0]?.question_count ?? 0;
  const list = el('div', { class: 'variant-grid' }, variants.map((v, i) => el('div', { class: 'variant' },
    el('button', { class: 'linklike', title: v.title, text: `Đề ${i + 1}${v.published ? '' : ' (ẩn)'}`, onclick: () => openQuiz(v) }),
    adminMenu(v))));
  const more = el('details', { class: 'variants' }, el('summary', { text: `Xem ${variants.length} đề` }), list);
  return el('div', { class: 'bank-row lesson' },
    el('div', { class: 'bank-main' },
      el('b', { text: lesson }),
      el('span', { class: 'muted small', text: `${pub.length} đề tương đương · ${nq} câu/đề` }),
      givenBadge(given)),
    el('div', { class: 'acts' },
      pub.length ? assignButton(variants[0].grade, open,
        () => assignDialog({ lesson, grade: variants[0].grade, count: pub.length, limit: variants[0].time_limit_min }, open)) : null,
      revokeButton(lesson, rows, true)),
    more);
}

const openQuiz = (z) => { ctx.state.bankQuizId = z.id; ctx.rerender(); };

// Nút "⋯" (chỉ quản trị viên): ẩn/hiện, xóa đề.
function adminMenu(z) {
  if (!ctx.isAdmin()) return null;
  const locked = z.attempt_count > 0;
  const menu = el('details', { class: 'more-menu' },
    el('summary', { class: 'btn btn-outline btn-sm', title: 'Thêm', 'aria-label': 'Thêm thao tác', text: '⋯' }),
    el('div', { class: 'more-pop' },
      el('button', { class: 'btn btn-outline btn-sm', text: z.published ? 'Ẩn đề' : 'Hiện đề',
        title: z.published ? 'Học sinh sẽ không thấy đề này' : 'Học sinh thấy lại đề này', onclick: () => togglePublish(z) }),
      el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa đề', disabled: locked,
        title: locked ? 'Đề đã có học sinh làm nên không xóa được. Có thể "Ẩn đề".' : 'Xóa đề',
        onclick: () => deleteQuiz(z, () => ctx.rerender()) })));
  return menu;
}
// Bấm ra ngoài thì đóng menu "⋯" đang mở.
document.addEventListener('click', (e) => {
  for (const m of document.querySelectorAll('details.more-menu[open]')) if (!m.contains(e.target)) m.open = false;
});

async function togglePublish(z) {
  const msg = z.published
    ? `Ẩn đề "${z.title}"? Học sinh sẽ không thấy đề này nữa. Bài đã làm vẫn được giữ.`
    : `Hiện lại đề "${z.title}" cho học sinh?`;
  if (!await askConfirm(msg)) return;
  const { error } = await sb.from('quizzes').update({ published: !z.published }).eq('id', z.id);
  if (error) { toast(errMsg(error), 'error'); return; }
  toast(z.published ? 'Đã ẩn đề.' : 'Đã hiện đề.');
  ctx.rerender();
}

// ---------- Thu hồi bài đã giao ----------
// rows: các lượt giao chưa thu hồi của đề / bài này ({ id, class_id, due_at }).
// Thu hồi: bài biến mất khỏi thẻ "Bài giáo viên giao" của học sinh; bài đã làm và điểm vẫn giữ.
function revokeButton(name, rows, isLesson) {
  if (!rows?.length) return null;
  return el('button', { class: 'btn btn-outline btn-sm', text: 'Thu hồi', title: 'Thu hồi bài đã giao',
    onclick: () => revokeDialog(name, rows, isLesson) });
}

function revokeDialog(name, rows, isLesson) {
  const cname = new Map(ctx.state.classes.map((c) => [c.id, c.name]));
  const items = rows.map((r) => ({ r, box: el('input', { type: 'checkbox', checked: rows.length === 1 }) }));
  const btn = el('button', { class: 'btn btn-gold', type: 'button', text: 'Thu hồi' });
  const dlg = openDialog('Thu hồi bài đã giao', el('div', { class: 'form-grid' },
    el('p', {}, el('b', { text: name }), el('br'), el('span', { class: 'muted small',
      text: 'Bài thu hồi không còn ở mục "Bài giáo viên giao" của học sinh. Bài đã làm và điểm vẫn được giữ; có thể giao lại sau.' })),
    ...items.map(({ r, box }) => el('label', { class: 'check-line' }, box,
      ` Lớp ${cname.get(r.class_id) ?? r.class_id} — ${r.due_at ? `hạn ${fmtDeadline(r.due_at)}` : 'không hạn'}`)),
    el('div', { class: 'row' }, btn, el('button', { class: 'btn btn-outline', type: 'button', text: 'Hủy', onclick: () => dlg.close() }))));

  btn.addEventListener('click', async () => {
    const pick = items.filter((x) => x.box.checked).map((x) => x.r);
    if (!pick.length) { toast('Chọn lớp cần thu hồi.', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Đang thu hồi…';
    let error = null;
    if (isLesson) {
      for (const r of pick) {
        ({ error } = await sb.rpc('homework_set_published', { p_homework: r.id, p_published: false }));
        if (error) break;
      }
    } else {
      ({ error } = await sb.from('quizzes').update({ published: false }).in('id', pick.map((r) => r.id)));
    }
    if (error) { toast(errMsg(error), 'error'); btn.disabled = false; btn.textContent = 'Thu hồi'; return; }
    dlg.close();
    toast(`Đã thu hồi ở lớp ${pick.map((r) => cname.get(r.class_id) ?? r.class_id).join(', ')}.`);
    ctx.rerender();
  });
}

// ---------- Giao bài: chọn lớp, hạn nộp, thời gian làm ----------
const p2 = (n) => String(n).padStart(2, '0');
const toLocalInput = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
const defaultDue = () => { const d = new Date(Date.now() + 7 * 864e5); d.setHours(21, 0, 0, 0); return toLocalInput(d); };

// target: { quiz } — một đề luyện tập; hoặc { lesson, grade, count, limit } — bộ đề về nhà theo bài.
function assignDialog(target, open = new Map()) {
  const grade = target.quiz?.grade ?? target.grade;
  const active = ctx.state.classes.filter((c) => c.active);
  if (!active.length) { toast('Thầy cô chưa được phân công lớp nào.', 'error'); return; }
  const same = active.filter((c) => c.grade === grade);
  const classes = [...same, ...active.filter((c) => c.grade !== grade)];
  const free = classes.filter((c) => !open.has(c.id));
  if (!free.length) { toast('Các lớp đều đang còn bài này. Chỉ giao lại khi đã hết hạn hoặc đã thu hồi.', 'error'); return; }
  const preferred = free.find((c) => c.id === ctx.state.classId && c.grade === grade) ?? free[0];
  const openNote = (c) => (!open.has(c.id) ? '' : open.get(c.id) ? ` — đã giao, hạn ${fmtDeadline(open.get(c.id))}` : ' — đã giao, không hạn');
  const cls = el('select', {}, classes.map((c) => el('option', { value: String(c.id), selected: c === preferred, disabled: open.has(c.id),
    text: (c.grade === grade ? c.name : `${c.name} (khối ${c.grade})`) + openNote(c) })));
  const isLesson = !!target.lesson;
  const due = el('input', { type: 'datetime-local', value: defaultDue() });
  const limit = el('input', { type: 'number', min: '1', max: '600', placeholder: 'Không giới hạn',
    value: String((target.quiz?.time_limit_min ?? target.limit) || '') });
  const btn = el('button', { class: 'btn btn-gold', type: 'button', text: 'Giao bài' });
  const name = isLesson ? target.lesson : target.quiz.title;
  const dlg = openDialog('Giao bài cho lớp', el('div', { class: 'form-grid' },
    el('p', {}, el('b', { text: name }), el('br'), el('span', { class: 'muted small', text: isLesson
      ? `Mỗi học sinh nhận ngẫu nhiên một trong ${target.count} đề tương đương.`
      : 'Cả lớp làm cùng đề này. Bài hiện ở mục "Bài giáo viên giao" của học sinh.' })),
    el('label', { class: 'field' }, 'Lớp', cls),
    el('label', { class: 'field' }, isLesson ? 'Hạn nộp' : 'Hạn nộp (để trống nếu không hạn)', due),
    el('label', { class: 'field' }, 'Thời gian làm (phút)', limit),
    el('div', { class: 'row' }, btn, el('button', { class: 'btn btn-outline', type: 'button', text: 'Hủy', onclick: () => dlg.close() }))));

  btn.addEventListener('click', async () => {
    const c = active.find((x) => String(x.id) === cls.value);
    const dueAt = due.value ? new Date(due.value).toISOString() : null;
    if (isLesson && !dueAt) { toast('Chọn hạn nộp.', 'error'); return; }
    if (dueAt && new Date(dueAt) <= new Date()) { toast('Hạn nộp phải sau thời điểm hiện tại.', 'error'); return; }
    const lim = limit.value.trim() === '' ? null : Number(limit.value);
    if (lim != null && !(Number.isInteger(lim) && lim >= 1 && lim <= 600)) { toast('Thời gian làm bài phải từ 1 đến 600 phút.', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Đang giao…';
    // Kiểm tra lại ngay trước khi giao: trang có thể đã mở lâu, hoặc nơi khác vừa giao.
    const now = await loadAssigned([c]);
    const stillOpen = isLesson ? now.openLesson.get(`${grade}|${target.lesson}`) : now.openQuiz.get(target.quiz.id);
    if (now.error || stillOpen?.has(c.id)) {
      toast(now.error ? errMsg(now.error) : `Lớp ${c.name} đã được giao bài này và bài còn hiệu lực.`, 'error');
      dlg.close(); ctx.rerender(); return;
    }
    const { data, error } = isLesson
      ? await sb.rpc('assign_homework', { p_class: c.id, p_lesson: target.lesson, p_due: dueAt, p_time_limit: lim })
      : await sb.rpc('assign_bank_quiz', { p_class: c.id, p_quiz: target.quiz.id, p_due: dueAt, p_time_limit: lim });
    if (error) { toast(errMsg(error), 'error'); btn.disabled = false; btn.textContent = 'Giao bài'; return; }
    dlg.close();
    toast(isLesson
      ? `Đã giao cho ${data.students} học sinh lớp ${c.name} (${Math.min(data.students, data.variants)} đề khác nhau).`
      : `Đã giao cho lớp ${c.name}${dueAt ? `, hạn ${fmtDeadline(dueAt)}` : ''}.`);
    ctx.rerender();
  });
}
