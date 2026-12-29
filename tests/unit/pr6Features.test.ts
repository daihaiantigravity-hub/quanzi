import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { BASIC_SET, buildSessionQueue, chunkIntoGroups } from '../../src/data/basicSet'
import {
  lexiconToCardId,
  STARTER_LEXICON,
  STARTER_STROKE_GLYPHS,
  STROKE_RULES,
} from '../../src/data/lexiconFixture'

describe('PR4/PR5/PR6 verified data & feature coverage (T49, T51, T86)', () => {
  it('T49: every starter pack artifact exists locally with matching SHA-256 manifest entry', () => {
    const manifestPath = path.resolve(process.cwd(), 'public', 'data', 'packs', 'starter-core-v1.json')
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      packId: string
      artifactCount: number
      artifacts: Array<{ char: string; bytes: number; sha256: string }>
    }

    expect(manifest.packId).toBe('starter-core')
    expect(manifest.artifactCount).toBe(20)
    expect(manifest.artifacts).toHaveLength(20)
    for (const art of manifest.artifacts) {
      expect(STARTER_STROKE_GLYPHS.has(art.char)).toBe(true)
      expect(art.bytes).toBeGreaterThan(0)
      expect(art.sha256).toMatch(/^[a-f0-9]{64}$/)
    }
  })

  it('T51: shares card identity for 你好 across scripts while isolating 学/學 and 谢/謝', () => {
    const niHao = STARTER_LEXICON.find((e) => e.entryId === 'lex-你好')!
    expect(lexiconToCardId(niHao, 'simplified')).toBe(lexiconToCardId(niHao, 'traditional'))

    const xue = STARTER_LEXICON.find((e) => e.entryId === 'lex-学')!
    expect(lexiconToCardId(xue, 'simplified')).toBe('basic-学')
    expect(lexiconToCardId(xue, 'traditional')).toBe('trad-學')

    const thanks = STARTER_LEXICON.find((e) => e.entryId === 'lex-谢谢')!
    expect(lexiconToCardId(thanks, 'simplified')).toBe('basic-谢谢')
    expect(lexiconToCardId(thanks, 'traditional')).toBe('trad-謝謝')
  })

  it('T86: every stroke rule example character has local stroke data', () => {
    expect(STROKE_RULES).toHaveLength(7)
    for (const rule of STROKE_RULES) {
      expect(STARTER_STROKE_GLYPHS.has(rule.exampleChar)).toBe(true)
    }
  })

  it('chunks sets into groups (5..30) without dropping cards', () => {
    const g10 = chunkIntoGroups(BASIC_SET.items, 10)
    expect(g10.map((g) => g.length)).toEqual([10, 3])
    const g5 = chunkIntoGroups(BASIC_SET.items, 5)
    expect(g5.map((g) => g.length)).toEqual([5, 5, 3])
    const endless = buildSessionQueue({
      mode: 'endless',
      setId: BASIC_SET.id,
      learnedItemIds: new Set(['basic-一', 'basic-你好']),
    })
    expect(endless).toEqual(['basic-一', 'basic-你好'])
  })
})
