# Visual Feedback & Animations

Ghi lại chi tiết phản hồi hình ảnh, animations, và transitions trong màn hình học.

## Tham chiếu

- WRT-095: Mực trong lúc kéo
- WRT-093: Gợi ý khi luyện
- WRT-108: Xác nhận điểm
- WRT-124: Hiện đáp án

---

## 1. Mực viết (Ink stroke)

### Zishu (WRT-095)

**Trạng thái đang kéo:**
- Mực **đen đậm** theo đường kéo
- Có **bóng mờ màu xám** phía sau (trail effect)
- Mực **bám sát** vào đường kéo của người dùng
- Độ dày nét: ~8-10px ước lượng

**Khi thả tay:**
- Mực giữ nguyên nếu nét đúng
- Hoặc biến mất/nhấp nháy nếu nét sai (chưa có ảnh)

**Vị trí trong ảnh:**
- Đang viết nét ngang của chữ 一
- Nét đen ở giữa bảng, bóng xám theo sau
- Text "↻ 1" góc trái trên bảng → đã viết 1 lần

### Quanzi

**Hiện tại:**
- Mực đen theo đường kéo (Hanzi Writer engine)
- Có validation real-time
- Độ dày: theo config Hanzi Writer

**Cần kiểm tra:**
- ⚠️ Có trail effect (bóng xám) không?
- ⚠️ Animation khi nét đúng/sai?

---

## 2. Nét mẫu (Guide strokes)

### Zishu (WRT-095, WRT-126)

