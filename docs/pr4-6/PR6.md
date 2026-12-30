# PR6 — Tối ưu viết tay, nhận diện, bút thuận & chất lượng phát hành

P2 · 8–14 ngày đề xuất, sau khi PR4–5 đạt gate. [Ảnh V11–V13](VISUAL.md) · [T73–T90](TESTS.md).
Zishu Settings quan sát có Guided (neat font), Guided (my handwriting), From memory (self-check); leniency, meaning recall, auto-advance, Connected Strokes Off/Light/Everyday/Running script, cards per group, grid, stroke type/animation/width, language, Chinese Characters, radical analysis, haptic. Đây chỉ là danh sách UI quan sát; chưa chạy tất cả mode hoặc nối nét, không khẳng định MíngQuán sẽ tương đương về thuật toán. Tập trung vào dạy bút thuận đúng và không hy sinh độ chính xác để nhận nét nhanh.

## 6.1. Baseline đo trước / không tối ưu đoán mò

P6-01 lập báo cáo baseline trên commit PR5 với data pack fixture và dictionary cỡ production đã được cấp phép; chưa có pack đầy đủ thì ghi corpus size và không ngoại suy. Dùng build production không HMR, browser phiên bản ghi lại, viewport/DPR/CPU/RAM/OS, input (mouse/touch/pen), energy mode, offline/cached/cold, font/data version. Tách dev React StrictMode khỏi phép đo; dùng browser Performance trace, React Profiler khi cần, không log user ink. Thu thập trên profile QA. Lưu kết quả raw CSV/JSON hoặc bảng, trace nếu không chứa dữ liệu cá nhân, cùng commit & điều kiện test. Không đặt timeout và gọi PASS thay đo.

| Metric | Phương pháp | Budget đề xuất (cần đo thật) |
|---|---|---|
| Input-to-ink p95 | timestamp nhận pointermove → frame đầu tiên có batch mực đã render (rAF/trace presentation proxy, không phải latency vật lý đầu bút); 30 card × 20 samples, >=500 events sau warmup, tách device | <50 ms p95; nếu device thấp hơn budget công bố, nêu rõ profile |
| Stroke validation | pointerup → feedback/classification result | p95 <100 ms với standard single, <150 ms nối đã bật |
| Search warm | compositionend/last input → result đầu render đúng request (bao gồm debounce); thêm đo query dispatch→ready riêng | p95 <200 ms, >=100 queries, index ready; cold index báo riêng |
| Cold shell & pack | clean cache sản phẩm, navigation → interactive; ghi byte tải, thời gian và điều kiện mạng | không tải full HSK/dictionary upfront; đặt target shell <=500 KiB compressed JS+CSS nếu khả thi; nếu baseline cao cần báo số và kế hoạch; không dùng budget này để cắt a11y |
| Transition | card/next glyph start → board ready với cached data, >=100 transitions | p95 <150 ms; missing/loading riêng, không flash đáp án |
| Memory/leaks | dùng test 100 card transitions ×3, đo listeners/rAF/worker/timers theo lifecycle, heap snapshots sau GC nếu có | không tăng listener/active engine theo iterations; active engine <=1/session; cache bounded; heap after GC không tăng tuyến tính, chênh <=20% sau warmup là target |
| Frame / render | 100 points trong 1 nét, dev profiler trace; đếm commits | state toàn page không rerender mỗi point; DOM updates tối đa theo frame; no >50 ms long task trong active drawing trên test target |
| Accuracy cơ bản | golden positives/negatives có label, theo từng glyph và input type | strict single: >=95% valid accept, >=98% invalid reject trên corpus holdout; wrong direction/critical wrong order must reject 100% curated cases |
| Accessibility | keyboard, SR screen check, zoom/reduced motion/contrast | không keyboard trap, touch targets >=44px, không thông tin chỉ bằng màu; chữ Hán lớn readable |

Report p50/p95/max, số mẫu, số lỗi, no data nếu không đo, không chỉ average. So sánh same conditions pre/post; regression >10% p95 hoặc bundle size không có lý do -> điều tra trước merge. Device thật không thể thay bằng emulator. Không commit profile traces chứa nét viết người dùng.

## 6.2. Pipeline viết ổn định (P6-02)

### Input và vẽ

