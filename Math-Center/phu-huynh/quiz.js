// Trang học sinh — làm bài trực tuyến, xem điểm và lời giải.
import { rpcAll } from '../portal/rpc-all.js?v=20261228a';
import { sb, el, fmtNum, toast, errMsg, openDialog, fmtDateTime, askConfirm } from '../portal/common.js?v=20261219j';
import {
  rich, imageUrls, qImage, KIND_LABEL, LETTERS, TF_LETTERS, reviewQuestion, isAnswered, fmtDeadline, isMissed, MISSED_TEXT,
} from '../portal/quiz-common.js?v=20261219j';
import { downloadQuizPdf } from '../portal/pdf-export.js?v=20261221a';

let timer = null;
let leaveGuard = null;
// Tài khoản phụ huynh: chỉ xem bài con đã làm, không làm bài.
let readOnly = false;
export function setReadOnly(v) { readOnly = !!v; }
function stopTaking() {
  if (timer) { clearInterval(timer); timer = null; }
  if (leaveGuard) { window.removeEventListener('beforeunload', leaveGuard); leaveGuard = null; }
}

// =====================================================================
// Danh sách bài: "Bài được giao" và "Luyện đề theo chuyên đề"
// =====================================================================
const LEVELS = [
  ['tb', 'Mức độ 1', 'Cơ bản'],
  ['kha', 'Mức độ 2', 'Vận dụng'],
  ['gioi', 'Mức độ 3', 'Nâng cao'],
];
const levelName = (lv) => LEVELS.find((l) => l[0] === lv)?.[1] ?? lv;
// Lựa chọn hiện tại, giữ nguyên khi quay lại từ trang làm bài / kết quả.
const nav = { grade: null, topic: null, level: null };

const ATTEMPT_COLS = 'id, quiz_id, deadline_at, submitted_at, score, max_score, mode';
const MODE_NOTE = { paper: 'Bài làm trên giấy · em tự nhập phiếu trả lời', manual: 'Bài làm trên giấy · giáo viên chấm' };
const QUIZ_COLS = 'id, title, description, time_limit_min, opens_at, due_at, show_key_after, question_count, class_id, grade, topic, level, sort_order';

async function loadAttempts(student) {
  let { data: attempts } = await sb.from('quiz_attempts').select(ATTEMPT_COLS).eq('student_id', student.id);
  // Bài đã hết giờ mà chưa bấm nộp → chốt bằng câu trả lời đã lưu.
  const expired = (attempts || []).filter((a) => !a.submitted_at && a.deadline_at && new Date(a.deadline_at) < new Date());
  if (expired.length) {
    await Promise.all(expired.map((a) => sb.rpc('submit_quiz', { p_attempt: a.id, p_answers: null })));
    ({ data: attempts } = await sb.from('quiz_attempts').select(ATTEMPT_COLS).eq('student_id', student.id));
  }
  return new Map((attempts || []).map((a) => [a.quiz_id, a]));
}

// Nút "← Danh sách bài": về danh sách đang mở (luyện đề, hoặc thẻ "Bài giáo viên giao").
let listBack = null;
function toList(box, student) { stopTaking(); if (listBack) listBack(); else renderQuizList(box, student); }

// Đề luyện tập thầy cô đã giao cho lớp của em: ẩn khỏi Luyện đề (bài nằm ở tab "Bài giáo viên giao").
// Trả về [{ quiz_id, grade, topic, level }]; lỗi thì coi như không có (không chặn trang).
export async function assignedPracticeIds(student) {
  const { data, error } = await sb.rpc('assigned_practice_ids', { p_student: student.id });
  return error ? [] : (data || []);
}

// Cùng một đề giao hai lần (đề ngân hàng) hoặc cùng một bài về nhà: trang học sinh chỉ hiện một.
// Giữ bản em đã làm (nộp sớm nhất), rồi bản đang làm dở; chưa làm bản nào thì giữ bản giao mới nhất.
// quizzes: các bài của đúng một em; byQuiz: quiz_id → lượt làm. Trả về id các bản cần ẩn.
export function duplicateQuizIds(quizzes, byQuiz) {
  const keyOf = (z) => (z.class_id == null ? null
    : z.homework_id != null ? `L|${z.grade}|${z.topic}` : z.source_quiz_id != null ? `S|${z.source_quiz_id}` : null);
  const rank = (z) => { const a = byQuiz.get(z.id); return a?.submitted_at ? 2 : a ? 1 : 0; };
  const better = (x, y) => {
    if (rank(x) !== rank(y)) return rank(x) > rank(y);
    if (rank(x) === 2) return new Date(byQuiz.get(x.id).submitted_at) < new Date(byQuiz.get(y.id).submitted_at);
    const d = new Date(x.created_at || 0) - new Date(y.created_at || 0);
    return d ? d > 0 : x.id > y.id;
  };
  const best = new Map();
  const hidden = new Set();
  for (const z of quizzes) {
    const k = keyOf(z);
    if (!k) continue;
    const cur = best.get(k);
    if (!cur) { best.set(k, z); continue; }
    if (cur.id === z.id) continue;
    if (better(z, cur)) { hidden.add(cur.id); best.set(k, z); } else hidden.add(z.id);
  }
  return hidden;
}

// Tab "Luyện đề & bài trực tuyến": chỉ còn luyện đề theo chuyên đề
// (bài trắc nghiệm thầy cô giao cho lớp nằm ở tab "Bài giáo viên giao").
export async function renderQuizList(box, student) {
  stopTaking();
  listBack = null;
  if (readOnly) return renderChildAttempts(box, student);
  const body = el('div', {}, el('p', { class: 'muted', text: 'Đang tải…' }));
  box.replaceChildren(body);
  return renderPractice(body, box, student);
}

