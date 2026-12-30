# Bài học từ bộ chữ: Zishu → Quanzi

## Ánh xạ

| Zishu | Quanzi | Thành phần |
| --- | --- | --- |
| Sets → HSK 1 → Learn group 1 | `/sets` → HSK 1 → `/study/:id` | `StudySessionPage`, `SessionShell`, `CharacterInfo`, `WritingBoard`, `WritingToolbar` |

Đối chiếu trực tiếp Zishu và phiên local `/study/learn-my9w8hhv-wlwr` trên Edge, điện thoại và máy tính; tham chiếu thêm `docs/phase-00/WRT.md` (WRT-033, WRT-034, WRT-126). Hai phiên sử dụng dữ liệu HSK khác nhau nên chữ và số lượng thẻ không giống nhau.

## Trạng thái quan sát

- Zishu hiển thị tiêu đề HSK 1, ba chấm vòng học, Pinyin/nghĩa trên bảng viết, bảng vuông gần toàn chiều ngang điện thoại, công cụ Erase/Next Step/Show All gần đáy. Menu ba chấm trong vòng học có “I already know this”.
- Quanzi ban đầu hiện “MíngQuán” thay tên bộ, kèm dòng Hán Việt rỗng và một ô chữ đơn ở trên bảng. Các phần này đã được chỉnh. Bố cục điện thoại được giãn dọc để bảng và công cụ xuống gần vị trí nguồn hơn; ở 390 × 844 bảng bắt đầu y≈226, khớp với Zishu.
- Đã kiểm tra local ở 390 × 844 và 1100 × 660 sau sửa; menu, bảng viết và công cụ vẫn hiển thị. Lint, typecheck, 47 bài test và build đạt.

## Còn khác

- Zishu đang học 那 trong nhóm HSK 1 gồm 9 thẻ mới; phiên Quanzi đang học 的 trong hàng đợi 15 thẻ từ catalog HSK 3.0. Không thể đổi riêng màn hình mà vẫn giữ dữ liệu học nhất quán.
- Menu Quanzi còn các lệnh bổsung (xem thứ tự nét, viết lại vòng, không nhớ chữ này). Bảng Quanzi có chỉ số nét, mẫu mờ, và đường lưới nhạt khác nguồn.

## Khảo sát bố cục desktop (1100×660)

Đối chiếu WRT-099 (Zishu) với phiên local hiện tại (2024-12-30):

- **Zishu**: Bảng viết trái (~50% rộng), thông tin phải (ô chữ nhỏ + Pinyin/nghĩa + thanh công cụ Erase/Next Step/Show All).
- **Quanzi**: Bảng viết trái (~46% rộng), thông tin phải (Pinyin/nghĩa + thanh công cụ Xóa/Gợi ý nét/Ẩn mẫu). Thêm chỉ số nét "Nét 0/8" trong bảng.
- **Kết luận**: Bố cục 2 cột của Quanzi **đã khớp** với thiết kế nguồn Zishu ở màn hình ngang. Không cần đổi cấu trúc.
