# Quy tắc ra đề theo bài — Trí Đức Math

Khuôn từ 16/12/2026: mỗi bài SGK (Ôn tập chương tính là một bài) có 3 đề, mức độ 1, 2, 3.

Đọc kỹ toàn bộ trước khi soạn. `scripts/check-lesson-exams.mjs` chặn mọi đề sai các quy tắc có đánh dấu **(chặn)**.

## 1. Cấu trúc và thang điểm — (chặn)

Thang điểm 10, `time_limit_min: 45`, đánh số câu liên tục 1–14:

| Phần | Dạng (`kind`) | Câu | Số câu | Điểm/câu | Tổng |
|---|---|---|---|---|---|
| I | Trắc nghiệm 4 phương án (`mcq`) | 1–8 | 8 | 0,5 | 4 |
| II | Đúng/Sai, mỗi câu 4 ý a–d (`tf`) | 9–10 | 2 | 2 | 4 |
| III | Trả lời ngắn (`short`) | 11–14 | 4 | 0,5 | 2 |

- Web tự chấm câu Đúng/Sai theo số ý đúng: 1 ý 10%, 2 ý 25%, 3 ý 50%, 4 ý 100% điểm câu.
- Đúng thứ tự: 8 `mcq` → 2 `tf` → 4 `short`.

## 2. Ba mức độ và toán thực tế — (chặn)

Mỗi câu ghi `muc`: `NB` nhận biết, `TH` thông hiểu, `VD` vận dụng, `VDC` vận dụng cao. Mỗi bài đúng 3 đề:

| Đề | `level` | Nội dung | Số câu theo mức |
|---|---|---|---|
| 1 — cơ bản | `tb` | củng cố kiến thức, 1–2 bước, số liệu gọn, ít bẫy | NB ≥ 3, NB + TH ≥ 10, VDC = 0 |
| 2 — vận dụng | `kha` | nhiều bước, có bẫy thường gặp | NB ≤ 2, TH ≥ 4, VD + VDC ≥ 5, VDC ≤ 1 |
| 3 — nâng cao | `gioi` | tổng hợp, suy luận, tìm điều kiện, đếm, biện luận | NB = 0, VD + VDC ≥ 9, VDC ≥ 1 |

- **Toán thực tế ≥ 20% trong từng đề**: mỗi câu ghi `thuc_te`: `true`/`false`; mỗi đề có ít nhất **3 câu** thực tế và các câu đó cộng lại ít nhất **2 điểm**. Ba câu trắc nghiệm/trả lời ngắn chỉ được 1,5 điểm nên chưa đủ: cần 1 câu Đúng/Sai thực tế + 2 câu khác, hoặc 4 câu 0,5 điểm.
- Mỗi câu ghi nhãn `dang` (dạng bài), `kien_thuc` (kiến thức – kĩ năng), `nang_luc` (1–3 mã: `TD` tư duy và lập luận, `MH` mô hình hoá, `GQ` giải quyết vấn đề, `GT` giao tiếp toán học, `CC` sử dụng công cụ, phương tiện), dùng cho phiếu điểm tuần gửi phụ huynh. Thiếu nhãn là lỗi. Câu thực tế thường có `MH`; câu đọc hình, bảng, biểu đồ có `GT`; câu nhiều bước có `GQ`. Không dùng kí tự `|` trong nhãn.
- `thuc_te`, `bam_may` chỉ để kiểm tra nội bộ; các nhãn còn lại được gửi lên web nhưng chỉ giáo viên thấy. Không viết nhãn nào vào chữ học sinh thấy.

## 3. Phạm vi kiến thức

- Chỉ dùng kiến thức của bài đó và các bài **trước** nó (theo mục lục SGK Kết nối tri thức). Kiến thức các bài sau bị loại.
- Phương pháp tính chỉ dùng khi SGK của bài có (ví dụ đổi biến, từng phần). Không chắc thì không dùng.
- Bối cảnh thực tế lấy từ SGK (HĐ mở đầu, ví dụ, bài tập) rồi đổi số liệu; số liệu hợp lý, phù hợp tuổi học sinh.

## 4. Chống bấm máy tính — (chặn một phần)

Mục tiêu: học sinh **không thể bấm máy tính ra ngay đáp án**; máy chỉ được giúp phần cộng trừ nhân chia vặt. Học sinh phải hiểu bài mới làm được. Đề cũng phải làm được hoàn toàn bằng tay.

