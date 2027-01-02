import { Check, CheckSquare, Eye, EyeOff, Lightbulb, Repeat2, X } from 'lucide-react'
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
  repeatCurrentStage?: boolean
  onToggleRepeat?: () => void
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
  repeatCurrentStage = false,
  onToggleRepeat,
  onGrade,
}: WritingToolbarProps) {
  const { t } = useTranslation()
  const hasRepeatControl = Boolean(onToggleRepeat)

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        className={
          hasRepeatControl
            ? 'grid min-h-[48px] w-full max-w-[var(--qz-board-desktop)] grid-cols-4 gap-1.5'
            : 'flex min-h-[48px] w-full max-w-[480px] flex-wrap items-center justify-center gap-x-4 gap-y-1'
        }
      >
        <button
          type="button"
          onClick={onErase}
          disabled={disabled || isCommitting || !canErase}
          className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] text-[var(--qz-text)] transition-colors active:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35 ${hasRepeatControl ? 'w-full min-w-0 flex-col gap-0.5 px-1 text-[16px] font-medium' : 'min-w-[64px] gap-1 whitespace-nowrap px-2 text-[12.5px] font-medium'}`}
        >
          <X size={17} strokeWidth={2} />
          <span>{t('writing.tools.erase')}</span>
        </button>

        {display.showCheckButton ? (
          <button
            type="button"
            onClick={onCheck}
            disabled={disabled || isCommitting || !display.checkButtonEnabled}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] border border-[var(--qz-border-strong)] bg-[var(--qz-surface)] text-[var(--qz-text)] transition-colors active:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35 ${hasRepeatControl ? 'w-full min-w-0 flex-col gap-0.5 px-1 text-[16px] font-semibold' : 'min-w-[76px] gap-1 whitespace-nowrap px-2 text-[12.5px] font-semibold'}`}
          >
            <CheckSquare size={16} strokeWidth={2} />
            <span>{t('writing.tools.check')}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onHint}
            disabled={disabled || isCommitting || display.showCheckmarkBadge}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] text-[var(--qz-text)] transition-colors active:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35 ${hasRepeatControl ? 'w-full min-w-0 flex-col gap-0.5 px-1 text-[16px] font-medium' : 'min-w-[76px] gap-1 whitespace-nowrap px-2 text-[12.5px] font-medium'}`}
          >
            <Lightbulb size={17} strokeWidth={2} />
            <span>{t('writing.tools.nextStep')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleReveal}
          disabled={disabled || isCommitting}
          className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] text-[var(--qz-text)] transition-colors active:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-35 ${hasRepeatControl ? 'w-full min-w-0 flex-col gap-0.5 px-1 text-[16px] font-medium' : 'min-w-[76px] gap-1 whitespace-nowrap px-2 text-[12.5px] font-medium'}`}
        >
          {display.showOutlineLayer ? (
            <EyeOff size={17} strokeWidth={2} />
          ) : (
            <Eye size={17} strokeWidth={2} />
          )}
          <span>{t(display.revealButtonLabelKey)}</span>
        </button>

        {onToggleRepeat && (
          <button
            type="button"
            onClick={onToggleRepeat}
            disabled={disabled || isCommitting}
            aria-pressed={repeatCurrentStage}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[10px] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${hasRepeatControl ? 'w-full min-w-0 flex-col gap-0.5 px-1 text-[16px]' : 'min-w-[76px] gap-1 whitespace-nowrap px-2 text-[12.5px]'} ${repeatCurrentStage ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]' : 'text-[var(--qz-text)] active:bg-[var(--qz-surface-muted)]'}`}
          >
            <Repeat2 size={16} strokeWidth={2} />
            <span>{t('writing.tools.repeat')}</span>
          </button>
        )}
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
