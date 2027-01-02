import { applySrs, isCardKnown } from '../../core/srs/srsEngine'
import {
  DEFAULT_STUDY_TIMEZONE,
  addCalendarDays,
  getStudyDay,
  resolveSafeTimeZone,
} from '../../core/srs/studyCalendar'
import { computeEffectiveGoalProgress } from '../../core/srs/goalsAndStats'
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
  GradeVerdict,
  InputEvidence,
  ItemProgressRecord,
  MeaningRecallOutcome,
  PackRegistryRecord,
  PreferenceRecord,
  RecognitionAttemptRecord,
  ScriptSystem,
  SessionMode,
  SessionRecord,
  StageMistakes,
  WritingStage,
} from '../../types/domain.types'
import { STROKE_DATA_VERSION, quanziDb, type QuanziDatabase } from '../db'

export interface CreateSessionInput {
  sessionId: string
  mode: Exclude<SessionMode, 'demo'>
  setId: string
  queue: string[]
  script: ScriptSystem
  groupId?: string
  groupCount?: number
  hasNextGroup?: boolean
  repeatCurrentItem?: boolean
}

export interface SaveCheckpointInput {
  sessionId: string
  expectedRevision: number
  attemptId: string
  itemId: string
  stage: WritingStage
  glyphIndex: number
  completedStrokes: number
  stageMistakes: StageMistakes
  stageMistakesThisPass?: number
  hintCount: number
  usedReveal: boolean
  elapsedMs: number
  isRelearn?: boolean
  triggerAttemptId?: string | null
}

export type SaveCheckpointResult =
  | { status: 'saved'; revision: number; draft: DraftRecord }
  | { status: 'stale_revision'; currentRevision: number }
  | { status: 'session_missing' }
  | { status: 'session_finished' }

export interface CommitAttemptInput {
  sessionId: string
  attemptId: string
  expectedRevision: number
  itemId: string
  glyphs: string[]
  mode: Exclude<SessionMode, 'demo'>
  verdict: GradeVerdict
  roundsCompleted: number
  stageMistakes: StageMistakes
  memoryMistakesForSrs?: number
  hintCount: number
  usedReveal: boolean
  inputEvidence: InputEvidence
  durationMs: number
  nextCursor: {
    attemptId: string
    itemId: string
    stage: WritingStage
    isRelearn?: boolean
    triggerAttemptId?: string | null
  } | null
  finishSession: boolean
  nowMs?: number
  timeZone?: string
  isSelfCheck?: boolean
  meaningRecallOutcome?: MeaningRecallOutcome
  isRelearn?: boolean
  triggerAttemptId?: string | null
}

export type CommitAttemptResult =
  | {
      status: 'committed'
      record: CommittedAttemptRecord
      nextRevision: number
      needsRelearnNow: boolean
      updatedProgress: ItemProgressRecord
    }
  | { status: 'duplicate'; record: CommittedAttemptRecord }
  | { status: 'conflict'; existing: CommittedAttemptRecord }
  | { status: 'stale_revision'; currentRevision: number }
  | { status: 'session_missing' }

export class MissingEvidenceError extends Error {
  constructor(message = 'Missing valid writing evidence to commit a graded verdict.') {
    super(message)
    this.name = 'MissingEvidenceError'
  }
}

export class StudyRepository {
  public readonly db: QuanziDatabase

  constructor(db: QuanziDatabase = quanziDb) {
    this.db = db
  }

  async createSession(input: CreateSessionInput): Promise<SessionRecord> {
    const now = Date.now()
    const record: SessionRecord = {
      sessionId: input.sessionId,
      mode: input.mode,
      setId: input.setId,
      queue: [...input.queue],
      cursorIndex: 0,
      script: input.script,
      status: 'active',
      activeDurationMs: 0,
      revision: 0,
      createdAt: now,
      updatedAt: now,
      groupId: input.groupId,
      groupCount: input.groupCount,
      hasNextGroup: input.hasNextGroup,
      repeatCurrentItem: input.repeatCurrentItem,
    }
    await this.db.sessions.put(record)
    return record
  }

