# 02 · Đặc tả luồng sản phẩm cuối cùng

Đọc cùng ID F trong 01. Các điều kiện dưới đây là specification MíngQuán (DEC), không tự nhận là implementation nội bộ của Zishu. Các route đã thấy là alias/hợp đồng hiện hành; nếu code dùng route khác, giữ redirect tương thích. Không tạo thêm route chỉ để giống tham chiếu.

## A. Điều hướng và state lifecycle (F01–02, F19, F22, F30)

| Điểm vào | Route thực đã thấy | Đích back/finish đề xuất |
|---|---|---|
| Root | / → /home | Không back ẩn về trang ngoài từ nút nội bộ |
| Home hồ sơ | /home + dialog | Close trả focus avatar; click profile/history/known/backup/help; back về tab gốc |
| Home học tiếp | /study/learn-{sessionId} | Home nếu origin Home; bộ/nhóm nếu origin deck |
| Home tìm kiếm | /dictionary?q=... | Home nếu đi từ Home; nếu link ngoài fallback Home |
| Library | /sets | Tab state library/custom, selected syllabus, query, pin filter |
| Built-in preview | /sets + dialog | Đóng quay đúng tile; Learn nhóm → study; View All → groups |
| Nhóm | /sets/{deckId} | Giữ group (hiện route không phân biệt group; lưu URL query hoặc history state) |
| Custom detail/edit | /sets/{deckId}, /sets/{deckId}/edit | Edit → detail; detail → custom + đúng folder/scroll |
| Search result | /dictionary?q=... → /study/... | Finish/exit → dictionary cùng query, filter, scroll, focus hàng |
| Progress | /progress | settings/back/goal trở lại Progress |
| Settings | /settings | Back về origin, không hardcode /home |
| Known / backup / history / help / profile | /known /backup /history /help /profile (link profile chưa click) | Quay đúng tab gọi, menu profile có thể đóng, không buộc đi Home |
| In-study popover | Cùng /study/... | Đóng giữ draft/board/stage. Không tạo session mới |

**Hợp đồng context:** lưu origin có type home / deck / group / search / progress / endless, safe internal return path, deckId, groupIdx/id, tab, q/filter, scroll anchor, focus key. Lưu theo session/draft, không chỉ browser history — refresh/direct link vẫn ổn. Validate origin path không nhận external, stale deck fallback /sets (custom nếu hợp lệ), invalid session hiện “Phiên không tồn tại” + trở về nơi hợp lệ; không tạo phiên rỗng. Navigation browser Back và nút Quay lại dùng cùng quy tắc, xử lý Escape đóng lớp trên cùng; không double pop. /dictionary q là query state; không ghi history mỗi ký tự (replace) nhưng preserve khi enter session. Tab state phải hydrate trước khi hiện count.

## B. Lần đầu / Tutorial / Home (F01, F05, F17)

