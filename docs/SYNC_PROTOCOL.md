# Giao thức đồng bộ v1

## Dấu đặt lại từ 1.0.2

Khi đọc thiếu đề hoặc ảnh, DriveRemote kiểm tra hai lần cách nhau 800 ms rằng toàn bộ đề và ảnh đều không còn, danh sách lô khớp và tài khoản vẫn đúng. Khi mất lịch sử ẩn, phải mất toàn bộ lô đã biết. Nếu có nội dung mới, chỉ xử lý kho thay thế khi không còn lô hoặc tệp nội dung chung với kho cũ. Mất một phần, lỗi cấp quyền hoặc quét không đầy đủ không được coi là xác nhận xóa. Không thể phân biệt hoàn toàn việc mất quyền nhìn thấy toàn bộ nội dung với xóa thật nếu Drive trả danh sách trống thành công nhiều lần.

Ghi metadata bất biến trong appDataFolder với logicalId reset-{SHA256}, nội dung version 1 và retired gồm UUID lô cũ đã sắp xếp. Kiểm tra lại trước khi đặt lại. Lấy hợp các danh sách đã loại, không xóa tệp hay lọc theo tên. Máy có lịch sử đã loại đặt lại trước khi nhận đề mới. Giữ giao thức sự kiện v1. Máy chưa có lịch sử chung không thể suy ra một lần xóa ở nơi khác khi cả hai kho đều trống. Không để bản trước 1.0.2 tiếp tục ghi.

Cùng giao dịch IndexedDB theo tài khoản, kiểm tra cursor và bộ đếm giờ, tạo và đọc kiểm lại bản sao, giữ ID sự kiện chờ cùng Blob trong syncState dưới khóa archive/UUID. Chỉ sau đó làm trống các bảng học, hàng chờ và cursor hoạt động. Giữ cài đặt thiết bị và bản lưu cũ. Nếu lỗi thì rollback. Khi xuất phần chờ, truy ngược parents và requires. Không đưa bản lưu vào luồng gửi. Không đổi schema Dexie. Không hạ phiên bản khi đã có dấu đặt lại.

## Không gian lưu trữ

