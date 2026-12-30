# Kiến trúc đề xuất

## Phase 10.3–10.4 · Xác thực native

[Android](ANDROID.md) dùng Play services, [iOS](IOS.md) dùng GoogleSignIn và Keychain. Cả hai đăng ký plugin DriveAuthorization. GoogleAuth giới hạn thời gian dùng access token trong RAM, kiểm tra scope và xác minh Drive permissionId trước khi mở đồng bộ. Chỉ phục hồi tự động hồ sơ đã chọn. Thao tác đổi tài khoản phải chủ động. Lưu trữ cục bộ, sync v1, tệp và vòng đời ứng dụng tiếp tục dùng chung. Mức kiểm chứng của từng nền tảng được ghi trong [trạng thái](IMPLEMENTATION_STATUS.md).

## Phase 10.2 · Windows portable

Vite mode windows biên dịch dist-windows với cùng React entry, không dùng cấu hình Google từ .env. [Bộ đóng gói](../scripts/package-windows.mjs) kiểm SHA-256 bản Node.js 24.24.0 x64, lấy node.exe và LICENSE, chép các tệp web theo danh sách cho phép và tạo ZIP. [Máy chủ tĩnh](../windows/server.mjs) đọc một lần tài nguyên vào bộ nhớ, chỉ nghe 127.0.0.1:4173, kiểm tra Host, GET/HEAD, fallback các tuyến ứng dụng và trả 404 cho tệp thiếu. Không có API ghi hoặc dừng server qua HTTP. So dấu nhận diện thư mục, nội dung, header và cấu hình trước khi dùng lại tiến trình. Không tự đổi cổng.

Tệp cấu hình nằm ngoài gói. /local-config.js chỉ trả trường công khai đã kiểm tra, dùng no-store và nằm ngoài precache. Header bảo mật chung với preview. Asset có hash được cache dài hạn, HTML và worker cần revalidate. Dữ liệu học vẫn trong IndexedDB của origin và hồ sơ trình duyệt. Xem [hướng dẫn chuyển dữ liệu và cập nhật](WINDOWS.md).

## Phase 10.1 · Nền tảng đã tích hợp

Một entry React phục vụ cả dist cho web và dist-native cho hai dự án Capacitor. Web giữ PWA và GIS. Android/iOS dùng giao diện nhúng, chỉ học cục bộ trong phase này. Các điểm khác biệt nằm ở app/runtime, app/platform, app/files và app/share-file. Không thay kho Dexie hoặc giao thức v1. Xem [ràng buộc, quyền và kiểm thử](NATIVE_FOUNDATION.md).

Hiện trạng đến Phase 09 là web/PWA với React, TypeScript strict, Vite, Tailwind CSS, shadcn/ui và Lucide, dùng pnpm. Phase 10.0 chỉ đề xuất thay đổi cách đóng gói và các điểm tiếp xúc hệ điều hành. Xem [kế hoạch và rủi ro chuyển đổi](PLATFORM_MIGRATION_PLAN.md).

## Đích sau khi chuyển nền tảng

Windows dùng trình duyệt mở bản dựng tĩnh qua loopback cố định. Android dùng APK ký, iOS dùng ứng dụng ký bằng Xcode. Hai bản Capacitor chứa trọn UI và tài nguyên. Không cần kết nối Windows, public hosting hoặc backend. Google Drive là nơi đồng bộ trực tuyến duy nhất.

Luồng học đi từ UI qua lệnh ứng dụng và engine tới repository Dexie. Ghi domain, event và outbox cùng transaction. Luồng đồng bộ đi từ scheduler qua SyncEngine tới LocalStore và DriveRemote. Chỉ adapter bên ngoài xử lý cấp quyền, vòng đời, mạng và tệp. Kết nối GIS cho web hoặc SDK hệ thống cho native ở entry. Không phụ thuộc vào sự tồn tại của service worker để xác định dữ liệu học trên mobile.

Giữ schema Dexie 3, Markdown 1.0, protocol v1, định danh và lịch sử. Không coi các origin hoặc sandbox là cùng kho. Chuyển qua Drive đã kiểm chứng hoặc bản sao đúng chủ sở hữu. Giao diện và nghiệp vụ dùng chung. Chỉ đánh giá SQLite sau thử nghiệm độ bền WebView.

## Các lớp đang có

