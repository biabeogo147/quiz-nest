# Nền tảng Capacitor · 10.1

Bản ghi này mô tả 10.1. Xem [Android 10.3](ANDROID.md) về phiên bản APK, OAuth native và ký bản cập nhật. Xem [iOS 10.4](IOS.md) để cấu hình Swift Package, OAuth và Personal Team.

## Phạm vi đã có

Một React entry, hai đầu ra Vite. Web giữ PWA, GIS và trình tải xuống. Android/iOS nhúng dist-native, dùng cùng parser, Quiz Engine, Progress Engine, repository và giao thức v1. Capacitor core, CLI, Android và iOS cùng 8.7.2 để dùng Node 22 với dự án hiện có. App 8.1.3 nhận vòng đời, Filesystem 8.1.7 và Share 8.0.4 xuất tệp. Không cần SDK mạng, kho token hoặc database mới trong phase này.

- [Cấu hình](../capacitor.config.ts) dùng app.quizstudio.personal và phiên bản native 0.1.0. Android dùng https://localhost nội bộ, iOS dùng capacitor://localhost. Đây là URL của tài nguyên nhúng. Không cấu hình server.url, không cần ADB reverse, mạng hoặc Windows khi học. Giữ nguyên app ID, origin và chứng thư cho các lần nâng cấp.
- [Runtime](../src/app/runtime.ts) nhận diện cả mode build và bridge. Nếu native thiếu bridge, vẫn chặn web OAuth và đăng ký service worker. CSP native chỉ nạp script nội bộ. Không sao chép thư mục public web. Đóng gói bird.svg, mã route, CSS, font và KaTeX. Cài đặt native bỏ lời nhắc cài PWA và cập nhật qua worker.
- App ở nền yêu cầu tạm dừng các phiên đang chạy. DOM và App có thể báo cùng lúc, handle tự ngừng ngay khi xếp lệnh pause. Khi trở lại, đọc lại trạng thái mạng từ navigator.onLine và đánh thức giao diện. Android cần ACCESS_NETWORK_STATE. Có mạng không bảo đảm Drive truy cập được. Không hứa hoàn tất transaction nếu hệ điều hành dừng tiến trình trước commit.
- Nhập tiếp tục dùng input file của WebView hoặc dán Markdown. [Xuất](../src/app/files.ts) qua tệp Cache/quiz-exports theo UUID, ghi từng khối 192 KiB và gọi share sheet. Android FileProvider chỉ chia sẻ thư mục này. Bản tạm có thể còn trong cache cho tới khi hệ điều hành dọn. Tệp không mã hóa, người dùng cần chọn nơi lưu đáng tin và kiểm tra tệp đích. Mở bảng chia sẻ không xác nhận người nhận đã lưu tệp.
- Android tắt allowBackup. Chưa xác nhận hành vi sao lưu thiết bị của nhà sản xuất hoặc iOS. Phải kiểm tra loại trừ dữ liệu học khỏi backup đám mây hệ thống trước phát hành. Không lưu bí mật OAuth native ở giai đoạn này.

## Tái lập trên máy phát triển

