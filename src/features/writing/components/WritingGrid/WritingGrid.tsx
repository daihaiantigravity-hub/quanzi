import type { GridStyle } from '../../../../core/preferences/preferencesStore'
import { useId } from 'react'
import styles from './WritingGrid.module.scss'

export interface WritingGridProps {
  style: GridStyle
}

export function WritingGrid({ style }: WritingGridProps) {
  const clipId = `writing-grid-circle-${useId().replace(/:/g, '')}`

  return (
    <svg
      className={styles.grid}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {style === 'circle' && (
        <defs>
          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="38" />
          </clipPath>
        </defs>
      )}
      <g clipPath={style === 'circle' ? `url(#${clipId})` : undefined}>
        <line
          x1="50"
          y1="0"
          x2="50"
          y2="100"
          className={style === 'circle' ? styles.guideLine : styles.line}
        />
        <line
          x1="0"
          y1="50"
          x2="100"
          y2="50"
          className={style === 'circle' ? styles.guideLine : styles.line}
        />
        {style === 'rice' && (
          <>
            <line x1="0" y1="0" x2="100" y2="100" className={styles.diagLine} />
            <line x1="100" y1="0" x2="0" y2="100" className={styles.diagLine} />
          </>
        )}
      </g>
      {style === 'circle' && (
        <circle cx="50" cy="50" r="38" className={styles.circleLine} />
      )}
    </svg>
  )
}
