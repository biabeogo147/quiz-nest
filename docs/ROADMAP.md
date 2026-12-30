# Lộ trình đề xuất

Đã đóng gói [Phase 11.1](RELEASE_CHECKLIST.md) sau [Phase 11.0](FINAL_AUDIT_REPORT.md). iOS tạm hoãn. Xem [gói phân phối](../README.md) và [giới hạn](IMPLEMENTATION_STATUS.md). Xem [nền tảng native](NATIVE_FOUNDATION.md) và [Windows portable](WINDOWS.md). Xem [APK Android](ANDROID.md) và [iOS](IOS.md). [Báo cáo 10.5](CROSS_DEVICE_VALIDATION.md) đã cập nhật kết quả Windows và emulator Android. Chưa ký iOS vì thiếu Mac và provisioning. Đọc lại AGENTS.md, docs và tình trạng repo, chốt kế hoạch và tiêu chí trước khi làm. Sau mỗi phase cập nhật [trạng thái](IMPLEMENTATION_STATUS.md), báo kiểm thử, giới hạn và đề xuất commit.

| Phase | Phạm vi đề xuất | Điều kiện ra khỏi phase |
|---|---|---|
| 00 | Đặc tả và fixtures | 9 tài liệu, 6 mẫu, đối chiếu ID, lỗi và 7 kịch bản, không code ứng dụng |
| 01 | Nền React/Vite, TypeScript strict, pnpm, lint, test, PWA shell | Build và mở lại shell offline, không cần tài khoản |
| 02 | Parser, validator, renderer Markdown | Đạt ma trận fixture, xử lý ảnh và nội dung không an toàn |
| 03 | Dexie, migration, log và outbox local, thư viện guest | Import/export, revision, rollback, reload không mất dữ liệu |
| 04 | Thư viện, giao diện học và lịch sử | P3–P5, resume offline, chấm đúng trên revision đã ghim |
| 05 | GIS, Drive v3, Picker và chuyển tài khoản | Mock auth và CRUD đạt, có hướng dẫn kiểm thử thật |
| 06 | Sync Engine, Drive, UI xử lý xung đột và thử đa thiết bị | S1–S7 hội tụ, đủ 13 nhóm, chưa kết luận Drive thật |
| 07 | Ôn tập, thống kê và lịch ôn ngắt quãng | P6 offline, lịch ôn hội tụ và thống kê không đếm trùng sau sync |
| 08 | Kiểm thử phát hành PWA đa nền tảng | Đạt P1–P8 và ma trận thiết bị thật, ghi rõ giới hạn |
| 09 | Kiểm thử, bảo mật và chuẩn bị phát hành | Ghi kết quả thực tế và quyết định phát hành theo [checklist](RELEASE_CHECKLIST.md) |

## Phase 10 · Chuyển nền tảng

10.0 kiểm kê hiện trạng, xác định ranh giới và điều kiện bảo toàn dữ liệu trong [kế hoạch](PLATFORM_MIGRATION_PLAN.md). Không thay đổi code, DB, giao thức hoặc phát hành. Ưu tiên thử quyền truy cập Drive ở từng phase native trước khi dùng dữ liệu cá nhân.

### 10.1 — Platform Abstraction & Capacitor Integration

- **Phạm vi và thay đổi** — Cô lập platform, auth, file, vòng đời và trạng thái mạng tại entry. Tách build web/native, cấu hình Capacitor, webDir, CSP, kiểm tra route và bỏ SW trong gói native. Giữ Dexie.
- **Phụ thuộc và rủi ro** — Duyệt app ID, origin, major và plugin. Tránh thay origin làm ẩn kho, đóng gói nhầm worker hoặc phát sinh hai timer.
- **Thử và nghiệm thu** — Chạy lại web và contract test cho tín hiệu trùng. Kiểm kê bundle không có URL tải UI. Mở shell mobile trên emulator từ cài sạch khi offline, không dùng dev server. Import, lưu, kill và mở lại đúng phiên. Dừng nếu dữ liệu đã commit không bền.

### 10.2 — Local Desktop Web & Windows Packaging

- **Phạm vi và thay đổi** — Gói ZIP, static server chỉ bind loopback, start.bat, fallback SPA, kiểm tra phiên bản và cập nhật an toàn. Giữ GIS với origin cố định và đường chuyển từ PWA cũ.
- **Phụ thuộc và rủi ro** — Dựa trên web build 10.1, xác định origin cũ và web client. Kiểm tra port bận, hồ sơ khác, cache cũ và thay đổi chưa đồng bộ.
- **Thử và nghiệm thu** — Máy Windows sạch không cần toolchain, khởi động không mạng, mở route sâu, chạy launcher hai lần, không tự đổi cổng. Nâng cấp khi có hai tab, đối chiếu ảnh, outbox, phiên và lịch sử. Xác minh GIS thật trước khi xác nhận kết nối.

### 10.3 — Android Build & Native Authentication

