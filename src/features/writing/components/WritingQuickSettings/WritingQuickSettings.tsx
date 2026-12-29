import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { mapToleranceToLeniency } from '../../../../core/stroke-engine/strokeEngine.types'
import type { StrokeVisualType, WritingMode } from '../../../../types/domain.types'
import { cn } from '../../../../utils/cn'
import { useWritingDemoStore, type GridStyle } from '../../stores/writingDemo.store'

export interface WritingQuickSettingsProps {
  open: boolean
  allowedModes?: WritingMode[]
  activeWritingMode: WritingMode
  onRequestModeChange: (mode: WritingMode) => void
  onClose: () => void
}

const ALL_MODES: WritingMode[] = ['guidedNeat', 'guidedInk', 'selfCheck']
const STROKE_TYPES: StrokeVisualType[] = ['calligraphy', 'classic', 'invisible']
const GRID_STYLES: GridStyle[] = ['rice', 'cross']

export function WritingQuickSettings({
  open,
  allowedModes = ALL_MODES,
  activeWritingMode,
  onRequestModeChange,
  onClose,
}: WritingQuickSettingsProps) {
  const { t } = useTranslation()
  const store = useWritingDemoStore()
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    prevFocusRef.current = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--qz-overlay)] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="writing-settings-title"
      onClick={onClose}
    >
      <div
        className="max-h-[86dvh] w-full max-w-[420px] overflow-y-auto rounded-t-[24px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-5 sm:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="writing-settings-title" className="text-[18px] font-semibold">
            {t('writing.settings.title')}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t('writing.settings.close')}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--qz-surface-muted)]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 text-[14px]">
          <section className="space-y-2">
            <div className="font-medium text-[var(--qz-text)]">
              {t('writing.settings.writingMode')}
            </div>
            <div className="grid gap-1.5">
              {allowedModes.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onRequestModeChange(mode)}
                  className={cn(
                    'flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-[12px] border px-3.5 py-2.5 text-left transition-colors',
                    activeWritingMode === mode
                      ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                      : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                  )}
                >
                  <span>{t(`writing.modes.${mode}`)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <div className="font-medium">{t('writing.settings.strokeType')}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {STROKE_TYPES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => store.setStrokeType(st)}
                  className={cn(
                    'min-h-[42px] cursor-pointer rounded-[10px] border px-2 py-2 text-[13px] font-medium transition-colors',
                    store.strokeType === st
                      ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                      : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                  )}
                >
                  {t(`writing.strokeTypes.${st}`)}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="tolerance-slider" className="font-medium">
                {t('writing.settings.tolerance')}
              </label>
              <span className="qz-tabular text-[13px] text-[var(--qz-text-secondary)]">
                {store.tolerancePercent}% ({mapToleranceToLeniency(store.tolerancePercent)})
              </span>
            </div>
            <input
              id="tolerance-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={store.tolerancePercent}
              onChange={(e) => store.setTolerancePercent(Number(e.target.value))}
              className="w-full accent-[var(--qz-primary)]"
            />
            <div className="flex justify-between text-[12px] text-[var(--qz-text-secondary)]">
              <span>{t('writing.settings.toleranceStrict')}</span>
              <span>{t('writing.settings.toleranceLoose')}</span>
            </div>
          </section>

          <section className="space-y-2">
            <div className="font-medium">{t('writing.settings.gridStyle')}</div>
            <div className="grid grid-cols-2 gap-1.5">
              {GRID_STYLES.map((gs) => (
                <button
                  key={gs}
                  type="button"
                  onClick={() => store.setGridStyle(gs)}
                  className={cn(
                    'min-h-[42px] cursor-pointer rounded-[10px] border px-2 py-2 text-[13px] font-medium',
                    store.gridStyle === gs
                      ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                      : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] hover:bg-[var(--qz-surface-muted)]',
                  )}
                >
                  {gs === 'rice' ? t('writing.settings.gridRice') : t('writing.settings.gridCross')}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-2.5 border-t border-[var(--qz-border)] pt-4">
            <ToggleRow
              checked={store.penOnly}
              label={t('writing.settings.penOnly')}
              description={t('writing.settings.penOnlyDesc')}
              onChange={store.setPenOnly}
            />
            <ToggleRow
              checked={store.autoAdvance}
              label={t('writing.settings.autoAdvance')}
              description={t('writing.settings.autoAdvanceDesc')}
              onChange={store.setAutoAdvance}
            />
            <ToggleRow
              checked={store.showPinyin}
              label={t('writing.settings.showPinyin')}
              onChange={store.setShowPinyin}
            />
            <ToggleRow
              checked={store.showMeaning}
              label={t('writing.settings.showMeaning')}
              onChange={store.setShowMeaning}
            />
            <ToggleRow
              checked={store.showHanViet}
              label={t('writing.settings.showHanViet')}
              onChange={store.setShowHanViet}
            />
            <ToggleRow
              checked={store.showComponents}
              label={t('writing.settings.showComponents')}
              onChange={store.setShowComponents}
            />
          </section>
        </div>
      </div>
    </div>
  )
}

function ToggleRow({
  checked,
  label,
  description,
  onChange,
}: {
  checked: boolean
  label: string
  description?: string
  onChange: (val: boolean) => void
}) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-start justify-between gap-3">
      <div>
        <div className="font-medium text-[var(--qz-text)]">{label}</div>
        {description && (
          <div className="text-[12px] text-[var(--qz-text-secondary)]">{description}</div>
        )}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-[var(--qz-primary)]"
      />
    </label>
  )
}
