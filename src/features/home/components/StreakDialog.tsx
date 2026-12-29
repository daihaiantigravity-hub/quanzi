import { Flame } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'

export interface StreakDialogProps {
  open: boolean
  onClose: () => void
  currentStreak: number
  bestStreak: number
  dailyQuota: number
  learnedToday: number
  hasActiveGoal: boolean
}

export function StreakDialog({
  open,
  onClose,
  currentStreak,
  bestStreak,
  dailyQuota,
  learnedToday,
  hasActiveGoal,
}: StreakDialogProps) {
  const remaining = Math.max(0, dailyQuota - learnedToday)

  return (
    <Modal open={open} onClose={onClose} title="Chuỗi ngày học" showCloseButton maxWidthClass="max-w-[340px]">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[16px] bg-[var(--qz-surface-muted)] p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[26px] font-bold">
              <Flame size={22} className="text-[#C2410C]" />
              <span className="qz-tabular">{currentStreak}</span>
            </div>
            <div className="mt-1 text-[12px] text-[var(--qz-text-secondary)]">Chuỗi hiện tại</div>
          </div>
          <div className="rounded-[16px] bg-[var(--qz-surface-muted)] p-3.5 text-center">
            <div className="qz-tabular text-[26px] font-bold">{bestStreak}</div>
            <div className="mt-1 text-[12px] text-[var(--qz-text-secondary)]">Kỷ lục</div>
          </div>
        </div>

        <div className="rounded-[14px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[13.5px] leading-relaxed">
          {!hasActiveGoal
            ? 'Đặt mục tiêu hàng ngày trong mục Tiến độ để bắt đầu theo dõi chuỗi ngày học.'
            : remaining === 0
              ? 'Bạn đã hoàn thành mục tiêu hôm nay!'
              : `Học thêm ${remaining} chữ/từ mới hôm nay để giữ chuỗi.`}
        </div>

        <p className="text-[12px] text-[var(--qz-text-secondary)]">
          Dựa trên mục tiêu tiến độ của bạn. Ngày học mới bắt đầu lúc 04:00 sáng.
        </p>

        <Button variant="primary" className="w-full rounded-full" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </Modal>
  )
}
