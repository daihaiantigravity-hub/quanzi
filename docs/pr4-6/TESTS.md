# Test plan & acceptance — PR4–PR6

T31–T90 tiếp nối T01–T30 của PR1–PR3. Đây là **60 ca dự kiến**, không phải kết quả PASS. Các ca có nhiều nhánh phải ghi subcase A/B/...; không chấm PASS nếu thiếu nhánh critical. Chạy trên profile QA, dữ liệu giả/được cấp phép. Mọi assertions SRS, progress và restore đọc từ DB hoặc domain event, không chỉ UI.

## Setup fixture / tools

- Vite production/test + E2E theo repo (Playwright nếu đã dùng); Vitest hoặc runner hiện có. Fake Clock inject domain, không sửa giờ hệ thống của user; fake timezone. DB isolated prefix `quanzi-qa-<run>`, browser contexts managed, no automatic production reset. Seed qua domain API hoặc test harness; không ship dev override trong prod. Spy calls, fake data loader, fault injection transaction quota/abort; test actual DB migration over fixture exported copy.
- Fixture F01 deck 10 stable IDs: 一, 十, 人, 大, 你, 好, 永, 你好, 学, 谢谢, đủ stroke data đã duyệt. 一 declaredKnown + level1 due D+1; others new. F02 another deck containing 你好, 一 (same identity). F03 学 simplified vs 學 traditional, 谢谢 vs 謝謝, repeated glyph, unresolved sense & missing data card M. F04 31 due cards with level/date mix; one blocked missing glyph separate (tổng 32, runnable31). F05 licensed dict minimal fixture includes 你好 / 铁达尼号 / 上 / 尚 / 行 multiple readings / 学/學, Việt labels where validated, one no VI. F06 custom "你好,一,一\n世界" and folders A/B, nested. F07 backup snapshots old valid/new valid/corrupt/future; include active draft, goal/tz, manual known, attempts and pack refs. F08 golden corpus & devices PR6.
- Clock initial Asia/Ho_Chi_Minh, D=2026-12-29 study day. D+N due 04:00 local. D0 test at local 10:00. Use UTC/Asia and America/New_York DST, explicit zone changes; no date tied real current tests. Record fake date alongside test screenshots. 
- Distinguish **attempts** vs distinct cards/stages/logical strokes/physical gestures. Demo baseline no user DB attempt. Existing PR1–3 test cases must pass again after PR4–6. Unit=U, integration=I, end-to-end=E, manual hardware=M, benchmark=B. Every case describes expected outcome, save screenshot/test log/DB diff; for offline save network/evidence. No task that only inspects Zishu counts as verified implementation.

## PR4 · Learning/SRS/Progress (18 tests)

