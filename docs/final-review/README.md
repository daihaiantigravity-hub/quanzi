# MíngQuán · 全字 — Final product review / kế hoạch hoàn thiện sau PR1–PR6

**Ngày kiểm thử:** 29/12/2026 (giờ Việt Nam).  
**Mốc chuẩn mới:** [Production MíngQuán](https://quanzi-alpha.vercel.app/) · v0.3.0 (hiển thị trong Settings).  
**Tham chiếu hành vi:** [Zishu](https://zishu.vercel.app/), giao diện được quan sát trực tiếp cùng ngày.  
**Repo đích duy nhất:** `daihaiantigravity-hub/quanzi`, không phải MyFiin.  
**Đối tượng:** Codex triển khai theo từng PR trên repo hiện hữu, không khởi tạo lại dự án.

## 1. Kết luận điều hành

Production đã khác đáng kể localhost/M2 trong tài liệu cũ. HSK 3.0 và nút HSK 2.0, dialog bộ chữ, nhóm, tra cứu, phiên học và tiến độ thực tế đều hiện diện. **Không làm lại các tính năng chỉ vì báo cáo cũ nói chưa có.** Trọng điểm không còn là thêm nhiều màn hình, mà là đúng ngữ cảnh, ít thao tác, dữ liệu chuẩn và hành vi nhất quán.

- **Đã chứng minh:** 一 kéo ngược bị từ chối, viết thuận đi lần lượt Trace → Outline → Memory; Memory ẩn mẫu/ô vị trí; chốt đúng chuyển thẻ; một lỗi nét và một thẻ được ghi vào History, reload /history vẫn giữ. Tạo bộ riêng 4 mục (3 có nét + 1 thiếu nét) được; có màn chỉnh sửa; backup JSON hỏng bị từ chối.
- **Lỗi đã tái hiện:** bắt đầu học từ Home xong một thẻ trong 13 thẻ, Home chỉ còn “Đã ôn hết hôm nay”, không còn CTA học mới trực tiếp dù còn 12 thẻ chưa học; từ Tra cứu → kết quả → Học → Quay lại bị về Sets thay vì giữ query; tiêu đề phiên từ Tra cứu sai ngữ cảnh; đổi English còn gần như toàn bộ Settings tiếng Việt; catalog tìm “bút” trống không có giải thích; menu thẻ có hành động trùng/không đúng thời điểm; importer known không phân biệt mục thiếu nét và mục đã biết rõ ràng.
- **Khoảng trống quan sát:** luồng khởi đầu của Zishu chọn ngôn ngữ/hệ chữ, rồi bài hướng dẫn một chữ; MíngQuán mở thẳng Home trong profile cloud mới quan sát. Zishu có nhóm bộ luyện viết theo cấp và chủ đề. Chưa thấy trong danh mục MíngQuán đã mở. Zishu có Meaning Recall và Connected Strokes đặt trong Settings; MíngQuán không thấy chúng trong Settings production. Không tự kết luận engine hoặc route không tồn tại.
- **Rủi ro chưa chứng minh:** terminal summary vẫn “Viết tiếp” (tái hiện trên localhost trước, chưa hoàn thành queue production); backup restore thực, review đến hạn theo thời gian, HSK phiên bản/nguồn, toàn bộ chữ, độ phủ phồn thể, cài PWA/offline cold-start, bút S Pen, hiệu năng, CRUD thư mục đầy đủ, tự chấm tự do, gợi ý và nối nét.

## 2. Deployment đã xác minh

| Trường | Giá trị |
|---|---|
| Vercel project | quanzi, team daihaiantigravity-3271 |
| Project ID | prj_NO5dMjHoL7PY5K0XhPgvkNxrpQ9w |
| Deployment ID | dpl_Dg2HUNJDypQuc2x99fm11CRjxeh7 |
| Commit | f89a70c0e8e6d3d1ad1e795f36eabad15c630384, main |
| Status | READY, target production, aliasError null |
| Framework | Vite |
| Dashboard | [Deployment](https://vercel.com/daihaiantigravity-3271/quanzi/Dg2HUNJDypQuc2x99fm11CRjxeh7) |

READY chỉ chứng minh build/deployment thành công, không chứng minh nghiệp vụ hay offline. Không có commit, push, redeploy, sửa project, hay thay đổi cấu hình Vercel trong cuộc kiểm thử này.

## 3. Cách đọc và độ tin cậy

| Mã tài liệu | Dùng để |
|---|---|
| [01-AUDIT.md](01-AUDIT.md) | Ma trận đã kiểm tra / lỗi / chưa xác minh / thứ tự ưu tiên |
| [02-UX-FLOWS.md](02-UX-FLOWS.md) | Đặc tả hành vi màn hình, dialog và state machine |
| [03-SIMPLIFY.md](03-SIMPLIFY.md) | Danh sách giữ, bỏ giao diện, gộp, hoãn, không làm; tiêu chí responsive |
| [04-IMPLEMENTATION.md](04-IMPLEMENTATION.md) | PR7–PR10, từng nhiệm vụ, điều kiện nghiệm thu |
| [05-DATA-RELEASE.md](05-DATA-RELEASE.md) | Kiến trúc local-first, dữ liệu, SRS, migration và Vercel |
| [06-TEST-MATRIX.md](06-TEST-MATRIX.md) | Kịch bản kiểm thử/hồi quy và release gates |
| [07-VISUAL-EVIDENCE.md](07-VISUAL-EVIDENCE.md) | Ảnh trực tiếp đối chiếu, chú giải khác biệt |
| [08-CODEX-HANDOFF.md](08-CODEX-HANDOFF.md) | Prompt duy nhất giao Codex |

Ký hiệu: **PASS quan sát** = đã làm và thấy đúng cho fixture được nêu; **FAIL** = hiện tượng tái hiện trên production; **GAP** = thiếu trong UI/luồng đã quan sát; **OPEN** = cần test/source audit; **LOCAL** = bản localhost trước đó, không khẳng định còn trên production; **DEC** = yêu cầu sản phẩm đề xuất, không phải tính năng Zishu được chứng minh.

Hai website chạy trên Chrome cloud desktop, ảnh gốc khoảng 1363×936. Bản localhost trước thử Edge và khổ dọc 390×844; không dùng ảnh cũ làm bằng chứng production. Zishu dùng canvas nên nhiều màn đọc bằng ảnh và click, không truy cập code nội bộ. Không có source repo hiện tại trong workspace, không chạy unit/typecheck/build mới. Kiểm thử production dùng hồ sơ trình duyệt cloud: học 一, tạo bộ QA 2912 với dữ liệu giả, để 你好 chưa xong, đổi English rồi trả Tiếng Việt; Known/goal chỉ preview, backup chỉ kiểm tra JSON hỏng, không xóa hay nhập đè dữ liệu. Dữ liệu local trên domain khác không tự chuyển qua production.

## 4. Phạm vi cuối

Điều hướng duy nhất Home / Bộ chữ / Tiến độ; profile, setting, tìm kiếm, backup và help theo ngữ cảnh. Luyện viết, nhận mặt chữ và bút thuận là mục tiêu. Nhận diện flashcard riêng, màn luật bút thuận riêng, phòng thử, bảng kỹ thuật không phải đường chính. Giữ lại logic/component tốt, chỉ loại điểm vào thừa hoặc gom thông tin. Không làm thêm tài khoản, cloud sync, leaderboard, gamification, AI, marketplace. Không xây giao diện giống hệt Zishu; ảnh là chứng cứ hành vi, dùng hệ nhận diện riêng của MíngQuán và responsive hợp lý.

**Thứ tự:** PR7 ngữ cảnh + luồng học → PR8 library/catalog/custom/search → PR9 onboarding, mục tiêu, settings và tinh giản → PR10 kiểm định dữ liệu, PWA, phát hành. Không gộp mọi thứ vào một PR. Mã nguồn thực tế là nơi xác minh module, không tự tạo cấu trúc theo các tên minh họa.
