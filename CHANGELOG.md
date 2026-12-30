# Quiz Studio

## 1.1.0-rc.3 · Windows và Android

- Hiển thị phiên bản đang chạy cuối trang Cài đặt, kể cả khi ngoại tuyến. Android build 11. Giữ nguyên dữ liệu và giao thức đồng bộ. Sao lưu trước khi nâng cấp vì chưa xác định nguyên nhân lỗi lưu trữ từng gặp trên emulator.

## 1.1.0-rc.2 · Windows

- Launcher nhận diện máy chủ đang chạy ẩn, cho phép hủy hoặc chuyển gói và cập nhật lối tắt. Android dùng trình cài đặt APK của hệ thống, tạm giữ bản thử vì lỗi kho dữ liệu trên emulator.


## 1.1.0-rc.1 · Bản thử nghiệm chia sẻ giới hạn

- Tích hợp Stitch v3 cho Trang chủ, Thư viện, nhập và quản lý đề, cấu hình, phiên dở, xác nhận nộp và Ôn tập. Một số vùng tiếp tục dùng giao diện cũ.
- Thêm tìm nhanh, chọn khoảng câu và ôn theo đề có lọc. Giữ đồng bộ khi chuyển giữa các khung giao diện.
- Windows x64 và Android build 9. Giữ nguyên mã ứng dụng, schema và giao thức. Sao lưu trước khi cập nhật.


## 1.0.2 · Đặt lại theo Drive

- Khi toàn bộ đề và ảnh đã biến mất, các thiết bị đã đồng bộ áp dụng trạng thái trống khi kết nối lại. Không tự gửi lại phần làm ngoại tuyến cũ.
- Cài đặt → Đồng bộ cho phép xuất phần chưa gửi kèm dữ liệu phụ thuộc trên chính máy đó. Hãy cập nhật đồng bộ Windows và Android build 8 trước khi dùng. Bản cũ không hiểu dấu đặt lại.

## 1.0.1 · Đồng bộ Google Drive

- Phân biệt lịch sử, đề và ảnh không đọc được. Tra lại một lần nếu chưa thấy tệp. Kiểm tra tệp đã đồng bộ trước khi gửi thay đổi tiếp theo.
- Giữ dữ liệu và hàng chờ khi Drive thiếu tệp. Không tự sửa bằng cách xóa lịch sử. Xem [hướng dẫn phục hồi](docs/RECOVERY_GUIDE.md).
- Windows giữ địa chỉ và shortcut. Android build 7 giữ chữ ký. Không đổi schema, định danh, quyền hoặc giao thức.

## 1.0.0 · Gói Windows bổ sung

- Mở Start-QuizStudio.bat để tự tạo lối tắt Desktop có biểu tượng chim. Khi chuyển thư mục, chạy lại tệp này để cập nhật đường dẫn. Giữ nguyên bản Android và dữ liệu học tập.

## 1.0.0 · Bản cá nhân Windows và Android

- Windows x64 chạy ngoại tuyến qua localhost. Android APK release build 6 cập nhật cùng khóa từ các bản release cũ. iOS tạm hoãn.
- Học và lưu bài ngay trên máy. Google Drive tùy chọn chuyển đề Markdown, ảnh, phiên đang làm, kết quả và tiến độ giữa các thiết bị.
- Chốt phiên bản từ 0.3.1 sau khi kiểm tra tiếp tục học, nộp ngoại tuyến, mở lại và đồng bộ về Windows. Không thay mã ứng dụng, schema hoặc giao thức. Không cần tạo OAuth client mới nếu giữ nguyên tài khoản, project, origin và chứng thư ký.
- [Cài đặt và cập nhật](README.md) · [Giới hạn kiểm thử](docs/RELEASE_CHECKLIST.md) · [Sao lưu và phục hồi](docs/RECOVERY_GUIDE.md)

## 0.3.1 · Ổn định Windows và Android

- Giữ phần xem trước còn lại khi nhập nhiều đề. Ngăn nhập nhầm kết quả đọc cũ sau khi đổi tệp.
- Giảm xử lý khi xem trước đề không có ảnh. Cải thiện bàn phím, nhãn đồng hồ và hướng dẫn nhập ảnh.
- Android build 5 giữ khóa ký release. Giữ nguyên cấu trúc dữ liệu và giao thức Drive. iOS tạm hoãn. [Báo cáo](docs/FINAL_AUDIT_REPORT.md).

## 0.3.0 · Phân phối cá nhân

- Gói Windows x64 kèm runtime, APK release có xác minh chữ ký và ZIP mã nguồn tách riêng theo phiên bản, có SHA-256.
- Thêm quy trình ký trên Windows và lệnh build từng nền tảng. iOS cần Mac để build và ký.
- Giữ nguyên schema, protocol, package và origin. Chữ ký release khác bản debug 0.2.0. Đọc [chuyển khóa](docs/ANDROID.md#nâng-cấp-và-chuyển-khóa) trước khi cài.

## 0.2.0 · Thử nghiệm native

Android debug và tích hợp iOS từ cùng mã nguồn. [Kiểm thử đồng bộ](docs/CROSS_DEVICE_VALIDATION.md).
