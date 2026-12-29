# Third-Party Notices & Data Sources

Quánzì 全字 keeps static third-party dependencies and stroke data clearly separated from user progress (`quanzi-db`).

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

## Bundled Starter Stroke Data (`public/data/characters/`)
- **Source**: `hanzi-writer-data` (derived from **Make Me a Hanzi** `graphics.txt`).
- **License**: Arphic Public License (graphics data) — verify full upstream notice from https://github.com/skishore/makemeahanzi/blob/master/COPYING and `node_modules/hanzi-writer-data` before any public redistribution.
- **Scope**: 20 verified starter glyphs (`一, 三, 上, 世, 人, 你, 十, 同, 国, 大, 好, 学, 學, 小, 尚, 永, 界, 行, 谢, 謝`). This is **NOT** a full HSK vocabulary or CC-CEDICT dictionary distribution.
- **Vietnamese meanings & Sino-Vietnamese readings**: Curated starter fixture entries inside `src/data/lexiconFixture.ts` solely for the verified starter glyphs and sample words (`你好`, `谢谢`, `謝謝`, `世界`). Full CC-CEDICT / Vietnamese dictionary packs are **not** bundled or claimed complete.
