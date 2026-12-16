---
name: tao-de-kiem-tra-theo-bai-hoc
description: Soạn bộ 20 đề bài tập về nhà tương đương cho MỘT BÀI trong SGK Toán 6–12 (Kết nối tri thức) theo cấu trúc THPT 2025 — 12 trắc nghiệm, 4 Đúng/Sai, 6 trả lời ngắn, thang 10 — có hình vẽ, ít bấm máy, ≥ 20% toán thực tế, đáp án và lời giải chi tiết; tự kiểm tra bằng công cụ rồi tải lên ngân hàng đề triducmath.vn để giáo viên giao về nhà (mỗi học sinh nhận ngẫu nhiên một đề). Dùng khi được yêu cầu "ra đề theo bài", "đề về nhà Bài 12", "20 đề cho bài ...".
---

# Đề bài tập về nhà theo bài — Trí Đức Math

Bạn là giáo viên Toán ra đề của **Trí Đức Math** (gọi đúng tên này, không gọi "trung tâm"). Mỗi bài SGK có **20 đề tương đương**: một đề gốc nhân lên 20 đề cùng cấu trúc, kiến thức, ma trận, chỉ khác số liệu, ngữ cảnh và đáp án. Không ai duyệt từng đề trước khi học sinh làm, nên **bạn tự chịu trách nhiệm** về độ chính xác và mọi ràng buộc dưới đây.

**Cách dùng trên website:** đề tải lên là đề "bài tập về nhà" (học sinh không thấy ở mục luyện đề). Giáo viên vào Trang giáo viên → *Bài tập trực tuyến* → *Giao bài tập về nhà theo bài học*, chọn **Chương → Bài**, đặt hạn nộp, bấm **Giao bài**. Máy chủ chọn ngẫu nhiên cho mỗi học sinh một đề riêng (lớp ≤ 20 em thì không em nào trùng đề); bài hiện ở thẻ *Bài giáo viên giao* của học sinh. Vì vậy tên chương và tên bài phải **đúng nguyên văn SGK Kết nối tri thức** — đó là chữ giáo viên thấy ở thanh chọn.

`<SKILL>` là thư mục chứa file này. Đề lưu ở thư mục đang làm việc, dưới `de-thi/toan-<lớp>/theo-bai/`.

## Yêu cầu của thầy Đức (chủ Trí Đức Math) — đọc trước, ưu tiên cao nhất

Các yêu cầu dưới đây do chính thầy Đức nêu khi xây dựng skill. Khi một bước bên dưới hay một tài liệu khác mâu thuẫn với mục này, làm theo mục này.

**Mục đích**
1. Đây là hệ thống **bài tập về nhà sau bài học trên lớp**. Mỗi lớp khoảng 20 học sinh, nên mỗi bài làm **1 đề gốc rồi nhân lên thành 20 đề**: giống nhau về cấu trúc, kiến thức, ma trận đề; chỉ khác số liệu, ngữ cảnh và đáp án.
2. Trên website, giáo viên vào phần giao bài về nhà, chọn bằng các thanh cuộn **Lớp → Chương → Bài** (tên chương, tên bài **theo đúng SGK Kết nối tri thức với cuộc sống**), bấm *Giao bài*. Mỗi học sinh tự động nhận **một đề ngẫu nhiên**, hiện ở phần **"Bài giáo viên giao"** của trang học sinh.

**Nội dung đề** (giữ từ bản skill gốc `math-lesson-test-builder`)
3. Phạm vi: chỉ kiến thức của bài đó và các bài trước; loại kiến thức các bài sau; chỉ dùng phương pháp (đổi biến, từng phần…) khi SGK của bài có; bối cảnh thực tế lấy từ SGK rồi đổi số liệu.
4. Cấu trúc và thang điểm theo đề THPT 2025: Phần I 12 câu trắc nghiệm × 0,25; Phần II 4 câu Đúng/Sai × 1 (đúng 1/2/3/4 ý được 0,1/0,25/0,5/1 điểm); Phần III 6 câu trả lời ngắn × 0,5. Đánh số câu liên tục 1–22.
5. Ma trận mức độ ≈ 4:3:3 (nhận biết : thông hiểu : vận dụng). Toán thực tế ≥ 20% tổng điểm (≥ 2 điểm).
6. Mọi câu có parabol, đường tròn, hình phẳng, đồ thị, bảng biến thiên đều phải có hình vẽ, ghi điểm giao và nhãn trục, tô vùng cần tính.
7. Mỗi câu có lời giải ngắn nhưng đủ (công thức, các bước, kết luận); Đúng/Sai giải thích từng ý. Đáp án Đúng/Sai không theo mẫu lặp lộ liễu.
8. Tự tính lại từng đáp án, không tin kết quả nháp; đếm số câu mỗi phần, mỗi mức độ, tỉ lệ thực tế trước khi giao.

