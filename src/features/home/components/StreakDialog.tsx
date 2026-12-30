import { Flame, Info } from 'lucide-react'
import { Modal } from '../../../components/ui/Modal'
import styles from './StreakDialog.module.scss'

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
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className={styles.title}>
          <Flame size={21} fill="currentColor" aria-hidden="true" />
          Chuỗi ngày học
        </span>
      }
      maxWidthClass="max-w-[310px]"
      className={styles.dialog}
    >
      <div className={styles.body}>
        <p>Chuỗi hiện tại: {currentStreak} ngày</p>
        <p>Kỷ lục: {bestStreak} ngày</p>

        <div className={styles.notice}>
          <Info size={17} aria-hidden="true" />
          <span>
            {!hasActiveGoal
              ? 'Đặt mục tiêu trong mục Tiến độ để bắt đầu theo dõi chuỗi ngày học.'
              : remaining === 0
                ? 'Bạn đã hoàn thành mục tiêu hôm nay!'
                : `Học thêm ${remaining} chữ/từ mới hôm nay để giữ chuỗi.`}
          </span>
        </div>

        <p className={styles.note}>Dựa trên mục tiêu tiến độ của bạn</p>

        <button type="button" className={styles.close} onClick={onClose}>
          Đóng
        </button>
      </div>
    </Modal>
  )
}
