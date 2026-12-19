import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY, PARENT_EMAIL_DOMAIN } from './config.js';

export const configured = !SUPABASE_URL.includes('YOUR-') && !SUPABASE_ANON_KEY.includes('YOUR-');

// ---------- Ghi nhớ đăng nhập ----------
// Có ghi nhớ: phiên đăng nhập lưu trong localStorage (giữ sau khi đóng trình duyệt).
// Không ghi nhớ: lưu trong sessionStorage (tự đăng xuất khi đóng trình duyệt).
// Mật khẩu KHÔNG bao giờ được lưu ở đây — việc đó để trình duyệt tự đề nghị lưu.
const REMEMBER_KEY = 'tdm-remember';
export function getRemember() {
  try { return localStorage.getItem(REMEMBER_KEY) !== '0'; } catch { return true; }
}
export function setRemember(on) {
  try { localStorage.setItem(REMEMBER_KEY, on ? '1' : '0'); } catch { /* bỏ qua */ }
}
const authStorage = {
  getItem(k) {
    try { return (getRemember() ? localStorage : sessionStorage).getItem(k); } catch { return null; }
  },
  setItem(k, v) {
    try {
      const keep = getRemember();
      (keep ? localStorage : sessionStorage).setItem(k, v);
      (keep ? sessionStorage : localStorage).removeItem(k);
    } catch { /* bỏ qua */ }
  },
  removeItem(k) {
    try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch { /* bỏ qua */ }
  },
};
// ---------- Tự làm mới phiên khi máy chủ báo "JWT expired" ----------
// Thẻ đăng nhập (JWT) chỉ sống 1 giờ. Supabase tự làm mới trước khi hết hạn, nhưng việc đó dựa vào
// đồng hồ của máy: máy học sinh chạy chậm giờ, máy ngủ/khóa màn hình giữa giờ làm bài, hoặc tab bị
// trình duyệt cho "ngủ" thì thẻ cũ vẫn bị gửi đi và máy chủ từ chối ("JWT expired") — học sinh không
// nộp được bài. Ở đây: gặp lỗi đó thì buộc làm mới phiên rồi gửi lại yêu cầu đúng một lần.
// Chỉ áp dụng cho dữ liệu (rest/storage/functions), không cho /auth/v1 để tránh vòng lặp.
let refreshing = null;
async function fetchWithJwtRetry(input, init = {}) {
  const res = await fetch(input, init);
  if (![400, 401, 403].includes(res.status) || !sb) return res;
  const url = typeof input === 'string' ? input : (input?.url || String(input));
  if (!/\/(rest|storage|functions)\/v1\//.test(url)) return res;
  let body = '';
  try { body = await res.clone().text(); } catch { return res; }
  if (!/jwt expired|PGRST301|PGRST303/i.test(body)) return res;
  refreshing ||= sb.auth.refreshSession().finally(() => { refreshing = null; });
  let token = null;
  try { token = (await refreshing)?.data?.session?.access_token || null; } catch { /* trả lỗi gốc */ }
  if (!token) return res;
  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}

export const sb = configured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { storage: authStorage, persistSession: true, autoRefreshToken: true },
    global: { fetch: fetchWithJwtRetry },
  })
  : null;

// Đăng xuất. Nếu phiên trên máy đã hỏng (hết hạn, không làm mới được) thì Supabase báo lỗi
// và không xóa phiên — khi đó tự xóa phiên trên máy rồi tải lại trang.
export async function logout() {
  let ok = false;
  try { ok = !(await sb.auth.signOut()).error; } catch { /* xử lý bên dưới */ }
  if (ok) return;
  try {
    for (const store of [localStorage, sessionStorage]) {
      Object.keys(store).filter((k) => /^sb-.+-auth-token/.test(k)).forEach((k) => store.removeItem(k));
    }
  } catch { /* bỏ qua */ }
  location.reload();
}

// Nhớ email / mã học sinh lần đăng nhập trước (không phải mật khẩu).
export function rememberedLogin(kind) {
  try { return localStorage.getItem(`tdm-login-${kind}`) || ''; } catch { return ''; }
}
export function saveLogin(kind, value, remember) {
  try {
    if (remember) localStorage.setItem(`tdm-login-${kind}`, value);
    else localStorage.removeItem(`tdm-login-${kind}`);
  } catch { /* bỏ qua */ }
}

