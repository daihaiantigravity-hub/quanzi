import { BarChart3, Flame, Folder, Home, Settings } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useNavigate } from 'react-router-dom'
import { usePreferencesStore } from '../../core/preferences/preferencesStore'
import {
  computeEffectiveGoalProgress,
  computeGoalStreak,
} from '../../core/srs/goalsAndStats'
import {
  DEFAULT_STUDY_TIMEZONE,
  getStudyDay,
} from '../../core/srs/studyCalendar'
import { studyRepository } from '../../database/repositories/studyRepository'
import { StreakDialog } from '../../features/home/components/StreakDialog'
import { cn } from '../../utils/cn'
import { IconButton } from '../ui/IconButton'
import styles from './AppShell.module.scss'
import { ProfileDrawer } from './ProfileDrawer'

export interface AppShellProps {
  children: ReactNode
  mainClassName?: string
  variant?: 'default' | 'home' | 'sets' | 'progress'
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

export function AppShell({
  children,
  mainClassName,
  variant = 'default',
}: AppShellProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const displayName = usePreferencesStore((s) => s.profileDisplayName)
  const avatarDataUrl = usePreferencesStore((s) => s.profileAvatarDataUrl)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [streakOpen, setStreakOpen] = useState(false)
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [streakInfo, setStreakInfo] = useState({
    current: 0,
    best: 0,
    quota: 0,
    learnedToday: 0,
    hasActiveGoal: false,
  })

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([studyRepository.listGoals(), studyRepository.listDayLedgers()])
      .then(([goals, ledgers]) => {
        if (cancelled) return
        const today = getStudyDay(Date.now(), DEFAULT_STUDY_TIMEZONE)
        const activeGoal = goals.find((g) => g.effectiveDay <= today)
        const todayLedger = ledgers.find((l) => l.studyDay === today)
        const learnedSince = activeGoal
          ? ledgers
              .filter((l) => l.studyDay >= activeGoal.effectiveDay)
              .reduce((acc, l) => acc + l.learnedNewCount, 0)
          : 0
        const goalProg = computeEffectiveGoalProgress({
          goal: activeGoal,
          studyDay: today,
          learnedNewSinceEffective: learnedSince,
        })
        const current = computeGoalStreak({
          ledgers,
          todayStudyDay: today,
          hasActiveGoal: Boolean(activeGoal),
        })
        setStreakInfo({
          current: current ?? 0,
          best: current ?? 0,
          quota: activeGoal ? goalProg.dailyQuota : 0,
          learnedToday: todayLedger?.learnedNewCount ?? 0,
          hasActiveGoal: Boolean(activeGoal),
        })
      })
      .catch(() => {
        // Leave default 0
      })
    return () => {
      cancelled = true
    }
  }, [])


  return (
    <div className={cn(styles.shell, variant === 'sets' && styles.setsShell)}>
      <header
        className={cn(
          styles.header,
          variant === 'home' && styles.homeHeader,
          variant === 'sets' && styles.setsHeader,
        )}
      >
        <div className={styles.brandGroup}>
          <button
            type="button"
            className={styles.avatar}
            aria-label={t('nav.openMenu')}
            onClick={() => setDrawerOpen(true)}
          >
            {avatarDataUrl ? (
              <img
                src={avatarDataUrl}
                alt={displayName}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <img src="/logo.png" alt={t('app.name')} className="h-full w-full rounded-full object-cover" />
            )}
          </button>
          <span className={styles.brandName}>{t('app.name')}</span>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.streakPill}
            aria-label={t('home.streakDialog.open', { count: streakInfo.current })}
            onClick={() => setStreakOpen(true)}
          >
            <Flame size={15} className="text-[#C2410C]" />
            <span>{streakInfo.current}</span>
          </button>
          <IconButton
            type="button"
            className={styles.iconBtn}
            aria-label={t('nav.settings')}
            onClick={() => navigate('/settings')}
          >
            <Settings size={21} strokeWidth={1.9} />
          </IconButton>
        </div>
      </header>

      <main
        className={cn(
          styles.main,
          variant === 'home' && styles.homeMain,
          variant === 'sets' && styles.setsMain,
          variant === 'progress' && styles.progressMain,
          mainClassName,
        )}
      >
        {children}
      </main>

      <nav
        className={cn(styles.tabBar, variant === 'home' && styles.homeTabBar)}
        aria-label={t('nav.primaryNavAria')}
      >
        <NavLink
          to="/home"
          className={({ isActive }) =>
            cn(styles.tabLink, isActive && styles.tabLinkActive)
          }
        >
          <span className={styles.tabIconWrap}>
            <Home size={20} strokeWidth={2} />
          </span>
          <span>{t('nav.home')}</span>
        </NavLink>

        <NavLink
          to="/sets"
          className={({ isActive }) =>
            cn(styles.tabLink, isActive && styles.tabLinkActive)
          }
        >
          <span className={styles.tabIconWrap}>
            <Folder size={20} strokeWidth={2} />
          </span>
          <span>{t('nav.sets')}</span>
        </NavLink>

        <NavLink
          to="/progress"
          className={({ isActive }) =>
            cn(styles.tabLink, isActive && styles.tabLinkActive)
          }
        >
          <span className={styles.tabIconWrap}>
            <BarChart3 size={20} strokeWidth={2} />
          </span>
          <span>{t('nav.progress')}</span>
        </NavLink>
      </nav>

      <ProfileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        canInstallApp={Boolean(installEvent)}
        onInstallApp={() => {
          void installEvent?.prompt()
          setInstallEvent(null)
        }}
      />

      <StreakDialog
        open={streakOpen}
        onClose={() => setStreakOpen(false)}
        currentStreak={streakInfo.current}
        bestStreak={streakInfo.best}
        dailyQuota={streakInfo.quota}
        learnedToday={streakInfo.learnedToday}
        hasActiveGoal={streakInfo.hasActiveGoal}
      />
    </div>
  )
}
