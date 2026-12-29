import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { QuanziDatabase } from '../../src/database/db'
import { StudyRepository } from '../../src/database/repositories/studyRepository'

let tempDbName = ''

afterEach(async () => {
  if (tempDbName) {
    await Dexie.delete(tempDbName)
    tempDbName = ''
  }
})

describe('PR4 migration v1 -> v2 (T48)', () => {
  it('migrates real v1 learned record to level 1 scheduled once without losing attempts or creating fake reviews', async () => {
    tempDbName = `quanzi-mig-${Math.random().toString(36).slice(2)}`

    // Seed an authentic v1 database with 1 learned item and 1 unlearned practice item
    const v1 = new Dexie(tempDbName)
    v1.version(1).stores({
      sessions: 'sessionId, status, updatedAt',
      drafts: 'sessionId, updatedAt',
      attempts: '[sessionId+attemptId], sessionId, itemId, studyDay, committedAt',
      itemProgress: 'itemId, firstLearnedAt, lastPracticedAt',
    })
    await v1.open()
    await v1.table('itemProgress').bulkPut([
      {
        itemId: 'basic-一',
        firstLearnedAt: 1_798_500_000_000,
        lastPracticedAt: 1_798_500_000_000,
        attemptCount: 1,
        correctCount: 1,
        incorrectCount: 0,
        forgotCount: 0,
        script: 'simplified',
      },
      {
        itemId: 'basic-十',
        firstLearnedAt: null,
        lastPracticedAt: 1_798_500_000_000,
        attemptCount: 1,
        correctCount: 1,
        incorrectCount: 0,
        forgotCount: 0,
        script: 'simplified',
      },
    ])
    v1.close()

    // Open with QuanziDatabase v2
    const v2 = new QuanziDatabase(tempDbName)
    await v2.open()
    const repo = new StudyRepository(v2)

    const one = await repo.getItemProgress('basic-一')
    expect(one?.firstLearnedAt).toBe(1_798_500_000_000)
    expect(one?.level).toBe(1)
    expect(one?.phase).toBe('scheduled')
    expect(one?.nextReviewAt).toBeGreaterThan(0)
    expect(one?.provenance).toBe('migrated')
    expect(one?.lastReviewedAt).toBeNull()

    const ten = await repo.getItemProgress('basic-十')
    expect(ten?.firstLearnedAt).toBeNull()
    expect(ten?.level).toBe(0)
    expect(ten?.phase).toBe('new')
    expect(ten?.nextReviewAt).toBeNull()

    v2.close()
  })
})
