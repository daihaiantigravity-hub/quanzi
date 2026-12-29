import { ChevronDown, ChevronUp, Target } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { computeStudySummary, formatDurationMs } from '../../../core/session/studyMetrics'
import {
  computeEffectiveGoalProgress,
  computeGoalStreak,
  computeMostMissed,
} from '../../../core/srs/goalsAndStats'
import { addCalendarDays, DEFAULT_STUDY_TIMEZONE, getStudyDay } from '../../../core/srs/studyCalendar'
import { BASIC_SET, buildSessionQueue, getStudyItemById } from '../../../data/basicSet'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CommittedAttemptRecord,
  DayLedgerRecord,
  GoalRecord,
  ItemProgressRecord,
} from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

function formatDateTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ProgressPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [todayStudyDay, setTodayStudyDay] = useState('')
  const [attempts, setAttempts] = useState<CommittedAttemptRecord[]>([])
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [goals, setGoals] = useState<GoalRecord[]>([])
  const [ledgers, setLedgers] = useState<DayLedgerRecord[]>([])
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const [rangeFilter, setRangeFilter] = useState<'7' | '30' | 'all'>('all')
  const [modeFilter, setModeFilter] = useState<string>('all')

  // Goal dialog state (PR4 §4.6)
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [goalMode, setGoalMode] = useState<'byDay' | 'byDate'>('byDay')
  const [targetPerDay, setTargetPerDay] = useState(5)
  const [targetAdditional, setTargetAdditional] = useState(10)
  const [deadlineDate, setDeadlineDate] = useState(() =>
    addCalendarDays(getStudyDay(Date.now(), DEFAULT_STUDY_TIMEZONE), 7),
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
  const mostMissed = useMemo(
    () => (todayStudyDay ? computeMostMissed({ attempts, todayStudyDay }) : []),
    [attempts, todayStudyDay],
  )
  const summary = useMemo(() => computeStudySummary(attempts), [attempts])
  const learnedCount = useMemo(
    () => progress.filter((p) => p.firstLearnedAt !== null).length,
    [progress],
  )
  const declaredCount = useMemo(
    () => progress.filter((p) => p.firstLearnedAt === null && p.declaredKnownAt != null).length,
    [progress],
  )

  const filteredAttempts = useMemo(() => {
    const cutoff =
      rangeFilter === 'all' || !todayStudyDay
        ? ''
        : addCalendarDays(todayStudyDay, -(Number(rangeFilter) - 1))
    return attempts.filter((a) => {
      if (cutoff && a.studyDay < cutoff) return false
      if (modeFilter !== 'all' && a.mode !== modeFilter) return false
      return true
    })
  }, [attempts, rangeFilter, modeFilter, todayStudyDay])

  const handleSaveGoal = async () => {
    setGoalError(null)
    // First goal takes effect today; updating an existing goal takes effect tomorrow (PR4 §4.6)
    const effectiveDay = activeGoal ? addCalendarDays(todayStudyDay, 1) : todayStudyDay

    if (goalMode === 'byDay') {
      if (!Number.isInteger(targetPerDay) || targetPerDay < 1 || targetPerDay > 200) {
        setGoalError('Mục tiêu theo ngày phải từ 1 đến 200 thẻ.')
        return
      }
      await studyRepository.saveGoal({
        goalId: `goal-${Date.now().toString(36)}`,
        mode: 'byDay',
        targetPerDay,
        baselineLearned: learnedCount,
        effectiveDay,
        timeZone: DEFAULT_STUDY_TIMEZONE,
        createdAt: Date.now(),
      })
    } else {
      if (!Number.isInteger(targetAdditional) || targetAdditional < 1 || targetAdditional > 100000) {
        setGoalError('Số thẻ mục tiêu phải từ 1 đến 100.000.')
        return
      }
      if (deadlineDate < effectiveDay) {
        setGoalError(`Ngày kết thúc phải từ ${effectiveDay} trở đi.`)
        return
      }
      await studyRepository.saveGoal({
        goalId: `goal-${Date.now().toString(36)}`,
        mode: 'byDate',
        targetAdditional,
        baselineLearned: learnedCount,
        effectiveDay,
        deadlineDate,
        timeZone: DEFAULT_STUDY_TIMEZONE,
        createdAt: Date.now(),
      })
    }

    setGoalModalOpen(false)
    await reload()
  }

  const handleStartNow = async () => {
    const learnedIds = new Set(
      progress
        .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
        .map((p) => p.itemId),
    )
    const queue = buildSessionQueue({
      mode: 'learn',
      setId: BASIC_SET.id,
      learnedItemIds: learnedIds,
      script,
    })
    const useQueue =
      queue.length > 0
        ? queue
        : buildSessionQueue({
            mode: 'practice',
            setId: BASIC_SET.id,
            learnedItemIds: learnedIds,
            script,
          })
    const mode = queue.length > 0 ? 'learn' : 'practice'
    const sessionId = `${mode}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    await studyRepository.createSession({
      sessionId,
      mode,
      setId: BASIC_SET.id,
      queue: useQueue,
      script,
    })
    navigate(`/study/${sessionId}`)
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-[24px] font-bold tracking-tight">{t('progress.title')}</h1>
          <span className="text-[12px] text-[var(--qz-text-secondary)]">
            {t('progress.localNotice')}
          </span>
        </div>

        {/* Goal Card (PR4 §4.6) */}
        {loadState === 'ready' && (
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-[15px] font-semibold">
                <Target size={17} />
                <span>Mục tiêu học mới</span>
              </div>
              {activeGoal ? (
                <div className="text-[13px] text-[var(--qz-text-secondary)]">
                  Chỉ tiêu: <strong>{goalProgress.dailyQuota} thẻ/ngày</strong> · Chuỗi:{' '}
                  <strong>{streak === null ? '—' : `${streak} ngày`}</strong>
                  {activeGoal.mode === 'byDate' && activeGoal.deadlineDate
                    ? ` · Hạn ${activeGoal.deadlineDate} (${goalProgress.actualSinceEffective}/${goalProgress.targetAdditional})`
                    : ''}
                </div>
              ) : (
                <div className="text-[13px] text-[var(--qz-text-secondary)]">
                  Chưa đặt mục tiêu · Chuỗi: —
                </div>
              )}
            </div>
            <Button size="sm" variant="secondary" onClick={() => setGoalModalOpen(true)}>
              {activeGoal ? 'Chỉnh mục tiêu' : 'Đặt mục tiêu'}
            </Button>
          </Card>
        )}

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
        ) : attempts.length === 0 && declaredCount === 0 ? (
          <Card className="space-y-3 py-10 text-center">
            <div className="qz-tabular text-[40px] font-bold leading-none text-[var(--qz-text-secondary)]">
              —
            </div>
            <h2 className="text-[18px] font-semibold">{t('progress.emptyTitle')}</h2>
            <p className="mx-auto max-w-[300px] text-[13.5px] text-[var(--qz-text-secondary)]">
              {t('progress.emptyDesc')}
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <Button variant="primary" onClick={() => void handleStartNow()}>
                {t('progress.startNow')}
              </Button>
              <Link to="/known">
                <Button variant="secondary">Khai báo đã biết</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <>
            <Card className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
              <div>
                <div className="qz-tabular text-[28px] font-bold">
                  {summary.confirmationRatePercent === null
                    ? '—'
                    : `${summary.confirmationRatePercent}%`}
                </div>
                <div className="text-[12px] text-[var(--qz-text-secondary)]">
                  {t('progress.confirmationRate')}
                </div>
              </div>
              <div>
                <div className="qz-tabular text-[28px] font-bold">{learnedCount}</div>
                <div className="text-[12px] text-[var(--qz-text-secondary)]">
                  {t('progress.learnedCards')}
                </div>
              </div>
              <div>
                <div className="qz-tabular text-[28px] font-bold">{summary.confirmedAttempts}</div>
                <div className="text-[12px] text-[var(--qz-text-secondary)]">
                  {t('progress.confirmedAttempts')}
                </div>
              </div>
              <div>
                <div className="qz-tabular text-[28px] font-bold">{summary.totalMistakes}</div>
                <div className="text-[12px] text-[var(--qz-text-secondary)]">
                  {t('progress.totalMistakes')}
                </div>
              </div>
            </Card>

            {declaredCount > 0 && (
              <div className="text-[12.5px] text-[var(--qz-text-secondary)]">
                Ngoài ra có <strong>{declaredCount}</strong> thẻ tự khai báo đã biết (tách khỏi học mới qua viết tay).
              </div>
            )}

            {/* Most Missed (strictly >=3 measured guided Memory attempts in last 30 days) */}
            <Card className="space-y-2">
              <h2 className="text-[15px] font-semibold">Thường sai nhất (30 ngày)</h2>
              {mostMissed.length === 0 ? (
                <p className="text-[13px] text-[var(--qz-text-secondary)]">
                  Chưa đủ ngưỡng (cần ít nhất 3 lượt kiểm tra có đo lỗi nét cho mỗi thẻ).
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {mostMissed.map((mm) => {
                    const item = getStudyItemById(mm.itemId)
                    return (
                      <div
                        key={mm.itemId}
                        className="flex items-center justify-between rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2"
                      >
                        <span className="qz-hanzi-serif text-[22px] font-semibold">
                          {item?.simplified ?? mm.itemId}
                        </span>
                        <span className="qz-tabular text-[12px] text-[var(--qz-error)]">
                          {mm.errorAttempts}/{mm.measuredAttempts} lượt
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>

            {/* Filterable History */}
            <Card className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold">{t('progress.historyTitle')}</h2>
                <div className="flex flex-wrap gap-1.5 text-[12px]">
                  {(['7', '30', 'all'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRangeFilter(r)}
                      className={cn(
                        'cursor-pointer rounded-full border px-2.5 py-0.5',
                        rangeFilter === r
                          ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                          : 'border-[var(--qz-border)]',
                      )}
                    >
                      {r === 'all' ? 'Tất cả' : `${r} ngày`}
                    </button>
                  ))}
                  <select
                    value={modeFilter}
                    onChange={(e) => setModeFilter(e.target.value)}
                    aria-label="Lọc theo chế độ"
                    className="rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-2 py-0.5"
                  >
                    <option value="all">Mọi chế độ</option>
                    <option value="tutorial">Hướng dẫn</option>
                    <option value="learn">Học mới</option>
                    <option value="review">Ôn tập</option>
                    <option value="practice">Luyện lại</option>
                    <option value="endless">Luyện tự do</option>
                  </select>
                </div>
              </div>

              <ul className="divide-y divide-[var(--qz-border)]">
                {filteredAttempts.slice(0, 50).map((att) => {
                  const rowKey = `${att.sessionId}-${att.attemptId}`
                  const isOpen = expandedKey === rowKey
                  const item = getStudyItemById(att.itemId)
                  const modeLabelMap: Record<string, string> = {
                    tutorial: 'Hướng dẫn',
                    learn: 'Học mới',
                    review: 'Ôn tập',
                    practice: 'Luyện lại',
                    endless: 'Luyện tự do',
                  }
                  return (
                    <li key={rowKey} className="py-2">
                      <button
                        type="button"
                        onClick={() => setExpandedKey(isOpen ? null : rowKey)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-center gap-3">
                          <span className="qz-hanzi-serif whitespace-nowrap text-[24px] font-semibold">
                            {item?.simplified ?? att.glyphs.join('')}
                          </span>
                          <div>
                            <div className="text-[13.5px] font-medium">
                              {modeLabelMap[att.mode] ?? att.mode} ·{' '}
                              {t('progress.roundsLabel', { count: att.roundsCompleted })}
                            </div>
                            <div className="text-[12px] text-[var(--qz-text-secondary)]">
                              {formatDateTime(att.committedAt)} ·{' '}
                              {t('progress.mistakesLabel', { count: att.mistakeCount })}
                              {att.usedReveal ? ` · ${t('progress.assistedLabel')}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={
                              att.verdict === 'correct'
                                ? 'text-[13px] font-semibold text-[var(--qz-success)]'
                                : 'text-[13px] font-semibold text-[var(--qz-error)]'
                            }
                          >
                            {t(`progress.verdictLabel.${att.verdict}`)}
                          </span>
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="mt-2 grid grid-cols-3 gap-2 rounded-[12px] bg-[var(--qz-surface-muted)] p-3 text-center text-[12px]">
                          <div>
                            <div className="text-[var(--qz-text-secondary)]">Tô nét</div>
                            <div className="qz-tabular font-semibold">
                              {t('progress.mistakesLabel', { count: att.stageMistakes.trace })}
                            </div>
                          </div>
                          <div>
                            <div className="text-[var(--qz-text-secondary)]">Theo khung</div>
                            <div className="qz-tabular font-semibold">
                              {t('progress.mistakesLabel', { count: att.stageMistakes.outline })}
                            </div>
                          </div>
                          <div>
                            <div className="text-[var(--qz-text-secondary)]">Ô trống</div>
                            <div className="qz-tabular font-semibold">
                              {t('progress.mistakesLabel', { count: att.stageMistakes.memory })}
                            </div>
                          </div>
                          <div className="col-span-3 pt-1 text-[11.5px] text-[var(--qz-text-secondary)]">
                            {formatDurationMs(att.durationMs)} · Cấp SRS: {att.srsLevelBefore ?? 0} →{' '}
                            {att.srsLevelAfter ?? 0} · {att.studyDay}
                          </div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Card>
          </>
        )}
      </div>

      {/* Goal Dialog (PR4 §4.6) */}
      {goalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qz-overlay)] p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setGoalModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] space-y-4 rounded-[24px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[18px] font-semibold">Thiết lập mục tiêu</h2>
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <button
                type="button"
                onClick={() => setGoalMode('byDay')}
                className={cn(
                  'cursor-pointer rounded-[10px] border py-2 font-medium',
                  goalMode === 'byDay'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)]',
                )}
              >
                Theo ngày
              </button>
              <button
                type="button"
                onClick={() => setGoalMode('byDate')}
                className={cn(
                  'cursor-pointer rounded-[10px] border py-2 font-medium',
                  goalMode === 'byDate'
                    ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                    : 'border-[var(--qz-border)]',
                )}
              >
                Theo hạn chót
              </button>
            </div>

            {goalMode === 'byDay' ? (
              <div className="space-y-1">
                <label className="text-[13px] font-medium">Số thẻ học mới mỗi ngày (1–200)</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={targetPerDay}
                  onChange={(e) => setTargetPerDay(Number(e.target.value))}
                  className="w-full rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[13px] font-medium">Số thẻ học thêm</label>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={targetAdditional}
                    onChange={(e) => setTargetAdditional(Number(e.target.value))}
                    className="w-full rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[13px] font-medium">Ngày hoàn thành</label>
                  <input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="w-full rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2"
                  />
                </div>
              </div>
            )}

            <p className="text-[12px] text-[var(--qz-text-secondary)]">
              {activeGoal
                ? `Cập nhật mục tiêu sẽ có hiệu lực từ ngày ${addCalendarDays(todayStudyDay, 1)} (không sửa dữ liệu ngày cũ).`
                : `Áp dụng từ hôm nay (${todayStudyDay}).`}
            </p>
            {goalError && <p className="text-[12.5px] text-[var(--qz-error)]">{goalError}</p>}

            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setGoalModalOpen(false)}>
                Hủy
              </Button>
              <Button variant="primary" size="sm" onClick={() => void handleSaveGoal()}>
                Lưu mục tiêu
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
