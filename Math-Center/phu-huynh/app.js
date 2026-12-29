import {
  sb, logout, configured, $, el, loginToEmail, phoneToEmail, weekLabel, fmtNum, fmtDateTime, mondayOf, toISODate,
  toast, errMsg, openDialog, showFiles, notConfiguredNotice, uploadTo,
  passwordField, rememberCheckbox, setRemember, rememberedLogin, saveLogin, askConfirm,
} from '../portal/common.js?v=20261219j';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../portal/config.js';
import { renderQuizList, renderTeacherQuizzes, setReadOnly, assignedPracticeIds, duplicateQuizIds } from './quiz.js?v=20261228a';
import { loadGradeVideos, newVideosNotice, renderVideoTab, publicPromoNotice, publicVideoSection } from '../portal/videos.js?v=20261228a';
import { weekTitle, studentSheetsHtml, printHtml, previewFrame } from '../portal/weekly-report.js?v=20261217a';
import { renderStudentQA, studentUnread } from '../portal/qa.js?v=20261219a';

const app = $('#app');
// Mở sẵn "Bài giáo viên giao"; link .../phu-huynh/#video (từ trang Video bài giảng) mở thẳng tab video.
let currentTab = location.hash === '#video' ? 'video' : 'weekly';
const videoCache = new Map(); // khối lớp → { videos, seen, fresh } (tải 1 lần mỗi lần mở trang)
let videoNewsHidden = false;
let reportWeek = null; // tuần đang xem ở "Phiếu điểm tuần" (mặc định: tuần gửi gần nhất)
const top = $('#top-actions');

if (!configured) {
  notConfiguredNotice(app);
} else {
  sb.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') renderLogin();
  });
  start();
}

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (session) renderDashboard(session.user);
  else renderLogin();
}

// ---------- Đăng nhập ----------
function renderLogin() {
  top.replaceChildren();
  const tag = document.querySelector('.portal-tag');
  if (tag) tag.textContent = 'Học sinh & PH';
  const msg = el('p', { class: 'error-text small', role: 'alert' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Đăng nhập' });
  const lastCode = rememberedLogin('parent');
  const form = el('form', { class: 'form-grid', novalidate: true },
    el('label', {}, 'Mã học sinh, hoặc số điện thoại / email của phụ huynh',
      el('input', { name: 'code', required: true, autocomplete: 'username',
        placeholder: 'Ví dụ: TDM000123 hoặc 0912345678', value: lastCode })),
    passwordField('Mật khẩu', { name: 'password', required: true, autocomplete: 'current-password' }),
    rememberCheckbox(),
    btn, msg);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const login = form.code.value.trim();
    const password = form.password.value;
    if (!login || !password) { msg.textContent = 'Vui lòng nhập tên đăng nhập và mật khẩu.'; return; }
    btn.disabled = true; btn.textContent = 'Đang đăng nhập…'; msg.textContent = '';
    const remember = form.remember.checked;
    setRemember(remember);
    saveLogin('parent', login, remember);
    const { data, error } = await sb.auth.signInWithPassword({ email: loginToEmail(login), password });
    btn.disabled = false; btn.textContent = 'Đăng nhập';
    if (error) { msg.textContent = 'Tên đăng nhập hoặc mật khẩu không đúng.'; return; }
    renderDashboard(data.user);
  });

  app.replaceChildren(el('div', { class: 'panel narrow-panel' },
    el('h1', { text: 'Học sinh & Phụ huynh' }),
    el('p', { class: 'muted', text: 'Học sinh đăng nhập bằng mã học sinh để làm bài trực tuyến. Phụ huynh đăng nhập bằng số điện thoại hoặc email đã đăng ký để theo dõi kết quả của các con.' }),
    form,
    el('p', { class: 'muted small' }, 'Phụ huynh chưa có tài khoản? ',
      el('a', { href: '#dang-ky', text: 'Đăng ký tài khoản phụ huynh', onclick: (e) => { e.preventDefault(); renderSignup(); } })),
    el('p', { class: 'muted small' },
      el('a', { href: '#quen-mat-khau', text: 'Quên mật khẩu?', onclick: (e) => { e.preventDefault(); forgotPassword(); } }))),
    // Kho video miễn phí: phụ huynh / học sinh xem được ngay, chưa cần đăng nhập.
    el('div', { class: 'public-after-link' }, publicVideoSection(null)));
  (lastCode ? form.password : form.code).focus();
}

// Quên mật khẩu: không tự đặt lại (ai biết mã cũng làm được) — nhờ phụ huynh hoặc giáo viên.
function forgotPassword() {
  openDialog('Quên mật khẩu', el('div', { class: 'form-grid' },
    el('h3', { text: 'Học sinh' }),
    el('p', {}, 'Em nhờ bố hoặc mẹ đăng nhập tài khoản phụ huynh và bấm ', el('b', { text: '"Đặt lại mật khẩu cho con"' }),
      ', hoặc nhờ giáo viên Trí Đức Math cấp lại. Em sẽ nhận một mật khẩu tạm gồm 6 chữ số; em đăng nhập bằng mật khẩu đó rồi đặt mật khẩu mới.'),
    el('p', { class: 'muted small', text: 'Vì sao không tự đặt lại được? Nếu ai biết mã học sinh cũng tự đặt lại được thì người khác có thể vào tài khoản của em.' }),
    el('h3', { text: 'Phụ huynh' }),
    el('p', {}, 'Vui lòng gọi hoặc nhắn Zalo cho Trí Đức Math để được cấp lại mật khẩu: ',
      el('a', { href: 'https://zalo.me/0904440886', target: '_blank', rel: 'noopener', text: '0904 440 886' }), ' – ',
      el('a', { href: 'https://zalo.me/0347176606', target: '_blank', rel: 'noopener', text: '0347 176 606' }), '.')));
}

