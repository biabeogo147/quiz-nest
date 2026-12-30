# Trạng thái triển khai Quiz Studio

## 1.1.0-rc.3 · Windows x64 và Android build 11

- Đóng gói ZIP và APK ký cùng SHA-256 trong release/1.1.0-rc.3. Lint, typecheck, build web, Vitest 144/144, Playwright shell 7/7, Windows portable 7/7 (Drive giả lập). Đã kiểm tra shortcut và máy chủ Windows tại origin cũ.
- Emulator Android 16 mới, hồ sơ khách RC1 nhập Markdown và nộp 2/2. Cài đè RC3, buộc dừng, khởi động lại emulator, kiểm tra lại 2/2 và phiên bản trong Cài đặt. Chưa thử điện thoại thật hoặc Drive thật ở RC3. Lỗi lưu trữ RC2 chưa rõ nguyên nhân, nên sao lưu trước khi nâng cấp.

## F17 · Phiên bản trong Cài đặt

Đã kiểm tra nhãn v1.1.0-rc.2 trên Edge với dist-windows và APK debug trên emulator Android 16 sạch, khớp versionName. Lint, typecheck, Vitest 144/144, Playwright shell 7/7 gồm tải lại offline, build web, Windows và Android debug đạt. Không cập nhật gói đã phát hành, không kiểm thử Drive thật trong thay đổi này. Giữ cảnh báo nâng cấp Android bên dưới.

## 1.1.0-rc.2 · Launcher Windows, Android tạm giữ

- Windows hiển thị “Cập nhật và khởi động lại” khi nhận diện gói khác trên cùng cổng. Hủy giữ nguyên máy chủ. Xác minh chủ sở hữu, đường dẫn runtime, mã máy chủ và phản hồi trước khi dừng. Không có API tắt máy chủ qua HTTP. Nhận diện theo nội dung, thư mục và cấu hình, không kiểm tra phiên bản trên mạng.
- Lint, typecheck, Vitest 144/144, build web, Edge 26/26, Windows portable 7/7 gồm mock Drive. Cổng cô lập 4186 kiểm tra Hủy, xác nhận bằng nút WPF tự động trong bản sao thử, giữ phiên, điểm và cập nhật shortcut. Kiểm tra thêm chuyển từ gói RC1 cũ trên cổng thử. Không cài đè bản Windows của người dùng.
- Android build 10 ký thành công. Trên Share13, sau khởi động lại emulator và nâng RC1 lên RC2, thấy phiên dở thay cho kết quả trước, nộp được 1/1. Buộc đóng rồi mở lại làm mất kho thử. WebView ghi LevelDB corruption, missing start of fragmented record và tự tái tạo IndexedDB. Chưa xác định nguyên nhân. 103 mục assets và DEX giống RC1. Nhập mới, nộp 1/1, buộc đóng và khởi động lại Android vẫn giữ 1/1. Không kết luận an toàn nâng cấp. Tạm giữ APK, không dùng kho thật, cần tái hiện trên hồ sơ mới và máy thật trước khi chia sẻ. Không thay cơ chế lưu trữ, chưa thử Drive thật.


## 1.1.0-rc.1 · Chia sẻ giới hạn

- Gói cục bộ trong release/1.1.0-rc.1. Giữ nguyên 1.0.2. APK ký build 9, Windows x64 portable, SHA-256 và hướng dẫn. Bổ sung giấy phép Material Symbols vào cả hai gói.
- Lint, typecheck, Vitest 144/144, build web và Edge production 26/26. Windows portable 7/7 gồm Drive mô phỏng, launcher, shortcut, cập nhật hai bản dựng kiểm thử, giữ đáp án và điểm. Các bộ có ca trùng nhau.
- Emulator riêng Share13 ngoại tuyến. Cài 1.0.2, nhập single-choice, chọn 08:45, tạm dừng. Cài đè APK đã ký, kiểm tra phiên bản 9, tiếp tục và nộp không chọn lại, được 1/1. Kiểm tra chữ ký, checksum và quét mẫu bí mật, tệp cá nhân trên cả hai gói.
- Chưa thử Drive thật, Android vật lý hoặc xác nhận khớp Stitch toàn bộ. Giữ bước chọn tệp ở Thư viện trong khi chờ quyết định 01/13. Không nâng bản cá nhân, không phát hành công khai.


## Stitch v3 · Đợt 01–06, 13, 16 · đang đối chiếu

[Phạm vi](STITCH_IMPLEMENTATION_MAP.md) · [Quyết định](STITCH_DESIGN_ISSUES.md) · [48 ảnh Edge và 3 ảnh Android](STITCH_VISUAL_QA.md). Đã nối tám luồng với dữ liệu hiện hành, giữ vùng chưa có mẫu. Chưa nghiệm thu pixel hoặc phát hành. Không đổi parser, engine, schema hay giao thức. Đưa useSyncRuntime lên App để không khởi động lại scheduler lúc đổi khung giao diện. Trước khi sửa, mock Picker phát hiện POST ngoài dự kiến khi sang Chi tiết. Sau sửa, giữ nguyên kiểm tra GET và qua cả hai bài mô phỏng.

- Lint, typecheck, 144 kiểm thử Vitest đạt. Edge production 24/24. Edge dev 4/4 gồm IndexedDB, Markdown, Google Picker giả và đồng bộ Drive mô phỏng. Build web, Windows và APK debug thành công. Cài APK debug trên bản sao Handoff12 và kiểm tra mở offline. Không thử Drive thật, máy Android thật, iOS, chữ ký release hoặc nâng cấp trên hồ sơ cá nhân.
- Bổ sung tests/stitch.spec.ts cho Ctrl+K, lọc, đổi kích thước, ôn theo đề và chọn khoảng trong bài đọc. activity.test.ts kiểm tra chuỗi ngày qua năm mới, hôm qua và ngày trống.
- Còn rà độ khớp và trạng thái hiếm theo sổ QA. Chưa thay giao diện ngoài phạm vi, chưa cài lên bản cá nhân.

## Phase 12.0 · Kiểm kê và bàn giao Stitch · Chờ review

[Rà soát Stitch v2](../design/handoff/STITCH_V2_GAPS.md) · 42 mẫu, 265 ảnh, 65 cảnh. Còn 26 cảnh thiếu, 22 cảnh thiếu một phần và 3 cảnh thiếu biến thể tablet của màn kiểm tra lô. Giữ kết quả đối chiếu bản gốc bên dưới.

