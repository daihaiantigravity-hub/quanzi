# Third-Party Notices & Data Sources

MíngQuán 全字 keeps static third-party dependencies, stroke data, and vocabulary packs clearly separated from user progress (`quanzi-db`).

## Bundled Runtime Libraries
- **React / React DOM** — MIT License
- **React Router** — MIT License
- **Zustand** — MIT License
- **Dexie.js** — Apache License 2.0
- **Hanzi Writer** (`hanzi-writer`) — MIT License (https://hanziwriter.org/)
- **Lucide React** — ISC License
- **i18next / react-i18next** — MIT License
- **Zod** — MIT License
- **date-fns** — MIT License
- **Tailwind CSS / clsx / tailwind-merge** — MIT License

## Stroke Data (`public/data/characters/`)
- **Source**: `hanzi-writer-data` (derived from **Make Me a Hanzi** `graphics.txt`).
- **License**: Arphic Public License (graphics data) — verify full upstream notice from https://github.com/skishore/makemeahanzi/blob/master/COPYING and `node_modules/hanzi-writer-data` before any public redistribution.
- **Scope**:
  - Starter pack (`public/data/packs/starter-core-v1.json`): 20 curated glyphs for offline core verification.
  - Full HSK glyph coverage (`public/data/characters/`): 4,198 unique verified glyphs (covering 100% of Simplified HSK 1–9 and 99.2% of Traditional HSK 1–9).

## HSK Vocabulary & Dictionary Data (`public/data/hsk/`)
- **Source**: [`drkameleon/complete-hsk-vocabulary`](https://github.com/drkameleon/complete-hsk-vocabulary) (stored locally at `data-sources/complete-hsk-vocabulary/complete.min.json`, license copy at `data-sources/complete-hsk-vocabulary/LICENSE`).
- **License**: MIT License — Copyright (c) 2026 Yanis Zafirópulos.
- **Upstream English definitions**: derived from **CC-CEDICT** (Creative Commons Attribution-ShareAlike 4.0 International — CC BY-SA 4.0, https://www.mdbg.net/chinese/dictionary?page=cc-cedict).
- **Scope**: 11,470 vocabulary entries spanning **HSK 3.0** (`1–6`, `7–9`) and **HSK 2.0** (`1–6`). Generated deterministically via `scripts/build-hsk-packs.mjs` with SHA-256 checksums in `public/data/hsk/hsk-catalog.json`.
- **Vietnamese meanings & Sino-Vietnamese readings**: Curated starter fixture entries inside `src/data/lexiconFixture.ts` solely for the 20 starter glyphs and sample words (`你好`, `谢谢`, `謝謝`, `世界`). HSK entries currently carry English definitions from CC-CEDICT via `complete-hsk-vocabulary`; full Vietnamese dictionary packs are not yet bundled.
