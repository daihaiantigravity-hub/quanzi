import type { CharacterStrokeData } from './strokeEngine.types'

const strokeCache = new Map<string, CharacterStrokeData>()
const inFlightRequests = new Map<string, Promise<CharacterStrokeData>>()

export class LocalStrokeDataError extends Error {
  public readonly char: string
  constructor(char: string, message: string) {
    super(message)
    this.name = 'LocalStrokeDataError'
    this.char = char
  }
}

/**
 * Loads stroke JSON strictly from local public/data/characters/<char>.json.
 * Zero CDN fallback — guarantees offline accuracy and respects Phase 00 M2 rules.
 * Deduplicates concurrent in-flight requests (including React StrictMode double mounts).
 */
export async function loadLocalStrokeData(char: string): Promise<CharacterStrokeData> {
  const cached = strokeCache.get(char)
  if (cached) return cached

  const pending = inFlightRequests.get(char)
  if (pending) return pending

  const promise = (async (): Promise<CharacterStrokeData> => {
    const url = `/data/characters/${encodeURIComponent(char)}.json`
    let response: Response
    try {
      response = await fetch(url)
    } catch {
      throw new LocalStrokeDataError(char, `Không thể truy cập dữ liệu cục bộ cho "${char}".`)
    }

    if (!response.ok) {
      throw new LocalStrokeDataError(
        char,
        `Thiếu dữ liệu nét cục bộ cho "${char}" (HTTP ${response.status}).`,
      )
    }

    const data = (await response.json()) as Partial<CharacterStrokeData>
    if (!Array.isArray(data.strokes) || !Array.isArray(data.medians)) {
      throw new LocalStrokeDataError(char, `Dữ liệu nét không hợp lệ cho "${char}".`)
    }

    const valid: CharacterStrokeData = {
      strokes: data.strokes,
      medians: data.medians,
      radStrokes: data.radStrokes,
    }
    strokeCache.set(char, valid)
    return valid
  })()

  inFlightRequests.set(char, promise)
  try {
    return await promise
  } finally {
    inFlightRequests.delete(char)
  }
}

export function clearStrokeDataCache(): void {
  strokeCache.clear()
  inFlightRequests.clear()
}
