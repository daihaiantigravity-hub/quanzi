# Checklist nghiệm thu cuối cùng (`Z01–Z35` + `S01–S15`)

Kết quả chỉ được đánh dấu **Pass** khi đã kiểm chứng trực tiếp bằng test tự động hoặc thao tác trên bản **production build (`vite build` + `vite preview`)** tại `390×844` (và kiểm tra bố cục ngang `1100×660`). Mục thiếu phần cứng/nguồn dữ liệu phải ghi trung thực **`Blocked`**.

---

## Phần A — Zishu UX Parity & Clean Copy (`Z01–Z35`)

| Mã | Hạng mục kiểm tra | Tiêu chí đạt |
|---|---|---|
| Z01 | Mở lần đầu → Onboarding | DB sạch mở `/` chuyển sang `/onboarding`; chọn ngôn ngữ/hệ chữ → vào thẳng tutorial `一` 3 vòng → xong sang `/sets` (không có màn telemetry). |
| Z02 | Mở lại sau onboarding | Tải lại `/` vào thẳng `/home`. |
| Z03 | Header `AppShell` | Trái: Avatar tròn mở `ProfileDrawer` + `MíngQuán`. Phải: pill `🔥 X` mở `StreakDialog` + icon Cài đặt. |
| Z04 | Thanh tab dưới | Đúng 3 tab `Trang chủ` · `Bộ chữ` · `Tiến độ`; tab đang mở có pill nền sáng quanh icon; không tràn ở `390×844`. |
| Z05 | Trang chủ tối giản | Chỉ 5 khối chuẩn: CTA động (+ `Tôi đã biết một số chữ` khi mới) · `GoalRingCard` · `Luyện tự do` · `Tra cứu chữ` · `Bộ gần đây` (chỉ khi có lịch sử). |
| Z06 | Gỡ tính năng thừa khỏi `/home` | Không còn lưới `Nhận diện`, `Bút thuận`, link `Phòng thử`, `Gói ngoại tuyến`, `Sao lưu`, `Khai báo đã biết` ở cuối trang, hay dòng lưu trình duyệt. |
| Z07 | `ProfileDrawer` (`D01`) | Hiển thị tên, link `/profile`, `Sao lưu dữ liệu`, `Lịch sử luyện`, `Đánh dấu đã học`, `Trợ giúp`; `Cài ứng dụng` chỉ hiện khi hỗ trợ PWA install. |
| Z08 | `StreakDialog` (`D02`) | Chạm `🔥` mở dialog chỉ đọc hiển thị chuỗi hiện tại, kỷ lục, nhắc giữ chuỗi; đóng bằng nút `Đóng` hoặc `Escape`. |
| Z09 | `ProfilePage` (`/profile`) | Đổi tên + tùy chọn ảnh đại diện nén local → `Lưu hồ sơ` → Avatar trên Header cập nhật & giữ sau reload; có nút mở `/help`. |
| Z10 | `HistoryPage` (`/history`) | Trạng thái trống sạch; sau khi học ≥1 phiên hiển thị đúng ngày/chế độ/số thẻ/lỗi nét, mở rộng xem chi tiết được. |
| Z11 | `HelpPage` (`/help`) | 4 mục tiếng Việt rõ ràng về cách học, chấm vòng, bút, tạo bộ/CSV, nghĩa riêng. |
| Z12 | Tab `Bộ chữ → Dựng sẵn` | Lưới 2 cột (mobile) / 4 cột (desktop), **không** còn đoạn disclaimer HSK & link `Quản lý gói dữ liệu`; chỉ hiện bộ có dữ liệu thật. |
| Z13 | FAB kính lúp bộ dựng sẵn | Bấm mở chế độ tìm/chọn bộ (thanh lọc + checkbox từng bìa); bỏ chọn ẩn bộ mà **không** xóa tiến độ học. |
| Z14 | `SetPreviewModal` (`D05`) | Chạm bìa bộ mở modal (chưa rời trang): tiêu đề, `⋮`, `×`, số thẻ, `%`, tối đa 10 chip xem trước + `+N`, nút `Học nhóm X`, `Xem tất cả`, `Luyện tập`. |
| Z15 | `SetPreview` menu `⋮` (`D06`) | `Đánh dấu tất cả đã học` mở xác nhận nêu rõ số thẻ trước khi ghi. |
| Z16 | `Hide/Show Groups` (`/sets/:id/groups`) | Có nút `▲ Ẩn nhóm` / `▼ Hiện nhóm` chuyển mượt giữa danh sách nhóm và lưới 3 cột phẳng. Không còn dropdown `Cỡ nhóm` trên trang này. |
| Z17 | Chi tiết nhóm (`/sets/:id/groups/:group`) | Lưới 3 cột (từ ghép `你好` gọn 1 ô, đã học đảo màu nền tối); cụm đáy có `Chế độ học`, `Luyện tất cả`, `→ Tiếp theo: Nhóm X+1`. |
| Z18 | `CharacterPreviewModal` (`D07`) | Chạm ô chữ mở modal có chữ lớn, loa phát âm, Pinyin, nghĩa, `✓ Đã học` (nếu đã học), `Đóng` và `Học` / `Luyện`. |
| Z19 | Tab `Bộ chữ → Cá nhân` trống | Empty state gọn + nút `Tạo bộ đầu tiên` + FAB `+` mở `BottomSheet` (`Tạo thư mục` / `Tạo bộ`). |
| Z20 | Sửa lỗi `Escape` trên `Tạo thư mục` | **Bắt buộc**: nhấn `Escape` đóng ngay `Tạo thư mục mới` (`D09`) và trả focus về nút đã mở. |
| Z21 | Bottom Sheet `⋮` bộ cá nhân (`D11`) | Góc phải mỗi bìa có nút `⋮` tách riêng (không lồng button trong button) với 4 mục: `Đánh dấu tất cả đã học`, `Sửa bộ`, `Đổi tên`, `Xóa`. |
| Z22 | Trình sửa bộ 2 tab (`/sets/:id/edit`) | Đổi tên tại chỗ (bút chì), chọn chữ bìa, tab `Thêm` (lọc trùng/thiếu nét), tab `Xóa` (`0 đã chọn · Chọn tất cả · Xóa`, xác nhận giữ lịch sử học). |
| Z23 | `Search` empty state (`/search`) | Ô tìm trống hiện 3 nhóm ví dụ (`Pinyin`, `Chữ Hán`, `Nghĩa`), **không đổ sẵn 22 mục**. |
| Z24 | `Search` kết quả & giữ trạng thái | Hàng kết quả gọn (không có 2 nút `Luyện`/`Ghi chú`); chạm hàng mở `D07`; quay lại giữ nguyên query, filter `Chỉ hiện chữ đã học` và scroll. |
| Z25 | `EditDefinitionDialog` (`D13`) | Trong bài viết, chạm dòng nghĩa mở dialog sửa nghĩa riêng; lưu cập nhật ngay, **không mất nét đang vẽ**; để trống lưu quay về mặc định. |
| Z26 | Phát âm TTS | Nút loa ở `D07` và trong bài viết phát âm tiếng Trung (`zh-CN`/`zh-TW`) hoặc fallback im lặng không throw lỗi console; `Memory` không tự đọc trước khi chốt/lộ. |
| Z27 | `/progress` GoalGauge & Hôm nay | Có vòng cung `%` + `Chỉnh mục tiêu`, 3 chỉ số (`Đã học / Thời gian / Chuỗi`), 2 thẻ `Hôm nay` (`Học x/y` & `Ôn tập`), empty state `Thường sai nhất` sạch. |
| Z28 | `GoalDialog` + `DatePicker` (`D03`/`D04`) | Chuyển tab `Theo hạn` ↔ `Theo ngày` giữ nháp riêng; mở `DatePicker`, nhấn `Escape` chỉ đóng `DatePicker`, không đóng `GoalDialog`. |
| Z29 | `/known` sạch | Mặc định hiện icon + tiêu đề + số mục + nút `Nhập ▾` mở popover (`Nhập văn bản` / `Nhập từ CSV/TSV`); không lộ textarea ngay mặt trang. |
| Z30 | `/settings` Duotone & nhóm | 1 danh sách cuộn 5 nhóm (`Giao diện`, `Luyện tập`, `Kiểu nét`, `Chung`, `Thông tin`) có `Theme`, `Màu nền`, `Màu nhấn`, `Đảo màu`, `Tự phát âm`, `Số thẻ mỗi nhóm (5–30)`, `Hiện lưới`, `Độ dày nét`, `Rung phản hồi`, `Nguồn dữ liệu`, `Giấy phép`. |
| Z31 | Không rò toggle chết | `connectedStrokesV1` bị ẩn hoàn toàn; `meaningRecall` chỉ hiện khi UI hỏi nghĩa thật sự chạy trong phiên học. |
| Z32 | Kiểm tra sạch ngôn từ kỹ thuật | Quét DOM toàn bộ màn người học (`/home`, `/sets`, `/search`, `/progress`, `/settings`, `/backup`, `/known`, `/profile`, `/history`, `/help`): **0 lần xuất hiện** `M2`, `PR6`, `SHA-256`, `connectedStrokesV1`, `schemaVersion`, `TP/FP`, `leniency`, `Service Worker`, `IndexedDB`, `public/data/characters/`, `THIRD_PARTY_NOTICES.md`. |
| Z33 | Phím `Escape` toàn cục | Mọi modal, bottom sheet, popover, drawer (`D01–D21`) đóng đúng lớp trên cùng khi bấm `Escape` và trả focus về trigger. |
| Z34 | Responsive `1100×660` | Bàn viết chia 2 cột căn giữa, lưới bộ chữ 4 cột, không tràn ngang hay chồng chữ ở cả 2 khổ `390×844` và `1100×660`. |
| Z35 | `Cài đặt` đồng bộ 1 nguồn | Đổi `Ngôn ngữ`, `Theme`, `Số thẻ mỗi nhóm`, `Hán Việt`, `S Pen` rồi reload → giữ nguyên từ `quanzi-db.preferences`. |

