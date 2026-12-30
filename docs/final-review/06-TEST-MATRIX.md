# 06 · Test matrix và release gates

Date 29/12/2026; baseline f89a70c. Cột trạng thái: **PASS-QA** (quan sát UI production đúng riêng fixture); **FAIL-QA** (đã tái hiện), **LOCAL** (chưa kiểm lại production), **OPEN** (Codex phải thực thi). Các dòng có nhiều assertion và chỉ một được thử ghi **PARTIAL**, không được đánh PASS toàn bộ. Không biến tiêu chí nghiệm thu tương lai thành kết quả hiện tại.

## Fixture và quy trình

- Clean profile tại từng origin, screenshot time/viewport, clock ngày test giả (đừng đổi system clock của người dùng), dữ liệu giả bộ QA 2912. Thao tác sửa/xóa/import restore chỉ profile disposable; không tác động tiến độ thật.
- Fixture glyph: 一 thuận/ngược/short/tap; 十 ngang rồi dọc; 人, 大, 口, 木, 永, 你, 好, 国, 國, 学, 學, 女, 心, 你好, 世界, 龘 (thiếu nét theo quan sát QA). Với 龘 nếu dataset mới có, chọn glyph thiếu từ manifest; không cố định “thiếu” khi data được thêm. 
- Pinyin `ni hao`, `nǐ hǎo`, `ni3 hao3`, `你好`, `xin chào`, `hello`; no-match random string. Use actual dictionary ranking; exact card identity.
- Test setup fixture từ public UI hoặc seed API **trong test**, không sửa storage user. Browser Playwright tests lấy rect board ngay trước draw, normalize coordinates; không hardcode desktop points. Với stroke check real raw path sequence use own fixtures from licensed median data; adversarial direction/length/ordering.
- Trước code: chạy lại fail cases, log đỏ. Sau code: run unit + integration + e2e bằng scripts repo. Các test SRS fake clock và persistence transaction thêm nếu chưa có.

