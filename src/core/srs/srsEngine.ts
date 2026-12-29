import { addCalendarDays, getStudyDay, studyDayStartMs } from './studyCalendar'
import type { GradeVerdict, ItemProgressRecord, PendingRelearn, ScriptSystem } from '../../types/domain.types'

export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30, 60] as const
export const DEFAULT_REVIEW_BATCH_LIMIT = 15

export type MemoryOutcome = 'clean' | 'mild' | 'fail'

export interface SrsClock {
  nowMs: number
  timeZone: string
}

export type SrsEvent =
  | {
      type: 'learn_memory'
      attemptId: string
      script: ScriptSystem
      memoryMistakes: number
      hintCount: number
      usedReveal: boolean
      verdict: GradeVerdict
      isSelfCheck: boolean
      meaningRecallOutcome?: 'remembered' | 'forgot' | 'notAvailable'
    }
  | {
      type: 'review_memory'
      attemptId: string
      script: ScriptSystem
      memoryMistakes: number
      hintCount: number
      usedReveal: boolean
      verdict: GradeVerdict
      isSelfCheck: boolean
      meaningRecallOutcome?: 'remembered' | 'forgot' | 'notAvailable'
    }
  | {
      type: 'relearn_memory'
      triggerAttemptId: string
      attemptId: string
      script: ScriptSystem
      memoryMistakes: number
      hintCount: number
      usedReveal: boolean
      verdict: GradeVerdict
      isSelfCheck: boolean
    }
  | {
      type: 'declare_known'
      script: ScriptSystem
    }
  | {
      type: 'unmark_known'
    }
  | {
      type: 'practice_or_skip'
    }

export interface SrsTransitionResult {
  progress: ItemProgressRecord
  outcome: MemoryOutcome | 'noop' | 'rejected_same_day' | 'rejected_clock_backwards' | 'rejected_unmark_has_history' | 'declared' | 'unmarked'
  needsRelearnNow: boolean
  awardedLearnedNow: boolean
}

export function createEmptyProgress(itemId: string, script: ScriptSystem): ItemProgressRecord {
  return {
    itemId,
    firstLearnedAt: null,
    declaredKnownAt: null,
    lastPracticedAt: 0,
    lastReviewedAt: null,
    attemptCount: 0,
    correctCount: 0,
    incorrectCount: 0,
    forgotCount: 0,
    script,
    level: 0,
    phase: 'new',
    nextReviewDate: null,
    nextReviewAt: null,
    srsLastEvaluatedDay: null,
    streakCorrect: 0,
    pendingRelearn: null,
    provenance: 'live',
  }
}

/**
 * Classifies Memory performance strictly per PR4 §4.4:
 * - Reveal full guide, verdict incorrect, or forgot => 'fail'
 * - >= 3 Memory mistakes => 'fail'
 * - 1..2 mistakes, hint used, self-check (no mistake detector), or meaningRecall forgot => 'mild'
 * - Guided 0 mistakes, no hint/reveal, correct verdict => 'clean'
 */
export function classifyMemoryOutcome(args: {
  memoryMistakes: number
  hintCount: number
  usedReveal: boolean
  verdict: GradeVerdict
  isSelfCheck: boolean
  meaningRecallOutcome?: 'remembered' | 'forgot' | 'notAvailable'
}): MemoryOutcome {
  if (args.usedReveal || args.verdict === 'incorrect' || args.verdict === 'forgot') {
    return 'fail'
  }
  if (args.memoryMistakes >= 3) {
    return 'fail'
  }
  if (
    args.isSelfCheck ||
    args.memoryMistakes >= 1 ||
    args.hintCount > 0 ||
    args.meaningRecallOutcome === 'forgot'
  ) {
    return 'mild'
  }
  return 'clean'
}

export function intervalForLevel(level: number): number {
  const clamped = Math.max(0, Math.min(6, Math.round(level)))
  return SRS_INTERVAL_DAYS[clamped]
}

export function isCardKnown(progress?: ItemProgressRecord): boolean {
  if (!progress) return false
  return progress.firstLearnedAt !== null || progress.declaredKnownAt !== null
}

/**
 * Pure SRS state reducer (PR4 §4.3–4.4). Zero side effects, deterministic with injected clock.
 */
