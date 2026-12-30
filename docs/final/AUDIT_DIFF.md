# Đối chiếu thực tế: MíngQuán (`localhost:4173`) vs Zishu (`v1.4.1`)

**Ngày kiểm tra trực tiếp**: 29/12/2026 · Viewport chính `390×844` (đối chiếu thêm `1100×660` từ ảnh Phase 00).
Tài liệu này ghi rõ từng **màn hình, dialog, bottom sheet, luồng thao tác và tính năng** đang **thiếu**, **lệch luồng**, **dư thừa**, hoặc **lộ ngôn từ kỹ thuật**.

---

## A. Đang thiếu trong MíngQuán (có trong Zishu)

| # | Nhóm | Có trong Zishu (bằng chứng) | Hiện trạng MíngQuán (`localhost:4173`) | Mức độ |
|---|---|---|---|---|
| M01 | Shell / Điều hướng | Avatar chữ cái tròn bên trái mở **Drawer trượt trái** (`NAV-056`) | Logo `全` chỉ là link tĩnh về `/home`, không có Drawer | **P0** |
| M02 | Shell / Điều hướng | **Nút lửa Streak (`🔥 0`)** trên header cạnh bánh răng, bấm mở **dialog Streak** (`HOME-067`) | Đã ẩn khỏi header, chỉ xem được chuỗi trong `/progress` | **P1** |
| M03 | Drawer | **Trang Hồ sơ** (`/profile`): avatar có nút camera đổi ảnh, ô `Tên`, `Lưu hồ sơ`, `Hướng dẫn sử dụng` (`NAV-066`) | Chưa có | **P1** |
| M04 | Drawer | **Trang Lịch sử luyện** (`/history`): màn trống sạch + danh sách phiên/lượt (`NAV-057`) | Đang nhồi chung vào cuối `/progress` | **P1** |
| M05 | Drawer | **Trang Hướng dẫn sử dụng** (`/help`): giải thích ngắn cách học, chấm vòng, bút, streak, bộ chữ, lỗi (`HELP-062..065`) | Chưa có | **P1** |
| M06 | Drawer | **Mục Cài đặt ứng dụng** (`Install App` hiện có điều kiện khi hỗ trợ cài PWA) + **Gửi phản hồi** (ẩn hoặc mở mail/link cấu hình sau) | Không có mục cài app trong Drawer; đang có trang `/offline` riêng | **P2** |
| M07 | Onboarding | Luồng mở đầu sạch: chọn Ngôn ngữ + Hệ chữ → **Tutorial viết `一` 3 vòng ngay** → kết thúc vào `/sets` (`ON-001`, `ON-004..008`) | `/` chuyển thẳng `/home`, phải tự bấm link mới vào `/onboarding` | **P1** |
| M08 | Home | Nút **`Tôi đã biết vài chữ`** đặt gọn ngay dưới nút CTA chính khi người dùng mới (`HOME-014`) | Đang nằm chung ở hàng 4 link chữ gạch chân cuối trang | **P1** |
| M09 | Home | **Thẻ mục tiêu có vòng tròn tiến độ (`%`), ngày hạn, `X chữ/ngày` và badge nhịp học** (`HOME-014/055`) | Chỉ có 1 thẻ chữ phẳng hiển thị tỷ lệ xác nhận đúng | **P1** |
| M10 | Home | Thẻ đen **Luyện tự do (`Endless Practice`)** nổi bật & thẻ **Tra cứu chữ (`Search Characters`)** rộng toàn hàng ngay dưới mục tiêu (`HOME-014/055`) | Đang thu thành lưới 2×2 chung với `Nhận diện` và `Bút thuận` (làm chữ bị cắt `...`) | **P0** |
| M11 | Bộ chữ (`Built-in`) | **FAB kính lúp** ở góc dưới phải bật/tắt chế độ **Tìm & chọn thêm bộ dựng sẵn** (thanh lọc + checkbox trên từng bìa) (`SET-079/103`) | Chưa có chế độ chọn bộ dựng sẵn | **P2** |
| M12 | Bộ chữ (`Custom`) | Trạng thái trống đẹp + nút `Tạo bộ đầu tiên` + **FAB dấu `+`** mở **Bottom Sheet (`Tạo thư mục` / `Tạo bộ`)** (`CUS-017/075`) | Đang dùng 2 nút nằm ngang (`Tạo thư mục`, `Tạo bộ`) | **P1** |
| M13 | Bộ chữ | **Modal xem nhanh bộ chữ (`Set Preview`)** khi chạm bìa bộ: tiêu đề, `⋮` (`Đánh dấu tất cả đã học`), `×`, số thẻ, mô tả, `%`, **tối đa 10 chip xem trước + `+N`**, nút `Học nhóm 1`, `Xem tất cả`, `Luyện tập` (`SET-115`, `CUS-029`) | Chạm bìa bộ nhảy thẳng vào trang `/sets/:id` nặng thông tin | **P0** |
| M14 | Bộ chữ | Nút **`Ẩn nhóm / Hiện nhóm`** ở màn `Xem tất cả` để chuyển giữa danh sách nhóm (`Nhóm 1 · 1/10`) và lưới 3 cột toàn bộ (`SET-117`) | Đang dùng dải chip nhóm + dropdown `Cỡ nhóm` chen giữa header và thẻ | **P1** |
| M15 | Bộ chữ | Màn **Chi tiết nhóm** lưới 3 cột sạch (thẻ đã học đảo màu nền đen chữ trắng) + cặp nút `Chế độ học` / `Luyện tất cả` + nút `Nhóm tiếp theo` (`SET-119`) | Đang gộp chung vào `/sets/:id` với nhiều đoạn chữ mô tả | **P0** |
| M16 | Bộ chữ / Thẻ | **Modal xem nhanh chữ (`Character Preview`)** khi chạm 1 ô chữ trong nhóm/bộ: chữ lớn, nút **loa phát âm**, Pinyin, nghĩa, nhãn `✓ Đã học`, nút `Đóng` và `Học` / `Luyện` (`SET-121`, `CUS-032`) | Chạm ô chữ nhảy thẳng vào bài viết, không cho xem trước hay nghe phát âm | **P0** |
| M17 | Bộ cá nhân | **Bottom Sheet thao tác bộ** khi chạm `⋮` trên bìa bộ cá nhân: `Đánh dấu tất cả đã học`, `Sửa bộ`, `Đổi tên`, `Xóa` (`CUS-022`) | Phải mở vào trong bộ mới có nút `Quản lý` và `Xóa bộ này` | **P1** |
| M18 | Bộ cá nhân | **Trình sửa bộ 2 tab (`Thêm` / `Xóa`)** + nút bút **đổi tên tại chỗ** + nút chọn **ảnh/chữ bìa** + thanh `0 đã chọn · Chọn tất cả · Xóa` (`CUS-023..027`) | Đang nhét ô input thêm và chọn xóa trực tiếp lên trang `/sets/:id` | **P1** |
| M19 | Tra cứu | Màn trống có **gợi ý ví dụ 3 nhóm** (`Pinyin`, `Chữ Hán`, `Tiếng Anh/Việt`) (`DIC-087`) | Khi ô tìm trống đang đổ toàn bộ 22 mục ra màn hình | **P1** |
| M20 | Tra cứu | Chạm kết quả mở **màn luyện thẳng** (hoặc **Modal xem nhanh chữ** để chọn `Luyện` / `Thêm vào bộ`) thay vì nút `Luyện` + `Ghi chú` lặp ở mọi dòng (`DIC-088`, `WRT-089`) | Mỗi dòng đang gắn 2 nút `Luyện` và `Ghi chú` gây chật màn `390px` | **P1** |
| M21 | Luyện viết | **Chạm dòng nghĩa trong bài viết** mở dialog **`Sửa nghĩa riêng`** (input nhiều dòng, `Hủy` / `Lưu`) (`WRT-090`) | Chưa có thao tác sửa nghĩa ngay trong bài viết (mới có ở `/dictionary`) | **P1** |
| M22 | Luyện viết | **Nút/tùy chọn Tự phát âm tiếng Trung (`Auto-Pronounce`)** & nút loa phát âm (Web Speech API `zh-CN`/`zh-TW` có fallback) (`CFG-035`, `SET-121`) | Chưa có phát âm | **P1** |
| M23 | Progress | **Vòng cung mục tiêu lớn** có nút `Chỉnh mục tiêu`, khoảng ngày, `Ngày x/y · z dự kiến`, nhãn `đúng tiến độ / chậm tiến độ`, thanh 3 chỉ số (`Đã học / Thời gian / Chuỗi`), **2 thẻ `Hôm nay` (`Học x/y` & `Ôn`)** (`HOME-015`) | Chỉ có card chữ phẳng + 4 ô số + danh sách lịch sử dài | **P1** |
| M24 | Progress | **Dialog `Đặt mục tiêu`** giữ nháp riêng từng tab (`Theo hạn` / `Theo ngày`) và ô chọn ngày kiểu lịch chuẩn (`HOME-069/070/073`) | Đã có dialog nhưng là 2 input cơ bản, chưa có nhãn khóa nhịp dễ hiểu và nút đóng `Escape` | **P1** |
| M25 | Settings | Cấu trúc **1 danh sách cuộn có phân nhóm rõ**: `Giao diện` (`Theme`, `Màu nền`, `Màu nhấn`, `Đảo màu`), `Luyện tập`, `Hiển thị nét`, `Chung`, `Thông tin` (`CFG-035/036/043`) | Đang chia thành các Card rời, chưa có `Đảo màu`, `Màu nền`, `Màu nhấn`, `Hiện lưới` toggle, `Tự phát âm`, `Nhớ nghĩa`, `Cỡ nhóm`, `Độ dày nét`, `Rung phản hồi` | **P1** |
| M26 | Khai báo đã biết | Màn sạch: biểu tượng + tiêu đề + số chữ đã học + nút **`Nhập ▾`** mở popup (`Nhập văn bản` / `Nhập từ CSV/TSV`) (`NAV-059..061`) | Đang hiện ngay form textarea + 2 toggle + 4 dòng thống kê trên mặt trang | **P1** |
| M27 | Catalog thật | Kho HSK 1–6 / HSK 7–9 / Chủ đề / Luyện viết (`SET-013/080..082`) | Mới có 1 bộ khởi đầu 13 thẻ do chưa có dữ liệu cấp phép | **Blocked (Dữ liệu)** |
| M28 | Bàn phím / Dialog | Nhấn `Escape` đóng mọi modal/sheet/drawer | Modal **`Tạo thư mục mới`** ở `/sets` hiện **không đóng khi bấm `Escape`** | **P0 (UX bug)** |

