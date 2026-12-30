# Quiz Studio — Quy tắc dự án

Áp dụng cho toàn bộ dự án và mọi phase tiếp theo. Làm việc với vai trò Senior Full-stack Engineer và Software Architect. Chỉ triển khai phase được người dùng yêu cầu.

## Mục tiêu và nguyên tắc

Quiz Studio là ứng dụng ôn trắc nghiệm cá nhân. Người dùng có thể cài và học trên máy mà không cần tên miền công khai, public hosting, backend từ xa, Firebase Database hay Supabase.

- Windows chạy bản web cục bộ trên localhost với origin cố định.
- Android dùng Capacitor để đóng gói APK có chữ ký, cài đặt trực tiếp.
- iOS tạm hoãn (deferred) từ Phase 11.0. Giữ dự án Capacitor, adapter và hướng dẫn ký Xcode. Không yêu cầu build, kiểm thử hay đồng bộ dự án iOS trong đợt phát hành Windows và Android này.

Các bản mobile đóng gói toàn bộ UI và tài nguyên, hoạt động độc lập với máy tính và dev server ngay từ lần mở đầu khi không có mạng. PWA chỉ là lựa chọn trên web.

Hỗ trợ cài đặt cá nhân, chia sẻ bản đóng gói cho nhóm bạn giới hạn và cho phép developer clone repository, tự cấu hình và build độc lập. Duy trì hướng dẫn tái lập bản build và mẫu cấu hình công khai. Người nhận dùng dữ liệu và tài khoản của mình. Developer có thể dùng Google Cloud project, OAuth clients và khóa ký riêng.

Đọc [kế hoạch chuyển nền tảng](docs/PLATFORM_MIGRATION_PLAN.md) và [lộ trình](docs/ROADMAP.md) trước Phase 10.x. Các chỉ dẫn triển khai PWA mobile và public hosting cũ không còn là tiêu chí phát hành. Phân biệt kiến trúc đích với phần đã triển khai. Không tự bắt đầu phase kế tiếp.

- Markdown-first — dùng Markdown làm định dạng nguồn của bộ đề.
- Local-first và offline-first — cho phép học và lưu tiến độ trên thiết bị khi không có mạng, không bắt buộc đăng nhập để dùng offline.
- Cross-platform — duy trì trải nghiệm và khả năng tiếp tục học trên các nền tảng mục tiêu.
- Google Drive là dịch vụ duy nhất để lưu trữ và đồng bộ trực tuyến hai chiều cả nội dung bộ đề lẫn toàn bộ trạng thái học tập.
- Privacy-first — bảo vệ dữ liệu cá nhân và giới hạn quyền truy cập ở mức cần thiết.

## Công nghệ

- React, TypeScript strict mode, Vite.
- Tailwind CSS, shadcn/ui, Lucide.
- Dexie.js và IndexedDB cho lưu trữ cục bộ.
- Remark/Unified để phân tích Markdown, Zod để kiểm tra dữ liệu, KaTeX để hiển thị công thức.
- Google Identity Services trên web, cấp quyền native qua giao diện hệ thống trên mobile và Google Drive REST API v3. Không mở OAuth trong embedded WebView.
- vite-plugin-pwa cho web. Capacitor là hướng tích hợp mobile từ 10.1 sau khi duyệt. Không dùng server.url, CDN hoặc service worker làm nguồn UI native.
- Vitest và Playwright cho kiểm thử.
- Dùng pnpm để quản lý gói và chạy script.

## Kiến trúc và an toàn dữ liệu

- Tách UI, logic nghiệp vụ, lưu trữ và đồng bộ. UI không trực tiếp gọi Google Drive API.
- Quiz Engine độc lập với React. Sync Engine độc lập với UI.
- Dùng định danh ổn định, quản lý phiên bản schema và có migration cho dữ liệu.
- Không ghi đè toàn bộ cơ sở dữ liệu khi đồng bộ. Mọi thay đổi quan trọng phải có thể đồng bộ lại.
- Đồng bộ phải idempotent và chịu được retry. Xử lý xung đột để không mất dữ liệu khi hai thiết bị cùng chỉnh sửa offline.
- Không lưu OAuth access token vào Google Drive hoặc localStorage. Không nhúng client secret vào frontend.
- Chỉ yêu cầu quyền Google Drive tối thiểu cần thiết.
- Không dùng dữ liệu giả lập trong production.
- Bảo toàn dữ liệu hiện có, stable ID, origin, app ID, namespace, revision và lịch sử. Không mặc định chuyển sang SQLite.
- Trước khi thay đổi cơ chế lưu trữ, danh tính OAuth hoặc hành vi đồng bộ, lập phương án sao lưu, chuyển đổi, kiểm tra tính toàn vẹn và quay lại bản trước. Trước khi chuyển dữ liệu thật, sao lưu từng hồ sơ kể cả thay đổi offline, thử phục hồi và giữ nguồn đến khi xác minh đích.
- Không tự ý đặt lại dữ liệu, loại bỏ thay đổi đang chờ hoặc ghi đè tiến độ. Nếu chuyển đổi thất bại, giữ nguyên nguồn và hàng chờ, báo lỗi và hướng dẫn phục hồi.
- Kiểm tra cùng permissionId, file ID, appProperties và appDataFolder giữa các client trước khi xác nhận Drive đa nền tảng. Không ghi token vào log, tệp sao lưu hoặc cấu hình build. Không commit khóa ký, mật khẩu, client secret hoặc phân phối dữ liệu người dùng.
- Ghi riêng kết quả web, emulator, simulator, thiết bị thật, bản ký, nâng cấp tại chỗ và Drive thật. Kiểm tra khởi động offline trên máy sạch không nối máy phát triển.

