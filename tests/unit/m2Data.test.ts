import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { M2_CHARACTERS } from '../../src/data/m2Characters'

const DATA_DIR = path.resolve(process.cwd(), 'public', 'data', 'characters')

describe('M2 local character stroke data', () => {
  it('has manifest matching all 10 M2 test characters and exact stroke counts', () => {
    const manifestRaw = readFileSync(path.join(DATA_DIR, 'manifest.json'), 'utf8')
    const manifest = JSON.parse(manifestRaw) as {
      characters: Array<{ char: string; strokeCount: number; medianCount: number; file: string }>
    }

    expect(manifest.characters).toHaveLength(10)
    const expectedChars = ['一', '十', '人', '大', '好', '你', '永', '国', '学', '謝']
    expect(manifest.characters.map((c) => c.char)).toEqual(expectedChars)

    for (const meta of M2_CHARACTERS) {
      const fileRaw = readFileSync(path.join(DATA_DIR, `${meta.char}.json`), 'utf8')
      const json = JSON.parse(fileRaw) as { strokes: string[]; medians: number[][][] }
      expect(json.strokes.length).toBe(meta.strokeCount)
      expect(json.medians.length).toBe(meta.strokeCount)
    }
  })
})
