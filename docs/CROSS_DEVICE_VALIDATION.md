# Kiểm chứng đồng bộ đa thiết bị

## Hotfix 1.0.1 · Google Drive thật

Windows phục vụ đúng index.html từ ZIP mới trên 127.0.0.1:4173. Android 16 AVD Quiz106 cài đè APK v1.0.0 bằng APK cùng chữ ký build 7. Sau khi đặt lại, Windows tạo đề hai câu và tạm dừng ở câu 2. Android nhận đúng phiên, đã trả lời một câu sau 12 giây. Bật chế độ máy bay, chọn 9 và đánh dấu câu 2 rồi tạm dừng. Sau khi buộc dừng và khởi động lại vẫn còn hai câu đã trả lời, 23 giây và 7 thay đổi chờ. Kết nối mạng lại tự đồng bộ về 0. Không nộp bài.

Bản sao xuất từ Windows sau đồng bộ khớp chủ và checksum. Có 17 sự kiện duy nhất, không trùng mã nào trong 65 sự kiện cũ. Một phiên từ hai thiết bị, Q001 = A (12), Q002 = B (9), tạm dừng tại Q002, có dấu trang Q002, 22 356 ms, không nộp. Không kiểm tra trực tiếp phiên bản service worker trong tab của người dùng.

Chưa kiểm thử trên Android vật lý. Kiểm tra hồi quy với tệp bị thiếu, từ chối quyền và sự cố mạng khi gửi dùng mô phỏng. Không thử phá dữ liệu thật. Phiên mới không có ảnh.

## Phase 11.1 · Hoàn thành phiên qua Drive thật

- Cùng tài khoản đã cấp quyền. Trước nâng cấp Android, kiểm tra đồng bộ xong và 0 chờ. Windows chuyển từ gói cũ sang ZIP 0.3.1, giữ 127.0.0.1:4173, kiểm tra nội dung index.html do máy chủ trả về. Không đọc được trực tiếp cache của tab người dùng. Trên AVD Android 16 cài đè APK release 0.3.0 build 3 lên 0.3.1 build 5 cùng chứng thư. Phiên 10.5 ở câu 3/4, đã trả lời hai câu, 1:00. Đề có ảnh, dấu trang câu 3 và lịch sử trước vẫn hiện.
- Bật chế độ máy bay, tắt Wi-Fi, chọn 12 ở câu 3 và A, C ở câu 4. Nộp phiên kiểm thử được người dùng cho phép. Điểm 5/5, bốn câu đúng. Buộc dừng, mở lại ngoại tuyến còn kết quả cũ 3/5, kết quả mới 5/5 và đủ 10 thay đổi chờ. Bật mạng, ứng dụng tự đồng bộ về 0, bấm đồng bộ lại vẫn 0.
- Người dùng thực hiện bước đồng bộ và xuất bản sao Windows. Đối chiếu cục bộ phần liên quan đến đề thử. Đúng chủ, checksum phần đầu và độ dài tệp hợp lệ. Giữ 43/43 sự kiện trước theo digest, nhận thêm đúng 10. Phiên hiện có 33 ID sự kiện duy nhất, nối tiếp từ hai thiết bị, một lần nộp, 84 221 ms, trạng thái submitted. Q009 = A, Q002 = tue + wed, Q007 = A, Q001 = A + C. Markdown và PNG khớp từng byte. Không đưa bản sao vào gói.
- Bản 1.0.0 chỉ tăng phiên bản và cập nhật tài liệu. So trực tiếp nội dung giải nén với 0.3.1 thấy 105/105 tệp Windows giống hệt, 97/97 mục assets và DEX của APK giống hệt, SHA-1 chứng thư không đổi. Đây là bằng chứng tương đương cho phần đã so sánh. Chưa chạy một phiên Drive mới trên APK build 6. Xem [checklist](RELEASE_CHECKLIST.md).

## Bổ sung 10.6 · Drive thật, Windows ↔ APK release 0.3.0

**Đạt cho luồng tiếp tục phiên hai chiều.** Windows portable tại 127.0.0.1:4173 do người dùng thao tác, Android 16 API 36 trên AVD mới, cài APK release versionCode 3 đã kiểm SHA-256 và chữ ký. Cả ba cấu hình OAuth cục bộ cùng project. Người dùng đăng nhập và cấp quyền trên Android. Kiểm tra Windows qua tệp xuất cục bộ do người dùng cung cấp, không điều khiển trực tiếp tab. Không dùng mock trong luồng này.

