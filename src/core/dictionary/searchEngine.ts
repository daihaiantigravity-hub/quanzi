import type { LexiconEntry } from '../../data/lexiconFixture'

export interface SearchOptions {
  learnedOnly?: boolean
  learnedIds?: ReadonlySet<string>
  script?: 'simplified' | 'traditional'
  kind?: 'all' | 'char' | 'word'
  limit?: number
}

const TONE_MAP: Record<string, { base: string; tone: string }> = {
  ā: { base: 'a', tone: '1' }, á: { base: 'a', tone: '2' }, ǎ: { base: 'a', tone: '3' }, à: { base: 'a', tone: '4' },
  ē: { base: 'e', tone: '1' }, é: { base: 'e', tone: '2' }, ě: { base: 'e', tone: '3' }, è: { base: 'e', tone: '4' },
  ī: { base: 'i', tone: '1' }, í: { base: 'i', tone: '2' }, ǐ: { base: 'i', tone: '3' }, ì: { base: 'i', tone: '4' },
  ō: { base: 'o', tone: '1' }, ó: { base: 'o', tone: '2' }, ǒ: { base: 'o', tone: '3' }, ò: { base: 'o', tone: '4' },
  ū: { base: 'u', tone: '1' }, ú: { base: 'u', tone: '2' }, ǔ: { base: 'u', tone: '3' }, ù: { base: 'u', tone: '4' },
  ǖ: { base: 'ü', tone: '1' }, ǘ: { base: 'ü', tone: '2' }, ǚ: { base: 'ü', tone: '3' }, ǜ: { base: 'ü', tone: '4' },
}

export function normalizePinyinKeepTone(input: string): string {
  const tokens = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/u:/g, 'ü')
    .replace(/v/g, 'ü')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  return tokens
    .map((tok) => {
      if (/[1-5]$/.test(tok)) return tok
      let tone = ''
      let base = ''
      for (const ch of tok) {
        if (TONE_MAP[ch]) {
          base += TONE_MAP[ch].base
          tone = TONE_MAP[ch].tone
        } else {
          base += ch
        }
      }
      return tone ? `${base}${tone}` : base
    })
    .join(' ')
}

export function stripPinyinTone(input: string): string {
  return normalizePinyinKeepTone(input)
    .replace(/[1-5]/g, '')
    .replace(/ü/g, 'u')
    .replace(/\s+/g, '')
}

export function foldVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

export function isCjkQuery(q: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/.test(q)
}

export interface SearchResultItem {
  entry: LexiconEntry
  score: number
}

/**
 * Local ranked search strictly following PR5 §5.3:
 * exact active Hanzi > exact counterpart > exact toned pinyin > exact base pinyin > prefix > token > substring
 */
export function searchLexicon(
  entries: ReadonlyArray<LexiconEntry>,
  rawQuery: string,
  options: SearchOptions = {},
  overridesByEntryId?: ReadonlyMap<string, string>,
): SearchResultItem[] {
  const q = rawQuery.normalize('NFC').trim()
  if (!q) return []
  if (!isCjkQuery(q) && q.length < 2) return []

  const script = options.script ?? 'simplified'
  const qLower = q.toLowerCase()
  const qTone = normalizePinyinKeepTone(q)
  const qBase = stripPinyinTone(q)
  const qFoldVi = foldVietnamese(q)
  const limit = options.limit ?? 50

  const scored: SearchResultItem[] = []

  for (const entry of entries) {
    if (options.kind === 'char' && entry.isWord) continue
    if (options.kind === 'word' && !entry.isWord) continue

    if (options.learnedOnly && options.learnedIds) {
      const cardSimp = `basic-${entry.simplified}`
      const cardTrad = entry.simplified === entry.traditional ? cardSimp : `trad-${entry.traditional}`
      const targetCard = script === 'traditional' ? cardTrad : cardSimp
      if (!options.learnedIds.has(targetCard)) continue
    }

    const activeHanzi = script === 'traditional' ? entry.traditional : entry.simplified
    const counterpart = script === 'traditional' ? entry.simplified : entry.traditional
    const entryTone = normalizePinyinKeepTone(entry.pinyinNumbered)
    const entryBase = stripPinyinTone(entry.pinyinNumbered)
    const customNote = overridesByEntryId?.get(entry.entryId) ?? ''
    const meaningViLower = `${entry.meaningVi} ${customNote}`.toLowerCase()
    const meaningViFold = foldVietnamese(`${entry.meaningVi} ${entry.hanViet} ${customNote}`)
    const meaningEnLower = entry.meaningEn.toLowerCase()

    let score = 0
    if (activeHanzi === q) score = 1000
    else if (counterpart === q) score = 950
    else if (entryTone === qTone && qTone.length > 0 && /\d/.test(qTone)) score = 900
    else if (entry.pinyinDisplay.toLowerCase() === qLower) score = 880
    else if (entryBase === qBase && qBase.length > 0) score = 820
    else if (activeHanzi.startsWith(q) || counterpart.startsWith(q)) score = 700
    else if (entryBase.startsWith(qBase) && qBase.length >= 2) score = 620
    else if (activeHanzi.includes(q) || counterpart.includes(q)) score = 500
    else if (meaningViLower.split(/[\s;,]+/).includes(qLower)) score = 480
    else if (meaningViFold.split(/[\s;,]+/).includes(qFoldVi) && qFoldVi.length >= 2) score = 440
    else if (meaningEnLower.split(/[\s;,]+/).includes(qLower)) score = 430
    else if (meaningViLower.includes(qLower) || meaningEnLower.includes(qLower)) score = 320
    else if (meaningViFold.includes(qFoldVi) && qFoldVi.length >= 2) score = 260

    if (score > 0) {
      // Slight preference for shorter exact matches so "你好" outranks long compounds
      score += Math.max(0, 20 - activeHanzi.length)
      scored.push({ entry, score })
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.entry.entryId.localeCompare(b.entry.entryId)
  })

  return scored.slice(0, limit)
}
