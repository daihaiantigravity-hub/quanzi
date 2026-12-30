import { useEffect, useState } from 'react'

const strokeCache = new Map<string, Promise<string[]>>()

function loadStrokes(character: string): Promise<string[]> {
  const cached = strokeCache.get(character)
  if (cached) return cached

  const request = fetch(
    `/data/characters/${encodeURIComponent(character)}.json`,
  )
    .then(async (response) => {
      if (!response.ok) return []
      const data: unknown = await response.json()
      if (!data || typeof data !== 'object' || !('strokes' in data)) return []
      const strokes = data.strokes
      return Array.isArray(strokes) &&
        strokes.every((stroke) => typeof stroke === 'string')
        ? (strokes as string[])
        : []
    })
    .catch(() => [])
  strokeCache.set(character, request)
  return request
}

export function HanziCover({ character }: { character: string }) {
  const [strokes, setStrokes] = useState<string[]>([])

  useEffect(() => {
    let active = true
    void loadStrokes(character).then((next) => {
      if (active) setStrokes(next)
    })
    return () => {
      active = false
    }
  }, [character])

  return strokes.length > 0 ? (
    <svg aria-hidden="true" viewBox="0 0 1024 1024" width="100%" height="100%">
      <g transform="translate(0 900) scale(1 -1)" fill="currentColor">
        {strokes.map((stroke, index) => (
          <path key={index} d={stroke} />
        ))}
      </g>
    </svg>
  ) : (
    <span>{character}</span>
  )
}
