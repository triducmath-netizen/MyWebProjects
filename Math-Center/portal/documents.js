// Tab "Tài liệu" trên trang giáo viên: tải PDF lên kho công khai, hiện ở trang /tai-lieu/.
import { sb, el, errMsg, toast, askConfirm, openDialog } from './common.js?v=20261219j';

const BUCKET = 'tai-lieu';
const MAX_MB = 50; // khớp file_size_limit trong migration 20261218000000_documents.sql
const GRADES = [6, 7, 8, 9, 10, 11, 12];
// Cùng danh sách với tai-lieu/tai-lieu.js
const CATEGORIES = ['Sách học sinh', 'Đề thi', 'Đề cương ôn tập', 'Chuyên đề', 'Khác'];

const mb = (n) => `${(n / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`;
const fileUrl = (path) => sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

export async function renderDocumentAdmin(view, { state, rerender }) {
  state.docGrade ??= 12;
  const list = el('div', { class: 'list' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  const gradeChips = el('div', { class: 'vb-filters', role: 'group', 'aria-label': 'Chọn khối lớp' });
  view.append(el('div', { class: 'panel' },
    el('div', { class: 'assess-head' },
      el('div', {},
        el('h3', { text: 'Tài liệu công khai' }),
        el('p', { class: 'muted small' }, 'File PDF đăng ở đây hiện trên trang ',
          el('a', { href: '../tai-lieu/', target: '_blank', rel: 'noopener', text: 'Tài liệu' }),
          ' — ai cũng xem và tải được, không cần đăng nhập. Chỉ đăng tài liệu thầy cô có quyền chia sẻ.')),
      el('button', { class: 'btn btn-gold', type: 'button', text: '+ Thêm tài liệu', onclick: () => editDocument(null, state, rerender) })),
    gradeChips,
    el('div', { class: 'section-gap' }, list)));

  const { data, error } = await sb.from('documents')
    .select('id, grade, category, title, description, file_path, file_size, published, sort_order, created_at')
    .order('sort_order').order('created_at', { ascending: false });
  if (error) { list.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  gradeChips.append(...GRADES.map((g) => {
    const n = data.filter((d) => d.grade === g).length;
    return el('button', { class: 'vb-chip', type: 'button', 'aria-pressed': String(g === state.docGrade),
      onclick: () => { state.docGrade = g; rerender(); } }, `Lớp ${g}`, n ? el('span', { class: 'vb-chip-n', text: String(n) }) : null);
  }));

  const mine = data.filter((d) => d.grade === state.docGrade);
  if (!mine.length) {
    list.replaceChildren(el('p', { class: 'muted', text: `Chưa có tài liệu nào cho lớp ${state.docGrade}. Bấm "+ Thêm tài liệu" để tải lên.` }));
    return;
  }
  list.replaceChildren(...mine.map((d) => el('div', { class: `item${d.published ? '' : ' is-hidden'}` },
    el('div', { class: 'meta' },
      el('b', { text: d.title }),
      d.description ? el('span', { class: 'small', text: d.description }) : null,
      el('span', { class: 'muted small' }, `${d.category} · PDF ${mb(d.file_size)} · `,
        el('a', { href: fileUrl(d.file_path), target: '_blank', rel: 'noopener', text: 'Mở file' }),
        d.published ? null : el('span', {}, ' · ', el('span', { class: 'badge warn', text: 'Đang ẩn' })))),
    el('div', { class: 'acts' },
      el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: 'Sửa', onclick: () => editDocument(d, state, rerender) }),
      el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: d.published ? 'Ẩn' : 'Hiện',
        onclick: async () => {
          const { error: e } = await sb.from('documents').update({ published: !d.published }).eq('id', d.id);
          if (e) { toast(errMsg(e), 'error'); return; }
          toast(d.published ? 'Đã ẩn tài liệu.' : 'Tài liệu đã hiện trên trang.'); rerender();
        } }),
      el('button', { class: 'btn btn-danger btn-sm', type: 'button', text: 'Xóa',
        onclick: async () => {
          if (!await askConfirm(`Xóa tài liệu "${d.title}"? File PDF cũng bị xóa, không khôi phục được.`)) return;
          const { error: e } = await sb.from('documents').delete().eq('id', d.id);
          if (e) { toast(errMsg(e), 'error'); return; }
          const { error: s } = await sb.storage.from(BUCKET).remove([d.file_path]);
          toast(s ? 'Đã gỡ tài liệu nhưng chưa xóa được file trong kho.' : 'Đã xóa tài liệu.', s ? 'error' : 'ok');
          rerender();
        } })))));
}

