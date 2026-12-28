// Trang Công khai thông tin dạy thêm: chỉ cần menu điện thoại và năm ở chân trang.
(function () {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('menu');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Mở menu' : 'Đóng menu');
    menu.classList.toggle('open', !open);
  });
  document.getElementById('year').textContent = new Date().getFullYear();
})();
