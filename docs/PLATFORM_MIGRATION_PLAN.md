# Quiz Studio · Kế hoạch chuyển nền tảng 10.0

**Đã duyệt làm cơ sở cho 10.1.** Đây là kiểm kê tại 10.0. Xem [hiện trạng tích hợp Capacitor](NATIVE_FOUNDATION.md) và [roadmap](ROADMAP.md) để phân biệt với mục tiêu các phase sau. Chỉ dẫn cũ về public hosting và phân phối PWA trên mobile chỉ còn giá trị lịch sử.

## Quyết định chính

Giữ một giao diện React và một bộ xử lý dữ liệu. Windows mở bản dựng tĩnh qua loopback. Android cài APK ký. iOS chạy ứng dụng có vỏ native từ Xcode. Hai ứng dụng mobile dùng WebView **cục bộ** của Capacitor để hiển thị React. OAuth sử dụng giao diện hệ thống bên ngoài WebView. Google Drive là nơi duy nhất trao đổi dữ liệu học trực tuyến. Không cần máy chủ từ xa, domain, Firebase hay Supabase. Người nhận bản cài có kho riêng, không nhận dữ liệu hoặc tài khoản của người đóng gói.

## 1. Kiểm kê và phạm vi thay đổi

| Khu vực đã đọc | Hiện trạng và hành động đề xuất |
|---|---|
| [package.json](../package.json), [Vite](../vite.config.ts), [entry](../src/main.tsx) | React 19, TypeScript strict, Vite 7, pnpm 11.9.0, BrowserRouter. Chưa có Capacitor, Android/iOS project, launcher hay quy trình ký. Giữ chuỗi build, thêm đầu ra web và native tách biệt. Kiểm tra reload route sâu trên từng đích trước khi cân nhắc đổi router. |
| [UI](../src/features/), [styles](../src/styles/), [components](../src/components/) | Giữ design system, tiếng Việt, layout, bàn phím, trình đọc, phân trang và thao tác học. Thay chỉ dẫn cài PWA, tải xuống và quyền lưu trữ theo khả năng thực tế. Kiểm tra Back, gesture, safe area, keyboard và focus khi quay lại từ picker. |
| [Markdown](../src/core/markdown/), [quiz](../src/core/quiz/), [progress](../src/core/progress/) | Giữ nguyên Markdown 1.0, Unified, Zod, KaTeX, sanitize, ID, hash nội dung, chấm điểm, thứ tự đã xáo, lịch ôn và thống kê. Không parse lại để tạo ID mới. |
| [PWA](../src/app/platform.ts), [ConnectionStatus](../src/features/sync/ConnectionStatus.tsx), [OfflinePanel](../src/features/settings/OfflinePanel.tsx) | Workbox precache và guard cập nhật đang gắn với production và service worker controller. Chỉ bật ở web, giữ tương thích PWA cũ. Mobile bỏ plugin build, đăng ký worker, prompt cài và cập nhật web. Trạng thái shell lấy từ bundle, trạng thái đề lấy từ kiểm tra Markdown và Blob. |
| [Database](../src/data/db/database.ts), [migrations](../src/data/migrations/schema.ts), [repository](../src/data/repositories/) | Dexie schema 3, v2 bổ sung lease và retry, v3 bổ sung rating và phiên bản thuật toán. Giữ giao dịch dữ liệu + event + outbox, event log, tombstone, lịch sử bất biến, ảnh và revision ghim. Khởi tạo deviceId trong deviceSettings của từng workspace, không giả định một UUID chung mọi tài khoản. |
| [Phiên](../src/data/repositories/sessions.ts), [đồng bộ ứng dụng](../src/app/sync.ts) | Checkpoint 5 giây, lease 15 giây, visibilitychange, pagehide, freeze, Web Locks khi có. Tách nguồn sự kiện vòng đời, giữ cơ chế một timer và một vòng đồng bộ mỗi workspace. |
| [Auth](../src/services/auth/google.ts), [điểm kết nối](../src/app/google.ts), [Drive](../src/services/drive/) | GIS popup và Picker phụ thuộc DOM. Token RAM, sessionStorage chỉ nhớ permissionId trong tab. DriveClient hiện lấy token đồng bộ. Thay cấp quyền trên mobile, giữ Drive REST v3, xử lý lỗi, phân trang, retry và kiểm hash. |
| [Import](../src/features/library/import.ts), [Detail](../src/features/library/Detail.tsx), [backup](../src/data/repositories/backup.ts) | FileList, kéo thả, Blob URL và thuộc tính download phù hợp web. Dùng picker và lưu tệp native khi cần. Giữ bộ kiểm tra đường dẫn, chữ ký, UTF-8 và định dạng .quizbackup v1. Bao gồm cả xuất nhánh xung đột. |
| [Sync](../src/core/sync/), [áp dụng](../src/data/repositories/sync.ts) | Giữ LocalStore, RemoteStore, scheduler, graph parents/requires, staging và replay. Core còn dùng helper từ repository, chưa cần tách lại. Không đổi schema, key, cách so sánh hay namespace theo nền tảng. |
| [Kiểm thử](../tests/), [fixtures](../fixtures/) | Dùng lại Vitest, fake-indexeddb, bộ mẫu, Playwright web, kiểm thử mất phản hồi, migration và tải lớn. Chỉ chạy ca cài PWA trên web. Bổ sung kiểm thử native cho cầu nối, hệ thống tệp, vòng đời, ký và nâng cấp. Playwright WebKit không thay thế WKWebView thật. |

