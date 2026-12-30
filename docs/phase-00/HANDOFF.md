# Bàn giao cuối Phase 00 · MíngQuán

## Phạm vi đã xác nhận

Đã khảo sát bản web 1.4.1 trên Edge với hai kích thước trình duyệt. 87 ảnh chụp là bằng chứng từng trạng thái, gồm cả dialog, trạng thái chờ và cuộn. 4 ảnh WebP chính thức bổ sung cho kế hoạch gốc. Đây là tài liệu phân tích. Chưa có mã ứng dụng hoặc kết quả chạy test MíngQuán.

## Khi tài liệu khác nhau

1. Giữ yêu cầu sản phẩm của người dùng. Áp dụng quyết định MíngQuán dưới đây cho bản đầu.
2. Dùng [thay đổi sau khảo sát](DELTA.md), [nghiệp vụ](DOMAIN.md) và [kiểm thử](ACCEPTANCE.md) cho hành vi dự kiến. Ảnh mô tả Zishu, chỉ dùng để đối chiếu.
3. [Kế hoạch ban đầu](Quanzi-Plan.md) là bản tham chiếu lịch sử. Mốc thực hiện theo [CODEX.md](CODEX.md). Nội dung [chưa kiểm chứng](GAPS.md) không được báo đã đạt.

## Quyết định đề xuất cho bản đầu

| Vấn đề | Cách triển khai |
|---|---|
| Mở lần đầu | Tiếng Việt, Giản thể. Chọn hệ chữ rồi học 一. Không thêm telemetry hoặc dialog xin gửi dữ liệu. Không bắt tạo hồ sơ. |
| Hình thức | Giấy ngà, mực đen. Dùng số đo DESIGN ở hai khổ đã chụp. Tọa độ ảnh không phải kích thước cố định cho mọi thiết bị. |
| Bộ từ | Mỗi item tính một thẻ. Với từ ghép, thử lần lượt các chữ trong một vòng trước khi chuyển vòng. Đây là giả định cần kiểm tra thêm. |
| Chấm điểm | Phân biệt phản hồi từng nét và kết quả cuối thẻ. Cho sửa điểm trước khi ghi nếu Auto-Advance tắt. Bấm Sai hoặc xem đáp án ở Memory thì xếp học lại. Gợi ý đơn lẻ không tăng cấp. |
| Lịch | Chỉ cập nhật SRS ở Learn và Review sau khi chốt Memory. Practice, Endless và Search ghi lượt luyện riêng. Đếm ngày theo lịch địa phương, đổi ngày lúc 04:00. |
| Chống lặp | Nếu sai từ ba nét ở Memory, giảm hai cấp tối thiểu 0 một lần, đưa về Trace. Khi học lại đúng trong cùng phiên, không phạt hoặc tăng lần nữa, dùng cấp đã giảm, tối thiểu 1 nếu đã đạt. |
| Phạm vi M2 | Kiểm tra hướng, thứ tự, ba vòng và dữ liệu cục bộ. Tách nối nét, hiệu ứng mực và tự chấm thành khả năng riêng. Chưa khẳng định engine hỗ trợ đầy đủ. |
| Bảo toàn dữ liệu | Import phải kiểm tra trước khi ghi, có xác nhận và rollback. Chưa xác minh tương thích file Zishu. Không dùng dữ liệu thật để thử xóa. |

## Điều kiện bắt đầu

Có thể bắt đầu M1 và M2. Trước khi công bố tương đương toàn bộ Zishu, xử lý các nhánh P0 trong GAPS, kiểm thử thiết bị thật và xác minh dữ liệu được phép phân phối. Khi bàn giao từng mốc, tách kết quả tự động, thủ công và chưa chạy.
