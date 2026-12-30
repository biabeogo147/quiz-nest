# Khôi phục dữ liệu

**Giữ máy còn dữ liệu nguyên vẹn.** Tạm dừng nếu có thể, không gỡ APK, PWA hoặc xóa dữ liệu trang hoặc sửa tệp do ứng dụng quản lý trên Drive. Ghi lại giờ, phiên bản trình duyệt và thông báo lỗi. Khi còn truy cập được, xuất riêng bản sao của từng hồ sơ trên từng máy trước khi xử lý.

## Khi Drive không còn đề và ảnh

Từ 1.0.2, nếu chủ động xóa toàn bộ, cập nhật mọi máy trước, sao lưu từng hồ sơ và tạm dừng bài. Xóa toàn bộ tệp đề và ảnh của Quiz Studio trên Drive. Không cần xóa riêng dữ liệu ẩn. Khi từng máy kết nối lại đúng tài khoản, lịch sử cũ được loại khỏi đồng bộ và thư viện bắt đầu trống. Đề mới từ máy khác sau đó vẫn được nhận. Thao tác không xóa vĩnh viễn lịch sử ẩn, bản dự phòng, hồ sơ khách hay tài khoản khác.

Trên từng máy mở **Cài đặt → Đồng bộ → Đã đặt lại theo Drive**. Nếu có thay đổi chưa gửi, chọn **Xuất phần chưa đồng bộ**. Tệp gồm các sự kiện chưa gửi, đề, ảnh và các sự kiện tiền đề cần để dựng lại chúng. Nếu không có thay đổi chờ, có thể xuất bản trước khi đặt lại. Giữ tệp riêng tư. Chỉ nhập khi muốn đưa nội dung đó trở lại Drive. Xóa dữ liệu trang hoặc gỡ APK làm mất cả bản giữ riêng trên máy.

Nếu xóa nhầm tệp cuối cùng, tránh mở các thiết bị còn nguyên cho đến khi khôi phục tệp gốc. Sau khi dấu đặt lại được ghi, khôi phục riêng tệp Markdown trong Thùng rác không bật lại lịch sử. Khi mất một phần, kiểm tra quyền và khôi phục các tệp thiếu. Nếu không đủ dung lượng, giải phóng dung lượng khác rồi thử lại. Không xóa dữ liệu ứng dụng.

## Phục hồi từ tệp

1. Trong Cài đặt chọn **Xuất bản sao lưu**. Giữ tệp .quizbackup ở nơi riêng tư. Tệp chứa nội dung và lịch sử học, không mã hóa. Không gửi tệp kèm báo lỗi công khai.
2. Để kiểm tra, dùng hồ sơ trình duyệt riêng. Bản khách nhập vào khách. Bản tài khoản cần đúng tài khoản Google. Chọn **Nhập bản sao lưu**, chỉ xác nhận với tệp tin cậy. Dữ liệu được hợp nhất. Thay đổi mới của tài khoản có thể được gửi lên Drive khi kết nối.
3. So sánh số đề, ảnh, kết quả và một phiên đang làm với máy nguồn. Nhập lại cùng sự kiện không tạo thêm lượt làm. Giữ bản nguồn đến khi kiểm tra xong. Nếu tệp hỏng, sai hồ sơ hoặc phiên bản chưa hỗ trợ, giữ nguyên tệp và thử bản sao khác. Không sửa header hay mã kiểm tra.

## Đổi thiết bị, ứng dụng hoặc tài khoản

