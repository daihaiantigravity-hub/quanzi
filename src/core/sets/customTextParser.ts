import { STARTER_STROKE_GLYPHS } from '../../data/lexiconFixture'

export type TokenizeMode = 'word' | 'char'

export const MAX_IMPORT_TEXT_LEN = 100_000
export const MAX_IMPORT_TOKENS = 5_000
export const MAX_GLYPHS_PER_CARD = 12
export const MAX_CSV_BYTES = 2 * 1024 * 1024

export interface ParsedCustomToken {
  text: string
  glyphs: string[]
  status: 'valid' | 'missing_stroke' | 'duplicate' | 'invalid'
  reason?: string
}

export interface CustomParseReport {
  mode: TokenizeMode
  validTokens: ParsedCustomToken[]
  missingStrokeTokens: ParsedCustomToken[]
  duplicateCount: number
  invalidTokens: ParsedCustomToken[]
  error?: string
}

const HAN_ONLY_RE = /^[\u4e00-\u9fff\u3400-\u4dbf]+$/

/**
 * Parses user text for Custom Sets & Bulk Known Import (PR5 §5.4–5.5 / T58, T64).
 * - Word mode: splits on commas/Chinese commas/spaces/newlines, keeps contiguous words intact (no auto-segmentation).
 * - Char mode: splits by Unicode code points, keeping each unique Han glyph.
 */
export function parseCustomText(
  rawInput: string,
  mode: TokenizeMode,
  existingSet: ReadonlySet<string> = new Set(),
  knownGlyphs: ReadonlySet<string> = STARTER_STROKE_GLYPHS,
): CustomParseReport {
  if (rawInput.length > MAX_IMPORT_TEXT_LEN) {
    return {
      mode,
      validTokens: [],
      missingStrokeTokens: [],
      duplicateCount: 0,
      invalidTokens: [],
      error: `Văn bản vượt giới hạn ${MAX_IMPORT_TEXT_LEN.toLocaleString('vi-VN')} ký tự.`,
    }
  }

  const normalized = rawInput.replace(/^\uFEFF/, '').normalize('NFC')
  const rawParts =
    mode === 'word'
      ? normalized.split(/[\s,，、;；]+/).map((s) => s.trim()).filter(Boolean)
      : Array.from(normalized.replace(/[\s,，、;；。！？!?.:：()（）]+/g, '')).filter(Boolean)

  if (rawParts.length > MAX_IMPORT_TOKENS) {
    return {
      mode,
      validTokens: [],
      missingStrokeTokens: [],
      duplicateCount: 0,
      invalidTokens: [],
      error: `Số mục vượt giới hạn ${MAX_IMPORT_TOKENS.toLocaleString('vi-VN')}.`,
    }
  }

  const seen = new Set<string>(existingSet)
  const validTokens: ParsedCustomToken[] = []
  const missingStrokeTokens: ParsedCustomToken[] = []
  const invalidTokens: ParsedCustomToken[] = []
  let duplicateCount = 0

  for (const part of rawParts) {
    if (!HAN_ONLY_RE.test(part)) {
      invalidTokens.push({
        text: part,
        glyphs: Array.from(part),
        status: 'invalid',
        reason: 'Chứa ký tự không phải chữ Hán',
      })
      continue
    }

    const glyphs = Array.from(part)
    if (glyphs.length > MAX_GLYPHS_PER_CARD) {
      invalidTokens.push({
        text: part,
        glyphs,
        status: 'invalid',
        reason: `Vượt tối đa ${MAX_GLYPHS_PER_CARD} chữ/thẻ`,
      })
      continue
    }

    if (seen.has(part)) {
      duplicateCount += 1
      continue
    }
    seen.add(part)

    const allCovered = glyphs.every((g) => knownGlyphs.has(g))
    if (!allCovered) {
      missingStrokeTokens.push({
        text: part,
        glyphs,
        status: 'missing_stroke',
        reason: 'Thiếu dữ liệu nét cục bộ (lưu được nhưng chưa luyện viết)',
      })
    } else {
      validTokens.push({
        text: part,
        glyphs,
        status: 'valid',
      })
    }
  }

  return {
    mode,
    validTokens,
    missingStrokeTokens,
    duplicateCount,
    invalidTokens,
  }
}

/**
 * RFC-style CSV/TSV parser supporting UTF-8 BOM, quoted fields, escaped quotes, and CRLF (PR5 §5.5 / T64).
 */
export function parseDelimitedRows(rawText: string, delimiter: ',' | '\t'): string[][] {
  const text = rawText.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      row.push(field.trim())
      field = ''
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1
      row.push(field.trim())
      if (row.some((c) => c.length > 0)) rows.push(row)
      row = []
      field = ''
    } else if (ch === '\n') {
      row.push(field.trim())
      if (row.some((c) => c.length > 0)) rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }

  row.push(field.trim())
  if (row.some((c) => c.length > 0)) rows.push(row)
  return rows
}
