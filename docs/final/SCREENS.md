# Đặc tả toàn bộ màn hình cuối cùng (`MíngQuán · 全字`)

Mọi số đo ước lượng từ ảnh Zishu gốc tại `../phase-00/images/` (2 khổ tham chiếu `390×844` và `1100×660`). Màu mặc định giữ đúng chất **Giấy ngà `#F7F3E8` / Mực đen `#111111` / Viền mảnh `#D5D0C5`**. Không thêm chữ kỹ thuật hay badge debug.

---

## 1. Khung điều hướng chung (`AppShell`, `PageShell`, `SessionShell`)

- **`AppShell`** (dùng cho `/home`, `/sets`, `/progress`):
  - Header cao `56px`: Trái là **Avatar tròn `40px`** (chữ cái đầu tên user, mặc định `Q` hoặc `U`, bấm mở **ProfileDrawer**) + tên **`MíngQuán`**. Phải là **Nút lửa Streak pill** (`🔥 0`, chỉ hiện số thật khi đã đặt mục tiêu; bấm mở `StreakDialog`) + icon bánh răng **Cài đặt** (`/settings`).
  - Tab dưới cao `70px` gồm đúng 3 mục: **`Trang chủ`** · **`Bộ chữ`** · **`Tiến độ`**. Tab active có pill nền `#EAE6DC` quanh icon.
  - Khổ ngang `1100×660`: header & tab bar trải rộng, cột nội dung giữa `max-width: 640px`.
- **`PageShell`** (dùng cho `/sets/:id/groups`, `/sets/:id/edit`, `/search`, `/profile`, `/history`, `/backup`, `/known`, `/help`, `/settings`):
  - Header `56px`: nút quay lại (`←`) + tiêu đề trang (1 dòng). Không có thanh tab dưới.
- **`SessionShell`** (dùng cho `/tutorial`, `/study/:id`, `/search-practice`):
  - Header đối xứng 3 cột (`88px · 1fr · 88px`): trái `←`, giữa tên bộ/chế độ + tiến độ `i/n` (hoặc đồng hồ `00:12` ở `Luyện tự do`) và **3 chấm vòng** khi ở chế độ Học/Hướng dẫn, phải `⋮` (menu thẻ) + `⚙` (cài đặt). Ẩn thanh tab dưới.

---

## 2. Onboarding (`/onboarding` — `ON-001..008`)

- Chỉ hiển thị lần đầu khi chưa hoàn tất onboarding (và DB chưa có tiến độ học thật).
- **Bước 1 — Chào mừng**: Logo `全` + tiêu đề `"Chào mừng đến với MíngQuán"`, 2 nhóm chọn radio độc lập:
  1. **Ngôn ngữ**: `Tiếng Việt` (mặc định) · `English` · `中文`.
  2. **Hệ chữ**: `Giản thể` (mặc định) · `Phồn thể`.
  - Nút pill đen cố định đáy: **`Tiếp tục`**. *(Bỏ qua màn hỏi gửi thống kê ẩn danh `ON-002/003` vì MíngQuán không có telemetry!)*
- **Bước 2 — Hướng dẫn viết chữ `一`**: Mở thẳng bàn viết `一` (`SessionShell` chế độ `tutorial`, không nút back ở góc trái hoặc back hỏi bỏ qua), chạy đủ 3 vòng `Tô nét` → `Theo khung` → `Ô trống`. Hoàn thành chuyển thẳng sang **`/sets`**.

---

## 3. Trang chủ (`/home` — `HOME-014`, `HOME-055`, `HOME-106`)

Từ trên xuống dưới (chỉ giữ đúng 5 khối sạch, vừa 1 màn hình `390×844`):

1. **Khối CTA chính (trạng thái động)**:
   - Có phiên học đang dở → nút pill đen **`Tiếp tục học`**.
   - Có thẻ ôn đến hạn (`due > 0`) → nút pill đen **`Ôn tập hôm nay (X thẻ)`**.
   - Người mới chưa học → nút pill đen **`Bắt đầu học: Cơ bản`** + dòng link nhỏ căn giữa ngay dưới: **`Tôi đã biết một số chữ`** (dẫn tới `/known`).
   - Đã học & không có thẻ đến hạn → thẻ viền mảnh **`✓ Đã ôn hết hôm nay`**.
2. **Thẻ Mục tiêu (`GoalRingCard`)** — chạm để sang `/progress`:
   - Trái: số mục tiêu đậm (VD `100`), dòng phụ `chữ & từ đến 28/01`, dòng nhịp `4 chữ/ngày` (hoặc `Mục tiêu: 5 chữ/ngày` nếu chọn Theo ngày). Nếu chưa đặt mục tiêu → mời ngắn `Chưa đặt mục tiêu · Chạm để thiết lập`.
   - Phải: vòng tròn tiến độ (`%`), chữ `đạt được`, badge nhỏ (`đúng tiến độ` / `cần cố gắng`).
