# MíngQuán · 全字 — Bộ đặc tả hoàn chỉnh cuối cùng (Zishu-Parity + Safety Core)

**Ngày chốt**: 29/12/2026 · **Đối chiếu trực tiếp**: MíngQuán production preview (`http://localhost:4173/`) ↔ **Zishu v1.4.1** (`https://zishu.vercel.app/`, 390×844 & 1100×660).

## 1. Vì sao có bộ tài liệu này?

Sau khi hoàn thành PR1–PR6 theo hướng kỹ thuật, bản MíngQuán hiện tại chạy đúng lõi lưu trữ và bảo vệ chấm điểm nhưng **gây lạ lẫm khi sử dụng** vì ba nguyên nhân chính:

1. **Dư tính năng & liên kết không có trong Zishu** đặt ngay ngoài Trang chủ và Cài đặt (`Nhận diện`, `Bút thuận`, `Phòng thử`, `Gói ngoại tuyến`, `Khai báo đã biết`, `Sao lưu`, mô tả kỹ thuật `SHA-256`, `TP/FP`, `connectedStrokesV1`, `schemaVersion`, `M2`, `PR6`).
2. **Thiếu các lớp điều hướng & dialog cốt lõi tạo nên cảm giác quen thuộc của Zishu**: Avatar + **Menu trượt trái (Drawer)**, **Hồ sơ**, **Trợ giúp**, **Lịch sử luyện** tách riêng, **Nút lửa Streak** + dialog thông tin, **Modal xem nhanh bộ chữ (Set Preview)**, **Modal xem nhanh chữ (Character Preview + nút loa + nhãn Đã học)**, màn **Xem tất cả (`Ẩn/Hiện nhóm`)**, **trình sửa bộ 2 tab `Thêm / Xóa`**, **FAB tìm bộ dựng sẵn / FAB `+` tạo bộ-thư mục**, **dialog `Sửa nghĩa riêng`** khi chạm dòng nghĩa trong bài viết, **vòng mục tiêu** ở Home & Progress.
3. **Trộn thông báo kỹ thuật vào UI người học**: các đoạn giải thích giấy phép HSK, giới hạn lưu trình duyệt, thuật toán SRS và câu báo debug hiển thị trực tiếp trên màn hình chính.

> **Nguyên tắc vàng của bản cuối (Authoritative Rule):**
> **Trải nghiệm quen thuộc như Zishu** (tối giản, nền giấy ngà, mực đen, phân cấp lộ trình rõ ràng, không chữ kỹ thuật thừa) **+ Lõi an toàn của MíngQuán** (không chấm bảng trắng, không lộ đáp án Memory, lưu IndexedDB bền vững, SRS chính xác, tiếng Việt mặc định, giữ tùy chọn **Hán Việt** và **Chỉ nhận bút S Pen** gọn gàng trong Cài đặt).

## 2. Thứ tự ưu tiên tài liệu

Từ thời điểm này, **chỉ dùng `docs/final/` làm chuẩn triển khai chính** cho Codex:

1. [README.md](README.md) — Mục lục & nguyên tắc tổng thể (file này).
2. [AUDIT_DIFF.md](AUDIT_DIFF.md) — Báo cáo đối chiếu thực tế MíngQuán `localhost:4173` vs Zishu `v1.4.1` (Thiếu / Lệch luồng / Thừa / Ngôn từ kỹ thuật).
3. [CUT_LIST.md](CUT_LIST.md) — Danh sách cắt bỏ, ẩn gọn, di chuyển vào Drawer và giữ lại (ánh xạ thẳng tới từng file trong `src/`).
4. [SCREENS.md](SCREENS.md) — Đặc tả từng màn hình, bố cục dọc `390×844` & ngang `1100×660`, nhãn tiếng Việt.
5. [DIALOGS_MENUS.md](DIALOGS_MENUS.md) — Toàn bộ dialog, bottom sheet, popover, drawer và quy tắc bàn phím/focus.
6. [FLOWS.md](FLOWS.md) — 11 luồng thao tác đầu-cuối khớp với Zishu.
7. [SETTINGS.md](SETTINGS.md) — Bảng Cài đặt đầy đủ, rõ mục bật thật vs mục ẩn cho đến khi sẵn sàng.
8. [DATA_AND_SRS.md](DATA_AND_SRS.md) — Mô hình dữ liệu `quanzi-db`, SRS, backup và PWA ẩn dưới nền.
9. [ACCEPTANCE.md](ACCEPTANCE.md) — Checklist nghiệm thu cuối (`Z01–Z35` + `S01–S15`).
10. [CODEX_PROMPT.md](CODEX_PROMPT.md) — Prompt thực thi theo 4 đợt (Phase A → D) để Codex làm thẳng không bị lan man.

*Lưu trữ lịch sử*: `docs/phase-00/` (87 ảnh chụp Zishu gốc làm bằng chứng đối chiếu), `docs/pr1-3/`, và `docs/pr4-6/` (bằng chứng kỹ thuật PR1–PR6) được giữ nguyên để tham chiếu ảnh & kiểm toán nguồn gốc — không dùng các quyết định cũ trong đó để ghi đè `docs/final/`.

## 3. Khác biệt bản quyền & dữ liệu cần trung thực

- **Không sao chép** tên thương hiệu, logo, bìa, CSS gốc hoặc kho dữ liệu HSK chưa được cấp phép của Zishu.
- Dùng tên **MíngQuán · 全字**, dữ liệu nét cục bộ `public/data/characters/` (`hanzi-writer-data` / Make Me a Hanzi) và thông báo nguồn gốc tại **Cài đặt → Nguồn dữ liệu / Giấy phép**.
- Hiện kho khởi đầu có **20 chữ xác minh (13 thẻ học, 22 mục từ điển)**. Chưa có kho HSK 1–9 đầy đủ → chỉ hiển thị bộ thực sự có dữ liệu (ví dụ `Cơ bản`), **không tạo 6 bộ HSK giả** để trông giống ảnh Zishu.
- Khi cần thêm bộ HSK 1–9 / CC-CEDICT / nghĩa Việt đầy đủ, chỉ nạp qua ETL (`scripts/build-data-packs.mjs`) sau khi xác minh nguồn & giấy phép.
