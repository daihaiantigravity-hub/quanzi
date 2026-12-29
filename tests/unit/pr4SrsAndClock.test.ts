import { describe, expect, it } from 'vitest'
import {
  computeEffectiveGoalProgress,
  computeGoalStreak,
  computeMostMissed,
} from '../../src/core/srs/goalsAndStats'
import {
  applySrs,
  createEmptyProgress,
  selectReviewQueue,
} from '../../src/core/srs/srsEngine'
import {
  addCalendarDays,
  getStudyDay,
  studyDayStartMs,
} from '../../src/core/srs/studyCalendar'
import type { CommittedAttemptRecord } from '../../src/types/domain.types'

const VN = 'Asia/Ho_Chi_Minh'
const NY = 'America/New_York'

describe('PR4 Study Calendar & DST handling (T43)', () => {
  it('rolls study day at 04:00 local in Asia/Ho_Chi_Minh', () => {
    // 2026-12-29 03:59 ICT = 2026-12-28 20:59 UTC
    const before = Date.UTC(2026, 11, 28, 20, 59, 0)
    const atFour = Date.UTC(2026, 11, 28, 21, 0, 0)
    const after = Date.UTC(2026, 11, 28, 21, 1, 0)

    expect(getStudyDay(before, VN)).toBe('2026-12-28')
    expect(getStudyDay(atFour, VN)).toBe('2026-12-29')
    expect(getStudyDay(after, VN)).toBe('2026-12-29')

    expect(studyDayStartMs('2026-12-29', VN)).toBe(atFour)
    expect(studyDayStartMs(addCalendarDays('2026-12-29', 1), VN)).toBe(
      Date.UTC(2026, 11, 29, 21, 0, 0),
    )
  })

  it('handles DST transitions by calendar day instead of +86400000ms', () => {
    // US spring forward: 2026-03-08 (23h day in New York)
    const mar8 = studyDayStartMs('2026-03-08', NY)
    const mar9 = studyDayStartMs('2026-03-09', NY)
    expect(getStudyDay(mar8, NY)).toBe('2026-03-08')
    expect(getStudyDay(mar9, NY)).toBe('2026-03-09')
    // Gap occurred at 02:00 so 04:00 EDT is UTC-4 (08:00Z), 04:00 EST on Mar 7 is UTC-5 (09:00Z)
    const mar7 = studyDayStartMs('2026-03-07', NY)
    expect(mar8 - mar7).toBe(23 * 3_600_000)
  })
})

