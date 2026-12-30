# Đặc tả 11 luồng thao tác đầu-cuối (`MíngQuán · 全字`)

Mọi luồng dưới đây đồng bộ với [SCREENS.md](SCREENS.md), [DIALOGS_MENUS.md](DIALOGS_MENUS.md), [SETTINGS.md](SETTINGS.md) và [DATA_AND_SRS.md](DATA_AND_SRS.md). Mục tiêu: **bấm mượt, dễ đoán như Zishu v1.4.1**, đồng thời giữ trọn hợp đồng an toàn dữ liệu và chấm điểm của MíngQuán.

---

## Sơ đồ trạng thái cốt lõi (Học · Ôn · Học lại · Ghi dữ liệu)

```mermaid
flowchart LR
  New["Thẻ mới (phase: new)"] -->|"Học 3 vòng (Tô → Khung → Trống)"| LearnMem{"Đánh giá Memory"}
  LearnMem -->|"Đúng sạch / Nhẹ (1-2 lỗi, gợi ý, tự chấm)"| Sched1["Đã lên lịch (level ≥ 1, +1 ngày)"]
  LearnMem -->|"Sai nặng (≥3 lỗi, lộ mẫu, Chưa đúng)"| Relearn["Cần học lại (needsRelearn)"]

  Sched1 -->|"Tới hạn (04:00 ngày ôn)"| RevMem{"Ôn tập Memory"}
  RevMem -->|"Đúng sạch (0 lỗi, không gợi ý)"| Promote["Tăng cấp: min(6, level+1)"]
  RevMem -->|"Đúng nhẹ"| Keep["Giữ cấp hiện tại"]
  RevMem -->|"Sai nặng"| Penalty["Phạt 1 lần: max(0, level-2)"]
  Penalty --> Relearn

  Relearn -->|"Học lại ngay (hoặc phiên sau)"| RelMem{"Chấm lại"}
  RelMem -->|"Đạt"| Recover["Lên lịch với max(1, penaltyLevel)"]
  RelMem -->|"Chưa đạt"| StopLoop["Dừng lặp vô hạn, giữ nguyên mức phạt"]

  New -.->|"Đánh dấu đã biết (thủ công)"| Manual["declaredKnownAt != null, cấp 1 ôn ngày mai"]
```

> Lưu ý: thẻ được đánh dấu thủ công (`declaredKnownAt`) **không** gán `firstLearnedAt` giả, **không** cộng streak/mục tiêu học mới hôm nay, nhưng vẫn vào lịch ôn từ ngày mai.

---

## F01 — Mở lần đầu (Onboarding → Viết thử `一` → Bộ chữ)

1. Điều kiện vào `/onboarding`: preference `onboardingCompleted !== true` **và** chưa có `itemProgress` hay `attempts` thật trong `quanzi-db`.
2. Bước 1 (`/onboarding`): chọn **Ngôn ngữ** (`Tiếng Việt` mặc định · `English` · `中文`) và **Hệ chữ** (`Giản thể` mặc định · `Phồn thể`). Bỏ qua bước telemetry ẩn danh của Zishu (`ON-002/003`).
3. Bấm **`Tiếp tục`** → lưu `locale`, `scriptSystem` và chuyển thẳng sang **`/tutorial`** (bài hướng dẫn chữ `一`).
4. Trong `/tutorial`: chạy đủ 3 vòng `Tô nét` → `Theo khung` → `Ô trống` trên bàn viết thật. Nút Back bị ẩn hoặc mở xác nhận `"Bỏ qua hướng dẫn?"`.
5. Hoàn tất chữ `一` (hoặc chọn bỏ qua): lưu `onboardingCompleted = true` vào `preferences`, chuyển thẳng sang **`/sets`**.
6. Các lần mở sau: `/` chuyển thẳng sang `/home`.

---

## F02 — Trang chủ & CTA ưu tiên động (`/home`)

Mỗi khi tải `/home`, tính đúng 1 CTA chính ở đầu màn hình theo thứ tự ưu tiên:

