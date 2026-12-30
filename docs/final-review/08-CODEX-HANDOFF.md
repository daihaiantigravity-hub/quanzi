# 08 · Codex handoff — đọc một lần, triển khai đúng thứ tự

Copy prompt sau vào Codex cùng toàn bộ folder tài liệu. Đây là đầu bài thay cho phần UX/priority mâu thuẫn trong các PR1–PR6 cũ; không hủy các safety invariant đã có (SRS, no blank, no answer leak, data provenance, migration, local-first). Ảnh chỉ tham chiếu workflow, giữ visual identity MíngQuán độc lập.

---

Bạn đang làm repo **daihaiantigravity-hub/quanzi** —MíngQuán 明全, Vite + stack hiện hữu Tailwind/SCSS, local-first PWA. Project Vercel **quanzi**, team **daihaiantigravity-3271**. Baseline production f89a70c (SHA đầy đủ README), https://quanzi-alpha.vercel.app; READY, đã QA browser. Tuyệt đối không làm trong MyFiin, không khởi tạo lại app, không chỉnh deployment production trước sign-off.

Mục tiêu: tối giản thao tác cho luyện viết / nhận mặt chữ / bút thuận, đạt hợp đồng hành vi trong 02. Không sao chép pixel-perfect Zishu; ảnh đính kèm là chứng cứ & tham chiếu thứ bậc/flow. Giữ nét riêng MíngQuán và yếu tố tiếng Việt. Không thêm account, AI, dashboard hay route ngoài scope.

**Bắt đầu**:
1. Kiểm tra git remote/branch/HEAD, root, AGENTS.md và package scripts. Nếu repo không đúng, dừng thông báo. Repo hiện tại có thể mới hơn f89a70c; ghi SHA và chạy audit lại. Đọc README, 01–07. Lập bảng F → component/store/route/test trong repo thực, status tồn tại/chưa/tái hiện; không bịa tên file.
2. Chạy baseline test/build thật, capture red tests cho F01, F02, F04, F06, F10, F19, F22, F24. Giữ lại những phần đã có và hoạt động (HSK, modal preview, nhóm học, Trace/Outline/Memory, history, custom tạo/sửa, invalid backup).
3. Triển khai lần lượt PR7 → PR8 → PR9 → PR10 theo 04. Mỗi PR có phạm vi rõ, regression tests & screenshot. Tách hành vi cốt lõi khỏi UX phụ. Đừng thêm màn “nhận diện”, “bút thuận”, “phòng thử” vào Home; integrate khái niệm vào writing/Help. Preserve existing data và routes hợp lệ, safe migration/rollback.
4. Khi home no due còn thẻ mới: học tiếp. Khi search Back: giữ query/filter/scroll, title đúng context. Khi custom Back: giữ tab/folder. Khi terminal completed: không resume. Khi first run: chọn ngôn ngữ/hệ chữ + tutorial skip được. Khi English: không nhãn VI còn sót. 
5. HSK/Handwriting/topics, dictionary, stroke data phải có nguồn và license; audit version/card identity and manifest. Không hardcode count Zishu, không scrape Zishu code/assets/deck order. HSK 3.x counts hiện khác, lý do phải xác minh. 
6. Test đầy đủ T01–T64 theo 06, gồm viewport responsive, script, SRS fake clock, backup restore disposable, PWA offline cold-open, real pen nếu có thiết bị. Báo BLOCKED thật nếu chưa đo. Không đánh green vì build hoặc screenshot. 
7. Preview QA trước khi xin phê duyệt merge/deploy, không tự đổi prod. Khi được phép deploy, verify exact SHA & alias + smoke. Report actual commands and exit codes, remaining risks, screenshots, migrations and changelog. 
8. Definition of Done: F fail fixed hoặc scope decision được chủ repo chấp thuận; P0 không unresolved; P1 có evidence. Nếu thiếu dữ liệu/thiết bị để test, nói rõ và để blocked. Đừng phát triển thêm feature không được yêu cầu.

**Trả về**: summary mỗi PR, files changed, before/after flows, matrix status, test evidence, commit hash. Chỉ yêu cầu quyết định khi scope/nguồn/production authorization thiếu, nếu không tự xử lý liên tục trong đúng phạm vi.

---