**Mặc định (chưa viết):**
- Nét mẫu **màu xám nhạt** (~#CCCCCC?)
- Hiển thị từng nét một theo thứ tự
- Nét hiện tại sáng hơn, nét chưa tới mờ hơn

**Khi đang viết:**
- Nét mẫu vẫn hiển thị dưới mực đen
- Làm guide cho người dùng

**Khi "Show All" (WRT-124):**
- Tất cả nét hiện ra cùng lúc
- Màu xám nhạt, opacity thấp

### Quanzi

**Hiện tại:**
- Nét mẫu xám do Hanzi Writer render
- Có toggle "Ẩn mẫu" / "Hiện mẫu"

**Cần kiểm tra:**
- ⚠️ Màu và opacity có khớp Zishu không?
- ⚠️ Animation hiện/ẩn nét

---

## 3. Đường lưới (Grid lines)

### Zishu (WRT-095, WRT-099, WRT-126)

**Mobile & Desktop:**
- Đường kẻ **chữ Mễ (米)** — 2 chéo + 1 ngang + 1 dọc
- Màu: xám rất nhạt (~#E8E8E8?)
- Độ dày: ~1px
- Border bảng: đen đậm ~2px

### Quanzi

**Hiện tại:**
- Đường kẻ chữ Mễ
- Border bảng đen

**Cần kiểm tra:**
- ⚠️ Màu lưới có khớp không?
- ⚠️ Opacity của lưới

---

## 4. Chỉ số trên bảng

### Zishu (WRT-095, WRT-093)

**"↻ 1" ở góc trái trên:**
- Icon mũi tên vòng (↻)
- Số bên cạnh (1, 2, 3...)
- Màu: xám/đen
- Vị trí: góc trái trên, margin ~8-12px

**Ý nghĩa (theo WRT-093):**
- Có thể là **số lần viết lại** (rounds)
- Hoặc **số lần gợi ý** (hints)
- Phase 00 ghi: "Chưa xác định số này có phải số lỗi"

### Quanzi

**"Nét 0/8" ở góc trái trên:**
- Text "Nét X/Y"
- X = số nét đã hoàn thành
- Y = tổng số nét
- Màu: xám
- Vị trí: góc trái trên

**So sánh:**
- ⚠️ Zishu hiện "↻ số", Quanzi hiện "Nét X/Y"
- ⚠️ Semantic khác nhau: rounds vs strokes

---

## 5. Feedback khi viết đúng

### Zishu

**Chưa có ảnh cụ thể, cần kiểm tra:**
- Animation khi nét chấp nhận?
- Âm thanh feedback?
- Haptic (rung) trên mobile?

### Quanzi

**Hiện tại:**
- Hanzi Writer có animation mặc định
- Chuyển sang nét tiếp tự động

**Cần thêm:**
- ⚠️ Audio feedback (nếu Zishu có)
- ⚠️ Haptic feedback (nếu Zishu có)

---

## 6. Feedback khi viết sai

### Zishu

**Chưa có ảnh cụ thể, cần kiểm tra:**
- Nét bị từ chối?
- Nhấp nháy đỏ?
- Âm thanh/haptic?

### Quanzi

**Hiện tại:**
- Hanzi Writer reject stroke
- Có đếm `mistakeCount`

**Cần thêm:**
- ⚠️ Visual feedback rõ ràng hơn

---

## 7. "Show All" / "Hiện mẫu"

### Zishu (WRT-124)

**Khi bấm "Show All":**
- Tất cả nét chữ 哪 hiện ra **màu xám mờ**
- Nút đổi thành **"Hide"**
- Nút **"Erase"** được enable
- Nét đã viết (nếu có) vẫn giữ màu đen

### Quanzi

**Khi bấm "Hiện mẫu":**
- Hiện toàn bộ nét mẫu
- Nút đổi label "Hiện mẫu" ↔ "Ẩn mẫu"
- Đánh dấu `usedReveal = true`

**So sánh:**
- ✅ Behavior giống nhau
- ✅ Toggle label

---

## 8. Hoàn thành chữ — Self-check mode

### Zishu (WRT-108)

**Layout desktop (1100×660) — Endless mode:**

**Header:**
- Icon đồng hồ ⏱ + **"00:12"** (thời gian)
- Tiêu đề **"Endless (1/∞)"**

**Bảng viết:**
- Nét đã viết: **đen đậm** (一)
- **Dấu tích ✓** trong vòng tròn — góc phải trên bảng
- Nét mẫu vẫn hiển thị mờ phía sau

**Bên phải:**
- Ô chữ nhỏ **đen đậm** (一)
- Pinyin **"yī"**
- Nghĩa đầy đủ
- **Toolbar:**
  - "✕ Erase" — bật
  - "↻ Next Step" — **disabled (mờ)**
  - "👁 Show All" — bật
- **Hai nút to:**
  - **"✕ Incorrect"** (trái, nền trắng viền đen)
  - **"✓ Correct"** (phải, **nền đen chữ trắng**)

**Sau khi bấm "Correct" (WRT-109):**
- Chuyển sang thẻ tiếp (2/∞)
- Bảng xóa sạch
- Đồng hồ tiếp tục đếm (không reset)

### Quanzi

**Hiện tại:**
- Có nút "Correct" / "Incorrect" (selfCheck mode)
- Hoặc auto-advance (nếu bật)

**So sánh:**
- ✅ Flow giống nhau
- ⚠️ Cần kiểm tra: Zishu có auto-advance không?

---

## 9. Transitions / Animations

### Page transitions

**Zishu:**
- Chưa quan sát được (do Flutter web)

**Quanzi:**
- React Router transitions
- Có thể thêm fade/slide animations

### Dialog/Modal

**Zishu:**
- Menu popup: fade in/out
- Dialog HSK: slide up từ dưới (ước lượng)

**Quanzi:**
- Dialog HSK: fade in với backdrop
- Menu: fade in/out

**Cần thêm:**
- ⚠️ Slide up animation cho dialog (nếu Zishu có)

---

## 10. Loading states

### Zishu

**Chưa có ảnh, cần kiểm tra:**
- Spinner khi load?
- Skeleton screen?

### Quanzi

**Hiện tại:**
- Text "Đang tải..." khi load session
- Chưa có skeleton

---

## Kết luận

### Đã khớp ✅
- Mực đen theo đường kéo
- Nét mẫu xám nhạt
- Đường lưới chữ Mễ
- Show/Hide toggle behavior

### Cần điều chỉnh ⚠️
- Trail effect (bóng xám) khi kéo
- Màu và opacity của grid/strokes
- Chỉ số trên bảng: "↻ X" vs "Nét X/Y"
- Audio/haptic feedback

### Cần kiểm tra thêm 🔍
- Animation khi nét đúng/sai
- Zishu có auto-advance không?
- Page/dialog transitions
- Loading states

