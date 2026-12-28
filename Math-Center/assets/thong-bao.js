// THÔNG BÁO CỦA LỚP — dải màu kem ngay dưới thanh menu trang chủ (nghỉ lễ, đổi lịch…).
//
// Muốn đăng thông báo mới: sửa chữ bên dưới, rồi đổi số ?v=... của thong-bao.js trong index.html.
// Muốn gỡ ngay: đổi thành  window.THONG_BAO = null;
//   ngay, thang: số trên tờ lịch (dùng khi không có thiệp)
//   thiep:       (không bắt buộc) ảnh thiệp ngang gồm 2 nửa trái – phải; bấm vào để xem to
//                anh: ảnh lớn, anhNho: ảnh thu nhỏ, moTa: nội dung thiệp cho người dùng trình đọc màn hình
//   tieuDe:      câu ngắn
//   noiDung:     nghỉ khi nào, học lại khi nào
//   link, nhan:  (không bắt buộc) trang mở khi bấm và chữ của liên kết
//   hienTu, hienDen: thời gian hiện; hết giờ dải thông báo tự ẩn
window.THONG_BAO = {
  ngay: '01',
  thang: 'Tháng 1',
  tieuDe: 'Nghỉ Tết Dương lịch 2027',
  noiDung: 'Nghỉ từ thứ Năm 31/12/2026 đến hết Chủ nhật 03/01/2027. Các lớp học lại từ thứ Hai 04/01/2027.',
  thiep: {
    anh: 'assets/thiep-tet-2027.webp',
    anhNho: 'assets/thiep-tet-2027-nho.webp',
    nhan: 'Xem thư chúc Tết',
    moTa: 'Thư chúc Tết của Trí Đức Math. Chúc mừng năm mới 2027. Kính gửi quý phụ huynh và các em học sinh, Trí Đức Math trân trọng cảm ơn quý phụ huynh đã tin tưởng, đồng hành và cảm ơn các em đã cố gắng trong suốt năm 2026. Năm mới bình an, mỗi ngày tiến bộ! Kính chúc quý phụ huynh và gia đình một năm mới mạnh khoẻ, hạnh phúc! Chúc các em học tốt và luôn tự tin với môn Toán! Nghỉ Tết Dương lịch 31/12 – 03/01, thứ Năm đến hết Chủ nhật. Ngày đi học lại: 04/01, thứ Hai.',
  },
  hienTu: '2026-12-28T00:00:00+07:00',
  hienDen: '2027-01-04T21:00:00+07:00',
};

(function () {
  const t = window.THONG_BAO;
  const box = document.getElementById('thong-bao');
  const now = Date.now();
  if (!box || !t || !t.tieuDe) return;
  if ((t.hienTu && now < Date.parse(t.hienTu)) || (t.hienDen && now >= Date.parse(t.hienDen))) return;

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const row = mk('div', 'container notice-inner');
  let dlg = null, openCard = null;
  if (t.thiep) {
    dlg = mk('dialog', 'notice-dialog');
    dlg.setAttribute('aria-label', t.thiep.nhan);
    const close = mk('button', 'notice-close', 'Đóng');
    close.type = 'button';
    close.addEventListener('click', () => dlg.close());
    // Hai nửa thiệp: máy tính ghép liền nhau, điện thoại xếp trên – dưới cho dễ đọc
    const card = mk('div', 'notice-card');
    card.setAttribute('role', 'img');
    card.setAttribute('aria-label', t.thiep.moTa || t.tieuDe);
    dlg.append(close, card);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    openCard = () => {
      if (!card.children.length) { // chỉ tải ảnh lớn khi mở
        for (const side of ['left', 'right']) {
          const im = mk('img', side);
          im.alt = '';
          im.src = t.thiep.anh;
          card.append(im);
        }
      }
      dlg.showModal();
    };
    const thumb = mk('button', 'notice-thumb');
    thumb.type = 'button';
    thumb.setAttribute('aria-label', t.thiep.nhan);
    const im = mk('img');
    im.alt = '';
    im.width = 320; im.height = 229;
    im.src = t.thiep.anhNho || t.thiep.anh;
    thumb.append(im);
    thumb.addEventListener('click', openCard);
    row.append(thumb);
  } else if (t.ngay) {
    const cal = mk('div', 'notice-cal');
    cal.setAttribute('aria-hidden', 'true'); // ngày đã có trong nội dung
    cal.append(mk('span', 'notice-month', t.thang), mk('span', 'notice-day', t.ngay));
    row.append(cal);
  }
  const text = mk('div', 'notice-text');
  text.append(mk('h2', '', t.tieuDe), mk('p', '', t.noiDung));
  row.append(text);
  if (dlg) {
    const b = mk('button', 'notice-link', t.thiep.nhan);
    b.type = 'button';
    b.addEventListener('click', openCard);
    row.append(b);
    box.append(dlg);
  } else if (t.link) {
    const a = mk('a', 'notice-link', t.nhan || 'Xem');
    a.href = t.link;
    row.append(a);
  }
  box.append(row);
  box.hidden = false;
})();