[Bối cảnh](../design/handoff/APP_CONTEXT.md) · [Bản đồ và ảnh](../design/handoff/FLOW_INDEX.md). Đã đối chiếu 40 mẫu với 21 luồng trên Windows và Android. Có 6 Covered, 11 Extended và 4 Missing. Cần duyệt bổ sung xác nhận nộp, xử lý xung đột, lấy dữ liệu giữ riêng sau đặt lại và phục hồi khi mở trang lỗi. Chưa thay giao diện, logic hoặc dữ liệu người dùng.

Bổ sung hai hướng tablet cho 21 hồ sơ. Đã kiểm tra liên kết và 265 ảnh PNG, gồm 61 Edge desktop, 60 Edge mô phỏng mobile, 61 tablet dọc (800 × 1280), 61 tablet ngang (1280 × 800) và 22 APK debug trên emulator. Tablet dùng Edge cảm ứng mô phỏng, chưa thử xoay trên phần cứng thật. Các kết quả sau thuộc lần audit ứng dụng ban đầu. Lint, typecheck, build web và Android debug đạt. Vitest 143/143, E2E Edge 10/10 cho học, ôn và ổn định, 1/1 cho hai hồ sơ dùng Drive mô phỏng. Không thử Drive thật, Android vật lý hoặc iOS trong đợt này.

## 1.0.2 · Đặt lại theo Drive

Đã triển khai [dấu đặt lại và lưu riêng](SYNC_PROTOCOL.md). Kiểm thử Drive mô phỏng cho cả xóa hết và còn lịch sử ẩn, máy thứ hai ngoại tuyến có bài dở, nhập lại bản tách hai lần, lỗi ghi cuối giao dịch, khác tài khoản và mất một phần. Chromium dùng hai hồ sơ với Drive mô phỏng. Xem [kết quả và giới hạn](RELEASE_CHECKLIST.md). Không xóa hoặc thao tác Drive thật, không yêu cầu người dùng nghiệm thu. Bản Windows tại đường dẫn shortcut có hiệu lực từ lần khởi động máy chủ kế tiếp.

## Hotfix 1.0.1 · Windows và Android

- Tái hiện năm lỗi kiểm thử trước khi sửa. Kiểm tra lịch sử và tệp cũ trước khi gửi, giữ hàng chờ khi mất tệp, tra lại một lần và phân biệt đề, ảnh, lịch sử với lỗi cấp quyền. Không thêm màn hình, đổi định dạng dữ liệu hoặc xóa từ ứng dụng.
- Khắc phục riêng tài khoản thử với sự đồng ý của người dùng. Khớp chủ, đối chiếu nội dung và thử khôi phục đủ 65 sự kiện cùng 3 đối tượng trong bộ nhớ, nhập lặp không trùng. Xác nhận Drive từ 17 tệp lịch sử xuống 0 trước khi thử lại. Không đóng gói công cụ tạm hoặc bản sao.
- Lint, typecheck, build web, Windows và Android release đạt. Vitest 140/140, Chromium production 24/24, portable 7/7. Dev 3/3 sau khi bổ sung hai biến môi trường Google Picker giả lập cho lượt chạy thử. Không cộng các bộ chồng lặp.
- [Đối chiếu Drive thật](CROSS_DEVICE_VALIDATION.md) · [Phục hồi](RECOVERY_GUIDE.md). Giữ bản cũ để quay lại trên Windows. Android không hạ versionCode hoặc gỡ để quay lại, dùng bản sửa cùng khóa với mã phiên bản cao hơn. Chưa thử điện thoại thật. iOS tạm hoãn.

## Windows · Lối tắt Desktop sau 11.1

Bản đóng gói bổ sung trong release/1.0.0-desktop giữ nguyên mã web, runtime, phiên bản và dữ liệu 1.0.0. Sau khi khởi động hoặc nhận diện đúng máy chủ, launcher gọi shortcut.ps1 tạo lối tắt với QuizStudio.ico. Không đổi execution policy và không cần quyền quản trị. Máy chủ vẫn chạy khi không thể ghi Desktop.

Đã thử tạo mới, mở lại không ghi lại liên kết, đổi thư mục, bảo vệ lối tắt tùy chỉnh và không tạo khi cổng bận trên Desktop tạm. Windows portable 7/7 gồm Drive giả lập, pnpm validate đạt với 134/134 Vitest. Cập nhật bản cài hiện tại và kiểm tra launcher trên 4173 trả HTTP 200. Không thay đổi APK hoặc OAuth.

## Phase 11.1 · Personal Release 1.0.0

Chuẩn bị cục bộ ZIP Windows x64, APK Android ký build 6, ZIP nguồn và checksum trong release/1.0.0. Giữ iOS deferred ở cấu hình cũ. Không phát hành GitHub, không tạo hoặc đẩy tag. Tag đề xuất v1.0.0 khi có repository Git.

[Checklist và giới hạn](RELEASE_CHECKLIST.md) · [Đối chiếu Drive](CROSS_DEVICE_VALIDATION.md) · [Ghi chú](../CHANGELOG.md). Bản ứng viên 0.3.1 kiểm tra Drive thật thành công. Bản phát hành kiểm tra nâng cấp Android trên AVD riêng, Windows portable và kiểm tra tự động. Giữ bản 0.3.1 đang chạy của người dùng. Dừng sau 11.1.

## Phase 11.0 · Ổn định 0.3.1

Phạm vi Windows local, Android APK build 5 và Drive. iOS tạm hoãn, giữ dự án 0.3.0. [Báo cáo cuối](FINAL_AUDIT_REPORT.md) ghi lỗi, mức độ, đo tải, phạm vi bảo mật và bước thủ công.

- Sửa mất phần xem trước khi nhập theo lô và nguy cơ nhập nhầm tệp cũ. Giảm xử lý ảnh dư thừa. Sửa điều hướng ở biên, nhãn timer và hướng dẫn nhập. Thêm ba E2E hồi quy. Không đổi schema, khóa, origin, dữ liệu hoặc protocol.
- Format, lint, strict typecheck, Vitest 134/134, Chromium 24/24, Edge 24/24, dev 4/4, portable 7/7, tải 1/1 đạt. Web, Windows và APK release build thành công. Emulator API 36 ngoại tuyến giữ 1/1 điểm qua cài đè build thử 4 lên 5.
- Gói trong release/0.3.1. Chưa publish. Đã kiểm Google giả lập, chưa lặp lại Drive thật trên 0.3.1. Chưa xác minh điện thoại vật lý. Dừng tại 11.0.

## Phase 10.6 · Phân phối cá nhân 0.3.0

