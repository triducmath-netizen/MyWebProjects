// Video bài giảng theo khối lớp (bảng lesson_videos) — dùng chung cho trang học sinh và trang giáo viên.
// Học sinh chỉ đọc được video của khối mình (máy chủ chặn bằng RLS), chia theo chuyên đề.
import { rpcAll } from './rpc-all.js?v=20261228a';
import { sb, el, errMsg, toast, askConfirm, openDialog } from './common.js?v=20261219j';

export const NEW_DAYS = 30; // video đăng trong 30 ngày gần đây mà em chưa mở xem → "Mới"

// Lấy mã video từ mọi dạng link YouTube (watch?v=, youtu.be/, shorts/, embed/, live/) hoặc mã trần.
export function youtubeId(link) {
  const s = String(link || '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/);
  return m ? m[1] : null;
}
export const thumbUrl = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const watchUrl = (id) => `https://youtu.be/${id}`;

// Sắp xếp chuyên đề theo số ("Chương 2" trước "Chương 10").
export const byTopic = (a, b) => a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' });
export const sortVideos = (list) => list.slice().sort((a, b) =>
  byTopic(a.topic, b.topic) || a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));

// Gom video theo chuyên đề: [[chuyên đề, [video...]], ...]
export function groupByTopic(list) {
  const m = new Map();
  for (const v of sortVideos(list)) {
    if (!m.has(v.topic)) m.set(v.topic, []);
    m.get(v.topic).push(v);
  }
  return [...m];
}

const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const dmy = (ts) => { const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };

// ---------- Dữ liệu cho học sinh ----------
// Video của khối + video em đã xem. Trả về { videos, seen:Set, fresh:[video chưa xem, mới đăng] }.
export async function loadGradeVideos(grade) {
  if (!grade) return { videos: [], seen: new Set(), fresh: [] };
  const [v, w] = await Promise.all([
    sb.from('lesson_videos').select('id, grade, topic, title, description, youtube_id, sort_order, created_at')
      .eq('grade', grade).eq('published', true),
    sb.from('lesson_video_views').select('video_id'),
  ]);
  if (v.error) throw v.error;
  const videos = v.data || [];
  const seen = new Set((w.data || []).map((r) => r.video_id));
  const since = Date.now() - NEW_DAYS * 864e5;
  const fresh = videos.filter((x) => !seen.has(x.id) && new Date(x.created_at).getTime() >= since)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { videos, seen, fresh };
}