Zishu quan sát: lần đầu chọn English/中文, giản/phồn; hỏi counts (đã chọn không gửi trong QA); viết 一 ba vòng, đến Sets. Home có Start learning HSK1, mục tiêu 100 đến 28/01, Endless & Search. **Không copy mục tiêu mặc định 100 hay survey/telemetry**; đề xuất MíngQuán:
1. Chỉ first-run khi chưa có setting/migration/progress (không bật onboarding lại với user PR1–6). Màn “Chào mừng đến MíngQuán” chọn ngôn ngữ VI mặc định, English/中文 chỉ khi dịch đầy đủ; chọn giản/phồn, “Tiếp tục”. Không login/setup dài.
2. Tutorial một glyph có dữ liệu sẵn 一: Trace auto→ Outline auto→Memory; giải thích hướng bằng 1 câu tại lúc cần. Có “Bỏ qua” + thoát an toàn; tutorial không tính SRS hay lịch sử học thật (khác Zishu đã thấy 1 learned sau tutorial; đây là quyết định tránh tăng điểm demo, không triển khai khác nếu owner muốn credit tutorial thì dùng unified commit explicit). Lưu completed/skipped. Help có “Xem lại hướng dẫn”; không reset tiến độ.
3. Chọn bộ đầu tiên: mặc định HSK 1 phù hợp syllabus đã kiểm định, hoặc Cơ bản nếu kho chưa sẵn; thông báo tải/lỗi, không ép HSK sai phiên bản. Đến Sets hoặc Home có CTA đúng. Không ép đặt mục tiêu; gợi ý trong Home.
4. Home ưu tiên: resume **phiên học/ôn đang chủ động** → ôn đến hạn (>0, “Ôn X mục”) → học mới (“Học tiếp [bộ] · Nhóm n”) → khi không còn thẻ mới, “Chọn bộ chữ”. “Đã ôn hết hôm nay” là trạng thái phụ không thay CTA học. Nếu đang resume search rời đi khi chưa commit, route search vẫn giữ; không ghi đè phiên học theo bộ. Nếu review và new đều có, một primary + một secondary ngắn. 
5. Các khối sau: mục tiêu (số học / mục tiêu, hạn, nhịp/ngày, tiến độ; nếu chưa đặt CTA trực tiếp mở dialog), Endless đã học (0 thì disabled + lý do), Tra cứu, bộ gần đây tối đa vài row. Known link luôn đến từ hồ sơ, trên Home có thể khi mới bắt đầu, không lặp.
6. Các trạng thái: hydrate skeleton, fresh, progress only, due, overdue, new exhausted, no review/new, resume, offline thiếu data. Empty state actionable; không ghi số 0 khi chưa load.

## C. Library / catalog / collection (F06–11)

- Library: pinned cards theo syllabus/nhóm rõ ràng. UI desktop fluid grid (4–6 cột theo rộng, không ép 600px); mobile 2 cột nếu card đủ, 1 cột khi nhỏ. Card glyph thumbnail bản font/glyph được cấp quyền, tên bộ, count + progress nhất quán. Không chỉ trang trí glyph khác tên. Header cho Built-in / Bộ của tôi. Giữ nút HSK 3.0 / 2.0 (không duplicate hành động).
- Catalog chọn bộ hiển thị: open bằng “Thêm/chọn bộ”; input lọc tên/alias; checked state semantic; tap toggles pin không mở preview; search không match → “Không tìm thấy bộ phù hợp”, clear. 
- Syllabus HSK 3.x version cụ thể đã audit, HSK legacy 2.0, HSK 7–9, các bộ luyện viết handwriting theo cấp, bộ chủ đề số, thời gian, trường học, đồ ăn, người, giao tiếp. Chỉ hiện bộ có data provenance, không sao chép curated list từ Zishu. If unavailable, document missing rather than empty dummy. Pinned default nhỏ (HSK phù hợp + Cơ bản tùy user), không hiện toàn catalog; local users vẫn giữ pin.
- Dialog preview: header title, count + học, mô tả 1 câu về chuẩn, progress; tối đa 10 chips + n còn lại. Primary “Học nhóm tiếp theo” (chọn nhóm đầu tiên còn thẻ mới); secondary “Xem tất cả” và “Luyện tập”. Không có Learn when all learned: Practice or next set. Menu optional: bỏ ghim, xem nguồn, đổi bìa nếu bộ riêng; built-in không sửa/xóa item gốc. Close Escape/outside, focus trap.
- View All: nút Hiện/Ẩn nhóm, nhóm 10 mặc định (setting chung); group grid adaptive, last group remainder. Đổi group size không làm mất tiến độ hay reorder session đang chạy. Hiện progress count learned playable / total playable, nếu missing tách count; thống nhất label “thẻ” với “chữ/từ”.
- Detail nhóm: card chữ/từ, pinyin, nghĩa ngắn, learned marker (không chỉ màu), trạng thái không có data. Ngữ nghĩa: Learning Mode = eligible new items; Practice All = learned + new playable nhưng mode luyện, không tự cấp master; card tap mới = learn trace, learned = memory practice; all learned disable/bỏ Learn thuận. Keep relative ordering. Next/previous group; last group “Về bộ” (không button dead-end). CTA cạnh lưới desktop, sticky bottom khi mobile nếu không che card; group context preserve.
- Không nhân bản tuple deck/item chỉ vì cùng từ trong custom và HSK; tiến độ nhất quán theo identity đã chọn trong 05. Đổi tab, query, reload không chớp trống.

