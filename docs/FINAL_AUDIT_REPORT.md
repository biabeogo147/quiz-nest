# Phase 11.0 · Kiểm tra ổn định 0.3.1

**Kết luận** — Windows x64 và Android build 5 đủ điều kiện thử cá nhân có sao lưu. Chưa duyệt phát hành rộng. Không phát hiện lỗi nghiêm trọng gây mất dữ liệu trong các ca đã chạy. Còn thiếu kiểm chứng Drive thật trên chính cặp bản 0.3.1 và kiểm thử điện thoại vật lý. iOS tạm hoãn, giữ nguyên adapter và dự án Xcode.

## Phát hiện và xử lý

| Mức | Bằng chứng | Sửa và kiểm tra lại |
| --- | --- | --- |
| Cao | Khi chọn tệp mới trong lúc tệp cũ đang đọc, nút nhập vẫn xuất hiện cho dữ liệu cũ. Có nguy cơ lưu nhầm nội dung. | ImportPanel chỉ hiển thị kết quả ứng với đúng danh sách tệp, ảnh và văn bản hiện tại. Test cố ý trì hoãn đọc tệp. |
| Trung bình | Trong thư viện trống, lưu đề đầu làm mất bản xem trước còn lại. Số nút thêm thực tế 0 thay vì 1. | Library làm mới tại chỗ và giữ bảng nhập mở. Test lưu liên tiếp hai đề. Hai lỗi nhập đều tái hiện trên 0.3.0 và qua kiểm tra trên 0.3.1. |
| Trung bình | Mỗi lần xem trước đều chạy thêm một lượt phân tích để tìm ảnh dù không chọn ảnh. Khi có ảnh, lặp lại việc đếm tên trùng cho từng đường dẫn. | Chỉ dò nếu có ảnh, lập bảng đếm một lần. Vẫn chạy đầy đủ parser và validation. |
| Thấp | Alt + mũi tên ở biên gọi thao tác thừa và có thể rời tab bài đọc. Đồng hồ thiếu nhãn phân biệt đếm ngược. | Giữ tab khi không thể chuyển câu. Thêm vai trò timer, nhãn và chỉ cập nhật số hiển thị khi đổi giây. Giữ nhịp kiểm tra hạn 250 ms. Test bàn phím, vị trí cuộn và đáp án. |
| Thấp | Hướng dẫn ban đầu chưa nói phải chọn cả ảnh khi nhập. | Rút gọn lời chào, hướng dẫn chọn Markdown cùng ảnh. Bỏ ref không sử dụng. |

Ba test hồi quy nằm trong tests/stabilization.spec.ts. Lần chạy đầu của ca đọc dùng check() kiểm tra quá sớm khi đang lưu bất đồng bộ. Đổi sang click và chờ trạng thái đã chọn, chạy lại toàn bộ trên hai trình duyệt.

## Kiến trúc, dữ liệu và bảo mật

- Rà soát theo luồng từ React qua repository đến Dexie, engine và adapter. Quiz Engine độc lập React. Core sync còn dùng kiểu LocalStore và một số hàm từ repositories. Giữ nguyên quan hệ này trong phạm vi ổn định. Không phát hiện gói trực tiếp có thể bỏ an toàn khi đối chiếu import, khai báo type và công cụ native. Không thêm dependency.
- Không thấy cấu hình Netlify, Vercel hoặc rewrite public cần gỡ trong cấu hình đang dùng. Giữ SW cho web, launcher Windows chỉ nghe 127.0.0.1:4173, kiểm Host và chỉ phục vụ snapshot tài nguyên. Android dùng bundle cục bộ. Không đổi origin, signing identity, stable ID, DB, migration hay protocol.
- Kiểm tra giao dịch với outbox, migration hàng chờ, nhiều tab, nộp đồng thời, revision cũ, tombstone, rating, retry và khôi phục. Test backup có tệp hỏng, sai chủ, nhập hai lần. Bài thử chạy trên kho tách biệt. Không chuyển dữ liệu người dùng.
- Xem lại drive.file và drive.appdata, token trong bộ nhớ, ID hồ sơ tách khỏi token, cấp quyền Android qua SDK. Markdown qua sanitize, KaTeX tắt trust, lọc URL và kiểm đường dẫn cùng định dạng ảnh. Có test payload không tin cậy và CSP. Không thực hiện kiểm thử xâm nhập.
- pnpm audit không báo lỗ hổng đã biết tại lúc chạy. Đây là phạm vi dependency JavaScript. Xác minh apksigner và SHA-256, kiểm CRC và dò tệp nhạy cảm, mẫu token, thông tin OAuth và bản sao đã biết trong 109 mục ZIP Windows và 587 mục APK. Không phát hiện trùng. JSON OAuth và backup cá nhân vẫn ở workspace, không chia sẻ thư mục gốc. Không có .git để rà lịch sử hoặc đối chiếu diff.
- Đối chiếu ảnh thực tế Chromium với mẫu trang chủ mobile và bài đọc mobile/desktop ở tham-khao cùng hướng dẫn Phase 00.5. Giữ nền giấy, viền mực, chim, chữ tròn, nút xanh và cách chia cột. Giữ hướng dẫn khi thư viện trống. Không đưa số liệu mẫu vào UI.

