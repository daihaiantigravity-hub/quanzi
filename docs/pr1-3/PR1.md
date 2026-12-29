# PR1 · Bảo vệ tính đúng của bài viết

[Ảnh V1–V4](VISUAL.md) · [Kiểm thử](TESTS.md) · P0 với bài có tính điểm.

## A0 · Khoanh vùng và hợp đồng

Tìm nơi đọc item/stage, component bảng, callback của engine, bộ đếm mực tự viết, handler Kiểm tra và đường ghi Đúng. Ghi tên tệp thực vào PR. Tái hiện Q04, Q05, Q09, Q10 trước khi sửa. Giữ kiểm tra hướng 一 và thứ tự 十 đang hoạt động.

Tách sessionMode (demo/tutorial/learn/practice), stage (trace/outline/memory), writingMode (guidedNeat/guidedInk/selfCheck), phase (drawing/comparing/committing/complete) và reveal (none/hint/full). Stage mô tả vòng, phase mô tả trạng thái tương tác. Không dùng một cờ showOutline điều khiển cả nút chấm lẫn nét mẫu.

## A1 · Chặn chấm bảng trắng

Tái hiện bằng cách mở 一, nhảy vòng ba trong demo, chọn tự chấm, không kéo, bấm Kiểm tra. Nếu đang hiện mẫu thì trước đây phải bấm Ẩn mẫu. Ảnh V2.

| Trạng thái tự chấm | Giao diện | Điều kiện chuyển |
|---|---|---|
| Chưa viết | Kiểm tra hiện nhưng khóa. Không dấu tích, không có cặp nút chấm | Có nét hợp lệ đã kết thúc |
| Đang kéo | Chỉ mực tạm, không chấm được | pointerup của đúng pointerId mới tạo nét |
| Có mực | Xóa và Kiểm tra bật | Kiểm tra mở đối chiếu, chưa ghi |
| Đối chiếu | Mẫu và mực khác sắc độ. Chưa đúng / Đúng. Không tự gắn tích đúng | Chọn điểm một lần hoặc xóa để viết lại |
| Đang lưu | Khóa chấm, bỏ qua nhấn kép | Thành công mới qua mục, lỗi thì cho thử lưu lại |

- Tách nét người dùng khỏi nét animation. Chỉ tính đường đã kết thúc trong đúng lượt, có dịch chuyển thực. Chuẩn hóa theo cạnh bảng. Ngưỡng khởi điểm đề xuất 0,5% cạnh, kiểm tra cả nét chấm ngắn của 永 trước khi chốt. Đây là kiểm tra có mực, không tự phán đúng hình dạng ở self-check.
- pointercancel, mất capture trước khi kết thúc và pointer phụ không tạo nét. Hủy nét dở không xóa nét hợp lệ trước. Xóa toàn bộ đặt lại quyền chấm, không xóa lịch sử lỗi hoặc việc từng xem đáp án.
- Cùng một hàm kiểm tra quyền xác nhận cho click, Enter và auto-advance. Tầng nhận kết quả kiểm lại attemptId, phase và bằng chứng mực. Không tin riêng disabled. Không nhớ là hành động riêng, không cho điểm đúng.
- Nghiệm thu A1 khi T01–04 đạt. Guided chỉ cho chấm sau callback hoàn tất của toàn chữ. Tự chấm luôn cần xác nhận thủ công.

## A2 · Memory và làm mới trang

- Trong bài thật, bỏ tab chọn chữ, bìa, phân tích và chữ gốc khỏi DOM trước khi được phép hiện. Dùng ô trống viền, tên truy cập “Chữ 1 trên 2”. Không dùng ký hiệu giống 一. Giữ Pinyin, nghĩa, Hán Việt theo cấu hình. Không để đáp án trong title, aria-label, tooltip hay tên trang. URL học thật dùng mã phiên, không nhúng chữ.
- Demo giữ bộ chọn ở ngăn phát triển mặc định đóng khi Memory. Mở ngăn có nhãn “Phòng thử, không tính điểm”. Chế độ demo được phép nhảy vòng.
- Tạo một selector trả về lớp mẫu thực sự được vẽ và nhãn nút. Trace có chuyển động nét tiếp, Outline chỉ nền mờ, Memory khởi đầu trống và “Hiện mẫu”. Nhấn hiện đổi “Ẩn mẫu”. Tải lại reset lớp hiển thị tạm, giữ cờ đã xem trong bản nháp. Không để chớp mẫu khi tải dữ liệu.
- Trong self-check, khi chuyển vào luôn cho bảng trắng. Hướng dẫn và nút Kiểm tra phải đồng thời có mặt. Bật/tắt xem mẫu không thay thế nút kiểm tra. Nếu đã xem, lưu usedReveal kể cả khi ẩn lại.
- Nghiệm thu T05–07. Kiểm tra cả 一 và 十 vì dấu giữ chỗ của 一 dễ gây kết luận sai.

## A3 · Đổi chế độ và callback muộn

Khi đổi chữ/vòng/mode, tăng generation, hủy animation, listener và pointer đang vẽ. Bỏ callback khác generation, không thực hiện điều này khi chỉ đổi kích thước. Nếu đổi mode lúc còn mực, hỏi “Đổi chế độ và viết lại chữ này?” với Giữ nguyên / Đổi chế độ. Hủy giữ nguyên mực. Xác nhận chỉ reset chữ hiện tại, không xóa chữ con đã hoàn tất. Không reset lỗi đã lưu. Nghiệm thu T08–10.

## Bàn giao PR2

Phát kết quả đã xác nhận gồm sessionId, attemptId, itemId, mode, stage, glyphIndex, verdict, mistakeCount, hintCount, usedReveal, inputEvidence và thời điểm. evidence phải phân biệt engine hoàn thành và nét tay đã kết thúc. Không lưu từng tọa độ trong thống kê. PR1 test bằng spy, PR2 thay bằng repository.
