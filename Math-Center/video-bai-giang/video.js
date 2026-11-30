// Trang Video bài giảng (công khai, không cần đăng nhập): kho video dùng chung + bài giảng theo lớp, mở video trong khung xem.
(function () {
  // Menu trên điện thoại
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('menu');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Mở menu' : 'Đóng menu');
    menu.classList.toggle('open', !open);
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  // Lấy mã video từ mọi dạng link YouTube (watch?v=, youtu.be/, shorts/, embed/, live/) hoặc mã trần
  function youtubeId(link) {
    const s = String(link || '').trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/);
    return m ? m[1] : null;
  }
  // Bỏ dấu để tìm kiếm không phân biệt dấu ("ham so" khớp "Hàm số")
  const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  const videos = (window.VIDEO_BAI_GIANG || [])
    .map((v, i) => ({ ...v, yt: youtubeId(v.youtube), file: String(v.file || '').trim(), lop: Number(v.lop) || 0, key: String(i) }))
    .filter((v) => (v.yt || v.file) && v.tieuDe);

  const channel = String(window.KENH_YOUTUBE || '').trim();
  if (/^https:\/\//.test(channel)) {
    const a = document.getElementById('vb-channel');
    a.href = channel;
    a.hidden = false;
  }

  // Video có "lop" (6–12) → mục "Bài giảng theo lớp"; không có lớp → "Kho video dùng chung".
  const q = document.getElementById('vb-q');
  const filters = document.getElementById('vb-filters');
  const LOPS = [6, 7, 8, 9, 10, 11, 12];
  let lopChon = 'all';

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  [['all', 'Tất cả']].concat(LOPS.map((l) => [String(l), 'Lớp ' + l])).forEach(([val, label]) => {
    const b = el('button', 'vb-chip', label);
    b.type = 'button';
    b.dataset.val = val;
    const n = videos.filter((v) => v.lop && (val === 'all' || v.lop === Number(val))).length;
    if (n) b.appendChild(el('span', 'vb-chip-n', String(n)));
    b.setAttribute('aria-pressed', String(val === lopChon));
    filters.appendChild(b);
  });
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('.vb-chip');
    if (!b) return;
    lopChon = b.dataset.val;
    filters.querySelectorAll('.vb-chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  q.addEventListener('input', render);

  function card(v) {
    const b = el('button', 'vb-card' + (v.doc ? ' vb-card-doc' : ''));
    b.type = 'button';
    b.dataset.key = v.key;
    const thumb = el('span', 'vb-thumb');
    const src = v.anh || (v.yt ? 'https://i.ytimg.com/vi/' + v.yt + '/hqdefault.jpg' : '');
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      thumb.appendChild(img);
    }
    const play = el('span', 'vb-play');
    play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
    thumb.appendChild(play);
    b.appendChild(thumb);
    const body = el('span', 'vb-body');
    const meta = el('span', 'vb-meta');
    if (v.lop) meta.appendChild(el('span', 'tag', 'Lớp ' + v.lop));
    if (v.chuDe) meta.appendChild(el('span', 'vb-topic', v.chuDe));
    if (meta.childNodes.length) body.appendChild(meta);
    body.appendChild(el('span', 'vb-title', v.tieuDe));
    if (v.moTa) body.appendChild(el('span', 'vb-desc', v.moTa));
    if (v.ngay) body.appendChild(el('span', 'vb-date', v.ngay));
    b.appendChild(body);
    return b;
  }

  function fill(gridId, noneId, list, emptyText) {
    document.getElementById(gridId).replaceChildren(...list.map(card));
    const none = document.getElementById(noneId);
    none.hidden = list.length > 0;
    none.textContent = emptyText;
  }

  function render() {
    const kw = fold(q.value.trim());
    const match = (v) => !kw || fold(v.tieuDe + ' ' + (v.chuDe || '') + ' ' + (v.moTa || '')).includes(kw);
    const chung = videos.filter((v) => !v.lop && match(v));
    const theoLop = videos.filter((v) => v.lop && (lopChon === 'all' || v.lop === Number(lopChon)) && match(v));
    fill('vb-grid-chung', 'vb-none-chung', chung,
      kw ? 'Không có video nào khớp từ khoá.' : 'Video đang được cập nhật — các em quay lại sau nhé!');
    const tenLop = lopChon === 'all' ? '' : ' lớp ' + lopChon;
    fill('vb-grid-lop', 'vb-none-lop', theoLop,
      kw ? 'Không có bài giảng' + tenLop + ' nào khớp từ khoá.' : 'Bài giảng' + tenLop + ' đang được thầy cô chuẩn bị — sắp có!');
  }
  render();

  // Khung xem video
  const modal = document.getElementById('vb-modal');
  const player = document.getElementById('vb-player');
  let lastFocus = null;
  function openVideo(key) {
    const v = videos.find((x) => x.key === key);
    if (!v) return;
    lastFocus = document.activeElement;
    document.getElementById('vb-modal-title').textContent = v.tieuDe;
    document.getElementById('vb-modal-desc').textContent = v.moTa || '';
    let f;
    if (v.file) {
      f = document.createElement('video');
      f.src = v.file;
      if (v.anh) f.poster = v.anh;
      f.controls = true;
      f.autoplay = true;
      f.playsInline = true;
      f.preload = 'metadata';
      f.setAttribute('controlsList', 'nodownload');
    } else {
      f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + v.yt + '?autoplay=1&rel=0';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
    }
    f.title = v.tieuDe;
    player.replaceChildren(f);
    modal.classList.toggle('doc', !!v.doc);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('vb-close').focus();
  }
  function closeVideo() {
    modal.hidden = true;
    player.replaceChildren();
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.getElementById('main').addEventListener('click', (e) => {
    const c = e.target.closest('.vb-card');
    if (c) openVideo(c.dataset.key);
  });
  document.getElementById('vb-close').addEventListener('click', closeVideo);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeVideo(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });
})();
