# 07 · Ảnh đối chiếu trực tiếp và vấn đề cụ thể

Ảnh chụp từ hai trang public ngày 29/12/2026 trên browser cloud desktop, giữ nguyên hình gốc (xấp xỉ 1363×936). `p*` = MíngQuán production; `z*` = Zishu. Một vài ảnh UI thay đổi trong lúc load được giữ để chứng minh trạng thái, không coi transition frame là layout cuối. Thông tin locale VI vs EN và data khác nhau là chủ ý; ảnh nhằm đối chiếu **chức năng và mức tập trung**, không làm bản thiết kế sao chép. Ảnh localhost cũ không còn trong phiên workspace mới; không giả ảnh.

## 1. Trang chủ — F01/F05

| MíngQuán sau học 一 | Zishu sau tutorial |
|---|---|
| ![Q home after](images/p18-home-after.jpg) | ![Z home](images/z19-home-settled.jpg) |

**Khác biệt:** cả hai có Endless, Search, goal. Zishu vẫn có Start learning; MíngQuán bỏ CTA học dù còn 12 thẻ mới. Không ép mặc định goal 100. Ưu tiên nút học/ôn đúng trạng thái. 
- [Q lần đầu](images/p01-home.jpg), [menu hồ sơ](images/p02-profile.jpg)
- [Z chọn ngôn ngữ/hệ chữ](images/z02-first.jpg) → [hỏi counts](images/z03-onboarding.jpg) → [Trace tutorial](images/z04-welcome-next.jpg) → [Outline](images/z06-tutorial-next.jpg) → [Memory](images/z07-tutorial-memory.jpg) → [Sets](images/z08-after-tutorial.jpg). Chỉ thêm onboarding tối giản và tutorial; không telemetry.

## 2. Library, catalog và bộ chữ — F06–11

| Q library đã tải dữ liệu | Z pinned |
|---|---|
| ![Q library](images/p05-sets-loaded.jpg) | ![Z sets](images/z08-after-tutorial.jpg) |

Q có HSK nhưng desktop sử dụng khung hẹp, card Cơ bản riêng hàng; Z sử dụng nhiều cột. Không cần copy layout, hãy dùng grid responsive hợp lý. Số lượng khác syllabus cần kiểm nguồn, không đổi như ảnh. [Q lúc dữ liệu chưa tải](images/p03-sets.jpg).

| Q catalog chọn hiển thị | Z catalog thêm bộ |
|---|---|
| ![Q catalog](images/p25-catalog.jpg) | ![Z catalog](images/z17-search-settled.jpg) |

Z có Handwriting và topic packs. Q search “bút” [trống không giải thích](images/p26-catalog-search.jpg). Thêm bộ từ nguồn hợp lệ, phân loại pin, no-match.

| Q preview HSK1 | Z preview HSK1 |
|---|---|
| ![Q preview](images/p07-hsk-detail.jpg) | ![Z preview](images/z10-preview-settled.jpg) |

Ba CTA tương ứng đã có. Đừng thay lại dialog; kiểm Learn nhóm tiến độ và nguồn HSK.

| Q nhóm HSK1 | Z nhóm HSK1 |
|---|---|
| ![Q groups](images/p08-groups.jpg) | ![Z groups](images/z11-groups.jpg) |
| ![Q group1](images/p09-group1.jpg) | ![Z group1](images/z13-group-settled.jpg) |

Q danh sách 51 nhóm một cột; tile nghĩa tiếng Anh fallback dài bị cắt. Giữ meaning ngắn, tooltip/detail khi cần; learned indicator, CTA gần nội dung. Z cards different due syllabus; không copy thứ tự từ.

## 3. Bàn viết — F12–15, F21

| Q Trace | Z tutorial Trace |
|---|---|
| ![Q trace](images/p11-learn-trace.jpg) | ![Z trace](images/z04-welcome-next.jpg) |
| ![Q outline](images/p14-outline-settled.jpg) | ![Z outline](images/z06-tutorial-next.jpg) |
| ![Q memory](images/p15-memory.jpg) | ![Z memory](images/z07-tutorial-memory.jpg) |

Q board square, 3 vòng vận hành 一; giữ engine. Q badge nét, Hán Việt, chip, bộ thủ; cân đối hierarchy, giữ thông tin hữu ích, chip single không cần nếu rỗng. Không lộ đáp án Memory. Nút “Hiện mẫu” chỉ reveal explicit; không grade tự động perfect.

