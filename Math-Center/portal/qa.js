// Hỏi đáp: học sinh hỏi bài giáo viên (ảnh chụp đề / PDF), giáo viên trả lời bằng lời nhắn + ảnh / PDF lời giải.
// Dùng chung cho trang học sinh (renderStudentQA) và trang giáo viên (renderTeacherQA).
// Dữ liệu: bảng qa_threads / qa_messages / qa_files; file trong kho ở qa/<id câu hỏi>/
// (supabase/migrations/20261211000000_student_questions.sql).
import {
  sb, el, toast, errMsg, uploadTo, signedUrls, showFiles, askConfirm, openDialog, fmtDateTime, FILE_ACCEPT, BUCKET,
} from './common.js?v=20261219j';

const STUDENT_ACCEPT = 'image/*,application/pdf,.pdf';
const MAX_FILES = 10;

// ---------- Số câu có trả lời / câu hỏi mới chưa xem (cho nhãn trên tab) ----------
export async function studentUnread(studentId) {
  const { count } = await sb.from('qa_threads').select('id', { count: 'exact', head: true })
    .eq('student_id', studentId).eq('student_unread', true);
  return count || 0;
}
export async function teacherUnread(userId) {
  const { count } = await sb.from('qa_threads').select('id', { count: 'exact', head: true })
    .eq('teacher_id', userId).eq('teacher_unread', true);
  return count || 0;
}

const statusBadge = (t) => t.status === 'answered'
  ? el('span', { class: 'badge', text: 'Đã trả lời' })
  : el('span', { class: 'badge warn', text: 'Chờ trả lời' });

// =====================================================================
// Trang học sinh
// opts: { readOnly (phụ huynh chỉ xem), onChange (cập nhật nhãn trên tab) }
// =====================================================================
export async function renderStudentQA(box, s, opts = {}) {
  const { readOnly = false, onChange } = opts;
  box.replaceChildren(el('p', { class: 'muted', text: 'Đang tải…' }));
  const { data: threads, error } = await sb.from('qa_threads')
    .select('id, subject, status, teacher_name, student_unread, created_at, last_at, qa_messages(count)')
    .eq('student_id', s.id).order('last_at', { ascending: false });
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const list = threads.filter((t) => t.qa_messages?.[0]?.count);
  const reload = () => { onChange?.(); renderStudentQA(box, s, opts); };

  const intro = el('div', { class: 'qa-intro' },
    el('div', {},
      el('h2', { text: readOnly ? 'Con hỏi bài thầy cô' : 'Hỏi bài thầy cô' }),
      el('p', { class: 'muted small', text: readOnly
        ? 'Các câu con đã hỏi và lời giải của thầy cô (phụ huynh chỉ xem).'
        : 'Gặp bài khó? Chụp đề (hoặc tải ảnh / PDF), chọn thầy cô muốn hỏi rồi gửi. Thầy cô trả lời xong, câu hỏi sẽ có nhãn "mới".' })),
    readOnly ? null : el('button', { class: 'btn btn-gold', text: '+ Hỏi bài mới', onclick: () => askForm(box, s, reload) }));

  if (!list.length) {
    box.replaceChildren(intro, el('div', { class: 'panel empty' },
      el('h3', { text: 'Chưa có câu hỏi nào' }),
      el('p', { class: 'muted', text: readOnly ? 'Khi con hỏi bài, câu hỏi sẽ hiện ở đây.' : 'Bấm "+ Hỏi bài mới" để gửi câu hỏi đầu tiên.' })));
    return;
  }
  box.replaceChildren(intro, el('div', { class: 'list' }, list.map((t) =>
    el('button', { type: 'button', class: `item qa-row${t.student_unread ? ' unread' : ''}`,
      onclick: () => openThread(box, t.id, { side: 'student', canPost: !readOnly, onBack: reload }) },
      el('div', { class: 'meta' },
        el('b', {}, t.subject, t.student_unread && !readOnly ? el('span', { class: 'tab-new', text: 'mới' }) : null),
        el('span', { class: 'muted small', text: `Hỏi ${t.teacher_name} · ${fmtDateTime(t.last_at)}` })),
      statusBadge(t)))));
}

