import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'

export interface GoalRingCardProps {
  hasGoal: boolean
  percent: number
  targetLabel: string
  subtitle: string
  paceLabel: string
  onTrack?: boolean
}

export function GoalRingCard({
  hasGoal,
  percent,
  targetLabel,
  subtitle,
  paceLabel,
  onTrack = true,
}: GoalRingCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <Link to="/progress" className="block no-underline">
      <Card className="flex items-center justify-between gap-4 transition-colors hover:bg-[var(--qz-surface-muted)]">
        <div className="min-w-0 space-y-1">
          {hasGoal ? (
            <>
              <div className="qz-tabular text-[26px] font-bold leading-none text-[var(--qz-text)]">
                {targetLabel}
              </div>
              <div className="text-[13px] text-[var(--qz-text-secondary)]">{subtitle}</div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[12px]">
                <span className="text-[var(--qz-text-secondary)]">{paceLabel}</span>
                <span className="rounded-full bg-[var(--qz-surface-muted)] px-2 py-0.5 font-medium text-[var(--qz-text)]">
                  {onTrack ? 'đúng tiến độ' : 'cần cố gắng'}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="text-[15.5px] font-semibold text-[var(--qz-text)]">
                Chưa đặt mục tiêu
              </div>
              <div className="text-[13px] text-[var(--qz-text-secondary)]">
                Chạm để thiết lập nhịp học mỗi ngày
              </div>
            </>
          )}
        </div>

        <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
          <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="var(--qz-surface-muted)"
              strokeWidth="6"
            />
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="var(--qz-primary)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 36 36)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
            <span className="qz-tabular text-[15px] font-bold text-[var(--qz-text)]">
              {hasGoal ? `${clamped}%` : '—'}
            </span>
            <span className="text-[10px] text-[var(--qz-text-secondary)]">đạt</span>
          </div>
        </div>
      </Card>
    </Link>
  )
}
