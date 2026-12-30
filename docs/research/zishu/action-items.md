# Action Items — Clone Zishu Interactions

Danh sách các điểm cần điều chỉnh để Quanzi khớp hơn với Zishu.

## Ưu tiên cao 🔴

### 1. Chỉ số trên bảng viết

**Hiện tại:** "Nét 0/8"  
**Zishu:** "↻ 1" (số lần viết lại hoặc hints)

**Hành động:**
- [ ] Xác định ý nghĩa chính xác của "↻ X" trong Zishu
- [ ] Quyết định: giữ "Nét X/Y" hay đổi sang "↻ X"?
- [ ] Nếu đổi, cập nhật `WritingBoard` component

**Files:**
- `src/features/writing/components/WritingBoard/WritingBoard.tsx`

---

### 2. Self-check mode UI

**Hiện tại:** Nút "Correct" / "Incorrect" có màu/style riêng  
**Zishu (WRT-108):** 
- "Incorrect" — nền trắng, viền đen, chữ đen
- "Correct" — nền đen, chữ trắng
- Hai nút to, nằm ngang

**Hành động:**
- [ ] Kiểm tra UI hiện tại của Quanzi
- [ ] Điều chỉnh style để khớp Zishu
- [ ] Đảm bảo layout desktop 2 cột

**Files:**
- `src/features/study/pages/StudySessionPage.tsx`
- CSS/SCSS tương ứng

---

### 3. Dấu tích ✓ khi hoàn thành

**Hiện tại:** Chưa rõ có hiển thị không  
**Zishu (WRT-108):** Dấu tích ✓ trong vòng tròn, góc phải trên bảng

**Hành động:**
- [ ] Thêm dấu tích ✓ khi `engineCompleted = true`
- [ ] Vị trí: góc phải trên bảng viết
- [ ] Style: vòng tròn viền đen, tích đen bên trong

**Files:**
- `src/features/writing/components/WritingBoard/WritingBoard.tsx`

---

## Ưu tiên trung bình 🟡

### 4. Trail effect khi viết

**Hiện tại:** Mực đen solid  
**Zishu (WRT-095):** Có bóng xám nhạt phía sau nét viết

**Hành động:**
- [ ] Kiểm tra Hanzi Writer có hỗ trợ trail không
- [ ] Nếu không, cân nhắc custom renderer
- [ ] Test performance trên mobile

**Files:**
- `src/features/writing/components/WritingBoard/WritingBoard.tsx`
- Hanzi Writer config

---

### 5. Màu sắc lưới và nét mẫu

**Hiện tại:** Chưa đo chính xác  
**Zishu:** Lưới xám rất nhạt (~#E8E8E8?), nét mẫu xám (~#CCCCCC?)

**Hành động:**
- [ ] Chụp ảnh Zishu, dùng color picker để lấy màu chính xác
- [ ] Cập nhật CSS variables
- [ ] Test trên cả mobile và desktop

**Files:**
- `src/styles/tokens.css`
- Hanzi Writer config

---

### 6. Thành phần chữ (components)

**Hiện tại:** Ẩn mặc định  
**Zishu (WRT-126):** Hiển thị mặc định ở mobile ("β - mound")

**Hành động:**
- [ ] Đổi `showComponents` default thành `true`?
- [ ] Hoặc giữ nguyên (tính năng Quanzi)?

**Files:**
- `src/features/writing/stores/writingDemo.store.ts`

---

### 7. Endless mode timer

**Hiện tại:** Chưa rõ có hiển thị timer không  
**Zishu (WRT-108):** "⏱ 00:12" trong header

**Hành động:**
- [ ] Thêm timer vào header cho endless mode
- [ ] Format: MM:SS
- [ ] Icon đồng hồ ⏱

**Files:**
- `src/features/study/pages/StudySessionPage.tsx`
- `src/components/layout/SessionShell.tsx`

---

## Ưu tiên thấp 🟢

### 8. Audio feedback

**Hiện tại:** Không có  
**Zishu:** Chưa xác nhận có hay không

**Hành động:**
- [ ] Test Zishu trên thiết bị thật để kiểm tra audio
- [ ] Nếu có, thêm sound effects cho nét đúng/sai
- [ ] Cho phép tắt trong settings

**Files:**
- `src/core/audio/` (tạo mới)

---

### 9. Haptic feedback

**Hiện tại:** Không có  
**Zishu:** Chưa xác nhận

**Hành động:**
- [ ] Test Zishu trên mobile để kiểm tra haptics
- [ ] Nếu có, thêm vibration API
- [ ] Chỉ dùng trên mobile

**Files:**
- `src/core/haptics/` (tạo mới)

---

### 10. Page transitions

**Hiện tại:** Fade mặc định của React Router  
**Zishu:** Chưa quan sát được

**Hành động:**
- [ ] Quan sát Zishu trên thiết bị thật
- [ ] Thêm transitions nếu cần (slide, fade, etc.)

**Files:**
- `src/app/router.tsx`

---

## Không thay đổi ⚪

### 11. Menu "Tùy chọn thẻ"

**Quyết định:** Giữ nguyên các lệnh của Quanzi  
- "Xem thứ tự nét"
- "Viết lại vòng học"
- "Không nhớ chữ này"
- "Tôi đã biết chữ này"

Zishu chỉ có "I already know this", nhưng Quanzi có thêm features.

---

### 12. Chỉ số nét "Nét X/Y"

**Quyết định:** (Chờ xác nhận)  
Nếu "↻ X" của Zishu là rounds/hints, thì "Nét X/Y" của Quanzi rõ ràng hơn.

---

## Timeline

### Sprint 1 (Ưu tiên cao)
- Dấu tích ✓ hoàn thành
- Self-check UI styling
- Chỉ số trên bảng (nếu quyết định đổi)

### Sprint 2 (Ưu tiên trung)
- Màu sắc lưới/nét mẫu
- Endless timer
- Trail effect (nếu khả thi)

### Sprint 3 (Ưu tiên thấp)
- Audio/haptic (nếu Zishu có)
- Polish animations