// Khung hỏi bài mới.
async function askForm(box, s, reload) {
  const { data: teachers, error } = await sb.rpc('qa_teachers', { p_student: s.id });
  if (error) { toast(errMsg(error), 'error'); return; }
  if (!teachers?.length) { toast('Chưa có giáo viên nào để hỏi.', 'error'); return; }
  const teacher = el('select', { name: 'teacher', required: true },
    teachers.map((t, i) => el('option', { value: t.id, selected: i === 0,
      text: t.teaches_class ? `${t.full_name} (thầy cô lớp em)` : t.full_name })));
  const subject = el('input', { name: 'subject', required: true, maxlength: '200', placeholder: 'Ví dụ: Bài 5 trang 30 — tìm giá trị lớn nhất' });
  const body = el('textarea', { name: 'body', rows: '3', maxlength: '4000', placeholder: 'Em vướng ở đâu? (ví dụ: em làm được ý a, ý b em không biết bắt đầu từ đâu)' });
  const picker = filePicker(STUDENT_ACCEPT, true);
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Gửi câu hỏi' });
  const form = el('form', { class: 'panel form-grid qa-ask' },
    el('h3', { text: 'Hỏi bài mới' }),
    el('label', {}, 'Hỏi thầy cô', teacher),
    el('label', {}, 'Tiêu đề', subject),
    el('label', {}, 'Lời nhắn (không bắt buộc)', body),
    picker.node,
    el('div', { class: 'row' }, btn,
      el('button', { class: 'btn btn-outline', type: 'button', text: 'Hủy', onclick: reload })));
  box.replaceChildren(form);
  subject.focus();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!subject.value.trim()) { toast('Em ghi tiêu đề câu hỏi nhé.', 'error'); subject.focus(); return; }
    if (!picker.files.length && !body.value.trim()) { toast('Em chụp đề hoặc viết câu hỏi nhé.', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Đang gửi…';
    let tid = null;
    try {
      const r = await sb.rpc('qa_ask', { p_student: s.id, p_teacher: teacher.value, p_subject: subject.value });
      if (r.error) throw r.error;
      tid = r.data;
      await sendMessage(tid, body.value, picker.files, (msg) => { btn.textContent = msg; });
      toast('Đã gửi câu hỏi. Thầy cô trả lời xong em sẽ thấy nhãn "mới".');
      reload();
    } catch (err) {
      // Gửi lỗi: xóa câu hỏi rỗng vừa tạo để không bị treo trong danh sách của giáo viên.
      if (tid) await sb.from('qa_threads').delete().eq('id', tid);
      toast(errMsg(err), 'error');
      btn.disabled = false; btn.textContent = 'Gửi lại';
    }
  });
}

// Tải file lên qa/<tid>/ rồi gửi lời nhắn kèm đường dẫn. Lỗi giữa chừng → xóa file đã tải.
async function sendMessage(tid, text, files, progress) {
  const paths = [];
  try {
    for (let i = 0; i < files.length; i++) {
      progress?.(`Đang tải file ${i + 1}/${files.length}…`);
      paths.push(await uploadTo(`qa/${tid}`, files[i]));
    }
    progress?.('Đang gửi…');
    const { error } = await sb.rpc('qa_post', { p_thread: tid, p_body: text || '', p_paths: paths });
    if (error) throw error;
  } catch (err) {
    if (paths.length) await sb.storage.from(BUCKET).remove(paths);
    throw err;
  }
}