  async getSession(sessionId: string): Promise<SessionRecord | undefined> {
    return this.db.sessions.get(sessionId)
  }

  async getLatestActiveSession(): Promise<SessionRecord | undefined> {
    const active = await this.db.sessions.where('status').equals('active').toArray()
    if (active.length === 0) return undefined
    active.sort((a, b) => b.updatedAt - a.updatedAt)
    return active[0]
  }

  async listRecentSessions(limit = 12): Promise<SessionRecord[]> {
    return this.db.sessions.orderBy('updatedAt').reverse().limit(limit).toArray()
  }

  async getDraft(sessionId: string): Promise<DraftRecord | undefined> {
    return this.db.drafts.get(sessionId)
  }

  async saveDraftCheckpoint(input: SaveCheckpointInput): Promise<SaveCheckpointResult> {
    return this.db.transaction('rw', [this.db.sessions, this.db.drafts], async () => {
      const session = await this.db.sessions.get(input.sessionId)
      if (!session) return { status: 'session_missing' }
      if (session.status === 'finished') return { status: 'session_finished' }
      if (session.revision !== input.expectedRevision) {
        return { status: 'stale_revision', currentRevision: session.revision }
      }

      const now = Date.now()
      const nextRevision = session.revision + 1
      const draft: DraftRecord = {
        sessionId: input.sessionId,
        attemptId: input.attemptId,
        itemId: input.itemId,
        stage: input.stage,
        glyphIndex: input.glyphIndex,
        completedStrokes: input.completedStrokes,
        stageMistakes: { ...input.stageMistakes },
        stageMistakesThisPass: input.stageMistakesThisPass ?? 0,
        hintCount: input.hintCount,
        usedReveal: input.usedReveal,
        elapsedMs: input.elapsedMs,
        strokeDataVersion: STROKE_DATA_VERSION,
        revision: nextRevision,
        updatedAt: now,
        isRelearn: input.isRelearn,
        triggerAttemptId: input.triggerAttemptId,
      }

      await this.db.drafts.put(draft)
      await this.db.sessions.update(input.sessionId, {
        revision: nextRevision,
        updatedAt: now,
      })

      return { status: 'saved', revision: nextRevision, draft }
    })
  }