## D. Bộ của tôi / folder / editor (F18–20)

| Thao tác | UX cần đạt | Guard |
|---|---|---|
| Empty | Một CTA chính “Tạo bộ”, FAB có menu Tạo mới (bộ hoặc thư mục) nếu dùng chung) | Không ba nút cạnh nhau |
| Tạo thư mục | Dialog Tên thư mục, Hủy, Tạo; enter folder; breadcrumb/back | trim; tên rỗng / trùng trong cùng parent báo; không cycle; không backend |
| Tạo bộ | Title, input một textarea, lựa chọn Theo từ hoặc Từng chữ, preview số hợp lệ/missing/duplicates/invalid, Tạo | Giữ token hóa Unicode; cho newline dấu phẩy (cả fullwidth), khoảng trắng; không tách từ khi mode Theo từ; preview trước lưu |
| Sau tạo | Mở detail đúng bộ; sau back quay tab custom và folder đang tạo | Store atomic, id stable, không học data fixture tự động |
| Sửa bộ | Mở edit: input add, tab chọn bỏ mục; rename tách dialog nhỏ hoặc inline; change cover/biểu tượng nếu đã có | Add dedupe; xóa chọn có count thật; tên hiển thị ngay; không xóa progress toàn cục |
| Move | Menu trên bộ / thư mục → chọn thư mục đích, xác nhận; preserve id | Không move folder vào chính nó/hậu duệ |
| Delete | Confirm tên bộ, số thẻ; nêu chỉ xóa khỏi thư viện cá nhân; folder nonempty chọn move children hoặc cancel | Không xóa progress/meaning/history; tránh xóa vĩnh viễn khi chưa có confirmation |
| Cancel / Back | Không commit text đang nhập; hỏi bỏ thay đổi nếu dirty; ESC close | không mất dữ liệu đã lưu, quay đúng context |
| Missing stroke | item label “Chưa có nét”, details + retry tải nếu khả thi; queue loại trừ, không phát sinh session 1/0 | Không hiển thị false completed; không mất text do thiếu data |

Fixture đã tạo QA 2912: input 你好, 一, 一, 世界, 龘, abc → 3 playable, 1 missing, 1 duplicate, 1 invalid token; lưu 4 có thông báo; 一 đã học thì Learn 2. Người dùng chủ động chọn bỏ mục thiếu nét khi muốn. Không giả mọi chữ được hỗ trợ.

## E. Tra cứu / nghĩa riêng (F02–03, F10, F29)

1. Home Search → page có một input, clear, only learned; rỗng hiển thị hint ngắn (không list toàn dictionary). Tìm pinyin có dấu/không dấu/số, Hán giản/phồn, nghĩa VI và EN (theo data thật). Debounce, worker/index nếu cần, results mới nhất, empty/error/loading. Header “n kết quả” đúng số returned/filter; tổng corpus nếu cần đặt Help/Data, không trộn.
2. Exact match trước prefix/contains. `ni hao` trả 你好 trên cả hai; Zishu có thêm 铁达尼号 do corpus khác, không ép kết quả đó nếu data không có. No match no fake.
3. Tap result → session title “Kết quả tra cứu” + n/queue (1 item mặc định). New Trace, learned Memory. Không modal trung gian bắt buộc; muốn nghe/đọc chi tiết, chọn phụ trợ duy nhất (context menu hoặc icon detail thân thiện bàn phím). 
4. Trong session tap dòng nghĩa → dialog “Sửa nghĩa”, textarea prefill override hoặc gốc, Lưu / Hủy; xóa override revert gốc rõ ràng. Lưu local, không thay dictionary corpus; cập nhật mọi màn cùng canonical cardId. Không hiển thị ghi chú chứa glyph đích trong Memory test; có thể chỉ xem sau reveal.
5. Back chưa viết → về đúng query; đã chốt / dừng → pause hoặc summary phù hợp; Finish → đúng query & filter. Search không đè current deck/recent trừ khi explicit thêm vào set. Query change hủy/ignore request cũ. 
6. Không dùng unknown glyph để khởi tạo draw. Alert “Chưa có nét cho [glyph]” ở preview, cho lưu custom/defer; không crash. 

