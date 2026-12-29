import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SRC_DIR = path.join(ROOT, 'node_modules', 'hanzi-writer-data')
const OUT_DIR = path.join(ROOT, 'public', 'data', 'characters')

// Exact 10 M2 test characters from docs/phase-00/Quanzi-Plan.md
const M2_CHARS = ['一', '十', '人', '大', '好', '你', '永', '国', '学', '謝']

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const entries = []

  for (const ch of M2_CHARS) {
    const src = path.join(SRC_DIR, `${ch}.json`)
    const dest = path.join(OUT_DIR, `${ch}.json`)
    const raw = await readFile(src, 'utf8')
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed.strokes) || !Array.isArray(parsed.medians)) {
      throw new Error(`Invalid stroke data for character: ${ch}`)
    }
    await copyFile(src, dest)
    const codePoint = `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`
    entries.push({
      char: ch,
      codePoint,
      file: `${ch}.json`,
      strokeCount: parsed.strokes.length,
      medianCount: parsed.medians.length,
      byteSize: Buffer.byteLength(raw, 'utf8'),
    })
  }

  const manifest = {
    source: 'hanzi-writer-data (Make Me a Hanzi)',
    license: 'Arphic Public License / MIT wrapper (verify full notice before public release)',
    generatedAt: new Date().toISOString(),
    characters: entries,
  }

  await writeFile(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8')
  console.log('Prepared M2 stroke data:')
  for (const e of entries) {
    console.log(`  ${e.char} (${e.codePoint}) — ${e.strokeCount} strokes, ${e.byteSize} bytes`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