| Lớp | Trách nhiệm và ranh giới |
|---|---|
| UI | Màn hình, điều hướng, trạng thái tạm, gọi use case, quan sát view theo tài khoản. Không gọi Drive, Dexie hay tính điểm. |
| Application | ImportDeck, StartSession, SaveAnswer, Checkpoint, Submit, Resume, Review, ResolveConflict, SwitchAccount. Xác minh workspace, truyền clock và nguồn ngẫu nhiên, điều phối transaction. |
| Domain | Quiz Engine thuần, validate hoán vị, chọn đáp án, tính điểm, lịch ôn và reducer hợp nhất. Không React, mạng, DOM hoặc IndexedDB. |
| Markdown adapter | Unified/Remark đọc AST và vị trí, Zod kiểm schema, tạo snapshot domain. Trình hiển thị Markdown an toàn và KaTeX tách khỏi parser. |
| Persistence | Dexie/IndexedDB triển khai repository, transaction, event log, outbox, staging, index, migration. |
| Sync Engine | Nhận LocalStore, RemoteStore, clock và chính sách retry. Pull, kiểm tra, replay, phát hiện xung đột, push. Không dùng UI hoặc hook React. |
| Adapter bên ngoài | GIS cấp token trong bộ nhớ, Drive REST v3 lưu object và batch. vite-plugin-pwa quản lý app shell. |

## Lưu trữ cục bộ · Phase 03

[openWorkspace](../src/data/repositories/index.ts) là điểm vào cho lớp ứng dụng. Mặc định mở không gian khách. Với tài khoản, truyền `{ kind: 'account', accountId }` sau khi xác minh danh tính. Mỗi không gian có database riêng. Các tab và lần mở lại cùng hồ sơ trình duyệt dùng chung `deviceId` trong không gian đó. UI gọi repository, không truy cập bảng Dexie.

