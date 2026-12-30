# Kịch bản nghiệm thu MíngQuán

**A** có ảnh trực tiếp. **H** theo hướng dẫn. **Q** yêu cầu đề xuất. Chưa chạy test trên MíngQuán. Dùng dữ liệu tại [DOMAIN](DOMAIN.md). Mỗi ca dùng database thử riêng.

| ID | Cơ sở | Thao tác | Kết quả cần đạt |
|---|---|---|---|
| T01 | Q · đối chiếu ON-001 | Mở lần đầu, giữ tiếng Việt và Giản thể rồi tiếp tục | Vào bài 一, không hỏi thống kê và không yêu cầu tài khoản |
| T02 | A ON-008, HOME-014 | Viết đủ ba vòng | Vào Sets, 1 Learned, 1/100 |
| T03 | A HOME-067 | Chạm lửa | Hiện hiện tại, kỷ lục và mục tiêu 4 |
| T04 | A HOME-073 | Đổi mode, mở lịch, hủy hai lần | Trở lại Progress, mục tiêu cũ còn nguyên |
| T05 | Q | Nhập mục tiêu 0 hoặc ngày quá khứ | Báo lỗi tại trường, không ghi |
| T06 | A SET-103 | Mở danh mục và xoay ngang | 2 thành 4 cột, có checkbox, X đóng |
| T07 | A SET-117 | Mở HSK 1 và View All | Nhóm 1 hiển thị 1/10, kể cả khi bộ hiện 0% |
| T08 | A WRT-126 | Học nhóm 1 | 9 mới, không có 一 |
| T09 | A WRT-123 | Practice All cùng nhóm | 10 mục, bảng trống |
| T10 | A SET-121, CUS-032 | Mở 一 và 你好 trong các lưới tương ứng | Practice cho mục đã học, Learn cho mục mới |
| T11 | A CUS-018 | Mở form rỗng | Create Set bị khóa |
| T12 | A CUS-029 | Tạo Demo từ fixture | 2 thẻ, 50%, 你好 chưa tách |
| T13 | A CUS-027 | Remove rồi chọn một mục | Đếm 1, bật Delete, chưa xóa |
| T14 | A WRT-033 | Learn 你好 | 2 ô, bắt đầu bằng 你 |
| T15 | A DIC-085 | Tra water khi chỉ biết 一 | 水 ở đầu, có cả từ ghép |
| T16 | A DIC-086 | Bật lọc rồi xóa query | Không có kết quả đã học, xóa giữ lọc |
| T17 | A DIC-100 | Nhập 一, vào luyện rồi Back | Giữ query và checkbox |
| T18 | A WRT-090 | Chạm nghĩa và Cancel | Về bài không thay nghĩa |
| T19 | H HELP-065 | Lưu nghĩa riêng, mở lại từ nơi khác | Hiện nghĩa đã lưu |
| T20 | A WRT-124 | Show All | Hiện mẫu, nút thành Hide |
| T21 | H HELP-063 | Sai cùng một nét ba lần | Gợi ý nét đó |
| T22 | H HELP-062 | Chạm chấm vòng trước | Quay lại vòng đã qua |
| T23 | A WRT-108 | Endless viết 一 thuận chiều | Có thể xác nhận hoặc sửa điểm |
| T24 | A WRT-111 | Correct, Back ở mục 2 | 100%, 1 đúng, 1 mục, 1 lượt |
| T25 | H HELP-065 | So sánh 2 với 3 lượt có lỗi | Chỉ đủ ngưỡng từ 3 lượt mới vào Most Missed |
| T26 | Q | Tạo ba mục quá hạn và một mục tương lai | Review chỉ lấy ba mục quá hạn |
| T27 | Q | Gửi xác nhận hai lần, reload | Một kết quả và một lần tăng SRS |
| T28 | Q | Import JSON hỏng hoặc sai version | Báo lý do, dữ liệu trước còn nguyên |
| T29 | Q | Xuất rồi khôi phục ở database rỗng | Khớp hồ sơ, bộ, nghĩa riêng, tiến độ và lịch |
| T30 | Q | Tải đủ gói, ngắt mạng, reload | Tra cứu, vẽ, ôn và lưu được |
| T31 | Q | Dùng S Pen, chạm tay, đổi chiều giữa bài | Không phát sinh nét tay khi Pen Only, giữ vị trí |
| T32 | Q | Mở lịch bằng bàn phím rồi Escape | Chỉ đóng lịch, focus về nút lịch |
| T33 | Q | Chuyển Giản thể sang Phồn thể rồi quay lại | Lịch sử cũ được giữ |
| T34 | Q | Viết 十 sai thứ tự và 一 ngược chiều | Báo lỗi theo engine đã hiệu chỉnh, không tự hoàn tất |
| T35 | Q | Nhập CSV có mục trùng và dòng lỗi | Báo mục hợp lệ, trùng, lỗi trước khi ghi |
| T36 | Q | Mở bộ không còn thẻ mới | Không khởi tạo phiên 1/0, có lối luyện lại |
| T37 | Q | Chốt Memory đúng từ cấp 2, không gợi ý | Cấp 3, ôn lúc 04:00 sau 7 ngày học |
| T38 | Q | Memory cấp 3 sai 2 nét, hoàn thành đúng | Giữ cấp 3, đặt lại chuỗi đúng |
| T39 | Q | Memory cấp 4 sai 3 nét rồi học lại đúng | Về Trace, chỉ giảm một lần xuống 2, hoàn thành lại vẫn cấp 2 |
| T40 | Q | Practice và Endless cùng một chữ đã có lịch | Ghi lượt luyện, không tăng cấp hoặc đổi hạn SRS |
