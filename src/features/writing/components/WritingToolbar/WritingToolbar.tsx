import { Check, CheckSquare, Eye, EyeOff, Lightbulb, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../../../components/ui/Button'
import type { BoardDisplayState } from '../../../../core/session/writingContract'
import type { GradeVerdict } from '../../../../types/domain.types'

export interface WritingToolbarProps {
  display: BoardDisplayState
  canErase: boolean
  isCommitting?: boolean
  disabled?: boolean
  onErase: () => void
  onHint: () => void
  onCheck: () => void
  onToggleReveal: () => void
  onGrade?: (verdict: GradeVerdict) => void
}

/**
 * Toolbar driven purely by selectBoardDisplayState (PR1 A1/A2, PR3 C2).
 * - Reserves fixed height for the grade row (min-h-[52px]) so the writing board never shifts (T24).
 * - Keeps Check ALWAYS visible in self-check mode (disabled until valid ink exists).
 * - Reveal/Hide guide never replaces Check.
 */
export function WritingToolbar({
  display,
  canErase,
  isCommitting,
  disabled,
  onErase,
  onHint,
  onCheck,
  onToggleReveal,
  onGrade,
}: WritingToolbarProps) {
  const { t } = useTranslation()

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex min-h-[48px] w-full max-w-[400px] items-center justify-around gap-1">
        <button
          type="button"
          onClick={onErase}
          disabled={disabled || isCommitting || !canErase}
          className="inline-flex min-h-[44px] min-w-[72px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[13.5px] font-medium text-[var(--qz-text)] transition-colors hover:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <X size={17} strokeWidth={2} />
          <span>{t('writing.tools.erase')}</span>
        </button>

        {display.showCheckButton ? (
          <button
            type="button"
            onClick={onCheck}
            disabled={disabled || isCommitting || !display.checkButtonEnabled}
            className="inline-flex min-h-[44px] min-w-[92px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[var(--qz-border-strong)] bg-[var(--qz-surface)] px-3 text-[13.5px] font-semibold text-[var(--qz-text)] transition-colors hover:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <CheckSquare size={16} strokeWidth={2} />
            <span>{t('writing.tools.check')}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onHint}
            disabled={disabled || isCommitting || display.showCheckmarkBadge}
            className="inline-flex min-h-[44px] min-w-[92px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[13.5px] font-medium text-[var(--qz-text)] transition-colors hover:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Lightbulb size={17} strokeWidth={2} />
            <span>{t('writing.tools.nextStep')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleReveal}
          disabled={disabled || isCommitting}
          className="inline-flex min-h-[44px] min-w-[92px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[13.5px] font-medium text-[var(--qz-text)] transition-colors hover:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          {display.showOutlineLayer ? (
            <EyeOff size={17} strokeWidth={2} />
          ) : (
            <Eye size={17} strokeWidth={2} />
          )}
          <span>{t(display.revealButtonLabelKey)}</span>
        </button>
      </div>

      {/* Reserve space only in sessions that allow manual grading. */}
      {onGrade && (
        <div className="flex min-h-[52px] w-full max-w-[380px] items-center justify-center">
          {display.showGradeButtons && (
            <div className="grid w-full grid-cols-2 gap-3">
              <Button
                variant="secondary"
                size="lg"
                disabled={isCommitting}
                onClick={() => onGrade('incorrect')}
                className="border-[var(--qz-border-strong)]"
              >
                <X size={17} strokeWidth={2.2} />
                <span>{t('writing.tools.incorrect')}</span>
              </Button>
              <Button
                variant="primary"
                size="lg"
                disabled={isCommitting}
                onClick={() => onGrade('correct')}
              >
                <Check size={17} strokeWidth={2.4} />
                <span>{t('writing.tools.correct')}</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