function quizItem(box, student, z, a) {
  const now = new Date();
  const nq = z.question_count ?? 0;
  const info = [`${nq} câu`, z.time_limit_min ? `${z.time_limit_min} phút` : 'Không giới hạn thời gian',
    z.due_at ? `Hạn nộp: ${fmtDeadline(z.due_at)}` : null].filter(Boolean).join(' · ');
  let right;
  let available = false;
  if (a?.submitted_at) {
    right = el('div', { class: 'quiz-status' },
      el('div', { class: 'score' }, el('b', { text: fmtNum(a.score) }), el('span', { text: ` / ${fmtNum(a.max_score)}` })),
      el('button', { class: 'btn btn-outline btn-sm', text: 'Xem kết quả & lời giải', onclick: () => showResult(box, student, z, a.id) }));
  } else if (a) {
    right = readOnly ? el('span', { class: 'badge', text: 'Đang làm dở' })
      : el('button', { class: 'btn btn-gold', text: 'Làm tiếp', onclick: () => begin(box, student, z) });
  } else if (z.opens_at && new Date(z.opens_at) > now) {
    right = el('span', { class: 'badge warn', text: `Mở lúc ${fmtDeadline(z.opens_at)}` });
  } else if (isMissed(z, a, now)) {
    right = el('div', { class: 'quiz-status' },
      el('div', { class: 'score' }, el('b', { text: '0' }), el('span', { text: ' / 10' })),
      el('span', { class: 'badge warn', text: `${MISSED_TEXT} · hết hạn` }));
  } else if (z.due_at && new Date(z.due_at) <= now) {
    right = el('span', { class: 'badge warn', text: 'Đã hết hạn' });
  } else if (readOnly) {
    // Phụ huynh chỉ xem tên bài, số câu, hạn nộp — không làm bài, không tải đề.
    right = el('span', { class: 'badge warn', text: 'Chưa làm' });
  } else {
    available = true;
    const practice = z.class_id == null;
    right = el('div', { class: 'acts' },
      el('button', { class: 'btn btn-gold', text: 'Làm trên web', onclick: () => confirmStart(box, student, z, nq) }),
      el('button', { class: 'btn btn-outline btn-sm', text: 'Tải đề (PDF)', title: 'Tải đề về in ra giấy — đồng hồ không chạy',
        onclick: (e) => downloadPaper(z, e.currentTarget) }),
      practice ? el('button', { class: 'btn btn-outline btn-sm', text: 'Nhập đáp án bài giấy',
        title: 'Làm xong trên giấy thì nhập đáp án để được chấm điểm', onclick: () => answerSheet(box, student, z) }) : null);
  }
  const hint = available
    ? (z.class_id == null
      ? 'Làm trên giấy: tải đề, làm xong bấm "Nhập đáp án bài giấy" để được chấm điểm.'
      : 'Làm trên giấy: tải đề, làm xong nộp bài cho thầy cô để thầy cô nhập điểm.')
    : null;
  return el('div', { class: 'item' },
    el('div', { class: 'meta' }, el('b', { text: z.title }), el('span', { class: 'muted small', text: info }),
      a && !a.submitted_at && !readOnly ? el('span', { class: 'badge', text: 'Đang làm dở' }) : null,
      a?.submitted_at && MODE_NOTE[a.mode] ? el('span', { class: 'muted small', text: MODE_NOTE[a.mode] }) : null,
      hint ? el('span', { class: 'muted small', text: hint }) : null),
    right);
}

// =====================================================================
// Làm bài trên giấy
// =====================================================================
async function paperQuestions(z) {
  const { data, error } = await sb.rpc('quiz_paper_questions', { p_quiz: z.id });
  if (error) throw error;
  return data || [];
}

async function downloadPaper(z, button) {
  try {
    const questions = await paperQuestions(z);
    const urls = await imageUrls(questions.map((q) => q.image_path));
    await downloadQuizPdf(z, questions, urls, { button });
  } catch (err) { toast(errMsg(err), 'error'); }
}

