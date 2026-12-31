import { Flame, Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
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
  const { t } = useTranslation()
  const remaining = Math.max(0, dailyQuota - learnedToday)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className={styles.title}>
          <Flame size={21} fill="currentColor" aria-hidden="true" />
          {t('home.streakDialog.title')}
        </span>
      }
      maxWidthClass="max-w-[310px]"
      className={styles.dialog}
    >
      <div className={styles.body}>
        <p>{t('home.streakDialog.current', { count: currentStreak })}</p>
        <p>{t('home.streakDialog.best', { count: bestStreak })}</p>

        <div className={styles.notice}>
          <Info size={17} aria-hidden="true" />
          <span>
            {!hasActiveGoal
              ? t('home.streakDialog.setGoal')
              : remaining === 0
                ? t('home.streakDialog.goalComplete')
                : t('home.streakDialog.remaining', { count: remaining })}
          </span>
        </div>

        <p className={styles.note}>{t('home.streakDialog.note')}</p>

        <button type="button" className={styles.close} onClick={onClose}>
          {t('home.streakDialog.close')}
        </button>
      </div>
    </Modal>
  )
}
