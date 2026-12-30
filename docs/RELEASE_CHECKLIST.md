# Phát hành cá nhân · 1.0.2

## 1.1.0-rc.3 · Windows x64 và Android build 11

- Đóng gói ZIP và APK ký cùng SHA-256 trong release/1.1.0-rc.3. Lint, typecheck, build web, Vitest 144/144, Playwright shell 7/7, Windows portable 7/7 (Drive giả lập). Đã kiểm tra shortcut và máy chủ Windows tại origin cũ.
- Emulator Android 16 mới, hồ sơ khách RC1 nhập Markdown và nộp 2/2. Cài đè RC3, buộc dừng, khởi động lại emulator, kiểm tra lại 2/2 và phiên bản trong Cài đặt. Chưa thử điện thoại thật hoặc Drive thật ở RC3. Lỗi lưu trữ RC2 chưa rõ nguyên nhân, nên sao lưu trước khi nâng cấp.

## 1.1.0-rc.2 · Launcher Windows, Android tạm giữ

- Windows hiển thị “Cập nhật và khởi động lại” khi nhận diện gói khác trên cùng cổng. Hủy giữ nguyên máy chủ. Xác minh chủ sở hữu, đường dẫn runtime, mã máy chủ và phản hồi trước khi dừng. Không có API tắt máy chủ qua HTTP. Nhận diện theo nội dung, thư mục và cấu hình, không kiểm tra phiên bản trên mạng.
- Lint, typecheck, Vitest 144/144, build web, Edge 26/26, Windows portable 7/7 gồm mock Drive. Cổng cô lập 4186 kiểm tra Hủy, xác nhận bằng nút WPF tự động trong bản sao thử, giữ phiên, điểm và cập nhật shortcut. Kiểm tra thêm chuyển từ gói RC1 cũ trên cổng thử. Không cài đè bản Windows của người dùng.
- Android build 10 ký thành công. Trên Share13, sau khởi động lại emulator và nâng RC1 lên RC2, thấy phiên dở thay cho kết quả trước, nộp được 1/1. Buộc đóng rồi mở lại làm mất kho thử. WebView ghi LevelDB corruption, missing start of fragmented record và tự tái tạo IndexedDB. Chưa xác định nguyên nhân. 103 mục assets và DEX giống RC1. Nhập mới, nộp 1/1, buộc đóng và khởi động lại Android vẫn giữ 1/1. Không kết luận an toàn nâng cấp. Tạm giữ APK, không dùng kho thật, cần tái hiện trên hồ sơ mới và máy thật trước khi chia sẻ. Không thay cơ chế lưu trữ, chưa thử Drive thật.


## 1.1.0-rc.1 · Chia sẻ giới hạn

- Gói cục bộ trong release/1.1.0-rc.1. Giữ nguyên 1.0.2. APK ký build 9, Windows x64 portable, SHA-256 và hướng dẫn. Bổ sung giấy phép Material Symbols vào cả hai gói.
- Lint, typecheck, Vitest 144/144, build web và Edge production 26/26. Windows portable 7/7 gồm Drive mô phỏng, launcher, shortcut, cập nhật hai bản dựng kiểm thử, giữ đáp án và điểm. Các bộ có ca trùng nhau.
- Emulator riêng Share13 ngoại tuyến. Cài 1.0.2, nhập single-choice, chọn 08:45, tạm dừng. Cài đè APK đã ký, kiểm tra phiên bản 9, tiếp tục và nộp không chọn lại, được 1/1. Kiểm tra chữ ký, checksum và quét mẫu bí mật, tệp cá nhân trên cả hai gói.
- Chưa thử Drive thật, Android vật lý hoặc xác nhận khớp Stitch toàn bộ. Giữ bước chọn tệp ở Thư viện trong khi chờ quyết định 01/13. Không nâng bản cá nhân, không phát hành công khai.


- Windows x64, APK đã ký build 8. Build web, typecheck, lint, Vitest 143/143, Chromium dev 3/3 và Windows portable 7/7. Các bộ có ca trùng nhau. Drive mô phỏng. APK cài đè 1.0.1 trên Quiz106, xác nhận versionName và versionCode.
- Chưa thử xóa trên Drive thật, luồng đặt lại trên Android hoặc máy vật lý. iOS tạm hoãn. Phát hành cục bộ. Sao lưu trước khi cập nhật. Không hạ về ứng dụng cũ sau đặt lại.

## Lưu trữ · 1.0.1

- [x] Windows ZIP, APK ký build 7, SHA-256, nâng cấp 1.0.0 tại chỗ trên Windows và AVD Quiz106.
- [x] Lint, typecheck, build web, Vitest 140/140, Playwright 3/3 và Windows portable 7/7 với Google giả lập.
- [x] Drive thật hai chiều với phiên tạm dừng, APK release trên emulator và Windows. Chromium production 24/24.
- [ ] Android vật lý. iOS tạm hoãn. Xem [kết quả Drive thật](CROSS_DEVICE_VALIDATION.md).

## Lưu trữ · 1.0.0

**Phạm vi** — Windows x64 local và Android release build 6. Đóng gói cục bộ, không công bố. iOS tạm hoãn. Không phát hiện lỗi mất dữ liệu nghiêm trọng trong các ca đã chạy.