async function uploadPdf(grade, file) {
  const path = `lop-${grade}/${crypto.randomUUID()}.pdf`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: 'application/pdf', upsert: false });
  if (error) throw error;
  return path;
}

function editDocument(d, state, rerender) {
  const grade = el('select', { name: 'grade' }, GRADES.map((g) => el('option', { value: String(g), text: `Lớp ${g}`, selected: g === (d?.grade ?? state.docGrade) })));
  const category = el('select', { name: 'category' }, CATEGORIES.map((c) => el('option', { value: c, text: c, selected: c === (d?.category ?? CATEGORIES[0]) })));
  const file = el('input', { type: 'file', name: 'file', accept: 'application/pdf,.pdf' });
  const title = el('input', { name: 'title', required: true, maxlength: '200', value: d?.title || '', placeholder: 'Ví dụ: Toán 9 — Sách học sinh, tập 1' });
  file.addEventListener('change', () => {
    if (!title.value.trim() && file.files[0]) title.value = file.files[0].name.replace(/\.pdf$/i, '');
  });
  const msg = el('p', { class: 'error-text small', role: 'alert' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: d ? 'Lưu' : 'Đăng tài liệu' });
  const form = el('form', { class: 'form-grid', novalidate: true },
    el('label', {}, 'Khối lớp', grade),
    el('label', {}, 'Loại tài liệu', category),
    el('label', {}, d ? `Thay file PDF (bỏ trống nếu giữ file cũ, tối đa ${MAX_MB} MB)` : `File PDF (tối đa ${MAX_MB} MB)`, file),
    el('label', {}, 'Tên tài liệu', title),
    el('label', {}, 'Giới thiệu ngắn (không bắt buộc)', el('textarea', { name: 'description', rows: '2', maxlength: '500', text: d?.description || '' })),
    el('label', {}, 'Thứ tự (số nhỏ hiện trước)', el('input', { name: 'sort_order', type: 'number', step: '1', value: String(d?.sort_order ?? 0) })),
    el('label', { class: 'check-line' }, el('input', { type: 'checkbox', name: 'published', checked: d ? d.published : true }), ' Hiện trên trang Tài liệu ngay'),
    btn, msg);
  const dlg = openDialog(d ? 'Sửa tài liệu' : 'Thêm tài liệu', form);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const f = file.files[0];
    const row = {
      grade: Number(grade.value), category: category.value, title: title.value.trim(),
      description: form.description.value.trim() || null,
      sort_order: Number.parseInt(form.sort_order.value, 10) || 0, published: form.published.checked,
    };
    if (!d && !f) { msg.textContent = 'Vui lòng chọn file PDF.'; return; }
    if (f && !/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { msg.textContent = 'Chỉ nhận file PDF. File Word hãy lưu thành PDF trước.'; return; }
    if (f && f.size > MAX_MB * 1048576) { msg.textContent = `File nặng ${mb(f.size)}, vượt quá ${MAX_MB} MB. Hãy nén PDF hoặc chia nhỏ.`; return; }
    if (!row.title) { msg.textContent = 'Vui lòng nhập tên tài liệu.'; return; }
    btn.disabled = true;
    btn.textContent = f ? 'Đang tải file lên…' : 'Đang lưu…';
    let newPath = null;
    try {
      if (f) { newPath = await uploadPdf(row.grade, f); row.file_path = newPath; row.file_size = f.size; }
      const { error } = d
        ? await sb.from('documents').update(row).eq('id', d.id)
        : await sb.from('documents').insert(row);
      if (error) throw error;
    } catch (err) {
      if (newPath) await sb.storage.from(BUCKET).remove([newPath]); // không để file mồ côi
      msg.textContent = errMsg(err);
      btn.disabled = false;
      btn.textContent = d ? 'Lưu' : 'Đăng tài liệu';
      return;
    }
    if (d && newPath) await sb.storage.from(BUCKET).remove([d.file_path]);
    dlg.close();
    toast(d ? 'Đã lưu tài liệu.' : 'Đã đăng tài liệu.');
    state.docGrade = row.grade;
    rerender();
  });
}
