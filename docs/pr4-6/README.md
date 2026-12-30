#MíngQuán 明全 — Kế hoạch triển khai PR4–PR6

**Bản 1.0 · 29/12/2026 · Đặc tả giao Codex, không phải biên bản nghiệm thu.**
Mục tiêu: chuyển từ phòng thử M2 thành ứng dụng học viết chữ Hán local-first có thể sử dụng hằng ngày, quản lý dữ liệu an toàn và viết tốt bằng chuột, ngón tay và S Pen. Tiếp nối [QA gốc](QA.md) và bộ PR1–PR3; không tạo dự án mới.

## 1. Cách đọc và giao việc

| Tài liệu | Nội dung |
|---|---|
| [VISUAL.md](VISUAL.md) | Ảnh thực tế MíngQuán trước sửa / Zishu và đặc tả thiết kế riêng |
| [PR4.md](PR4.md) | Lộ trình học, lịch ôn, mục tiêu, thống kê, các luồng và quy tắc nghiệp vụ |
| [PR5.md](PR5.md) | Danh mục, từ điển, bộ tự tạo, thư mục, đánh dấu đã biết, backup |
| [DATA-OFFLINE.md](DATA-OFFLINE.md) | Model, data pipeline, giấy phép, migration và PWA |
| [PR6.md](PR6.md) | Hiệu năng, viết nối, mode, nhận diện, bút thuận, đa thiết bị |
| [TESTS.md](TESTS.md) | Test T31 trở đi, fixture, ma trận, cổng nghiệm thu |
| [CODEX.md](CODEX.md) | Prompt thực thi, thứ tự commit, yêu cầu báo cáo |

Giải nén **cả thư mục** vào `docs/pr4-6/` trong repo (giữ liên kết ảnh tương đối). Giữ docs PR1–3 và Phase 00. Quy tắc: yêu cầu mới được duyệt > tài liệu này trong phạm vi PR4–6 > PR1–3 > QA > Phase 00. Không áp dụng quy tắc SRS mới hồi tố bằng chấm lại lịch sử.

## 2. Phạm vi và bằng chứng

