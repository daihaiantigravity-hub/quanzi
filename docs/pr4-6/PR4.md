# PR4 — Hoàn thiện luồng học & ôn tập (Learning / SRS / Progress)

P1 · 6–9 ngày đề xuất · [Đối chiếu V01–V04](VISUAL.md) · [T31–T48](TESTS.md).
**Không** nhập toàn kho HSK trong PR4. Tạo luồng thật với bộ fixture đã được duyệt. PR4 không có tính năng offline toàn bộ; không dùng demo để báo đạt.

## 4.1. Story và thiết kế

| ID | Màn / vấn đề baseline | Thay đổi MíngQuán | Nghiệm thu |
|---|---|---|---|
| L01 | Home là phòng thử M2 | Home “Hôm nay” ưu tiên đến hạn → tiếp tục học → tra cứu/luyện thêm → bộ gần đây; chỉ số ngày ở hàng thông tin. Đưa M2 vào debug route | Hạn 0 / có hạn / có draft / lỗi data đều đúng, không CTA giả |
| L02 | Bộ chữ là lưới 10 glyph | Deck → preview → nhóm → card list. Badge học x/y dạng text, CTA Học mới và Luyện cả nhóm. Dùng card trọn từ, không tách từng chữ | Nhóm 10 có 一 đã biết → Learn 9, Practice 10; nhóm hết mới không vào 1/0 |
| L03 | Trace và Outline có xác nhận đúng/sai, demo tự nhảy vòng | Learn phải qua 3 vòng; trace/outline tự tiếp khi đủ. Chỉ chốt Memory sau khi đủ glyph. Chặn rò đáp án từ PR1 | 你好 lần lượt 你/好 trong từng vòng. Một attempt cuối, không 6 điểm |
| L04 | Chưa có màn review thật | Review theo queue tới hạn, vào Memory; hiển thị gợi ý và vị trí chữ; lỗi nhiều → học lại bắt buộc | Fake clock 1/3/7/14/30/60; review cap; không phạt kép |
| L05 | Chưa có goal/Most Missed/history thật | Progress có mục tiêu, hôm nay, học mới, ôn, lịch sử, nét sai. Summary tách item/attempt/stage, đúng/lỗi | Đếm từ DB; data rỗng hiển thị “—”; F5 không mất |
| L06 | Chưa có đánh dấu đã biết | Menu “Tôi đã biết” có xác nhận và lý do trạng thái; import hàng loạt PR5 | Không tạo attempt giả, lịch riêng, hoàn tác có kiểm soát |

Ảnh Zishu cho thấy “All caught up”, mục tiêu theo ngày/theo hạn, Endless, gần đây, Most Missed, nhóm HSK 10 với một thẻ đã học, menu I already know this. Không suy ra thuật toán lịch ôn hay tính goal từ ảnh.

## 4.2. Routes & thao tác (tên route đề xuất, ánh xạ vào router thật)

| Route/entry | Thành phần / hành động | Nhánh và điều kiện |
|---|---|---|
| / | TodayPanel, DueCard, ContinueCard, RecentDecks | Loading skeleton; lỗi -> thử lại; 0 hạn -> đã ôn hết chỉ khi DB đọc thành công và không có thẻ hạn bị thiếu data; chưa học -> Mở bộ chữ |
| /sets/:deckId | DeckHeader, preview 6–12 item, danh sách nhóm, lọc học/đã biết | Học tiếp nhóm còn mới; không có mới -> Luyện lại; giữ tab/scroll khi Back |
| /sets/:deckId/groups/:groupId | 10 mặc định, cards/learned status, Học mới, Luyện cả nhóm, nhóm tiếp | Snapshot queue tại start; item thiếu glyph show “Thiếu dữ liệu nét” và disable luyện item, không bỏ âm thầm; group index có thể đổi khi config nhóm đổi |
| /session/:id | SessionShell PR3, stage progress, hint, erase, back; pause/resume | Mode trong durable session; query param không cấp điểm. Review vào Memory; learn 3 vòng; demo không ghi thật |
| /session/:id/summary | Học mới, ôn đã xử lý, đã xác nhận đúng, cần học lại, lỗi nét, thời lượng | Còn lượt pending -> Tiếp tục; Hoàn tất chỉ đóng; “Ôn còn X” về Home; lỗi commit không mở summary thành công |
| /progress | GoalPanel, TodayStats, MostMissed, lịch sử, xem lịch ôn | Dialog mục tiêu theo ngày/hạn; thay goal không sửa ngày cũ; lịch sử filter/paging |
| /progress/history | HistoryList, filters date/mode | Chi tiết attempt/stage/glyph, chỉ số; học lại mở practice, không sửa record |