1. Có phiên `status === 'active'` hoặc `'paused'` còn dở (`cursorIndex < queue.length`) → **`Tiếp tục học`** (mở đúng phiên và `draft` nét đã lưu).
2. Có thẻ ôn đến hạn (`due > 0`, gồm cả `needsRelearn` trước) → **`Ôn tập hôm nay (X thẻ)`** (tạo/mở phiên `review`, tối đa 15 thẻ/lượt).
3. Người mới (`learnedCount === 0`) → **`Bắt đầu học: Cơ bản`** + link chữ căn giữa ngay dưới: **`Tôi đã biết một số chữ`** (`/known`).
4. Đã học và hết thẻ ôn → thẻ viền mảnh **`✓ Đã ôn hết hôm nay`**.

Hành động phụ trên `/home`:
- Chạm **`GoalRingCard`** → `/progress`.
- Chạm **`Luyện tự do`**: nếu `learnedCount > 0` → mở phiên `endless` ngẫu nhiên trên thẻ đã học; nếu `learnedCount === 0` → dẫn sang học bộ `Cơ bản` (không hiện ô xám khó hiểu).
- Chạm **`Tra cứu chữ`** → `/search`.
- Chạm một dòng **`Bộ gần đây`** (chỉ hiện khi có lịch sử mở/học bộ) → mở **`SetPreviewModal` (D05)**.

---

## F03 — Duyệt bộ 3 cấp (Bộ chữ → Xem nhanh bộ → Nhóm → Xem nhanh chữ → Luyện)

1. Ở `/sets` tab `Dựng sẵn`, chạm bìa bộ (VD `Cơ bản`) → mở **`SetPreviewModal` (D05)** (chưa rời trang `/sets`).
2. Trong D05:
   - **`⋮`** → **`Popover` (D06)** → `Đánh dấu tất cả đã học` → xác nhận (D21) → cập nhật `itemProgress` bằng `declare_known`.
   - **`Học nhóm 1`** (hoặc **`Học`** nếu bộ nhỏ `≤ cỡ nhóm`) → tạo/mở phiên `learn` cho nhóm chưa xong đầu tiên.
   - **`Luyện tập`** → tạo/mở phiên `practice` (không đổi lịch SRS).
   - **`Xem tất cả`** → sang `/sets/:id/groups`.
3. Ở `/sets/:id/groups`:
   - Mặc định hiển thị danh sách nhóm (`Nhóm 1`, `x/y`, thanh tiến độ). Kích thước nhóm lấy từ `preferences.groupSize` (`5–30`, mặc định `10`).
   - Bấm **`▲ Ẩn nhóm`** → chuyển sang lưới 3 cột phẳng toàn bộ thẻ; bấm **`▼ Hiện nhóm`** → quay về danh sách nhóm.
   - Chạm 1 hàng nhóm → sang `/sets/:id/groups/:group`.
4. Ở `/sets/:id/groups/:group`:
   - Chạm 1 ô thẻ → mở **`CharacterPreviewModal` (D07)** có loa phát âm, Pinyin, nghĩa *(+ Hán Việt nhỏ nếu bật)*, nhãn `✓ Đã học`.
   - Thẻ bị thiếu dữ liệu nét vẫn xem được nghĩa/loa nhưng nút **`Học`/`Luyện`** bị khóa kèm giải thích `"Chưa có dữ liệu nét"`.
   - Bấm **`Học`** / **`Luyện`** trong D07 → vào `/study/:sessionId` với đúng thẻ đó.
   - Đáy nhóm: **`Chế độ học`** (chỉ thẻ mới trong nhóm), **`Luyện tất cả`** (toàn bộ thẻ trong nhóm), **`→ Tiếp theo: Nhóm X+1`** (nếu còn nhóm).

---

## F04 — Chọn bộ dựng sẵn hiển thị (FAB kính lúp trên `/sets`)

