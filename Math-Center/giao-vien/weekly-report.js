// Trang giáo viên — tab "Báo cáo tuần": chọn lớp + tuần →
//   * bảng điểm cả lớp (in / lưu PDF), phiếu điểm từng em hoặc cả lớp (mỗi em một trang);
//   * phân tích từng bài: câu sai, dạng, kiến thức – kĩ năng, 5 năng lực cốt lõi;
//   * công cụ cho phân tích: khai báo các câu của bài giấy + đánh dấu câu sai từng em,
//     gắn nhãn câu hỏi bài trực tuyến, đánh dấu câu sai bài trực tuyến chấm tay;
//   * lời nhận xét tuần (máy soạn sẵn, giáo viên sửa) và "Gửi phụ huynh" — phụ huynh chỉ thấy phiếu đã gửi.
import { sb, el, errMsg, toast, openDialog, fmtNum, mondayOf, toISODate } from '../portal/common.js?v=20261212a';
import { rich, KIND_LABEL } from '../portal/quiz-common.js?v=20261221a';
import {
  NANG_LUC, MUC_LABEL, suggestNangLuc, weekSelect, weekTitle, scoreOf, statusText, on10, weekAvg, classWeekAvg,
  classSheetHtml, studentSheetsHtml, printHtml, previewFrame, questionsOf,
  practiceOf, practiceAvg, classPracticeAvg, autoComment, savedReport, weekComment,
} from '../portal/weekly-report.js?v=20261217a';

const SOURCE = { paper: 'Bài giấy', online: 'Trực tuyến', homework: 'Bài về nhà' };
const n2 = (x) => (x == null ? '—' : fmtNum(Math.round(x * 100) / 100));

