# Thao tác và tương tác: Màn hình học

Ghi lại chi tiết các thao tác, tương tác, và phản hồi trên màn hình học (`/study/:id`).

## Tham chiếu

- Zishu: WRT-126 (mobile), WRT-099 (desktop)
- Quanzi: `quanzi-flow-04-study-session-mobile.png`, `quanzi-study-desktop-1100x660.png`

---

## Điều khiển chính

### Header (top bar)

**Zishu:**
- Nút **Back** (mũi tên trái) — góc trái
- Tiêu đề **"HSK 1 · Group 1 (1/9)"** — giữa
- **Ba chấm vòng học** (3 dots: filled, empty, empty) — dưới tiêu đề
- Nút **ba chấm menu** (⋮) — góc phải trên
- Nút **bánh răng settings** (⚙) — góc phải trên

**Quanzi:**
- Nút **"Quay lại"** (←) — góc trái
- Tiêu đề **"HSK 1 (1/15)"** — giữa
- **Ba chấm vòng học** (filled, empty, empty) — dưới tiêu đề, **clickable** để chuyển vòng
- Nút **ba chấm "Tùy chọn thẻ"** (⋮) — góc phải
- Nút **bánh răng "Tùy chỉnh bàn viết"** (⚙) — góc phải

**So sánh:**
- ✅ Layout tương tự
- ⚠️ Quanzi: ba chấm vòng học có thể click để chuyển (Zishu chưa xác nhận)
- ⚠️ Quanzi: 2 icon phải có tooltip tiếng Việt

---

### Thông tin chữ (character info)

**Zishu:**
- **Pinyin** (nà) — to, đậm
- **Nghĩa tiếng Anh** (that) — nhỏ hơn, dưới Pinyin
- Không có nút phát âm hiển thị

**Quanzi:**
- **Pinyin** (de) — to, đậm, **có nút phát âm** (🔊)
- **Nghĩa tiếng Anh** dài — nhỏ, có thể click để edit
- Desktop: thông tin nằm bên phải bảng

**So sánh:**
- ✅ Cấu trúc tương tự
- ➕ Quanzi thêm nút phát âm
- ➕ Quanzi cho edit nghĩa

---

### Bảng viết (writing board)

**Zishu:**
- Bảng vuông, **đường kẻ chữ Mễ** (米) màu nhạt
- **Nét mẫu màu xám** hiển thị từng nét
- Khi viết: **mực đen** theo đường kéo
- **Không có chỉ số nét** hiển thị trên bảng

**Quanzi:**
- Bảng vuông, đường kẻ chữ Mễ màu nhạt
- Nét mẫu màu xám
- **Chỉ số nét "Nét 0/8"** ở góc trái trên bảng
- Khi viết: mực đen theo đường kéo

**So sánh:**
- ✅ Bố cục và kích thước tương tự
- ➕ Quanzi thêm chỉ số nét (Zishu không có)
- ⚠️ Cần kiểm tra: màu lưới, độ mờ của mẫu

---

### Thanh công cụ (toolbar)

**Zishu:**
- Nút **Erase** (✕ Xóa) — trái, disabled khi chưa viết
- Nút **Next Step** (↻ Nét tiếp) — giữa
- Nút **Show All** (👁 Hiện mẫu) — phải

**Quanzi:**
- Nút **"Xóa"** (✕) — trái, disabled khi chưa viết
- Nút **"Gợi ý nét"** (💡 icon) — giữa
- Nút **"Ẩn mẫu"** (👁 icon) — phải

**So sánh:**
- ✅ Bố cục 3 nút giống nhau
- ⚠️ Tên khác: "Next Step" vs "Gợi ý nét", "Show All" vs "Ẩn mẫu"
- ⚠️ Icon: Zishu dùng text + icon, Quanzi dùng text Việt + icon

---

### Thành phần chữ (components)

**Zishu (WRT-126):**
- Hiển thị **"β - mound"** dưới thanh công cụ (ở mobile)
- Màu chữ nhạt, kích thước nhỏ

**Quanzi:**
- Không hiển thị thành phần trên mobile mặc định
- Có setting `showComponents` trong preferences

**So sánh:**
- ⚠️ Zishu hiển thị mặc định, Quanzi ẩn mặc định

---

## Thao tác và phản hồi

### 1. Viết nét

**Hành động:** Người dùng kéo ngón tay/chuột trên bảng

