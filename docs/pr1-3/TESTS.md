# Checklist nghiệm thu · 30 ca dự kiến

**Chưa chạy trên bản sửa.** Mỗi dòng phải ghi Pass / Fail / Blocked và bằng chứng theo commit. Dùng profile thử độc lập, không xóa DB của người học. Tạo fixture 一, 十, 永, 你好 cùng phiên mới, phiên đang viết, dữ liệu rỗng và có lịch sử. Không giả định có HSK.

| ID | Lớp | Cách thử | Đạt khi |
|---|---|---|---|
| T01 | PR1 E2E | Self-check, chưa kéo, bấm Kiểm tra bằng chuột và Enter | Nút hiện nhưng khóa, không cặp điểm hay dấu tích |
| T02 | PR1 unit | Gọi xác nhận Đúng không có bằng chứng mực, kể cả bật tự chuyển | Không phát kết quả hoặc ghi DB |
| T03 | PR1 E2E | Chạm một điểm, pointercancel, viết rồi xóa toàn bộ | Cả ba trạng thái không cho chấm đúng |
| T04 | PR1 E2E | Vẽ nét hợp lệ rồi Kiểm tra, chọn điểm | Đối chiếu được, chỉ một kết quả, không tự đánh dấu đúng trước khi chọn |
| T05 | PR1 E2E | 一 và 十 ở Memory qua URL demo, đổi vòng, F5 | Ô phụ trống, bảng trống, Hiện mẫu. Không chớp mẫu lúc tải |
| T06 | PR1 DOM | Bài thật, kiểm tra text, accessible name, tooltip, title và URL trước khi xin gợi ý | Không lộ chữ đích hoặc tab QA |
| T07 | PR1 E2E | Bật rồi tắt mẫu, F5 ở nháp thật | Nhãn khớp mẫu, giữ usedReveal. Chạy tích hợp sau PR2 |
| T08 | PR1 E2E | 一 ngược rồi thuận. 十 dọc trước rồi ngang dọc | Sai không tăng, đúng qua đủ nét |
| T09 | PR1 unit | Đổi chữ khi animation đang chạy, phát callback cũ | Không đổi nét, lỗi hoặc điểm thẻ mới |
| T10 | PR1 E2E | Đổi mode khi có mực, thử cả hủy và xác nhận | Hủy giữ mực, đồng ý chỉ reset chữ hiện tại |
| T11 | PR2 integration | Chốt cùng attempt bằng double click, Enter, retry sau mất phản hồi | Một bản ghi, một lần tăng tổng |
| T12 | PR2 E2E | Viết 一 đủ ba vòng, sai một nét Outline, cuối cùng đúng | Một mục, một lượt chốt, ba vòng, một lỗi, tỷ lệ xác nhận 100% |
| T13 | PR2 E2E | F5, đóng tab, mở lại cùng origin sau T12 | Lịch sử và số liệu không đổi, không nháy số 0 giả |
| T14 | PR2 E2E | Lưu 十 1/2, bắt đầu nét dở rồi tải lại hoặc xoay | Giữ 1/2, không nhận nét dở, không chốt |
| T15 | PR2 integration | Giả lập lỗi ghi giữa transaction, sau đó Thử lại | Rollback đầy đủ, UI giữ kết quả, retry chỉ chốt một lần |
| T16 | PR2 integration | Hai tab cùng revision, một tab ghi trước, tab kia ghi điểm khác | Không ghi đè, tab cũ yêu cầu nạp lại |
| T17 | PR2 integration | Một thẻ lặp hai lần Practice, sau đó chạy demo | Hai lượt thật, một mục, không tăng thẻ mới hoặc tạo thêm ngày |
| T18 | PR2 unit | DB rỗng, lượt trước và sau 04:00, migration fixture phiên bản cũ | Tỷ lệ rỗng là —, đúng ngày học, không mất dữ liệu |
| T19 | PR3 E2E | Người mới → bắt đầu 一 → đủ ba vòng | Không có công cụ QA. Xong đến Bộ chữ, một kết quả |
| T20 | PR3 E2E | Chạm chấm tương lai rồi lùi vòng đã học | Không vượt vòng, lùi không tăng lượt |
| T21 | PR3 E2E | 你好 đủ ba vòng, xoay sau chữ 你 | Thứ tự 你 好 lặp ba lần. Không chốt ở giữa, một kết quả cuối |
| T22 | PR3 E2E | Back ở mục thứ hai chưa hoàn thành → Viết tiếp → Back → Hoàn tất | Chỉ đếm mục đầu, con trỏ khôi phục đúng, không nhân đôi |
| T23 | PR3 E2E | Bộ có một thẻ đã học, rồi bộ hết thẻ mới | Học loại mục đã học, Luyện lại đủ bộ, không có 1/0 |
| T24 | PR3 UI | 390×844 qua ba vòng, báo lỗi, chờ điểm | Bảng ≥350 px, dịch tâm ≤4 px mỗi trục. Pinyin và nút chính không khuất |
| T25 | PR3 UI | 360×800, 768×1024, 1024×768, 1100×660, 1440×900 | Lưới vuông, không cuộn ngang. 1100×660 hai cột, không cắt nút |
| T26 | PR3 UI | Nghĩa dài, zoom 200%, chỉ dùng Tab, Enter, Escape | Đọc được đầy đủ, đóng lớp trên cùng, focus trở về đúng chỗ |
| T27 | PR3 thiết bị | S Pen thật, tì tay, kéo ra ngoài bảng, bật rồi tắt Pen Only | Không ghi nét tay, không kẹt bút, nút tắt luôn dùng được |
| T28 | PR3 E2E | Home → bộ → học → tiến độ → F5 | Cùng dữ liệu, không mã M2, không mục giả, không lời hứa offline |
| T29 | PR3 E2E | Nháp đang viết → Settings → Back, sau đó mở URL phiên không tồn tại | Giữ bản nháp khi quay lại, link sai có đường về Home |
| T30 | PR3 E2E | Guided bật tự chuyển và self-check bật cùng tùy chọn | Guided chốt một lần khi đủ điều kiện, self-check vẫn chờ chọn |

## Đo và lưu bằng chứng

1. Ghi commit, trình duyệt, kích thước CSS, DPR, zoom, font, theme, seed, trạng thái trước. Đợi font và glyph sẵn sàng. Không cố định tọa độ từ ảnh.
2. Đọc bounding box bảng ở từng trạng thái. Tâm bằng x + width/2 và y + height/2. Với T24 lấy max trừ min từng trục, đo cả scrollY. Kiểm tra header không đè vùng Pinyin. Kiểm tra lại khi feedback dài nhất.
3. Kéo bằng tọa độ tương đối qua đường trung vị của fixture. Đảo thứ tự điểm cho nét ngược. Không gọi thẳng hàm chấm để thay cho E2E. Dùng unit riêng cho callback đến muộn.
4. Chụp trước/sau tại V1–V8 bằng cùng cấu hình. So với ảnh MíngQuán trước sửa, dùng Zishu để đối chiếu bố cục. Không yêu cầu trùng từng pixel giữa hai ứng dụng.
5. Báo cáo từng ID với kết quả mong đợi, thực tế, ảnh/log và bước tái hiện. P0 thất bại không merge. Test thiết bị chưa có phải ghi Blocked, không gắn nhãn hỗ trợ S Pen đã xác minh.