### F4-A · Học mới

1. Home → Bộ chữ → bộ QA → Nhóm 1. Có 10 thẻ, 一 đã biết, tất cả đủ data. Hiện 1/10 đã học, nút Học 9 và Luyện 10.
2. Học 9 → tạo sessionId + queue 9 cố định, attemptId khi bắt đầu thẻ. Trace hiển thị outline và nét hiện tại; chấp nhận nét → mực chuẩn hoặc mực tay tùy mode. Không cho next khi chưa xong nét/vòng. Gợi ý đúng nét, sau 3 lỗi liên tiếp của cùng nét; gợi ý toàn mẫu ảnh hưởng điều kiện đạt Memory.
3. Outline không auto reveal nét tiếp trừ gợi ý. Memory bảng trắng, không có glyph trong chip/banner/radical/title/aria; chỉ gợi ý pinyin/meaning theo cấu hình, bằng chứng viết như PR1.
4. Với từ ghép, hoàn tất tất cả glyph của stage rồi mới qua stage tiếp. Checkpoint sau nét/đổi vòng. Đếm lỗi cùng nét để gợi ý, lỗi toàn Memory để grade; hai biến khác nhau.
5. Memory chốt qua một commit idempotent. Đủ điều kiện -> learned, schedule. Chưa đủ -> requeue theo bảng 4.4; không xem mẫu rồi tự đánh dấu correct là học mới. Nếu quên -> học lại; người dùng được tạm dừng hoặc kết thúc, không mắc vòng vô hạn.
6. Kết thúc queue → Summary → Tiến độ; Home cập nhật mục tiêu và tới hạn; F5, mở lại đúng trạng thái. Còn draft → Viết tiếp, có tùy chọn bỏ phiên (xác nhận; giữ attempt đã commit).

### F4-B · Ôn tập tới hạn

1. Đồng hồ đến 04:00 ngày review; Home hiển thị tổng đến hạn, số bị chặn dữ liệu nếu có. “Ôn ngay” lấy tối đa 15 thẻ sắp thứ tự dưới đây. Nếu 31 thẻ hạn -> mở 15, sau đó 15, sau đó 1; không report all caught up khi còn 16.
2. Review vào Memory trực tiếp, không tự show outline. Nếu đã mở Hint hoặc Show All, grade theo 4.4. Nút “Không nhớ” là verdict sai có chủ đích, không cung cấp verdict đúng khi chưa viết. Self-check phải chọn grade thủ công; meaning recall bật thì có bước nghĩa sau khi kiểm tra chữ.
3. Đã xác nhận -> transaction lưu attempt, schedule, history, draft mới. Nếu phải học lại, chuyển trace của thẻ vừa sai trong phiên (hoặc ghi durable relearn pending nếu kết thúc). Không cộng review lần nữa khi đi qua trace/outline.
4. Kết thúc hiển thị “đã xử lý 15 / còn 16” (nếu có), không cộng progress học mới. Home đọc selector mới. Hai tab giữ nguyên khóa phiên và concurrency; behavior ở 4.5.

### F4-C · Practice, Endless, Đã biết, Nghĩa

