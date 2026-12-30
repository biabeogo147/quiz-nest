# Quiz Studio trên Android · 1.1.0-rc.3

**Bản thử nghiệm build 11.** RC1 lên RC3 giữ được kết quả khi khởi động lại emulator. Lỗi IndexedDB từng gặp ở RC2 chưa rõ nguyên nhân. Sao lưu và kiểm tra khả năng phục hồi trước khi cài đè. Android dùng trình cập nhật APK của hệ thống, không chạy máy chủ Windows.

## Cài và học

- Bản ký nằm ở `release/1.1.0-rc.3/QuizStudio-Android-1.1.0-rc.3.apk`. So sánh SHA-256 với tệp .sha256 bên cạnh trước khi cài. Android 7 trở lên (API 24), Android System WebView cập nhật. Để dùng Drive cần Google Play services và tài khoản được cấp quyền.
- Chép APK vào điện thoại, mở bằng Tệp, cho phép nguồn này cài ứng dụng nếu Android hỏi rồi tắt lại quyền sau khi cài. Nếu đã có bản debug, đọc mục chuyển khóa trước khi cài.
- Mở **Quiz Studio → Thư viện**, chọn .md cùng ảnh hoặc dán Markdown, **Xem trước → Thêm vào thư viện**. Trình chọn cho phép mọi loại tệp vì Android có thể không nhận MIME của .md và .quizbackup. Ứng dụng vẫn kiểm tra nội dung. Xuất qua bảng chia sẻ, chọn nơi lưu và kiểm tra tệp đích.
- Học được ngay trong hồ sơ khách, kể cả khi tắt mạng. Back đóng hộp nộp, quay về trang trước hoặc đưa ứng dụng xuống nền ở trang chủ. Tạm dừng và đợi lưu xong trước khi đóng. Buộc dừng có thể cắt ngang giao dịch chưa hoàn tất.
- **Cài đặt → Chọn tài khoản Google** để bật Drive. Hồ sơ khách vẫn riêng. Chỉ chọn nhập dữ liệu khách nếu muốn hợp nhất. **Kiểm tra kết nối** chỉ kiểm tra danh tính. Chờ **Đã đồng bộ** và 0 thay đổi chờ trước khi chuyển máy. Khi mất quyền, chọn **Cấp lại quyền** với đúng tài khoản. **Ngắt kết nối** trở về khách và giữ dữ liệu. **Thu hồi quyền** còn gỡ cấp quyền Google.

## Nâng cấp và chuyển khóa

Giữ package `app.quizstudio.personal`, chứng thư ký, origin nội bộ `https://localhost` và Google Cloud project. Tăng versionCode mỗi bản phát hành. Trước nâng cấp, xuất .quizbackup riêng cho từng hồ sơ, giữ ngoài thư mục ứng dụng, bảo vệ vì tệp không mã hóa. Đồng bộ hết thay đổi nếu có thể. Cài đè bằng trình cài đặt hoặc `adb install -r <apk>`. Kiểm tra mã phiên, đáp án, lịch sử và hàng chờ. Không xóa dữ liệu để sửa lỗi cập nhật.

Bản debug và release có khóa khác nhau không thể cài đè. Nếu Android báo chữ ký không khớp, dừng và giữ máy nguồn. Kiểm thử [khôi phục](RECOVERY_GUIDE.md) vào hồ sơ trống tương ứng trên máy khác trước khi cân nhắc gỡ bản cũ. Không dựa vào sao lưu hệ điều hành hay chép thư mục WebView. Ứng dụng loại dữ liệu khỏi Auto Backup và yêu cầu loại khỏi chuyển máy Android 12+ để tránh nhân bản ID cài đặt. Không đổi Cloud project khi còn dữ liệu chưa chuyển.

## Build lại từ mã nguồn

Dùng Node 22.14+, pnpm 11.9.0, JDK 21, Android SDK Platform 36, build-tools 36 và platform-tools. Đặt JAVA_HOME, ANDROID_HOME và PATH tới công cụ tương ứng. Gradle wrapper tải thư viện trong lần đầu. Tại thư mục gốc trong PowerShell chạy

```powershell
pnpm install --frozen-lockfile
pnpm sync:android
Set-Location android
.\gradlew.bat :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w app.quizstudio.personal.test/androidx.test.runner.AndroidJUnitRunner
```

Chọn đúng máy bằng adb -s nếu có nhiều thiết bị. Chạy lại sync:android sau mọi thay đổi web. Bản native nhúng dist-native, không dùng server.url, service worker, web GIS hay máy chủ Windows. Android dùng icon, splash chim và theme hiện có. Chỉ cần INTERNET và ACCESS_NETWORK_STATE, không xin quyền đọc toàn bộ bộ nhớ.

### OAuth Android

