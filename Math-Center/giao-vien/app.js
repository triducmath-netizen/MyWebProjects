import {
  sb, logout, configured, $, el, normalizeCode, mondayOf, toISODate, weekLabel, fmtNum,
  randomPassword, uploadTo, toast, errMsg, openDialog, showFiles, FILE_ACCEPT, fileKind, notConfiguredNotice, formatLinkCode, displayLogin,
  passwordField, rememberCheckbox, setRemember, rememberedLogin, saveLogin, askConfirm, copyBox, fmtDateTime,
} from '../portal/common.js?v=20261219j';
import { SUPABASE_URL } from '../portal/config.js';
import { renderQuizTab } from './quiz.js?v=20261229a';
import { renderBankTab } from './bank.js?v=20261228c';
import { renderOnlineTab } from './online-results.js?v=20261223a';
import { renderVideoAdmin } from '../portal/videos.js?v=20261228a';
import { renderDocumentAdmin } from '../portal/documents.js?v=20261216a';
import { renderWeeklyReportTab, editAssessmentItems } from './weekly-report.js?v=20261221a';
import { renderTeacherQA } from '../portal/qa.js?v=20261219a';

const app = $('#app');
const top = $('#top-actions');

const state = { user: null, profile: null, classes: [], tab: 'grades', classId: null, assessmentId: null, quizId: null, quizResultsId: null, homeworkId: null, bankQuizId: null, bank: null };
const isAdmin = () => state.profile?.role === 'admin';

if (!configured) {
  notConfiguredNotice(app);
} else {
  sb.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') { stopWatch(); renderLogin(); } });
  start();
}

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (session) enter(session.user); else renderLogin();
}

// ---------- Đăng nhập ----------
function renderLogin() {
  top.replaceChildren();
  const msg = el('p', { class: 'error-text small', role: 'alert' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Đăng nhập' });
  const lastEmail = rememberedLogin('teacher');
  const form = el('form', { class: 'form-grid', novalidate: true },
    el('label', {}, 'Email', el('input', { name: 'email', type: 'email', required: true, autocomplete: 'username', value: lastEmail })),
    passwordField('Mật khẩu', { name: 'password', required: true, autocomplete: 'current-password' }),
    rememberCheckbox(),
    btn, msg);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true; msg.textContent = '';
    const email = form.email.value.trim();
    const remember = form.remember.checked;
    setRemember(remember);
    saveLogin('teacher', email, remember);
    const { data, error } = await sb.auth.signInWithPassword({ email, password: form.password.value });
    btn.disabled = false;
    if (error) { msg.textContent = 'Email hoặc mật khẩu không đúng.'; return; }
    enter(data.user);
  });
  app.replaceChildren(el('div', { class: 'panel narrow-panel' },
    el('h1', { text: 'Trang giáo viên' }),
    el('p', { class: 'muted', text: 'Đăng nhập để nhập kết quả học tập hằng tuần.' }),
    form));
  (lastEmail ? form.password : form.email).focus();
}

async function enter(user) {
  state.user = user;
  const { data: profile } = await sb.from('profiles').select('id, role, full_name').eq('id', user.id).single();
  state.profile = profile;
  if (!profile || profile.role === 'parent') {
    app.replaceChildren(el('div', { class: 'panel narrow-panel' },
      el('h2', { text: 'Tài khoản này không phải tài khoản giáo viên' }),
      el('p', {}, 'Phụ huynh vui lòng dùng ', el('a', { href: '../phu-huynh/', text: 'cổng phụ huynh' }), '.'),
      el('button', { class: 'btn btn-outline', onclick: logout, text: 'Đăng xuất' })));
    return;
  }
  top.replaceChildren(
    el('span', { class: 'who', text: profile.full_name || user.email }),
    notifyPermissionButton() ?? '',
    el('button', { class: 'btn btn-outline btn-sm', onclick: logout, text: 'Đăng xuất' }));
  await Promise.all([loadClasses(), refreshTrialCount(), refreshQaCount()]);
  renderShell();
  startWatch();
}

async function loadClasses() {
  if (isAdmin()) {
    const { data } = await sb.from('classes').select('id, name, grade, active').order('grade').order('name');
    state.classes = data || [];
  } else {
    const { data } = await sb.from('teacher_classes').select('classes(id, name, grade, active)').eq('teacher_id', state.user.id);
    state.classes = (data || []).map((r) => r.classes).filter(Boolean)
      .sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name, 'vi'));
  }
  if (!state.classes.some((c) => c.id === state.classId)) state.classId = state.classes.find((c) => c.active)?.id ?? null;
}

function renderShell() {
  const tabs = [['grades', 'Nhập kết quả'], ['quiz', 'Bài tập trực tuyến'], ['online', 'Kết quả trực tuyến'], ['report', 'Báo cáo tuần'], ['bank', 'Ngân hàng đề'], ['videos', 'Video bài giảng'], ['docs', 'Tài liệu'], ['qa', state.qaUnread ? `Hỏi đáp HS (${state.qaUnread} mới)` : 'Hỏi đáp HS'], ['students', 'Học sinh & tài khoản']];
  if (isAdmin()) tabs.push(['admin', 'Lớp & giáo viên'], ['trials', state.newTrials ? `Đăng ký học thử (${state.newTrials})` : 'Đăng ký học thử']);
  const view = el('div');
  updateTitle();
  app.replaceChildren(
    el('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, label]) =>
      el('button', { class: 'tab', role: 'tab', 'aria-selected': String(state.tab === id), text: label,
        onclick: () => { state.tab = id; state.quizId = null; state.quizResultsId = null; state.homeworkId = null; state.bankQuizId = null; renderShell(); } }))),
    view);
  if (!state.classes.length && !['admin', 'bank', 'trials', 'online', 'videos', 'docs', 'qa'].includes(state.tab)) {
    view.append(el('div', { class: 'panel empty' },
      el('h2', { text: 'Bạn chưa được phân công lớp nào' }),
      el('p', { class: 'muted', text: isAdmin()
        ? 'Hãy tạo lớp trong thẻ "Lớp & giáo viên".'
        : 'Vui lòng nhờ quản trị viên phân công lớp cho bạn.' })));
    return;
  }
  if (state.tab === 'grades') renderGrades(view);
  else if (state.tab === 'quiz') renderQuizTab(view, { state, classSelect, rerender: renderShell });
  else if (state.tab === 'online') renderOnlineTab(view, { state, isAdmin, rerender: renderShell });
  else if (state.tab === 'bank') {
    renderBankTab(view, { state, classSelect, rerender: renderShell, isAdmin });
    if (!state.bankQuizId) renderClassTests(view);
  }
  else if (state.tab === 'report') renderWeeklyReportTab(view, { state, classSelect });
  else if (state.tab === 'videos') renderVideoAdmin(view, { state, rerender: renderShell });
  else if (state.tab === 'docs') renderDocumentAdmin(view, { state, rerender: renderShell });
  else if (state.tab === 'qa') renderTeacherQA(view, { state, isAdmin, onChange: updateQaTab });
  else if (state.tab === 'students') renderStudents(view);
  else if (state.tab === 'trials') renderTrials(view);
  else renderAdmin(view);
}

// Câu hỏi của học sinh gửi cho mình mà chưa xem (nhãn trên tab "Hỏi đáp HS").
// Giữ danh sách id để biết câu nào vừa đến (kể cả khi học sinh hỏi thêm vào câu cũ).
async function refreshQaCount() {
  const { data, count, error } = await sb.from('qa_threads').select('id', { count: 'exact' })
    .eq('teacher_id', state.user.id).eq('teacher_unread', true).limit(200);
  if (error) return;
  state.qaUnread = count || 0;
  state.qaIds = new Set((data || []).map((r) => r.id));
}
async function updateQaTab() {
  await refreshQaCount();
  updateTabLabels();
}
function updateTabLabels() {
  for (const b of app.querySelectorAll('.tabs .tab')) {
    if (b.textContent.startsWith('Hỏi đáp HS')) b.textContent = state.qaUnread ? `Hỏi đáp HS (${state.qaUnread} mới)` : 'Hỏi đáp HS';
    else if (b.textContent.startsWith('Đăng ký học thử')) b.textContent = state.newTrials ? `Đăng ký học thử (${state.newTrials})` : 'Đăng ký học thử';
  }
  updateTitle();
}
// Tên trên thẻ trình duyệt: "(3) Trang giáo viên…" khi có việc mới.
const BASE_TITLE = document.title;
function updateTitle() {
  const n = (state.qaUnread || 0) + (state.newTrials || 0);
  document.title = n ? `(${n}) ${BASE_TITLE}` : BASE_TITLE;
}

// ---------- Thông báo câu hỏi mới / đăng ký học thử mới ----------
// Trang tự kiểm tra mỗi phút (và ngay khi thầy cô quay lại thẻ này). Có việc mới:
// hiện thanh báo ở đầu trang + tiếng "ting"; nếu đang mở cửa sổ khác thì báo lên máy (khi đã cho phép).
const WATCH_MS = 60_000;
let watchTimer = null;
function startWatch() {
  stopWatch();
  // Lúc vừa đăng nhập: nhắc những việc đang chờ (không kêu).
  const waiting = { qa: state.qaUnread || 0, trials: state.newTrials || 0 };
  if (waiting.qa || waiting.trials) showNewBanner(waiting, true);
  watchTimer = setInterval(checkNew, WATCH_MS);
  document.addEventListener('visibilitychange', onVisible);
}
function stopWatch() {
  clearInterval(watchTimer); watchTimer = null;
  document.removeEventListener('visibilitychange', onVisible);
  document.querySelector('.new-banner')?.remove();
  document.title = BASE_TITLE;
}
function onVisible() { if (!document.hidden) checkNew(); }