---

## B. Lệch luồng / thao tác gây lạ lẫm

| # | Vị trí | MíngQuán hiện tại | Zishu (quen thuộc) | Cách chỉnh chốt |
|---|---|---|---|---|
| F01 | Mở lần đầu | Vào thẳng `/home`, hiện thẻ resume/bắt đầu | Onboarding ngôn ngữ + hệ chữ → viết `一` ngay → xong sang `/sets` | Nếu chưa hoàn tất onboarding & chưa có dữ liệu thật → vào `/onboarding` |
| F02 | Chạm bìa bộ chữ | Nhảy sang trang `/sets/:id` chứa cả nhóm, dropdown, mô tả, 3 nút, lưới thẻ | Mở **Modal xem nhanh** → `Học nhóm 1` hoặc `Xem tất cả` → `Nhóm` → `Chạm ô chữ` (Preview Modal) → `Học`/`Luyện` | Áp dụng đúng 3 cấp nhẹ nhàng của Zishu |
| F03 | Nút `Cỡ nhóm` | Nằm nổi ngay trong `/sets/:id` | Nằm trong **Cài đặt** (`Số thẻ mỗi nhóm`: thanh trượt `5–30`, mặc định `10`) | Chuyển vào `/settings` |
| F04 | Nút `Kiểm tra` / `Ẩn mẫu` | Đang đặt `Ẩn mẫu` / `Hiện mẫu` chung với 3 chế độ có trong `selfCheck` | Nút công cụ luôn gọn: `Xóa`, `Gợi ý nét`, `Hiện mẫu` (chỉ thêm `Kiểm tra` khóa/bật đúng PR1 khi đang ở `Tự viết & tự chấm`) | Giữ an toàn PR1 nhưng trình bày thanh mảnh, không bọc khung nặng nề |
| F05 | Quản lý dữ liệu | Rải ở 4 link cuối `/home` **và** lặp lại ở `/settings` | Gom gọn 1 chỗ duy nhất trong **Avatar Drawer** (`Sao lưu dữ liệu`, `Lịch sử luyện`, `Đánh dấu đã học`, `Trợ giúp`, `Cài ứng dụng`) | Xóa khỏi `/home` và `/settings` (giữ deep link `/backup`, `/known`, `/history` bình thường) |
| F06 | Tra cứu khi rỗng | Hiển thị cả danh sách 22 mục ngay khi chưa gõ | Hiển thị hướng dẫn ngắn + ví dụ tìm (`Pinyin`, `Chữ Hán`, `Tiếng Anh/Việt`) | Dùng empty state giống `DIC-087` |
| F07 | Đổi màu giao diện | 4 preset cứng (`Giấy ngà`, `Giấy trắng`, `Mực đêm`, `Trúc xanh`) | `Theme` (`Hệ thống / Sáng / Tối / Hai màu`) + `Màu nền` + `Màu nhấn` + `Đảo màu` (`Giấy ngà` + `Đen` mặc định) | Nâng cấp sang bộ chọn Duotone (giữ `Giấy ngà` + `Mực đen` làm mặc định) |

