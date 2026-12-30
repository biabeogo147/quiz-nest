# Quiz Studio

Ứng dụng ôn trắc nghiệm cá nhân, dùng được ngoại tuyến với hồ sơ khách. Nhập Markdown kèm ảnh, học theo nhóm câu, luyện tập hoặc thi thử, tiếp tục phiên, xem lịch sử, thống kê và ôn cách quãng. Dữ liệu nằm trong IndexedDB trên từng máy. Google Drive tùy chọn đồng bộ cả bộ đề và trạng thái học. Không cần tên miền, hosting hay backend riêng.

## Cài đặt 1.1.0-rc.3 · Windows và Android thử nghiệm

APK RC3 đã qua thử nâng cấp trên emulator. Sao lưu trước khi cài đè, chưa kiểm tra trên điện thoại thật. Windows mở Start-QuizStudio.bat ở gói mới, chờ lưu xong, đóng tab cũ rồi chọn **Cập nhật và khởi động lại** khi được hỏi.

**Cập nhật tất cả thiết bị trước khi đặt lại.** Xóa hết đề và ảnh do ứng dụng quản lý trên Drive sẽ làm trống hồ sơ đồng bộ sau khi kết nối lại, kể cả khi còn lịch sử ẩn. Nếu chỉ còn một đề và không có ảnh, xóa tệp cuối cùng cũng có tác dụng này. Muốn bỏ một đề và giữ lịch sử, dùng Thư viện. [Phần chưa đồng bộ](docs/RECOVERY_GUIDE.md) được giữ riêng trên từng máy.

Phạm vi hiện tại gồm Windows, APK Android build 11 và Google Drive. Xem [kiểm tra phát hành và giới hạn](docs/RELEASE_CHECKLIST.md) trước khi nâng cấp. Sao lưu từng hồ sơ, chờ hết thay đổi đang chờ nếu có thể và giữ bản cũ tới khi đối chiếu xong.

- [Windows x64](docs/WINDOWS.md) — Giải nén ZIP vào thư mục cố định, mở `QuizStudio/Start-QuizStudio.bat` lần đầu. Gói Windows có `shortcut.ps1` sẽ tự tạo lối tắt **Quiz Studio** trên Desktop. Dùng cùng hồ sơ trình duyệt tại http://127.0.0.1:4173. Đóng tab sau khi lưu và nhấn Enter tại máy chủ để dừng.
- [Android](docs/ANDROID.md) — Cài APK release đã ký. **Bản debug khác khóa không thể cập nhật trực tiếp.** Giữ bản cũ cho tới khi đã kiểm chứng phục hồi.
- [iOS](docs/IOS.md) — Tạm hoãn (deferred). Giữ dự án Xcode cho giai đoạn sau.

Đối chiếu SHA-256 với bản do người gửi xác nhận qua kênh tin cậy. Chỉ chia sẻ tệp cần dùng trong `release/1.1.0-rc.3/` và checksum, không gửi cả thư mục làm việc. Người nhận tự cấu hình [Google Drive](docs/GOOGLE_DRIVE_SETUP.md) hoặc dùng hồ sơ khách. Mỗi người dùng tài khoản của mình.

## Từ mã nguồn

Clone hoặc giải nén ZIP nguồn vào thư mục mới. Dùng Node.js 22.14+ (đã thử 22.14.0), pnpm 11.9.0 theo package.json. Cần mạng để tải công cụ lần đầu. Không cần .env để học offline.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mở URL Vite in ra. Hồ sơ dev tách khỏi portable. Khi cần Google trên dev, sao chép [.env.example](.env.example) thành .env.local và điền Web ID công khai. Picker cần đủ cặp key giới hạn và số project. Zod kiểm tra khi khởi tạo ứng dụng. Không đưa secret vào VITE hoặc gói cài.

| Lệnh tại thư mục gốc                                        | Kết quả                                                                                  |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm validate`                                             | Prettier, ESLint, Vitest, typecheck và build web vào dist                                |
| `pnpm exec playwright install chromium` rồi `pnpm test:e2e` | E2E sau khi build web. Các bài cần mock có [cấu hình riêng](docs/GOOGLE_DRIVE_SETUP.md)  |
| `pnpm package:windows` rồi `pnpm test:windows`              | ZIP portable và thử launcher trên Windows có Chrome                                      |
| `pnpm sync:android`                                         | Biên dịch tài nguyên và cập nhật dự án Android                                           |
| `pnpm build:android` hoặc `pnpm release:android`            | Debug hoặc release có cấu hình ký, JDK 21, SDK 36. Xem hướng dẫn Android cho DPAPI       |
| `pnpm sync:ios` hoặc `pnpm build:ios`                       | Tạm hoãn. Chỉ dùng khi tiếp tục iOS trên Mac                                             |
| `pnpm package:source`                                       | Windows, ZIP mã nguồn theo danh sách cho phép, có lockfile, không gồm mẫu thiết kế riêng |

## Học và xử lý sự cố

Thử nhập [đề một câu](fixtures/single-choice.md). Giữ ID ổn định khi sửa. Xem [đặc tả Markdown](docs/MARKDOWN_SPEC.md), [hướng dẫn sử dụng](docs/USER_GUIDE.md) và [kiến trúc](docs/ARCHITECTURE.md).

Nếu thấy thư viện trống, kiểm tra đúng hồ sơ, origin và tài khoản trước khi nhập lại. Nếu Drive hết quyền, tiếp tục học trên máy rồi cấp lại quyền cho cùng tài khoản. Chờ hết thay đổi chờ trước khi đổi máy. Dữ liệu chưa gửi có thể mất khi gỡ ứng dụng, mất máy hoặc xóa dữ liệu trình duyệt. Bản sao lưu không mã hóa.

[Phục hồi](docs/RECOVERY_GUIDE.md) · [Thay đổi](CHANGELOG.md) · [Checklist và giới hạn](docs/RELEASE_CHECKLIST.md) · [Kết quả kiểm thử](docs/IMPLEMENTATION_STATUS.md)