- Pointer adapter thống nhất: pointerdown xác định primary pointer, pointerType ('mouse'|'touch'|'pen'), pointerId, rect/safe transforms → normalized glyph coordinates theo đúng y-axis dữ liệu. Capture pointer trong board, sample pointermove, tận dụng getCoalescedEvents nếu hỗ trợ; fallback event thường. Queue points bounded và đơn giản hóa nhẹ không mất góc/direction. Stroke finalize chỉ pointerup hợp lệ; pointercancel/lostcapture/visibility/route/resize giữa nét -> hủy nét chưa chốt, không tăng lỗi.
- CSS `touch-action: none` chỉ trên board; ngoài board scroll bình thường. Một active pointer; bỏ touch phụ khi pen active. Pen Only từ chối touch/mouse (có giải thích và cách tắt đối với thiết bị không có pen), wheel/trackpad không ghi; palm touch không làm bảng zoom/scroll hoặc tính lỗi. Không hứa loại bỏ mọi palm trên mọi OS; báo kết quả thiết bị thật.
- Mực live lưu mutable buffer/ref/canvas layer/SVG path imperative theo engine hiện tại, render tối đa 1 rAF/frame. React UI chỉ cập nhật stroke accepted/rejected, glyph/stage/summary, không set global state mỗi pointermove. Board size từ ResizeObserver (throttle/cleanup); normalized coordinate giữ khi xoay sau nét. Không biến stroke pressure thành điều kiện nhận điểm; pressure optional render width với fallback.
- Sau pointerup matcher chỉ xử lý stroke hiện tại; advance expected index đúng một lần, fill SVG chuẩn hoặc giữ mực tay tùy mode. Tách animation decoration khỏi acceptance; cancel stale callback bằng sessionId/attemptId/glyphIndex/engine generation. Cleanup pointer listeners, timers, animations, workers when unmount/character change; prefetch glyph next limited, LRU byte/count budget. Không tải all data.
- Transaction PR2 chỉ khi nét committed/checkpoint; grade atomic. Bất kỳ lỗi kiểm tra async cũ không ảnh hưởng glyph mới. Nếu đổi settings giữa nét, hủy in-progress hoặc apply after pointerup; session script/data version pin.

### Ba kiểu viết và UI settings

| Mode | Board & feedback | Grade & SRS |
|---|---|---|
| Guided chuẩn | accepted stroke fill chuẩn; rejected giữ expected; hint theo PR1; no answer leak Memory | measured errors, PR4 |
| Guided mực tay | same geometric matcher, giữ đường người học sau accepted, rejected fading; nếu zoom normalized rescale | cùng logic, không tự sửa hình học user làm mất cảm giác |
| Tự viết & tự đối chiếu | Memory blank + vẽ tự do; Kiểm tra chỉ active khi mực hợp lệ, so sánh sau viết; Không nhớ luôn có | tự chấm manual, PR1/4; không gán 0 lỗi hoặc auto-advance; reveal flow self-check sau mực khác Show All trước viết |

Cài đặt tách nhóm **Luyện viết** (writing mode, dung sai 0..100 default 50, Pen Only, Connected Strokes, grid, auto-advance, meaning recall, phát âm, phản hồi), **Hiển thị** (theme, độ dày, hiệu ứng, stroke type), **Học tập** (hệ chữ, cards/group, timezone), **Dữ liệu** (PR5). Trên desktop panel/settings route; mobile full screen section, giữ nút back. Session settings chỉ subset safe ngay, full global settings có notice “Áp dụng phiên sau” cho script/group size. Theme sáng/tối/hệ thống, accent riêng MíngQuán, contrast >=4.5:1 chữ thường; không đổi màu làm mất meaning. Design tokens SCSS variables/CSS custom props tích hợp Tailwind, không duplicate CSS. Hán Việt/cấu tạo chỉ hiện khi cho phép, show grid Mễ/Điền/off, hiệu ứng reduced motion override; stroke width chỉ thay render không đổi matcher. TTS: Web Speech API if available, chọn zh-CN/zh-TW theo script, chỉ tự phát khi user bật và user gesture/media policy cho phép, cancel on switch/unmount; voice thiếu/offline -> báo không khả dụng, không dịch vụ network bất ngờ; haptic feature detect, no-op rõ nếu unsupported. Settings persist qua F5, validate range; default safe. Không copy menu hình thức của Zishu hoặc mở tùy chọn chưa có triển khai.

### F6-A · Người dùng viết bằng S Pen

1. Mở thẻ khó 永 / 好 trong Learning, bật Chỉ nhận bút.
2. Đặt tay, vẽ nét đúng bằng bút; touch/palm không tạo nét, board không scroll. Kéo bút ra ngoài board và nhấc; pointer capture finalizes valid or cancel rõ.
3. Xoay khi nét đã chốt -> giữ expectedIndex; xoay giữa nét -> hủy pending, không lỗi giả; viết lại.
4. Chuyển mực tay, dung sai, width; grade không đổi nếu chỉ width/theme. Tắt Pen Only cho touch; touch đa điểm được bỏ.
5. F5, resume vị trí và settings, không commit lại. Kiểm thật ở ít nhất một Samsung tablet + S Pen và một thiết bị cảm ứng không bút. Windows Edge mouse, Chrome Android, iOS Safari smoke nếu supported. Tablet kiểm cả landscape và portrait.