---

## C. Tính năng thừa / khác Zishu đang làm rối app

1. **Lưới 2×2 `Nhận diện` và `Bút thuận` trên `/home`**: không có trong Zishu, lại chiếm diện tích khiến Home mất vẻ gọn gàng và làm cắt chữ `"Chọn nghĩa & c..."`.
2. **Link `Phòng thử` (`/session/demo`) trên `/home`**: là công cụ QA/phát triển, không nên hiện với người học thật.
3. **Link `Gói ngoại tuyến` (`/offline`) trên `/home` và màn kỹ thuật hiển thị `SHA-256`, `Service Worker`, `IndexedDB`**: không có trong Zishu. Gói dữ liệu ngoại tuyến nên tự hoạt động ngầm hoặc chỉ nằm gọn trong 1 dòng nhỏ `Dữ liệu ngoại tuyến` ở cuối **Cài đặt** không chữ kỹ thuật.
4. **Cột/nút `Ghi chú` riêng trên mọi dòng kết quả tra cứu**: gây lặp và chật trên mobile. Đưa vào dialog `Sửa nghĩa riêng` khi chạm dòng nghĩa trong bài viết (`WRT-090`) hoặc trong modal xem trước chữ (`SET-121`).
5. **Nút `Luyện tự do` bị khóa mờ ngay trên Home khi mới dùng**: với người chưa học chữ nào, ẩn nút hoặc hiển thị thông điệp gọn `"Học chữ đầu tiên để mở luyện tự do"` thay vì ô xám bị khóa cạnh ô active.
6. **Hiển thị `Hán Việt` bắt buộc mọi nơi**: Zishu không có dòng `Hán Việt` nên nếu luôn bật trên màn viết/tra cứu nhìn sẽ dày hơn. Giải pháp tốt nhất cho người Việt: **giữ tùy chọn `Hiện âm Hán Việt` trong Cài đặt**, trình bày rất nhỏ và tinh tế (mặc định có thể bật 1 dòng mờ hoặc tùy chọn người dùng).