1. Ở `/sets` tab `Dựng sẵn`, chạm **FAB kính lúp** ở góc dưới phải.
2. Màn hình chuyển sang chế độ **Chọn bộ hiển thị**: hiện thanh tìm `Tìm bộ chữ để thêm...`, mỗi bìa bộ có checkbox góc phải; FAB đổi thành nút **`×`**.
3. Người dùng lọc/bật/tắt các bộ muốn hiện trên lưới chính → lưu mảng `visibleBuiltinSetIds` vào `preferences`.
4. Bỏ chọn một bộ chỉ **ẩn** khỏi lưới, **không bao giờ xóa tiến độ học** của các thẻ trong bộ đó.
5. Chạm **`×`** hoặc `Escape` → thoát chế độ chọn, giữ lưới mới.

---

## F05 — Bộ chữ cá nhân & Thư mục (Tạo · Sửa 2 tab · Đổi tên · Xóa)

1. Chuyển sang tab **`Cá nhân`** trong `/sets`.
   - Trống → chạm **`Tạo bộ đầu tiên`** (mở D10 trực tiếp).
   - Luôn có **FAB `+`** → mở **`BottomSheet` (D08)** chọn **`Tạo thư mục`** (D09) hoặc **`Tạo bộ`** (D10).
2. **Tạo thư mục (D09)**: kiểm tra không trống, không trùng tên cùng cấp. Nhấn **`Escape`** hoặc Back phải đóng ngay.
3. **Tạo bộ (D10)**: nhập tên + dán chữ/từ nhiều dòng (hỗ trợ dấu phẩy, khoảng trắng, xuống dòng, `Theo từ / Từng chữ`). Hiển thị ngay số thẻ hợp lệ / trùng / thiếu nét. Lưu atomic vào `customDecks` + `memberships` (+ `customEntries` nếu chữ chưa có trong từ điển).
4. **Menu `⋮` góc phải bìa bộ cá nhân (`BottomSheet` D11)** *(không lồng `<button>` trong `<button>`)*:
   - `Đánh dấu tất cả đã học` (xác nhận D21).
   - `Sửa bộ` → `/sets/:id/edit`.
   - `Đổi tên` → dialog sửa tên.
   - `Xóa` → xác nhận D21 (**chỉ xóa bộ & memberships; giữ nguyên lịch sử học**).
5. **Trình sửa bộ (`/sets/:id/edit`)**:
   - Chạm icon bút cạnh tiêu đề → đổi tên tại chỗ (`Enter` hoặc `Lưu`).
   - Chạm icon bìa → chọn 1 chữ trong bộ làm bìa `coverChar`.
   - Tab **`+ Thêm`**: dán thêm mục, lọc trùng tự động, cập nhật tổng số mục.
   - Tab **`⊖ Xóa`**: chạm chọn nhiều thẻ (đảo màu tối), bấm **`Xóa`** → xác nhận gỡ khỏi bộ (giữ nguyên `itemProgress` & `attempts`).

---

## F06 — Tra cứu chữ & giữ trạng thái khi quay lại (`/search`)

1. Mở `/search` từ Home → ô tìm trống hiển thị hướng dẫn 3 nhóm ví dụ (`Pinyin`, `Chữ Hán`, `Nghĩa`), **không đổ toàn bộ 22 mục**.
2. Nhập từ khóa (hỗ trợ không dấu, có dấu, có số thanh, chữ giản/phồn, nghĩa Việt/Anh) → lọc tức thì.
3. Checkbox **`Chỉ hiện chữ đã học`** lọc trên `itemProgress` (`isCardKnown`).
4. Chạm 1 hàng kết quả → mở **`CharacterPreviewModal` (D07)** (hoặc vào thẳng luyện với `Luyện` trong D07) và phát âm khi chạm loa.
5. Khi nhấn **`←`** từ D07 hoặc màn luyện quay về `/search`, khôi phục nguyên query, trạng thái checkbox lọc và vị trí cuộn (lưu trong `sessionStorage` hoặc route state).

---