export function applySrs(
  itemId: string,
  event: SrsEvent,
  existing: ItemProgressRecord | undefined,
  clock: SrsClock,
): SrsTransitionResult {
  const script =
    event.type === 'practice_or_skip' || event.type === 'unmark_known'
      ? (existing?.script ?? 'simplified')
      : event.script
  const prev = existing ?? createEmptyProgress(itemId, script)
  const studyDay = getStudyDay(clock.nowMs, clock.timeZone)

  if (event.type === 'practice_or_skip') {
    return {
      progress: prev,
      outcome: 'noop',
      needsRelearnNow: false,
      awardedLearnedNow: false,
    }
  }

  if (event.type === 'declare_known') {
    if (isCardKnown(prev)) {
      return {
        progress: prev,
        outcome: 'noop',
        needsRelearnNow: false,
        awardedLearnedNow: false,
      }
    }
    const nextDate = addCalendarDays(studyDay, 1)
    const nextProgress: ItemProgressRecord = {
      ...prev,
      declaredKnownAt: clock.nowMs,
      level: 1,
      phase: 'scheduled',
      nextReviewDate: nextDate,
      nextReviewAt: studyDayStartMs(nextDate, clock.timeZone),
      srsLastEvaluatedDay: studyDay,
      streakCorrect: 0,
      pendingRelearn: null,
      provenance: 'manual',
    }
    return {
      progress: nextProgress,
      outcome: 'declared',
      needsRelearnNow: false,
      awardedLearnedNow: false,
    }
  }

  if (event.type === 'unmark_known') {
    if (prev.firstLearnedAt !== null || prev.attemptCount > 0) {
      return {
        progress: prev,
        outcome: 'rejected_unmark_has_history',
        needsRelearnNow: false,
        awardedLearnedNow: false,
      }
    }
    return {
      progress: createEmptyProgress(itemId, prev.script),
      outcome: 'unmarked',
      needsRelearnNow: false,
      awardedLearnedNow: false,
    }
  }

  // Clock backwards protection: block promoting earlier than last evaluated day
  if (prev.srsLastEvaluatedDay && studyDay < prev.srsLastEvaluatedDay && event.type === 'review_memory') {
    return {
      progress: prev,
      outcome: 'rejected_clock_backwards',
      needsRelearnNow: false,
      awardedLearnedNow: false,
    }
  }

  if (event.type === 'learn_memory') {
    const outcome = classifyMemoryOutcome(event)
    const baseStats = {
      lastPracticedAt: clock.nowMs,
      attemptCount: prev.attemptCount + 1,
      correctCount: prev.correctCount + (event.verdict === 'correct' ? 1 : 0),
      incorrectCount: prev.incorrectCount + (event.verdict === 'incorrect' ? 1 : 0),
      forgotCount: prev.forgotCount + (event.verdict === 'forgot' ? 1 : 0),
    }

    if (outcome === 'fail') {
      const pending: PendingRelearn = {
        triggerAttemptId: event.attemptId,
        penaltyApplied: true,
        penaltyLevel: 0,
        day: studyDay,
      }
      return {
        progress: {
          ...prev,
          ...baseStats,
          level: 0,
          phase: 'needsRelearn',
          nextReviewDate: null,
          nextReviewAt: null,
          srsLastEvaluatedDay: studyDay,
          streakCorrect: 0,
          pendingRelearn: pending,
        },
        outcome: 'fail',
        needsRelearnNow: true,
        awardedLearnedNow: false,
      }
    }

    const awardedLearnedNow = prev.firstLearnedAt === null
    const nextDate = addCalendarDays(studyDay, 1)
    return {
      progress: {
        ...prev,
        ...baseStats,
        firstLearnedAt: prev.firstLearnedAt ?? clock.nowMs,
        level: Math.max(1, prev.level),
        phase: 'scheduled',
        nextReviewDate: nextDate,
        nextReviewAt: studyDayStartMs(nextDate, clock.timeZone),
        srsLastEvaluatedDay: studyDay,
        streakCorrect: outcome === 'clean' ? 1 : 0,
        pendingRelearn: null,
      },
      outcome,
      needsRelearnNow: false,
      awardedLearnedNow,
    }
  }

  if (event.type === 'review_memory') {
    // Same-day duplicate promotion guard
    if (prev.srsLastEvaluatedDay === studyDay && prev.phase === 'scheduled') {
      return {
        progress: prev,
        outcome: 'rejected_same_day',
        needsRelearnNow: false,
        awardedLearnedNow: false,
      }
    }

    const outcome = classifyMemoryOutcome(event)
    const baseStats = {
      lastPracticedAt: clock.nowMs,
      lastReviewedAt: clock.nowMs,
      attemptCount: prev.attemptCount + 1,
      correctCount: prev.correctCount + (event.verdict === 'correct' ? 1 : 0),
      incorrectCount: prev.incorrectCount + (event.verdict === 'incorrect' ? 1 : 0),
      forgotCount: prev.forgotCount + (event.verdict === 'forgot' ? 1 : 0),
    }

    if (outcome === 'fail') {
      // Single penalty max(0, level - 2), durable needsRelearn
      const penaltyLevel = Math.max(0, prev.level - 2)
      return {
        progress: {
          ...prev,
          ...baseStats,
          level: penaltyLevel,
          phase: 'needsRelearn',
          nextReviewDate: null,
          nextReviewAt: null,
          srsLastEvaluatedDay: studyDay,
          streakCorrect: 0,
          pendingRelearn: {
            triggerAttemptId: event.attemptId,
            penaltyApplied: true,
            penaltyLevel,
            day: studyDay,
          },
        },
        outcome: 'fail',
        needsRelearnNow: true,
        awardedLearnedNow: false,
      }
    }

    const nextLevel =
      outcome === 'clean' ? Math.min(6, prev.level + 1) : Math.max(1, prev.level)
    const days = intervalForLevel(nextLevel)
    const nextDate = addCalendarDays(studyDay, days)

    return {
      progress: {
        ...prev,
        ...baseStats,
        level: nextLevel,
        phase: 'scheduled',
        nextReviewDate: nextDate,
        nextReviewAt: studyDayStartMs(nextDate, clock.timeZone),
        srsLastEvaluatedDay: studyDay,
        streakCorrect: outcome === 'clean' ? prev.streakCorrect + 1 : 0,
        pendingRelearn: null,
      },
      outcome,
      needsRelearnNow: false,
      awardedLearnedNow: false,
    }
  }

  // event.type === 'relearn_memory'
  const outcome = classifyMemoryOutcome(event)
  const penaltyLevel = prev.pendingRelearn?.penaltyLevel ?? prev.level
  const baseStats = {
    lastPracticedAt: clock.nowMs,
    attemptCount: prev.attemptCount + 1,
    correctCount: prev.correctCount + (event.verdict === 'correct' ? 1 : 0),
    incorrectCount: prev.incorrectCount + (event.verdict === 'incorrect' ? 1 : 0),
    forgotCount: prev.forgotCount + (event.verdict === 'forgot' ? 1 : 0),
  }

  if (outcome === 'fail') {
    // NO double penalty! Keep penaltyLevel and pendingRelearn intact
    return {
      progress: {
        ...prev,
        ...baseStats,
        level: penaltyLevel,
        phase: 'needsRelearn',
        nextReviewDate: null,
        nextReviewAt: null,
        streakCorrect: 0,
        pendingRelearn: prev.pendingRelearn ?? {
          triggerAttemptId: event.triggerAttemptId,
          penaltyApplied: true,
          penaltyLevel,
          day: studyDay,
        },
      },
      outcome: 'fail',
      needsRelearnNow: false, // Stop infinite immediate loop in same session (PR4 §4.2)
      awardedLearnedNow: false,
    }
  }

  // Relearn passed: use max(1, penaltyLevel), NEVER promote +1 again!
  const finalLevel = Math.max(1, penaltyLevel)
  const nextDate = addCalendarDays(studyDay, intervalForLevel(finalLevel))
  const awardedLearnedNow = prev.firstLearnedAt === null && prev.declaredKnownAt === null

  return {
    progress: {
      ...prev,
      ...baseStats,
      firstLearnedAt:
        prev.firstLearnedAt ?? (prev.declaredKnownAt === null ? clock.nowMs : null),
      level: finalLevel,
      phase: 'scheduled',
      nextReviewDate: nextDate,
      nextReviewAt: studyDayStartMs(nextDate, clock.timeZone),
      srsLastEvaluatedDay: studyDay,
      streakCorrect: 0,
      pendingRelearn: null,
    },
    outcome,
    needsRelearnNow: false,
    awardedLearnedNow,
  }
}

