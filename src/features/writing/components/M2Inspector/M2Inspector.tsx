import { Activity, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mapToleranceToLeniency } from '../../../../core/stroke-engine/strokeEngine.types'
import { usePreferencesStore } from '../../../../core/preferences/preferencesStore'
import { cn } from '../../../../utils/cn'
import { useWritingDemoStore } from '../../stores/writingDemo.store'
import styles from './M2Inspector.module.scss'

export interface M2InspectorProps {
  strokeCount: number
  defaultOpen?: boolean
}

export function M2Inspector({ strokeCount, defaultOpen = false }: M2InspectorProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(defaultOpen)
  const store = useWritingDemoStore()
  const prefs = usePreferencesStore()

  return (
    <section className={styles.panel} aria-label={t('writing.inspector.title')}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="inline-flex items-center gap-2">
          <Activity size={16} strokeWidth={2} />
          <span>{t('writing.inspector.title')}</span>
        </span>
        {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>

      {open && (
        <div className={styles.body}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--qz-text-secondary)]">
            <span>{t('writing.inspector.subtitle')}</span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[var(--qz-text)]">
              <input
                type="checkbox"
                checked={prefs.penOnly}
                onChange={(e) => void prefs.update('penOnly', e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--qz-primary)]"
              />
              <span>{t('writing.settings.penOnly')}</span>
            </label>
          </div>

          <div className={styles.metricGrid}>
            <div className={styles.metric}>
              <div className={styles.metricLabel}>{t('writing.inspector.pointerType')}</div>
              <div className={styles.metricValue}>{store.lastPointerType}</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricLabel}>{t('writing.inspector.pressure')}</div>
              <div className={styles.metricValue}>
                {store.lastPressure !== null ? store.lastPressure.toFixed(2) : '—'}
              </div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricLabel}>{t('writing.inspector.blockedNonPen')}</div>
              <div className={styles.metricValue}>{store.blockedNonPenCount}</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricLabel}>{t('writing.inspector.lastLatency')}</div>
              <div className={styles.metricValue}>
                {store.lastStrokeLatencyMs !== null ? `${store.lastStrokeLatencyMs} ms` : '—'}
              </div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricLabel}>{t('writing.inspector.strokeCount')}</div>
              <div className={styles.metricValue}>{strokeCount}</div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricLabel}>{t('writing.inspector.leniency')}</div>
              <div className={styles.metricValue}>
                {mapToleranceToLeniency(prefs.tolerancePercent)} ({prefs.tolerancePercent}%)
              </div>
            </div>
          </div>

          <div className="text-[12px] text-[var(--qz-text-secondary)]">
            {t('writing.inspector.dataSource')}:{' '}
            <strong className="text-[var(--qz-text)]">
              {t('writing.inspector.dataSourceValue')}
            </strong>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[var(--qz-text)]">
                {t('writing.inspector.eventLog')}
              </span>
              {store.eventLog.length > 0 && (
                <button
                  type="button"
                  onClick={store.clearLog}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)]"
                >
                  <Trash2 size={12} />
                  <span>{t('writing.inspector.clearLog')}</span>
                </button>
              )}
            </div>

            <div className={styles.logList}>
              {store.eventLog.length === 0 ? (
                <span className="text-[var(--qz-text-secondary)]">
                  {t('writing.inspector.noEvents')}
                </span>
              ) : (
                store.eventLog.map((evt) => (
                  <div key={evt.id} className={styles.logItem}>
                    <span className={styles.logTime}>{evt.timestamp}</span>
                    <span
                      className={cn(
                        (evt.kind === 'mistake' || evt.kind === 'backwards') && styles.logErr,
                        (evt.kind === 'correct' || evt.kind === 'complete') && styles.logOk,
                        (evt.kind === 'autoHint' || evt.kind === 'blocked') && styles.logWarn,
                      )}
                    >
                      {evt.message}
                      {evt.durationMs !== undefined ? ` (${evt.durationMs}ms)` : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