3. **Thẻ đen `Luyện tự do` (`Endless Practice`)** — chạm mở phiên `endless` (chỉ hiện phụ đề `Luyện X mục đã học`; nếu `X = 0` hiện dòng `Học chữ đầu tiên để mở` và dẫn tới học mới thay vì nút mờ khó hiểu).
4. **Thẻ viền mảnh `Tra cứu chữ`** (`Search Characters`) — phụ đề `Tìm theo Pinyin, chữ Hán hoặc nghĩa` → mở `/search`.
5. **Danh sách `Bộ gần đây`** *(chỉ hiện khi thực sự có lịch sử mở/học bộ)* — mỗi hàng: ô chữ bìa, tên bộ, số thẻ, mũi tên `>`.

> **Cấm tuyệt đối trên `/home`**: không đặt `Nhận diện`, `Bút thuận`, `Phòng thử`, `Gói ngoại tuyến`, `Sao lưu`, hay dòng disclaimer `"lưu cục bộ trong trình duyệt này"`.

---

## 4. Bộ chữ (`/sets` — `SET-013`, `SET-079`, `SET-103`, `CUS-017`, `CUS-021`)

- Header tiêu đề **`Bộ chữ`**, bên dưới là switch 2 tab **`Dựng sẵn`** | **`Cá nhân`** (trên desktop đặt cùng dòng tiêu đề như `SET-103`).
- **Tab `Dựng sẵn`**:
  - Lưới **2 cột** (`390×844`) / **4 cột** (`1100×660`). Mỗi thẻ: bìa chữ lớn căn giữa, tên bộ, `X thẻ`, thanh tiến độ mảnh.
  - Chỉ hiển thị bộ thực sự có dữ liệu xác minh (hiện là `Cơ bản`; khi có HSK 1–9 cấp phép sẽ tự động hiện qua `catalog.json`).
  - **Chạm bìa bộ** → mở **`SetPreviewModal`** (không nhảy trang ngay!).
  - **FAB kính lúp** góc dưới phải (nền đen bo `16px`): bấm để bật chế độ **Chọn bộ hiển thị** (hiện thanh lọc `Tìm bộ chữ để thêm...` + checkbox góc phải từng bìa; FAB đổi thành nút `×`). Bỏ chọn chỉ ẩn bộ khỏi lưới, không xóa tiến độ.
- **Tab `Cá nhân`**:
  - Khi trống: icon thư mục + tiêu đề `Chưa có bộ cá nhân` + mô tả ngắn + nút pill đen **`Tạo bộ đầu tiên`** (`CUS-017`).
  - Khi có dữ liệu: danh sách thư mục (nếu có) và lưới bộ cá nhân; trên góc phải mỗi bìa có nút **`⋮`** tách riêng (mở Bottom Sheet thao tác bộ `CUS-022`, **không** lồng button trong button).
  - **FAB dấu `+`** góc dưới phải: bấm mở Bottom Sheet chọn **`Tạo thư mục`** hoặc **`Tạo bộ`** (`CUS-075`).

---

## 5. Danh sách nhóm & Chi tiết nhóm (`/sets/:id/groups`, `/sets/:id/groups/:group` — `SET-117`, `SET-119`, `CUS-030`)

- **Màn Xem tất cả (`/sets/:id/groups`)**:
  - `PageShell` tiêu đề tên bộ.
  - Nút bật/tắt căn giữa trên cùng: **`▲ Ẩn nhóm`** / **`▼ Hiện nhóm`**.
  - Chế độ *Nhóm*: danh sách từng hàng (`Nhóm 1`, `1/10`, thanh tiến độ, mũi tên `>`). Bộ nhỏ `≤ cỡ nhóm` (VD 2–3 thẻ) có thể bỏ qua cấp danh sách nhóm, vào thẳng lưới thẻ (`CUS-030`).
  - Chế độ *Phẳng*: lưới **3 cột** toàn bộ thẻ trong bộ.
