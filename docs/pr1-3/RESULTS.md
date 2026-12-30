#MíngQuán 明全 · Kết quả triển khai PR1–PR3

**Trạng thái kho mã**: `D:\DEV\quanzi` (chưa khởi tạo Git repository nên không có commit hash; không tự chạy `git init`, push hay deploy).
**Môi trường kiểm thử**: Windows · Node `v20.20.2` · Vitest `4.1.12` + `fake-indexeddb` · Vite `8.4.6` (`http://localhost:5173/`) · Browser webview (chuột, `390×844` và `1100×660`).

## 1. Bảng ánh xạ A0–A3, B1–B4, C1–C4

| Nhóm | Tệp triển khai | Test tự động |
|---|---|---|
| A0 · Hợp đồng tách trục | [domain.types.ts](../../src/types/domain.types.ts), [writingContract.ts](../../src/core/session/writingContract.ts) | [pr1Contract.test.ts](../../tests/unit/pr1Contract.test.ts) |
| A1 · Chặn chấm bảng trắng | [writingContract.ts](../../src/core/session/writingContract.ts), [WritingBoard.tsx](../../src/features/writing/components/WritingBoard/WritingBoard.tsx), [WritingToolbar.tsx](../../src/features/writing/components/WritingToolbar/WritingToolbar.tsx) | [pr1Contract.test.ts](../../tests/unit/pr1Contract.test.ts), E2E `/session/demo` |
| A2 · Memory & đồng bộ nhãn | [writingContract.ts](../../src/core/session/writingContract.ts), [CharacterInfo.tsx](../../src/features/writing/components/CharacterInfo/CharacterInfo.tsx), [HanziWriterAdapter.ts](../../src/core/stroke-engine/HanziWriterAdapter.ts) | [writingComponents.test.tsx](../../tests/unit/writingComponents.test.tsx), E2E `/study/*` & `/session/demo` |
| A3 · Đổi chế độ & callback muộn | [HanziWriterAdapter.ts](../../src/core/stroke-engine/HanziWriterAdapter.ts), [ConfirmDialog.tsx](../../src/features/writing/components/ConfirmDialog/ConfirmDialog.tsx), [WritingBoard.tsx](../../src/features/writing/components/WritingBoard/WritingBoard.tsx) | [pr1Contract.test.ts](../../tests/unit/pr1Contract.test.ts) |
| B1 · Đơn vị & thống kê | [studyMetrics.ts](../../src/core/session/studyMetrics.ts) | [pr2Metrics.test.ts](../../tests/unit/pr2Metrics.test.ts) |
| B2 · Dexie schema (`quanzi-db` v1) | [db.ts](../../src/database/db.ts), [studyRepository.ts](../../src/database/repositories/studyRepository.ts) | [pr2Repository.test.ts](../../tests/integration/pr2Repository.test.ts) |
| B3 · Checkpoint, idempotency, conflict | [studyRepository.ts](../../src/database/repositories/studyRepository.ts), [StudySessionPage.tsx](../../src/features/study/pages/StudySessionPage.tsx) | [pr2Repository.test.ts](../../tests/integration/pr2Repository.test.ts) |
| B4 · Summary & Progress | [SessionSummaryDialog.tsx](../../src/features/writing/components/SessionSummaryDialog/SessionSummaryDialog.tsx), [ProgressPage.tsx](../../src/features/progress/pages/ProgressPage.tsx), [AppShell.tsx](../../src/components/layout/AppShell.tsx) | [pr2Metrics.test.ts](../../tests/unit/pr2Metrics.test.ts), E2E `/progress` |
| C1 · Luồng thật & máy trạng thái | [sessionMachine.ts](../../src/core/session/sessionMachine.ts), [basicSet.ts](../../src/data/basicSet.ts), [OnboardingPage.tsx](../../src/features/onboarding/pages/OnboardingPage.tsx), [StudySessionPage.tsx](../../src/features/study/pages/StudySessionPage.tsx), [WritingDemoPage.tsx](../../src/features/writing/pages/WritingDemoPage.tsx), [router.tsx](../../src/app/router.tsx) | [pr3SessionMachine.test.ts](../../tests/unit/pr3SessionMachine.test.ts), E2E |
| C2 · Bố cục vùng bàn viết | [SessionShell.module.scss](../../src/components/layout/SessionShell.module.scss), [WritingBoard.module.scss](../../src/features/writing/components/WritingBoard/WritingBoard.module.scss), [WritingToolbar.tsx](../../src/features/writing/components/WritingToolbar/WritingToolbar.tsx), [WritingQuickSettings.tsx](../../src/features/writing/components/WritingQuickSettings/WritingQuickSettings.tsx) | E2E `T24`/`T25` |
| C3 · Responsive, Pointer, nhãn Việt | [vi/common.ts](../../src/locales/vi/common.ts), [en/common.ts](../../src/locales/en/common.ts), [zh/common.ts](../../src/locales/zh/common.ts), [WritingBoard.tsx](../../src/features/writing/components/WritingBoard/WritingBoard.tsx) | [writingComponents.test.tsx](../../tests/unit/writingComponents.test.tsx), [routingAndShells.test.tsx](../../tests/unit/routingAndShells.test.tsx) |
| C4 · Home / Sets / SetDetail / Progress | [HomePage.tsx](../../src/features/home/pages/HomePage.tsx), [SetsPage.tsx](../../src/features/sets/pages/SetsPage.tsx), [SetDetailPage.tsx](../../src/features/sets/pages/SetDetailPage.tsx), [ProgressPage.tsx](../../src/features/progress/pages/ProgressPage.tsx) | [routingAndShells.test.tsx](../../tests/unit/routingAndShells.test.tsx), E2E |