## F. Luyện viết: contract trạng thái (F12–16, F21, F28–29)

Các mode: tutorial (không progress thật), learn (new), review (due), practice (explicit set/card), endless (learned looping), demo (dev only). Dùng một session engine, không dùng 6 implementation canvas.
```
loading → ready(stage, childIdx, strokeIdx) → drawing
 → rejected [same stroke; mistakes++] → ready
 → accepted [next stroke; accepted shape] → ready
 → childComplete → next child hoặc roundComplete
 → Trace/Outline roundComplete → next round tự động (không cần grade)
 → Memory roundComplete → awaitingGrade → committing → next item | complete
 → pause (Viết tiếp / Kết thúc) hoặc recoverable load error
```
- Learn: Trace hiển thị mẫu mờ + nét hiện tại/animation; Outline toàn mẫu mờ không highlight ban đầu; Memory không mẫu, không glyph ở chip, tooltip, radical, accessible name, URL visible label hay trường nghĩa có glyph đáp án. Khi reveal/hint thì explicit assistance; chip slot chỉ số hoặc ô trống tránh lộ 一. Vòng đã hoàn thành có thể quay lại nếu muốn, không jump vào vòng khóa. Đổi mode không bypass grade/commit.
- Review: due learned bắt đầu Memory, đúng thì cập nhật SRS; sai/lộ mẫu → học lại theo policy. Không dùng queue source search/practice để tính due nếu không chủ đích.
- Practice All: bao gồm playable cards; new có thể học guided hoặc memory (chọn mặc định an toàn: new Trace; learned Memory), nhưng không tạo SRS khi chỉ luyện. Nếu user thực sự chọn Learn mới có chốt học. Endless: learned-only, shuffle vòng lặp, không lặp ngay nếu ≥2; cap/break theo nhu cầu, stop summary, không tạo due/credit giả.
- Từ ghép 你好: 1 thẻ, glyph 你 → 好 trong mỗi vòng (quyết định prior plan). Mỗi child có strokeIdx riêng; lỗi và hint per child, không hoàn thành thẻ trước đủ children/vòng. Render slot neutral ở Memory. Canonical glyph mapping theo script. Không count 你好 là hai thẻ chỉ do 2 glyph, trừ view metric ghi rõ “chữ đơn”.
- Chấm guided: Pointer Events capture, input coordinates chuẩn hóa theo bounding rect; validate hướng, thứ tự, độ dài/hình/vị trí dung sai; sai không tăng stroke. Sau ba sai liền cùng nét, chỉ gợi ý nét này (reset khi pass). Draw không chặn page ngoài board, cancel/up ngoài board an toàn. Bút S Pen only tùy chọn, default mouse/touch/pen hoạt động.
- Controls luôn cùng vùng: Xóa (reset vòng/nét theo spec, không xóa progress); Gợi ý nét tiếp theo; Xem mẫu / ẩn mẫu theo trạng thái. Nhãn riêng cho hành động hiển thị toàn chữ khác với hint. Không thêm nút “Xem lại” trùng với “Hiện mẫu” nếu cùng effect, có thể menu Help animation nếu khác.
- Menu Learn/Trace: “Đã biết chữ/từ này” (confirmation nhỏ, schedule next day nếu explicit); chỉ “Viết lại vòng này” khi có accepted ink nếu không dùng Xóa. “Không nhớ” chỉ khi Memory/Review/Practice test, không phải Trace. Meaning Recall optional: hide nghĩa trước test, giữ pinyin theo cấu hình, reveal meaning sau viết; riêng grade biết nghĩa/không biết, không nhầm với stroke.
- Tùy chỉnh bàn viết chỉ setting ảnh hưởng phiên hiện hành: writing mode, grid, thickness, pen only, leniency nếu sử dụng; thay màu ở Settings toàn cục. Có state source chung; thay đổi không reset progress/ink accepted. Tự chấm tự do: kiểm tra hiện nhưng disabled nếu chưa có mực; commit guard engine không chỉ UI. Không dùng true grade từ nội dung URL; auto-advance tôn trọng mode, không auto grade blank.
- Kết quả: chấm automatic từ data stroke, có nút confirm/override khi auto-advance off, chỉ round Memory cuối/Practice/Review. Nút Đúng nên là xác nhận kết quả, không “biến mọi hint thành perfect”. “Chưa đúng/Không nhớ” đưa relearn nếu phù hợp. Đừng dùng toàn bộ lỗi Trace/Outline để phạt Memory, vẫn log lỗi nét.
- Pause: nếu in-progress và đã làm ít nhất 1 item hoặc có draft meaningful, dialog “Tạm dừng phiên?” + số completed/total, “Viết tiếp”, “Kết thúc”; note unfinished not counted và policy resume rõ ràng. Nếu chưa vẽ gì, back trực tiếp về origin (mất draft rỗng không sao). Empty resume không thay session active Home. 
- Completion: khi queue hết, “Hoàn thành” + completed, accuracy verdict, stroke errors, time; “Xong” / “Nhóm tiếp theo” nếu hợp lý. Không còn “Viết tiếp” khi complete; reload/back hợp lệ, không dead board. Exit không tạo thêm lần chốt. Nếu 0 verdict hiển thị “Chưa có kết quả” chứ không 0%/100%.
- Reopen: restore accepted strokes, child, stage, errors, prior grade history; transient ink/pointer movement bỏ; đồng bộ draft với current commit version. Nếu data file lỗi, retry/skip missing explicit, không silently grade.