export async function renderWeeklyReportTab(view, { state, classSelect }) {
  const active = state.classes.filter((c) => c.active);
  if (!active.length) { view.append(el('div', { class: 'panel empty' }, el('p', { text: 'Không có lớp nào đang hoạt động.' }))); return; }
  if (!active.some((c) => c.id === state.classId)) state.classId = active[0].id;
  state.reportWeek ??= toISODate(mondayOf());

  const out = el('div', { class: 'section-gap' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  view.append(el('div', { class: 'panel' },
    el('h2', { text: 'Báo cáo tuần' }),
    el('p', { class: 'muted small', text: 'Bảng điểm tuần của lớp và phiếu điểm từng em (so với điểm trung bình lớp), kèm phân tích câu sai theo dạng bài, kiến thức – kĩ năng và 5 năng lực cốt lõi môn Toán. Bấm "In" rồi chọn "Lưu thành PDF" để gửi Zalo. Bấm "Gửi phụ huynh" thì phụ huynh mới xem được phiếu của con ở mục "Phiếu điểm tuần".' }),
    el('div', { class: 'row' },
      classSelect(() => load()),
      el('label', { class: 'field' }, 'Tuần', weekSelect(state.reportWeek, (v) => { state.reportWeek = v; load(); })))),
  out);

  let report = null;
  let openStudent = null; // hộp thoại phiếu của một em đang mở → vẽ lại sau khi lưu

  async function load() {
    out.replaceChildren(el('p', { class: 'muted', text: 'Đang tải…' }));
    const { data, error } = await sb.rpc('class_week_report', { p_class: state.classId, p_week: state.reportWeek });
    if (error) { out.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
    report = data;
    draw();
    openStudent?.();
  }

  function draw() {
    const items = report.items;
    const students = report.students;
    const allIds = students.map((s) => s.id);
    const hasP = (report.practice || []).length > 0;
    const nSent = students.filter((s) => savedReport(report, s.id)?.sent_at).length;
    out.replaceChildren(...[
      el('h3', { text: `${report.class?.name ?? ''} · ${weekTitle(report.week_start)}` }),
      el('div', { class: 'row' },
        el('button', { class: 'btn btn-gold', text: 'In bảng điểm lớp', disabled: !items.length || !students.length,
          onclick: () => printHtml(classSheetHtml(report)) }),
        el('button', { class: 'btn btn-outline', text: `In phiếu cả lớp (${students.length} em, mỗi em 1 trang)`, disabled: !students.length,
          onclick: () => printHtml(studentSheetsHtml(report, allIds)) }),
        el('button', { class: 'btn btn-navy', text: nSent === students.length && nSent ? `Đã gửi phụ huynh cả lớp — gửi lại` : `Gửi phụ huynh cả lớp (${nSent}/${students.length} đã gửi)`,
          disabled: !students.length, onclick: (e) => sendAll(e.currentTarget) })),
      !items.length && !hasP ? el('p', { class: 'muted section-gap', text: 'Tuần này lớp chưa có bài nào (bài kiểm tra giấy theo tuần đã chọn; bài trực tuyến, bài về nhà theo hạn nộp; bài tự luyện theo ngày nộp).' }) : null,
      !students.length ? el('p', { class: 'muted', text: 'Lớp chưa có học sinh.' }) : el('div', { class: 'table-wrap section-gap' }, el('table', { class: 'results-table' },
        el('thead', {}, el('tr', {}, el('th', { text: 'STT' }), el('th', { text: 'Mã HS' }), el('th', { text: 'Họ và tên' }),
          items.map((it) => el('th', {}, el('div', { text: it.title }), el('div', { class: 'small', style: 'opacity:.75;font-weight:400', text: `${SOURCE[it.kind]} · thang 10` }))),
          hasP ? el('th', {}, el('div', { text: 'Tự luyện' }), el('div', { class: 'small', style: 'opacity:.75;font-weight:400', text: 'TB các lần làm' })) : null,
          el('th', { text: 'TB của em' }), el('th', { text: 'Phụ huynh' }), el('th', { text: '' }))),
        el('tbody', {},
          students.map((s, i) => el('tr', {},
            el('td', { text: String(i + 1) }), el('td', { text: s.code }), el('td', {}, el('b', { text: s.full_name })),
            items.map((it) => { const sc = scoreOf(report, it.key, s.id); const x = on10(sc);
              return el('td', { text: x != null ? n2(x) : statusText(sc) }); }),
            hasP ? el('td', { text: practiceOf(report, s.id).length ? `${n2(practiceAvg(report, s.id))} (${practiceOf(report, s.id).length} bài)` : '—' }) : null,
            el('td', {}, el('b', { text: n2(weekAvg(report, s.id)) })),
            el('td', {}, savedReport(report, s.id)?.sent_at ? el('span', { class: 'badge', text: 'Đã gửi' }) : el('span', { class: 'muted small', text: 'Chưa gửi' })),
            el('td', {}, el('button', { class: 'btn btn-outline btn-sm', text: 'Phiếu & phân tích', onclick: () => studentDialog(s) })))),
          el('tr', {}, el('td', { colspan: '3' }, el('b', { text: 'Điểm trung bình của lớp' })),
            items.map((it) => el('td', {}, el('b', { text: n2(it.avg10) }), el('div', { class: 'muted small', text: `${it.n_done} bài` }))),
            hasP ? el('td', {}, el('b', { text: n2(classPracticeAvg(report)) }), el('div', { class: 'muted small', text: `${report.practice.length} bài` })) : null,
            el('td', {}, el('b', { text: n2(classWeekAvg(report)) })), el('td', {}), el('td', {}))))),
      items.length ? el('h3', { class: 'section-gap', text: 'Chuẩn bị dữ liệu phân tích câu sai' }) : null,
      items.length ? el('p', { class: 'muted small', text: 'Bài giấy: khai báo các câu (mức độ, dạng, kiến thức, năng lực) rồi đánh dấu câu sai của từng em trong "Phiếu & phân tích". Bài trực tuyến: máy tự biết câu sai; gắn nhãn câu hỏi để phân tích đúng dạng, kiến thức và năng lực (câu chưa gắn nhãn thì năng lực được ước lượng theo mức độ).' }) : null,
      items.length ? el('div', { class: 'list' }, items.map((it) => el('div', { class: 'row', style: 'align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #e5e7eb' },
        el('span', { class: 'badge', style: 'flex:none', text: SOURCE[it.kind] }), el('b', { text: it.title }),
        el('span', { class: 'muted small', text: `TB lớp ${n2(it.avg10)} · ${it.n_done} bài đã chấm` }),
        it.kind === 'paper' ? el('button', { class: 'btn btn-outline btn-sm', text: `Khai báo câu (${it.items?.length ?? 0})`, onclick: () => editAssessmentItems({ id: it.ref, title: it.title, items: it.items }, load) }) : null,
        it.kind === 'online' ? el('button', { class: 'btn btn-outline btn-sm', text: 'Gắn nhãn câu hỏi', onclick: () => tagDialog(it.ref, it.topic) }) : null,
        it.kind === 'homework' ? el('span', { class: 'muted small', text: 'Mỗi em một đề: gắn nhãn trong "Phiếu & phân tích" của em (nhãn ghi vào đề gốc, em khác cùng đề dùng chung).' }) : null))) : null,
    ].filter(Boolean));
  }

  // Gửi phụ huynh cả lớp: em nào chưa có nhận xét đã lưu thì dùng lời máy soạn.
  async function sendAll(btn) {
    btn.disabled = true;
    const items = report.students.map((s) => (savedReport(report, s.id)?.comment != null
      ? { student_id: s.id } : { student_id: s.id, comment: autoComment(report, s.id) }));
    const { error } = await sb.rpc('save_week_reports', { p_class: state.classId, p_week: report.week_start, p_items: items, p_send: true });
    btn.disabled = false;
    if (error) { toast(errMsg(error), 'error'); return; }
    toast(`Đã gửi phiếu tuần cho phụ huynh ${items.length} em. Phụ huynh xem ở mục "Phiếu điểm tuần".`);
    load();
  }

  // ---------- Phiếu của một em ----------
  function studentDialog(s) {
    const body = el('div', {});
    const dlg = openDialog(`Phiếu điểm — ${s.full_name} (${s.code})`, body, { wide: true });
    openStudent = () => fill();
    dlg.addEventListener('close', () => { openStudent = null; });
    function fill() {
      const tools = report.items.map((it) => {
        const sc = scoreOf(report, it.key, s.id);
        if (!sc || sc.status !== 'done') return null;
        if (it.kind === 'paper') {
          if (!it.items?.length) return el('p', { class: 'muted small' }, el('b', { text: it.title }), ': chưa khai báo câu — bấm "Khai báo câu" ở bảng ngoài.');
          return paperWrongBox(it, sc);
        }
        return el('div', { class: 'row', style: 'align-items:center;gap:8px' }, el('b', { text: it.title }),
          sc.mode === 'manual' ? el('button', { class: 'btn btn-outline btn-sm', text: 'Đánh dấu câu sai (bài chấm tay)', onclick: () => manualWrongDialog(it, sc) }) : null,
          el('button', { class: 'btn btn-outline btn-sm', text: 'Gắn nhãn câu hỏi', onclick: () => tagDialog(sc.quiz_id, it.topic) }));
      }).filter(Boolean);
      for (const { it, sc } of practiceOf(report, s.id)) {
        tools.push(el('div', { class: 'row', style: 'align-items:center;gap:8px' }, el('b', { text: `Tự luyện: ${it.title}` }),
          el('button', { class: 'btn btn-outline btn-sm', text: 'Gắn nhãn câu hỏi', onclick: () => tagDialog(sc.quiz_id, it.topic) })));
      }
      const saved = savedReport(report, s.id);
      const ta = el('textarea', { rows: 4, style: 'width:100%', 'aria-label': 'Nhận xét tuần' });
      ta.value = weekComment(report, s.id);
      const save = async (send, btn) => {
        btn.disabled = true;
        const { error } = await sb.rpc('save_week_reports', { p_class: state.classId, p_week: report.week_start,
          p_items: [{ student_id: s.id, comment: ta.value }], p_send: send });
        btn.disabled = false;
        if (error) { toast(errMsg(error), 'error'); return; }
        toast(send === true ? `Đã gửi phiếu cho phụ huynh em ${s.full_name}.` : send === false ? 'Đã thu hồi phiếu.' : 'Đã lưu nhận xét.');
        load();
      };
      body.replaceChildren(...[
        el('div', { class: 'row' },
          el('button', { class: 'btn btn-gold', text: 'In phiếu của em', onclick: () => printHtml(studentSheetsHtml(report, [s.id])) })),
        el('div', { class: 'section-gap' },
          el('b', { text: 'Nhận xét tuần ' }),
          el('span', { class: 'muted small', text: saved?.comment != null ? '(đã lưu)' : '(máy soạn sẵn — thầy sửa hoặc thêm lời dặn rồi bấm Lưu)' }),
          ta,
          el('div', { class: 'row' },
            el('button', { class: 'btn btn-outline btn-sm', text: 'Lưu nhận xét', onclick: (e) => save(null, e.currentTarget) }),
            el('button', { class: 'btn btn-navy btn-sm', text: saved?.sent_at ? 'Lưu & gửi lại phụ huynh' : 'Lưu & gửi phụ huynh', onclick: (e) => save(true, e.currentTarget) }),
            saved?.sent_at ? el('button', { class: 'btn btn-outline btn-sm', text: 'Thu hồi', onclick: (e) => save(false, e.currentTarget) }) : null,
            el('button', { class: 'btn btn-outline btn-sm', text: 'Soạn lại tự động', onclick: () => { ta.value = autoComment(report, s.id); } }),
            el('span', { class: 'muted small', text: saved?.sent_at ? `Đã gửi phụ huynh lúc ${new Date(saved.sent_at).toLocaleString('vi-VN')}` : 'Chưa gửi phụ huynh' }))),
        tools.length ? el('details', { class: 'section-gap', open: true }, el('summary', { text: 'Dữ liệu phân tích (đánh dấu câu sai, gắn nhãn)' }), ...tools) : null,
        el('div', { class: 'section-gap' }, previewFrame(studentSheetsHtml(report, [s.id]))),
      ].filter(Boolean));
    }
    fill();
  }

  function paperWrongBox(it, sc) {
    const cur = new Set(Array.isArray(sc.wrong_items) ? sc.wrong_items : []);
    const boxes = it.items.map((x, i) => el('input', { type: 'checkbox', checked: cur.has(i) }));
    const save = el('button', { class: 'btn btn-gold btn-sm', text: 'Lưu câu sai' });
    save.addEventListener('click', async () => {
      const wrong = boxes.map((b, i) => (b.checked ? i : -1)).filter((i) => i >= 0);
      save.disabled = true;
      const { error } = await sb.from('results').update({ wrong_items: wrong }).eq('id', sc.result_id);
      save.disabled = false;
      if (error) { toast(errMsg(error), 'error'); return; }
      toast('Đã lưu câu sai.');
      load();
    });
    return el('div', { class: 'section-gap' },
      el('div', {}, el('b', { text: it.title }), el('span', { class: 'muted small', text: ` — đánh dấu các câu em làm sai${Array.isArray(sc.wrong_items) ? '' : ' (chưa đánh dấu)'}` })),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px 14px' }, it.items.map((x, i) =>
        el('label', { class: 'check-line' }, boxes[i], ` ${x.label || `Câu ${i + 1}`}`))),
      el('div', { class: 'row' }, save, el('span', { class: 'muted small', text: 'Không chọn câu nào rồi Lưu = em làm đúng hết.' })));
  }

  async function manualWrongDialog(it, sc) {
    const { data: qs, error } = await sb.from('quiz_questions').select('id, position, kind, points').eq('quiz_id', sc.quiz_id).order('position').order('id');
    if (error) { toast(errMsg(error), 'error'); return; }
    const prev = new Set((questionsOf(report, it, sc)?.list || []).filter((q) => q.earned < q.points).map((q) => q.id));
    const boxes = qs.map((q) => el('input', { type: 'checkbox', checked: prev.has(q.id) }));
    const save = el('button', { class: 'btn btn-gold', text: 'Lưu' });
    const dlg = openDialog(`Câu sai — ${it.title}`, el('div', { class: 'form-grid' },
      el('p', { class: 'muted small', text: 'Bài giấy giáo viên chấm tay: chọn các câu em làm sai. Điểm đã nhập giữ nguyên; máy chỉ dùng để phân tích.' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px 14px' }, qs.map((q, i) =>
        el('label', { class: 'check-line' }, boxes[i], ` Câu ${i + 1} (${KIND_LABEL[q.kind]})`))),
      el('div', { class: 'row' }, save)));
    save.addEventListener('click', async () => {
      save.disabled = true;
      const { error: e2 } = await sb.rpc('set_manual_wrong', { p_attempt: sc.attempt_id, p_wrong: qs.filter((q, i) => boxes[i].checked).map((q) => q.id) });
      save.disabled = false;
      if (e2) { toast(errMsg(e2), 'error'); return; }
      toast('Đã lưu câu sai.'); dlg.close(); load();
    });
  }

  // ---------- Gắn nhãn câu hỏi trực tuyến ----------
  async function tagDialog(quizId, topic) {
    const { data: z } = await sb.from('quizzes').select('id, title, topic, source_quiz_id').eq('id', quizId).single();
    const { data: qs, error } = await sb.from('quiz_questions')
      .select('id, position, kind, prompt, points, muc, dang, kien_thuc, nang_luc').eq('quiz_id', quizId).order('position').order('id');
    if (error || !qs) { toast(errMsg(error), 'error'); return; }
    const rows = qs.map((q, i) => {
      const r = tagFields(q, { label: `Câu ${i + 1} · ${KIND_LABEL[q.kind]} · ${fmtNum(q.points)} điểm`, kind: q.kind, placeholder: z?.topic || topic });
      r.node.firstElementChild.after(el('div', { class: 'rich-preview', style: 'max-height:90px;overflow:auto;font-size:.9em;margin-bottom:4px' }, rich(q.prompt)));
      return r;
    });
    const common = el('input', { placeholder: 'Kiến thức – kĩ năng chung (vd: Tính chất của tích phân)' });
    const save = el('button', { class: 'btn btn-gold', text: 'Lưu nhãn' });
    const dlg = openDialog(`Gắn nhãn câu hỏi — ${z?.title ?? ''}`, el('div', { class: 'form-grid' },
      el('p', { class: 'muted small', text: z?.source_quiz_id
        ? 'Đề này chép từ ngân hàng đề: nhãn được ghi vào đề gốc, các em khác nhận cùng đề dùng chung.'
        : 'Nhãn giúp phiếu báo cáo nêu đúng dạng bài, kiến thức – kĩ năng và năng lực của câu em làm sai. Câu chưa có nhãn năng lực đã được đánh dấu sẵn theo mức độ — bấm Lưu để xác nhận.' }),
      el('div', { class: 'row', style: 'align-items:end' }, el('label', { class: 'field', style: 'flex:1' }, 'Áp dụng cho các câu còn trống', common),
        el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: 'Áp dụng', onclick: () => rows.forEach((r) => r.fillKienThuc(common.value)) })),
      el('div', { class: 'list' }, rows.map((r) => r.node)),
      el('div', { class: 'row' }, save)), { wide: true });
    save.addEventListener('click', async () => {
      const tags = qs.map((q, i) => ({ id: q.id, position: q.position, ...rows[i].value() }));
      save.disabled = true;
      const { error: e2 } = await sb.rpc('set_question_tags', { p_quiz: quizId, p_tags: tags });
      save.disabled = false;
      if (e2) { toast(errMsg(e2), 'error'); return; }
      toast('Đã lưu nhãn câu hỏi.'); dlg.close(); load();
    });
  }

  load();
}

