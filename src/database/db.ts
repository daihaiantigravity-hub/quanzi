import Dexie, { type EntityTable, type Table } from 'dexie'
import { addCalendarDays, DEFAULT_STUDY_TIMEZONE, getStudyDay, studyDayStartMs } from '../core/srs/studyCalendar'
import type {
  CommittedAttemptRecord,
  CustomDeckRecord,
  CustomEntryRecord,
  DayLedgerRecord,
  DeckMembershipRecord,
  DraftRecord,
  EntryOverrideRecord,
  FolderRecord,
  GoalRecord,
  ItemProgressRecord,
  PackRegistryRecord,
  PreferenceRecord,
  RecognitionAttemptRecord,
  SessionRecord,
} from '../types/domain.types'
import { LEGACY_DEFAULT_VISIBLE_BUILTIN_SET_IDS } from '../core/preferences/defaultVisibleSetIds'

export const STROKE_DATA_VERSION = 1

export class QuanziDatabase extends Dexie {
  sessions!: EntityTable<SessionRecord, 'sessionId'>
  drafts!: EntityTable<DraftRecord, 'sessionId'>
  attempts!: Table<CommittedAttemptRecord, [string, string]>
  itemProgress!: EntityTable<ItemProgressRecord, 'itemId'>

  // PR4 stores
  goals!: EntityTable<GoalRecord, 'goalId'>
  dayLedger!: EntityTable<DayLedgerRecord, 'studyDay'>

  // PR5 stores
  folders!: EntityTable<FolderRecord, 'folderId'>
  customDecks!: EntityTable<CustomDeckRecord, 'deckId'>
  memberships!: Table<DeckMembershipRecord, [string, string]>
  customEntries!: EntityTable<CustomEntryRecord, 'entryId'>
  overrides!: Table<EntryOverrideRecord, [string, string]>
  preferences!: EntityTable<PreferenceRecord, 'key'>
  packRegistry!: Table<PackRegistryRecord, [string, string]>

  // PR6 store (kept strictly separate from writing SRS / Most Missed!)
  recognitionAttempts!: EntityTable<RecognitionAttemptRecord, 'id'>

  constructor(name = 'quanzi-db') {
    super(name)

    // v1 schema preserved untouched for clean non-destructive upgrades
    this.version(1).stores({
      sessions: 'sessionId, status, updatedAt',
      drafts: 'sessionId, updatedAt',
      attempts: '[sessionId+attemptId], sessionId, itemId, studyDay, committedAt',
      itemProgress: 'itemId, firstLearnedAt, lastPracticedAt',
    })

    // v2 additive migration (PR4-P4-05 / T48): preserves all real PR2 history & schedules legacy learned cards once
    this.version(2)
      .stores({
        sessions: 'sessionId, status, updatedAt',
        drafts: 'sessionId, updatedAt',
        attempts: '[sessionId+attemptId], sessionId, itemId, studyDay, committedAt',
        itemProgress: 'itemId, firstLearnedAt, lastPracticedAt, phase, nextReviewAt, level',
        goals: 'goalId, effectiveDay, createdAt',
        dayLedger: 'studyDay',
        folders: 'folderId, parentId',
        customDecks: 'deckId, parentId, updatedAt',
        memberships: '[deckId+cardId], deckId, cardId, order',
        customEntries: 'entryId',
        overrides: '[entryId+locale], entryId',
        preferences: 'key',
        packRegistry: '[packId+version], packId, active',
        recognitionAttempts: 'id, cardId, committedAt',
      })
      .upgrade(async (tx) => {
        const progressTable = tx.table('itemProgress')
        const today = getStudyDay(Date.now(), DEFAULT_STUDY_TIMEZONE)
        const tomorrow = addCalendarDays(today, 1)
        const tomorrowAt = studyDayStartMs(tomorrow, DEFAULT_STUDY_TIMEZONE)

        await progressTable.toCollection().modify((rec: Partial<ItemProgressRecord>) => {
          if (rec.phase !== undefined && rec.level !== undefined) {
            return // Idempotent guard for migration retry
          }
          const hasRealLearned = typeof rec.firstLearnedAt === 'number' && rec.firstLearnedAt > 0
          if (hasRealLearned) {
            rec.level = 1
            rec.phase = 'scheduled'
            rec.nextReviewDate = tomorrow
            rec.nextReviewAt = tomorrowAt
            rec.srsLastEvaluatedDay = today
            rec.streakCorrect = 0
            rec.pendingRelearn = null
            rec.declaredKnownAt = rec.declaredKnownAt ?? null
            rec.lastReviewedAt = rec.lastReviewedAt ?? null
            rec.provenance = 'migrated'
          } else {
            rec.level = 0
            rec.phase = 'new'
            rec.nextReviewDate = null
            rec.nextReviewAt = null
            rec.srsLastEvaluatedDay = null
            rec.streakCorrect = 0
            rec.pendingRelearn = null
            rec.declaredKnownAt = rec.declaredKnownAt ?? null
            rec.lastReviewedAt = rec.lastReviewedAt ?? null
            rec.provenance = 'live'
          }
        })
      })

    // v3 keeps the old library selection for existing users while fresh
    // installs inherit the expanded defaults from preferencesStore.
    this.version(3)
      .stores({
        sessions: 'sessionId, status, updatedAt',
        drafts: 'sessionId, updatedAt',
        attempts: '[sessionId+attemptId], sessionId, itemId, studyDay, committedAt',
        itemProgress: 'itemId, firstLearnedAt, lastPracticedAt, phase, nextReviewAt, level',
        goals: 'goalId, effectiveDay, createdAt',
        dayLedger: 'studyDay',
        folders: 'folderId, parentId',
        customDecks: 'deckId, parentId, updatedAt',
        memberships: '[deckId+cardId], deckId, cardId, order',
        customEntries: 'entryId',
        overrides: '[entryId+locale], entryId',
        preferences: 'key',
        packRegistry: '[packId+version], packId, active',
        recognitionAttempts: 'id, cardId, committedAt',
      })
      .upgrade(async (tx) => {
        const preferences = tx.table('preferences')
        const existing = await preferences.get('visibleBuiltinSetIds') as
          | { value?: unknown }
          | undefined
        if (Array.isArray(existing?.value)) return
        await preferences.put({
          key: 'visibleBuiltinSetIds',
          value: LEGACY_DEFAULT_VISIBLE_BUILTIN_SET_IDS,
          updatedAt: Date.now(),
        })
      })
  }
}

export const quanziDb = new QuanziDatabase()
