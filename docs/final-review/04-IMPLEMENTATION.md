# 04 · Kế hoạch PR7–PR10 (bổ sung sau PR1–PR6)

Không rewrite. Ký hiệu F theo 01, T theo 06. Mỗi PR phải là một branch độc lập trên repo đích, không tự động đẩy production. Ưu tiên sửa behavior lỗi thật, sau đó tối ưu UI và bổ sung phần có bằng chứng.

## PR7 — Session context, Home, tiến độ và trust (P0/P1)

**Mục tiêu:** sửa lỗi đi sai ngữ cảnh, dừng/hoàn tất, tiếp tục học, bảo toàn tiến độ. Không nhập thêm dữ liệu lớn trong PR này.

1. **Baseline**: checkout repo quanzi đúng branch, ghi SHA, build/typecheck/lint/test hiện tại. Map route, sessionStore, result transaction, selectors Home/Progress, persistence, current tests. Capture T01–T20 trước sửa. Không chạm MyFiin, không xóa dữ liệu user.
2. **F02/F19/F22/F30**: tạo return-context value object trên session, router entry, tab state. Hỗ trợ Home/Deck/Group/Search/Progress/Custom origins. Dùng route state/URL + session persistence an toàn. Sửa study header (Search Results dịch VI), back/finish. Giữ q, filter, scroll, active tab/folder. Không dùng hardcoded home/sets. Invalid history fallback. Xử lý first-load hydration tránh count 0 trước ready.
3. **F01/F28**: tách selectors pending review, current deck next learn, resumable session, recently opened. Home CTA khi no due nhưng remaining new >0; due chip/status riêng. Chọn học mới từ đúng nhóm, Learn không gồm learned; tránh search session rỗng chiếm resume. Endless learned-only.
4. **F12/F14/F15/F16**: máy trạng thái rõ. Paused vs completed. Empty draft exit back trực tiếp. Pending resumable state chỉ khi meaningful. Single-card terminal không có resume. Transaction commit idempotent, no blank/self-check, no stage jump, no stale timer. Rerun direction & order fixture. Tách error counts, accuracy, time, SRS rule.
5. **F17**: summary giản lược, giữ 1 lỗi nét và 100% verdict (label rõ); no grade no percentage. History persist one event. Progress today, streak, goal-consistency không đổi khi chỉ đổi locale.

**Acceptance**
- T01–T20, T33–T37 PASS trên disposable profile; nếu chưa sửa engine thì existing regression T08–15 vẫn phải xanh. 
- Repro F01/F02/F19/F22 hết; Cơ bản còn 12 thẻ, Home vẫn học tiếp; click 你好 from search và back giữ query; từ Progress gear back Progress; custom tab được giữ; single item complete không “Viết tiếp”. 
- UI không lộ glyph trong Memory, không tick “Đúng” khi trắng. Save → F5 → History cùng một event. Test tất cả đường back, forward, refresh. 
- Deliver screenshot after home, search returning, pause vs terminal; test results & branch diff.

## PR8 — Catalog, deck/group, custom và dictionary (P1/P2)

**Phụ thuộc PR7.** Mục tiêu bổ sung phạm vi học thật và giảm thao tác. Không bắt chước kho của ứng dụng khác bằng cách scrape.
1. **F07**: audit nguồn HSK đang có trước mọi sửa: version, level membership, cumulative/incremental, card identity, count, license. Build manifest kiểm chứng từng entry. Nếu nguồn hợp lệ, giữ output hiện có; nếu 2025 syllabus được yêu cầu nhưng chưa có, thêm bản với tên rõ và nguồn hợp lệ, không overwrite tiến độ. 
2. **F06**: thêm catalog bộ handwriting theo cấp, topic sets độc lập (nguồn hợp lệ, dữ liệu thật, có nét): số, thời gian, trường học, đồ ăn, người, giao tiếp. HSK7–9/2.0 đã có UI; test 2.0 chuyển thật. Inventory selected pinned, filter alias, no match state. Pinned default hợp lý, preserve existing picks. Không thêm hằng số số thẻ.
3. **F08/F10/F11**: fluid grid cho Sets/Group. loading/loaded/error cho corpus, progress từ selectors; no stale counts. Preview giữ 3 action; chọn next group có new. Verify paging/virtualization bộ lớn; group size setting stable; after last group no dead link. 
4. **F02/F03/F10**: dictionary direct click opens new Trace/learned Memory; optional details secondary; query normalization, onlyLearned, sort/rank/loading/error; header count kết quả. Cải thiện index lazy/offline, debounce, no stale response. Edit meaning ở cue, persist override.
5. **F18–20/F24**: unify parser (text/CSV/TSV, script Unicode, duplicate, missing/invalid), separate known/custom policy. Folder CRUD, set CRUD, edit add/delete/rename/cover/move, confirm delete retains progress. Do not add complex drag-drop or tags. Template test from QA 2912.
6. Enable HSK/content after data and coverage test; if data can't be shipped mark unsupported in catalog/help, not an empty demo. Licensed assets only.