- Reference [Zishu](https://zishu.vercel.app/) — khảo sát UI trực tiếp 29/12/2026, Settings hiển thị v1.4.1, viewport chụp tham chiếu 390×844. Hồ sơ thử có một mục đã biết và bộ Demo hai thẻ. Quan sát menu/dialog, mở nhóm học và tra cứu, không thực hiện xóa hoặc restore. Có ảnh chứng minh; không đọc triển khai nội bộ.
- MíngQuán [M2](http://localhost:5173/session/demo?item=m2-%E4%B8%80&stage=trace) — lần mở lại vẫn ở M2 Demo (1/11). 39 ảnh trong bộ (30 ảnh Zishu chụp mới, 9 ảnh MíngQuán baseline tái sử dụng từ lần QA PR1–3 ngày 29/12). Chưa có commit/source repo để kết luận tính năng nào đã merge. Không có ảnh của màn chưa thấy ở bản hiện tại; tài liệu ghi rõ “chưa có bằng chứng”, không dựng ảnh giả.
- Các yếu tố SRS, thuật toán nhận diện, cách nhập liệu, hiệu năng, offline, nhận dạng chữ và số liệu phiên là **yêu cầu thiết kế của MíngQuán**, không phải khẳng định thuật toán Zishu. Chưa chạy đồng hồ giả, restore, mạng offline production, S Pen thật hay benchmark. Các test ở đây là kế hoạch.
- Dùng ảnh đối chiếu chức năng và khả năng sử dụng. Không sao chép nguyên giao diện, assets, chữ/logo hoặc CSS Zishu. Giữ tiếng Việt, nhận diện Toàn Tự, UI riêng, và các ưu điểm hiện có: Hán Việt, lưới Mễ/Điền, Pen Only, Vite/React/TypeScript + Tailwind/SCSS (xác minh package hiện tại trước). Không đổi framework, không thêm backend/account bắt buộc.

## 3. Thứ tự thực hiện và gate

| PR | Chủ đề / mức độ | Phụ thuộc | Ước lượng 1 dev* | Gate chính |
|---|---|---|---|---|
| PR4 | Learning & SRS · P1 | PR1–3: chấm không rỗng, không lộ đáp án, transaction/draft, SessionShell | 6–9 ngày | Học thật và ôn qua ngày giả lập, không nhân đôi; goal đúng |
| PR5 | Library & Data · P1 | PR4: contract itemId, learned, SRS; PR2 DB migration | 9–15 ngày | Bộ riêng, tra cứu, catalog dữ liệu có nguồn; backup atomic; offline production |
| PR6 | Quality & Scale · P2 | PR4–5 xanh, engine/dataset đã chốt | 8–14 ngày | Baseline/after, regression, thiết bị thật, nối nét có dữ liệu kiểm chứng |

*Ước lượng đề xuất, không phải cam kết; cộng 2–4 ngày tích hợp xuyên PR. Chưa tính thời gian tìm/kiểm duyệt dữ liệu HSK, nghĩa Việt, giấy phép, thiết bị. Nếu chưa có HSK đủ thì phát hành gói đã kiểm duyệt với trạng thái rõ; không quảng cáo đủ HSK. PR6 có thể tách nhánh feature flag cho nối nét/nhận diện nếu chưa đủ corpus.

### Gate 0 trước PR4

- Chạy PR1–3 T01–T30, đọc repo thật, lập bản ánh xạ component/store/path/route hiện hành; lưu commit, package manager, dataset version. Nếu fail P0, sửa trước.
- Không lấy thẻ demo làm dữ liệu thật, không nâng tiến độ từ URL, không dùng localStorage mock thay DB thật. Chụp baseline bằng profile QA mới, không reset profile của người dùng.
- Dùng bộ fixture có ít nhất 10 thẻ đã kiểm duyệt, có 一, 十, 人, 大, 你, 好, 永, 你好, 学/學, 谢谢/謝謝. Mỗi thẻ có data đủ hoặc ca thiếu được khai báo. Fixture không phải HSK hoàn chỉnh.
- Chỉ mở UI khi chức năng tương ứng thực sự có dữ liệu và logic. PR4 có thể dùng fixture và nội dung đã licensed, PR5 mới mở catalog thật. PR6 không được làm hỏng trace/memory/SRS đã đạt.

## 4. Hợp đồng xuyên PR

- **Card/item** là một chữ hoặc từ. **Glyph** là từng chữ con; **stage** là Trace → Outline → Memory; **attempt** là một lần chốt thẻ, không phải nét hoặc vòng. 你好 là một card hai glyph. itemId ổn định xuyên deck, không key theo index/label.
- Một thẻ thuộc nhiều bộ không nhân đôi tiến độ. Từ 你好 không tự đánh dấu 你, 好 đã học riêng. Dùng biểu diễn giản/phồn được xác minh (xem DATA-OFFLINE); không chuyển đổi tùy tiện.
- Demo/Practice/Endless/tra cứu tự do/nhận diện tự do không tăng SRS hoặc số thẻ học mới. Tutorial thật và Learn/Review dùng hợp đồng PR2 và PR4; không chấm lần thứ hai vì click/auto/reload.
- Commit thành công rồi mới chuyển màn; cache và DB thiếu hoặc lỗi không được hiểu là số 0 hoặc “Đã ôn hết”. Không tự động sync dữ liệu ra ngoài.
- Không nạp toàn bộ tệp nét chữ vào bundle; tách static packs, data loader và tiến độ. Đặt giới hạn trước khi triển khai trên mobile.

## 5. Định nghĩa hoàn tất

Tất cả test bắt buộc cho từng PR và T01–T30 liên quan PASS trên commit merge; lỗi P0/P1 = 0; typecheck/lint/test/build thành công; ảnh trước/sau và log test có metadata; block phải ghi cụ thể (không đánh PASS). Release notes nêu tính năng/gói/chế độ chưa hỗ trợ; thiết kế offline và recovery phải nghiệm thu bằng production chứ không chỉ Vite dev.