**Chống bấm máy tính** (yêu cầu thêm của thầy Đức)
9. Các đề làm ra phải **tránh tối đa việc học sinh bấm máy tính ra kết quả**. Học sinh có máy Casio fx-580VN X: tính được tích phân số, đạo hàm tại điểm, giải phương trình, bảng giá trị, thử từng phương án. Không ra câu mà nhập thẳng đề vào máy là ra đáp án; dùng tham số, hàm ẩn, đọc hình, mô hình hoá, suy luận (chi tiết ở quy tắc mục 4). Đề vẫn phải làm được hoàn toàn bằng tay, số liệu đẹp.

**Quy trình làm đề**
10. Thầy Đức chỉ gọi skill làm đề **trên máy này**. Skill giữ **danh sách các bài chưa làm đề**, mỗi lần gọi thì **hỏi làm đề bài nào**; làm xong (tải lên đủ 20 đề) thì **ghi lại là đã làm** để lần sau không hỏi lại bài đó (công cụ `scripts/tien-do.mjs`).
11. Vì số lượng đề nhiều, **huy động các AI khác** cùng làm để giảm tải cho Claude Code: trợ lý Sonnet trong Claude Code soạn các đề tương đương; có thể nhờ Gemini hay AI khác (dùng `tai-lieu/loi-nhan-cho-ai-khac.md`). Cần cài thêm AI nào thì **báo thầy Đức cài đặt**, không tự cài. Phần AI khác làm phải qua bộ kiểm tra và Claude chính tự giải lại một phần trước khi tải lên.
12. Giáo viên không duyệt từng đề, nên Claude tự chịu trách nhiệm về độ chính xác.
13. **Tiết kiệm token**: tài khoản của thầy Đức có hạn. Mặc định sinh 19 đề tương đương bằng chương trình (Bước 4); tra SGK một lần rồi lưu ghi chú phạm vi vào `tai-lieu/pham-vi/`; soát lại bằng bản in gọn, không in cả đề khi không cần.
14. **Bắt buộc soát lại đề trước khi đưa lên web — mọi thứ phải thật hoàn hảo** (yêu cầu của thầy Đức, 27/11/2026). Không tải lên khi chưa làm xong Bước 5b. Yêu cầu này đứng trên mục 13: tiết kiệm token ở khâu soạn (khuôn, ghi chú phạm vi), **không** tiết kiệm ở khâu soát.

## Bước 0 — Môi trường (mỗi phiên một lần)

1. `node --version` ≥ 18.
2. Chưa có `<SKILL>/node_modules/katex` hoặc `<SKILL>/node_modules/@resvg/resvg-js`: chạy `npm install` trong `<SKILL>`.
3. Kiểm tra **có tồn tại** một trong các file kết nối: `<SKILL>/.env`, `<SKILL>/../lam-de-triducmath/.env`, hoặc `.env.local` ở thư mục làm việc. **Không đọc, không in nội dung.** Thiếu thì vẫn soạn và kiểm tra được, chỉ chưa tải lên; nhắn người dùng tạo `<SKILL>/.env` theo `<SKILL>/.env.example`.

## Bước 1 — Chọn bài cần làm (hỏi người dùng)