## F07 — Trong phiên luyện viết (`SessionShell`)

1. Chạm nghĩa ở đầu bài → mở **`EditDefinitionDialog` (D13)** → sửa và `Lưu` (hoặc để trống để về nghĩa mặc định). **Không làm mất nét đang vẽ hay bộ đếm lỗi.**
2. Khi **`Tự phát âm`** bật (và không ở chế độ `Memory` trước khi hoàn tất, hoặc phát âm chỉ sau khi chốt nếu muốn tránh lộ âm đọc — mặc định chỉ phát ở `trace`/`outline`/`CharacterPreview`, riêng `Memory` phát sau khi chốt/lộ chữ để giữ an toàn!). Chạm icon loa để nghe lại bất cứ lúc nào.
3. **Chế độ có hướng dẫn (`guidedNeat` / `guidedInk`)**:
   - `Tô nét` → `Theo khung` → `Ô trống`: tự chuyển vòng khi viết xong; đủ 3 vòng ở `Learn` mới hiện xác nhận (hoặc tự chuyển khi bật `Tự chuyển chữ` và không lộ mẫu).
   - Chạm **chấm vòng** trên header chỉ cho phép lùi về vòng trước để xem/tô lại, **không nhảy tắt lên vòng sau**.
4. **Chế độ `Tự viết & tự chấm` (`selfCheck`)**:
   - Bảng trống, nút **`Kiểm tra`** luôn hiện và **bị khóa** cho tới khi có ≥1 nét mực hợp lệ (`≥0,5%` cạnh bảng).
   - Sau khi bấm **`Kiểm tra`**, hiện mẫu đối chiếu và mở cặp nút **`Chưa đúng` / `Đúng`**.
5. **Menu `⋮` (D12)**:
   - `Xem lại thứ tự nét`, `Viết lại vòng này`, `Tôi đã biết chữ này` (xác nhận + hỗ trợ `Hoàn tác` tức thì), `Không nhớ chữ này`.
6. **Bánh răng `⚙` (D14)**:
   - Đổi `Chế độ viết` khi còn nét trên bảng → bắt buộc mở **`ConfirmDialog` (D15)** trước khi reset.
7. **An toàn checkpoint**:
   - Lưu `draft` định kỳ theo `revision` vào IndexedDB. Đóng/tải lại trình duyệt → mở lại phiên tại đúng vòng, đúng `glyphIndex`, đúng `completedStrokes` (ghi rõ đối với `selfCheck` nếu chưa chấm).
   - Chốt lượt (`commitAttempt`) ghi idempotent theo `[sessionId, attemptId]` + `revision`.

---

## F08 — Luyện tự do (`Endless`) & Tổng kết phiên

1. Bắt đầu từ Home (`Luyện tự do`) → mở `SessionShell` với tiêu đề `Luyện tự do (1/∞)` và đồng hồ `MM:SS`.
2. Chọn ngẫu nhiên có tránh lặp liên tiếp trong tập các thẻ **đã học** (`isCardKnown`). Không cộng quota học mới và không làm hỏng lịch SRS chính (chỉ ghi `attempts` `mode: 'endless'`).
3. Bấm **`←`** khi đã có `≥1` lượt chốt → mở **`SessionSummaryDialog` (D16)** hiển thị `% xác nhận đúng`, số thẻ hoàn thành, lượt chốt, `Đúng`, `Chưa đúng`, `Lỗi nét`, `Thời gian luyện` và nhắc nếu có thẻ dở chưa tính.
4. Chọn **`Viết tiếp`** → đóng D16 và tiếp tục; chọn **`Hoàn tất`** → đóng phiên về `/home`.

---

## F09 — Tiến độ, Mục tiêu, Chọn ngày & StreakDialog