// ---------- Khai báo câu của bài giấy (dùng cả ở tab Nhập kết quả) ----------
export function editAssessmentItems(it, onSaved) {
  const rows = [];
  const list = el('div', { class: 'list' });
  const addRow = (x = {}) => {
    const r = tagFields(x, { label: x.label || `Câu ${rows.length + 1}`, points: x.points });
    rows.push(r);
    list.append(r.node);
  };
  (it.items?.length ? it.items : []).forEach(addRow);
  const nInput = el('input', { type: 'number', min: '1', max: '100', value: '10', style: 'width:80px' });
  const save = el('button', { class: 'btn btn-gold', text: 'Lưu' });
  const dlg = openDialog(`Khai báo câu — ${it.title}`, el('div', { class: 'form-grid' },
    el('p', { class: 'muted small', text: 'Ghi các câu (hoặc ý) của bài kiểm tra trên giấy. Điểm tối đa từng câu để trống = các câu tính ngang nhau. Năng lực đã đánh dấu sẵn theo mức độ — thầy sửa lại nếu cần. Đổi thứ tự / số câu sau khi đã đánh dấu câu sai thì cần đánh dấu lại.' }),
    el('div', { class: 'row', style: 'align-items:end' },
      el('label', { class: 'field' }, 'Số câu', nInput),
      el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: 'Tạo đủ số câu', onclick: () => {
        const n = Math.min(100, Math.max(1, Number(nInput.value) || 0));
        while (rows.length < n) addRow();
        while (rows.length > n) rows.pop().node.remove();
      } }),
      el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: '+ Thêm câu', onclick: () => addRow() })),
    list,
    el('div', { class: 'row' }, save)), { wide: true });
  save.addEventListener('click', async () => {
    const items = rows.map((r) => r.value());
    save.disabled = true;
    const { error } = await sb.from('assessments').update({ items: items.length ? items : null }).eq('id', it.id);
    save.disabled = false;
    if (error) { toast(errMsg(error), 'error'); return; }
    toast(`Đã lưu ${items.length} câu.`); dlg.close(); onSaved?.(items);
  });
}