// Ô chọn file: "Chụp ảnh" (mở camera trên điện thoại) + "Chọn ảnh / PDF"; hiện danh sách, bỏ được từng file.
function filePicker(accept, withCamera) {
  const files = [];
  const listBox = el('ul', { class: 'qa-picked' });
  const refresh = () => listBox.replaceChildren(...files.map((f, i) => el('li', {},
    el('span', { text: `${i + 1}. ${f.name}` }),
    el('button', { type: 'button', class: 'icon-btn', 'aria-label': `Bỏ ${f.name}`, text: '×',
      onclick: () => { files.splice(i, 1); refresh(); } }))));
  const add = (input) => {
    for (const f of input.files) {
      if (files.length >= MAX_FILES) { toast(`Mỗi lần gửi tối đa ${MAX_FILES} file.`, 'error'); break; }
      files.push(f);
    }
    input.value = '';
    refresh();
  };
  const pick = el('input', { type: 'file', accept, multiple: true, hidden: true, onchange: (e) => add(e.target) });
  const cam = withCamera ? el('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: (e) => add(e.target) }) : null;
  const node = el('div', { class: 'qa-files' },
    el('div', { class: 'row' },
      cam ? el('button', { type: 'button', class: 'btn btn-navy btn-sm', text: '📷 Chụp ảnh', onclick: () => cam.click() }) : null,
      el('button', { type: 'button', class: 'btn btn-outline btn-sm', text: accept === STUDENT_ACCEPT ? 'Chọn ảnh / PDF' : 'Chọn ảnh / PDF / Word', onclick: () => pick.click() })),
    pick, cam,
    el('p', { class: 'muted small', text: 'Chụp thẳng, đủ sáng, rõ chữ. Tối đa 10 file, mỗi file 10 MB.' }),
    listBox);
  return { node, files };
}

// =====================================================================
// Xem một cuộc trao đổi (dùng cho cả học sinh, phụ huynh, giáo viên)
// side: 'student' | 'teacher'; canPost: được gửi lời nhắn; extra(thread): nút thêm (chuyển, xóa)
// =====================================================================
async function openThread(box, tid, { side, canPost, onBack, extra }) {
  box.replaceChildren(el('p', { class: 'muted', text: 'Đang tải…' }));
  const [th, ms] = await Promise.all([
    sb.from('qa_threads').select('*').eq('id', tid).single(),
    sb.from('qa_messages').select('id, from_teacher, author_name, body, created_at, edited_at, qa_files(path)').eq('thread_id', tid).order('id'),
  ]);
  const error = th.error || ms.error;
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const t = th.data;
  if (canPost) sb.rpc('qa_mark_read', { p_thread: tid }).then(() => {});

  const back = el('button', { class: 'btn btn-outline btn-sm', text: '← Danh sách câu hỏi', onclick: onBack });
  const head = el('div', { class: 'qa-head' },
    el('div', {},
      el('h2', { text: t.subject }),
      el('p', { class: 'muted small', text: side === 'teacher'
        ? `${t.student_name}${t.class_name ? ' · lớp ' + t.class_name : ''} · hỏi ${t.teacher_name}`
        : `Hỏi ${t.teacher_name} · ${fmtDateTime(t.created_at)}` })),
    el('div', { class: 'acts' }, statusBadge(t), extra?.(t)));

  const again = () => openThread(box, tid, { side, canPost, onBack, extra });
  // Giáo viên phụ trách / quản trị sửa, xóa được câu trả lời của phía giáo viên.
  const canEdit = side === 'teacher' && canPost;
  const msgs = el('div', { class: 'qa-thread' }, ms.data.map((m) => bubble(m, side, t.subject, canEdit ? { tid, done: again } : null)));
  const parts = [back, head, msgs];
  if (canPost) parts.push(replyForm(tid, side, again));
  box.replaceChildren(...parts);
  // Lời nhắn mới nhất ở cuối: cuộn tới đó.
  msgs.lastElementChild?.scrollIntoView({ block: 'nearest' });
}

function bubble(m, side, subject, edit) {
  const mine = m.from_teacher === (side === 'teacher');
  const paths = (m.qa_files || []).map((f) => f.path);
  const filesBox = el('div', { class: 'qa-attach' });
  if (paths.length) loadThumbs(filesBox, paths, subject);
  const node = el('div', { class: `qa-msg ${m.from_teacher ? 'from-teacher' : 'from-student'}${mine ? ' mine' : ''}` },
    el('div', { class: 'qa-who' }, el('b', { text: m.author_name || (m.from_teacher ? 'Giáo viên' : 'Học sinh') }),
      el('span', { class: 'muted small', text: ` · ${fmtDateTime(m.created_at)}${m.edited_at ? ' · đã sửa' : ''}` })),
    m.body ? el('div', { class: 'qa-body', text: m.body }) : null,
    paths.length ? filesBox : null,
    edit && m.from_teacher ? el('div', { class: 'qa-msg-acts' },
      el('button', { type: 'button', class: 'btn btn-outline btn-sm', text: 'Sửa',
        onclick: () => { const f = answerEditForm(m, paths, edit, () => f.replaceWith(node)); node.replaceWith(f); } }),
      el('button', { type: 'button', class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: () => deleteMessage(m, edit) })) : null);
  return node;
}

// Sửa một câu trả lời: sửa chữ, bỏ bớt file đã gửi, thêm file mới.
function answerEditForm(m, paths, { tid, done }, cancel) {
  const body = el('textarea', { rows: '4', maxlength: '4000' });
  body.value = m.body || '';
  const keep = paths.map((p) => el('input', { type: 'checkbox', checked: true, value: p }));
  const picker = filePicker(FILE_ACCEPT, true);
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Lưu' });
  const form = el('form', { class: 'qa-msg from-teacher mine form-grid qa-edit' },
    el('h3', { text: 'Sửa câu trả lời' }),
    body,
    paths.length ? el('div', {},
      el('p', { class: 'muted small', text: 'File đã gửi (bỏ dấu tích để gỡ file):' }),
      el('ul', { class: 'qa-picked' }, paths.map((p, i) => el('li', {},
        el('label', { class: 'row' }, keep[i], el('span', { text: p.split('/').pop() })))))) : null,
    picker.node,
    el('div', { class: 'row' }, btn, el('button', { class: 'btn btn-outline', type: 'button', text: 'Hủy', onclick: cancel })));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const remove = keep.filter((c) => !c.checked).map((c) => c.value);
    if (!body.value.trim() && !picker.files.length && remove.length === paths.length) {
      toast('Câu trả lời trống. Muốn bỏ hẳn thì bấm "Xóa".', 'error'); return;
    }
    btn.disabled = true;
    const added = [];
    try {
      for (let i = 0; i < picker.files.length; i++) {
        btn.textContent = `Đang tải file ${i + 1}/${picker.files.length}…`;
        added.push(await uploadTo(`qa/${tid}`, picker.files[i]));
      }
      btn.textContent = 'Đang lưu…';
      const { data: removed, error } = await sb.rpc('qa_edit_message',
        { p_msg: m.id, p_body: body.value, p_add_paths: added, p_remove_paths: remove });
      if (error) throw error;
      if (removed?.length) await sb.storage.from(BUCKET).remove(removed);
      toast('Đã sửa câu trả lời.');
      done();
    } catch (err) {
      if (added.length) await sb.storage.from(BUCKET).remove(added);
      toast(errMsg(err), 'error');
      btn.disabled = false; btn.textContent = 'Lưu';
    }
  });
  setTimeout(() => body.focus());
  return form;
}