Node 22.14.0, pnpm 11.9.0. Chạy từ gốc. Native project đã có, không chạy cap add lại. Thư mục đã sync chứa tệp sinh tự động bị Git bỏ qua. Sau mỗi lần thay đổi web hoặc plugin, chạy lại sync trước build trên máy đích.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
pnpm sync:native
```

pnpm build:native chỉ dựng dist-native. pnpm sync:native dựng lại, chạy cap sync rồi [kiểm tra](../scripts/check-native.mjs) hai cấu hình, CSP, worker và so từng byte tài nguyên. Chạy Gradle với JDK 21, Android SDK 36, ANDROID_HOME trỏ vào SDK và adb trong PATH. Nếu nhiều máy, chọn emulator bằng adb -s.

```powershell
cd android
.\gradlew.bat :app:assembleDebug :app:assembleDebugAndroidTest
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w app.quizstudio.personal.test/androidx.test.runner.AndroidJUnitRunner
```

Chỉ thử trên hồ sơ phát triển. APK debug không dùng phân phối. Không gỡ ứng dụng nếu báo sai khóa. Ghi nhận hash và xuất bản sao trước khi chuyển sang bản release. Trên Mac có Xcode 26+, Command Line Tools và Swift Package Manager, chạy lại pnpm sync:native, pnpm exec cap open ios, chọn Team và thiết bị. Kiểm tra App target, PrivacyInfo.xcprivacy, provisioning, entitlement và build Simulator, sau đó ký và chạy trên iPhone thật. Deployment target iOS 15. Windows chỉ kiểm được cấu trúc và tài nguyên. [Điều kiện Capacitor 8](https://capacitorjs.com/docs/v8/updating/8-0).

## Google Drive · Khả thi và giới hạn

Mọi nền tảng dùng drive.file và drive.appdata. Không thêm full Drive, client secret hoặc backend. Bản native hiện chỉ chạy khách. Không tải GIS, không nhúng trang Google vào WebView và không dùng khóa web làm credential mobile.

| Client | Tích hợp dự kiến và vòng đời |
|---|---|
| Web | Giữ [GIS token client](https://developers.google.com/identity/oauth2/web/guides/use-token-model) với origin localhost đúng scheme, host và port. Popup từ thao tác người dùng. Token ở RAM, khi hết hạn cần xin lại. |
| Android | Phase 10.3 dùng bridge hẹp tới [AuthorizationClient](https://developer.android.com/identity/authorization), package và SHA-1 theo chứng thư. Xin hai Scope, xử lý resolution qua Activity, kiểm tra quyền, xin lại access token qua SDK khi hết hạn. Hủy hoặc thiếu quyền thì giữ hàng chờ. |
| iOS | Phase 10.4 dùng [Google Sign-In](https://developers.google.com/identity/sign-in/ios/api-access), client iOS theo bundle ID, URL scheme và callback SceneDelegate. Xin thêm scope qua addScopes, làm mới bằng refreshTokensIfNeeded. Thử Keychain, callback, mở lại, từ chối và thu hồi trên iPhone. |

Khi triển khai native, SDK quản lý credential lâu dài. Nếu bắt buộc lưu bí mật riêng, dùng Keychain hoặc khóa Android Keystore. Không chuyển refresh token vào JS. Điều chỉnh TokenProvider đồng bộ của DriveClient để lấy token ngắn hạn trước request, gộp lần làm mới trùng. Không áp dụng thay đổi này ở 10.1. Trước thay đổi danh tính, thực hiện [sao lưu và đối chiếu](PLATFORM_MIGRATION_PLAN.md).

Ba client cùng project và tài khoản là phương án thử, chưa chứng minh [quyền liên client](https://developers.google.com/identity/protocols/oauth2/cross-client-identity) mở được cùng dữ liệu. Dùng tài khoản thử, mỗi client làm nguồn lần lượt. Đối chiếu about.user.permissionId, fileId, appProperties, appDataFolder, digest, batch và các phiên đã khôi phục trước khi ghi. Nếu kho khác nhau, dừng, không tạo lại kho hoặc xóa lịch sử. Không đánh dấu Drive thật đã đạt khi mới chạy mock.

## Kiểm tra độ bền

Giữ Dexie schema 3. Mỗi app sandbox tách biệt với web. Không tự chuyển dữ liệu từ Chrome hoặc nhận diện cùng người chỉ dựa vào tên. Trước khi chuyển, giữ kho nguồn và xuất .quizbackup đúng hồ sơ. Không có SQLite migration. Chỉ xem xét thay kho nếu kiểm thử tải lớn, thiếu dung lượng hoặc nâng cấp có bằng chứng mất dữ liệu đã commit.

Đã chạy trên Windows với emulator Android 16 x86_64, WebView 133.0.6943.137. Dùng APK debug thực và Playwright kết nối WebView qua ADB. Không dùng máy chủ frontend.

1. Ngắt mạng emulator và kiểm tra Active default network là none. Mở ứng dụng, xác nhận không có worker, trang chủ hoạt động, không tải tài nguyên ngoài. Lần đầu trước khi thêm ACCESS_NETWORK_STATE báo online dù đã tắt Wi-Fi. Đã sửa và kiểm tra lại trên bản cài cập nhật.
2. Dán fixtures/single-choice.md, nhập, chọn 08:45, về Home Android rồi dừng tiến trình. Mở lại khi offline, Học tiếp trở về đúng ID phiên và đúng đáp án. Sau tạm dừng, thấy 6 sự kiện và 6 mục chờ.
3. Xuất backup mở được bảng chia sẻ. Cài đè APK debug cùng khóa và versionCode bằng adb install -r. Mở lại offline, đúng ID và đáp án. Sau tiếp tục và tạm dừng, vẫn có 8 sự kiện và 8 mục chờ. Đã bật lại mạng emulator.
4. Chưa xác nhận sao lưu đến đích, nhập qua picker hệ thống, vòng nâng cấp versionCode thực, quota và reboot trên thiết bị thật. Chưa chạy WKWebView hoặc xác thực Google thật. Không xóa dữ liệu để thử cài mới.
