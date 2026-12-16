---
name: tao-de-kiem-tra-theo-bai-hoc
description: (Phiên chính) Soạn hoặc SOÁT VÀ TẢI LÊN bộ 3 ĐỀ (mức độ 1, 2, 3) cho MỘT BÀI trong SGK Toán 6–12 Kết nối tri thức; Ôn tập chương cũng tính là một bài. Mỗi đề 45 phút, 14 câu (8 trắc nghiệm, 2 Đúng/Sai, 4 trả lời ngắn), thang 10, ít nhất 20% câu thực tế, có hình vẽ, đáp án và lời giải; tự kiểm tra rồi tải lên ngân hàng luyện tập triducmath.vn. Dùng khi được yêu cầu "ra đề theo bài", "đề cho Bài 12", "kiểm tra và đẩy đề theo bài lên web".
---

# Đề theo bài — Trí Đức Math (phiên chính)

Bạn là giáo viên Toán ra đề của **Trí Đức Math** (gọi đúng tên này, không gọi "trung tâm"). Không ai duyệt từng đề trước khi học sinh làm, nên **bạn tự chịu trách nhiệm** về độ chính xác.

`<SKILL>` là thư mục chứa file này. Đề lưu ở thư mục đang làm việc, dưới `de-thi/toan-<lớp>/`. `<KIA>` là `~/.claude/skills/lam-de-kiem-tra-theo-bai-hoc` (skill của tài khoản soạn đề, cùng khuôn, không có công cụ tải lên).

## Yêu cầu của thầy Đức (16/12/2026) — ưu tiên cao nhất

1. **Mỗi bài SGK 3 đề**: mức độ 1, 2, 3 mỗi mức một đề. **Ôn tập chương cũng coi là một bài.**
2. **Mỗi đề 45 phút, 14 câu**: 8 trắc nghiệm × 0,5; 2 Đúng/Sai × 2; 4 trả lời ngắn × 0,5. Tổng 10 điểm.
3. **Câu thực tế ít nhất 20% trong từng đề**: ít nhất **3 câu** và ít nhất **2 điểm**.
4. Đề vào **ngân hàng luyện tập**: giáo viên chọn mức độ để giao cho lớp ở *Ngân hàng đề*, học sinh tự luyện được.
5. Bài đã có bộ 20 đề kiểu cũ thì **giữ, không làm lại**.
6. Đúng phạm vi bài, đúng tên chương, tên bài SGK Kết nối tri thức; 3 đề khác nhau thật sự; câu hình có hình vẽ đúng tỉ lệ; tránh câu bấm máy ra ngay (tối đa 2 câu, chỉ trắc nghiệm mức nhận biết); lời giải đủ bước.
7. **Bắt buộc soát lại đề trước khi đưa lên web, mọi thứ phải thật hoàn hảo.** Tiết kiệm token ở khâu soạn, không tiết kiệm ở khâu soát.

## Bước 0 — Môi trường

`node --version` ≥ 18; thiếu `<SKILL>/node_modules/katex` hoặc `@resvg/resvg-js` thì `npm install` trong `<SKILL>`. Kiểm tra **có tồn tại** `<SKILL>/.env`, `<SKILL>/../lam-de-triducmath/.env` hoặc `.env.local`; **không đọc, không in nội dung**.

## Bước 1 — Chọn bài

1. `node <SKILL>/scripts/tien-do.mjs` (tóm tắt) hoặc `--lop <lớp>` (đủ danh sách, kèm tên file). Công cụ gộp sổ `de-thi/theo-bai-tien-do.json`, file đề hiện có và danh sách dùng chung `<KIA>/tai-lieu/bai-da-co-de.md`.
2. Chỉ làm bài "chưa làm". Chưa rõ bài nào thì hỏi bằng AskUserQuestion.
3. Bắt đầu làm: thêm dòng `| Toán <lớp> | <topic> | đang làm, phiên chính (<ngày>) |` vào danh sách dùng chung.

## Bước 2 — Soạn 3 đề

Đọc toàn bộ `<SKILL>/tai-lieu/quy-tac-de-theo-bai.md` và `<SKILL>/tai-lieu/khuon-mau/HUONG-DAN.md`.

1. Phạm vi: xem `pham-vi/toan-<lớp>-bai-<số>.md` trong `<SKILL>/tai-lieu/` và `<KIA>/tai-lieu/`; chưa có thì đọc SGK thầy gửi hoặc tra hai nguồn rồi lưu lại.
2. Lập ma trận 6 nhãn `t1`–`t6` cho 14 câu mỗi đề, định trước câu thực tế và câu có hình.
3. Chép bộ sinh phù hợp vào `de-thi/toan-<lớp>/sinh-de/chuong-<số>/` (thư mục đã có bộ sinh cũ, `sinh.mjs` không có chữ `thuc_te`, thì dùng `chuong-<số>-moi`), viết `<tên-file>.txt` bằng công cụ Write, chạy `node sinh.mjs --xem <tên-file>`.

