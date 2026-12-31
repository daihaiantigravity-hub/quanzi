import { ArrowLeft, MoreVertical, Settings } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '../ui/IconButton'
import styles from './SessionShell.module.scss'

export interface SessionShellProps {
  title: string
  subtitleSlot?: ReactNode
  onBack: () => void
  onOpenMenu?: () => void
  onOpenSettings?: () => void
  children: ReactNode
}

export function SessionShell({
  title,
  subtitleSlot,
  onBack,
  onOpenMenu,
  onOpenSettings,
  children,
}: SessionShellProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.leftSlot}>
          <IconButton
            type="button"
            className={styles.iconBtn}
            aria-label={t('nav.back')}
            onClick={onBack}
          >
            <ArrowLeft size={22} strokeWidth={2} />
          </IconButton>
        </div>

        <div className={styles.centerSlot}>
          <div className={styles.title} title={title}>
            {title}
          </div>
          {subtitleSlot}
        </div>

        <div className={styles.rightSlot}>
          {onOpenMenu && (
            <IconButton
              type="button"
              className={styles.iconBtn}
              aria-label={t('writing.menu.more')}
              onClick={onOpenMenu}
            >
              <MoreVertical size={20} strokeWidth={2} />
            </IconButton>
          )}
          {onOpenSettings && (
            <IconButton
              type="button"
              className={styles.iconBtn}
              aria-label={t('writing.settings.title')}
              onClick={onOpenSettings}
            >
              <Settings size={20} strokeWidth={2} />
            </IconButton>
          )}
        </div>
      </header>

      <main className={styles.body}>{children}</main>
    </div>
  )
}