1. Windows mở một phiên luyện tập mới cho đề thử 10.5, không đảo thứ tự, chọn 12, chuyển câu 2, tạm dừng và đồng bộ. Android sau khi cấp quyền hiển thị chưa từng đồng bộ. Bấm Đồng bộ ngay, ứng dụng báo đã đồng bộ và không còn thay đổi chờ. Máy mới nhận được phiên câu 2/4, đã trả lời một câu, đồng hồ 0:17, một ảnh và lịch sử 3/5. Mở câu 1 thấy ảnh và lựa chọn 12 đã kiểm tra.
2. Android chọn Thứ ba và Thứ tư ở câu 2, chuyển câu 3 và tạm dừng. Không kiểm tra đáp án câu 2, không nộp. Đồng bộ tự động về 0 chờ. Buộc dừng rồi mở lại, màn hình chính vẫn là câu 3/4, đã trả lời hai câu, 1:00. Lần đồng bộ gần nhất cập nhật và vẫn 0 chờ.
3. Windows đồng bộ rồi xuất lại. Kiểm tra SHA-256 phần đầu hai bản sao, cùng chủ, đủ độ dài đối tượng. Markdown và PNG trùng từng byte với mẫu gốc. 20/20 sự kiện cũ của đề giữ nguyên digest. Vẫn chỉ một lượt nộp cũ. Phiên mới có 23 ID sự kiện riêng biệt, mỗi sự kiện sau tham chiếu sự kiện ngay trước, không tách nhánh. Windows ghi 1–8 (16 528 ms), Android ghi 9–23. Tổng 59 626 ms. Thứ tự Q009, Q002, Q007, Q001 và thứ tự lựa chọn khớp nguồn. Đáp án Q009 = A, Q002 = tue + wed, tạm dừng tại Q007. Không thay đổi phiên sau đối chiếu.

Giới hạn bằng chứng gồm một tài khoản, một phiên và một emulator. Không trực tiếp so ID tệp API, chưa thử tự tải lần đầu mà không bấm đồng bộ, nộp từ APK release, thu hồi quyền thật, đổi tài khoản thật, iOS hoặc Android vật lý. Không đưa bản sao, định danh tài khoản hay thông tin xác thực vào gói chia sẻ.

## Vòng kiểm thử bổ sung · Windows và Android

Theo phạm vi mới, tạm hoãn iOS. Phần này cập nhật kết luận của lần thử đầu bên dưới. Không đổi phiên bản, protocol, schema, ứng dụng cá nhân hay tài khoản. Không chuyển Cloud project. Windows chạy bản portable 10.2 ở http://127.0.0.1:4173. Android 16 API 36 là emulator, không có điện thoại vật lý kết nối.

### Đối chiếu Drive thật sau khi nộp

- Người dùng đồng bộ Windows và xuất .quizbackup. Chỉ đọc cục bộ phần liên quan đến đề thử, kiểm header SHA-256, so owner của bản sao với hash chuẩn của permissionId Android. Khớp hồ sơ và cả hai đối tượng Markdown, PNG. Không lưu định danh tài khoản vào báo cáo. Không gửi bản sao lưu lên Drive.
- Android đọc lại Drive qua ứng dụng cá nhân trước và sau thử nghiệm. Có batch trong appDataFolder, đề và ảnh trong drive. Khớp **20/20 cặp eventId và digest** với Windows, trong đó một thao tác đánh dấu và một lần nộp. Hàng chờ Android bằng 0. Bản sao Windows không chứa fileId từ API, batchId của transport hoặc số mục đang chờ. Chưa thể so trực tiếp các trường đó ở hai máy.
- Nạp riêng 20 sự kiện và đối tượng tham chiếu qua LocalStore.stage/apply trong kho tạm fake-indexeddb. Dựng lại tiến độ hai lần. Lượt đầu nhận 20, lượt hai thêm 0. Cùng phiên đã nộp, 22 165 ms, đúng 3/4 câu (75%), điểm có trọng số 3/5 (60%), sai Q002, một dấu trang và một kết quả. Không phát sinh sự kiện gửi ngược. Đây là kiểm tra dữ liệu từ Windows, không phải quan sát trực tiếp màn hình kết quả.
- Sự kiện đánh dấu quan sát được tạo trên Android. Không có bằng chứng đã ghi dấu trang ở thao tác Windows đầu tiên. Không có lượt đánh giá ôn tập thật trong đề này.

### Ma trận A–H đã chạy

