#MíngQuán 明全 — Kết quả triển khai PR4–PR6

**Trạng thái kho mã**: `D:\DEV\quanzi` (chưa khởi tạo Git repository; không tự ý `git init`, push hay deploy).
**Môi trường kiểm thử**: Windows · Node `v20.20.2` · Vitest `4.1.12` + `fake-indexeddb` · Vite `8.4.6` production preview (`http://localhost:4173/`) · Browser webview (`390×844` và `1100×660`, chuột).
**Dữ liệu**: Gói khởi đầu đã xác minh cục bộ `starter-core v1.0.0` (20 chữ, 38.437 bytes, kiểm tra xác định 2 lần cùng SHA-256 manifest `1A1B807411FB781679794B0634DE076F24318FCB3B50449E2B3BA0F08D033FEC`). **Không** bao gồm kho HSK 1–9 đầy đủ hay CC-CEDICT toàn phần.

## 1. Bảng ánh xạ hạng mục PR4–PR6

| Hạng mục | Tệp triển khai | Test tự động |
|---|---|---|
| L01–L06 / P4-01..05 (Calendar, SRS, Goals, Migration v2) | [studyCalendar.ts](../../src/core/srs/studyCalendar.ts), [srsEngine.ts](../../src/core/srs/srsEngine.ts), [goalsAndStats.ts](../../src/core/srs/goalsAndStats.ts), [db.ts](../../src/database/db.ts), [studyRepository.ts](../../src/database/repositories/studyRepository.ts), [HomePage.tsx](../../src/features/home/pages/HomePage.tsx), [SetDetailPage.tsx](../../src/features/sets/pages/SetDetailPage.tsx), [StudySessionPage.tsx](../../src/features/study/pages/StudySessionPage.tsx), [ProgressPage.tsx](../../src/features/progress/pages/ProgressPage.tsx) | [pr4SrsAndClock.test.ts](../../tests/unit/pr4SrsAndClock.test.ts), [pr4Migration.test.ts](../../tests/integration/pr4Migration.test.ts), [pr2Repository.test.ts](../../tests/integration/pr2Repository.test.ts) |
| C01 / P5-01..02 (ETL Pack, Catalog, Group size, Script track) | [build-data-packs.mjs](../../scripts/build-data-packs.mjs), [lexiconFixture.ts](../../src/data/lexiconFixture.ts), [basicSet.ts](../../src/data/basicSet.ts), [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) | [pr6Features.test.ts](../../tests/unit/pr6Features.test.ts) |
| C02 / P5-02 (Tra cứu cục bộ, xếp hạng, ghi chú riêng) | [searchEngine.ts](../../src/core/dictionary/searchEngine.ts), [DictionaryPage.tsx](../../src/features/dictionary/pages/DictionaryPage.tsx) | [pr5Core.test.ts](../../tests/unit/pr5Core.test.ts), E2E `/dictionary` |
| C03–C04 / P5-03 (Bộ cá nhân, thư mục, CSV/TSV đã biết) | [customTextParser.ts](../../src/core/sets/customTextParser.ts), [SetsPage.tsx](../../src/features/sets/pages/SetsPage.tsx), [SetDetailPage.tsx](../../src/features/sets/pages/SetDetailPage.tsx), [KnownImportPage.tsx](../../src/features/known/pages/KnownImportPage.tsx) | [pr5Core.test.ts](../../tests/unit/pr5Core.test.ts), E2E `/sets` |
| C05 / P5-04 (Backup/Restore nguyên tử, bảo mật, Reset) | [backupService.ts](../../src/core/backup/backupService.ts), [BackupPage.tsx](../../src/features/backup/pages/BackupPage.tsx) | [pr5Backup.test.ts](../../tests/integration/pr5Backup.test.ts), E2E `/backup` |
| C06 / P5-05 (PWA manifest, SW production, SHA-256 pack) | [manifest.webmanifest](../../public/manifest.webmanifest), [sw.js](../../public/sw.js), [packService.ts](../../src/core/offline/packService.ts), [OfflinePacksPage.tsx](../../src/features/offline/pages/OfflinePacksPage.tsx), [main.tsx](../../src/main.tsx) | E2E production `/offline` (`http://localhost:4173/`) |
| Khôi phục nét dở (`T14`) | [strokeEngine.types.ts](../../src/core/stroke-engine/strokeEngine.types.ts), [HanziWriterAdapter.ts](../../src/core/stroke-engine/HanziWriterAdapter.ts), [WritingBoard.tsx](../../src/features/writing/components/WritingBoard/WritingBoard.tsx), [StudySessionPage.tsx](../../src/features/study/pages/StudySessionPage.tsx) | [pr2Repository.test.ts](../../tests/integration/pr2Repository.test.ts) |
| PR6 · Nhận diện mặt chữ & 7 quy tắc bút thuận | [RecognitionPage.tsx](../../src/features/recognition/pages/RecognitionPage.tsx), [StrokeRulesPage.tsx](../../src/features/rules/pages/StrokeRulesPage.tsx), [SettingsPage.tsx](../../src/features/settings/pages/SettingsPage.tsx) | [pr6Features.test.ts](../../tests/unit/pr6Features.test.ts), E2E `/recognition` & `/rules` |