## 6.3. Viết nối nét có kiểm soát (P6-03)

Không tự nhận mọi đường vẽ lẹm thành viết đúng. Hanzi Writer public quiz thường kiểm từng stroke; phải audit engine version/adapter trước khi làm. Không giả có tham số Connected Strokes nếu engine không hỗ trợ. Feature flag `connectedStrokesV1`, default Off cho người mới/Trace. Nếu code hiện tại có xử lý riêng, giữ và chứng minh golden tests. Thiếu dữ liệu thì chỉ phát hành Off, các mode khác ẩn/disabled với lý do, không label chạy thật.

| Profile đề xuất | Điều kiện | Ví dụ fixture ứng viên (cần xác nhận từ medians & người kiểm) |
|---|---|---|
| Off | mỗi pointer stroke match expected single; không nhận nối | 一, 十 đúng thứ tự |
| Light | tối đa 2 stroke liên tiếp, endpoint gần và đường join ngắn, không vượt hướng | khung/các nét gặp nhau ở góc; chọn đúng variant và test |
| Everyday | 2–3 stroke contiguous, một số dot/radical join đã allowlist; bounded travel | 氵 / 辶 các chuỗi đã duyệt, không cho mọi dấu chấm nối |
| Running | thử nghiệm 2–4 contiguous strokes, có template kết nối riêng cho zigzag, hướng từng stroke không đổi | 二/三 zigzag chỉ khi có golden specimen approved; không bật rộng theo mặc định |

**Thuật toán đề xuất, chưa đo:** dùng canonical medians trong cùng scale, resample theo length (ví dụ 24–32 points/stroke, dot đặc biệt), feature start/end, direction local và global, length ratio, normalized Fréchet/DTW + tolerance vị trí so với expected; normalize scale bounded trong character box, không dịch mỗi stroke độc lập để sai bố cục vẫn đúng. Single matcher giữ semantics PR1. Với join, thử k=2..max theo expected index, candidate only contiguous & allowlist exported from vetted data, suggest split điểm gần expected transition (DP bounded with beam), check từng segment như single + join cost/path bounds. Reject order reversed/skip mandatory stroke/loop/out-of-box/overlong connector, near ambiguous candidates -> từ chối và yêu cầu từng nét. Không dùng chỉ endpoint hoặc toàn hình để quyết định thứ tự. Hysteresis/tolerance calibrated per corpus; không coi slider 100% là chấp nhận mọi nét. Mark result acceptedCount=k atomically; render đúng k nét, expected index never skip, error count 1 per rejected physical gesture; accepted join không coi là k physical attempts, lưu logical stroke count và physical count riêng. Single vs joined acceptance chọn single khi evidence ambiguous, không cấp thừa strokes; all-or-none (nếu join sai, không partial commit). Relearn/Review dùng quy tắc per Memory PR4; nếu policy Off ở Trace, setting notice “Nét nối chỉ áp dụng ở Outline/Memory”.

**Corpus & rollout:** QA fixture ít ít (>=20 glyph thường, >=200 positive standard/200 negative standard từ human/fixtures; >=100 positive/100 negative per enabled join profile; tách tập tuning và holdout theo glyph/pattern và người viết khi có). Negative gồm backwards, wrong order, skipped strokes, scribble, dot-as-line, near zero, overlong connector, separate strokes incorrectly joined. Golden JSON normalized paths, glyph data hash, input type, expected decisions, label source và license/consent. Không thu nét người dùng thật mặc định. Threshold release strict như 6.1, join valid accept >=90%, invalid reject >=98%, curated critical wrong direction/order 100%; publish per profile confusion matrix TP/FP/TN/FN + sample IDs. Nếu fail reject/candidate scope, disable profile. Chế độ Running không bắt buộc bật beta khi corpus thiếu, nhưng report blocked rõ. Đánh giá học sinh mới và người viết tay thành thạo; không normalize quá permissive.

## 6.4. Nhận diện mặt chữ & bút thuận (P6-04)

Hai đặc tính khác nhau: matcher biết trước chữ cần viết, không phải OCR chữ bất kỳ. MíngQuán cần luyện nhận diện chữ, không gắn nhãn “AI handwriting OCR” cho quiz. Đề xuất màn **Nhận diện** independent của SRS viết; không ép backend. Mục tiêu: người mới nhận ra chữ và nhớ cấu tạo.

### F6-B · Nhận diện mặt chữ