let checking = false;
async function checkNew() {
  if (checking || !state.user) return;
  checking = true;
  try {
    const oldQa = state.qaIds || new Set();
    const oldTrials = state.trialIds || new Set();
    await Promise.all([refreshQaCount(), refreshTrialCount()]);
    const qa = [...(state.qaIds || [])].filter((id) => !oldQa.has(id)).length;
    const trials = [...(state.trialIds || [])].filter((id) => !oldTrials.has(id)).length;
    updateTabLabels();
    if (qa || trials) notifyNew({ qa, trials });
  } finally { checking = false; }
}

function newText({ qa, trials }, waiting) {
  const parts = [];
  if (qa) parts.push(`${qa} câu hỏi ${waiting ? 'chưa xem' : 'mới'} của học sinh`);
  if (trials) parts.push(`${trials} đăng ký học thử ${waiting ? 'chưa xử lý' : 'mới'}`);
  return `${waiting ? 'Đang có' : 'Có'} ${parts.join(' và ')}.`;
}

function notifyNew(n) {
  showNewBanner(n, false);
  ding();
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const note = new Notification('Trí Đức Math — trang giáo viên', { body: newText(n, false), icon: '../assets/logo-mark.svg', tag: 'tdm-teacher-new' });
      note.onclick = () => { window.focus(); goTab(n.qa ? 'qa' : 'trials'); note.close(); };
    } catch { /* trình duyệt không cho tạo thông báo: đã có thanh báo trong trang */ }
  }
}

function goTab(id) {
  document.querySelector('.new-banner')?.remove();
  state.tab = id; state.quizId = null; state.quizResultsId = null; state.homeworkId = null; state.bankQuizId = null;
  renderShell();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showNewBanner(n, waiting) {
  document.querySelector('.new-banner')?.remove();
  const banner = el('div', { class: 'new-banner', role: 'alert' },
    el('span', { class: 'new-banner-text', text: `🔔 ${newText(n, waiting)}` }),
    n.qa ? el('button', { type: 'button', class: 'btn btn-gold btn-sm', text: 'Xem câu hỏi', onclick: () => goTab('qa') }) : null,
    n.trials ? el('button', { type: 'button', class: 'btn btn-gold btn-sm', text: 'Xem đăng ký', onclick: () => goTab('trials') }) : null,
    el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Đóng thông báo', text: '×', onclick: () => banner.remove() }));
  document.body.append(banner);
}

// Tiếng "ting" ngắn (trình duyệt có thể chặn nếu thầy cô chưa bấm gì trên trang).
function ding() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.65);
    o.onended = () => ctx.close();
  } catch { /* không phát được tiếng: bỏ qua */ }
}

// Nút "Bật thông báo": xin phép báo lên máy khi thầy cô đang mở cửa sổ khác.
function notifyPermissionButton() {
  if (!('Notification' in window) || Notification.permission !== 'default') return null;
  const btn = el('button', { type: 'button', class: 'btn btn-outline btn-sm', text: '🔔 Bật thông báo',
    title: 'Báo lên máy khi có câu hỏi mới hoặc đăng ký học thử mới, kể cả khi đang mở cửa sổ khác',
    onclick: async () => {
      const r = await Notification.requestPermission().catch(() => 'denied');
      btn.remove();
      toast(r === 'granted' ? 'Đã bật thông báo. Có câu hỏi hoặc đăng ký mới, máy sẽ báo cho thầy cô.'
        : 'Trình duyệt chưa cho phép thông báo. Trang vẫn hiện thanh báo khi thầy cô đang mở trang.', r === 'granted' ? 'ok' : 'error');
    } });
  return btn;
}

function classSelect(onchange, { includeInactive = false } = {}) {
  const sel = el('select', { name: 'class', onchange: (e) => { state.classId = Number(e.target.value); onchange(); } },
    state.classes.filter((c) => includeInactive || c.active).map((c) =>
      el('option', { value: String(c.id), selected: c.id === state.classId, text: c.name })));
  return el('label', { class: 'field' }, 'Lớp', sel);
}

// =====================================================================
// Nhập kết quả: chọn lớp + tuần → nhập điểm và nhận xét cho từng học sinh.
// Điểm luôn gắn với một "bài" (bảng assessments). Nếu tuần đó chưa có bài nào để nhập,
// máy tự tạo bài "Kết quả tuần" ở lần lưu đầu tiên. Bài kiểm tra có file đề thì tạo ở tab
// Ngân hàng đề rồi chọn ở đây để chấm.
// =====================================================================
const WEEKLY_TITLE = 'Kết quả tuần';

async function renderGrades(view) {
  const activeIds = state.classes.filter((c) => c.active).map((c) => c.id);
  if (!activeIds.length) {
    view.append(el('div', { class: 'panel empty' }, el('p', { text: 'Không có lớp nào đang hoạt động.' })));
    return;
  }
  if (!activeIds.includes(state.classId)) { state.classId = activeIds[0]; state.assessmentId = null; }
  state.gradeWeek ??= toISODate(mondayOf());
  const body = el('div', { class: 'section-gap' });
  const weekInput = el('input', { type: 'date', value: state.gradeWeek, onchange: (e) => {
    if (!e.target.value) return;
    state.gradeWeek = toISODate(mondayOf(new Date(e.target.value + 'T00:00:00')));
    state.assessmentId = null; renderShell();
  } });
  const pickBox = el('div', { class: 'section-gap' });
  view.append(el('div', { class: 'panel' },
    el('div', { class: 'row' },
      classSelect(() => { state.assessmentId = null; renderShell(); }),
      el('label', { class: 'field' }, 'Tuần (chọn một ngày bất kỳ trong tuần)', weekInput)),
    el('p', { class: 'muted small', text: `Đang nhập: ${weekLabel(state.gradeWeek)}` }),
    pickBox),
  body);

  const { data: list, error } = await sb.from('assessments')
    .select('id, title, week_start, max_score, items').eq('class_id', state.classId).eq('week_start', state.gradeWeek)
    .order('id');
  if (error) { body.append(el('p', { class: 'error-text', text: errMsg(error) })); return; }

  // Mục "Kết quả tuần": bài có sẵn hoặc bài ảo (id = null) sẽ tạo khi lưu lần đầu.
  const weekly = list.find((a) => a.title === WEEKLY_TITLE)
    || { id: null, title: WEEKLY_TITLE, week_start: state.gradeWeek, max_score: 10 };
  const options = [weekly, ...list.filter((a) => a !== weekly)];
  // Mặc định: bài đang chọn → "Kết quả tuần" đã có → bài kiểm tra của tuần → "Kết quả tuần" mới.
  const target = options.find((a) => a.id != null && a.id === state.assessmentId)
    || (weekly.id != null ? weekly : options[1]) || weekly;
  if (options.length > 1) {
    const label = (a) => a === weekly ? 'Điểm & nhận xét chung của tuần' : `Bài kiểm tra: ${a.title}`;
    pickBox.append(el('label', { class: 'field' }, 'Nhập cho',
      el('select', { onchange: (e) => { state.assessmentId = Number(e.target.value) || null; renderShell(); } },
        options.map((a, i) => el('option', { value: String(a.id ?? ''), selected: a === target, text: label(a) })))));
  } else {
    pickBox.append(el('p', { class: 'muted small',
      text: 'Muốn chấm theo một bài kiểm tra có file đề? Tạo bài ở tab "Ngân hàng đề" (mục Bài kiểm tra của lớp), rồi chọn bài đó ở đây.' }));
  }
  renderAssessment(body, target);
}