- **Màn Chi tiết nhóm (`/sets/:id/groups/:group`)**:
  - `PageShell` tiêu đề `Tên bộ · Nhóm X`.
  - Lưới **3 cột** các thẻ vuông (cả từ ghép như `你好` nằm gọn trong 1 ô không ngắt dòng): chữ lớn, Pinyin nhỏ, nghĩa ngắn 1 dòng. Thẻ đã học **đảo màu nền đen chữ trắng**. Thẻ thiếu nét hiện nhãn mờ `Thiếu nét`.
  - **Chạm 1 ô thẻ** → mở **`CharacterPreviewModal`** (`SET-121` / `CUS-032`).
  - Cụm nút cố định đáy nhóm: hàng 1 gồm **`Chế độ học`** (pill đen, chỉ lấy thẻ mới) và **`Luyện tất cả`** (pill viền); hàng 2 là nút pill dài **`→ Tiếp theo: Nhóm X+1`** (nếu còn nhóm).

---

## 6. Sửa bộ cá nhân (`/sets/:id/edit` — `CUS-023..027`)

- `PageShell`: nút `←`, tên bộ kèm **icon bút chì** (bấm để **đổi tên tại chỗ** với ô input + `Enter`/`Lưu`), bên phải icon **ảnh bìa** (chọn chữ đại diện).
- Thanh 2 tab ngang dưới header: **`+ Thêm`** | **`⊖ Xóa`**.
- **Tab `Thêm`**: card nhập nhiều dòng (`Nhập chữ/từ, phân cách bằng dấu phẩy, khoảng trắng hoặc xuống dòng`), nút toggle nhỏ `Theo từ / Từng chữ`, nút pill đen **`+ Thêm mục`**, thông báo nhanh kết quả (thêm mới / lọc trùng / thiếu nét), card dưới hiển thị **`X Tổng mục`**.
- **Tab `Xóa`**: thanh trạng thái trên lưới (`0 đã chọn`, nút `Chọn tất cả`, nút `Xóa` bị khóa khi chưa chọn). Lưới 3 cột thẻ có Pinyin + nghĩa ngắn; chạm để chọn/bỏ chọn (đảo màu tối khi chọn), bấm **`Xóa`** hiện xác nhận xóa khỏi bộ (**giữ nguyên lịch sử học**).

---

## 7. Màn hình Luyện viết (`SessionShell` — `WRT-033`, `WRT-089`, `WRT-099`, `WRT-107`, `WRT-108`)

- **Bố cục dọc (`390×844`)**: `Header` → `Pinyin` + `Nghĩa` (**chạm để mở `EditDefinitionDialog`**) + *(Hán Việt nhỏ nếu bật)* + `Ô vị trí chữ` (rỗng hoàn toàn ở `Memory`) → `Bảng viết vuông ≥350px` (dành sẵn vị trí cố định `centerY delta ≤ 4px`!) → `1 dòng phản hồi ngoài bảng (min-h 28px)` → `Thanh 3 nút: Xóa · Gợi ý nét · Hiện/Ẩn mẫu` (hoặc `Xóa · Kiểm tra · Hiện/Ẩn mẫu` ở `selfCheck`) → `Vùng 52px dành sẵn cho cặp nút Chưa đúng / Đúng` → `Dòng bộ thủ/thành phần nhỏ (ẩn ở Memory)`.
- **Bố cục ngang (`1100×660`)**: Chia 2 cột căn giữa theo chiều cao còn lại — **trái** bảng vuông `440–480px`, **phải** toàn bộ thông tin, ô chữ, công cụ và vùng chấm.
- **Bảo mật đáp án `Memory` (giữ chuẩn PR1)**: không lộ chữ đích ở bảng, ô vị trí (không dùng gạch ngang `-`!), thành phần, URL, `title`, hay `aria-label`.
- **Chấm điểm chuẩn PR1/PR4**:
  - `Learn` / `Tutorial`: `Tô nét` và `Theo khung` tự chuyển vòng khi viết xong; chỉ xác nhận ở cuối `Ô trống` (hoặc tự chuyển khi bật `Tự chuyển chữ` và không lộ mẫu).
  - `selfCheck`: bảng trắng ban đầu, nút **`Kiểm tra`** luôn hiện và **bị khóa** cho tới khi có ≥1 nét hợp lệ (`≥0,5%` cạnh bảng). Không có dấu tích giả.
  - `Endless`: đồng hồ `00:12`, tiêu đề `Luyện tự do (1/∞)`, nút `Chưa đúng` / `Đúng`, bấm `←` khi đã có ≥1 lượt đã chấm mở **`SessionSummaryDialog`**.

---

## 8. Tra cứu chữ (`/search` — `DIC-084..100`)

