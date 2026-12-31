import type { GridStyle } from '../../../../core/preferences/preferencesStore'
import styles from './WritingGrid.module.scss'

export interface WritingGridProps {
  style: GridStyle
}

export function WritingGrid({ style }: WritingGridProps) {
  return (
    <svg
      className={styles.grid}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <line x1="50" y1="0" x2="50" y2="100" className={styles.line} />
      <line x1="0" y1="50" x2="100" y2="50" className={styles.line} />
      {style === 'rice' && (
        <>
          <line x1="0" y1="0" x2="100" y2="100" className={styles.diagLine} />
          <line x1="100" y1="0" x2="0" y2="100" className={styles.diagLine} />
        </>
      )}
    </svg>
  )
}
