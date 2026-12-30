# PWA và kiểm thử đa nền tảng · Phase 08

## Phạm vi

Dùng bản production trên HTTPS, triển khai ở gốc origin với fallback SPA về index.html. Trên máy phát triển dùng localhost hoặc 127.0.0.1. Không cache dài hạn sw.js, update-guard.js, manifest hoặc index.html trên máy chủ. Giữ file JS/CSS của bản trước trong lúc phát hành để tab cũ có thể tải tiếp. Đăng ký origin thật cho [GIS](GOOGLE_DRIVE_SETUP.md).

- [Manifest và Workbox](../vite.config.ts) dùng id, start_url và scope là /, display standalone. Biểu tượng PNG 192, 512, maskable 512 và Apple 180 lấy từ bird.svg. Cache shell gồm các route tải trễ, SVG, PNG và WOFF2 cục bộ. Chỉ dùng cache tĩnh cùng origin. Loại đường dẫn API, OAuth và điều hướng chứa token hoặc code khỏi fallback. Không lưu phản hồi Drive hoặc GIS trong Cache Storage.
- [Vòng đời](../src/app/platform.ts) kiểm tra cập nhật khi đăng ký và định kỳ lúc có mạng, đang hiển thị. Worker chờ khi còn cửa sổ cũ. Tại Cài đặt, Lưu và cập nhật đợi các phiên trên tab này lưu xong. [Worker](../public/update-guard.js) từ chối kích hoạt sớm nếu còn cửa sổ khác. Chỉ tab đã yêu cầu và vẫn ở Cài đặt mới tải lại khi đổi controller. Nếu đóng toàn bộ cửa sổ, trình duyệt có thể tự kích hoạt bản chờ. Không cam kết lưu phần thay đổi chưa commit khi hệ điều hành kết thúc tiến trình.
- Dòng sẵn sàng ngoại tuyến mô tả app shell. Thẻ đề kiểm tra Markdown và số Blob ảnh đúng kích thước trong IndexedDB. Kiểm tra toàn vẹn khi nhập hoặc đồng bộ. Mở Cài đặt để xem dung lượng ước tính của origin và xin quyền lưu trữ lâu dài khi có API. Cảnh báo từ 85%. Quyền có thể bị từ chối. Ứng dụng không chặn được thao tác xóa dữ liệu từ cài đặt hệ điều hành.
- Sau khi ẩn hoặc pagehide, phiên đang chạy yêu cầu tạm dừng. Khi mở lại, dùng Học tiếp. Không cộng thời gian ở nền. Khi có mạng và quyền hợp lệ, scheduler chạy lại khi trang hiển thị. Web Locks tuần tự hóa các vòng đồng bộ cùng tài khoản, nếu thiếu API thì dựa vào cơ chế chống trùng của giao thức. Hàng đợi nằm trong IndexedDB. Không yêu cầu background sync khi ứng dụng đóng.
- Ở chế độ độc lập, cấp quyền Google bằng thao tác người dùng. Nếu popup bị chặn, kiểm tra quyền popup hoặc thử trong trình duyệt. Không giả định trình duyệt và PWA chia sẻ storage hay token. Nếu cần chuyển dữ liệu khách giữa hai vùng lưu trữ, xuất và nhập bản sao trước khi xóa bản cũ.

## Bảng kiểm thủ công

Mọi ô dưới đây **chưa được xác nhận thủ công**. Dùng hồ sơ thử và đề tự tạo có ảnh, bảng, toán, đoạn đọc và từ dài. Ghi phiên bản máy, OS, trình duyệt, ngày, bước lỗi và kết quả riêng cho chế độ web và ứng dụng đã cài. Không đưa thông tin nhận dạng hoặc token vào bằng chứng.

