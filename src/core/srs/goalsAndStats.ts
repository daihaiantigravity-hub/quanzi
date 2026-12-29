import { addCalendarDays, diffCalendarDays } from './studyCalendar'
import type {
  CommittedAttemptRecord,
  DayLedgerRecord,
  GoalRecord,
} from '../../types/domain.types'

export interface EffectiveGoalProgress {
  dailyQuota: number
  expectedCumulative: number | null
  actualSinceEffective: number
  targetAdditional: number | null
  isCompleted: boolean
}

export function computeEffectiveGoalProgress(args: {
  goal: GoalRecord | undefined
  studyDay: string
  learnedNewSinceEffective: number
}): EffectiveGoalProgress {
  const { goal, studyDay, learnedNewSinceEffective } = args
  if (!goal) {
    return {
      dailyQuota: 0,
      expectedCumulative: null,
      actualSinceEffective: learnedNewSinceEffective,
      targetAdditional: null,
      isCompleted: false,
    }
  }

  if (goal.mode === 'byDay') {
    const quota = Math.max(1, Math.min(200, Math.round(goal.targetPerDay ?? 5)))
    return {
      dailyQuota: quota,
      expectedCumulative: null,
      actualSinceEffective: learnedNewSinceEffective,
      targetAdditional: null,
      isCompleted: false,
    }
  }

  const target = Math.max(1, Math.round(goal.targetAdditional ?? 10))
  const deadline = goal.deadlineDate ?? studyDay
  const totalDays = Math.max(1, diffCalendarDays(goal.effectiveDay, deadline) + 1)
  const baseQuota = Math.ceil(target / totalDays)
  const elapsedDays = Math.max(1, Math.min(totalDays, diffCalendarDays(goal.effectiveDay, studyDay) + 1))
  const remaining = Math.max(0, target - learnedNewSinceEffective)
  const isCompleted = remaining === 0
  const isLastDay = studyDay >= deadline
  const dailyQuota = isCompleted ? 0 : isLastDay ? Math.min(baseQuota, remaining) : baseQuota
  const expectedCumulative = Math.min(target, baseQuota * elapsedDays)

  return {
    dailyQuota,
    expectedCumulative,
    actualSinceEffective: learnedNewSinceEffective,
    targetAdditional: target,
    isCompleted,
  }
}

/**
 * Computes consecutive daily goal streak (PR4 §4.6 / T46):
 * - Returns null (render as "—") if no goal has ever been active.
 * - Counts days where quota > 0 and learnedNewCount >= quota.
 * - If today is not yet met, preserves streak ending yesterday.
 */
export function computeGoalStreak(args: {
  ledgers: ReadonlyArray<DayLedgerRecord>
  todayStudyDay: string
  hasActiveGoal: boolean
}): number | null {
  if (!args.hasActiveGoal) return null
  const byDay = new Map(args.ledgers.map((l) => [l.studyDay, l]))
  let streak = 0

  const todayRec = byDay.get(args.todayStudyDay)
  let cursor =
    todayRec && todayRec.quota > 0 && todayRec.learnedNewCount >= todayRec.quota
      ? args.todayStudyDay
      : addCalendarDays(args.todayStudyDay, -1)

  for (let guard = 0; guard < 3650; guard += 1) {
    const rec = byDay.get(cursor)
    if (!rec || rec.quota <= 0 || rec.learnedNewCount < rec.quota) {
      break
    }
    streak += 1
    cursor = addCalendarDays(cursor, -1)
  }

  return streak
}

export interface MostMissedEntry {
  itemId: string
  errorAttempts: number
  measuredAttempts: number
  totalMemoryErrors: number
  ratio: number
}

/**
 * Computes Most Missed cards strictly per PR4 §4.6 / T47:
 * - Only measured guided Memory attempts within last 30 study days
 * - Minimum 3 measured attempts per card
 * - Excludes selfCheck, demo, practice-without-measurement
 */
export function computeMostMissed(args: {
  attempts: ReadonlyArray<CommittedAttemptRecord>
  todayStudyDay: string
  limit?: number
}): MostMissedEntry[] {
  const cutoffDay = addCalendarDays(args.todayStudyDay, -29)
  const buckets = new Map<
    string,
    { errorAttempts: number; measuredAttempts: number; totalMemoryErrors: number }
  >()

  for (const att of args.attempts) {
    if (att.studyDay < cutoffDay || att.studyDay > args.todayStudyDay) continue
    if (att.inputEvidence !== 'engine_complete') continue
    if (att.mode === 'practice') continue

    const cur = buckets.get(att.itemId) ?? {
      errorAttempts: 0,
      measuredAttempts: 0,
      totalMemoryErrors: 0,
    }
    cur.measuredAttempts += 1
    const memErrors = att.stageMistakes.memory
    if (memErrors >= 1) {
      cur.errorAttempts += 1
      cur.totalMemoryErrors += memErrors
    }
    buckets.set(att.itemId, cur)
  }

  const results: MostMissedEntry[] = []
  for (const [itemId, b] of buckets.entries()) {
    if (b.measuredAttempts < 3 || b.errorAttempts === 0) continue
    results.push({
      itemId,
      errorAttempts: b.errorAttempts,
      measuredAttempts: b.measuredAttempts,
      totalMemoryErrors: b.totalMemoryErrors,
      ratio: b.errorAttempts / b.measuredAttempts,
    })
  }

  results.sort((a, b) => {
    if (b.ratio !== a.ratio) return b.ratio - a.ratio
    if (b.totalMemoryErrors !== a.totalMemoryErrors) return b.totalMemoryErrors - a.totalMemoryErrors
    return a.itemId.localeCompare(b.itemId)
  })

  return results.slice(0, args.limit ?? 10)
}
