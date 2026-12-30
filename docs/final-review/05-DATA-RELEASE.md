# 05 · Dữ liệu, SRS, PWA và phát hành

## Dữ liệu thực tế và kiểm định

Production observed after async load: HSK 3.0 card counts 506/750/953/972/1059/1123/5606; dictionary corpus UI 11.475. Zishu observed HSK1 300 (preview mô tả 2025 syllabus), HSK2 197, HSK3 491, HSK4 990, HSK5 1579, HSK6 1777, HSK7–9 5562. **Đây là số UI, không phải xác minh nguồn.** Không cố làm số khớp bằng học vẹt hay sao chép curated list. Kiểm tra HSK 3.0 edition/date, distinct term (single/multi-char), band vs incremental, dedupe, synonyms, script. 
- Dữ liệu tĩnh versioned manifest: deckId, name, syllabusVersion, sourceURL, publisher/edition/date, license, attribution, cardCount, playableCount by script, dataset checksum, source transform report. Dùng danh sách từ hợp lệ sở hữu/cho phép tái phân phối. HSK 2.0 và 3.x tách namespace. 
- CC-CEDICT (nguồn chính thức: https://cc-cedict.org/), Hanzi Writer (https://hanziwriter.org/), Make Me a Hanzi (https://github.com/skishore/makemeahanzi): repo cần audit giấy phép từng data file/edition và nghĩa Việt, không mặc nhiên coi mọi phần cùng license. Không lấy source, assets, curated vocabulary từ Zishu. Chỉ dùng nguồn có quyền phù hợp, lưu provenance. Không chấp nhận placeholder nghĩa bịa. Với thiếu VI hiển thị nghĩa EN có ghi nguồn/fallback. 
- Một card = từ/chữ (你好 là 1), có canonical id stable, simplified/traditional, pinyin variants, meaning(s), glyph refs. Một glyph = một Hanzi codepoint/grapheme theo data + script form, strokes/medians file riêng. Progress identity cần audit code hiện có; không tự migrate key từ glyph sang card mà làm mất học cũ. Chốt: lịch SRS theo cardId canonical + script variant khi hai glyph khác nét; glyph skill stats riêng nếu cần, same form không duplicate. Migration old key mapping deterministic, preserve custom IDs and original unknown entries. Cross deck learned flag dùng canonical card identity.
- Static datasets không nhúng vector vào mỗi vocab. Lazy load manifest/index, shard by initial/rank, glyph fetch on demand or batch for package. Validate path and version, no HTML fallback served for missing .json. Check shape strokes/medians length, finite coords, range, script, failed parse, zero-stroke, duplicate ids. Thống kê top missing, mark as unavailable, không silently complete. 
- Known import: distinguish known with supported glyph(s), already learned, unsupported glyph, invalid. Existing learned retains best SRS state; import mới explicit level1 next review next day. Missing nét có thể giữ như known text riêng (nếu UI giải thích) nhưng không đánh dấu review-playable, không tiêu thụ queue; lựa chọn đơn giản mặc định exclude khỏi scheduled, báo “chưa thể luyện”. Với custom, giữ thiếu nét dưới label, skip queue, không mất dữ liệu. Convert simplified/traditional theo verified mapping (one-to-many ambiguous choose user or retain; no blind replacement).
- Số “thẻ đã học” = unique learned card IDs theo policy; “lượt luyện” = commits; “lỗi nét” = rejected attempts, separate by stage; “thời gian” active session time, exclude long idle/background nếu implementation hỗ trợ; “tỷ lệ đúng” = verdict correct/total graded, không phải stroke accuracy. Không so sánh metric khác nhau bằng một %.

## SRS contract (đề xuất đã có ở plan gốc; không khẳng định Zishu engine)

`intervals=[0,1,3,7,14,30,60]`. Mốc học chuyển ngày 04:00 địa phương; lưu Unix milliseconds, compute calendar days theo timezone local, không cộng 24h cứng khi DST. Review due when nextReview <= now (day boundary). 
| Memory grade | Transition |
|---|---|
| 0 lỗi, không gợi ý/reveal | tăng 1, cap 6, streak đúng +1 |
| 1–2 lỗi | giữ, tối thiểu 1; streak đúng 0 |
| >=3 lỗi / forget / reveal toàn đáp án | giảm tối đa 2, >=0, quay Trace (bounded retries, chưa đạt không tính mastered) |
| hint một nét | đánh dấu assisted, không tăng level như perfect; có thể giữ tối thiểu 1 nếu hoàn thành test theo policy |
| skip / exit incomplete | no promotion; preserve draft or requeue |
| practice/endless | update practice stats, không đổi nextReview/level mặc định |
| Known explicit new | level1, next boundary +1 ngày, không tăng existing |
| level6 | vẫn review 60 ngày, không vĩnh viễn ngừng |

- Chỉ một transition trên successful Learn final Memory hoặc scheduled Review per attemptId; nếu nhiều lần cùng ngày không farm level. Soft penalty một lần trên forget, sau vài vòng relearn không phạt tiếp. Relearn thành công trong phiên không nâng ngay level đã giảm nếu chưa đến lần review đủ điều kiện (chốt decision test). 
- Guided stroke check separates error within stage and consecutive error same stroke. Reject wrong direction/order no advance; 3 consecutive errors hint local, reset correct. Meaning Recall riêng verdict nghĩa; không gán sai nghĩa thành nét sai. 
- Cap queue 10–15 (existing group setting tùy mode), prioritize lower SRS then oldest due, stable tie id. No 1/0. As-of snapshot current queue while settings change, next session rebuild.
- Goal calendar: dayKey at 04:00; don't recompute old goal days when settings change. Today's unique learned (only earned/explicit known if product defined) and review completions dedup. Streak days with goal met consecutive; distinguish no goal. History accurate.
- Data model concept: schemaVersion, settings, progress map, event log, draft session(s), goal, pinned/selected sets, custom stores, custom definitions. Keep actual Dexie/IndexedDB/current repo schema; if current storage uses LocalStorage, avoid rewrite unless evidence. Version migration snapshot and transaction. 
- Commit order: validate stage/itemAttemptId → in one transaction insert unique result + progress + stats + draft next state → UI updates from persisted read. No async stale callback. Crash retry same attempt ID idempotent. If multi-tab conflict use optimistic revision or transactional lock; do not reassign event id on retry.
- Backup export schemaVersion/generatedAt/appVersion + data but no immutable stroke payload; file/text identical. Exclude secrets/analytics; no backend. Import parse size/depth/schema/valid enum/number/timestamp IDs/references/unrecognized versions; dry run count + conflict/replace/merge decision, transaction all-or-nothing. If schema newer reject clearly; old migrate from known mapping. Protect existing user data via export & preview. Reset explicit confirm and only disposable profile QA; no destructive actions on production learner state in release smoke.

## Offline & performance

- PWA manifest name MíngQuán, own icon, start_url, scope, standalone, fallback; valid HTTPS. Service worker app shell versioned, avoid reload while writing, no SW caching of sensitive/non-static requests. Static package install per manifest version; partial download not ready. Cache storage quota & storage eviction handled gracefully. Re-download when missing; update data with atomic manifest pointer; old data still usable during update. 
- Offline status per shell / dictionary / deck package / glyph script. “Sẵn sàng ngoại tuyến” iff required package indexed+verified; training data for unseen characters might need download, show offline unavailable specific glyph, allow retry when connected. Not all global dictionary needs to precache on first visit. Explain install and cache behavior; browser may evict.
- Performance benchmarks (targets, not measurements): loaded search p95 <200ms for fixture 100 queries, first meaningful shell ≤2s on stated network/device (record real if not met), pointer-t0-to-ink p95 <50ms on stated device; no growth listener/canvas over 100 card transitions, large 5k deck scroll smooth. Debounce query, stale cancellation, virtualize groups/card list if needed, fetch current/next glyph, prevent main app rerender each pointermove. Record compressed transfer/cache size and JS bundle before/after actual.
- Physical S Pen testing on user's Android tablet with pointerTypes; no simulated 'PASS' for palm rejection. Touch event cancellation, pressure optional, mouse, stylus, orientation change including while dragging, self-check empty. Document fallback.

## Vercel verification and release checklist

Checked READY production deploy on commit f89a70c; app opens and actual routes observed (see README). No repo code in current workspace. Codex:
1. Verify working dir and remote repo name; git status, branch & HEAD, root vercel.json matches SPA. Don't touch MyFiin. Existing build command/output Vite dist per actual project. Preserve rewrite routing; verify asset files/static routes not rewritten into index.html, proper HTTP MIME and cache headers. 
2. Clean dependency install (lockfile), run existing package scripts typecheck/lint/test/e2e/build, list actual commands and logs; do not claim tests not run. Locally serve build `npm run preview` if script exists.
3. Create preview deploy (only after approval or repo owner does merge/push; don't modify production while QA). Vercel project/team/commit must match context. Test preview root /home, /sets, /sets/hsk3-1, session direct and refresh valid local session, /dictionary?q=ni+hao, /progress, /settings, /known, /backup, /history, /help, custom edit/profile. Unknown id route no crash, invalid session safe fallback. Use fresh profile and migrated backup fixture. 
4. Test offline HTTPS: open/install after data ready, network off, close/reopen, trace and lookup known cached, save progress, reconnect; unavailable glyph handling. Test asset update from previous build with active session. 
5. Data license and QA evidence signed off; no P0/P1 uncontrolled; test PR1–6 plus this matrix. Owner approves merge/main deploy. 
6. Verify deployment READY and production alias points to intended full commit, not only alias success. Production smoke test non-destructive fresh browser test data. Capture build log/commit, route screenshots, report. Rollback to known good previous deployment if release regression per owner approval, ensure migration forward/back compatible; never roll back user data blindly.
7. Domain local storage boundary: localhost:4173, localhost:5173, preview domains, quanzi-alpha.vercel.app are separate origins; browser progress not shared. Export on old origin & import on new origin intentionally. Don't add synchronization/account to solve this.
