# Luồng thao tác và chuyển trạng thái

Đối chiếu [mã ảnh](SCREEN_INVENTORY.md). Nút có mặt nhưng chưa thực thi ghi rõ trong [phạm vi](GAPS.md).

## F01 · Từ lần mở đầu tới bộ đầu tiên

ON-001 → Continue → ON-002 → mở giải thích ON-003 → Don’t send → ON-004 → tô 一 → ON-008 → viết theo khung → ô trống → hoàn thành → SET-013. Home cho thấy 1 Learned. Đường chọn gửi thống kê chưa thử.

## F02 · Chọn phạm vi học

```mermaid
flowchart TD
 A["Sets"] --> B["HSK 1 · Xem nhanh"]
 B --> C["View All"]
 C --> D["Group 1 · 1/10"]
 D --> E["Learning Mode · 9 mới"]
 D --> F["Practice All · 10"]
 D --> G["Một thẻ"]
 G --> H{"Đã học?"}
 H -->|Có| I["Practice"]
 H -->|Chưa| J["Learn"]
```

SET-115 → SET-117 → SET-119. WRT-126 học 那 trước. WRT-123 kiểm tra 哪 trước. Show All → WRT-124 → Back khi chưa chấm về nhóm. Không kết luận cơ chế xáo trộn từ một phiên.

## F03 · Chọn thêm bộ

SET-013 → kính lúp → SET-079 → cuộn SET-080…082 → X → SET-104. Ở màn rộng SET-103 có bốn cột. Việc bỏ chọn bộ chỉ nên đổi danh sách hiển thị trong MíngQuán.

## F04 · Tạo và học từ ghép

CUS-017 → CUS-018 → CUS-020 → CUS-021 → CUS-029 → CUS-030 → CUS-032 → WRT-033. Đưa cả 你好 vào một thẻ, hai ô con chỉ vị trí viết. Chạm ba chấm WRT-034. Settings rồi Back trở lại bài. Back từ bài về lưới.

## F05 · Quản lý bộ

CUS-022 → CUS-023 → CUS-024 → CUS-025 → Enter → chọn 一 → CUS-027 → Save. Không nhấn Delete, bộ vẫn có hai thẻ. Nhánh dấu cộng → CUS-075 → CUS-077 → Cancel. Chưa chạy gộp hoặc di chuyển.

## F06 · Tra cứu và cá nhân hóa

DIC-084 → DIC-085 → bật lọc DIC-086 → X DIC-087 → nhập 一 DIC-088 → chạm kết quả WRT-089 → chạm nghĩa WRT-090 → Cancel → Show All WRT-093 → kéo WRT-095 → WRT-098. Đổi ngang WRT-099 → Back DIC-100, vẫn còn truy vấn và bộ lọc.

## F07 · Endless và chấm điểm

WRT-107 → kéo 一 → WRT-108 → Correct → WRT-109 → Back → WRT-111 → Done. Tổng kết chỉ tính lượt đã chấm. NAV-057 vẫn trống sau ca thử. Chưa khẳng định lỗi hay quy tắc lưu.

## F08 · Mục tiêu và streak

HOME-055 → chạm thẻ mục tiêu → HOME-015 → Edit Goal → HOME-069 → Per day HOME-070 → By date → lịch HOME-073 → Cancel → Cancel. Chạm lửa HOME-067 để xem điều kiện. Chưa lưu mục tiêu mới.

## F09 · Quản lý dữ liệu

NAV-056 → Profile NAV-066 hoặc History NAV-057. Data Backup NAV-058 có tải, sao chép, nhập file và văn bản. Mark as Learned NAV-059 → Import NAV-060 → Import Text NAV-061 → Cancel. Hai chức năng có kiểu dữ liệu và phạm vi ghi khác nhau.

## F10 · Tùy chỉnh

Từ bánh răng trong bài mở CFG-035. Cuộn CFG-036 và CFG-043. Mở picker theo [danh sách dialog](DIALOGS.md). Attributions CFG-047. Licences CFG-044 → CFG-045. Back quay lại bài. Không sửa tùy chọn gốc.

## F11 · Nhánh có điều kiện, chưa chạy đủ

Theo [Help](HELP.md), tới hạn thì mở Daily Review từ Home. Meaning Recall ẩn nghĩa trước khi viết và yêu cầu tự đánh giá sau khi hiện nghĩa. Practice Incorrect dành cho mục sai sau bài kiểm tra. Most Missed cần ít nhất ba lần thử. Thiết kế fixture theo [ACCEPTANCE](ACCEPTANCE.md), không giả định UI tổng kết giống hoàn toàn Endless.
