# MíngQuán · Kiểm thử M2 và kế hoạch sửa sau Phase 00

**Quyết định đề xuất** — Giữ M2 làm phòng thử. Trước khi mở rộng HSK, hoàn thành một luồng học thật từ mở ứng dụng tới học 一, ôn lại, đóng trình duyệt và quay lại. Hiện có thể viết đủ ba vòng, nhưng chưa thể tin cậy tiến độ qua lần tải lại.

## 1. Phạm vi và mức tin cậy

- [Bản kiểm thử](http://localhost:5173/session/demo?item=m2-%E4%B8%80&stage=trace) trên Edge, chuột, viewport 390 × 844 và 1100 × 660. Bản tự nhận Phase 01–02, M2 Demo. Chưa biết commit. Kiểm thử giao diện, chưa đọc source hoặc chạy bộ test của repo.
- [Zishu](https://zishu.vercel.app/) mở lại trong đợt này ở Character Sets. Đã thấy Built-in, Custom, sáu bộ HSK và hành động cài app. Các màn Zishu khác đối chiếu với ảnh và thao tác ghi nhận ở Phase 00 của phiên bản 1.4.1. Không coi chúng là lượt chạy lại hôm nay.
- Các mã ON, HOME, SET, WRT, CFG, NAV, HELP, CUS, DIC trỏ tới tên ảnh trong docs/phase-00/images của bộ tài liệu cũ. Các mã Q dưới đây là ca thử mới. Không suy đoán kỹ thuật lưu trữ phía trong từ giao diện.
- P0 chặn sử dụng thật, P1 cần sửa trước beta, P2 cải thiện. “Thiếu” chỉ có nghĩa chưa thấy trong luồng đã mở, không kết luận mã nguồn chưa có.

## 2. Nhật ký kiểm thử và cách tái hiện

| ID | Thao tác trên localhost | Quan sát | Đánh giá |
|---|---|---|---|
| Q01 | Mở URL trực tiếp | M2 Demo 1/11, yī, nghĩa Việt, Hán Việt, nét 0/1 | Đạt mở đúng mục |
| Q02 | 一 Trace, kéo xấp xỉ (300,383) → (82,397) tại 390 × 844 | Cảnh báo ngược chiều, giữ 0/1 | Đạt |
| Q03 | Kéo lại (82,397) → (300,383) | 1/1, hiện Chưa đúng và Đúng | Đạt phản hồi |
| Q04 | Từ Trace chưa xác nhận, chạm chấm thứ ba rồi chọn 十 | Nhảy Memory, thanh M2 tô đậm đúng đáp án | P0 nếu dùng làm bài nhớ |
| Q05 | Chọn 十 ở Memory, so trước và sau F5 | URL vẫn memory. Trước tải lại là Hiện mẫu, sau tải lại là Ẩn mẫu dù lưới quan sát vẫn trống | P1 nhãn và trạng thái khởi tạo khác nhau. Chưa có bằng chứng mẫu thực sự hiện |
| Q06 | 十 Trace kéo dọc trước rồi ngang | Báo thứ tự hoặc dáng sai, 0/2. Ngang đúng lên 1/2 | Đạt trường hợp này |
| Q07 | Tại 1/2 đổi khổ sang 1100 × 660 | Vẫn 1/2, chuyển bố cục ngang | Đạt giữ bộ đếm. Chưa thử xoay giữa nét |
| Q08 | Home → Thử từ ghép 你好 | Hai vị trí 你 và 好, báo đang viết 1/2, 0/7 | Đạt bước vào. Chưa xác minh hoàn thành từ |
| Q09 | Từ URL 一 khi mẫu hiện, chọn Tự viết & tự chấm | Hướng dẫn bấm Kiểm tra nhưng chỉ thấy Xóa, Xem nét, Ẩn mẫu. Bấm Ẩn mẫu mới có Kiểm tra | P1 |
| Q10 | Tiếp Q09, không viết, bấm Kiểm tra | Hiện so sánh và hai nút Chưa đúng / Đúng khi Xóa vẫn bị khóa | P0 với bài tính điểm. Không bấm Đúng cho bản trống nên chưa xác nhận ghi điểm sai |
| Q11 | Home → Xem lại luồng mở đầu → Bắt đầu với chữ 一 | Vào cùng M2 Demo, thấy bộ chọn và Chẩn đoán M2 | P1 thiếu tách tutorial |
| Q12 | Viết 一, xác nhận Đúng từng vòng | trace → outline → memory → 十 trace 2/11 | Đạt thứ tự, khác đích tutorial Zishu |
| Q13 | Theo khung, thử lại đường kéo tại tọa độ cũ | Bảng đã dịch lên, Pinyin và nghĩa ra khỏi phần nhìn thấy. Nét bị từ chối. Kéo lại qua tâm mới được nhận | P1 bố cục. Không quy lỗi cho thuật toán |
| Q14 | Ở 十 chưa viết, bấm Quay lại | Tổng kết 1 mục, 3 lượt, 3 đúng, 0 chưa đúng, 100%. Có Viết tiếp và Hoàn tất | Đếm mục đúng, tỷ lệ chưa giải thích rõ |
| Q15 | Hoàn tất → Tiến độ | 3 lượt của 一. Theo khung có Lỗi 1 và được chấm Đúng. Header hiển thị 3 tại vị trí chỉ số chuỗi ngày | Cần tách điểm tự xác nhận, lỗi nét, chuỗi ngày |
| Q16 | F5 ngay trên Tiến độ | Từ 3 lượt về 0, lịch sử trống, header về 0 | P0 trước phát hành. Đây là giới hạn M2 đã ghi trên trang |
| Q17 | Home → Bộ chữ → Tiến độ → Cài đặt | Bộ thử M2, thông báo HSK và bộ riêng để sau. Tiến độ thông báo IndexedDB/SRS chưa triển khai. Cài đặt có 4 theme, 3 ngôn ngữ, S Pen và dung sai 50% | Đã có khung, chưa nghiệm thu lưu và tác dụng |
| Q18 | Mở tùy chỉnh trong bài | Có lưới Mễ/Điền, chỉ nhận bút, tự chuyển, Pinyin, nghĩa, Hán Việt và cấu tạo. Mô tả có mã WRT-108 | P2 bỏ mã kỹ thuật trên UI học |
| Q19 | Đo chiều cao document trong demo | 390 × 844 có 907 px lúc Trace, 965 px khi chấm, 901 px ở Memory. 1100 × 660 có 696 px | Có cuộn thật. Cần tách phần chẩn đoán trước khi kết luận kích thước bảng |
| Q20 | Quay về Home | Báo sẵn sàng ngoại tuyến 10/10 JSON, trong khi onboarding nói mọi dữ liệu được lưu trên thiết bị | Mới xác nhận thông báo. Chưa thử offline cold start |

Các tọa độ chỉ dùng để đối chiếu lần chạy. Khi tự động hóa, lấy hình chữ nhật bảng ngay trước mỗi lần kéo và tính tọa độ tương đối theo nét mẫu.

## 3. Sửa các điểm tài liệu cũ chưa quy định rõ

| Vấn đề | Quyết định đề xuất cho MíngQuán | Căn cứ |
|---|---|---|
| M2 và ứng dụng thật dùng chung điểm vào | Giữ /session/demo cho QA. Tutorial một thẻ riêng, xong đi Bộ chữ. Không đưa điểm demo vào tiến độ thật | Q11–12, ON-004, SET-013 |
| Trace và Practice đều hỏi điểm | Tutorial/Learn tự sang Outline sau Trace, sang Memory sau Outline khi đúng. Chỉ chốt kết quả học ở cuối Memory. Practice và Endless có thể hỏi lại điểm | WRT-108 là Endless, không phải bằng chứng cần chấm tay mỗi vòng học |
| Thanh chấm | Bài học thật cho lùi tới vòng đã qua. Không cho vượt vòng chưa đạt. Demo vẫn cho nhảy | HELP-062, Q04 |
| Memory | Ẩn chữ đích từ bảng, ô vị trí, bìa, tên tab, phân tích, tên truy cập và nhãn hover. Giữ Pinyin, nghĩa theo cấu hình. Dấu giữ chỗ 一 nên đổi thành ô rỗng để tránh trùng đáp án 一 | WRT-089, 123, Q04 |
| Từ ghép | Tạm chọn viết 你 rồi 好 trong mỗi vòng. Một thẻ, hai chữ con, ba vòng, một kết quả cuối. Chưa xác minh thứ tự này với Zishu | WRT-033, Q08 |
| Lượt và độ chính xác | Tách lượt vẽ, lượt vòng, lần chốt thẻ và số thẻ duy nhất. Không lấy số lần bấm Đúng làm số ngày | Q14–16 |
| Nhắc gợi ý | Ba lần sai liên tiếp trên cùng nét mới gợi ý. Reset khi qua nét. Gợi ý tự động không đồng nghĩa người học xác nhận đã nhớ | HELP-063. Chưa chạy ngưỡng này ở local |
| Khôi phục | URL nhận diện phiên, không quyết định điểm. Khôi phục thẻ, vòng, vị trí, lỗi và gợi ý đã ghi. Không khôi phục nét kéo dở | Đề xuất xử lý Q05, Q16 |

### Chốt định nghĩa điểm trước khi sửa giao diện

Ví dụ Q14 có thể đúng 100% theo xác nhận, vẫn có lỗi nét. Với thiết kế mới, hiển thị **1 thẻ hoàn thành · 3 vòng · 1 lỗi nét · 1/1 thẻ được xác nhận đúng**. Đưa chi tiết từng vòng vào lịch sử. Nếu thiếu dữ liệu số nét đã thử, không suy ra tỷ lệ nét đúng. Với 0 thẻ chốt, hiển thị “Chưa có dữ liệu”. Streak tính số ngày học đạt mục tiêu liên tiếp, không vượt 1 chỉ sau một ngày đầu.

## 4. Bảng đối chiếu phạm vi

| Khu vực | Zishu | MíngQuán cần làm |
|---|---|---|
| Home | HOME-014/055, ôn đến hạn, mục tiêu, Endless, tra cứu, gần đây | Thay phòng thử ở Home bằng việc cần làm hôm nay. Giữ nút mở phòng thử trong công cụ phát triển |
| Sets | Lần mở lại thấy HSK 1–6 có 300, 197, 491, 990, 1579, 1777 thẻ. SET-079/080/082 có HSK 7–9, luyện viết, chủ đề và bộ cũ | Thêm danh mục chọn bộ và nhóm. Số lượng là dữ liệu đối chiếu, không hardcode. Nút tìm bộ khác tra từ |
| Nhóm | SET-115/117/119, WRT-126 và 123 | Preview → View All → nhóm. Có 一 đã học trong nhóm 10 thì Learn 9 và Practice 10. Xử lý hết thẻ mới |
| Custom | CUS-018/020/029/030 | Tạo Demo từ 你好,一,一 phải được 2 thẻ, 50% nếu biết 一. Hỗ trợ sửa, chọn xóa, bìa và thư mục |
| Tìm kiếm | DIC-085/086/088/100, WRT-090 | Tra chữ, Pinyin, nghĩa, lọc đã học, quay lại giữ truy vấn. Nghĩa riêng lưu tách khỏi dữ liệu gốc |
| Viết | WRT-033/099/107/108 | Tách trạng thái phiên khỏi kiểu mực. Kiểm tra tự chấm, lặp chữ sai, hẹn giờ, nút xác nhận. Không ép nhập kiểu nối nét nếu engine chưa hỗ trợ |
| Progress | HOME-015/067/069/070, HELP-065 | Mục tiêu theo hạn hoặc theo ngày, chuỗi ngày, đến hạn, Most Missed từ 3 lần thử, lịch sử bền vững |
| Settings | CFG-035/036/037/038/039/049 | Giữ Hán Việt, lưới Điền và Pen Only. Kiểm chứng phát âm, nhớ nghĩa, kích thước nhóm, viết nối, kiểu mực và hiệu ứng trước khi báo tương đương |
| Dữ liệu | NAV-056/058/060 | Tách backup file/text khỏi khai báo chữ đã biết CSV/TSV. Xác thực trước khi ghi. Chưa thử xóa hoặc phục hồi |
| Ngoại tuyến | Zishu có lời mời cài app | Đổi nhãn M2 thành “Đã có 10/10 tệp nét mẫu”. Chỉ công bố offline khi thử khởi động lại, dữ liệu, ghi và đọc không mạng |

## 5. Kế hoạch sửa cho Codex

Thực hiện từng PR theo thứ tự. Tên module dưới đây mô tả trách nhiệm, cần ánh xạ vào repo thực. Giữ stack hiện tại. Không tạo lại dự án.

### PR1 · Chặn tự chấm trống và rò đáp án — P0

- Viết test đỏ cho Q04, Q05, Q09 và Q10 trước khi sửa. Tách biến stage, writingMode, revealState, acceptedInkCount, gradeState. Tính nhãn nút và lớp mẫu từ cùng nguồn.
- Vào self-check bắt đầu với bảng trắng. Kiểm tra luôn hiện, chỉ bật sau ít nhất một nét hợp lệ. Xóa hoặc pointercancel không để lại quyền chấm. Nếu muốn bỏ qua, dùng “Không nhớ”, không tính đúng.
- Guard ngay trong hàm ghi điểm. Không chỉ khóa button. Không chấp nhận callback cũ sau khi đổi thẻ. Gợi ý và xem toàn mẫu cần ghi nhận riêng.
- Nghiệm thu cả khi vào từ URL, chuyển mode, reload và quay lại. Memory không hiện đáp án trước khi xin gợi ý. Demo tách riêng và không ghi điểm thật.

### PR2 · Lưu tiến độ và sửa số liệu — P0

- Tách bản nháp phiên, sự kiện nét và kết quả thẻ. Dùng khóa ổn định sessionId + itemAttemptId cho một lần chốt, không dùng mã chữ làm khóa duy nhất vì Endless lặp chữ.
- Trong một transaction Dexie, ghi kết quả, lịch sử, cập nhật tiến độ và lịch ôn khi phù hợp. Xác nhận một lần dù double click hoặc reload. Khi ghi thất bại giữ bản nháp và báo thử lại.
- Lưu sau nét đã chấp nhận hoặc cuối vòng, không ghi từng pointermove. Không render số 0 trước khi đọc xong dữ liệu. Chỉ lưu dữ liệu người học thật từ luồng thật.
- Nghiệm thu bằng học một thẻ, F5, đóng tab, mở lại, đối chiếu Summary, Progress, Home. Kiểm tra thêm hai tab và migration. Không đưa dữ liệu demo vào lịch thật.

### PR3 · Luồng học và bố cục — P1

- Tách Tutorial, Learn, Practice, Endless, Review và Demo. Dùng chung bảng viết. Chuyển vòng qua máy trạng thái. Cấm dùng thông số URL để tự cấp kết quả.
- Khổ dọc bố trí header → gợi ý và ô chữ → bảng → công cụ → vùng xác nhận. Chuyển chọn chế độ vào bánh răng, bỏ thanh chữ và chẩn đoán khỏi bài thật. Dành sẵn vùng chấm để bảng không nhảy. Không tự focus làm cuộn trang sau khi chấm.
- Dùng chiều cao khả dụng theo 100dvh, trừ safe area và các hàng cố định. Bảng vuông giữ tọa độ chuẩn. Khi màn quá thấp, thu gọn thông tin phụ trước khi giảm bảng. Không khóa cuộn toàn app.
- Khổ ngang chia trái bảng, phải thông tin, công cụ và chấm. Kiểm thử 360×800, 390×844, 768×1024, 1024×768, 1100×660 và 1440×900. Ở 390×844, mục tiêu bảng rộng ít nhất 350 px và tâm không dịch quá 4 px giữa các vòng ở cùng cấu hình. Đây là ngân sách thiết kế đề xuất.
- Việt hóa nhãn trợ năng Writing stages, Glyph, Primary navigation. Nút chạm tối thiểu 44 px. Focus nhìn thấy, Escape đóng lớp trên cùng, trả focus về nút mở.

### PR4 · Học và ôn trọn luồng — P1

- Dùng bộ thử có dữ liệu được kiểm duyệt trước khi nhập kho lớn. Home → Sets → nhóm → học → tổng kết → Progress → ôn đến hạn. Chốt cách xử lý “đã biết”, bỏ qua, gợi ý và học lại.
- Dùng đồng hồ giả trong test cho 1/3/7/14/30/60 ngày và mốc 04:00 địa phương. Chỉ Learn/Review chốt Memory mới thay SRS. Không tăng nhiều lần một ngày. Quy tắc này của MíngQuán, chưa xác minh thuật toán nội bộ Zishu.
- Thử sai từ ba lần tại Memory, giảm tối đa hai bậc một lần rồi học lại, không phạt kép. Phân biệt lỗi toàn vòng và lỗi liên tiếp của cùng nét.

### PR5 · Hoàn thiện thư viện và bảo toàn dữ liệu — P1

- Từ điển có index, danh sách có phân trang hoặc ảo hóa khi đủ lớn. Tra cứu trả kết quả mới nhất dù request cũ về sau. Tạo bộ riêng, trùng, thiếu nét, giản/phồn và nghĩa Việt có nguồn.
- Backup có schemaVersion, preview, kiểm tra lỗi và rollback. Thử trên profile QA sạch. Không thao tác xóa dữ liệu người dùng. Cài PWA và kiểm tra bản production qua HTTPS hoặc localhost, không suy ra offline từ Vite dev server.

### PR6 · Hiệu năng và triển khai mở rộng — P2

- Dùng profiler xác minh trước khi tối ưu. Ghi số render khi kéo 100 điểm. Giữ đường mực tạm ngoài cập nhật state toàn trang, vẽ theo requestAnimationFrame, giải phóng listener khi đổi chữ. Chỉ nạp glyph hiện tại và kế tiếp.
- Đo p95 từ pointermove đến khung hình có mực, mục tiêu dưới 50 ms trên thiết bị đã ghi cấu hình. Tra sau khi index dưới 200 ms. Thử 100 lần chuyển thẻ và xác minh không tăng dần số listener. Đây là ngưỡng mục tiêu, chưa có số đo thực tế.
- Kiểm tra S Pen thật, đặt tay, đổi hướng màn hình, hủy nét, bút ra ngoài vùng và cảm ứng đa điểm. Mở rộng nối nét, hiệu ứng và nhận diện sau khi chấm cơ bản ổn định.

## 6. Bộ hồi quy bắt buộc

| ID | Dữ liệu và hành động | Kết quả mong đợi |
|---|---|---|
| R01 | 一 thuận, ngược, chạm điểm, kéo ngắn | Thuận qua, ngược báo hướng, điểm và đoạn quá ngắn không tính |
| R02 | 十 dọc trước, ngang rồi dọc | Sai không tăng. Đúng qua đủ hai nét |
| R03 | Sai cùng nét 3 lần rồi chuyển nét | Gợi ý đúng nét, bộ đếm cục bộ reset |
| R04 | Tự chấm trống, vẽ rồi xóa, hủy con trỏ | Không thể ghi Đúng ở cả ba ca |
| R05 | Memory từ URL, chuyển vòng và F5 | Cùng bố cục, nút Hiện mẫu, không lộ đáp án |
| R06 | 你好, đổi chiều sau 你 | Giữ chữ con, không chấm cả từ trước khi xong 好 |
| R07 | Đổi vòng khi hiệu ứng đang chạy | Không ghi callback thẻ cũ vào thẻ mới |
| R08 | Xác nhận liên tiếp, F5, mở tab mới | Một kết quả cuối, một cập nhật lịch |
| R09 | Thẻ thứ hai chưa chấm rồi thoát | Chỉ một mục đã hoàn tất. Viết tiếp không nhân đôi |
| R10 | 3 vòng một chữ, sai một nét rồi sửa | Một thẻ, ba vòng, một lỗi. Không tạo streak ba ngày |
| R11 | Một nhóm 10 đã biết 一 | Learn 9, Practice 10, không có phiên 1/0 |
| R12 | Tạo 你好,一,一 rồi tra cứu và Back | Hai thẻ, truy vấn và bộ lọc giữ nguyên |
| R13 | Xong bài lúc 03:59 và 04:01, giả lập ngày kế | Tính đúng ngày học, không cộng hai lần |
| R14 | Offline sau khi tải gói, đóng mở lại | Vẽ, tra và ghi được. Thiếu gói báo đúng tên |
| R15 | Backup hỏng, bản mới hơn, file hợp lệ | Không mất dữ liệu, phục hồi hợp lệ khớp số lượng |
| R16 | 6 khổ màn hình, zoom và bàn phím | Không che hướng dẫn, không nhảy bảng, focus hợp lệ |
| R17 | 10 chữ M2 bằng chuột, tay, S Pen | Ghi riêng số nhận nhầm và từ chối sai của từng thiết bị |

## 7. Prompt đưa cho Codex

> Đọc báo cáo này cùng docs/phase-00. Giữ nguyên code hiện có và dữ liệu người dùng. Trước hết lập bảng Q01–Q20 với component, store và test tương ứng. Chạy lại Q04, Q05, Q09, Q10, Q13, Q16 trên commit hiện tại bằng profile thử. Viết test tái hiện trước khi sửa. Thực hiện PR1–PR3, sau đó PR4–PR6 theo phụ thuộc. Không đánh đồng demo với luồng thật. Chạy typecheck, lint, unit, E2E và build. Ghi commit, viewport, ảnh trước/sau, kết quả từng R01–R17, ca bị chặn và lý do. Không báo đạt bút thật hoặc offline khi chỉ chạy mô phỏng. Không công bố tương đương Zishu khi nhánh quan trọng chưa có bằng chứng.

**Giới hạn** — Lần này đã kiểm tra trực tiếp 一, một phần 十, điểm vào 你好 và các màn điều hướng nêu trên. Chưa đánh giá đầy đủ 8 chữ còn lại, hiệu năng, thiết bị thật, mọi theme, offline, backup, SRS hoặc mã nguồn. R01–R17 là kế hoạch hồi quy, không phải 17 ca đã đạt.
