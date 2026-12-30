# Dialog, menu và lớp phủ

Mã ảnh tra tại [danh mục](SCREEN_INVENTORY.md). Cột cuối là hành vi MíngQuán cần triển khai. Các hành động ghi hoặc xóa chưa chạy thử giữ trạng thái chưa xác minh theo [GAPS](GAPS.md).

| Mã | Cách mở và loại | Hành động và cách quay lại |
|---|---|---|
| NAV-056 | Avatar → drawer | Chọn mục đóng drawer và push trang. Bấm nền trả focus về avatar. |
| HOME-067 | Lửa → thông tin | Close, chỉ đọc. |
| HOME-069, 070, 073 | Edit Goal → dialog → lịch | Chuyển mode giữ từng nháp. OK lịch chỉ sửa draft. Save mới ghi, Cancel hủy một lớp. |
| SET-115, CUS-029 | Bìa → xem nhanh | X đóng. View All dẫn tới nhóm hoặc lưới. Learn và Practice tạo queue riêng. |
| SET-116 | Ba chấm trong xem nhanh | Menu đánh dấu toàn bộ. Yêu cầu xác nhận số thẻ trước khi ghi. |
| SET-121, CUS-032 | Chạm ô từ → chi tiết | Close hoặc Practice khi đã học, Learn khi mới. Không tự chấm khi nghe loa. |
| CUS-075, 077 | Dấu cộng → sheet → tên thư mục | Hủy không tạo. Chặn tên trống sau trim. |
| CUS-018, 020 | Tạo bộ | Thiếu tên hoặc mục thì khóa Create. Lưu thành công mới đóng. |
| CUS-022, 025 | Ba chấm → sheet, bút → sửa inline | Sửa, đổi tên, đánh dấu, xóa. Không dùng thao tác chọn thẻ làm lệnh xóa. |
| WRT-034 | Menu trong bài | Đã biết chữ này. MíngQuán cho hoàn tác để tránh bỏ nhầm. |
| WRT-090 | Chạm nghĩa → editor | Lưu nghĩa riêng hoặc hủy. Giữ nét đang viết. |
| WRT-111 | Back trong Endless có điểm | Tổng kết, Done trả Home. Không ghi trùng khi nhấn hai lần. |
| NAV-060, 061 | Import → popup → text | Hủy về màn khai báo. File chuyển sang bộ chọn CSV/TSV. |
| CFG-049 | Chế độ viết → dropdown | Giữ nhãn lựa chọn. Áp dụng ở ranh giới chữ, tránh mất nét. |
| CFG-051…053 | Theme, màu nền, màu nhấn | Danh sách đơn, đánh dấu hiện tại. Không đổi nếu chạm ngoài. |
| CFG-037…040, 042 | Nối nét, mực, chuyển nét, ngôn ngữ, hệ chữ | Hiển thị lựa chọn hiện tại, mô tả ngắn và nút hủy nếu có. |

## Quy ước triển khai

Dùng Dialog, BottomSheet, Popover và Drawer dùng chung. Khóa cuộn nền, focus trap, đặt tên truy cập, Escape hoặc Back đóng lớp trên cùng trước khi đổi trang. Khi đóng trả focus đúng nút mở. Dialog dài cuộn phần thân. Cho bàn phím ảo đủ chỗ. Khi có nháp thay đổi, xác nhận bỏ nháp. Phân biệt Cancel, Close, Done và Save. Nút xóa dữ liệu không được nhận focus mặc định.