| Ca | Phép thử | Kết quả và giới hạn |
|---|---|---|
| A | Windows → Android → Windows | Drive thật, phục hồi bài, đảo thứ tự, con trỏ, thời gian, đáp án, ảnh, dấu trang và lần nộp. Khớp log và kết quả tính lại. |
| B | Hai phiên riêng khi ngoại tuyến | Hai đề riêng trong Vitest. Trong E2E, hai bài tách từ cùng đề được nộp offline ở hai phía và xuất hiện đủ hai kết quả. |
| C | Hai máy sửa cùng câu | Windows chọn 08:30, Android chọn 09:00. Có cảnh báo, chưa báo đồng bộ thành công. Giữ cả hai, đối chiếu hai đáp án khác nhau. |
| D | Hồ sơ Windows sạch | Khôi phục qua Drive giả lập. So toàn bộ attempts, bookmarks, questionProgress, reviewStates (gồm dueAt), syncEvents, syncOutbox với APK và Windows nguồn sau một lượt ôn. Không xóa kho thật để thử. |
| E | Mất phản hồi sau khi nhận batch | Drive giả lập nhận upload rồi ngắt kết nối trước khi trả lời. Tự thử lại, một batch cùng logicalId, không nhân đôi kết quả. Vitest còn mô phỏng ngắt tiến trình và tải thiếu. |
| F | Mất quyền khi còn bài | 401 giả lập sau khi trở lại online. Giữ các thay đổi chờ, không báo đã đồng bộ. Cấp quyền lại thành công. Không thu hồi quyền thật. |
| G | Chuyển tài khoản | Hai danh tính giả lập. Tài khoản thứ hai trống, không ghi sang kho đó. Quay lại tài khoản đầu thấy đủ hai kết quả. |
| H | Nâng cấp APK | Cài đè gói validation build 2 → 3 bằng adb install -r, cùng khóa và origin. Mở offline, so bằng nhau cả 8 bảng sessions, sessionAnswers, syncEvents, syncOutbox, attempts, questionProgress, bookmarks và deviceSettings. Còn 9 thay đổi chờ, một bài đã nộp, một bài dở, đáp án và dấu trang. Đây là nâng versionCode thật, cùng mã ứng dụng. Migration schema cũ và rollback thử riêng trong Vitest. |

B–G dùng Windows Chromium và WebView của APK thực trên emulator, mock Google authorization và Drive trong test. Hai phía được mô phỏng tín hiệu offline. Phép thử A và H có tắt mạng emulator thật. Chưa chạy B–G với hai thiết bị vật lý và Drive thật. Cài đặt học chung, đổi revision, cạnh tranh đánh giá và xóa được kiểm tra ở tầng engine qua transport bộ nhớ. Không suy diễn những phép thử này thành kết quả Drive thật.

### Lệnh chạy lại cặp Windows và emulator

Mở portable Windows đã cấu hình web client, bật emulator thử nghiệm. Dùng PowerShell tại gốc dự án, JDK 21, Android SDK 36 và adb trên PATH. Chỉ dùng gói .validation cho phép thử này. Không dùng thông tin đăng nhập Google trong gói thử.

```powershell
pnpm build:native
pnpm exec cap sync android
Set-Location android
.\gradlew.bat -I ../scripts/android-validation.gradle :app:assembleDebug
Set-Location ..
$env:TEST_ANDROID_SERIAL='emulator-5586'
adb -s $env:TEST_ANDROID_SERIAL install -r .cache/qa105-build/outputs/apk/debug/app-debug.apk
adb -s $env:TEST_ANDROID_SERIAL shell am start -W -n app.quizstudio.personal.validation/app.quizstudio.personal.MainActivity
$env:TEST_PORTABLE='1'
$env:TEST_GOOGLE_MOCK='1'
pnpm test:e2e tests/sync.spec.ts --reporter=list
```

Thay serial bằng emulator từ adb devices. Để thử H, tạo một bài đã nộp và một bài tạm dừng có dấu trang trong hồ sơ khách của gói thử. Ghi nhận trạng thái trước cập nhật. Chạy lại lệnh Gradle trên với -PvalidationUpgrade, cài đè cùng APK đầu ra và so dữ liệu khi offline. Chỉ chạy lại trên gói thử trống hoặc cùng versionCode thích hợp. Đã gỡ riêng gói validation sau thử nghiệm. Không gỡ gói cá nhân.

### Kết quả công cụ

