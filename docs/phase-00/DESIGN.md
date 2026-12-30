# Đặc tả giao diện MíngQuán

Số đo ước lượng từ ảnh trình duyệt, không phải CSS gốc. Dùng ảnh tại [danh mục](SCREEN_INVENTORY.md) làm chuẩn bố cục.

| Thành phần | 390 × 844 | 1100 × 660 |
|---|---|---|
| Khung chính | Header khoảng 56, tab dưới khoảng 70, lề 16 | Header và tab trải toàn chiều rộng |
| Home | Card rộng 358, bo 18, cách 16 | Cột giữa rộng khoảng 640, x≈230 |
| Bộ chữ | 2 cột, ô 171, gap 16, switch dưới tên | 4 cột, ô 255, switch bên phải tên |
| Danh mục mở | Ô lọc dưới switch, FAB 56 ở góc phải | Ô lọc toàn hàng, checkbox ở góc thẻ |
| Nhóm | 3 cột, gap 12, ô 111, nút học và luyện song song | Chưa đo. Dùng auto-fill với ô tối thiểu 110 |
| Tìm kiếm | Hàng có ô chữ khoảng 60, nghĩa tối đa vài dòng | Trường tìm toàn chiều ngang, kết quả rộng 640 |
| Viết | Ô gần vuông rộng 374, lề 8, đầu bài và thông tin ở trên, công cụ dưới | Ô khoảng 464 ở trái, thông tin và công cụ giữa vùng phải |
| Modal | Vùng 280–310, bo khoảng 28, nền phủ đen bán trong suốt | Chưa đo. Ưu tiên giới hạn chiều rộng |
| Drawer | Khoảng 304, header avatar và nhóm menu | Chưa đo |

## Component và trạng thái

- AppShell giữ trạng thái từng tab. PageShell dùng nút Back. SessionShell bỏ thanh tab. Header có avatar 40, tên, streak và settings.
- SetCard có chữ bìa, tiêu đề, số lượng, tiến độ. Khi quản lý hiển thị checkbox. Phân biệt menu ba chấm và thao tác mở thẻ. Không đặt button bên trong button.
- WordTile có Hanzi, Pinyin, nghĩa. Đã học dùng nền đậm. Cần nhãn truy cập ngoài màu. WordPreview thay đổi CTA theo trạng thái.
- WritingBoard có viền đen mảnh, hai đường trung trực và hai đường chéo nhạt. Tách lớp lưới, mẫu, nét đúng, nét đang viết và phản hồi. Giữ một hệ tọa độ khi xoay. Chỉ chặn cuộn trong bảng.
- SessionHeader giữ tiêu đề, chỉ số và timer hoặc ba chấm. Đánh dấu tích lũy số vòng. Ô đại diện từ ghép viền đậm ở chữ hiện tại. Memory không lộ đáp án qua ô phụ.
- Công cụ dùng icon nét mảnh kèm chữ. Erase, Next Step, Show All/Hide. Khi chấm thêm hai nút Sai và Đúng. Bảo đảm chữ tiếng Việt không bị cắt.
- Màu theo Quanzi-Plan, ưu tiên nền giấy, mực đen, viền trung tính. Dùng token CSS chung. Tránh chuyển các màu thương hiệu thành gradient. Hỗ trợ giảm chuyển động.

Kiểm tra thêm 360 × 800, 768 × 1024, 1024 × 768, 1440 × 900. Các khổ này là mục tiêu kiểm thử, chưa có ảnh tham chiếu trực tiếp.