function newAssessment(existing) {
  const form = el('form', { class: 'form-grid' },
    el('label', {}, 'Tên bài kiểm tra', el('input', { name: 'title', required: true, value: existing?.title || '',
      placeholder: 'Ví dụ: Kiểm tra 15 phút — Phương trình bậc hai' })),
    el('div', { class: 'row' },
      el('label', { class: 'field' }, 'Ngày trong tuần kiểm tra',
        el('input', { name: 'week', type: 'date', required: true, value: existing?.week_start || toISODate(mondayOf()) })),
      el('label', { class: 'field' }, 'Điểm tối đa',
        el('input', { name: 'max', type: 'number', min: '1', step: '0.25', required: true, value: String(existing?.max_score ?? 10) }))),
    existing ? null : el('label', {}, 'File đề bài (ảnh, PDF hoặc Word, tối đa 10 MB/file, có thể chọn nhiều)',
      el('input', { name: 'files', type: 'file', accept: FILE_ACCEPT, multiple: true }),
      el('span', { class: 'muted small', text: 'Nên lưu đề thành PDF (Word → Lưu thành → PDF): học sinh xem được ngay trên trang. File Word học sinh phải tải về mới xem được.' })),
    el('button', { class: 'btn btn-gold', type: 'submit', text: existing ? 'Lưu thay đổi' : 'Tạo bài kiểm tra' }));
  const dlg = openDialog(existing ? 'Sửa bài kiểm tra' : 'Bài kiểm tra mới', form);
  let createdId = null; // bài đã tạo nhưng tải file lỗi → "Thử lại" chỉ tải lại file, không tạo bài trùng
  const uploaded = new Set(); // file đã tải xong ở lần trước, không tải lại
  dlg.addEventListener('close', () => { if (createdId) renderShell(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    const row = {
      title: form.title.value.trim(),
      week_start: toISODate(mondayOf(new Date(form.week.value + 'T00:00:00'))),
      max_score: Number(form.max.value),
    };
    if (!row.title || !(row.max_score > 0)) { toast('Vui lòng nhập tên và điểm tối đa hợp lệ.', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Đang lưu…';
    try {
      let id = existing?.id;
      if (existing) {
        const { error } = await sb.from('assessments').update(row).eq('id', id);
        if (error) throw error;
      } else {
        if (createdId) {
          id = createdId;
          const { error } = await sb.from('assessments').update(row).eq('id', id);
          if (error) throw error;
        } else {
          const { data, error } = await sb.from('assessments').insert({ ...row, class_id: state.classId }).select('id').single();
          if (error) throw error;
          id = createdId = data.id;
          state.assessmentId = id;
        }
        await attachFiles('assessment', id, form.files.files, uploaded);
      }
      state.assessmentId = id;
      createdId = null;
      dlg.close();
      toast(existing ? 'Đã lưu bài kiểm tra.' : 'Đã tạo bài kiểm tra. Chấm điểm ở tab "Nhập kết quả" (nút "Nhập điểm").');
      renderShell();
    } catch (err) {
      toast(createdId
        ? `Đã tạo bài kiểm tra nhưng chưa tải được file: ${errMsg(err)} Chọn lại file rồi bấm "Thử lại", hoặc đóng hộp thoại và thêm file sau.`
        : errMsg(err), 'error');
      btn.disabled = false; btn.textContent = 'Thử lại';
    }
  });
}

// Tải file lên và ghi vào bảng tương ứng.
async function attachFiles(kind, id, files, done = new Set()) {
  const folder = kind === 'assessment' ? `assessments/${id}` : `results/${id}`;
  const table = kind === 'assessment' ? 'assessment_files' : 'result_files';
  const key = kind === 'assessment' ? 'assessment_id' : 'result_id';
  for (const f of [...files]) {
    const sig = `${f.name}|${f.size}|${f.lastModified}`;
    if (done.has(sig)) continue;
    const path = await uploadTo(folder, f);
    const { error } = await sb.from(table).insert({ [key]: id, path });
    if (error) { await sb.storage.from('tdm').remove([path]); throw error; }
    done.add(sig);
  }
}

async function manageFiles(kind, id, title, onDone) {
  const table = kind === 'assessment' ? 'assessment_files' : 'result_files';
  const key = kind === 'assessment' ? 'assessment_id' : 'result_id';
  const { data: rows, error } = await sb.from(table).select('id, path').eq(key, id).order('id');
  if (error) { toast(errMsg(error), 'error'); return; }
  const list = el('div', { class: 'list' }, rows.length ? rows.map((r, i) => el('div', { class: 'item' },
    el('span', { text: `File ${i + 1} (${fileKind(r.path)})` }),
    el('div', { class: 'acts' },
      el('button', { class: 'btn btn-outline btn-sm', text: 'Xem', onclick: () => showFiles(title, [r.path]) }),
      el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: async () => {
        if (!await askConfirm('Xóa file này? Không thể khôi phục.')) return;
        const { error: e1 } = await sb.storage.from('tdm').remove([r.path]);
        const { error: e2 } = await sb.from(table).delete().eq('id', r.id);
        if (e1 || e2) { toast(errMsg(e1 || e2), 'error'); return; }
        dlg.close(); toast('Đã xóa file.'); onDone();
      } })))) : [el('p', { class: 'muted', text: 'Chưa có file nào.' })]);
  const dlg = openDialog(title, list);
}

async function renderAssessment(body, a) {
  // Bài ảo (chưa có trong máy chủ) chỉ được tạo một lần dù lưu nhiều em cùng lúc.
  let creating = null;
  const ensureId = () => {
    if (a.id != null) return Promise.resolve(a.id);
    creating ??= (async () => {
      const { data, error } = await sb.from('assessments')
        .insert({ class_id: state.classId, week_start: a.week_start, title: a.title, max_score: a.max_score })
        .select('id').single();
      if (error) { creating = null; throw error; }
      a.id = data.id; state.assessmentId = data.id;
      return data.id;
    })();
    return creating;
  };

  const [{ data: students, error: e1 }, { data: results, error: e2 }, { data: testFiles }] = await Promise.all([
    sb.from('students').select('id, code, full_name').eq('class_id', state.classId).order('full_name'),
    a.id != null
      ? sb.from('results').select('id, student_id, score, comment, wrong_items, result_files(id, path)').eq('assessment_id', a.id)
      : Promise.resolve({ data: [] }),
    a.id != null
      ? sb.from('assessment_files').select('path').eq('assessment_id', a.id).order('id')
      : Promise.resolve({ data: [] }),
  ]);
  if (e1 || e2) { body.append(el('p', { class: 'error-text', text: errMsg(e1 || e2) })); return; }
  if (!students.length) {
    body.append(el('div', { class: 'panel empty' },
      el('p', { text: isAdmin()
        ? 'Lớp này chưa có học sinh. Thêm học sinh ở thẻ "Học sinh & tài khoản".'
        : 'Lớp này chưa có học sinh. Vui lòng nhờ quản trị viên thêm học sinh.' })));
    return;
  }
  const paths = (testFiles || []).map((f) => f.path);
  if (a.title !== WEEKLY_TITLE) {
    body.append(el('div', { class: 'panel' },
      el('div', { class: 'assess-head' },
        el('div', {},
          el('h2', { text: a.title }),
          el('p', { class: 'muted', text: `Điểm tối đa: ${fmtNum(a.max_score)}` })),
        el('div', { class: 'acts' },
          el('button', { class: 'btn btn-outline btn-sm', disabled: !paths.length,
            text: paths.length ? `Xem đề bài (${paths.length})` : 'Chưa có file đề',
            onclick: () => showFiles(`Đề bài — ${a.title}`, paths) }),
          a.id != null ? el('button', { class: 'btn btn-outline btn-sm',
            text: a.items?.length ? `Các câu của bài (${a.items.length})` : 'Khai báo câu để tích câu sai',
            onclick: () => editAssessmentItems(a, (items) => { a.items = items; renderShell(); }) }) : null)),
      a.items?.length ? el('p', { class: 'muted small', text: 'Khi chấm, tích nhanh các câu em làm sai để phiếu điểm tuần phân tích dạng bài, kiến thức – kĩ năng và năng lực cần bổ sung.' }) : null));
  }

  const byStudent = new Map(results.map((r) => [r.student_id, r]));
  const done = results.filter((r) => r.score != null).length;
  const waiting = (r) => !!r && r.score == null && r.result_files.length > 0; // HS đã gửi bài, chưa chấm
  const nWait = results.filter(waiting).length;
  // Bài học sinh gửi đang chờ chấm lên đầu danh sách.
  const order = [...students].sort((x, y) => waiting(byStudent.get(y.id)) - waiting(byStudent.get(x.id)));
  const cards = order.map((s) => gradeCard(a, s, byStudent.get(s.id), ensureId));

  const saveAll = el('button', { class: 'btn btn-gold', type: 'button', text: 'Lưu tất cả' });
  saveAll.addEventListener('click', async () => {
    const todo = cards.filter((c) => c.dirty());
    if (!todo.length) { toast('Chưa có thay đổi nào cần lưu.'); return; }
    saveAll.disabled = true; saveAll.textContent = 'Đang lưu…';
    let ok = 0;
    for (const c of todo) if (await c.save(true)) ok++;
    saveAll.disabled = false; saveAll.textContent = 'Lưu tất cả';
    if (ok === todo.length) toast(`Đã lưu điểm và nhận xét cho ${ok} em. Học sinh và phụ huynh xem được ngay.`);
    else toast(`Đã lưu ${ok}/${todo.length} em. Các em còn lại chưa lưu được — kiểm tra lại điểm rồi bấm lưu lần nữa.`, 'error');
  });

  body.append(
    el('h3', { class: 'section-gap', text: `Học sinh (${done}/${students.length} đã có điểm${nWait ? ` · ${nWait} bài học sinh gửi đang chờ chấm` : ''})` }),
    el('p', { class: 'muted small', text: 'Nhập điểm (có thể để trống) và nhận xét cho từng em, rồi bấm "Lưu tất cả" ở cuối danh sách (hoặc nút "Lưu" của từng em). Học sinh và phụ huynh thấy ngay trên trang của em.' }),
    el('div', { class: 'list' }, cards.map((c) => c.card)),
    el('div', { class: 'row section-gap' }, saveAll));
}

function gradeCard(a, s, r, ensureId) {
  let current = r;
  let saved = { score: r?.score != null ? String(Number(r.score)) : '', comment: r?.comment || '' };
  const score = el('input', { type: 'number', min: '0', max: String(a.max_score), step: '0.25', inputmode: 'decimal',
    value: saved.score, 'aria-label': `Điểm của ${s.full_name}` });
  const comment = el('textarea', { rows: 2, placeholder: 'Nhận xét (học sinh và phụ huynh xem được)…', 'aria-label': `Nhận xét cho ${s.full_name}` });
  comment.value = saved.comment;
  const files = el('input', { type: 'file', accept: FILE_ACCEPT, multiple: true, 'aria-label': `Bài làm của ${s.full_name}` });
  const fileInfo = el('button', { class: 'btn btn-outline btn-sm', type: 'button' });
  const viewWork = el('button', { type: 'button', onclick: async () => {
    const { data, error } = await sb.from('result_files').select('path').eq('result_id', current.id).order('id');
    if (error) { toast(errMsg(error), 'error'); return; }
    showFiles(`Bài làm — ${s.full_name} — ${a.title}`, data.map((f) => f.path));
  } });
  const setInfo = (n) => {
    const waiting = n > 0 && current?.score == null; // học sinh đã gửi, chưa chấm
    fileInfo.textContent = `Quản lý file (${n})`;
    fileInfo.disabled = !current;
    viewWork.textContent = waiting ? `Xem bài làm HS gửi (${n}) — chưa chấm` : `Xem bài làm (${n})`;
    viewWork.className = `btn btn-sm ${waiting ? 'btn-navy' : 'btn-outline'}`;
    viewWork.disabled = !n;
  };
  setInfo(r?.result_files?.length ?? 0);
  fileInfo.addEventListener('click', () => manageFiles('result', current.id, `Bài làm — ${s.full_name}`, renderShell));
  const btn = el('button', { class: 'btn btn-gold btn-sm', type: 'button', text: 'Lưu' });
  // Bài đã khai báo câu: tích nhanh câu sai (để phân tích trong phiếu điểm tuần).
  const items = Array.isArray(a.items) ? a.items : [];
  const wrongKey = (arr) => (Array.isArray(arr) ? [...arr].sort((x, y) => x - y).join(',') : '');
  let savedWrong = wrongKey(r?.wrong_items);
  const wrongBoxes = items.map((x, i) => el('input', { type: 'checkbox', checked: Array.isArray(r?.wrong_items) && r.wrong_items.includes(i),
    'aria-label': `${s.full_name} sai ${x.label || `câu ${i + 1}`}` }));
  const wrongNow = () => wrongBoxes.map((b, i) => (b.checked ? i : -1)).filter((i) => i >= 0);

  const card = el('div', { class: `grade-card${r?.score != null ? ' saved' : ''}` },
    el('div', { class: 'who' }, el('b', { text: s.full_name }), el('span', { class: 'muted small', text: s.code })),
    el('label', { class: 'field' }, `Điểm /${fmtNum(a.max_score)}`, score),
    el('label', { class: 'field cmt' }, 'Nhận xét', comment),
    items.length ? el('div', { class: 'wrong-items', style: 'grid-column:1/-1;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:center' },
      el('span', { class: 'small', text: 'Câu sai:' }),
      items.map((x, i) => el('label', { class: 'check-line small' }, wrongBoxes[i], ` ${x.label || `Câu ${i + 1}`}`))) : null,
    el('div', { class: 'files' }, viewWork, files, fileInfo, btn));

  const dirty = () => score.value.trim() !== saved.score || comment.value.trim() !== saved.comment.trim() || files.files.length > 0
    || (items.length > 0 && wrongKey(wrongNow()) !== savedWrong);
  const markDirty = () => card.classList.toggle('dirty', dirty());
  score.addEventListener('input', markDirty);
  comment.addEventListener('input', markDirty);
  files.addEventListener('change', markDirty);
  wrongBoxes.forEach((b) => b.addEventListener('change', markDirty));

  // Lưu điểm + nhận xét của em này. quiet = không báo từng em (khi bấm "Lưu tất cả").
  async function save(quiet = false) {
    const val = score.value.trim() === '' ? null : Number(score.value);
    if (val != null && (Number.isNaN(val) || val < 0 || val > Number(a.max_score))) {
      toast(`Điểm của em ${s.full_name} phải từ 0 đến ${fmtNum(a.max_score)}.`, 'error'); score.focus(); return false;
    }
    btn.disabled = true; btn.textContent = 'Đang lưu…';
    try {
      const aid = await ensureId();
      const text = comment.value.trim() || null;
      const { data, error } = await sb.from('results')
        .upsert({ assessment_id: aid, student_id: s.id, score: val, comment: text,
          ...(items.length && (val != null || wrongNow().length) ? { wrong_items: wrongNow() } : {}) },
          { onConflict: 'assessment_id,student_id' })
        .select('id, result_files(id)').single();
      if (error) throw error;
      current = { ...data, score: val };
      if (files.files.length) { await attachFiles('result', data.id, files.files); files.value = ''; }
      const { count } = await sb.from('result_files').select('id', { count: 'exact', head: true }).eq('result_id', data.id);
      setInfo(count ?? 0);
      saved = { score: val == null ? '' : String(val), comment: text || '' };
      if (items.length && (val != null || wrongNow().length)) savedWrong = wrongKey(wrongNow());
      score.value = saved.score;
      card.classList.toggle('saved', val != null);
      markDirty();
      if (!quiet) toast(val != null ? `Đã lưu điểm và nhận xét cho em ${s.full_name}.` : `Đã lưu nhận xét cho em ${s.full_name} (chưa có điểm).`);
      return true;
    } catch (err) {
      toast(`${s.full_name}: ${errMsg(err)}`, 'error');
      return false;
    } finally {
      btn.disabled = false; btn.textContent = 'Lưu';
    }
  }
  btn.addEventListener('click', () => save());
  return { card, save, dirty };
}

async function deleteAssessment(a) {
  if (!await askConfirm(`Xóa bài "${a.title}" cùng toàn bộ điểm, nhận xét và file của bài này? Không thể khôi phục.`)) return;
  try {
    const { data: rf } = await sb.from('result_files').select('path, results!inner(assessment_id)').eq('results.assessment_id', a.id);
    const { data: af } = await sb.from('assessment_files').select('path').eq('assessment_id', a.id);
    const paths = [...(rf || []), ...(af || [])].map((x) => x.path);
    if (paths.length) await sb.storage.from('tdm').remove(paths);
    const { error } = await sb.from('assessments').delete().eq('id', a.id);
    if (error) throw error;
    state.assessmentId = null;
    toast('Đã xóa bài kiểm tra.');
    renderShell();
  } catch (err) { toast(errMsg(err), 'error'); }
}

/// =====================================================================
// Ngân hàng đề → Bài kiểm tra của lớp: giáo viên tạo bài (file đề) cho một lớp.
// Chấm và nhập điểm ở tab "Nhập kết quả".
// =====================================================================
async function renderClassTests(view) {
  const active = state.classes.filter((c) => c.active);
  if (!active.length) return;
  if (!active.some((c) => c.id === state.classId)) state.classId = active[0].id;
  const list = el('div', { class: 'list section-gap' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  // Thu gọn mặc định, đặt cuối tab Ngân hàng đề cho đỡ rối.
  const box = el('details', { class: 'panel class-tests section-gap', open: !!state.classTestsOpen,
    ontoggle: (e) => { state.classTestsOpen = e.target.open; } },
    el('summary', {}, el('h2', { text: 'Bài kiểm tra của lớp (tải file đề)' })),
    el('p', { class: 'muted small', text: 'Tạo bài kiểm tra hoặc bài tập (tải file đề) giao cho một lớp. Học sinh xem đề và gửi bài làm trên trang của em. Chấm điểm, nhận xét ở tab "Nhập kết quả" (bấm "Nhập điểm").' }),
    el('div', { class: 'row' },
      classSelect(renderShell),
      el('button', { class: 'btn btn-gold', onclick: () => newAssessment(), text: '+ Bài kiểm tra mới' })),
    list);
  view.append(box);

  const { data, error } = await sb.from('assessments')
    .select('id, title, week_start, max_score, assessment_files(id)').eq('class_id', state.classId)
    .neq('title', WEEKLY_TITLE)
    .order('week_start', { ascending: false }).order('id', { ascending: false }).limit(50);
  if (error) { list.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  if (!data.length) {
    list.replaceChildren(el('p', { class: 'muted', text: 'Lớp này chưa có bài kiểm tra nào. Bấm "+ Bài kiểm tra mới" để tạo.' }));
    return;
  }
  list.replaceChildren(...data.map((a) => {
    const n = a.assessment_files.length;
    const add = el('input', { type: 'file', accept: FILE_ACCEPT, multiple: true, style: 'display:none', onchange: async (e) => {
      const input = e.target;
      try { await attachFiles('assessment', a.id, input.files); toast('Đã tải đề bài lên.'); renderShell(); }
      catch (err) { toast(errMsg(err), 'error'); input.value = ''; }
    } });
    return el('div', { class: 'item' },
      el('div', { class: 'meta' },
        el('b', { text: a.title }),
        el('span', { class: 'muted small', text: `${weekLabel(a.week_start)} · Điểm tối đa ${fmtNum(a.max_score)} · ${n} file đề` })),
      el('div', { class: 'acts' },
        el('button', { class: 'btn btn-navy btn-sm', text: 'Nhập điểm', onclick: () => {
          state.tab = 'grades'; state.gradeWeek = a.week_start; state.assessmentId = a.id; renderShell();
        } }),
        el('label', { class: 'btn btn-outline btn-sm' }, 'Thêm file đề', add),
        el('button', { class: 'btn btn-outline btn-sm', text: `Đề đã tải (${n})`,
          onclick: () => manageFiles('assessment', a.id, `Đề bài — ${a.title}`, renderShell) }),
        el('button', { class: 'btn btn-outline btn-sm', text: 'Sửa', onclick: () => newAssessment(a) }),
        el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: () => deleteAssessment(a) })));
  }));
}

// Xóa lớp (chỉ quản trị viên). Lớp còn học sinh thì không xóa được.
async function deleteClass(c) {
  const count = (t) => sb.from(t).select('id', { count: 'exact', head: true }).eq('class_id', c.id);
  const [{ count: hs }, { count: kt }, { count: bt }] = await Promise.all([count('students'), count('assessments'), count('quizzes')]);
  if (hs) {
    toast(`Lớp ${c.name} còn ${hs} học sinh. Hãy chuyển lớp (nút "Sửa" ở tab Học sinh & tài khoản) hoặc xóa các em trước khi xóa lớp.`, 'error');
    return;
  }
  const lost = [kt ? `${kt} bài kiểm tra tuần` : '', bt ? `${bt} bài tập trực tuyến` : ''].filter(Boolean).join(' và ');
  if (!await askConfirm(`Xóa lớp ${c.name}?${lost ? ` Sẽ xóa luôn ${lost} của lớp.` : ''} Giáo viên phụ trách sẽ không còn lớp này. Không thể khôi phục.`)) return;
  const { data: gone, error } = await sb.from('classes').delete().eq('id', c.id).select('id');
  if (error) { toast(errMsg(error), 'error'); return; }
  if (!gone?.length) { toast('Không xóa được lớp (chỉ quản trị viên được xóa lớp).', 'error'); return; }
  toast(`Đã xóa lớp ${c.name}.`);
  await loadClasses(); renderShell();
}

// =====================================================================
// Học sinh & tài khoản phụ huynh
// =====================================================================
async function renderStudents(view) {
  const listBox = el('div', { class: 'list section-gap' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  const addForm = el('form', { class: 'row' },
    el('label', { class: 'field' }, 'Họ tên học sinh', el('input', { name: 'name', required: true })),
    el('label', { class: 'field' }, 'Ngày sinh (DD/MM/YYYY)', birthInput('birth')),
    el('button', { class: 'btn btn-gold', type: 'submit', text: 'Thêm học sinh' }));
  addForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const full_name = addForm.name.value.trim();
    const birth_date = parseBirth(addForm.birth.value);
    if (!full_name) { toast('Vui lòng nhập họ tên học sinh.', 'error'); return; }
    if (!addForm.birth.value.trim()) { toast('Vui lòng nhập ngày sinh của học sinh.', 'error'); return; }
    if (!birth_date) { toast('Ngày sinh chưa đúng. Nhập theo dạng DD/MM/YYYY, ví dụ 09/12/2013.', 'error'); return; }
    const btn = addForm.querySelector('button');
    btn.disabled = true;
    // Mã học sinh (TDM + 6 chữ số) và mã liên kết do máy chủ tự sinh.
    const { data: s, error } = await sb.from('students')
      .insert({ full_name, birth_date, class_id: state.classId }).select('id, code, full_name').single();
    if (error) { btn.disabled = false; toast(errMsg(error), 'error'); return; }
    try {
      const out = await callAccounts({ action: 'create_parent', student_id: s.id });
      await showStudentInfo(s, out.password);
    } catch (err) {
      toast(`Đã thêm ${s.code} nhưng chưa tạo được tài khoản: ${errMsg(err)}. Bấm "Tạo TK học sinh" để thử lại.`, 'error');
    }
    renderShell();
  });

  view.append(
    el('div', { class: 'panel' }, el('div', { class: 'row' }, classSelect(renderShell, { includeInactive: true }))),
    isAdmin()
      ? el('div', { class: 'panel section-gap' }, el('h3', { text: 'Thêm học sinh vào lớp này' }),
          el('p', { class: 'muted small', text: 'Điền họ tên và ngày sinh. Máy tự sinh mã học sinh (TDM000001, TDM000002, …; không đổi được), mật khẩu ban đầu (6 chữ số ngẫu nhiên, chỉ hiện một lần — hãy chép lại; lần đầu đăng nhập em phải đổi) và mã liên kết cho phụ huynh. Gửi cả 3 cho học sinh và phụ huynh.' }),
          addForm)
      : el('p', { class: 'muted small section-gap', text: 'Chỉ quản trị viên được thêm, sửa, chuyển lớp hoặc xóa học sinh. Cần thay đổi, vui lòng liên hệ quản trị viên.' }),
    listBox);

  const [{ data: students, error }, { data: links }] = await Promise.all([
    sb.from('students').select('id, code, full_name, birth_date, class_id, parent_id, password_changed').eq('class_id', state.classId).order('full_name'),
    sb.rpc('class_parent_links', { p_class: state.classId }),
  ]);
  if (error) { listBox.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  if (!students.length) { listBox.replaceChildren(el('p', { class: 'muted', text: 'Lớp này chưa có học sinh.' })); return; }
  const parentsOf = (sid) => (links || []).filter((l) => l.student_id === sid);
  // Mã liên kết của từng em (để cấp lại cho phụ huynh khi cần).
  const linkCodes = new Map(await Promise.all(students.map(async (s) => {
    const { data } = await sb.rpc('student_link_code', { p_student: s.id });
    return [s.id, data?.code || null];
  })));

  const cls = state.classes.find((c) => c.id === state.classId);
  listBox.replaceChildren(
    el('div', { class: 'row' },
      el('button', { class: 'btn btn-navy btn-sm', text: 'In danh sách lớp',
        onclick: () => printClassDialog(cls, students, linkCodes, parentsOf) }),
      isAdmin() ? el('button', { class: 'btn btn-outline btn-sm', text: 'Chuyển lớp (năm học mới)',
        onclick: () => moveClassDialog(cls, students) }) : null),
    el('p', { class: 'muted small', text: 'Mỗi học sinh có 1 tài khoản đăng nhập bằng mã học sinh để làm bài. Phụ huynh tự đăng ký tài khoản riêng (số điện thoại hoặc email) rồi nhập mã liên kết của con — bấm "Mã liên kết" để xem mã và gửi qua Zalo. Bố và mẹ dùng chung một mã; một phụ huynh theo dõi được các con của mình.' }),
    ...students.map((s) => el('div', { class: 'item' },
      el('div', { class: 'meta' },
        el('b', { text: s.full_name }),
        el('span', { class: 'muted small' }, `Mã: ${s.code} · ${s.birth_date ? `Sinh ngày ${fmtBirth(s.birth_date)} · ` : ''}`,
          !s.parent_id ? el('span', { class: 'badge warn', text: 'Chưa có TK học sinh' })
            : s.password_changed ? el('span', { class: 'badge', text: 'Đã có TK học sinh' })
              : el('span', { class: 'badge warn', text: 'Chưa đổi mật khẩu ban đầu' })),
        linkCodes.get(s.id)
          ? el('span', { class: 'small' }, 'Mã liên kết phụ huynh: ', el('code', { text: formatLinkCode(linkCodes.get(s.id)) }))
          : null,
        el('div', { class: 'small parent-list' },
          parentsOf(s.id).length
            ? parentsOf(s.id).map((p) => el('div', { class: 'parent-row' },
                el('span', { text: `Phụ huynh: ${p.full_name || '(chưa có tên)'} · ${displayLogin(p.login)} ` }),
                el('button', { class: 'btn btn-outline btn-sm', text: 'Cấp lại MK', onclick: () => resetLinkedParent(s, p) }),
                ...(isAdmin() ? [
                  el('button', { class: 'btn btn-outline btn-sm', text: 'Gỡ liên kết', onclick: () => unlinkParent(s, p) }),
                  el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa TK', onclick: () => deleteParentAccount(p) })] : [])))
            : el('span', { class: 'muted', text: 'Chưa có phụ huynh liên kết' }))),
      el('div', { class: 'acts' },
        s.parent_id
          ? el('button', { class: 'btn btn-outline btn-sm', text: 'Cấp lại MK học sinh', onclick: () => parentAccount(s, 'reset_parent') })
          : el('button', { class: 'btn btn-navy btn-sm', text: 'Tạo TK học sinh', onclick: () => parentAccount(s, 'create_parent') }),
        el('button', { class: 'btn btn-gold btn-sm', text: 'Mã liên kết', onclick: () => showLinkCode(s) }),
        isAdmin() ? el('button', { class: 'btn btn-outline btn-sm', text: 'Sửa', onclick: () => editStudent(s) }) : null,
        isAdmin() ? el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: () => deleteStudent(s) }) : null))));
}

// ----- In danh sách học sinh của lớp -----
function printClassDialog(cls, students, linkCodes, parentsOf) {
  const withLink = el('input', { type: 'checkbox' });
  const withParent = el('input', { type: 'checkbox', checked: true });
  const btn = el('button', { class: 'btn btn-gold', text: 'In danh sách' });
  const dlg = openDialog(`In danh sách lớp ${cls?.name ?? ''}`, el('div', { class: 'form-grid' },
    el('p', { class: 'muted small', text: `${students.length} học sinh, xếp theo họ tên. Trình duyệt sẽ mở hộp thoại in — có thể chọn "Lưu thành PDF".` }),
    el('label', { class: 'check-line' }, withParent, ' Kèm tên phụ huynh đã liên kết'),
    el('label', { class: 'check-line' }, withLink, ' Kèm mã liên kết phụ huynh'),
    el('div', { class: 'row' }, btn)));
  btn.addEventListener('click', () => {
    const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const head = ['STT', 'Họ và tên', 'Ngày sinh', 'Mã học sinh',
      ...(withLink.checked ? ['Mã liên kết PH'] : []), ...(withParent.checked ? ['Phụ huynh'] : []), 'Ghi chú'];
    const rows = students.map((st, i) => [String(i + 1), st.full_name, st.birth_date ? fmtBirth(st.birth_date) : '', st.code,
      ...(withLink.checked ? [linkCodes.get(st.id) ? formatLinkCode(linkCodes.get(st.id)) : ''] : []),
      ...(withParent.checked ? [parentsOf(st.id).map((pa) => pa.full_name || displayLogin(pa.login)).join(', ')] : []), '']);
    const today = new Date().toLocaleDateString('vi-VN');
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Danh sách lớp ${esc(cls?.name)}</title>
<style>
  body { font-family: "Times New Roman", serif; color: #000; margin: 0; }
  h1 { font-size: 16pt; text-align: center; margin: 0 0 4px; }
  .sub { text-align: center; margin: 0 0 14px; font-size: 11pt; }
  table { width: 100%; border-collapse: collapse; font-size: 12pt; }
  th, td { border: 1px solid #000; padding: 5px 8px; text-align: left; vertical-align: top; }
  th { background: #eee; }
  td:first-child, th:first-child { text-align: center; width: 36px; }
  td:last-child { min-width: 90px; }
  tr { page-break-inside: avoid; }
  @page { size: A4 ${head.length > 6 ? 'landscape' : 'portrait'}; margin: 14mm; }
</style></head><body>
<h1>DANH SÁCH HỌC SINH LỚP ${esc(cls?.name).toUpperCase()}</h1>
<p class="sub">Trí Đức Math · Sĩ số: ${students.length} · Ngày in: ${today}</p>
<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
</body></html>`;
    // In qua khung ẩn (không bị chặn cửa sổ bật lên, dùng được cả trên điện thoại).
    const frame = el('iframe', { style: 'position:fixed;right:0;bottom:0;width:0;height:0;border:0', 'aria-hidden': 'true' });
    document.body.append(frame);
    frame.contentDocument.open(); frame.contentDocument.write(html); frame.contentDocument.close();
    dlg.close();
    setTimeout(() => {
      frame.contentWindow.focus(); frame.contentWindow.print();
      setTimeout(() => frame.remove(), 60000);
    }, 300);
  });
}

// ----- Chuyển cả lớp (hoặc một số em) sang lớp khác khi lên năm học mới (chỉ quản trị viên) -----
function moveClassDialog(cls, students) {
  const others = state.classes.filter((c) => c.id !== cls?.id)
    .sort((a, b) => Number(b.active) - Number(a.active) || a.grade - b.grade || a.name.localeCompare(b.name, 'vi'));
  if (!others.length) { toast('Chưa có lớp nào khác. Tạo lớp mới ở tab Quản trị trước.', 'error'); return; }
  // Gợi ý lớp đích: lớp đang hoạt động của khối trên.
  const guess = others.find((c) => c.active && c.grade === (cls?.grade ?? 0) + 1) || others[0];
  const target = el('select', {}, others.map((c) => el('option', { value: String(c.id), selected: c.id === guess.id,
    text: `${c.name} (khối ${c.grade}${c.active ? '' : ' · đã ẩn'})` })));
  const boxes = students.map((st) => [st, el('input', { type: 'checkbox', checked: true })]);
  const count = el('span', { class: 'muted small' });
  const btn = el('button', { class: 'btn btn-gold' });
  const deactivate = el('input', { type: 'checkbox' });
  const sync = () => {
    const n = boxes.filter(([, b]) => b.checked).length;
    count.textContent = `(đã chọn ${n}/${students.length} em)`;
    btn.textContent = `Chuyển ${n} em`; btn.disabled = !n;
  };
  const all = el('input', { type: 'checkbox', checked: true, onchange: (e) => { boxes.forEach(([, b]) => { b.checked = e.target.checked; }); sync(); } });
  boxes.forEach(([, b]) => b.addEventListener('change', sync));
  sync();
  const dlg = openDialog(`Chuyển lớp — ${cls?.name ?? ''}`, el('div', { class: 'form-grid' },
    el('p', { class: 'muted small', text: 'Dùng khi lên năm học mới: chuyển các em sang lớp mới (tạo lớp mới ở tab Quản trị trước). Mã học sinh, tài khoản, liên kết phụ huynh và toàn bộ điểm cũ được giữ nguyên.' }),
    el('label', {}, 'Chuyển sang lớp', target),
    el('label', { class: 'check-line' }, all, ' Chọn tất cả ', count),
    el('div', { class: 'move-list' }, boxes.map(([st, b]) => el('label', { class: 'check-line' }, b, ` ${st.full_name} · ${st.code}`))),
    el('label', { class: 'check-line' }, deactivate, ` Ẩn lớp ${cls?.name ?? ''} nếu đã chuyển hết các em (lớp cũ không còn hiện ở các tab nhập điểm, giao bài)`),
    el('div', { class: 'row' }, btn)));
  btn.addEventListener('click', async () => {
    const ids = boxes.filter(([, b]) => b.checked).map(([st]) => st.id);
    const to = state.classes.find((c) => c.id === Number(target.value));
    if (!ids.length || !to) return;
    if (!await askConfirm(`Chuyển ${ids.length} học sinh từ lớp ${cls?.name} sang lớp ${to.name}?`)) return;
    btn.disabled = true; btn.textContent = 'Đang chuyển…';
    const { data: moved, error } = await sb.from('students').update({ class_id: to.id }).in('id', ids).select('id');
    if (error) { toast(errMsg(error), 'error'); sync(); return; }
    if ((moved?.length ?? 0) < ids.length) {
      toast(`Chỉ chuyển được ${moved?.length ?? 0}/${ids.length} em (chỉ quản trị viên được chuyển lớp).`, 'error');
      dlg.close(); renderShell(); return;
    }
    let note = '';
    if (deactivate.checked && ids.length === students.length && cls) {
      const { error: e2 } = await sb.from('classes').update({ active: false }).eq('id', cls.id);
      note = e2 ? ` Chưa ẩn được lớp cũ: ${errMsg(e2)}` : ` Đã ẩn lớp ${cls.name}.`;
      if (!e2) await loadClasses();
    }
    dlg.close();
    toast(`Đã chuyển ${ids.length} em sang lớp ${to.name}.${note}`);
    state.classId = to.id;
    renderShell();
  });
}

const fmtBirth = (iso) => String(iso).slice(0, 10).split('-').reverse().join('/');

// Ô ngày sinh dạng DD/MM/YYYY (gõ số, máy tự chèn dấu "/").
function birthInput(name, iso = '') {
  const inp = el('input', { name, inputmode: 'numeric', autocomplete: 'off', placeholder: 'DD/MM/YYYY', maxlength: '10',
    value: iso ? fmtBirth(iso) : '' });
  inp.addEventListener('input', (e) => {
    if (e.inputType && e.inputType.startsWith('delete')) return;
    const d = inp.value.replace(/\D/g, '').slice(0, 8);
    inp.value = [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/') + (d.length === 2 || d.length === 4 ? '/' : '');
  });
  return inp;
}
// "09/12/2013" → "2013-12-09"; sai định dạng hoặc ngày không có thật → null.
function parseBirth(text) {
  const m = String(text).trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  if (y < 1990 || dt > new Date()) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// Tin nhắn gửi học sinh và phụ huynh (qua Zalo).
function studentInfoText(name, code, password, link) {
  const portal = new URL('../phu-huynh/', location.href).href;
  const lines = [`Trí Đức Math — Thông tin tài khoản của em ${name}`, `Trang đăng nhập: ${portal}`];
  if (password) {
    lines.push(`• Học sinh: đăng nhập bằng mã học sinh ${code}, mật khẩu ban đầu ${password}. Lần đầu đăng nhập, em đặt mật khẩu mới gồm 6 chữ số.`);
  } else {
    lines.push(`• Mã học sinh: ${code}`);
  }
  lines.push(`• Phụ huynh: bấm "Đăng ký tài khoản phụ huynh", đăng ký bằng số điện thoại hoặc email và nhập mã liên kết ${formatLinkCode(link)}. ` +
    'Nếu đã có tài khoản thì đăng nhập rồi nhập mã ở ô "Liên kết với học sinh". Bố và mẹ dùng chung mã này.');
  return lines.join('\n');
}

const copyButton = (text) => copyBox(text);

// Sau khi tạo / cấp lại tài khoản học sinh: hiện mã học sinh, mật khẩu và mã liên kết.
async function showStudentInfo(s, password) {
  const { data, error } = await sb.rpc('student_link_code', { p_student: s.id });
  const link = error ? null : data.code;
  openDialog(`Tài khoản học sinh — ${s.full_name}`, el('div', { class: 'form-grid' },
    el('p', { class: 'muted', text: 'Gửi thông tin này cho học sinh và phụ huynh. Mật khẩu chỉ hiện một lần — hãy sao chép ngay.' }),
    el('div', { class: 'cred' },
      el('div', {}, 'Mã học sinh: ', el('code', { text: s.code })),
      el('div', {}, 'Mật khẩu ban đầu: ', el('code', { text: password })),
      link ? el('div', {}, 'Mã liên kết (cho phụ huynh): ', el('code', { text: formatLinkCode(link) }))
        : el('div', { class: 'error-text small', text: 'Chưa lấy được mã liên kết — bấm "Mã liên kết" ở danh sách để xem.' })),
    link ? copyButton(studentInfoText(s.full_name, s.code, password, link))
      : copyButton(`Trí Đức Math — Tài khoản học sinh ${s.full_name}\nMã học sinh: ${s.code}\nMật khẩu ban đầu: ${password}`)));
}

// Xem mã liên kết của một học sinh (để gửi phụ huynh), hoặc đổi mã mới.
async function showLinkCode(s, renew = false) {
  const { data, error } = await sb.rpc('student_link_code', { p_student: s.id, p_renew: renew });
  if (error) { toast(errMsg(error), 'error'); return; }
  const dlg = openDialog(`Mã liên kết — ${s.full_name}`, el('div', { class: 'form-grid' },
    el('p', { class: 'muted', text: 'Phụ huynh nhập mã này khi đăng ký, hoặc ở ô "Liên kết với học sinh" sau khi đăng nhập. Bố và mẹ dùng chung một mã; mã không hết hạn.' }),
    el('div', { class: 'cred' },
      el('div', {}, 'Mã học sinh: ', el('code', { text: s.code })),
      el('div', {}, 'Mã liên kết: ', el('code', { text: formatLinkCode(data.code) }))),
    copyButton(studentInfoText(s.full_name, s.code, null, data.code)),
    el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: 'Đổi mã mới', onclick: async () => {
      if (!await askConfirm('Đổi mã liên kết mới? Mã cũ sẽ không dùng được nữa. Phụ huynh đã liên kết vẫn giữ nguyên.')) return;
      dlg.close();
      showLinkCode(s, true);
    } })));
  if (renew) toast('Đã đổi mã liên kết mới.');
}

async function unlinkParent(s, p) {
  if (!await askConfirm(`Gỡ liên kết phụ huynh ${p.full_name || displayLogin(p.login)} khỏi em ${s.full_name}? Phụ huynh sẽ không xem được kết quả của em nữa.`)) return;
  const { error } = await sb.rpc('unlink_parent', { p_student: s.id, p_parent: p.parent_id });
  if (error) { toast(errMsg(error), 'error'); return; }
  toast('Đã gỡ liên kết.');
  renderShell();
}

async function deleteParentAccount(p) {
  const who = `${p.full_name || '(chưa có tên)'} · ${displayLogin(p.login)}`;
  if (!await askConfirm(`Xóa tài khoản phụ huynh ${who}? Phụ huynh sẽ không đăng nhập được nữa và mất liên kết với tất cả các con. Không thể khôi phục.`)) return;
  try {
    await callAccounts({ action: 'delete_linked_parent', parent_id: p.parent_id });
    toast('Đã xóa tài khoản phụ huynh.');
    renderShell();
  } catch (err) { toast(errMsg(err), 'error'); }
}

async function resetLinkedParent(s, p) {
  if (!await askConfirm(`Cấp lại mật khẩu cho phụ huynh ${p.full_name || displayLogin(p.login)}?`)) return;
  const password = randomPassword();
  try {
    const out = await callAccounts({ action: 'reset_linked_parent', student_id: s.id, parent_id: p.parent_id, password });
    showCredentials(`Phụ huynh — ${p.full_name || ''}`, displayLogin(out.login || p.login), password, 'Tên đăng nhập');
  } catch (err) { toast(errMsg(err), 'error'); }
}

async function callAccounts(payload) {
  const { data: { session } } = await sb.auth.getSession();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/manage-accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(payload),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || `Lỗi máy chủ (${res.status})`);
  return out;
}

async function parentAccount(s, action) {
  const msg = action === 'create_parent'
    ? `Tạo tài khoản học sinh cho em ${s.full_name}?`
    : `Cấp lại mật khẩu cho em ${s.full_name}? Em sẽ nhận một mật khẩu tạm mới (6 chữ số ngẫu nhiên) và phải đổi lại khi đăng nhập.`;
  if (!await askConfirm(msg)) return;
  try {
    const out = await callAccounts({ action, student_id: s.id });
    await showStudentInfo(s, out.password);
    renderShell();
  } catch (err) { toast(errMsg(err), 'error'); }
}

function showCredentials(title, login, password, loginLabel) {
  const portal = new URL('../phu-huynh/', location.href).href;
  const text = loginLabel === 'Mã học sinh'
    ? `Trí Đức Math — Tài khoản học sinh\n${portal}\nMã học sinh: ${login}\nMật khẩu ban đầu: ${password}\n(Lần đầu đăng nhập, em đặt mật khẩu mới gồm 6 chữ số.)`
    : loginLabel === 'Tên đăng nhập'
      ? `Trí Đức Math — Tài khoản phụ huynh\n${portal}\nTên đăng nhập: ${login}\nMật khẩu mới: ${password}\n(Vui lòng đổi mật khẩu sau khi đăng nhập.)`
      : `Trí Đức Math — Trang giáo viên\n${new URL('./', location.href).href}\nEmail: ${login}\nMật khẩu: ${password}`;
  openDialog(title, el('div', { class: 'form-grid' },
    el('p', { class: 'muted', text: 'Gửi thông tin này cho người dùng. Mật khẩu chỉ hiện một lần — hãy sao chép ngay.' }),
    el('div', { class: 'cred' },
      el('div', {}, `${loginLabel}: `, el('code', { text: login })),
      el('div', {}, 'Mật khẩu: ', el('code', { text: password }))),
    copyBox(text)));
}

function editStudent(s) {
  const form = el('form', { class: 'form-grid' },
    el('label', {}, 'Họ tên', el('input', { name: 'name', required: true, value: s.full_name })),
    el('label', {}, 'Ngày sinh (DD/MM/YYYY)', birthInput('birth', s.birth_date)),
    el('label', {}, 'Lớp', el('select', { name: 'cls' }, state.classes.map((c) =>
      el('option', { value: String(c.id), selected: c.id === s.class_id, text: c.name })))),
    el('p', { class: 'muted small', text: `Mã học sinh ${s.code} là tên đăng nhập của học sinh nên không đổi được.` }),
    el('button', { class: 'btn btn-gold', type: 'submit', text: 'Lưu' }));
  const dlg = openDialog(`Sửa học sinh ${s.code}`, form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const birthText = form.birth.value.trim();
    const birth_date = birthText ? parseBirth(birthText) : null;
    if (birthText && !birth_date) { toast('Ngày sinh chưa đúng. Nhập theo dạng DD/MM/YYYY, ví dụ 09/12/2013.', 'error'); return; }
    const { error } = await sb.from('students')
      .update({ full_name: form.name.value.trim(), birth_date, class_id: Number(form.cls.value) }).eq('id', s.id);
    if (error) { toast(errMsg(error), 'error'); return; }
    dlg.close(); toast('Đã lưu.'); renderShell();
  });
}

async function deleteStudent(s) {
  if (!await askConfirm(`Xóa học sinh ${s.full_name} (${s.code}) cùng toàn bộ kết quả và tài khoản học sinh? Phụ huynh liên kết sẽ không xem được em này nữa. Không thể khôi phục.`)) return;
  if (s.parent_id) {
    try { await callAccounts({ action: 'delete_parent', student_id: s.id }); }
    catch (err) { toast(`Không xóa được tài khoản học sinh: ${errMsg(err)}`, 'error'); return; }
  }
  const { data: rf } = await sb.from('result_files').select('path, results!inner(student_id)').eq('results.student_id', s.id);
  if (rf?.length) await sb.storage.from('tdm').remove(rf.map((x) => x.path));
  const { error } = await sb.from('students').delete().eq('id', s.id);
  if (error) { toast(errMsg(error), 'error'); return; }
  toast('Đã xóa học sinh.');
  renderShell();
}

// =====================================================================
// Quản trị: lớp & giáo viên
// =====================================================================
async function renderAdmin(view) {
  const classForm = el('form', { class: 'row' },
    el('label', { class: 'field' }, 'Tên lớp', el('input', { name: 'name', required: true, placeholder: 'Ví dụ: Toán 9A' })),
    el('label', { class: 'field' }, 'Khối', el('select', { name: 'grade', required: true },
      el('option', { value: '', text: 'Chọn khối', disabled: true, selected: true }),
      ...[6, 7, 8, 9, 10, 11, 12].map((g) => el('option', { value: String(g), text: `Khối ${g}` })))),
    el('button', { class: 'btn btn-gold', type: 'submit', text: 'Tạo lớp', disabled: true }));
  // Chỉ bấm "Tạo lớp" được khi đã nhập tên lớp và chọn khối.
  const syncClassBtn = () => {
    classForm.querySelector('button').disabled = !classForm.name.value.trim() || !classForm.grade.value;
  };
  classForm.addEventListener('input', syncClassBtn);
  classForm.addEventListener('change', syncClassBtn);
  classForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!classForm.name.value.trim()) { toast('Vui lòng nhập tên lớp.', 'error'); return; }
    if (!classForm.grade.value) { toast('Vui lòng chọn khối.', 'error'); return; }
    const { error } = await sb.from('classes').insert({ name: classForm.name.value.trim(), grade: Number(classForm.grade.value) });
    if (error) { toast(errMsg(error), 'error'); return; }
    toast('Đã tạo lớp.'); await loadClasses(); renderShell();
  });

  const teacherForm = el('form', { class: 'row' },
    el('label', { class: 'field' }, 'Họ tên giáo viên', el('input', { name: 'name', required: true })),
    el('label', { class: 'field' }, 'Email đăng nhập', el('input', { name: 'email', type: 'email', required: true })),
    el('button', { class: 'btn btn-gold', type: 'submit', text: 'Tạo tài khoản' }));
  teacherForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = randomPassword();
    const email = teacherForm.email.value.trim().toLowerCase();
    try {
      await callAccounts({ action: 'create_teacher', email, full_name: teacherForm.name.value.trim(), password });
      showCredentials(`Tài khoản giáo viên — ${teacherForm.name.value.trim()}`, email, password, 'Email');
      renderShell();
    } catch (err) { toast(errMsg(err), 'error'); }
  });

  const classList = el('div', { class: 'list' }, state.classes.map((c) => el('div', { class: 'item' },
    el('div', { class: 'meta' }, el('b', { text: c.name }), el('span', { class: 'muted small', text: `Khối ${c.grade}${c.active ? '' : ' · đã ẩn'}` })),
    el('div', { class: 'acts' },
      // Lớp đã ẩn từ trước vẫn hiện lại được; lớp mới không còn nút ẩn.
      ...(c.active ? [] : [el('button', { class: 'btn btn-outline btn-sm', text: 'Hiện lại', onclick: async () => {
        const { error } = await sb.from('classes').update({ active: true }).eq('id', c.id);
        if (error) { toast(errMsg(error), 'error'); return; }
        await loadClasses(); renderShell();
      } })]),
      el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: () => deleteClass(c) })))));

  const teacherList = el('div', { class: 'list' }, el('p', { class: 'muted', text: 'Đang tải…' }));

  view.append(
    el('div', { class: 'panel' }, el('h3', { text: 'Lớp học' }), classForm, el('div', { class: 'section-gap' }, classList)),
    el('div', { class: 'panel section-gap' }, el('h3', { text: 'Giáo viên' }), teacherForm, el('div', { class: 'section-gap' }, teacherList)));

  const [{ data: teachers }, { data: links }] = await Promise.all([
    sb.from('profiles').select('id, full_name, email, role').eq('role', 'teacher').order('full_name'),
    sb.from('teacher_classes').select('teacher_id, class_id'),
  ]);
  if (!teachers?.length) { teacherList.replaceChildren(el('p', { class: 'muted', text: 'Chưa có giáo viên nào.' })); return; }
  teacherList.replaceChildren(...teachers.map((t) => {
    const mine = new Set((links || []).filter((l) => l.teacher_id === t.id).map((l) => l.class_id));
    const checks = el('div', { class: 'checks' }, state.classes.map((c) => el('label', {},
      el('input', { type: 'checkbox', checked: mine.has(c.id), onchange: async (e) => {
        const on = e.target.checked;
        const q = on
          ? sb.from('teacher_classes').insert({ teacher_id: t.id, class_id: c.id })
          : sb.from('teacher_classes').delete().eq('teacher_id', t.id).eq('class_id', c.id);
        const { error } = await q;
        if (error) { e.target.checked = !on; toast(errMsg(error), 'error'); return; }
        toast(on ? `Đã giao lớp ${c.name}.` : `Đã bỏ lớp ${c.name}.`);
      } }), c.name)));
    return el('div', { class: 'item' },
      el('div', { class: 'meta', style: 'flex:1 1 100%' },
        el('b', { text: t.full_name || '(chưa có tên)' }),
        el('span', { class: 'muted small', text: t.email || '' }),
        el('span', { class: 'muted small', text: 'Lớp phụ trách:' }), checks),
      el('div', { class: 'acts' },
        el('button', { class: 'btn btn-outline btn-sm', text: 'Cấp lại mật khẩu', onclick: async () => {
          if (!await askConfirm(`Cấp lại mật khẩu cho ${t.full_name}?`)) return;
          const password = randomPassword();
          try {
            await callAccounts({ action: 'reset_teacher', teacher_id: t.id, password });
            showCredentials(`Mật khẩu mới — ${t.full_name}`, t.email || t.full_name, password, 'Email');
          } catch (err) { toast(errMsg(err), 'error'); }
        } }),
        el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa giáo viên', onclick: async () => {
          if (!await askConfirm(`Xóa tài khoản giáo viên ${t.full_name}? Giáo viên này sẽ không đăng nhập được nữa. Điểm và nhận xét đã nhập vẫn được giữ nguyên.`)) return;
          try {
            await callAccounts({ action: 'delete_teacher', teacher_id: t.id });
            toast(`Đã xóa tài khoản ${t.full_name}.`);
            renderShell();
          } catch (err) { toast(errMsg(err), 'error'); }
        } })));
  }));
}

// =====================================================================
// Đăng ký học thử (từ form Liên hệ trên trang chủ) — chỉ quản trị
// =====================================================================
const TRIAL_STATUS = [
  ['moi', 'Mới'], ['da_goi', 'Đã gọi'], ['da_hoc_thu', 'Đã học thử'],
  ['nhap_hoc', 'Đã nhập học'], ['khong_lien_he_duoc', 'Không liên hệ được'],
];
const TRIAL_OPEN = ['moi', 'da_goi'];

// Số đăng ký học thử "Mới" (hiện trên tên thẻ) — chỉ quản trị.
async function refreshTrialCount() {
  if (!isAdmin()) { state.newTrials = 0; return; }
  const { data, count, error } = await sb.from('trial_signups').select('id', { count: 'exact' }).eq('status', 'moi').limit(200);
  if (error) return;
  state.newTrials = count || 0;
  state.trialIds = new Set((data || []).map((r) => r.id));
}

async function renderTrials(view) {
  const list = el('div', { class: 'list' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  const showDone = el('input', { type: 'checkbox', checked: !!state.trialsShowDone,
    onchange: (e) => { state.trialsShowDone = e.target.checked; renderShell(); } });
  view.append(el('div', { class: 'panel' },
    el('h3', { text: 'Đăng ký học thử' }),
    el('p', { class: 'muted small', text: 'Phụ huynh gửi từ mục Liên hệ trên trang chủ. Gọi lại rồi cập nhật trạng thái và ghi chú để không bỏ sót.' }),
    el('label', { class: 'muted small' }, showDone, ' Hiện cả các đăng ký đã xong (đã học thử, đã nhập học, không liên hệ được)'),
    el('div', { class: 'section-gap' }, list)));

  let q = sb.from('trial_signups').select('id, created_at, student_name, grade, parent_phone, note, status, admin_note, contacted_at')
    .order('created_at', { ascending: false }).limit(200);
  if (!state.trialsShowDone) q = q.in('status', TRIAL_OPEN);
  const { data, error } = await q;
  if (error) { list.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  if (!data.length) {
    list.replaceChildren(el('p', { class: 'muted', text: state.trialsShowDone ? 'Chưa có đăng ký nào.' : 'Không có đăng ký nào đang chờ xử lý.' }));
    return;
  }
  const phoneText = (p) => p.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
  const statusName = Object.fromEntries(TRIAL_STATUS);
  list.replaceChildren(...data.map((r) => {
    const sel = el('select', { 'aria-label': `Trạng thái đăng ký của ${r.student_name}` },
      TRIAL_STATUS.map(([k, label]) => el('option', { value: k, selected: r.status === k, text: label })));
    const note = el('input', { value: r.admin_note || '', maxlength: '500', placeholder: 'Ví dụ: hẹn thứ 7, 8h' });
    const save = async () => {
      const st = sel.value;
      const { error: e } = await sb.from('trial_signups').update({
        status: st, admin_note: note.value.trim() || null,
        contacted: st !== 'moi',
        contacted_at: st === 'moi' ? null : (r.contacted_at || new Date().toISOString()),
        contacted_by: st === 'moi' ? null : state.user.id,
      }).eq('id', r.id);
      if (e) { toast(errMsg(e), 'error'); return; }
      toast('Đã lưu.');
      await refreshTrialCount();
      renderShell();
    };
    sel.addEventListener('change', save);
    note.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    return el('div', { class: `item trial-item${r.status === 'moi' ? ' is-new' : ''}` },
      el('div', { class: 'meta' },
        el('b', { text: `${r.student_name} · Lớp ${r.grade}` }),
        el('span', {}, 'Phụ huynh: ', el('a', { href: `tel:${r.parent_phone}`, text: phoneText(r.parent_phone) }),
          ' · ', el('a', { href: `https://zalo.me/${r.parent_phone}`, target: '_blank', rel: 'noopener', text: 'Zalo' })),
        r.note ? el('span', { class: 'small', text: `Ghi chú của phụ huynh: ${r.note}` }) : null,
        el('span', { class: 'muted small' }, `Gửi lúc ${fmtDateTime(r.created_at)} · `,
          el('span', { class: `badge${r.status === 'moi' ? ' warn' : ''}`, text: statusName[r.status] || r.status }))),
      el('div', { class: 'trial-edit' },
        el('label', { class: 'field' }, 'Trạng thái', sel),
        el('label', { class: 'field' }, 'Ghi chú của thầy', note),
        el('div', { class: 'acts' },
          el('button', { class: 'btn btn-gold btn-sm', text: 'Lưu', onclick: save }),
          el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: async () => {
            if (!await askConfirm(`Xóa đăng ký của em ${r.student_name}? Không khôi phục được.`)) return;
            const { error: e } = await sb.from('trial_signups').delete().eq('id', r.id);
            if (e) { toast(errMsg(e), 'error'); return; }
            toast('Đã xóa đăng ký.'); await refreshTrialCount(); renderShell();
          } }))));
  }));
}