// Ô mật khẩu có nút Hiện/Ẩn.
export function passwordField(label, attrs) {
  const input = el('input', { type: 'password', ...attrs });
  const btn = el('button', {
    type: 'button', class: 'pw-toggle', 'aria-pressed': 'false', 'aria-label': 'Hiện mật khẩu', text: 'Hiện',
    onclick: () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Ẩn' : 'Hiện';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      input.focus();
    },
  });
  return el('label', {}, label, el('div', { class: 'pw-wrap' }, input, btn));
}

// Ô "Ghi nhớ đăng nhập".
export function rememberCheckbox() {
  return el('label', { class: 'remember' },
    el('input', { type: 'checkbox', name: 'remember', checked: getRemember() }),
    el('span', {}, 'Ghi nhớ đăng nhập trên máy này',
      el('small', { class: 'muted', text: 'Bỏ chọn nếu dùng máy tính chung.' })));
}
export const BUCKET = 'tdm';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Tạo phần tử an toàn: mọi chữ đi qua textContent, không dùng innerHTML với dữ liệu người dùng.
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (k in node && typeof v !== 'string') node[k] = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export function codeToEmail(code) {
  return `${code.trim().toLowerCase()}@${PARENT_EMAIL_DOMAIN}`;
}

// Phụ huynh đăng nhập bằng số điện thoại (đổi thành email nội bộ) hoặc email thật.
export const PHONE_EMAIL_DOMAIN = 'ph.triducmath.vn';
export function phoneToEmail(raw) {
  let d = String(raw).trim().replace(/[\s.\-()]/g, '');
  if (d.startsWith('+84')) d = '0' + d.slice(3);
  else if (/^84\d{9}$/.test(d)) d = '0' + d.slice(2);
  return /^0\d{9}$/.test(d) ? `${d}@${PHONE_EMAIL_DOMAIN}` : null;
}
// Ô đăng nhập chung: email → giữ nguyên; số điện thoại → email nội bộ; còn lại → mã học sinh.
export function loginToEmail(raw) {
  const s = String(raw || '').trim();
  if (s.includes('@')) return s.toLowerCase();
  return phoneToEmail(s) || codeToEmail(normalizeCode(s));
}
// Hiển thị tên đăng nhập: email nội bộ của số điện thoại → số điện thoại.
export function displayLogin(email) {
  const e = String(email || '');
  return e.endsWith('@' + PHONE_EMAIL_DOMAIN) ? e.split('@')[0] : e;
}

export function normalizeCode(code) {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

// Thứ Hai của tuần chứa ngày d (theo giờ máy).
export function mondayOf(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  return x;
}

export function toISODate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function weekLabel(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + 6);
  const f = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}`;
  return `Tuần ${f(start)} – ${f(end)}/${end.getFullYear()}`;
}

export function fmtNum(n) {
  if (n == null || n === '') return '—';
  return Number(n).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
}

export function fmtDateTime(ts) {
  return new Date(ts).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

// Mật khẩu ngẫu nhiên dễ đọc (bỏ các ký tự dễ nhầm như 0/O, 1/l/I).
export function randomPassword(len = 10) {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  return [...buf].map((n) => chars[n % chars.length]).join('');
}

// Thu nhỏ ảnh chụp điện thoại trước khi tải lên (tối đa 1800px, JPEG).
export async function prepareFile(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const max = 1800;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) { bmp.close?.(); return file; }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close?.();
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

// Kho file chỉ nhận các loại này, tối đa 10 MB mỗi file
// (khớp storage.buckets 'tdm' trong supabase/migrations/20261122000000_parent_portal.sql).
export const MAX_UPLOAD_MB = 10;
const DOC = 'application/msword';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', DOC, DOCX];
const TYPE_BY_EXT = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', doc: DOC, docx: DOCX };
// Ô chọn file đề bài / bài làm: ảnh, PDF, Word.
export const FILE_ACCEPT = 'image/*,application/pdf,.pdf,.doc,.docx,' + DOC + ',' + DOCX;
// Tên loại file theo đuôi đường dẫn trong kho.
export function fileKind(path) {
  if (/\.pdf$/i.test(path)) return 'PDF';
  if (/\.docx?$/i.test(path)) return 'Word';
  return 'ảnh';
}

// Loại file thật: một số máy (Android, Zalo, ổ mạng) gửi file PDF/ảnh với type rỗng hoặc lạ.
function fileType(file) {
  if (ALLOWED_TYPES.includes(file.type)) return file.type;
  if (file.type === 'image/jpg' || file.type === 'image/pjpeg') return 'image/jpeg';
  const ext = (file.name.match(/\.(\w+)$/)?.[1] || '').toLowerCase();
  return TYPE_BY_EXT[ext] || file.type || '';
}

export function extOf(file) {
  const t = fileType(file);
  if (t === 'application/pdf') return 'pdf';
  if (t === DOC) return 'doc';
  if (t === DOCX) return 'docx';
  if (t === 'image/png') return 'png';
  if (t === 'image/webp') return 'webp';
  return 'jpg';
}

// Tải file lên kho riêng tư, trả về đường dẫn.
export async function uploadTo(folder, file) {
  const f = await prepareFile(file);
  const type = fileType(f);
  if (!ALLOWED_TYPES.includes(type)) {
    throw new Error(`File "${file.name}" không đúng định dạng. Chỉ nhận ảnh (JPG, PNG, WEBP), PDF hoặc Word (.doc, .docx). Ảnh HEIC của iPhone hãy đổi sang JPG.`);
  }
  if (f.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`File "${file.name}" nặng ${(f.size / 1024 / 1024).toFixed(1)} MB, vượt quá ${MAX_UPLOAD_MB} MB. Hãy nén PDF hoặc chia thành nhiều file nhỏ hơn.`);
  }
  const path = `${folder}/${crypto.randomUUID()}.${extOf(f)}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, f, { contentType: type, upsert: false });
  if (error) throw error;
  return path;
}

