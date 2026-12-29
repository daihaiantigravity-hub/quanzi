import type { CommittedAttemptRecord, GradeVerdict, SessionMode } from '../../types/domain.types'

/**
 * Computes the local study day string (YYYY-MM-DD) rolling over at 04:00 local time.
 * Matches docs/pr1-3/PR2.md (B2) & docs/phase-00/DOMAIN.md.
 */
export function computeStudyDay(timestampMs: number): string {
  const d = new Date(timestampMs)
  if (d.getHours() < 4) {
    d.setDate(d.getDate() - 1)
  }
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * A card counts as "learned" ONLY on first unassisted Memory pass in tutorial/learn.
 * Demo, Practice, Forgot, or full-reveal Memory passes do NOT award learned status (PR2 B1).
 */
export function isItemEligibleAsLearned(args: {
  mode: SessionMode
  verdict: GradeVerdict
  usedReveal: boolean
}): boolean {
  if (args.mode !== 'tutorial' && args.mode !== 'learn') return false
  if (args.verdict !== 'correct') return false
  if (args.usedReveal) return false
  return true
}

export interface StudySummaryStats {
  completedCards: number
  uniqueItems: number
  confirmedAttempts: number
  correctCount: number
  incorrectCount: number
  forgotCount: number
  totalMistakes: number
  totalDurationMs: number
  /** null when confirmedAttempts === 0 (render as "—", never 0%!) */
  confirmationRatePercent: number | null
}

/**
 * Single shared selector for Home, Progress, and Summary (PR2 B1/B2).
 */
export function computeStudySummary(
  attempts: ReadonlyArray<CommittedAttemptRecord>,
): StudySummaryStats {
  const confirmedAttempts = attempts.length
  if (confirmedAttempts === 0) {
    return {
      completedCards: 0,
      uniqueItems: 0,
      confirmedAttempts: 0,
      correctCount: 0,
      incorrectCount: 0,
      forgotCount: 0,
      totalMistakes: 0,
      totalDurationMs: 0,
      confirmationRatePercent: null,
    }
  }

  let correctCount = 0
  let incorrectCount = 0
  let forgotCount = 0
  let totalMistakes = 0
  let totalDurationMs = 0
  const uniqueIds = new Set<string>()

  for (const rec of attempts) {
    uniqueIds.add(rec.itemId)
    if (rec.verdict === 'correct') correctCount += 1
    else if (rec.verdict === 'incorrect') incorrectCount += 1
    else forgotCount += 1
    totalMistakes += rec.mistakeCount
    totalDurationMs += rec.durationMs
  }

  return {
    completedCards: confirmedAttempts,
    uniqueItems: uniqueIds.size,
    confirmedAttempts,
    correctCount,
    incorrectCount,
    forgotCount,
    totalMistakes,
    totalDurationMs,
    confirmationRatePercent: Math.round((correctCount / confirmedAttempts) * 100),
  }
}

export function formatDurationMs(durationMs: number): string {
  const totalSec = Math.max(0, Math.round(durationMs / 1000))
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${min}m ${String(sec).padStart(2, '0')}s`
}