## 2. Kết quả kiểm tra tự động

- `npm run typecheck` (`tsc -b --noEmit`): **0 lỗi**
- `npm run lint` (`oxlint`): **0 cảnh báo, 0 lỗi** (55 tệp)
- `npm test` (`vitest run`): **8/8 file, 24/24 test đạt**
- `npm run build` (`tsc -b && vite build`): **Đạt** (`dist/assets/index-*.js` 669.61 kB, CSS 33.11 kB)

## 3. Bảng nghiệm thu T01–T30

| ID | Trạng thái | Bằng chứng / Ghi chú |
|---|---|---|
| T01 | **Pass** | Unit (`pr1Contract.test.ts`) + E2E `/session/demo` `selfCheck`: nút `Kiểm tra` hiện nhưng `disabled`, không dấu tích, không cặp nút điểm (kể cả khi bật `Hiện mẫu`). |
| T02 | **Pass** | Unit (`pr1Contract.test.ts`) + Integration (`pr2Repository.test.ts`): `canCommitGrade` và `commitAttempt` từ chối `missing_evidence` ngay cả khi bật auto-advance. |
| T03 | **Pass** | Unit (`isInkStrokeValid` từ chối tap 0px, `<0.5%` cạnh, `pointercancel`, non-primary) + E2E: vẽ rồi `Xóa` đưa `Kiểm tra` về `disabled`. |
| T04 | **Pass** | E2E `selfCheck`: vẽ `一` thuận chiều → bấm `Kiểm tra` → hiện `Chưa đúng`/`Đúng`, `0` dấu tích giả, `Kiểm tra` tự khóa sau khi mở đối chiếu (`final_step_75.png`). |
| T05 | **Pass** | E2E `/session/demo?item=m2-一&stage=memory` trước và sau F5: ô chữ rỗng (không còn dấu `-`), `data-outline="hidden"`, nút `Hiện mẫu`, ngăn chọn chữ thu gọn. |
| T06 | **Pass** | E2E `/study/tutorial-...` vòng `memory`: URL không chứa chữ, `hasHanziInBodyText=false`, `hasHanziInMainHtml=false`, `aria-label="Chữ 1 trên 1"`, `title=null`, không có dev picker/inspector. |
| T07 | **Partial** | `StudySessionPage` lưu `usedReveal=true` qua checkpoint khi bấm `Hiện mẫu` và khôi phục `usedReveal` kèm `reveal='none'` sau F5; chưa chạy E2E riêng kịch bản bật-tắt mẫu rồi F5 trên nháp giữa chừng. |
| T08 | **Pass** | E2E: `一` kéo ngược báo `"Ngược chiều nét — hãy kéo đúng hướng."` (giữ `0/1`); kéo thuận lên `1/1`. (`十` đã đạt ở đợt QA trước và giữ nguyên logic adapter). |
| T09 | **Pass (code)** | Guard `generation` trong cả `HanziWriterAdapter` và `WritingBoard` bỏ callback cũ sau khi đổi chữ/vòng/mode; chưa có test giả lập promise animation trễ trong Vitest. |
| T10 | **Partial** | Unit `pr1Contract.test.ts` xác nhận `needsConfirm` khi còn mực và giữ `mistakeCount`/`hintCount`/`usedReveal` sau xác nhận; chưa bấm E2E hộp thoại xác nhận đổi mode trên trình duyệt. |
| T11 | **Pass** | Integration (`pr2Repository.test.ts`): gửi trùng `[sessionId+attemptId]` trả `duplicate`, gửi khác verdict trả `conflict` và không ghi đè. |
| T12 | **Pass** | Unit (`pr2Metrics.test.ts`) + E2E tutorial `一`: 1 lỗi ở `memory`, xác nhận `Đúng` → `/progress` hiển thị `100%`, `1` thẻ đã học, `1` lượt xác nhận, `1` lỗi nét. |
| T13 | **Pass** | E2E: F5 ngay trên `/progress` giữ nguyên `100%`, `1`, `1`, `1`. |
| T14 | **Partial** | Integration (`pr2Repository.test.ts`) lưu & đọc lại `completedStrokes=1` và `stageMistakes`; UI `StudySessionPage` khôi phục `itemId`, `stage`, `glyphIndex`, `stageMistakes`, `hintCount`, `usedReveal`, `elapsedMs` nhưng chưa truyền `quizStartStrokeNum` để vẽ sẵn nét dở của `十`. |
| T15 | **Pass** | Integration (`pr2Repository.test.ts`): lỗi biên `MissingEvidenceError` rollback sạch (`0` bản ghi), retry hợp lệ commit đúng 1 lần. |
| T16 | **Pass** | Integration (`pr2Repository.test.ts`): tab cũ gửi `expectedRevision=0` khi DB đang ở `1` trả `stale_revision`, không ghi lùi checkpoint. |
| T17 | **Pass** | Unit (`pr2Metrics.test.ts`): `isItemEligibleAsLearned` loại trừ `practice`, `demo`, `forgot` và lượt `usedReveal=true`. |
| T18 | **Pass** | Unit (`pr2Metrics.test.ts`): `03:59` thuộc ngày hôm trước, `04:00`/`04:01` chuyển sang ngày mới; summary rỗng trả `confirmationRatePercent: null` (`—`). |
| T19 | **Pass** | E2E `/onboarding` → `Bắt đầu với chữ 一` → `/study/tutorial-...` → `trace` (tự chuyển) → `outline` (tự chuyển) → `memory` (xác nhận `Đúng`) → điều hướng `/sets` (`1/11 đã học`). |
| T20 | **Pass** | Unit (`pr3SessionMachine.test.ts` + `writingComponents.test.tsx`): khóa chấm tương lai ở `learn`, cho lùi vòng đã qua không tăng lượt. |
| T21 | **Partial** | Logic chuyển chữ con `你 → 好` mỗi vòng đủ 3 vòng đã triển khai ở `StudySessionPage.tsx`; chưa chạy E2E xoay màn hình thực tế sau chữ `你`. |
| T22 | **Partial** | Logic Back → Summary (`hasUnfinishedCard`) → `Viết tiếp` / `Hoàn tất` đã nối; chưa chạy E2E kịch bản 2 thẻ đầy đủ. |
| T23 | **Pass** | Unit (`pr3SessionMachine.test.ts`) + E2E `/sets/basic-core`: sau khi học `一`, nút `Học` tự giảm thành `Học (10)` và `一` hiện nhãn `Đã học`. |
| T24 | **Pass** | Đo thực tế trên `390×844` qua cả 5 trạng thái (`trace`, `outline`, `memory`, báo lỗi ngược chiều ngoài bảng, và cặp nút chấm): **`width=374px` (>= 350px), `centerX=195px` (delta `0px`), `centerY=395.25px` (delta `0px` <= 4px)**. Dòng lỗi nằm ngoài bảng (`y=590.25` vs đáy bảng `582.25`). |
| T25 | **Partial** | Đã kiểm `1100×660` (`464×464` trái, công cụ phải, `body 1100×660` không cuộn ngang hay cắt nút). Chưa quét đủ `360×800`, `768×1024`, `1024×768`, `1440×900`. |
| T26 | **Blocked** | Chưa chạy kiểm thử bàn phím/zoom 200% trên trình duyệt. |
| T27 | **Blocked** | Chưa có thiết bị tablet / Samsung S Pen thực tế để kiểm thử tì tay, lực nhấn và kéo ra ngoài bảng. |
| T28 | **Pass** | E2E `/home` → `/sets` → học → `/progress` → F5: không còn mã `M2`, `T14`, `Phase 01` hay lời hứa `"Sẵn sàng ngoại tuyến"` ngoài phòng thử. |
| T29 | **Pass** | E2E `/study/non-existent-id-check` hiển thị `"Không tìm thấy phiên học"` và nút `"Về Trang chủ"` (`final_step_64.png`). |
| T30 | **Pass (unit)** | Unit (`pr3SessionMachine.test.ts`) + guard trong `StudySessionPage`: `selfCheck` luôn chờ người dùng ngay cả khi bật `autoAdvance`; `guided` có `usedReveal=true` không tự chốt. |