- Gói cục bộ trong release/0.3.0 gồm ZIP Windows x64 kèm Node 24.24.0, APK release build 3 và ZIP mã nguồn kèm SHA-256. Không publish. Giữ nguyên dữ liệu, ID, schema và protocol. [Cách cài và tạo lại](../README.md), [khôi phục](RECOVERY_GUIDE.md), [checklist](RELEASE_CHECKLIST.md).
- Windows, Node 22.14.0, pnpm 11.9.0. Format, lint, typecheck, web build, Vitest 134/134 (gồm migration, backup, chống nhập trùng, sai hồ sơ), Chromium 21/21, dev 4/4. ZIP portable 7/7 với Google giả lập, thử launcher, cổng bận, dùng lại, dừng, học và cập nhật giữa hai build. Bản giải nén thử đổi riêng sang 4186 để giữ máy chủ thật 4173. Vite cảnh báo kích thước chunk.
- Không có metadata Git. Từ ZIP nguồn giải nén ngoài repo đã cài frozen lockfile, sync:native kiểm 89 tệp mỗi nền tảng và build Android debug. JDK 21, SDK 36. Release ký và kiểm bằng apksigner. Gradle cảnh báo API cũ. Kiểm thử trên AVD Android 16 API 36 riêng, bật chế độ máy bay, cài build 3, nhập clock.md qua Files, chọn 08:45, buộc dừng, học tiếp. Cài đè build thử 4 cùng khóa và cùng mã ứng dụng, nộp không chọn lại đạt 1/1. Build 4 chỉ dùng thử, không phân phối. Chưa thử điện thoại thật hoặc nâng cấp từ release trước.
- **Kiểm tra bổ sung sau khi đăng ký OAuth release** — [Windows ↔ APK release qua Drive thật](CROSS_DEVICE_VALIDATION.md) đạt cho tiếp tục phiên 10.5, kiểm tra ảnh và đáp án, đồng bộ hai chiều, mở lại sau buộc dừng và đối chiếu backup Windows. Phiên dừng ở câu 3/4, hai câu đã trả lời, 23 sự kiện khác nhau nối tiếp, không thêm lần nộp. Chạy lại pnpm validate đạt, gồm 134/134 kiểm thử. Không đổi mã hoặc ký lại gói. Chưa thử máy Android vật lý.
- Trước khi đăng ký client release, Drive thật được đọc lại trên APK debug đã cấp quyền. Có batch trong appDataFolder, đề và ảnh trong drive, bài thử 10.5 có một kết quả 3/5 và 0 chờ. Bằng chứng debug tách riêng với kiểm tra bản ký mới. Chưa thử chuyển project, phục hồi khóa trên máy khác hoặc build, ký và chạy iOS do thiếu Mac/Xcode và provisioning.
- pnpm audit không báo lỗ hổng đã biết. Đã kiểm SHA-256, CRC và rà mẫu credential, dữ liệu riêng đã biết trong APK (587 mục), ZIP Windows (109 mục) và nguồn (238 tệp). Không phát hiện trùng. Không kiểm được lịch sử Git. Công cụ đọc Drive đã trả kết quả nhưng không tự thoát, đã dừng riêng tiến trình kiểm tra.
- Giữ JSON và bản sao cá nhân tại chỗ theo yêu cầu, loại khỏi gói. Khóa ký ngoài workspace, cần tự sao lưu bảo vệ bằng mật khẩu riêng theo [hướng dẫn](ANDROID.md). Không gửi nguyên thư mục làm việc. Dừng ở 10.6.

## Phase 10.5 · Kiểm thử bổ sung Windows và Android

iOS tạm hoãn theo yêu cầu. [Ma trận và lệnh chạy lại](CROSS_DEVICE_VALIDATION.md). Bản sao lưu sau nộp trên Windows đã khớp mã đối chiếu hồ sơ và 20/20 sự kiện với ứng dụng Android cá nhân trên emulator. Khớp Markdown và ảnh. Dựng lại hai lần cho một kết quả 3/5, 3 câu đúng, 1 sai, 1 dấu trang và 22 165 ms. Chưa so trực tiếp ID file và batch của API hai phía.

- Thêm cấu hình Gradle cho APK thử riêng và mở rộng tests/sync.spec.ts. Windows portable và APK trên emulator cùng chạy E2E với Drive và OAuth giả lập. Đã kiểm tra sửa đồng thời, tách bài, hai lần nộp offline, ngắt phản hồi, 401, đổi hồ sơ, lịch ôn và khôi phục kho mới. Không thu hồi quyền thật. Cài đè APK thử build 2 → 3 giữ 8 bảng và 9 thay đổi chờ. Đã gỡ gói thử.
- Vitest 134/134, Chromium 21/21, Edge 21/21, dev 4/4, cặp Windows–APK 1/1, kiểm thử tải 1/1, Android instrumentation 1/1. Prettier, lint, typecheck và build web, Windows, Android debug đạt. Android lint còn 30 cảnh báo. Chưa thử điện thoại vật lý hoặc toàn bộ kịch bản bằng Drive thật. Dừng tại 10.5.

## Phase 10.5 — Cross-device Synchronization Validation (lần đầu)

[Biên bản kiểm chứng A–H](CROSS_DEVICE_VALIDATION.md). Đã chạy kiểm thử tự động và thử Drive thật giữa Windows portable và emulator Android 16. **Chưa nghiệm thu toàn bộ ba nền tảng.** Không đổi giao thức, schema, OAuth project hoặc dữ liệu cũ. Người dùng đồng ý giữ bài kiểm thử 10.5.

- Windows tạo phiên. Android mở đúng câu 2, ảnh và Markdown khớp SHA-256, tiếp tục offline đến câu 3 rồi gửi 6 thay đổi. Ảnh người dùng cung cấp trên Windows khớp số câu đã trả lời và thời gian. Android nộp 3/5, đồng bộ lại hai lần vẫn một kết quả và hàng chờ 0.
- Đã bổ sung kiểm thử chuyển phiên, phục hồi kho trống, tính lại tiến độ, ngắt giữa upload, cấp lại quyền, đổi tài khoản và nâng cấp kho có dữ liệu. Giao diện tách vị trí câu, số câu đã trả lời và số câu đã nộp. Xung đột mới dùng tiêu đề và nhãn đáp án theo thứ tự hiển thị. Không ghi lại xung đột cũ.
- ESLint, TypeScript, 134/134 Vitest, Chromium production 21/21, Chromium dev 4/4 và WebKit 1/1 với Drive giả lập đạt. Portable web hai hồ sơ với Drive giả lập đạt 1/1. Ép mock bridge native vào gói Windows 10.2 cũ không đạt, xem báo cáo. Build web, Windows, sync:native (89 tệp mỗi nền tảng) và Android assembleDebug đạt. Không cài đè hoặc thay gói phân phối hiện có.
- Chưa đối chiếu trực tiếp permissionId/fileId hai máy, dấu trang từ Windows và kết quả cuối trên Windows. Chưa thử iOS thật, phần cứng Android hoặc đủ sáu chiều. Chưa phát hành. Dừng tại 10.5.