## Phạm vi đồng bộ Google Drive bắt buộc

Đồng bộ hai chiều tất cả các nhóm dữ liệu sau. Chỉ sao lưu tệp Markdown là chưa đủ.

1. Nội dung Markdown của bộ đề.
2. Thư viện và metadata.
3. Tài sản đính kèm (assets).
4. Toàn bộ phiên làm bài chưa hoàn thành.
5. Đáp án đã chọn.
6. Vị trí câu hỏi hiện tại.
7. Thứ tự câu hỏi và đáp án sau khi xáo trộn (shuffle).
8. Thời gian thực tế đã sử dụng.
9. Lịch sử và kết quả làm bài.
10. Trạng thái ôn tập của từng câu hỏi.
11. Dấu trang (bookmarks).
12. Dữ liệu ôn tập ngắt quãng (spaced repetition).
13. Cài đặt học tập dùng chung.

## Quy trình cho từng phase

### Trước khi triển khai

1. Đọc AGENTS.md và các tài liệu trong docs/.
2. Kiểm tra trạng thái hiện tại của repository.
3. Lập kế hoạch triển khai ngắn.
4. Xác định tiêu chí nghiệm thu có thể kiểm chứng.

### Trong khi triển khai

- Giữ đúng phạm vi phase được yêu cầu. Chuyển đổi từng bước, ưu tiên tái sử dụng module hiện có. Chỉ thêm triển khai riêng cho nền tảng khi có khác biệt thực tế cần xử lý.
- Triển khai UI/UX theo chính sách Stitch bên dưới. Bảo toàn chức năng hiện có, đặc tả Markdown, Quiz Engine, Progress Engine, giao thức đồng bộ và các kiểm thử hiện có. Không bỏ hoặc làm yếu kiểm thử để che lỗi hồi quy.
- Không thêm dependency không cần thiết hoặc refactor lớn ngoài phạm vi.
- Viết test cho logic nghiệp vụ và các trường hợp biên.
- Không dùng `any` hoặc `@ts-ignore` để bỏ qua lỗi TypeScript.
- Ưu tiên giải pháp đơn giản, dễ bảo trì.

### Sau khi triển khai

1. Chạy lint.
2. Chạy typecheck.
3. Chạy unit tests.
4. Chạy các integration tests và E2E tests liên quan.
5. Chạy production build và các bản dựng nền tảng liên quan đến phạm vi phase.
6. Cập nhật `docs/IMPLEMENTATION_STATUS.md` và các tài liệu liên quan.
7. Báo cáo các tệp thay đổi, kết quả kiểm thử, quyết định kỹ thuật và vấn đề còn tồn tại.
8. Đề xuất commit message.

Không tuyên bố chức năng hoàn thành khi chưa kiểm thử. Phân biệt rõ kiểm thử bằng mock với kiểm thử Google Drive thực tế. Nêu rõ bước chưa chạy được và lý do.

Dừng sau khi báo cáo và chờ người dùng phê duyệt rõ ràng trước khi bắt đầu phase tiếp theo.

## Chính sách triển khai UI/UX theo Stitch

### Nguồn chuẩn và phạm vi