### 4.1. Máy tính học sinh làm được gì (Casio fx-580VN X, fx-880BTG, Vinacal…)
- Tính giá trị biểu thức số, lũy thừa, căn, lôgarit, lượng giác, giai thừa, tổ hợp, chỉnh hợp.
- **Tích phân xác định** với cận là số; **đạo hàm tại một điểm**; tổng $\sum$.
- **Giải phương trình** (SOLVE), phương trình bậc 2–4, hệ đến 4 ẩn, bất phương trình bậc 2–4.
- **Bảng giá trị** (TABLE) để dò cực trị, GTLN–GTNN, số nghiệm, tính đơn điệu trên một đoạn.
- **Thử từng phương án** bằng CALC (thay $x$ của 4 phương án vào phương trình / bất phương trình / đẳng thức).
- Vectơ (tích vô hướng, tích có hướng, độ dài), ma trận, thống kê (trung bình, phương sai, độ lệch chuẩn từ bảng số liệu), hồi quy.

Câu nào mà **chỉ cần nhập đề bài vào máy là ra đáp án** (hoặc thử 4 phương án là ra) thì coi là câu **bấm máy được**.

### 4.2. Cách ra câu để máy không giải thay
- **Tham số, chữ thay số**: hỏi điều kiện của $m$, đếm số giá trị nguyên của $m$, tìm $a$ để $\int_0^a f(x)\,dx = 6$, kết quả dạng $a + b\ln 2$ rồi hỏi $a + b$ (đổi dạng sao cho không đoán được bằng cách thử).
- **Hàm ẩn / dữ kiện trừu tượng**: cho $\int_0^2 f(x)\,dx = 3$, cho $f'(x) = \ldots$ và $f(0) = 1$, cho tính chất của $f$ thay vì công thức của $f$.
- **Đọc hình, bảng biến thiên, đồ thị**: dữ kiện nằm trên hình, máy không đọc được.
- **Mô hình hoá bài toán thực tế**: học sinh phải tự lập hàm số / tích phân / phương trình từ tình huống; khi đã lập xong thì phép tính còn lại nên nhẹ.
- **Suy luận, so sánh, đúng/sai về tính chất**: "hàm số đồng biến trên khoảng nào", "mệnh đề nào luôn đúng với mọi $x$", "dấu của…", "giá trị lớn hơn 10" — kiểm bằng lập luận chứ không bằng một số lẻ.
- **Đếm, biện luận, tìm điều kiện**: số nghiệm theo $m$, số điểm cực trị của $f(|x|)$, số giá trị nguyên thỏa mãn.
- **Phương án dạng biểu thức chứa chữ** ($\frac{a^2}{2}$, $2m - 1$, $F(x) = \ldots + C$) thay vì 4 số mà máy thử được.
- **Đáp số Phần III** là số, nên phải ra kiểu: tham số, đếm, hàm ẩn, đọc hình, mô hình hoá, "$a + b + c$" từ dạng biểu diễn. **Không** ra "Tính $\int_1^3 (x^2 - 1)\,dx$", "Tính $f'(2)$ với $f(x) = \ldots$", "Giải phương trình…" rồi hỏi nghiệm.

Ví dụ đổi câu (Bài 12. Tích phân):
- Bấm máy được: "Tính $\int_0^2 (2x + 1)\,dx$" → máy cho ngay $6$.
- Chống máy: "Biết $\int_0^2 f(x)\,dx = 3$. Tính $\int_0^2 \left[2f(x) + x\right]dx$" → phải dùng tính chất tích phân; đáp số $8$.
- Chống máy: "Tìm số thực $a > 0$ sao cho $\int_0^a (2x + 1)\,dx = 6$" → phải lập $a^2 + a = 6$ (máy giải được phương trình, nhưng phải tự lập ra trước).

### 4.3. Trường `bam_may` — (chặn)
- Mỗi câu ghi `"bam_may": true` nếu nhập thẳng đề vào máy (hoặc thử 4 phương án) là ra đáp án; ngược lại `false`. Ghi trung thực: công cụ còn tự dò một số mẫu câu bấm máy được (tích phân số, đạo hàm tại điểm, giải phương trình số) và cảnh báo.
- Cho phép **tối đa 2 câu** `bam_may: true` mỗi đề, **chỉ ở Phần I và chỉ mức NB**. Phần II, Phần III và mọi câu TH/VD phải `false`.
- Ý Đúng/Sai: không để **cả 4 ý** đều là phép tính số máy làm được; ít nhất 2 ý phải cần suy luận / đọc hình / mô hình hoá.