## Phase 10.4 — iOS Native Application

[Hướng dẫn iOS](IOS.md) · Có mã tích hợp, **chưa build hoặc ký bằng Xcode**. Giữ app.quizstudio.personal, capacitor://localhost, icon, launch screen và giao thức hiện có. Cấu hình Debug/Release 0.2.0 (2). Thêm GoogleSignIn 9.2.0 qua SwiftPM, cấu hình client riêng và xử lý URL tại SceneDelegate. Dùng chung xác minh Drive, Files, Share, IndexedDB và đồng bộ khi hoạt động. Không chuyển dữ liệu thật, không sửa schema hoặc thay đổi khóa Android.

- Windows không có Xcode, Simulator, Swift hay quyền ký Apple. Đã parse project.pbxproj bằng xcode 4.0.0, kiểm tra tham chiếu package, hai cấu hình build, plist, privacy manifest, storyboard và PNG (icon 1024², splash 2732²). Kiểm tra 89 tệp web đóng gói khớp dist-native, không dùng service worker hoặc remote server. Kiểm tra tĩnh không thay thế xcodebuild.
- ESLint, typecheck, Vitest 131/131 (gồm expiry, callback muộn, cấu hình thiếu, migration hàng chờ và rollback), build web và sync:native đạt. Rollup còn cảnh báo chú thích Zod và chunk lớn. Chromium production 20/20 và dev 4/4 gồm Drive giả lập đạt.
- Playwright WebKit trên Windows đạt 4/4 bài study và 1/1 bài chuyển phiên qua Drive và bridge iOS giả lập. Lần đầu mock lỗi do Playwright không đọc được Blob từ request. Sau khi mock đọc cùng byte dạng ArrayBuffer, đã thử được khôi phục quyền sau reload, tiếp tục và nộp phiên đã tạo trên hồ sơ khác. Không sửa đường truyền production. Chạy lại bài sync với TEST_BROWSER=webkit, TEST_DEV=1, TEST_IOS_BRIDGE=1 và các biến mock Google như trong hướng dẫn kiểm thử web.
- Chờ client iOS đúng bundle ID, Mac, Xcode, signing, kiểm tra SDK và Keychain thật, iOS Simulator, iPhone, Files, VoiceOver, offline, đình chỉ, phục hồi, cập nhật và đối chiếu Drive thật giữa thiết bị. Chưa có IPA. Không phát hành. Dừng tại 10.4.

## Phase 10.3 — Android Native Application

[Hướng dẫn Android](ANDROID.md) · Quiz Studio 0.2.0 (code 2), app.quizstudio.personal, Android API 24–36 (min/target). APK thử nghiệm ở release/QuizStudio-Android-0.2.0-debug.apk kèm SHA-256. Origin WebView, IndexedDB, ID, migration, engine và giao thức giữ nguyên. Bổ sung AuthorizationClient 22.0.0, xử lý Back, inset, màu thanh hệ thống, bàn phím, chọn tệp và ký theo biến môi trường. Không đóng gói JSON Google. Workspace không có .git.

- ESLint và TypeScript đạt. Vitest 129/129, Playwright production 20/20, dev 4/4 (bao gồm GIS, Drive hai hồ sơ giả lập). Web và native build đạt, kiểm tra 89 tệp nhúng. Còn cảnh báo Rollup về Zod và kích thước chunk.
- Gradle build debug, AndroidTest, release unsigned đạt. Android lint không có lỗi, 30 cảnh báo chủ yếu icon, resource, cấu hình backup và Gradle. Kiểm tra APK bằng apksigner và đọc 591 mục không thấy client ID hay secret từ JSON cục bộ. Instrumentation 1/1 đạt.
- Emulator Android 16, API 36, Google Play services. Cài đè debug 0.1.0 → 0.2.0, giữ mã phiên khách, đáp án và 8 thay đổi chờ. Tắt mạng, mở lại, thử bảng chia sẻ sao lưu. Nhập Markdown bằng Files, chọn đáp án, buộc dừng, mở lại đúng phiên khi offline, xoay màn hình, Back đóng hộp nộp, đạt 1/1. Không tràn ngang tại 320 và 694 CSS px. Đã mở bàn phím Android ở ô dán đề.
- **Drive thật trên emulator**. Người dùng cấp quyền qua giao diện Android. Kiểm tra kết nối thành công. Theo xác nhận của người dùng, giữ đề “Kiểm thử Android 10.3” và lịch sử trong tài khoản. Sau khi có mạng, 7 thay đổi chờ về 0, hai lần upload HTTP 200. Cài lại APK cuối bằng adb install -r, mở lại còn 1/1 và tự kết nối lại, trạng thái Đã đồng bộ. Không nhập dữ liệu khách vào tài khoản.
- Chưa có khóa release, điện thoại thật, kiểm tra Drive thật trên hai máy, thử từ chối/thu hồi/hết hạn trên Google thật, TalkBack, tệp ảnh và bài đọc dài trên APK. Đổi tài khoản và lỗi 401 có kiểm thử giả lập. Chưa sẵn sàng phát hành. Dừng tại 10.3.

## Phase 10.2 — Windows Local Web & Packaging

Đã tạo [gói Windows x64](WINDOWS.md) tại release/QuizStudio-Windows-x64.zip kèm checksum, runtime Node.js 24.24.0, launcher và tài liệu tiếng Việt. Dùng origin preview cũ http://127.0.0.1:4173. Không thay schema, engine, outbox hoặc giao thức. Không di chuyển dữ liệu thật. Cấu hình công khai của từng người nằm ngoài ZIP. Không có .git để kiểm tra lịch sử.

