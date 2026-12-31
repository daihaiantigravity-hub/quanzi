import {
  AlertCircle,
  BookOpen,
  ChartNoAxesCombined,
  CheckCheck,
  Flame,
  GraduationCap,
  Hand,
  Lightbulb,
  Pencil,
  Rocket,
  SlidersHorizontal,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { PageShell } from '../../../components/layout/PageShell'

const HELP_SECTIONS: {
  title: string
  icon: LucideIcon
  items: string[]
}[] = [
  {
    title: 'Bắt đầu',
    icon: Rocket,
    items: [
      'Mở tab **Sets** và chạm vào một bộ chữ',
      'Chạm nút để học nhóm chữ mới đầu tiên',
      'Chạm **Practice** để tự kiểm tra các chữ đó',
      'Quay lại **Home** mỗi ngày để làm **Daily Review**',
    ],
  },
  {
    title: 'Chế độ luyện tập',
    icon: GraduationCap,
    items: [
      '**Learning Mode:** học chữ mới qua 3 bước: có gợi ý, chỉ có nét viền, rồi tự viết theo trí nhớ. Chạm dấu chấm dưới tiêu đề để quay lại bước trước',
      '**Practice All:** tự kiểm tra toàn bộ chữ trong một bộ',
      '**Daily Review (Home):** ôn lại các chữ đến hạn hôm nay',
      '**Endless Practice (Home):** tiếp tục luyện mọi chữ đã học; chữ nào sai sẽ xuất hiện nhiều hơn',
      'Chạm vào bất kỳ chữ nào trong bộ để xem nghĩa, sau đó **Learn** hoặc **Practice** riêng chữ đó',
    ],
  },
  {
    title: 'Viết chữ Hán',
    icon: Pencil,
    items: [
      'Chọn cách viết trong **Settings → Writing Mode**',
      'Viết từng nét: sau 3 lần sai ở một nét, gợi ý sẽ hiện ra',
      '**Next Step** hiển thị nét tiếp theo, **Show All** hiển thị toàn bộ chữ, **Erase** làm lại từ đầu',
      'Viết tự do toàn bộ chữ: chạm **Check** khi hoàn tất',
    ],
  },
  {
    title: 'Chuỗi ngày học (Daily Streak)',
    icon: Flame,
    items: [
      'Chạm biểu tượng ngọn lửa ở trên cùng để xem chuỗi hiện tại và kỷ lục',
      'Học đủ số chữ mới mỗi ngày để duy trì chuỗi',
      'Con số này lấy từ mục tiêu học tập trong tab **Progress**',
    ],
  },
  {
    title: 'Bộ chữ (Character Sets)',
    icon: BookOpen,
    items: [
      '**Built-in:** các bộ có sẵn. Chạm nút tìm kiếm để thêm bộ khác',
      '**Custom:** chạm **+** để tạo bộ mới (nhập hoặc dán chữ) hoặc thư mục',
      'Chạm **⋮** trên bộ tùy chỉnh để sửa, đổi tên, đổi màu, di chuyển, gộp hoặc đánh dấu tất cả là đã học',
      'Chọn chữ đại diện bìa trong **Edit Set**',
      'Dấu tích cho biết bạn đã hoàn thành bộ đó',
    ],
  },
  {
    title: 'Đánh dấu đã học (Mark as Learned)',
    icon: CheckCheck,
    items: [
      '**Đã biết một số chữ Hán?** Bỏ qua các chữ bạn đã biết',
      'Chạm ảnh đại diện (góc trên bên trái) để mở menu → **Data & Progress → Mark as Learned**',
      'Dán các chữ bạn biết hoặc nhập tệp CSV/TSV',
      'Với toàn bộ một bộ tùy chỉnh: chạm **⋮** trên bộ đó → **Mark All as Learned**',
    ],
  },
  {
    title: 'Định nghĩa tùy chỉnh (Custom Definitions)',
    icon: Pencil,
    items: [
      'Thêm nghĩa của riêng bạn cho bất kỳ chữ hoặc từ nào',
      'Khi đang luyện, chạm vào nghĩa trên màn hình để chỉnh sửa',
      'Nghĩa của bạn sẽ được dùng ở mọi nơi trong ứng dụng',
      'Rất hữu ích cho mẹo nhớ và ghi chú cá nhân',
    ],
  },
  {
    title: 'Từ hay sai (Missed Words)',
    icon: AlertCircle,
    items: [
      'Tab **Progress → Most Missed** liệt kê những chữ bạn sai nhiều nhất',
      'Một chữ xuất hiện sau khi có từ 3 lần thử trở lên',
      'Chạm **View All** để xem tỷ lệ sai của từng chữ',
      'Chạm vào một chữ để luyện tập',
      '**Endless Practice** sẽ cho xuất hiện các chữ này thường xuyên hơn',
    ],
  },
  {
    title: 'Mẹo học hiệu quả',
    icon: Lightbulb,
    items: [
      'Luyện tập mỗi ngày, kể cả chỉ 5–10 phút',
      'Làm **Daily Review** mỗi ngày',
      'Sau bài kiểm tra, chạm **Practice Incorrect**',
      'Chạm vào một chữ để xem nghĩa và nghe phát âm',
    ],
  },
  {
    title: 'Giao diện & Tùy chỉnh',
    icon: SlidersHorizontal,
    items: [
      '**Settings → Theme:** System, Light, Dark hoặc Duotone (chỉ hai màu)',
      'Bạn cũng có thể đổi màu chủ đề, kiểu nét và (trên iPad) kích thước vùng viết',
      '**Stroke Leniency** thiết lập mức độ kiểm tra nét nghiêm ngặt hay nới lỏng',
      'Chạm tên của bạn trong menu để đổi tên và ảnh đại diện',
    ],
  },
  {
    title: 'Theo dõi tiến độ (Progress Tracking)',
    icon: ChartNoAxesCombined,
    items: [
      'Tab **Progress:** số chữ đã học và thời gian học',
      'Đặt mục tiêu học tập',
      '**Practice History** trong menu liệt kê các phiên học trước đây',
      '**Data Backup** trong menu lưu hoặc chuyển dữ liệu của bạn',
    ],
  },
]

export function HelpPage() {
  return (
    <PageShell title="Trợ giúp" backTo="/home" contentClassName="!max-w-[760px]">
      <div className="space-y-6 pb-4">
        <section className="space-y-2">
          <SectionHeading icon={Hand} title="Chào mừng đến với MíngQuán!" />
          <p className="pl-[52px] text-[14px] leading-relaxed text-[var(--qz-text-secondary)]">
            MíngQuán giúp bạn học viết chữ Hán từng nét. Học chữ mới, sau đó ôn tập để ghi nhớ lâu.
          </p>
        </section>

        {HELP_SECTIONS.map((section) => {
          const List = section.title === 'Bắt đầu' ? 'ol' : 'ul'
          return (
            <section key={section.title} className="space-y-2">
              <SectionHeading icon={section.icon} title={section.title} />
              <List
                className={`space-y-1 text-[14px] leading-relaxed text-[var(--qz-text-secondary)] ${section.title === 'Bắt đầu' ? 'list-decimal pl-[72px]' : 'list-disc pl-[52px]'}`}
              >
                {section.items.map((item) => (
                  <li key={item} className="pl-0.5">
                    {formatHelpText(item)}
                  </li>
                ))}
              </List>
            </section>
          )
        })}
      </div>
    </PageShell>
  )
}

function SectionHeading({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
        <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <h2 className="text-[19px] font-semibold leading-tight tracking-tight text-[var(--qz-text)]">
        {title}
      </h2>
    </div>
  )
}

function formatHelpText(text: string): ReactNode[] {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-[var(--qz-text)]">{part.slice(2, -2)}</strong>
    }
    return part
  })
}