- Entry từ card detail/Progress/Thư viện → “Nhận diện mặt chữ”. Chọn deck/group hoặc “Chữ đã học”, tối đa 10 card/lượt. Hai dạng prompt: (R1) hiển thị chữ, chọn pinyin/nghĩa trong 4 lựa chọn; (R2) cho pinyin + meaning rồi chọn mặt chữ gần giống. Đây là mode recognition, không áp dụng Memory hide (vì mục tiêu khác); UI nhãn rõ. Distractors từ dataset đủ metadata, script đúng, không trùng đáp án hoặc đồng nghĩa cùng question; nếu không đủ candidates, giảm số lựa chọn >=2 hoặc loại câu với lý do.
- Chọn đáp án → feedback đúng/sai + đối chiếu chữ gần giống, pinyin, nghĩa, bộ/cấu tạo có nguồn; CTA “Luyện viết chữ này” mở Practice, không tự cấp firstLearnedAt/SRS. Next và Skip có state; finish hiển thị đúng/tổng answered, bỏ qua tách riêng. History recognition riêng hoặc store event mode='recognition', không trộn measured stroke/Most Missed và goals viết. Có thể tính recognition accuracy riêng nếu đủ data. Offline dùng pack installed.
- Nếu muốn handwriting-to-character lookup tự do, chỉ mở spike riêng: candidate retrieval từ local stroke count/features + scoring corpus, top-K uncertainty, không claim toàn bộ Hanzi; chưa đủ dataset hoặc accuracy thì không đưa UI vào release. Không cài AI nặng/third-party network mặc định; đề nghị chủ dự án quyết định scope sau PR6.
  
### F6-C · Bút thuận và phân tích cấu tạo

- Entry từ card detail “Bút thuận” → board read-only, stroke index 1..n, nút Play/Pause, Previous/Next, tốc độ 0.5x..2x, restart, grid. Chọn một nét highlight + hướng (vector median), annotation dễ hiểu, legend. Không ghi tiến độ hoặc acceptedCount. Khi đang Memory link này phải được ẩn hoặc mở như reveal cho phép và đánh dấu assisted/requeue (PR1). TTS không bắt buộc.
- Trang “Quy tắc bút thuận”: nội dung nguyên bản tiếng Việt, dữ liệu glyph được duyệt: ngang trước sổ (十), phẩy trước mác (人), trên trước dưới (三), trái trước phải (好), ngoài trước trong (同), vào trong trước đóng khung (国/國), giữa trước hai bên trong cấu trúc phù hợp (小). Là hướng dẫn khái quát, có ngoại lệ; không dùng các rules để tự tạo medians hoặc đánh giá mọi chữ. Kiểm ví dụ theo variant data thực, nguồn stroke rule/course; nếu thiếu dữ liệu hoặc mơ hồ thì không hiển thị ví dụ sai. Mỗi rule có sample animation + CTA Practice, text không lặp decorative.
- Phân tích bộ thủ thành phần hiển thị từ licensed dataset, phân biệt radical và component; khi thiếu metadata “Chưa có phân tích”, không AI bịa; hide trong Memory; quiz nhận diện có thể show sau feedback. Traditional/simplified khác variant giải thích, không tự map.

## 6.5. UI responsive & polish

- Giữ focus board PR3. Dọc ở 390×844 board mục tiêu ≥350px, tâm dịch ≤4 px giữa stage và grade cùng config; landscape 1100×660 2 vùng board/control, no clipping. Nếu viewport thấp, ưu tiên board, cho tools scroll riêng và không khóa cuộn toàn app. iPad/Samsung portrait 768×1024, landscape 1024×768, 1440×900; mobile 360×800. DPR 1/2/3, zoom 200% text (cho reflow nhưng board aspect ratio giữ). Dialog long list cuộn nội bộ, title và footer hợp lý, overlay không che board khi đóng.
- Haptic optional, reduced-motion bỏ bounce/flash; spinner không vô hạn. Buttons có status, aria labels không chứa đáp án trong Memory, keyboard focus return, status messages polite và không spam mỗi pointer point. Touch min 44px, contrast and screen reader announcements, giữ chữ Việt/CJK font fallback.
- Đưa dev counters và diagnostic paths về dev menu; không hiển thị T14/Phase tags trong người học. Giữ hướng dẫn ngắn; không thêm decorative pills. Kiểm tra dark/light, focus visible, no external links/icons bị thiếu offline.

## 6.6. Phân nhánh & release

1. P6-01 baseline/perf harness và fixture corpus; commit báo cáo đo trước khi tối ưu.
2. P6-02 pointer/render/cleanup/cache/viewport & settings behavior; regression T73–80; no break.
3. P6-03 connected matching spike guarded by feature flag; tune và holdout; T81–84; rollback switch Off không làm mất SRS.
4. P6-04 recognition/rules + ethical provenance, T85–87; feature discovery not at expense of core.
5. P6-05 final perf/device/a11y/production offline smoke, T88–90; QA test matrix, compare baseline, release notes limitations. 
Gate: no P0/P1, T01–90 core & enabled features pass; quantitative measurement + device evidence, else device or experimental profile marked blocked/pending. Không ép bật nối nét, TTS, OCR khi chưa đạt. Không rebuild app or wipe user DB to improve speed.