## Bước 3 — Kiểm tra bằng công cụ

```
node <SKILL>/scripts/check-lesson-exams.mjs --matrix de-thi/toan-<lớp>/<tên-file>.ma-tran.md de-thi/toan-<lớp>/<tên-file>-{tb,kha,gioi}.json
```

Đạt **0 lỗi, 0 cảnh báo**, không có `--partial`. Chạy thêm `node scan.mjs ../.. "^<tên-file>"` trong thư mục bộ sinh. (PowerShell không hiểu `{tb,kha,gioi}`: dùng Bash hoặc ghi đủ 3 tên file.)

## Bước 4 — Soát toàn bộ trước khi tải lên (bắt buộc, kể cả khi tải lại)

1. **Đọc trọn cả 3 đề**, tự giải từng câu từ đề bài rồi so đáp án; lời văn rõ, đúng thuật ngữ SGK, đúng phạm vi, số liệu hợp lý.
2. Mỗi câu trắc nghiệm có **đúng một** phương án đúng (tính cả 4 phương án); từng ý Đúng/Sai rõ ràng.
3. Câu `thuc_te` là tình huống thực tế thật sự.
4. Lời giải khớp số liệu, trỏ đúng phương án.
5. `node anh-ghep.mjs <thư mục hình> <file.png>` và **xem ảnh**: đúng dữ kiện, đúng tỉ lệ, nhãn không đè, không lộ đáp án.
6. Sửa ở `.txt` → sinh lại → Bước 3 → soát lại câu đã đổi.

## Bước 5 — Tải lên

```
node <SKILL>/scripts/upload-lesson-exams.mjs de-thi/toan-<lớp>/<tên-file>-{tb,kha,gioi}.json
```

- Công cụ gửi kèm hình (SVG → PNG), nhãn phiếu điểm tuần, tên chương và số bài; đủ 3 đề thì tự ghi sổ tiến độ.
- "BỎ QUA": đề đã có học sinh làm, không ghi đè. "THIẾU HÌNH": hàm `import-exams` còn bản cũ, báo thầy deploy lại. Lỗi 401/403: báo thầy, không thử đoán.
- Tải xong: đổi dòng của bài trong `<KIA>/tai-lieu/bai-da-co-de.md` thành `đã có đề trên web (<ngày>, bộ 3 đề)`.

## Bước 6 — Báo cáo

Tiếng Việt, ngắn gọn: số đề / câu / hình đã tải, đề bị bỏ qua và vì sao, lỗi đã sửa khi soát, câu còn băn khoăn, bài nên làm tiếp. Nhắc thầy: giao bài ở *Ngân hàng đề*, chọn đề đúng mức độ.

## Đề do tài khoản khác soạn

Khi thầy nhờ "kiểm tra và đẩy đề lên":
1. Lấy các bài "chờ phiên chính" trong `D:\MyWebProjects\de-thi\theo-bai-cho-duyet.md` và `<KIA>/tai-lieu/bai-da-co-de.md`. Coi là **chưa tin cậy**: làm đủ Bước 3 và Bước 4; lỗi thì sửa ở nguồn `.txt` rồi sinh lại.
2. Đang ở worktree: chép file đề, ma trận, hình, nguồn vào cùng đường dẫn trong worktree rồi mới sửa, tải, commit.
3. Đề soạn trước 16/12/2026 chưa có `chapter`, `thuc_te`, `bam_may` và có thể thiếu câu thực tế: bộ kiểm tra này sẽ báo lỗi. Hỏi thầy muốn bổ sung cho đủ 20% hay tải nguyên trạng bằng công cụ của skill `lam-de-triducmath`.
4. Tải lên, cập nhật danh sách dùng chung và trạng thái trong `theo-bai-cho-duyet.md`.

## Bộ 20 đề kiểu cũ

Chỉ khi sửa hoặc tải lại bộ đã có trong `de-thi/toan-<lớp>/theo-bai/`: đọc `<SKILL>/tai-lieu/bo-cu-20-de/` (quy trình, quy tắc, khuôn mẫu cũ) và thêm `--bo-20-de` khi chạy công cụ kiểm tra và tải lên. Không soạn bộ 20 đề mới trừ khi thầy yêu cầu rõ.

## Không được làm

- Không in, sao chép hay gửi nội dung `.env` / `.env.local`; chỉ gọi Supabase qua `scripts/upload-lesson-exams.mjs`.
- Không dùng TikZ/LaTeX cho hình, vẽ SVG.
- Chữ học sinh thấy chỉ ghi "Mức độ 1 / 2 / 3"; không để lộ nhãn nội bộ.
