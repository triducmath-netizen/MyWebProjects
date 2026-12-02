// DANH SÁCH VIDEO BÀI GIẢNG — hiện ở trang "Video bài giảng" (triducmath.vn/video-bai-giang/).
// Mọi video trong danh sách này đều CÔNG KHAI: ai vào web cũng xem được, không cần đăng nhập.
//
// Muốn thêm video: chép một dòng mẫu bên dưới, đặt lên ĐẦU danh sách, rồi sửa chữ.
// Mỗi video lấy từ MỘT trong hai nguồn:
//   file:    video tự lưu trên web — chép file .mp4 vào thư mục video-bai-giang/video/ (tên không dấu,
//            không cách), rồi ghi 'video/ten-file.mp4'; kèm ảnh bìa anh: 'video/ten-file.jpg'
//   youtube: đường link video YouTube (ví dụ "https://youtu.be/abc123XYZ_0" — dán nguyên link là được)
//   doc:     true nếu là video dọc 9:16 (web nên dùng bản ngang 16:9 → không ghi doc)
//   tieuDe:  tên bài giảng (ngắn gọn)
//   (Bài giảng THEO LỚP không ghi ở đây — vào trang giáo viên → tab "Video bài giảng" để thêm;
//    video đó chỉ học sinh đúng khối lớp xem được. Dòng nào ở đây có ghi lop sẽ bị bỏ qua.)
//   chuDe:   loạt video / chương (ví dụ "Câu chặn 10 · Xác suất", "Hàm số")
//   moTa:    một câu giới thiệu (có thể bỏ trống "")
//   ngay:    ngày đăng, dạng "ngày/tháng/năm"
//   khoi:    (không bắt buộc) các khối lớp hợp với video, ví dụ [6] hoặc [11, 12] — trang học sinh & phụ huynh
//            đưa video này lên đầu và gắn nhãn "Hợp với lớp …" cho đúng khối của con.
// Nhớ giữ dấu phẩy ở cuối mỗi dòng. Xoá dấu // ở đầu dòng mẫu để dòng đó có hiệu lực.
window.VIDEO_BAI_GIANG = [
  { youtube: 'https://youtu.be/25whF5hmR-U', tieuDe: 'Toán nâng cao lớp 10 — Giá trị nhỏ nhất của độ dài vectơ khi M chạy trên đường thẳng', khoi: [10], chuDe: 'Toán nâng cao · Lớp 10', moTa: 'Tìm min |MA + 2MB − MC| khi M chạy trên d: tìm điểm I để tổng vectơ bằng 0, đưa về 2MI rồi lấy khoảng cách — kèm bài giải mẫu và 3 bài tập tương tự.', ngay: '02/12/2026' },
  { youtube: 'https://youtu.be/0m1VN4fPVSA', tieuDe: 'Toán nâng cao lớp 10 — Tập hợp điểm thoả hệ thức tích vô hướng là đường tròn', khoi: [10], chuDe: 'Toán nâng cao · Lớp 10', moTa: 'MA·MB + MA·MC = 25: dùng trung điểm I của BC và trung điểm K của AI để đưa về MK = R — kèm bài giải mẫu và 3 bài tập tương tự.', ngay: '02/12/2026' },
  { file: 'video/huong-dan-phu-huynh.mp4', anh: 'video/huong-dan-phu-huynh.jpg', tieuDe: 'Hướng dẫn sử dụng triducmath.vn cho phụ huynh và học sinh', chuDe: 'Hướng dẫn sử dụng', moTa: 'Đăng nhập, làm bài, nộp bài, xem video bài giảng và cách phụ huynh theo dõi kết quả của con mỗi tuần.', ngay: '02/12/2026' },
  { youtube: 'https://youtu.be/NKYuPEnUvsE', tieuDe: 'Toán nâng cao lớp 6 — Chứng minh tổng lũy thừa chia hết cho 21', khoi: [6], chuDe: 'Toán nâng cao · Lớp 6', moTa: 'M = 4 + 4² + … + 4⁹⁹ chia hết cho 21: nhóm 3 số hạng, đếm số hạng, đặt thừa số chung — kèm bài giải mẫu và 3 bài tập tương tự.', ngay: '02/12/2026' },
  { youtube: 'https://youtu.be/V3jJlKeBdNY', tieuDe: 'Câu chặn 10 — Bài toán chia kẹo Euler', khoi: [11, 12], chuDe: 'Câu chặn 10 · Tổ hợp', moTa: 'Chia 20 cái kẹo cho 3 em bé: đếm nghiệm nguyên bằng vạch ngăn, “ít nhất” thì phát trước, “nhiều nhất” thì lấy phần bù.', ngay: '01/12/2026' },
  { file: 'video/cau-chan-10-cau-01.mp4', anh: 'video/cau-chan-10-cau-01.jpg', tieuDe: 'Câu chặn 10 — Xác suất tam giác cân trong đa giác đều 39 đỉnh', khoi: [11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Đếm tam giác cân theo đỉnh cân, trừ tam giác đều — ra xác suất chỉ trong vài bước.', ngay: '30/11/2026' },
  // { youtube: 'https://youtu.be/XXXXXXXXXXX', tieuDe: 'Phương pháp học Toán hiệu quả', chuDe: 'Phương pháp học', moTa: 'Một câu giới thiệu.', ngay: '30/11/2026' },
];

// Link kênh YouTube của Trí Đức Math (để trống '' nếu chưa có) — hiện nút "Xem kênh YouTube".
window.KENH_YOUTUBE = 'https://www.youtube.com/@triducmath';
