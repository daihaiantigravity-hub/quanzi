# Master Prompt cho Codex — Triển khai MíngQuán bản cuối (Zishu-Parity + Safety Core)

Hãy dán toàn bộ nội dung trong khung bên dưới vào Codex khi làm việc tại repo **`d:\DEV\quanzi`**.

---

```markdown
Bạn đang làm việc tại repo `d:\DEV\quanzi` (Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + SCSS Modules với CSS Variables + Zustand + Dexie `quanzi-db` + i18next + Hanzi Writer + Vitest + oxlint).

## Nguồn chuẩn duy nhất
Đọc toàn bộ thư mục `docs/final/` theo thứ tự trước khi sửa bất kỳ dòng code nào:
1. `docs/final/README.md`
2. `docs/final/AUDIT_DIFF.md`
3. `docs/final/CUT_LIST.md`
4. `docs/final/SCREENS.md`
5. `docs/final/DIALOGS_MENUS.md`
6. `docs/final/FLOWS.md`
7. `docs/final/SETTINGS.md`
8. `docs/final/DATA_AND_SRS.md`
9. `docs/final/ACCEPTANCE.md`

Không dùng quyết định cũ trong `docs/phase-00/`, `docs/pr1-3/`, hay `docs/pr4-6/` để ghi đè `docs/final/`. Ảnh gốc tại `docs/phase-00/images/` chỉ dùng để đối chiếu bố cục trực quan.

## Ràng buộc bất di bất dịch
- **Giữ nguyên 100% lõi an toàn PR1–PR6**:
  - `src/core/session/writingContract.ts` (chặn chấm bảng trắng `selfCheck`, đồng bộ `showOutlineLayer`, zero answer leak ở `Memory`).
  - `src/database/db.ts` (`quanzi-db` v2) & `studyRepository.ts` (idempotent commit, checkpoint `revision`, conflict 2 tab, không xóa dữ liệu người dùng).
  - `src/core/srs/*` (SRS `1/3/7/14/30/60`, đổi ngày `04:00`, phạt 1 lần + `needsRelearn`, `declare_known` trung thực).
  - `src/core/backup/backupService.ts` (Zod, chống `__proto__`, rollback atomic, không đụng `packRegistry`).
  - `public/sw.js` (không fallback HTML cho JSON, không tự `skipWaiting`).
- **Trung thực dữ liệu & bản quyền**: không sao chép tên/logo/CSS/HSK của Zishu; chỉ hiển thị gói thật `starter-core` (20 chữ, 13 thẻ, 22 mục từ điển); **không tạo 6 bộ HSK giả**.
- **Xóa sạch ngôn từ kỹ thuật khỏi UI người học**: không được để lọt `M2`, `PR6`, `SHA-256`, `connectedStrokesV1`, `schemaVersion`, `TP/FP`, `leniency`, `Service Worker`, `IndexedDB`, `public/data/characters/`, `THIRD_PARTY_NOTICES.md`.
- **Không dùng `@apply` trong SCSS, không `git init`, không deploy, không đụng tới thư mục khác ngoài `d:\DEV\quanzi`.**
- Nếu dùng `meaningRecall` toggle trong `/settings`, chỉ hiện khi đã nối xong bước UI thật trong phiên học; nếu chưa, ẩn hẳn.

## Kế hoạch thực thi theo 4 đợt (làm tuần tự, kiểm tra xong mỗi đợt)

### Phase A — Nền tảng lớp phủ, dọn rác & thống nhất Preferences
1. Xây dựng primitive dùng chung trong `src/components/ui/`:
   - `Modal.tsx` (khóa cuộn nền, focus trap, **`Escape` đóng đúng lớp trên cùng**, trả focus về nút mở).
   - `BottomSheet.tsx` & `Popover.tsx` (cùng quy tắc `Escape` + focus).
   - Sửa ngay lỗi P0: modal `Tạo thư mục mới` (`D09`) đóng được bằng `Escape`.
2. Hợp nhất toàn bộ tùy chọn (bao gồm `onboardingCompleted`, `themeMode`, `bgPreset`, `accentPreset`, `invertColors`, `groupSize`, `strokeWidth`, `showGrid`, `autoPronounce`, `hapticsEnabled`, `visibleBuiltinSetIds`, `recentSetIds`, `profile.displayName`, `profile.avatarDataUrl`) vào **`quanzi-db.preferences`** (single source of truth, tự hydrate vào store khi mở app).
3. Thực thi `docs/final/CUT_LIST.md`:
   - Dọn `/home`: bỏ lưới `Nhận diện`/`Bút thuận`, bỏ hàng 4 link phụ, bỏ dòng lưu trình duyệt.
   - Dọn `/sets`: bỏ disclaimer HSK & link `Quản lý gói dữ liệu`; ẩn `/offline` khỏi điều hướng chính (gói `starter-core` chạy ngầm).
   - Xóa sạch toàn bộ chuỗi kỹ thuật theo bảng D trong `AUDIT_DIFF.md`.
   - Gỡ `/session/demo`, `/recognition`, `/rules` khỏi điều hướng người học.

### Phase B — Khung điều hướng Zishu, Home, Sets 3 cấp & Editor 2 tab
1. `ProfileDrawer.tsx` (`D01`) mở từ Avatar góc trái + nút lửa `🔥` mở `StreakDialog.tsx` (`D02`) trên header `AppShell`.
2. Hoàn thiện `/onboarding` → `/tutorial` (`一` 3 vòng) → `/sets` (F01).
3. Hoàn thiện `/home`: CTA động (+ `Tôi đã biết một số chữ` khi mới), `GoalRingCard.tsx`, thẻ đen `Luyện tự do`, thẻ `Tra cứu chữ`, `Bộ gần đây` (chỉ khi có lịch sử).
4. Hoàn thiện `/sets`:
   - Tab `Dựng sẵn`: lưới 2/4 cột + FAB kính lúp chọn bộ hiển thị (`F04`).
   - `SetPreviewModal.tsx` (`D05`) + popover `⋮` (`D06`).
   - `/sets/:id/groups`: nút `▲ Ẩn nhóm` / `▼ Hiện nhóm` (bỏ dropdown `Cỡ nhóm`).
   - `/sets/:id/groups/:group`: lưới 3 cột sạch (thẻ đã học đảo màu) + cặp nút `Chế độ học` / `Luyện tất cả` + `→ Tiếp theo: Nhóm X+1`.
   - `CharacterPreviewModal.tsx` (`D07`) có nút loa TTS + `✓ Đã học` + `Đóng` / `Học` / `Luyện`.
   - Tab `Cá nhân`: empty state + FAB `+` → `BottomSheet` (`D08`) + `D09` (`Tạo thư mục`) + `D10` (`Tạo bộ`) + nút `⋮` tách riêng trên bìa mở `BottomSheet` (`D11`).
   - `CustomSetEditorPage.tsx` (`/sets/:id/edit`): đổi tên tại chỗ, chọn chữ bìa, 2 tab `+ Thêm` / `⊖ Xóa`.

### Phase C — Các màn phụ từ Drawer, Search, In-session, Progress & Settings
1. Tạo 3 màn mới từ Drawer: `ProfilePage.tsx` (`/profile`), `HistoryPage.tsx` (`/history`), `HelpPage.tsx` (`/help`).
2. Dọn `/known` (màn sạch + nút `Nhập ▾` → `D17`/`D18` & CSV/TSV) và `/backup` (bỏ từ `schemaVersion`, giữ Zod/atomic/`QUANZI`).
3. Hoàn thiện `/search`: empty state 3 nhóm ví dụ (`DIC-087`), bỏ nút `Luyện`/`Ghi chú` trên từng dòng, chạm hàng mở `D07`, quay lại giữ query/filter/scroll.
4. Tạo `src/core/audio/tts.ts` (Web Speech API `zh-CN`/`zh-TW` fallback im lặng, an toàn ở `Memory`) + `EditDefinitionDialog.tsx` (`D13`) khi chạm nghĩa trong bài viết.
5. Hoàn thiện `/progress`: `GoalGauge.tsx`, thanh 3 chỉ số, 2 thẻ `Hôm nay` (`Học x/y` & `Ôn tập`), empty state `Thường sai nhất`, nâng cấp `GoalDialog` giữ nháp riêng 2 tab + `DatePickerDialog` (`D04`, `Escape` chỉ đóng D04).
6. Nâng cấp `/settings`: 1 danh sách cuộn 5 nhóm (`Giao diện` Duotone, `Luyện tập`, `Kiểu nét`, `Chung`, `Thông tin` có `Nguồn dữ liệu` & `Giấy phép`), ẩn `connectedStrokesV1`.

### Phase D — Kiểm thử, Build Production & Báo cáo trung thực
1. Chạy: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
2. Bổ sung test tự động cho: `Escape` stack (`D09`, `D03`/`D04`), clean-copy check (`Z32`), `SetPreview`/`CharacterPreview`, `CustomSetEditor` 2 tab, `Search` empty/filter, `EditDefinitionDialog` không mất nét, `preferences` persistence.
3. Chạy `vite preview --port 4173` kiểm tra trực tiếp `Z01–Z35` và `S01–S14` trên `390×844` và `1100×660`, gồm cả test offline cold-reopen và đảm bảo JSON lỗi không trả `index.html`.
4. Ghi kết quả trung thực từng mã (`Pass` / `Fail` / `Blocked` — riêng `S15` S Pen vật lý ghi `Blocked` nếu không có phần cứng) vào `docs/final/RESULTS.md`.
```
