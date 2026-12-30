# Prompt giao Codex — MíngQuán PR4–PR6

## Chỉ dẫn thực thi

> Đọc README.md, PR4.md, PR5.md, DATA-OFFLINE.md, PR6.md, VISUAL.md, TESTS.md và tài liệu PR1–PR3 của repo. Đây là kế hoạch thực hiện nối tiếp, không tạo app mới. Ảnh Zishu chỉ dùng so sánh chức năng và UX, hãy triển khai thiết kế riêng của MíngQuán, không sao chép giao diện từng pixel hoặc assets. Giữ Vite, React/TS, Tailwind/SCSS và kiến trúc hiện tại; kiểm tra AGENTS.md, package.json, router/store/engine/test config, version DB và manifests trước sửa.
>
> 1. Tạo baseline từ commit hiện tại, mapping T01–T30 & T31–90 và issue IDs P4/P5/P6 vào file thật. Chạy test PR1–3, typecheck/lint/build hiện có; dùng profile QA riêng. Nếu P0 xuất hiện, sửa trước PR4. Không xóa dữ liệu thật hoặc mock progress để qua test.
> 2. PR4: tạo clock/SRS pure reducer, idempotent transaction, stable identities, migration, queue, Home/Deck/Group/Session/Summary/Progress/Goal/History. Viết test fail trước, fake clock and multi-tab, lỗi 3 lần -> phạt một lần -> relearn. Không tự thay policy nếu mơ hồ; ghi DEC riêng với tác động. Mỗi task P4-01..05 xong chạy tests gate.
> 3. PR5: chỉ sau PR4 xanh. Source audit, licensed manifests và ETL; local indexed search; custom/deck/folder, known import, overrides, backup schema validation/preview/atomic rollback, SW production/offline packs. Thiếu data/giấy phép thật thì ghi BLOCKED, không lấy số/screenshot Zishu làm dataset, không tự chế nghĩa/nét. Không quảng cáo HSK đầy đủ khi chưa kiểm.
> 4. PR6: baseline profiling trước, pointer/render stable, settings thật, feature flag nối nét + corpus holdout, recognition & stroke rules, QA S Pen/Touch. Nếu thiếu real device/corpus, giữ chế độ experimental off và nêu BLOCKED; không gọi emulator là S Pen thật. Không hy sinh SRS hoặc sai nét để đạt perf.
> 5. Merge từng PR riêng, test T01–30 regression và phần mới tương ứng, báo cáo theo template dưới. Không bulk-run destructive import/delete trên profile của chủ dự án. Test backup trên fixture, test offline bản production có SW controller, không chỉ dev.
> 6. Nếu cần thay schema, ghi upgrade + downgrade/recovery strategy (không reset). Tách sources/cache và user DB. Lưu proof log/ảnh và chạy `git diff --check`, package manager hiện có scripts typecheck/lint/test/build/e2e. Nếu script thiếu, ghi chưa có và đề xuất bổ sung; không tuyên bố PASS. 
> 7. Kết thúc ở mỗi gate: output commit/file changes, test status từng ID, known issue, rollback, ảnh trước/sau, measured metrics/real hardware. Xin quyết định chủ dự án khi scope/license/dữ liệu chưa xác định, không tự ý phát hành lên production.

## Bảng mapping bắt buộc lúc bắt đầu

| Requirement | Current route/file & symbol | Gap verified | Task | Test | PR |
|---|---|---|---|---|---|
| L01 | (điền từ repo) | | P4-03 | T31 | 4 |
| SRS transaction | | | P4-02 | T36–43 | 4 |
| C01 | | | P5-01/02 | T49–52 | 5 |
| C02 | | | P5-02 | T53–57 | 5 |
| C03/C04 | | | P5-03 | T58–65 | 5 |
| C05/C06 | | | P5-04/05 | T66–72 | 5 |
| Input/Perf | | | P6-01/02 | T73–80 | 6 |
| Connected/Recognition/Rules | | | P6-03/04 | T81–87 | 6 |
| Release | | | P6-05 | T88–90 | 6 |

## Mẫu báo cáo sau PR

- PR số/title, commit SHA before/after, thời gian, branch.
- Code paths/functions/migrations, data sources/license manifests, assets mới.
- Decisions: ID, đề xuất/đã duyệt, tác động và fallback (goal, cardId rules, timezone, join thresholds, data limits là đề xuất trong docs).
- Command + exit code + log length; tests table: ID / setup / expected / actual / PASS FAIL BLOCKED NOT RUN / evidence path.
- Ảnh UI: evidence path, viewport, theme, dataset/profile ID. Không dùng lại ảnh Zishu làm ảnh “after”.
- DB: counts before/after, transaction conflicts, migration old→new, rollback; backup data removed from test artifacts.
- Perf: sample sizes, device/browser, conditions, p50/p95/max, pass thresholds, delta.
- Offline: origin, app build, SW controller, installed pack versions, network trace, cold reopen, progress persisted.
- Real touch/S Pen/a11y: thiết bị, OS/browser, input, ca cụ thể. 
- Những gì chưa xong: ticket, severity, owner/reason, release blocked? Không claim feature parity.
- Gate result: merge/hold; rollback code/feature flags and backup migration strategy. Không rollback bằng cách xóa user DB.

## PR size and dependency

P4-01..05, P5-01..06, P6-01..05 có thể là commits nhỏ/reviewable. Nếu PR quá lớn, sub-PR trong cùng gate nhưng giữ order. Cache data artifacts có license riêng và policy lưu trữ phù hợp repo; không commit raw huge corpus nếu chưa thống nhất. Kiểm thử một bộ đã validated trước khi scale; tránh việc “implement all UI first” mà domain tính sai. 
