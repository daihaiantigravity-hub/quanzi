import { z } from 'zod'
import { resolveSafeTimeZone } from '../srs/studyCalendar'
import type { QuanziDatabase } from '../../database/db'

export const BACKUP_FORMAT = 'quanzi-backup'
export const BACKUP_SCHEMA_VERSION = 1
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function hasForbiddenKeysDeep(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return false
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeysDeep(item))
  }
  const obj = value as Record<string, unknown>
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) return true
    if (hasForbiddenKeysDeep(obj[key])) return true
  }
  return false
}

const stageMistakesSchema = z.object({
  trace: z.number().int().min(0),
  outline: z.number().int().min(0),
  memory: z.number().int().min(0),
})

const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  schemaVersion: z.literal(BACKUP_SCHEMA_VERSION),
  appVersion: z.string().min(1).max(40),
  exportedAt: z.number().finite().positive(),
  studyTimeZone: z.string().min(1).max(80),
  packRefs: z.array(z.object({ packId: z.string(), version: z.string() })).default([]),
  data: z.object({
    sessions: z.array(z.record(z.string(), z.unknown())).default([]),
    drafts: z.array(z.record(z.string(), z.unknown())).default([]),
    attempts: z
      .array(
        z.object({
          sessionId: z.string().min(1),
          attemptId: z.string().min(1),
          itemId: z.string().min(1),
          glyphs: z.array(z.string().min(1)).min(1),
          mode: z.enum(['tutorial', 'learn', 'practice', 'review', 'endless']),
          verdict: z.enum(['correct', 'incorrect', 'forgot']),
          roundsCompleted: z.number().int().min(0).max(10),
          stageMistakes: stageMistakesSchema,
          mistakeCount: z.number().int().min(0),
          hintCount: z.number().int().min(0),
          usedReveal: z.boolean(),
          inputEvidence: z.enum(['none', 'engine_complete', 'self_check_ink']),
          durationMs: z.number().finite().min(0),
          studyDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          timezoneOffsetMin: z.number().finite(),
          committedAt: z.number().finite().positive(),
        }).passthrough(),
      )
      .default([]),
    itemProgress: z
      .array(
        z.object({
          itemId: z.string().min(1),
          firstLearnedAt: z.number().finite().positive().nullable(),
          declaredKnownAt: z.number().finite().positive().nullable().optional(),
          lastPracticedAt: z.number().finite().min(0),
          attemptCount: z.number().int().min(0),
          correctCount: z.number().int().min(0),
          incorrectCount: z.number().int().min(0),
          forgotCount: z.number().int().min(0),
          script: z.enum(['simplified', 'traditional']),
          level: z.number().int().min(0).max(6),
          phase: z.enum(['new', 'learning', 'scheduled', 'needsRelearn']),
          nextReviewDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
          nextReviewAt: z.number().finite().positive().nullable(),
          srsLastEvaluatedDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
          streakCorrect: z.number().int().min(0),
          pendingRelearn: z.unknown().nullable(),
        }).passthrough(),
      )
      .default([]),
    goals: z.array(z.record(z.string(), z.unknown())).default([]),
    dayLedger: z.array(z.record(z.string(), z.unknown())).default([]),
    folders: z
      .array(
        z.object({
          folderId: z.string().min(1),
          name: z.string().min(1).max(80),
          parentId: z.string().nullable(),
          createdAt: z.number().finite().positive(),
          updatedAt: z.number().finite().positive(),
        }),
      )
      .default([]),
    customDecks: z
      .array(
        z.object({
          deckId: z.string().min(1),
          name: z.string().min(1).max(80),
          parentId: z.string().nullable(),
          coverChar: z.string().min(1).max(4),
          createdAt: z.number().finite().positive(),
          updatedAt: z.number().finite().positive(),
        }),
      )
      .default([]),
    memberships: z
      .array(
        z.object({
          deckId: z.string().min(1),
          cardId: z.string().min(1),
          order: z.number().int().min(0),
          addedAt: z.number().finite().positive(),
        }),
      )
      .default([]),
    customEntries: z.array(z.record(z.string(), z.unknown())).default([]),
    overrides: z.array(z.record(z.string(), z.unknown())).default([]),
    preferences: z.array(z.record(z.string(), z.unknown())).default([]),
    recognitionAttempts: z.array(z.record(z.string(), z.unknown())).default([]),
  }),
})

