# PR5 — Thư viện chữ, từ điển, bộ riêng, backup và PWA

P1 · 9–15 ngày đề xuất, không gồm kiểm duyệt nội dung lớn. [Ảnh V05–V10](VISUAL.md), [Data/Offline](DATA-OFFLINE.md), [Test T49–T72](TESTS.md). Điểm chặn: PR4 contract và DB migration đã ổn định; không làm nặng bundle khi phát triển HSK.

## 5.1. Phạm vi màn hình

| ID | Baseline MíngQuán | Behavior quan sát ở Zishu | Yêu cầu mới |
|---|---|---|---|
| C01 | Bộ chữ chỉ M2, banner hẹn Phase 06 | Built-in/Custom, HSK 1–6, mở nhóm, tìm thêm bộ | Catalog theo loại, version, trạng thái tải, tiến độ, bộ mở gần đây |
| C02 | Chưa thấy tìm từ | Home Search Characters, lọc đã học, ni hao về 你好 và entry khác | Search local, query đa dạng, ranking, chọn luyện / thêm vào bộ, giữ truy vấn |
| C03 | Chưa thấy bộ riêng | Custom có Create Folder / Create Set, tên và Characters/Words; Add/Remove; Rename/Delete/Mark All | CRUD có preview, phân tích trùng/thiếu nét, thư mục, chuyển bộ, xóa có xác nhận |
| C04 | Chưa thấy khai báo đã biết hàng loạt | Mark as Learned → Import Text / CSV/TSV | Preview trước commit, mapping từ vs chữ, giữ lịch thẻ đã học, không cộng goal |
| C05 | Chưa thấy backup thực | Data Backup, Download, Copy as text, Choose File, Paste text, Danger Zone | Backup portable, validation, preview, atomic restore, báo lỗi an toàn, reset riêng |
| C06 | “10/10 JSON” tự gọi offline | Sidebar Install Zishu, mô tả có thể offline | PWA production với danh sách pack, trạng thái offline theo phạm vi, kiểm chứng cold start; không tuyên bố hết kho offline nếu chưa tải |

## 5.2. Danh mục & quản lý gói (C01)

Đường vào đề xuất /sets. Tabs **Thư viện / Bộ của tôi**. Desktop: thanh lọc/search đầu trang, lưới danh mục 2–4 cột; mobile: danh sách/2 cột khi đủ chỗ. Mỗi bộ có tên, loại/cấp, số thẻ thật, học x/y, nút tải/quản lý khi cần. Không lấy số HSK trên ảnh làm dữ liệu. Giữ brand riêng, không dùng bìa Zishu.

- Section: HSK hiện hành (1–6, 7–9 gộp nếu danh mục nguồn như vậy; nếu source phân cấp được thì hiển thị từng level), HSK cũ, viết tay theo chuẩn có nguồn, theo chủ đề, bộ QA nội bộ. Ghi phiên bản/nguồn, phân biệt **từ vựng** và **chữ viết**. Hiện badge “Có thể tải” / “Đã tải” / “Thiếu dữ liệu” / “Cần cập nhật”. Catalog có metadata offline trong shell, nội dung/dictionary index là pack; tải nền có progress/cancel/retry. Không gọi Vercel hay Zishu lấy data được bảo hộ.
- Tìm bộ khác tra từ điển: search danh mục theo tên, loại, level; filter đã tải; pin/unpin bộ vào thư viện cá nhân thay vì xóa tiến độ. Nếu mục chưa tải và offline -> điều hướng quản lý gói, không màn trắng. Nếu phiên đang dùng version cũ, giữ tới khi hoàn tất.
- Mở deck → preview (tối đa 12, tổng cards/x đã biết) → “Xem các nhóm” → danh sách group. Kích thước nhóm mặc định 10, cấu hình 5..30; đổi size không đổi itemId, queue đang chạy giữ snapshot. Nhóm cuối ít hơn thì count thật.
- Vào group → xem pinyin, nghĩa hiển thị, trạng thái mới/đã học/thiếu nét; Learn/Practice theo PR4. Card chưa đủ dữ liệu không thể luyện. Chi tiết nguồn/licenses.
- Mở pack settings để xem dung lượng, phiên bản, coverage nét, update, gỡ tải. Remove pack = xóa static cache, không xóa tiến độ hoặc custom set; chặn nếu version đang được pin cho một session chưa hoàn tất, hoặc yêu cầu đóng phiên có thông báo.