## 2. Kết quả kiểm tra tự động

- `npm run typecheck` (`tsc -b --noEmit`): **0 lỗi**
- `npm run lint` (`oxlint`): **0 cảnh báo, 0 lỗi** (76 tệp)
- `npm test` (`vitest run`): **13/13 file, 44/44 test đạt**
- `npm run build` (`tsc -b && vite build`): **Đạt** (`dist/assets/index-*.js` 868.90 kB, CSS 36.84 kB, `sw.js`, `manifest.webmanifest`, `data/packs/starter-core-v1.json`, `data/catalog.json`, 21 file JSON trong `data/characters/`).
- *Ghi chú bundle*: chunk JS chính hiện 868.90 kB (chưa code-split route theo `PR6 §6.1` target ≤500 KiB compressed — cần ghi nhận để tách lazy routes ở bước tối ưu tiếp theo; bản nén gzip hiện là **259.74 kB** + CSS 8.12 kB = **267.86 kB gzip**, dưới 500 KiB gzip).

## 3. Kiểm thử Production Preview (`http://localhost:4173/`)

| Khu vực | Kết quả | Bằng chứng |
|---|---|---|
| `/home` (`390×844`) | **Pass** — hiển thị CTA `Bắt đầu học`, lưới `Tra cứu`/`Luyện tự do`/`Nhận diện`/`Bút thuận`, liên kết phụ `Khai báo đã biết`, `Sao lưu`, `Gói ngoại tuyến`, `Phòng thử`; không còn nhãn `Sẵn sàng ngoại tuyến`, `M2`, `Phase 01`. (Đã sửa mô tả phụ `Nhận diện` từ `"Trắc nghiệm mặt chữ"` → `"Chọn nghĩa & chữ"` để không bị cắt `...`). | `step_2_shot_1.png` |
| `/offline` (SW & SHA-256) | **Pass** — sau khi reload trên `vite preview`, SW hiển thị `"Đã kích hoạt (Production)"`; bấm `"Tải & xác minh gói"` xác minh thành công **20/20** tệp nét bằng SHA-256 và hiện nhãn `"Đã xác minh"`. | `step_6_shot_1.png` |
| `/sets` & `/sets/basic-core` | **Pass** — `Cơ bản (Gói khởi đầu)` hiện `0/13 đã học`, chia `Nhóm 1 (0/10)` và `Nhóm 2 (0/3)` với bộ chọn cỡ nhóm `5/10/15/20/30`. Tạo bộ cá nhân `"Demo"` từ `你好, 一, 一\n世界` lọc đúng `Luyện được: 3 thẻ`, `Trùng lặp (đã lọc): 1`, lưu và giữ nguyên sau F5. | `step_14_shot_1.png` |
| `/dictionary` (`1100×660`) | **Pass** — `ni3 hao3` → `你好` đứng đầu; `hang2` → `行` (`háng`) đứng đầu; `cam on` → `谢谢` xuất hiện. | `step_16_shot_1.png` |
| `/recognition` (`390×844`) | **Pass** — trả lời câu 1/8 (`一` → `yī`), hiện bộ thủ/cấu tạo, nút `Luyện viết chữ này` & `Câu tiếp`; dữ liệu lưu ở bảng `recognitionAttempts` tách biệt khỏi SRS viết. | `step_20_shot_1.png` |
| `/rules` (`1100×660`) | **Pass** — đủ 7 quy tắc bút thuận tiếng Việt, khung animation HanziWriter `240×240` cục bộ chạy mượt. | `step_22_shot_1.png` |
| `/progress` (`390×844`) | **Pass** — đặt mục tiêu `Theo ngày = 5`, reload giữ nguyên `"Chỉ tiêu: 5 thẻ/ngày · Chuỗi: 0 ngày"`. | QA log |
| `/backup` (`390×844`) | **Pass** — xuất JSON hợp lệ (`"format": "quanzi-backup"`, `"schemaVersion": 1`); dán `{"bad": true}` bị từ chối an toàn, không hiện nút ghi đè. | `final_step_30.png` |
| Console & Network | **Pass** — **0 lỗi console**, **0 request lỗi**, **0 request CDN ngoài** (100% `http://localhost:4173`). | QA log |