export type QuanziBackupPayload = z.infer<typeof backupSchema>

export interface BackupCounts {
  itemProgress: number
  attempts: number
  customDecks: number
  folders: number
  goals: number
  overrides: number
}

export async function exportBackupPayload(
  db: QuanziDatabase,
  studyTimeZone?: string,
): Promise<QuanziBackupPayload> {
  return db.transaction(
    'r',
    [
      db.sessions,
      db.drafts,
      db.attempts,
      db.itemProgress,
      db.goals,
      db.dayLedger,
      db.folders,
      db.customDecks,
      db.memberships,
      db.customEntries,
      db.overrides,
      db.preferences,
      db.recognitionAttempts,
      db.packRegistry,
    ],
    async () => {
      const [
        sessions,
        drafts,
        attempts,
        itemProgress,
        goals,
        dayLedger,
        folders,
        customDecks,
        memberships,
        customEntries,
        overrides,
        preferences,
        recognitionAttempts,
        packs,
      ] = await Promise.all([
        db.sessions.toArray(),
        db.drafts.toArray(),
        db.attempts.toArray(),
        db.itemProgress.toArray(),
        db.goals.toArray(),
        db.dayLedger.toArray(),
        db.folders.toArray(),
        db.customDecks.toArray(),
        db.memberships.toArray(),
        db.customEntries.toArray(),
        db.overrides.toArray(),
        db.preferences.toArray(),
        db.recognitionAttempts.toArray(),
        db.packRegistry.toArray(),
      ])

      return {
        format: BACKUP_FORMAT,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        appVersion: '0.2.0',
        exportedAt: Date.now(),
        studyTimeZone: resolveSafeTimeZone(studyTimeZone),
        packRefs: packs
          .filter((p) => p.active)
          .map((p) => ({ packId: p.packId, version: p.version })),
        data: {
          sessions: sessions as unknown as Array<Record<string, unknown>>,
          drafts: drafts as unknown as Array<Record<string, unknown>>,
          attempts: attempts as unknown as QuanziBackupPayload['data']['attempts'],
          itemProgress: itemProgress as unknown as QuanziBackupPayload['data']['itemProgress'],
          goals: goals as unknown as Array<Record<string, unknown>>,
          dayLedger: dayLedger as unknown as Array<Record<string, unknown>>,
          folders,
          customDecks,
          memberships,
          customEntries: customEntries as unknown as Array<Record<string, unknown>>,
          overrides: overrides as unknown as Array<Record<string, unknown>>,
          preferences: preferences as unknown as Array<Record<string, unknown>>,
          recognitionAttempts: recognitionAttempts as unknown as Array<Record<string, unknown>>,
        },
      }
    },
  )
}

export type BackupValidationResult =
  | { ok: true; payload: QuanziBackupPayload; counts: BackupCounts }
  | { ok: false; error: string }

