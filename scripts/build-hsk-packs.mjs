import { createHash } from 'node:crypto'
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const HSK_SRC = path.join(ROOT, 'data-sources', 'complete-hsk-vocabulary', 'complete.min.json')
const HW_DIR = path.join(ROOT, 'node_modules', 'hanzi-writer-data')
const CHAR_OUT_DIR = path.join(ROOT, 'public', 'data', 'characters')
const HSK_OUT_DIR = path.join(ROOT, 'public', 'data', 'hsk')
const PACK_OUT_DIR = path.join(ROOT, 'public', 'data', 'packs')

function sha256Hex(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function validateStrokeJson(ch, parsed) {
  if (!Array.isArray(parsed.strokes) || !Array.isArray(parsed.medians)) {
    throw new Error(`Invalid stroke schema for "${ch}"`)
  }
  if (parsed.strokes.length === 0 || parsed.strokes.length !== parsed.medians.length) {
    throw new Error(`Stroke/median mismatch for "${ch}": ${parsed.strokes.length} vs ${parsed.medians.length}`)
  }
}

const HSK3_SETS = [
  { id: 'hsk3-1', levelTag: 'n1', coverChar: '一', titleVi: 'HSK 1', titleEn: 'HSK 1 (3.0)', descVi: 'Từ vựng nền tảng HSK 3.0 bậc 1' },
  { id: 'hsk3-2', levelTag: 'n2', coverChar: '学', titleVi: 'HSK 2', titleEn: 'HSK 2 (3.0)', descVi: 'Từ vựng HSK 3.0 bậc 2' },
  { id: 'hsk3-3', levelTag: 'n3', coverChar: '说', titleVi: 'HSK 3', titleEn: 'HSK 3 (3.0)', descVi: 'Từ vựng HSK 3.0 bậc 3' },
  { id: 'hsk3-4', levelTag: 'n4', coverChar: '经', titleVi: 'HSK 4', titleEn: 'HSK 4 (3.0)', descVi: 'Từ vựng HSK 3.0 bậc 4' },
  { id: 'hsk3-5', levelTag: 'n5', coverChar: '建', titleVi: 'HSK 5', titleEn: 'HSK 5 (3.0)', descVi: 'Từ vựng HSK 3.0 bậc 5' },
  { id: 'hsk3-6', levelTag: 'n6', coverChar: '议', titleVi: 'HSK 6', titleEn: 'HSK 6 (3.0)', descVi: 'Từ vựng HSK 3.0 bậc 6' },
  { id: 'hsk3-7-9', levelTag: 'n7', coverChar: '鼎', titleVi: 'HSK 7–9', titleEn: 'HSK 7–9 (3.0)', descVi: 'Từ vựng nâng cao HSK 3.0 bậc 7–9' },
]

const HSK2_SETS = [
  { id: 'hsk2-1', levelTag: 'o1', coverChar: '好', titleVi: 'HSK 1 (2.0)', titleEn: 'HSK 1 (2.0)', descVi: 'Từ vựng HSK 2.0 bậc 1' },
  { id: 'hsk2-2', levelTag: 'o2', coverChar: '忙', titleVi: 'HSK 2 (2.0)', titleEn: 'HSK 2 (2.0)', descVi: 'Từ vựng HSK 2.0 bậc 2' },
  { id: 'hsk2-3', levelTag: 'o3', coverChar: '极', titleVi: 'HSK 3 (2.0)', titleEn: 'HSK 3 (2.0)', descVi: 'Từ vựng HSK 2.0 bậc 3' },
  { id: 'hsk2-4', levelTag: 'o4', coverChar: '倍', titleVi: 'HSK 4 (2.0)', titleEn: 'HSK 4 (2.0)', descVi: 'Từ vựng HSK 2.0 bậc 4' },
  { id: 'hsk2-5', levelTag: 'o5', coverChar: '宽', titleVi: 'HSK 5 (2.0)', titleEn: 'HSK 5 (2.0)', descVi: 'Từ vựng HSK 2.0 bậc 5' },
  { id: 'hsk2-6', levelTag: 'o6', coverChar: '谨', titleVi: 'HSK 6 (2.0)', titleEn: 'HSK 6 (2.0)', descVi: 'Từ vựng HSK 2.0 bậc 6' },
]

function compactEntry(e, hwSet) {
  const form = e.f?.[0] ?? {}
  const traditional = form.t || e.s
  const pinyinDisplay = form.i?.y || ''
  const pinyinNumbered = form.i?.n || ''
  const meaningEn = Array.isArray(form.m) ? form.m.slice(0, 3).join('; ') : ''
  const simpChars = Array.from(e.s)
  const tradChars = Array.from(traditional)
  const simpOk = simpChars.every((c) => hwSet.has(c))
  const tradOk = tradChars.every((c) => hwSet.has(c))

  return {
    id: `hsk-${e.s}`,
    s: e.s,
    t: traditional,
    y: pinyinDisplay,
    n: pinyinNumbered,
    m: meaningEn,
    r: e.r || '',
    q: typeof e.q === 'number' ? e.q : 999999,
    l: Array.isArray(e.l) ? e.l : [],
    cs: simpOk ? 1 : 0,
    ct: tradOk ? 1 : 0,
  }
}

async function main() {
  await mkdir(CHAR_OUT_DIR, { recursive: true })
  await mkdir(HSK_OUT_DIR, { recursive: true })
  await mkdir(PACK_OUT_DIR, { recursive: true })

  const rawHsk = JSON.parse(await readFile(HSK_SRC, 'utf8'))
  const hwFiles = await readdir(HW_DIR)
  const hwSet = new Set(hwFiles.filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)))

  // Collect all unique Hanzi glyphs used by Simplified & Traditional forms
  const neededChars = new Set()
  for (const e of rawHsk) {
    for (const c of Array.from(e.s)) {
      if (hwSet.has(c)) neededChars.add(c)
    }
    const trad = e.f?.[0]?.t
    if (trad) {
      for (const c of Array.from(trad)) {
        if (hwSet.has(c)) neededChars.add(c)
      }
    }
  }

  // Copy & validate missing stroke JSONs into public/data/characters/
  const existingChars = new Set(
    (await readdir(CHAR_OUT_DIR)).filter((f) => f.endsWith('.json') && f !== 'manifest.json').map((f) => f.slice(0, -5)),
  )
  let copiedCount = 0
  let totalStrokeBytes = 0

  const sortedChars = Array.from(neededChars).sort((a, b) => (a.codePointAt(0) ?? 0) - (b.codePointAt(0) ?? 0))
  for (const ch of sortedChars) {
    const src = path.join(HW_DIR, `${ch}.json`)
    const dest = path.join(CHAR_OUT_DIR, `${ch}.json`)
    const buf = await readFile(src)
    totalStrokeBytes += buf.byteLength
    if (!existingChars.has(ch)) {
      const parsed = JSON.parse(buf.toString('utf8'))
      validateStrokeJson(ch, parsed)
      await copyFile(src, dest)
      copiedCount += 1
    }
  }

  // Build compact full lexicon sorted by frequency rank then simplified
  const lexicon = rawHsk
    .map((e) => compactEntry(e, hwSet))
    .sort((a, b) => a.q - b.q || a.s.localeCompare(b.s, 'zh-Hans-CN'))

  const lexiconBuf = Buffer.from(JSON.stringify(lexicon), 'utf8')
  const lexiconPath = path.join(HSK_OUT_DIR, 'lexicon-all.json')
  await writeFile(lexiconPath, lexiconBuf)

  // Build individual HSK set packs
  const catalogSets = []
  const allDefs = [
    ...HSK3_SETS.map((d) => ({ ...d, standard: 'hsk3' })),
    ...HSK2_SETS.map((d) => ({ ...d, standard: 'hsk2' })),
  ]

  for (const def of allDefs) {
    const entries = lexicon
      .filter((item) => item.l.includes(def.levelTag))
      .sort((a, b) => a.q - b.q || a.s.localeCompare(b.s, 'zh-Hans-CN'))

    const fileName = `${def.id}.json`
    const fileBuf = Buffer.from(JSON.stringify(entries), 'utf8')
    await writeFile(path.join(HSK_OUT_DIR, fileName), fileBuf)

    catalogSets.push({
      id: def.id,
      standard: def.standard,
      levelTag: def.levelTag,
      coverChar: def.coverChar,
      titleVi: def.titleVi,
      titleEn: def.titleEn,
      descVi: def.descVi,
      count: entries.length,
      simpCompleteCount: entries.filter((x) => x.cs === 1).length,
      tradCompleteCount: entries.filter((x) => x.ct === 1).length,
      dataUrl: `/data/hsk/${fileName}`,
      bytes: fileBuf.byteLength,
      sha256: sha256Hex(fileBuf),
    })
  }

  const hskCatalog = {
    catalogVersion: '1.0.0',
    source: 'drkameleon/complete-hsk-vocabulary (MIT) + hanzi-writer-data / Make Me a Hanzi (Arphic Public License)',
    generatedAt: new Date().toISOString(),
    totals: {
      lexiconEntries: lexicon.length,
      uniqueStrokeGlyphs: sortedChars.length,
      strokeTotalBytes: totalStrokeBytes,
      simpCovered: lexicon.filter((x) => x.cs === 1).length,
      tradCovered: lexicon.filter((x) => x.ct === 1).length,
    },
    lexicon: {
      dataUrl: '/data/hsk/lexicon-all.json',
      bytes: lexiconBuf.byteLength,
      sha256: sha256Hex(lexiconBuf),
    },
    sets: catalogSets,
  }

  await writeFile(path.join(HSK_OUT_DIR, 'hsk-catalog.json'), JSON.stringify(hskCatalog, null, 2), 'utf8')

  console.log(`HSK ETL complete:`)
  console.log(`  Lexicon entries : ${lexicon.length} (${(lexiconBuf.byteLength / 1024 / 1024).toFixed(2)} MB)`)
  console.log(`  Unique glyphs   : ${sortedChars.length} (copied ${copiedCount} new files, ${(totalStrokeBytes / 1024 / 1024).toFixed(2)} MB total)`)
  console.log(`  HSK sets built  : ${catalogSets.length} (HSK 3.0 x7 + HSK 2.0 x6)`)
  console.log(`  Simp coverage   : ${hskCatalog.totals.simpCovered}/${lexicon.length}`)
  console.log(`  Trad coverage   : ${hskCatalog.totals.tradCovered}/${lexicon.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
