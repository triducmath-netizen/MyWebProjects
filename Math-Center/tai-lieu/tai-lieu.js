// Trang Tài liệu (công khai, không cần đăng nhập). Danh sách do giáo viên đăng ở trang giáo viên → tab Tài liệu.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../portal/config.js';

const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  toggle.setAttribute('aria-label', open ? 'Mở menu' : 'Đóng menu');
  menu.classList.toggle('open', !open);
});
document.getElementById('year').textContent = new Date().getFullYear();

const GRADES = [6, 7, 8, 9, 10, 11, 12];
const CATEGORIES = ['Sách học sinh', 'Đề thi', 'Đề cương ôn tập', 'Chuyên đề', 'Khác'];
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const mb = (n) => `${(n / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} MB`;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

const q = document.getElementById('tl-q');
const list = document.getElementById('tl-list');
const state = { docs: [], grade: 0, category: '' };

// Địa chỉ /tai-lieu/?lop=9 mở sẵn đúng khối (để gửi link cho học sinh, phụ huynh).
const lop = Number(new URLSearchParams(location.search).get('lop'));
if (GRADES.includes(lop)) state.grade = lop;

function chips(boxId, items, key) {
  const box = document.getElementById(boxId);
  box.replaceChildren(...items.map(([value, label]) => {
    const b = el('button', 'vb-chip', label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state[key] === value));
    b.addEventListener('click', () => { state[key] = value; chips(boxId, items, key); draw(); });
    return b;
  }));
}

function card(d) {
  const url = `${SUPABASE_URL}/storage/v1/object/public/tai-lieu/${d.file_path}`;
  const name = `${d.title.replace(/[\\/:*?"<>|]+/g, ' ').trim()}.pdf`;
  const box = el('article', 'card tl-card');
  const meta = el('p', 'tl-meta');
  meta.append(el('span', 'tag', `Lớp ${d.grade}`), el('span', 'vb-topic', d.category));
  box.append(meta, el('h3', null, d.title));
  if (d.description) box.append(el('p', 'tl-desc', d.description));
  const acts = el('div', 'tl-acts');
  const view = el('a', 'btn btn-navy btn-sm', 'Xem');
  view.href = url;
  view.target = '_blank';
  view.rel = 'noopener';
  const down = el('a', 'btn btn-gold btn-sm', 'Tải về');
  down.href = `${url}?download=${encodeURIComponent(name)}`;
  down.setAttribute('aria-label', `Tải về ${d.title}`);
  acts.append(view, down, el('span', 'tl-size', `PDF · ${mb(d.file_size)}`));
  box.append(acts);
  return box;
}

function note(text) {
  list.replaceChildren(el('p', 'note tl-note', text));
}

function draw() {
  const kw = fold(q.value.trim());
  const shown = state.docs.filter((d) => (!state.grade || d.grade === state.grade)
    && (!state.category || d.category === state.category)
    && (!kw || fold(`${d.title} ${d.category} ${d.description || ''}`).includes(kw)));
  if (!state.docs.length) note('Tài liệu đang được cập nhật. Các em quay lại sau nhé.');
  else if (!shown.length) note('Chưa có tài liệu nào khớp lựa chọn này.');
  else list.replaceChildren(...shown.map(card));
}

async function load() {
  note('Đang tải danh sách…');
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/documents?published=is.true&order=sort_order.asc,created_at.desc`
      + '&select=grade,category,title,description,file_path,file_size', { headers: { apikey: SUPABASE_ANON_KEY } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.docs = await res.json();
  } catch (e) {
    console.warn('Không tải được danh sách tài liệu', e);
    note('Chưa tải được danh sách tài liệu. Vui lòng thử lại sau.');
    return;
  }
  draw();
}

chips('tl-grades', [[0, 'Tất cả lớp'], ...GRADES.map((g) => [g, `Lớp ${g}`])], 'grade');
chips('tl-cats', [['', 'Tất cả loại'], ...CATEGORIES.map((c) => [c, c])], 'category');
q.addEventListener('input', () => { if (state.docs.length) draw(); });
load();
