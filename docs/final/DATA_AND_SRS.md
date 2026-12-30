# Dữ liệu, `quanzi-db`, SRS, Sao lưu & PWA (`MíngQuán · 全字`)

Tài liệu chuẩn hóa kỹ thuật dựa trên mã nguồn thực tế trong `d:\DEV\quanzi\src\database\`, `src\core\srs\`, `src\core\backup\`, `src\core\offline\`, `scripts\build-data-packs.mjs` và `public\sw.js`.

---

## 1. Lược đồ `quanzi-db` (Dexie IndexedDB)

### 1.1 Các bảng hiện tại (`v2`, đang chạy)

| Bảng | Khóa chính & chỉ mục | Vai trò |
|---|---|---|
| `sessions` | `sessionId, status, updatedAt` | Phiên học/ôn/luyện/tutorial/endless (`revision`, `cursorIndex`, `queue`, `status`) |
| `drafts` | `sessionId, updatedAt` | Bản nháp đang viết (`stage`, `glyphIndex`, `completedStrokes`, `stageMistakes`, `hintCount`, `usedReveal`) |
| `attempts` | `[sessionId+attemptId], sessionId, itemId, studyDay, committedAt` | Lịch sử lượt đã chốt (bất biến, idempotent) |
| `itemProgress` | `itemId, firstLearnedAt, lastPracticedAt, phase, nextReviewAt, level` | Trạng thái học & SRS từng thẻ |
| `goals` | `goalId, effectiveDay, createdAt` | Lịch sử mục tiêu (`byDay` / `byDate`) |
| `dayLedger` | `studyDay` | Sổ ngày học (`quota`, `learnedNewCount`, `reviewedCount`, `activeMs`) |
| `folders` | `folderId, parentId` | Thư mục bộ cá nhân |
| `customDecks` | `deckId, parentId, updatedAt` | Bộ chữ cá nhân (`name`, `parentId`, `coverChar`) |
| `memberships` | `[deckId+cardId], deckId, cardId, order` | Quan hệ nhiều-nhiều Bộ cá nhân ↔ Thẻ |
| `customEntries` | `entryId` | Chữ/từ tự tạo chưa có trong gói tĩnh |
| `overrides` | `[entryId+locale], entryId` | Nghĩa tùy chỉnh do người dùng sửa (`vi` / `en`) |
| `preferences` | `key` | **Nguồn sự thật duy nhất** cho Cài đặt, onboarding, `visibleBuiltinSetIds`, `recentSetIds` |
| `packRegistry` | `[packId+version], packId, active` | Danh mục gói nét cục bộ đã xác minh (**không ghi đè khi restore backup!**) |
| `recognitionAttempts` | `id, cardId, committedAt` | Tách riêng hoàn toàn khỏi SRS viết & danh sách chữ thường sai |

### 1.2 Mở rộng tối thiểu cho `Profile` (nếu hỗ trợ ảnh đại diện local)

- **Ưu tiên đơn giản (không cần đổi schema `v2`)**: lưu `profile.displayName` (chuỗi ≤40 ký tự) và `profile.avatarDataUrl` (ảnh đã nén JPEG/WebP `≤512px`, `≤150 KB`, **không** nhận SVG để tránh rủi ro XSS) ngay trong bảng `preferences`.
- Khi `restoreBackupAtomic` chạy, `preferences` được khôi phục theo bản sao lưu và **tuyệt đối không** đụng tới `packRegistry`.

---

## 2. Danh tính thẻ (`itemId`) & Hệ chữ

- **Từ/chữ không đổi giữa Giản/Phồn** (VD `你好`, `一`, `好`): dùng **chung 1 `itemId`** để tránh học lặp 2 lần.
- **Chữ khác nét giữa Giản/Phồn** (VD `学` vs `學`, `谢` vs `謝`): giữ **2 `itemId` riêng biệt** theo track `simplified` / `traditional`.
- **Thẻ tự tạo (`custom-*`)**: vẫn hiển thị trong bộ cá nhân; nếu thiếu bất kỳ glyph nào trong gói nét cục bộ (`strokeCoverage !== 'complete'`), gắn nhãn mờ `Thiếu nét`, **khóa** nút `Học`/`Luyện` (không bao giờ lỗi trắng màn hình hoặc bịa dữ liệu nét).

---

## 3. Lõi SRS thuần (`src/core/srs/srsEngine.ts`)

Hàm thuần `applySrs(itemId, event, existing, clock)` không có side-effect, nhận đồng hồ `SrsClock { nowMs, timeZone }`:

- **Khoảng cách cấp (`SRS_INTERVAL_DAYS`)**: `[0, 1, 3, 7, 14, 30, 60]` ngày (cấp `0..6`).
- **Phân loại kết quả `Memory`**:
  - `fail`: `usedReveal === true` hoặc `verdict === 'incorrect' | 'forgot'` hoặc `memoryMistakes >= 3`.
  - `mild`: `isSelfCheck === true` hoặc `memoryMistakes` từ `1..2` hoặc `hintCount > 0` hoặc `meaningRecallOutcome === 'forgot'`.
  - `clean`: hướng dẫn chấm tự động, `0` lỗi, không gợi ý, không lộ mẫu, `verdict === 'correct'`.
- **Quy tắc chuyển trạng thái**:
  - `learn_memory`: `clean`/`mild` → `firstLearnedAt` ghi lần đầu, `level = max(1, prev.level)`, `phase = 'scheduled'`, ôn ngày mai. `fail` → `level = 0`, `phase = 'needsRelearn'`.
  - `review_memory`: chặn nâng cấp trùng trong cùng `studyDay` và chặn đồng hồ quay ngược (`studyDay < srsLastEvaluatedDay`). `clean` → `min(6, level + 1)`. `mild` → `max(1, level)`. `fail` → **phạt đúng 1 lần** `penaltyLevel = max(0, level - 2)` và đặt `pendingRelearn`.
  - `relearn_memory`: **không phạt kép** nếu lại trượt; dừng vòng lặp vô hạn ngay trong cùng phiên (`needsRelearnNow: false`). Khi đạt → lên lịch bằng `max(1, penaltyLevel)` (không cộng `+1`).
  - `declare_known`: gán `declaredKnownAt = nowMs`, `level = 1`, `phase = 'scheduled'` ôn ngày mai, `provenance = 'manual'`. **Không** ghi `firstLearnedAt` giả, **không** cộng mục tiêu/streak hôm nay.
  - `unmark_known`: chỉ cho phép nếu `firstLearnedAt === null && attemptCount === 0`.
  - `practice` / `endless` / `skip`: `noop` đối với lịch SRS.
- **Thứ tự chọn hàng đợi ôn (`selectReviewQueue`)**: tối đa `15` thẻ/phiên (`DEFAULT_REVIEW_BATCH_LIMIT`), ưu tiên `needsRelearn` → `level` thấp nhất → `nextReviewAt` cũ nhất → `itemId`. Thẻ thiếu dữ liệu nét đẩy sang `blocked`, không chặn các thẻ hợp lệ.

---

## 4. Lịch học & Múi giờ (`src/core/srs/studyCalendar.ts`)

- Múi giờ mặc định fallback: `Asia/Ho_Chi_Minh`.
- **Đổi ngày học lúc `04:00` sáng giờ địa phương** (`STUDY_DAY_ROLLOVER_HOUR = 4`).
- Hàm `studyDayStartMs` an toàn với DST:
  - Giờ mùa xuân nhảy cóc (gap): chọn mốc hợp lệ đầu tiên sau gap.
  - Giờ mùa thu lặp lại (overlap): chọn mốc sớm hơn.
- Dùng phép cộng ngày lịch UTC-noon (`addCalendarDays`) để tránh lệch `±1` ngày do millisecond.

---

## 5. Sao lưu & Khôi phục (`src/core/backup/backupService.ts`)

- **Định dạng**: `format: 'quanzi-backup'`, `schemaVersion: 1`, giới hạn **`20 MiB`**.
- **An toàn bắt buộc** khi nhập:
  - Kiểm tra JSON hợp lệ + `Zod` schema chặt.
  - Quét đệ quy **chặn khóa nguy hiểm** (`__proto__`, `constructor`, `prototype`).
  - Từ chối tệp có `schemaVersion > 1` với thông báo thân thiện (không dùng từ `schemaVersion` trên UI — nói *"Bản sao lưu từ phiên bản ứng dụng mới hơn"*).
  - Phát hiện trùng khóa lượt học `[sessionId, attemptId]` và vòng lặp/cha không tồn tại trong `folders`.
- **Khôi phục nguyên tử (`restoreBackupAtomic`)**:
  - Chạy trong 1 Dexie `rw` transaction cho 13 bảng dữ liệu người dùng.
  - **Không** chạm vào `packRegistry` hay Cache Storage.
  - Lỗi bất kỳ → rollback toàn bộ, giữ nguyên dữ liệu cũ.
- **Xóa toàn bộ dữ liệu**: yêu cầu người dùng gõ chính xác **`QUANZI`**.

---

## 6. Gói dữ liệu nét & ETL (`scripts/build-data-packs.mjs`)

- Nguồn hiện tại (duy nhất, đã xác minh cục bộ): `node_modules/hanzi-writer-data` (đồ họa Make Me a Hanzi, giấy phép Arphic Public License / MIT wrapper — xem `THIRD_PARTY_NOTICES.md`).
- **Quy mô thật hiện tại (`starter-core v1.0.0`)**:
  - `20` chữ đã kiểm tra JSON (`strokes` & `medians` khớp số lượng, tọa độ hữu hạn): `一 三 上 世 人 你 十 同 国 大 好 学 學 小 尚 永 界 行 谢 謝`.
  - `13` thẻ trong bộ `Cơ bản` (gồm cả từ ghép `你好`, `谢谢`, `世界`).
  - `22` mục trong từ điển khởi đầu (`STARTER_LEXICON`).
- Script sinh ra:
  - `public/data/characters/<char>.json` (20 file) + `manifest.json` (giữ tương thích 10 chữ M2).
  - `public/data/packs/starter-core-v1.json` (có `bytes` và `sha256` từng file).
  - `public/data/catalog.json` (chỉ công bố gói thật, **không tạo danh mục HSK 1–9 giả**).
- **Mở rộng tương lai**: chỉ thêm bộ HSK / từ điển CC-CEDICT / nghĩa Việt đầy đủ thông qua script ETL sau khi xác minh bản quyền & nguồn dữ liệu.

---

## 7. PWA & Chạy ngoại tuyến ngầm (`public/sw.js`, `src/core/offline/packService.ts`)

- App shell precache: `/`, `/index.html`, `/favicon.svg`, `/manifest.webmanifest`, `/data/catalog.json`, `/data/packs/starter-core-v1.json`.
- **Chiến lược fetch an toàn**:
  - `/data/**`: cache-first nghiêm ngặt; **tuyệt đối không trả `index.html` fallback cho request JSON bị thiếu**.
  - `navigate`: network-first, offline fallback `/index.html`.
  - Assets có hash: cache-first.
- **Cập nhật an toàn**: **không tự động `skipWaiting()`** làm gián đoạn nét đang vẽ; chỉ gửi `QUANZI_SKIP_WAITING` khi người dùng bấm `"Tải lại"` trên thanh nhắc nhẹ.
- **Xác minh gói**: `installAndVerifyPack` kiểm tra cả `byteLength` và `SHA-256` từng file trước khi ghi `packRegistry` (chạy ngầm; UI chỉ hiện `"Đã sẵn sàng"` / `"Đang tải..."` / `"Thử lại"`).
