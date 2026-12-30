# Mô hình dữ liệu v1

## Quy ước

Mỗi guest và mỗi tài khoản có một database Dexie riêng. Mọi khóa bên dưới nằm trong phạm vi database đó. Không đưa khóa phân vùng local vào payload. ID nội dung theo [Markdown v1](MARKDOWN_SPEC.md), ID phát sinh là UUID v4 ngẫu nhiên trừ khóa dẫn xuất ghi rõ. Thời điểm là ISO 8601 UTC, thời lượng là số nguyên ms không âm. Hash là SHA-256 hex chữ thường. Dấu ? chỉ trường tùy chọn, [] là danh sách có thứ tự, Set là mảng duy nhất sắp theo ID khi ghi JSON. Map theo ID được kiểm tra khóa an toàn. Mọi row và event có schemaVersion nguyên 1 độc lập với schema_version Markdown và phiên bản Dexie.

revision là số thế hệ của một entity trong đồ thị sự kiện, không phải khóa phiên bản duy nhất. Dùng eventId để phân biệt nhánh và deckRevisionId để ghim nội dung. Mỗi bản ghi mutable lưu headEventIds (Set), hoặc lưu ở bảng Heads khóa [kind,id]. Các view được dựng lại từ log, không phát event khi dựng lại.

## Nội dung

| Entity | Khóa | Trường bắt buộc nếu không có ? |
|---|---|---|
| Deck | deckId | title, subject?, tags[], activeRevisionId?, archived, deleted, libraryNote?, headEventIds |
| DeckRevision | [deckId, deckRevisionId] | parentRevisionIds Set, markdownHash, markdownBytes, assets Map(path→hash), blockOrder[] gồm Q/G, createdAt, formatVersion |
| QuestionGroup | [deckId, deckRevisionId, groupId] | passageMd, questionIds[] |
| Question | [deckId, deckRevisionId, questionId] | groupId?, type single/multiple, promptMd, optionIds[], explanationMd?, tags[], difficulty?, points, contentHash |
| AnswerOption | [deckId, deckRevisionId, questionId, optionId] | bodyMd, correct boolean |
| Asset | hash | bytes Blob, mime, sizeBytes |

DeckRevision bất biến, deckRevisionId là UUID. parentRevisionIds chỉ về cùng deck. Deck.title/subject/tags và các bảng câu, nhóm, lựa chọn là projection của Markdown. Đổi title tạo revision, đổi ghi chú thư viện chỉ đổi metadata. Mỗi ID câu xuất hiện đúng một lần trong blockOrder hoặc một nhóm. contentHash tính từ JSON chuẩn hóa gồm type, prompt, passage nếu có, options theo ID kèm đáp án đúng, points và hash ảnh liên quan. Bỏ vị trí, title, giải thích, tags, difficulty. Chuẩn hóa xuống dòng LF, trường thiếu dùng null, object sắp khóa theo UTF-16, UTF-8 không khoảng trắng, số nguyên an toàn. Thay đổi nội dung học tạo khóa ôn mới, lịch sử cũ vẫn tra được.

## Làm bài và học tập

| Entity | Khóa | Dữ liệu |
|---|---|---|
| QuizSession | sessionId | deckId, deckRevisionId, createdAt, mode practice/exam, shuffleQuestions, shuffleOptions, questionOrder[], optionOrder Map(questionId→optionId[]), currentQuestionId, status active/paused/submitted/deleted, elapsedMs, headEventIds |
| SessionAnswer | [sessionId, questionId] | selectedOptionIds Set, updatedAt, sourceEventId |
| Attempt | attemptId | sessionId, submittedEventId, deckId, deckRevisionId, submittedAt, elapsedMs, questionOrder[], optionOrder, answers Map(questionId→selectedOptionIds), grading Map(questionId→{correctOptionIds,earned,max}), totalEarned, totalMax |
| QuestionProgress | [deckId, questionId, contentHash] | attemptedCount, correctCount, lastAttemptId?, lastAnsweredAt? |
| Bookmark | [deckId, questionId] | present, headEventIds, changedAt |
| ReviewState | [deckId, questionId, contentHash] | algorithmVersion, rating, streak, intervalDays, lastReviewedAt, dueAt, lastReviewEventId, headEventIds |
| UserSettings | singleton "study" | mode, shuffleQuestions, shuffleOptions, headEventIds |
| DeviceSettings | deviceId | theme system/light/dark, fontScale, lastOpenSessionId?, syncEnabled |