IndexedDB là nguồn đọc và ghi khi học. Drive là kho trao đổi bất biến giữa các bản cài, không có thiết bị chủ. Mỗi database gắn vĩnh viễn với guest hoặc một định danh tài khoản. Dùng [GIS token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model), chỉ xin [drive.file](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) và [drive.appdata](https://developers.google.com/workspace/drive/api/guides/appdata). Dùng [about.get](https://developers.google.com/workspace/drive/api/reference/rest/v3/about/get) với fields=user(permissionId,displayName,emailAddress) để đối chiếu [permissionId](https://developers.google.com/workspace/drive/api/reference/rest/v3/User) trước khi chọn database. Thiếu định danh thì không truyền dữ liệu. Cần kiểm chứng luồng này bằng Google thật.

Cấu hình công khai gồm client ID và tùy chọn Picker theo [hướng dẫn](GOOGLE_DRIVE_SETUP.md). Token trong RAM, không ghi vào Drive, IndexedDB, localStorage, URL hoặc log. Hết hạn thì tạm ngưng, yêu cầu tương tác cấp lại, vẫn cho học offline. Không tự lấy quyền rộng hơn.

Phase 06 bật đồng bộ khi GIS đã xác nhận tài khoản và quyền. Picker vẫn là đường nhập thủ công. Dùng appProperties với application=quiz-studio, kind, schemaVersion=1 và logicalId để tìm file, sau đó thao tác bằng Drive file ID. Nhiều file cùng khóa chỉ được coi là một nếu digest và bytes đã kiểm khớp. Nếu hai máy tạo thư mục đồng thời, chọn ID nhỏ nhất theo thứ tự chuỗi trong cùng parent, không xóa thư mục khác. Tên chỉ để gợi ý. Tệp bên ngoài cần được cấp quyền qua Picker.

| Tên gợi ý | Nội dung bất biến |
|---|---|
| Quiz Studio/decks/deck-{hash}.md | UTF-8 gốc, kể cả YAML và giải thích |
| Quiz Studio/assets/asset-{hash} | bytes gốc, MIME và size trong manifest |
| appDataFolder/metadata-{id}.json | Dành cho metadata riêng khi cần. Metadata thư viện hiện đi trong event |
| appDataFolder/batch-{batchId}.json | JSON UTF-8 gồm schemaVersion, batchId UUID, events[] và digest |

Một batch có thể chứa một event. Giới hạn 100 event hoặc 1 MiB trước khi thêm event tiếp theo, event lớn gửi riêng. Không đặt ảnh vào JSON. Digest của batch và event tính theo quy tắc JSON trong [mô hình](DATA_MODEL.md), bỏ trường digest của chính đối tượng đang tính. Hash kiểm tra toàn vẹn, không chứng minh danh tính tác giả.

## Hợp đồng event

Ví dụ minh họa trước khi bổ sung digest. revision 2 nối event mở phiên. requires trỏ về event tạo revision đề.

```json
{
  "schemaVersion": 1,
  "eventId": "0a752d59-9c9b-47ee-b7ef-679cc24e7c01",
  "deviceId": "f22e4b42-768c-4aaa-af2f-d96a87755d92",
  "entityKind": "session",
  "entityId": ["b4b38d62-e6d5-4ef3-a2db-b3c943d9e191"],
  "parents": ["bf90b890-4efe-480f-bbb9-51778b525cef"],
  "requires": ["832fa9f0-6782-4092-b5a2-e09cdfcea8cf"],
  "revision": 2,
  "occurredAt": "2026-01-02T08:00:05.000Z",
  "op": "checkpoint",
  "payload": {
    "answers": {"Q001": ["B"]},
    "currentQuestionId": "Q002",
    "elapsedDeltaMs": 5000,
    "status": "active"
  }
}
```

- UUID ngẫu nhiên sinh một lần trước commit. deviceId riêng từng bản cài trong workspace, không khôi phục deviceId của máy cũ. parents là các head cùng entity tác giả chỉnh dựa trên, requires là event phụ thuộc khác entity. Gốc có parents rỗng, revision 1, sau đó 1 + max(revision cha). Không dùng thời gian, revision lớn hơn hoặc deviceId để suy ra quan hệ nhân quả.
- X trước Y nếu X là tổ tiên qua parents. Head là event chưa có con đã áp dụng. Hai head không là tổ tiên của nhau là concurrent, kể cả khác số revision. Giữ đồ thị đầy đủ và phát hiện chu trình. Xử lý topo sau parents và requires, dùng eventId tăng dần khi cần chọn giữa các node sẵn sàng. Rebuild entity chịu ảnh hưởng khi có nhánh đến muộn.
- Dữ liệu payload theo [DATA_MODEL](DATA_MODEL.md). Không truyền cột projection cục bộ. Kiểm tra op theo kind, kiểu dữ liệu, quyền chuyển trạng thái và liên kết tới revision.

| Kind / op | Payload và tác dụng |
|---|---|
| deck / publish | deckRevisionId, parentRevisionIds, createdAt, formatVersion, markdownHash, assets theo path gồm hash, mime, sizeBytes. Tải đủ bytes, parse và tạo DeckRevision. |
| library / patch | Khóa deckId, chỉ trường thay đổi trong folder, archived, libraryNote (null để xóa ghi chú). requires publish. Title, tags, subject nằm trong Markdown. |
| session / start | Snapshot QuizSession ban đầu trừ heads, status active, elapsedMs 0, đáp án rỗng. requires publish đã ghim. |
| session / checkpoint | answers chỉ gồm câu thay đổi, mỗi giá trị thay thế trọn tập của đúng câu đó. currentQuestionId, elapsedDeltaMs và status active/paused bắt buộc. |
| session / submit | Checkpoint cuối với status submitted kèm attempt đầy đủ. Tính lại và đối chiếu kết quả trước khi áp dụng. Tạo Attempt và QuestionProgress từ cùng event. |
| bookmark / set | present=true theo deckId và questionId, requires publish. Bỏ đánh dấu dùng delete. |
| review / rate | Khóa [deckId, questionId, contentHash], payload có grade correct/incorrect, reviewedAt, algorithmVersion=1. requires trỏ đến publish. Sự kiện trước Phase 07 thiếu algorithmVersion được hiểu là v1, phiên bản khác bị từ chối. |
| settings / patch | Chỉ trường thay đổi của UserSettings. |
| deck, bookmark, attempt / delete | Tombstone mang deletedAt, reason tùy chọn. Với attempt, requires event submit, ID đích là attemptId. |
| deck, session / resolve | parents là toàn bộ head đã xem, payload ghi chosenHeadId. Không sửa log của nhánh khác. |
| deck, attempt / restore | Chỉ rõ tombstone cha và head hoặc submit cần phục hồi. Không tự hồi sinh bởi dữ liệu đến trễ. |

SessionAnswer đồng bộ qua checkpoint và submit, tiến độ qua attempt, lịch ôn qua rate. Dữ liệu dùng chung đều có event nguồn. DeviceSettings, token, lease, cache và cursor không truyền.

## Một vòng đồng bộ

[SyncEngine](../src/core/sync/engine.ts) chạy theo tài khoản. Các lệnh cùng lúc trong một instance dùng chung promise. Khi hỗ trợ Web Locks, các tab cùng origin xếp hàng theo tài khoản cho cả vòng đồng bộ. Nếu thiếu API này, từng tab vẫn có thể chạy riêng. ID ổn định, transaction và kiểm digest bảo vệ khi có retry. Không có khóa toàn cầu.

1. [LocalStore](../src/data/repositories/sync.ts) đọc database theo permissionId. Lệnh học ghi event, projection và outbox cùng transaction. Event dùng entityKind, op, occurredAt tương ứng với entityType, operation, createdAt trong outbox. Guest không có worker.
2. ChangePuller gọi [DriveRemote](../src/services/drive/remote.ts) liệt kê batch chưa xóa trong appDataFolder, theo appProperties, đọc đủ trang. Cursor là bản đồ batchId → SHA-256 của file trong SyncState. Không dựa vào đồng hồ. File đã biết biến mất, ID trùng nhưng digest khác, trang thiếu, version lạ hoặc checksum Drive khác digest đều làm vòng đồng bộ báo lỗi. Lần sau quét lại từ trang đầu.
3. Tải batch mới bằng file ID. Kiểm bytes, JSON, schema, digest nội bộ, ID, loại lệnh và payload. Sắp theo phụ thuộc qua parents và requires. Cùng eventId và digest chỉ áp dụng một lần. Tải Markdown và ảnh cho publish mới, kiểm hash, kích thước, MIME, parse lại và so manifest trước khi ghi.
4. Một transaction ghi log mới, revision, heads, các bảng bị ảnh hưởng, conflict và cursor. [Reducer](../src/data/repositories/reduce.ts) phát lại từng entity thay đổi, tính lại điểm submit và so attempt. Rebuild tiến độ từ các attempt còn hiển thị và mọi rate của đề liên quan. Không enqueue sự kiện nhận. Nếu thiếu dữ liệu, vòng phụ thuộc, schema lạ hoặc ghi lỗi, cả lượt pull chưa commit được thử lại. Dữ liệu hỏng có thể chặn cả các entity độc lập cho tới khi sửa. Không xóa hay bỏ qua batch lỗi.
5. Từ 1.0.1, nếu có thay đổi chờ, đối chiếu các đề và ảnh đã ghi nhận trên Drive trước khi gửi. Nếu thiếu, xét quy tắc đặt lại ở trên từ 1.0.2. Nếu không đủ điều kiện, giữ hàng chờ, báo loại tệp và dừng. Khi tìm hoặc tải một tệp không thấy, tra lại một lần sau 350 ms. Không suy ra thao tác xóa từ 404. Kho mới chưa có lịch sử và không có thay đổi chờ không cần tạo thư mục. OutboxProcessor đặt batchId UUID trong transaction trước yêu cầu mạng. Chọn cha và phụ thuộc trước con. Gói tối đa 100 event hoặc khoảng 1 MiB JSON sự kiện, một event lớn đứng riêng. Retry dựng cùng bytes từ tập event bất biến, sắp theo revision rồi eventId. Tải ảnh và Markdown theo hash trước, sau đó tạo batch. Đọc lại từng đối tượng và so hash trước khi bỏ các hàng thuộc batch. Khi mất phản hồi, tra logicalId cũ và kiểm bytes, không ghi đè. Không sửa batch đã gửi hoặc compact log.
6. Pull lần nữa. Đối chiếu danh mục đề và ảnh đã tham chiếu với metadata trên Drive, dùng sha256Checksum nếu Drive cung cấp. Thay đổi bên ngoài không tự trở thành revision. Không suy ra thao tác xóa từ file thiếu. Chỉ cập nhật lastSuccessAt khi hoàn tất, hết pending và hết xung đột. Trạng thái thành công chỉ có giá trị tới lần quét đó.

[Scheduler](../src/core/sync/scheduler.ts) chạy sau kết nối, pageshow, trở lại foreground, có mạng, mỗi 120 giây khi hiển thị, sau 2,5 giây gom thay đổi, ngay sau submit hoặc khi bấm đồng bộ. Không chạy khi đóng ứng dụng. Reload cần cấp quyền lại vì token chỉ ở RAM. Lỗi tạm thời thử lại với backoff lũy thừa và jitter, trần 5 phút trừ Retry-After dài hơn. Hàng chưa gửi giữ batchId, tries và nextTryAt. Bộ hẹn giờ trong RAM khởi động lại khi mở tab. HTTP 401 dừng cho tới khi cấp quyền, lỗi quyền hoặc dung lượng cần người dùng xử lý.

## Hợp nhất và xóa

- Thứ tự phát lại xác định theo revision tăng rồi eventId. Quan hệ tổ tiên do parents quyết định. Settings và metadata thư viện áp patch theo từng trường, cùng trường lấy giá trị cuối trong thứ tự này. Bookmark có delete trên một head thì ẩn, set sau khi đã thấy delete có thể đánh dấu lại. Mỗi rate có eventId riêng. Hai máy đánh giá offline cùng câu đều được giữ, kể cả cùng thời điểm hoặc trái ngược. Khử trùng eventId rồi phát lại theo revision và eventId tăng dần. Mỗi bước lấy max(reviewedAt, lastReviewedAt trước đó) làm mốc. Dựng lại rating, streak, intervalDays và dueAt theo [thuật toán v1](DATA_MODEL.md). Không gửi bộ đếm hoặc ngày hẹn để ghi đè lịch máy khác. Cùng tập sự kiện cho cùng dueAt UTC, ngày hiển thị có thể khác theo múi giờ.
- Hai publish khác bytes hoặc manifest giữ hai revision. Xóa đồng thời với sửa che đề và tạo xung đột. Tạm hiển thị một bản xác định nếu không bị xóa. Cài đặt cho tải từng bản Markdown và chọn nhánh. Revision cũ vẫn có thể truy cập theo ID. Xóa đề không xóa phiên, ảnh hoặc lịch sử. Xóa attempt che khỏi thống kê tới khi restore tường minh. Không thu gom tombstone.
- Khóa ghi entity đang xung đột. Resolve chỉ hợp lệ với tập head đã xem. Nhánh mới đến muộn được xét lại. Session có lựa chọn độc lập gộp tự động theo quy tắc dưới đây.

## Bảy kịch bản nghiệm thu

### 1. Tiếp tục trên máy khác

A ghi start với hoán vị thực tế, sau mỗi chọn, chuyển câu, tạm dừng và định kỳ 5 giây khi đang học ghi checkpoint. Dùng đồng hồ monotonic theo từng khoảng foreground, chỉ cộng delta chưa commit, đóng khoảng khi ẩn, khóa hoặc mất quyền điều khiển tab. Không cộng thời gian từ timestamp lần lưu tới lúc mở lại. Nếu bị kill đột ngột có thể mất khoảng chưa ghi. Chỉ một tab local giữ quyền đếm giờ mỗi phiên qua lease có fencing token, tab khác đọc hoặc tiếp quản sau checkpoint.

A tạm dừng và push. B pull, kiểm revision và assets, replay tới head duy nhất, dựng đúng câu, lựa chọn, thứ tự và tổng delta. Dù head là active, mở ở trạng thái tạm dừng cục bộ đến khi bấm tiếp tục. B bắt đầu khoảng mới và ghi con của head đã nhận. Nếu A chưa gửi, B chỉ có mốc đã đồng bộ, phải hiển thị giới hạn này. Không có khóa toàn cầu.

### 2. Cùng đề, hai phiên offline

A và B tạo sessionId riêng với cùng deckId, có thể ghim revision khác nhau. Mỗi lần nộp tạo attemptId riêng. Sau pull cả hai phiên và kết quả cùng tồn tại. Đếm hai attempt theo khóa tiến độ tương ứng, kể cả khi thời điểm trùng nhau.

### 3. Cùng một phiên bị sửa hai phía

Từ head H có 40 giây, A chọn B và thêm 8 giây, B chọn C và thêm 12 giây. Hai con của H tạo hai ứng viên 48 và 52 giây, không cộng thành 60. Nếu sửa các câu độc lập, tìm lần ghi không bị ghi đè theo quan hệ tổ tiên cho từng câu. Gộp các câu độc lập hoặc có cùng tập lựa chọn, lấy thời gian lớn nhất và vị trí của head cuối theo thứ tự phát lại. Không cộng hai khoảng có thể chồng lấn. Nếu hai tập lựa chọn cùng câu khác nhau, hoặc có submit đồng thời với nhánh khác, giữ riêng từng snapshot và hiện xung đột trong Cài đặt. Không cho nhánh đang làm thay thế nhánh đã nộp.

Chọn một head để tiếp tục hoặc giữ cả hai. Giữ cả hai tạo phiên mới bằng session/start có thêm trường payload.forkFromEventId trỏ tới head nguồn, đưa ID này vào requires và snapshot kế thừa đầy đủ của nhánh chưa nộp (ngoại lệ cho start rỗng), cùng transaction với resolve chọn nhánh còn lại. Thời gian sau resolve lấy của nhánh chọn. Nhánh đã nộp chỉ đọc, mọi submit khác ID vẫn lưu thành attempt riêng kể cả khi đến muộn, không nộp lại để fork. Muốn loại kết quả khỏi thống kê dùng delete attempt. Nếu cả hai đã nộp, cho xem cả hai và chọn kết quả đại diện cho phiên. Không sửa lịch sử khi resolve.

### 4. Sửa bộ đề sau khi có lịch sử

Publish revision mới với cùng deckId. Phiên mới dùng revision đang chọn. Phiên cũ và attempt giữ revision, đáp án, điểm, thứ tự và ảnh cũ. Di chuyển câu giữ ID, thay đổi nội dung làm đổi contentHash thì bắt đầu lịch ôn mới. Không chấm lại ngầm.

### 5. Thiết bị mới

Xác thực, tạo database rỗng và deviceId mới. Quét toàn bộ, tải batch, object và tombstone, kiểm schema, replay theo phụ thuộc, dựng lại thư viện, progress, settings và conflict. Báo phần thiếu và cho retry sau khi ngắt mạng. Không upload thiết lập mặc định đè thiết lập đã có. Máy mới không thể lấy sự kiện chưa từng được gửi.

### 6. Guest sang Google

Giữ nguyên database guest. Chỉ khi người dùng chọn Nhập dữ liệu khách và xác nhận tài khoản đích mới sao chép toàn bộ log, revision và ảnh. Giữ eventId, deviceId nguồn và digest. Chỉ enqueue event chưa có trong tài khoản, trong cùng transaction với apply. Nhập lặp không nhân đôi. Không sao chép token, cài đặt thiết bị hoặc cursor.

### 7. Đổi tài khoản

Mỗi tab dùng tài khoản đã xác minh riêng. Ngắt hoặc đổi tài khoản hủy request, bỏ token, đóng workspace cũ và dừng timer. Không xóa outbox hoặc thư viện. Phản hồi muộn không được dùng cho workspace mới. Mở đúng database sau khi kiểm permissionId. Tab khác có thể vẫn đang kết nối tài khoản cũ. Mở lại đúng tài khoản để gửi thay đổi còn chờ.

## Kiểm chứng

Xem [kiểm thử đa thiết bị](../src/core/sync/engine.test.ts), [hai hồ sơ Chrome với Drive giả lập](../tests/sync.spec.ts) và [quy trình thử Drive thật](GOOGLE_DRIVE_SETUP.md). Không có bước tự động dùng tài khoản cá nhân.