// Hộp báo "video mới" hiện ngay khi học sinh đăng nhập: video mới thuộc chuyên đề nào.
export function newVideosNotice(grade, fresh, onOpen) {
  if (!fresh.length) return null;
  const topics = new Map();
  for (const v of fresh) {
    if (!topics.has(v.topic)) topics.set(v.topic, []);
    topics.get(v.topic).push(v.title);
  }
  const box = el('div', { class: 'video-news', role: 'status' },
    el('span', { class: 'video-news-icon', 'aria-hidden': 'true' }, playIcon()),
    el('div', { class: 'video-news-body' },
      el('b', { text: `Có ${fresh.length} video bài giảng mới cho lớp ${grade}` }),
      el('ul', {}, [...topics].map(([topic, titles]) =>
        el('li', {}, el('span', { class: 'video-news-topic', text: `${topic}: ` }), titles.join(' · '))))),
    el('div', { class: 'video-news-acts' },
      el('button', { class: 'btn btn-gold btn-sm', type: 'button', text: 'Xem ngay', onclick: onOpen }),
      el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Ẩn thông báo', text: '×', onclick: () => box.remove() })));
  return box;
}

function playIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', 'M8 5.5v13l10.5-6.5z');
  svg.append(p);
  return svg;
}

// ---------- Tab "Video bài giảng" của học sinh ----------
// data = kết quả loadGradeVideos; onViewed(video) gọi sau khi em mở một video.
export function renderVideoTab(box, grade, data, onViewed) {
  if (!grade) {
    box.replaceChildren(el('div', { class: 'panel empty' },
      el('h2', { text: 'Chưa xếp lớp' }),
      el('p', { class: 'muted', text: 'Em chưa được xếp vào lớp nào nên chưa xem được video bài giảng riêng của lớp. Em nhờ giáo viên xếp lớp nhé.' })),
      publicVideoSection(null));
    return;
  }
  const { videos, seen, fresh } = data;
  const freshIds = new Set(fresh.map((v) => v.id));
  const head = el('div', { class: 'video-head' },
    el('div', {},
      el('h2', { text: `Video bài giảng lớp ${grade}` }),
      el('p', { class: 'muted small', text: `Video dành riêng cho học sinh lớp ${grade} của Trí Đức Math, chia theo chuyên đề. Bấm vào video để xem.` })));
  if (!videos.length) {
    box.replaceChildren(head, el('p', { class: 'video-wait muted small',
      text: `Thầy cô đang chuẩn bị video riêng cho lớp ${grade}. Khi có video mới, em sẽ thấy thông báo ngay lúc đăng nhập. Trong lúc chờ, em xem các video miễn phí bên dưới nhé.` }),
      publicVideoSection(grade));
    return;
  }

  const groups = groupByTopic(videos);
  let chosen = 'all';
  const q = el('input', { type: 'search', placeholder: 'Tìm theo tên bài, chuyên đề…', autocomplete: 'off', 'aria-label': 'Tìm video' });
  const chips = el('div', { class: 'vb-filters', role: 'group', 'aria-label': 'Chọn chuyên đề' });
  const chip = (val, label, n, nNew) => el('button', { class: 'vb-chip', type: 'button', 'aria-pressed': String(val === chosen),
    'data-val': val, onclick: () => { chosen = val; chips.querySelectorAll('.vb-chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.val === val))); draw(); } },
    label, el('span', { class: 'vb-chip-n', text: String(n) }), nNew ? el('span', { class: 'chip-new', text: `${nNew} mới` }) : null);
  chips.append(chip('all', 'Tất cả', videos.length, fresh.length),
    ...groups.map(([t, list]) => chip(t, t, list.length, list.filter((v) => freshIds.has(v.id)).length)));
  const listBox = el('div');

  function draw() {
    const kw = fold(q.value.trim());
    const out = [];
    for (const [topic, list] of groups) {
      if (chosen !== 'all' && chosen !== topic) continue;
      const shown = list.filter((v) => !kw || fold(`${v.title} ${v.topic} ${v.description || ''}`).includes(kw));
      if (!shown.length) continue;
      const watched = shown.filter((v) => seen.has(v.id)).length;
      out.push(el('section', { class: 'video-topic' },
        el('div', { class: 'video-topic-head' },
          el('h3', { text: topic }),
          el('span', { class: 'muted small', text: `${shown.length} video · em đã xem ${watched}` })),
        el('div', { class: 'vb-grid' }, shown.map((v) => videoCard(v, { isNew: freshIds.has(v.id), watched: seen.has(v.id),
          onclick: () => { openPlayer(v); markViewed(v, data, onViewed); } })))));
    }
    listBox.replaceChildren(...(out.length ? out : [el('p', { class: 'muted', text: 'Không có video nào khớp từ khoá.' })]));
  }
  q.addEventListener('input', draw);
  box.replaceChildren(head, el('div', { class: 'video-tools' }, q), groups.length > 1 ? chips : null, listBox, publicVideoSection(grade));
  draw();
}

async function markViewed(v, data, onViewed) {
  if (data.seen.has(v.id)) return;
  data.seen.add(v.id);
  data.fresh = data.fresh.filter((x) => x.id !== v.id);
  const { error } = await sb.from('lesson_video_views').insert({ video_id: v.id });
  if (error && error.code !== '23505') console.warn('Không ghi được lượt xem:', errMsg(error));
  onViewed?.(v);
}

export function videoCard(v, { isNew = false, watched = false, onclick } = {}) {
  const b = el('button', { class: 'vb-card', type: 'button', onclick });
  const thumb = el('span', { class: 'vb-thumb' },
    el('img', { src: thumbUrl(v.youtube_id), alt: '', loading: 'lazy' }),
    el('span', { class: 'vb-play' }, playIcon()));
  if (isNew) thumb.append(el('span', { class: 'vb-new', text: 'Mới' }));
  else if (watched) thumb.append(el('span', { class: 'vb-watched', text: 'Đã xem' }));
  b.append(thumb, el('span', { class: 'vb-body' },
    el('span', { class: 'vb-meta' }, el('span', { class: 'vb-topic', text: v.topic })),
    el('span', { class: 'vb-title', text: v.title }),
    v.description ? el('span', { class: 'vb-desc', text: v.description }) : null,
    el('span', { class: 'vb-date', text: `Đăng ngày ${dmy(v.created_at)}` })));
  return b;
}

// ---------- Kho video miễn phí (video-bai-giang/danh-sach.js) trên trang học sinh & phụ huynh ----------
// Trang nạp danh-sach.js trước (window.VIDEO_BAI_GIANG, window.KENH_YOUTUBE). Video công khai, để
// quảng bá kênh: video hợp khối của con (trường khoi) lên đầu, có nút xem kênh / đăng ký kênh YouTube.
const PUBLIC_BASE = '../video-bai-giang/';
const PROMO_DAYS = 14; // video công khai đăng trong 14 ngày gần đây → báo "Video mới trên kênh"
const parseDmy = (s) => { const m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : 0; };

export function publicVideos(grade) {
  const list = (window.VIDEO_BAI_GIANG || []).map((v) => {
    const file = String(v.file || '').trim();
    return {
      youtube_id: youtubeId(v.youtube), file: file && PUBLIC_BASE + file, poster: v.anh ? PUBLIC_BASE + v.anh : '',
      title: v.tieuDe, topic: v.chuDe || '', description: v.moTa || '', date: v.ngay || '', time: parseDmy(v.ngay),
      grades: Array.isArray(v.khoi) ? v.khoi.map(Number) : [], doc: !!v.doc, lop: Number(v.lop) || 0,
    };
  }).filter((v) => (v.youtube_id || v.file) && v.title && !v.lop);
  const fits = (v) => !!grade && v.grades.includes(grade);
  return list.map((v) => ({ ...v, fits: fits(v) })).sort((a, b) => (b.fits - a.fits) || (b.time - a.time));
}

function channelLinks() {
  const ch = String(window.KENH_YOUTUBE || '').trim();
  if (!/^https:\/\//.test(ch)) return null;
  return el('div', { class: 'pv-channel' },
    el('a', { class: 'btn btn-navy btn-sm', href: ch, target: '_blank', rel: 'noopener', text: 'Xem kênh YouTube Trí Đức Math' }),
    el('a', { class: 'btn btn-outline btn-sm', href: `${ch}?sub_confirmation=1`, target: '_blank', rel: 'noopener', text: 'Đăng ký kênh' }));
}

function publicCard(v, grade) {
  const b = el('button', { class: 'vb-card', type: 'button', onclick: () => openPlayer(v) });
  const src = v.poster || (v.youtube_id ? thumbUrl(v.youtube_id) : '');
  const thumb = el('span', { class: 'vb-thumb' }, src ? el('img', { src, alt: '', loading: 'lazy' }) : null, el('span', { class: 'vb-play' }, playIcon()));
  if (v.fits) thumb.append(el('span', { class: 'vb-new', text: `Hợp với lớp ${grade}` }));
  b.append(thumb, el('span', { class: 'vb-body' },
    v.topic ? el('span', { class: 'vb-meta' }, el('span', { class: 'vb-topic', text: v.topic })) : null,
    el('span', { class: 'vb-title', text: v.title }),
    v.description ? el('span', { class: 'vb-desc', text: v.description }) : null,
    v.date ? el('span', { class: 'vb-date', text: `Đăng ngày ${v.date}` }) : null));
  return b;
}

// Mục "Video miễn phí của Trí Đức Math" (đặt dưới video theo khối, hoặc dưới ô liên kết học sinh).
export function publicVideoSection(grade) {
  const list = publicVideos(grade);
  if (!list.length) return null;
  return el('section', { class: 'video-topic public-videos' },
    el('div', { class: 'video-topic-head' },
      el('h3', { text: 'Video miễn phí của Trí Đức Math' }),
      el('span', { class: 'muted small', text: `${list.length} video · cũng có trên kênh YouTube` })),
    el('p', { class: 'muted small pv-note', text: 'Bài giảng Toán nâng cao theo lớp và chữa các câu khó trong đề thi. Phụ huynh có thể xem cùng con và chia sẻ cho các bạn học.' }),
    el('div', { class: 'vb-grid' }, list.map((v) => publicCard(v, grade))),
    channelLinks());
}

// Hộp "Video mới trên kênh" (khi không có video mới riêng của khối): video công khai mới nhất, ưu tiên đúng khối.
export function publicPromoNotice(grade, onOpen) {
  const since = Date.now() - PROMO_DAYS * 864e5;
  const v = publicVideos(grade).filter((x) => x.time >= since).sort((a, b) => (b.fits - a.fits) || (b.time - a.time))[0];
  if (!v) return null;
  const box = el('div', { class: 'video-news', role: 'status' },
    el('span', { class: 'video-news-icon', 'aria-hidden': 'true' }, playIcon()),
    el('div', { class: 'video-news-body' },
      el('b', { text: v.fits ? `Video mới hợp với lớp ${grade}` : 'Video mới trên kênh Trí Đức Math' }),
      el('p', { class: 'pv-promo-title' }, el('span', { class: 'video-news-topic', text: v.topic ? `${v.topic}: ` : '' }), v.title)),
    el('div', { class: 'video-news-acts' },
      el('button', { class: 'btn btn-gold btn-sm', type: 'button', text: 'Xem ngay', onclick: () => openPlayer(v) }),
      onOpen ? el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: 'Tất cả video', onclick: onOpen }) : null,
      el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Ẩn thông báo', text: '×', onclick: () => box.remove() })));
  return box;
}

// Khung xem video (dùng kiểu .vb-modal của trang Video bài giảng): YouTube hoặc file .mp4 tự lưu trên web.
export function openPlayer(v) {
  const last = document.activeElement;
  const close = () => { modal.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); last?.focus?.(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const closeBtn = el('button', { class: 'vb-close', type: 'button', 'aria-label': 'Đóng video', text: '×', onclick: close });
  const frame = v.file
    ? el('video', { src: v.file, poster: v.poster || null, controls: true, autoplay: true, playsinline: true, preload: 'metadata', controlslist: 'nodownload', title: v.title })
    : el('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${v.youtube_id}?autoplay=1&rel=0`, title: v.title,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true });
  const modal = el('div', { class: v.doc ? 'vb-modal doc' : 'vb-modal' },
    el('div', { class: 'vb-modal-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': v.title },
      el('div', { class: 'vb-modal-head' }, el('h2', { text: v.title }), closeBtn),
      el('div', { class: 'vb-player' }, frame),
      v.description ? el('p', { class: 'vb-modal-desc', text: v.description }) : null));
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', onKey);
  document.body.append(modal);
  document.body.style.overflow = 'hidden';
  closeBtn.focus();
}

// ---------- Tab quản lý video trên trang giáo viên ----------
const GRADES = [6, 7, 8, 9, 10, 11, 12];

export async function renderVideoAdmin(view, { state, rerender }) {
  state.videoGrade ??= 12;
  const list = el('div', { class: 'list' }, el('p', { class: 'muted', text: 'Đang tải…' }));
  const gradeChips = el('div', { class: 'vb-filters', role: 'group', 'aria-label': 'Chọn khối lớp' });
  view.append(el('div', { class: 'panel' },
    el('div', { class: 'assess-head' },
      el('div', {},
        el('h3', { text: 'Video bài giảng theo khối lớp' }),
        el('p', { class: 'muted small', text: 'Video của khối nào chỉ học sinh khối đó (và phụ huynh của các em) xem được, chia theo chuyên đề. Khi đăng nhập, học sinh được báo ngay có video mới thuộc chuyên đề nào.' })),
      el('button', { class: 'btn btn-gold', type: 'button', text: '+ Thêm video', onclick: () => editVideo(null, state, rerender) })),
    el('p', { class: 'video-tip small' }, 'Mẹo: trên YouTube đặt video ở chế độ ', el('b', { text: 'Không công khai' }),
      ' (unlisted) — video không hiện trên kênh hay tìm kiếm, chỉ học sinh đúng khối mới thấy link ở đây.'),
    gradeChips,
    el('div', { class: 'section-gap' }, list)));

  const { data, error } = await sb.from('lesson_videos')
    .select('id, grade, topic, title, description, youtube_id, published, sort_order, created_at, lesson_video_views(count)');
  if (error) { list.replaceChildren(el('p', { class: 'error-text', text: errMsg(error) })); return; }
  state.videoTopics = data;
  gradeChips.append(...GRADES.map((g) => {
    const n = data.filter((v) => v.grade === g).length;
    return el('button', { class: 'vb-chip', type: 'button', 'aria-pressed': String(g === state.videoGrade),
      onclick: () => { state.videoGrade = g; rerender(); } }, `Lớp ${g}`, n ? el('span', { class: 'vb-chip-n', text: String(n) }) : null);
  }));

  const mine = data.filter((v) => v.grade === state.videoGrade);
  if (!mine.length) {
    list.replaceChildren(el('p', { class: 'muted', text: `Chưa có video nào cho lớp ${state.videoGrade}. Bấm "+ Thêm video" để thêm.` }));
    return;
  }
  list.replaceChildren(...groupByTopic(mine).map(([topic, vids]) => el('div', { class: 'video-topic' },
    el('div', { class: 'video-topic-head' }, el('h3', { text: topic }), el('span', { class: 'muted small', text: `${vids.length} video` })),
    el('div', { class: 'list' }, vids.map((v) => {
      const views = v.lesson_video_views?.[0]?.count ?? 0;
      return el('div', { class: `item video-item${v.published ? '' : ' is-hidden'}` },
        el('img', { class: 'video-item-thumb', src: thumbUrl(v.youtube_id), alt: '', loading: 'lazy' }),
        el('div', { class: 'meta' },
          el('b', { text: v.title }),
          v.description ? el('span', { class: 'small', text: v.description }) : null,
          el('span', { class: 'muted small' }, `Đăng ${dmy(v.created_at)} · ${views} lượt học sinh đã xem · `,
            el('a', { href: watchUrl(v.youtube_id), target: '_blank', rel: 'noopener', text: 'Mở trên YouTube' }),
            v.published ? null : el('span', {}, ' · ', el('span', { class: 'badge warn', text: 'Đang ẩn' })))),
        el('div', { class: 'acts' },
          el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: 'Sửa', onclick: () => editVideo(v, state, rerender) }),
          el('button', { class: 'btn btn-outline btn-sm', type: 'button', text: v.published ? 'Ẩn' : 'Hiện',
            onclick: async () => {
              const { error: e } = await sb.from('lesson_videos').update({ published: !v.published }).eq('id', v.id);
              if (e) { toast(errMsg(e), 'error'); return; }
              toast(v.published ? 'Đã ẩn video với học sinh.' : 'Video đã hiện cho học sinh.'); rerender();
            } }),
          el('button', { class: 'btn btn-danger btn-sm', type: 'button', text: 'Xóa',
            onclick: async () => {
              if (!await askConfirm(`Xóa video "${v.title}"? Học sinh lớp ${v.grade} sẽ không còn thấy video này.`)) return;
              const { error: e } = await sb.from('lesson_videos').delete().eq('id', v.id);
              if (e) { toast(errMsg(e), 'error'); return; }
              toast('Đã xóa video.'); rerender();
            } })));
    })))));
}

async function editVideo(v, state, rerender) {
  const grade = el('select', { name: 'grade' }, GRADES.map((g) => el('option', { value: String(g), text: `Lớp ${g}`, selected: g === (v?.grade ?? state.videoGrade) })));
  const dl = el('datalist', { id: 'video-topics' });
  const topic = el('input', { name: 'topic', required: true, list: 'video-topics', maxlength: '120', value: v?.topic || '',
    placeholder: 'Ví dụ: Chương 1. Ứng dụng đạo hàm' });
  // Gợi ý chuyên đề: chuyên đề video đã có + chuyên đề trong ngân hàng đề luyện tập của khối.
  let bankTopics = [];
  rpcAll(sb, 'practice_topics').then(({ data }) => { bankTopics = data || []; fillTopics(); });
  function fillTopics() {
    const g = Number(grade.value);
    const set = new Set([...(state.videoTopics || []).filter((x) => x.grade === g).map((x) => x.topic),
      ...bankTopics.filter((x) => x.grade === g).map((x) => x.topic)]);
    dl.replaceChildren(...[...set].sort(byTopic).map((t) => el('option', { value: t })));
  }
  grade.addEventListener('change', fillTopics);
  fillTopics();

  const link = el('input', { name: 'link', required: true, value: v ? watchUrl(v.youtube_id) : '', placeholder: 'Dán link YouTube, ví dụ https://youtu.be/abc123XYZ_0' });
  const preview = el('img', { class: 'video-preview', alt: 'Ảnh bìa video', hidden: true });
  const showPreview = () => { const id = youtubeId(link.value); preview.hidden = !id; if (id) preview.src = thumbUrl(id); };
  link.addEventListener('input', showPreview);
  showPreview();
  const msg = el('p', { class: 'error-text small', role: 'alert' });
  const btn = el('button', { class: 'btn btn-gold', type: 'submit', text: v ? 'Lưu' : 'Thêm video' });
  const form = el('form', { class: 'form-grid', novalidate: true },
    el('label', {}, 'Khối lớp', grade),
    el('label', {}, 'Chuyên đề', topic, dl),
    el('label', {}, 'Tên bài giảng', el('input', { name: 'title', required: true, maxlength: '200', value: v?.title || '', placeholder: 'Ví dụ: Tính đơn điệu của hàm số' })),
    el('label', {}, 'Link video YouTube', link),
    preview,
    el('label', {}, 'Giới thiệu ngắn (không bắt buộc)', el('textarea', { name: 'description', rows: '2', maxlength: '500', text: v?.description || '' })),
    el('label', {}, 'Thứ tự trong chuyên đề (số nhỏ hiện trước)', el('input', { name: 'sort_order', type: 'number', step: '1', value: String(v?.sort_order ?? 0) })),
    el('label', { class: 'check-line' }, el('input', { type: 'checkbox', name: 'published', checked: v ? v.published : true }), ' Hiện cho học sinh ngay'),
    btn, msg);
  const dlg = openDialog(v ? 'Sửa video' : 'Thêm video bài giảng', form);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const id = youtubeId(link.value);
    const row = {
      grade: Number(grade.value), topic: topic.value.trim().replace(/\s+/g, ' '), title: form.title.value.trim(),
      description: form.description.value.trim() || null, youtube_id: id,
      sort_order: Number.parseInt(form.sort_order.value, 10) || 0, published: form.published.checked,
    };
    if (!row.topic) { msg.textContent = 'Vui lòng nhập chuyên đề.'; return; }
    if (!row.title) { msg.textContent = 'Vui lòng nhập tên bài giảng.'; return; }
    if (!id) { msg.textContent = 'Link YouTube chưa đúng. Mở video trên YouTube, bấm Chia sẻ → Sao chép rồi dán vào đây.'; return; }
    btn.disabled = true;
    const { error } = v
      ? await sb.from('lesson_videos').update(row).eq('id', v.id)
      : await sb.from('lesson_videos').insert(row);
    btn.disabled = false;
    if (error) { msg.textContent = errMsg(error); return; }
    dlg.close();
    toast(v ? 'Đã lưu video.' : `Đã thêm video cho lớp ${row.grade}. Học sinh lớp ${row.grade} sẽ được báo khi đăng nhập.`);
    state.videoGrade = row.grade;
    rerender();
  });
  topic.focus();
}