  async commitAttempt(input: CommitAttemptInput): Promise<CommitAttemptResult> {
    if (input.verdict !== 'forgot' && input.inputEvidence === 'none') {
      throw new MissingEvidenceError(
        `Cannot commit verdict "${input.verdict}" without valid writing evidence.`,
      )
    }

    const tz = resolveSafeTimeZone(input.timeZone ?? DEFAULT_STUDY_TIMEZONE)

    return this.db.transaction(
      'rw',
      [
        this.db.sessions,
        this.db.drafts,
        this.db.attempts,
        this.db.itemProgress,
        this.db.goals,
        this.db.dayLedger,
      ],
      async () => {
        const existing = await this.db.attempts.get([input.sessionId, input.attemptId])
        if (existing) {
          if (existing.verdict === input.verdict && existing.itemId === input.itemId) {
            return { status: 'duplicate', record: existing }
          }
          return { status: 'conflict', existing }
        }

        const session = await this.db.sessions.get(input.sessionId)
        if (!session) return { status: 'session_missing' }
        if (session.revision !== input.expectedRevision) {
          return { status: 'stale_revision', currentRevision: session.revision }
        }

        const now = input.nowMs ?? Date.now()
        const studyDay = getStudyDay(now, tz)
        const prevProgress = await this.db.itemProgress.get(input.itemId)
        const mistakeCount =
          input.stageMistakes.trace + input.stageMistakes.outline + input.stageMistakes.memory
        const memoryMistakesForSrs =
          input.memoryMistakesForSrs ?? input.stageMistakes.memory

        // Route into pure PR4 SRS reducer (Practice / Endless never change SRS!)
        let srsEvent: Parameters<typeof applySrs>[1]
        if (input.mode === 'practice' || input.mode === 'endless') {
          srsEvent = { type: 'practice_or_skip' }
        } else if (input.isRelearn || prevProgress?.phase === 'needsRelearn') {
          srsEvent = {
            type: 'relearn_memory',
            triggerAttemptId:
              input.triggerAttemptId ?? prevProgress?.pendingRelearn?.triggerAttemptId ?? input.attemptId,
            attemptId: input.attemptId,
            script: session.script,
            memoryMistakes: memoryMistakesForSrs,
            hintCount: input.hintCount,
            usedReveal: input.usedReveal,
            verdict: input.verdict,
            isSelfCheck: Boolean(input.isSelfCheck),
          }
        } else if (input.mode === 'review') {
          srsEvent = {
            type: 'review_memory',
            attemptId: input.attemptId,
            script: session.script,
            memoryMistakes: memoryMistakesForSrs,
            hintCount: input.hintCount,
            usedReveal: input.usedReveal,
            verdict: input.verdict,
            isSelfCheck: Boolean(input.isSelfCheck),
            meaningRecallOutcome: input.meaningRecallOutcome,
          }
        } else {
          srsEvent = {
            type: 'learn_memory',
            attemptId: input.attemptId,
            script: session.script,
            memoryMistakes: memoryMistakesForSrs,
            hintCount: input.hintCount,
            usedReveal: input.usedReveal,
            verdict: input.verdict,
            isSelfCheck: Boolean(input.isSelfCheck),
            meaningRecallOutcome: input.meaningRecallOutcome,
          }
        }

        const srsResult = applySrs(input.itemId, srsEvent, prevProgress, {
          nowMs: now,
          timeZone: tz,
        })

        // For practice/endless, still record stats without modifying SRS schedule
        const updatedProgress: ItemProgressRecord =
          input.mode === 'practice' || input.mode === 'endless'
            ? {
                ...srsResult.progress,
                lastPracticedAt: now,
                attemptCount: srsResult.progress.attemptCount + 1,
                correctCount:
                  srsResult.progress.correctCount + (input.verdict === 'correct' ? 1 : 0),
                incorrectCount:
                  srsResult.progress.incorrectCount + (input.verdict === 'incorrect' ? 1 : 0),
                forgotCount:
                  srsResult.progress.forgotCount + (input.verdict === 'forgot' ? 1 : 0),
              }
            : srsResult.progress

        const record: CommittedAttemptRecord = {
          sessionId: input.sessionId,
          attemptId: input.attemptId,
          itemId: input.itemId,
          glyphs: [...input.glyphs],
          mode: input.mode,
          verdict: input.verdict,
          roundsCompleted: input.roundsCompleted,
          stageMistakes: { ...input.stageMistakes },
          mistakeCount,
          hintCount: input.hintCount,
          usedReveal: input.usedReveal,
          inputEvidence: input.inputEvidence,
          durationMs: Math.max(0, input.durationMs),
          studyDay,
          timezoneOffsetMin: new Date(now).getTimezoneOffset(),
          committedAt: now,
          meaningRecallOutcome: input.meaningRecallOutcome,
          srsLevelBefore: prevProgress?.level ?? 0,
          srsLevelAfter: updatedProgress.level,
          isRelearn: input.isRelearn,
        }

        await this.db.attempts.put(record)
        await this.db.itemProgress.put(updatedProgress)

        // Update DayLedger for goal streak tracking
        const activeGoals = await this.db.goals
          .where('effectiveDay')
          .belowOrEqual(studyDay)
          .toArray()
        activeGoals.sort((a, b) => b.effectiveDay.localeCompare(a.effectiveDay))
        const activeGoal = activeGoals[0]
        const prevLedger = await this.db.dayLedger.get(studyDay)
        const quota =
          prevLedger?.quota ??
          (activeGoal
            ? computeEffectiveGoalProgress({
                goal: activeGoal,
                studyDay,
                learnedNewSinceEffective: 0,
              }).dailyQuota
            : 0)

        await this.db.dayLedger.put({
          studyDay,
          quota,
          learnedNewCount:
            (prevLedger?.learnedNewCount ?? 0) + (srsResult.awardedLearnedNow ? 1 : 0),
          reviewedCount:
            (prevLedger?.reviewedCount ?? 0) +
            (input.mode === 'review' && !input.isRelearn ? 1 : 0),
          activeMs: (prevLedger?.activeMs ?? 0) + Math.max(0, input.durationMs),
        })

        const nextRevision = session.revision + 1
        // If relearn is triggered NOW inside session, keep cursor on same item & write trace draft
          const stayForRelearn =
            srsResult.needsRelearnNow && !input.isRelearn && input.mode !== 'learn'
        const nextCursorIndex = stayForRelearn
          ? session.cursorIndex
          : session.repeatCurrentItem
            ? session.cursorIndex
          : input.finishSession
            ? session.queue.length
            : Math.min(session.queue.length, session.cursorIndex + 1)

        await this.db.sessions.update(input.sessionId, {
          cursorIndex: nextCursorIndex,
          status: !stayForRelearn && input.finishSession ? 'finished' : 'active',
          activeDurationMs: session.activeDurationMs + Math.max(0, input.durationMs),
          revision: nextRevision,
          updatedAt: now,
        })

        if (stayForRelearn) {
          await this.db.drafts.put({
            sessionId: input.sessionId,
            attemptId: `relearn-${input.attemptId}`,
            itemId: input.itemId,
            stage: 'trace',
            glyphIndex: 0,
            completedStrokes: 0,
            stageMistakes: { trace: 0, outline: 0, memory: 0 },
            hintCount: 0,
            usedReveal: false,
            elapsedMs: 0,
            strokeDataVersion: STROKE_DATA_VERSION,
            revision: nextRevision,
            updatedAt: now,
            isRelearn: true,
            triggerAttemptId: input.attemptId,
          })
        } else if (input.finishSession || !input.nextCursor) {
          await this.db.drafts.delete(input.sessionId)
        } else {
          await this.db.drafts.put({
            sessionId: input.sessionId,
            attemptId: input.nextCursor.attemptId,
            itemId: input.nextCursor.itemId,
            stage: input.nextCursor.stage,
            glyphIndex: 0,
            completedStrokes: 0,
            stageMistakes: { trace: 0, outline: 0, memory: 0 },
            hintCount: 0,
            usedReveal: false,
            elapsedMs: 0,
            strokeDataVersion: STROKE_DATA_VERSION,
            revision: nextRevision,
            updatedAt: now,
            isRelearn: input.nextCursor.isRelearn,
            triggerAttemptId: input.nextCursor.triggerAttemptId,
          })
        }

        return {
          status: 'committed',
          record,
          nextRevision,
          needsRelearnNow: stayForRelearn,
          updatedProgress,
        }
      },
    )
  }