**Acceptance**
- T21–T32, T38–T42 PASS. Search ni hao exact first, only learned works; unknown no result actionable. Corpus 11k+ does not show 22 as final. Counts derive manifest.
- Library at 1363px uses available space; mobile no horizontal overflow. Pin/unpin persisted; group Learn counts matched; 0 learned/no new/no playable states all sensible. Deck with 4 items includes one missing, queue excludes missing, Learn 2 for fixture, no session 1/0.
- Custom create text sample, folder, rename, move, delete selected item (disposable), F5 preserve data and progress. Confirm cancel safe.
- Deliver before/after catalog, search, group, CRUD screenshot and data report.

## PR9 — Onboarding, Settings, localized & lean UX (P1/P2)

**Phụ thuộc PR7,8.** Không mở rộng scope ngoài 02–03.
1. **F05**: first run chọn UI locale/script, tutorial 一, skip/resume/redo via Help, no tracking. Reuse board, no SRS side effect, migration old profile bypass onboarding.
2. **F04**: enumerate UI strings incl dialogs, toasts, errors, placeholders, labels, ARIA, units, date. Central i18n. VI full, English/中文 fully localized before enable; distinguish content language fallback. Test switch and reload. 
3. **F13/F21/F27**: contextual actions: Trace already know, Memory don't know, hint/reveal, no duplicate action or answer leaks. Stroke settings and global use same store. Meaning Recall toggle + reveal/grade; if connected-stroke engine and verified prior corpus exists expose clean option(s); otherwise document deferral, don't add inert switch. Stroke animation one meaningful setting only if supported. 
4. **F17/F32**: goal direct dialog from Home, by-date/day, timezone04:00, progress/streak, no goal display. Verify input boundaries. Help, profile, source/license, accessibility. Keep Pen Only/Hán Việt as project differentiators; recognition/bút thuận integrated.
5. **F08/F31**: finalize distinct design tokens, responsive breakpoints, touch targets, focus, 100dvh + safe areas; stable board dimensions, tablet/phone S Pen checks.
6. Scope gate: remove only redundant entry points; keep stable routes as redirect if external links. No extra top-level tab, no new telemetry/sync/auth, no design clone.

**Acceptance**
- T43–T51 + T08–15 PASS or explicitly list blocked real-device cases. English Settings no Vietnamese UI label except literal content/available locale name; Chinese likewise. First-run ≤ 2 selection decisions + tutorial skip. Mode/locale persistence. 
- 390×844 board ≥350px when feasible; no overlap, no browser zoom tricks, no unintended scrolling within drawing, board remains stable. Desktop/tablet screenshots.
- Home like workflow, not visual clone: main purpose recognizable, no technical flags. Tests include no duplicate controls and keyboard navigation.

## PR10 — Data integrity / offline PWA / performance / Vercel release (P0/P1)

**Phụ thuộc tất cả.** Release gate, không triển khai thêm tính năng.
1. Audit source coverage, licenses, manifest hash, supported script/known count, missing glyph; verify storage migrations, backup export/import/rollback on old versions (F07/F24–26). Explicit edition and counts in About.
2. SRS test fake clock 04:00, levels 0–6, 1/3/7/14/30/60, wrong penalty, assisted, repeat conflicting attempts, refresh, review queue limit, no practice SRS advancement.
3. PWA: app shell cache version, lazy corpus shards and glyph packages, offline signal by package, update safe when active session, quota/failure recovery. Cold reopen offline and write/store/reload; no claim “100% offline” until test.
4. Measure performance loaded dictionary, large list, stroke FPS/latency, listeners, bundle sizes. Record actual device/browser. Targets T52–T59. Do not introduce huge main-thread synchronous JSON.
5. Vercel preview build same repo; verify route refresh on preview root & dynamic route, broken id, direct, PWA, data MIME, SW fallback; no production deploy until owner QA and approval. Compare approved SHA against actual Vercel alias; inspect build logs and verify UI, rollback plan and data compatibility.

**Acceptance:** T52–T64; P0/P1 no unresolved (or explicitly blocked/user-approved scope with safe mitigation); snapshot data and replay restore; no new regression. Update release checklist. Only if authorized, deploy approved commit and smoke check production. Don't use READY as only criterion.

## Branch/commit & handoff format

Each PR include:
- Baseline SHA → branch SHA, screenshots referenced evidence ID not unrelated source.
- Changed src files & why (map F → file/function), migrations and feature flags if any.
- Test commands from actual package scripts; results per T with status/pass/fail/blocked, actual count, environment & timestamp.
- Before/after screenshot for affected screens, route reproduction steps and actual outcome.
- Known remaining limitations; no claim all equivalent. Revert individually; no destructive data migration. 
- Stop when accepted; avoid scope creep. PR7/8 may be small stacked commits if easier review.
