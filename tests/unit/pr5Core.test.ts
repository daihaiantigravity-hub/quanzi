import { describe, expect, it } from 'vitest'
import { searchLexicon } from '../../src/core/dictionary/searchEngine'
import { parseCustomText, parseDelimitedRows } from '../../src/core/sets/customTextParser'
import { STARTER_LEXICON } from '../../src/data/lexiconFixture'

describe('PR5 Dictionary Search Engine (T53-T55)', () => {
  it('ranks exact 你好 first for Hanzi, toned pinyin, base pinyin, and numbered tone', () => {
    for (const q of ['你好', 'nǐ hǎo', 'ni hao', 'ni3 hao3']) {
      const results = searchLexicon(STARTER_LEXICON, q)
      expect(results.length).toBeGreaterThan(0)
      expect(results[0].entry.simplified).toBe('你好')
    }
  })

  it('distinguishes homographs 行 (xíng vs háng) and supports Vietnamese accent fold', () => {
    const xing = searchLexicon(STARTER_LEXICON, 'xing2')
    expect(xing[0].entry.pinyinDisplay).toBe('xíng')

    const hang = searchLexicon(STARTER_LEXICON, 'hang2')
    expect(hang[0].entry.pinyinDisplay).toBe('háng')

    const viFold = searchLexicon(STARTER_LEXICON, 'cam on')
    expect(viFold.some((r) => r.entry.simplified === '谢谢')).toBe(true)
  })

  it('filters learned-only by card identity (not component glyph)', () => {
    const learnedOnlyYou = new Set(['basic-你'])
    const res = searchLexicon(STARTER_LEXICON, '你', {
      learnedOnly: true,
      learnedIds: learnedOnlyYou,
    })
    expect(res.map((r) => r.entry.simplified)).toEqual(['你'])
  })
})

describe('PR5 Custom Text & CSV/TSV Parser (T58, T64)', () => {
  it('word mode keeps 你好 intact and counts duplicates accurately', () => {
    const report = parseCustomText('你好, 一, 一\n世界', 'word')
    expect(report.validTokens.map((t) => t.text)).toEqual(['你好', '一', '世界'])
    expect(report.duplicateCount).toBe(1)
    expect(report.invalidTokens).toHaveLength(0)

    const charReport = parseCustomText('你好, 一, 一\n世界', 'char')
    expect(charReport.validTokens.map((t) => t.text)).toEqual(['你', '好', '一', '世', '界'])
    expect(charReport.duplicateCount).toBe(1)
  })

  it('separates missing stroke glyphs and invalid non-Han tokens cleanly', () => {
    const report = parseCustomText('龙, abc, 你好', 'word')
    expect(report.validTokens.map((t) => t.text)).toEqual(['你好'])
    expect(report.missingStrokeTokens.map((t) => t.text)).toEqual(['龙'])
    expect(report.invalidTokens.map((t) => t.text)).toEqual(['abc'])
  })

  it('parses RFC CSV/TSV with UTF-8 BOM, quotes, and CRLF', () => {
    const csv = '\uFEFF"term","note"\r\n"你好","hello, friend"\r\n"世界","world"'
    const rows = parseDelimitedRows(csv, ',')
    expect(rows).toEqual([
      ['term', 'note'],
      ['你好', 'hello, friend'],
      ['世界', 'world'],
    ])
  })
})