describe('PR4 SRS Reducer & Queue (T36-T42, T44)', () => {
  it('T36: walks all 6 intervals 1 -> 3 -> 7 -> 14 -> 30 -> 60 -> 60', () => {
    let day = '2026-12-29'
    let clock = { nowMs: studyDayStartMs(day, VN) + 6 * 3_600_000, timeZone: VN }

    const learn = applySrs(
      'basic-一',
      {
        type: 'learn_memory',
        attemptId: 'a0',
        script: 'simplified',
        memoryMistakes: 0,
        hintCount: 0,
        usedReveal: false,
        verdict: 'correct',
        isSelfCheck: false,
      },
      undefined,
      clock,
    )
    expect(learn.progress.level).toBe(1)
    expect(learn.progress.nextReviewDate).toBe('2026-12-30')
    expect(learn.awardedLearnedNow).toBe(true)

    let prog = learn.progress
    const expectedDays = [3, 7, 14, 30, 60, 60]
    expectedDays.forEach((interval, idx) => {
      day = prog.nextReviewDate!
      clock = { nowMs: studyDayStartMs(day, VN) + 1000, timeZone: VN }
      const res = applySrs(
        'basic-一',
        {
          type: 'review_memory',
          attemptId: `rev-${idx}`,
          script: 'simplified',
          memoryMistakes: 0,
          hintCount: 0,
          usedReveal: false,
          verdict: 'correct',
          isSelfCheck: false,
        },
        prog,
        clock,
      )
      prog = res.progress
      expect(prog.level).toBe(Math.min(6, idx + 2))
      expect(prog.nextReviewDate).toBe(addCalendarDays(day, interval))
    })
  })

  it('T38/T39/T40: level 4 mild stays 4; >=3 mistakes penalizes ONCE to 2 and relearn keeps 2 (no double penalty)', () => {
    const startProg = {
      ...createEmptyProgress('basic-好', 'simplified'),
      firstLearnedAt: 1000,
      level: 4,
      phase: 'scheduled' as const,
      nextReviewDate: '2026-12-29',
      nextReviewAt: studyDayStartMs('2026-12-29', VN),
      srsLastEvaluatedDay: '2026-12-15',
      streakCorrect: 3,
    }
    const clock = { nowMs: studyDayStartMs('2026-12-29', VN) + 3_600_000, timeZone: VN }

    // Mild (2 mistakes) stays level 4, resets streak
    const mild = applySrs(
      'basic-好',
      {
        type: 'review_memory',
        attemptId: 'm1',
        script: 'simplified',
        memoryMistakes: 2,
        hintCount: 0,
        usedReveal: false,
        verdict: 'correct',
        isSelfCheck: false,
      },
      startProg,
      clock,
    )
    expect(mild.progress.level).toBe(4)
    expect(mild.progress.streakCorrect).toBe(0)
    expect(mild.progress.nextReviewDate).toBe(addCalendarDays('2026-12-29', 14))

    // Fail (3 mistakes) drops 4 -> 2, clears due, sets pendingRelearn
    const failed = applySrs(
      'basic-好',
      {
        type: 'review_memory',
        attemptId: 'f1',
        script: 'simplified',
        memoryMistakes: 3,
        hintCount: 0,
        usedReveal: false,
        verdict: 'correct',
        isSelfCheck: false,
      },
      startProg,
      clock,
    )
    expect(failed.progress.level).toBe(2)
    expect(failed.progress.phase).toBe('needsRelearn')
    expect(failed.progress.nextReviewAt).toBeNull()
    expect(failed.needsRelearnNow).toBe(true)

    // Relearn fail keeps penaltyLevel 2 (NO double penalty!)
    const relearnFail = applySrs(
      'basic-好',
      {
        type: 'relearn_memory',
        triggerAttemptId: 'f1',
        attemptId: 'rf1',
        script: 'simplified',
        memoryMistakes: 3,
        hintCount: 0,
        usedReveal: false,
        verdict: 'incorrect',
        isSelfCheck: false,
      },
      failed.progress,
      clock,
    )
    expect(relearnFail.progress.level).toBe(2)
    expect(relearnFail.progress.phase).toBe('needsRelearn')

    // Relearn pass keeps level 2 (D+3) without promoting to 3
    const relearnOk = applySrs(
      'basic-好',
      {
        type: 'relearn_memory',
        triggerAttemptId: 'f1',
        attemptId: 'ro1',
        script: 'simplified',
        memoryMistakes: 0,
        hintCount: 0,
        usedReveal: false,
        verdict: 'correct',
        isSelfCheck: false,
      },
      relearnFail.progress,
      clock,
    )
    expect(relearnOk.progress.level).toBe(2)
    expect(relearnOk.progress.phase).toBe('scheduled')
    expect(relearnOk.progress.nextReviewDate).toBe(addCalendarDays('2026-12-29', 3))
    expect(relearnOk.progress.firstLearnedAt).toBe(1000)
  })

  it('T37: orders Review queue deterministically and separates blocked items from runnable batch of 15', () => {
    const nowMs = studyDayStartMs('2026-12-29', VN) + 1000
    const all = Array.from({ length: 31 }, (_, i) => ({
      ...createEmptyProgress(`card-${String(i).padStart(2, '0')}`, 'simplified'),
      level: (i % 3) + 1,
      phase: 'scheduled' as const,
      nextReviewDate: '2026-12-29',
      nextReviewAt: nowMs - (31 - i) * 1000,
    }))
    all.push({
      ...createEmptyProgress('blocked-missing', 'simplified'),
      level: 1,
      phase: 'scheduled' as const,
      nextReviewDate: '2026-12-29',
      nextReviewAt: nowMs - 50000,
    })

    const q = selectReviewQueue({
      allProgress: all,
      nowMs,
      limit: 15,
      isItemRunnable: (id) => id !== 'blocked-missing',
    })
    expect(q.totalDue).toBe(32)
    expect(q.totalRunnable).toBe(31)
    expect(q.runnableBatch).toHaveLength(15)
    expect(q.blocked).toHaveLength(1)
  })

  it('T44: manual declare_known sets level 1 D+1 without firstLearnedAt; unmark blocked after real history', () => {
    const clock = { nowMs: studyDayStartMs('2026-12-29', VN) + 1000, timeZone: VN }
    const decl = applySrs('basic-一', { type: 'declare_known', script: 'simplified' }, undefined, clock)
    expect(decl.outcome).toBe('declared')
    expect(decl.progress.declaredKnownAt).toBe(clock.nowMs)
    expect(decl.progress.firstLearnedAt).toBeNull()
    expect(decl.progress.level).toBe(1)

    const unmark = applySrs('basic-一', { type: 'unmark_known' }, decl.progress, clock)
    expect(unmark.outcome).toBe('unmarked')

    const withHistory = { ...decl.progress, firstLearnedAt: 123, attemptCount: 1 }
    const blocked = applySrs('basic-一', { type: 'unmark_known' }, withHistory, clock)
    expect(blocked.outcome).toBe('rejected_unmark_has_history')
  })

  it('T46/T47: computes byDate goal ceil quota, streak, and Most Missed (>=3 measured attempts only)', () => {
    const g = computeEffectiveGoalProgress({
      goal: {
        goalId: 'g1',
        mode: 'byDate',
        targetAdditional: 10,
        baselineLearned: 0,
        effectiveDay: '2026-12-29',
        deadlineDate: '2026-12-31',
        timeZone: VN,
        createdAt: 1,
      },
      studyDay: '2026-12-29',
      learnedNewSinceEffective: 0,
    })
    expect(g.dailyQuota).toBe(4) // ceil(10 / 3)

    expect(
      computeGoalStreak({
        hasActiveGoal: true,
        todayStudyDay: '2026-12-29',
        ledgers: [
          { studyDay: '2026-12-28', quota: 2, learnedNewCount: 2, reviewedCount: 0, activeMs: 1000 },
          { studyDay: '2026-12-29', quota: 2, learnedNewCount: 1, reviewedCount: 0, activeMs: 1000 },
        ],
      }),
    ).toBe(1) // Today unfinished keeps yesterday's streak!

    const baseAtt = (id: string, memErr: number, evidence: 'engine_complete' | 'self_check_ink'): CommittedAttemptRecord => ({
      sessionId: 's',
      attemptId: id,
      itemId: 'basic-好',
      glyphs: ['好'],
      mode: 'review',
      verdict: 'correct',
      roundsCompleted: 1,
      stageMistakes: { trace: 0, outline: 0, memory: memErr },
      mistakeCount: memErr,
      hintCount: 0,
      usedReveal: false,
      inputEvidence: evidence,
      durationMs: 5000,
      studyDay: '2026-12-29',
      timezoneOffsetMin: -420,
      committedAt: 1000,
    })

    const mm = computeMostMissed({
      attempts: [
        baseAtt('1', 1, 'engine_complete'),
        baseAtt('2', 2, 'engine_complete'),
        baseAtt('3', 0, 'engine_complete'),
        baseAtt('4', 5, 'self_check_ink'), // Excluded from Most Missed!
      ],
      todayStudyDay: '2026-12-29',
    })
    expect(mm).toHaveLength(1)
    expect(mm[0].errorAttempts).toBe(2)
    expect(mm[0].measuredAttempts).toBe(3)
  })
})
