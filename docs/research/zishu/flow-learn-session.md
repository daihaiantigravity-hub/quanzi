# Flow: Học nhóm chữ — Zishu → Quanzi

Ghi lại thao tác và giao diện từ home đến màn hình học, đối chiếu Zishu (tham chiếu Phase 00) và Quanzi local.

## Route map

| Bước | Zishu | Quanzi | Màn hình |
|------|-------|--------|----------|
| 1 | Home → tap **Sets** (bottom nav) | Home → tap **Bộ chữ** (bottom nav) | Danh sách bộ chữ |
| 2 | Tap **HSK 1** card | Tap **HSK 1** card | Dialog chi tiết bộ |
| 3 | Tap **Learn group 1** | Tap **Học nhóm 1** | Màn hình học `/study/:id` |

## Quan sát chi tiết từng bước

### Bước 1: Home → Sets

**Zishu:**
- Bottom nav có 3 icon: Home (nhà), Sets (lưới 3×3), Progress (biểu đồ cột)
- Tap **Sets** → chuyển màn

**Quanzi:**
- Bottom nav có 3 mục: "Trang chủ" (icon nhà), "Bộ chữ" (icon lưới), "Tiến độ" (icon biểu đồ)
- Tap **Bộ chữ** → chuyển màn `/sets`

**So sánh:** ✅ Flow giống nhau, chỉ khác ngôn ngữ.

---

### Bước 2: Danh sách bộ → Dialog HSK 1

**Zishu** (chưa có ảnh Phase 00 cho màn Sets):
- Danh sách các bộ HSK 1-6, mỗi card hiện tên + số thẻ
- Tap **HSK 1** → mở dialog

**Quanzi:**
- Màn `/sets` hiện tab "Thư viện" / "Bộ của tôi"
- Danh sách HSK 1-6, HSK 7-9, Cơ bản
- Tap **HSK 1** → mở dialog modal

**So sánh:** ✅ Flow giống nhau, Quanzi thêm tab phân loại.

---

### Bước 3: Dialog HSK 1 → Học nhóm 1

**Zishu** (cần xác minh):
- Dialog hiện thông tin HSK 1
- Các nút: **Learn group 1**, **Practice All**, **View All**
- Tap **Learn group 1** → vào màn học

**Quanzi:**
- Dialog hiện "HSK 1", "506 thẻ", "0/506 · 0%", preview 10 chữ đầu
- Các nút: **Học nhóm 1**, **Xem tất cả**, **Luyện tập**
- Tap **Học nhóm 1** → vào màn `/study/learn-{id}`

**So sánh:** ✅ Flow giống nhau, layout và ngôn ngữ hơi khác.

---

## Màn hình học (đã khảo sát trong study.md)

Xem `study.md` để biết chi tiết so sánh màn hình học giữa Zishu và Quanzi.

---

## Ảnh chụp so sánh

### Quanzi (đã chụp 2024-12-30, 390×844):

1. `quanzi-flow-01-home-mobile.png` — Trang chủ
2. `quanzi-flow-02-sets-mobile.png` — Danh sách bộ chữ
3. `quanzi-flow-03-dialog-hsk1-mobile.png` — Dialog HSK 1
4. `quanzi-flow-04-study-session-mobile.png` — Màn hình học

### Zishu (tham chiếu Phase 00):

- WRT-126: Màn hình học (390×844)
- WRT-099: Màn hình học desktop (1100×660)
- Chưa có: Home, Sets list, HSK dialog

## Hành động tiếp theo

- [ ] Thử truy cập Zishu trên thiết bị thật để chụp ảnh flow đầy đủ
- [ ] So sánh chi tiết layout, spacing, typography từng bước
- [ ] Ghi lại transitions/animations (nếu có)
- [ ] Clone interactions: tap, swipe, gesture

