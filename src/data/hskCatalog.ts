import type { LexiconEntry } from './lexiconFixture'
import type { PracticeItem, ScriptSystem } from '../types/domain.types'

export interface CompactHskEntry {
  id: string
  s: string
  t: string
  y: string
  n: string
  m: string
  v?: string
  r: string
  q: number
  l: string[]
  cs: 0 | 1
  ct: 0 | 1
}

export interface HskCatalogSetMeta {
  id: string
  standard: 'hsk3' | 'hsk2'
  levelTag: string
  coverChar: string
  titleVi: string
  titleEn: string
  descVi: string
  count: number
  simpCompleteCount: number
  tradCompleteCount: number
  dataUrl: string
  bytes: number
  sha256: string
}

export interface HskCatalogManifest {
  catalogVersion: string
  source: string
  generatedAt: string
  totals: {
    lexiconEntries: number
    uniqueStrokeGlyphs: number
    strokeTotalBytes: number
    simpCovered: number
    tradCovered: number
  }
  lexicon: {
    dataUrl: string
    bytes: number
    sha256: string
  }
  sets: HskCatalogSetMeta[]
}

let catalogPromise: Promise<HskCatalogManifest | null> | null = null
let lexiconPromise: Promise<CompactHskEntry[]> | null = null
const setCache = new Map<string, Promise<CompactHskEntry[]>>()
const hskItemByCardId = new Map<string, PracticeItem>()
const hskGlyphSet = new Set<string>()
let vietnameseMeaningsPromise: Promise<Record<string, string>> | null = null

function loadVietnameseMeanings(): Promise<Record<string, string>> {
  if (!vietnameseMeaningsPromise) {
    vietnameseMeaningsPromise = fetch('/data/hsk/meaning-vi.json')
      .then(async (res): Promise<{ meanings?: Record<string, string> }> => {
        if (!res.ok) return {}
        return await res.json() as { meanings?: Record<string, string> }
      })
      .then((data) => data.meanings ?? {})
      .catch(() => ({}))
  }
  return vietnameseMeaningsPromise
}

function vietnameseMeaningKey(entry: CompactHskEntry): string {
  const pinyin = entry.y.toLowerCase().trim().replace(/\s+/gu, ' ')
  return `${entry.id}|${pinyin}`
}

function registerHskEntries(entries: ReadonlyArray<CompactHskEntry>): void {
  for (const entry of entries) {
    const simpItem = compactToPracticeItem(entry, 'simplified')
    if (!hskItemByCardId.has(simpItem.id)) {
      hskItemByCardId.set(simpItem.id, simpItem)
    }
    if (entry.cs === 1) {
      for (const ch of simpItem.glyphs) hskGlyphSet.add(ch)
    }
    if (entry.t !== entry.s) {
      const tradItem = compactToPracticeItem(entry, 'traditional')
      if (!hskItemByCardId.has(tradItem.id)) {
        hskItemByCardId.set(tradItem.id, tradItem)
      }
      if (entry.ct === 1) {
        for (const ch of tradItem.glyphs) hskGlyphSet.add(ch)
      }
    }
  }
}

export function lookupHskItemByCardId(cardId: string): PracticeItem | undefined {
  return hskItemByCardId.get(cardId)
}

export function isHskGlyphAvailable(ch: string): boolean {
  return hskGlyphSet.has(ch)
}

export function loadHskCatalog(): Promise<HskCatalogManifest | null> {
  if (!catalogPromise) {
    catalogPromise = fetch('/data/hsk/hsk-catalog.json')
      .then((res) => (res.ok ? (res.json() as Promise<HskCatalogManifest>) : null))
      .catch(() => null)
  }
  return catalogPromise
}

export function loadFullLexicon(): Promise<CompactHskEntry[]> {
  if (!lexiconPromise) {
    lexiconPromise = fetch('/data/hsk/lexicon-all.json')
      .then((res) => (res.ok ? (res.json() as Promise<CompactHskEntry[]>) : []))
      .then(async (rows) => {
        const meanings = await loadVietnameseMeanings()
        const localizedRows = rows.map((entry) => ({ ...entry, v: meanings[vietnameseMeaningKey(entry)] ?? '' }))
        registerHskEntries(localizedRows)
        return localizedRows
      })
      .catch(() => [])
  }
  return lexiconPromise
}

export function loadHskSetEntries(setId: string): Promise<CompactHskEntry[]> {
  const existing = setCache.get(setId)
  if (existing) return existing
  const promise = fetch(`/data/hsk/${encodeURIComponent(setId)}.json`)
    .then((res) => (res.ok ? (res.json() as Promise<CompactHskEntry[]>) : []))
    .then(async (rows) => {
      const meanings = await loadVietnameseMeanings()
      const localizedRows = rows.map((entry) => ({ ...entry, v: meanings[vietnameseMeaningKey(entry)] ?? '' }))
      registerHskEntries(localizedRows)
      return localizedRows
    })
    .catch(() => [])
  setCache.set(setId, promise)
  return promise
}

export function compactToPracticeItem(entry: CompactHskEntry, script: ScriptSystem): PracticeItem {
  const isShared = entry.s === entry.t
  const text = script === 'traditional' ? entry.t : entry.s
  const glyphs = Array.from(text)
  const hasAllStrokes = script === 'traditional' ? entry.ct === 1 : entry.cs === 1

  return {
    id: isShared ? `basic-${entry.s}` : script === 'traditional' ? `trad-${entry.t}` : `basic-${entry.s}`,
    simplified: entry.s,
    traditional: entry.t,
    pinyin: entry.y,
    hanViet: '',
    meaningVi: entry.v ?? '',
    meaningEn: entry.m,
    glyphs,
    isCompound: glyphs.length > 1,
    scriptTrack: isShared ? 'shared' : script,
    sourceId: 'complete-hsk-vocabulary',
    strokeCoverage: hasAllStrokes ? 'complete' : 'none',
  }
}

export function compactToLexiconEntry(entry: CompactHskEntry): LexiconEntry {
  return {
    entryId: entry.id,
    simplified: entry.s,
    traditional: entry.t,
    pinyinDisplay: entry.y,
    pinyinNumbered: entry.n,
    hanViet: '',
    meaningVi: entry.v ?? '',
    meaningEn: entry.m,
    radical: entry.r,
    glyphsSimplified: Array.from(entry.s),
    glyphsTraditional: Array.from(entry.t),
    sourceId: 'complete-hsk-vocabulary',
    isWord: Array.from(entry.s).length > 1,
    strokeCoverage: entry.cs === 1 ? 'complete' : 'none',
    strokeCoverageTraditional: entry.ct === 1 ? 'complete' : 'none',
  }
}