1. Bật Drive API và cấu hình consent, người thử theo [hướng dẫn Google](GOOGLE_DRIVE_SETUP.md). Dùng cùng project với web để đồng bộ. Người clone dùng project riêng cho tất cả nền tảng của mình.
2. Trong android chạy `.\gradlew.bat :app:signingReport` hoặc `apksigner verify --print-certs <apk>`. Lấy SHA-1 **của chứng thư** tương ứng. Trong Google Auth Platform → Clients tạo Android client với package ở trên và SHA-1. Mỗi khóa debug hoặc release khác nhau cần đăng ký riêng. Không chép JSON, client secret hay khóa web vào APK.
3. Chọn tài khoản qua Android, cấp cả drive.file và drive.appdata qua [AuthorizationClient](https://developer.android.com/identity/authorization). Nếu không hiện consent, kiểm tra Play services, package, chứng thư, tài khoản thử, mạng và cấu hình Drive API. Không đăng nhập qua WebView.
4. Play services quản lý cấp quyền. Ứng dụng giữ token trong RAM, thử làm mới sau 44 phút 45 giây hoặc khi mở lại. Đây là giới hạn nội bộ. Lỗi 401 yêu cầu xóa token khỏi cache SDK và xác thực lại. Chỉ nhớ tên tài khoản trong preferences riêng và permissionId trong localStorage để mở đúng hồ sơ offline. Drive about.get phải khớp trước khi đồng bộ. Nếu cần tương tác, mở Cài đặt. Không tự bật bảng cấp quyền khi chạy nền.
5. Sync Engine v1 tự chạy khi có mạng, xác thực hợp lệ và ứng dụng hiển thị. Sự kiện online, trở lại foreground và thay đổi cục bộ kích hoạt lịch đồng bộ. Không cần tiến trình nền thường trực.

### Bản ký để chia sẻ

Chọn **một** cách ký. Trên Windows với PowerShell 7.2+, chạy từ gốc dự án, dùng cửa sổ mới.

```powershell
.\scripts\sign-windows.ps1 Init   # chỉ một lần, nếu chưa có khóa
.\scripts\sign-windows.ps1 Build  # mọi lần đóng gói
.\scripts\sign-windows.ps1 Backup -Destination E:\Private\QuizStudio.p12
```

Init tạo %USERPROFILE%\\.quizstudio-signing, chỉ cấp quyền cho tài khoản hiện tại, không ghi đè thư mục sẵn có. Mật khẩu được bảo vệ bằng DPAPI và chỉ mở trên hồ sơ Windows tương ứng. Backup dùng ổ riêng và tên tệp mới, tự nhập mật khẩu đích trong terminal, giữ mật khẩu riêng trong trình quản lý mật khẩu. Kiểm tra bằng `keytool -list -v -keystore E:\Private\QuizStudio.p12` và đối chiếu SHA-1 với APK. Khi đổi máy dùng bản .p12 và mật khẩu đích với bốn biến bên dưới, alias quizstudio. Không chỉ chép tệp DPAPI. Mất khóa là mất khả năng cập nhật trực tiếp.

Trên máy khác, có thể tạo khóa release riêng bằng Android Studio → Generate Signed Bundle / APK → APK → Create new. Cất keystore ngoài repo và sao lưu mã hóa riêng với mật khẩu. Giữ cùng khóa cho mọi bản cập nhật. Xem [quản lý khóa Android](https://developer.android.com/studio/publish/app-signing).

Cấp bốn biến môi trường qua trình quản lý bí mật của phiên build gồm QUIZ_STORE_FILE (đường dẫn tuyệt đối), QUIZ_STORE_PASSWORD, QUIZ_KEY_ALIAS và QUIZ_KEY_PASSWORD. Chạy `pnpm release:android` tại gốc (cần ANDROID_HOME và build-tools 36.0.0), hoặc sau khi sync chạy `.\gradlew.bat :app:assembleRelease --no-daemon` trong android, xác minh bằng `apksigner verify --verbose --print-certs app/build/outputs/apk/release/app-release.apk`. Thiếu một phần cấu hình sẽ dừng build. Không cấu hình thì chỉ có app-release-unsigned.apk, không dùng để cài. Chỉ gửi APK đã ký và checksum cho người thử được phép. Không gửi repo có JSON, bản sao lưu hoặc khóa ký.

## Kiểm tra trước khi chia sẻ

Thử trên máy trống và máy có bản cũ. Tắt mạng, nhập tệp kèm ảnh, học bài đọc dài theo hai hướng, kiểm tra bàn phím và Back. Chọn đáp án, đợi lưu, buộc dừng, mở lại, đối chiếu rồi nộp. Bật mạng, kiểm tra số chờ về 0 và so sánh với máy thứ hai. Kiểm tra hủy, đổi tài khoản, thu hồi, cấp lại và cập nhật không gỡ ứng dụng. Xem [kết quả đã chạy](IMPLEMENTATION_STATUS.md).