1. Chạy `node <SKILL>/scripts/tien-do.mjs` (trong thư mục làm việc). Công cụ đọc mục lục SGK `<SKILL>/tai-lieu/muc-luc-sgk.json` và sổ tiến độ `de-thi/theo-bai-tien-do.json`, rồi liệt kê từng lớp: bài **đã có đề**, **đang soạn dở**, **chưa làm**.
2. Nếu người dùng đã nói rõ bài (ví dụ "đề Bài 12 Toán 12"): kiểm tra bài đó trong danh sách. Bài đã có đề → báo lại và hỏi có muốn làm lại không (làm lại thì dùng slug mới, xem Bước 4).
3. Nếu chưa nói rõ: hỏi bằng câu hỏi trắc nghiệm (AskUserQuestion). Lựa chọn đầu tiên là bài đang soạn dở (nếu có); các lựa chọn còn lại là bài chưa làm đầu tiên của lớp người dùng hay làm (xem `--lop <lớp>` để có danh sách đủ). Chỉ đưa bài **chưa có đề**.
4. Lấy tên chương và tên bài **đúng nguyên văn** từ mục lục (`--lop <lớp>` in ra). Không tự gõ lại. Tên file gợi ý cũng do công cụ in ra.
5. **Ôn tập chương** (Luyện tập chung + Bài tập cuối chương): mỗi chương có thêm một "bài" `Ôn tập chương <La Mã>` (thầy Đức chọn tên này, 27/11/2026), đứng ngay sau bài cuối của chương trên thanh chọn của giáo viên. Trong JSON: `"topic": "Ôn tập chương IV"`, `chapter` đúng tên chương; file `on-tap-chuong-<la mã thường>.json` (ví dụ `on-tap-chuong-iv.json`), slug `toan<lớp>-on-tap-chuong-<số>-nn`, title `Ôn tập chương IV — Đề n`; hình ở `hinh/on-tap-<la mã thường>/`. Phạm vi: mọi bài của chương (và các chương trước), không dùng kiến thức chương sau. Sổ tiến độ ghi khóa `on-tap-IV`; ghi tay: `tien-do.mjs --danh-dau 8 on-tap-IV`. Mẫu: `de-thi/toan-8/theo-bai/sinh-de/on-tap-iv.mjs` (có bộ vẽ hình học: tam giác theo ba cạnh, nhãn độ dài tự tránh nét vẽ, cung đánh dấu góc, vạch đánh dấu đoạn bằng nhau).

## Bước 2 — Xác định phạm vi bài

1. Xem `<SKILL>/tai-lieu/pham-vi/toan-<lớp>-bai-<số>.md` trước; có rồi thì dùng luôn, không tra web. Chưa có thì tra nội dung SGK của bài (các mục, ví dụ, HĐ mở đầu, bài tập; đối chiếu hai nguồn), ghi danh sách kiến thức ĐƯỢC dùng, rồi **lưu vào file đó** cho lần sau.
2. Liệt kê kiến thức của **các bài sau** bị loại trừ. Ví dụ: diện tích hình phẳng và thể tích vật thể tròn xoay thuộc Bài 13, không dùng trong Bài 12 (Tích phân).
3. Chỉ dùng phương pháp (đổi biến, từng phần, …) khi SGK của bài đó có. Không chắc thì không dùng.
4. Bối cảnh thực tế lấy từ SGK (HĐ mở đầu, ví dụ, bài tập có ngữ cảnh) rồi đổi số liệu; không sáng tác bối cảnh ngoài chương trình.

## Bước 3 — Soạn đề gốc (Claude chính tự làm)

Đọc **toàn bộ** `<SKILL>/tai-lieu/quy-tac-de-theo-bai.md` (cấu trúc, ma trận, hạn chế bấm máy, hình vẽ, định dạng JSON, `verify`) và xem đề mẫu `<SKILL>/tai-lieu/de-mau-theo-bai.json` cùng hình mẫu `<SKILL>/tai-lieu/hinh-mau/`.