- Prettier, ESLint và tsc đạt. Vitest 134/134. Chromium 21/21 và Edge 21/21 trên production web. Chromium dev 4/4 với mock. Cặp Windows portable và APK 1/1, gồm các bước B–G nêu trên. Bài thử ban đầu đếm cả liên kết Học tiếp ở đầu trang, đã sửa để đếm đúng hàng phiên và kiểm tra cả hai câu trả lời.
- Kiểm thử tải Windows Chromium với IndexedDB và transport bộ nhớ 1/1. Khôi phục 103 đề, 2 107 sự kiện và 1 000 bài nộp. Không dùng số này làm benchmark Google Drive.
- Build web, Windows và Android debug đạt. Android lint 0 lỗi, 30 cảnh báo. Instrumentation kiểm tra tài nguyên nhúng của APK cá nhân đã cài 1/1. Không thay gói phát hành, không thử ký release.

## Lần thử đầu · Lưu để đối chiếu

**Kết luận lúc đó** — Đã thử hai chiều qua Google Drive thật giữa Windows và APK debug Android trên emulator. Chưa nghiệm thu ba nền tảng. iOS chỉ có mô phỏng giao tiếp giữa React và native. Chưa kiểm tra trên điện thoại vật lý. Không đổi Cloud project, schema, thuật toán đồng bộ, quyền hoặc phiên bản ứng dụng.

## Bằng chứng Drive thật

Máy Windows chạy portable tại http://127.0.0.1:4173. Emulator Android 16, API 36, APK debug 0.2.0 đã cài từ 10.3. Hai bản cài này có trước thay đổi nhãn UI ở 10.5. Người dùng thao tác trên Windows và cung cấp ảnh chụp. Chrome thử nghiệm riêng không đăng nhập được, công cụ điều khiển tab hiện tại lỗi sandbox. Phía Android kiểm tra bằng giao diện APK, đọc IndexedDB của đề thử và quan sát metadata trả về khi đồng bộ. Không ghi token, địa chỉ tài khoản hay ID tệp vào báo cáo.

1. Client web và Android có cùng project Google Cloud. Người dùng xác nhận trên Windows có bài Android 10.3 đạt 1/1. Không tạo namespace hay di chuyển dữ liệu. Chưa so trực tiếp permissionId, fileId và batchId ở cả hai client. Chưa có client iOS để đối chiếu.
2. Windows nhập test105.md và bird105.png từ release/Sync-10.5, xáo câu và đáp án, tạm dừng. Android nhận một phiên ở câu 2/4, 17 276 ms, Q002 chọn mon. Thứ tự Q002, Q007, Q009, Q001. Thứ tự đáp án tương ứng mon/tue/wed, A/B, A/B, B/A/C. Không thấy sự kiện dấu trang ở lượt Windows đầu tiên nên không tính chiều này là đạt cho dấu trang.
3. Android đọc được batch trong appDataFolder và deck/asset trong drive, có appProperties của quiz-studio. SHA-256 của Markdown và PNG trên Android khớp hai tệp Windows. Giá trị rút gọn lần lượt là a862634d46cc và 097941eb06ce. Ảnh 5 217 byte. ID tệp ứng với hai digest ổn định qua các lượt liệt kê trên Android.
4. Tắt mạng emulator, mở đúng phiên, chọn 12 và đánh dấu Q007, chuyển sang Q009, thấy ảnh. Tạm dừng ở 19 124 ms. Giữ nguyên mã phiên, thứ tự câu và lựa chọn. Hàng chờ 6 → 0 khi có mạng. Ảnh Windows hiển thị đúng 2/4 câu đã trả lời, 0:20 (làm tròn lên), 1/1 ảnh. Ảnh trang chủ không chứng minh trực tiếp con trỏ câu 3, lựa chọn cụ thể hoặc dấu trang trên Windows.
5. Theo xác nhận của người dùng, nộp trên emulator. Điểm 3/5, 22 165 ms. Q002 sai, ba câu còn lại đúng. Sau hai lần đồng bộ lại, vẫn một phiên, một sự kiện nộp, một kết quả, bốn dòng tiến độ, dấu trang Q007, hàng chờ 0. Chưa có lượt tự đánh giá nên không suy ra lịch ôn từ bài thật. Chưa quan sát kết quả cuối 10.5 trên Windows. Dữ liệu thử được giữ lại.

## Kịch bản và giới hạn

