import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Infinity as InfinityIcon,
  Search,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { computeEffectiveGoalProgress } from '../../../core/srs/goalsAndStats'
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
import { GoalRingCard } from '../components/GoalRingCard'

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
        setActiveSession(latest && latest.status !== 'finished' && !latest.sessionId.startsWith('search-') ? latest : null)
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
  const activeGoal = useMemo(
    () => (todayStudyDay ? goals.find((g) => g.effectiveDay <= todayStudyDay) : undefined),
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
      navigate(`/study/${sessionId}`, { state: { from: '/home' } })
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

  const pool = Array.from(learnedIds).filter((id) => {
      const item = getStudyItemById(id, customEntries)
      return item ? isItemDataAvailable(item) : false
    })
  const handleEndless = () => {
    if (pool.length > 0) {
      void launchSession('endless', pool)
    }
  }

  return (
    <AppShell>
      <div className="space-y-4 pt-1">
        {/* 1. Dynamic primary CTA */}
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
        ) : activeSession ? (
          <Link
            to={`/study/${activeSession.sessionId}`} state={{ from: '/home' }}
            className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-full bg-[var(--qz-primary)] px-6 py-4 text-[16px] font-semibold text-[var(--qz-primary-contrast)] no-underline transition-opacity hover:opacity-92"
          >
            <span>{t('home.continueLearning')}</span>
            <ArrowRight size={18} />
          </Link>
        ) : reviewQueue.totalDue > 0 ? (
          <button
            type="button"
            disabled={isStarting || reviewQueue.runnableBatch.length === 0}
            onClick={() =>
              void launchSession(
                'review',
                reviewQueue.runnableBatch.map((r) => r.itemId),
              )
            }
            className="flex min-h-[60px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--qz-primary)] px-6 py-4 text-[16px] font-semibold text-[var(--qz-primary-contrast)] transition-opacity hover:opacity-92 disabled:opacity-50"
          >
            <span>Ôn tập hôm nay ({reviewQueue.totalRunnable} thẻ)</span>
            <ArrowRight size={18} />
          </button>
        ) : (
          <div className="space-y-2.5 text-center">
            {hasUnlearned ? (
              <button
                type="button"
                disabled={isStarting}
                onClick={handleStartMain}
                className="flex min-h-[60px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--qz-primary)] px-6 py-4 text-[16px] font-semibold text-[var(--qz-primary-contrast)] transition-opacity hover:opacity-92 disabled:opacity-50"
              >
                <span>
                  {i18n.language === 'en'
                    ? hasRealHistory ? 'Continue learning' : 'Start learning'
                    : hasRealHistory ? 'Học tiếp' : 'Bắt đầu học'}
                  {': '}
                  {i18n.language === 'en' ? BASIC_SET.titleEn : BASIC_SET.titleVi}
                </span>
                <ArrowRight size={18} />
              </button>
            ) : (
              <Link
                to="/sets"
                className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-full bg-[var(--qz-primary)] px-6 py-4 text-[16px] font-semibold text-[var(--qz-primary-contrast)] no-underline transition-opacity hover:opacity-92"
              >
                <span>{i18n.language === 'en' ? 'Choose a set' : 'Chọn bộ chữ'}</span>
                <ArrowRight size={18} />
              </Link>
            )}
            {hasRealHistory ? (
              <p className="flex items-center justify-center gap-1.5 text-[13.5px] text-[var(--qz-text-secondary)]">
                <CheckCircle2 size={16} className="text-[var(--qz-success)]" />
                <span>{i18n.language === 'en' ? 'Reviews complete for today' : 'Đã ôn hết hôm nay'}</span>
              </p>
            ) : (
              <Link
                to="/known"
                className="inline-block text-[13.5px] font-medium text-[var(--qz-text-secondary)] underline underline-offset-4 hover:text-[var(--qz-text)]"
              >
                {i18n.language === 'en' ? 'I already know some characters' : 'Tôi đã biết một số chữ'}
              </Link>
            )}
          </div>
        )}

        {/* 2. Goal Ring Card */}
        {loadState === 'ready' && (() => {
          const todayLearned = ledgers.find((l) => l.studyDay === todayStudyDay)?.learnedNewCount ?? 0
          const percent =
            activeGoal?.mode === 'byDate' && goalProgress.targetAdditional
              ? Math.round((goalProgress.actualSinceEffective / goalProgress.targetAdditional) * 100)
              : goalProgress.dailyQuota > 0
                ? Math.round((todayLearned / goalProgress.dailyQuota) * 100)
                : 0
          const onTrack =
            goalProgress.expectedCumulative === null
              ? todayLearned >= goalProgress.dailyQuota
              : goalProgress.actualSinceEffective >= goalProgress.expectedCumulative
          return (
            <GoalRingCard
              hasGoal={Boolean(activeGoal)}
              percent={percent}
              targetLabel={
                activeGoal?.mode === 'byDate' && goalProgress.targetAdditional
                  ? `${goalProgress.targetAdditional}`
                  : `${goalProgress.dailyQuota}/ngày`
              }
              subtitle={
                activeGoal?.deadlineDate
                  ? `chữ & từ đến ${activeGoal.deadlineDate}`
                  : `Hôm nay: ${todayLearned}/${goalProgress.dailyQuota} chữ mới`
              }
              paceLabel={`${goalProgress.dailyQuota} chữ/ngày`}
              onTrack={onTrack}
            />
          )
        })()}

        {/* 3. Endless Practice full-width dark card */}
        {loadState === 'ready' && (
          <button
            type="button"
            disabled={isStarting || pool.length === 0}
            onClick={handleEndless}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[20px] bg-[var(--qz-primary)] px-5 py-5 text-left text-[var(--qz-primary-contrast)] transition-opacity hover:opacity-92 disabled:opacity-50"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white/15">
                <InfinityIcon size={22} />
              </span>
              <div>
                <div className="text-[16.5px] font-semibold">Luyện tự do</div>
                <div className="mt-0.5 text-[13px] opacity-80">
                  {learnedIds.size > 0
                    ? `Luyện ${learnedIds.size} mục đã học`
                    : 'Học chữ đầu tiên để mở'}
                </div>
              </div>
            </div>
            <ChevronRight size={20} className="shrink-0 opacity-80" />
          </button>
        )}

        {/* 4. Search Characters full-width bordered card */}
        {loadState === 'ready' && (
          <Link
            to="/dictionary"
            className="flex items-center justify-between gap-3 rounded-[20px] border border-[var(--qz-border)] bg-[var(--qz-surface)] px-5 py-4 text-[var(--qz-text)] no-underline transition-colors hover:bg-[var(--qz-surface-muted)]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
                <Search size={20} />
              </span>
              <div>
                <div className="text-[16px] font-semibold">Tra cứu chữ</div>
                <div className="mt-0.5 text-[13px] text-[var(--qz-text-secondary)]">
                  Tìm theo Pinyin, chữ Hán hoặc nghĩa
                </div>
              </div>
            </div>
            <ChevronRight size={20} className="shrink-0 text-[var(--qz-text-secondary)]" />
          </Link>
        )}

        {/* 5. Recent Sets (only when real history exists) */}
        {loadState === 'ready' && hasRealHistory && (
          <section className="space-y-2 pt-2">
            <h2 className="text-[15.5px] font-bold tracking-tight">{t('home.recentSets')}</h2>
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
              <ChevronRight size={18} className="shrink-0 text-[var(--qz-text-secondary)]" />
            </Link>
          </section>
        )}
      </div>
    </AppShell>
  )
}