  async declareKnownBatch(args: {
    itemIds: string[]
    script: ScriptSystem
    nowMs?: number
    timeZone?: string
  }): Promise<{ declared: number; skippedAlreadyKnown: number }> {
    const now = args.nowMs ?? Date.now()
    const tz = resolveSafeTimeZone(args.timeZone ?? DEFAULT_STUDY_TIMEZONE)
    let declared = 0
    let skippedAlreadyKnown = 0

    await this.db.transaction('rw', [this.db.itemProgress], async () => {
      for (const itemId of new Set(args.itemIds)) {
        const existing = await this.db.itemProgress.get(itemId)
        if (isCardKnown(existing)) {
          skippedAlreadyKnown += 1
          continue
        }
        const res = applySrs(itemId, { type: 'declare_known', script: args.script }, existing, {
          nowMs: now,
          timeZone: tz,
        })
        if (res.outcome === 'declared') {
          await this.db.itemProgress.put(res.progress)
          declared += 1
        }
      }
    })
    return { declared, skippedAlreadyKnown }
  }

  async unmarkKnown(itemId: string): Promise<'unmarked' | 'rejected_has_history' | 'missing'> {
    return this.db.transaction('rw', [this.db.itemProgress], async () => {
      const existing = await this.db.itemProgress.get(itemId)
      if (!existing) return 'missing'
      const res = applySrs(
        itemId,
        { type: 'unmark_known' },
        existing,
        { nowMs: Date.now(), timeZone: DEFAULT_STUDY_TIMEZONE },
      )
      if (res.outcome === 'rejected_unmark_has_history') return 'rejected_has_history'
      await this.db.itemProgress.delete(itemId)
      return 'unmarked'
    })
  }