## G. Progress / streak / goal (F01, F17, F32)

Home goal card mở cùng component goal dialog (không cần đi trang trung gian mới chỉnh). Progress gauge/số lượng + target/hạn/day, số học unique, study time, streak. Today's Learn (count / target nếu có), Review (completed/due + empty), thẻ đã luyện/tg hôm nay, Most Missed sorted nếu >= 3 attempts theo quyết định cũ; nếu ít mẫu ghi “Cần luyện thêm để thấy thống kê” thay vì fake. Chi tiết history qua hồ sơ hoặc tap chỉ số cần thiết, không dashboard thứ hai.
- Goal by date: count positive, date today/future, tính pace từ remaining / study days (theo quyết định 04:00), khóa start, day count inclusive, no division by zero; no goal không hiển thị 0% gây hiểu sai. Cho đổi hoặc bỏ goal có xác nhận nhẹ; không reset learned.
- Goal per day: số >0; timezone local; hiển thị streak theo ngày đạt mục tiêu, không mặc định số lượt; có popup giải thích “Chuỗi ngày”, goal edit không rewrite lịch sử. 0 days hay “—” khi chưa có goal thống nhất ở header/Progress; không đồng nhất reset streak khi sai.
- History: 1 event/thẻ hoàn tất, mode, verdict, timestamp, lỗi, có thể xem chi tiết theo round. Không chứa event từ tutorial/demo; display timezone local theo format UI.
- Zishu progress/goal đã thấy trực tiếp (ảnh). Chưa test setting mục tiêu thực trên production: phải verify bằng fake clock/unit + e2e.

## H. Settings / profile / Help / backup / known / PWA (F04, F21–26, F29–31)

