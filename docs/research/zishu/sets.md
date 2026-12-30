# Bộ chữ: Zishu → Quanzi

## Nguồn và tuyến

Đối chiếu trực tiếp `https://zishu.vercel.app/` (tab Sets) với `http://localhost:4173/sets` ngày 30/12/2026 ở 390 × 844 và 1100 × 660. Ảnh Phase 00 liên quan: [lưới điện thoại](../../phase-00/images/SET-013.jpg), [chọn bộ](../../phase-00/images/SET-079.jpg), [lưới máy tính](../../phase-00/images/SET-103.jpg), [xem trước](../../phase-00/images/SET-115.jpg), [bộ cá nhân rỗng](../../phase-00/images/CUS-017.jpg).

| Nguồn Zishu | Quanzi | Mã chính |
| --- | --- | --- |
| Tab Sets | `/sets` | `src/features/sets/pages/SetsPage.tsx` |
| Xem trước bộ | Hộp thoại trên `/sets` | `src/features/sets/components/SetPreviewModal.tsx` |
| View All → nhóm | `/sets/:id` | `src/features/sets/pages/SetDetailPage.tsx` |
| Create Set | Hộp thoại trên `/sets` | `src/features/sets/pages/SetsPage.tsx` |

## Quy tắc quan sát từ bản đang chạy

- Màn 390 px: tên trang ở x≈16, y≈80; Built-in/Custom nằm ở hàng dưới. Lưới bắt đầu y≈180, hai cột 171 px, gap 16. Màn 1100 px: tên trang và switch cùng hàng, bốn cột 255 px, lưới bắt đầu y≈140. Header, tên trang, switch và thanh tab dưới đứng yên khi cuộn lưới.
- Kính lúp mở chế độ chọn bộ, thêm ô tìm ở y≈172 trên điện thoại và y≈132 trên máy tính. Lưới lui xuống khoảng 64 px, mỗi thẻ có checkbox; kính lúp thành dấu X. Tìm kiếm lọc ngay khi gõ. Chuyển sang Custom và quay lại giữ chế độ chọn bộ.
- Chạm thẻ HSK 1 mở hộp xem trước rộng khoảng 310 px trên điện thoại, gồm tổng số thẻ, tiến độ, 10 chữ đầu dạng lưới 5 × 2, nút học nhóm 1, xem tất cả, luyện tập. Menu có “Mark All as Learned”. View All tới danh sách nhóm; chạm nhóm tới lưới chữ.
- Custom rỗng có biểu tượng thư mục, lời nhắc và nút tạo bộ ở giữa. Dấu cộng mở bảng chọn Create Folder/Create Set; Create Set mở hộp có tên, kiểu tách chữ/từ và nội dung.

## Đã thực hiện và giới hạn

- Quanzi dùng vùng cuộn lưới riêng, lưới 2/4 cột, vị trí header/switch/tìm kiếm, thẻ vuông và hộp xem trước gần kích thước Zishu. Chữ bìa HSK 1–6 dùng dạng số Hán từ dữ liệu nét cục bộ `/data/characters/*.json`; dữ liệu học vẫn dùng catalog hiện có. Bộ Cơ bản và công tắc HSK 3.0/2.0 được giữ phía dưới các bộ HSK.
- Kiểm tra trực tiếp bản local: mở/đóng xem trước, View All tới `/sets/hsk3-1`, mở/đóng chế độ chọn bộ, cuộn lưới trong khi header và ô tìm đứng yên, chuyển Custom, mở bảng tạo và hộp tạo bộ. Không ghi dữ liệu học trong lúc khảo sát.
- Khác biệt còn lại: Zishu có HSK 1 gồm 300 thẻ và HSK 2 gồm 197 thẻ, còn catalog HSK 3.0 của Quanzi có 506 và 750; Quanzi còn bộ Cơ bản, công tắc chuẩn HSK và một bộ HSK 7–9 gộp. Zishu có thêm nhiều bộ phân loại mà Quanzi chưa có dữ liệu tương ứng. Từ ngữ giữ tiếng Việt theo quy định sản phẩm; biểu tượng/font của Flutter Zishu cũng khác React/Lucide của Quanzi. Tiến độ phản ánh hai phiên trình duyệt khác nhau.