## 2. Ranh giới nhỏ nhất cần bổ sung

Lắp các phụ thuộc tại entry/app. UI tiếp tục gọi lệnh ứng dụng. Không đưa import Capacitor vào parser, quiz, progress, sync core hoặc từng màn hình. Không dựng lớp bọc cho mọi API trình duyệt.

| Điểm nối | Web Windows | Android và iOS |
|---|---|---|
| Nền tảng | Cờ build web, kiểm tra từng API | Cờ native kết hợp Capacitor.getPlatform và kiểm tra plugin. Nếu bridge thiếu, báo lỗi đúng khả năng, không rơi về GIS. |
| Auth | Giữ subscribe, snapshot, connect, switch, disconnect, revoke và GIS | Cùng trạng thái, gọi SDK native. Cấp token ngắn hạn theo yêu cầu bất đồng bộ, một yêu cầu làm mới cùng lúc mỗi tài khoản. |
| Bí mật | RAM của tab | Ưu tiên SDK quản lý phiên. Nếu thực sự cần lưu bí mật riêng, dùng iOS Keychain hoặc dữ liệu mã hóa bằng khóa Android Keystore. Không đưa refresh token qua bridge, Preferences, log, web storage hay backup. |
| Tệp | File, kéo thả, Blob download và Google Picker tùy chọn | Android Storage Access Framework, iOS document picker và share sheet. Đọc URI được cấp quyền, giữ tên và đường dẫn tương đối rõ ràng, từ chối trùng tên mơ hồ, không xin quyền toàn bộ ổ. Hủy chọn không ghi. Tránh chuyển tệp lớn qua base64 một lần. |
| Vòng đời và mạng | Sự kiện DOM, online/offline và khóa nhiều tab | App state và Network khi DOM chưa đủ. Hợp nhất tín hiệu trùng. Khi ẩn, đóng băng giờ, xếp lần ghi cuối, không hứa chạy nền. Khi mở, đọc lại checkpoint, kiểm tra lease, quyền, debounce và resume sync. Có mạng chỉ là tín hiệu thử lại. |
| Lưu trữ | Dexie hiện tại | Thử Dexie trên WebView bền vững trước. Chỉ thêm triển khai SQLite sau khi có bằng chứng và phê duyệt riêng. |