async function deleteMessage(m, { done }) {
  if (!await askConfirm('Xóa câu trả lời này cùng ảnh / file kèm theo? Học sinh sẽ không thấy nữa và không khôi phục được.')) return;
  const { data: paths, error } = await sb.rpc('qa_delete_message', { p_msg: m.id });
  if (error) { toast(errMsg(error), 'error'); return; }
  if (paths?.length) await sb.storage.from(BUCKET).remove(paths);
  toast('Đã xóa câu trả lời.');
  done();
}

// Ảnh hiện thu nhỏ (bấm để xem lớn), PDF / Word hiện nút mở.
async function loadThumbs(box, paths, title) {
  try {
    const files = await signedUrls(paths);
    box.replaceChildren(...files.map((f, i) => f.kind === 'ảnh'
      ? el('button', { type: 'button', class: 'qa-thumb', title: 'Xem ảnh lớn', onclick: () => showFiles(title, paths) },
          el('img', { src: f.url, alt: `Ảnh ${i + 1}`, loading: 'lazy' }))
      : el('button', { type: 'button', class: 'btn btn-outline btn-sm', text: `Xem file ${f.kind}`, onclick: () => showFiles(title, [f.path]) })));
  } catch (e) {
    box.replaceChildren(el('p', { class: 'error-text small', text: errMsg(e) }));
  }
}