1. Chạm nút lửa **`🔥`** trên Header (ở `/home`, `/sets`, `/progress`) → mở **`StreakDialog` (D02)** (chỉ đọc).
2. Trên `/progress`, chạm **`Chỉnh mục tiêu`** → mở **`GoalDialog` (D03)**:
   - Tab `Theo hạn`: nhập số chữ mục tiêu + chạm lịch mở **`DatePickerDialog` (D04)** (chỉ sửa nháp của D03). `Escape` khi D04 đang mở chỉ đóng D04.
   - Tab `Theo ngày`: chỉ nhập số chữ mỗi ngày.
   - Chuyển qua lại giữa 2 tab **giữ nguyên nháp riêng từng tab**.
   - Bấm **`Lưu`** → ghi `GoalRecord` mới vào `goals`, cập nhật `quota` hôm nay trong `dayLedger` mà không xóa lịch sử cũ.
3. Thẻ `Ôn tập` trong mục `Tiến độ hôm nay`: nếu `due > 0`, chạm mở ngay phiên ôn tập.

---

## F10 — Avatar Drawer & 5 trang phụ (`/profile`, `/backup`, `/history`, `/known`, `/help`)

1. Chạm Avatar góc trái trên Header → mở **`ProfileDrawer` (D01)**.
2. **`/profile`**: sửa tên, chọn ảnh đại diện nén cục bộ (`≤512px`, lưu DataURL/Blob trong DB), bấm **`Lưu hồ sơ`**. Nút phụ mở `/help`.
3. **`/backup`**:
   - **Xuất**: tải file JSON `quanzi-backup-YYYY-MM-DD.json` hoặc `Sao chép dạng văn bản`.
   - **Nhập**: chọn file hoặc dán văn bản → kiểm tra hợp lệ → nếu lỗi báo rõ lý do (không hiện nút ghi đè) → nếu hợp lệ mở **`D19`** so sánh số lượng trước/sau → xác nhận khôi phục atomic.
   - **Xóa toàn bộ dữ liệu**: nằm cuối trong `Vùng nguy hiểm`, mở **`D21`** yêu cầu gõ chính xác **`QUANZI`**, nút `Hủy` nhận focus mặc định.
4. **`/history`**: liệt kê phiên luyện theo thời gian giảm dần (trống → empty state sạch). Bấm một phiên xem chi tiết các lượt `attempt` & lỗi từng vòng.
5. **`/known`**: chạm **`Nhập ▾`** (D17):
   - `Nhập văn bản` → mở modal D18 → xem trước số mục hợp lệ/trùng → xác nhận đánh dấu `declare_known`.
   - `Nhập từ CSV/TSV` → chọn tệp (hỗ trợ UTF-8 BOM & CRLF) → xem trước → xác nhận.
6. **`/help`**: 4 thẻ hướng dẫn ngắn tiếng Việt (có thể đóng/mở từng mục).
7. **`Cài ứng dụng`** (trong Drawer): chỉ hiện khi trình duyệt đã phát `beforeinstallprompt` và app chưa chạy ở chế độ `standalone`.

---

## F11 — Cài đặt & Gói dữ liệu ngoại tuyến chạy ngầm

1. Mở `/settings` từ icon bánh răng góc phải Header.
2. Thay đổi mọi tùy chọn lưu ngay vào `quanzi-db.preferences` (chỉ có 1 nguồn sự thật — không tách rời `localStorage` và IndexedDB).
3. Thay đổi **`Ngôn ngữ`**, **`Theme` / `Màu nền` / `Màu nhấn` / `Đảo màu`** áp dụng ngay lập tức lên DOM.
4. Ở bản production, `public/sw.js` tự precache app shell và `starter-core` ngầm dưới nền; người học không cần mở màn quản lý kỹ thuật. Nếu có cập nhật app shell, chỉ hiện thông báo nhẹ 1 dòng `"Đã có phiên bản mới · Tải lại"` (không tự gọi `skipWaiting` làm mất nét đang vẽ).
5. Mục **`Thông tin`** cuối `/settings` có 2 hàng con: **`Nguồn dữ liệu`** và **`Giấy phép`**, trình bày sạch sẽ bằng modal/trang con, không rò tên file nội bộ ra màn hình chính.
