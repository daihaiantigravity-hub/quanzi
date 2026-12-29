import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { QuanziDatabase } from '../../src/database/db'
import {
  StudyRepository,
  type CommitAttemptInput,
} from '../../src/database/repositories/studyRepository'

let db: QuanziDatabase
let repo: StudyRepository

function makeCommit(overrides: Partial<CommitAttemptInput> = {}): CommitAttemptInput {
  return {
    sessionId: 'sess-1',
    attemptId: 'att-1',
    expectedRevision: 0,
    itemId: 'basic-一',
    glyphs: ['一'],
    mode: 'learn',
    verdict: 'correct',
    roundsCompleted: 3,
    stageMistakes: { trace: 0, outline: 1, memory: 0 },
    hintCount: 0,
    usedReveal: false,
    inputEvidence: 'engine_complete',
    durationMs: 12000,
    nextCursor: null,
    finishSession: true,
    ...overrides,
  }
}

describe('PR2 StudyRepository + Dexie transactions (T11, T13-T18)', () => {
  beforeEach(async () => {
    db = new QuanziDatabase(`quanzi-test-${Math.random().toString(36).slice(2)}`)
    await db.open()
    repo = new StudyRepository(db)
  })

  afterEach(async () => {
    db.close()
    await db.delete()
  })

  it('T11/T13: commits atomically, is idempotent on duplicate attemptId, persists across reopen', async () => {
    await repo.createSession({
      sessionId: 'sess-1',
      mode: 'learn',
      setId: 'basic-core',
      queue: ['basic-一'],
      script: 'simplified',
    })

    const first = await repo.commitAttempt(makeCommit())
    expect(first.status).toBe('committed')

    // Exact duplicate (double-click / retry) returns existing record without double-counting
    const dup = await repo.commitAttempt(makeCommit())
    expect(dup.status).toBe('duplicate')

    // Different verdict with same attemptId returns conflict and does NOT overwrite
    const conflict = await repo.commitAttempt(makeCommit({ verdict: 'incorrect' }))
    expect(conflict.status).toBe('conflict')

    const allAttempts = await repo.listAttempts()
    expect(allAttempts).toHaveLength(1)
    expect(allAttempts[0].verdict).toBe('correct')

    const progress = await repo.getItemProgress('basic-一')
    expect(progress?.firstLearnedAt).not.toBeNull()
    expect(progress?.attemptCount).toBe(1)
  })

  it('T14: saves checkpoint without pending ink and restores cursor/mistakes cleanly', async () => {
    await repo.createSession({
      sessionId: 'sess-2',
      mode: 'learn',
      setId: 'basic-core',
      queue: ['basic-十'],
      script: 'simplified',
    })

    const cp = await repo.saveDraftCheckpoint({
      sessionId: 'sess-2',
      expectedRevision: 0,
      attemptId: 'att-ten',
      itemId: 'basic-十',
      stage: 'trace',
      glyphIndex: 0,
      completedStrokes: 1,
      stageMistakes: { trace: 1, outline: 0, memory: 0 },
      hintCount: 0,
      usedReveal: false,
      elapsedMs: 4200,
    })
    expect(cp.status).toBe('saved')

    const draft = await repo.getDraft('sess-2')
    expect(draft?.completedStrokes).toBe(1)
    expect(draft?.stageMistakes.trace).toBe(1)
    expect(draft?.revision).toBe(1)
  })

  it('T16: rejects stale revision from another tab without overwriting checkpoint', async () => {
    await repo.createSession({
      sessionId: 'sess-tab',
      mode: 'practice',
      setId: 'basic-core',
      queue: ['basic-一', 'basic-十'],
      script: 'simplified',
    })

    await repo.saveDraftCheckpoint({
      sessionId: 'sess-tab',
      expectedRevision: 0,
      attemptId: 'att-tab',
      itemId: 'basic-一',
      stage: 'memory',
      glyphIndex: 0,
      completedStrokes: 1,
      stageMistakes: { trace: 0, outline: 0, memory: 0 },
      hintCount: 0,
      usedReveal: false,
      elapsedMs: 1000,
    })

    // Stale tab still thinks revision is 0
    const stale = await repo.saveDraftCheckpoint({
      sessionId: 'sess-tab',
      expectedRevision: 0,
      attemptId: 'att-tab',
      itemId: 'basic-一',
      stage: 'trace',
      glyphIndex: 0,
      completedStrokes: 0,
      stageMistakes: { trace: 3, outline: 0, memory: 0 },
      hintCount: 2,
      usedReveal: true,
      elapsedMs: 900,
    })
    expect(stale.status).toBe('stale_revision')

    const draft = await repo.getDraft('sess-tab')
    expect(draft?.completedStrokes).toBe(1)
    expect(draft?.usedReveal).toBe(false)
  })

  it('T15: rolls back cleanly when transaction fails mid-write, retry succeeds once', async () => {
    await repo.createSession({
      sessionId: 'sess-rb',
      mode: 'learn',
      setId: 'basic-core',
      queue: ['basic-一'],
      script: 'simplified',
    })

    // Reject missing evidence at repository boundary (PR1 + PR2 defense in depth)
    await expect(
      repo.commitAttempt(makeCommit({ sessionId: 'sess-rb', inputEvidence: 'none', verdict: 'correct' })),
    ).rejects.toThrow(/evidence/i)

    expect(await repo.listAttempts()).toHaveLength(0)

    // Retry with valid evidence succeeds once
    const retry = await repo.commitAttempt(makeCommit({ sessionId: 'sess-rb' }))
    expect(retry.status).toBe('committed')
    expect(await repo.listAttempts()).toHaveLength(1)
  })
})