---

## Phần B — Lõi an toàn & Dữ liệu của MíngQuán (`S01–S15`)

| Mã | Hạng mục kiểm tra | Tiêu chí đạt |
|---|---|---|
| S01 | Chặn chấm bảng trắng (`selfCheck`) | Ở `Tự viết & tự chấm`, bảng trống thì nút `Kiểm tra` bị khóa; chỉ bật khi có ≥1 nét mực hợp lệ (`≥0,5%` cạnh bảng). |
| S02 | Zero leak đáp án `Memory` | Ở vòng `Memory`, không lộ chữ đích ở bảng, ô vị trí (không dấu `-`), bộ thủ/thành phần, URL, `title`, `aria-label`, hay tự phát âm. |
| S03 | Đồng bộ mẫu & nhãn | 1 selector `showOutlineLayer` quyết định cả lớp mẫu trên canvas lẫn nhãn nút `Hiện mẫu` / `Ẩn mẫu`. |
| S04 | Độ ổn định tâm bảng viết (`T24`) | Ở `390×844`, bảng vuông `≥350px`, `centerX/Y` lệch `≤4px` khi ẩn/hiện nút chấm hoặc phản hồi. |
| S05 | Khôi phục nét đang viết (`T14`) | Reload giữa chừng bài học mở lại đúng vòng, đúng `glyphIndex`, đúng `completedStrokes` đã checkpoint. |
| S06 | Commit idempotent & chống đè 2 tab | Chốt trùng `[sessionId, attemptId]` chỉ ghi 1 lần; mở 2 tab ghi đè phát hiện sai `revision` và báo an toàn. |
| S07 | Đổi chế độ khi còn mực (`D15`) | Đổi `writingMode` khi bảng còn nét mở xác nhận `D15`; hủy giữ nguyên nét. |
| S08 | Chuẩn SRS thuần | `1/3/7/14/30/60` ngày; `review` sai nặng phạt đúng 1 lần `max(0, level-2)` + `needsRelearn`; `relearn` trượt không phạt kép và không lặp vô hạn. |
| S09 | Ranh giới ngày `04:00` & DST | `03:59` thuộc ngày hôm trước, `04:00` sang ngày mới; an toàn với `spring-forward` / `fall-back`. |
| S10 | Khai báo đã biết trung thực | `declare_known` không tạo `firstLearnedAt` giả, không cộng mục tiêu/streak hôm nay; từ chối `unmark_known` nếu thẻ đã có lịch sử viết thật. |
| S11 | Chặn tệp sao lưu độc hại/lỗi | Từ chối JSON hỏng, `>20 MiB`, `schemaVersion > 1`, khóa `__proto__`/`constructor`/`prototype`, trùng key, vòng lặp thư mục. |
| S12 | Khôi phục atomic & giữ `packRegistry` | Lỗi giữa chừng rollback toàn bộ dữ liệu cũ; khôi phục thành công không xóa `packRegistry`. |
| S13 | Xóa toàn bộ dữ liệu an toàn | Yêu cầu gõ chính xác `QUANZI`; focus mặc định ở nút `Hủy`. |
| S14 | Offline cold-reopen & SW an toàn | Trên **production build**, bật offline và mở lại `/` + viết 1 chữ `starter-core` thành công; request `/data/khong-ton-tai.json` **không** trả về `index.html`. |
| S15 | Kiểm thử bút S Pen thật | Kiểm tra trên tablet Samsung/S Pen vật lý (chặn tay, nhận bút). **Không có thiết bị thì ghi `Blocked — chưa có S Pen vật lý`, cấm bịa Pass.** |

---

## Cổng nghiệm thu (Release Gate)

- `npm run typecheck`: 0 lỗi
- `npm run lint`: 0 lỗi, 0 cảnh báo
- `npm test`: 100% pass (bổ sung unit/component test cho các flow & dialog mới)
- `npm run build`: thành công, `dist/` đầy đủ `sw.js`, `manifest.webmanifest`, `data/`
- Kiểm tra trình duyệt trực tiếp `http://localhost:4173/` trên cả `390×844` và `1100×660`: 0 lỗi console, 0 lỗi mạng, 0 text kỹ thuật rò ra UI.
- Xuất báo cáo trung thực tại `docs/final/RESULTS.md` (liệt kê rõ `Pass` / `Fail` / `Blocked`).