// ---------- Phụ huynh tự đăng ký ----------
function renderSignup() {
  top.replaceChildren();
  const msg = el('p', { class: 'error-text small', role: 'alert' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Đăng ký' });
  const form = el('form', { class: 'form-grid', novalidate: true },
    el('label', {}, 'Họ tên phụ huynh', el('input', { name: 'full_name', required: true, autocomplete: 'name' })),
    el('label', {}, 'Số điện thoại hoặc email (dùng để đăng nhập)',
      el('input', { name: 'login', required: true, autocomplete: 'username', placeholder: 'Ví dụ: 0912345678' })),
    passwordField('Mật khẩu (ít nhất 8 ký tự)', { name: 'p1', minlength: '8', required: true, autocomplete: 'new-password' }),
    passwordField('Nhập lại mật khẩu', { name: 'p2', minlength: '8', required: true, autocomplete: 'new-password' }),
    el('div', { class: 'notice' }, el('span', { text: 'Để chắc chắn quý phụ huynh đúng là phụ huynh của em, vui lòng nhập mã liên kết do giáo viên Trí Đức Math gửi.' })),
    el('label', {}, 'Mã liên kết', el('input', { name: 'link_code', required: true, autocapitalize: 'characters', autocomplete: 'off', placeholder: 'Ví dụ: ABCD-EFGH' })),
    btn, msg);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const login = form.login.value.trim();
    if (!form.full_name.value.trim()) { msg.textContent = 'Vui lòng nhập họ tên phụ huynh.'; return; }
    if (!login.includes('@') && !phoneToEmail(login)) { msg.textContent = 'Số điện thoại cần 10 số (ví dụ 0912345678), hoặc nhập email.'; return; }
    if (form.p1.value.length < 8) { msg.textContent = 'Mật khẩu cần ít nhất 8 ký tự.'; return; }
    if (form.p1.value !== form.p2.value) { msg.textContent = 'Hai mật khẩu không khớp.'; return; }
    if (!form.link_code.value.trim()) { msg.textContent = 'Vui lòng nhập mã liên kết.'; return; }
    btn.disabled = true; btn.textContent = 'Đang đăng ký…';
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/parent-signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({
          full_name: form.full_name.value.trim(), login, password: form.p1.value,
          link_code: form.link_code.value,
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || `Lỗi máy chủ (${res.status})`);
      setRemember(true);
      saveLogin('parent', login, true);
      const { data, error } = await sb.auth.signInWithPassword({ email: out.email, password: form.p1.value });
      if (error) throw error;
      toast(`Đăng ký thành công! Đã liên kết với em ${out.student}.`);
      renderDashboard(data.user);
    } catch (err) {
      msg.textContent = errMsg(err);
      btn.disabled = false; btn.textContent = 'Đăng ký';
    }
  });

  app.replaceChildren(el('div', { class: 'panel narrow-panel' },
    el('h1', { text: 'Đăng ký tài khoản phụ huynh' }),
    el('p', { class: 'muted', text: 'Một tài khoản theo dõi được kết quả của các con học tại Trí Đức Math. Sau khi đăng ký, nhập mã liên kết của em khác ở ô "Liên kết với học sinh".' }),
    form,
    el('p', { class: 'muted small' }, 'Đã có tài khoản? ',
      el('a', { href: '#', text: 'Đăng nhập', onclick: (e) => { e.preventDefault(); renderLogin(); } }))));
  form.full_name.focus();
}