| API | Cách dùng |
|---|---|
| [library](../src/data/repositories/library.ts) | `publish` nhận Markdown, ảnh và ID phiên bản cơ sở khi cập nhật. Cùng nội dung và ảnh thì trả phiên bản hiện tại. Từ chối cập nhật nếu phiên bản cơ sở đã cũ. `setDeleted` ẩn hoặc khôi phục đề, giữ phiên cũ và ảnh. |
| [sessions](../src/data/repositories/sessions.ts) | `start` và `resume` trả về ActiveSession. Gọi `select`, `toggle`, `move`, `goTo`, `bookmark`, `pause` hoặc `submit` và chờ Promise thành công trước khi báo đã lưu. `get` đọc mốc đã ghi, không khởi động đồng hồ. |
| [progress](../src/data/repositories/progress.ts) | `history` liệt kê kết quả còn hiệu lực. `inspect` trả kết quả kèm đúng phiên bản đề. `summary` và `rebuild` tuân theo [quy ước thống kê](DATA_MODEL.md#thong-ke-local). |
| [settings](../src/data/repositories/settings.ts) | `patch` thay đổi cài đặt học dùng chung. `updateDevice` chỉ ghi tùy chọn trên máy. |

### Thời gian và quyền ghi phiên

Mỗi phiên trên một máy chỉ có một tab được quyền ghi. Repository kiểm tra token và thời hạn của quyền này trong cùng giao dịch với lệnh ghi. Quyền hết hạn sau 15 giây và được gia hạn khi ghi phiên đang hoạt động. Các lệnh cùng ActiveSession xếp hàng theo thời điểm gọi.

- Khi trang hiển thị, ghi checkpoint mỗi 5 giây và khi có thao tác. Cộng phần chênh `performance.now()` từ mốc đã ghi thành công. Đồng hồ hệ thống chỉ dùng để xét hạn quyền ghi và ghi thời điểm.
- Khi trang bị ẩn, nhận `pagehide` hoặc `freeze`, dừng timer và yêu cầu lưu tạm dừng. Không tự chạy lại khi trang hiện ra. Tạm dừng hoặc nộp thành công sẽ nhả quyền. Trước khi đổi không gian, chờ `pause()` thành công rồi mới gọi `close()`.
- Sau reload, dùng `resume(id)` khi người học tiếp tục. Nếu tab trước chưa nhả quyền, chờ hết hạn hoặc gọi `resume(id, true)` sau khi người học chọn tiếp quản. Token cũ mất hiệu lực ngay khi tab mới nhận quyền. Không cộng thời gian giữa hai lần mở.
- Nếu ghi lỗi, timer dừng. Lớp gọi xử lý Promise bị từ chối hoặc `onTimerError` cho tác vụ nền. Nếu hệ điều hành đóng trang trước khi ghi xong, chỉ khôi phục được đến lần ghi thành công gần nhất.

### Giao dịch và đồng bộ

[Store](../src/data/repositories/store.ts) ghi dữ liệu gốc, head, sự kiện bất biến và outbox trong cùng giao dịch. Lỗi ở bất kỳ bước nào hủy toàn bộ giao dịch. Digest SHA-256 tính trên JSON chuẩn hóa. Khi nộp, ID sự kiện cũng là ID kết quả. Nộp lại cùng phiên đã hoàn tất trả kết quả cũ. Hai phiên khác nhau trên cùng đề có kết quả riêng.

`sync.applyRemote` hiện nhận thay đổi cài đặt học, dấu trang và lượt tự đánh giá có đủ phụ thuộc, nối tiếp đúng nhánh. Sự kiện trùng ID và digest không ghi lại. Việc áp dụng không sinh outbox. Sai digest, thiếu cha, nhánh cạnh tranh hoặc loại chưa hỗ trợ sẽ bị từ chối. Đây là đường nhận tuyến tính của Phase 03. Phase 06 dùng [SyncEngine](../src/core/sync/engine.ts) với [LocalStore](../src/data/repositories/sync.ts) và [DriveRemote](../src/services/drive/remote.ts) để áp trọn lượt pull có nhiều nhánh. [Runtime](../src/app/sync.ts) quản lý vòng đời theo tài khoản. Xem [giao thức](SYNC_PROTOCOL.md) về retry và giải quyết xung đột.

### Sao lưu và xuất

Snapshot nội bộ của `exportBackup()` khác với [tệp sao lưu](../src/data/repositories/backup.ts) dùng để chuyển máy. Tệp .quizbackup v1 gồm độ dài header (4 byte big-endian), SHA-256 của header (64 ký tự hex), header JSON UTF-8 và các khối Markdown, ảnh theo thứ tự mô tả trong header. Header chứa phiên bản, hash phạm vi khách hoặc tài khoản, lịch sử sự kiện và danh mục khối theo hash, kích thước. Tệp không mã hóa. Hash giúp phát hiện hỏng dữ liệu, không chứng minh nguồn gốc. Chỉ nhập tệp tin cậy.

Kiểm tra phạm vi, cấu trúc, kích thước và hash trước khi hợp nhất qua cơ chế áp dụng sự kiện trong giao dịch. Khôi phục phiên, tiến độ và lịch sử từ sự kiện, đưa thay đổi mới vào hàng chờ, giữ dữ liệu có sẵn. Dữ liệu khách vẫn ở máy. Không chuyển định danh thiết bị, cài đặt riêng của máy, thông tin đăng nhập, con trỏ đồng bộ hoặc trạng thái thử lại. Xem [quy trình kiểm thử PWA](PWA_TEST_MATRIX.md).

## Luồng ghi và đọc

- Import đọc tệp và ảnh do người dùng chọn, tính hash và parse trước transaction. Xem lỗi hoặc diff rồi ghi revision, asset, view, event và outbox cùng transaction. Nếu quota không đủ thì hủy toàn bộ và giữ bản cũ.
- Màn hình đọc từ local. Mỗi lệnh mang workspace và head đã đọc. Trong transaction kiểm lại head để tránh ghi trên dữ liệu cũ từ tab khác. Nếu lệch, giữ bản nháp theo head gốc và yêu cầu hợp nhất hoặc ghi nhánh hợp lệ. Không tự chuyển lệnh sang tài khoản vừa đổi.
- Lưu đáp án, vị trí và delta thời gian cùng commit. Nộp bài tạo một event có kết quả, hoàn tất phiên và cập nhật view tiến độ nguyên tử. UI chỉ báo đã lưu sau commit. Offline không chờ token.
- Đồng bộ đưa dữ liệu từ xa qua cùng bộ kiểm tra và reducer, không sinh vòng lặp outbox. Có thể chuyển parsing và replay nặng vào Web Worker sau khi đo. Không giữ transaction IndexedDB khi chờ mạng.

## Hợp đồng module Phase 02

1. [parseDeck](../src/core/markdown/parser.ts) nhận chuỗi hoặc Uint8Array và Map từ đường dẫn tương đối đến bytes ảnh. Ưu tiên bytes để giữ nguyên mã hóa, BOM và xuống dòng khi xuất lại. Kết quả có diagnostics, chỉ khi ok=true mới có deck. Lỗi chặn toàn bộ. W_DUP_TAG báo gộp thẻ trùng sau trim. Mỗi lỗi có mã, mức độ, vị trí từ 1, thông báo và gợi ý, thêm ID và dòng gốc khi biết. Việc kiểm tra deck ID đã tồn tại thuộc lớp thư viện.
2. [Deck và các kiểu miền](../src/core/markdown/model.ts) giữ blocks theo thứ tự gốc. Nhóm chứa passageMd và questions. Mỗi câu giữ promptMd, options, explanationMd nếu có. Đọc thuộc tính correct theo ID, không dùng nhãn hiển thị. markdownBytes là bản nguồn để xuất nguyên trạng. Chưa có serializer biên tập lại Markdown.
3. [renderMarkdown](../src/core/markdown/render.ts) nhận từng phần Markdown và cùng Map ảnh. Không đưa toàn bộ đề có đáp án vào màn hình thi. Renderer bỏ HTML nguồn, lọc cây HTML bằng [rehype-sanitize](https://github.com/rehypejs/rehype-sanitize), chỉ nhận liên kết HTTP(S), mailto hoặc fragment. Chỉ chèn HTML công thức do [KaTeX](https://katex.org/docs/security) tạo với trust=false và giới hạn mở rộng. Ảnh được đối chiếu đường dẫn NFC, đuôi và chữ ký bytes, nhúng trực tiếp dưới dạng data URL. Không tải ảnh ngoài. Kiểm tra chữ ký không thay thế giải mã toàn bộ ảnh.
4. [QuizEngine](../src/core/quiz/engine.ts) nhận deck đã parse và deckRevisionId do lớp gọi cấp. create nhận mode, shuffleQuestions, shuffleOptions và seed uint32 tùy chọn. Fisher–Yates đảo các khối trước rồi đảo từng danh sách lựa chọn. Cùng đề, cờ và seed tái tạo hai thứ tự, còn sessionId và createdAt được tạo mới cho mỗi lần làm.
5. current trả câu, lựa chọn đã sắp và passage chung. goTo và move chuyển theo ID hoặc bước ±1, giữ vị trí tại biên. select thay trọn tập, toggle bật/tắt một lựa chọn, tập rỗng bỏ chọn. Mỗi thao tác trả snapshot mới. score trả grading, điểm, phần trăm và ID bỏ trống. Lớp ứng dụng chịu trách nhiệm thời điểm được xem lời giải và điểm trong thi thử.
6. pause nhận số mili giây thực học chưa cộng từ lớp gọi. Lưu snapshot bằng JSON.stringify. Sau JSON.parse, luôn gọi restore để kiểm tra schema, deck, revision, hoán vị, tính liền mạch của nhóm và lựa chọn. Không dựng lại thứ tự từ seed. resume chỉ mở lại phiên paused, không cộng thời gian tạm dừng. Snapshot chưa bao gồm event, transaction hoặc thiết bị.

## PWA và quyền riêng tư trên web

Precache HTML, JS, CSS, font KaTeX và biểu tượng cùng origin. Chỉ fallback điều hướng cho route ứng dụng. Không cache OAuth, GIS, Drive, token hay nội dung cá nhân trong Cache Storage. Chỉ tải GIS khi người dùng kết nối. Chặn HTML thô, script và URL nguy hiểm, KaTeX trust=false. Thu hồi blob URL khi đóng view. Không log nội dung câu, đáp án hoặc header xác thực.

Sau lần tải và cache thành công, mở lại offline đọc IndexedDB. Đề nghị persistent storage khi có hỗ trợ, cảnh báo khi thiếu dung lượng hoặc dữ liệu chưa đồng bộ. Xóa dữ liệu trình duyệt có thể làm mất thay đổi local. Chỉ kích hoạt service worker mới sau checkpoint và thông báo tải lại, tránh chạy đồng thời hai schema không tương thích. Không dựa vào background sync hoặc ứng dụng luôn chạy trên di động.

## Đánh đổi

- Event bất biến và revision ghim giúp phục hồi và kiểm toán, tăng dung lượng và thời gian replay. MVP chưa tự dọn lịch sử hoặc tombstone.
- Snapshot Markdown tránh merge văn bản sai ngữ nghĩa. Chỉnh sửa đồng thời cần người dùng xem diff.
- Đề và ảnh nằm trong thư mục Quiz Studio hiển thị trên Drive. Metadata và batch nằm trong appDataFolder ẩn. Sửa trực tiếp file đã gắn digest gây xung đột. Nhập lại thành revision mới để giữ lịch sử. Không có mã hóa đầu cuối trong đề xuất mặc định.
- Cô lập tài khoản bằng database giúp tránh upload nhầm. Người có quyền truy cập hồ sơ trình duyệt vẫn có thể đọc dữ liệu local. Xem [quyết định chờ xác nhận](ROADMAP.md).
