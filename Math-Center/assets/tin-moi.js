// TIN MỚI TRÊN WEBSITE — hiện ở khung "Mới trên website" đầu trang chủ.
//
// Muốn thêm tin: chép một dòng bên dưới, đặt lên ĐẦU danh sách, rồi sửa chữ.
//   tieuDe: câu ngắn (khoảng 10–15 chữ)
//   moTa:   một câu giải thích thêm (có thể bỏ trống "")
//   ngay:   ngày đưa lên, dạng "ngày/tháng/năm"; hoặc "Sắp có" nếu chưa ra mắt
//   link:   trang muốn mở khi bấm vào (ví dụ "phu-huynh/", "giao-vien/", "#lich-hoc")
//   nhan:   chữ trên nút (ví dụ "Vào làm bài", "Xem")
//   hienLuc: (không bắt buộc) giờ bắt đầu hiện tin, dạng '2026-12-09T11:00:00+07:00' — trước giờ đó tin tự ẩn
// Nhớ giữ dấu phẩy ở cuối mỗi dòng.
window.TIN_MOI = [
  { tieuDe: 'Video mới: Học sinh với AI — dùng thế nào cho đúng?', hienLuc: '2026-12-26T18:00:00+07:00', moTa: '3 bước dùng AI để giỏi lên: tự làm trước, hỏi gợi ý sau, tự giải lại ở cuối; kèm 3 mẫu câu hỏi để lưu lại.', ngay: '26/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Học Toán theo thang Bloom', hienLuc: '2026-12-20T19:30:00+07:00', moTa: 'Cách học để không bí khi đề đổi số: 6 bậc tư duy, ví dụ Toán 6 và 3 câu tự hỏi sau mỗi bài khó.', ngay: '20/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Chinh phục câu chặn 10 — Câu 8, 9, 10', hienLuc: '2026-12-11T11:00:00+07:00', moTa: 'Bát giác đều quay 90°, tô màu bảng 2 × 4 dùng đủ 4 màu và bảng đèn trang trí 2 × 5 — kèm cái bẫy hay gặp. Video lên dần 11–12/12.', ngay: '11/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Chinh phục câu chặn 10 — Câu 11: ghế khách mời', moTa: 'Chọn 3 ghế trong hàng 25 ghế: đếm biến cố đối, dán khối ghế, nhớ trừ phần giao.', ngay: '09/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: 4 bài Toán nâng cao 10 · 11 · 12 — tổ hợp và xác suất', hienLuc: '2026-12-09T11:00:00+07:00', moTa: 'Robot trên mặt phẳng tọa độ, cầu thang 19 bậc và bài xếp bóng vào túi (2 cách giải) — kèm bẫy hay gặp và bài tập tương tự. Video lên dần 09–10/12.', ngay: '08/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Câu chặn 10 — Nguyên lí tô màu', moTa: 'Ghép 5 thẻ vào hình chữ thập: tô ô kề nhiều nhất trước, kèm cái bẫy hai ô đối diện có thể cùng số.', ngay: '08/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Câu chặn 10 — Nguyên lí vết dầu loang', moTa: 'Đi từ A đến C trên lưới 10 × 8, đổi hướng đúng 4 lần — cắt đường thành 5 đoạn là đếm gọn, kèm cái bẫy quên trường hợp đi lên trước.', ngay: '07/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Câu chặn 10 — Xác suất đa giác đều 24 đỉnh', moTa: 'Tổng bình phương chia hết cho 4 — nhìn đúng tính chẵn lẻ là cả bài gọn lại, kèm cái bẫy quên chọn hình vuông.', ngay: '03/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: Câu chặn 10 — Xác suất “Điểm vàng” 20 bóng đèn', moTa: 'Mẹo “nửa đường tròn” đếm tam giác không chứa tâm mà không cần vẽ, kèm bẫy tam giác vuông.', ngay: '02/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Video mới: 2 bài Toán nâng cao lớp 10 về Vectơ', moTa: 'Dành cho học sinh lớp 10 (đăng nhập để xem). Tập hợp điểm bằng tích vô hướng và giá trị nhỏ nhất của độ dài vectơ — kèm bài giải mẫu và bài tập tương tự.', ngay: '02/12/2026', link: 'phu-huynh/', nhan: 'Đăng nhập để xem' },
  { tieuDe: 'Video mới: Toán nâng cao lớp 6 — Chia hết của tổng lũy thừa', moTa: 'Dành cho học sinh lớp 6 (đăng nhập để xem). Vì sao 4 + 4² + … + 4⁹⁹ chia hết cho 21? Nhóm số hạng và đặt thừa số chung, kèm bài tập tương tự.', ngay: '02/12/2026', link: 'phu-huynh/', nhan: 'Đăng nhập để xem' },
  { tieuDe: 'Video mới: Câu chặn 10 — Bài toán chia kẹo Euler', moTa: 'Đếm nghiệm nguyên bằng vạch ngăn, kèm cái bẫy hay mất điểm.', ngay: '01/12/2026', link: 'video-bai-giang/', nhan: 'Xem video' },
  { tieuDe: 'Tài khoản phụ huynh: tự đăng ký, theo dõi các con', moTa: 'Nhận mã liên kết từ giáo viên, đăng ký bằng số điện thoại hoặc email và xem kết quả của tất cả các con.', ngay: '24/11/2026', link: 'phu-huynh/', nhan: 'Đăng ký' },
  { tieuDe: 'Trang giáo viên có mục Ngân hàng đề', moTa: 'Thầy cô xem và sửa câu hỏi, đáp án, lời giải của các đề luyện tập.', ngay: '24/11/2026', link: 'giao-vien/', nhan: 'Trang giáo viên' },
  { tieuDe: 'Ngân hàng đề Toán 6 – Số nguyên: 10 đề luyện tập', moTa: 'Ba mức độ 1, 2, 3 — học sinh làm trực tuyến, nộp bài là có điểm và lời giải.', ngay: '23/11/2026', link: 'phu-huynh/', nhan: 'Vào luyện đề' },
  { tieuDe: 'Làm bài trực tuyến: trắc nghiệm, Đúng/Sai, trả lời ngắn', moTa: 'Học sinh làm bài thầy cô giao ngay trên web, bài được chấm tự động.', ngay: '23/11/2026', link: 'phu-huynh/', nhan: 'Đăng nhập' },
  { tieuDe: 'Lịch học năm 2026 – 2027 cho lớp 6 đến lớp 12', moTa: 'Áp dụng từ ngày 01/07/2026.', ngay: '22/11/2026', link: '#lich-hoc', nhan: 'Xem lịch học' },
];

// Ẩn tin chưa tới giờ (hienLuc) — đến giờ tự hiện.
window.TIN_MOI = window.TIN_MOI.filter(function (t) {
  return !t || !t.hienLuc || Date.now() >= Date.parse(t.hienLuc);
});