**Nghiệm thu:** T49–52. Không giả danh mục HSK khi mới có mock 10 chữ. Gate release “đủ HSK” đòi audit nguồn, count, checksum, coverage, toàn bộ dataset đã map; nếu nguồn/giấy phép chưa rõ, đánh dấu chưa xuất bản bộ đó.

## 5.3. Tra cứu chữ và từ (C02)

### F5-A · Tìm và luyện

1. Home / tab thư viện → **Tra cứu** (/dictionary?q=...). Ô nhập có clear, lọc “Đã học/đã biết”, chế độ Tất cả/Chữ/Từ nếu cần. Empty hướng dẫn ví dụ “你, nǐ hǎo, ni3 hao3, xin chào”; loading index riêng, không nháy “không có”.
2. Gõ Hanzi, pinyin có/không dấu, số thanh điệu, English, Việt nếu có dataset VI; xử lý IME composition (chỉ gửi khi compositionend), debounce 120 ms (đề xuất), min query 1 ký tự CJK hoặc 2 ký tự Latin. Chỉ Query mới nhất cập nhật kết quả: monotonically increasing requestId + cancellation/ignore; Clear invalidates request cũ.
3. Row kết quả: simplified/traditional badges khi khác, pinyin, 1–2 nghĩa có source, status đã học, missing stroke icon/label. Mặc định exact trước; chỉ hiển thị khoảng 30–50 kết quả mỗi page/virtual list; có count nếu biết chính xác, không hardcode. Không nhét toàn dictionary vào DOM.
4. Chọn 你好 → chi tiết /dictionary/:entryId: hai cách viết khi khác, pinyin, nghĩa, Hán Việt từng chữ nếu có nguồn, cấu tạo/bút thuận từng glyph; CTA “Luyện chữ” mở **Practice** (mặc định không ghi SRS), “Học từ này” mở Learn có xác nhận chính sách PR4, “Thêm vào bộ” dialog chọn bộ hiện có/tạo mới. Không chuyển trực tiếp thành learned chỉ vì tra.
5. Back giữ q, filter, scroll. Reload khôi phục q/filter qua URL; nếu URL có nội dung cá nhân nhạy cảm không tự gửi external analytics. Tìm khi offline dùng index đã tải; nếu thiếu index -> hướng dẫn tải gói khi online, không request CDN ngầm.
6. “Chỉ đã học” = firstLearnedAt/declaredKnown của card identity theo script đang chọn; không lọc từ bằng trạng thái từng glyph. Hanzi + pinyin homograph tách entry theo sense (DATA-OFFLINE). Nếu cùng card nhiều nghĩa, hiển thị nhóm và choice meaningful.
7. Sửa nghĩa riêng: action “Nghĩa ghi chú của tôi” tại entry chi tiết, max 500 chars, plain text (escape), Lưu hoặc Xóa ghi chú -> về source. Không sửa CC-CEDICT hoặc áp dụng nghĩa cho tất cả homograph. Ghi override entryId + locale, cập nhật flashcard reading, index riêng nhỏ nếu muốn tra ghi chú. Không hiển thị ghi chú chứa chữ đích trong Memory (lọc/hide).

### Search contract và UX trạng thái

- Normalize NFC cho chữ, chỉ fold phù hợp cho pinyin/Latin: lower, tone mark→base, tone number→tone normalized; nhận ü/u:/v là cùng âm trong pinyin, không biến u thành ü toàn bộ. Với nghĩa Việt giữ exact diacritics ranking trước, hỗ trợ accent fold thứ hai (đ/ d). Không strip ký tự glyph variant hoặc thay mọi Traditional sang Simplified.
- Ranking: exact Hanzi active script > exact counterpart có mapping confirmed > exact pinyin có tone > exact pinyin không tone > Hanzi/pinyin prefix > term token match trong nghĩa > substring; tie theo nguồn/version/frequency chuẩn (nếu có) rồi entryId. “ni hao” phải ưu tiên đúng 你好 trước từ dài chứa cụm, test homograph, tone.
- Inverted index theo token + sorted prefix; Worker chuẩn bị index, gửi page result và timing; abort stale. Fallback chunked main thread nếu Worker unavailable nhưng vẫn giữ UI responsive. Data source pinned, build index versioned; không fake số lượng entry.
- Nếu zero matches thì nêu truy vấn, CTA thử khác; query invalid/too large -> inline error; lỗi pack/corrupt -> retry. Không diễn giải “không có kết quả” là chữ không tồn tại. Test T53–57.