**Zishu (WRT-095):**
- Mực đen xuất hiện ngay theo đường kéo
- Nét theo sát đường kéo

**Quanzi:**
- Mực đen xuất hiện theo đường kéo
- Có validation nét (đúng/sai)

**Phản hồi:**
- ✅ Nét đúng: chấp nhận, chuyển sang nét tiếp
- ❌ Nét sai: (cần kiểm tra feedback)
- 💡 Gợi ý: highlight nét tiếp theo

---

### 2. Nút "Xóa" (Erase)

**Hành động:** Tap nút Xóa

**Zishu:**
- Xóa toàn bộ nét đã viết
- Bảng trở về trạng thái ban đầu (chỉ có mẫu)

**Quanzi:**
- Xóa toàn bộ nét đã viết
- Reset về nét 0

---

### 3. Nút "Gợi ý nét" (Next Step / Hint)

**Hành động:** Tap nút giữa

**Zishu:**
- Chưa rõ hành vi (cần kiểm tra)

**Quanzi:**
- Hiện gợi ý nét tiếp theo (highlight hoặc animation)
- Tăng `hintCount`

---

### 4. Nút "Ẩn mẫu" (Show All / Hide)

**Hành động:** Tap nút phải

**Zishu (WRT-124):**
- Hiện toàn bộ nét mẫu mờ
- Nút đổi thành **"Hide"**
- Nút **Erase** được enable

**Quanzi:**
- Toggle hiện/ẩn mẫu
- Label đổi: "Ẩn mẫu" ↔ "Hiện mẫu"
- Đánh dấu `usedReveal = true`

---

### 5. Menu ba chấm (⋮)

**Hành động:** Tap icon ba chấm

**Zishu (WRT-034):**
- Popup menu: **"I already know this"**
- Tap ngoài để đóng

**Quanzi:**
- Popup menu:
  - "Xem thứ tự nét"
  - "Viết lại vòng học"
  - "Không nhớ chữ này"
  - "Tôi đã biết chữ này"

**So sánh:**
- ✅ Zishu có "I already know this"
- ➕ Quanzi có thêm 3 lệnh khác

---

### 6. Ba chấm vòng học (stage dots)

**Hành động:** Tap vào dot

**Zishu:**
- Chưa rõ có clickable không

**Quanzi:**
- Clickable, mở menu chuyển vòng:
  - "Chuyển tới vòng Tô nét" (Trace)
  - "Vòng Theo khung chưa mở" (Outline - disabled)
  - "Vòng Ô trống chưa mở" (Memory - disabled)

**So sánh:**
- ⚠️ Cần xác nhận Zishu có cho chuyển vòng không

---

### 7. Hoàn thành chữ

**Hành động:** Viết đủ tất cả nét

**Zishu:**
- Chuyển sang chữ tiếp theo (auto-advance?)
- Hoặc hiện nút "Next" / "Correct"

**Quanzi:**
- Hiện nút **"Correct"** / **"Incorrect"** (selfCheck mode)
- Hoặc auto-advance sang chữ tiếp (nếu bật `autoAdvance`)

**So sánh:**
- ⚠️ Cần kiểm tra flow auto-advance của Zishu

---

## Desktop-specific (1100×660)

**Zishu (WRT-099):**
- Layout 2 cột: bảng trái, info + toolbar phải
- Ô chữ nhỏ bên phải (preview chữ)
- Pinyin + nghĩa hiển thị rõ

**Quanzi:**
- Layout 2 cột tương tự
- Không có ô preview chữ riêng
- Pinyin + nghĩa + toolbar xếp dọc bên phải

**So sánh:**
- ✅ Bố cục 2 cột giống nhau
- ⚠️ Quanzi thiếu ô preview chữ nhỏ

---

## Kết luận

### Đã khớp ✅
- Bố cục tổng thể (mobile + desktop)
- Cấu trúc header, bảng viết, toolbar
- Flow: home → sets → dialog → study

### Khác biệt chủ ý ➕
- Quanzi thêm nút phát âm, chỉ số nét, nhiều lệnh menu
- Quanzi cho chuyển vòng học bằng tap dots

### Cần kiểm tra thêm ⚠️
- Zishu: auto-advance behavior
- Zishu: stage dots clickable?
- Zishu: Next Step vs Hint behavior
- Animation, timing, transitions