// ---------- Trang kết quả ----------
// Tài khoản học sinh: students.parent_id = chính tài khoản đó (làm bài được).
// Tài khoản phụ huynh: thấy các con đã liên kết (chỉ xem).
let parentMode = false;
async function renderDashboard(user) {
  top.replaceChildren();
  app.replaceChildren(el('p', { class: 'muted', text: 'Đang tải kết quả…' }));

  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).single();
  if (profile && profile.role !== 'parent') {
    app.replaceChildren(el('div', { class: 'panel narrow-panel' },
      el('h2', { text: 'Đây là tài khoản giáo viên' }),
      el('p', {}, 'Vui lòng dùng ', el('a', { href: '../giao-vien/', text: 'trang giáo viên' }), ', hoặc đăng xuất để vào bằng tài khoản học sinh / phụ huynh.'),
      el('button', { class: 'btn btn-outline', onclick: logout, text: 'Đăng xuất' })));
    return;
  }

  const { data: students, error } = await sb
    .from('students').select('id, code, full_name, parent_id, password_changed, class_id, classes(name, grade)').order('full_name');
  if (error) { app.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const own = students.find((x) => x.parent_id === user.id);
  parentMode = !own;
  setReadOnly(parentMode);
  const tag = document.querySelector('.portal-tag');
  if (tag) tag.textContent = parentMode ? 'Phụ huynh' : 'Học sinh';
  // Học sinh còn dùng mật khẩu ban đầu / mật khẩu tạm do người khác cấp → bắt đổi trước khi dùng.
  if (own && !own.password_changed) {
    top.replaceChildren(el('button', { class: 'btn btn-outline btn-sm', onclick: logout, text: 'Đăng xuất' }));
    const form = studentPasswordForm(() => { toast('Đã đổi mật khẩu. Chào mừng em!'); renderDashboard(user); });
    app.replaceChildren(el('div', { class: 'panel narrow-panel' },
      el('h1', { text: `Chào em ${own.full_name}!` }),
      el('p', { class: 'muted', text: 'Đây là lần đầu em đăng nhập. Em hãy đặt mật khẩu mới gồm đúng 6 chữ số và ghi nhớ nó. Mã học sinh của em không đổi.' }),
      form));
    form.querySelector('input').focus();
    return;
  }
  top.replaceChildren(
    ...(parentMode && students.length ? [el('button', { class: 'btn btn-gold btn-sm', onclick: addChild, text: '+ Liên kết với học sinh' })] : []),
    el('button', { class: 'btn btn-outline btn-sm', onclick: changePassword, text: 'Đổi mật khẩu' }),
    el('button', { class: 'btn btn-outline btn-sm', onclick: logout, text: 'Đăng xuất' }));
  if (!students.length) {
    const form = linkForm();
    app.replaceChildren(el('div', { class: 'panel narrow-panel' },
      el('h2', { text: 'Liên kết với học sinh' }),
      el('p', { class: 'muted', text: 'Nhập mã liên kết do giáo viên Trí Đức Math gửi để xem kết quả học tập của con. Chỉ cần liên kết một lần; những lần sau thông tin của con tự hiện.' }),
      form), el('div', { class: 'public-after-link' }, publicVideoSection(null)));
    form.querySelector('input').focus();
    return;
  }
  showStudent(students, own || students[0]);
}

// Ô "Liên kết với học sinh": mỗi lần nhập 1 mã liên kết = liên kết với 1 học sinh.
function linkForm(onDone) {
  const msg = el('p', { class: 'small error-text', role: 'alert' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Liên kết' });
  const form = el('form', { class: 'form-grid' },
    el('label', {}, 'Mã liên kết', el('input', { name: 'link_code', required: true, autocapitalize: 'characters', autocomplete: 'off', placeholder: 'Ví dụ: ABCD-EFGH' })),
    btn, msg);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.link_code.value.trim()) { msg.textContent = 'Vui lòng nhập mã liên kết.'; return; }
    btn.disabled = true; msg.textContent = '';
    const { data, error } = await sb.rpc('link_child_by_code', { p_link_code: form.link_code.value });
    btn.disabled = false;
    if (error) { msg.textContent = errMsg(error); return; }
    if (!data?.ok) { msg.textContent = data?.error || 'Không liên kết được.'; return; }
    onDone?.();
    toast(`Đã liên kết với em ${data.full_name}.`);
    const { data: { user } } = await sb.auth.getUser();
    renderDashboard(user);
  });
  return form;
}

// Phụ huynh đã có con: liên kết thêm (mở hộp thoại).
function addChild() {
  let dlg;
  const form = linkForm(() => dlg.close());
  dlg = openDialog('Liên kết với học sinh', el('div', { class: 'form-grid' },
    el('p', { class: 'muted small', text: 'Nhập mã liên kết của em do giáo viên Trí Đức Math gửi. Mỗi mã liên kết với một học sinh.' }),
    form));
  form.querySelector('input').focus();
}


