import { useTranslation } from 'react-i18next'
import { canJumpToStage } from '../../../../core/session/sessionMachine'
import { STAGE_ORDER } from '../../../../core/stroke-engine/strokeEngine.types'
import type { SessionMode, WritingStage } from '../../../../types/domain.types'
import { cn } from '../../../../utils/cn'

export interface StageIndicatorProps {
  sessionMode: SessionMode
  stage: WritingStage
  maxReachedStage: WritingStage
  onSelectStage: (stage: WritingStage) => void
  className?: string
}

export function StageIndicator({
  sessionMode,
  stage,
  maxReachedStage,
  onSelectStage,
  className,
}: StageIndicatorProps) {
  const { t } = useTranslation()
  const activeIdx = STAGE_ORDER.indexOf(stage)

  return (
    <div
      className={cn('flex items-center justify-center gap-0', className)}
      role="group"
      aria-label={t('writing.stageGroupAria')}
    >
      {STAGE_ORDER.map((s, idx) => {
        const isFilled = idx <= activeIdx
        const isCurrent = idx === activeIdx
        const unlocked = canJumpToStage({
          sessionMode,
          targetStage: s,
          maxReachedStage,
        })
        const label = t(`writing.stages.${s}`)
        return (
          <button
            key={s}
            type="button"
            disabled={!unlocked}
            onClick={() => {
              if (unlocked) onSelectStage(s)
            }}
            aria-label={
              unlocked
                ? t('writing.stageDotAria', { stage: label })
                : t('writing.stageLockedAria', { stage: label })
            }
            aria-current={isCurrent ? 'step' : undefined}
            title={unlocked ? label : t('writing.stageLockedAria', { stage: label })}
            className="inline-flex h-[44px] w-[14px] flex-none -my-3 items-center justify-center rounded-full disabled:cursor-not-allowed cursor-pointer disabled:opacity-45"
          >
            <span
              className={cn(
                'block h-2.5 w-2.5 rounded-full border transition-colors',
                isFilled
                  ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)]'
                  : 'border-[var(--qz-border-strong)] bg-transparent',
              )}
            />
          </button>
        )
      })}
    </div>
  )
}