function replyForm(tid, side, done) {
  const body = el('textarea', { rows: '3', maxlength: '4000', placeholder: side === 'teacher'
    ? 'Lời nhắn cho học sinh (gợi ý, nhận xét…). Có thể chỉ gửi ảnh lời giải.'
    : 'Em hỏi thêm (ví dụ: em chưa hiểu bước 2)…' });
  const picker = filePicker(side === 'teacher' ? FILE_ACCEPT : STUDENT_ACCEPT, true);
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: side === 'teacher' ? 'Gửi trả lời' : 'Gửi' });
  const form = el('form', { class: 'panel form-grid qa-reply' },
    el('h3', { text: side === 'teacher' ? 'Trả lời' : 'Hỏi thêm' }),
    body, picker.node, btn);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!body.value.trim() && !picker.files.length) { toast('Hãy viết lời nhắn hoặc chọn ảnh / PDF.', 'error'); return; }
    btn.disabled = true;
    try {
      await sendMessage(tid, body.value, picker.files, (msg) => { btn.textContent = msg; });
      toast('Đã gửi.');
      done();
    } catch (err) {
      toast(errMsg(err), 'error');
      btn.disabled = false; btn.textContent = 'Gửi lại';
    }
  });
  return form;
}

// =====================================================================
// Trang giáo viên
// ctx: { state (state.user, state.qaFilter), isAdmin, onChange (cập nhật nhãn tab) }
// =====================================================================
export async function renderTeacherQA(view, ctx) {
  const { state, isAdmin, onChange } = ctx;
  // Mặc định hiện tất cả: câu đã trả lời vẫn nằm trong danh sách để xem lại, sửa hoặc xóa.
  const f = state.qaFilter ||= { status: 'all', scope: 'mine' };
  const box = el('div', {}, el('p', { class: 'muted', text: 'Đang tải…' }));
  view.replaceChildren(box);

  let q = sb.from('qa_threads')
    .select('id, subject, status, student_name, class_name, teacher_id, teacher_name, teacher_unread, last_at, qa_messages(count)')
    .order('last_at', { ascending: false }).limit(200);
  if (!isAdmin() || f.scope === 'mine') q = q.eq('teacher_id', state.user.id);
  if (f.status === 'waiting') q = q.eq('status', 'waiting');
  const { data, error } = await q;
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const list = data.filter((t) => t.qa_messages?.[0]?.count);
  const reload = () => { onChange?.(); renderTeacherQA(view, ctx); };

  const seg = (key, options) => el('div', { class: 'seg' }, options.map(([v, label]) =>
    el('button', { type: 'button', class: `btn btn-sm ${f[key] === v ? 'btn-navy' : 'btn-outline'}`, text: label,
      onclick: () => { f[key] = v; renderTeacherQA(view, ctx); } })));

  const filters = el('div', { class: 'qa-filters' },
    seg('status', [['all', 'Tất cả'], ['waiting', 'Chờ trả lời']]),
    isAdmin() ? seg('scope', [['mine', 'Gửi cho tôi'], ['all', 'Mọi giáo viên']]) : null);

  const rows = list.map((t) => el('button', { type: 'button', class: `item qa-row${t.teacher_unread && t.teacher_id === state.user.id ? ' unread' : ''}`,
    onclick: () => openThread(box, t.id, { side: 'teacher', canPost: true, onBack: reload, extra: (th) => threadActions(th, ctx, reload) }) },
    el('div', { class: 'meta' },
      el('b', {}, t.subject, t.teacher_unread && t.teacher_id === state.user.id ? el('span', { class: 'tab-new', text: 'mới' }) : null),
      el('span', { class: 'muted small', text: `${t.student_name}${t.class_name ? ' · ' + t.class_name : ''}`
        + `${t.teacher_id !== state.user.id ? ' · hỏi ' + t.teacher_name : ''} · ${fmtDateTime(t.last_at)}` })),
    statusBadge(t)));

  box.replaceChildren(
    el('h2', { text: 'Hỏi đáp với học sinh' }),
    el('p', { class: 'muted small', text: 'Học sinh chụp đề gửi câu hỏi cho thầy cô. Bấm vào câu hỏi để xem đề và trả lời bằng lời nhắn, ảnh chụp lời giải hoặc file PDF. Câu trả lời đã gửi vẫn hiện ở đây; bấm "Sửa" hoặc "Xóa" dưới câu trả lời để chỉnh lại.' }),
    filters,
    rows.length ? el('div', { class: 'list' }, rows)
      : el('div', { class: 'panel empty' }, el('p', { class: 'muted', text: f.status === 'waiting' ? 'Không có câu hỏi nào đang chờ trả lời.' : 'Chưa có câu hỏi nào.' })));
}