## 4. Trạng thái tổng hợp T31–T90 (trung thực, không gộp Pass cho ca chưa chạy)

- **Đã Pass (unit / integration / E2E)**:
  - **PR4**: `T36` (chu kỳ 1→3→7→14→30→60→60), `T37` (thứ tự queue + tách thẻ bị chặn + batch 15/15/1), `T38`–`T39` (mild giữ cấp 4, ≥3 lỗi phạt 1 lần về 2, relearn giữ 2 không phạt kép), `T43` (`03:59`/`04:01` ICT & DST `America/New_York`), `T44` (`declare_known`/`unmark_known` unit), `T46`–`T47` (mục tiêu `byDate` làm tròn lên, streak, `Most Missed` ≥3 lượt đo unit), `T48` (migration `quanzi-db` v1 → v2 giữ lịch sử và xếp cấp 1 một lần), `T41` (idempotency/conflict/rollback trong `StudyRepository`).
  - **PR5**: `T49` (ETL xác định 2 lần cùng SHA-256), `T51` (`你好` dùng chung, `学/學` & `谢/謝` tách riêng), `T53`–`T55` (xếp hạng tìm kiếm, đồng âm `行`, dấu Việt không dấu, lọc đã học unit + E2E), `T58` (parser từ/chữ/trùng/thiếu nét/lỗi unit + E2E), `T64` (RFC CSV/TSV BOM/quotes/CRLF unit), `T66`–`T67` (export/restore nguyên tử không đụng `packRegistry`, chặn JSON hỏng / schema tương lai / `__proto__`).
  - **PR6**: `T86` (7 quy tắc bút thuận đủ dữ liệu nét cục bộ + E2E).
- **Partial / Chưa chạy đủ nhánh E2E**:
  - `T31`–`T35`, `T40`, `T42`, `T45` (meaning recall UI bước hỏi nghĩa riêng chưa gắn trong `StudySessionPage`, hiện mới có trường domain/SRS `meaningRecallOutcome`), `T50`, `T52`, `T56` (nút "Thêm vào bộ" từ tra cứu chưa mở modal chọn bộ), `T57` (đã có UI ghi chú riêng escape text, chưa test E2E XSS), `T59`–`T63`, `T65`, `T68` (chưa thử 2 tab thực tế và restore abort giữa chừng trên trình duyệt), `T69`–`T72` (đã xác nhận SW production kích hoạt & SHA-256 20/20 trực tuyến, **chưa** kiểm thử ngắt mạng lạnh cold-reopen thật).
- **Blocked (thiếu thiết bị/dữ liệu/corpus)**:
  - **Kho HSK 1–9 & CC-CEDICT đầy đủ**: chưa có dataset đã cấp phép & nghĩa Việt được kiểm duyệt trong repo, chỉ phát hành gói khởi đầu 20 chữ (13 thẻ học, 22 mục từ điển).
  - **`T73`–`T74` (benchmark profiler ≥500 pointermove / 100 card transitions / heap snapshots)**: chưa đo trace phần cứng.
  - **`T77` (Samsung tablet + S Pen thật, đặt tay, xoay màn hình vật lý)**: chưa có thiết bị thật.
  - **`T81`–`T84` (Viết nối nét `connectedStrokesV1`)**: giữ **tắt (`Off`)** theo đúng thiết kế `PR6 §6.3` do chưa có golden corpus TP/FP ≥200 pos/200 neg để hiệu chỉnh.
  - **`T87` (OCR chữ viết tay tự do)**: chưa triển khai và không quảng cáo.
  - **`T88`–`T89` (quét đủ 6 khổ màn hình + zoom 200% + screen reader thực)**: mới xác nhận `390×844` và `1100×660`.

## 5. Quay lui & an toàn dữ liệu

- Database `quanzi-db` đã nâng từ v1 lên **v2** bằng migration cộng thêm (`upgrade()`), không xóa hay ghi đè dữ liệu người dùng.
- Gói dữ liệu tĩnh lưu trong `Cache Storage` (`quanzi-pack-starter-core-1.0.0`) tách khỏi dữ liệu học; gỡ gói tĩnh giữ nguyên tiến độ.
- Cờ `connectedStrokesV1` mặc định **Off**; mọi bản sao lưu trước khi khôi phục đều đi qua kiểm tra Zod + khóa an toàn + transaction nguyên tử.
