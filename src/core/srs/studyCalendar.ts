export const DEFAULT_STUDY_TIMEZONE = 'Asia/Ho_Chi_Minh'
export const STUDY_DAY_ROLLOVER_HOUR = 4

export interface LocalDateTimeParts {
  year: number
  month: number // 1..12
  day: number // 1..31
  hour: number // 0..23
  minute: number // 0..59
  second: number // 0..59
}

export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

export function resolveSafeTimeZone(tz?: string): string {
  if (tz && isValidTimeZone(tz)) return tz
  try {
    const sys = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (sys && isValidTimeZone(sys)) return sys
  } catch {
    // Fallback below
  }
  return DEFAULT_STUDY_TIMEZONE
}

export function getLocalParts(timestampMs: number, timeZone: string): LocalDateTimeParts {
  const safeTz = resolveSafeTimeZone(timeZone)
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = dtf.formatToParts(new Date(timestampMs))
  const map: Record<string, number> = {}
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = Number(p.value)
    }
  }
  // Intl sometimes emits hour 24 at midnight
  const hour = map.hour === 24 ? 0 : (map.hour ?? 0)
  return {
    year: map.year ?? 1970,
    month: map.month ?? 1,
    day: map.day ?? 1,
    hour,
    minute: map.minute ?? 0,
    second: map.second ?? 0,
  }
}

export function formatDateParts(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function parseDateString(dateStr: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  const check = new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    return null
  }
  return { year, month, day }
}

export function addCalendarDays(dateStr: string, days: number): string {
  const parsed = parseDateString(dateStr)
  if (!parsed) throw new Error(`Invalid date string: ${dateStr}`)
  const d = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + days, 12, 0, 0))
  return formatDateParts(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
}

export function diffCalendarDays(fromDate: string, toDate: string): number {
  const a = parseDateString(fromDate)
  const b = parseDateString(toDate)
  if (!a || !b) throw new Error(`Invalid date range: ${fromDate} -> ${toDate}`)
  const msA = Date.UTC(a.year, a.month - 1, a.day, 12, 0, 0)
  const msB = Date.UTC(b.year, b.month - 1, b.day, 12, 0, 0)
  return Math.round((msB - msA) / 86_400_000)
}

/**
 * Computes studyDay (YYYY-MM-DD) in an explicit IANA timezone, rolling over at 04:00 local time.
 */
export function getStudyDay(timestampMs: number, timeZone = DEFAULT_STUDY_TIMEZONE): string {
  const parts = getLocalParts(timestampMs, timeZone)
  const baseDate = formatDateParts(parts.year, parts.month, parts.day)
  if (parts.hour < STUDY_DAY_ROLLOVER_HOUR) {
    return addCalendarDays(baseDate, -1)
  }
  return baseDate
}

/**
 * Computes the UTC epoch ms for 04:00 local on `dateStr` in `timeZone`.
 * DST safe (PR4 §4.5):
 * - Spring-forward gap (04:00 does not exist): returns first valid instant after the gap.
 * - Fall-back overlap (04:00 occurs twice): returns the EARLIER instant.
 */
export function studyDayStartMs(dateStr: string, timeZone = DEFAULT_STUDY_TIMEZONE): number {
  const parsed = parseDateString(dateStr)
  if (!parsed) throw new Error(`Invalid studyDay: ${dateStr}`)
  const safeTz = resolveSafeTimeZone(timeZone)

  const targetAsUtc = Date.UTC(parsed.year, parsed.month - 1, parsed.day, STUDY_DAY_ROLLOVER_HOUR, 0, 0)
  // Step 1: check candidate UTC offsets from -14h to +14h around target
  const candidates: number[] = []
  const offsetsToTry = new Set<number>()
  for (let deltaH = -14; deltaH <= 14; deltaH += 1) {
    const probe = targetAsUtc + deltaH * 3_600_000
    const p = getLocalParts(probe, safeTz)
    const localAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
    const offsetMs = localAsUtc - probe
    offsetsToTry.add(offsetMs)
  }

  for (const offsetMs of offsetsToTry) {
    const candidate = targetAsUtc - offsetMs
    const check = getLocalParts(candidate, safeTz)
    if (
      check.year === parsed.year &&
      check.month === parsed.month &&
      check.day === parsed.day &&
      check.hour === STUDY_DAY_ROLLOVER_HOUR &&
      check.minute === 0
    ) {
      candidates.push(candidate)
    }
  }

  if (candidates.length > 0) {
    // Earlier instant on fall-back overlap
    return Math.min(...candidates)
  }

  // Spring-forward gap: binary/minute search for first instant >= 04:00 on that local date
  let lo = targetAsUtc - 15 * 3_600_000
  let hi = targetAsUtc + 15 * 3_600_000
  while (hi - lo > 60_000) {
    const mid = Math.floor((lo + hi) / 120_000) * 60_000
    const p = getLocalParts(mid, safeTz)
    const cmpDate = formatDateParts(p.year, p.month, p.day)
    if (cmpDate < dateStr || (cmpDate === dateStr && p.hour < STUDY_DAY_ROLLOVER_HOUR)) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return hi
}
