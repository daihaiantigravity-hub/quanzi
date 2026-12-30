# Nghiên cứu Zishu → Quanzi

Tài liệu nghiên cứu về ứng dụng Zishu (nguồn tham khảo) và quá trình clone vào Quanzi.

## Mục lục

1. **[study.md](study.md)** — So sánh màn hình học (Study Session)
   - Bố cục mobile (390×844) và desktop (1100×660)
   - Trạng thái quan sát, điểm khác biệt
   - Kết luận: Bố cục 2 cột đã khớp ✅

2. **[flow-learn-session.md](flow-learn-session.md)** — Luồng từ Home → Học nhóm
   - Route map: Home → Sets → HSK 1 Dialog → Study
   - So sánh từng bước Zishu vs Quanzi
   - Ảnh chụp màn hình đầy đủ

3. **[interactions-study-session.md](interactions-study-session.md)** — Thao tác & tương tác
   - Điều khiển: Header, bảng viết, toolbar
   - Thao tác: viết nét, xóa, gợi ý, hiện mẫu, menu
   - Desktop-specific behaviors
   - Danh sách điểm đã khớp ✅ và cần kiểm tra ⚠️

4. **[visual-feedback.md](visual-feedback.md)** — Visual feedback & Animations
   - Mực viết, nét mẫu, đường lưới
   - Chỉ số trên bảng (↻ X vs Nét X/Y)
   - Self-check mode UI (Correct/Incorrect)
   - Dấu tích ✓, trail effect, transitions

5. **[action-items.md](action-items.md)** — Checklist hành động
   - Ưu tiên cao 🔴: Dấu tích ✓, self-check UI, chỉ số bảng
   - Ưu tiên trung 🟡: Trail effect, màu sắc, timer
   - Ưu tiên thấp 🟢: Audio, haptic, transitions

## Ảnh chụp

### Zishu (tham chiếu từ Phase 00)

- `docs/phase-00/images/WRT-126.jpg` — Học nhóm mobile (390×844)
- `docs/phase-00/images/WRT-099.jpg` — Học desktop ngang (1100×660)
- `docs/phase-00/images/WRT-034.jpg` — Menu ba chấm
- `docs/phase-00/images/WRT-124.jpg` — Show All

### Quanzi (đã chụp 2024-12-30)

**Flow mobile 390×844:**
- `quanzi-flow-01-home-mobile.png`
- `quanzi-flow-02-sets-mobile.png`
- `quanzi-flow-03-dialog-hsk1-mobile.png`
- `quanzi-flow-04-study-session-mobile.png`

**Desktop 1100×660:**
- `quanzi-study-desktop-1100x660.png`

**Khác:**
- `zishu-home-desktop-1440x900.png` (không dùng được do Flutter web)

## Nguồn

- **Zishu production:** https://zishu.vercel.app/
- **Phase 00 reference:** `docs/phase-00/WRT.md`, `docs/phase-00/images/`
- **Skill sử dụng:** `.agents/skills/clone-website/SKILL.md`

## Kết luận tổng hợp

### ✅ Đã clone thành công

- **Bố cục:** Mobile (dọc) và desktop (2 cột ngang) khớp với Zishu
- **Flow:** Home → Sets → Dialog → Study giống nhau
- **Điều khiển:** Header, bảng viết, toolbar có cấu trúc tương tự
- **Dữ liệu:** HSK catalog, stroke data đã có đầy đủ

### ➕ Tính năng thêm của Quanzi

- Nút phát âm Pinyin
- Chỉ số nét hiển thị trên bảng
- Menu thẻ có nhiều lệnh hơn
- Cho phép chuyển vòng học bằng tap dots
- Edit nghĩa tùy chỉnh

### ⚠️ Cần kiểm tra thêm

- Zishu: hành vi auto-advance khi hoàn thành chữ
- Zishu: stage dots có clickable không
- Zishu: chi tiết behavior của "Next Step" button
- Animations, transitions, timing

### 🔧 Không thay đổi

- Logic nghiệp vụ Quanzi (`sessionMode`, `stage`, `writingMode`) giữ nguyên
- Dữ liệu HSK 3.0 của Quanzi khác HSK 2.0 của Zishu
- Menu thêm, chỉ số nét là tính năng chủ ý của Quanzi

## Quy trình clone (tham khảo)

Theo `.agents/skills/clone-website/SKILL.md`:

1. **Map the work** — Lập route map, xác định file ownership
2. **Observe before building** — Chụp ảnh, ghi lại behavior, đo kích thước
3. **Build a complete first pass** — Xây dựng UI/component đầy đủ
4. **Compare, repair, repeat** — So sánh, sửa chữa, chạy tests

Quanzi đã hoàn thành bước 3-4 cho màn hình học. Các màn khác (Home, Sets, Progress) đang phát triển riêng theo thiết kế Quanzi.

