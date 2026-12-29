import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  exportBackupPayload,
  restoreBackupAtomic,
  validateBackupJson,
} from '../../src/core/backup/backupService'
import { QuanziDatabase } from '../../src/database/db'
import { StudyRepository } from '../../src/database/repositories/studyRepository'

let dbA: QuanziDatabase
let dbB: QuanziDatabase
let repoA: StudyRepository
let repoB: StudyRepository

describe('PR5 Backup / Restore / Security (T66-T68)', () => {
  beforeEach(async () => {
    dbA = new QuanziDatabase(`quanzi-bk-a-${Math.random().toString(36).slice(2)}`)
    dbB = new QuanziDatabase(`quanzi-bk-b-${Math.random().toString(36).slice(2)}`)
    await dbA.open()
    await dbB.open()
    repoA = new StudyRepository(dbA)
    repoB = new StudyRepository(dbB)
  })

  afterEach(async () => {
    dbA.close()
    dbB.close()
    await dbA.delete()
    await dbB.delete()
  })

  it('T66: exports consistent snapshot and restores identically into clean DB without touching packRegistry', async () => {
    await repoA.saveCustomDeckWithMembers({
      deck: {
        deckId: 'd1',
        name: 'My Demo',
        parentId: null,
        coverChar: '你',
        createdAt: 1000,
        updatedAt: 1000,
      },
      cardIds: ['basic-你好', 'basic-一'],
    })
    await repoA.declareKnownBatch({ itemIds: ['basic-一'], script: 'simplified', nowMs: 1000 })
    await repoA.saveOverride({ entryId: 'lex-一', locale: 'vi', customMeaning: 'số 1', updatedAt: 1000 })
    await repoB.setPackRecord({
      packId: 'starter-core',
      version: '1.0.0',
      active: true,
      totalBytes: 38000,
      artifactCount: 20,
      installedAt: 1000,
      verified: true,
    })

    const exported = await exportBackupPayload(dbA, 'Asia/Ho_Chi_Minh')
    const json = JSON.stringify(exported)
    const validated = validateBackupJson(json)
    expect(validated.ok).toBe(true)
    if (!validated.ok) return

    await restoreBackupAtomic(dbB, validated.payload)

    expect(await repoB.listCustomDecks()).toHaveLength(1)
    expect(await repoB.listDeckMemberships('d1')).toHaveLength(2)
    expect((await repoB.getItemProgress('basic-一'))?.declaredKnownAt).toBe(1000)
    expect(await repoB.listOverrides()).toHaveLength(1)
    // Static pack registry stays untouched by restore
    expect(await repoB.listPacks()).toHaveLength(1)
  })

  it('T67: rejects corrupt JSON, future schemaVersion, and prototype pollution keys without mutating DB', async () => {
    expect(validateBackupJson('{bad').ok).toBe(false)
    expect(
      validateBackupJson(
        JSON.stringify({
          format: 'quanzi-backup',
          schemaVersion: 99,
          appVersion: '9.0',
          exportedAt: 1,
          studyTimeZone: 'UTC',
          data: {},
        }),
      ).ok,
    ).toBe(false)
    expect(
      validateBackupJson(
        '{"format":"quanzi-backup","schemaVersion":1,"appVersion":"1","exportedAt":1,"studyTimeZone":"UTC","data":{"__proto__":{"polluted":true}}}',
      ).ok,
    ).toBe(false)
  })
})