- Practice All gồm toàn nhóm dù đã học. Người chưa học luyện tự do vẫn không cấp firstLearnedAt. Endless lấy learned items đang luyện được, danh sách rỗng hiển thị CTA Học mới. Có nút dừng, tạo attempt mới mỗi lần lặp, không đổi SRS cả khi viết đúng/sai.
- “Tôi đã biết” từ Learn hoặc deck: mở hộp xác nhận rõ không qua kiểm tra viết. Lưu declaredKnownAt, origin=manual; tính vào tiến độ bộ nhưng không giả firstLearnedAt. Với thẻ chưa biết, level=1, ôn ngày mai, không cộng goal/streak học qua Memory. Với thẻ đã học, no-op (không reset lịch). Hủy không ghi. Nếu muốn bỏ đánh dấu đã biết, chỉ được xóa declaration nếu chưa có lịch sử học/ôn thật; nếu có, hướng người dùng tới Review, không xóa lịch sử.
- “Bỏ qua” chỉ chuyển qua item kế tiếp, item chưa học vẫn chưa học/đến hạn vẫn đến hạn. Không tạo learned record. Chặn spam vòng requeue: một thẻ tối đa một lần học lại ngay trong phiên; nếu vẫn sai, lưu pending và đưa về Home “Cần học lại”. Có thể bắt đầu lại chủ đích.
- Meaning recall: chỉ ở Memory (khi có meaning đã được kiểm duyệt) và Review. Ẩn nghĩa Việt/Anh, Hán Việt nếu gợi đáp án; sau viết xong mới mở nghĩa, hỏi “Bạn nhớ nghĩa không?”. Nếu viết sai, không nâng level dù nhớ nghĩa. Nếu model guided đúng nhưng không nhớ nghĩa -> pass có hỗ trợ (giữ cấp, streak=0); không coi tự báo nhớ nghĩa là nhận diện chữ. Nếu không có nghĩa -> báo “Chưa có nghĩa để kiểm tra” và chỉ chấm viết; lưu meaningOutcome=notAvailable. Khi bật recall, auto-advance bị chặn cho đến chọn nghĩa. View mẫu toàn phần vẫn phải áp dụng relearn.

## 4.3. SRS contract

Đây là chính sách MíngQuán đề xuất, thống nhất thay các điểm mơ hồ trong QA. Mỗi **card học** có khóa ổn định, kèm hệ chữ theo DATA-OFFLINE. Nếu không có itemProgress => new. Không tự tiến cấp cho glyph con.

| Trường | Điều kiện / invariant |
|---|---|
| firstLearnedAt | Chỉ set lần đầu Memory đạt không reveal khi Learn/tutorial thật hoặc Relearn của thẻ chưa biết; immutable sau đó |
| declaredKnownAt | Chỉ do hành động explicit; không ghi đè firstLearnedAt |
| level | int 0..6; intervalDays=[0,1,3,7,14,30,60] |
| phase | new / learning / scheduled / needsRelearn; mastered là derived level=6 & scheduled, vẫn ôn |
| nextReviewDate, nextReviewAt | Scheduled có YYYY-MM-DD của study day đích, epoch tính 04:00 tại tz đã chốt; learning/new/needsRelearn không có due timestamp |
| srsLastEvaluatedDay | studyDay của sự kiện có ảnh hưởng lịch gần nhất; dùng chặn cấp hai lần/ngày |
| pendingRelearn | {triggerAttemptId, penaltyApplied, penaltyLevel, day}; durable, chỉ một penalty cho trigger; clear khi hoàn thành đủ 3 vòng, không cấp level lần hai |
| stats | attempt ref, memoryMistakes, streakCorrect (khác streak mục tiêu), lastPracticedAt, lastReviewedAt |
| revision | optimistic conflict; attempt key sessionId + attemptId, version & event id cùng transaction |

### 4.4. Bảng chuyển trạng thái

Dùng pure function `applySrs(event, progress, clock)` + transaction PR2. Phân loại theo Memory của cả thẻ: 0 lỗi clean, 1–2 mild, ≥3 fail; guided có hint không full reveal => ít nhất mild; verdict incorrect, skip “Không nhớ” hay reveal toàn phần => fail dù tự nhận đúng. Trong self-check có bằng chứng mực, manual verdict đúng nhưng không có bộ đo lỗi => mild, không dùng zero-mistake mặc định. Meaning recall sai => mild nếu không fail. Trace/Outline không ảnh hưởng level.