- **Nâng cấp** — Tạm dừng và sao lưu mọi hồ sơ trên từng máy, kể cả khi chưa gửi hết thay đổi. Giữ bản cài cũ, cùng ID, origin và khóa ký. Sau khi cài đè, chờ mở kho xong và so sánh phiên, đáp án, ảnh, kết quả và số thay đổi chờ. Migration lỗi thì ngừng ghi, giữ nguyên kho và thử bản sửa tương thích trên bản sao. Không tự hạ phiên bản.
- **Mất máy** — Bảo vệ tài khoản Google và đăng xuất thiết bị mất từ phần bảo mật tài khoản. Trên máy mới cài đúng ứng dụng, kết nối cùng project và tài khoản, đợi đồng bộ, rồi bổ sung từ bản sao nếu thiếu. Khách cần bản sao riêng. Phần chỉ có trên máy đã mất không thể phục hồi.
- **Đổi tài khoản** — Đồng bộ xong nếu có thể, xuất riêng từng hồ sơ rồi ngắt kết nối. Tài khoản mới có kho riêng. Muốn mang đề sang, xuất Markdown và giữ ảnh gốc để nhập lại. Không hỗ trợ chuyển lịch sử giữa hai chủ sở hữu. Giữ hồ sơ cũ và bản sao để đọc lịch sử.
- **Thay OAuth client** — Ưu tiên thêm client vào cùng project, giữ client cũ tới khi đối chiếu xong. Nếu buộc đổi project, dừng học trên các máy, gom thay đổi về máy nguồn và xuất sau khi kiểm tra. Dùng bản cấu hình mới trong hồ sơ trình duyệt trống với cùng tài khoản. Không giả định project mới đọc được tệp cũ. Nhập backup đúng chủ, đồng bộ và xác nhận khôi phục đầy đủ trên hồ sơ trống thứ hai. Không dựa vào nhập lại trên kho có sẵn vì sự kiện trùng bị bỏ qua. Nếu sai chủ, thiếu tệp hoặc thiếu lịch sử, dừng và quay lại cấu hình cùng kho nguồn. Không chỉnh sửa ID hoặc xóa project cũ. Đây là quy trình dự phòng chưa thử với hai project thật.

## Chọn cách xử lý

| Hiện tượng | Thao tác an toàn |
|---|---|
| Mất máy, còn Drive | Mở cùng ứng dụng và tài khoản trên máy mới, đồng bộ và kiểm tra như bước 3. Phần chỉ lưu trên máy cũ cần bản sao riêng. |
| Thấy thư viện trống | Kiểm tra đúng trình duyệt, hồ sơ, origin, chế độ khách và tài khoản. Safari và ứng dụng đã cài có thể có kho riêng. |
| Mất mạng hoặc hết quyền | Giữ nguyên tab và dữ liệu. Khi có mạng, kết nối lại đúng tài khoản rồi thử đồng bộ. Đợi hết thay đổi chờ. Không tạo tài khoản khác để sửa lỗi. |
| Hai bản khác nhau | Sao lưu cả hai máy. Trong Cài đặt so sánh từng nhánh. Với phiên chưa hoàn tất, ưu tiên **Giữ bản này và tách các bản đang làm** khi có lựa chọn. **Giữ bản này** sẽ dừng các nhánh khác. Đồng bộ lại cả hai máy và kiểm tra kết quả. |
| Thiếu tệp Drive hoặc dữ liệu hỏng | Dừng sửa trên các máy. Nếu tệp hiển thị bị đưa vào thùng rác, khôi phục chính tệp gốc. Không tạo lại theo tên, không sửa appData. Thử lại, giữ bản cục bộ và chuyển lỗi cho người bảo trì nếu vẫn bị từ chối. |
| Gần hết dung lượng | Sao lưu trước. Giải phóng dung lượng khác trên máy, xin lưu trữ lâu dài nếu có, thử lưu lại và kiểm tra phiên. Không coi thao tác báo lỗi là đã lưu. |
| Lỗi nâng cấp hoặc phiên bản mới hơn | Đóng tab cũ, dùng bản ứng dụng tương thích với dữ liệu, mở lại đúng origin. Không hạ schema hoặc khởi tạo lại IndexedDB. Nếu không mở được, giữ nguyên hồ sơ và nhờ hỗ trợ. |

Nếu chưa từng đồng bộ hoặc sao lưu và kho trên máy đã mất, ứng dụng không thể dựng lại lịch sử từ Markdown. Không cung cấp token, ảnh chứa thông tin tài khoản hay nội dung học riêng tư khi yêu cầu trợ giúp.