export async function signedUrls(paths) {
  if (!paths.length) return [];
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrls(paths, 3600);
  if (error) throw error;
  return data.map((d) => ({ path: d.path, url: d.signedUrl, pdf: d.path.endsWith('.pdf'), kind: fileKind(d.path) }));
}

// ---------- Thông báo nhỏ ----------
export function toast(msg, type = 'ok') {
  let box = $('.toasts');
  if (!box) { box = el('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }); document.body.append(box); }
  const t = el('div', { class: `toast ${type}`, text: msg });
  box.append(t);
  setTimeout(() => t.remove(), type === 'error' ? 6000 : 3500);
}

export function errMsg(e) {
  const m = e?.message || String(e);
  if (/Invalid login credentials/i.test(m)) return 'Thông tin đăng nhập không đúng.';
  if (/duplicate key.*code/i.test(m)) return 'Mã học sinh này đã tồn tại.';
  if (/duplicate key/i.test(m)) return 'Dữ liệu bị trùng.';
  if (/row-level security|permission denied/i.test(m)) return 'Bạn không có quyền thực hiện việc này.';
  if (/jwt expired|PGRST30[13]|refresh token/i.test(m)) return 'Phiên đăng nhập đã hết hạn. Hãy tải lại trang và đăng nhập lại (bài đang làm vẫn được giữ trên máy)';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Mất kết nối mạng. Vui lòng thử lại.';
  if (/exceeded the maximum allowed size|Payload too large/i.test(m)) return 'File quá lớn (tối đa 10 MB mỗi file).';
  if (/mime type .* is not supported|invalid_mime_type/i.test(m)) return 'File không đúng định dạng. Chỉ nhận ảnh (JPG, PNG, WEBP), PDF hoặc Word.';
  return m;
}

// ---------- Hộp thoại ----------
export function openDialog(title, body, { wide = false } = {}) {
  const dlg = el('dialog', { class: `dlg${wide ? ' wide' : ''}` },
    el('div', { class: 'dlg-head' },
      el('h3', { text: title }),
      el('button', { class: 'icon-btn', 'aria-label': 'Đóng', onclick: () => dlg.close(), text: '×' })),
    el('div', { class: 'dlg-body' }, body));
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
  return dlg;
}

// Xem ảnh / PDF trong hộp thoại.
// Hộp xác nhận ngay trong trang (thay cho confirm() của trình duyệt — một số trình duyệt
// hoặc ứng dụng chặn hộp thoại gốc, khiến bấm Xóa không có tác dụng). Trả về true/false.
export function askConfirm(message, { ok } = {}) {
  const danger = /^(Xóa|Gỡ)/.test(message);
  return new Promise((resolve) => {
    let answer = false;
    const dlg = openDialog('Xác nhận', el('div', { class: 'form-grid' },
      el('p', { text: message }),
      el('div', { class: 'row' },
        el('button', { class: `btn ${danger ? 'btn-danger' : 'btn-gold'}`, type: 'button', text: ok || (danger ? message.split(' ')[0] : 'Đồng ý'),
          onclick: () => { answer = true; dlg.close(); } }),
        el('button', { class: 'btn btn-outline', type: 'button', text: 'Hủy', onclick: () => dlg.close() }))));
    dlg.addEventListener('close', () => resolve(answer));
  });
}

// Sao chép chữ. Một số trình duyệt/ứng dụng chặn navigator.clipboard → dùng cách cũ (execCommand).
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* thử cách cũ */ }
  const ta = el('textarea', { readonly: true, style: 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0' });
  ta.value = text;
  (document.querySelector('dialog[open]') || document.body).append(ta);
  ta.focus(); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

// Khung tin nhắn (xem và tự bôi đen được) + nút "Sao chép để gửi qua Zalo".
export function copyBox(text) {
  const box = el('textarea', { class: 'copy-box', readonly: true, rows: String(Math.min(9, text.split('\n').length + 1)) });
  box.value = text;
  const btn = el('button', { class: 'btn btn-gold', type: 'button', text: 'Sao chép để gửi qua Zalo', onclick: async () => {
    if (await copyText(text)) { btn.textContent = 'Đã sao chép ✓ — dán vào Zalo'; return; }
    box.focus(); box.select();
    toast('Máy không cho tự sao chép. Tin nhắn đã được bôi đen: bấm Ctrl+C (điện thoại: giữ ngón tay → Sao chép).', 'error');
  } });
  return el('div', { class: 'form-grid' }, box, btn);
}

// Xem file đề / bài làm ngay trong trang: ảnh hiện trực tiếp, PDF vẽ từng trang
// (trình duyệt điện thoại không hiện được PDF nhúng), file Word chỉ tải về
// (trình duyệt không vẽ được công thức MathType trong Word).
// intro: phần đầu hộp thoại (ví dụ tuần, điểm tối đa) — không bắt buộc.
export async function showFiles(title, paths, intro = null) {
  const body = el('div', { class: 'gallery' }, el('p', { class: 'muted', text: 'Đang tải đề…' }));
  openDialog(title, el('div', {}, intro, body), { wide: true });
  try {
    const files = await signedUrls(paths);
    const many = files.length > 1;
    body.replaceChildren(...files.map((f, i) => {
      const label = many ? `File ${i + 1} — ` : '';
      if (f.kind === 'Word') {
        return el('div', { class: 'file-card' },
          el('p', { text: `${label}File Word: bấm để tải về và mở bằng Word (hoặc ứng dụng Word trên điện thoại).` }),
          el('a', { class: 'btn btn-navy btn-sm', href: f.url, target: '_blank', rel: 'noopener', text: 'Tải file Word' }));
      }
      if (f.kind === 'PDF') {
        const pages = el('div', { class: 'pdf-pages' }, el('p', { class: 'muted', text: 'Đang mở PDF…' }));
        renderPdf(pages, f.url, `${title} — ${label}trang`);
        return el('div', { class: 'file-card' },
          el('div', { class: 'file-card-head' },
            el('span', { class: 'muted small', text: `${label}PDF` }),
            el('a', { class: 'btn btn-outline btn-sm', href: f.url, target: '_blank', rel: 'noopener', text: 'Mở / tải PDF' })),
          pages);
      }
      return el('a', { href: f.url, target: '_blank', rel: 'noopener', title: 'Mở ảnh cỡ lớn' },
        el('img', { src: f.url, alt: `${title} — ${label}ảnh`, loading: 'lazy' }));
    }));
  } catch (e) {
    body.replaceChildren(el('p', { class: 'error-text', text: errMsg(e) }));
  }
}

const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/';
let pdfjsLib = null;
async function renderPdf(box, url, alt) {
  try {
    if (!pdfjsLib) {
      pdfjsLib = await import(PDFJS + 'pdf.min.mjs');
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
    }
    const pdf = await pdfjsLib.getDocument({ url }).promise;
    box.replaceChildren();
    const width = Math.min(box.clientWidth || 900, 900);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (width / base.width) * ratio });
      const canvas = el('canvas', { class: 'pdf-page', role: 'img', 'aria-label': `${alt} ${n}` });
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      box.append(canvas);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    }
  } catch (e) {
    console.warn('Không vẽ được PDF', e);
    box.replaceChildren(el('p', { class: 'muted', text: 'Không hiện được PDF trong trang. Bấm "Mở / tải PDF" để xem.' }));
  }
}

export function notConfiguredNotice(root) {
  root.replaceChildren(el('div', { class: 'panel narrow-panel' },
    el('h2', { text: 'Chưa kết nối máy chủ' }),
    el('p', { text: 'Cổng thông tin chưa được cấu hình. Quản trị viên cần điền địa chỉ và khóa Supabase vào file portal/config.js.' })));
}

// Mã liên kết hiển thị dạng ABCD-EFGH cho dễ đọc.
export function formatLinkCode(c) {
  const x = String(c || '').toUpperCase();
  return x.length === 8 ? `${x.slice(0, 4)}-${x.slice(4)}` : x;
}