- Prettier, ESLint, typecheck, Vitest 127/127, production web và Windows, E2E web 20/20 đạt. pnpm audit không báo lỗ hổng đã biết. Build còn cảnh báo chú thích Zod và chunk lớn.
- E2E dev 4/4 đạt, gồm kiểm tra cấp lại quyền sau lỗi 401 cho đúng tài khoản bằng GIS và Drive giả lập.
- Thử ZIP giải nén trên Windows 11 x64. Batch chạy, dùng lại máy chủ, giữ nguyên cổng khi xung đột, dừng bằng Enter. Kiểm tra Host, SPA, 404, cache, cấu hình ngoài gói, nhập Markdown và cập nhật service worker giữa hai build khi còn bài. Sau cập nhật giữ ID và đáp án, nộp 1/1, reload còn kết quả. E2E trực tiếp trên ZIP 6/6 gồm học offline, đổi tài khoản, lỗi 401, Picker và phục hồi phiên qua Drive giả lập.
- Đã xác minh chữ ký runtime và kiểm tra 105 tệp trong ZIP không có Client ID hoặc Client Secret cá nhân. GIS thật tải HTTP 200, đến bước chọn tài khoản. Chưa xác nhận đồng bộ dữ liệu Drive thật. Chưa thử trên máy Windows sạch khác. Dừng trước 10.3.

## Phase 10.1 — Platform Foundation & Capacitor Integration

Đã tích hợp Capacitor 8.7.2 và hai native project. Tách build web và mobile, chặn GIS và service worker trên native, thêm xử lý vòng đời, xuất tệp và kiểm tra bundle. Dùng app ID đề xuất app.quizstudio.personal cho bản phát triển. Giữ Dexie v3, stable IDs và protocol v1. Không chuyển dữ liệu trình duyệt. [Lệnh chạy, giới hạn và kế hoạch OAuth](NATIVE_FOUNDATION.md).

- Frozen lockfile, Prettier, ESLint, TypeScript, Vitest 127/127, web production build, Playwright production 20/20 và dev 4/4 đạt. GIS và Drive dùng mock. pnpm audit không báo lỗ hổng đã biết. Còn cảnh báo Zod, chunk lớn và Gradle flatDir.
- Native build và cap sync đạt, 89 tệp trùng khớp mỗi nền tảng. Android assembleDebug, assembleDebugAndroidTest và instrumentation 1/1 đạt. Emulator Android 16 mở offline không cần frontend server, giữ đáp án, ID phiên và outbox sau dừng tiến trình và cài đè cùng khóa debug. Không dùng APK debug làm bản phát hành.
- iOS chỉ kiểm tra tĩnh XML, cấu hình Xcode, đường dẫn Swift Package và tài nguyên trên Windows. Chưa build, ký, thử iPhone, thiết bị Android thật, OAuth native, Drive thật hoặc nâng cấp release. Dừng trước 10.2.

## Phase 10.0 — Architecture Audit & Platform Migration Plan

**Đã lập kế hoạch, chờ duyệt.** [Báo cáo audit và phương án chuyển đổi](PLATFORM_MIGRATION_PLAN.md) cùng [lộ trình 10.1–10.6](ROADMAP.md) thay định hướng phân phối PWA mobile trước đây. Đã cập nhật AGENTS.md và ARCHITECTURE.md. Không sửa production, cài dependency, đổi schema, giao thức, namespace, dữ liệu hoặc cấu hình OAuth trong 10.0. Không tạo project native hay bản ký.

Khi bắt đầu audit, thư mục không có .git. Cấu hình preview đã dùng 127.0.0.1:4173, không còn netlify.toml hoặc public/_headers và _redirects. Ghi chú hosting Phase 09 là lịch sử. Chưa có launcher phát hành Windows. Chưa xác định origin người dùng đã lưu dữ liệu, project Google cũ và quyền đọc cùng kho giữa ba client.

Kiểm tra nền web tại 10.0 gồm ESLint, TypeScript, Vitest 120/120, Playwright dev 4/4 (local, markdown, google, sync) và Vite production build ở thư mục kiểm thử với 53 mục precache. Còn cảnh báo Zod và kích thước chunk. IndexedDB thật trong trình duyệt, GIS và Drive giả lập. Chưa kiểm thử OAuth native, APK, iOS, độ bền WebView, cập nhật bản ký hoặc Drive thật. Không suy kết quả web sang native. Dừng trước 10.1.

## Phase 09 — Testing, Security and Release

Đã kết thúc phần kiểm thử tại máy. **Chưa phát hành, chưa duyệt v1.0.0.** Không có Git metadata trong thư mục làm việc. Đã rà soát mã, siết schema payload, loại thông tin lỗi thô khỏi log phiên, sửa focus WebKit, cập nhật phụ thuộc, thêm cấu hình Netlify và kiểm thử CSP, chạm, tải lớn và phục hồi. Không thay đổi version ứng dụng.

Prettier, lint, typecheck, build và audit đạt. Vitest 120/120. Chrome và Edge mỗi trình duyệt 20/20, WebKit 19 đạt và 1 bỏ qua theo nền tảng. Integration dev 4/4 với Drive giả lập, tải lớn 1/1. Khôi phục 103 đề và 1.000 lượt làm từ 2.107 sự kiện. Đề 10.000 câu tốn nhiều bộ nhớ. Còn chờ Google thật, origin OAuth production, hosting HTTPS, cập nhật giữa hai bản deploy và thiết bị thật.

Xem [checklist, số đo và release notes](RELEASE_CHECKLIST.md), [cài đặt](../README.md), [sử dụng](USER_GUIDE.md) và [khôi phục](RECOVERY_GUIDE.md). Dừng sau Phase 09.

## Phase 08 — PWA và tối ưu đa nền tảng

Đã triển khai manifest và biểu tượng, cache tĩnh cho điều hướng ngoại tuyến, cập nhật theo yêu cầu sau khi lưu và kiểm tra tab khác. Cài đặt có quản lý dung lượng, yêu cầu lưu lâu dài và nhập, xuất bản sao theo hồ sơ. Thư viện báo tình trạng đề và ảnh trên máy. Khi trở lại ứng dụng, kiểm tra hạn cấp quyền và tiếp tục đồng bộ nếu đủ điều kiện. Danh sách câu dài phân trang, đề lớn giảm số lần ghi. Đã sửa thời điểm hiển thị Học tiếp sau khi tạm dừng.

- Production build thành công, precache 53 mục. Còn cảnh báo annotation của Zod và chunk trên 500 kB.
- Prettier, lint, typecheck đạt. Vitest 115/115. Playwright production Chrome 18/18, nhóm PWA và làm bài trên Edge 10/10 và WebKit 10/10. Không phát hiện tràn ngang ở các màn hình đã đo với chiều rộng 360, 390, 768, 1024 và 1440 px, có kiểm tra hai hướng.
- Playwright dev 4/4 với IndexedDB thật và GIS, Drive giả lập. Đã kiểm tra kết nối lại và chuyển phiên giữa hai hồ sơ. Kiểm tra điều kiện cài đặt bằng CDP trên Chrome và Edge. Mô phỏng bản cập nhật bằng URL worker khác, lỗi quota bằng lỗi ghi và vòng đời nền bằng sự kiện trang.
- Chưa thử cài lên hệ điều hành, Android, Safari trên iPhone, OAuth standalone hoặc Drive thật. Xem [ma trận thủ công, lệnh chạy và số đo đề 1.000 câu](PWA_TEST_MATRIX.md). Dừng ở Phase 08.

