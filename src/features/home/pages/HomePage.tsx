import { ArrowRight, CheckCircle2, ChevronRight, GraduationCap, Infinity as InfinityIcon, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { computeEffectiveGoalProgress } from '../../../core/srs/goalsAndStats'
import {
  DEFAULT_REVIEW_BATCH_LIMIT,
  selectReviewQueue,
} from '../../../core/srs/srsEngine'
import {
  DEFAULT_STUDY_TIMEZONE,
  getStudyDay,
} from '../../../core/srs/studyCalendar'
import {
  BASIC_SET,
  buildSessionQueue,
  getStudyItemById,
  isItemDataAvailable,
  STUDY_SETS,
} from '../../../data/basicSet'
import {
  compactToPracticeItem,
  loadHskCatalog,
  loadHskSetEntries,
  type HskCatalogSetMeta,
} from '../../../data/hskCatalog'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CommittedAttemptRecord,
  CustomDeckRecord,
  CustomEntryRecord,
  DayLedgerRecord,
  GoalRecord,
  ItemProgressRecord,
  SessionRecord,
} from '../../../types/domain.types'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'
import { GoalRingCard } from '../components/GoalRingCard'
import styles from './HomePage.module.scss'

function makeSessionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function shuffleItems(items: string[]): string[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const currentItem = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = currentItem
  }
  return shuffled
}

