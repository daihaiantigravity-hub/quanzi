import type { CustomEntryRecord, PracticeItem, ScriptSystem, SessionMode } from '../types/domain.types'
import { isHskGlyphAvailable, lookupHskItemByCardId } from './hskCatalog'
import {
  lexiconToPracticeItem,
  STARTER_LEXICON,
  STARTER_STROKE_GLYPHS,
  type LexiconEntry,
} from './lexiconFixture'

export interface StudySetDefinition {
  id: string
  coverChar: string
  titleVi: string
  titleEn: string
  descriptionVi: string
  descriptionEn: string
  sourceLabel: string
  items: PracticeItem[]
}

const BASIC_ENTRY_IDS = [
  'lex-一',
  'lex-十',
  'lex-人',
  'lex-大',
  'lex-好',
  'lex-你',
  'lex-永',
  'lex-国',
  'lex-学',
  'lex-谢',
  'lex-你好',
  'lex-谢谢',
  'lex-世界',
]

export function getLexiconEntryById(entryId: string): LexiconEntry | undefined {
  return STARTER_LEXICON.find((e) => e.entryId === entryId)
}

export function buildBasicSetItems(script: ScriptSystem = 'simplified'): PracticeItem[] {
  return BASIC_ENTRY_IDS.map((id) => getLexiconEntryById(id))
    .filter((e): e is LexiconEntry => Boolean(e))
    .map((e) => lexiconToPracticeItem(e, script))
}

export const BASIC_ITEMS: PracticeItem[] = buildBasicSetItems('simplified')

export const BASIC_SET: StudySetDefinition = {
  id: 'basic-core',
  coverChar: '一',
  titleVi: 'Cơ bản (Gói khởi đầu)',
  titleEn: 'Basics (Starter Pack)',
  descriptionVi:
    '13 thẻ đã xác minh nét cục bộ (chữ đơn, từ ghép 你好/谢谢/世界). Chưa phải kho HSK đầy đủ.',
  descriptionEn:
    '13 locally verified starter cards including compound words. Not a complete HSK catalog.',
  sourceLabel: 'hanzi-writer-data / quanzi-starter-v1',
  items: BASIC_ITEMS,
}

export const STUDY_SETS: StudySetDefinition[] = [BASIC_SET]

export function getStudyItemById(
  itemId: string,
  customEntries: ReadonlyArray<CustomEntryRecord> = [],
): PracticeItem | undefined {
  // Check both Simplified & Traditional starter tracks
  for (const entry of STARTER_LEXICON) {
    const simpItem = lexiconToPracticeItem(entry, 'simplified')
    if (simpItem.id === itemId) return simpItem
    const tradItem = lexiconToPracticeItem(entry, 'traditional')
    if (tradItem.id === itemId) return tradItem
  }

  // Legacy M2 QA links
  if (itemId.startsWith('m2-')) {
    return getStudyItemById(`basic-${itemId.slice(3)}`, customEntries)
  }
  if (itemId === 'demo-你好') {
    return getStudyItemById('basic-你好', customEntries)
  }

  // Check cached HSK 2.0 / 3.0 vocabulary entries
  const hskItem = lookupHskItemByCardId(itemId)
  if (hskItem) return hskItem

  // Check custom manual entries created in Custom Sets
  const custom = customEntries.find(
    (c) => c.entryId === itemId || `custom-${c.simplified}` === itemId,
  )
  if (custom) {
    const hasAll = custom.glyphs.every((g) => STARTER_STROKE_GLYPHS.has(g))
    return {
      id: custom.entryId,
      simplified: custom.simplified,
      traditional: custom.traditional,
      pinyin: custom.pinyin,
      hanViet: '',
      meaningVi: custom.meaningVi,
      meaningEn: custom.meaningEn,
      glyphs: custom.glyphs,
      isCompound: custom.glyphs.length > 1,
      strokeCoverage: hasAll ? 'complete' : 'none',
    }
  }

  // Deterministic fallback for raw custom-<hanzi> cardIds
  if (itemId.startsWith('custom-')) {
    const text = itemId.slice('custom-'.length)
    const glyphs = Array.from(text)
    const hasAll = glyphs.every((g) => STARTER_STROKE_GLYPHS.has(g))
    return {
      id: itemId,
      simplified: text,
      traditional: text,
      pinyin: '',
      hanViet: '',
      meaningVi: 'Chưa có nghĩa',
      meaningEn: 'No definition yet',
      glyphs,
      isCompound: glyphs.length > 1,
      strokeCoverage: hasAll ? 'complete' : 'none',
    }
  }

  return undefined
}

export function isItemDataAvailable(
  item: PracticeItem,
  knownGlyphs?: ReadonlySet<string>,
): boolean {
  if (item.glyphs.length === 0) return false
  if (knownGlyphs) {
    return item.glyphs.every((g) => knownGlyphs.has(g))
  }
  return item.glyphs.every((g) => STARTER_STROKE_GLYPHS.has(g) || isHskGlyphAvailable(g))
}

export function chunkIntoGroups<T>(items: ReadonlyArray<T>, groupSize: number): T[][] {
  const safeSize = Math.max(5, Math.min(30, Math.round(groupSize)))
  const groups: T[][] = []
  for (let i = 0; i < items.length; i += safeSize) {
    groups.push(items.slice(i, i + safeSize))
  }
  return groups
}

export function buildSessionQueue(args: {
  mode: Exclude<SessionMode, 'demo'>
  setId: string
  learnedItemIds: ReadonlySet<string>
  script?: ScriptSystem
  itemsOverride?: PracticeItem[]
}): string[] {
  const baseItems =
    args.itemsOverride ??
    (args.setId === BASIC_SET.id
      ? buildBasicSetItems(args.script ?? 'simplified')
      : STUDY_SETS.find((s) => s.id === args.setId)?.items ?? BASIC_SET.items)

  const validItems = baseItems.filter((i) => isItemDataAvailable(i))

  if (args.mode === 'tutorial') {
    const one = validItems.find((i) => i.id === 'basic-一')
    return one ? [one.id] : validItems.slice(0, 1).map((i) => i.id)
  }

  if (args.mode === 'learn') {
    return validItems.filter((i) => !args.learnedItemIds.has(i.id)).map((i) => i.id)
  }

  if (args.mode === 'endless') {
    return validItems.filter((i) => args.learnedItemIds.has(i.id)).map((i) => i.id)
  }

  return validItems.map((i) => i.id)
}