- **Phạm vi và thay đổi** — Project Android, AuthorizationClient, picker, chia sẻ tệp, Back, app state, ký APK và hướng dẫn sideload.
- **Phụ thuộc và rủi ro** — Bundle 10.1, SDK và Play services, package, fingerprint release, client Android cùng project web. Sai khóa có thể chặn cập nhật, tài khoản khác có thể trả kho trống.
- **Thử và nghiệm thu** — Emulator trước, máy thật trước khi phát hành. Cài và nâng cấp APK ký khi offline, không nối PC. Kiểm tra tắt tiến trình, đầy bộ nhớ, hủy picker, cấp và thu hồi quyền, đọc đúng batch và ảnh do web tạo rồi ghi ngược lại. Không xác nhận Drive bằng mock.

### 10.4 — iOS Build & Native Authentication

- **Phạm vi và thay đổi** — Project iOS, Google Sign-In, callback, lưu phiên SDK, document picker, safe area, lifecycle và ký Xcode.
- **Phụ thuộc và rủi ro** — Bundle 10.1, Mac, Xcode, Team, bundle ID, client iOS và thiết bị. Rủi ro provisioning hết hạn, WKWebView thu hồi dữ liệu, callback cũ sau đổi tài khoản.
- **Thử và nghiệm thu** — Simulator kiểm luồng cơ bản. Trên iPhone thật mở offline lần đầu, nâng cấp giữ session, nhập và xuất backup, background và khởi động lạnh. Kiểm tra Google thật cùng kho web. Chưa có Mac hoặc máy thật thì ghi rõ phần chưa xác nhận.

### 10.5 — Cross-device Sync Validation

- **Phạm vi và thay đổi** — Ma trận ba nền tảng, dữ liệu thử chung, biên bản so sánh, diễn tập đổi project trên bản sao nếu cần. Chỉ sửa lỗi trong phạm vi được duyệt.
- **Phụ thuộc và rủi ro** — 10.2–10.4 và ba client thật. Kho ẩn khác nhau, mất quyền, trùng file, hai máy sửa offline hoặc phục hồi nhầm chủ.
- **Thử và nghiệm thu** — Cả sáu chiều, 13 nhóm dữ liệu, hồ sơ sạch, hai máy sửa cùng phiên, ngắt upload/download, retry, tombstone, đổi tài khoản và mất quyền. Sau giải quyết xung đột, so event ID, hash, phiên, score, dueAt và số lần nộp. Chạy lại không tăng số liệu, không lẫn tài khoản. Không đạt thì giữ nguồn, chặn phát hành.

### 10.6 — Personal Distribution & Documentation

- **Phạm vi và thay đổi** — Bộ Windows, APK ký, hướng dẫn iOS phù hợp Team, checksum, mẫu cấu hình và hướng dẫn tự build. Cập nhật README, tài liệu Google, phục hồi và checklist thay chỉ dẫn hosting cũ.
- **Phụ thuộc và rủi ro** — Kết quả 10.5, quyền ký và phương án chia sẻ. Tránh giao nhầm credential, mất khóa cập nhật hoặc yêu cầu bạn bè dùng Personal của chủ app.
- **Thử và nghiệm thu** — Người nhận dùng gói sạch không có dữ liệu tác giả, học offline, nâng cấp và phục hồi được. Developer dựng lại từ checkout sạch bằng project riêng. Quét gói trước khi bàn giao, ghi phiên bản công cụ và giới hạn kênh phân phối. Không tự publish.

## Quyết định cần người dùng xác nhận trước khi triển khai phần liên quan

| Chủ đề | Mặc định đề xuất | Hệ quả |
|---|---|---|
| Soạn đề | Giữ Q001, A. làm ID, points nguyên, multiple đúng trọn tập | Không tự đánh số lại file, không có điểm một phần |
| Shuffle và thời gian | Giữ thứ tự câu trong nhóm, dừng giờ khi ẩn, checkpoint 5 giây | Giữ mạch đọc, có thể mất khoảng chưa ghi khi hệ điều hành đóng app |
| Ôn tập | Tự đánh giá hai mức, đổi nội dung thì tách lịch ôn | Dễ giải thích, chỉnh nhẹ câu có thể bắt đầu lịch mới |
| Nơi lưu | Theo Phase 05, đề và ảnh hiển thị, metadata và batch ẩn | Chỉ truy cập tệp được cấp quyền |
| Xung đột | Chọn nhánh hoặc giữ cả hai, lưu mọi lần nộp khác ID | Không mất bài, thống kê có thể gồm hai lần nộp từ cùng phiên |
| Riêng tư | Không E2EE trong MVP, giữ workspace cũ local sau đăng xuất, guest chỉ nhập khi xác nhận | Cần cân nhắc thiết bị dùng chung và yêu cầu khóa dữ liệu |
| Lưu trữ | Giữ log, revision, ảnh và tombstone vô thời hạn trong v1 | Tốn quota, xóa logic chưa phải xóa vĩnh viễn. Cần chính sách dọn dữ liệu trước khi hỗ trợ xóa vĩnh viễn |

Các mặc định này phục vụ thiết kế và viết test, chưa phải quyết định đã được người dùng phê duyệt.