| Ca | Kiểm chứng tự động | Kiểm chứng thực tế |
|---|---|---|
| A · chuyển phiên | Ba kho độc lập chuyển phiên, đổi revision giữa chừng, giữ seed, thứ tự, lựa chọn, thời gian, điểm và lịch sử. Playwright mô phỏng web → Android → iOS, cả ba hiện cùng kết quả. | Windows → Android và bản tóm tắt ngược lại. Nộp trên Android. Thiếu iOS. |
| B · hai bài offline | Hai kho làm hai đề, một đúng và một sai, kết nối đồng thời. Mỗi kho có đúng hai bài và không còn dữ liệu chờ. | Chỉ thử một máy học offline. |
| C · cùng phiên | Gộp thay đổi độc lập, lấy thời gian lớn hơn, tách hai đáp án xung đột, từ chối quyết định cũ, giữ bài đã nộp. | Chưa tạo xung đột thật. |
| D · máy mới | Kho thứ tư trống phục hồi đề cũ/mới, ảnh, lịch sử, dấu trang, câu sai, đánh giá, cài đặt và thống kê. | Android đã có hồ sơ, chỉ phục hồi đề mới. |
| E · gián đoạn | Ngắt sau khi ghi batch trước khi xác nhận, đóng và mở lại kho, kiểm cùng batch và một kết quả. Tệp hỏng hoặc thiếu không làm tiến con trỏ. | Đồng bộ lặp sau khi nộp, chưa buộc dừng giữa upload thật. |
| F · mất quyền | Mô phỏng 401 sau khi học offline, hiển thị cần cấp lại quyền và số chờ, cấp quyền lại và đồng bộ. Hàng đợi tồn tại qua lần mở lại. | Không chủ động thu hồi quyền thật. |
| G · đổi tài khoản | Mô phỏng GIS, kiểm tra owner khác, cách ly hồ sơ, không gửi lại sự kiện đã nhận. | Chưa thử hai tài khoản Google thật. |
| H · nâng cấp | Nâng kho thử v1 có lịch sử, phiên dở và hàng đợi lên schema hiện tại. So từng sự kiện, tiến độ, dấu trang, đáp án. Sai nguồn thì rollback. | Kế thừa thử cài đè APK ở 10.3. Chưa thử nâng cấp iOS. |

Các ca domain dùng fake-indexeddb và kho trao đổi giả lập. [Sync Engine](../src/core/sync/engine.test.ts) kiểm tra kết quả sau rebuild và nhiều vòng replay, gồm đánh giá đồng thời và lịch ôn. [Local](../src/data/repositories/local.test.ts) kiểm tra migration. [E2E](../tests/sync.spec.ts) dùng IndexedDB trình duyệt và Drive giả lập. WebKit dùng cùng byte dưới dạng ArrayBuffer cho mock upload vì Playwright không đọc được Blob. Không tính đây là phép thử SDK native hay Keychain.

## Chạy lại

Chạy lint, typecheck, test, build và test:e2e theo README. Với PowerShell, dùng cửa sổ riêng cho các biến giả lập, không dùng dữ liệu cá nhân.

```powershell
$env:TEST_DEV='1'
$env:TEST_GOOGLE_MOCK='1'
$env:TEST_IOS_BRIDGE='1'
$env:VITE_GOOGLE_CLIENT_ID='123-test.apps.googleusercontent.com'
$env:VITE_GOOGLE_PICKER_API_KEY='mock-only'
$env:VITE_GOOGLE_PROJECT_NUMBER='123'
pnpm test:e2e tests/sync.spec.ts tests/local.spec.ts tests/google.spec.ts tests/markdown.spec.ts
$env:TEST_BROWSER='webkit'
pnpm test:e2e tests/sync.spec.ts
```

Dùng TEST_IOS_BRIDGE=1 với mã nguồn hiện tại. Thử ép bridge mobile vào portable cũ 10.2 thất bại ở bước chọn tài khoản vì bản đó chưa tích hợp native. Chạy lại với hai hồ sơ web trên portable và Drive giả lập đã đạt. Không trộn hai cấu hình.

## Điều kiện cho ba nền tảng khi tiếp tục iOS

Dùng bản iOS đã ký theo [hướng dẫn](IOS.md), Android thật và Windows. Xuất bản sao từng hồ sơ trước khi thử. Chạy đủ sáu chiều với cùng tài khoản thử. So permissionId, fileId, batchId, digest và trạng thái bài ở nguồn và đích. Thử hiển thị dấu trang, danh sách câu sai, dueAt, cài đặt, lịch sử, khôi phục sạch và cập nhật. Lặp B–H trên hồ sơ thử, không dùng tài khoản chính để phá hỏng tệp hay thu hồi quyền. Nếu không thấy đúng kho, dừng ghi và giữ dữ liệu nguồn theo [hướng dẫn khôi phục](RECOVERY_GUIDE.md).