async function showStudent(students, s, tab = currentTab) {
  currentTab = tab;
  const head = el('div', { class: 'student-head' },
    el('div', {},
      el('p', { class: 'eyebrow dark', text: parentMode ? 'Con của bạn' : 'Học sinh' }),
      el('h1', { text: s.full_name }),
      el('p', { class: 'muted', text: `Mã HS: ${s.code}${s.classes ? ' · ' + s.classes.name : ''}` })));

  const switcher = students.length > 1
    ? el('div', { class: 'child-switch' }, students.map((x) =>
        el('button', { class: `btn btn-sm ${x.id === s.id ? 'btn-navy' : 'btn-outline'}`, text: x.full_name,
          onclick: () => showStudent(students, x) })))
    : null;

  const videoTab = el('button', { class: 'tab', role: 'tab', 'aria-selected': String(tab === 'video'), text: 'Video bài giảng',
    onclick: () => showStudent(students, s, 'video') });
  // Hỏi đáp: nhãn "n mới" = số câu thầy cô đã trả lời mà em chưa xem.
  const qaLabel = parentMode ? 'Hỏi đáp' : 'Hỏi bài thầy cô';
  const qaTab = el('button', { class: 'tab', role: 'tab', 'aria-selected': String(tab === 'qa'), text: qaLabel,
    onclick: () => showStudent(students, s, 'qa') });
  const showQaBadge = async () => {
    const n = parentMode ? 0 : await studentUnread(s.id).catch(() => 0);
    qaTab.replaceChildren(qaLabel, n ? el('span', { class: 'tab-new', text: `${n} mới` }) : '');
  };
  showQaBadge();
  const tabs = el('div', { class: 'tabs', role: 'tablist' },
    [['weekly', 'Bài giáo viên giao'], ['summary', 'Kết quả hằng tuần'], ['report', 'Phiếu điểm tuần'], ['quiz', parentMode ? 'Bài trực tuyến đã làm' : 'Luyện đề & bài trực tuyến']].map(([id, label]) =>
      el('button', { class: 'tab', role: 'tab', 'aria-selected': String(tab === id), text: label,
        onclick: () => showStudent(students, s, id) })), videoTab, qaTab);

  if (parentMode) {
    head.append(el('div', { class: 'acts' },
      el('button', { class: 'btn btn-outline btn-sm', text: 'Đặt lại mật khẩu cho con', onclick: () => resetChildPassword(s) })));
  }
  const listBox = el('div', {}, el('p', { class: 'muted', text: 'Đang tải…' }));
  const linksBox = parentMode ? el('div', { class: 'linked-accounts' }) : null;
  const newsBox = el('div');
  app.replaceChildren(...[switcher, head, linksBox, newsBox, tabs, listBox].filter(Boolean));
  if (linksBox) renderLinkedAccounts(linksBox, s);

  // Video bài giảng của khối lớp em: báo ngay video mới (chuyên đề gì) + số video mới trên tab.
  const grade = s.classes?.grade ?? null;
  const videosReady = (async () => {
    if (!grade) return null;
    if (!videoCache.has(grade)) {
      try { videoCache.set(grade, await loadGradeVideos(grade)); }
      catch (err) { console.warn('Không tải được video:', errMsg(err)); return null; }
    }
    return videoCache.get(grade);
  })();
  const showVideoBadge = (data) => {
    const n = data?.fresh.length || 0;
    videoTab.replaceChildren('Video bài giảng', n ? el('span', { class: 'tab-new', text: `${n} mới` }) : '');
  };
  videosReady.then((data) => {
    showVideoBadge(data);
    if (data && tab !== 'video' && !videoNewsHidden) {
      const note = newVideosNotice(grade, data.fresh, () => showStudent(students, s, 'video'));
      if (note) {
        note.querySelector('.icon-btn')?.addEventListener('click', () => { videoNewsHidden = true; });
        newsBox.replaceChildren(note);
      }
    }
    // Không có video mới riêng của khối → giới thiệu video mới trên kênh (kho video miễn phí).
    if (tab !== 'video' && !videoNewsHidden && !newsBox.firstChild) {
      const promo = publicPromoNotice(grade, () => showStudent(students, s, 'video'));
      if (promo) {
        promo.querySelector('.icon-btn')?.addEventListener('click', () => { videoNewsHidden = true; });
        newsBox.replaceChildren(promo);
      }
    }
  });
  if (tab === 'video') {
    const data = await videosReady;
    if (grade && !data) { listBox.replaceChildren(el('p', { class: 'error-text', text: 'Chưa tải được video. Em thử tải lại trang nhé.' })); return; }
    renderVideoTab(listBox, grade, data || { videos: [], seen: new Set(), fresh: [] }, () => showVideoBadge(data));
    return;
  }
  if (tab === 'qa') { renderStudentQA(listBox, s, { readOnly: parentMode, onChange: showQaBadge }); return; }
  if (tab === 'quiz') { renderQuizList(listBox, s); return; }
  if (tab === 'summary') { renderWeeklySummary(listBox, s); return; }
  if (tab === 'report') { renderWeekReport(listBox, s); return; }

  // Bài trực tuyến thầy cô giao (bài về nhà theo bài học, bài trắc nghiệm của lớp) — hiện trên cùng.
  const hwBox = el('div', { class: 'section-gap' });
  const hwReady = renderTeacherQuizzes(hwBox, listBox, s, () => showStudent(students, s, 'weekly'));

  // Bài kiểm tra của lớp (hiện ngay khi giáo viên giao, kể cả chưa chấm) + bài cũ đã có kết quả.
  const [res, cls] = await Promise.all([
    sb.from('results')
      .select('id, score, comment, updated_at, result_files(path), assessments(id, title, week_start, max_score, assessment_files(path))')
      .eq('student_id', s.id),
    s.class_id
      ? sb.from('assessments').select('id, title, week_start, max_score, assessment_files(path)').eq('class_id', s.class_id)
      : Promise.resolve({ data: [] }),
  ]);
  const error = res.error || cls.error;
  if (error) { listBox.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  const rows = res.data.filter((r) => r.assessments);
  const have = new Set(rows.map((r) => r.assessments.id));
  for (const a of cls.data || []) {
    if (!have.has(a.id)) rows.push({ id: 0, score: null, comment: null, updated_at: null, result_files: [], assessments: a });
  }

  rows.sort((a, b) => b.assessments.week_start.localeCompare(a.assessments.week_start) || b.assessments.id - a.assessments.id);

  await hwReady;
  if (!rows.length) {
    listBox.replaceChildren(hwBox, hwBox.childElementCount ? el('div') : el('div', { class: 'panel empty' },
      el('h2', { text: 'Chưa có bài kiểm tra' }),
      el('p', { class: 'muted', text: 'Đề và kết quả bài kiểm tra hằng tuần sẽ hiện ở đây khi giáo viên giao bài.' })));
    return;
  }

  // Điểm quy về thang 10 để so sánh giữa các bài có điểm tối đa khác nhau.
  const scored = rows.filter((r) => r.score != null);
  const on10 = scored.map((r) => (Number(r.score) / Number(r.assessments.max_score)) * 10);
  const avg = on10.length ? on10.reduce((a, b) => a + b, 0) / on10.length : null;
  const latest = scored[0];

  const stats = el('div', { class: 'stats' },
    stat('Số bài đã chấm', String(scored.length)),
    stat('Điểm trung bình (thang 10)', avg == null ? '—' : fmtNum(Math.round(avg * 10) / 10)),
    stat('Bài gần nhất', latest ? `${fmtNum(latest.score)} / ${fmtNum(latest.assessments.max_score)}` : '—'));

  listBox.replaceChildren(hwBox, stats, el('h2', { text: 'Bài kiểm tra của lớp' }), el('p', { class: 'muted small', text: 'Bấm vào tên bài để xem đề. Làm xong, chụp bài làm và bấm "Gửi bài làm" để gửi cho giáo viên.' }), ...rows.map((r) => weekCard(r, s, () => showStudent(students, s, 'weekly'))));
}

// ---------- Kết quả hằng tuần ----------
// Mỗi tuần (thứ Hai → Chủ nhật), tuần gần nhất ở trên:
//   Bài tập tự luyện: đề luyện tập đã nộp trong tuần + điểm.
//   Bài tập giáo viên giao: bài kiểm tra của lớp (điểm, nhận xét giáo viên) và bài trắc nghiệm của lớp đã nộp.
const dmy = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
function weekRange(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `Tuần từ ngày ${dmy(new Date(y, m - 1, d))} đến ngày ${dmy(new Date(y, m - 1, d + 6))}`;
}
const scoreText = (score, max) => score == null ? 'Chưa chấm' : `${fmtNum(score)} / ${fmtNum(max)}`;

async function renderWeeklySummary(box, s) {
  const [res, cls, att, hidden] = await Promise.all([
    sb.from('results').select('id, score, comment, assessments(id, title, week_start, max_score)').eq('student_id', s.id),
    s.class_id
      ? sb.from('assessments').select('id, title, week_start, max_score').eq('class_id', s.class_id)
      : Promise.resolve({ data: [] }),
    sb.from('quiz_attempts').select('id, quiz_id, submitted_at, score, max_score, quizzes(id, title, class_id, homework_id, source_quiz_id, grade, topic, created_at)')
      .eq('student_id', s.id).not('submitted_at', 'is', null),
    assignedPracticeIds(s),
  ]);
  const hiddenIds = new Set(hidden.map((h) => h.quiz_id));
  const error = res.error || cls.error || att.error;
  if (error) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }

  const weeks = new Map(); // 'YYYY-MM-DD' (thứ Hai) → { practice: [], teacher: [] }
  const week = (iso) => { if (!weeks.has(iso)) weeks.set(iso, { practice: [], teacher: [] }); return weeks.get(iso); };

  // Bài kiểm tra giáo viên giao: kết quả của em + bài của lớp chưa có kết quả.
  const seen = new Set();
  for (const r of res.data) {
    if (!r.assessments) continue;
    seen.add(r.assessments.id);
    week(r.assessments.week_start).teacher.push({ title: r.assessments.title, score: r.score, max: r.assessments.max_score, comment: r.comment, order: r.assessments.id });
  }
  for (const a of cls.data || []) {
    if (!seen.has(a.id)) week(a.week_start).teacher.push({ title: a.title, score: null, max: a.max_score, comment: null, order: a.id });
  }
  // Bài trắc nghiệm đã nộp: đề luyện tập (không thuộc lớp) → tự luyện; đề của lớp → giáo viên giao.
  const twice = duplicateQuizIds(att.data.map((a) => a.quizzes).filter(Boolean), new Map(att.data.map((a) => [a.quiz_id, a])));
  for (const a of att.data) {
    if (!a.quizzes || twice.has(a.quiz_id)) continue;
    // Đề luyện tập thầy cô đã giao cho lớp: bài làm đã chép sang bài giao, không tính hai lần.
    if (a.quizzes.class_id == null && hiddenIds.has(a.quiz_id)) continue;
    const w = week(toISODate(mondayOf(new Date(a.submitted_at))));
    const item = { title: a.quizzes.title, score: a.score, max: a.max_score, when: a.submitted_at, order: new Date(a.submitted_at).getTime() };
    if (a.quizzes.class_id == null) w.practice.push({ ...item, topic: a.quizzes.topic });
    else w.teacher.push({ ...item, online: true });
  }

  if (!weeks.size) {
    box.replaceChildren(el('div', { class: 'panel empty' },
      el('h2', { text: 'Chưa có kết quả' }),
      el('p', { class: 'muted', text: 'Khi em nộp bài tự luyện hoặc giáo viên chấm bài, kết quả sẽ được ghi lại ở đây theo từng tuần.' })));
    return;
  }

  const rowsOf = (list, render) => list.length
    ? el('ul', { class: 'week-list' }, list.sort((x, y) => x.order - y.order).map(render))
    : el('p', { class: 'muted small', text: 'Không có bài nào.' });

  box.replaceChildren(...[...weeks.keys()].sort().reverse().map((iso) => {
    const w = weeks.get(iso);
    return el('section', { class: 'week-summary' },
      el('h3', { text: weekRange(iso) }),
      el('h4', { text: `Bài tập tự luyện (${w.practice.length})` }),
      rowsOf(w.practice, (x) => el('li', {},
        el('span', { class: 'ws-title' }, el('b', { text: x.title }), x.topic ? el('span', { class: 'muted small', text: ` · ${x.topic}` }) : null),
        el('span', { class: 'ws-score', text: `Điểm: ${scoreText(x.score, x.max)}` }))),
      el('h4', { text: `Bài tập giáo viên giao (${w.teacher.length})` }),
      rowsOf(w.teacher, (x) => el('li', {},
        el('span', { class: 'ws-title' }, el('b', { text: x.title }), x.online ? el('span', { class: 'muted small', text: ' · trắc nghiệm trực tuyến' }) : null),
        el('span', { class: `ws-score${x.score == null ? ' pending' : ''}`, text: `Điểm: ${scoreText(x.score, x.max)}` }),
        x.comment ? el('div', { class: 'ws-comment' }, el('span', { class: 'lbl', text: 'Nhận xét: ' }), x.comment) : null)));
  }));
}