| Ca | Windows Edge và Chrome | Android Chrome | iPhone và iPad Safari | Đạt khi |
|---|---|---|---|---|
| Cài đặt | Cài từ thanh địa chỉ hoặc menu, mở từ Start | Cài từ menu, kiểm icon có mặt nạ | Chia sẻ → Thêm vào Màn hình chính, mở từ icon | Tên, icon rõ, mở ở / trong cửa sổ độc lập |
| Thư viện | Thả Markdown và ảnh, Tab qua điều khiển | Chọn nhiều file trong Files, dán Markdown | Chọn từ Tệp và bật bàn phím ảo | Xem trước đủ ảnh, nhập thành công, trường nhập và hành động không bị che |
| Bố cục | Thu phóng 200%, thay kích thước cửa sổ | Xoay dọc và ngang, chạm bằng một tay | Kiểm notch, thanh Home, thanh Safari co giãn và Split View | Không tràn ngang trang, bảng dài cuộn riêng, không che nút chính |
| Học | Alt + ←/→, thử kéo thanh chia bài đọc | Chuyển vùng bài đọc, khóa màn hình | Chuyển ứng dụng, khóa máy, mở lại | Giữ đáp án và đoạn đọc, chỉ một đồng hồ, không cộng thời gian nền |
| Ngoại tuyến | Tắt mạng rồi tải lại URL phiên | Bật máy bay, đóng và mở lại | Bật máy bay, mở từ Home Screen | Mở ảnh và công thức, làm bài, nộp, xem lại và ôn tập được |
| Cập nhật | Giữ tab thứ hai rồi phát hành build mới | Giữ phiên khi chuyển build | Đưa PWA ra nền rồi quay lại sau triển khai | Không tự tải lại khi làm bài, chỉ cập nhật sau lưu, khôi phục đúng phiên |
| Dung lượng | Thử cấp quyền và mô phỏng đầy ổ trong hồ sơ thử | Kiểm cảnh báo và xuất sang Downloads | Xuất vào Tệp, nhập lại trong hồ sơ thử trống | Lỗi ghi không báo đã lưu, nhập lại không nhân đôi, từ chối tệp hỏng |
| Google | Thử hai tab cùng tài khoản | Khôi phục mạng sau khi nộp offline | Popup GIS ở Safari và standalone, cấp lại sau khi hết hạn | Không trộn tài khoản, hàng đợi còn nguyên, đồng bộ hội tụ theo [ca Drive thật](GOOGLE_DRIVE_SETUP.md) |
| Trợ năng | NVDA và bàn phím | TalkBack, cỡ chữ lớn | VoiceOver, giảm chuyển động | Đọc đúng nhãn và trạng thái, focus rõ, không chỉ dùng màu |

## Kiểm thử tự động

Chạy pnpm build rồi pnpm test:e2e. Trên PowerShell, trong terminal riêng, đặt $env:TEST_BROWSER='msedge' hoặc 'webkit' rồi chạy pnpm test:e2e tests/pwa.spec.ts tests/study.spec.ts. Nếu thiếu WebKit, dùng pnpm exec playwright install webkit. [Bộ PWA](../tests/pwa.spec.ts) kiểm manifest, precache, thay worker bằng URL phiên bản khác, nhiều tab, sự kiện pagehide/pageshow mô phỏng, backup qua hai profile, lỗi quota giả lập và đo đề lớn.

Kiểm chiều rộng tài liệu ở 360, 390, 768, 1024, 1440 CSS px. Với mỗi chiều rộng, chiều cao lần lượt bằng 1,4 và 0,68 lần chiều rộng, kiểm trang chủ, trình làm bài, thư viện, ôn tập, tiến độ và cài đặt. Kiểm điều kiện cài bằng Page.getInstallabilityErrors trong hồ sơ Chromium tạm không ẩn danh. Kiểm tra này không thực hiện cài vào hệ điều hành. Playwright WebKit trên Windows không xác nhận Safari trên iPhone.

## Đề lớn

Đo trên cùng máy Windows với 1.000 câu đơn, hai lựa chọn mỗi câu, từ lúc thả file đến khi nút Bắt đầu hiển thị. Trên WebKit chạy riêng, lần đo có theo dõi các lượt ghi IndexedDB mất 47.515 ms. Sau khi dùng cây câu hỏi nhúng và bỏ ghi chỉ mục phụ trùng lặp cho đề trên 250 câu, lần đo lại mất 2.106 ms, mở phiên 882 ms và chuyển câu bằng bàn phím 334 ms. Đây là quan sát đơn lẻ, không phải cam kết thời gian. Chưa đo đề nhiều ảnh lớn trên thiết bị di động. Chia cửa sổ hiển thị 12 câu khi xem trước và xem kết quả, 50 câu ở bảng điều hướng và chọn phạm vi. Băm nội dung theo nhóm tối đa 32 câu. Không phân tích lại toàn bộ Markdown khi đổi bộ lọc.