### 4.4. Đáp số, độ lớn số
- **Phần I, II**: đáp số trong phương án có thể là số nguyên, phân số tối giản, biểu thức chính xác có $\pi$, $e$, căn đơn giản, hoặc biểu thức chứa chữ.
- **Phần III — (chặn)**: đáp số **phải là một số** (số nguyên hoặc thập phân hữu hạn), tốt nhất ≤ 4 ký tự kể cả dấu "−" và dấu phẩy (phiếu THPT có 4 ô). Web chấm bằng cách so số, nên `9π/4`, `14/3`, `2√3` sẽ bị chấm sai. Có thể liệt kê cách viết tương đương trong `answer`, ví dụ `["2.5", "2,5"]`.
- Không ra câu cần nhân/chia số lớn, khai căn hay tính lũy thừa phải dùng máy (công cụ cảnh báo khi có số từ 5 chữ số). Số liệu đẹp để làm tay nhanh.

## 5. Hình vẽ — (chặn khi câu nhắc tới hình mà thiếu file)

- Mọi câu có parabol, đường tròn, hình phẳng giới hạn, đồ thị, bảng biến thiên, hình không gian… đều phải có hình. Câu có cụm "hình vẽ / hình bên / như hình / bảng biến thiên / cho đồ thị" mà thiếu `image` bị chặn.
- **Vẽ bằng SVG** (không dùng TikZ: web không dựng được LaTeX ra hình). Mỗi hình một file `.svg`, ghi đường dẫn tương đối so với file JSON vào `image` (hình đi kèm câu hỏi) hoặc `explanation_image` (hình đi kèm lời giải). Khi tải lên, công cụ đổi SVG sang PNG rộng 900 px.
- Quy ước vẽ (xem `hinh-mau/`):
  - `viewBox` theo tọa độ điểm ảnh, ví dụ `0 0 400 300`; không đặt `width`/`height` cố định cũng được.
  - Nền trắng, nét đen `stroke-width` 1.5–2; trục có mũi tên, nhãn `x`, `y`, `O` in nghiêng (`font-style="italic"`), font `Times New Roman`, cỡ 16–18.
  - Vùng cần tính tô màu nhạt (ví dụ `#cfe3ff`, `fill-opacity` 0.7), đường biên đậm hơn.
  - Ghi nhãn các giao điểm, tọa độ đặc biệt, độ dài cạnh cần thiết. Không ghi đáp số lên hình câu hỏi.
  - Vẽ đường cong bằng `<path>` hoặc `<polyline>` với tọa độ tính sẵn (có thể viết đoạn Node ngắn để sinh tọa độ từ hàm số rồi dán vào SVG). Hình phải **đúng tỉ lệ** với dữ kiện: giao điểm đúng vị trí, parabol đúng đỉnh.
  - Bảng biến thiên: vẽ bằng `<line>`, `<text>`, mũi tên đi lên/xuống bằng `<line>` có `marker-end`.
  - Chữ toán trong hình chỉ dùng ký tự thường (`y = x² − 2x`, `π`, `√`), không dùng `$...$`.
  - Cấm `<script>`, `<foreignObject>`, liên kết ra ngoài, ảnh nhúng từ web.
- Trên web, hình hiện ngay dưới câu dẫn nên không lo tách trang.
- Câu có đối tượng hình học mà cố ý không vẽ (hình làm lộ đáp án, câu thuần lý thuyết) phải ghi `ly_do_khong_hinh`.

## 6. Ba đề của một bài

- Khác nhau thật sự: khác số liệu, khác bối cảnh, khác cách hỏi; công cụ chặn câu trùng nguyên văn.
- Mỗi đề phủ đều các mục của bài; đề Ôn tập chương phủ mọi bài của chương.
- Độ khó tăng rõ từ đề 1 đến đề 3. Đề 3 khó vì suy luận, không khó vì số xấu hay câu chữ đánh đố.

## 7. Chất lượng câu hỏi và lời giải