| ID | Liên kết | Hành động / điều kiện | Kết quả phải có | Baseline |
|---|---|---|---|---|
| T01 | F01 | Fresh Home, start Cơ bản | CTA hợp lệ, 13 thẻ/matched group, board ready | PASS-QA |
| T02 | F01 | Học 一 3 vòng, chốt, dừng tại 十 | Home vẫn “Học tiếp” vì 12 chưa học; no due khác new | FAIL-QA |
| T03 | F02 | Home→Search ni hao→row | trực tiếp session mới Trace “Kết quả tra cứu”, không bắt dialog Học | FAIL-QA |
| T04 | F02 | Back chưa vẽ từ 你好 | /dictionary?q=ni+hao, filter/scroll/focus còn | FAIL-QA |
| T05 | F02 | Chốt 1 search item, finish, F5 | giữ origin query; không thay active deck; count persist | OPEN |
| T06 | F19 | Custom create→detail→edit→Back×2 | tab custom và folder còn; count không flash 0 | FAIL-QA |
| T07 | F22 | Progress→settings→Back | Progress, không Home; cũng test writing settings | FAIL-QA |
| T08 | F12 | 一 kéo ngược rồi đúng | reject 0/1; đúng advance Trace→Outline | PASS-QA |
| T09 | F12 | 一 Outline đúng→Memory | blank board, hidden answer in all channels; đúng reveal only after pass | PARTIAL (visual PASS) |
| T10 | F12 | 十 dọc trước rồi ngang/dọc | wrong order reject; proper 2/2 | LOCAL |
| T11 | F12/F29 | sai cùng nét 3 lần; rồi 1 nét đúng | hint only expected stroke, counter reset | OPEN |
| T12 | F14 | self-check trắng, vẽ rồi clear, pointercancel | verify/grade disabled; no commit/data side effects | OPEN (M2 old bug) |
| T13 | F12/F14 | jump locked stage / direct URL / change mode | no bypass; allowed backward correct | PARTIAL (dot disabled) |
| T14 | F14 | 你好 both children x3 rounds | one card result; no grade before stage/child complete | PARTIAL (entry 1/2 seen) |
| T15 | F14 | grade doubleclick, reload mid commit, stale timer | exactly one event/SRS mutation | OPEN |
| T16 | F15 | stop after first card of 13 | summary 1 completed, 1 verdict, 1 stroke error; resume offered only draft | PASS-QA |
| T17 | F15 | finish one-item queue | terminal summary, no “Viết tiếp”, finish returns origin | LOCAL (bug) |
| T18 | F16 | /history reload after 一 | retains one event, one error | PASS-QA |
| T19 | F16 | reload mid Trace/Outline/Memory, partial accepted | restore stage/ink counts/errors; transient pointer discarded; valid origin | OPEN |
| T20 | F28 | Endless with 0/1/2 learned | no empty queue; learned-only; no SRS change by practice | OPEN |
| T21 | F07/F11 | library after ready default HSK 3.x | UI all ready manifest counts, preview group 1 | PARTIAL (counts UI seen) |
| T22 | F06–07 | Toggle HSK2.0 and back, inspect actual dataset/source | separate IDs, correct source/date/count, no accidental reset | OPEN |
| T23 | F06 | Catalog “bút” and unmatched term | actual handwriting/topic matches where shipped, or clear empty state | FAIL-QA |
| T24 | F06 | pin/unpin extra deck → close → reload | preference retained, progress not removed; close focus | OPEN |
| T25 | F10 | throttle initial catalog/dictionary, fail fetch | skeleton/loading/error/retry, no fake 22 count | FAIL-QA |
| T26 | F11 | HSK1 preview→View All→group1 | count group remainder, card pinyin/meaning, actions | PASS-QA (single group) |
| T27 | F11 | 10 items, 1 learned, group size changes | Learn 9; Practice 10; last group safe; active draft stable | OPEN |
| T28 | F08 | 51 groups / 5k+ set desktop & mobile | adaptive grid/pagination, no overflow, usable scroll | OPEN |
| T29 | F10 | search ni hao after loaded | exact result 你好 first; header result count truthful | FAIL-QA (count corpus) |
| T30 | F10 | variants ni3 hao3 / nǐ hǎo / Chinese / EN / VI, only learned | normalized search, actual matches, no stale response after rapid query | OPEN |
| T31 | F03/F29 | Edit meaning save, cancel, blank/reset, reload | override persists by card; source unchanged; no Memory leak | OPEN |
| T32 | F18 | Create QA input 你好, 一, 一, 世界, 龘, abc | preview 3 playable,1 missing,1 duplicate,1 invalid; create 4 if agreed | PARTIAL (invalid omitted from preview; create 4 PASS) |
| T33 | F17 | 1 reject Trace, correct Memory | stats 1 verdict correct, 1 error, SRS from Memory; no 3 learned/day | PARTIAL (UI counts correct) |
| T34 | F25 | invalid JSON {bad, cancel | error before writing; prior data preserved | PARTIAL (error seen) |
| T35 | F16/F25 | valid export import separate fresh profile | same progress/history/goal/decks/overrides/settings, no duplicate | OPEN |
| T36 | F16 | concurrent tabs, migration, transaction failure | one commit/atomic rollback, no data corruption | OPEN |
| T37 | F14–16 | no verdict, finish; resume vs complete vs stale draft | no % when 0; no ghost resume | OPEN |
| T38 | F20 | custom edit add duplicate, remove selected, rename | count updates, remove card doesn't remove progress | OPEN (editor visible) |
| T39 | F20 | create folder, move set, nested folder, cancel | proper context, no cycle, persisted | OPEN |
| T40 | F18/F20 | missing glyph click; learn/practice all with missing | explanation, only playable included, no empty board | PARTIAL (known create count) |
| T41 | F24 | Known text 一, 十, 十, 龘, abc | classify existing/new/missing/duplicate/invalid; no downgrade | FAIL-QA (preview wrong/ambiguous) |
| T42 | F23–24 | Known CSV/TSV, quotes/UTF8, cancel/import repeat | parse, preview, schedule once new; no duplicate or invalid | OPEN |
| T43 | F05 | first visit fresh, choose language/script, tutorial or skip | onboarding 1x, tutorial isolated, go sets/home | GAP (direct Home observed) |
| T44 | F05 | migrated user + tutorial from Help | no forced onboarding; no progress reset | OPEN |
| T45 | F04 | English Settings/menu/labels, reload / switch VI and ZH | fully localized UI+ARIA except content; restore locale | FAIL-QA |
| T46 | F21 | Settings theme/nền/ink/grid/width/leniency/pen | updates board; persist; no duplicate stores | PARTIAL (controls visible) |
| T47 | F21 | Meaning Recall on/off in Recall/Review | meaning hidden before test, revealed and grade distinct from stroke | GAP (not seen) |
| T48 | F21 | Connected stroke/animation supported mode corpus | capability works tested; otherwise not exposed or documented deferral | OPEN |
| T49 | F17/F32 | target per-day/by-date, today/past/zero/large count | validate date/pace, no NaN; progress after goal; locale date clear | PARTIAL (dialog opened) |
| T50 | F13/F31 | keyboard Tab/ESC, focus, dialogs, hidden target ARIA | logical tab order; modal trap/return; no answer leak | OPEN |
| T51 | F31 | mobile/tablet incl 390×844, 800×1280, 1280×800; zoom; rotate | no clip, board stable center ≤4px only same viewport, min safe target | OPEN (desktop tested only production) |
| T52 | F07 | audit manifest+licenses+stroke validity | source edition, unique counts playable by script, missing report, valid paths | OPEN |
| T53 | F12/F31 | S Pen real, palm, touch + mouse, rotate mid-stroke, cancel | pen only correctly gates; no false commit, responsive | OPEN |
| T54 | F14/F16 | fake now at 03:59→04:01, all levels 0–6 | review intervals 1/3/7/14/30/60 calendar, dedupe day | OPEN |
| T55 | F14/F16 | mistakes 0/1/2/3, hint/show all, skip, relearn | proper level, no penalty twice, no unjustified promotion | OPEN |
| T56 | F26 | controlled offline after packages, close/reopen, write, search, persist | works without network for cached packages; honest missing | OPEN |
| T57 | F26 | cache download interrupted, quota, data version update during writing | old cache stays, ready only when verified, safe update | OPEN |
| T58 | F10/F31 | p95 search loaded 100 queries, ink sample 100 strokes | p95 search <200ms and ink latency <50ms target on stated device; report actual | OPEN |
| T59 | F31 | 100 card transitions, 5k set list, bundle report | no listener growth/leak or blocking freeze; actual metrics | OPEN |
| T60 | F30 | navigate via UI observed routes | root/home/sets/group/study/search/custom/edit/progress/settings/known/backup/history/help render | PASS-QA for those only |
| T61 | F30 | direct reload all route URLs; invalid ID and unknown route | correct rewrite (no 404 valid), safe invalid route; no HTML for JSON | PARTIAL (/history reload pass) |
| T62 | F25–26 | export older/transformed schema, corrupt/newer, reset disposable | migrate/rollback, newer rejects, confirm reset only test profile | OPEN |
| T63 | F30 | preview Vercel build SHA, checks, user approve target | valid preview, no accidental prod, actual commit alias | OPEN |
| T64 | F30 | production smoke post-approved deployment | READY alias matches commit, UI critical flows, offline and safe rollback verified | PARTIAL (existing READY + UI verified) |

## Release checklist
- [ ] No P0 unresolved; P1 failures resolved or owner approves specific exclusion (do not approve loss of data silently).
- [ ] All T rows executed with actual statuses; open real-device cases clearly marked BLOCKED until tested.
- [ ] Typecheck / lint / unit / E2E / production build actual exit codes; record flaky tests, no skip masking.
- [ ] Desktop & mobile screenshots before/after; human workflow smoke with fresh and migrated profile.
- [ ] Data provenance, script coverage, no dummy corpus, backup restore/migration.
- [ ] Vercel preview smoke, network and SW tests, exact commit, explicit approval before production.
- [ ] No code change outside quanzi; no user progress reset; return summary and remaining scope.

## Report template for Codex

| Test | SHA | Browser/device/viewport | Fixture | Status | Actual | Screenshot/log relative path |
|---|---|---|---|---|---|---|
| Txx | hash | ... | ... | PASS/FAIL/BLOCKED | ... | ... |

Add before/after count, issue link Fxx, test file and command, scope decision. Do not claim inference as observed.
