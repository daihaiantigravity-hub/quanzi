# Home: Zishu → Quanzi

## Phạm vi và bằng chứng

- Nguồn đang chạy: <https://zishu.vercel.app/>, kiểm tra ngày 30/12/2026 ở 390 × 844 và 1100 × 660.
- Ảnh Phase 00: [Home mới](../../phase-00/images/HOME-014.jpg), [đã ôn hết và bộ gần đây](../../phase-00/images/HOME-055.jpg), [màn rộng](../../phase-00/images/HOME-106.jpg), [hộp chuỗi học](../../phase-00/images/HOME-067.jpg).
- Phiên Zishu đang mở có 2 mục đã học, mục tiêu 100 đến 29/1, trạng thái “All caught up” và bộ gần đây HSK 1. Các con số này là dữ liệu của phiên khảo sát, không phải hằng số giao diện.
- Phiên Quanzi đang mở có một bài đang học dở và chưa đặt mục tiêu. Không thay đổi dữ liệu phiên này để tạo ảnh giống nguồn.

## Ánh xạ và chủ sở hữu

| Zishu | Quanzi | Mã chính |
| --- | --- | --- |
| Tab Home | `/home` | `src/features/home/pages/HomePage.tsx` |
| Thẻ mục tiêu → Progress | `/progress` | `src/features/home/components/GoalRingCard.tsx` |
| Lửa → Streak Settings | Hộp thoại trong AppShell | `src/features/home/components/StreakDialog.tsx` |
| Search Characters | `/dictionary` | `src/features/dictionary/` |
| Recent Sets | `/sets/:id` cho bộ Cơ bản hiện có | `src/features/home/pages/HomePage.tsx` |

## Quy tắc đã quan sát trực tiếp

- Home bắt đầu ở y≈72 sau header cao khoảng 56 px. Mobile có lề 16 px, thẻ rộng 358 px tại khổ 390. Màn rộng giới hạn cột Home ở 640 px và căn giữa.
- Ở trạng thái “All caught up”, thẻ trạng thái cao khoảng 58 px, thẻ mục tiêu 194 px, Endless Practice và Search Characters 84 px. Khoảng cách từ mục tiêu tới Endless là khoảng 24 px.
- Khi cuộn màn rộng, header rời khỏi vùng nhìn; thanh tab dưới cùng vẫn cố định. Recent Sets nằm dưới Search và có thể xuống dưới nếp gấp của viewport 660 px.
- Chạm lửa mở hộp thoại chứa chuỗi hiện tại, kỷ lục, chỉ tiêu hôm nay và nút đóng. Chạm thẻ mục tiêu chuyển sang Progress. Chạm Search mở màn tra cứu; Back trở về Home. Chạm bộ gần đây mở phần xem trước bộ.

## Đã đối chiếu ở Quanzi

- Đã chỉnh cột Home, kích thước và khoảng cách thẻ, vòng mục tiêu, các thẻ hành động và hộp chuỗi học theo hai khổ trên. Giữ tiếng Việt và giao diện Rice Paper theo hợp đồng Quanzi.
- Đã xác nhận lối từ mục tiêu sang `/progress`, từ Search sang `/dictionary`, mở/đóng hộp chuỗi học; trình duyệt local không báo lỗi console.
- `npm run lint`, `npm run typecheck`, `npm test` (47/47) và `npm run build` đạt. Lint còn một cảnh báo không liên quan tại `.agents/skills/design-system/scripts/generate-tokens.cjs`.

## Khác biệt còn lại

- Zishu dùng HSK 1 gồm 300 thẻ; Quanzi hiện có bộ Cơ bản gồm 13 thẻ và dữ liệu HSK riêng. Home chưa theo dõi bộ vừa mở; thẻ gần đây hiện chỉ trỏ tới bộ Cơ bản và mở trang bộ, còn Zishu mở hộp xem trước.
- Chưa so trực tiếp trạng thái mục tiêu 100/đã học 1 trên cùng dữ liệu trình duyệt local, vì phiên local hiện chưa có mục tiêu. Bố cục được đối chiếu với ảnh Phase 00 và trạng thái live của Zishu.
- Biểu tượng và font của Zishu là bản Flutter đang chạy; Quanzi dùng font hệ thống và Lucide. Chưa xác minh ngưỡng trạng thái “on pace” của Zishu từ một phiên quan sát.