- Session chứa một hoán vị đầy đủ của câu và lựa chọn thuộc revision đã ghim. Không có row đáp án tương đương tập rỗng. Xóa lựa chọn ghi tập rỗng tường minh. Single tối đa một lựa chọn, multiple không trùng, mọi ID phải thuộc câu. Chỉ sửa phiên chưa nộp. Trong xung đột, khóa view phiên và dựng từng nhánh từ log theo head, không ghi đè SessionAnswer giữa các nhánh.
- Attempt bất biến, attemptId = submittedEventId. Chỉ một kết quả cho một lần nộp trên một nhánh. Projection tiến độ đếm mỗi attemptId đang hiệu lực đúng một lần kể cả câu bỏ trống. Lần cuối theo (submittedAt, attemptId). Khi xóa kết quả, tính lại từ các attempt còn hiệu lực. Không dùng số đếm giữa các thiết bị để cộng dồn.
- Bookmark theo ID logic, khi câu biến mất giữ liên kết đến revision cũ. ReviewState từ các lượt tự đánh giá đúng/sai độc lập với việc nộp. Thuật toán v1 dùng contentHash làm contentRevision. Chưa tự đánh giá thì chưa có lịch. “Đã nhớ” tương ứng correct và “Chưa nhớ” tương ứng incorrect, độc lập với đáp án thực tế. Đúng tăng streak một, khoảng cách lần lượt 1, 3, rồi gấp đôi tối đa 180 ngày. Sai về streak 0, hẹn sau 1 ngày. dueAt = thời điểm đánh giá + intervalDays × 86400000 ms. Replay theo [giao thức](SYNC_PROTOCOL.md).
- Mặc định practice, cả hai shuffle tắt. UserSettings chỉ áp dụng khi mở phiên mới. DeviceSettings không đồng bộ, mặc định system, 1, syncEnabled false. Trường này được giữ tương thích, runtime Phase 06 kiểm tra quyền GIS đang có hiệu lực. Không lưu token.

## Nhật ký và vận chuyển

| Entity | Khóa | Trường |
|---|---|---|
| SyncEvent | eventId | deviceId, schemaVersion, entityKind, entityId, revision, parents Set, requires Set, occurredAt, op, payload, digest |
| SyncOutbox | eventId | state pending/sending/retry/blocked, tries, nextTryAt, leaseUntil?, lastErrorCode?, batchId? |
| SyncState | [deviceId, remoteSpace] | lastCompleteScanAt?, lastSuccessAt?, batches? (batchId → digest), objects? (kind/hash), pendingFileIds Set, phase, lastErrorCode? |
| ConflictRecord | [entityKind, entityId, headsKey] | headEventIds Set, reason, state open/resolved, resolutionEventId?, createdAt |

entityId dạng mảng chuỗi theo thứ tự khóa, kể cả khóa đơn. headsKey là JSON chuẩn hóa của danh sách head theo thứ tự revision và eventId. choices lưu nhãn và ID để xử lý trên máy. SyncEvent chỉ append. SyncOutbox, SyncState và ConflictRecord là local, event giải quyết đồng bộ được. remoteSpace là định danh không gian Drive của tài khoản đã xác minh. Phase 06 lưu cursor trong SyncState và batchId trên từng hàng outbox. Phụ thuộc thiếu sẽ được tải lại ở vòng sau. Index theo [entityKind,entityId] bằng khóa ghép IndexedDB, [state,nextTryAt], [deckId,status], [deckId,submittedAt], dueAt và hash asset. Không lập chỉ mục Blob.

## Ánh xạ IndexedDB · Phase 03

[LocalDatabase](../src/data/db/database.ts) có 21 bảng. [Schema Dexie](../src/data/migrations/schema.ts) quy định khóa chính và index thực tế. Phiên bản Dexie hiện là 2, độc lập với schemaVersion 1 của bản ghi và định dạng Markdown 1.0.