// Ô nhập nhãn cho một câu: mức độ, dạng, kiến thức – kĩ năng, năng lực (+ tên câu, điểm cho bài giấy).
function tagFields(x, { label, points, kind = null, placeholder = '' }) {
  const isPaper = kind == null;
  const labelIn = isPaper ? el('input', { value: label, style: 'width:90px', 'aria-label': 'Tên câu' }) : null;
  const pointsIn = isPaper ? el('input', { type: 'number', min: '0', step: '0.25', value: points ?? '', placeholder: 'điểm', style: 'width:70px', 'aria-label': 'Điểm tối đa' }) : null;
  const muc = el('select', { 'aria-label': 'Mức độ' }, el('option', { value: '', text: 'Mức độ —' }),
    Object.entries(MUC_LABEL).map(([v, t]) => el('option', { value: v, selected: x.muc === v, text: t })));
  const dang = el('input', { value: x.dang || '', placeholder: 'Dạng bài', style: 'flex:1;min-width:160px' });
  const kt = el('input', { value: x.kien_thuc || '', placeholder: placeholder ? `Kiến thức – kĩ năng (mặc định: ${placeholder})` : 'Kiến thức – kĩ năng', style: 'flex:2;min-width:200px' });
  const saved = x.nang_luc?.length ? x.nang_luc : null;
  const nl = NANG_LUC.map(([code, name]) => el('input', { type: 'checkbox', value: code, title: name,
    checked: (saved || suggestNangLuc({ muc: x.muc, kind: kind || 'paper' })).includes(code) }));
  const est = el('span', { class: 'muted small', text: saved ? '' : '(gợi ý tự động)' });
  // Chưa lưu năng lực: đổi mức độ thì gợi ý lại theo mức độ mới.
  let touched = !!saved;
  nl.forEach((b) => b.addEventListener('change', () => { touched = true; est.textContent = ''; }));
  muc.addEventListener('change', () => {
    if (touched) return;
    const sug = suggestNangLuc({ muc: muc.value || null, kind: kind || 'paper' });
    nl.forEach((b) => { b.checked = sug.includes(b.value); });
  });
  const node = el('div', { style: 'padding:8px 0;border-bottom:1px solid #e5e7eb' },
    isPaper ? null : el('b', { text: label }),
    el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;align-items:center' }, labelIn, pointsIn, muc, dang, kt),
    el('div', { class: 'row', style: 'flex-wrap:wrap;gap:2px 12px;align-items:center' }, el('span', { class: 'small', text: 'Năng lực:' }),
      NANG_LUC.map(([code, name], i) => el('label', { class: 'check-line small' }, nl[i], ` ${name}`)), est));
  return {
    node,
    fillKienThuc: (t) => { if (t && !kt.value.trim()) kt.value = t; },
    value: () => {
      const v = { muc: muc.value || null, dang: dang.value.trim() || null, kien_thuc: kt.value.trim() || null,
        nang_luc: nl.filter((b) => b.checked).map((b) => b.value) };
      if (isPaper) {
        v.label = labelIn.value.trim() || null;
        const p = Number(pointsIn.value);
        if (pointsIn.value.trim() && p > 0) v.points = p;
      }
      return v;
    },
  };
}
