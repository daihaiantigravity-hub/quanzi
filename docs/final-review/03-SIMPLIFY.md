# 03 · Tinh giản thiết kế và phạm vi

Mục tiêu: người học hiểu ngay việc tiếp theo là học hoặc ôn, vào bảng viết nhanh; chất lượng UX hơn số lượng route. MíngQuán có nhận diện riêng, không lấy màu/font/icon/layout Zishu làm pixel-perfect spec. Dùng ảnh chỉ nhằm minh họa thứ bậc thông tin và flow.

## Quyết định hiển thị

| Thành phần | Quyết định | Lý do/đích đến | Nghiệm thu |
|---|---|---|---|
| Home phiên bản đã giản lược | KEEP | Home 3 khối thiết yếu + mục tiêu/recent | Không khôi phục menu nhận diện/bút thuận/offline/demo cũ |
| Học mới/ôn | FIX | Không mất CTA học khi no due (F01) | 1/13 learned còn 12; CTA học vẫn hiện |
| Thẻ Endless | KEEP | Luyện nhớ nhanh | 0 learned disabled, >0 vào trực tiếp |
| Standalone flashcard nhận diện | HIDE / DEFER | Meaning Recall trong session nếu muốn nhớ nghĩa; chữ đã biết/tra cứu hỗ trợ nhận mặt | Không route tab chính, không xóa dữ liệu cũ |
| Trang quy tắc bút thuận | MERGE | Hướng nét, gợi ý, Help | Có ngay trong bài viết; không mở màn separate bắt buộc |
| Demo M2 / playground / corpus / flags | DEV ONLY | Các screen khác đã được cắt khỏi Home hiện tại | Chỉ dev/QA entry, production nav không thấy |
| Tìm kiếm | FIX | vào học/luyện một click, bảo toàn query | Bỏ modal bắt buộc; detail optional nếu thực sự cần |
| Dialog chọn bộ | KEEP | preview rất hữu ích; không duplicate deck pages | Từ preview vào group, primary 1 CTA |
| Bộ HSK Cơ bản riêng hàng | REORGANIZE | Pinned cards chung grid hoặc phân vùng nhỏ | Không dàn một hàng chỉ một tile nếu desktop |
| HSK counts | VERIFY | HSK version & data source riêng | Không sửa số hardcoded theo Zishu |
| Settings “Hiện ...” | KEEP / GROUP | Pinyin, nghĩa, Hán Việt, bộ thủ có ích | 1 state, đúng stage; không xây panel thừa |
| Chỉ nhận bút, lưới, kiểu mực | KEEP | Phù hợp tablet S Pen của người học | UI gọn, bút-only off mặc định, không chặn mouse nếu không bật |
| Chip vị trí chữ | KEEP for compounds | Trợ giúp tiến độ 你/好; single card chỉ nếu có thông tin | Không lộ đáp án Memory; với 1 glyph có thể không chip |
| Nét n/m, error, checkmark, status | REDUCE | Chỉ một vùng feedback rõ; đừng lặp 3 indicator | Bàn không nhảy khi feedback; khi sai hiển thị hint đúng chỗ |
| Bộ thủ/phân tích/Hán Việt | KEEP optional | Riêng giá trị tiếng Việt | Secondary, ẩn trước khi recall; không lặp glyph-radical giống nhau vô ích |
| Menu “Không nhớ” ở Trace | REMOVE FROM TRACE | Không phải bài nhớ | Chỉ xuất hiện khi Memory/Review test |
| “Viết lại vòng” và “Xóa” | MERGE nếu cùng effect | Xóa round rõ ràng, không làm mất lịch sử | Một action, undo/reset documented |
| Next Step / Show All tương đương | CLARIFY | Gợi ý một nét vs xem toàn mẫu, hỗ trợ khác nhau | Không bấm hint mà auto chấm thuộc |
| Progress/Streak/History | KEEP & clarify | Tách unique learned, verdict, error, study time | Không chart trang trí, chi tiết lịch sử reachable |
| Backup | KEEP | local-first cần chuyển origin/device | File/text & validation; technical details chỉ khi cần |
| Dữ liệu offline badge | FIX | “Đã sẵn sàng” phải theo coverage | Chỉ thông báo gói đã cache; error/retry |
| Authentication, server DB, leaderboard, notifications/analytics | OUT OF SCOPE | Không hữu ích mục tiêu hiện tại; privacy & local-first | Không thêm |
| Zishu telemetry prompt | NO IMPLEMENT | Không có yêu cầu telemetry | Privacy factual, không gửi counts |
| Animation, fancy themes, connected strokes | DEFER nếu chưa đủ QA | Không thay engine để bắt chước giao diện | Chỉ bật khi accuracy & performance pass |

## Thiết kế đáp ứng & interaction

- Nền giấy ấm, mực tối, một accent riêng MíngQuán (giữ token hiện có hoặc chỉnh có lý do); contrast AA, viền nhẹ, text secondary đủ tương phản. Typography UI dễ đọc VI/EN/ZH, glyph chữ Hán được cấp quyền riêng. Không copy logo, màu tuyệt đối, icon hay assets Zishu.
- Home/Settings/Progress khung tập trung 560–760px tùy screen; Sets, catalog, group dùng fluid container lớn hơn (ví dụ max 1280px). Auto-fit cột library min 180px desktop, mobile min 140; nhóm min 260px desktop, 1–2 mobile, card từ ghép min 120. Không hardcode số cột theo screenshot. Giữ gap 12–20/24, tablet responsive. Tránh một cột 51 nhóm khi có chỗ.
- Desktop viết: board tối ưu 420–520px theo available viewport, panel cue bên phải theo flow, thông tin chính (pinyin, nghĩa) gần controls, tránh khoảng cách quá xa; dark/light contrasts. Mobile portrait: header → cue → board → controls → grade; tablet landscape hai cột; small heights thu gọn secondary. Target board ≥ min(350px, availableWidth minus padding) tại 390×844; ratio 1:1, tâm không nhảy quá 4px giữa stages/grade ở cùng viewport, không bắt buộc replicate exact kích thước Zishu. 
- CSS dùng Tailwind + SCSS design tokens hiện tại. Board geometry tách khỏi layout; ResizeObserver, pointer transform DPR; canvas/surface not stretch. 100dvh safe areas, nav không che nội dung, sticky footer không che board. Page được scroll khi thiếu chiều cao, touch-action none chỉ drawing surface.
- Button/icon ≥44 CSS px hit area, selected/focus state visible; keyboard navigation & dialog trap; ARIA localized, không lộ target hidden. Nếu native date hiển thị locale khác, label hoặc date summary vi-VN rõ.
- Không filler badge, decorative numbering, nhiều tiêu đề lặp, warning kỹ thuật. Empty ngắn + actionable. Loading skeleton và error retry có nghĩa; offline “Đã tải x/y”, tránh chớp số 0.
- Giảm path interaction: search result 1 click tới board; start learn Home 1; known nhập 2–3; goal card 1 tới dialog; bộ preview là một bước có ích; back không mất ngữ cảnh. 
- Test ảnh trước/sau desktop 1363×936, mobile 390×844, tablet 800×1280 / 1280×800; không screenshot-diff pixel với bên thứ ba. Phải nhìn rõ hierarchy và hoàn thành luồng, không chỉ đẹp. Không tạo logo/assets từ nguồn đóng.
