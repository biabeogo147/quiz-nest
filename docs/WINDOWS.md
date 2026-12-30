# Quiz Studio cho Windows x64

## Tạo gói trên Windows

Từ mã nguồn đã cài bằng pnpm install --frozen-lockfile, chạy pnpm package:windows. Lần đầu cần Internet để tải runtime có kiểm SHA-256. ZIP và checksum nằm trong release/<phiên bản>/. Dùng Get-FileHash với thuật toán SHA256 để đối chiếu trước khi giải nén. Chạy pnpm test:windows khi cổng trống. Nếu đang học, đặt $env:TEST_ISOLATED='1' trong PowerShell mới để thử riêng bản giải nén tạm trên 4186 với cấu hình giả lập.

## Bắt đầu

1. Giải nén toàn bộ QuizStudio-Windows-x64.zip vào thư mục riêng. Không chạy trực tiếp trong ZIP. Gói đã có Node.js 24.24.0 x64 và giao diện biên dịch sẵn. Không cần cài Node, pnpm hay máy chủ khác.
2. Mở Start-QuizStudio.bat một lần. Khi máy chủ mở thành công, ứng dụng tự tạo lối tắt Quiz Studio có biểu tượng chim trên Desktop. Từ lần sau, nhấp đúp lối tắt. Cửa sổ máy chủ sẽ thu nhỏ. Giữ cửa sổ này khi học. Nếu trình duyệt không tự mở, truy cập http://127.0.0.1:4173/ bằng Chrome hoặc Edge trong hồ sơ thường. Không cần Internet để mở ứng dụng và học trên máy.
3. Dùng đúng trình duyệt, hồ sơ và địa chỉ trên mỗi lần. Dữ liệu nằm trong IndexedDB của trình duyệt, không nằm trong ZIP. Không dùng chế độ ẩn danh để lưu bài lâu dài.
4. Chọn Thư viện, nhập tệp Markdown và ảnh hoặc dán nội dung. Xem trước rồi thêm đề. Khi nghỉ, chọn Tạm dừng và chờ Học tiếp.
5. Để dừng máy chủ, tạm dừng bài, chờ lưu, đóng các tab Quiz Studio rồi nhấn Enter trong cửa sổ máy chủ. Thao tác này không xóa dữ liệu. Thay đổi chưa gửi vẫn cần đồng bộ khi có mạng.

Nếu chuyển thư mục hoặc cập nhật, dừng bản cũ và mở Start-QuizStudio.bat trong thư mục mới một lần để cập nhật lối tắt. Giữ nguyên thư mục sau khi tạo. Nếu lỡ xóa lối tắt, mở lại tệp .bat để tạo lại. Nếu đã có lối tắt khác cùng tên, hãy đổi tên lối tắt đó trước. Khi Windows chặn PowerShell hoặc không cho ghi Desktop, tiếp tục dùng tệp .bat. Không cần đổi chính sách bảo mật hay chạy với quyền quản trị.

Chạy lại launcher cùng thư mục và cấu hình sẽ dùng lại máy chủ. Nếu báo cổng 4173 bận, dừng bản Quiz Studio cũ hoặc Vite preview bạn đã mở. Không tự đóng tiến trình lạ. Launcher không tự đổi cổng. Chỉ mở địa chỉ khi launcher xác nhận khởi động thành công. Nếu máy chủ bị dừng, mở lại cùng launcher.

## Google Drive tùy chọn

Cấu hình nằm ngoài gói, trong %LOCALAPPDATA%\QuizStudio\google.json của từng tài khoản Windows. Không cần tạo lại nếu đã cấu hình. Nếu chưa có, tạo thư mục và sao chép google.example.json thành google.json tại đó. Chỉ điền VITE_GOOGLE_CLIENT_ID công khai của OAuth Web client. Để trống hai trường Picker nếu không dùng. Không dán JSON client_secret, token hoặc mật khẩu. Khởi động lại launcher sau khi sửa.

Trong Google Cloud, bật Drive API, cấu hình Audience và quyền drive.file, drive.appdata. Đăng ký Authorized JavaScript origin chính xác http://127.0.0.1:4173 (không thêm dấu /). Người dùng External Testing phải có tên trong Test users. Client Personal chỉ dùng cho chủ sở hữu. Muốn dùng Picker, bật Google Picker API, đặt API key giới hạn theo trang và API cùng số dự án.

Mở Cài đặt, chọn Kết nối Google Drive rồi Chọn tài khoản Google. Xác nhận đúng tài khoản trước khi cho phép. Kết nối bắt đầu đồng bộ kho tài khoản. Dữ liệu khách chỉ chuyển khi bạn xác nhận nhập. Khi quyền hết hạn, mở lại Cài đặt và cấp quyền cho cùng tài khoản. Khi mở phiên trình duyệt mới có thể cần kết nối lại để thấy kho tài khoản. Không nhầm thư viện khách trống với mất dữ liệu. Chưa kết nối thì tiếp tục học ở chế độ khách.

## Chuyển dữ liệu và cập nhật

- Trước khi đổi bản, xuất .quizbackup trong Cài đặt của từng hồ sơ còn dữ liệu. Kiểm tra tệp tải về, lưu nơi riêng tư vì tệp không mã hóa. Đợi đồng bộ hoàn tất khi có thể. Nếu lỗi, giữ nguyên bản nguồn và mọi thay đổi chưa gửi.
- Nếu trước đây dùng localhost, cổng 5173, trình duyệt khác hoặc PWA ở origin khác, hãy mở lại chính nơi đó để xuất. Nếu cùng cổng, dừng máy chủ cũ sau khi xuất rồi mở bản mới. Nhập bản sao ở cùng loại hồ sơ và cùng tài khoản. So sánh đề, ảnh, phiên, đáp án và lịch sử. Không chuyển bằng cách sao chép trực tiếp thư mục IndexedDB.
- Giải nén bản mới sang thư mục khác rồi mở Start-QuizStudio.bat trong đó. Nếu đã có máy chủ Quiz Studio chạy ngầm, tạm dừng bài, chờ lưu và đóng các tab Quiz Studio. Chọn “Cập nhật và khởi động lại” để chuyển sang gói vừa mở, hoặc “Hủy” để giữ nguyên máy chủ và shortcut cũ. Chỉ mở gói mới hơn từ nguồn tin cậy. Bản chạy lại cùng thư mục và cùng nội dung sẽ dùng lại máy chủ. Nếu cổng thuộc ứng dụng khác hoặc không xác minh được chủ sở hữu, launcher sẽ không dừng nó. Không chép đè dữ liệu hoặc ghi đè google.json. Mở cùng trình duyệt, cùng hồ sơ, cùng địa chỉ. Nếu còn giao diện cũ, kiểm tra Cài đặt và chọn Lưu và cập nhật sau khi đóng các tab còn lại. Nếu cần, đóng toàn bộ tab và mở lại. Không xóa dữ liệu trang.
- Giữ bản cũ và bản sao đến khi đối chiếu xong. Nếu lỗi, dừng ghi và khôi phục bằng bản tương thích với schema. Không tự hạ schema. Khi chia sẻ, chỉ gửi ZIP gốc và checksum. Không gửi thư mục cấu hình, hồ sơ trình duyệt hay tệp sao lưu.