// Phiếu tuần của một em: cùng đề / cùng bài về nhà giao hai lần trong tuần thì chỉ giữ một dòng
// (bản em đã làm; chưa làm bản nào thì bản sau cùng).
function onceEach(data, studentId) {
  const mine = new Map(data.scores.filter((x) => x.student_id === studentId).map((x) => [x.key, x]));
  const exam = (i) => {
    if (i.kind === 'homework') return `L|${i.topic}`;
    const source = i.kind === 'online' ? data.scores.find((x) => x.key === i.key)?.source_quiz_id : null;
    return source != null ? `S|${source}` : i.key;
  };
  const keep = new Map();
  for (const i of data.items) {
    const k = exam(i);
    const cur = keep.get(k);
    if (!cur || mine.get(cur.key)?.status !== 'done') keep.set(k, i);
  }
  const keys = new Set([...keep.values()].map((i) => i.key));
  return { ...data, items: data.items.filter((i) => keys.has(i.key)), scores: data.scores.filter((x) => keys.has(x.key)) };
}

// ---------- Phiếu điểm tuần ----------
// Phiếu giáo viên gửi phụ huynh: điểm từng bài so với trung bình lớp, câu sai, kiến thức và năng lực cần bổ sung.
// Chỉ hiện các tuần giáo viên đã bấm "Gửi phụ huynh".
async function renderWeekReport(box, s) {
  box.replaceChildren(el('p', { class: 'muted', text: 'Đang tải…' }));
  const { data: weeks, error: e1 } = await sb.rpc('student_sent_weeks', { p_student: s.id });
  if (e1) { box.replaceChildren(el('p', { class: 'error-text', text: errMsg(e1) })); return; }
  const list = (weeks || []).map((w) => (typeof w === 'string' ? w : w.student_sent_weeks));
  if (!list.length) {
    box.replaceChildren(el('div', { class: 'panel empty' }, el('h2', { text: 'Chưa có phiếu điểm tuần' }),
      el('p', { class: 'muted', text: 'Khi thầy cô gửi phiếu điểm tuần (điểm từng bài, nhận xét, kiến thức và năng lực cần bổ sung), phiếu sẽ hiện ở đây.' })));
    return;
  }
  if (!list.includes(reportWeek)) reportWeek = list[0];
  const out = el('div', { class: 'section-gap' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  box.replaceChildren(el('div', { class: 'row' },
    el('label', { class: 'field' }, 'Tuần', el('select', { onchange: (e) => { reportWeek = e.target.value; renderWeekReport(box, s); } },
      list.map((w) => el('option', { value: w, selected: w === reportWeek, text: weekTitle(w) }))))), out);
  const { data, error } = await sb.rpc('student_week_report', { p_student: s.id, p_week: reportWeek });
  if (error) { out.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  if (data.not_sent || !data.class) { out.replaceChildren(el('p', { class: 'muted', text: 'Thầy cô chưa gửi phiếu điểm tuần này.' })); return; }
  const html = studentSheetsHtml(onceEach(data, s.id), [s.id]);
  out.replaceChildren(
    el('div', { class: 'row' }, el('button', { class: 'btn btn-gold btn-sm', text: 'In / lưu PDF', onclick: () => printHtml(html) })),
    el('div', { class: 'section-gap' }, previewFrame(html)));
}

function stat(k, v) {
  return el('div', { class: 'stat' }, el('div', { class: 'k', text: k }), el('div', { class: 'v', text: v }));
}

function weekCard(r, s, refresh) {
  const a = r.assessments;
  const testFiles = a.assessment_files.map((f) => f.path);
  const workFiles = r.result_files.map((f) => f.path);
  const graded = r.score != null;
  const openTest = () => {
    if (!testFiles.length) { toast('Giáo viên chưa tải đề cho bài này.', 'error'); return; }
    showFiles(a.title, testFiles, el('div', { class: 'test-intro muted small' },
      el('span', { text: weekLabel(a.week_start) }),
      el('span', { text: `Điểm tối đa: ${fmtNum(a.max_score)}` }),
      graded ? null : el('span', { text: 'Làm xong: chụp bài làm rồi bấm "Gửi bài làm".' })));
  };
  return el('article', { class: 'week clickable' },
    el('div', {},
      el('div', { class: 'when', text: weekLabel(a.week_start) }),
      el('h3', {}, el('button', { type: 'button', text: a.title, title: 'Xem đề bài', onclick: openTest }))),
    graded
      ? el('div', { class: 'score', 'aria-label': `Điểm ${fmtNum(r.score)} trên ${fmtNum(a.max_score)}` },
          el('b', { text: fmtNum(r.score) }), el('span', { text: ` / ${fmtNum(a.max_score)}` }))
      : el('div', { class: 'score pending' }, el('b', { text: 'Chưa chấm' })),
    r.updated_at ? el('p', { class: 'muted small', text: `Cập nhật: ${fmtDateTime(r.updated_at)}` }) : null,
    r.comment ? el('div', { class: 'comment' }, el('span', { class: 'lbl', text: 'Nhận xét của giáo viên' }), r.comment) : null,
    el('div', { class: 'week-actions' },
      el('button', { class: 'btn btn-navy btn-sm', disabled: !testFiles.length,
        text: testFiles.length ? 'Xem đề bài' : 'Chưa có đề bài', onclick: openTest }),
      graded ? null : el('button', { class: 'btn btn-gold btn-sm', text: workFiles.length ? 'Gửi thêm bài làm' : 'Gửi bài làm',
        onclick: () => submitWork(a, s, refresh) }),
      el('button', { class: 'btn btn-outline btn-sm', disabled: !workFiles.length,
        text: workFiles.length ? `Bài làm đã gửi (${workFiles.length})` : 'Chưa gửi bài làm',
        onclick: () => graded ? showFiles(`Bài làm — ${a.title}`, workFiles, gradeBox(r, a)) : myWork(r, a, refresh) })));
}

// Điểm + nhận xét của giáo viên, hiện ở đầu phần xem bài làm đã chấm.
function gradeBox(r, a) {
  return el('div', { class: 'comment', style: 'margin-bottom:16px' },
    el('span', { class: 'lbl', text: 'Kết quả giáo viên chấm' }),
    el('p', {}, el('b', { text: `Điểm: ${fmtNum(r.score)} / ${fmtNum(a.max_score)}` })),
    r.comment ? el('p', { text: r.comment }) : null);
}

// Học sinh chụp bài làm và gửi cho giáo viên (chỉ khi bài chưa chấm).
function submitWork(a, s, refresh) {
  const input = el('input', { type: 'file', accept: 'image/*,application/pdf', multiple: true, required: true });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Gửi cho giáo viên' });
  const form = el('form', { class: 'form-grid' },
    el('div', { class: 'comment' },
      el('span', { class: 'lbl', text: 'Cách gửi bài làm' }),
      el('ol', { class: 'small' },
        el('li', { text: 'Làm bài ra giấy, ghi rõ họ tên ở đầu bài.' }),
        el('li', { text: 'Chụp từng trang bài làm: đặt giấy phẳng, đủ sáng, chụp thẳng, rõ chữ, không bị cắt mép.' }),
        el('li', { text: 'Bấm "Chọn ảnh" bên dưới, chọn tất cả ảnh các trang (theo thứ tự trang 1, 2, 3…).' }),
        el('li', { text: 'Bấm "Gửi cho giáo viên". Gửi thiếu thì có thể gửi thêm cho đến khi giáo viên chấm.' }))),
    el('label', {}, 'Chọn ảnh bài làm (ảnh hoặc PDF, tối đa 10 MB mỗi file)', input),
    btn);
  const dlg = openDialog(`Gửi bài làm — ${a.title}`, form);
  const done = new Set();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const files = [...input.files];
    if (!files.length) { toast('Hãy chọn ảnh bài làm.', 'error'); return; }
    btn.disabled = true;
    try {
      const { data: rid, error } = await sb.rpc('start_submission', { p_assessment: a.id, p_student: s.id });
      if (error) throw error;
      let n = 0;
      for (const f of files) {
        const sig = `${f.name}|${f.size}|${f.lastModified}`;
        n++;
        if (done.has(sig)) continue;
        btn.textContent = `Đang gửi ${n}/${files.length}…`;
        const path = await uploadTo(`results/${rid}`, f);
        const { error: e2 } = await sb.from('result_files').insert({ result_id: rid, path });
        if (e2) { await sb.storage.from('tdm').remove([path]); throw e2; }
        done.add(sig);
      }
      dlg.close();
      toast(`Đã gửi ${files.length} file bài làm cho giáo viên.`);
      refresh();
    } catch (err) {
      toast(errMsg(err), 'error');
      btn.disabled = false; btn.textContent = 'Gửi lại';
    }
  });
}

// Bài làm đã gửi (chưa chấm): xem và xóa ảnh gửi nhầm.
async function myWork(r, a, refresh) {
  const { data: rows, error } = await sb.from('result_files').select('id, path').eq('result_id', r.id).order('id');
  if (error) { toast(errMsg(error), 'error'); return; }
  const list = el('div', { class: 'list' }, rows.map((f, i) => el('div', { class: 'item' },
    el('span', { text: `Trang ${i + 1}` }),
    el('div', { class: 'acts' },
      el('button', { class: 'btn btn-outline btn-sm', text: 'Xem', onclick: () => showFiles(`Bài làm — ${a.title}`, [f.path]) }),
      el('button', { class: 'btn btn-danger btn-sm', text: 'Xóa', onclick: async () => {
        if (!await askConfirm('Xóa ảnh bài làm này?')) return;
        const { error: e1 } = await sb.from('result_files').delete().eq('id', f.id);
        if (e1) { toast(errMsg(e1), 'error'); return; }
        await sb.storage.from('tdm').remove([f.path]);
        dlg.close(); toast('Đã xóa.'); refresh();
      } })))));
  const dlg = openDialog(`Bài làm đã gửi — ${a.title}`, el('div', {},
    el('p', { class: 'muted small', text: 'Giáo viên sẽ xem và chấm. Gửi nhầm ảnh thì xóa rồi gửi lại.' }),
    el('button', { class: 'btn btn-navy btn-sm', text: 'Xem tất cả', onclick: () => showFiles(`Bài làm — ${a.title}`, rows.map((f) => f.path)) }),
    list));
}

// Phụ huynh đặt lại mật khẩu cho con (khi con quên).
// Phụ huynh: những tài khoản đang liên kết với con (để phát hiện người lạ).
async function renderLinkedAccounts(box, s) {
  const { data, error } = await sb.rpc('child_linked_accounts', { p_student: s.id });
  if (error) { box.replaceChildren(el('p', { class: 'error-text small', text: errMsg(error) })); return; }
  const rows = data || [];
  box.replaceChildren(el('details', { class: 'todo-topic' },
    el('summary', {},
      el('b', { text: `Tài khoản phụ huynh đang liên kết với con: ${rows.length}` }),
      el('span', { class: 'badge', text: 'Bấm để xem là những ai' })),
    el('div', { class: 'list' }, rows.map((r) => el('div', { class: 'item' },
      el('div', { class: 'meta' },
        el('b', { text: `${r.full_name || '(chưa có tên)'}${r.is_me ? ' (bạn)' : ''}` }),
        el('span', { class: 'muted small', text: `Đăng nhập: ${r.login || '—'} · Liên kết lúc ${fmtDateTime(r.linked_at)}` }))))),
    el('p', { class: 'muted small', text: 'Nếu có tài khoản không phải bố mẹ hoặc người giám hộ của con, hãy báo ngay cho giáo viên Trí Đức Math để quản trị viên gỡ liên kết.' })));
}

async function resetChildPassword(s) {
  if (!await askConfirm(`Đặt lại mật khẩu cho em ${s.full_name}? Em sẽ nhận một mật khẩu tạm mới, đăng nhập rồi đặt mật khẩu mới.`)) return;
  try {
    const { data: { session } } = await sb.auth.getSession();
    const res = await fetch(`${SUPABASE_URL}/functions/v1/manage-accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}`, apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify({ action: 'parent_reset_child_password', student_id: s.id }),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || `Lỗi máy chủ (${res.status})`);
    openDialog(`Đã đặt lại mật khẩu cho em ${s.full_name}`, el('div', { class: 'form-grid' },
      el('div', { class: 'cred' },
        el('div', {}, 'Mã học sinh: ', el('code', { text: out.login_code })),
        el('div', {}, 'Mật khẩu tạm: ', el('code', { text: out.password }))),
      el('p', { class: 'muted', text: 'Em đăng nhập bằng mã và mật khẩu tạm này, rồi đặt mật khẩu mới gồm 6 chữ số.' })));
  } catch (err) { toast(errMsg(err), 'error'); }
}

// ---------- Đổi mật khẩu ----------
// Học sinh: mật khẩu đúng 6 chữ số, đổi qua máy chủ (manage-accounts) để ghi nhận đã đổi mật khẩu ban đầu.
function studentPasswordForm(onDone) {
  const msg = el('p', { class: 'small error-text', role: 'status' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Lưu mật khẩu mới' });
  const pin = { inputmode: 'numeric', pattern: '[0-9]{6}', maxlength: '6', minlength: '6', required: true, autocomplete: 'new-password' };
  const form = el('form', { class: 'form-grid' },
    passwordField('Mật khẩu mới (đúng 6 chữ số)', { name: 'p1', ...pin }),
    passwordField('Nhập lại mật khẩu mới', { name: 'p2', ...pin }),
    btn, msg);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const p1 = form.p1.value.trim();
    if (!/^\d{6}$/.test(p1)) { msg.textContent = 'Mật khẩu phải gồm đúng 6 chữ số (0–9).'; return; }
    if (p1 !== form.p2.value.trim()) { msg.textContent = 'Hai mật khẩu không khớp.'; return; }
    btn.disabled = true; msg.textContent = '';
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(`${SUPABASE_URL}/functions/v1/manage-accounts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}`, apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ action: 'change_student_password', password: p1 }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || `Lỗi máy chủ (${res.status})`);
      // Đăng nhập lại bằng mật khẩu mới để trình duyệt giữ phiên (và đề nghị lưu mật khẩu).
      const { data: { user } } = await sb.auth.getUser();
      await sb.auth.signInWithPassword({ email: user.email, password: p1 });
      onDone();
    } catch (err) {
      msg.textContent = errMsg(err);
      btn.disabled = false;
    }
  });
  return form;
}

