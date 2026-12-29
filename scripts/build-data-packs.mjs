import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SRC_DIR = path.join(ROOT, 'node_modules', 'hanzi-writer-data')
const CHAR_OUT_DIR = path.join(ROOT, 'public', 'data', 'characters')
const PACK_OUT_DIR = path.join(ROOT, 'public', 'data', 'packs')

// Deterministic, strictly sorted list of verified local fixtures (PR4-PR6 F01/F03/F05/F06/rules).
// Note: These are verified starter fixtures — NOT a complete HSK catalog.
const STARTER_CHARS = [
  '一', '三', '上', '世', '人', '你', '十', '同', '国', '大',
  '好', '学', '學', '小', '尚', '永', '界', '行', '谢', '謝',
].sort((a, b) => (a.codePointAt(0) ?? 0) - (b.codePointAt(0) ?? 0))

const M2_CHARS = ['一', '十', '人', '大', '好', '你', '永', '国', '学', '謝']

function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

function validateStrokeJson(ch, parsed) {
  if (!Array.isArray(parsed.strokes) || !Array.isArray(parsed.medians)) {
    throw new Error(`Invalid stroke schema for "${ch}": missing strokes or medians array`)
  }
  if (parsed.strokes.length === 0 || parsed.strokes.length !== parsed.medians.length) {
    throw new Error(
      `Stroke/median count mismatch for "${ch}": ${parsed.strokes.length} vs ${parsed.medians.length}`,
    )
  }
  for (const s of parsed.strokes) {
    if (typeof s !== 'string' || s.trim().length === 0) {
      throw new Error(`Invalid stroke path string for "${ch}"`)
    }
  }
  for (const m of parsed.medians) {
    if (!Array.isArray(m) || m.length < 2) {
      throw new Error(`Invalid median polyline for "${ch}"`)
    }
    for (const pt of m) {
      if (!Array.isArray(pt) || pt.length < 2 || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) {
        throw new Error(`Non-finite median coordinate for "${ch}"`)
      }
    }
  }
}

async function main() {
  await mkdir(CHAR_OUT_DIR, { recursive: true })
  await mkdir(PACK_OUT_DIR, { recursive: true })

  const starterArtifacts = []
  const charMeta = []
  let totalBytes = 0

  for (const ch of STARTER_CHARS) {
    const src = path.join(SRC_DIR, `${ch}.json`)
    const dest = path.join(CHAR_OUT_DIR, `${ch}.json`)
    const rawBuf = await readFile(src)
    const parsed = JSON.parse(rawBuf.toString('utf8'))
    validateStrokeJson(ch, parsed)
    await copyFile(src, dest)

    const codePoint = `U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`
    const hash = sha256Hex(rawBuf)
    totalBytes += rawBuf.byteLength

    charMeta.push({
      char: ch,
      codePoint,
      file: `${ch}.json`,
      strokeCount: parsed.strokes.length,
      medianCount: parsed.medians.length,
      byteSize: rawBuf.byteLength,
      sha256: hash,
    })

    starterArtifacts.push({
      path: `/data/characters/${encodeURIComponent(ch)}.json`,
      char: ch,
      bytes: rawBuf.byteLength,
      sha256: hash,
    })
  }

  // Keep manifest.json backward-compatible with M2 test expectation (exact 10 M2 entries)
  const m2Entries = M2_CHARS.map((ch) => charMeta.find((e) => e.char === ch)).filter(Boolean)
  const m2Manifest = {
    source: 'hanzi-writer-data (Make Me a Hanzi)',
    license: 'Arphic Public License / MIT wrapper (see THIRD_PARTY_NOTICES.md)',
    dataVersion: 'starter-v1',
    characters: m2Entries,
  }
  await writeFile(path.join(CHAR_OUT_DIR, 'manifest.json'), JSON.stringify(m2Manifest, null, 2), 'utf8')

  // Full deterministic starter pack manifest with SHA-256 checksums for PR5 offline verification
  const packManifest = {
    packId: 'starter-core',
    version: '1.0.0',
    minAppVersion: '0.1.0',
    sourceIds: ['hanzi-writer-data'],
    titleVi: 'Gói khởi đầu (20 chữ đã xác minh)',
    descriptionVi:
      'Gồm 10 chữ M2, các cặp giản/phồn (学/學, 谢/謝), ví dụ bút thuận (三, 同, 小), từ ghép (你好, 世界) và đồng âm (上, 尚, 行). Chưa bao gồm kho HSK đầy đủ.',
    totalBytes,
    artifactCount: starterArtifacts.length,
    artifacts: starterArtifacts,
  }
  await writeFile(
    path.join(PACK_OUT_DIR, 'starter-core-v1.json'),
    JSON.stringify(packManifest, null, 2),
    'utf8',
  )

  const catalog = {
    catalogVersion: '1.0.0',
    note: 'Chỉ công bố gói dữ liệu đã kiểm duyệt cục bộ. Không tự tạo danh mục HSK giả.',
    packs: [
      {
        packId: packManifest.packId,
        version: packManifest.version,
        titleVi: packManifest.titleVi,
        descriptionVi: packManifest.descriptionVi,
        manifestPath: '/data/packs/starter-core-v1.json',
        totalBytes: packManifest.totalBytes,
        glyphCount: packManifest.artifactCount,
        status: 'bundled',
        license: 'Arphic Public License (Make Me a Hanzi graphics via hanzi-writer-data)',
      },
    ],
  }
  await writeFile(path.join(ROOT, 'public', 'data', 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf8')

  console.log(`Built starter-core pack: ${STARTER_CHARS.length} verified glyphs, ${totalBytes} bytes.`)
  console.log(`SHA-256 manifest written to public/data/packs/starter-core-v1.json`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
