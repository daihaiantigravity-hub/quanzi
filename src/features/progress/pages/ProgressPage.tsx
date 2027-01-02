import { Clock, Flame, Trophy } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Modal } from '../../../components/ui/Modal'
import { computeStudySummary, formatDurationMs } from '../../../core/session/studyMetrics'
import {
  computeEffectiveGoalProgress,
  computeGoalStreak,
  computeMostMissed,
} from '../../../core/srs/goalsAndStats'
import { DEFAULT_REVIEW_BATCH_LIMIT, selectReviewQueue } from '../../../core/srs/srsEngine'
import { addCalendarDays, DEFAULT_STUDY_TIMEZONE, getStudyDay } from '../../../core/srs/studyCalendar'
import { BASIC_SET, getStudyItemById, isItemDataAvailable } from '../../../data/basicSet'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CommittedAttemptRecord,
  DayLedgerRecord,
  GoalRecord,
  ItemProgressRecord,
} from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'
import { GoalGauge } from '../components/GoalGauge'

export function ProgressPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [snapshotNowMs, setSnapshotNowMs] = useState(0)
  const [todayStudyDay, setTodayStudyDay] = useState('')
  const [attempts, setAttempts] = useState<CommittedAttemptRecord[]>([])
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [goals, setGoals] = useState<GoalRecord[]>([])
  const [ledgers, setLedgers] = useState<DayLedgerRecord[]>([])

  // Goal dialog state with separate drafts per tab
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [goalMode, setGoalMode] = useState<'byDate' | 'byDay'>('byDate')
  const [targetPerDay, setTargetPerDay] = useState(5)
  const [targetAdditional, setTargetAdditional] = useState(10)
  const [deadlineDate, setDeadlineDate] = useState(() =>
    addCalendarDays(getStudyDay(Date.now(), DEFAULT_STUDY_TIMEZONE), 14),
  )
  const [goalError, setGoalError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      const [allAttempts, allProgress, allGoals, allLedgers] = await Promise.all([
        studyRepository.listAttempts(),
        studyRepository.listAllProgress(),
        studyRepository.listGoals(),
        studyRepository.listDayLedgers(),
      ])
      setAttempts(allAttempts)
      setProgress(allProgress)
      setGoals(allGoals)
      setLedgers(allLedgers)
      setSnapshotNowMs(Date.now())
      setTodayStudyDay(getStudyDay(Date.now(), DEFAULT_STUDY_TIMEZONE))
      setLoadState('ready')
    } catch {
      setLoadState('error')
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.listAttempts(),
      studyRepository.listAllProgress(),
      studyRepository.listGoals(),
      studyRepository.listDayLedgers(),
    ])
      .then(([allAttempts, allProgress, allGoals, allLedgers]) => {
        if (cancelled) return
        setAttempts(allAttempts)
        setProgress(allProgress)
        setGoals(allGoals)
        setLedgers(allLedgers)
        setSnapshotNowMs(Date.now())
        setTodayStudyDay(getStudyDay(Date.now(), DEFAULT_STUDY_TIMEZONE))
        setLoadState('ready')
      })
      .catch(() => {
        if (!cancelled) setLoadState('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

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

  const reviewQueue = useMemo(
    () =>
      selectReviewQueue({
        allProgress: progress,
        nowMs: snapshotNowMs,
        limit: DEFAULT_REVIEW_BATCH_LIMIT,
        isItemRunnable: (id) => {
          const item = getStudyItemById(id)
          return item ? isItemDataAvailable(item) : false
        },
      }),
    [progress, snapshotNowMs],
  )

  const mostMissed = useMemo(
    () => (todayStudyDay ? computeMostMissed({ attempts, todayStudyDay }) : []),
    [attempts, todayStudyDay],
  )

  const summary = useMemo(() => computeStudySummary(attempts), [attempts])
  const totalLearned = useMemo(
    () => progress.filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null).length,
    [progress],
  )
  const totalDurationMs = useMemo(
    () => attempts.reduce((acc, a) => acc + a.durationMs, 0),
    [attempts],
  )

  const gaugePercent = useMemo(() => {
    if (!activeGoal) return 0
    if (activeGoal.mode === 'byDate' && goalProgress.targetAdditional) {
      return Math.round((goalProgress.actualSinceEffective / goalProgress.targetAdditional) * 100)
    }
    const todayCount = todayLedger?.learnedNewCount ?? 0
    return goalProgress.dailyQuota > 0
      ? Math.round((todayCount / goalProgress.dailyQuota) * 100)
      : 0
  }, [activeGoal, goalProgress, todayLedger])

  const handleSaveGoal = async () => {
    setGoalError(null)
    const effectiveDay = activeGoal ? addCalendarDays(todayStudyDay, 1) : todayStudyDay

    if (goalMode === 'byDay') {
      if (!Number.isInteger(targetPerDay) || targetPerDay < 1 || targetPerDay > 200) {
        setGoalError(t('progress.goalPerDayError'))
        return
      }
      await studyRepository.saveGoal({
        goalId: `goal-${Date.now().toString(36)}`,
        mode: 'byDay',
        targetPerDay,
        baselineLearned: totalLearned,
        effectiveDay,
        timeZone: DEFAULT_STUDY_TIMEZONE,
        createdAt: Date.now(),
      })
    } else {
      if (!Number.isInteger(targetAdditional) || targetAdditional < 1 || targetAdditional > 100000) {
        setGoalError(t('progress.goalTargetError'))
        return
      }
      if (deadlineDate < effectiveDay) {
        setGoalError(t('progress.deadlineError', { date: effectiveDay }))
        return
      }
      await studyRepository.saveGoal({
        goalId: `goal-${Date.now().toString(36)}`,
        mode: 'byDate',
        targetAdditional,
        baselineLearned: totalLearned,
        effectiveDay,
        deadlineDate,
        timeZone: DEFAULT_STUDY_TIMEZONE,
        createdAt: Date.now(),
      })
    }

    setGoalModalOpen(false)
    await reload()
  }

  const handleOpenReview = async () => {
    if (reviewQueue.runnableBatch.length === 0) return
    const sessionId = `review-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    await studyRepository.createSession({
      sessionId,
      mode: 'review',
      setId: BASIC_SET.id,
      queue: reviewQueue.runnableBatch.map((r) => r.itemId),
      script,
    })
    navigate(`/study/${sessionId}`)
  }

  return (
    <AppShell variant="progress">
      <div className="flex flex-col gap-4">
        <h1 className="text-[24px] font-bold tracking-tight">{t('progress.title')}</h1>

        {loadState === 'loading' ? (
          <Card className="py-10 text-center text-[14px] text-[var(--qz-text-secondary)]">
            {t('progress.loading')}
          </Card>
        ) : loadState === 'error' ? (
          <Card className="space-y-3 py-8 text-center">
            <p className="text-[14px] text-[var(--qz-error)]">{t('progress.error')}</p>
            <Button size="sm" onClick={() => void reload()}>
              {t('progress.retry')}
            </Button>
          </Card>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {/* 1. Semicircular GoalGauge */}
              <Card className="pt-5 pb-6">
                <GoalGauge
                  percent={gaugePercent}
                  targetText={
                    activeGoal
                      ? activeGoal.mode === 'byDate' && goalProgress.targetAdditional
                        ? t('progress.goalTargetAdditional', { count: goalProgress.targetAdditional })
                        : t('progress.goalTargetToday', {
                            learned: todayLedger?.learnedNewCount ?? 0,
                            goal: goalProgress.dailyQuota,
                          })
                      : t('home.noGoal')
                  }
                  subtitle={
                    activeGoal
                      ? activeGoal.deadlineDate
                        ? t('progress.goalDeadline', { date: activeGoal.deadlineDate, count: goalProgress.dailyQuota })
                        : t('progress.goalDaily', { count: goalProgress.dailyQuota })
                      : t('progress.goalSetup')
                  }
                  onEditGoal={() => setGoalModalOpen(true)}
                />
              </Card>

              {/* 2. 3-column summary bar */}
              <div className="grid grid-cols-3 gap-3">
                <Card className="flex flex-col items-center gap-2 pt-5 pb-6 text-center">
                  <Trophy size={18} className="text-[var(--qz-text-secondary)]" />
                  <div className="qz-tabular text-[20px] font-bold leading-tight">{totalLearned}</div>
                  <div className="text-[11.5px] text-[var(--qz-text-secondary)]">{t('progress.learned')}</div>
                </Card>
                <Card className="flex flex-col items-center gap-2 pt-5 pb-6 text-center">
                  <Clock size={18} className="text-[var(--qz-text-secondary)]" />
                  <div className="qz-tabular text-[20px] font-bold leading-tight">
                    {formatDurationMs(totalDurationMs)}
                  </div>
                  <div className="text-[11.5px] text-[var(--qz-text-secondary)]">{t('progress.studyTime')}</div>
                </Card>
                <Card className="flex flex-col items-center gap-2 pt-5 pb-6 text-center">
                  <Flame size={18} className="text-[#C2410C]" />
                  <div className="qz-tabular text-[20px] font-bold leading-tight">
                    {streak === null ? '—' : streak}
                  </div>
                  <div className="text-[11.5px] text-[var(--qz-text-secondary)]">{t('progress.streak')}</div>
                </Card>
              </div>
            </div>

            {/* 3. Today split cards */}
            <section className="flex flex-col gap-3">
              <h2 className="text-[16px] font-semibold">{t('progress.today')}</h2>
              <div className="grid grid-cols-2 gap-3">
                <Card className="flex flex-col gap-3 px-4 pt-4 pb-6">
                  <div className="text-[13px] font-medium text-[var(--qz-text-secondary)]">{t('progress.learn')}</div>
                  <div className="qz-tabular text-[22px] font-bold leading-none">
                    {todayLedger?.learnedNewCount ?? 0}
                    {activeGoal ? ` / ${goalProgress.dailyQuota}` : ''}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--qz-surface-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--qz-primary)]"
                      style={{ width: `${Math.min(100, gaugePercent)}%` }}
                    />
                  </div>
                </Card>

                <button
                  type="button"
                  disabled={reviewQueue.runnableBatch.length === 0}
                  onClick={() => void handleOpenReview()}
                  className="flex min-h-[112px] cursor-pointer flex-col justify-between gap-3 rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] px-4 pt-4 pb-6 text-left transition-colors hover:bg-[var(--qz-surface-muted)] disabled:cursor-default disabled:hover:bg-[var(--qz-surface)]"
                >
                  <div className="text-[13px] font-medium text-[var(--qz-text-secondary)]">{t('progress.review')}</div>
                  <div className="text-[15px] font-semibold">
                    {reviewQueue.totalRunnable > 0
                      ? t('progress.dueCount', { count: reviewQueue.totalRunnable })
                      : t('progress.caughtUp')}
                  </div>
                </button>
              </div>
              <p className="px-1 text-[12px] text-[var(--qz-text-secondary)]">
                {t('progress.attempts', { count: summary.confirmedAttempts })} · {t('progress.correct', {
                  value: summary.confirmationRatePercent === null ? '—' : `${summary.confirmationRatePercent}%`,
                })}
              </p>
            </section>

            {/* 4. Most Missed */}
            <section className="flex flex-col gap-3">
              <h2 className="text-[16px] font-semibold">{t('progress.mostMissed')}</h2>
              {mostMissed.length === 0 ? (
                <Card className="flex flex-col gap-1 py-6 text-center">
                  <div className="text-[14.5px] font-semibold">{t('progress.noStats')}</div>
                  <p className="text-[13px] text-[var(--qz-text-secondary)]">
                    {t('progress.noStatsHint')}
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {mostMissed.map((mm) => {
                    const item = getStudyItemById(mm.itemId)
                    return (
                      <Card key={mm.itemId} className="flex items-center justify-between pt-4 pb-6">
                        <span className="qz-hanzi-serif text-[22px] font-semibold">
                          {item?.simplified ?? mm.itemId}
                        </span>
                        <span className="qz-tabular text-[12px] text-[var(--qz-error)]">
                          {mm.errorAttempts}/{mm.measuredAttempts} {t('progress.attemptsShort', { count: mm.measuredAttempts })}
                        </span>
                      </Card>
                    )
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Goal Dialog (D03) */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title={t('progress.goalDialogTitle')}
        showCloseButton
        maxWidthClass="max-w-[380px]"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-0.5 text-[13px]">
            <button
              type="button"
              onClick={() => setGoalMode('byDate')}
              className={cn(
                'cursor-pointer rounded-full py-2 font-medium',
                goalMode === 'byDate'
                  ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'text-[var(--qz-text-secondary)]',
              )}
            >
              {t('progress.byDeadline')}
            </button>
            <button
              type="button"
              onClick={() => setGoalMode('byDay')}
              className={cn(
                'cursor-pointer rounded-full py-2 font-medium',
                goalMode === 'byDay'
                  ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'text-[var(--qz-text-secondary)]',
              )}
            >
              {t('progress.byDay')}
            </button>
          </div>

          {goalMode === 'byDay' ? (
            <div className="space-y-1">
              <label className="text-[13px] font-medium">{t('progress.perDay')}</label>
              <input
                type="number"
                min={1}
                max={200}
                value={targetPerDay}
                onChange={(e) => setTargetPerDay(Number(e.target.value))}
                className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2.5"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[13px] font-medium">{t('progress.targetCount')}</label>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={targetAdditional}
                  onChange={(e) => setTargetAdditional(Number(e.target.value))}
                  className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2.5"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[13px] font-medium">{t('progress.deadline')}</label>
                <input
                  type="date"
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2.5"
                />
              </div>
            </div>
          )}

          {goalError && <p className="text-[12.5px] text-[var(--qz-error)]">{goalError}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setGoalModalOpen(false)}>
              {t('progress.cancel')}
            </Button>
            <Button variant="primary" size="sm" onClick={() => void handleSaveGoal()}>
              {t('progress.save')}
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  )
}
