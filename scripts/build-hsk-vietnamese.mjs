import fs from 'fs'

const { readFile, writeFile } = fs.promises

const stripTone = (value) => value
  .replace(/[üÜ]/gu, 'v')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[1-5]/g, '')
  .toLowerCase()
  .trim()

async function main() {
  const [sourcePath, outputPath = 'public/data/hsk/meaning-vi.json'] = process.argv.slice(2)
  if (!sourcePath) {
    throw new Error('Usage: node scripts/build-hsk-vietnamese.mjs <path-to-CVDICT.u8> [output-path]')
  }

  const source = await readFile(sourcePath, 'utf8')
  const byIdentity = new Map()
  for (const line of source.split(/\r?\n/u)) {
    if (!line || line.startsWith('#')) continue
    const match = line.match(/^(.+?)\s+(.+?)\s+\[([^\]]+)\]\s+\/(.*)\/$/u)
    if (!match) continue
    const [, traditional, simplified, pinyin, rawMeanings] = match
    const meanings = rawMeanings.split('/').map((value) => value.trim()).filter(Boolean)
    if (!meanings.length) continue
    const key = `${simplified}\t${traditional}\t${stripTone(pinyin)}`
    if (!byIdentity.has(key)) byIdentity.set(key, meanings[0].replace(/；?LT:.*/u, '').trim())
  }

  const hskFiles = [
    'hsk2-1', 'hsk2-2', 'hsk2-3', 'hsk2-4', 'hsk2-5', 'hsk2-6',
    'hsk3-1', 'hsk3-2', 'hsk3-3', 'hsk3-4', 'hsk3-5', 'hsk3-6', 'hsk3-7-9',
  ]
  const translations = {}
  let matched = 0
  let total = 0
  for (const setId of hskFiles) {
    const entries = JSON.parse(await readFile(`public/data/hsk/${setId}.json`, 'utf8'))
    for (const entry of entries) {
      total += 1
      const key = `${entry.s}\t${entry.t}\t${stripTone(entry.y)}`
      const meaning = byIdentity.get(key)
      if (meaning) {
        translations[`${entry.id}|${entry.y.toLowerCase().trim().replace(/\s+/gu, ' ')}`] = meaning
        matched += 1
      }
    }
  }

  // HSK 3.0 lists 个 with the less common gě reading in 自个儿. Keep that
  // context explicit so it is not presented as the ordinary classifier 个.
  translations['hsk-个|gě'] = 'dùng trong 自个儿 (mình; bản thân, khẩu ngữ miền Bắc Trung Quốc)'

  const output = {
    source: 'CVDICT by Phong Phan, CC BY-SA 4.0; https://github.com/ph0ngp/CVDICT',
    generatedAt: new Date().toISOString(),
    matched,
    total,
    meanings: translations,
  }
  await writeFile(outputPath, `${JSON.stringify(output)}\n`, 'utf8')
  console.log(`Matched ${matched}/${total} HSK entries. Wrote ${outputPath}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
