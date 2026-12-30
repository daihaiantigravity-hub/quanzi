# Hướng dẫn giao việc cho Codex

Có thể dùng đoạn sau làm yêu cầu mở đầu khi đã đặt thư mục tại docs/phase-00.

> Triển khaiMíngQuán 明全 theo docs/phase-00/README.md. Đọc HANDOFF, DELTA, DOMAIN, DESIGN, USER_FLOWS, ACCEPTANCE và GAPS. Kiểm tra mã nguồn và hướng dẫn repository trước khi sửa. Hoàn thành M1 và M2 trước. Dùng React TypeScript Vite, Tailwind v4 tách SCSS Modules. Mặc định UI tiếng Việt. Viết code chạy được, kiểm thử, build và báo kết quả theo ID. Không ghi đè dự án có sẵn. Dùng ảnh JPG để đối chiếu bố cục, không dùng ảnh làm giao diện. Chưa có dữ liệu hợp lệ thì báo thiếu thay vì tạo nghĩa giả. Không cài thống kê. Ghi rõ phần chưa kiểm thử trên thiết bị thật.

## Thứ tự giao việc

| Mốc | Đầu ra | Mốc kiểm tra |
|---|---|---|
| M1 | Nếu repo chỉ có tài liệu, tạo scaffold Vite trong thư mục tạm rồi gộp mã vào gốc, giữ nguyên docs và Git. Nếu đã có ứng dụng, tích hợp tại chỗ. Tạo AppShell, SessionShell, token, i18n và test runner | Build, typecheck, lint, deep link cơ bản |
| M2 | Adapter stroke, dữ liệu nét cục bộ cho 10 chữ, grid, Pointer Events, chống cuộn, ba vòng | T21–22, 31, 34 và checklist M2 cũ. Báo riêng S Pen chưa thử |
| M3 | Component chung, modal, drawer, sheet, menu, layout dọc/ngang | So ảnh HOME-055/106, SET-013/104, WRT-099. T32 |
| M4 | Máy trạng thái phiên, từ ghép, gợi ý và sửa điểm | T08–10, 14, 18, 20, 23–24 |
| M5 | Dexie, migrations, SRS, transaction chấm, đồng hồ giả lập trong test | T26–27, 33, 37–40 |
| M6 | Onboarding, Home, bộ dựng sẵn, bộ riêng và nhóm | T01–02, 06–13, 36 |
| M7 | Tra cứu, định nghĩa riêng, dữ liệu có nguồn | T15–19 |
| M8 | Progress, mục tiêu, hồ sơ, drawer, cài đặt | T03–05, 25 |
| M9 | Backup, khai báo chữ đã biết, offline | T28–30, 35 |
| M10 | E2E, accessibility, hiệu năng, build production | Chạy lại toàn bộ và lập danh sách phần chưa đạt |

Sau M10, lập backlog riêng cho Phase 12 trong kế hoạch ban đầu về nhận diện, phân biệt chữ và bài bút thuận. M1–M10 là mã milestone, không ánh xạ theo số Phase.

## Route gợi ý cho MíngQuán

/home, /sets, /sets/:id, /sets/:id/groups/:group, /sets/:id/edit, /search, /session/:id, /progress, /profile, /history, /backup, /known, /help, /settings. Root điều hướng theo trạng thái onboarding. Giữ dialog trong ngữ cảnh trang. Back đóng overlay trước và khôi phục bộ lọc, cuộn, focus. Đây là route thiết kế mới.

## Báo cáo từng mốc

Liệt kê tệp thay đổi, cách chạy, ID test đạt, thất bại và chưa chạy, ảnh đối chiếu, quyết định khác tham chiếu và lý do. Chỉ gắn nhãn hoàn thành khi có bằng chứng. Không đưa dữ liệu giả lập vào bản phát hành.