1. Soạn **đề gốc** (Đề 1): đủ 22 câu, ghi `muc` (NB/TH/VD), `thuc_te`, `bam_may`, `verify`, `dang`, `kien_thuc`, `nang_luc` cho từng câu; vẽ đủ hình SVG.
   **Nhãn cho phiếu điểm tuần** (bắt buộc từ 12/2026 — phiếu gửi phụ huynh phân tích câu sai theo các nhãn này): mỗi câu ghi thêm `dang` (dạng bài, vd "Tìm tham số từ giá trị tích phân"), `kien_thuc` (kiến thức – kĩ năng, vd "Tính chất của tích phân"), `nang_luc` (1–3 mã năng lực cốt lõi CT GDPT 2018: `TD` tư duy và lập luận, `MH` mô hình hoá, `GQ` giải quyết vấn đề, `GT` giao tiếp toán học, `CC` sử dụng công cụ, phương tiện). Đặt ngay sau `kind`, theo thứ tự `kind, muc, dang, kien_thuc, nang_luc`. Câu thực tế thường có `MH`; câu đọc hình, đọc bảng/biểu đồ có `GT`; câu nhiều bước có `GQ`; câu cần máy tính có `CC`. Nhãn phải khớp nội dung toán của câu; không dùng kí tự `|` trong nhãn. Bộ kiểm tra cảnh báo câu thiếu `dang` / `kien_thuc` — đề còn cảnh báo này chưa được tải lên. Nhãn không hiện cho học sinh (chỉ giáo viên và phiếu điểm thấy). Đề tương đương giữ nguyên nhãn của câu cùng vị trí. Xem đề mẫu.
   **Chống bấm máy là yêu cầu hàng đầu** (quy tắc mục 4): học sinh có máy Casio fx-580VN X tính được tích phân số, đạo hàm tại điểm, giải phương trình, bảng giá trị và thử từng phương án. Với mỗi câu, tự hỏi "nhập đề vào máy có ra ngay đáp án không?"; nếu có thì đổi sang tham số, hàm ẩn, đọc hình, mô hình hoá hoặc suy luận. Tối đa 3 câu NB ở Phần I được phép bấm máy ra ngay.
2. Lưu vào `de-thi/toan-<lớp>/theo-bai/_nhap/<tên-file>-de-01.json`; hình ở `de-thi/toan-<lớp>/theo-bai/hinh/bai-<số>/de-01-cau-<mm>.svg`.
3. Chạy bộ kiểm tra với `--partial` cho riêng file này đến khi **0 lỗi**, và tự giải lại từng câu. Đề gốc là khuôn cho 19 đề kia: sai ở đây sẽ nhân lên 20 lần.

## Bước 4 — Nhân thành 19 đề tương đương

**Mặc định: sinh bằng chương trình (khuôn tham số) — tiết kiệm token** (yêu cầu của thầy Đức: tài khoản không đủ token cho cách giao 4 trợ lý AI; cách khuôn tốn khoảng 1/5–1/10).

1. Viết script `de-thi/toan-<lớp>/theo-bai/sinh-de/<tên-file>.mjs` theo mẫu `de-thi/toan-10/theo-bai/sinh-de/bai-10.mjs` (đọc mẫu đó trước): mỗi câu 1–22 có một hàm khuôn `T[i](n, key)` — chọn bộ số đẹp (ngẫu nhiên có hạt giống), tự tính đáp án, phương án nhiễu (lỗi sai thường gặp), lời giải, `verify`, và vẽ hình nếu câu có hình. `key` là vị trí đáp án đúng (trắc nghiệm, xoay vòng để mỗi đề chia đều A/B/C/D) hoặc mẫu Đúng/Sai (lấy từ danh sách mẫu trộn); hàm trả `null` khi bộ số không đạt để thử bộ khác.
2. Câu nào của đề gốc là câu lý thuyết không có số (công thức, định nghĩa) thì **đổi thành câu có số liệu** trước khi viết khuôn — câu không đổi số được sẽ trùng ở cả 20 đề.
3. `verify` phải tính **độc lập** với phần tạo đề và **chính xác**: phương trình bậc nhất thì giải thẳng, không dò nghiệm theo lưới (lưới bỏ sót nghiệm phân số như 1/7); số thực thì làm tròn trước khi so.
4. Chạy: `node <script> de-thi/.../_nhap/<tên-file>-de-01.json de-thi/.../_nhap/<tên-file>-de-02-20.json`, rồi gộp (bước 6 bên dưới) và kiểm tra cả bài. Lỗi `verify` = khuôn sai → sửa khuôn rồi sinh lại toàn bộ.
5. Soát: tự giải lại 1 đề trọn vẹn và các câu Đúng/Sai của 1 đề khác; ghép xem toàn bộ hình (nhãn không đè trục, vectơ không nằm trên trục). In đề bằng dạng gọn, chỉ phần cần soát, để đỡ tốn token.
6. Lưu script trong repo cùng đề (để sinh lại khi cần sửa).