| ID / type | Seed & hành động | Kỳ vọng định lượng / tiêu chí nghiệm thu |
|---|---|---|
| T31 E | Fresh DB, Home loading, success empty, error injected, active draft | Không “0” trước đọc, no fake streak; empty CTA Bộ chữ; error CTA retry; resume đúng; M2 hidden dev route |
| T32 E/I | F01 group 10, open Learn then Practice, all-known alternate | 1/10 learned-known, Learn queue 9 excludes 一; Practice 10 includes; all-known no 1/0/session; missing card blocked, counts exact |
| T33 E | Learn 你好, write 你→好 Trace, Outline, Memory. Try skipping stage, inspect DOM/aria | 3 stages ×2 glyph; no grade stage 1/2, no answer reveal. 1 final attempt, firstLearnedAt once, 1 card, individual 你/好 remain new; summary 3 vòng |
| T34 E/I | F01 next card after trace, back/F5/close/reopen; mid gesture cancel, timeout animation callback | queue same IDs/position, acceptedIndex restore, pending pointer discarded, no phantom grade, summary counts committed only. Resume same attemptId, no duplicate |
| T35 E/I | Memory blank self-check; reveal, hint, correct with one guided mistake, cancel verdict | blank cannot grade correct; reveal -> pending/relearn, no firstLearnedAt; hint mild if wrote, correct after 1 error -> level1; cancel no write; no false zero-error self-check |
| T36 U/I | fake clock D0, learn clean → review on dates due, one day before each due | Level1 due D+1 then 2 +3, 3 +7, 4 +14, 5 +30, 6 +60, subsequent level6 +60; not due before 04:00; one attempt per committed event |
| T37 U/E | F04 31 runnable + 1 blocked, order level and due ties, review start max15 | Home total 32 including blocked1; sequence batches 15/15/1, deterministic level→date→ID; blocked still not “all caught up”; queue snapshot unchanged when other card becomes due |
| T38 U/I | level4 at due, Memory mistakes 1 then 2 in independent runs; hint and self-check correct | level4 stays; schedule D+14, streakCorrect=0; level0 mild→1, D+1; no promote on self-check lacking measurement; history assisted |
| T39 U/I/E | level4 due, 3 memory mistakes -> relearn -> first correct after trace/outline/memory; fail alternative | penalty level2 exactly once, phase needsRelearn no nextReviewAt; after pass level2 D+3, no increment; retry fail pending stays level2. firstLearnedAt immutable; summary pending separate |
| T40 U/I | new card 3 mistakes, show full sample, attempt incorrect; abandon/reopen | level0, no new learned; durable pending. Relearn pass -> level1 and firstLearnedAt once; no infinite immediate loop after retry fail |
| T41 U/I | commit same session+attempt twice, double click + auto advance + reload; payload conflict and txn abort | exactly 1 attempt+schedule update; same id same payload returns old receipt, conflict rejects; failed commit leave draft, no UI success; retry exactly once |
| T42 I/E | two tabs both queued same review card, first commits, second stale; repeat Practice/Endless same day | second revision conflict or resolved already-reviewed, not promote/reschedule; practice attempts can repeat but SRS unchanged; demo no user DB write |
| T43 U/I | D at 03:59 vs 04:01 local, calendar add, DST test, explicit timezone change, clock backwards | proper studyDay; due exactly next 04:00; no 24h error; past history unchanged, date mapping one atomic replan; backward no double promotion and notification |
| T44 E/I | “Tôi đã biết”, Cancel then confirm, again confirm, unmark if no true history | Cancel no writes, declaration only, level1 D+1, goal+0 attempt+0; second no-op; unmark safe declaration only, protected learned/history. Skip doesn't change schedule |
| T45 E/I | Meaning recall true / false, missing meaning, writing fails; toggle auto, practice from detail | meaning hidden until check; correct write + incorrect meaning mild; writing fail regardless recall; missing meaning notAvailable; auto gated; no reveal leak/SRS through practice |
| T46 U/E | Goal by day 2 then complete 1+1, edit quota, next day 0, by-date target 10 over 3 days | day ledger 2/2 streak1 not 2; new goal effective next day, old ledger unchanged; missed day resets after close, by-date daily 4 and expected min target; invalid date/count blocked |
| T47 U/E | 0 attempt, distinct cards multiple decks, 3 Memory attempts (2 errors) + self-check + demo, idle/hide | 0 denominator —; learned counts distinct, Most Missed 2/3 measured attempts, not include demo/self-check; time active only, no hidden/idle >60s; history filters/pagination |
| T48 I/E | migrate PR2 DB with real firstLearnedAt vs demo-corrupted/no evidence, inject migration retry | preserve valid attempts & learned; start migrated level1 D+1 only once, no fake historical review, no lost records. Home/Progress/Summary align after F5 |

**PR4 gate:** T31–48 + PR1–3 T01–30 all core PASS, no data loss, scheduler fake-time results logged. If PR1–3 blocker, stop progression.

## PR5 · Library/Data/Backup/PWA (24 tests)