export function HomePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )
  const [snapshotNowMs, setSnapshotNowMs] = useState(0)
  const [activeSession, setActiveSession] = useState<SessionRecord | null>(null)
  const [attempts, setAttempts] = useState<CommittedAttemptRecord[]>([])
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [goals, setGoals] = useState<GoalRecord[]>([])
  const [ledgers, setLedgers] = useState<DayLedgerRecord[]>([])
  const [customEntries, setCustomEntries] = useState<CustomEntryRecord[]>([])
  const [recentSessions, setRecentSessions] = useState<SessionRecord[]>([])
  const [customDecks, setCustomDecks] = useState<CustomDeckRecord[]>([])
  const [hskSets, setHskSets] = useState<HskCatalogSetMeta[]>([])
  const [isStarting, setIsStarting] = useState(false)
  const [sessionError, setSessionError] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.getLatestActiveSession(),
      studyRepository.listAttempts(),
      studyRepository.listAllProgress(),
      studyRepository.listGoals(),
      studyRepository.listDayLedgers(),
      studyRepository.listCustomEntries(),
      studyRepository.listRecentSessions(),
      studyRepository.listCustomDecks(),
      loadHskCatalog(),
    ])
      .then(
        ([
          latest,
          allAttempts,
          allProgress,
          allGoals,
          allLedgers,
          allCustom,
          recent,
          decks,
          hskCatalog,
        ]) => {
          if (cancelled) return
          setActiveSession(latest ?? null)
          setAttempts(allAttempts)
          setProgress(allProgress)
          setGoals(allGoals)
          setLedgers(allLedgers)
          setCustomEntries(allCustom)
          setRecentSessions(recent)
          setCustomDecks(decks)
          setHskSets(hskCatalog?.sets ?? [])
          setSnapshotNowMs(Date.now())
          setLoadState('ready')
        },
      )
      .catch(() => {
        if (!cancelled) setLoadState('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const todayStudyDay = useMemo(
    () =>
      snapshotNowMs > 0
        ? getStudyDay(snapshotNowMs, DEFAULT_STUDY_TIMEZONE)
        : '',
    [snapshotNowMs],
  )
  const learnedIds = useMemo(
    () =>
      new Set(
        progress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      ),
    [progress],
  )
  const reviewableLearnedIds = useMemo(
    () =>
      Array.from(learnedIds).filter((id) => {
        const item = getStudyItemById(id, customEntries)
        return item ? isItemDataAvailable(item) : false
      }),
    [learnedIds, customEntries],
  )
  const recentSets = useMemo(() => {
    const byId = new Map<string, { id: string; title: string; cover: string }>()
    for (const session of recentSessions) {
      if (session.mode === 'tutorial' || byId.has(session.setId)) continue
      const builtin = STUDY_SETS.find((set) => set.id === session.setId)
      const hsk = hskSets.find((set) => set.id === session.setId)
      const custom = customDecks.find((deck) => deck.deckId === session.setId)
      if (builtin) {
        byId.set(session.setId, {
          id: session.setId,
          title: i18n.language === 'en' ? builtin.titleEn : builtin.titleVi,
          cover: builtin.coverChar,
        })
      } else if (hsk) {
        byId.set(session.setId, {
          id: session.setId,
          title: i18n.language === 'en' ? hsk.titleEn : hsk.titleVi,
          cover: hsk.coverChar,
        })
      } else if (custom) {
        byId.set(session.setId, {
          id: session.setId,
          title: custom.name,
          cover: custom.coverChar,
        })
      }
      if (byId.size >= 3) break
    }
    return [...byId.values()]
  }, [recentSessions, hskSets, customDecks, i18n.language])
  const learnedTodayItems = useMemo(() => {
    if (!todayStudyDay) return []
    return progress
      .filter(
        (itemProgress) =>
          itemProgress.firstLearnedAt !== null &&
          getStudyDay(itemProgress.firstLearnedAt, DEFAULT_STUDY_TIMEZONE) === todayStudyDay,
      )
      .sort((a, b) => (b.firstLearnedAt ?? 0) - (a.firstLearnedAt ?? 0))
      .map((itemProgress) => getStudyItemById(itemProgress.itemId, customEntries))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
  }, [progress, customEntries, todayStudyDay])
  const reviewQueue = useMemo(
    () =>
      selectReviewQueue({
        allProgress: progress,
        nowMs: snapshotNowMs,
        limit: DEFAULT_REVIEW_BATCH_LIMIT,
        isItemRunnable: (id) => {
          const item = getStudyItemById(id, customEntries)
          return item ? isItemDataAvailable(item) : false
        },
      }),
    [progress, customEntries, snapshotNowMs],
  )
  const activeGoal = useMemo(
    () =>
      todayStudyDay
        ? goals.find((g) => g.effectiveDay <= todayStudyDay)
        : undefined,
    [goals, todayStudyDay],
  )
  const goalProgress = useMemo(() => {
    const learnedSince = activeGoal
      ? ledgers
          .filter((l) => l.studyDay >= activeGoal.effectiveDay)
          .reduce((acc, l) => acc + l.learnedNewCount, 0)
      : 0
    return computeEffectiveGoalProgress({
      goal: activeGoal,
      studyDay: todayStudyDay || '2026-01-01',
      learnedNewSinceEffective: learnedSince,
    })
  }, [activeGoal, ledgers, todayStudyDay])

  const hasUnlearned = BASIC_SET.items.some((item) => !learnedIds.has(item.id))
  const tutorialItemIds = new Set(attempts.filter((attempt) => attempt.mode === 'tutorial').map((attempt) => attempt.itemId))
  const hasRealHistory =
    attempts.some((attempt) => attempt.mode !== 'tutorial') ||
    progress.some((item) => item.declaredKnownAt !== null) ||
    Array.from(learnedIds).some((id) => !tutorialItemIds.has(id))

  const launchSession = async (
    mode: 'learn' | 'practice' | 'review' | 'endless',
    queue: string[],
    setId = BASIC_SET.id,
  ) => {
    if (isStarting || queue.length === 0) return
    setIsStarting(true)
    setSessionError(false)
    try {
      const sessionId = makeSessionId(mode)
      await studyRepository.createSession({
        sessionId,
        mode,
        setId,
        queue,
        script,
      })
      navigate(`/study/${sessionId}`)
    } catch {
      setSessionError(true)
    } finally {
      setIsStarting(false)
    }
  }

  const handleStartMain = () => {
    const mode = hasUnlearned ? 'learn' : 'practice'
    const queue = buildSessionQueue({
      mode,
      setId: BASIC_SET.id,
      learnedItemIds: learnedIds,
      script,
    })
    if (queue.length === 0) {
      navigate(`/sets/${BASIC_SET.id}`)
      return
    }
    void launchSession(mode, queue)
  }

  const handleFirstStart = async () => {
    if (isStarting) return
    setIsStarting(true)
    setSessionError(false)
    try {
      const entries = await loadHskSetEntries('hsk3-1')
      const items = entries.map((entry) => compactToPracticeItem(entry, script))
      const queue = buildSessionQueue({
        mode: 'learn',
        setId: 'hsk3-1',
        learnedItemIds: learnedIds,
        script,
        itemsOverride: items,
      })
      if (queue.length === 0) {
        navigate('/sets/hsk3-1')
        return
      }
      const sessionId = makeSessionId('learn')
      await studyRepository.createSession({ sessionId, mode: 'learn', setId: 'hsk3-1', queue, script })
      navigate(`/study/${sessionId}`)
    } catch {
      setSessionError(true)
    } finally {
      setIsStarting(false)
    }
  }

  const handleEndless = () => {
    const pool = Array.from(learnedIds).filter((id) => {
      const item = getStudyItemById(id, customEntries)
      return item ? isItemDataAvailable(item) : false
    })
    if (pool.length > 0) {
      void launchSession('endless', pool)
    } else {
      handleStartMain()
    }
  }

  const handleRandomReview = async () => {
    if (isStarting || reviewableLearnedIds.length === 0) return
    setIsStarting(true)
    setSessionError(false)
    try {
      if (activeSession) {
        await studyRepository.finishSession(activeSession.sessionId)
      }
      const sessionId = makeSessionId('review')
      await studyRepository.createSession({
        sessionId,
        mode: 'review',
        setId: BASIC_SET.id,
        queue: shuffleItems(reviewableLearnedIds),
        script,
      })
      navigate(`/study/${sessionId}`)
    } catch {
      setSessionError(true)
    } finally {
      setIsStarting(false)
    }
  }

  const handlePracticeTodayItem = async (itemId: string) => {
    if (isStarting) return
    setIsStarting(true)
    setSessionError(false)
    try {
      const sessionId = makeSessionId('practice')
      await studyRepository.createSession({
        sessionId,
        mode: 'practice',
        setId: 'home-today',
        queue: [itemId],
        script,
        repeatCurrentItem: true,
      })
      navigate(`/study/${sessionId}`, {
        state: { quickPractice: true, returnTo: '/home' },
      })
    } catch {
      setSessionError(true)
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <AppShell variant="home">
      <div className={styles.stack}>
        {sessionError && (
          <p role="alert" className="m-0 rounded-[12px] border border-[var(--qz-error)] px-3 py-2 text-[14px] text-[var(--qz-error)]">
            {t('home.sessionError')}
          </p>
        )}
        {/* 1. Dynamic primary CTA */}
        {loadState === 'loading' ? (
          <Card className="py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
            {t('progress.loading')}
          </Card>
        ) : loadState === 'error' ? (
          <Card className="space-y-2 py-5 text-center">
            <p className="text-[14px] text-[var(--qz-error)]">
              {t('progress.error')}
            </p>
            <Button size="sm" onClick={() => window.location.reload()}>
              {t('progress.retry')}
            </Button>
          </Card>
        ) : activeSession && reviewableLearnedIds.length > 0 ? (
          <button
            type="button"
            disabled={isStarting}
            onClick={() => void handleRandomReview()}
            className={styles.primaryAction}
          >
            <span>{t('home.reviewLearned', { count: reviewableLearnedIds.length })}</span>
            <ArrowRight size={18} />
          </button>
        ) : activeSession ? (
          <Link
            to={`/study/${activeSession.sessionId}`}
            className={styles.primaryAction}
          >
            <span>{t('home.continueLearning')}</span>
            <ArrowRight size={18} />
          </Link>
        ) : reviewQueue.totalDue > 0 && reviewQueue.runnableBatch.length > 0 ? (
          <button
            type="button"
            disabled={isStarting || reviewQueue.runnableBatch.length === 0}
            onClick={() =>
              void launchSession(
                'review',
                reviewQueue.runnableBatch.map((r) => r.itemId),
              )
            }
            className={styles.primaryAction}
          >
            <span>{t('home.reviewToday', { count: reviewQueue.totalRunnable })}</span>
            <ArrowRight size={18} />
          </button>
        ) : reviewQueue.totalDue > 0 ? (
          <Card className="space-y-2">
            <p className="m-0 text-[14px] text-[var(--qz-text-secondary)]">
              {t('home.dueUnavailable')}
            </p>
            <Link to="/sets" className="text-[14px] font-semibold text-[var(--qz-text)]">
              {t('home.openSetsFromReview')}
            </Link>
          </Card>
        ) : !hasRealHistory ? (
          <div className={styles.firstStart}>
            <button
              type="button"
              disabled={isStarting}
              onClick={() => void handleFirstStart()}
              className={styles.primaryAction}
            >
              <GraduationCap size={18} aria-hidden="true" />
              <span>{t('home.firstHsk')}</span>
            </button>
            <Link to="/known" className={styles.knownLink}>
              {t('home.knownSome')}
            </Link>
          </div>
        ) : (
          <div className={styles.caughtUp}>
            <CheckCircle2 size={22} aria-hidden="true" />
            <span>{t('home.caughtUp')}</span>
          </div>
        )}

        {/* 2. Goal Ring Card */}
        {loadState === 'ready' &&
          (() => {
            const todayLearned =
              ledgers.find((l) => l.studyDay === todayStudyDay)
                ?.learnedNewCount ?? 0
            const percent =
              activeGoal?.mode === 'byDate' && goalProgress.targetAdditional
                ? Math.round(
                    (goalProgress.actualSinceEffective /
                      goalProgress.targetAdditional) *
                      100,
                  )
                : goalProgress.dailyQuota > 0
                  ? Math.round((todayLearned / goalProgress.dailyQuota) * 100)
                  : 0
            const onTrack =
              goalProgress.expectedCumulative === null
                ? todayLearned >= goalProgress.dailyQuota
                : goalProgress.actualSinceEffective >=
                  goalProgress.expectedCumulative
            return (
              <div className={styles.goalBlock}>
                <GoalRingCard
                  hasGoal={Boolean(activeGoal)}
                  percent={percent}
                  targetLabel={
                    activeGoal?.mode === 'byDate' &&
                    goalProgress.targetAdditional
                      ? `${goalProgress.targetAdditional}`
                      : `${goalProgress.dailyQuota}`
                  }
                  targetDescription={
                    activeGoal?.mode === 'byDate'
                      ? t('home.goalBefore')
                      : t('home.goalPerDay')
                  }
                  targetDate={
                    activeGoal?.deadlineDate
                      ? new Intl.DateTimeFormat(
                          i18n.language === 'vi'
                            ? 'vi-VN'
                            : i18n.language === 'zh'
                              ? 'zh-CN'
                              : 'en-US',
                          { month: 'long', day: 'numeric' },
                        ).format(
                          new Date(`${activeGoal.deadlineDate}T12:00:00`),
                        )
                      : undefined
                  }
                  paceLabel={
                    activeGoal?.mode === 'byDate'
                      ? `${goalProgress.dailyQuota} ${t('home.dailyPace')}`
                      : t('home.todayPace', { learned: todayLearned, goal: goalProgress.dailyQuota })
                  }
                  onTrack={onTrack}
                />
              </div>
            )
          })()}

        {/* 3. Endless Practice full-width dark card */}
        {loadState === 'ready' && (
          <button
            type="button"
            disabled={isStarting}
            onClick={handleEndless}
            className={`${styles.actionCard} ${styles.endlessCard}`}
          >
            <div className={styles.actionCopy}>
              <span className={styles.actionIcon}>
                <InfinityIcon size={28} aria-hidden="true" />
              </span>
              <div>
                <div className={styles.actionTitle}>{t('home.endless')}</div>
                <div className={styles.actionSubtitle}>
                  {learnedIds.size > 0
                    ? t('home.endlessLearned', { count: learnedIds.size })
                    : t('home.endlessLocked')}
                </div>
              </div>
            </div>
            <ChevronRight
              size={26}
              className={styles.chevron}
              aria-hidden="true"
            />
          </button>
        )}

        {/* 4. Search Characters full-width bordered card */}
        {loadState === 'ready' && (
          <Link
            to="/dictionary"
            className={`${styles.actionCard} ${styles.searchCard}`}
          >
            <div className={styles.actionCopy}>
              <span className={styles.actionIcon}>
                <Search size={25} aria-hidden="true" />
              </span>
              <div>
                <div className={styles.actionTitle}>{t('home.searchCharacters')}</div>
                <div className={styles.actionSubtitle}>
                  {t('home.searchDescription')}
                </div>
              </div>
            </div>
            <ChevronRight
              size={26}
              className={styles.chevron}
              aria-hidden="true"
            />
          </Link>
        )}

        {/* 5. Recent Sets */}
        {loadState === 'ready' && recentSets.length > 0 && (
          <section className={styles.recent}>
            <h2>{t('home.recentSets')}</h2>
            <div className="flex flex-col gap-2.5">
              {recentSets.map((set) => (
                <Link
                  key={set.id}
                  to={`/sets/${set.id}`}
                  className={styles.recentCard}
                >
                  <div className={styles.recentCopy}>
                    <span className={`${styles.recentHanzi} qz-hanzi-serif`} aria-hidden="true">
                      {set.cover}
                    </span>
                    <div>
                      <div className={styles.recentTitle}>{set.title}</div>
                      <div className={styles.recentSubtitle}>{t('home.recentSetSubtitle')}</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="flex-none text-[var(--qz-text-secondary)]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}
        {loadState === 'ready' && (
          <section className={styles.recent}>
            <h2>{t('home.learnedToday', { count: learnedTodayItems.length })}</h2>
            {learnedTodayItems.length > 0 ? (
              <Card className="flex flex-wrap gap-2.5">
                {learnedTodayItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isStarting}
                    onClick={() => void handlePracticeTodayItem(item.id)}
                    className="qz-hanzi-serif inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-bg)] px-3 text-[24px] text-[var(--qz-text)] transition-colors active:bg-[var(--qz-surface-muted)] disabled:cursor-wait disabled:opacity-50"
                    title={`${script === 'traditional' ? item.traditional : item.simplified} · ${item.pinyin}`}
                  >
                    {script === 'traditional' ? item.traditional : item.simplified}
                  </button>
                ))}
              </Card>
            ) : (
              <Card className="py-5 text-[13.5px] text-[var(--qz-text-secondary)]">
                {t('home.noLearnedToday')}
              </Card>
            )}
          </section>
        )}
      </div>
    </AppShell>
  )
}
