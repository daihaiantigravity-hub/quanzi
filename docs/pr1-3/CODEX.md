# Prompt triển khai

Sao chép phần dưới vào Codex sau khi giải nén tại gốc repository.

> Đọc docs/pr1-3/README.md, VISUAL.md và các ảnh liên quan, PR1.md, PR2.md, PR3.md, TESTS.md. QA.md là bằng chứng gốc. Đọc AGENTS.md và kiểm tra git status. Giữ thay đổi hiện có, không tạo Vite mới. Lập bảng ánh xạ A0–A3, B1–B4, C1–C4 sang tệp và test thực trước khi sửa.
>
> Thực hiện ba nhóm thay đổi tuần tự, không dừng sau kế hoạch. Viết test tái hiện trước rồi sửa. Tách hợp đồng chấm khỏi UI, tách demo khỏi hồ sơ thật, giữ dữ liệu người dùng. Không thay kiến trúc ngoài phạm vi. Nếu chưa có phiên thật, PR2 kiểm qua fixture và PR3 nối UI. Không dùng mock trong bản phát hành.
>
> Mỗi nhóm chạy các script lint, typecheck, unit, integration, E2E và build có trong repo. Bổ sung test cần thiết nếu thiếu. Chụp ảnh so sánh và lập docs/pr1-3/RESULTS.md theo mẫu bên dưới. Chạy lại test liên quan khi qua PR tiếp theo. Chưa có thiết bị thật ghi Blocked. Không tự push, tạo PR từ xa, deploy hoặc reset dữ liệu. Chưa triển khai PR4–6 trong nhiệm vụ này.

## Mẫu RESULTS.md

| ID | Commit và môi trường | Kỳ vọng | Thực tế | Pass / Fail / Blocked | Ảnh hoặc log |
|---|---|---|---|---|---|
| T01 | Điền sau khi chạy | Không chấm bảng trống | | | |

Bổ sung số đo T24, ca migration, các tệp đã đổi, rủi ro còn lại và cách quay lui. Với DB mới, thử rollback trên bản sao. Không hạ version hoặc xóa dữ liệu thật để quay lui UI.