**Gói native.** Dùng webDir riêng, ví dụ dist-native, chứa index.html ở gốc, toàn bộ JS/CSS, route lazy, icon, font và KaTeX. Không server.url, live reload, CDN, mã tải từ xa hay điều hướng tùy ý qua bridge. Chốt hostname, scheme và site data store trước lần cài có dữ liệu. Không đổi tùy tiện. CSP của preview không tự đi theo APK/IPA. Áp dụng chính sách native phù hợp cho nội dung local, chỉ mở kết nối API cần thiết, liên kết ngoài qua trình duyệt hệ thống. Kiểm tra fetch, CORS, crypto.subtle, Blob, IndexedDB và deep link trên hai WebView. Nếu fetch không tương thích, thay transport trong DriveClient sau kiểm thử, không thêm proxy backend.

## 3. Google Cloud và quyền truy cập

Ưu tiên giữ Google Cloud project và nhận diện ứng dụng cũ nếu đã có dữ liệu. Mỗi bộ bản dựng cùng sử dụng dữ liệu cần ba OAuth client đúng loại trong **cùng project**. Tách môi trường thử riêng khỏi dữ liệu thật. Bật Drive API, cấu hình Branding, Audience, Data Access và Test users khi cần. Chỉ xin drive.file và drive.appdata. Dùng Drive about.get để lấy user.permissionId, không dùng email, tên, ID client hoặc ID token để định danh kho. Xem [quyền Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).

| Đối tượng | Phương án và hệ quả |
|---|---|
| Chỉ chủ sở hữu | Personal chỉ tài khoản tạo ứng dụng. Không có hạn 7 ngày của Testing, access token vẫn hết hạn. Đây là lựa chọn một lần cho ứng dụng mới, không thể đổi sang External hoặc Internal. Xác nhận Console cho tạo đủ ba loại client trước khi chốt. |
| Bạn bè cần Drive trong cùng bản ký | Chọn External Testing ngay từ đầu cho nhóm giới hạn, thêm từng email, tối đa 100 test users. Với quyền Drive, ủy quyền thử hết hạn sau 7 ngày, cần đường dẫn cấp lại quyền. Không phải kênh phát hành rộng lâu dài. |
| Bạn bè chỉ học offline | Chia sẻ bản không cấu hình Google. Không cần tài khoản. Người nhận không thể dùng client Personal của chủ app để đồng bộ. |
| Developer tự build | Tự tạo project, ba client, app ID và khóa ký riêng. Personal phù hợp nếu chỉ họ dùng. Dùng dữ liệu và bộ cấu hình của họ. Không giao khóa tác giả. |

