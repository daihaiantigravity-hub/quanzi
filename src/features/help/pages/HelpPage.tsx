import { PageShell } from '../../../components/layout/PageShell'
import { Card } from '../../../components/ui/Card'

const HELP_SECTIONS = [
  {
    title: '1. Các vòng học & chấm điểm',
    body: 'Chế độ Học đi qua 3 vòng: Tô nét → Theo khung → Ô trống. Bạn có thể chạm vào 3 chấm vòng trên thanh tiêu đề để quay lại vòng trước nếu muốn tô lại, nhưng không nhảy tắt lên vòng sau.',
  },
  {
    title: '2. Bút cảm ứng, gợi ý nét & chuỗi ngày',
    body: 'Nếu dùng máy tính bảng có bút (như S Pen), bạn có thể bật "Chỉ nhận bút" trong Cài đặt để tì tay thoải mái không bị nhận nhầm. Khi viết sai 3 lần ở 1 nét, ứng dụng sẽ tự gợi ý đường đi. Ngày học mới tính từ 04:00 sáng.',
  },
  {
    title: '3. Tạo bộ chữ cá nhân & thư mục',
    body: 'Trong tab Bộ chữ → Cá nhân, bấm dấu + để tạo thư mục hoặc bộ chữ mới. Bạn có thể dán danh sách chữ/từ (dùng dấu phẩy cho từ ghép) và chỉnh sửa thêm/xóa bất cứ lúc nào. Xóa bộ không làm mất lịch sử học.',
  },
  {
    title: '4. Sửa nghĩa riêng & chữ thường sai',
    body: 'Trong bài luyện viết, chạm trực tiếp vào dòng nghĩa để tự ghi chú theo cách hiểu của bạn (để trống rồi Lưu để quay lại nghĩa gốc). Mục Tiến độ sẽ tự thống kê những chữ bạn hay sai sau khi luyện đủ lượt.',
  },
]

export function HelpPage() {
  return (
    <PageShell title="Trợ giúp" backTo="/home">
      <div className="space-y-3">
        {HELP_SECTIONS.map((sec) => (
          <Card key={sec.title} className="space-y-1.5">
            <h2 className="text-[15px] font-semibold text-[var(--qz-text)]">{sec.title}</h2>
            <p className="text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
              {sec.body}
            </p>
          </Card>
        ))}
      </div>
    </PageShell>
  )
}
