import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  Infinity as InfinityIcon,
  Layers,
  Play,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { computeStudySummary } from '../../../core/session/studyMetrics'
import {
  computeEffectiveGoalProgress,
  computeGoalStreak,
} from '../../../core/srs/goalsAndStats'
import { DEFAULT_REVIEW_BATCH_LIMIT, selectReviewQueue } from '../../../core/srs/srsEngine'
import { DEFAULT_STUDY_TIMEZONE, getStudyDay } from '../../../core/srs/studyCalendar'
import { BASIC_SET, buildSessionQueue, getStudyItemById, isItemDataAvailable } from '../../../data/basicSet'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CommittedAttemptRecord,
  CustomEntryRecord,
  DayLedgerRecord,
  GoalRecord,
  ItemProgressRecord,
  SessionRecord,
} from '../../../types/domain.types'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

function makeSessionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function HomePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [snapshotNowMs, setSnapshotNowMs] = useState(0)
  const [activeSession, setActiveSession] = useState<SessionRecord | null>(null)
  const [attempts, setAttempts] = useState<CommittedAttemptRecord[]>([])
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [goals, setGoals] = useState<GoalRecord[]>([])
  const [ledgers, setLedgers] = useState<DayLedgerRecord[]>([])
  const [customEntries, setCustomEntries] = useState<CustomEntryRecord[]>([])
  const [isStarting, setIsStarting] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.getLatestActiveSession(),
      studyRepository.listAttempts(),
      studyRepository.listAllProgress(),
      studyRepository.listGoals(),
      studyRepository.listDayLedgers(),
      studyRepository.listCustomEntries(),
    ])
      .then(([latest, allAttempts, allProgress, allGoals, allLedgers, allCustom]) => {
        if (cancelled) return
        setActiveSession(latest ?? null)
        setAttempts(allAttempts)
        setProgress(allProgress)
        setGoals(allGoals)
        setLedgers(allLedgers)
        setCustomEntries(allCustom)
        setSnapshotNowMs(Date.now())
        setLoadState('ready')
      })
      .catch(() => {
        if (!cancelled) setLoadState('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const todayStudyDay = useMemo(
    () => (snapshotNowMs > 0 ? getStudyDay(snapshotNowMs, DEFAULT_STUDY_TIMEZONE) : ''),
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
  const summary = useMemo(() => computeStudySummary(attempts), [attempts])
  const activeGoal = useMemo(
    () => (todayStudyDay ? goals.find((g) => g.effectiveDay <= todayStudyDay) : undefined),
    [goals, todayStudyDay],
  )
  const todayLedger = useMemo(
    () => (todayStudyDay ? ledgers.find((l) => l.studyDay === todayStudyDay) : undefined),
    [ledgers, todayStudyDay],
  )
  const goalProgress = useMemo(() => {
    if (!todayStudyDay) {
      return computeEffectiveGoalProgress({
        goal: undefined,
        studyDay: '2026-01-01',
        learnedNewSinceEffective: 0,
      })
    }
    const learnedSince = activeGoal
      ? ledgers
          .filter((l) => l.studyDay >= activeGoal.effectiveDay)
          .reduce((acc, l) => acc + l.learnedNewCount, 0)
      : 0
    return computeEffectiveGoalProgress({
      goal: activeGoal,
      studyDay: todayStudyDay,
      learnedNewSinceEffective: learnedSince,
    })
  }, [activeGoal, ledgers, todayStudyDay])
  const streak = useMemo(
    () =>
      todayStudyDay
        ? computeGoalStreak({
            ledgers,
            todayStudyDay,
            hasActiveGoal: Boolean(activeGoal),
          })
        : null,
    [ledgers, todayStudyDay, activeGoal],
  )

  const hasUnlearned = BASIC_SET.items.some((item) => !learnedIds.has(item.id))
  const hasRealHistory = attempts.length > 0 || learnedIds.size > 0

  const launchSession = async (mode: 'learn' | 'practice' | 'review' | 'endless', queue: string[]) => {
    if (isStarting || queue.length === 0) return
    setIsStarting(true)
    try {
      const sessionId = makeSessionId(mode)
      await studyRepository.createSession({
        sessionId,
        mode,
        setId: BASIC_SET.id,
        queue,
        script,
      })
      navigate(`/study/${sessionId}`)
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

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="space-y-0.5 pt-1">
          <h1 className="text-[22px] font-bold tracking-tight">{t('home.greeting')}</h1>
          <p className="text-[13.5px] text-[var(--qz-text-secondary)]">{t('app.subtitle')}</p>
        </div>

        {/* Primary priority slot: Loading -> Error -> Due Review -> Active Draft -> Start/Practice */}
        {loadState === 'loading' ? (
          <Card className="py-8 text-center text-[14px] text-[var(--qz-text-secondary)]">
            {t('progress.loading')}
          </Card>
        ) : loadState === 'error' ? (
          <Card className="space-y-2 py-5 text-center">
            <p className="text-[14px] text-[var(--qz-error)]">{t('progress.error')}</p>
            <Button size="sm" onClick={() => window.location.reload()}>
              {t('progress.retry')}
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {reviewQueue.totalDue > 0 && (
              <button
                type="button"
                disabled={isStarting || reviewQueue.runnableBatch.length === 0}
                onClick={() =>
                  void launchSession(
                    'review',
                    reviewQueue.runnableBatch.map((r) => r.itemId),
                  )
                }
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] bg-[var(--qz-accent)] px-5 py-4 text-left text-white transition-opacity hover:opacity-92 disabled:opacity-50"
              >
                <div>
                  <div className="text-[16px] font-semibold">
                    Ôn tập đến hạn ({reviewQueue.totalRunnable})
                  </div>
                  <div className="mt-0.5 text-[12.5px] opacity-90">
                    {reviewQueue.blocked.length > 0
                      ? `Mỗi lượt tối đa 15 thẻ · ${reviewQueue.blocked.length} thẻ thiếu dữ liệu nét`
                      : 'Lượt ôn tối đa 15 thẻ · ưu tiên học lại trước'}
                  </div>
                </div>
                <ArrowRight size={20} className="shrink-0" />
              </button>
            )}

            {activeSession ? (
              <Link
                to={`/study/${activeSession.sessionId}`}
                className="flex items-center justify-between gap-3 rounded-[18px] bg-[var(--qz-primary)] px-5 py-5 text-[var(--qz-primary-contrast)] no-underline transition-opacity hover:opacity-92"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white/15">
                    <Play size={20} />
                  </span>
                  <div>
                    <div className="text-[17px] font-semibold">{t('home.continueLearning')}</div>
                    <div className="mt-0.5 text-[13px] opacity-80">{t('home.continueDesc')}</div>
                  </div>
                </div>
                <ArrowRight size={20} className="shrink-0 opacity-85" />
              </Link>
            ) : (
              <button
                type="button"
                disabled={isStarting}
                onClick={handleStartMain}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[18px] bg-[var(--qz-primary)] px-5 py-5 text-left text-[var(--qz-primary-contrast)] transition-opacity hover:opacity-92 disabled:opacity-50"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white/15">
                    <BookOpen size={20} />
                  </span>
                  <div>
                    <div className="text-[17px] font-semibold">
                      {hasUnlearned ? t('home.startLearning') : t('home.practiceAgain')}
                    </div>
                    <div className="mt-0.5 text-[13px] opacity-80">
                      {hasUnlearned ? t('home.startLearningDesc') : t('home.practiceAgainDesc')}
                    </div>
                  </div>
                </div>
                <ArrowRight size={20} className="shrink-0 opacity-85" />
              </button>
            )}
          </div>
        )}

        {/* Today's Goal & Progress Card */}
        {loadState === 'ready' && (
          <Link to="/progress" className="block no-underline">
            <Card className="flex items-center justify-between gap-4 transition-colors hover:bg-[var(--qz-surface-muted)]">
              <div className="space-y-1">
                <div className="text-[15px] font-semibold text-[var(--qz-text)]">
                  {activeGoal ? 'Mục tiêu hôm nay' : t('home.progressCardTitle')}
                </div>
                {activeGoal ? (
                  <div className="text-[13px] text-[var(--qz-text-secondary)]">
                    Học mới: {todayLedger?.learnedNewCount ?? 0}/{goalProgress.dailyQuota} · Chuỗi:{' '}
                    {streak === null ? '—' : `${streak} ngày`}
                  </div>
                ) : hasRealHistory ? (
                  <div className="text-[13px] text-[var(--qz-text-secondary)]">
                    {t('home.learnedCount', { count: learnedIds.size })} ·{' '}
                    {t('home.confirmedCount', { count: summary.confirmedAttempts })}
                  </div>
                ) : (
                  <div className="text-[13px] text-[var(--qz-text-secondary)]">
                    {t('home.noHistoryYet')}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="qz-tabular text-[26px] font-bold leading-none text-[var(--qz-text)]">
                  {summary.confirmationRatePercent === null
                    ? '—'
                    : `${summary.confirmationRatePercent}%`}
                </div>
                <div className="mt-1 text-[11px] text-[var(--qz-text-secondary)]">
                  {t('progress.confirmationRate')}
                </div>
              </div>
            </Card>
          </Link>
        )}

        {/* Quick tools grid (PR4/PR5/PR6 real implemented routes only!) */}
        {loadState === 'ready' && (
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/dictionary"
              className="flex items-center gap-3 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3.5 no-underline transition-colors hover:bg-[var(--qz-surface-muted)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
                <Search size={18} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-[var(--qz-text)]">Tra cứu</div>
                <div className="truncate text-[11.5px] text-[var(--qz-text-secondary)]">
                  Chữ, Pinyin, nghĩa
                </div>
              </div>
            </Link>

            <button
              type="button"
              disabled={isStarting || learnedIds.size === 0}
              onClick={() =>
                void launchSession(
                  'endless',
                  Array.from(learnedIds).filter((id) => {
                    const item = getStudyItemById(id, customEntries)
                    return item ? isItemDataAvailable(item) : false
                  }),
                )
              }
              className="flex cursor-pointer items-center gap-3 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3.5 text-left transition-colors hover:bg-[var(--qz-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
                <InfinityIcon size={18} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-[var(--qz-text)]">Luyện tự do</div>
                <div className="truncate text-[11.5px] text-[var(--qz-text-secondary)]">
                  {learnedIds.size > 0 ? `${learnedIds.size} thẻ đã học` : 'Cần học trước'}
                </div>
              </div>
            </button>

            <Link
              to="/recognition"
              className="flex items-center gap-3 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3.5 no-underline transition-colors hover:bg-[var(--qz-surface-muted)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
                <Sparkles size={18} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-[var(--qz-text)]">Nhận diện</div>
                <div className="truncate text-[11.5px] text-[var(--qz-text-secondary)]">
                  Chọn nghĩa & chữ
                </div>
              </div>
            </Link>

            <Link
              to="/rules"
              className="flex items-center gap-3 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3.5 no-underline transition-colors hover:bg-[var(--qz-surface-muted)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
                <Compass size={18} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-[var(--qz-text)]">Bút thuận</div>
                <div className="truncate text-[11.5px] text-[var(--qz-text-secondary)]">
                  7 quy tắc cơ bản
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Recent set appears ONLY when real study history exists */}
        {loadState === 'ready' && hasRealHistory && (
          <section className="space-y-2 pt-1">
            <h2 className="text-[16px] font-bold tracking-tight">{t('home.recentSets')}</h2>
            <Link
              to={`/sets/${BASIC_SET.id}`}
              className="flex items-center justify-between gap-3 rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-4 no-underline transition-colors hover:bg-[var(--qz-surface-muted)]"
            >
              <div className="flex items-center gap-3.5">
                <span className="qz-hanzi-serif flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[var(--qz-surface-muted)] text-[26px] font-semibold text-[var(--qz-text)]">
                  {BASIC_SET.coverChar}
                </span>
                <div>
                  <div className="text-[15px] font-semibold text-[var(--qz-text)]">
                    {i18n.language === 'en' ? BASIC_SET.titleEn : BASIC_SET.titleVi}
                  </div>
                  <div className="whitespace-nowrap text-[12.5px] text-[var(--qz-text-secondary)]">
                    {t('sets.learnedProgress', {
                      learned: BASIC_SET.items.filter((i) => learnedIds.has(i.id)).length,
                      total: BASIC_SET.items.length,
                    })}
                  </div>
                </div>
              </div>
              <Layers size={18} className="shrink-0 text-[var(--qz-text-secondary)]" />
            </Link>
          </section>
        )}

        {/* Quiet utility links */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[13px]">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/known"
              className="text-[var(--qz-text-secondary)] underline underline-offset-2 hover:text-[var(--qz-text)]"
            >
              Khai báo đã biết
            </Link>
            <Link
              to="/backup"
              className="text-[var(--qz-text-secondary)] underline underline-offset-2 hover:text-[var(--qz-text)]"
            >
              Sao lưu
            </Link>
            <Link
              to="/offline"
              className="text-[var(--qz-text-secondary)] underline underline-offset-2 hover:text-[var(--qz-text)]"
            >
              Gói ngoại tuyến
            </Link>
          </div>
          <Link
            to="/session/demo?item=m2-一&stage=trace"
            className="inline-flex items-center gap-1.5 text-[var(--qz-text-secondary)] underline underline-offset-2 hover:text-[var(--qz-text)]"
          >
            <FlaskConical size={14} />
            <span>Phòng thử</span>
          </Link>
        </div>

        {loadState === 'ready' && !hasRealHistory && (
          <div className="pt-1 text-[12px] text-[var(--qz-text-secondary)]">
            <RotateCw size={11} className="mr-1 inline" />
            Dữ liệu học thật được lưu cục bộ trong trình duyệt này.
          </div>
        )}
      </div>
    </AppShell>
  )
}
