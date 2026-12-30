import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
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
} from '../../../data/basicSet'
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
import styles from './HomePage.module.scss'

function makeSessionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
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
      .then(
        ([
          latest,
          allAttempts,
          allProgress,
          allGoals,
          allLedgers,
          allCustom,
        ]) => {
          if (cancelled) return
          setActiveSession(latest ?? null)
          setAttempts(allAttempts)
          setProgress(allProgress)
          setGoals(allGoals)
          setLedgers(allLedgers)
          setCustomEntries(allCustom)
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
  const hasRealHistory = attempts.length > 0 || learnedIds.size > 0
  const showRecentBasicSet =
    hasRealHistory || activeSession?.setId === BASIC_SET.id

  const launchSession = async (
    mode: 'learn' | 'practice' | 'review' | 'endless',
    queue: string[],
  ) => {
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

  return (
    <AppShell variant="home">
      <div className={styles.stack}>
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
        ) : activeSession ? (
          <Link
            to={`/study/${activeSession.sessionId}`}
            className={styles.primaryAction}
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
            className={styles.primaryAction}
          >
            <span>Ôn tập hôm nay ({reviewQueue.totalRunnable} thẻ)</span>
            <ArrowRight size={18} />
          </button>
        ) : !hasRealHistory ? (
          <div className={styles.firstStart}>
            <button
              type="button"
              disabled={isStarting}
              onClick={handleStartMain}
              className={styles.primaryAction}
            >
              <GraduationCap size={18} aria-hidden="true" />
              <span>Bắt đầu học: Cơ bản</span>
            </button>
            <Link to="/known" className={styles.knownLink}>
              Tôi đã biết một số chữ
            </Link>
          </div>
        ) : (
          <div className={styles.caughtUp}>
            <CheckCircle2 size={22} aria-hidden="true" />
            <span>Đã ôn hết hôm nay</span>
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
                      ? 'chữ và từ trước'
                      : 'chữ và từ mỗi ngày'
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
                      ? `${goalProgress.dailyQuota} mỗi ngày`
                      : `Hôm nay: ${todayLearned}/${goalProgress.dailyQuota}`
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
                <div className={styles.actionTitle}>Luyện tự do</div>
                <div className={styles.actionSubtitle}>
                  {learnedIds.size > 0
                    ? `Luyện ${learnedIds.size} mục đã học`
                    : 'Học chữ đầu tiên để mở'}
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
                <div className={styles.actionTitle}>Tra cứu chữ</div>
                <div className={styles.actionSubtitle}>
                  Tìm theo Pinyin, chữ Hán hoặc nghĩa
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
        {loadState === 'ready' && showRecentBasicSet && (
          <section className={styles.recent}>
            <h2>{t('home.recentSets')}</h2>
            <Link to={`/sets/${BASIC_SET.id}`} className={styles.recentCard}>
              <div className={styles.recentCopy}>
                <span className={`${styles.recentHanzi} qz-hanzi-serif`}>
                  {BASIC_SET.coverChar}
                </span>
                <div>
                  <div className={styles.recentTitle}>
                    {i18n.language === 'en'
                      ? BASIC_SET.titleEn
                      : BASIC_SET.titleVi}
                  </div>
                  <div className={styles.recentSubtitle}>
                    {i18n.language === 'en'
                      ? `${BASIC_SET.items.length} cards`
                      : `${BASIC_SET.items.length} thẻ`}
                  </div>
                </div>
              </div>
              <ChevronRight
                size={26}
                className={styles.chevron}
                aria-hidden="true"
              />
            </Link>
          </section>
        )}
      </div>
    </AppShell>
  )
}