## Phase 07 — Review, Statistics and Spaced Repetition

Đã triển khai 6 cách chọn câu, ôn xen kẽ nhiều đề, tự đánh giá, lịch ôn v1 và thống kê theo ngày, môn, đề. Xem [định nghĩa chỉ số](DATA_MODEL.md#thong-ke-local) và [quy tắc đồng bộ](SYNC_PROTOCOL.md). Dừng sau Phase 07.

- Logic trong src/core/progress/engine.ts, [learning.ts](../src/core/progress/learning.ts), src/core/sync/protocol.ts, src/data/db/database.ts và src/data/repositories/{index,progress}.ts. Migration Dexie v3 giữ nguyên lịch cũ.
- Giao diện trong [Review](../src/features/review/Review.tsx), [Statistics](../src/features/statistics/Statistics.tsx), src/components/StudyFilters.tsx, src/hooks/use-study-day.ts và src/styles/study.css. Cập nhật DATA_MODEL, SYNC_PROTOCOL và ROADMAP.
- Prettier, lint, typecheck và production build đạt. Vitest 113/113 trên 10 tệp gồm [chỉ số, lịch ôn, múi giờ, migration](../src/core/progress/learning.test.ts) và [hội tụ ba database](../src/core/sync/engine.test.ts). Playwright production 12/12, gồm [ôn xen kẽ và thống kê khi tắt mạng](../tests/review.spec.ts) ở 360px và 1440px. Playwright dev 4/4 với GIS và Drive giả lập.
- Chưa thử Drive thật, điện thoại thật hoặc trình đọc màn hình. Tự đánh giá đã xác nhận được lưu và có thể đồng bộ. Thoát hoặc tải lại làm kết thúc lượt ôn đang hiển thị. Còn cảnh báo kích thước bundle và chú thích Zod.
- Commit đề xuất — `feat: add offline mixed review, spaced repetition and learning statistics`.

## Phase 06 — Multi-device Sync Engine

Đã nối đồng bộ hai chiều với tài khoản được cấp quyền. Đã kiểm thử bằng kho chung giả lập và Chrome. **Chưa xác minh trên Google Drive thật** vì chỉ có .env.example, chưa có OAuth client ID và tài khoản thử nghiệm. Dừng sau Phase 06.

- [Giao thức](SYNC_PROTOCOL.md) mô tả batch, xác nhận trước khi bỏ outbox, cursor, xung đột, tombstone, nhập khách và các giới hạn. [Cấu hình và kiểm thử thật](GOOGLE_DRIVE_SETUP.md) có kịch bản A, B và hồ sơ C trống.
- Mã thay đổi trong src/core/sync, core/quiz và core/progress, src/data/db/model.ts, data/repositories, services/drive, app/local.ts, app/sync.ts, features/sync, settings/DrivePanel và library/Detail. Tài liệu liên quan gồm ARCHITECTURE, DATA_MODEL, ROADMAP, SYNC_PROTOCOL và GOOGLE_DRIVE_SETUP.
- Prettier, ESLint, TypeScript strict, production build đạt. Vitest 106/106 trên 9 tệp gồm [kiểm thử nhiều DB](../src/core/sync/engine.test.ts), lịch đồng bộ và Drive mock. Playwright production 10/10. Playwright dev 4/4 gồm [hai hồ sơ Chrome](../tests/sync.spec.ts) với IndexedDB thật, GIS và HTTP Drive giả lập. Đã kiểm tra tiếp tục phiên, dấu trang, nộp và nhận kết quả về máy đầu tiên.
- Chưa thử Android, iOS thật hoặc kho lớn. Quét danh mục từng vòng, giữ toàn bộ log và revision. Một batch không hợp lệ có thể chặn lượt đồng bộ. Không đồng bộ khi đóng ứng dụng, cần cấp lại quyền sau reload. Còn cảnh báo bundle trên 500 kB và chú thích Zod.
- Commit đề xuất — `feat: sync quiz history and sessions across devices with immutable Drive batches`.

## Phase 05 — Google Authentication and Drive Storage

Đã triển khai kết nối, cấp lại quyền, đổi và ngắt tài khoản, kiểm tra kết nối và nhập thủ công qua Picker. Dữ liệu khách và mỗi tài khoản nằm riêng. Token chỉ ở RAM. Chưa bật đồng bộ tự động hoặc chuyển dữ liệu khách lên Drive. Dừng tại Phase 05.

- Cấu hình trong [.env.example](../.env.example) và src/app. Giao diện trong src/features/settings và src/features/library. Dịch vụ độc lập trong [auth](../src/services/auth/google.ts) và [drive](../src/services/drive/client.ts). [DriveStorage](../src/services/drive/storage.ts) lưu theo [giao thức](SYNC_PROTOCOL.md). Đọc có retry giới hạn. Sau lỗi ghi không rõ kết quả, tìm lại theo khóa và so digest trước khi thử lại. Upload multipart dành cho tệp nhỏ, chưa hỗ trợ tiếp tục upload bị ngắt.
- Khi đổi tài khoản, chỉ yêu cầu `about.get` được dùng token mới cho đến khi xác minh `permissionId`. Nếu ngắt kết nối trong lúc xác minh, bỏ kết quả trả về muộn. Khi tab hoạt động lại sau khi token hết hạn, yêu cầu cấp quyền lại.
- Prettier, lint, typecheck và build đạt. Vitest 90/90 gồm [mock GIS](../src/services/auth/google.test.ts) và [Drive CRUD](../src/services/drive/client.test.ts). Playwright Chrome production 10/10. Chạy riêng 3/3 ca dev gồm Markdown, IndexedDB và [Google giả lập](../tests/google.spec.ts). Cảnh báo build như Phase 04.
- Chưa có OAuth client ID thật để kiểm tra quyền, popup, Picker và CRUD trên Google. Xem [cấu hình và kiểm thử thủ công](GOOGLE_DRIVE_SETUP.md). Chưa xác nhận trên thiết bị di động thật.
- Commit đề xuất — `feat: add Google authorization, account isolation and Drive storage adapters`.

## Phase 04 — Library and Quiz Interface

Đã nối ứng dụng production với repository và các engine. Các thay đổi nằm trong src/app, src/features, src/components/Study.tsx, src/styles/study.css, src/core/quiz, src/data, src/main.tsx và vite.config.ts. [Quy tắc làm bài](PRODUCT_REQUIREMENTS.md) cập nhật theo yêu cầu Phase 04.

- Prettier, lint, typecheck và production build đạt. Vitest 76/76 gồm [tích hợp dữ liệu](../src/data/repositories/study.test.ts). Playwright production 10/10 gồm [luồng học](../tests/study.spec.ts) và App Shell. Kiểm tra Chrome Windows với viewport 360, 768 và 1440px. Luồng nhập, luyện tập, pause, reload, tiếp tục, nộp và làm lại đã chạy khi tắt mạng. Thi thử và xem lại nhóm đã chạy ở 360 và 1440px.
- Sửa điều kiện báo ngoại tuyến sẵn sàng để đợi service worker kiểm soát trang. Build còn cảnh báo kích thước bundle và chú thích Zod. Chưa thử trên điện thoại thật hoặc trình đọc màn hình. Thư mục là nhãn phân loại một cấp. Tải Markdown và từng ảnh riêng, chưa có gói ZIP.
- Commit đề xuất — `feat: connect offline library, quiz player and attempt review`.

## Phase 03 — Local Database and Progress Engine

Đã hoàn tất phạm vi lưu trữ và tiến độ cục bộ. Dừng trước Phase 04. Các mục phía dưới ghi lại kết quả của từng phase trước.

- [Mô hình dữ liệu](DATA_MODEL.md) và [kiến trúc local](ARCHITECTURE.md) mô tả 21 bảng Dexie, migration, phân vùng khách và tài khoản, quyền ghi phiên, outbox và sao lưu.
- Mã nguồn gồm `src/data/db`, `src/data/migrations`, [các repository](../src/data/repositories/index.ts) và [Progress Engine](../src/core/progress/engine.ts). Đã cập nhật package.json, pnpm-lock.yaml và vite.config.ts cho Dexie, fake-indexeddb và kiểm thử module độc lập.

| Kiểm tra đã chạy trong Phase 03 | Kết quả |
|---|---|
| pnpm format:check, lint, typecheck | Đạt |
| pnpm test | 74/74 Vitest, gồm 12 [ca lưu trữ dùng fake-indexeddb](../src/data/repositories/local.test.ts). Đã kiểm tra rollback khi ghi outbox lỗi, nâng cấp thành công và thất bại, nộp trùng, dựng lại tiến độ, phiên bản đề, tách tài khoản và nhận sự kiện không tạo vòng lặp. |
| Playwright trên Vite dev, Chrome Windows | 2/2 gồm [Markdown](../tests/markdown.spec.ts) và [IndexedDB thật](../tests/local.spec.ts). Đã tắt mạng khi ghi đáp án, đánh dấu, kiểm tra checkpoint và nộp trùng. Bật lại mạng để tải trang dev khi reload và mở tab khác. Đã kiểm tra khôi phục mốc đã lưu, đóng tab và tiếp quản phiên. |
| pnpm build và pnpm test:e2e | Build thành công với hai cảnh báo chú thích PURE của Zod. 6/6 ca hồi quy App Shell production, gồm mở lại shell offline. |

Để chạy lại hai ca tích hợp trong PowerShell, đặt `$env:TEST_DEV='1'`, chạy `pnpm test:e2e tests/local.spec.ts tests/markdown.spec.ts` rồi bỏ biến bằng `Remove-Item Env:TEST_DEV` trước khi chạy E2E production.

**Giới hạn đã biết.** Repository được kiểm thử qua module độc lập. Chưa nối UI làm bài vào bản production nên chưa kiểm chứng trọn luồng làm bài offline qua UI. Sao lưu mới trả snapshot trong bộ nhớ. Chưa có nhập tệp sao lưu, hợp nhất nhánh, Google Drive mock hoặc Drive thật. Chưa thử trên thiết bị Android và iOS thật.

Commit đề xuất cho Phase 03 — `feat: add transactional local persistence and rebuildable progress engine`.

## Phase 02 — Markdown Parser and Quiz Engine

Đã triển khai các module độc lập theo [hợp đồng Phase 02](ARCHITECTURE.md). Phạm vi theo yêu cầu mới nhất bao gồm Quiz Engine dù lộ trình ban đầu đặt phần này ở Phase 04. Dừng trước Phase 03.

- src/core/markdown gồm model, parser, content, assets, render và [kiểm thử](../src/core/markdown/parser.test.ts). Đã đối chiếu cả sáu fixtures, gồm sáu lỗi đúng vị trí của mẫu âm. Không trả deck một phần.
- src/core/quiz gồm engine và [kiểm thử](../src/core/quiz/engine.test.ts). Kiểm tra exact match có trọng số, 32 seed, thứ tự nhóm, ID lựa chọn, tạm dừng và khôi phục JSON. Không phụ thuộc React.
- Cập nhật package.json, pnpm-lock.yaml và vite.config.ts để Vite quét sẵn module độc lập. [Playwright tích hợp](../tests/markdown.spec.ts) nạp module trực tiếp qua dev server. Không thêm route sản phẩm.

| Kiểm tra | Kết quả |
|---|---|
| pnpm format:check, lint, typecheck | Đạt |
| pnpm test | 62/62 Vitest, gồm 57 ca Phase 02 và 5 ca cấu hình |
| Chrome với Vite dev | 1/1 tích hợp parser, bảng, KaTeX, lọc HTML, chặn ảnh ngoài, khôi phục và chấm điểm |
| pnpm build và pnpm test:e2e | Build đạt với hai cảnh báo chú thích PURE từ Zod như Phase 01. 6/6 ca hồi quy App Shell production, gồm offline |

Chạy ca tích hợp riêng trong PowerShell bằng `$env:TEST_DEV='1'` rồi `pnpm test:e2e tests/markdown.spec.ts`. Bỏ biến bằng `Remove-Item Env:TEST_DEV` trước khi kiểm tra production. App Shell production chưa dùng các module mới, nên test offline của shell không chứng minh khả năng làm bài offline. Không có persistence, UI làm bài hoặc Google Drive. Chưa chạy Drive mock hoặc thật và chưa thử trên thiết bị di động thật.

Commit đề xuất — `feat: parse and render Markdown quizzes with a deterministic session engine`.

## Phase 01 — Project Foundation

Đã triển khai và kiểm thử App Shell. Dừng trước Phase 02. Các mục bên dưới Phase 01 là báo cáo lịch sử.

- Nền tảng trong [package.json](../package.json), pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.json, vite.config.ts, eslint.config.js, .prettierrc, .prettierignore, components.json, .env.example, .gitignore, index.html và playwright.config.ts. Dùng Node 22.14.0 và pnpm 11.9.0 khi kiểm thử. Cài lại bằng `pnpm install --frozen-lockfile`, chạy `pnpm dev`. VITE_APP_NAME tùy chọn, Zod kiểm tra khi chạy Vite và build.
- [App Shell](../src/app/App.tsx) và src/main.tsx dùng React Router. Trang chủ /, Thư viện /library, Ôn tập /review và Tiến độ /statistics trên thanh điều hướng. Bài đang làm /quiz từ Trang chủ, Cài đặt /settings từ thanh bên hoặc header. Hosting cần fallback SPA về index.html.
- src/components, src/hooks, src/features, src/utils, [styles](../src/styles/index.css) và public/bird.svg. Tailwind 4 và cấu hình shadcn/ui với Button, Input tùy biến, Lucide, font cục bộ, thông báo, trạng thái chờ/trống/lỗi, error boundary. Yêu cầu Phase 01 bổ sung giao diện tối so với 00.5. Chỉ lưu lựa chọn sáng/tối trên máy. Chưa có dữ liệu học, import, Quiz Engine, DB, OAuth hoặc đồng bộ. Các thư mục core, data, services và types mới giữ chỗ.
- PWA production tạo manifest và service worker, lưu trước 20 tài nguyên. Kiểm thử offline bằng `pnpm build` rồi `pnpm test:e2e`. Playwright dùng Chromium tương ứng nếu có, nếu thiếu thì dùng Chrome đã cài. Có thể cài Chromium bằng `pnpm exec playwright install chromium`.

| Kiểm tra | Kết quả |
|---|---|
| pnpm format:check, lint, typecheck, build | Đạt. Rollup bỏ qua hai chú thích PURE của Zod, không ảnh hưởng việc tạo bundle. |
| pnpm test · [Vitest](../src/app/env.test.ts) | 5/5 cấu hình mặc định, biến thừa, tên sai hoặc trống |
| pnpm dev · smoke Playwright | 3/3 gồm 360px, keyboard và lỗi tải route |
| [Playwright production](../tests/shell.spec.ts) | 6/6 trên Chrome Windows. Điều hướng sáu route, kiểm tràn ngang 360/768/1440px, đổi và lưu theme, thông báo, bàn phím, đường dẫn sai, lỗi tải module, mở lại và tải route offline |

Chưa kiểm thử cài PWA trên thiết bị thật, Android, iOS, WebKit, trình đọc màn hình hoặc Drive mock/thật. Chưa có kho Git. Commit đề xuất — `feat: bootstrap Quiz Studio with responsive offline app shell`.

## Phase 00.5 — Design Analysis & UI/UX System

Đã hoàn tất tài liệu thiết kế, chờ review trước Phase 01. Không triển khai production UI hoặc thay đổi tài sản nguồn.

- [Phân tích 40 cặp ảnh và HTML](DESIGN_ANALYSIS.md), [token và component](DESIGN_SYSTEM.md), [bố cục và accessibility](UI_GUIDELINES.md).
- [Danh mục 16 màn hình và nhóm trạng thái](SCREEN_INVENTORY.md), [ngôn ngữ UI](UX_WRITING_GUIDELINES.md), [quyết định và hai điểm chờ duyệt](DESIGN_DECISIONS.md). Đã bổ sung nguyên tắc dài hạn vào AGENTS.md.
- Kiểm tra tĩnh gồm đối chiếu 10 nhóm × 4 bố cục, tham chiếu tệp, phạm vi P1–P8, S1–S7 và 8 trạng thái Drive. Chưa kiểm chứng giao diện chạy thật, thao tác trợ năng, font offline hay đồng bộ.
- Chưa chạy lint, typecheck, unit, integration, E2E hoặc build vì chưa có package.json, scripts hay ứng dụng. Chưa chạy Drive mock hoặc Drive thật. Workspace chưa có Git.

Commit đề xuất — `docs: define Quiz Studio design system and cross-platform UX`.

## Phase 00 — Hồ sơ bàn giao

**Phase 00 — Project Specification** đã hoàn tất ở mức tài liệu và dữ liệu mẫu. Chưa bắt đầu Phase 01. Không tạo application code, package, dependency, cấu hình build hay repository Git.

## Bàn giao

- [Yêu cầu](PRODUCT_REQUIREMENTS.md), [kiến trúc](ARCHITECTURE.md) và [giao diện](UI_GUIDELINES.md).
- [Markdown v1.0](MARKDOWN_SPEC.md), [mô hình dữ liệu](DATA_MODEL.md) và [đồng bộ](SYNC_PROTOCOL.md).
- [Chiến lược kiểm thử và liên kết 6 fixtures](TESTING_STRATEGY.md), [lộ trình và quyết định chờ xác nhận](ROADMAP.md) cùng báo cáo này.

## Kiểm tra Phase 00

| Hạng mục | Kết quả |
|---|---|
| Kiểm tra tĩnh | Đối chiếu nội dung, liên kết Markdown nội bộ, 17 entity yêu cầu và Asset, 13 nhóm dữ liệu, 7 tình huống sync. Ví dụ event đọc được dưới dạng JSON. |
| Fixtures | Kiểm tra văn bản với đoạn kiểm tra tạm trong bộ nhớ, đối chiếu thủ công với grammar. 5 mẫu dương có 9 câu, tổng điểm theo thứ tự single, multiple, reading, mixed, Vietnamese là 1, 2, 2, 5, 3. Mẫu âm có 6 lỗi dự kiến. Chưa chạy parser Remark/Zod. |
| Lint, typecheck, Vitest, integration, Playwright, production build | Chưa chạy vì workspace chưa có package.json, scripts, ứng dụng hay test suite. |
| Sync mock và Google Drive thật | Chưa chạy cả hai. Chưa có adapter hoặc luồng OAuth. |

## Giới hạn và điểm cần xác nhận

Chưa kiểm chứng runtime, PWA trên thiết bị thật, quyền Drive, độ trễ replay hoặc phục hồi sau lỗi. Đặc tả dùng ID tường minh và schema_version theo mẫu yêu cầu. Mặc định chấm điểm, đếm giờ, lịch ôn, chính sách giữ lịch sử và nhập guest còn chờ xác nhận trong lộ trình. Không sửa tài liệu tham khảo.

Commit đề xuất khi có Git — `docs: specify Quiz Studio v1 and add Markdown fixtures`.
