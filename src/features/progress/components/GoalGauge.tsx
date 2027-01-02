import { Button } from '../../../components/ui/Button'
import { useTranslation } from 'react-i18next'

export interface GoalGaugeProps {
  percent: number
  targetText: string
  subtitle?: string
  onEditGoal: () => void
}

export function GoalGauge({ percent, targetText, subtitle, onEditGoal }: GoalGaugeProps) {
  const { t } = useTranslation()
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const radius = 84
  const circumference = Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div className="flex flex-col items-center pt-2">
      <div className="relative h-[126px] w-[220px]">
        <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
          <path
            d="M 26 104 A 84 84 0 0 1 194 104"
            fill="none"
            stroke="var(--qz-surface-muted)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 26 104 A 84 84 0 0 1 194 104"
            fill="none"
            stroke="var(--qz-primary)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="qz-tabular text-[36px] font-bold leading-none">{clamped}%</span>
          <span className="mt-1 text-[12.5px] text-[var(--qz-text-secondary)]">{targetText}</span>
        </div>
      </div>

      {subtitle && (
        <p className="mt-2 text-center text-[12.5px] text-[var(--qz-text-secondary)]">{subtitle}</p>
      )}

      <Button variant="secondary" size="sm" className="mt-3 !rounded-full !bg-[var(--qz-bg)]" onClick={onEditGoal}>
        {t('progress.editGoal')}
      </Button>
    </div>
  )
}