  async finishSession(sessionId: string): Promise<void> {
    await this.db.transaction('rw', [this.db.sessions, this.db.drafts], async () => {
      const session = await this.db.sessions.get(sessionId)
      if (!session) return
      await this.db.sessions.update(sessionId, {
        status: 'finished',
        revision: session.revision + 1,
        updatedAt: Date.now(),
      })
      await this.db.drafts.delete(sessionId)
    })
  }

  async listAttempts(): Promise<CommittedAttemptRecord[]> {
    return this.db.attempts.orderBy('committedAt').reverse().toArray()
  }

  async listSessionAttempts(sessionId: string): Promise<CommittedAttemptRecord[]> {
    return this.db.attempts.where('sessionId').equals(sessionId).sortBy('committedAt')
  }

  async listAllProgress(): Promise<ItemProgressRecord[]> {
    return this.db.itemProgress.toArray()
  }

  async getItemProgress(itemId: string): Promise<ItemProgressRecord | undefined> {
    return this.db.itemProgress.get(itemId)
  }

  // ---- Goals & DayLedger (PR4) ----
  async saveGoal(goal: GoalRecord): Promise<void> {
    await this.db.goals.put(goal)
  }

  async ensureFirstRunGoal(nowMs = Date.now()): Promise<GoalRecord | undefined> {
    return this.db.transaction('rw', this.db.goals, this.db.itemProgress, async () => {
      const existing = await this.db.goals.orderBy('effectiveDay').last()
      if (existing) return existing
      const progress = await this.db.itemProgress.toArray()
      const baselineLearned = progress.filter(
        (item) => item.firstLearnedAt != null || item.declaredKnownAt != null,
      ).length
      const effectiveDay = getStudyDay(nowMs, DEFAULT_STUDY_TIMEZONE)
      const goal: GoalRecord = {
        goalId: `first-run-${effectiveDay}`,
        mode: 'byDate',
        targetAdditional: 100,
        baselineLearned,
        effectiveDay,
        deadlineDate: addCalendarDays(effectiveDay, 30),
        timeZone: DEFAULT_STUDY_TIMEZONE,
        createdAt: nowMs,
      }
      await this.db.goals.add(goal)
      return goal
    })
  }

  async listGoals(): Promise<GoalRecord[]> {
    return this.db.goals.orderBy('effectiveDay').reverse().toArray()
  }

  async listDayLedgers(): Promise<DayLedgerRecord[]> {
    return this.db.dayLedger.orderBy('studyDay').toArray()
  }

  // ---- Custom Folders, Decks, Memberships, Overrides (PR5) ----
  async listFolders(): Promise<FolderRecord[]> {
    return this.db.folders.toArray()
  }

