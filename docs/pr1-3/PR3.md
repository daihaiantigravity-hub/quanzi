# PR3 · Tách bài học thật và ổn định bố cục

[Ảnh V1–V8](VISUAL.md) · P1. Tận dụng bảng viết và bộ dữ liệu đang có.

## C1 · Luồng và điểm vào

| Điểm vào | Hành vi | Kết thúc |
|---|---|---|
| Lần đầu | Chọn ngôn ngữ và hệ chữ, mặc định Việt và Giản thể. Bắt đầu 一, không hỏi telemetry | Hoàn thành một thẻ → Bộ chữ. Nếu bỏ qua → Home, không ghi điểm |
| Home có nháp | Nút “Tiếp tục học” mở đúng sessionId | Giữ queue và hỗ trợ đã sử dụng |
| Bộ chữ → Cơ bản → Học | Lọc thẻ mới trước khi chụp queue. Chỉ đưa mục đủ dữ liệu | Hết hàng đợi → tổng kết → về bộ. Hết thẻ mới thì mời luyện lại |
| Luyện lại | Vào bảng trống, không ba chấm, cho xác nhận lại điểm | Ghi lượt luyện, không cộng thẻ mới |
| /session/demo | Nhảy chữ, nhảy vòng, xem chẩn đoán, hiển thị rõ “Không tính vào tiến độ” | Về khu thử, không làm thay đổi Home |

Không để đường dẫn học thật chứa đáp án. Khi gặp mã phiên không tồn tại, hiển thị thông báo và lối về Home. Bảo toàn link M2 cũ để QA tái hiện.

### Máy trạng thái đề xuất

```mermaid
flowchart TD
 A["Tô theo nét"] --> B["Viết theo khung"]
 B --> C["Viết theo trí nhớ"]
 C --> D["Chốt thẻ"]
 D --> E{"Đã lưu?"}
 E -->|Chưa| F["Giữ kết quả và thử lại"]
 F --> D
 E -->|Rồi| G{"Còn thẻ?"}
 G -->|Có| A
 G -->|Không| H["Kết thúc theo điểm vào"]
```

- Với từ 你好, mỗi vòng lần lượt viết 你 rồi 好. Đánh dấu ô hiện tại bằng viền, không lộ chữ chưa làm trong Memory. Đây là quy ước MíngQuán cần xác nhận bằng test, không khẳng định Zishu có cùng thứ tự.
- Guided Trace và Outline tự qua sau animation thành công, không hiện hai nút điểm. Memory Guided mặc định chờ xác nhận. Nếu tự chuyển bật, chỉ tự chốt khi engine hoàn tất, không có lộ toàn mẫu và chưa ghi lần nào. Self-check luôn chờ người dùng. Chỉ cho self-check tại Memory hoặc Practice trong luồng thật. M2 vẫn cho thử mọi kết hợp.
- Chạm chấm đã qua cho phép quay lại và viết lại từ đầu vòng đó. Chấm tương lai bị khóa. Không xóa lỗi hoặc ghi thêm lượt chốt. Khi quay lại từ Settings giữ nguyên trạng thái, trừ đổi chế độ đã xác nhận ở A3.
- Back trong bài thật chưa có thẻ đã chốt thì lưu nháp, về nơi mở. Đã có kết quả và đang ở thẻ tiếp theo thì mở Summary, có Viết tiếp / Hoàn tất. Không tính thẻ dở. Khi hoàn tất chủ động bỏ phần dở cần nói rõ trước khi bỏ. Back khi có dialog đóng lớp trên cùng.

## C2 · Sửa từng vùng bàn viết