- Chỉ thiết kế Stitch được người dùng duyệt quyết định UI/UX. Bộ hiện hành là [Stitch v3](design/tham-khao-v3/) gồm PNG, HTML, tài nguyên và design system. Quy định này thay thế mọi chỉ dẫn cũ cho phép sáng tạo, cải tiến, giản lược, viết lại hoặc tự điều chỉnh UI/UX, kể cả tài liệu Phase 00.5. Không lấy bản cũ hoặc ảnh app để tự lấp chỗ trống.
- Đích là thay toàn bộ màn hình theo mẫu tương ứng đã duyệt trên Windows và Android. iOS tạm hoãn. Giữ chính xác bố cục, vị trí, kích thước, phân cấp, chữ, màu, typography, khoảng cách, padding, margin, viền, bo góc, bóng, icon, hình minh họa, tài sản, điều hướng, luồng và tương tác trên từng cỡ màn hình. Hướng tới pixel-perfect.
- Ứng dụng hiện tại là chuẩn chức năng và dữ liệu. Giữ Markdown, parser, Quiz Engine, chấm điểm, tiến độ, bài dở, lịch sử, dấu trang, ôn tập, cơ sở dữ liệu, xác thực, đồng bộ Drive, thay đổi chờ và học offline. Không sửa nội dung học. Không thay logic theo mockup, thêm tính năng từ demo, xóa chức năng do thiếu mẫu hay dùng dữ liệu minh họa trong production. Phân biệt lưu trên máy với đồng bộ. Không báo đã đồng bộ khi còn chờ, lỗi, thiếu dữ liệu hoặc xung đột.

### Phê duyệt bắt buộc

1. Trước khi viết UI, đọc AGENTS.md, tài liệu, code, kiểm thử, toàn bộ mẫu và tài nguyên liên quan, kể cả trạng thái ẩn trong HTML. Đối chiếu màn hình, dialog, trạng thái, nội dung, hành vi, phiên bản responsive, accessibility, tài nguyên và giới hạn nền tảng. Ghi ánh xạ và kế hoạch vào [STITCH_IMPLEMENTATION_MAP](docs/STITCH_IMPLEMENTATION_MAP.md).
2. Chỉ bắt đầu khi người dùng duyệt rõ ràng kết quả đối chiếu, phạm vi và phương án liên quan. Duyệt mẫu không đồng nghĩa duyệt triển khai hoặc ngoại lệ. Im lặng không phải phê duyệt.
3. Khi có bất kỳ điểm thiếu, mâu thuẫn hoặc nhu cầu thay đổi, dừng trước khi sửa phần liên quan. Ghi [STITCH_DESIGN_ISSUES](docs/STITCH_DESIGN_ISSUES.md) và báo người dùng kèm màn hình, flow, mẫu, vấn đề, lý do không thể giữ nguyên, tác động, lựa chọn và khuyến nghị. Chờ duyệt rõ từng quyết định, ghi lại phạm vi được phép. Áp dụng cả với responsive, accessibility và giới hạn kỹ thuật. Nếu phát sinh vấn đề mới, lặp lại bước này.
4. Không tự di chuyển, thêm hoặc bớt thành phần, nút, màn hình hay dialog. Không tự đổi nội dung, font, icon, hình ảnh, navigation, flow, trạng thái hoặc chức năng. Không tạo UI tạm, placeholder hay dùng giao diện thư viện thay mẫu. Giữ nguyên chức năng hiện hành cho tới khi có phương án được duyệt.

### Triển khai và đối chiếu sau khi được duyệt

- Làm theo từng nhóm chức năng. Ưu tiên mã và assets gốc, tách token và component tái sử dụng đúng mẫu, kết nối với logic hiện tại. Không sao chép script demo để xử lý dữ liệu thật, không phụ thuộc CDN khi chạy offline.
- Sau mỗi nhóm, chạy ứng dụng thực tế, chụp desktop và mobile cùng các biến thể tablet liên quan. So cạnh mẫu đúng trạng thái, kích thước, chủ đề. Kiểm tra chức năng, tương tác, hồi quy, bàn phím, focus, trình đọc màn hình, tương phản, dấu hiệu ngoài màu, vùng chạm, giảm chuyển động, safe area, bàn phím ảo và nội dung dài. Chỉ sửa lỗi triển khai để khớp mẫu đã duyệt. Bất kỳ thay đổi thiết kế nào đều quay lại bước phê duyệt.
- Duy trì cả ba tài liệu. Ghi ảnh thực tế, mẫu, sai khác, quyết định đã duyệt, kiểm tra lại và giới hạn vào [STITCH_VISUAL_QA](docs/STITCH_VISUAL_QA.md). Cập nhật trạng thái từng màn hình và docs/IMPLEMENTATION_STATUS.md. Build thành công không chứng minh UI đúng thiết kế.
- Khi ổn định bản phát hành, tái hiện lỗi trên hồ sơ riêng, giữ nguyên dữ liệu người dùng và thêm test hồi quy. Ghi rõ phiên bản đã thử Drive thật. Dùng sync:android khi chỉ đóng gói Android.