// Phiếu trả lời: nhập đáp án bài đã làm trên giấy để máy chấm (chỉ đề luyện tập).
async function answerSheet(box, student, z) {
  stopTaking();
  box.replaceChildren(el('p', { class: 'muted', text: 'Đang tải phiếu trả lời…' }));
  let questions;
  try { questions = await paperQuestions(z); } catch (err) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(err) })); return; }
  const answers = {};
  const rows = questions.map((q, i) => {
    const name = `ps${q.id}`;
    let input;
    if (q.kind === 'mcq') {
      input = el('div', { class: 'sheet-opts', role: 'radiogroup', 'aria-label': `Câu ${i + 1}` }, LETTERS.map((L, k) =>
        el('label', { class: 'sheet-pick' },
          el('input', { type: 'radio', name, onchange: () => { answers[q.id] = k; } }), el('span', { text: L }))));
    } else if (q.kind === 'tf') {
      input = el('div', { class: 'sheet-tf' }, TF_LETTERS.map((L, k) => {
        const set = (v) => { const arr = Array.isArray(answers[q.id]) ? [...answers[q.id]] : [null, null, null, null]; arr[k] = v; answers[q.id] = arr; };
        return el('div', { class: 'sheet-tf-row' }, el('b', { text: `${L})` }),
          el('label', { class: 'sheet-pick' }, el('input', { type: 'radio', name: `${name}-${k}`, onchange: () => set(true) }), el('span', { text: 'Đ' })),
          el('label', { class: 'sheet-pick' }, el('input', { type: 'radio', name: `${name}-${k}`, onchange: () => set(false) }), el('span', { text: 'S' })));
      }));
    } else {
      const inp = el('input', { class: 'short-input', inputmode: 'text', autocomplete: 'off', placeholder: 'Đáp số', 'aria-label': `Đáp số câu ${i + 1}` });
      inp.addEventListener('input', () => { answers[q.id] = inp.value.replace(/[−‒–—﹣－]/g, '-'); });
      input = inp;
    }
    return el('div', { class: 'sheet-row' },
      el('span', { class: 'sheet-num', text: `Câu ${i + 1}` }),
      el('span', { class: 'muted small sheet-kind', text: KIND_LABEL[q.kind] }),
      input);
  });
  const submit = el('button', { class: 'btn btn-gold', text: 'Nộp phiếu trả lời' });
  submit.addEventListener('click', async () => {
    const left = questions.filter((q) => !isAnswered(q, answers[q.id])).length;
    const msg = left
      ? `Còn ${left} câu chưa nhập đáp án (sẽ tính 0 điểm). Vẫn nộp?`
      : 'Nộp phiếu trả lời? Mỗi đề chỉ nộp 1 lần, sau khi nộp em không sửa được nữa.';
    if (!await askConfirm(msg)) return;
    submit.disabled = true; submit.textContent = 'Đang chấm…';
    const { data, error } = await sb.rpc('submit_paper_quiz', { p_quiz: z.id, p_answers: answers });
    if (error) { toast(errMsg(error), 'error'); submit.disabled = false; submit.textContent = 'Nộp phiếu trả lời'; return; }
    toast('Đã chấm bài làm trên giấy của em.');
    showResult(box, student, z, data.attempt_id);
  });
  box.replaceChildren(
    el('div', { class: 'row', style: 'margin-bottom:16px' },
      el('button', { class: 'btn btn-outline btn-sm', text: '← Danh sách bài', onclick: () => toList(box, student) }),
      el('button', { class: 'btn btn-outline btn-sm', text: 'Tải đề (PDF)', onclick: (e) => downloadPaper(z, e.currentTarget) })),
    el('div', { class: 'panel' },
      el('p', { class: 'eyebrow dark', text: 'Phiếu trả lời bài làm trên giấy' }),
      el('h2', { text: z.title }),
      el('p', { class: 'muted', text: 'Chép đáp án em đã làm trên giấy vào phiếu này rồi bấm "Nộp phiếu trả lời". Máy sẽ chấm ngay và hiện lời giải chi tiết. Hãy nhập trung thực để biết đúng sức mình nhé!' })),
    el('div', { class: 'panel section-gap answer-sheet' }, rows),
    el('div', { class: 'quiz-end' }, submit));
  window.scrollTo({ top: 0 });
}

// Phụ huynh: danh sách bài trực tuyến con đã làm.
const LEVEL_NAME = { tb: 'Mức độ 1', kha: 'Mức độ 2', gioi: 'Mức độ 3' };
async function renderChildAttempts(box, student) {
  box.replaceChildren(el('p', { class: 'muted', text: 'Đang tải…' }));
  const [{ data: allAttempts, error }, todo, { data: assignedList }, hidden] = await Promise.all([
    sb.from('quiz_attempts')
      .select('id, quiz_id, submitted_at, score, max_score, started_at, mode, quizzes(id, title, class_id, homework_id, source_quiz_id, grade, topic, level, due_at, show_key_after, created_at)')
      .eq('student_id', student.id).order('started_at', { ascending: false }),
    childTodoSection(student),
    sb.rpc('child_quiz_list', { p_student: student.id }).select('id, title, class_id, student_id, homework_id, source_quiz_id, grade, topic, due_at, created_at'),
    assignedPracticeIds(student),
  ]);
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  // Lượt luyện tập của đề thầy cô đã giao cho lớp: bài làm đã chép sang bài giao, không hiện hai lần.
  const hiddenIds = new Set(hidden.map((h) => h.quiz_id));
  const attempts = (allAttempts || []).filter((a) => !(a.quizzes?.class_id == null && hiddenIds.has(a.quiz_id)));
  const tried = new Set((attempts || []).map((a) => a.quiz_id));
  const ofChild = (assignedList || [])
    .filter((z) => (z.student_id != null ? z.student_id === student.id : z.class_id === student.class_id));
  const twice = duplicateQuizIds([...ofChild, ...attempts.map((a) => a.quizzes).filter(Boolean)],
    new Map(attempts.map((a) => [a.quiz_id, a])));
  // Bài thầy cô giao quá hạn mà con không làm → 0 điểm.
  const missed = ofChild
    .filter((z) => !twice.has(z.id))
    .filter((z) => isMissed(z, tried.has(z.id) ? true : null))
    .map((z) => ({ missed: true, quizzes: z, when: z.due_at }));
  const done = [...(attempts || []).filter((a) => a.submitted_at && a.quizzes && !twice.has(a.quiz_id)).map((a) => ({ ...a, when: a.submitted_at })), ...missed]
    .sort((x, y) => new Date(y.when) - new Date(x.when));
  if (!done.length) {
    box.replaceChildren(el('div', { class: 'panel empty' },
      el('h2', { text: 'Con chưa nộp bài trực tuyến nào' }),
      el('p', { class: 'muted', text: 'Khi con làm và nộp bài luyện tập hoặc bài giáo viên giao, điểm và lời giải sẽ hiện ở đây.' })),
    todo);
    return;
  }
  // Bài không nộp (0 điểm) không tính vào điểm trung bình.
  const on10 = done.filter((a) => !a.missed).map((a) => (Number(a.score) / Number(a.max_score || 1)) * 10);
  const avg = on10.length ? on10.reduce((x, y) => x + y, 0) / on10.length : null;
  box.replaceChildren(
    el('div', { class: 'stats' },
      el('div', { class: 'stat' }, el('div', { class: 'k', text: 'Số bài đã nộp' }), el('div', { class: 'v', text: String(done.length - missed.length) })),
      el('div', { class: 'stat' }, el('div', { class: 'k', text: 'Điểm trung bình (thang 10)' }), el('div', { class: 'v', text: avg == null ? '—' : fmtNum(Math.round(avg * 10) / 10) }))),
    el('div', { class: 'list section-gap' }, done.map((a) => {
      const z = a.quizzes;
      if (a.missed) {
        return el('div', { class: 'item' },
          el('div', { class: 'meta' }, el('b', { text: z.title }),
            el('span', { class: 'muted small', text: `${z.homework_id ? 'Bài tập về nhà' : 'Bài giáo viên giao'} · Hết hạn ${fmtDeadline(z.due_at)}` })),
          el('div', { class: 'quiz-status' },
            el('div', { class: 'score' }, el('b', { text: '0' }), el('span', { text: ' / 10' })),
            el('span', { class: 'badge warn', text: MISSED_TEXT })));
      }
      const kind = z.class_id ? 'Bài giáo viên giao' : `Luyện tập · Toán ${z.grade} · ${z.topic} · ${LEVEL_NAME[z.level] ?? ''}`;
      return el('div', { class: 'item' },
        el('div', { class: 'meta' }, el('b', { text: z.title }),
          el('span', { class: 'muted small', text: `${kind} · Nộp lúc ${fmtDateTime(a.submitted_at)}` }),
          MODE_NOTE[a.mode] ? el('span', { class: 'muted small', text: MODE_NOTE[a.mode].replace('em tự', 'con tự') }) : null),
        el('div', { class: 'quiz-status' },
          el('div', { class: 'score' }, el('b', { text: fmtNum(a.score) }), el('span', { text: ` / ${fmtNum(a.max_score)}` })),
          el('button', { class: 'btn btn-outline btn-sm', text: 'Xem bài làm & lời giải', onclick: () => showResult(box, student, z, a.id) })));
    })),
    todo);
}