## 5.4. Bộ riêng và thư mục (C03)

### F5-B · Tạo bộ từ văn bản

Mobile: CTA rõ “Tạo bộ”, secondary “Tạo thư mục”. Dialog desktop / full-height step panel mobile (nếu nội dung dài). Không đặt chung với tìm danh mục. Fields:
- Tên (trim, 1..80 unicode characters); thư mục tùy chọn, mặc định gốc. Cho tên giống ở thư mục khác; trong cùng parent cảnh báo tên trùng và bắt tên khác, compare NFC case-insensitive.
- Chế độ **Từ/cụm từ** (mỗi token ngăn bởi dấu phẩy/，/、/khoảng trắng/xuống dòng, giữ chuỗi chữ liên tiếp thành một card) hoặc **Từng chữ** (tách theo code point/variation sequence Han được hỗ trợ, bỏ separators). Không tự segment đoạn văn tiếng Trung thành từ; hiển thị lựa chọn và preview.
- Ví dụ mode từ: `你好, 一, 一\n世界` → 3 cards (你好,一,世界), duplicate 一 1 lần. Mode từng chữ → 你、好、一、世、界, 5 unique. `谢谢` là một card với hai vị trí 谢 khác nhau khi luyện, một item. Không tự loại repeated glyph trong từ.
- Giới hạn đề xuất 100.000 ký tự text / 5.000 token một import, danh sách preview phân trang 50. Loại blank, báo token mixed Latin/symbol, quá dài (giới hạn 12 glyph/card; có lý do & không silent truncate). Khi có Han mixed với punctuation, cho preview loại bỏ punctuation hoặc giữ token lỗi, không bỏ mơ hồ.
- Bước phân tích đọc dictionary/glyph coverage. Preview “Hợp lệ có thể luyện / Trùng / Chưa đủ nét / Không có nghĩa / Không hợp lệ”. Chữ/từ hợp lệ nhưng thiếu nghĩa vẫn có card (hiện “Chưa có nghĩa”), thiếu nét có thể *lưu nhưng không luyện*, người dùng phải xác nhận trạng thái. Khi nhiều sense, chọn reading/meaning hoặc lưu unresolved card đọc/ghi chú, không tự chọn nghĩa sai; unresolved không làm bài Memory yêu cầu nghĩa.
- Commit atomic deck + memberships + custom entry if needed (source=manual). Không ghi khi Cancel. Race trùng phải unique index (deckId, cardId); ghi đúng count theo commit. Sau save mở deck detail và báo số thêm/bỏ qua/chờ, focus title.

### F5-C · Sửa, move, delete

