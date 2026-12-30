# Danh sách Cắt bỏ · Di chuyển · Giữ lại (Ánh xạ thẳng vào `src/`)

Mục tiêu: đưa ứng dụng từ trạng thái “nhiều trang phụ & chữ kỹ thuật” về đúng **độ gọn, sự thân thuộc và phân cấp thông tin của Zishu**, không làm hỏng lõi an toàn đã xây ở PR1–PR6.

## 1. Bỏ khỏi giao diện chính (Remove / Unlink / Hide)

| Thành phần / File | Hành động cụ thể | Lý do |
|---|---|---|
| `src/features/home/pages/HomePage.tsx` | Bỏ lưới 2×2 (`Nhận diện`, `Bút thuận`), bỏ hàng 4 link gạch chân (`Khai báo đã biết`, `Sao lưu`, `Gói ngoại tuyến`, `Phòng thử`), bỏ dòng lưu trình duyệt ở cuối trang | Trả lại Home cực gọn giống `HOME-014` / `HOME-055` |
| `src/features/recognition/pages/RecognitionPage.tsx` | **Gỡ khỏi điều hướng chính** (không xóa file nếu muốn giữ nhánh mở rộng tương lai, hoặc ẩn sau feature flag `ENABLE_EXTRA_QUIZ = false`) | Không có trong Zishu, gây rối người mới |
| `src/features/rules/pages/StrokeRulesPage.tsx` | **Gỡ khỏi điều hướng chính** (có thể đặt link phụ kín trong `Trợ giúp` nếu muốn, **không** đặt trên Home hoặc Settings chính) | Không có trong Zishu |
| `src/features/writing/pages/WritingDemoPage.tsx` | Giữ route `/session/demo` chỉ cho QA nội bộ (chỉ mở khi gõ trực tiếp URL hoặc `import.meta.env.DEV`), **không link từ UI người học** | Tránh làm người học nhầm với bài học thật |
| `src/features/offline/pages/OfflinePacksPage.tsx` | **Gỡ khỏi Home & Drawer**. Không hiển thị `Service Worker`, `SHA-256`, `IndexedDB`. Gói `starter-core` tự precache ngầm qua `sw.js`; nếu sau này có gói HSK tải rời mới mở mục `Gói dữ liệu ngoại tuyến` gọn trong Cài đặt | Không có màn kỹ thuật tương tự trong Zishu |
| `src/features/settings/pages/SettingsPage.tsx` | **Ẩn hoàn toàn** dòng `connectedStrokesV1`, `(leniency 1)`, đường dẫn `public/data/characters/`, `THIRD_PARTY_NOTICES.md` khỏi mặt trang chính | Xóa sạch ngôn từ lập trình |
| `src/features/sets/pages/SetsPage.tsx` | Xóa đoạn disclaimer 2 dòng về HSK 1–9 và link `Quản lý gói dữ liệu` khỏi tab `Thư viện` | Giữ lưới bộ chữ sạch giống `SET-013` |
| `src/features/sets/pages/SetDetailPage.tsx` | Bỏ dropdown `Cỡ nhóm` và nút `Quản lý` trộn trong màn danh sách chữ | `Cỡ nhóm` chuyển sang Cài đặt; sửa bộ mở từ menu `⋮` của bộ cá nhân |
| `src/features/dictionary/pages/DictionaryPage.tsx` | Bỏ việc đổ sẵn 22 mục khi chưa gõ; bỏ cặp 2 nút `Luyện` + `Ghi chú` trên từng dòng kết quả | Khớp `DIC-085..088`: chạm dòng để mở xem nhanh / luyện |

## 2. Di chuyển vào đúng chỗ quen thuộc của Zishu

| Chức năng | Vị trí hiện tại | Vị trí mới (chuẩn Zishu) |
|---|---|---|
| `Sao lưu & khôi phục` (`/backup`) | Link trên `/home` & `/settings` | **Avatar Drawer → `Sao lưu dữ liệu`** (`NAV-056`) |
| `Khai báo đã biết` (`/known`) | Link trên `/home` & `/settings` | **Avatar Drawer → `Đánh dấu đã học`** + link nhỏ dưới CTA đầu tiên của `/home` khi người mới (`NAV-056`, `HOME-014`) |
| `Lịch sử luyện` (`/history`) | Nằm chung trong `/progress` | **Avatar Drawer → `Lịch sử luyện`** (`NAV-056`, `NAV-057`) |
| `Cài đặt ứng dụng (PWA)` | Nằm trong `/offline` | **Avatar Drawer → `Cài ứng dụng`** (chỉ hiện khi trình duyệt phát `beforeinstallprompt` và chưa standalone) (`NAV-056`) |
| `Cỡ nhóm` (`5..30`) | Dropdown trong `/sets/:id` | **Cài đặt → `Số thẻ mỗi nhóm`** (thanh trượt `5–30`, mặc định `10`) (`CFG-036`) |
| `Đánh dấu tất cả đã học` | Link chữ cuối card `/sets/:id` | Menu `⋮` trong **Modal xem nhanh bộ** (`SET-116`) và **Bottom Sheet bộ cá nhân** (`CUS-022`) |
| `Sửa nghĩa riêng` | Nút `Ghi chú` ở từng dòng `/dictionary` | Chạm dòng nghĩa trong **màn viết** (`WRT-090`) |
| `Nguồn dữ liệu` & `Giấy phép` | Đoạn text trong `/settings` | Hàng điều hướng **`Nguồn dữ liệu`** và **`Giấy phép`** ở mục `Thông tin` cuối `/settings` (`CFG-043/044/045/047`) |

