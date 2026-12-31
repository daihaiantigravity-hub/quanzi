import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import styles from './GoalRingCard.module.scss'

export interface GoalRingCardProps {
  hasGoal: boolean
  percent: number
  targetLabel: string
  targetDescription: string
  targetDate?: string
  paceLabel: string
  onTrack?: boolean
}

export function GoalRingCard({
  hasGoal,
  percent,
  targetLabel,
  targetDescription,
  targetDate,
  paceLabel,
  onTrack = true,
}: GoalRingCardProps) {
  const { t } = useTranslation()
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const radius = 68
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <Link to="/progress" className={styles.card}>
      <div className={styles.copy}>
        {hasGoal ? (
          <>
            <strong className={styles.target}>{targetLabel}</strong>
            <span className={styles.description}>{targetDescription}</span>
            {targetDate && (
              <strong className={styles.date}>{targetDate}</strong>
            )}
            <span className={styles.pace}>{paceLabel}</span>
          </>
        ) : (
          <>
            <strong className={styles.unsetTitle}>{t('home.noGoal')}</strong>
            <span className={styles.description}>
              {t('home.setGoalHint')}
            </span>
          </>
        )}
      </div>

      <div
        className={styles.ring}
        aria-label={
          hasGoal ? `${clamped}% ${t('home.achieved')} ${t('home.goal')}` : t('home.noGoal')
        }
      >
        <svg viewBox="0 0 152 152" aria-hidden="true">
          <circle
            cx="76"
            cy="76"
            r={radius}
            fill="none"
            stroke="var(--qz-grid)"
            strokeWidth="7"
          />
          {hasGoal && clamped > 0 && (
            <circle
              cx="76"
              cy="76"
              r={radius}
              fill="none"
              stroke="var(--qz-primary)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 76 76)"
            />
          )}
        </svg>
        <div className={styles.ringContent}>
          <strong className={styles.percent}>
            {hasGoal ? `${clamped}%` : '—'}
          </strong>
          <span className={styles.there}>
            {hasGoal ? t('home.achieved') : t('home.goal')}
          </span>
          {hasGoal && (
            <span className={styles.status}>
              {onTrack ? t('home.onPace') : t('home.needsWork')}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