1. Bộ của tôi → menu bộ: đổi tên, sửa nội dung, chuyển thư mục, đánh dấu tất cả đã biết, xóa. Deck detail có tab danh sách & chỉnh sửa, CTA thêm mục. Add dùng preview giống create; dedup với có sẵn theo cardId. Cho reorder drag + nút lên/xuống keyboard; persist order, groups recompute, session snapshot không đổi.
2. Remove: checkbox từng row/tất cả trong filter, tổng selected rõ; confirm “Xóa X thẻ khỏi bộ; tiến độ học và lịch sử vẫn được giữ”. Nếu bỏ hết, deck empty có CTA thêm. Không xóa toàn dictionary/cardProgress. Nếu item đang nằm trong session snapshot, session tiếp tục hoặc thông báo nhưng không làm mất checkpoint.
3. Rename inline/dialog, validate như create; title update nhưng itemID/deckID không đổi; Cancel không ghi. Delete bộ: hiển thị tên/số card, confirm destructive, giữ mọi progress; recentDecks cleanup. Draft active có thể tiếp tục snapshot với nhãn “Bộ đã xóa”, không crash. Xóa folder không tự xóa tất cả nội dung: mặc định phải chuyển bộ/thư mục con ra parent, rõ số lượng; nếu hỗ trợ cascade, yêu cầu confirm rõ; ưu tiên không cascade.
4. Tạo thư mục: tên + parent; breadcrumb/back; move bộ, move folder, không cho folder vào self/descendant (detect cycle bằng DFS hoặc ancestor check trong transaction); root không xóa. Folder rỗng CTA tạo bộ. Header menu rename/delete/move. Depth tối đa đề xuất 5; validate parent tồn tại và cùng namespace.
5. Cover tùy chọn (ảnh của người dùng) không bắt buộc; local compress và validate image file type/size, không fetch external URL, max input 5 MB, output tối đa 512×512/<500KB, lưu blob có hash, backup có limite; fallback monogram MíngQuán. Không lấy bìa của Zishu. Nếu chưa có upload blob thì chỉ chọn màu/monogram có thật, không mock nút ảnh.
6. Nghiệm thu T58–63; keep Draft/Progress/History. Tất cả thao tác thất bại quota hoặc invalid không thay đổi dữ liệu, không toast thành công giả.

## 5.5. Đánh dấu đã biết hàng loạt (C04)

### F5-D · Import known (KHÁC restore backup)

Profile / Tiến độ → **Chữ/từ tôi đã biết** (ảnh Zishu Mark as Learned). Tùy chọn nhập text hoặc file CSV/TSV; mode từng chữ mặc định nhưng có mode từ với preview. CSV/TSV parse RFC-style có header tùy chọn, BOM UTF-8, quotes, CRLF, chọn cột chứa chữ/từ, không dùng eval/spreadsheet formula; không đọc URL. Giới hạn file 2 MB/5.000 tokens; reject oversized trước parse. Không tự import cột nghĩa/phồn nếu chưa mapping rõ. Preview count already known/no-op, new, missing glyph, invalid/sense unresolved, confirm chính sách: lịch level1 ngày mai nếu khả dụng (thiếu glyph => scheduled nhưng blocked khi đến hạn); không tăng streak, không ghi attempts. Mark all in deck dùng danh sách snapshot, preview same. Commit theo transaction, nếu vượt quota abort. Confirm đóng preview giữ nguyên DB; conflict revalidate. Xóa declaration manual chỉ theo PR4, không erase progress thật.

## 5.6. Backup / restore / reset (C05)

### F5-E · Export file hoặc text

- Profile/Settings → “Dữ liệu & sao lưu”, nêu dữ liệu ở thiết bị/trình duyệt này, gợi ý backup định kỳ. Export file .json (UTF-8) và Copy as text (nếu clipboard unavailable, textarea readonly có Select all). Filename `quanzi-backup-YYYYMMDD-HHmm.json`; có timestamp local+UTC metadata. Không tự tải lên cloud.
- Snapshot transaction readonly nhất quán: settings, goals/dayLedger, item progress, attempts, session drafts/queues, custom entries/sets/folders/overrides, minimal pack references. Không kèm static dictionary/strokes/cache, telemetry, raw pointer stream; có thể có draft free ink được user lựa chọn (PR2); không include transient drawing gesture. Rehydrate data referenced by pack manifest; missing pack hiện trạng thái.
- Hiện summary counts trước export hoặc after ready; “Backup thành công” chỉ khi snapshot serialize thành công và browser tạo download/clipboard success (không khẳng định người dùng đã lưu file vào ổ). Nếu fail -> retry.

### F5-F · Import restore có preview, xác thực, rollback