  async saveFolder(folder: FolderRecord): Promise<void> {
    const all = await this.db.folders.toArray()
    // Cycle & max depth (5) check
    if (folder.parentId) {
      if (folder.parentId === folder.folderId) {
        throw new Error('Không thể chuyển thư mục vào chính nó.')
      }
      const byId = new Map(all.map((f) => [f.folderId, f]))
      let depth = 1
      let cursor: string | null = folder.parentId
      while (cursor) {
        if (cursor === folder.folderId) {
          throw new Error('Phát hiện vòng lặp thư mục.')
        }
        depth += 1
        if (depth > 5) {
          throw new Error('Độ sâu thư mục tối đa là 5 cấp.')
        }
        cursor = byId.get(cursor)?.parentId ?? null
      }
    }
    const siblingDup = all.find(
      (f) =>
        f.folderId !== folder.folderId &&
        f.parentId === folder.parentId &&
        f.name.normalize('NFC').toLowerCase() === folder.name.normalize('NFC').toLowerCase(),
    )
    if (siblingDup) {
      throw new Error('Tên thư mục đã tồn tại trong cùng cấp.')
    }
    await this.db.folders.put(folder)
  }

  async deleteFolderSafe(folderId: string): Promise<void> {
    await this.db.transaction(
      'rw',
      [this.db.folders, this.db.customDecks],
      async () => {
        const folder = await this.db.folders.get(folderId)
        if (!folder) return
        const parentId = folder.parentId
        // Non-cascading: move child folders & decks up to parent
        await this.db.folders.where('parentId').equals(folderId).modify({ parentId })
        await this.db.customDecks.where('parentId').equals(folderId).modify({ parentId })
        await this.db.folders.delete(folderId)
      },
    )
  }

  async listCustomDecks(): Promise<CustomDeckRecord[]> {
    return this.db.customDecks.orderBy('updatedAt').reverse().toArray()
  }

  async saveCustomDeckWithMembers(args: {
    deck: CustomDeckRecord
    cardIds: string[]
    customEntries?: CustomEntryRecord[]
  }): Promise<void> {
    await this.db.transaction(
      'rw',
      [this.db.customDecks, this.db.memberships, this.db.customEntries],
      async () => {
        const existingDecks = await this.db.customDecks.toArray()
        const dup = existingDecks.find(
          (d) =>
            d.deckId !== args.deck.deckId &&
            d.parentId === args.deck.parentId &&
            d.name.normalize('NFC').toLowerCase() === args.deck.name.normalize('NFC').toLowerCase(),
        )
        if (dup) {
          throw new Error('Tên bộ chữ đã tồn tại trong cùng thư mục.')
        }
        await this.db.customDecks.put(args.deck)
        if (args.customEntries?.length) {
          for (const entry of args.customEntries) {
            await this.db.customEntries.put(entry)
          }
        }
        await this.db.memberships.where('deckId').equals(args.deck.deckId).delete()
        const seen = new Set<string>()
        let order = 0
        for (const cardId of args.cardIds) {
          if (seen.has(cardId)) continue
          seen.add(cardId)
          await this.db.memberships.put({
            deckId: args.deck.deckId,
            cardId,
            order,
            addedAt: Date.now(),
          })
          order += 1
        }
      },
    )
  }

  async addMembersToDeck(deckId: string, cardIds: string[], customEntries?: CustomEntryRecord[]): Promise<number> {
    return this.db.transaction(
      'rw',
      [this.db.customDecks, this.db.memberships, this.db.customEntries],
      async () => {
        const deck = await this.db.customDecks.get(deckId)
        if (!deck) throw new Error('Bộ chữ không tồn tại.')
        if (customEntries?.length) {
          for (const entry of customEntries) {
            await this.db.customEntries.put(entry)
          }
        }
        const current = await this.db.memberships.where('deckId').equals(deckId).toArray()
        const existingIds = new Set(current.map((m) => m.cardId))
        let order = current.reduce((max, m) => Math.max(max, m.order + 1), 0)
        let added = 0
        for (const cardId of cardIds) {
          if (existingIds.has(cardId)) continue
          existingIds.add(cardId)
          await this.db.memberships.put({
            deckId,
            cardId,
            order,
            addedAt: Date.now(),
          })
          order += 1
          added += 1
        }
        await this.db.customDecks.update(deckId, { updatedAt: Date.now() })
        return added
      },
    )
  }

