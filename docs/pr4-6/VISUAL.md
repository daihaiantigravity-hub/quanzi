# Đối chiếu giao diện & luồng thao tác

**Nguồn ảnh:** Zishu được chụp trong lượt khảo sát 29/12/2026 (390×844, UI English, v1.4.1 hiện tại Settings); ảnh MíngQuán từ QA PR1–3 cùng ngày, viewport ghi trong QA (một số screenshot bị trừ bề rộng scrollbar). Đây là ảnh thực tế, không phải mockup kết quả sau sửa. Desktop/tablet chưa chạy đầy đủ trong lượt này. Không dùng ảnh làm mẫu pixel-perfect hoặc assets triển khai. Nếu mở MíngQuán ở commit mới, Codex cần chụp lại cùng trạng thái để xác nhận delta.

## Quy tắc chung cho thiết kế MíngQuán

MíngQuán có thể dùng tinh thần tập trung vào chữ, tối giản và ít distraction, với nhận diện riêng: giữ logo 全/MíngQuán của dự án, chủ đạo trắng / xám ấm sáng, mực than, accent ngọc trầm riêng (đề xuất #176B60, text #202B29, nền #F7F8F5, line #DDE5DF; kiểm contrast), trạng thái sai #B42318 có text. Tiếng Việt, Hán Việt có nguồn. Typography đề xuất font UI sans hiện có + font CJK local hợp phép, không copy font/logo/bìa của reference; 8/12/16/24/32 spacing, radius 12 hoặc theo token hiện tại. Tối giản thông tin phụ, không badge Phase/Debug trên màn thật. Tạo layout riêng của MíngQuán bằng component chung; không đo và sao chép toàn bộ hình dáng, màu, vị trí Zishu.

Mobile: bottom nav 3 mục có label; desktop với điều hướng gọn dạng thanh trái và content max-width phù hợp, không kéo full bề rộng chữ. Settings section page, dialogs có keyboard, focus restore, safe area; nút chính có nhãn. Session là ngoại lệ: board lớn, bỏ navigation chính; giữ layout PR3. Nguyên tắc text hierarchy: một page title, count / state rõ, CTA cụ thể; empty/loading/error riêng. Nhấn vào mục nào thì phải có flow thực.

Các ảnh trong bảng phía dưới liên kết tới file độ phân giải gốc. Ảnh Zishu chỉ chứng minh hành vi thấy được; “đề xuất” là target MíngQuán, không phải UI của Zishu.

## V01 · Home — PR4 (L01)

| MíngQuán baseline | Zishu hôm nay |
|---|---|
| ![Q Home M2](images/q-baseline-home.jpg) | ![Z Home](images/z46-home.jpg) |

**Delta:** Q đang ưu tiên banner offline 10/10 JSON, phòng thử M2 và lưới glyph thử; Z ưu tiên All caught up/goal, Endless, search, Recent Sets. Q cần ưu tiên việc học thật trước tiên, giữ nút demo ở dev tools.
- Bỏ khỏi Home: Phase 01–02, M2, mã test, nhãn offline sai. Không xóa dev route.
- Vùng đầu “Hôm nay”: trạng thái deadline/ôn, số lượng đến hạn + pending/blocked; primary CTA “Ôn X thẻ” hoặc “Học tiếp”, không nút ôn khi 0. Một daily progress line x/y.
- Vùng thứ hai: draft tiếp tục học + deck gần nhất. Tra cứu và luyện thêm dưới dạng link/tiles phụ, không dùng bề mặt giống hệt reference. Bộ gần đây compact list; empty nhắc chọn bộ, không fake data.
- **Nghiệm thu**: empty, due>0, due=0, blocked, resume, DB error. T31/T37/T39.

## V02 · Deck preview → group → learn — PR4/5 (L02, C01)

| MíngQuán baseline (chưa có bằng chứng nhóm thật) | Zishu danh mục |
|---|---|
| ![Q bộ chữ M2](images/q-baseline-sets.jpg) | ![Z Built-in](images/z46-back2.jpg) |

| Z preview | Z danh sách nhóm | Z nhóm có 1/10 đã biết |
|---|---|---|
| ![HSK1 preview](images/z46-preview.jpg) | ![Groups list](images/z46-back1.jpg) | ![Group one](images/z46-group-current.jpg) |

**Quan sát:** Preview HSK1 ghi 300 cards và “2025 syllabus”, nút Learn group 1 / View All / Practice; Group 1 có 10 cards, 一 nền khác vì đã học. Learning Mode mở 9 thẻ, Practice All nút khác, Next Group. Đây là số của profile QA, không phải tổng dữ liệu MíngQuán.
- Target: header deck + source/version, tiến độ bằng x/y & progress bar nhỏ, nút “Học tiếp”. Preview card và list nhóm có trạng thái, gắn nhãn “Còn 9 thẻ mới”, Learn 9 / Practice 10.
- Card grid khác biệt: typography chữ ưu tiên, pinyin/meaning dưới, marker text học/đã biết/thiếu nét; không dùng bìa chữ calligraphy cỡ lớn như reference. Giữ Back + breadcrumb desktop; group end CTA.
- Group đã hết new → CTA Luyện, không mở session rỗng. Pack chưa tải hoặc thiếu glyph nêu lý do.
- **Nghiệm thu**: T32, T49–52, T58. Nhóm HSK chỉ xuất hiện nếu dữ liệu/trạng thái đúng.

## V03 · Bài học thật & action đã biết — PR4/6 (L03/04/06)

| MíngQuán baseline Trace | Zishu Learn vào thẻ mới thứ nhất (1/9) | Zishu menu |
|---|---|---|
| ![Q Trace](images/q-baseline-trace.jpg) | ![Z Learn 1/9](images/z46-learn-entry.jpg) | ![Z I already know this](images/z46-learning-menu.jpg) |

| MíngQuán Memory / self-check baseline | MíngQuán summary baseline |
|---|---|
| ![Q tự chấm](images/q-baseline-self.jpg) | ![Q summary](images/q-baseline-summary.jpg) |

| Q Memory baseline | Q grade baseline |
|---|---|
| ![Q Memory](images/q-baseline-memory.jpg) | ![Q grade](images/q-baseline-grade.jpg) |

**Delta:** Q còn bộ chọn 11 chữ, mode chips và diagnostics; đây là demo không phải bài thật. Z có bước, header, board lớn, controls, menu riêng. Reference không chứng minh toàn bộ grading. Q cần giữ bố cục PR3, bỏ demo strip trong Learn/Review, mục tiêu board lớn ổn định, tooltip/nút không rò chữ Memory.
- Thể hiện “Học • 1/9”, nhãn vòng trực quan Tô / Khung / Nhớ, vị trí glyph ẩn trong Memory bằng placeholder rỗng. Nút “Gợi ý nét” và hành động “Xem mẫu” phân biệt, full reveal có confirm/assisted policy; không chấm Trace/Outline.
- Menu riêng “Tôi đã biết” (manual declaration, confirm), “Bỏ qua”, “Tạm dừng”. Review có nút Không nhớ ngay, self-check Kiểm tra khóa nếu trống. Summary card count khác attempts/errors và chưa chốt.
- **Nghiệm thu:** T33–45, plus PR1–3.

## V04 · Progress, mục tiêu, lịch sử — PR4 (L05)

| MíngQuán baseline | Zishu Progress |
|---|---|
| ![Q Progress](images/q-baseline-progress.jpg) | ![Z Progress](images/z46-progress.jpg) |

| Z mục tiêu theo hạn | Z mục tiêu theo ngày |
|---|---|
| ![Z By Date](images/z46-goal.jpg) | ![Z Per Day](images/z46-goal-day.jpg) |

**Delta:** Q báo chưa IndexedDB/SRS, các số 0 không phân biệt rỗng. Z có mục tiêu vòng gauge, Goal Edit, Learn/Review, Most Missed. Q không cần copy gauge; dùng thanh ngang mục tiêu, text x/y + số học mới/ngày, dự kiến tiến độ, mục tiêu có hiệu lực ngày nào. 
- Hai nhóm metrics Học mới và Ôn hôm nay; streak theo ngày đủ mục tiêu, time active, lịch sử list. Most Missed hiển thị n/m attempts đủ dữ liệu + luyện lại. Không show 0% khi denominator 0.
- Dialog có radio/tab Theo ngày/Theo hạn, input số, datepicker, validation, Cancel, Save; mobile không bị bàn phím che footer. Error không tự đóng.
- **Nghiệm thu:** T46–48; timezone clock T36–43.

## V05 · Catalog bổ sung — PR5 (C01)

| Q baseline dùng M2 như V02 | Z thao tác tìm thêm bộ |
|---|---|
| ![Q chưa có catalog HSK](images/q-baseline-sets.jpg) | ![Z thêm catalog](images/z46-search.jpg) |

Quan sát reference hiện “Search additional sets to add...” với dấu chọn; đây **không phải tra từ**. MíngQuán phân biệt “Tìm bộ” với “Tra chữ/từ”. Màn thư viện có filter HSK mới/cũ/chủ đề/viết tay, source và download state. Dùng CTA thêm/pin bộ, hiển thị status gói; không hardcode 300/197/... từ ảnh. T49–52. 

## V06 · Custom / tạo / menu — PR5 (C03)

MíngQuán baseline V02 chỉ thấy thông báo thư viện cá nhân để sau; không có ảnh giao diện Custom hiện tại. Không gán kết luận về code chưa khảo sát.

| Z Custom | Z Create menu | Z Create Custom Set |
|---|---|---|
| ![Custom set](images/z46-custom.jpg) | ![Create Folder/Set](images/z46-create-menu.jpg) | ![Create Custom Set](images/z46-create-set.jpg) |

| Z menu quản lý | Z Add | Z Remove |
|---|---|---|
| ![Custom menu](images/z46-custom-menu.jpg) | ![Edit add](images/z46-edit.jpg) | ![Edit remove](images/z46-remove.jpg) |

**Thay đổi chi tiết đề xuất (không sao chép modal):**
- “Bộ của tôi” header + Tạo bộ primary/Tạo thư mục secondary. Empty CTA; tree/breadcrumb; menu riêng rename/di chuyển/xóa. Folder dialog tên + parent. Không có màn empty hiện tại để chụp so sánh 1:1.
- Create là 2 bước nhập → xem trước. Form tên, mode từ/từng chữ, textarea, count; Preview list gồm trạng thái và lỗi; CTA Lưu X thẻ, cancel/back. Không chỉ Create disabled mà không giải thích tại sao.
- Edit list giữ count; Add mở form import; Remove chọn row chọn tất cả trong filter, sticky action bar và confirm. Progress còn giữ sau remove/delete. Set/cardIds không đổi khi rename.
- T58–63. Quan sát được các menu, không chạy xóa hoặc commit tạo trong đợt khảo sát; folder flow là đề xuất.

## V07 · Tra cứu (PR5 C02)

Q Home V01 không có CTA tra cứu đã quan sát, chưa có ảnh search. Z vào từ Home.

| Z empty search | Z ni hao kết quả | Z tap 你好 → bài viết |
|---|---|---|
| ![Z tìm từ trống](images/z46-dict-trans.jpg) | ![Z ni hao](images/z46-dict-results2.jpg) | ![Z Search Results writing](images/z46-dict-detail.jpg) |

- Z tìm chữ/pinyin/English + learned filter. “ni hao” trả 你好 và một mục dài hơn; bấm 你好 mở thẳng bài viết. Q nên có detail trung gian rõ ràng, tra nghĩa Việt tùy có nguồn, lựa chọn Luyện / Học / Thêm vào bộ; không tự ghi tiến độ.
- Search input sticky, debounce phù hợp IME, × clear, filter, results compact, exact match ưu tiên, status nguồn nghĩa/missing glyph. Back giữ query. Khi dataset chưa tải, CTA tải data chứ không zero results.
- T53–57.

## V08 · Profile / đã biết (PR4 L06, PR5 C04)

| Z Profile menu | Z Mark as Learned | Z import options | Z text input |
|---|---|---|---|
| ![Z profile](images/z46-back3.jpg) | ![Z known](images/z46-known.jpg) | ![Z known choices](images/z46-known-menu.jpg) | ![Z paste known](images/z46-known-text.jpg) |

Q chưa có bằng chứng màn import known. Thiết kế Settings/Progress link **Chữ tôi đã biết**, không lẫn với backup; preview số mới/trùng/invalid/thiếu glyph, text vs CSV/TSV cột, confirm rõ không tạo điểm viết. Group và session menu gọi cùng domain command. T44 và T64–65.

## V09 · Backup / restore (PR5 C05)

![Z Data Backup](images/z46-backup.jpg)

Q chưa có ảnh màn Backup. Z có Export Download/Copy text, Import file/paste, Danger Zone. Không xác minh hành vi restore/delete.
- Layout MíngQuán tách 2 khối “Sao lưu” và “Khôi phục”; reset ở cuối khu riêng, lock khi restore in progress. Thêm preview và confirmation, version/time/current/import counts, dependency packs, warning thay thế; không sao chép dialog reference.
- Nghiệm thu corrupt/future schema/rollback/roundtrip và no data deletion (T66–68). Không chụp ảnh dữ liệu cá nhân.

## V10 · Offline và cài đặt (PR5 C06)

| Q baseline thông báo 10/10 | Z profile có Install |
|---|---|
| ![Q local JSON](images/q-baseline-home.jpg) | ![Z Install Zishu](images/z46-back3.jpg) |

Không có bằng chứng thử offline thực trong hai ảnh. MíngQuán cần màn tải gói riêng quản lý capacity, versions, progress, failed/cancel, missing/installed, cài app khi hỗ trợ; test production (T69–72). Không gắn label “offline” với chỉ số 10 JSON. 

## V11 · Cài đặt, writing modes — PR6

| Q baseline mode chips trong bài | Z Settings | Z mode choices |
|---|---|---|
| ![Q chips](images/q-baseline-trace.jpg) | ![Z practice settings](images/z46-session-settings.jpg) | ![Z 3 writing modes](images/z46-modes.jpg) |

Từ ảnh Q và QA có 3 mode, leniency, Pen Only, grid, Hán Việt; chưa xác minh tác dụng mọi config. Giữ Pen Only & Hán Việt; chuyển mode chips khỏi board sang settings/panel, radio labels tiếng Việt, mô tả khi nào chấm. Chỉ hiện settings thực sự hiệu lực và lưu. UX settings dùng nhóm riêng với switch/list/slider. Self-check check always visible/disabled đúng. T73–80.

## V12 · Connected strokes, animation, script — PR6

| Z practice lower | Z Connected Strokes dialog | Z general |
|---|---|---|
| ![Z lower settings](images/z46-settings-lower.jpg) | ![Z connection presets](images/z46-connected.jpg) | ![Z general settings](images/z46-settings-final.jpg) |

**Khoảng cách Q:** chưa có bằng chứng engine nối nét hay animation presets có tác dụng. 4 mức UI quan sát được, không kết luận logic matching. Implement theo PR6 feature flag, default Off vì trọng tâm bút thuận; mode thiếu test không bật. Settings group size 5..30, stroke width visual-only, reduced motion; script và data version pin trong session. T81–84. Kiểm cả trên bút thật, không giả screenshot kết quả matcher.

## V13 · Nhận diện / quy tắc bút thuận / desktop — PR6

| MíngQuán wider baseline |
|---|
| ![Q landscape demo](images/q-baseline-wide.jpg) |

Q đang demo hướng/nét thứ tự, có cấu tạo; không thấy một luồng nhận diện mặt chữ độc lập hoặc bài học quy tắc đầy đủ. Không có ảnh tương ứng đã khảo sát của Zishu; đây là **bổ sung nguyên bản của MíngQuán**, không tuyên bố Zishu có các màn này.
- Màn nhận diện: prompt chữ lớn hoặc pinyin/nghĩa, 2–4 lựa chọn rõ, phản hồi sau chọn, luyện lại & CTA luyện viết; riêng biệt với SRS.
- Màn bút thuận: chữ + animation board, số nét, play/pause/step/speed, nội dung quy tắc + ví dụ có nguồn. Desktop hai vùng; mobile board trên controls, không tràn.
- Không làm bố cục như reference; giữ identity. T85–90.

## Evidence checklist Codex cần bổ sung

Chụp mỗi flow trước/sau trên cùng commit, viewport 390×844 và 1100×660, thêm 360×800, 768×1024, 1440×900, có trạng thái empty, valid, error, hidden/active. File pattern `prN-Txx-state-viewport-before.png` và `after.png`; commit, test profile/fixture, version app và data, URL, expected/actual. Ảnh chỉ chứng minh UI, cần logs của DB/test/caches cho SRS, backup, offline và benchmark. Không tạo fake screenshot cho tính năng chưa chạy.