export function validateBackupJson(rawText: string): BackupValidationResult {
  const byteSize = new TextEncoder().encode(rawText).byteLength
  if (byteSize > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Tệp sao lưu vượt giới hạn 20 MiB.' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return { ok: false, error: 'JSON không hợp lệ hoặc bị hỏng.' }
  }

  if (parsed && typeof parsed === 'object') {
    if (hasForbiddenKeysDeep(parsed)) {
      return { ok: false, error: 'Phát hiện khóa đối tượng không an toàn trong bản sao lưu.' }
    }
    const ver = (parsed as { schemaVersion?: unknown }).schemaVersion
    if (typeof ver === 'number' && ver > BACKUP_SCHEMA_VERSION) {
      return {
        ok: false,
        error: `Phiên bản sao lưu v${ver} mới hơn ứng dụng hiện tại (v${BACKUP_SCHEMA_VERSION}). Hãy cập nhật ứng dụng trước khi khôi phục.`,
      }
    }
  }

  const res = backupSchema.safeParse(parsed)
  if (!res.success) {
    return {
      ok: false,
      error: `Cấu trúc sao lưu không hợp lệ: ${res.error.issues[0]?.message ?? 'sai định dạng'}.`,
    }
  }

  const payload = res.data

  // Check duplicate composite attempt keys
  const attemptKeys = new Set<string>()
  for (const att of payload.data.attempts) {
    const k = `${att.sessionId}::${att.attemptId}`
    if (attemptKeys.has(k)) {
      return { ok: false, error: `Phát hiện mã lượt học trùng lặp: ${k}.` }
    }
    attemptKeys.add(k)
  }

  // Check folder cycle invariants
  const folderMap = new Map(payload.data.folders.map((f) => [f.folderId, f]))
  for (const folder of payload.data.folders) {
    const visited = new Set<string>([folder.folderId])
    let cursor = folder.parentId
    while (cursor) {
      if (visited.has(cursor)) {
        return { ok: false, error: `Phát hiện vòng lặp thư mục tại "${folder.name}".` }
      }
      visited.add(cursor)
      const parent = folderMap.get(cursor)
      if (!parent) {
        return { ok: false, error: `Thư mục cha không tồn tại cho "${folder.name}".` }
      }
      cursor = parent.parentId
    }
  }

  return {
    ok: true,
    payload,
    counts: {
      itemProgress: payload.data.itemProgress.length,
      attempts: payload.data.attempts.length,
      customDecks: payload.data.customDecks.length,
      folders: payload.data.folders.length,
      goals: payload.data.goals.length,
      overrides: payload.data.overrides.length,
    },
  }
}

/**
 * Atomic replace of ONLY user stores (never touches static packRegistry or browser caches).
 * On failure, Dexie aborts the entire transaction so prior user data stays untouched (T67/T68).
 */
export async function restoreBackupAtomic(
  db: QuanziDatabase,
  payload: QuanziBackupPayload,
): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.sessions,
      db.drafts,
      db.attempts,
      db.itemProgress,
      db.goals,
      db.dayLedger,
      db.folders,
      db.customDecks,
      db.memberships,
      db.customEntries,
      db.overrides,
      db.preferences,
      db.recognitionAttempts,
    ],
    async () => {
      await Promise.all([
        db.sessions.clear(),
        db.drafts.clear(),
        db.attempts.clear(),
        db.itemProgress.clear(),
        db.goals.clear(),
        db.dayLedger.clear(),
        db.folders.clear(),
        db.customDecks.clear(),
        db.memberships.clear(),
        db.customEntries.clear(),
        db.overrides.clear(),
        db.preferences.clear(),
        db.recognitionAttempts.clear(),
      ])

      if (payload.data.sessions.length) await db.sessions.bulkPut(payload.data.sessions as never[])
      if (payload.data.drafts.length) await db.drafts.bulkPut(payload.data.drafts as never[])
      if (payload.data.attempts.length) await db.attempts.bulkPut(payload.data.attempts as never[])
      if (payload.data.itemProgress.length)
        await db.itemProgress.bulkPut(payload.data.itemProgress as never[])
      if (payload.data.goals.length) await db.goals.bulkPut(payload.data.goals as never[])
      if (payload.data.dayLedger.length)
        await db.dayLedger.bulkPut(payload.data.dayLedger as never[])
      if (payload.data.folders.length) await db.folders.bulkPut(payload.data.folders)
      if (payload.data.customDecks.length) await db.customDecks.bulkPut(payload.data.customDecks)
      if (payload.data.memberships.length) await db.memberships.bulkPut(payload.data.memberships)
      if (payload.data.customEntries.length)
        await db.customEntries.bulkPut(payload.data.customEntries as never[])
      if (payload.data.overrides.length)
        await db.overrides.bulkPut(payload.data.overrides as never[])
      if (payload.data.preferences.length)
        await db.preferences.bulkPut(payload.data.preferences as never[])
      if (payload.data.recognitionAttempts.length)
        await db.recognitionAttempts.bulkPut(payload.data.recognitionAttempts as never[])
    },
  )
}
