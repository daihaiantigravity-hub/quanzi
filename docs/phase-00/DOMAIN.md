# Hợp đồng nghiệp vụ đề xuất cho MíngQuán

## Tách trạng thái

| Trục | Giá trị đề xuất | Vai trò |
|---|---|---|
| sessionMode | tutorial, learn, practice, endless, review | Nguồn hàng đợi và điều kiện kết thúc |
| stage | trace, outline, memory | Số chấm và mức gợi ý khi học |
| writingMode | guidedNeat, guidedInk, selfCheck | Cách kiểm tra và hiển thị mực |
| scope | set, group, single, learned, due | Phạm vi tập thẻ |
| grade | pending, correct, incorrect | Phân biệt điểm dự đoán và điểm xác nhận |
| item | id, simplified, traditional, pinyin, definitions, glyphs | Một từ nhiều chữ vẫn là một thẻ |
| cursor | itemIndex, glyphIndex, strokeIndex | Vị trí đang viết, không thay thế stage |

Đừng dùng một enum duy nhất cho ba trục đầu. Ở Guided, engine trả phản hồi cho từng nét. Self-check cần nút Check theo Help. Đặt khả năng nối nét sau adapter. Chưa chứng minh Hanzi Writer hỗ trợ đầy đủ các dạng nối.

## Quy tắc dữ liệu

1. Danh sách bộ lưu quan hệ với itemId, thứ tự và bìa. Chuẩn hóa khoảng trắng và dấu phân cách. Loại trùng trong cùng bộ, giữ thứ tự đầu tiên. Không tách tự động 你好 khi người dùng chỉ định một từ. Từ đa âm cần khóa từ điển riêng.
2. Tiến độ thẻ dùng chung giữa các bộ. Tiến độ viết theo dạng chữ lưu riêng. Thay đổi hệ chữ không xóa lịch sử. Nghĩa cá nhân là lớp ghi đè, không sửa từ điển tĩnh.
3. Chia nhóm mặc định 10, nhóm cuối có thể ngắn hơn. Tính tỷ lệ từ số thẻ, chỉ làm tròn khi hiển thị. 1/300 có thể hiện 0% nhưng không được đánh mất thẻ đã học.
4. Snapshot hàng đợi khi bắt đầu. Learn lọc thẻ mới, Practice All lấy toàn phạm vi. Endless lấy mục đã học, tăng trọng số mục hay sai. Không suy ra công thức trọng số gốc.
5. Khi chấm, ghi kết quả một lần bằng khóa sessionId + attemptId. Transaction cập nhật attempt, phiên, thống kê và lịch nếu phù hợp. Không đếm lại khi render lại, Back hay reload. Tổng kết loại mục pending.
6. Đề xuất SRS theo kế hoạch cũ 1, 3, 7, 14, 30, 60 ngày. Sai 1–2 giữ cấp tối thiểu 1, từ 3 giảm hai bậc và xếp học lại. Tách số lần sai cùng nét để gợi ý khỏi lỗi toàn vòng. Mốc 04:00, giới hạn queue và mức phạt là lựa chọn MíngQuán.
7. Mục tiêu có hai cấu hình loại trừ nhau. By date lưu ngày bắt đầu và nhịp tại thời điểm Save. Ví dụ 100 mục/31 ngày làm tròn lên 4. Per day lưu số nguyên dương. Không suy ra ngưỡng on pace từ ảnh.
8. Backup JSON có schemaVersion và validate trước khi commit. Xuất file hoặc văn bản dùng cùng payload. Nhập danh sách đã biết chỉ cập nhật item hợp lệ, không thay hồ sơ. Tách hoàn toàn khỏi xóa dữ liệu.
9. Phân biệt bộ ẩn và bộ bị xóa. Xóa bộ cá nhân không xóa lịch sử học các mục dùng chung. Mất mạng không được xóa cache hợp lệ hay ghi đè dữ liệu cá nhân.

## Dữ liệu kiểm thử tối thiểu

```json
{
  "learned": ["一"],
  "group1": ["那","这","电话","好","哪","上","下","小","一","中国"],
  "demoInput": "你好,一,一",
  "demoItems": ["你好","一"],
  "goal": {"target":100,"days":31},
  "cardsPerGroup":10
}
```

Chỉ dùng dữ liệu này làm fixture. Thứ tự hiển thị các mục đã học có thể khác thứ tự preview. Chưa xác minh quy tắc sắp xếp tổng quát.
