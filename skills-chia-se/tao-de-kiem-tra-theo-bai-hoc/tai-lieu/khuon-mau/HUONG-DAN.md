# Bộ sinh 3 đề theo bài

Viết nguồn một lần trong file `.txt`, `sinh.mjs` tạo 3 file JSON và hình SVG, tự xáo phương án và tính lại đáp án. Hai bộ dùng chung cú pháp, khác phần vẽ hình và hàm kiểm tra:

| Bộ | Dùng cho | Nguồn mẫu |
|---|---|---|
| `hinh-phang/` | hình học phẳng, số học, đại số THCS, đồng hồ, thước, bảng | `mau-bai-33.txt.mau` (Toán 8) |
| `do-thi-toa-do/` | đồ thị, bảng biến thiên, bảng xét dấu, Oxy, conic, Oxyz, hình không gian, cây xác suất | `mau-bai-16.txt.mau` (Toán 10) |

Chép các file `.mjs` vào `de-thi/toan-<lớp>/sinh-de/chuong-<số>/` rồi chạy tại đó; lớp lấy từ tên thư mục `toan-<lớp>`. File mẫu chỉ minh hoạ **cú pháp**: soạn trước khi có quy định 20% thực tế nên chưa đủ câu thực tế, không chép câu từ đó.

```
node sinh.mjs --xem bai-33     sinh và in gọn một bài để soát
node sinh.mjs                  sinh lại mọi bài trong thư mục
node scan.mjs ../.. "^bai-33"  tìm chữ lạ ngoài công thức
node anh-ghep.mjs bai-33 x.png ảnh ghép mọi hình của bài
```

## Cú pháp `.txt`

```
@chapter Chương IX. Tam giác đồng dạng
@topic Bài 33. Hai tam giác đồng dạng
@file bai-33-hai-tam-giac-dong-dang
@slug bai33-hai-tam-giac-dong-dang
@hinh bai-33
@t1 <dạng bài> | <kiến thức – kĩ năng>          (t1…t6)

## tb BDCAACDB <mô tả nội dung đề>              (tb | kha | gioi; 8 chữ = đáp án 8 câu trắc nghiệm, mỗi chữ 2 lần)
#TH t6 MH,GQ tt                                  (mức, MỘT nhãn t, mã năng lực, rồi cờ)
Q <đề bài>
F <hình>                                         (tuỳ chọn)
* <phương án đúng — luôn viết đầu tiên>
- <phương án nhiễu>                              (3 dòng)
V <biểu thức tính lại đáp án>
E <lời giải>; @1…@4 = phương án theo thứ tự đã viết, tự đổi thành chữ cái; "Chọn X." tự thêm
```

- Cờ cuối dòng `#`: `tt` = câu thực tế (`thuc_te`), `bm` = bấm máy ra ngay (`bam_may`). Không ghi = không.
- Đúng/Sai: 4 dòng `+ <ý đúng> || <giải thích>` / `- <ý sai> || <giải thích>`; `V` là mảng 4 giá trị true/false. Hai câu Đúng/Sai của một đề dùng mẫu đáp án khác nhau.
- Trả lời ngắn: `A <đáp số>` (một số, dấu phẩy thập phân) và `V <biểu thức ra đúng số đó>`.
- `N <lý do>`: câu có đối tượng hình học nhưng không vẽ hình (chỉ khi hình làm lộ đáp án hoặc câu thuần lý thuyết). `M <lý do>`: công cụ nghi câu bấm máy được nhưng thực ra không. Không dùng hai dòng này để né cảnh báo.
- Nhiều dòng `Q`, `E`, `V` liền nhau được nối bằng xuống dòng.
- Luôn tự viết `$…$` quanh biểu thức. Bộ sinh tự bọc tên điểm in hoa và số đo độ; tránh từ viết tắt in hoa trong lời.
- Viết tắt trong công thức: `2,5` → `2{,}5`, `70°`, `·`, `∈`, `∉`. Riêng `hinh-phang`: `[a|b]` → phân số, `<ABC>` → góc, `//` → song song, `Δ`, `~` (đồng dạng). Riêng `do-thi-toa-do`: `≤ ≥ ≠ ∞ ℝ →`; phân số viết `\dfrac{a}{b}`.
- Phương án có đơn vị viết `$32$ cm$^2$`.
- Viết file bằng công cụ Write: heredoc của Bash làm mất dấu `\`.

## Biểu thức `V`

- Số: so với phương án đúng / đáp số. Tính từ **dữ kiện của đề**, không chép lại đáp số.
- Trắc nghiệm không phải số: mảng 4 boolean theo thứ tự đã viết, chỉ giá trị đầu là `true`.
- `hinh-phang`: `ok(a,b)`, `same(f,g)`, `same2(f,g)`; hàm hình học trên điểm của hình `d, ang, col, btw, mid, par…`.
- `do-thi-toa-do`: `ok, rd, dist, dl` (khoảng cách điểm – đường), `agl` (góc hai đường), `rts` (nghiệm bậc hai), `same, cnt, ints, sol, eq`; xem định nghĩa ở đầu `sinh.mjs`.

## Hình `F` (đối tượng JS)

Chung:
- `p:{A:[x,y,'n!']}` điểm; hướng nhãn n/s/e/w/ne/nw/se/sw…; có `!` thì không chấm điểm; không có phần tử thứ 3 là điểm phụ.
- `sg:['A B 1']` đoạn thẳng (+ số vạch bằng nhau), `ln` đường thẳng, `an:['B A C v']` góc vuông hoặc `an:['A B D 60° 0.7']`, `dm` mũi tên kích thước, `fill`, `g:[x0,y0,x1,y1]` lưới, `tx:[[x,y,'6 m']]` chữ, `u` cỡ đơn vị.

`hinh-phang`: `ry` tia; `K(A,B,C)` điểm đặc biệt của tam giác (`on('A','B',t)`, `Ha/Hb/Hc` chân đường cao, `H` trực tâm, `G` trọng tâm, `Ma` trung điểm…); `{clk:[giờ,phút]}`, `{rul:…}`, `{prot:…}`, `{tab:…}`.

`do-thi-toa-do`: `ax:[x0,x1,y0,y1]` hệ trục với `xt`, `yt` mốc; `fn:['x*x-2*x-3']` đồ thị; `area` vùng tô; `ci:[[x,y,r]]`, `el`, `hy`, `pa` conic; `lw:['a b c d']` đường thẳng ax+by+c=0; `vc` vectơ; `ds` nét đứt; `{bbt:{x:[…],f:'y',y:[['+∞','h'],['−4','l'],['+∞','h']]}}` bảng biến thiên; `{bxd:…}` bảng xét dấu; `p3`, `ax3`, `sp` điểm, trục, mặt cầu trong không gian; `tr` cây xác suất.

Toạ độ phải khớp dữ kiện (tam giác 6–8–10 → `A(1.8,2.4) B(0,0) C(5,0)`). Không ghi đại lượng cần tìm lên hình. Nhãn chồng nét thì đổi hướng nhãn rồi xem lại ảnh ghép.

## Lỗi đã gặp

- `@n` trong lời giải trỏ sai phương án sau khi sửa phương án.
- Ý "giá trị tại x = …" quên điều kiện xác định của biểu thức **ban đầu**.
- "Khẳng định nào sai": phương án `*` là khẳng định sai.
- Viết hai nhãn `t2,t3` trên một câu: bị báo "dòng lạ".