| Thành phần | Sửa cụ thể | Nghiệm thu |
|---|---|---|
| Header | Trái Back, giữa tên bộ và i/n, dưới là chấm vòng khi học, phải menu và bánh răng. Không để M2, T14 hoặc mã ảnh trong bài thật | Tên dài rút gọn, giữa không lệch theo số nút, tên đầy đủ trong nhãn truy cập |
| Thông tin | Pinyin nổi bật, nghĩa tối đa 2 dòng, Hán Việt nhỏ hơn. Khi dài mở chi tiết mà không đẩy bảng. Ô chữ con rỗng ở Memory | Không mất Pinyin sau khi chọn mode. Bật/tắt Hán Việt không đẩy bảng trong cùng cấu hình |
| Bảng | Một khung vuông cho lưới, mẫu, mực, trạng thái. Lưới Mễ/Điền giữ được. Đổi kích thước tính lại phép chiếu từ tọa độ chuẩn | Không nhân đôi nét, không đổi điểm vì resize. Không gắn lại engine vì thông báo thay đổi |
| Phản hồi | Dùng một dòng dành trước ngoài vùng mực. Ví dụ “Viết từ trái sang phải”. Không chỉ báo bằng màu. Không hiện tích trước khi có căn cứ | Lỗi không che nét, không làm bảng nhảy. Thông báo qua aria-live polite, không đọc lại từng pixel |
| Công cụ | Xóa, Gợi ý nét, Hiện/Ẩn mẫu. Xem nét và mode vào menu phụ. Self-check dùng vị trí chính cho Kiểm tra, xem mẫu vẫn truy cập được và ghi nhận hỗ trợ | Xóa khóa khi không có mực. Gợi ý khóa khi đã xong. Nút Kiểm tra không bị thay bằng Ẩn mẫu |
| Điểm | Dành sẵn chiều cao cho cặp Chưa đúng / Đúng bằng nhau. Trái viền, phải nền mực. Khi chưa chấm không có tab stop ở chỗ trống | Xuất hiện không gây cuộn hoặc dịch bảng. Chỉ hai lựa chọn có hiệu lực theo A1 |
| Công cụ phát triển | Đưa chọn 11 mục, mã kỹ thuật, JSON và chẩn đoán vào ngăn riêng của demo | Không tồn tại trong DOM bài thật. Demo mở ngăn không ảnh hưởng dữ liệu học |

## C3 · Responsive và bút

- Dọc ưu tiên header, thông tin, bảng, phản hồi, công cụ, chấm. Dùng 100dvh trừ safe area. Ví dụ ngân sách 390 × 844 với header 56, thông tin 136, bảng 374, phản hồi 32, công cụ 56, chấm 52 còn 138 px cho khoảng thở và inset. Bảng giảm theo chiều cao khi thật sự thiếu chỗ.
- Ngang 1100 × 660 cho bảng trái khoảng 440–490 px, thông tin và nút bên phải. Căn giữa vùng làm việc sau khi trừ header. Chọn bố cục theo diện tích khả dụng, không chỉ theo loại thiết bị.
- Khổ chuẩn 390 × 844, font 100%, không bàn phím ảo, mục tiêu cạnh ≥350 px. Khi viewport và nội dung thẻ không đổi, chênh tâm bảng giữa ba vòng và trạng thái chấm ≤4 CSS px mỗi trục. Không ẩn nội dung để đạt chỉ số. Khi zoom 200% cho phép cuộn dọc có chủ đích để đọc và bấm được.
- Chỉ touch-action none trên bề mặt viết. Theo dõi một pointer, capture khi bắt đầu và bỏ khi up/cancel. Pen Only bỏ qua ngón tay và chuột trên bảng, các nút bên ngoài vẫn bấm được để tắt. Nếu xoay giữa nét, hủy nét dở, giữ toàn bộ nét hoàn chỉnh.
- Vùng bấm tối thiểu 44 × 44 CSS px kể cả chấm nhỏ. Focus rõ, không focus tự động làm cuộn. Dialog trả focus về nút mở. Dùng nhãn Việt cho navigation, chuyển vòng, vị trí chữ và menu.

## C4 · Ba tab ngoài bài

- Home V6 giữ tên và cài đặt. Nếu không có nháp, ưu tiên “Bắt đầu học” hoặc “Luyện lại”. Nếu có nháp thì ưu tiên tiếp tục. Chỉ hiện bộ gần đây có lịch sử. Không đưa thông báo offline chưa xác minh.
- Bộ chữ V7 có lưới bộ, mặc định một bộ Cơ bản từ dữ liệu hoạt động. Preview tên, số thẻ, tiến độ, Xem tất cả, Học, Luyện lại. Đặt thẻ đơn trong chi tiết. Số thẻ đếm theo item riêng biệt. Không mặc định rằng 10 file nét tương đương 10 thẻ. Chỉ thêm 你好 khi có đủ nét và thông tin.
- Tiến độ V8 dùng chung bộ tính PR2. Thẻ lịch sử mở chi tiết ba vòng và lý do chưa đạt. Giao diện trống có nút Học ngay. Không dựng mục tiêu, bộ HSK hoặc bộ lọc chưa hoạt động.
- Giữ hướng tối giản nền giấy, mực đen, viền mảnh, khoảng cách theo bội 4. Dùng CSS variables cho màu, Tailwind cho bố cục, SCSS Modules cho bảng. Không nhúng ảnh đối chiếu làm nền trang.

Nghiệm thu T19–30 cùng toàn bộ PR1–2. Chưa nghiệm thu S Pen nếu chỉ dùng giả lập.
