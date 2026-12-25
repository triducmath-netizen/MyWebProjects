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
//   hienLuc: (không bắt buộc) giờ video công khai trên YouTube, dạng '2026-12-09T11:00:00+07:00' —
//            trước giờ đó video tự ẩn khỏi web, đến giờ tự hiện (dùng khi video YouTube đang hẹn giờ).
//   khoi:    (không bắt buộc) các khối lớp hợp với video, ví dụ [6] hoặc [11, 12] — trang học sinh & phụ huynh
//            đưa video này lên đầu và gắn nhãn "Hợp với lớp …" cho đúng khối của con.
// Nhớ giữ dấu phẩy ở cuối mỗi dòng. Xoá dấu // ở đầu dòng mẫu để dòng đó có hiệu lực.
window.VIDEO_BAI_GIANG = [
  { youtube: 'https://youtu.be/pVvUcIHTuqo', hienLuc: '2026-12-26T18:00:00+07:00', tieuDe: 'Phương pháp học · Học sinh với AI: dùng đúng để học thật, hiểu sâu', khoi: [6, 7, 8, 9, 10, 11, 12], chuDe: 'Phương pháp học', moTa: '4 cạm bẫy khi để AI làm hộ và 3 bước dùng AI đúng cách: tự làm trước, hỏi gợi ý, tự giải lại; kèm 3 mẫu câu hỏi để lưu lại.', ngay: '26/12/2026' },
  { youtube: 'https://youtu.be/Nq6BzV55W2w', hienLuc: '2026-12-20T19:30:00+07:00', tieuDe: 'Phương pháp học · Học Toán theo thang Bloom: 6 bậc tư duy', khoi: [6, 7, 8, 9, 10, 11, 12], chuDe: 'Phương pháp học', moTa: '6 bậc tư duy Bloom (Nhớ → Sáng tạo) áp vào 2 bài Toán 6: hai tuyến xe buýt (BCNN) và lát gạch phòng học; kèm 3 câu tự hỏi sau mỗi bài khó.', ngay: '20/12/2026' },
  { youtube: 'https://youtu.be/Loey1YCshiU', hienLuc: '2026-12-12T11:00:00+07:00', tieuDe: 'Chinh phục câu chặn 10 · Câu 10 — Xác suất: bảng đèn trang trí 2 × 5', khoi: [10, 11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Nhìn theo cột trước (2 bạn chung đúng 1 cột), chọn hàng sau; cái bẫy quên điều kiện “cả hai hàng”.', ngay: '12/12/2026' },
  { youtube: 'https://youtu.be/262vTj09NvI', hienLuc: '2026-12-11T18:00:00+07:00', tieuDe: 'Chinh phục câu chặn 10 · Câu 9 — Quy tắc đếm: tô màu bảng 2 × 4 dùng đủ 4 màu', khoi: [10, 11, 12], chuDe: 'Câu chặn 10 · Quy tắc đếm', moTa: 'Tô theo cột bằng quy tắc nhân, trừ các cách thiếu màu và nhớ cộng bù theo nguyên lí bù trừ.', ngay: '11/12/2026' },
  { youtube: 'https://youtu.be/evSmLf7p5ug', hienLuc: '2026-12-11T11:00:00+07:00', tieuDe: 'Chinh phục câu chặn 10 · Câu 8 — Xác suất: tô màu bát giác đều rồi quay 90°', khoi: [10, 11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Tách 8 đỉnh thành 2 vòng độc lập qua phép quay 90°, đếm trên một vòng 4 đỉnh rồi nhân lại.', ngay: '11/12/2026' },
  { youtube: 'https://youtu.be/FQU7ZVHZwJg', tieuDe: 'Chinh phục câu chặn 10 · Câu 11 — Xác suất: ghế khách mời trong hội trường', khoi: [10, 11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Xác suất chọn 3 ghế khách mời trong hàng 25 ghế: đếm biến cố đối, dán khối ghế, nhớ trừ phần giao.', ngay: '09/12/2026' },
  { youtube: 'https://youtu.be/bTkvB0QIpIs', hienLuc: '2026-12-10T18:00:00+07:00', tieuDe: 'Toán nâng cao 10 · 11 · 12 — Xếp bóng vào túi không trùng số: cách giải khác (đi theo vòng)', khoi: [10, 11, 12], chuDe: 'Toán nâng cao · Tổ hợp', moTa: 'Đi theo mũi tên quả → túi → quả: các quả khép thành vòng, không có vòng 1 quả; với 5 quả chỉ có kiểu vòng 5 hoặc vòng 2 + vòng 3 — đếm từng kiểu rồi cộng.', ngay: '10/12/2026' },
  { youtube: 'https://youtu.be/FjW1YU9RcXs', hienLuc: '2026-12-10T11:00:00+07:00', tieuDe: 'Toán nâng cao 10 · 11 · 12 — Xếp 5 quả bóng vào 5 túi, không quả nào trùng số', khoi: [10, 11, 12], chuDe: 'Toán nâng cao · Tổ hợp', moTa: 'Chia trường hợp theo quả 1 và việc “đổi chéo”, đưa bài 5 quả về bài 3 quả và 4 quả; kèm bẫy nhân “mỗi quả bớt một túi”.', ngay: '10/12/2026' },
  { youtube: 'https://youtu.be/F944zWQ3y4w', hienLuc: '2026-12-09T18:00:00+07:00', tieuDe: 'Toán nâng cao 10 · 11 · 12 — Đếm số cách lên cầu thang 19 bậc (mỗi bước 1 hoặc 2 bậc)', khoi: [10, 11, 12], chuDe: 'Toán nâng cao · Tổ hợp', moTa: 'Nhìn bước chân cuối cùng để lập công thức truy hồi, lập bảng cộng dần và kiểm tra lại bằng tổ hợp; cẩn thận bẫy chỉ đếm tới bậc 19.', ngay: '09/12/2026' },
  { youtube: 'https://youtu.be/YYmXIDUDuqM', hienLuc: '2026-12-09T11:00:00+07:00', tieuDe: 'Toán nâng cao 10 · 11 · 12 — Xác suất Robot trên mặt phẳng tọa độ', khoi: [10, 11, 12], chuDe: 'Toán nâng cao · Xác suất', moTa: 'Robot nhấn nút 8 lần, 6 lệnh ngẫu nhiên: gom theo số lần mỗi loại lệnh, lập phương trình rồi đếm số dãy lệnh bằng tổ hợp.', ngay: '09/12/2026' },
  { youtube: 'https://youtu.be/os7bXJWSHPg', tieuDe: 'Câu chặn 10 — Nguyên lí tô màu: xác suất ghép thẻ hình chữ thập', khoi: [10, 11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Nguyên lí tô màu (quy tắc nhân) và bài xác suất ghép 5 thẻ vào hình chữ thập: tô ô giữa trước, tách trường hợp hai ô đối diện cùng số.', ngay: '08/12/2026' },
  { youtube: 'https://youtu.be/c4ghEF8JmIA', tieuDe: 'Câu chặn 10 — Nguyên lí vết dầu loang: đếm đường đi đổi hướng đúng 4 lần', khoi: [10, 11, 12], chuDe: 'Câu chặn 10 · Quy tắc đếm', moTa: 'Đếm đường đi ngắn nhất trên lưới bằng nguyên lí vết dầu loang; bài học sinh giỏi lưới 10 × 8, đổi hướng đúng 4 lần: cắt đường thành 5 đoạn rồi đếm bằng tổ hợp.', ngay: '07/12/2026' },
  { youtube: 'https://youtu.be/KzW1uRcozjA', tieuDe: 'Câu chặn 10 — Xác suất đa giác đều 24 đỉnh: tổng bình phương chia hết cho 4', khoi: [11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Điền 1–24 vào 24 đỉnh đa giác đều: đa giác có đúng 6 hình vuông rời nhau, bình phương chia 4 chỉ dư 0 hoặc 1 — chỉ cần xét chẵn lẻ.', ngay: '03/12/2026' },
  { youtube: 'https://youtu.be/UOqso3T0w7E', tieuDe: 'Câu chặn 10 — Xác suất “Điểm vàng”: 20 bóng đèn trên vòng tròn', khoi: [11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Bật ngẫu nhiên 3 trong 20 bóng đèn: mẹo “nửa đường tròn” đếm tam giác không chứa tâm, cẩn thận bẫy tam giác vuông, rồi tính xác suất qua 4 lượt độc lập.', ngay: '02/12/2026' },
  { file: 'video/huong-dan-phu-huynh.mp4', anh: 'video/huong-dan-phu-huynh.jpg', tieuDe: 'Hướng dẫn sử dụng triducmath.vn cho phụ huynh và học sinh', chuDe: 'Hướng dẫn sử dụng', moTa: 'Đăng nhập, làm bài, nộp bài, xem video bài giảng và cách phụ huynh theo dõi kết quả của con mỗi tuần.', ngay: '02/12/2026' },
  { youtube: 'https://youtu.be/V3jJlKeBdNY', tieuDe: 'Câu chặn 10 — Bài toán chia kẹo Euler', khoi: [11, 12], chuDe: 'Câu chặn 10 · Tổ hợp', moTa: 'Chia 20 cái kẹo cho 3 em bé: đếm nghiệm nguyên bằng vạch ngăn, “ít nhất” thì phát trước, “nhiều nhất” thì lấy phần bù.', ngay: '01/12/2026' },
  { file: 'video/cau-chan-10-cau-01.mp4', anh: 'video/cau-chan-10-cau-01.jpg', tieuDe: 'Câu chặn 10 — Xác suất tam giác cân trong đa giác đều 39 đỉnh', khoi: [11, 12], chuDe: 'Câu chặn 10 · Xác suất', moTa: 'Đếm tam giác cân theo đỉnh cân, trừ tam giác đều — ra xác suất chỉ trong vài bước.', ngay: '30/11/2026' },
  // { youtube: 'https://youtu.be/XXXXXXXXXXX', tieuDe: 'Phương pháp học Toán hiệu quả', chuDe: 'Phương pháp học', moTa: 'Một câu giới thiệu.', ngay: '30/11/2026' },
];

// Ẩn video chưa tới giờ công khai (hienLuc) — đến giờ tự hiện, không cần sửa lại file.
window.VIDEO_BAI_GIANG = window.VIDEO_BAI_GIANG.filter(function (v) {
  return !v.hienLuc || Date.now() >= Date.parse(v.hienLuc);
});

// Xếp video mới nhất lên đầu theo ngày đăng (rồi theo giờ hienLuc), dù dòng trong danh sách có lệch thứ tự.
// Cùng ngày, cùng giờ thì giữ nguyên thứ tự đã ghi.
(function () {
  function khoa(v) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.ngay || '');
    var ngay = m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0;
    var gio = v.hienLuc ? Date.parse(v.hienLuc) : 0;
    return [ngay, gio || 0];
  }
  window.VIDEO_BAI_GIANG = window.VIDEO_BAI_GIANG
    .map(function (v, i) { return { v: v, i: i, k: khoa(v) }; })
    .sort(function (a, b) { return (b.k[0] - a.k[0]) || (b.k[1] - a.k[1]) || (a.i - b.i); })
    .map(function (x) { return x.v; });
})();

// Link kênh YouTube của Trí Đức Math (để trống '' nếu chưa có) — hiện nút "Xem kênh YouTube".
window.KENH_YOUTUBE = 'https://www.youtube.com/@triducmath';