| Event | Kết quả | Lịch / lưu |
|---|---|---|
| Learn Memory clean, chưa học | level=1, firstLearnedAt=now, scheduled | D+1, đủ goal 1 thẻ |
| Learn Memory mild, có viết & không reveal | level=1, firstLearnedAt=now, scheduled, streakCorrect=0 | D+1, đủ goal 1 thẻ |
| Learn Memory fail/reveal | level=0, phase=needsRelearn, chưa learned | Pending; không có nextReview; loop Trace |
| Review clean, D khác srsLastEvaluatedDay | min(6,level+1), streakCorrect++ | D+interval(level') |
| Review mild, D khác lần trước | max(1,level), streakCorrect=0 | D+interval(level') |
| Review fail | max(0,level-2), pendingRelearn=true, streakCorrect=0 | Xóa due cũ; penalty một lần, Trace→Outline→Memory |
| Relearn clean/mild | max(1,penaltyLevel), scheduled; clear pending | D+interval(level'); không +1 thêm; firstLearnedAt chỉ nếu chưa từng học/declare và đạt |
| Relearn fail | giữ penaltyLevel, pending | Không trừ tiếp; kết thúc lượt học lại, trở lại queue pending sau |
| Review stale/double commit | attemptId cũ -> idempotent; revision sai -> reject | Không ghi lại, không dịch lịch |
| Review lần khác trong cùng ngày sau khi đã ôn/chốt | route không cho vào due nếu schedule tương lai; nếu queue cũ -> báo đã xử lý hoặc practice có xác nhận | Không đổi level, nextReview, streakCorrect |
| Manual already-known mới | declaredKnownAt=now, level=1 | D+1, không attempt giả; goal không tăng |
| Practice/Endless/demo/skip | không SRS; practice/Endless có attempt riêng, demo không | Lịch không thay đổi |

Hạn level 6 tiếp tục review 60 ngày. Review failure level 4 -> level 2 (3 ngày) nhưng cần học lại ngay; sau relearn đúng đặt D+3, không nâng 3. Nếu người dùng bỏ app, pending còn nguyên đến khi thực hiện; không hiển thị đã ôn hết. Penalty và schedule phải ở một transaction với note prior/after.

**Race cùng ngày:** enforce review eligibility trong transaction (card revision, due/pending, stage và attempt grant). Nếu event sinh từ queue đã lỗi thời vì tab khác đã ôn, không biến thành lần Review thứ hai. Hỏi tải lại. Relearn là ngoại lệ có trigger khớp, không phải lần promote mới. Không dùng setTimeout một ngày làm scheduler.

### 4.5. Ngày học và queue

- Lưu study timezone IANA khi kích hoạt goal/SRS (mặc định timezone thiết bị lúc cài; cho đổi tường minh trong Settings). Study day = ngày lịch của instant trong zone, nếu giờ địa phương trước 04:00 thì lùi 1 ngày. Cộng **ngày lịch** rồi xây nextReviewAt 04:00 trong zone; không cộng 86.400.000ms hoặc cắt chuỗi UTC. Ví dụ Asia/Ho_Chi_Minh 29/12 03:59 thuộc D=28/12, D+1 đến 29/12 04:00; 04:01 là D=29/12, D+1 đến 30/12 04:00. Dùng thư viện timezone đang có hoặc test qua Intl/Temporal/polyfill; pin dependencies.
- Đổi timezone không sửa lịch sử studyDay đã đóng; preview lịch scheduled được ánh xạ lại theo **nextReviewDate** sang 04:00 zone mới, không tạo cấp mới; ghi migration atomic. Không tự đổi theo timezone OS khi di chuyển. Trường hợp DST 04:00 không tồn tại -> instant hợp lệ tiếp theo; trùng giờ -> instant sớm hơn. Đồng hồ lùi: chặn promote trước srsLastEvaluatedDay; thông báo ngày hệ thống bất thường. Không tuyên bố chống gian lận khi app offline.
- Due nếu scheduled và nextReviewAt <= now. Pending relearn nhóm đầu; rồi level tăng dần, nextReviewAt tăng dần, itemId ổn định. Giới hạn 15 (config 10–15) runnable; tổng thật bao gồm blocked; blocked liệt kê riêng với lý do. Tách query/index để không scan toàn dictionary. Queue snapshot; lần mở tiếp lấy element mới, không tự thêm giữa phiên.
- Refresh counters khi foreground/visibility, sau commit, đổi ngày, đồng hồ test; không cần push notification hay backend. Nếu user muốn nhắc hệ thống, chỉ opt-in khi hỗ trợ và không hứa lịch khi browser đã đóng.

### 4.6. Goal, thống kê và history

| Chỉ số | Định nghĩa |
|---|---|
| Học mới hôm nay | distinct card học lần đầu có firstLearnedAt thuộc studyDay, origin tutorial/learn/relearn; declaredKnown tách và không cộng |
| Đã biết trong bộ | số card có firstLearnedAt hoặc declaration còn hiệu lực; không đếm glyph hoặc deck trùng |
| Review | distinct card được xử lý trong review hôm nay; pending relearn tách. Không đếm Learn như Review |
| Cards studied, accuracy | distinct card có attempt committed; tỷ lệ verdict đúng/tổng attempts chốt, có nhãn rõ; 0 mẫu số -> — |
| Lỗi nét | từ chối commit stroke; hủy pointer không phải lỗi; self-check không đo = không dữ liệu |
| Most Missed | card có ít nhất 3 Memory attempts guided có đo; ratio = số attempts có >=1 lỗi / measured attempts trong 30 study days; tie: số lỗi desc, itemId. Hiện n/m lượt, không trộn self-check hoặc demo |
| Thời gian | tổng active milliseconds của các attempt/đoạn phiên thực, không double count time stage; pause khi hidden/unfocused hoặc idle >60s, ghi theo segment; display phút |
| Streak | số ngày liên tục đạt daily quota học mới, ngày hôm nay chưa đủ thì chuỗi kết thúc hôm qua vẫn hiển thị; ngày qua mà thiếu -> reset lần sau. Chỉ 1/day; chưa đặt goal -> — |

Goal dialog: chỉ tính học mới do viết thật; declaration vẫn tính progress bộ nhưng không tính chỉ tiêu. Chọn “Theo ngày” (1..200 card/ngày) hoặc “Theo hạn” (số card mới 1..100000, deadline >= study day effective). Theo hạn tạo baseline total first learned, target additional = N, số ngày inclusive; daily quota = ceil(N / days), ngày cuối quota min(dailyQuota, số mục còn lại), hoặc 0 nếu đã xong goal; ngày quota=0 không tự tạo thành tích hoặc kéo streak, hiện goal hoàn tất và mời đặt mục tiêu mới. Expected cumulative = min(target, quota * elapsed inclusive days). Progress actual = count học mới kể từ effective day, cap visual 100%, vẫn hiện số thực. Theo ngày hiển thị quota, không tạo kỳ hạn giả. Save goal mới **có hiệu lực từ study day kế tiếp** nếu đã có goal trong ngày; tạo goal đầu có hiệu lực hôm nay và dùng số học mới hôm nay. DayLedger lưu goal revision/quota đã áp dụng, ngày nào không có goal hoặc quota=0 không tính achievement; chuỗi chỉ tính những ngày liên tiếp có quota dương và đã đạt. Không đổi quá khứ vì chỉnh goal; no goal thì đừng tăng streak. Validation ngày, timezone, cancel, loading/save/error, thông báo “áp dụng từ ngày...”.

History: lọc 7/30/all, loại session, phân trang 50, sắp committedAt desc + attemptId; chi tiết đúng/sai/assisted và 3 vòng; không kết luận số nét lỗi nếu không đo. Đặt “Luyện lại” riêng; xuất backup ở PR5. Dashboard loading, local DB lỗi hiển thị retry, empty state. DayLedger derive idempotent từ attempt đầu tiên và snapshot goal.

## 4.7. Kỹ thuật & task breakdown

1. P4-01: audit PR1–3, dùng fake Clock + deterministic seed, data types, migration vN→vN+1 (đọc store thực); fixture test đỏ T31–T37.
2. P4-02: pure scheduler, calendar, event reducer, selectors, queue, atomic update & conflict; tests T36–T43.
3. P4-03: route deck/group/session/summary và Home, resume, skip/known/recall, no leak; E2E T31–35/44–45.
4. P4-04: Progress, goal, history, Most Missed; test T46–48 và history/zone.
5. P4-05: accessibility/review QA, migration from PR2: giữ firstLearnedAt hợp lệ & lịch sử (không nhập demo), assigned schedule level1 từ **ngày migration** +1 cho thẻ học thật cũ chưa có SRS; provenance=migrated, không giả review cũ, chỉ chạy một lần. Record không có bằng chứng học thật giữ historical practice, không suy ra learned. Không xóa DB.

Gate: tất cả T31–48 + liên quan T01–30, kiểm tra transaction lỗi/quota/đổi tab, review qua 6 interval và day boundary; ảnh Home/goal/group/Review/Summary/Progress empty và populated. Không cần đợi thực 60 ngày. Không mở PR5 trước khi contract PR4 ổn định.