- Settings nhóm Appearance, Practice, Stroke appearance, General, About. Mỗi hàng có value + chevron hoặc switch/slider phù hợp; không thêm mô tả dài nếu tự giải thích. Theme (giữ tokens MíngQuán), background/accent/swap, mode (guided/free/self-check nếu có), leniency, group size, auto-pronounce, meaning recall, auto-advance; connected strokes chỉ expose khi engine/fixtures đáp ứng. Stroke type/width/animation nếu mode thực support, grid type; Pen Only và Hán Việt/bộ thủ là lợi ích riêng, giữ. Tắt cả nghĩa/Pinyin trong Memory cần cue tối thiểu hoặc mode phù hợp, tránh nhiệm vụ không có prompt.
- Language: VI/EN/ZH UI đầy đủ hoặc hide chưa dịch. Script giản/phồn ảnh hưởng glyph và deck/search, dữ liệu học không bị reset; biến thể được quản lý theo 05. Tất cả dialog (theme/appearance/mode/locale/script/source/license) close focus, persist, apply consistently. Audio fallback “Phát âm chưa khả dụng trên thiết bị này”; không bắt xin microphone.
- Profile: tên/avatar local optional, không auth. Menu có backup/history/known/help; không thêm settings trùng nếu gear có sẵn. Edit profile local-only; nếu giữ avatar image không gửi ra mạng. Privacy statement thật, attribution/license versions; không triển khai anonymous tracking vì reference có. 
- Known: Nhập văn bản / CSV/TSV; parser preview giống Custom; loại duplicate/invalid, classify learned / new / missing; dựa trên chính sách 05. Confirm counts, explicit “Đã biết” → SRS ngày mai, giữ advanced level. Cancel safe, no empty import, thể hiện import summary. CSV có mapping cột khi cần; UTF-8/quoted CSV/tab; preview no write.
- Backup: Export file + copy text; Import file/paste → parse schema/version → summary/confirm replace/merge theo policy → transaction → success. Lỗi parse/newer version không đổi store. Reset chỉ vùng cuối màn, yêu cầu xác nhận, không làm khi chưa backup/test profile. Nếu Copy fail cung cấp Download.
- PWA: data status ở Settings hoặc About, install nếu browser support (không giả button khi không support); offline note data từng gói đã cache, tải on-demand, retry; không quảng cáo 100% khi mới 1 package. 
- Help: giải thích 3 vòng, học/ôn, stroke order, Pen Only, gợi ý, ngày học, chữ đã biết và backup. Có link tutorial. Đưa hướng dẫn bút thuận & nhận diện về đây/giữa phiên; không tạo tab mới. Không thêm contact/feedback gửi ngoài nếu không được yêu cầu.

## I. Dialog checklist

| Dialog/surface | Entry | Close/confirm | Trạng thái cần kiểm thử |
|---|---|---|---|
| Onboarding lựa chọn | first-open | next/skip | saved, migrated user skip |
| Set preview + menu | tile | close, learn/view/practice | new/partial/all, missing |
| Catalog pin | FAB | close commits pin | loading, no match |
| Goal | card/edit goal | cancel/save | date/perday, invalid, reached |
| Session menu/settings | header | close/action | Trace/Outline/Memory, review |
| Pause/completion | back/end | resume only nonterminal, finish | 0, partial, complete |
| Edit meaning | tap meaning | save/cancel/reset | custom/fallback/hide |
| New folder / set | custom FAB | confirm/cancel | duplicate/invalid/missing |
| Rename / edit add-remove | editor | save/cancel | duplicate, empty, selected |
| Move / delete folder/deck | menu | confirm/cancel | empty/nonempty, progress preserved |
| Known text/file | known → import | preview, import | existing/duplicate/missing/invalid |
| Backup import / reset | backup | explicit confirm | format/version/atomic rollback |
| Theme/locale/script selectors | settings row | select/cancel | active check, persist |
| Streak info | streak chip | close | 0, ≥1, no goal |
| Data/source/license | settings/about | close | accurate version and scope |

Mọi dialog cần label nonempty, focus trap, Escape/close, return focus; confirm disabled nếu invalid; error hiện trong dialog, không mất input; keyboard mobile không che nút. Không tạo thêm dialog nếu không mang quyết định hay nội dung thực.
