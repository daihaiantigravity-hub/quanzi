# Đặc tả Cài đặt cuối cùng (`/settings` — `MíngQuán · 全字`)

Bố cục theo đúng **Zishu v1.4.1** (`CFG-035/036/043`): **1 danh sách cuộn liền mạch có tiêu đề nhóm nhỏ** (`Giao diện`, `Luyện tập`, `Kiểu nét`, `Chung`, `Thông tin`). Không tách thành các card lớn cồng kềnh, **không có ngôn từ kỹ thuật** (`connectedStrokesV1`, `TP/FP`, `leniency`, `SHA-256`, `public/data/characters/`, `THIRD_PARTY_NOTICES.md`).

> **Quy tắc lưu trữ duy nhất (Single Source of Truth):** Mọi tùy chọn dưới đây lưu vào bảng `quanzi-db.preferences` (với lớp hydrate đồng bộ vào Zustand khi khởi động app). Không để `writingDemo.store.ts` giữ bản sao tách biệt với `preferences`.

---

## 1. Bảng Cài đặt đang hoạt động (Active)

### Nhóm 1 — `Giao diện`

| Nhãn tiếng Việt | Khóa `preferences` | Loại control | Giá trị mặc định | Hành vi & ghi chú |
|---|---|---|---|---|
| **Giao diện (Theme)** | `themeMode` | Chọn đơn (D20) | `'duotone'` | `Theo hệ thống` · `Sáng` · `Tối` · `Hai màu` (Duotone) |
| **Màu nền** | `bgPreset` | Chọn đơn (D20) | `'rice'` | Khi `Duotone`: `Giấy ngà (#F7F3E8)` · `Trắng (#FFFFFF)` · `Kem nhạt (#FBF8F1)` · `Trúc nhạt (#EDF1E8)` |
| **Màu nhấn** | `accentPreset` | Chọn đơn (D20) | `'ink'` | Khi `Duotone`: `Mực đen (#111111)` · `Chàm (#1F3A5F)` · `Xanh trúc (#26382B)` · `Đỏ son (#9E2A2B)` |
| **Đảo màu** | `invertColors` | Toggle | `false` | Hoán đổi nền ↔ mực (tiện luyện ban đêm) |

*(Tương thích ngược: nếu người dùng từng lưu `theme: 'rice' | 'white' | 'dark' | 'bamboo'`, tự ánh xạ lần đầu sang `themeMode` + `bgPreset` + `accentPreset`.)*

### Nhóm 2 — `Luyện tập`

| Nhãn tiếng Việt | Khóa `preferences` | Loại control | Giá trị mặc định | Hành vi & ghi chú |
|---|---|---|---|---|
| **Chế độ viết** | `writingMode` | Chọn đơn (D20) | `'guidedNeat'` | `Tô theo nét chuẩn` (`guidedNeat`) · `Giữ nét tay có hướng dẫn` (`guidedInk`) · `Tự viết & tự chấm` (`selfCheck`) |
| **Độ dễ nhận nét** | `tolerancePercent` | Slider `0–100%` | `50` | **Chỉ hiện `%`** (không hiện `(leniency 1)`!). Ánh xạ nội bộ sang `leniency` của Hanzi Writer |
| **Tự phát âm** | `autoPronounce` | Toggle | `true` | Dùng `src/core/audio/tts.ts` (Web Speech API `zh-CN`/`zh-TW`). Ở `Memory`, chỉ đọc **sau khi chốt hoặc lộ đáp án** để không lộ âm. Fallback im lặng nếu máy không có giọng đọc |
| **Tự chuyển chữ** | `autoAdvance` | Toggle | `false` | Chỉ tự chuyển khi **không** dùng lộ mẫu và vòng hiện tại đã hoàn tất sạch |
| **Nhớ nghĩa trước khi viết** | `meaningRecall` | Toggle | `false` | **Chỉ bật hiển thị khi bước UI `meaningRecall` đã nối xong trong `StudySessionPage`** (xem mục 2 bên dưới) |
| **Số thẻ mỗi nhóm** | `groupSize` | Slider `5–30` | `10` | Chuyển từ dropdown `/sets/:id` sang đây (`CFG-036`) |
| **Chỉ nhận bút (S Pen)** | `penOnly` | Toggle | `false` | *Tính năng riêng MíngQuán*: chặn `touch`/`mouse` trên bảng viết, chỉ nhận `pointerType === 'pen'` |
| **Hiện Pinyin** | `showPinyin` | Toggle | `true` | Áp dụng cho bài học & xem nhanh |
| **Hiện nghĩa** | `showMeaning` | Toggle | `true` | Áp dụng cho bài học |
| **Hiện âm Hán Việt** | `showHanViet` | Toggle | `false` | *Tính năng riêng MíngQuán*: mặc định tắt để thoáng giống Zishu; bật sẽ hiện 1 dòng nhỏ dưới Pinyin |
| **Hiện bộ thủ / thành phần** | `showComponents` | Toggle | `true` | Luôn **ẩn** ở vòng `Memory` để tránh lộ đáp án |