- `PageShell` tiêu đề **`Tra cứu chữ`**.
- Ô tìm cố định đầu trang (có nút `×` xóa query) + checkbox **`Chỉ hiện chữ đã học`** ngay bên dưới.
- **Trạng thái rỗng (`DIC-087`)**: hướng dẫn ngắn + 3 nhóm ví dụ (`Pinyin: "ni", "nihao", "ni3"`, `Chữ Hán: "你", "好", "你好"`, `Nghĩa: "xin chào", "tốt", "cảm ơn"`).
- **Có kết quả (`DIC-085/088`)**: mỗi hàng gọn gồm ô chữ vuông `56px` bên trái, bên phải Pinyin (kèm dấu `✓` nếu đã học) + nghĩa ngắn tối đa 2 dòng *(tùy chọn Hán Việt nhỏ)*. **Chạm cả hàng** mở `CharacterPreviewModal` hoặc vào thẳng bài luyện (`WRT-089`). Không đặt 2 nút `Luyện`/`Ghi chú` trên từng dòng.
- **Quay lại (`DIC-100`)**: giữ nguyên query, trạng thái checkbox lọc và vị trí cuộn.

---

## 9. Tiến độ (`/progress` — `HOME-015`)

- `AppShell` (có header Avatar/Streak/Settings và 3 tab dưới).
- **Vòng cung mục tiêu lớn (`GoalGauge`)**: hiển thị `%` giữa vòng, `trên mục tiêu X`, nút pill **`Chỉnh mục tiêu`** bên trong vòng; bên dưới là dòng khoảng ngày + `X chữ/ngày`, `Ngày a/b · c dự kiến`, badge nhịp (`đúng tiến độ` / `cần cố gắng`).
- **Thanh 3 chỉ số**: `🏆 Đã học` | `⏱ Thời gian` | `🔥 Chuỗi ngày`.
- **Mục `Tiến độ hôm nay`**: 2 thẻ song song: **`Học` (`x / y` + thanh tiến độ)** và **`Ôn tập` (`Đã ôn hết` hoặc `Còn X thẻ đến hạn`, bấm mở ôn)**. Dòng nhỏ bên dưới: `Thẻ đã luyện: X · Hôm nay: Yp`.
- **Mục `Thường sai nhất`**: khi chưa đủ dữ liệu hiển thị thẻ trống sạch `"Chưa có thống kê — Luyện viết để xem các chữ bạn hay sai"`; khi có dữ liệu hiện danh sách thẻ có `≥3` lượt đo được kèm tỷ lệ `n/m lượt`.

---

## 10. Các trang mở từ Avatar Drawer

1. **Hồ sơ (`/profile` — `NAV-066`)**: Avatar tròn lớn có badge camera (tùy chọn ảnh local nén ≤512px), ô `Tên`, nút pill đen **`Lưu hồ sơ`**, nút viền **`Hướng dẫn sử dụng MíngQuán`**.
2. **Sao lưu dữ liệu (`/backup` — `NAV-058`)**: 2 khối **`Xuất dữ liệu`** (`Tải bản sao lưu` + link chữ `Sao chép dạng văn bản`) và **`Nhập dữ liệu`** (`Chọn tệp` + ô dán văn bản + `Nhập` có màn xem trước an toàn), cuối cùng là **`Vùng nguy hiểm`** (tách biệt, nhập `QUANZI` để xóa). Không dùng chữ `schemaVersion`.
3. **Lịch sử luyện (`/history` — `NAV-057`)**: Trạng thái trống sạch (`Chưa có phiên luyện nào — Bắt đầu luyện viết để xem lịch sử tại đây`); khi có dữ liệu hiển thị danh sách ngày/chế độ/số thẻ/tỷ lệ/lỗi nét, bấm mở rộng xem 3 vòng.
4. **Đánh dấu đã học (`/known` — `NAV-059..061`)**: Biểu tượng giữa màn hình, tiêu đề `Nhập chữ đã biết`, mô tả ngắn dễ hiểu, nút pill đen **`Nhập ▾`** mở popup (`Nhập văn bản` / `Nhập từ CSV/TSV`), dòng số lượng `X chữ/từ đã đánh dấu đã học`.
5. **Trợ giúp (`/help` — `HELP-062..065`)**: 4 mục ngắn tiếng Việt giải thích: (1) Các chế độ học & chạm chấm vòng để lùi, (2) Bút cảm ứng, gợi ý sau 3 lỗi & chuỗi ngày, (3) Tạo bộ cá nhân & nhập CSV, (4) Nghĩa riêng & chữ thường sai.

---

## 11. Cài đặt (`/settings` — `CFG-035/036/043`)

Xem chi tiết từng control, trạng thái bật thật vs ẩn tại [SETTINGS.md](SETTINGS.md). Giao diện dạng **1 danh sách cuộn liền mạch có tiêu đề nhóm nhỏ** (`Giao diện`, `Luyện tập`, `Kiểu nét`, `Chung`, `Thông tin`), không tách card rời cồng kềnh.
