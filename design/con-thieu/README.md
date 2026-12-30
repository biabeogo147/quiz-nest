# Ảnh hiện trạng cần bổ sung thiết kế Stitch v2

Mỗi thư mục có cùng mã luồng với [báo cáo](../handoff/STITCH_V2_GAPS.md). Ảnh ứng dụng hiện tại dùng để tham khảo chức năng.

- Trực tiếp trong các thư mục luồng có tổng cộng 106 ảnh của 26 cảnh thiếu thiết kế.
- Các thư mục con thieu-mot-phan/ chứa 93 ảnh của 22 cảnh cần bổ sung một phần.
- 01-nhap/thieu-co-tablet/ chứa 6 ảnh của 3 cảnh kiểm tra lô nhập, chỉ lấy tablet dọc và ngang.

Desktop, mobile và tablet chụp trong Edge. Hậu tố android là APK trên emulator. Kết nối Drive được mô phỏng.

| Luồng | Cảnh | Mức thiếu | Ảnh | Phần cần đối chiếu |
|---|---|---|---|---|
| [01-nhap](01-nhap/) | Hướng dẫn nhập | Thiếu | 4 | Thiếu hướng dẫn mở từng mục, cú pháp và ví dụ cho người mới. Trang chủ desktop chỉ có lời dẫn. |
| [01-nhap](01-nhap/thieu-co-tablet/) | Chọn khoảng câu | Thiếu cỡ | 2 | Kiểm tra lô có các khoảng 1–12 và 13–13. Thiếu hai bản tablet của chính màn kiểm tra lô. |
| [01-nhap](01-nhap/thieu-co-tablet/) | Nhiều tệp, thiếu ảnh | Thiếu cỡ | 2 | Có danh sách tệp, lỗi dòng và cột, thiếu ảnh, đang đọc và lỗi lưu. Thiếu hai bản tablet. |
| [01-nhap](01-nhap/thieu-co-tablet/) | Trùng mã đề | Thiếu cỡ | 2 | Đã có cập nhật hoặc lưu riêng khi nội dung thay đổi. Thiếu hai bản tablet. Trùng hệt và đề đã xóa xem phần ngoài ảnh. |
| [02-quan-ly](02-quan-ly/thieu-mot-phan/) | Lịch sử đề đã xóa | Một phần | 4 | Tiến độ có tổng hợp đề đã xóa. Thiếu danh sách từng lần nộp có thể mở lại. |
| [02-quan-ly](02-quan-ly/) | Sửa thông tin | Thiếu | 4 | Có nút sửa và menu quản lý trên mobile. Thiếu biểu mẫu tên, thư mục, môn, thẻ, lưu thay đổi và tải từng ảnh. |
| [02-quan-ly](02-quan-ly/thieu-mot-phan/) | Xác nhận xóa | Một phần | 1 | Thiếu bước xác nhận hậu quả với bài dở và kết quả. Ảnh là hộp thoại hệ thống, chỉ cần chốt nội dung và hành vi nếu tiếp tục dùng hộp thoại này. |
| [03-pham-vi](03-pham-vi/) | Chọn từng câu | Thiếu | 4 | Thiếu nhập số câu và danh sách chọn hoặc bỏ từng câu theo khoảng. Chọn khoảng liền nhau không thay thế chọn rời. |
| [03-pham-vi](03-pham-vi/thieu-mot-phan/) | Giới hạn giờ | Một phần | 5 | Đã có đảo câu, đảo đáp án và thời gian. Cần thể hiện giới hạn khi luyện tập, số câu đã chọn và các nhóm rỗng bị khóa. Mobile thiếu lựa chọn khoảng như desktop. |
| [04-hoc-tiep](04-hoc-tiep/) | Mở danh sách phiên | Thiếu | 4 | Thiếu màn Bài đang làm riêng, cho chọn phiên giữa nhiều đề. |
| [04-hoc-tiep](04-hoc-tiep/thieu-mot-phan/) | Danh sách | Một phần | 4 | Trang chủ có lối vào và Chi tiết có hai lượt của một đề. Thiếu danh sách nhiều lượt trên Trang chủ hoặc đích tương ứng cho liên kết xem tất cả. |
| [04-hoc-tiep](04-hoc-tiep/thieu-mot-phan/) | Tạm dừng | Một phần | 5 | Có hộp tạm dừng trong HTML cả bốn cỡ. Chưa thể hiện đường về Trang chủ ngay khi tạm dừng. |
| [04-hoc-tiep](04-hoc-tiep/) | Chưa có dữ liệu | Thiếu | 4 | Thiếu trạng thái không còn bài dở và đường sang Thư viện. |
| [05-nop](05-nop/thieu-mot-phan/) | Xác nhận nộp bài | Một phần | 5 | Đã có hộp xác nhận, số chưa trả lời và hai lựa chọn. Thiếu cảnh báo không thể sửa sau nộp. Lời giải thích về thời điểm chấm cần đúng với chế độ luyện. |
| [06-on](06-on/thieu-mot-phan/) | Tự đánh giá | Một phần | 4 | Có tự đánh giá và đáp án đúng. Thiếu bước chọn đáp án, kiểm tra, đối chiếu lựa chọn và giải thích trước khi đánh giá, kể cả câu có dữ kiện. |
| [06-on](06-on/) | Lịch ôn kế tiếp | Thiếu | 4 | Thiếu tổng kết phiên ôn, số đã nhớ, chưa nhớ và lịch từng câu. Hẹn lần sau cho một câu chưa đủ. |
| [06-on](06-on/) | Chưa có dữ liệu | Thiếu | 4 | Thiếu màn chưa có câu để ôn và lối vào thư viện. |
| [07-tien-do](07-tien-do/thieu-mot-phan/) | Hoạt động theo ngày | Một phần | 5 | Có xu hướng, số lượt, thời gian và câu hay sai. Thiếu lịch ôn sắp tới, so sánh theo môn, tiến độ theo đề, lịch sử bài còn hoạt động và tổng lượt đúng, sai. |
| [07-tien-do](07-tien-do/) | Không có kết quả phù hợp | Thiếu | 4 | Thiếu khoảng lọc không có hoạt động. Ngày nghỉ riêng lẻ trên biểu đồ chưa thể hiện trường hợp này. |
| [07-tien-do](07-tien-do/thieu-mot-phan/) | Lọc dữ liệu | Một phần | 4 | Có lọc môn và đề, mốc 7/14/30 ngày. Thiếu chọn tùy ý ngày đầu và ngày cuối. |
| [07-tien-do](07-tien-do/) | Chưa có dữ liệu | Thiếu | 4 | Thiếu Tiến độ khi thư viện chưa có đề. |
| [08-tai-khoan](08-tai-khoan/thieu-mot-phan/) | Đã kết nối | Một phần | 4 | Có người dùng đã kết nối, ngắt, thu hồi và nhập khách. Thiếu kiểm tra kết nối, đổi tài khoản và phản hồi tương ứng. |
| [08-tai-khoan](08-tai-khoan/) | Hồ sơ khách | Thiếu | 5 | Thiếu hồ sơ khách chưa liên kết, kết nối Drive và bước chọn tài khoản từ ứng dụng. |
| [08-tai-khoan](08-tai-khoan/thieu-mot-phan/) | Nhập dữ liệu khách | Một phần | 4 | Có nút nhập. Thiếu kết quả đã nhập, thông tin hồ sơ đích và tình trạng gửi lên Drive. |
| [09-dong-bo](09-dong-bo/) | Cần cấp lại quyền | Thiếu | 4 | Thiếu trạng thái hết quyền, yêu cầu cấp lại và hành động kết nối lại. |
| [09-dong-bo](09-dong-bo/thieu-mot-phan/) | Đã đồng bộ | Một phần | 4 | Có nhãn Đã đồng bộ, thiếu trạng thái nhất quán tại Cài đặt khi không còn thay đổi chờ. Desktop đồng thời báo đã đồng bộ và còn ba thay đổi. |
| [09-dong-bo](09-dong-bo/thieu-mot-phan/) | Ngoại tuyến, còn chờ | Một phần | 4 | Có số chờ. Thiếu mất mạng, lưu cục bộ, lần đồng bộ gần nhất và hành động tạm không khả dụng khi ngoại tuyến. |
| [09-dong-bo](09-dong-bo/) | Thiếu tệp đề | Thiếu | 4 | Thiếu lỗi không đọc được đề hoặc thiếu quyền, hướng xử lý và thử lại. Không gộp với đặt lại toàn bộ Drive. |
| [10-xung-dot](10-xung-dot/) | Hai bản đề | Thiếu | 4 | Thiếu so sánh các bản đề, tải từng bản và chọn bản dùng chung. |
| [10-xung-dot](10-xung-dot/) | Hai phiên khác nhau | Thiếu | 4 | Thiếu so sánh hai lượt làm, giữ một hoặc giữ cả hai, bảo toàn bài đã nộp. |
| [10-xung-dot](10-xung-dot/thieu-mot-phan/) | Sau khi giữ cả hai | Một phần | 4 | Dùng lại danh sách bài dở của 04. Thiếu cách nhận ra hai phiên vừa tách của cùng đề. Không cần thêm trang độc lập. |
| [11-du-phong](11-du-phong/) | Có bản cập nhật | Thiếu | 3 | Thiếu thông báo web có bản mới, lưu và cập nhật an toàn. Nút kiểm tra cập nhật chưa thể hiện bước này. Không áp dụng cho APK. |
| [11-du-phong](11-du-phong/) | Bản sao bị lỗi | Thiếu | 4 | Thiếu báo nhập bản sao thất bại và xác nhận dữ liệu cũ còn nguyên. |
| [11-du-phong](11-du-phong/thieu-mot-phan/) | Lưu trên thiết bị | Một phần | 5 | Đã có dung lượng, xuất và nhập. Thiếu trạng thái sẵn sàng ngoại tuyến, lưu bền, hướng dẫn cài web và định dạng sao lưu thực tế. |
| [12-dat-lai](12-dat-lai/) | Phần giữ riêng | Thiếu | 4 | Thiếu mốc đặt lại theo Drive, số chưa gửi, xuất phần giữ riêng và cảnh báo hậu quả khi nhập lại. |
| [12-dat-lai](12-dat-lai/) | Thư viện sau đặt lại | Thiếu | 4 | Thiếu thư viện trống sau đặt lại. Dùng chung trạng thái chưa có đề, vẫn cần đường tới phần giữ riêng. |
| [13-trang-chu](13-trang-chu/) | Lần đầu mở | Thiếu | 5 | Thiếu lần mở đầu chưa có đề, lối nhập và hướng dẫn. Câu chào trên bảng có dữ liệu không bao phủ trường hợp này. |
| [13-trang-chu](13-trang-chu/thieu-mot-phan/) | Có bài dở | Một phần | 5 | Đã có học tiếp và đề gần đây. Thiếu kết quả từng lần nộp gần đây, danh sách bài dở và tổng quan toàn thư viện ngoài số liệu tuần. |
| [15-phuc-hoi](15-phuc-hoi/) | Đang tải | Thiếu | 4 | Thiếu trạng thái đang mở màn hình chung. |
| [15-phuc-hoi](15-phuc-hoi/) | Địa chỉ không tồn tại | Thiếu | 4 | Thiếu trang sai địa chỉ với lối về Trang chủ. |
| [15-phuc-hoi](15-phuc-hoi/) | Lỗi tải trang | Thiếu | 4 | Thiếu lỗi mở trang có thao tác tải lại. |
| [15-phuc-hoi](15-phuc-hoi/) | Không tìm thấy đề | Thiếu | 4 | Thiếu trạng thái đường dẫn hợp lệ nhưng không tìm thấy bộ đề trong hồ sơ hiện tại. |
| [16-thu-vien](16-thu-vien/) | Không có kết quả phù hợp | Thiếu | 4 | Thiếu trạng thái không có đề khớp tìm kiếm và thư mục khi thư viện vẫn có dữ liệu. |
| [17-chi-tiet](17-chi-tiet/thieu-mot-phan/) | Tổng quan | Một phần | 5 | Có tổng câu, hoàn thành, chính xác và lịch sử. Thiếu tổng lượt đúng và sai. Số câu sai trong bộ lọc khác tổng lượt trả lời sai. Hai bản tablet chưa thể hiện rõ đường xóa đề. |
| [18-luyen](18-luyen/thieu-mot-phan/) | Chưa chọn | Một phần | 4 | Có ký hiệu chưa chọn trên bản đồ. Thiếu câu hiện hành chưa chọn, Kiểm tra bị khóa và tình trạng tự lưu. |
| [18-luyen](18-luyen/thieu-mot-phan/) | Đã chọn và đánh dấu | Một phần | 4 | Có chọn một đáp án và đánh dấu. Thiếu Bỏ chọn cho câu đơn và phân biệt đang lưu với đã lưu trên máy. |
| [18-luyen](18-luyen/) | Phản hồi sai | Thiếu | 5 | Mẫu có lời giải khi đúng và ký hiệu sai trên bản đồ. Thiếu phản hồi sai ngay trong câu với đáp án đã chọn, đáp án đúng và giải thích. |
| [19-ket-qua](19-ket-qua/) | Đúng hết | Thiếu | 4 | Thiếu kết quả không có câu sai, không mời làm lại câu sai. |
| [19-ket-qua](19-ket-qua/thieu-mot-phan/) | Luyện lại | Một phần | 4 | Có nút làm lại và phản hồi đúng trong mẫu luyện. Chưa thể hiện lượt luyện giới hạn ở câu sai, có thể dùng lại màn luyện. |
| [21-thi](21-thi/thieu-mot-phan/) | Danh sách câu | Một phần | 4 | HTML làm bài thông thường có chuyển sang thi và ẩn đúng sai. Thiếu biến thể bản đồ khi thi trong nhóm đọc, bảo đảm không lộ kết quả. |
| [21-thi](21-thi/thieu-mot-phan/) | Thi với nhiều đáp án | Một phần | 5 | Có chọn nhiều trong Reading và thi trong Làm bài. Thiếu trạng thái kết hợp thi, đoạn đọc và nhiều đáp án, không kiểm tra hoặc lộ đáp án trước nộp. |