---

## D. Ngôn từ kỹ thuật / QA đang rò ra giao diện người học (Phải xóa 100%)

| Trang | Chuỗi hiện tại (PHẢI XÓA) | Thay bằng (ngôn ngữ người học tự nhiên) |
|---|---|---|
| `/home` | `"Dữ liệu học thật được lưu cục bộ trong trình duyệt này."` | Bỏ khỏi Home (chỉ nhắc ngắn trong màn `Sao lưu dữ liệu`) |
| `/sets` | `"Danh mục HSK 1–9 đầy đủ chưa được công bố cho tới khi hoàn tất kiểm duyệt nguồn và giấy phép. Quản lý gói dữ liệu"` | Bỏ khỏi màn chính; nếu chỉ có 1 bộ thì hiển thị gọn bộ đó. Chi tiết nguồn để ở `Cài đặt → Nguồn dữ liệu` |
| `/settings` | `"Viết nối nét (connectedStrokesV1): Đang tắt (Off) — chưa bật chế độ nối nét thử nghiệm vì chưa có corpus kiểm chứng TP/FP đạt ngưỡng PR6."` | **Ẩn hoàn toàn** khỏi Settings cho tới khi tính năng chạy thật |
| `/settings` | `"50% (leniency 1)"` | Chỉ hiện **`50%`** |
| `/settings` | `"public/data/characters/"`, `"THIRD_PARTY_NOTICES.md"`, `"Chưa bao gồm kho HSK đầy đủ hoặc CC-CEDICT toàn phần."` | Đưa vào mục **`Nguồn dữ liệu`** và **`Giấy phép`** dạng dialog/trang con gọn |
| `/backup` | `"Kiểm tra hợp lệ schemaVersion trước khi ghi..."` | `"Bản sao lưu sẽ được kiểm tra trước khi khôi phục. Dữ liệu cũ sẽ không bị mất nếu tệp bị lỗi."` |
| `/known` | `"xếp cấp 1 ôn vào ngày mai, không tạo lượt học giả và không cộng streak mục tiêu"` | `"Những chữ/từ bạn đánh dấu sẽ được tính là đã học và xuất hiện trong lịch ôn."` (chi tiết kỹ thuật để ở `Trợ giúp`) |
| `/offline` | `"Service Worker (PWA)"`, `"SHA-256"`, `"IndexedDB"`, `"Gồm 10 chữ M2..."` | Chỉ giữ dòng đơn giản trong Settings: **`Ngoại tuyến: Đã sẵn sàng`** / **`Đang tải...`** + nút **`Tải gói dữ liệu`** |
| `/progress` | `"Chưa đủ ngưỡng (cần ít nhất 3 lượt kiểm tra có đo lỗi nét cho mỗi thẻ)."` | `"Chưa có thống kê"` / `"Luyện viết để xem các chữ bạn hay sai"` (`HOME-015`) |
| `/progress` | `Cấp SRS: 0 → 1` | Bỏ hoặc đổi thành `"Lần ôn tới: ngày mai"` |