- V1 gồm 18 bảng miền và hai bảng phụ. `heads` lưu revision và các ID sự kiện đầu nhánh theo `[entityKind+entityId]`. `attemptVisibility` lưu trạng thái xóa theo attemptId để giữ nguyên kết quả gốc.
- V2 thêm `leases` theo sessionId, index expiresAt và index `[state+nextTryAt]` cho syncOutbox. Migration điền trạng thái pending, số lần thử 0 và thời điểm từ sự kiện nguồn khi các trường tương ứng còn thiếu. Thiếu sự kiện nguồn thì hủy nâng cấp, giữ lại V1. Không tự reset database.
- V3 bổ sung algorithmVersion = 1 và rating trên reviewStates. Từ dữ liệu v2, streak dương tương ứng correct, còn lại là incorrect. Không sửa ngày hẹn hoặc digest sự kiện cũ.
- [Kiểu dữ liệu lưu trữ](../src/data/db/model.ts) đặt bytes gốc ở `revision.deck.markdownBytes` cùng cây đã parse. Bảng câu, nhóm và lựa chọn cho phép truy vấn theo phiên bản. Đổi lại, nội dung chiếm thêm dung lượng. Mỗi phiên lưu snapshot Quiz Engine cùng headEventIds. Bảng sessionAnswers lưu tập lựa chọn mới nhất của câu đã thay đổi, kể cả tập rỗng khi bỏ chọn.
- Với bản đề mới trên 250 câu, `questionStorage: 'embedded'` đánh dấu câu, nhóm và lựa chọn được đọc trực tiếp từ deck đã parse trong revision. Bỏ ghi bản sao ở các bảng phụ để giảm số thao tác IndexedDB. Bản cũ không cần chuyển đổi. Khi truy vấn toàn bộ câu phải đọc revision, không dựa vào số dòng bảng phụ.
- Mỗi mục chấm điểm trong attempt giữ contentHash tại thời điểm làm bài. Các câu đổi nội dung có tiến độ riêng. Thống kê của phiên bản hiện tại chỉ dùng cặp questionId và contentHash còn khớp.
- Outbox chứa eventId, deviceId, entityType, entityId, operation, payload, revision, parents, requires, createdAt, schemaVersion và trạng thái retry. entityType, operation và createdAt tương ứng với entityKind, op và occurredAt của sự kiện. Cài đặt thiết bị, quyền ghi tạm thời và việc dựng lại các bảng dẫn xuất không sinh sự kiện đồng bộ riêng.

<a id="thong-ke-local"></a>
### Quy ước thống kê

[Progress Engine](../src/core/progress/engine.ts) khử trùng theo attemptId và sắp theo submittedAt rồi attemptId. Phiên chưa nộp không tính vào kết quả.

| Chỉ số | Quy tắc |
|---|---|
| attemptedCount | Mỗi lần nộp còn hiệu lực tính một lượt cho từng câu, kể cả bỏ trống. |
| answeredCount, correctCount, wrongCount | Chỉ tính câu có lựa chọn. Lượt sai không bao gồm bỏ trống. |
| accuracy | Số lượt đúng chia số lượt đã trả lời, theo tỷ lệ 0–1. Trả null khi chưa có câu trả lời. |
| studied, unseen, completion | Đếm các câu phân biệt đã trả lời ít nhất một lần. unseen liệt kê ID còn lại. completion bằng studied chia tổng số câu hiện tại. |
| wrongQuestions | ID các câu có kết quả lần nộp gần nhất là sai. Bỏ trống là trạng thái riêng. |
| lastReviewed | Mốc mới nhất giữa lần nộp và lượt tự đánh giá của nội dung hiện tại. |

`progress.rebuild(deckId)` đọc lịch sử bất biến, phát lại delete/restore để xác định kết quả còn hiệu lực, dựng lại questionProgress và phát lại các lượt rate theo revision để dựng reviewStates. Tất cả diễn ra trong một giao dịch. Hiện mỗi lần nộp hoặc thay đổi trạng thái xóa kết quả đều tính lại lịch sử của đề đó. Cần đo chi phí với lịch sử lớn.