1. Choose file hoặc paste JSON. Validate giới hạn 20 MiB UTF-8 đề xuất trước parse; block non-JSON, unknown schemaVersion mới hơn, invalid/missing data. Không chấp nhận file CSV như backup. Không gửi file ra ngoài.
2. Parse worker/chunk nếu lớn. Validate schema và invariants ở DATA-OFFLINE, các ID unique, FK, cycles, counts, finite dates, ranges, attempt composite IDs, mode, stage, SRS. Không tin derived goal stats/lịch/hashes sai; rebuild derived theo events hoặc báo invalid. Không convert magic keys `__proto__`/`constructor` vào object map; dùng Map hoặc null prototype. Không render HTML từ data.
3. Preview chi tiết: version, thời điểm xuất, current vs imported counts (học/known/attempts/bộ/setting); pack cần tải lại; mất draft/cover không hỗ trợ; cảnh báo **Thay thế toàn bộ dữ liệu học hiện tại**. Backup merge không trong PR5 vì xung đột tiến độ. Không import silently.
4. Người dùng tải/copy backup hiện tại hoặc xác nhận đã hiểu rủi ro; nút restore destructive tường minh, xác nhận second step. Cancel ở mọi bước pre-commit không ghi gì. Nếu đang có session active, tạm đóng hoặc cancel restore; multi-tab DB lock/revision.
5. Migrate vào staging object/namespace, validate lần nữa; transaction replace chỉ user stores trong scope. Atomic: abort -> DB cũ giữ nguyên. Nếu model hiện có không thể atomic giữa DB khác nhau, chọn generation switching với active pointer trong cùng DB và khả năng rollback; không clear rồi load rời rạc. Sau commit invalidate selectors, notify tabs, rehydrate và kiểm count. Nếu validate post-commit fail thì rollback generation trước; chỉ cleanup sau khi kiểm xong. Không xóa app shell/packs hoặc unrelated browser storage.
6. Hiện kết quả, thời điểm, pack dependency, CTA Tiến độ / Quản lý gói. Nếu user thử file mới hơn app -> hướng dẫn update, không drop trường. Chuẩn hóa lại current time khi đọc lịch, không promote khi import.
7. Reset data là flow riêng ở cuối, pattern nguy hiểm: mô tả mất gì, khuyên backup, nhập QUANZI hoặc tương đương, confirm hai bước và atomic. Không tự reset SW/cache/dataset, ngoại trừ explicit remove offline downloads. Chỉ thử trên QA sandbox DB sạch, tuyệt đối không dùng profile cá nhân.

T66–68: corrupt, future schema, valid old migration, round trip, restore abort giữa transaction, two-tab, reset cancel, restore glyph pack missing. Điều kiện tuyệt đối: invalid import không đổi bất kỳ bản ghi user nào.

## 5.7. PWA (C06)

Xem đặc tả kỹ thuật [DATA-OFFLINE](DATA-OFFLINE.md). UX ở Settings → “Ngoại tuyến & cài đặt”: app shell ready, dung lượng gói, tải/cập nhật từng pack, missing coverage, pending update khi đang viết. Install button chỉ khi browser hỗ trợ; Safari hướng dẫn Add to Home Screen, khi đã standalone thì ẩn. Không hứa nhắc ôn khi đóng app, offline chỉ trong data đã tải. T69–72 PASS trên production HTTPS/localhost, SW activated and controller; cold-reopen, no network, writes survive reload, dictionary/search; interrupted pack, integrity fail, version conflict, quota and eviction recovery.

## 5.8. Công việc Codex theo thứ tự

- P5-01 data/license manifest, stable identities, migration indexed DB và pack index fixture. Test parser, no collision, legacy data (DATA-OFFLINE).
- P5-02 catalog, group nav, pack status/management, search Worker/index; đo warm baseline và E2E.
- P5-03 custom/set/folder/override/known; import parser preview, commit transaction, regression.
- P5-04 backup versioned, migrations/validation, rollback/restore lock, reset gated.
- P5-05 SW + app shell, pack atomic install, build/deploy smoke, offline tests; no runtime CDN and no user data in cache.
- P5-06 audit coverage/licenses, mobile screenshots, release gates. Không drop fields silently, không thay package manager, không fetch protected assets.

Gate: T49–72, T31–48 + regression PR1–3, valid sources/coverage report & build; backup fail and offline critical paths P0; dictionary/HSK not complete -> explicitly track remaining packs, no claim equivalent nationwide vocabulary.