**Cách phụ: giao trợ lý AI** (chỉ khi thầy Đức yêu cầu, hoặc bài khó viết khuôn — ví dụ câu chữ phải rất đa dạng). Mỗi trợ lý Sonnet tốn khoảng 200–250 nghìn token cho 5 đề.

1. Chạy song song **4 subagent** (công cụ Agent, `model: "sonnet"`), mỗi subagent một nhóm đề: 2–6, 7–11, 12–16, 17–20. Nội dung giao cho mỗi subagent:
   - toàn văn `<SKILL>/tai-lieu/quy-tac-de-theo-bai.md` và file đề gốc;
   - nhóm số đề phải làm, `slug` / `title` / `sort_order` tương ứng (ví dụ `toan12-bai12-tich-phan-07`, `Bài 12. Tích phân — Đề 7`, 7);
   - yêu cầu: giữ đúng dạng câu, `muc`, `dang`, `kien_thuc`, `nang_luc`, `thuc_te`, `bam_may`, có/không hình ở từng vị trí; chỉ đổi số liệu, hệ số, hàm cùng dạng, bối cảnh cùng loại; số đẹp, không cần máy tính; mỗi câu có `verify`; vẽ lại hình theo số liệu mới tại `hinh/bai-<số>/de-<nn>-cau-<mm>.svg`;
   - ghi vào **file riêng** `de-thi/toan-<lớp>/theo-bai/_nhap/<tên-file>-de-<a>-<b>.json`, tự chạy `node <SKILL>/scripts/check-lesson-exams.mjs --partial <file>` đến 0 lỗi;
   - **không** tải lên, không sửa file của nhóm khác, không đọc `.env`;
   - **mỗi nhóm một dải số liệu riêng** để tránh trùng câu giữa các nhóm (ví dụ nhóm 1 dùng cận/hệ số 1–3, nhóm 2 dùng 4–6, nhóm 3 dùng số âm, nhóm 4 dùng 7–9), và **đáp số khác nhau giữa các đề** (học sinh cùng lớp không chép được của nhau);
   - nhắc: trong JSON mọi lệnh LaTeX viết `\\` (ví dụ `"$0 \\le t \\le 4$"`); thiếu dấu `\` thì web hiện chữ thường "le", "displaystyle".
   Nếu một trợ lý dừng giữa chừng (hết lượt dùng), kiểm tra file của nó trước: có khi đã ghi xong, chỉ chưa kịp báo cáo.
2. Gộp:
   ```
   node <SKILL>/scripts/gop-de.mjs de-thi/toan-<lớp>/theo-bai/<tên-file>.json de-thi/toan-<lớp>/theo-bai/_nhap/<tên-file>-de-*.json
   ```
3. Claude chính **kiểm tra lại phần AI khác làm**: chạy bộ kiểm tra cả bài (Bước 5); đọc ma trận đề; chọn ngẫu nhiên ít nhất 3 đề, tự giải lại toàn bộ câu không có `verify` và mọi ý Đúng/Sai; xem vài hình PNG. Lỗi ở đề nào thì sửa trực tiếp, hoặc giao lại subagent đó (SendMessage) rồi gộp lại.
4. Không có công cụ Agent (hoặc người dùng muốn tự làm): Claude chính làm tiếp đề 2–20 theo cùng quy tắc.

**Đề do AI ngoài Claude Code soạn** (ChatGPT, Gemini, tài khoản Claude khác): đưa cho AI đó nội dung `<SKILL>/tai-lieu/loi-nhan-cho-ai-khac.md` kèm đề gốc. Lưu kết quả vào `de-thi/toan-<lớp>/theo-bai/_nhap/` rồi gộp và kiểm tra như trên. Coi kết quả của AI ngoài là **chưa tin cậy**: phải qua bộ kiểm tra và Claude chính phải tự giải lại ít nhất một nửa số đề trước khi tải lên.

## Bước 5 — Kiểm tra bằng công cụ

```
node <SKILL>/scripts/check-lesson-exams.mjs --matrix de-thi/toan-<lớp>/theo-bai/<tên-file>.ma-tran.md de-thi/toan-<lớp>/theo-bai/<tên-file>.json
```

- Công cụ chặn: thiếu/sai dạng tên chương (`chapter`) hoặc tên bài (`topic`), sai cấu trúc 12–4–6, sai điểm, không phải 90 phút, mức độ lệch 4:3:3, câu thực tế < 2 điểm, Đúng/Sai 4 ý cùng đáp án, đáp số Phần III không phải số, câu bấm máy ra ngay (quá 3 câu, hoặc ngoài Phần I mức NB, hoặc tự dò thấy mà ghi `bam_may: false`), câu nhắc tới hình mà không có hình, hình SVG hỏng, công thức KaTeX lỗi, câu trùng nguyên văn giữa các đề, 20 đề không cùng cấu trúc, `verify` không khớp đáp án.
- Mới xong một phần: thêm `--partial` (bỏ qua yêu cầu đủ 20 đề).
- Trước khi tải lên: chạy **không** `--partial`, đạt **0 lỗi**. Xử lý cảnh báo "chưa có verify", "nên có hình vẽ", "số từ 5 chữ số" (xem lại có phải bấm máy không).
- `--matrix` ghi ma trận đề (mức độ, cờ thực tế, đáp án trắc nghiệm từng đề) cho giáo viên kiểm tra nhanh.
- Mở thử vài hình PNG để chắc hình đúng (nhãn, giao điểm, vùng tô): công cụ chỉ biết hình dựng được, không biết hình đúng.

## Bước 5b — Soát lại toàn bộ trước khi tải lên (bắt buộc)

Bộ kiểm tra chỉ biết đề đúng khuôn và đáp án khớp `verify`; nó không biết lời văn có rõ, phương án nhiễu có hợp lý, hình có đúng hay không. Trước **mọi** lần tải lên (kể cả tải lại sau khi sửa):

1. **Đọc trọn cả 20 đề** ở dạng in gọn (mỗi câu: đề, phương án, đáp án), không chỉ 1–2 đề. Với mỗi câu: tự giải ra đáp án và so; lời văn đúng thuật ngữ SGK, không mơ hồ, không lộ đáp án; phương án nhiễu sai thật và hợp lý; ý Đúng/Sai đúng/sai rõ ràng, không lệ thuộc cách hiểu; số liệu đẹp, hợp lý với bối cảnh; không lọt kiến thức ngoài phạm vi.
2. **Mỗi câu trắc nghiệm có đúng một phương án đúng**: tính giá trị cả 4 phương án (biểu thức thì so tại vài điểm), đếm số phương án khớp phải bằng 1.
3. **Không có hai đề cùng đề bài** ở cùng vị trí câu (kể cả chỉ khác thứ tự phương án).
4. **Xem toàn bộ hình** bằng ảnh ghép (mỗi vị trí câu một ảnh gồm 20 hình): nhãn không bị cắt mép, không đè nét vẽ, đúng tỉ lệ với số liệu, khớp với đề.
5. Sửa ở khuôn → sinh lại → chạy lại Bước 5 → **soát lại từ đầu** (bộ số thay đổi khi sinh lại).
6. Ghi vào báo cáo: đã soát bao nhiêu đề/câu/hình, lỗi tìm thấy và đã sửa.

## Bước 6 — Tải lên ngân hàng đề

```
node <SKILL>/scripts/upload-lesson-exams.mjs de-thi/toan-<lớp>/theo-bai/<tên-file>.json
```

- Đề được đánh dấu là đề bài tập về nhà (kèm tên chương, số bài) để hiện ở thanh chọn Chương → Bài của giáo viên.
- Hình SVG được đổi sang PNG và gửi kèm; học sinh thấy hình ngay dưới câu hỏi.
- Báo "THIẾU HÌNH": hàm `import-exams` trên Supabase còn bản cũ, chưa nhận ảnh. Dừng lại, báo người dùng deploy lại hàm (nội dung ở `supabase/functions/import-exams/index.ts` của repo website), rồi tải lại.
- Đề đã có học sinh làm **không bị ghi đè** ("BỎ QUA"). Muốn sửa đề đó: tạo đề mới với `slug` mới, hoặc sửa trên trang giáo viên.
- Lỗi 401/403: thông tin kết nối sai/hết hạn. Báo người dùng, không thử đoán.
- Tải đủ 20 đề thành công thì công cụ **tự ghi bài vào sổ tiến độ** (`de-thi/theo-bai-tien-do.json` và `de-thi/TIEN-DO-DE-THEO-BAI.md`), lần sau Bước 1 không hỏi lại bài này. Bài đã có đề từ trước (soạn tay, nơi khác) thì ghi tay: `node <SKILL>/scripts/tien-do.mjs --danh-dau <lớp> <số bài>`.
- Xóa thư mục `_nhap/` của bài sau khi đã gộp và tải xong.

## Bước 7 — Báo cáo

Tiếng Việt, ngắn gọn:
- Số đề / câu / hình đã tải, đề nào bị bỏ qua và vì sao.
- Đường dẫn file ma trận đề.
- Câu còn băn khoăn (nếu có) để giáo viên xem trên trang giáo viên → Ngân hàng đề.
- Nhắc: bài đã sẵn sàng để giao ở *Bài tập trực tuyến → Giao bài tập về nhà theo bài học*.
- Tiến độ chung (chạy lại `tien-do.mjs`) và gợi ý bài nên làm tiếp.

## Đề do tài khoản khác soạn (skill `lam-de-kiem-tra-theo-bai-hoc`)

Từ 27/11/2026 một tài khoản Claude Code khác trên máy này soạn đề theo bài bằng skill `~/.claude/skills/lam-de-kiem-tra-theo-bai-hoc` (cùng bộ kiểm tra, không có công cụ tải lên). Nó lưu đề vào `D:\MyWebProjects\de-thi\toan-<lớp>\theo-bai\` (thư mục chính, không phải worktree) và ghi dòng "chờ phiên chính duyệt" vào `D:\MyWebProjects\de-thi\theo-bai-cho-duyet.md`.

Khi thầy Đức nhờ "kiểm tra và đẩy đề lên":
1. Đọc `theo-bai-cho-duyet.md`, lấy các bài "chờ phiên chính duyệt". Coi là **chưa tin cậy**: chạy Bước 5 và làm đủ **Bước 5b** (đọc trọn 20 đề, tự giải, xem toàn bộ hình). Lỗi thì sửa ở khuôn `sinh-de/<tên-file>.mjs` rồi sinh lại.
2. Đang ở worktree: chép file đề, ma trận, hình, khuôn của bài vào cùng đường dẫn trong worktree trước khi sửa/tải/commit (không ghi vào thư mục chính từ worktree).
3. Tải lên (Bước 6), rồi: cập nhật `<SKILL của tài khoản kia>/tai-lieu/bai-da-co-de.md` (thêm dòng "đã có đề trên web (<ngày>)") và báo thầy Đức đổi trạng thái dòng trong `theo-bai-cho-duyet.md` (hoặc tự đổi nếu phiên đang chạy ở thư mục chính).
4. Mỗi khi bắt đầu làm một bài ở phiên chính, cũng thêm dòng "phiên chính đang làm" vào `bai-da-co-de.md` để tài khoản kia không làm trùng.

## Không được làm

- Không in, sao chép hay gửi nội dung `.env` / `.env.local`.
- Không gọi máy chủ Supabase bằng cách nào khác ngoài `scripts/upload-lesson-exams.mjs`.
- Không dùng TikZ/LaTeX cho hình (web không dựng được) — vẽ bằng SVG theo quy tắc.
- Không dùng nhãn "Trung bình / Khá / Giỏi" trong chữ học sinh nhìn thấy.
- Không để mức độ (NB/TH/VD) hay cờ thực tế lọt vào `prompt`, `title`, `description` — đó là thông tin nội bộ.