## 3. Bổ sung mới (Component & màn hình còn thiếu)

| File cần thêm | Vai trò |
|---|---|
| `src/components/ui/Modal.tsx` | Modal/Dialog dùng chung: bo góc `28px`, nền phủ tối, khóa cuộn nền, focus trap, **`Escape` luôn đóng lớp trên cùng**, trả focus về nút mở |
| `src/components/ui/BottomSheet.tsx` | Bottom Sheet dùng chung cho menu `+` (Custom) và menu `⋮` (Bộ cá nhân) |
| `src/components/layout/ProfileDrawer.tsx` | Drawer trượt trái mở từ Avatar (`NAV-056`) |
| `src/features/profile/pages/ProfilePage.tsx` | Màn Hồ sơ (`NAV-066`) — avatar chữ cái + đổi tên + `Lưu hồ sơ` + `Hướng dẫn sử dụng` |
| `src/features/history/pages/HistoryPage.tsx` | Màn Lịch sử luyện (`NAV-057`) — trạng thái trống sạch + danh sách phiên/lượt |
| `src/features/help/pages/HelpPage.tsx` | Màn Hướng dẫn sử dụng (`HELP-062..065`) — nội dung tiếng Việt ngắn gọn, rõ ràng |
| `src/features/sets/components/SetPreviewModal.tsx` | Modal xem nhanh bộ (`SET-115`, `CUS-029`) |
| `src/features/sets/components/CharacterPreviewModal.tsx` | Modal xem nhanh chữ (`SET-121`, `CUS-032`) có nút loa, nhãn `✓ Đã học`, `Đóng` / `Học` / `Luyện` |
| `src/features/sets/pages/CustomSetEditorPage.tsx` | Trình sửa bộ 2 tab `Thêm` / `Xóa` + đổi tên tại chỗ (`CUS-023..027`) |
| `src/features/home/components/StreakDialog.tsx` | Dialog thông tin chuỗi ngày khi chạm nút lửa trên header (`HOME-067`) |
| `src/features/home/components/GoalRingCard.tsx` | Card mục tiêu có vòng tròn tiến độ & badge nhịp học (`HOME-014/055`) |
| `src/features/progress/components/GoalGauge.tsx` | Vòng cung mục tiêu lớn trên `/progress` (`HOME-015`) |
| `src/features/writing/components/EditDefinitionDialog.tsx` | Dialog `Sửa nghĩa riêng` khi chạm dòng nghĩa trong bài viết (`WRT-090`) |
| `src/core/audio/tts.ts` | Hàm đọc chữ Hán bằng Web Speech API (`zh-CN` / `zh-TW`), tự fallback im lặng nếu máy không có voice |

## 4. GIỮ NGUYÊN (Lõi giá trị & an toàn của MíngQuán — không làm mất!)

- **PR1 Safety Core**: `src/core/session/writingContract.ts` (chặn chấm bảng trắng `selfCheck`, đồng bộ 1 selector `showOutlineLayer` ↔ nhãn nút, `generation` bỏ callback trễ, ẩn tuyệt đối đáp án ở `Memory` kể cả ô rỗng & `aria-label`).
- **PR2 Persistence**: `src/database/db.ts` (`quanzi-db` v2) & `src/database/repositories/studyRepository.ts` (checkpoint `revision`, commit idempotent, conflict 2 tab, không xóa DB).
- **PR4 SRS Engine**: `src/core/srs/studyCalendar.ts`, `src/core/srs/srsEngine.ts`, `src/core/srs/goalsAndStats.ts` (`1/3/7/14/30/60`, đổi ngày `04:00`, phạt 1 lần khi sai ≥3 nét Memory + `relearn`).
- **PR5 Data & Security**: `src/core/backup/backupService.ts` (Zod, chống `__proto__`, rollback atomic), `src/core/sets/customTextParser.ts` (CSV/TSV BOM/CRLF), `src/core/dictionary/searchEngine.ts`, `public/sw.js` + `scripts/build-data-packs.mjs`.
- **Tối ưu cho người Việt & tablet** (giữ thật gọn, không phô trương):
  - Ngôn ngữ mặc định **Tiếng Việt**.
  - **Hiện âm Hán Việt** (tùy chọn trong `Cài đặt`, hiển thị mảnh và nhỏ).
  - **Chỉ nhận bút (S Pen)** (tùy chọn trong `Cài đặt`).
  - **Lưới Mễ / Điền** (mặc định chữ Mễ 8 phần như Zishu).
