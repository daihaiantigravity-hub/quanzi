import { MoreVertical } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { Popover } from '../../../components/ui/Popover'

export interface SetPreviewChip {
  id: string
  text: string
  learned: boolean
}

export interface SetPreviewModalProps {
  open: boolean
  title: string
  description: string
  totalCount: number
  learnedCount: number
  allLearned?: boolean
  chips: SetPreviewChip[]
  primaryLabel: string
  onClose: () => void
  onPrimary: () => void
  onViewAll: () => void
  onPractice: () => void
  onMarkAllKnown: () => void
  onChipClick?: (chip: SetPreviewChip) => void
}

export function SetPreviewModal({
  open,
  title,
  description,
  totalCount,
  learnedCount,
  allLearned = false,
  chips,
  primaryLabel,
  onClose,
  onPrimary,
  onViewAll,
  onPractice,
  onMarkAllKnown,
  onChipClick,
}: SetPreviewModalProps) {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const pct = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0
  const visibleChips = chips.slice(0, 10)
  const extraCount = Math.max(0, totalCount - visibleChips.length)

  return (
    <Modal
      open={open}
      onClose={() => {
        setMenuOpen(false)
        onClose()
      }}
      title={title}
      showCloseButton
      maxWidthClass="max-w-[380px]"
      className="!bg-[var(--qz-bg)]"
      headerRight={
        <div className="relative">
          <button
            type="button"
            aria-label={t('sets.preview.options')}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)]"
          >
            <MoreVertical size={18} />
          </button>
          <Popover open={menuOpen} onClose={() => setMenuOpen(false)}>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                onMarkAllKnown()
              }}
              className="flex w-full cursor-pointer items-center rounded-[10px] px-3 py-2 text-left text-[13.5px] font-medium hover:bg-[var(--qz-surface-muted)]"
            >
              {t('sets.preview.markAll')}
            </button>
          </Popover>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[13px] text-[var(--qz-text-secondary)]">
            <span className="qz-tabular">{t('sets.preview.cards', { count: totalCount })}</span>
            <span className="qz-tabular font-semibold text-[var(--qz-text)]">
              {learnedCount}/{totalCount} · {pct}%
            </span>
          </div>
          {description && (
            <p className="text-[13.5px] leading-relaxed text-[var(--qz-text-secondary)]">
              {description}
            </p>
          )}
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--qz-surface-muted)]">
            <div
              className="h-full rounded-full bg-[var(--qz-primary)] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {visibleChips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleChips.map((chip) =>
              onChipClick ? (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => onChipClick(chip)}
                  className={
                    chip.learned
                      ? 'qz-hanzi-serif cursor-pointer rounded-[10px] bg-[var(--qz-primary)] px-2.5 py-1 text-[16px] text-[var(--qz-primary-contrast)] transition-opacity hover:opacity-80'
                      : 'qz-hanzi-serif cursor-pointer rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-bg)] px-2.5 py-1 text-[16px] text-[var(--qz-text)] transition-colors hover:border-[var(--qz-border-strong)]'
                  }
                >
                  {chip.text}
                </button>
              ) : (
                <span
                  key={chip.id}
                  className={
                    chip.learned
                      ? 'qz-hanzi-serif rounded-[10px] bg-[var(--qz-primary)] px-2.5 py-1 text-[16px] text-[var(--qz-primary-contrast)]'
                      : 'qz-hanzi-serif rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-bg)] px-2.5 py-1 text-[16px] text-[var(--qz-text)]'
                  }
                >
                  {chip.text}
                </span>
              ),
            )}
            {extraCount > 0 && (
              <span className="inline-flex items-center rounded-[10px] bg-[var(--qz-surface-muted)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--qz-text-secondary)]">
                +{extraCount}
              </span>
            )}
          </div>
        )}

        <div className="space-y-2 pt-1">
          <Button variant="primary" className="w-full rounded-full" onClick={onPrimary}>
            {primaryLabel}
          </Button>
          <div className={allLearned ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-2 gap-2'}>
            <Button variant="secondary" className="!rounded-full !bg-[var(--qz-bg)]" onClick={onViewAll}>
              {t('sets.preview.viewAll')}
            </Button>
            {!allLearned && (
              <Button variant="secondary" className="!rounded-full !bg-[var(--qz-bg)]" onClick={onPractice}>
                {t('sets.preview.practice')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}