### Nhóm 3 — `Kiểu nét`

| Nhãn tiếng Việt | Khóa `preferences` | Loại control | Giá trị mặc định | Hành vi & ghi chú |
|---|---|---|---|---|
| **Kiểu mực** | `strokeType` | Chọn đơn (D20) | `'calligraphy'` | `Bút lông` (`calligraphy`) · `Nét đều` (`classic`) · `Vô hình` (`invisible`) |
| **Độ dày nét** | `strokeWidth` | Slider `6–20` | `12` | Điều chỉnh độ dày nét vẽ tay trên bảng |
| **Hiện lưới** | `showGrid` | Toggle | `true` | Bật/tắt đường kẻ ô viết |
| **Kiểu lưới** | `gridStyle` | Chọn đơn (D20) | `'rice'` | `Lưới Mễ (8 phần)` · `Lưới Điền (4 phần)` (khóa nhẹ khi `showGrid === false`) |
| **Rung phản hồi** | `hapticsEnabled` | Toggle | `true` | Dùng `navigator.vibrate?.(...)` khi viết sai / xong chữ (chỉ tác dụng trên thiết bị hỗ trợ) |

### Nhóm 4 — `Chung`

| Nhãn tiếng Việt | Khóa `preferences` | Loại control | Giá trị mặc định | Hành vi & ghi chú |
|---|---|---|---|---|
| **Ngôn ngữ** | `locale` | Chọn đơn (D20) | `'vi'` | `Tiếng Việt` · `English` · `中文` |
| **Hệ chữ mặc định** | `scriptSystem` | Chọn đơn (D20) | `'simplified'` | `Giản thể (国学)` · `Phồn thể (國學)` (áp dụng cho phiên mới; thẻ đã học giữ đúng track) |
| **Dữ liệu ngoại tuyến** | *(chỉ đọc / trigger)* | 1 dòng trạng thái | Tự tải ngầm | Chỉ hiện ngôn ngữ tự nhiên: `Đã sẵn sàng` / `Đang tải...` / `Thử lại`. **Không** hiện `SW`, `SHA-256`, `IndexedDB` |

### Nhóm 5 — `Thông tin`

| Hàng điều hướng | Hành vi |
|---|---|
| **Phiên bản** | Chỉ đọc, VD `0.3.0` (không ghi `PR6`, `M2`) |
| **Nguồn dữ liệu** | Mở dialog/trang con gọn nêu rõ nguồn dữ liệu nét hiện dùng (`hanzi-writer-data` / Make Me a Hanzi) và phạm vi hiện tại (20 chữ xác minh, chưa gồm toàn bộ HSK) |
| **Giấy phép** | Mở dialog/trang con tóm tắt giấy phép mã nguồn mở (Arphic Public License / MIT) bằng tiếng Việt dễ hiểu |

---

## 2. Danh sách tùy chọn ĐÃ ẨN / HOÃN (Deferred — Không render trong UI)

| Khóa / Ý tưởng | Trạng thái | Lý do không hiển thị |
|---|---|---|
| `connectedStrokesV1` (viết nối nét) | **Ẩn hoàn toàn** | Chưa có tập dữ liệu kiểm chứng tỷ lệ nhận nhầm/bỏ sót; không để chữ debug trong UI |
| `debugMode` / `eventLog` / đo latency | **Ẩn hoàn toàn** | Chỉ dùng trong `/session/demo` nội bộ dev |
| `meaningRecall` | **Bật sau khi nối UI** | Logic SRS đã sẵn (`meaningRecallOutcome` trong `srsEngine.ts`), nhưng `StudySessionPage` chưa có bước hỏi nghĩa trước khi viết. **Nếu chưa nối UI ở Phase C thì tạm ẩn toggle này** — cấm render toggle không có tác dụng! |
| Quản lý tải rời nhiều gói HSK | **Hoãn** | Hiện mới có duy nhất 1 gói `starter-core` tự đóng gói sẵn cùng app |
| Góp ý / Link hỗ trợ | **Ẩn nếu chưa có URL** | Chỉ hiện trong Drawer khi cấu hình URL thật (`VITE_FEEDBACK_URL`) |

---

## 3. Quy tắc cho Cài đặt nhanh trong bài (`D14`)

Modal `D14` (mở từ bánh răng `⚙` trong `SessionShell`) **chỉ hiển thị tập con an toàn**:
- `Chế độ viết` (đổi khi còn mực trên bảng → bắt buộc mở `ConfirmDialog D15`)
- `Độ dễ nhận nét` (`%`)
- `Tự phát âm`
- `Kiểu mực`
- `Hiện lưới` / `Kiểu lưới`
- `Chỉ nhận bút (S Pen)`
- `Hiện Pinyin` / `Hiện nghĩa` / `Hiện âm Hán Việt` / `Hiện bộ thủ`
- `Tự chuyển chữ`

Không đưa `Theme`, `Ngôn ngữ`, `Số thẻ mỗi nhóm`, `Nguồn dữ liệu` hay `Xóa dữ liệu` vào `D14`.