- [x] Cố định package.json và Android versionName 1.0.0, versionCode 6. Giữ khóa ký, ID, origin, schema và protocol. [Ghi chú](../CHANGELOG.md).
- [x] Từ nguồn 0.3.1 sạch bên ngoài workspace, cài frozen lockfile, validate, Chromium 24/24, dev 4/4 gồm OAuth và Drive giả lập, Windows 7/7 và Android debug. pnpm audit không báo lỗ hổng đã biết. Kiểm tra gitignore trong Git tạm với 12 đường dẫn kiểm thử. Workspace gốc không có lịch sử Git để kiểm tra.
- [x] Bản 1.0.0 qua format, lint, typecheck, Vitest 134/134 và Chromium 24/24 gồm kiểm tra phục hồi, nâng cấp và dùng ngoại tuyến. Windows portable 7/7 bao gồm mock Google. Thử launcher, cổng bận, dừng, giữ phiên và điểm qua cập nhật trên cổng tạm 4186. Bản phân phối dùng 4173.
- [x] APK ký xác minh bằng apksigner. AVD Android 16 ngoại tuyến hồ sơ khách nâng build 5 → 6. Giữ lịch sử 1/1, phiên tạm dừng 0:16 và đáp án 08:45. Nộp lại phiên đang làm mà không chọn lại, đạt 1/1.
- [x] [Drive thật](CROSS_DEVICE_VALIDATION.md) trên bản ứng viên 0.3.1. Khôi phục phiên, nộp offline, giữ 10 thay đổi qua buộc dừng, đồng bộ Windows và kiểm tra không trùng. So khớp toàn bộ tệp Windows và mục assets/DEX Android với bản phát hành.
- [x] Kiểm tra SHA-256 và nội dung gói. Không chia sẻ thư mục gốc. [Cập nhật Windows](WINDOWS.md) · [Android](ANDROID.md) · [OAuth](GOOGLE_DRIVE_SETUP.md) · [Khôi phục](RECOVERY_GUIDE.md).

## Giới hạn và bước trước khi chia sẻ rộng

- [ ] Thử điện thoại vật lý, TalkBack, bàn phím, chọn tệp và một phiên Drive đầu cuối mới trên chính APK build 6. Đổi tài khoản, thu hồi quyền và xung đột nhiều máy vẫn dựa trên mô phỏng.
- [ ] Chủ khóa sao lưu khóa ký với mật khẩu riêng rồi thử khôi phục trên máy khác. Không gửi khóa cùng APK.
- [ ] Theo dõi bộ nhớ với bộ đề lớn, cảnh báo chunk Vite và API Gradle cũ. Xem [báo cáo ổn định](FINAL_AUDIT_REPORT.md).

## Mẫu cho lần phát hành sau

Dùng lại danh sách cho từng bản, ghi bằng chứng vào [trạng thái](IMPLEMENTATION_STATUS.md). Không tự publish.

- [ ] Chọn SemVer. Tăng patch khi sửa lỗi, minor khi thêm khả năng tương thích, major cho thay đổi phá tương thích. Khớp package.json và versionName. Tăng versionCode mỗi lần phân phối. iOS tạm hoãn, cập nhật MARKETING_VERSION và CURRENT_PROJECT_VERSION khi tiếp tục. Không thay khóa, ID, origin hoặc Cloud project khi cập nhật thường lệ.
- [ ] Ghi [changelog](../CHANGELOG.md). Xuất và thử nhập backup trên hồ sơ thử. Nếu đổi schema, kiểm tra migration từ bản cũ, pending, retry và lỗi giữa chừng. Không hạ schema.
- [ ] Từ bản sạch cài frozen lockfile. Chạy pnpm validate, pnpm test:e2e, bộ mock Google, pnpm audit. Xử lý lỗi bảo mật nghiêm trọng và lỗi mất dữ liệu trước khi chia sẻ.
- [ ] Windows kiểm tra launcher, xung đột cổng, offline, cập nhật và học tiếp. Android kiểm chứng chữ ký và SHA-1 đã đăng ký, cài mới và cài đè trên máy đích. iOS chỉ phân phối sau ký và kiểm thử theo provisioning.
- [ ] Thử Drive thật trên đúng bản ký, cùng tài khoản trên hai máy. Đối chiếu ảnh, thứ tự, đáp án, phiên, dấu trang, kết quả, lịch ôn, cài đặt. Thử hết quyền và xung đột với dữ liệu thử. [Bằng chứng trước đây](CROSS_DEVICE_VALIDATION.md) có phạm vi riêng.
- [ ] Mở danh sách tệp từng gói, rà secret, dữ liệu cá nhân, lịch sử, khóa ký và cấu hình riêng. Kiểm tra cả thay đổi Git nếu có. Không dùng thư mục làm việc làm gói chia sẻ. Tạo lại checksum sau mọi thay đổi. Đối chiếu bằng Get-FileHash hoặc shasum -a 256.
- [ ] Lưu bản cũ, khóa và phương án [khôi phục](RECOVERY_GUIDE.md) riêng. Chỉ gửi đúng tệp cho người được phép. Nếu thiếu bằng chứng, ghi rõ giới hạn trước khi thử.