export interface ReviewQueueSelection {
  runnableBatch: ItemProgressRecord[]
  totalRunnable: number
  blocked: ItemProgressRecord[]
  totalDue: number
}

/**
 * Selects due Review items deterministically (PR4 §4.5 / T37):
 * - Pending relearn first
 * - Lowest SRS level first
 * - Oldest nextReviewAt first
 * - Stable itemId tie-break
 */
export function selectReviewQueue(args: {
  allProgress: ReadonlyArray<ItemProgressRecord>
  nowMs: number
  limit?: number
  isItemRunnable: (itemId: string) => boolean
}): ReviewQueueSelection {
  const limit = args.limit ?? DEFAULT_REVIEW_BATCH_LIMIT
  const due = args.allProgress.filter(
    (p) =>
      p.phase === 'needsRelearn' ||
      (p.phase === 'scheduled' && p.nextReviewAt !== null && p.nextReviewAt <= args.nowMs),
  )

  due.sort((a, b) => {
    const aRelearn = a.phase === 'needsRelearn' ? 0 : 1
    const bRelearn = b.phase === 'needsRelearn' ? 0 : 1
    if (aRelearn !== bRelearn) return aRelearn - bRelearn
    if (a.level !== b.level) return a.level - b.level
    const aTime = a.nextReviewAt ?? 0
    const bTime = b.nextReviewAt ?? 0
    if (aTime !== bTime) return aTime - bTime
    return a.itemId.localeCompare(b.itemId)
  })

  const runnable: ItemProgressRecord[] = []
  const blocked: ItemProgressRecord[] = []
  for (const item of due) {
    if (args.isItemRunnable(item.itemId)) runnable.push(item)
    else blocked.push(item)
  }

  return {
    runnableBatch: runnable.slice(0, limit),
    totalRunnable: runnable.length,
    blocked,
    totalDue: runnable.length + blocked.length,
  }
}