### Màn hình Ôn tập và Tiến độ (Phase 07)

[Phép tính](../src/core/progress/learning.ts) lấy dữ liệu bằng progress.studyData trong transaction chỉ đọc. Chỉ xét đề chưa xóa. Đề đã xóa vẫn có lịch sử riêng. Chọn môn theo metadata hiện tại. Chọn thẻ ở cấp đề hoặc câu, kết hợp với bộ lọc môn và đề. Không có bộ lọc đề thì xen kẽ từng câu của các đề và nạp passage, ảnh, lựa chọn theo đúng revision gốc.

- Ôn tập xét toàn bộ lịch sử. Câu sai, chưa học và tỉ lệ đúng thấp dùng (deckId, questionId, contentHash) hiện tại. Tỉ lệ thấp cần ít nhất một lượt trả lời và dưới 70%. Dấu trang bám ID logic còn tồn tại. Tất cả câu hỏi cho phép tạo lịch ngay cả khi chưa làm bài.
- Hẹn sau đúng số ngày 24 giờ theo UTC. Đến hạn hôm nay gồm cả quá hạn và mọi lịch trong ngày lịch địa phương, kể cả giờ hẹn chưa đến. Ưu tiên ngày cũ nhất. Không chuyển thành chuỗi giờ địa phương trước khi tính khoảng cách. Lịch sắp tới gom câu quá hạn vào hôm nay và hiện tối đa 7 ngày có lịch, độc lập với khoảng ngày thống kê.
- Mỗi lần tự đánh giá lưu ngay một review/rate. Nếu câu bị xóa hoặc thay đổi trong lúc ôn thì yêu cầu chọn lại. Lượt ôn không tạo attempt và không thay đổi tỉ lệ đúng của bài đã nộp. Tổng kết hiển thị riêng đáp án đúng/sai và mức ghi nhớ. Danh sách đang ôn, lựa chọn chưa đánh giá và tổng kết tạm chỉ ở màn hình hiện tại.
- Tiến độ lọc cả hai đầu của khoảng ngày theo múi giờ thiết bị. Không nhập ngày thì không giới hạn đầu tương ứng. Mỗi đề dùng tổng số câu hiện tại làm mẫu số hoàn thành, đếm câu đã trả lời trong khoảng theo hash hiện tại. Câu hay sai là tối đa 10 câu hiện tại theo số lượt sai giảm dần, không yêu cầu lần cuối sai.
- Thống kê lịch sử theo đề, môn và thư viện tính cả lần nộp trên bản cũ. Số bài là số attemptId còn hiệu lực. Thời gian là tổng elapsedMs của các bài đó, hiển thị phút và giây. Không tính bài dở hay thời gian xem thẻ ôn. Độ chính xác dùng tổng số đúng chia tổng số đã trả lời, không dùng trọng số điểm hoặc trung bình phần trăm từng đề.
- Ngày hoạt động dựa trên submittedAt và occurredAt của đánh giá. Cột bằng số bài nộp cộng số lượt tự đánh giá riêng biệt theo eventId. Đường nối tỉ lệ đúng của các ngày có trả lời. Biểu đồ hiển thị tối đa 30 ngày có hoạt động gần nhất theo thứ tự thời gian, có danh sách số liệu cho toàn khoảng.

## Migration và ràng buộc

Zod kiểm tra trước khi nhận dữ liệu và trước commit. Bản ghi tham chiếu phụ thuộc chưa đến được giữ ở staging. Nâng Dexie tuần tự trong transaction versionchange, đóng kết nối tab cũ, rollback nếu lỗi. Giữ bytes event gốc để kiểm digest, upcast từng version trong bộ nhớ, rebuild projection vào bảng tạm rồi chuyển khi kiểm đủ liên kết. Không hạ schema hoặc xóa DB để sửa lỗi. Version mới chưa hiểu phải cách ly và báo cần nâng cấp. Thử migration với dữ liệu nhiều revision, outbox chưa gửi và nhánh chưa hợp nhất.
