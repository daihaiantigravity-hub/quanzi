#MíngQuán 明全 · Kế hoạch triển khai PR1–PR3

**Mục tiêu bàn giao** — Người mới mở ứng dụng, viết 一 đủ ba vòng, tới Bộ chữ, xem một kết quả thật và mở lại sau F5. Phòng thử M2 vẫn dùng được và không làm thay đổi tiến độ học.

## Điểm bắt đầu

1. [So sánh bằng ảnh](VISUAL.md) — 18 ảnh mới, chỉ rõ phần giữ, bỏ, di chuyển.
2. [PR1 · Chấm điểm và bảo vệ đáp án](PR1.md) — Q04, Q05, Q09, Q10.
3. [PR2 · Lưu phiên và thống kê](PR2.md) — Q14–16, Q20.
4. [PR3 · Luồng học và giao diện](PR3.md) — Q08, Q11–13, Q17–19.
5. [Kiểm thử hồi quy](TESTS.md) · [Prompt giao Codex](CODEX.md) · [Báo cáo QA gốc](QA.md).

## Nguyên tắc

- Đây là đặc tả sửa, chưa phải kết quả đã sửa. Qxx thuộc báo cáo gốc. Ảnh chụp mới từ [localhost](http://localhost:5173/session/demo?item=m2-%E4%B8%80&stage=trace) và [Zishu](https://zishu.vercel.app/). Các mục tiêu, ngưỡng và cơ chế lưu dưới đây là đề xuất cho MíngQuán.
- Nếu có khác biệt, yêu cầu mới của chủ dự án ưu tiên trước, sau đó PR1–3 và TESTS, rồi QA và Phase 00. Không suy ra thuật toán Zishu từ ảnh.
- Thứ tự merge PR1 → PR2 → PR3. PR1 tạo hợp đồng kết quả thuần và nơi nhận kết quả giả trong test. PR2 cài lưu thật, kiểm thử bằng fixture. PR3 nối phiên học thật vào giao diện. Không dùng dữ liệu M2 làm tiến độ thật để qua test.
- Chưa bao gồm toàn bộ HSK, SRS, tra cứu, nhập/xuất, mục tiêu nâng cao, cài PWA hoặc nối nét. Chỉ hiện chức năng đã chạy được. Không xóa hoặc thay thế repository.

**Ước lượng lập kế hoạch cho một dev** — PR1 2–3 ngày, PR2 3–5 ngày, PR3 3–5 ngày, hồi quy tích hợp 1–2 ngày. Điều chỉnh sau khi kiểm tra repo, chưa tính chờ thiết bị.