  async removeMembersFromDeck(deckId: string, cardIds: string[]): Promise<void> {
    await this.db.transaction('rw', [this.db.memberships, this.db.customDecks], async () => {
      for (const cardId of cardIds) {
        await this.db.memberships.delete([deckId, cardId])
      }
      await this.db.customDecks.update(deckId, { updatedAt: Date.now() })
    })
  }

  async listDeckMemberships(deckId: string): Promise<DeckMembershipRecord[]> {
    const rows = await this.db.memberships.where('deckId').equals(deckId).toArray()
    rows.sort((a, b) => a.order - b.order)
    return rows
  }

  async deleteCustomDeckKeepProgress(deckId: string): Promise<void> {
    await this.db.transaction('rw', [this.db.customDecks, this.db.memberships], async () => {
      await this.db.memberships.where('deckId').equals(deckId).delete()
      await this.db.customDecks.delete(deckId)
    })
  }

  async listCustomEntries(): Promise<CustomEntryRecord[]> {
    return this.db.customEntries.toArray()
  }

  async saveOverride(override: EntryOverrideRecord): Promise<void> {
    await this.db.overrides.put(override)
  }

  async deleteOverride(entryId: string, locale: 'vi' | 'en'): Promise<void> {
    await this.db.overrides.delete([entryId, locale])
  }

  async listOverrides(): Promise<EntryOverrideRecord[]> {
    return this.db.overrides.toArray()
  }

  async getPreference<T>(key: string): Promise<T | undefined> {
    const rec = await this.db.preferences.get(key)
    return rec?.value as T | undefined
  }

  async setPreference(key: string, value: unknown): Promise<void> {
    const rec: PreferenceRecord = { key, value, updatedAt: Date.now() }
    await this.db.preferences.put(rec)
  }

  async listPacks(): Promise<PackRegistryRecord[]> {
    return this.db.packRegistry.toArray()
  }

  async setPackRecord(rec: PackRegistryRecord): Promise<void> {
    await this.db.packRegistry.put(rec)
  }

  // ---- Recognition (PR6 — strictly separate from writing SRS/Most Missed!) ----
  async saveRecognitionAttempt(rec: RecognitionAttemptRecord): Promise<void> {
    await this.db.recognitionAttempts.put(rec)
  }

  async listRecognitionAttempts(): Promise<RecognitionAttemptRecord[]> {
    return this.db.recognitionAttempts.orderBy('committedAt').reverse().toArray()
  }

  async resetAllUserStores(): Promise<void> {
    await this.db.transaction(
      'rw',
      [
        this.db.sessions,
        this.db.drafts,
        this.db.attempts,
        this.db.itemProgress,
        this.db.goals,
        this.db.dayLedger,
        this.db.folders,
        this.db.customDecks,
        this.db.memberships,
        this.db.customEntries,
        this.db.overrides,
        this.db.preferences,
        this.db.recognitionAttempts,
      ],
      async () => {
        await Promise.all([
          this.db.sessions.clear(),
          this.db.drafts.clear(),
          this.db.attempts.clear(),
          this.db.itemProgress.clear(),
          this.db.goals.clear(),
          this.db.dayLedger.clear(),
          this.db.folders.clear(),
          this.db.customDecks.clear(),
          this.db.memberships.clear(),
          this.db.customEntries.clear(),
          this.db.overrides.clear(),
          this.db.preferences.clear(),
          this.db.recognitionAttempts.clear(),
        ])
      },
    )
  }
}

export const studyRepository = new StudyRepository()
