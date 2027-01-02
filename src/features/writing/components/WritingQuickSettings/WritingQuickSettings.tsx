import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { mapToleranceToLeniency } from '../../../../core/stroke-engine/strokeEngine.types'
import { ListSection, ToggleRow } from '../../../../components/ui/SettingsRows'
import { Modal } from '../../../../components/ui/Modal'
import { SegmentedControl } from '../../../../components/ui/SegmentedControl'
import type { SegmentOption } from '../../../../components/ui/SegmentedControl'
import type { StrokeVisualType, WritingMode } from '../../../../types/domain.types'
import { usePreferencesStore, type GridStyle } from '../../../../core/preferences/preferencesStore'
import styles from './WritingQuickSettings.module.scss'

export interface WritingQuickSettingsProps {
  open: boolean
  allowedModes?: WritingMode[]
  activeWritingMode: WritingMode
  onRequestModeChange: (mode: WritingMode) => void
  onClose: () => void
}

const ALL_MODES: WritingMode[] = ['guidedNeat', 'guidedInk', 'selfCheck']
const STROKE_TYPES: StrokeVisualType[] = ['calligraphy', 'classic', 'invisible']
const GRID_STYLES: GridStyle[] = ['rice', 'cross', 'circle']

export function WritingQuickSettings({
  open,
  allowedModes = ALL_MODES,
  activeWritingMode,
  onRequestModeChange,
  onClose,
}: WritingQuickSettingsProps) {
  const { t } = useTranslation()
  const prefs = usePreferencesStore()

  const modeOptions: SegmentOption<WritingMode>[] = allowedModes.map((mode) => ({
    value: mode,
    label: t(`writing.modes.${mode}`),
  }))
  const strokeOptions: SegmentOption<StrokeVisualType>[] = STROKE_TYPES.map((stroke) => ({
    value: stroke,
    label: t(`writing.strokeTypes.${stroke}`),
  }))
  const gridOptions: SegmentOption<GridStyle>[] = GRID_STYLES.map((grid) => ({
    value: grid,
    label: t(`writing.settings.grid${grid[0].toUpperCase()}${grid.slice(1)}`),
  }))

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('writing.settings.title')}
      showCloseButton
      maxWidthClass="max-w-[480px]"
      className={`!rounded-[24px] !bg-[var(--qz-bg)] ${styles.dialog}`}
    >
      <div className="space-y-5 pb-1">
        <SettingsGroup title={t('writing.settings.writingMode')}>
          <SegmentedControl
            value={activeWritingMode}
            options={modeOptions}
            onChange={onRequestModeChange}
            label={t('writing.settings.writingMode')}
            className="!bg-[var(--qz-bg)] flex w-full flex-wrap justify-center rounded-[16px] p-1 [&>button]:flex-1"
          />
        </SettingsGroup>

        <SettingsGroup title={t('writing.settings.strokeType')}>
          <SegmentedControl
            value={prefs.strokeType}
            options={strokeOptions}
            onChange={(value) => void prefs.update('strokeType', value)}
            label={t('writing.settings.strokeType')}
            className="!bg-[var(--qz-bg)] flex w-full flex-wrap justify-center rounded-[16px] p-1 [&>button]:flex-1"
          />
        </SettingsGroup>

        <SettingsGroup title={t('writing.settings.tolerance')}>
          <div className="rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-bg)] px-3.5 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-[var(--qz-text-secondary)]">
                {t('writing.settings.toleranceStrict')}
              </span>
              <span className="qz-tabular rounded-full bg-[var(--qz-surface-muted)] px-2.5 py-1 text-[13px] font-medium text-[var(--qz-text)]">
                {prefs.tolerancePercent}% · {mapToleranceToLeniency(prefs.tolerancePercent)}
              </span>
              <span className="text-[13px] text-[var(--qz-text-secondary)]">
                {t('writing.settings.toleranceLoose')}
              </span>
            </div>
            <input
              aria-label={t('writing.settings.tolerance')}
              type="range"
              min={0}
              max={100}
              step={5}
              value={prefs.tolerancePercent}
              onChange={(event) => void prefs.update('tolerancePercent', Number(event.target.value))}
              className="mt-3 w-full accent-[var(--qz-primary)]"
            />
          </div>
        </SettingsGroup>

        <SettingsGroup title={t('writing.settings.gridStyle')}>
          <SegmentedControl
            value={prefs.gridStyle}
            options={gridOptions}
            onChange={(value) => void prefs.update('gridStyle', value)}
            label={t('writing.settings.gridStyle')}
            className="!bg-[var(--qz-bg)] flex w-full rounded-[16px] p-1 [&>button]:flex-1"
          />
        </SettingsGroup>

        <SettingsGroup title={t('writing.settings.visibleInfo')}>
          <ListSection>
            <ToggleRow
              checked={prefs.penOnly}
              label={t('writing.settings.penOnly')}
              description={t('writing.settings.penOnlyDesc')}
              onChange={(value) => void prefs.update('penOnly', value)}
            />
            <ToggleRow
              checked={prefs.autoAdvance}
              label={t('writing.settings.autoAdvance')}
              description={t('writing.settings.autoAdvanceDesc')}
              onChange={(value) => void prefs.update('autoAdvance', value)}
            />
            <ToggleRow checked={prefs.showPinyin} label={t('writing.settings.showPinyin')} onChange={(value) => void prefs.update('showPinyin', value)} />
            <ToggleRow checked={prefs.showMeaning} label={t('writing.settings.showMeaning')} onChange={(value) => void prefs.update('showMeaning', value)} />
            <ToggleRow checked={prefs.showHanViet} label={t('writing.settings.showHanViet')} onChange={(value) => void prefs.update('showHanViet', value)} />
            <ToggleRow checked={prefs.showComponents} label={t('writing.settings.showComponents')} onChange={(value) => void prefs.update('showComponents', value)} />
          </ListSection>
        </SettingsGroup>
      </div>
    </Modal>
  )
}

function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="px-0.5 text-[13px] font-semibold tracking-wide text-[var(--qz-text-secondary)]">
        {title}
      </h3>
      {children}
    </section>
  )
}