Nguồn về [Personal và External Testing](https://support.google.com/cloud/answer/15549945?hl=en). Nếu muốn cùng một người dùng đồng bộ cả ba thiết bị, không tách project theo hệ điều hành hoặc tự động chuyển project theo người đăng nhập.

- **Web.** Đề xuất http://localhost:4173 cố định nếu chưa có dữ liệu. Vite preview hiện bind 127.0.0.1:4173. Xác định URL người dùng đã mở trước khi chọn. Hai hostname này có kho khác nhau. Đăng ký chính xác scheme, host và port ở Authorized JavaScript origins, không thêm path. [GIS token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model) chỉ chạy từ thao tác người dùng. Không bật GIS trên native.
- **Android.** Tạo client Android theo applicationId và SHA-1 chứng thư ký. Đăng ký riêng debug và release khi cần. Dùng [AuthorizationClient](https://developer.android.com/identity/authorization) và resolution hệ thống để xin scope. Credential Manager chỉ khi cần chọn danh tính riêng. Không cần server auth code. Kiểm tra Play services, hủy, từ chối và đổi tài khoản.
- **iOS.** Tạo client iOS theo bundle ID, cấu hình GIDClientID và URL scheme đảo của client ID, chuyển callback về Google Sign-In qua luồng hệ thống. [Yêu cầu scope và làm mới token](https://developers.google.com/identity/sign-in/ios/api-access) bằng SDK. Không chạy trang OAuth trong WebView.
- **Dùng chung.** Token mới chỉ được dùng để kiểm danh tính cho đến khi khớp hồ sơ. Khi đổi, hủy request, timer, listener và kết quả muộn của tài khoản cũ. 401 hoặc thu hồi quyền chuyển sang cần cấp lại, giữ outbox. Không bật đồng bộ khi thiếu scope. Không dùng API key thay OAuth. Picker web không mặc nhiên chạy trên native. Dùng trình chọn tài liệu hệ thống để nhập bản sao, không coi URI là quyền Drive REST.

### Điều kiện xác nhận cùng kho

[Google cross-client identity](https://developers.google.com/identity/protocols/oauth2/cross-client-identity) mô tả chia sẻ chấp thuận trong project. Điều đó chưa chứng minh quyền đọc cùng [appDataFolder](https://developers.google.com/workspace/drive/api/guides/appdata), [appProperties](https://developers.google.com/workspace/drive/api/guides/properties) và tệp drive.file. **Chưa xác minh thật.** Không có ba client và bản native trong workspace.

1. Dùng tài khoản thử riêng. Web tạo đề có ảnh, một phiên có shuffle, đáp án, vị trí, dấu trang, thời gian và một bài đã nộp. Ghi bảng đối chiếu nội bộ cho permissionId, fileId, logicalId, digest, batchId và eventId. Không ghi token hoặc thông tin cá nhân vào báo cáo.
2. Android và iOS trên kho local sạch đăng nhập cùng người dùng. Trước khi cho ghi, list đủ trang hai space, kiểm tra application=quiz-studio, schemaVersion=1, kind và digest, tải đúng fileId, so hash và khôi phục. Không tạo thư mục thay thế khi thiếu bản đối chứng.
3. Mỗi nền tảng lần lượt làm nguồn cho hai nền tảng còn lại. So sánh 6 chiều, thực hiện vòng sync lặp, đổi tài khoản và thu hồi quyền. Thiếu dữ liệu, sai owner hoặc private metadata không thấy là điều kiện dừng. Không tăng scope để né sự khác biệt.

## 4. Dữ liệu và chuyển đổi an toàn

Giữ [giao thức v1](SYNC_PROTOCOL.md) cho 13 nhóm trong AGENTS.md. Markdown và ảnh theo hash trong Quiz Studio/decks và assets. Batch JSON bất biến trong appDataFolder chứa metadata, phiên, câu trả lời, vị trí, thứ tự, thời gian, lần nộp, dấu trang, đánh giá, lịch ôn và cài đặt chung. Tính lại progress từ lịch sử, không truyền một bộ đếm cuối. Không sao chép credential, lease, deviceId, cài đặt máy hoặc con trỏ sync sang bản cài mới.

**Chọn kho.** Giữ quiz-studio:guest và quiz-studio:account: kèm permissionId đã encode. Tên giống nhau không cho phép WebView đọc kho trình duyệt. Mỗi origin, profile, sandbox và bản cài có phạm vi riêng. sessionStorage hiện không bảo đảm mở lại đúng tài khoản sau khi bị đóng. Thiết kế chọn lại hồ sơ cục bộ đã xác minh khi offline, có xác nhận trên máy dùng chung. Không cho phép chỉ dùng ID cục bộ để gửi dữ liệu lên Drive.

Ưu tiên Dexie vì hiện đã có transaction, migration, query và rollback. [Hướng dẫn lưu trữ Capacitor](https://capacitorjs.com/docs/v8/guides/storage) nêu rủi ro tuổi thọ dữ liệu WebView. Kiểm tra ghi Blob, kill sau commit, reboot, thiếu dung lượng, nâng cấp bản ký tại chỗ, gỡ/cài lại, mở khi mất mạng, 10.000 câu và 2.107 sự kiện. Không hứa giữ dữ liệu khi bị gỡ hoặc OS thu hồi. Kiểm soát Auto Backup/iCloud backup để dữ liệu học và token không bị đưa vào dịch vụ cloud khác. Nếu có mất dữ liệu đã commit, quota không đạt hoặc hiệu năng không chấp nhận được trên thiết bị mục tiêu, chặn phát hành. Đánh giá SQLite qua thử nghiệm tách biệt vì Store.write, Dexie.waitFor, liveQuery, bulkGet và các index đang gắn Dexie. Chỉ chuyển khi bảo toàn giao dịch, kiểm đủ bản sao, chuyển điểm đọc nguyên tử và có đường quay lại, không ghi kép thiếu kiểm soát.

### Trình tự trước khi chuyển máy hoặc nâng cấp

1. Kiểm kê từng origin, hồ sơ và máy đã dùng, ghi số đề, revision, asset, sự kiện, phiên, lượt nộp, hàng chờ và xung đột. Dừng thao tác sửa trong lúc chụp bản sao. Tạm dừng và chờ ghi thành công. Nếu có Drive, hoàn tất sync hợp lệ khi có thể. Sao lưu cả máy còn thay đổi offline.
2. Xuất .quizbackup v1 từng workspace, giữ ít nhất một bản an toàn ngoài thiết bị. Tệp không mã hóa. Thử nhập vào hồ sơ thử đúng owner và so hash, số lượng, ID và khả năng tiếp tục. Không chỉ xuất Markdown. Không xóa kho nguồn.
3. Cập nhật tại chỗ cùng origin hoặc cùng sandbox thì dùng migration hiện hành và outbox cũ. Khi chuyển sandbox, khôi phục từ cùng Drive hoặc nhập backup cùng owner. Khách dùng backup khách, chỉ nhập sang tài khoản khi xác nhận. Hợp nhất sự kiện từ các máy, không ghi đè database. Kiểm tra cả ảnh, revision cũ, lịch ôn, xung đột, tombstone và thao tác chưa gửi. Lặp sync không tạo lần nộp mới.
4. Nếu lỗi, dừng ghi ở đích, giữ nguồn và bản sao. Chỉ chạy lại phiên bản tương thích schema, đối chiếu các thay đổi phát sinh trước khi quay lại. Không hạ schema, xóa dữ liệu hay gỡ ứng dụng để sửa lỗi.

### Nếu phải đổi project hoặc danh tính OAuth

Không tự chuyển. Kho cũ có thể không còn nhìn thấy, dù permissionId vẫn giống. Tạm khóa auto-sync ở đích cho đến khi đối chiếu. Giữ đường truy cập project cũ, tải đủ dữ liệu ở client cũ, xuất và thử phục hồi trước. Không dùng lại cursor hoặc coi Drive trống là xóa. Backup kiểm hash owner từ guest hoặc accountId, không gắn project. Nếu owner khác, dừng, không sửa header hoặc bỏ kiểm tra.

Khi bắt buộc chuyển có xác nhận và cùng owner, thử trong profile sạch biệt lập để các event được nhập như mới, giữ nguyên ID, tạo lại hàng chờ bằng cơ chế import hiện có. Nhập vào chính kho đã chứa event có thể bị dedupe và không tạo outbox. Sau khi xác minh đúng tài khoản và đích, cho phép gửi lại đầy đủ đối tượng và batch rồi phục hồi ở máy sạch thứ hai. Đối chiếu trước khi chuyển các máy còn lại. Không chuyển nếu còn máy cũ chưa sao lưu, mất quyền nguồn hoặc không xác minh được đủ lịch sử. Đây là phương án dự phòng cần diễn tập, không phải chức năng tự chuyển project đã có.

## 5. Build và chia sẻ

**Cơ sở để tái lập.** Khi có repository Git, clone URL do chủ dự án cung cấp và checkout đúng tag hoặc commit. Thư mục audit hiện không có .git. Dùng pnpm 11.9.0, pnpm install --frozen-lockfile, pnpm lint, pnpm typecheck, pnpm test, pnpm build và pnpm test:e2e sau khi cài browser. [Mẫu hiện tại](../.env.example) chỉ dành cho web. Để trống biến Google cho bản khách. Ví dụ dự kiến khi tự cấu hình, không dùng nguyên placeholder để build.

```dotenv
VITE_APP_NAME=Quiz Studio
VITE_GOOGLE_CLIENT_ID=<web-client-id>.apps.googleusercontent.com
VITE_GOOGLE_PICKER_API_KEY=
VITE_GOOGLE_PROJECT_NUMBER=
```

Chỉ điền đồng thời cặp Picker khi dùng, giới hạn key theo API và origin. Android lưu mapping package và chứng thư trong Console, iOS dùng client ID riêng trong cấu hình build. Không nhúng client secret. Trước khi tạo project native, mở rộng ignore và kiểm tra artifact để loại .env riêng, keystore, mật khẩu, chứng thư, provisioning profile nguồn, token, dữ liệu học và tệp sao lưu. Phân phối theo danh sách tệp cho phép kèm phiên bản và SHA-256.

**Windows.** Đề xuất gói ZIP gồm dist-web, start.bat và máy phục vụ tĩnh loopback kèm runtime cần thiết cho người nhận. Launcher xác minh đúng tiến trình, báo xung đột cổng và dừng nếu bận, không tự đổi host hoặc port. Chỉ phục vụ thư mục build, kiểm Host, fallback SPA cho điều hướng HTML, tài nguyên thiếu trả 404. Cache dài hạn cho asset có hash, revalidate HTML, worker và manifest. Giữ CSP và popup GIS. Không dùng dev server hoặc vite preview làm launcher phát hành. Cập nhật sau checkpoint, có phương án xử lý worker cũ và quay lại bản trước. Thư mục nhận không chứa IndexedDB.

**Mobile.** Đề xuất đánh giá Capacitor 8 cùng major cho core, CLI và nền tảng để tương thích Node 22 hiện tại. Chốt patch còn hỗ trợ và tương thích plugin ở 10.1, khóa pnpm, Gradle wrapper và thư viện iOS. Không tự chọn latest. Tham khảo [môi trường v8](https://capacitorjs.com/docs/v8/getting-started/environment-setup) và [mốc SDK v8](https://capacitorjs.com/docs/v8/updating/8-0). Lệnh dự kiến sau tích hợp là pnpm build:native rồi pnpm exec cap sync android hoặc ios. cap add chỉ dùng một lần khi khởi tạo từng project. Commit cấu hình và mã native cần thiết, không kèm thông tin ký riêng.

- Android Studio Otter 2025.2.1 trở lên, JDK tương thích Gradle/AGP chốt theo template, dự kiến JDK 21, SDK compile và target 36, min 24 cho v8. Tạo APK release bằng gradlew.bat assembleRelease trong android sau cấu hình ký ngoài repo. Kiểm chứng apksigner, hash và fingerprint. Cho phép cài từ nguồn tin cậy trên máy nhận, mở APK hoặc adb install. Cập nhật bằng APK cùng applicationId, cùng khóa và versionCode tăng, có thể dùng adb install -r. Nếu sai chữ ký thì dừng, không gỡ bản cũ. Giữ bản sao khóa riêng. [Android app signing](https://developer.android.com/studio/publish/app-signing).
- iOS cần macOS chạy được Xcode 26+ và Command Line Tools, deployment target tối thiểu iOS 15 với v8. Mở pnpm exec cap open ios, chọn Team, bundle ID, provisioning và thiết bị, ký và Run để thử cá nhân. Personal Team có giới hạn và phải ký lại theo hạn. Với chương trình nhà phát triển phù hợp, Archive rồi phân phối Ad Hoc cho thiết bị đã đăng ký hoặc TestFlight qua App Store Connect. TestFlight là kênh phân phối tùy chọn, không lưu học liệu. Không gửi IPA tùy ý cho máy chưa được cấp quyền. [Tài khoản Apple](https://developer.apple.com/support/compare-memberships/), [Ad Hoc](https://developer.apple.com/help/account/distribution/create-an-ad-hoc-provisioning-profile/), [TestFlight](https://developer.apple.com/testflight/).

**Chờ duyệt.** Cần xác nhận origin đã có dữ liệu, có project Drive cũ hay chưa, bạn bè cần đồng bộ bằng cùng bộ client hay chỉ dùng offline, và người giữ app ID cùng khóa ký. Đề xuất ưu tiên giữ nhận diện cũ, kiểm chứng Drive sớm với dữ liệu thử, chỉ quyết định đổi kho sau đo đạc. Không yêu cầu nhập token, mật khẩu hoặc khóa ký vào chat.
