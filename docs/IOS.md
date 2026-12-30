# Quiz Studio trên iPhone và iPad · 0.3.0

**Tạm hoãn từ Phase 11.0.** iOS nằm ngoài phạm vi nghiệm thu 0.3.1. Giữ cấu hình 0.3.0 cho tới khi tiếp tục trên Mac.

**Trạng thái** — đã tích hợp mã nguồn và kiểm tra tĩnh trên Windows. Chưa biên dịch Swift, ký, cài lên thiết bị Apple hoặc kiểm tra Drive thật trên iOS. Build web không tạo IPA.

## Chuẩn bị trước khi cài

- Mac chạy được Xcode 26 trở lên, Command Line Tools và iOS runtime tương thích. [Capacitor 8](https://capacitorjs.com/docs/v8/ios) đặt deployment target iOS 15.0. Ưu tiên iOS mới cho lần thử đầu. Chưa xác minh các phiên bản iOS cũ.
- Node 22.14+, pnpm 11.9.0. Clone mã nguồn, cài lại node_modules trên Mac. Không chép node_modules hay thông tin ký từ Windows. Cần Internet để tải dependency lần đầu. Nội dung giao diện và font nằm trong ứng dụng.
- Nếu đã có dữ liệu, trước khi thay bản, tạm dừng phiên và xuất .quizbackup riêng từng hồ sơ vào Files ngoài vùng ứng dụng. Tệp không mã hóa. Chờ Drive báo **Đã đồng bộ** và 0 thay đổi chờ. Giữ máy nguồn nguyên vẹn đến khi đối chiếu xong. Không gỡ ứng dụng hoặc reset IndexedDB để xử lý lỗi ký.
- Giữ cùng Team, bundle ID `app.quizstudio.personal`, origin `capacitor://localhost`, Cloud project và hồ sơ khi nâng cấp. Phiên bản 0.3.0, build 3. Lần phát hành sau tăng build number cho cả hai cấu hình. iOS không dùng chung kho cục bộ với Safari, Android hay Windows. Đổi định danh có thể mở kho trống. Trường hợp này xem [khôi phục](RECOVERY_GUIDE.md) trước khi tiếp tục.

## OAuth tùy chọn

Không có client vẫn học được ở chế độ khách. Không dùng Web hoặc Android client thay cho iOS.

1. Trong [Google Auth Platform](https://console.cloud.google.com/auth/clients), mở **cùng project** đang dùng trên Windows và Android. Với người tự clone, dùng project riêng cho toàn bộ thiết bị. Bật Drive API, cấu hình Audience và thêm tài khoản thử theo [hướng dẫn Google](GOOGLE_DRIVE_SETUP.md).
2. Tạo client **iOS** theo đúng Bundle Identifier trong Xcode. Nếu Team cá nhân không đăng ký được ID mặc định và đây là cài đặt mới, chọn ID riêng trước lần cài đầu và đăng ký đúng ID đó. Không thay ID của máy đang giữ dữ liệu.
3. Sao chép `ios/App/Google.example.xcconfig` thành `ios/App/Google.local.xcconfig`. Đặt QUIZ_IOS_CLIENT_PREFIX bằng phần đứng trước `.apps.googleusercontent.com` của client iOS, không kèm dấu ngoặc, dấu nháy hay hậu tố. Không cần client secret, server client ID, Firebase hay file plist của Google.
4. Quiz.xcconfig áp dụng cho Debug và Release. Kiểm tra Info.plist đã build có GIDClientID đầy đủ và scheme đảo `com.googleusercontent.apps.<prefix>`. So sánh với [cấu hình SDK](https://developers.google.com/identity/sign-in/ios/start-integrating). Không đưa cấu hình cá nhân hoặc tệp ký vào git.

GoogleSignIn 9.2.0 được gắn trực tiếp bằng Swift Package Manager ở target App để tránh ghi đè khi Capacitor tái tạo CapApp-SPM. Không sửa Package.swift do CLI sinh. SceneDelegate nhận callback và chuyển cho SDK, không chuyển URL xác thực vào React. SDK mở luồng hệ thống và quản lý Keychain. Ngoài quyền nhận dạng cơ bản của SDK, chỉ yêu cầu drive.file và drive.appdata. Không cấp quyền toàn Drive.

## Build và kiểm tra trên Mac

Chạy từ thư mục gốc bằng Terminal. Dùng `pnpm build:ios` để đồng bộ và build Simulator không ký. Để kiểm tra từng bước hoặc ký bằng Xcode, dùng quy trình dưới đây.

```sh
pnpm install --frozen-lockfile
pnpm sync:ios
xcodebuild -version
plutil -lint ios/App/App/Info.plist ios/App/App/PrivacyInfo.xcprivacy
xcodebuild -project ios/App/App.xcodeproj -scheme App -resolvePackageDependencies
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -destination 'generic/platform=iOS Simulator' build
pnpm exec cap open ios
```

Nếu Xcode báo mất package cục bộ, kiểm tra phiên bản pnpm, cài lại dependency và chạy sync:native trên Mac. Xác nhận target App liên kết GoogleSignIn, DriveAuthorization.swift nằm trong Compile Sources, PrivacyInfo trong Copy Bundle Resources. Chọn iPhone Simulator và Run để thử giao diện. Simulator không thay xác minh Keychain, cấp quyền hoặc lưu dữ liệu trên máy thật.

### Cài cá nhân

1. Thêm Apple Account trong Xcode → Settings → Accounts. Chọn target **App → Signing & Capabilities → Automatically manage signing**, chọn Personal Team và Bundle Identifier đã chuẩn bị.
2. Kết nối iPhone, xác nhận tin cậy và bật Developer Mode nếu iOS yêu cầu. Chọn máy đích rồi Run. Nếu cần, xác nhận nhà phát triển trong Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị.
3. Ngắt cáp, tắt mạng và mở từ màn hình chính. Khi provisioning hết hạn, ký và Run lại bằng cùng Team và ID, không gỡ bản cũ. [Personal Team](https://developer.apple.com/support/compare-memberships/) có giới hạn thời gian và thiết bị. Không dùng IPA cá nhân để phát cho bạn bè.

### Chia sẻ giới hạn

Với Apple Developer Program và quyền ký phù hợp, chọn thiết bị iOS chung, Product → Archive. Trong Organizer chọn Distribute App. Dùng [Ad Hoc](https://developer.apple.com/help/account/provisioning-profiles/create-an-ad-hoc-provisioning-profile/) với chứng thư phân phối, UDID và provisioning profile cho từng máy để xuất IPA. Hoặc tải lên App Store Connect để mời qua [TestFlight](https://developer.apple.com/testflight/). Có thể cần duyệt beta cho người ngoài. Không cần phát hành công khai. Kiểm tra Validate App, asset catalog, privacy manifest và quyền riêng tư trước khi gửi. Không chia sẻ khóa, profile nguồn, bản sao lưu hay dữ liệu học.

## Vận hành và nghiệm thu trên iPhone

- **Files** — trong Thư viện chọn tệp Markdown kèm ảnh qua trình chọn hệ thống. Chọn tệp đã tải về khi thử ngoại tuyến. Thử cả hủy, tệp sai, tệp dài, dán đề và bàn phím. Xuất qua bảng chia sẻ → Lưu vào Tệp, kiểm tra lại tệp ngoài ứng dụng. Không cần quyền toàn bộ thư viện ảnh.
- **Giao diện** — kiểm tra vùng tai thỏ và thanh Home, status bar sáng/tối, xoay máy, VoiceOver, cỡ chữ, hộp nộp bài, bàn phím, cuộn đoạn văn dài và chuyển tab câu hỏi. Thử split view trên iPad. Không chặn phóng to.
- **Dữ liệu** — nhập đề khi bật chế độ máy bay, chọn đáp án, đánh dấu, chuyển câu. Chờ lưu, khóa máy, mở lại, buộc dừng rồi mở lại. Kiểm tra đúng câu, thứ tự, thời gian, ảnh và đáp án. Nộp một lần và kiểm tra lịch sử. Không trông chờ sự kiện đóng ứng dụng để hoàn tất giao dịch đang ghi.
- **Drive** — với tài khoản thử, chọn Cài đặt → Chọn tài khoản Google. Thử hủy, từ chối một quyền, kết nối lại, đổi tài khoản, thu hồi. SDK làm mới token khi cần. Ứng dụng chỉ dùng access token trong RAM, xác minh permissionId qua Drive trước khi đồng bộ. Lỗi 401 kết thúc phiên SDK và yêu cầu cấp lại. Hồ sơ cục bộ và hàng chờ vẫn giữ. Ngắt kết nối về khách khác với thu hồi quyền.
- **Đồng bộ** — tạo phiên trên Windows hoặc Android, chờ hết hàng chờ, dùng iOS cùng tài khoản để đối chiếu phiên, tiếp tục offline rồi bật mạng. Thử đưa ứng dụng vào nền và quay lại. Xác minh máy kia nhận đúng kết quả một lần. Không yêu cầu đồng bộ liên tục khi iOS đình chỉ ứng dụng.
- **Nâng cấp** — cài đè bản mới có cùng định danh khi còn thay đổi offline. Đối chiếu mã phiên, đáp án, hàng chờ và lịch sử trước/sau. Nếu lỗi, giữ máy nguồn và bản sao lưu. Ghi phiên bản iOS, Xcode, thiết bị và kết quả vào [trạng thái](IMPLEMENTATION_STATUS.md).
