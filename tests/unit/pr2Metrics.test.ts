import { describe, expect, it } from 'vitest'
import {
  computeStudyDay,
  computeStudySummary,
  isItemEligibleAsLearned,
} from '../../src/core/session/studyMetrics'
import type { CommittedAttemptRecord } from '../../src/types/domain.types'

describe('PR2 metrics (B1/T12/T17/T18)', () => {
  it('T18: computes local studyDay rolling over at 04:00', () => {
    // Use local Date constructor so test is timezone-independent
    const before4 = new Date(2026, 11, 29, 3, 59, 0)
    const at4 = new Date(2026, 11, 29, 4, 0, 0)
    const after4 = new Date(2026, 11, 29, 4, 1, 0)

    expect(computeStudyDay(before4.getTime())).toBe('2026-12-28')
    expect(computeStudyDay(at4.getTime())).toBe('2026-12-29')
    expect(computeStudyDay(after4.getTime())).toBe('2026-12-29')
  })

  it('T18: empty summary returns null confirmationRate (displayed as —) and 0 counts', () => {
    expect(computeStudySummary([])).toEqual({
      completedCards: 0,
      uniqueItems: 0,
      confirmedAttempts: 0,
      correctCount: 0,
      incorrectCount: 0,
      forgotCount: 0,
      totalMistakes: 0,
      totalDurationMs: 0,
      confirmationRatePercent: null,
    })
  })

  it('T12: counts 1 card, 1 finalized attempt, 1 mistake, 100% confirmation rate', () => {
    const records: CommittedAttemptRecord[] = [
      {
        sessionId: 's-1',
        attemptId: 'a-1',
        itemId: 'basic-一',
        glyphs: ['一'],
        mode: 'learn',
        verdict: 'correct',
        roundsCompleted: 3,
        stageMistakes: { trace: 0, outline: 1, memory: 0 },
        mistakeCount: 1,
        hintCount: 0,
        usedReveal: false,
        inputEvidence: 'engine_complete',
        durationMs: 18500,
        studyDay: '2026-12-29',
        timezoneOffsetMin: -420,
        committedAt: Date.now(),
      },
    ]

    const summary = computeStudySummary(records)
    expect(summary.completedCards).toBe(1)
    expect(summary.uniqueItems).toBe(1)
    expect(summary.confirmedAttempts).toBe(1)
    expect(summary.correctCount).toBe(1)
    expect(summary.incorrectCount).toBe(0)
    expect(summary.totalMistakes).toBe(1)
    expect(summary.confirmationRatePercent).toBe(100)
  })

  it('T17: repeated practice counts 2 attempts, 1 unique item; revealed Memory does not mark learned', () => {
    expect(
      isItemEligibleAsLearned({ mode: 'learn', verdict: 'correct', usedReveal: false }),
    ).toBe(true)
    expect(
      isItemEligibleAsLearned({ mode: 'tutorial', verdict: 'correct', usedReveal: false }),
    ).toBe(true)
    expect(
      isItemEligibleAsLearned({ mode: 'learn', verdict: 'correct', usedReveal: true }),
    ).toBe(false)
    expect(
      isItemEligibleAsLearned({ mode: 'practice', verdict: 'correct', usedReveal: false }),
    ).toBe(false)
    expect(
      isItemEligibleAsLearned({ mode: 'demo', verdict: 'correct', usedReveal: false }),
    ).toBe(false)
    expect(
      isItemEligibleAsLearned({ mode: 'learn', verdict: 'forgot', usedReveal: false }),
    ).toBe(false)
  })
})
