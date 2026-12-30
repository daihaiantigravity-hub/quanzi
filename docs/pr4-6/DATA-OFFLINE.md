# PR5 phụ lục — Data architecture, license, migration & offline

Đây là hợp đồng đề xuất, path và tên DB phải khớp repo thực. Cùng [PR4](PR4.md), [PR5](PR5.md). Vẫn Vite + React/TS, Tailwind/SCSS, IndexedDB (Dexie nếu hiện đang dùng). Không thêm account hoặc backend bắt buộc.

## D1. Hai tầng dữ liệu

| Layer | Nguồn | Kiểu lưu | Version |
|---|---|---|---|
| Static vocab/lexicon/medians | licensed source → ETL offline → artifacts | public/data/catalog.json, data/packs/*, cache versioned | sourceVersion + packVersion + contentHash |
| Dynamic | input, notes, settings, progress/attempts, user collections | IndexedDB stores & migrations; small bootstrap prefs nếu cần | schemaVersion + revision |
| Derived | Search index, counters, joins cache | build artifact or Worker/IndexedDB rebuildable; không authoritative | indexVersion/dataVersion |

### Identities

- canonical lexical entry = stable source ID nếu có; nếu upstream không ổn định thì registry mapping deterministic normalized simp/trad+pinyin+disambiguating sense; **không hash definition** vì nghĩa sửa; lưu alias/migration map. Id immutable khi rename/set regroup.
- Card identity = lexical entry (glyph-only card có glyph entry ID riêng) + script track khi glyph sequence thực sự khác. Với 你好 giản/phồn cùng glyph sequence, cùng cardId. Với 学 vs 學, 谢谢 vs 謝謝, hai track khác nhau để không coi biết viết dạng này là biết dạng kia. Mapping source phải đủ chắc; nếu không, tách entry và yêu cầu chọn. Từ nhiều nghĩa chọn reading/sense, cùng glyph/pinyin có thể chia một writing card và list nghĩa nếu không đổi prompt; nếu không thể map, tách card. Không collapse đồng âm khác glyph. Custom set nhập từ chưa có dictionary tạo stable customEntryId; sau khi map dictionary hỏi xác nhận chuyển alias (merge metadata; không tự promote).

```ts
type Script = 'simplified' | 'traditional';
type Card = {
  cardId: string; entryId: string; script: Script | 'shared';
  glyphs: string[]; pinyin?: string; meanings: Array<{ locale: 'vi'|'en', text: string, sourceId: string }>;
  strokeCoverage: 'complete'|'partial'|'none'; dataVersion: string;
};
type LexiconEntry = {
  entryId: string; simplified: string; traditional: string;
  pinyinNumbered: string; pinyinDisplay: string; senseIds: string[];
  sourceId: string; sourceRevision: string; mappingVerified: boolean;
};
type DeckManifest = {
  deckId: string; title: string; taxonomy: string; version: string;
  sourceId: string; cardIds: string[]; coverage: { total: number, writable: number };
};
type PackManifest = {
  packId: string; version: string; minAppVersion: string;
  artifacts: { path: string, bytes: number, sha256: string }[];
  sourceIds: string[]; totalBytes: number; indexVersion?: string;
};
```

Example fixture: entry hello -> card shared [你,好], two decks can point to same cardId. entry thanks -> card simplified [谢,谢] and traditional [謝,謝], each independent SRS. Store repeated glyph positions, not Set. If glyph has multiple regional stroke variants, track dataVersion/variantId pinned in session; do not switch mid-card. Changing script in Settings affects future queue only; current session retains old script with notice and explicit restart option.

### User stores (extend PR2 rather than recreate)

| Store | key/index | Constraint |
|---|---|---|
| itemProgress | cardId; phase+nextReviewAt, level | transition function PR4, revision, timestamps valid |
| attempts | [sessionId+attemptId]; studyDay, cardId, committedAt | immutable; mode, per-stage/glyph mistakes/hints, outcome; old itemId alias |
| sessions/drafts | sessionId; updatedAt | queue snapshot, dataVersion, script, revision, no duplicate attempt grants |
| dayLedger/goals | studyDay / goalId | day snapshot quota, achievement derive; timezone pinned |
| decksCustom | deckId, parentId | title, coverId optional |
| memberships | [deckId+cardId]; deckId+order | unique, order stable |
| folders | folderId; parentId | root reserved, no cycles or invalid FK |
| customEntries/overrides | entryId / [entryId+locale] | plain text/source; do not edit source |
| known declarations (or itemProgress fields) | cardId | source manual/import, timestamp, no overwrite learned |
| preferences / blobCovers | key, blobId | schema validation; max bytes |
| packRegistry | [packId+version], activeVersion | rebuildable static install status, not exported except reference metadata |

Search schema includes cardId/entryId plus normalized pinyin, hanzi, meaning tokens. Store supported metadata only; avoid full vector data in user DB. Derived indexes rebuild when data version changes, not on every keypress.

## D2. Provenance and ingestion gate

| Source candidate | Status / required handling |
|---|---|
| Hanzi Writer library/data or Make Me a Hanzi | Use official version pinned; custom local loader. Library and data licenses may differ. Make Me a Hanzi separates dictionary.txt (LGPL v3+) and graphics.txt (Arphic Public License). Preserve required notices and original license for actual artifact; audit derivative distribution. |
| CC-CEDICT | Official site states CC BY-SA 4.0. Download authorized release, attribute and fulfill applicable share-alike for adapted dictionary. Keep dictionary sourced separately from app UI code. Parser supports actual source format, validate samples for v1/v2. |
| HSK current / legacy / handwriting | Source candidate official syllabus or licensed third party. Verify exact release dates, table rights and scope, record totals/level membership, handwriting vs vocabulary. Do not treat Zishu counts or screenshots as reusable dataset. No verified license/data supplied here; release gate. |
| Vietnamese / Hán Việt / radicals | Need licensed data or original curated translations with attribution and review. Do not auto publish machine translation as verified, scrape proprietary dictionaries, or claim full coverage. Show EN fallback or “Chưa có nghĩa Việt” and source. |
| CJK fonts / icons | Use own/authorized assets, pin font licenses, subset where permitted, fallback system locally. No CDN dependency for offline completion. |

Official reference links checked 29/12/2026: [Make Me a Hanzi COPYING](https://github.com/skishore/makemeahanzi/blob/master/COPYING), [CC-CEDICT licensing/download](https://cc-cedict.org/editor/editor.php?handler=Download), [Hanzi Writer docs / local loader](https://hanziwriter.org/docs.html), [MDN Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache). These are engineering source checks, not legal certification. Verify actual dependency/data licenses before distribution; keep `THIRD_PARTY_NOTICES` and relevant license text in app and packs. Do not reuse Zishu data/assets unless independently authorized.

ETL jobs (recommend `scripts/data/*`):
1. Fetch only authorized pinned sources into build cache (never runtime scrape), checksum file, license metadata/source URL/revision/date.
2. Parse dictionary to normalized entry registry; reject malformed lines, track reasons, collision report. Map vocab cards to dictionary entry or unresolved, validate script/glyph coverage.
3. Validate each stroke file: JSON, strokes[] path string, medians[] coordinate pairs, same count nonzero, finite bounded points, no arbitrary markup/scripts; use the engine's actual coordinate system and loader adapter. Missing -> flag, not invented stroke. Data per glyph code point encoded path or safe key file; no path traversal.
4. Build manifests and index shards, deterministically sorted. Report source ID, expected actual counts per deck, duplicate removal, missing glyph/meaning, homographs, verified/unresolved, stroke schema version. Use fixture golden sample.
5. Pack artifacts output separate from JS bundle, verify hash in CI, build reproducible (two runs same source checksums same artifacts), document licenses and coverage. Pin min app/engine version. Artifact max bytes chunked; report size budget, don't prefetch entire dictionary blindly.

## D3. Backup model and compatibility

```json
{
  "format": "quanzi-backup",
  "schemaVersion": 1,
  "appVersion": "example",
  "exportedAt": 1798531200000,
  "studyTimeZone": "Asia/Ho_Chi_Minh",
  "packRefs": [{"packId":"fixture", "version":"1"}],
  "data": {
    "settings": {}, "goals": [], "dayLedger": [], "itemProgress": [],
    "attempts": [], "sessions": [], "drafts": [], "customEntries": [],
    "customDecks": [], "memberships": [], "folders": [], "overrides": [], "covers": []
  }
}
```

Example only; schemaVersion must follow actual PR2 export if exists. Specify separate DB schema and backup format versions; never equate them. Encode blob optional base64 metadata type, bounds (count/bytes) before decoding. Validate with current schema library or explicit parser (no coercion of invalid times). Bounds: payload 20 MiB, record count 100k total as initial cap, strings length constrained by type, valid timezone and timestamps in reasonable epoch range (negative/nonfinite invalid; if source claims future progress warn/reject according to schema), levels 0..6, valid states, session queue positions unique, card IDs may repeat for intentional relearn/Endless with distinct attempt IDs, attempt IDs composite unique and linked or explicitly archived. Ensure `needsRelearn` references real attempt; no unknown mode; no contradictory learned state. Derived values not trusted. Existing learners with future schedule import as-is; don't recalculate time from import date.

If migration old>new: pure step-by-step vN→vN+1, fixture validation before/after, keep fields and alias map; schema unsupported => reject without DB mutations. Backup old version missing fields defaults only when unambiguous; otherwise show report and reject or request explicit user choice. Export/import same dataset hash and normalized user records should match except environment-specific fields/metadata. If source pack unavailable, maintain progress with orphaned cardId stub; block practice with recovery CTA, not drop references.

Migration of DB: increment version via upgrade in transaction; never delete user DB as recovery. If older tabs block IDB upgrade, explain close other tabs. Post-check counts, compare hashed canonical normalized user records, rollback/recovery export. User store changes must be atomic and revision checked, packRegistry unaffected by restore. On app upgrade, old session pins version; if unavailable require safe restart current glyph without granting grade. No telemetry by default.

## D4. Offline design and acceptance

### Shell and static cache

- Production manifest (app name MíngQuán, standalone, scoped start_url, local licensed icons 192/512 & maskable, distinct brand theme); SW registration only production/test build. Use existing vite-plugin-pwa/Workbox if already installed or audited alternative. SPA navigation fallback to app shell for known in-app routes, exclude assets/API/data requests so missing JSON never returns HTML.
- Precache hashed shell JS/CSS/icons/local fonts/minimal starter metadata/fixture data; cache version chosen by build. No runtime CDN for app or installed content (Hanzi Writer docs default loading is CDN; override charDataLoader with own same-origin versioned loader). User action downloads pack shards; cache immutable paths or fetch verify. Core shell installed only after all required precache success; app checks controller and actual manifest entries, not JSON counts. HTTP failure must not be stored as usable.
- Cache static assets only; IDB owns user data. Storage persistence request optional after user engagement, show outcome; browser quotas/eviction outside app control. No guarantee permanent offline after browser clear or incognito. Check estimate if available, preflight capacity, handle quota exceptions.
- Pack algorithm: acquire install lock → staging cache for packId/version → fetch all declared artifacts using abort/cancel → verify length/SHA256/schema and content type → atomically update registry active pointer in IDB only after full check → read by active version; if failure delete staging or resume safely. Cache Storage not transaction-coupled with IDB: validate actual files on registry read, missing mark broken; no use partial version. On upgrade keep prior active until confirmation, keep pinned versions (sessions). GC only versions not pointed by active or pin; don't clear all caches indiscriminately. Startup cleanup staging with no active writer, repair stale registry. No external data requests in offline mode unless user opts online recovery.
- New SW waiting while writing: show update available, apply when safe after durable checkpoint (not mid attempt). App version and manifest compatibility check, migrate without reset; reload when user accepts. Test both old and new cache transitions. Avoid calling skipWaiting blindly. 

### UX states and flow

| State | What to display | Action |
|---|---|---|
| App shell not ready / SW unsupported | “Chưa thể cài ngoại tuyến trên trình duyệt này” | Learn online; retry supported environment |
| Core ready and limited packs | “Ứng dụng đã lưu · 2 gói đã tải” (count verified) | Show manage downloads |
| Downloading | percent by bytes verified (or indeterminate), pack name, cancel | Retry after fail, preserve previous version |
| Ready offline | actual installed data only, “Đang ngoại tuyến” | Practice and dictionary in downloaded packs; commit locally |
| Missing / corrupt / evicted | pack/character named, affected items and blocking state | Download when online; no false “all caught up” |
| Quota insufficient | bytes needed/available estimate, explain | Remove unpinned pack; keep progress |
| Update required | old version active, new version or compatible app needed | Pause/resume, update explicit |
| Install supported / installed | button if beforeinstallprompt available; instructions when not; installed hide | Don't claim installation before event |

### Production test protocol

Use same-origin `npm run build` + preview/serve on localhost or HTTPS staging (actual scripts depend repo). Fresh browser profile, no old SW, wait activated **and controlled**, download fixture + dictionary shard, verify registry and files. Disable all network (Playwright context offline + network logs; physical airplane mode on tablet optional), close tab, reopen URL within same browser storage context, navigate Home→Sets→group→Learn, write/chốt, F5, check Progress, query dictionary. Attempt uninstalled pack -> proper blocked; back online recover. Browser context close destroys storage in many automation setups; for restart actually use persistent context/profile (do not infer from new incognito). Test direct deep link and cold reload in offline, update interruption and quota/corrupt asset mock; inspect requested URLs and SW/cache status. Install smoke on supported Chrome/Edge and Android, iOS/Safari availability separate. Test data survives removing offline pack. T69–72. No “offline all HSK/dictionary” claim unless every advertised pack passed.
