# Dialog Character Set — So sánh Zishu vs Quanzi

Phân tích chi tiết dialog khi chọn bộ chữ (ví dụ: HSK 1) từ màn Sets.

## So sánh tổng quan

| Mục | Zishu | Quanzi |
|-----|-------|--------|
| Tiêu đề | "HSK 1" | "HSK 1" |
| Mô tả | "The new words for the HSK 1 exam (2025 syllabus)" | "Từ vựng nền tảng HSK 3.0 bậc 1" |
| Số thẻ | "300 cards" | "506 thẻ" |
| Tiến độ | "0%" | "0/506 · 0%" |
| Icon học | 🎓 "Learn group 1" | Không có icon |
| Nút chính | "Learn group 1" (đen) | "Học nhóm 1" (đen) |
| Nút phụ | "View All", "Practice" | "Xem tất cả", "Luyện tập" |

---

## Chi tiết từng phần

### 1. Header

**Zishu:**
```
HSK 1                          ⋮  ✕
300 cards
```
- Tiêu đề "HSK 1" to, đậm, trái
- Icon ba chấm (⋮) và đóng (✕) phải trên
- Dòng 2: "300 cards" nhỏ hơn, màu xám

**Quanzi:**
```
HSK 1                          ⋮  ✕
506 thẻ
```
- Tiêu đề "HSK 1" to, đậm, trái
- Icon ba chấm (⋮) và đóng (✕) phải trên
- Dòng 2: "506 thẻ" nhỏ hơn, màu xám

**So sánh:**
- ✅ Layout giống nhau
- ⚠️ Số lượng thẻ khác: 300 (Zishu HSK 1 2025) vs 506 (Quanzi HSK 3.0)

---

### 2. Mô tả (Description)

**Zishu:**
```
The new words for the HSK 1 exam (2025 syllabus)
```
- Font size: ~14px
- Màu: xám đậm
- 2 dòng
- Nội dung: giải thích về bộ chữ

**Quanzi:**
```
Từ vựng nền tảng HSK 3.0 bậc 1
```
- Font size: ~14px
- Màu: xám đậm
- 1 dòng
- Nội dung: mô tả ngắn gọn

**So sánh:**
- ✅ Vị trí và style tương tự
- ⚠️ Nội dung khác: Zishu dài hơn, chi tiết hơn

---

### 3. Progress Bar

**Zishu:**
```
━━━━━━━━━━━━━━━━━━━━━━━ 0%
```
- Progress bar ngang, full width
- Màu xám nhạt (chưa học)
- Text "0%" bên phải

**Quanzi:**
```
0/506 · 0%
━━━━━━━━━━━━━━━━━━━━━━━
```
- Text "0/506 · 0%" trên progress bar
- Progress bar ngang, full width
- Màu xám nhạt

**So sánh:**
- ✅ Có progress bar
- ⚠️ Zishu: chỉ hiện %, Quanzi: hiện số thẻ + %

---

### 4. Character Preview

**Zishu:**
```
那  这  电话  好  哪  上  下  小  一
中国  +290
```
- 2 hàng: 9 chữ hàng 1, "中国" + "+290" hàng 2
- Mỗi chữ trong ô vuông bo tròn
- Font lớn, đen đậm
- Spacing đều

**Quanzi:**
```
的  了  我  是  你
在  不  有  他  这
+496
```
- 2 hàng: 5 chữ hàng 1, 5 chữ hàng 2
- "+496" dòng riêng bên dưới
- Mỗi chữ trong ô vuông bo tròn
- Font lớn, đen đậm

**So sánh:**
- ✅ Cấu trúc tương tự (ô vuông, 2 hàng)
- ⚠️ Zishu: 9 chữ hàng 1 (có từ ghép), Quanzi: 5+5 (đều đơn)
- ⚠️ Zishu: "+290" cùng hàng "中国", Quanzi: "+496" hàng riêng

---

### 5. Primary Button

**Zishu:**
```
🎓 Learn group 1
```
- Nền đen (#000 hoặc gần đen)
- Chữ trắng
- Icon 🎓 (graduation cap) bên trái
- Full width
- Bo tròn góc (~24px)
- Padding dày (~16px vertical)

**Quanzi:**
```
Học nhóm 1
```
- Nền đen
- Chữ trắng
- Không có icon
- Full width
- Bo tròn góc
- Padding dày

**So sánh:**
- ✅ Style giống nhau (đen, full width)
- ⚠️ Zishu có icon 🎓, Quanzi không có

---

### 6. Secondary Buttons

**Zishu:**
```
View All          Practice
```
- 2 nút ngang, ngang hàng
- Nền trắng, viền xám nhạt
- Chữ đen
- Width bằng nhau (50/50)
- Bo tròn góc
- Padding vừa (~12px vertical)

**Quanzi:**
```
Xem tất cả        Luyện tập
```
- 2 nút ngang, ngang hàng
- Nền trắng, viền xám nhạt
- Chữ đen
- Width bằng nhau (50/50)
- Bo tròn góc
- Padding vừa

**So sánh:**
- ✅ Layout và style giống hệt nhau
- ✅ Chỉ khác label: "View All" → "Xem tất cả", "Practice" → "Luyện tập"

---

## Kích thước & Spacing

### Zishu (ước lượng từ ảnh)

- Dialog width: ~400-440px
- Padding: ~24px
- Spacing giữa sections: ~16-20px
- Character preview ô: ~48x48px
- Button height: Primary ~52px, Secondary ~44px

### Quanzi (cần đo)

- Dialog width: ~?
- Padding: ~?
- Spacing: ~?
- Character preview ô: ~?
- Button height: ~?

---

## Action Items

### 🔴 Ưu tiên cao

1. **Thêm icon 🎓 vào nút "Học nhóm 1"**
   - File: `src/features/sets/components/SetDetailDialog.tsx` (hoặc tương tự)
   - Dùng icon từ `lucide-react`: `<GraduationCap />`

2. **Điều chỉnh character preview layout**
   - Zishu: 9 ô hàng đầu (có thể chứa từ ghép như "电话", "中国")
   - Quanzi: 5+5 ô (chỉ đơn chữ)
   - Quyết định: có hỗ trợ từ ghép trong preview không?

3. **"+290" / "+496" layout**
   - Zishu: cùng hàng với ô cuối
   - Quanzi: hàng riêng
   - Điều chỉnh để khớp Zishu?

### 🟡 Ưu tiên trung

4. **Mô tả dài hơn**
   - Zishu: "The new words for the HSK 1 exam (2025 syllabus)"
   - Quanzi: "Từ vựng nền tảng HSK 3.0 bậc 1"
   - Thêm mô tả chi tiết hơn cho các bộ?

5. **Progress bar format**
   - Zishu: chỉ "%"
   - Quanzi: "X/Y · %"
   - Giữ nguyên (Quanzi rõ hơn) hoặc đổi?

### 🟢 Ưu tiên thấp

6. **Đo chính xác kích thước**
   - So sánh padding, spacing, font size
   - Điều chỉnh nếu chênh lệch nhiều

---

## Files cần sửa

```
src/features/sets/
├── components/
│   └── SetDetailDialog.tsx  (hoặc tên tương tự)
├── pages/
│   └── SetsPage.tsx
└── styles/
    └── *.module.scss
```

---

## Screenshot references

- **Zishu:** Ảnh bạn cung cấp (HSK 1, 300 cards, Built-in tab)
- **Quanzi:** Ảnh bạn cung cấp (HSK 1, 506 thẻ, Thư viện tab)

