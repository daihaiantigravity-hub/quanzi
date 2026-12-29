import { BarChart3, Folder, Home, Settings } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { cn } from '../../utils/cn'
import styles from './AppShell.module.scss'

export interface AppShellProps {
  children: ReactNode
  mainClassName?: string
}

/**
 * Primary shell with 3 bottom tabs.
 * PR2 B1: Hides streak flame until real daily goals are implemented (never infer streak from clicks).
 */
export function AppShell({ children, mainClassName }: AppShellProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.brandGroup}>
          <Link to="/home" className={styles.avatar} aria-label={t('nav.home')}>
            全
          </Link>
          <span className={styles.brandName}>{t('app.name')}</span>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label={t('nav.settings')}
            onClick={() => navigate('/settings')}
          >
            <Settings size={21} strokeWidth={1.9} />
          </button>
        </div>
      </header>

      <main className={cn(styles.main, mainClassName)}>{children}</main>

      <nav className={styles.tabBar} aria-label={t('nav.primaryNavAria')}>
        <NavLink
          to="/home"
          className={({ isActive }) => cn(styles.tabLink, isActive && styles.tabLinkActive)}
        >
          <span className={styles.tabIconWrap}>
            <Home size={20} strokeWidth={2} />
          </span>
          <span>{t('nav.home')}</span>
        </NavLink>

        <NavLink
          to="/sets"
          className={({ isActive }) => cn(styles.tabLink, isActive && styles.tabLinkActive)}
        >
          <span className={styles.tabIconWrap}>
            <Folder size={20} strokeWidth={2} />
          </span>
          <span>{t('nav.sets')}</span>
        </NavLink>

        <NavLink
          to="/progress"
          className={({ isActive }) => cn(styles.tabLink, isActive && styles.tabLinkActive)}
        >
          <span className={styles.tabIconWrap}>
            <BarChart3 size={20} strokeWidth={2} />
          </span>
          <span>{t('nav.progress')}</span>
        </NavLink>
      </nav>
    </div>
  )
}