## 4. Số đo Console & Network

- Lần kiểm lại cuối cùng sau khi tách `onAcceptedInkCountChange` ra khỏi `setInkStrokes` updater: **0 lỗi console**, **0 lỗi mạng**, **0 request CDN ngoài**.

## 5. Rủi ro còn lại & Cách quay lui

- **Cần làm tiếp (PR4–PR6)**:
  1. Truyền `quizStartStrokeNum` từ `DraftRecord.completedStrokes` vào `HanziWriterAdapter` để khôi phục chính xác nét `1/2` của chữ nhiều nét sau F5 (`T14`).
  2. Quét E2E đầy đủ `360×800`, `768×1024`, `1024×768`, `1440×900`, zoom 200% (`T25`/`T26`), `你好` xoay ngang (`T21`), và thiết bị S Pen thật (`T27`).
  3. Chốt `SRS`, từ điển, bộ cá nhân, backup/restore có `schemaVersion` và PWA offline thực tế (PR4–PR5).
- **An toàn dữ liệu / Quay lui**:
  - Database `quanzi-db` hiện ở version `1` (`sessions`, `drafts`, `attempts`, `itemProgress`), độc lập hoàn toàn với bộ đếm tạm của phòng thử `/session/demo`.
  - Khi nâng schema sau này, tăng version và viết hàm `upgrade()` của Dexie trên bản sao QA; không hạ version hoặc xóa dữ liệu người dùng để quay lui UI.