| Q 你好 từ tra cứu | Z 你好 từ Search |
|---|---|
| ![Q word](images/p22-search-learn.jpg) | ![Z word](images/z24-search-session-settled.jpg) |
| ![Q menu](images/p23-card-menu.jpg) | ![Z menu](images/z26-menu-settled.jpg) |

Q tiêu đề Cơ bản không đúng origin; Z Search Results. Q nhiều options ngay Trace; chỉ hiển thị action phù hợp. Dùng component MíngQuán riêng.
- [Q hoàn tất Memory, hiện grade](images/p16-memory-complete.jpg)
- [Q pause khi đã làm 1/13](images/p17-pause-summary.jpg): 100% verdict và 1 lỗi nét; hai số khác mục đích. Viết tiếp đúng cho pause, không dùng terminal. 
- [Q Trace vừa accepted](images/p13-outline.jpg) là frame chuyển vòng, không phải Outline settled.

## 4. Tìm kiếm — F02/F03/F10

| Q kết quả ni hao | Z kết quả ni hao |
|---|---|
| ![Q search](images/p20-search-results.jpg) | ![Z search](images/z22-search-settled.jpg) |

Q exact match tốt nhưng count 11.475 hiển thị như kết quả; Z thêm match khác vì corpus khác. 
- [Q empty lúc chưa load](images/p19-dictionary.jpg) hiển thị 22 trước khi 11.475.
- [Q dialog bắt buộc Học](images/p21-search-study.jpg) → [bàn viết](images/p22-search-learn.jpg) → [Back về Sets](images/p24-back-search.jpg) **FAIL**. 
- Z tap row → [Search Results](images/z24-search-session-settled.jpg) → [Back còn query](images/z29-search-return.jpg). Đây là flow mong muốn; không bắt thêm dialog trung gian.

## 5. Bộ cá nhân — F18/F19/F20

| Màn | Ảnh MíngQuán hiện tại | Nhận xét |
|---|---|---|
| Empty | [p27](images/p27-custom.jpg) | CTA + FAB; có thể giữ một CTA chính |
| Tạo mới | [p28](images/p28-create-menu.jpg) | menu folder/set |
| Form | [p29](images/p29-custom-editor.jpg) | input, mode token |
| Validation | [p30](images/p30-custom-validation.jpg) | báo duplicate/missing; invalid abc chưa được nói rõ |
| Detail | [p31](images/p31-custom-created.jpg) | 4 items, 一 learned, 龘 missing nét, Learn 2 |
| Editor | [p32](images/p32-edit-custom.jpg) | add/remove/rename đã có UI; CRUD sâu chưa chạy |

Zishu custom không chạy lại sâu trong lượt cloud production này; đối chiếu hành vi theo scope trước và test Codex, không gán ảnh giả.

## 6. Tiến độ, mục tiêu, settings — F04/F17/F21/F32

| Q progress | Z progress |
|---|---|
| ![Q progress](images/p33-progress.jpg) | ![Z progress](images/z35-progress.jpg) |
| ![Q goal](images/p34-goal.jpg) | ![Z goal](images/z37-goal-settled.jpg) |

Q đã có today, learn/review, goal by-date/day. Không thêm dashboard, sửa no-goal, locale date, meaningful streak và time. Z goal default khác nên không so sánh % trực tiếp.

| Q settings | Z settings |
|---|---|
| ![Q settings](images/p35-settings.jpg) | ![Z settings](images/z32-settings-settled.jpg) |

Meaning Recall, Connected Strokes xuất hiện ở Z, không thấy trong Q production. [Z lower Settings](images/z34-settings-lower-settled.jpg) có Stroke Animation, general, attribution/privacy. Q có Pen Only/Hán Việt (giữ). [Q chọn locale](images/p36-lang.jpg) → [English vẫn VI](images/p37-english.jpg) lỗi bản địa hóa.

## 7. Data và trợ giúp — F23–26, F29

- [Backup](images/p38-backup.jpg) → [JSON hỏng bị từ chối](images/p39-invalid-backup.jpg).
- [Known](images/p40-known.jpg) → [menu text/CSV TSV](images/p41-known-menu.jpg) → [dialog](images/p42-known-import.jpg) → [preview thiếu phân loại](images/p43-known-validation.jpg).
- [History một commit](images/p44-history.jpg), F5 vẫn một dòng theo UI. 
- [Help](images/p45-help.jpg) đã mô tả vòng học, S Pen, 3 lỗi, 04:00, custom và edit meaning; kiểm code/test vì không thể coi help là chứng minh.
- Không có ảnh offline thật, tablet, CSV restore, full HSK coverage hoặc review due. Các ca này đưa T matrix, không đánh PASS. 