function changePassword() {
  if (!parentMode) {
    const dlg = openDialog('Đổi mật khẩu', studentPasswordForm(() => { dlg.close(); toast('Đã đổi mật khẩu.'); }));
    return;
  }
  const msg = el('p', { class: 'small', role: 'status' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: 'Lưu mật khẩu mới' });
  const form = el('form', { class: 'form-grid' },
    passwordField('Mật khẩu mới (ít nhất 8 ký tự)', { name: 'p1', minlength: '8', required: true, autocomplete: 'new-password' }),
    passwordField('Nhập lại mật khẩu mới', { name: 'p2', minlength: '8', required: true, autocomplete: 'new-password' }),
    btn, msg);
  const dlg = openDialog('Đổi mật khẩu', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.className = 'small error-text';
    if (form.p1.value.length < 8) { msg.textContent = 'Mật khẩu cần ít nhất 8 ký tự.'; return; }
    if (form.p1.value !== form.p2.value) { msg.textContent = 'Hai mật khẩu không khớp.'; return; }
    btn.disabled = true;
    const { error } = await sb.auth.updateUser({ password: form.p1.value });
    btn.disabled = false;
    if (error) { msg.textContent = errMsg(error); return; }
    dlg.close();
    toast('Đã đổi mật khẩu.');
  });
}