| ID / type | Seed & hành động | Kỳ vọng định lượng / tiêu chí nghiệm thu |
|---|---|---|
| T49 U/I | pack ETL twice, manifests F01 & authorized source; parse repeated glyph, malformed medians, duplicate IDs | same artifacts/hashes; reported counts and rejected reasons, no invalid data served; source/license/coverage per pack, no hardcoded reference counts |
| T50 E | catalog types/versions, search/select/unpin, groupsize 10→5→30, tail group | metadata real, groups regroup but item progress unchanged, draft queue pinned, no removed progress; unavailable pack disabled with CTA |
| T51 I/E | F01/F02 overlap, simplify/switch script, F03 学/學, 你好 shared, repeated 谢 | identical card same progress across decks; different glyph sequences independent due, shared track one card; preserve repeated positions, session old script pinned |
| T52 I/E | missing glyph/meaning, unavailable pack, invalid source license, unknown variant | missing glyph not runnable, due blocked separately; missing meaning fallback label, no invented data; unlicensed deck unpublished; no silent transliteration |
| T53 U/E | F05 q='你好', ni hao, nǐ hǎo, ni3 hao3, English and VI, variants, 行 readings | exact relevant first, distinguish homographs/readings, tones/ü normalization tested, VI accent fold secondary, missing VI not fake; usable results |
| T54 I/E | type A then AB (first response slow), clear while loading, IME composition, worker restart, no pack | only latest requestId renders; no partial IME search; clear empties despite late result; correct loading/empty/error, retry; no unknown full data claim |
| T55 E/I | filter learned-only, pick result, detail -> Practice, Back, reload | only learned/declared identity not glyph components; practice doesn't promote, q/filter/scroll retained on Back, q/filter on reload |
| T56 E/I | dictionary detail → Add to selected/new set, duplicate, cancel | membership once; source card stable; cancel no mutation; Learn explicit path follows PR4; wrong sense requires resolution |
| T57 E/U | override vi text per sense, multiline HTML/malicious, reset note, F5 | text safe escaped, max500, source immutable, specific entry only, hidden answer if needed, override persists/reset correct |
| T58 E/I | Create F06 word mode; duplicate 一; empty/too long/invalid tokens; Cancel then confirm | exactly 3 valid unique cards; duplicate count1, invalid listed; no partial writes on cancel, preview matches commit; character mode 5 unique, no repeated glyph dedup inside word |
| T59 E/I | Add existing + 3 new valid + missing glyph, approve preview and inject quota fail | only new approved memberships; missing saved blocked, no practice; abort keeps deck counts; after retry exactly correct new count |
| T60 E/I | Remove selected/all/filter; rename, reorder, delete set with active session | selection count exact, confirm; progress & history preserved; same stable IDs, group view reorder; delete recent ref but pinned active queue safely completes |
| T61 E/I | create A/B, subfolder, rename duplicate, move set/folder, cycle/depth attempts, cancel/delete empty/nonempty | unique title in same parent, root reserved, no cycles/orphan, max depth5, move atomic, nonempty delete moves children with explicit confirm or refuse |
| T62 E/I | optional cover invalid file/type/size, valid local image; backup included if feature enabled | reject invalid without DB change; bounded file, no remote fetch, local fallback; if feature not implemented no inactive upload UI (report not enabled) |
| T63 I/E | F06 simultaneous add/move two tabs, quota/mock transaction abort, F5 | unique membership, no broken foreign keys, conflict resolved or reload; state exact after F5 |
| T64 U/E | known text mode and CSV BOM/quotes/CRLF header, select column, huge/invalid, duplicate | parse exact valid, reject oversized, preview new/known/invalid/missing; word vs glyph explicit, no writes on cancel or before confirm |
| T65 I/E | mark all known mixed already learned/new, import same twice, missing glyph, goal stats | old schedules untouched, new level1 next D+1 or blocked missing, no fake attempt/streak/goal, duplicate no-op |
| T66 I/E | export F07 consistent snapshot; copy text clipboard fail; roundtrip valid old and current format; missing pack | normalized data/count equal (except metadata), migration valid, known/draft/goal preserved, packs not dumped; missing pack recovery CTA; fallback copy & no false success |
| T67 U/I/E | malformed JSON, future schema, duplicate ID, bad enum/date/level, prototype key, orphan/cycle, oversized, mismatched attempt | reject before commit, compare canonical pre/post user DB data identical, no current data erased/HTML executed; preview error specific |
| T68 I/E | replace preview current/import diff, cancel; abort halfway; post-check rollback; concurrent tab; reset cancelled then confirmed only QA DB | no mutation cancel/abort, generation rollback restores prior, tabs reload; confirmed restore counts exact; reset only user stores intended, no unrelated cache/data loss |
| T69 E/M | production build local/HTTPS, fresh persistent profile, SW activated+controller; installed core/fixture dictionary; offline close tab reopen and direct deep link, Learn write/save/F5/Search | no external network dependency, correct stroke, progress persists, search works; no fallback HTML for JSON, actual controlled scope; record network log; not Vite dev |
| T70 E/I | offline uninstalled pack, glyph cache evicted while registry ready, corrupt sha/path, quota, interrupted install + retry | explicit unavailable/missing label, no incorrect ready/all caught up; active old pack retained; staging not activated, retry recovers, progress unchanged |
| T71 E/I | new SW & pack version while active writing, then update; old pin and remove pack; migration | no mid-stroke forced reload, checkpoint preserved, old pinned cache kept, switch after full integrity success; delete only unpinned; no user DB loss |
| T72 M/E | install supported Edge/Chrome, Android menu standalone if device available; unsupported/no prompt, browser feature detection | actual manifest icon/name/start route, standalone smoke, no deceptive install button; manage downloads, clear cache vs site data explanation; iOS availability separate |