// Phụ huynh: bài trực tuyến con chưa nộp —
//   (1) bài thầy cô giao (bài của lớp + bài tập về nhà riêng của con);
//   (2) đề luyện tập theo chuyên đề của khối lớp con, nhóm theo chuyên đề.
// Chỉ hiện tên bài, số câu, hạn nộp — không có nút xem đề hay lời giải.
async function childTodoSection(student) {
  const section = el('div', { class: 'section-gap' });
  const grade = student.classes?.grade ?? null;
  const cols = 'id, title, opens_at, due_at, time_limit_min, question_count, class_id, student_id, homework_id, source_quiz_id, grade, topic, level, sort_order, created_at';
  // Phụ huynh liên kết bằng mã không đọc thẳng được đề chưa làm → lấy qua hàm child_quiz_list
  // (chỉ thông tin đề: tên, số câu, hạn nộp; không có câu hỏi, lời giải).
  const [{ data: list, error }, { data: attempts }, hidden] = await Promise.all([
    sb.rpc('child_quiz_list', { p_student: student.id }).select(cols),
    sb.from('quiz_attempts').select('quiz_id, submitted_at').eq('student_id', student.id),
    assignedPracticeIds(student),
  ]);
  if (error) { section.append(el('p', { class: 'error-text', text: errMsg(error) })); return section; }
  const hiddenIds = new Set(hidden.map((h) => h.quiz_id));
  const byCreated = (x, y) => String(y.created_at || '').localeCompare(String(x.created_at || ''));
  const assigned = { data: (list || []).filter((z) => z.class_id != null).sort(byCreated) };
  // Đề luyện tập thầy cô đã giao cho lớp: chỉ tính ở "Bài thầy cô giao".
  const practice = { data: (list || []).filter((z) => z.class_id == null && !hiddenIds.has(z.id))
    .sort((x, y) => String(x.topic).localeCompare(String(y.topic), 'vi') || (x.sort_order ?? 0) - (y.sort_order ?? 0) || x.id - y.id) };
  const byQuiz = new Map((attempts || []).map((a) => [a.quiz_id, a]));
  const notDone = (z) => !byQuiz.get(z.id)?.submitted_at;
  const now = new Date();
  const badgeFor = (z) => {
    if (byQuiz.get(z.id)) return el('span', { class: 'badge', text: 'Đang làm dở' });
    if (z.opens_at && new Date(z.opens_at) > now) return el('span', { class: 'badge warn', text: `Mở lúc ${fmtDeadline(z.opens_at)}` });
    if (z.due_at && new Date(z.due_at) <= now) return el('span', { class: 'badge warn', text: 'Đã hết hạn' });
    return el('span', { class: 'badge warn', text: 'Chưa làm' });
  };
  const row = (z, info) => el('div', { class: 'item' },
    el('div', { class: 'meta' }, el('b', { text: z.title }), el('span', { class: 'muted small', text: info })),
    badgeFor(z));

  // (1) Bài thầy cô giao. Tài khoản có nhiều con: chỉ lấy bài của đúng con đang xem.
  const mine = (z) => (z.student_id != null ? z.student_id === student.id : z.class_id === student.class_id);
  // Bài quá hạn không nộp đã hiện ở danh sách điểm (0 điểm), không nhắc lại ở đây.
  const own = assigned.data.filter(mine);
  const twice = duplicateQuizIds(own, byQuiz);
  const todoAssigned = own.filter((z) => !twice.has(z.id) && notDone(z) && !isMissed(z, byQuiz.get(z.id)));
  section.append(
    el('h2', { text: 'Các bài tập trực tuyến chưa làm' }),
    el('p', { class: 'muted small', text: 'Phụ huynh chỉ xem được tên bài, số câu và hạn nộp; đề và lời giải chỉ con xem được khi làm bài.' }),
    el('h3', { text: 'Bài thầy cô giao' }),
    todoAssigned.length
      ? el('div', { class: 'list' }, todoAssigned.map((z) => row(z, [z.homework_id ? 'Bài tập về nhà' : 'Bài trắc nghiệm của lớp',
        z.question_count ? `${z.question_count} câu` : null,
        z.time_limit_min ? `${z.time_limit_min} phút` : null,
        z.due_at ? `Hạn nộp: ${fmtDeadline(z.due_at)}` : 'Không có hạn nộp'].filter(Boolean).join(' · '))))
      : el('p', { class: 'muted', text: 'Không còn bài thầy cô giao nào con cần làm.' }));

  // (2) Đề luyện tập theo chuyên đề của khối lớp con.
  if (grade) {
    const topics = new Map();
    for (const z of practice.data || []) {
      if (!topics.has(z.topic)) topics.set(z.topic, []);
      topics.get(z.topic).push(z);
    }
    const all = practice.data || [];
    const left = all.filter(notDone).length;
    section.append(
      el('h3', { class: 'section-gap', text: `Luyện đề theo chuyên đề — Toán ${grade}` }),
      el('p', { class: 'muted small', text: all.length
        ? `Con đã làm ${all.length - left}/${all.length} đề luyện tập, còn ${left} đề chưa làm. Bấm vào từng chuyên đề để xem các đề chưa làm.`
        : 'Chưa có đề luyện tập cho khối lớp này.' }),
      el('div', { class: 'list' }, [...topics].map(([topic, qs]) => {
        const lv = (z) => LEVELS.findIndex((l) => l[0] === z.level);
        const todo = qs.filter(notDone).sort((a, b) => lv(a) - lv(b) || (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id);
        return el('details', { class: 'todo-topic' },
          el('summary', {},
            el('b', { text: topic }),
            el('span', { class: `badge${todo.length ? ' warn' : ''}`, text: todo.length ? `Còn ${todo.length}/${qs.length} đề chưa làm` : `Đã làm hết ${qs.length} đề` })),
          todo.length
            ? el('div', { class: 'list' }, todo.map((z) => row(z, [LEVEL_NAME[z.level] ?? null,
              z.question_count ? `${z.question_count} câu` : null,
              z.time_limit_min ? `${z.time_limit_min} phút` : null].filter(Boolean).join(' · '))))
            : el('p', { class: 'muted small', text: 'Con đã làm hết các đề của chuyên đề này.' }));
      })));
  }
  return section;
}

// Thẻ "Bài giáo viên giao": bài tập về nhà theo bài học (mỗi em một đề riêng)
// và bài trắc nghiệm trực tuyến thầy cô giao cho cả lớp.
//   list: chỗ vẽ danh sách; box: chỗ vẽ trang làm bài / kết quả; onBack: vẽ lại thẻ.
export async function renderTeacherQuizzes(list, box, student, onBack) {
  const cols = `${QUIZ_COLS}, student_id, homework_id, source_quiz_id, created_at, published`;
  // Bài thầy cô đã thu hồi (published = false) không hiện ở thẻ này nữa, kể cả khi em đã làm
  // (bài làm và điểm vẫn được giữ).
  const [direct, byQuiz, child] = await Promise.all([
    sb.from('quizzes').select(cols).not('class_id', 'is', null).eq('published', true).order('created_at', { ascending: false }),
    loadAttempts(student),
    // Phụ huynh không đọc thẳng được đề con chưa làm → lấy thông tin đề qua child_quiz_list.
    readOnly ? sb.rpc('child_quiz_list', { p_student: student.id }).select(cols) : Promise.resolve({ data: [] }),
  ]);
  const error = direct.error || child.error;
  if (error) { list.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const byId = new Map([...(child.data || []).filter((z) => z.class_id != null && z.published), ...(direct.data || [])].map((z) => [z.id, z]));
  const quizzes = [...byId.values()].sort((x, y) => String(y.created_at || '').localeCompare(String(x.created_at || '')));
  // Tài khoản có nhiều con: chỉ lấy bài của đúng con đang xem (bài đã làm vẫn giữ khi em chuyển lớp).
  const mine = (z) => byQuiz.has(z.id) || (z.student_id != null ? z.student_id === student.id : z.class_id === student.class_id);
  const own = quizzes.filter(mine);
  const twice = duplicateQuizIds(own, byQuiz);
  const shown = own.filter((z) => !twice.has(z.id));
  const wrap = (z) => {
    const item = quizItem(box, student, z, byQuiz.get(z.id));
    item.addEventListener('click', () => { listBack = onBack; }, true);
    return item;
  };
  const group = (title, note, items) => (items.length
    ? [el('div', { class: 'section-gap' }, el('h2', { text: title }), el('p', { class: 'muted small', text: note }), el('div', { class: 'list' }, items.map(wrap)))]
    : []);
  list.replaceChildren(
    ...group('Bài tập về nhà', readOnly
      ? 'Bài tập về nhà theo bài học thầy cô giao cho con. Bài đã nộp bấm "Xem kết quả & lời giải"; bài quá hạn không nộp tính 0 điểm.'
      : 'Mỗi em một đề riêng theo bài vừa học. Làm trên web trước hạn nộp; nộp xong em xem được điểm và lời giải ngay.',
    shown.filter((z) => z.homework_id != null)),
    ...group('Bài trắc nghiệm của lớp', readOnly
      ? 'Bài trắc nghiệm thầy cô giao cho lớp của con. Bài đã nộp xem được điểm và lời giải; bài quá hạn không nộp tính 0 điểm.'
      : 'Bài trắc nghiệm thầy cô giao cho cả lớp. Mỗi bài làm được 1 lần.',
    shown.filter((z) => z.homework_id == null)));
}

async function renderPractice(body, box, student) {
  // Bước 3: danh sách đề của một chuyên đề + mức độ
  if (nav.topic && nav.level) {
    const [{ data: all, error }, byQuiz, hidden] = await Promise.all([
      sb.from('quizzes').select(QUIZ_COLS).is('class_id', null)
        .eq('grade', nav.grade).eq('topic', nav.topic).eq('level', nav.level)
        .order('sort_order').order('id'),
      loadAttempts(student),
      assignedPracticeIds(student),
    ]);
    if (error) { body.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
    const hiddenIds = new Set(hidden.map((h) => h.quiz_id));
    const quizzes = all.filter((z) => !hiddenIds.has(z.id));
    const done = quizzes.filter((z) => byQuiz.get(z.id)?.submitted_at).length;
    body.replaceChildren(
      el('button', { class: 'btn btn-outline btn-sm', text: '← Chọn chuyên đề khác', onclick: () => { nav.topic = null; nav.level = null; renderQuizList(box, student); } }),
      el('div', { class: 'panel section-gap' },
        el('p', { class: 'eyebrow dark', text: `Toán ${nav.grade} · ${levelName(nav.level)}` }),
        el('h2', { text: nav.topic }),
        el('div', { class: 'child-switch' }, LEVELS.map(([lv, name]) =>
          el('button', { class: `btn btn-sm ${nav.level === lv ? 'btn-navy' : 'btn-outline'}`, text: name,
            onclick: () => { nav.level = lv; renderQuizList(box, student); } }))),
        el('p', { class: 'muted small', text: `Đã làm ${done}/${quizzes.length} đề. Mỗi đề làm được 1 lần — nộp xong em xem ngay điểm và lời giải chi tiết.` })),
      quizzes.length
        ? el('div', { class: 'list section-gap' }, quizzes.map((z) => quizItem(box, student, z, byQuiz.get(z.id))))
        : el('p', { class: 'muted section-gap', text: 'Mức độ này chưa có đề.' }));
    return;
  }

  // Bước 1–2: chọn lớp, chọn chuyên đề và mức độ
  const [{ data: allRows, error }, hidden] = await Promise.all([rpcAll(sb, 'practice_topics'), assignedPracticeIds(student)]);
  if (error) { body.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  // Bớt số đề đã được giao cho lớp; mức độ không còn đề nào thì bỏ.
  const hiddenCount = new Map();
  for (const h of hidden) { const k = `${h.grade}|${h.topic}|${h.level}`; hiddenCount.set(k, (hiddenCount.get(k) ?? 0) + 1); }
  const rows = (allRows || []).map((r) => ({ ...r, quiz_count: r.quiz_count - (hiddenCount.get(`${r.grade}|${r.topic}|${r.level}`) ?? 0) }))
    .filter((r) => r.quiz_count > 0);
  if (!rows?.length) {
    body.replaceChildren(el('div', { class: 'panel empty' },
      el('h2', { text: 'Ngân hàng đề đang được chuẩn bị' }),
      el('p', { class: 'muted', text: 'Các đề luyện tập theo chuyên đề sẽ sớm có ở đây.' })));
    return;
  }
  // Học sinh chỉ thấy đề của khối lớp mình (lớp chưa gán khối thì thấy tất cả).
  const myGrade = student.classes?.grade != null ? Number(student.classes.grade) : null;
  const allGrades = [...new Set(rows.map((r) => Number(r.grade)))].sort((a, b) => a - b);
  const grades = myGrade != null ? allGrades.filter((g) => g === myGrade) : allGrades;
  if (!grades.length) {
    body.replaceChildren(el('div', { class: 'panel empty' },
      el('h2', { text: `Ngân hàng đề Toán ${myGrade} đang được chuẩn bị` }),
      el('p', { class: 'muted', text: 'Các đề luyện tập theo chuyên đề của khối lớp em sẽ sớm có ở đây.' })));
    return;
  }
  if (!grades.includes(nav.grade)) nav.grade = grades[0];
  const topics = new Map();
  rows.filter((r) => Number(r.grade) === nav.grade).forEach((r) => {
    if (!topics.has(r.topic)) topics.set(r.topic, {});
    topics.get(r.topic)[r.level] = r.quiz_count;
  });

  body.replaceChildren(
    el('div', { class: 'panel' },
      el('h2', { text: 'Luyện đề theo chuyên đề' }),
      el('p', { class: 'muted', text: `${grades.length > 1 ? 'Chọn khối lớp, chuyên đề' : `Đề Toán ${nav.grade} — chọn chuyên đề`} và mức độ phù hợp với em. Mỗi đề 45 phút, thang điểm 10.` }),
      grades.length < 2 ? null : el('div', { class: 'child-switch' }, grades.map((g) =>
        el('button', { class: `btn btn-sm ${g === nav.grade ? 'btn-navy' : 'btn-outline'}`, text: `Toán ${g}`,
          onclick: () => { nav.grade = g; renderQuizList(box, student); } })))),
    el('div', { class: 'topic-grid section-gap' }, [...topics.entries()].map(([topic, counts]) =>
      el('article', { class: 'topic-card' },
        el('h3', { text: topic }),
        el('div', { class: 'level-btns' }, LEVELS.map(([lv, name, hint]) => {
          const n = counts[lv] ?? 0;
          return el('button', { class: `level-btn lv-${lv}`, disabled: !n, title: hint,
            onclick: () => { nav.topic = topic; nav.level = lv; renderQuizList(box, student); } },
            el('b', { text: name }), el('small', { text: hint }), el('span', { text: n ? `${n} đề` : 'Chưa có' }));
        }))))));
}

function confirmStart(box, student, z, nq) {
  const go = el('button', { class: 'btn btn-gold', text: 'Bắt đầu' });
  const dlg = openDialog(z.title, el('div', { class: 'form-grid' },
    z.description ? rich(z.description) : null,
    el('ul', { class: 'rules' },
      el('li', { text: `Đề gồm ${nq} câu.` }),
      el('li', { text: z.time_limit_min ? `Thời gian: ${z.time_limit_min} phút. Đồng hồ bắt đầu chạy ngay khi bấm "Bắt đầu" và không dừng lại kể cả khi em thoát ra.` : 'Không giới hạn thời gian.' }),
      z.due_at ? el('li', { text: `Hạn nộp: ${fmtDeadline(z.due_at)}.` }) : null,
      el('li', { text: 'Em chỉ được làm 1 lần. Hết giờ, bài sẽ tự nộp.' }),
      el('li', { text: 'Câu trả lời được lưu tự động — lỡ mất mạng hay tắt máy, em mở lại và bấm "Làm tiếp".' })),
    go));
  go.addEventListener('click', () => { dlg.close(); begin(box, student, z); });
}

// =====================================================================
// Làm bài
// =====================================================================
async function begin(box, student, z) {
  const { data: st, error } = await sb.rpc('start_quiz', { p_quiz: z.id });
  if (error) { toast(errMsg(error), 'error'); return; }
  if (st.submitted) { showResult(box, student, z, st.attempt_id); return; }
  const { data: questions, error: qe } = await sb.from('quiz_questions')
    .select('id, position, kind, prompt, image_path, options, points').eq('quiz_id', z.id).order('position').order('id');
  if (qe) { toast(errMsg(qe), 'error'); return; }
  const urls = await imageUrls(questions.map((q) => q.image_path));

  const localKey = `tdm-quiz-${st.attempt_id}`;
  let local = {};
  try { local = JSON.parse(localStorage.getItem(localKey) || '{}'); } catch { /* bỏ qua */ }
  const answers = { ...(st.answers || {}), ...local };
  const deadline = st.deadline_at ? new Date(st.deadline_at) : null;

  // --- Thanh trên cùng: giờ, tiến độ, nộp ---
  const clock = el('span', { class: 'clock', 'aria-live': 'off' });
  const progress = el('span', { class: 'progress' });
  const saved = el('span', { class: 'saved muted small', 'aria-live': 'polite' });
  const submitBtn = el('button', { class: 'btn btn-gold btn-sm', text: 'Nộp bài' });
  const pdfBtn = el('button', { class: 'btn btn-outline btn-sm', text: 'Tải đề (PDF)', title: 'Tải đề về máy để in ra giấy',
    onclick: (e) => downloadQuizPdf(z, questions, urls, { button: e.currentTarget }) });
  const bar = el('div', { class: 'quiz-bar' }, el('b', { class: 'quiz-title', text: z.title }), progress, saved, clock, pdfBtn, submitBtn);

  const nav = el('div', { class: 'q-nav', 'aria-label': 'Chuyển nhanh đến câu' });
  const updateProgress = () => {
    const n = questions.filter((q) => isAnswered(q, answers[q.id])).length;
    progress.textContent = `Đã làm ${n}/${questions.length}`;
    nav.replaceChildren(...questions.map((q, i) => el('a', {
      href: `#q-${q.id}`, class: isAnswered(q, answers[q.id]) ? 'done' : '', text: String(i + 1),
      'aria-label': `Câu ${i + 1}${isAnswered(q, answers[q.id]) ? ' (đã làm)' : ''}`,
    })));
  };

  let saveTimer = null;
  let submitting = false;
  const persist = () => {
    try { localStorage.setItem(localKey, JSON.stringify(answers)); } catch { /* bỏ qua */ }
    updateProgress();
    clearTimeout(saveTimer);
    saved.textContent = 'Đang lưu…';
    saveTimer = setTimeout(async () => {
      const { error: se } = await sb.rpc('save_quiz_answers', { p_attempt: st.attempt_id, p_answers: answers });
      if (se) {
        if (/hết giờ|đã nộp/i.test(se.message)) { doSubmit(true); return; }
        saved.textContent = 'Chưa lưu được — kiểm tra mạng';
      } else saved.textContent = 'Đã lưu ✓';
    }, 800);
  };

  const cards = questions.map((q, i) => questionInput(q, i, answers, urls, persist));

  async function doSubmit(auto = false) {
    if (submitting) return;
    if (!auto) {
      const left = questions.filter((q) => !isAnswered(q, answers[q.id])).length;
      const msg = left ? `Em còn ${left} câu chưa làm. Vẫn nộp bài?` : 'Nộp bài? Sau khi nộp em không sửa được nữa.';
      if (!await askConfirm(msg)) return;
    }
    submitting = true;
    submitBtn.disabled = true; submitBtn.textContent = 'Đang nộp…';
    clearTimeout(saveTimer);
    const { error: se } = await sb.rpc('submit_quiz', { p_attempt: st.attempt_id, p_answers: answers });
    if (se) {
      submitting = false; submitBtn.disabled = false; submitBtn.textContent = 'Nộp bài';
      toast(`Chưa nộp được: ${errMsg(se)}. Em thử bấm Nộp bài lần nữa.`, 'error');
      return;
    }
    try { localStorage.removeItem(localKey); } catch { /* bỏ qua */ }
    stopTaking();
    if (auto) toast('Đã hết giờ — bài của em đã được nộp tự động.');
    showResult(box, student, z, st.attempt_id);
  }
  submitBtn.addEventListener('click', () => doSubmit(false));

  // --- Đồng hồ ---
  stopTaking();
  const tick = () => {
    if (!deadline) { clock.textContent = ''; return; }
    const ms = deadline - Date.now();
    if (ms <= 0) { clock.textContent = '00:00'; doSubmit(true); return; }
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    clock.textContent = `⏱ ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    clock.classList.toggle('low', ms < 5 * 60000);
  };
  tick();
  if (deadline) timer = setInterval(tick, 1000);
  leaveGuard = (e) => { e.preventDefault(); e.returnValue = ''; };
  window.addEventListener('beforeunload', leaveGuard);

  updateProgress();
  box.replaceChildren(
    bar,
    el('div', { class: 'quiz-take' },
      z.description ? el('div', { class: 'panel' }, rich(z.description)) : null,
      nav,
      ...cards,
      el('div', { class: 'quiz-end' },
        el('button', { class: 'btn btn-gold', text: 'Nộp bài', onclick: () => doSubmit(false) }))));
  window.scrollTo({ top: 0 });
}

function questionInput(q, i, answers, urls, onChange) {
  const name = `q${q.id}`;
  let input;
  if (q.kind === 'mcq') {
    input = el('div', { class: 'opts', role: 'radiogroup', 'aria-label': `Câu ${i + 1}` }, q.options.map((o, k) => {
      const r = el('input', { type: 'radio', name, value: String(k), checked: answers[q.id] === k,
        onchange: () => { answers[q.id] = k; onChange(); } });
      return el('label', { class: 'opt choice' }, r, el('b', { text: `${LETTERS[k]}.` }), rich(o, 'rich inline'));
    }));
  } else if (q.kind === 'tf') {
    const cur = Array.isArray(answers[q.id]) ? answers[q.id] : [null, null, null, null];
    input = el('table', { class: 'tf-table' },
      el('thead', {}, el('tr', {}, el('th', { text: 'Ý' }), el('th', { text: 'Nội dung' }), el('th', { text: 'Đúng' }), el('th', { text: 'Sai' }))),
      el('tbody', {}, q.options.map((o, k) => {
        const set = (v) => { const arr = Array.isArray(answers[q.id]) ? [...answers[q.id]] : [null, null, null, null]; arr[k] = v; answers[q.id] = arr; onChange(); };
        return el('tr', {},
          el('td', { text: `${TF_LETTERS[k]})` }), el('td', {}, rich(o, 'rich inline')),
          el('td', {}, el('input', { type: 'radio', name: `${name}-${k}`, checked: cur[k] === true, 'aria-label': `Ý ${TF_LETTERS[k]} đúng`, onchange: () => set(true) })),
          el('td', {}, el('input', { type: 'radio', name: `${name}-${k}`, checked: cur[k] === false, 'aria-label': `Ý ${TF_LETTERS[k]} sai`, onchange: () => set(false) })));
      })));
  } else {
    const inp = el('input', { class: 'short-input', inputmode: 'text', enterkeyhint: 'done', autocomplete: 'off', placeholder: 'Nhập đáp số', 'aria-label': `Đáp số câu ${i + 1}` });
    inp.value = typeof answers[q.id] === 'string' ? answers[q.id] : '';
    inp.addEventListener('input', () => {
      // Một số bàn phím gõ dấu trừ dạng "−" / "–" / "—": đổi về "-" để máy chấm nhận đúng.
      const v = inp.value.replace(/[−‒–—﹣－]/g, '-');
      if (v !== inp.value) { const p = inp.selectionStart; inp.value = v; inp.setSelectionRange(p, p); }
      answers[q.id] = v; onChange();
    });
    input = el('div', {}, inp, el('p', { class: 'muted small', text: 'Ghi đáp số dạng số, ví dụ 1,5 hoặc -2.' }));
  }
  return el('article', { class: 'q-card', id: `q-${q.id}` },
    el('div', { class: 'q-head' },
      el('span', { class: 'q-num', text: `Câu ${i + 1}` }),
      el('span', { class: 'q-kind', text: KIND_LABEL[q.kind] }),
      el('span', { class: 'q-pts', text: `${fmtNum(q.points)} điểm` })),
    rich(q.prompt), qImage(q.image_path, urls, `Hình câu ${i + 1}`), input);
}

// =====================================================================
// Kết quả & lời giải
// =====================================================================
async function showResult(box, student, z, attemptId) {
  stopTaking();
  box.replaceChildren(el('p', { class: 'muted', text: 'Đang tải kết quả…' }));
  const [{ data: a, error }, { data: questions }] = await Promise.all([
    sb.from('quiz_attempts').select('*').eq('id', attemptId).single(),
    sb.from('quiz_questions').select('*').eq('quiz_id', z.id).order('position').order('id'),
  ]);
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const { data: keys } = await sb.from('quiz_keys').select('*').in('question_id', questions.map((q) => q.id));
  const keyMap = new Map((keys || []).map((k) => [k.question_id, k]));
  const urls = await imageUrls([...questions.map((q) => q.image_path), ...(keys || []).map((k) => k.explanation_image_path)]);
  const on10 = a.max_score ? (Number(a.score) / Number(a.max_score)) * 10 : 0;
  const full = questions.filter((q) => Number(a.detail?.[q.id] ?? 0) >= Number(q.points)).length;
  const manual = a.mode === 'manual';
  const summary = manual
    ? `Quy về thang 10: ${fmtNum(Math.round(on10 * 100) / 100)} · Bài làm trên giấy, giáo viên chấm · Nhập điểm lúc ${fmtDateTime(a.submitted_at)}`
    : `Quy về thang 10: ${fmtNum(Math.round(on10 * 100) / 100)} · Đúng hoàn toàn ${full}/${questions.length} câu · ${a.mode === 'paper' ? 'Nộp phiếu bài giấy' : 'Nộp'} lúc ${fmtDateTime(a.submitted_at)}`;

  box.replaceChildren(
    el('div', { class: 'row', style: 'margin-bottom:16px' },
      el('button', { class: 'btn btn-outline btn-sm', text: '← Danh sách bài', onclick: () => toList(box, student) }),
      el('button', { class: 'btn btn-navy btn-sm', text: 'Tải đề (PDF)',
        onclick: (e) => downloadQuizPdf(z, questions, urls, { button: e.currentTarget }) })),
    el('div', { class: 'panel result-hero' },
      el('p', { class: 'eyebrow dark', text: 'Kết quả bài làm' }),
      el('h2', { text: z.title }),
      el('div', { class: 'big-score' }, el('b', { text: fmtNum(a.score) }), el('span', { text: ` / ${fmtNum(a.max_score)} điểm` })),
      el('p', { class: 'muted', text: summary })),
    keys?.length
      ? el('div', { class: 'quiz-take' },
          el('h3', { class: 'section-gap', text: 'Đáp án chi tiết' }),
          questions.map((q, i) => reviewQuestion(q, i, a.answers?.[q.id], keyMap.get(q.id), a.detail?.[q.id], urls, { keyOnly: manual })))
      : el('div', { class: 'panel empty section-gap' },
          el('p', { text: z.due_at
            ? `Đáp án và lời giải sẽ hiện sau hạn chót (${fmtDeadline(z.due_at)}).`
            : 'Đáp án và lời giải sẽ hiện sau khi giáo viên mở.' })));
  window.scrollTo({ top: 0 });
}