// Nút thêm khi giáo viên xem câu hỏi: chuyển cho giáo viên khác; quản trị xóa được.
function threadActions(t, ctx, reload) {
  return [
    el('button', { type: 'button', class: 'btn btn-outline btn-sm', text: 'Chuyển cho thầy cô khác', onclick: () => forwardDialog(t, reload) }),
    ctx.isAdmin() ? el('button', { type: 'button', class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: async () => {
      if (!await askConfirm('Xóa câu hỏi này cùng mọi lời nhắn? Không khôi phục được.')) return;
      const { data: files } = await sb.from('qa_files').select('path, qa_messages!inner(thread_id)').eq('qa_messages.thread_id', t.id);
      const { error } = await sb.from('qa_threads').delete().eq('id', t.id);
      if (error) { toast(errMsg(error), 'error'); return; }
      if (files?.length) await sb.storage.from(BUCKET).remove(files.map((x) => x.path));
      toast('Đã xóa câu hỏi.'); reload();
    } }) : null,
  ];
}

async function forwardDialog(t, reload) {
  const { data: staff, error } = await sb.rpc('qa_staff_list');
  if (error) { toast(errMsg(error), 'error'); return; }
  const sel = el('select', {}, staff.filter((x) => x.id !== t.teacher_id).map((x) => el('option', { value: x.id, text: x.full_name })));
  if (!sel.options.length) { toast('Chưa có giáo viên nào khác.', 'error'); return; }
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Chuyển' });
  const form = el('form', { class: 'form-grid' },
    el('p', { class: 'muted small', text: 'Câu hỏi sẽ chuyển sang danh sách của thầy cô được chọn (học sinh thấy tên thầy cô mới).' }),
    el('label', {}, 'Chuyển cho', sel), btn);
  const dlg = openDialog(`Chuyển câu hỏi — ${t.subject}`, form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    const { error: e2 } = await sb.rpc('qa_forward', { p_thread: t.id, p_teacher: sel.value });
    if (e2) { toast(errMsg(e2), 'error'); btn.disabled = false; return; }
    dlg.close(); toast('Đã chuyển câu hỏi.'); reload();
  });
}
