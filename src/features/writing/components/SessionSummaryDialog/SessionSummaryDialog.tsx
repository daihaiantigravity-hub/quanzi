import { AlertCircle, CheckCircle2, Clock, ListChecks, Repeat2, Star, XCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../../../components/ui/Button'
import { formatDurationMs } from '../../../../core/session/studyMetrics'

export interface SessionSummaryDialogProps {
  open: boolean
  confirmationRatePercent: number | null
  completedCards: number
  confirmedAttempts: number
  correctCount: number
  incorrectCount: number
  forgotCount: number
  totalMistakes: number
  totalDurationMs: number
  hasUnfinishedCard?: boolean
  showContinueButton?: boolean
  continueLabel?: string
  onClose: () => void
  onContinue?: () => void
  onDone: () => void
}

export function SessionSummaryDialog({
  open,
  confirmationRatePercent,
  completedCards,
  confirmedAttempts,
  correctCount,
  incorrectCount,
  forgotCount,
  totalMistakes,
  totalDurationMs,
  hasUnfinishedCard,
  showContinueButton = true,
  continueLabel,
  onClose,
  onContinue,
  onDone,
}: SessionSummaryDialogProps) {
  const { t } = useTranslation()
  const doneBtnRef = useRef<HTMLButtonElement | null>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    prevFocusRef.current = document.activeElement as HTMLElement | null
    doneBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      prevFocusRef.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qz-overlay)] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-summary-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[332px] rounded-[28px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-6 text-[var(--qz-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-2">
          <Star size={20} fill="currentColor" strokeWidth={1.5} />
          <h2 id="session-summary-title" className="text-[20px] font-semibold tracking-tight">
            {t('writing.summary.title')}
          </h2>
        </div>

        <div className="mb-5 rounded-[18px] bg-[var(--qz-surface-muted)] px-4 py-5 text-center">
          <div className="qz-tabular text-[44px] font-bold leading-none tracking-tight">
            {confirmationRatePercent === null ? '—' : `${confirmationRatePercent}%`}
          </div>
          <div className="mt-1.5 text-[13.5px] text-[var(--qz-text-secondary)]">
            {confirmationRatePercent === null
              ? t('writing.summary.emptyRate')
              : t('writing.summary.accuracy')}
          </div>
        </div>

        <dl className="space-y-2.5 text-[14px]">
          <SummaryRow
            icon={<ListChecks size={16} strokeWidth={2} />}
            label={t('writing.summary.completedCards')}
            value={completedCards}
          />
          <SummaryRow
            icon={<Repeat2 size={16} strokeWidth={2} />}
            label={t('writing.summary.confirmedAttempts')}
            value={confirmedAttempts}
          />
          <SummaryRow
            icon={<CheckCircle2 size={16} strokeWidth={2} />}
            label={t('writing.summary.correct')}
            value={correctCount}
          />
          <SummaryRow
            icon={<XCircle size={16} strokeWidth={2} />}
            label={t('writing.summary.incorrect')}
            value={incorrectCount}
          />
          {forgotCount > 0 && (
            <SummaryRow
              icon={<AlertCircle size={16} strokeWidth={2} />}
              label={t('writing.summary.forgot')}
              value={forgotCount}
            />
          )}
          <SummaryRow
            icon={<AlertCircle size={16} strokeWidth={2} />}
            label={t('writing.summary.mistakes')}
            value={totalMistakes}
          />
          <SummaryRow
            icon={<Clock size={16} strokeWidth={2} />}
            label={t('writing.summary.time')}
            value={formatDurationMs(totalDurationMs)}
          />
        </dl>

        {hasUnfinishedCard && (
          <p className="mt-4 rounded-[12px] bg-[var(--qz-surface-muted)] px-3 py-2 text-[12px] leading-snug text-[var(--qz-text-secondary)]">
            {t('writing.summary.discardNote')}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          {showContinueButton && (
            <Button variant="ghost" size="sm" onClick={onContinue ?? onClose}>
              {continueLabel ?? t('writing.summary.continueWriting')}
            </Button>
          )}
          <Button ref={doneBtnRef} variant="primary" size="sm" onClick={onDone}>
            {t('writing.summary.done')}
          </Button>
        </div>
      </div>
    </div>
  )
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number | string
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="flex items-center gap-2.5 text-[var(--qz-text-secondary)]">
        {icon}
        <span>{label}</span>
      </dt>
      <dd className="qz-tabular font-semibold">{value}</dd>
    </div>
  )
}