## Kết quả chạy

Windows 11 Pro 10.0.26300, Core i7-12700K, RAM khoảng 32 GiB, Node 22.14.0, pnpm 11.9.0, JDK 21, Android SDK 36.

| Kiểm tra | Kết quả |
| --- | --- |
| Prettier, ESLint, TypeScript strict và noUnusedLocals/noUnusedParameters | Đạt |
| Vitest unit và integration | 134/134 trong 12 tệp |
| Production web E2E | Chromium 24/24 và Edge 24/24. Nhập, sửa, xuất, trùng đề, luyện tập, thi, nhóm đọc, chấm điểm, lời giải, ôn tập, thống kê, offline, phục hồi, quota và cập nhật |
| Dev E2E | 4/4, IndexedDB trình duyệt, Markdown, GIS và Drive giả lập |
| ZIP Windows | Build đạt. Launcher, cổng bận, tái sử dụng, dừng, đổi build, SW, giữ phiên và cấu hình đạt. 7/7 E2E gồm Google giả lập. Bản giải nén thử dùng 4186 để không dừng máy chủ 4173 |
| Android | Build release thành công, cùng SHA-1 với release 0.3.0. Cài đè bản thử build 4 → 5 bằng adb install -r trên AVD Android 16 API 36 chế độ máy bay. Trước và sau đều có đề đồng hồ, 1/1 điểm, 100% |
| Responsive | Bài đọc dài tại 360×800, 390×844, 844×390, 768×1024, 1024×768, 1440×900 qua kiểm tra cuộn hoặc chiều rộng. Bộ PWA kiểm tra tràn trang dọc/ngang |
| Google Drive thật | [Bằng chứng 0.3.0](CROSS_DEVICE_VALIDATION.md) gồm Windows → Android release → Windows, 23 sự kiện của một phiên và bảo toàn 20 sự kiện cũ. 0.3.1 chỉ chạy tự động với Google giả lập |

Các bộ có ca trùng nhau. Không cộng thành số tình huống độc lập.

## Hiệu năng

Đo trên cùng máy bằng Chrome headless. Hai ZIP được giải nén tạm, chạy lần lượt ở loopback 4187 với hồ sơ mới 390×844, ba lần mỗi bản. Tạo 1.000 câu đơn hai lựa chọn, không ảnh. Đơn vị ms, trung vị. Mốc đầu dùng performance.now khi thấy Mở thư viện. Các mốc sau tính từ click tới khi Playwright thấy phần tử hoặc nội dung đích, gồm chi phí chờ của trình duyệt.

| Mốc | 0.3.0 | 0.3.1 |
| --- | ---: | ---: |
| Mở trang chủ | 214 | 180 |
| Xem trước tới nút thêm | 540 | 293 |
| Thêm tới nút bắt đầu | 1064 | 1032 |
| Bắt đầu tới lựa chọn đầu tiên | 33 | 21 |
| Chọn tới bộ đếm 1/1000 | 402 | 386 |

Mẫu nhỏ, không suy ra tốc độ thiết bị thật. Ca kéo thả riêng trên web 0.3.1 đo 1.585 ms xem trước và nhập, 868 ms tới đủ 50 nút điều hướng, 63 ms chuyển câu. Hai mốc mở bài đo khác nhau.

Chạy tests/load.spec.ts một lần ở dev trước thay đổi UI, IndexedDB thật và transport bộ nhớ, 1/1 đạt. Ghi 10 đề đầu 59 ms, thêm 90 đề 278 ms. Nhập 1.000 và 10.000 câu lần lượt 237 và 7.792 ms. Đoạn đọc dài hai ảnh 96 ms. Mở lại danh sách 5 ms. Phiên 10.000 câu mở 55 ms, chọn 42 ms, chuyển 38 ms. Đồng bộ 103 đề, 1.000 lượt nộp, 2.107 sự kiện mất 3.716 ms đẩy, 10.371 ms khôi phục và 6 ms lặp lại. Không dùng các số này làm benchmark mạng Drive. Bộ nhớ JS quan sát khoảng 594 MB sau chuỗi nhập lớn, còn rủi ro trên máy ít RAM.

## Còn phải kiểm tra trước khi mở rộng sử dụng

1. Sao lưu riêng từng hồ sơ. Trên đúng hai gói 0.3.1 thử một phiên mới qua Drive, tiếp tục, nộp, đồng bộ lại hai lần và kiểm tra một kết quả. Kiểm tra mất quyền và đổi tài khoản với tài khoản thử riêng.
2. Trên Android vật lý thử picker, bàn phím, xoay, đóng tiến trình, cài đè với phiên chưa gửi và TalkBack. Trên Windows thử trình đọc màn hình và hồ sơ thật. Chưa chứng nhận đầy đủ accessibility.
3. Theo dõi cảnh báo chunk web lớn, Gradle API cũ và bộ nhớ khi nhập đề lớn. Chưa kiểm toán độc lập thư viện native. Trước khi đổi máy cần thử khôi phục khóa ký.
4. Khi có lỗi nâng cấp, giữ nguyên kho và hàng chờ. Xem [phục hồi](RECOVERY_GUIDE.md). Không gỡ app để xử lý khác chữ ký. Không publish. iOS không thuộc tiêu chí đợt này.