**PR5 gate:** T49–72 + T31–48 and relevant core regression. T69–71 are mandatory production offline/atomic data integrity; if platform supports no install event, show instructions (not claim). Real device unsupported/untested marked BLOCKED/NOT RUN, not PASS. Data completeness gate per advertised pack and license review.

## PR6 · Accuracy/Performance/Device/Polish (18 tests)

| ID / type | Seed & hành động | Kỳ vọng định lượng / tiêu chí nghiệm thu |
|---|---|---|
| T73 B | baseline production PR5 commit & after on same hardware/profile, ≥500 pointermove events, 100 queries | record p50/p95/max, sample counts; input-ink proxy p95<50ms, warm search total p95<200ms; cold separate; if not meet, report fail, no mock |
| T74 B/I | 100 points one stroke, 100 card transitions ×3; inspect React commits, traces, listeners & heap | not global state per point, bounded rAF, active engine <=1; no growing listeners/timers; p95 transition<150ms cached, heap non-linear growth target, report raw |
| T75 U/E | 一 correct/reverse/short/dot, 十 wrong order & correct, 永/好 complex variants; vary board scale | critical reversed/wrong order rejected, normal accepted with actual valid geometry; stroke counter correct, no oversensitive small size or independent translation exploit |
| T76 E/M | touch, second finger, mouse, stylus, capture outside, lostpointercapture/resize during and after | hủy pending không lỗi, no duplicated accepted, after resize progress and board mapping, outside board scroll works; pen-only rejects nonpen |
| T77 M | Samsung tablet S Pen real, palm, 20 glyph across mode/portrait/landscape; Android touch non-pen | record model/OS/browser/input, no palm stroke/scroll; no accidental duplicate; rotate safe; if cannot physical test -> BLOCKED not PASS |
| T78 E/I | guided neat vs handwriting same stroke, self-check blank/ink/erase/reveal, mode change + F5 | same acceptance for guided modes, render different; self-check no blank grade/auto, state persists and SRS appropriate PR4 |
| T79 E/M | leniency min/max, width, grid, light/dark, reduce motion, TTS on/off/offline/no voices, haptic unsupported | tolerance does not accept critical reversed order; visual config no score change; no unrequested network audio, fallback, settings persisted and a11y |
| T80 E/B | repeated navigation while analysis/animation running, async char loader slow, data cache evict | stale callback ignored, cleanup, no leaked answer, no write or UI state after attempt swapped; warm current/next only |
| T81 U/I | Off, Light known pair valid/invalid from golden corpus, off mode join rejected | Off standard strict; approved join accepts correct k logical strokes atomically, rejected physical gesture counts1 and expected index unchanged, no partial skip |
| T82 U/I/B | Everyday & Running valid candidates + negative wrong order/reverse/scribble/skip | enabled profile >=90% valid accept, >=98% invalid reject holdout, 100% curated critical reject; p95 match<150ms; publish confusion matrix, disable fail profiles |
| T83 U/I | standard holdout >=200 pos/200 neg; tune and holdout separate | >=95% valid accept, >=98% invalid reject, curated 100% critical; report sample-size and per-input accuracy, no fake corpus/labeled user input |
| T84 E/I | connected flag defaults Off; change while in Trace/Memory, grade joined strokes, switch flag off after upgrade | Trace separate; apply setting safely; SRS mistakes correct; rollback Off preserves progress; unsupported modes disabled with explanation |
| T85 E/I | recognition R1/R2 group size10, choices, insufficient distractors, wrong/correct/skip, practice | 2–4 distinct valid choices, no ambiguous correct or answer leak before choice, stats separate from SRS/goal/Most Missed; insufficient data handled |
| T86 E/I | stroke rule detail 十/人/三/好/同/国/小 verified, play/pause/step/speed; missing radical; opening from Memory | actual stroke order from variant medians, step exact, pause no grade, missing text explicit; Memory opening blocked or reveal-assisted; no SRS changes |
| T87 E/I | OCR arbitrary if requested spike; recognition history & offline with pack/not installed | no claim OCR if no benchmark; handwriting lookup disabled/not advertised; recognition offline only installed, insufficient data state, history distinct |
| T88 M/E | 360×800, 390×844, 768×1024, 1024×768, 1100×660, 1440×900, zoom200%, dark/light | board 390 target>=350px and stable center<=4px per config, no clipping/overflow horizontal, toolbars reachable, focus return, safe area; if tiny viewport use scroll intentionally |
| T89 M/E | keyboard/screen reader, Escape/dialogs, touch targets, error/empty states, reduced motion | min44px touch, visible focus, contrast>=4.5:1 normal text, no SR leak Memory, no keyboard trap, accessible status and no flash; record scanner + manual screenreader |
| T90 I/E/B | replay PR1–5 core + T73–89, full journey Learn→Review→Backup→Offline→Practice→reopen | all critical tests PASS; no P0/P1, failure/block list, exact commits/build/test metadata, no fake performance/device/coverage, release flags |

## Final QA matrix

| Platform | Required inputs | Critical routes & notes |
|---|---|---|
| Desktop Edge/Chrome 1100×660, 1440×900 | mouse, keyboard | complete Learn/Review, DB/restore, PWA, search warm, landscape |
| Android Chrome tablet 768×1024 / 1024×768 | touch + S Pen real separate | PR6 T76–77, PR3 orientation, offline installed profile |
| Android phone or real touch browser 360×800 / 390×844 | touch | Home/group/dialogs/import, scroll, practice, offline |
| iOS Safari if supported/exposed | touch | install instructions and offline smoke, constraints clearly documented |
| Automated Chromium + target browsers available | seeded pointer & fake clock | deterministic tests, migrations, stale query/async callbacks, data faults |
| All relevant | no device for hardware case → BLOCKED | Never substitute simulated pointer event for S Pen claim |

Run typecheck/lint/unit/integration/E2E/build per repository scripts, keep output and verify exit status. Report in CODEX.md template. All core gates and enabled GRADING paths must pass (release block for data corruption, wrong-answer leakage or false acceptance). Real device unavailable and experimental features report blocked; disable unsupported feature, don't label complete. Noncritical changes can split ticket with owner and acceptance.
