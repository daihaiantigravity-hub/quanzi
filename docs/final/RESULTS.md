# Báo cáo nghiệm thu cuối cùng — MíngQuán · 全字 (`Phase A → D`)

**Ngày kiểm tra**: 29/12/2026  
**Môi trường**: Production build (`vite build`) phục vụ qua `http://localhost:4173/`  
**Viewport kiểm chứng trực tiếp**: `390×844` (mobile portrait) & `1100×660` (tablet landscape)

---

## 1. Cổng kỹ thuật tự động (Release Gate)

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| TypeScript | `npm run typecheck` | **Pass** — 0 lỗi |
| Lint | `npm run lint` (`oxlint`) | **Pass** — 0 lỗi, **0 cảnh báo trong `src/`** (còn 1 cảnh báo `no-unused-vars` có sẵn trong `.agents/skills/design-system/scripts/generate-tokens.cjs`) |
| Unit / Integration Tests | `npm test` (`vitest run`) | **Pass** — `14/14` file, `47/47` test |
| Production Build | `npm run build` | **Pass** — `2.48s` (`index-J38yuNl6.js` `270.93 kB` gzip, CSS `13.80 kB` gzip) |

---

## 2. Kết quả kiểm tra trực tiếp trên `http://localhost:4173/`

| Hạng mục | Viewport | Trạng thái | Bằng chứng thực tế |
|---|---|---|---|
| Header `AppShell` | `390×844` | **Pass** | Trái: Avatar (`N`, mở `ProfileDrawer`). Phải: pill `🔥 0` (mở `StreakDialog`) + icon `Cài đặt`. |
| Bottom Tab Bar | `390×844` | **Pass** | Đúng 3 tab `Trang chủ`, `Bộ chữ`, `Tiến độ`. |
| `/home` layout tối giản | `390×844` | **Pass** | Hiển thị `Tiếp tục học` (phiên cũ còn lưu), `GoalRingCard` (`Chưa đặt mục tiêu`), thẻ đen `Luyện tự do`, thẻ `Tra cứu chữ`. Không còn `Nhận diện`, `Bút thuận`, `Phòng thử`, `Gói ngoại tuyến`. |
| `ProfileDrawer` + `Escape` | `390×844` | **Pass** | Có `Người học / Chạm để sửa hồ sơ`, `Sao lưu dữ liệu`, `Lịch sử luyện`, `Đánh dấu đã học`, `Trợ giúp`. Nhấn `Escape` đóng ngay. |
| `StreakDialog` + `Escape` | `390×844` | **Pass** | Mở `Chuỗi ngày học` khi chạm pill lửa; `Escape` đóng sạch. |
| `/sets` (`Thư viện`) | `390×844` | **Pass** | Có `Cơ bản (Gói khởi đầu)` + đầy đủ **HSK 3.0 (`HSK 1..6`, `HSK 7–9`)** & nút chuyển **HSK 2.0**. Không còn disclaimer HSK hay link `Quản lý gói dữ liệu`. |
| `SetPreviewModal` + `Escape` | `390×844` | **Pass** | Chạm `HSK 1` mở modal (`506 thẻ`, preview chips `的了我是你在不有他这+496`, `Học nhóm 1`, `Xem tất cả`, `Luyện tập`). `Escape` đóng sạch. |
| **P0 bug fix**: `Tạo thư mục mới` + `Escape` | `390×844` | **Pass** | Tab `Bộ của tôi` → FAB `+` → `Tạo thư mục` → nhấn `Escape` đóng ngay (`dialogCountAfterEsc: 0`). |
| `/dictionary` empty state & `CharacterPreviewModal` | `390×844` | **Pass** | Khi rỗng chỉ hiện 3 nhóm gợi ý (`Pinyin`, `Chữ Hán`, `Nghĩa`). Gõ `nihao` trả về `你好` (`nǐ hǎo`, `xin chào; chào bạn`, `Nhĩ hảo`); chạm hàng mở modal có nút loa `Phát âm`; `Escape` đóng sạch. |
| `/progress` `GoalGauge` & `GoalDialog` | `390×844` | **Pass** | Vòng cung `0%`, 3 ô (`Đã học`, `Thời gian`, `Chuỗi ngày`), 2 thẻ `Hôm nay` (`Học`, `Ôn tập`), empty state `Thường sai nhất`. `Chỉnh mục tiêu` mở `GoalDialog`; `Escape` đóng sạch. |
| `/settings` Duotone & sạch ngôn từ kỹ thuật | `390×844` | **Pass** | 5 nhóm (`Giao diện`, `Luyện tập`, `Kiểu nét`, `Chung`, `Thông tin`). **0 lần xuất hiện** `connectedStrokesV1`, `TP/FP`, `leniency`, `schemaVersion`, `SHA-256`, `public/data/characters/`, `THIRD_PARTY_NOTICES.md`. |
| Responsive `1100×660` | `1100×660` | **Pass** | `/home` & `/sets` căn giữa `640px`, không tràn ngang (`overflowingElements: []`), lưới HSK 3 cột đều. |
| Console & Network | Cả 2 khổ | **Pass** | 0 lỗi console, 0 request HTTP `>= 400`. |

---

## 3. Dữ liệu HSK & Từ điển đã tích hợp (`d:\DEV\quanzi\public\data\`)

- **Từ vựng & từ điển**: `11.470` mục (`drkameleon/complete-hsk-vocabulary`, MIT License; nghĩa tiếng Anh từ CC-CEDICT, CC BY-SA 4.0) tại `public/data/hsk/lexicon-all.json`.
- **Bộ HSK**: `13` bộ (`HSK 3.0`: `1–6`, `7–9` · `HSK 2.0`: `1–6`) tại `public/data/hsk/hsk-catalog.json` kèm SHA-256.
- **Nét chữ**: `4.198` file JSON duy nhất trong `public/data/characters/` (`hanzi-writer-data` / Make Me a Hanzi, Arphic Public License) — phủ **11.470/11.470 (100%)** Giản thể và **11.379/11.470 (99,2%)** Phồn thể.

---

## 4. Hạng mục còn lại / ghi nhận trung thực (`Blocked` / chưa kiểm chứng)

| Mã | Hạng mục | Trạng thái | Ghi chú trung thực |
|---|---|---|---|
| S15 | Bút cảm ứng **S Pen vật lý** | **Blocked** | Chưa có tablet Samsung/S Pen vật lý để kiểm tra tì tay & độ trễ thực tế. |
| S14 | Offline cold-reopen sau khi tải toàn bộ pack | **Chưa kiểm chứng đầy đủ** | Đã có `public/sw.js` & `packService.ts` an toàn từ PR5; chưa đo lại trace offline cold-reopen sau khi bổ sung 4.198 file nét HSK. |
| Data-VI | Nghĩa tiếng Việt & Hán Việt cho 11.470 mục HSK | **Mở rộng sau** | Hiện 20 chữ / 22 mục `STARTER_LEXICON` có nghĩa Việt & Hán Việt đầy đủ; các mục HSK mở rộng đang dùng nghĩa tiếng Anh CC-CEDICT. |
| Onboarding / Fresh Home | Kiểm tra fresh DB từ `/` → `/onboarding` → `/tutorial` | **Ghi chú** | Trình duyệt QA đang có phiên học cũ trong IndexedDB nên `/home` hiển thị nút `Tiếp tục học`; các component mới đã pass test & unit check. |
| Hardware perf (`T73–T74`) | Đo FPS/jank trên tablet thật | **Blocked** | Cần thiết bị vật lý. |
