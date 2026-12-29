# PR2 · Lưu phiên và thống kê có thể kiểm chứng

[Ảnh V5 và V8](VISUAL.md) · P0 cho tiến độ học thật. Bản M2 hiện tự mô tả chỉ lưu trong phiên.

## B1 · Xác định đơn vị

| Khái niệm | Khi nào đếm | Không đếm |
|---|---|---|
| Lỗi nét | Engine từ chối một nét đã gửi | pointercancel, đổi viewport, nét mẫu |
| Vòng | Đã xong tất cả chữ con trong một stage | Đổi mode hoặc chỉ xem đáp án |
| Lượt chốt thẻ | Đã xác nhận thẻ cuối Memory hoặc một lượt Practice | Trace, Outline, chữ con, thẻ pending |
| Mục duy nhất | Số itemId khác nhau đã chốt trong phạm vi thống kê | Lặp lại cùng thẻ |
| Đã học | Thẻ đạt Memory trong tutorial/learn lần đầu theo chính sách dưới đây | Demo, Practice, đã xem toàn đáp án |
| Chuỗi ngày | Số ngày liên tiếp đạt mục tiêu thật, tối đa một lần/ngày | Số lượt bấm Đúng |

Tỷ lệ xác nhận đúng = lượt verdict correct / tổng lượt đã chốt. Mẫu số 0 hiển thị “—”. Một thẻ ba vòng có một lỗi Outline vẫn có thể là 1/1 xác nhận đúng, 3 vòng, 1 lỗi. Không gọi đây là độ chính xác từng nét. correct sau khi lộ toàn mẫu trong Memory vẫn lưu là tự đánh giá có hỗ trợ, yêu cầu thử lại trước khi cấp trạng thái đã học. Không thu hồi thẻ từng học chỉ vì một lượt sai. Chưa có mục tiêu thật thì ẩn lửa, không suy diễn streak.

## B2 · Hợp đồng lưu đề xuất

Dùng Dexie/IndexedDB theo stack hiện có. Kiểm tra tên database và version trước, không xóa DB khi nâng cấp.

| Store | Khóa / index | Nội dung tối thiểu |
|---|---|---|
| sessions | sessionId, status, updatedAt | mode, queue cố định, vị trí, thời gian hoạt động, revision, trạng thái active/paused/finished |
| drafts | sessionId | attemptId ổn định, itemId, stage, glyphIndex, nét đúng đã xong, lỗi và hỗ trợ từng vòng, version dữ liệu |
| attempts | khóa ghép sessionId + attemptId, index itemId, studyDay | điểm cuối, mode, lỗi từng vòng, hint, reveal, thời điểm và duration |
| itemProgress | itemId | firstLearnedAt, lastPracticedAt, số lượt và hệ chữ phù hợp |

- Không dùng itemId làm khóa lượt. Tạo attemptId khi vào lượt, giữ qua retry ghi và reload. Luyện lại có chủ đích tạo ID mới. Demo dùng kho tạm tách biệt, không ghi attempts học thật. Nếu giữ báo cáo demo, chỉ xem ở khu thử.
- Tính tổng từ attempts đã commit trước khi cần cache. Một selector dùng chung cho Home, Progress và Summary, có phạm vi toàn bộ hoặc phiên tương ứng. Chỉ số tiến độ bộ dùng itemProgress. Không cộng số bộ chứa cùng chữ.
- studyDay tính theo lịch địa phương đổi ngày lúc 04:00, lưu ngày và múi giờ tại lúc chốt. Chưa tính lịch SRS ở PR2. Lưu các trường đủ để PR4 áp dụng mà không chấm lại lịch sử.

## B3 · Ghi và khôi phục

1. Sau khi nhận nét hoàn chỉnh, cập nhật checkpoint. Không ghi theo từng pointermove. Xếp hàng theo revision. Bỏ ghi cũ nếu phiên đã chốt hoặc sang lượt khác. Không phụ thuộc duy nhất vào beforeunload.
2. Khi chốt, transaction đọc session và attempt. Nếu đã có cùng ID và cùng payload nghiệp vụ thì trả kết quả cũ. Nếu ID trùng nhưng điểm khác, trả xung đột, không ghi đè. Kiểm tra revision và quyền chấm A1.
3. Thêm attempt, cập nhật itemProgress, con trỏ và draft kế tiếp hoặc kết thúc phiên trong cùng transaction. Commit thành công rồi mới chuyển UI. Không gọi TTS, fetch hoặc animation trong transaction.
4. Lỗi quota hoặc quyền lưu thì giữ kết quả đang chờ trong bộ nhớ, hiện “Chưa lưu được tiến độ” và nút Thử lại. Không hiển thị thành công hoặc tự bỏ lượt. Double click, Enter và auto-advance dùng chung đường ghi.
5. F5 tải DB trước khi hiển thị tổng. Khôi phục đúng queue, chữ, vòng, lỗi, hỗ trợ và số nét hoàn chỉnh. Không phục hồi pointer đang kéo. Với mực tự do chưa có dữ liệu đường vẽ đã lưu, yêu cầu viết lại chữ hiện tại và khóa chấm. Nếu dữ liệu nét đổi phiên bản, phục hồi từ đầu chữ và thông báo.
6. Hai tab mở cùng phiên dùng revision trong transaction. Tab cũ nhận thông báo tải lại trạng thái. Không ghi lùi checkpoint. Migration kiểm thử trên bản sao, không chạm dữ liệu cá nhân.

## B4 · Hiển thị

- Summary ghi rõ “Thẻ đã hoàn thành”, “Lượt xác nhận”, “Đúng”, “Chưa đúng”, “Lỗi nét”, “Thời gian luyện”. Loại pending. Viết tiếp trở lại đúng vị trí. Hoàn tất không ghi thêm kết quả.
- Progress có loading, empty, ready, error riêng. Empty có CTA bắt đầu. Lịch sử có thời điểm, từ, chế độ, trạng thái hỗ trợ và lỗi. Nêu rõ dữ liệu lưu trên trình duyệt này.
- Đổi “Sẵn sàng ngoại tuyến” thành “Đã có 10/10 tệp nét mẫu” chỉ ở chẩn đoán và chỉ khi kiểm tra thực sự đủ. Không suy ra PWA từ số JSON.

Nghiệm thu T11–18 bằng fixture phiên thật trong PR2, chạy lại qua UI sau PR3. Không yêu cầu dữ liệu demo tồn tại sau F5.