- Trắc nghiệm: đúng một phương án đúng; phương án nhiễu lấy từ lỗi sai thường gặp. Đáp án đúng của 8 câu phân bố đều A/B/C/D (bộ sinh dùng mỗi chữ 2 câu; chặn nếu có chữ 0 câu hoặc quá 3 câu).
- Đúng/Sai: 4 ý cùng một dữ kiện, độ khó tăng dần a → d, có cả ý Đúng lẫn Sai (chặn nếu 4 ý cùng đáp án). 2 câu Đúng/Sai của một đề không dùng chung một mẫu đáp án; 3 đề cũng nên đổi mẫu.
- Lời giải cho mọi câu: nêu công thức, các bước tính, kết luận. Trắc nghiệm chỉ ra lỗi dẫn tới phương án nhiễu chính. Đúng/Sai giải thích **từng ý a, b, c, d** (Đúng/Sai và vì sao).
- Công thức LaTeX trong `$...$` hoặc `$$...$$`. Trong JSON, `\` viết thành `\\`. Độ: `^\circ`, không viết `\,^\circ` (KaTeX lỗi). Công cụ dựng thử mọi công thức.
- Dùng thuật ngữ SGK Việt Nam.

## 8. Trường `verify` (rất nên có)

Biểu thức JavaScript, công cụ chạy để tính lại đáp án:
- `short`: trả về số bằng đáp số.
- `mcq`: trả về số bằng giá trị phương án đúng; nếu phương án là biểu thức (có $\pi$, phân số…), trả về **chỉ số 0–3** của phương án đúng (ví dụ so sánh giá trị số của từng phương án với tích phân tính gần đúng).
- `tf`: trả về mảng 4 giá trị `true/false`.

Tích phân có thể kiểm bằng tổng Simpson trong `verify`, ví dụ:
`"(()=>{const f=x=>x*x;const a=0,b=3,n=1000,h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h);return Math.round(s*h/3*1e6)/1e6;})()"`

## 9. Định dạng file

Bộ sinh (`khuon-mau/HUONG-DAN.md`) tự tạo đúng định dạng này. Mỗi mức độ một file: `de-thi/toan-<lớp>/<tên-file>-{tb,kha,gioi}.json`.

```json
{
  "grade": 8,
  "chapter": "Chương IX. Tam giác đồng dạng",
  "topic": "Bài 33. Hai tam giác đồng dạng",
  "exams": [
    {
      "slug": "toan8-bai33-hai-tam-giac-dong-dang-tb-01",
      "title": "Bài 33. Hai tam giác đồng dạng — Đề 1",
      "level": "tb",
      "sort_order": 1,
      "time_limit_min": 45,
      "description": "Đề luyện tập mức độ 1 (cơ bản): định nghĩa, tỉ số đồng dạng…",
      "questions": [
        { "kind": "mcq", "muc": "NB", "dang": "…", "kien_thuc": "…", "nang_luc": ["TD"], "thuc_te": false, "bam_may": false, "prompt": "…", "options": ["…", "…", "…", "…"], "answer": 0, "points": 0.5, "explanation": "…" },
        { "kind": "tf", "muc": "TH", "dang": "…", "kien_thuc": "…", "nang_luc": ["MH", "GQ"], "thuc_te": true, "bam_may": false, "prompt": "…", "options": ["…", "…", "…", "…"], "answer": [true, false, true, false], "points": 2, "verify": "[…]", "explanation": "a) Đúng. …\nb) Sai. …" },
        { "kind": "short", "muc": "VD", "dang": "…", "kien_thuc": "…", "nang_luc": ["GQ"], "thuc_te": false, "bam_may": false, "prompt": "…", "image": "hinh/bai-33/tb-cau-11.svg", "answer": ["9"], "points": 0.5, "verify": "…", "explanation": "…" }
      ]
    }
  ]
}
```

- `chapter`, `topic` **(chặn)**: đúng nguyên văn mục lục SGK. Bài: `Bài <số>. <tên bài>`. Ôn tập: `Ôn tập Chương <La Mã>. <tên chương>`.
- `title` **(chặn)**: `<topic> — Đề 1|2|3` theo mức độ. `description` **(chặn)** bắt đầu bằng `Đề luyện tập mức độ 1 (cơ bản): `, `… 2 (vận dụng): `, `… 3 (nâng cao): `.
- `slug`: `toan<lớp>-bai<số>-<tên>-<mức>-01`, ôn tập `toan<lớp>-on-tap-chuong-<số>-<mức>-01`.
- `answer`: `mcq` là chỉ số 0–3 (0 = A); `tf` là 4 giá trị true/false; `short` là mảng chuỗi số.
- Đường dẫn `image` tính từ thư mục chứa file đề.

## 10. Đầu ra

- 3 file JSON, thư mục hình SVG, file ma trận `<tên-file>.ma-tran.md` (do `check-lesson-exams.mjs --matrix` sinh) và nguồn `.txt` trong `sinh-de/`.
- Không cần làm PDF: trên web có nút "Tải đề (PDF)".
