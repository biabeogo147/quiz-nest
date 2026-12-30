# Stitch v2 · Những màn hình và trạng thái còn thiếu

[Ảnh ứng dụng](screenshots/) · [Bản Stitch v2](../tham-khao-v2/stitch_markdown_quiz_studio/) · [Hồ sơ luồng gốc](FLOW_INDEX.md)

Đã đối chiếu 265 ảnh của 21 luồng với 42 cặp PNG và HTML của 11 nhóm mẫu v2. Gộp các ảnh cùng mục tiêu thành **65 cảnh**. Trong đó **26 thiếu**, **22 một phần**, **3 thiếu cỡ tablet**, **12 đã có** và **2 thuộc hệ điều hành**. Đây là số cảnh, không phải số trang mới cần vẽ. Nhiều trạng thái dùng chung một màn hình.

Phân loại theo việc người học cần làm. Một nút mở không bao phủ bước tiếp theo. Tính cả nội dung ẩn có trong HTML như hộp thoại, khay câu hỏi và chế độ thi. Không tính khác biệt bố cục là thiếu. “Đã có” chỉ xác nhận mục tiêu của cảnh, chưa phải nghiệm thu thiết kế hay kiểm thử tương tác.

## Danh sách cần gửi cho Stitch

Ngoại trừ trường hợp ghi riêng, cần đối chiếu cả desktop, mobile, tablet dọc và tablet ngang. Mỗi dòng dưới đây gom các cảnh liên quan. Bảng chi tiết bên dưới có đường dẫn ảnh cho từng cảnh.

| Nhóm                | Phần cần thiết kế bổ sung                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Nhập đề             | **Kiểm tra lô nhập trên tablet dọc và ngang**. Đây là nhóm duy nhất thiếu hẳn hai tệp thiết kế theo cỡ màn hình. |
| Khởi đầu            | Trang chủ lần đầu, hướng dẫn từng bước, thư viện chưa có đề và tìm kiếm không khớp.                              |
| Bộ đề               | Sửa thông tin, tải từng ảnh, xác nhận xóa, chọn từng câu và số lượng, giới hạn giờ luyện tập.                    |
| Phiên học           | Danh sách bài dở nhiều đề, danh sách trống, trở về từ tạm dừng, nhận diện các lượt sau khi tách.                 |
| Làm bài             | Câu chưa chọn, bỏ chọn, trạng thái lưu, phản hồi khi sai, thi có bài đọc và câu nhiều đáp án.                    |
| Kết quả             | Không có câu sai, lượt luyện lại và các lối mở kết quả gần đây.                                                  |
| Ôn tập              | Trả lời trước khi tự đánh giá, tổng kết và lịch sau phiên, không có câu để ôn.                                   |
| Tiến độ             | Ngày tùy chọn, lịch ôn, so sánh môn, tiến độ theo đề, lịch sử từng bài, không có đề hoặc không có hoạt động.     |
| Tài khoản và Drive  | Khách, kết nối, đổi và kiểm tra tài khoản, nhập khách, offline, hoàn tất, hết quyền, thiếu tệp.                  |
| Xung đột và đặt lại | Chọn bản đề, xử lý hai phiên, xuất phần chưa gửi, thư viện sau đặt lại.                                          |
| Bảo vệ dữ liệu      | Sẵn sàng ngoại tuyến, lưu bền, khôi phục lỗi và cập nhật web an toàn.                                            |
| Phục hồi            | Đang tải, sai đường dẫn, không tìm thấy đề và lỗi trang có thể thử lại.                                          |

## Những điểm dễ đếm nhầm

- **Đã có trong HTML Làm bài** ở bốn cỡ màn hình gồm tạm dừng, xác nhận nộp và chuyển trạng thái thi. Chỉ bổ sung hành vi còn thiếu. Không yêu cầu thiết kế lại ba màn này.
- **Đã có trên mobile** gồm bảng thêm đề, lọc và sắp xếp, menu quản lý đề, bản đồ câu và chuyển Bài đọc/Câu hỏi. Menu quản lý chưa phải biểu mẫu sửa thông tin.
- **Cài đặt** có lựa chọn sáng tối, nhưng mẫu desktop hiện đồng thời “Đã đồng bộ” và còn thay đổi chờ. Không thể dùng cùng lúc hai thông báo đó. Mẫu ghi JSON và ghi đè đề trùng mã, trong khi ứng dụng nhập bản sao .quizbackup và có thể gộp cả thao tác xóa. Cần sửa mô tả trước khi triển khai.
- **Reading** có nhiều đáp án. Cần làm rõ phiên thi không lộ đúng sai, và cách kiểm tra từng câu trong luyện tập khi mẫu dùng kiểm tra nhóm. Không suy ra tính năng đổi chế độ giữa phiên từ nút minh họa trong mẫu.

## Đối chiếu theo cảnh

Chọn tên cảnh để mở một ảnh đại diện, chọn tên luồng để xem đủ kích thước. Các hồ sơ gốc vẫn dẫn tới mẫu đời trước. Chỉ dùng bảng nguồn v2 ở cuối báo cáo này để đối chiếu thiết kế mới.

### [01 · Nhập đề và kiểm tra nội dung](flows/01-nhap.md)

| Cảnh                                                              | V2       | Kết quả đối chiếu                                                                                                     |
| ----------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| [Trình chọn tệp](screenshots/01-nhap/chon-tep-android.png)        | Hệ thống | Trình chọn tệp Android. Chỉ cần điểm mở và đường quay lại.                                                            |
| [Dán Markdown](screenshots/01-nhap/dan-desktop.png)               | Đã có    | Nhập & Soạn đề có vùng nhập Markdown và xem trước.                                                                    |
| [Hướng dẫn nhập](screenshots/01-nhap/huong-dan-desktop.png)       | Thiếu    | Thiếu hướng dẫn mở từng mục, cú pháp và ví dụ cho người mới. Trang chủ desktop chỉ có lời dẫn.                        |
| [Chọn khoảng câu](screenshots/01-nhap/khoang-cau-desktop.png)     | Thiếu cỡ | Kiểm tra lô có các khoảng 1–12 và 13–13. Thiếu hai bản tablet của chính màn kiểm tra lô.                              |
| [Nhiều tệp, thiếu ảnh](screenshots/01-nhap/nhieu-tep-desktop.png) | Thiếu cỡ | Có danh sách tệp, lỗi dòng và cột, thiếu ảnh, đang đọc và lỗi lưu. Thiếu hai bản tablet.                              |
| [Trùng mã đề](screenshots/01-nhap/trung-ma-desktop.png)           | Thiếu cỡ | Đã có cập nhật hoặc lưu riêng khi nội dung thay đổi. Thiếu hai bản tablet. Trùng hệt và đề đã xóa xem phần ngoài ảnh. |

### [02 · Quản lý và xuất đề](flows/02-quan-ly.md)

| Cảnh                                                            | V2       | Kết quả đối chiếu                                                                                                                               |
| --------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [Bảng chia sẻ](screenshots/02-quan-ly/chia-se-android.png)      | Hệ thống | Bảng chia sẻ Android. Không cần dựng lại trong Stitch.                                                                                          |
| [Lịch sử đề đã xóa](screenshots/02-quan-ly/lich-su-desktop.png) | Một phần | Tiến độ có tổng hợp đề đã xóa. Thiếu danh sách từng lần nộp có thể mở lại.                                                                      |
| [Sửa thông tin](screenshots/02-quan-ly/thong-tin-desktop.png)   | Thiếu    | Có nút sửa và menu quản lý trên mobile. Thiếu biểu mẫu tên, thư mục, môn, thẻ, lưu thay đổi và tải từng ảnh.                                    |
| [Xác nhận xóa](screenshots/02-quan-ly/xoa-android.png)          | Một phần | Thiếu bước xác nhận hậu quả với bài dở và kết quả. Ảnh là hộp thoại hệ thống, chỉ cần chốt nội dung và hành vi nếu tiếp tục dùng hộp thoại này. |

### [03 · Chọn phạm vi và chế độ](flows/03-pham-vi.md)

| Cảnh                                                         | V2       | Kết quả đối chiếu                                                                                                                                               |
| ------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Chọn từng câu](screenshots/03-pham-vi/chon-cau-desktop.png) | Thiếu    | Thiếu nhập số câu và danh sách chọn hoặc bỏ từng câu theo khoảng. Chọn khoảng liền nhau không thay thế chọn rời.                                                |
| [Giới hạn giờ](screenshots/03-pham-vi/gioi-han-desktop.png)  | Một phần | Đã có đảo câu, đảo đáp án và thời gian. Cần thể hiện giới hạn khi luyện tập, số câu đã chọn và các nhóm rỗng bị khóa. Mobile thiếu lựa chọn khoảng như desktop. |

### [04 · Tạm dừng và học tiếp](flows/04-hoc-tiep.md)

| Cảnh                                                               | V2       | Kết quả đối chiếu                                                                                                                               |
| ------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [Mở danh sách phiên](screenshots/04-hoc-tiep/dang-lam-desktop.png) | Thiếu    | Thiếu màn Bài đang làm riêng, cho chọn phiên giữa nhiều đề.                                                                                     |
| [Danh sách](screenshots/04-hoc-tiep/danh-sach-desktop.png)         | Một phần | Trang chủ có lối vào và Chi tiết có hai lượt của một đề. Thiếu danh sách nhiều lượt trên Trang chủ hoặc đích tương ứng cho liên kết xem tất cả. |
| [Tạm dừng](screenshots/04-hoc-tiep/tam-dung-desktop.png)           | Một phần | Có hộp tạm dừng trong HTML cả bốn cỡ. Chưa thể hiện đường về Trang chủ ngay khi tạm dừng.                                                       |
| [Chưa có dữ liệu](screenshots/04-hoc-tiep/trong-desktop.png)       | Thiếu    | Thiếu trạng thái không còn bài dở và đường sang Thư viện.                                                                                       |

### [05 · Xác nhận nộp bài](flows/05-nop.md)

| Cảnh                                                          | V2       | Kết quả đối chiếu                                                                                                                                      |
| ------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Xem lại câu trống](screenshots/05-nop/doi-chieu-desktop.png) | Đã có    | Kết quả có câu trống, đáp án và dữ kiện gốc mở rộng.                                                                                                   |
| [Xác nhận nộp bài](screenshots/05-nop/xac-nhan-desktop.png)   | Một phần | Đã có hộp xác nhận, số chưa trả lời và hai lựa chọn. Thiếu cảnh báo không thể sửa sau nộp. Lời giải thích về thời điểm chấm cần đúng với chế độ luyện. |

### [06 · Ôn tập và tự đánh giá](flows/06-on.md)

| Cảnh                                                   | V2       | Kết quả đối chiếu                                                                                                                           |
| ------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [Chọn nhóm ôn](screenshots/06-on/bo-loc-desktop.png)   | Đã có    | Có sáu nhóm ôn, môn, đề và thẻ. Bản mobile thể hiện lựa chọn hiện tại nhưng chưa cho thấy bộ lọc mở.                                        |
| [Tự đánh giá](screenshots/06-on/ghi-nho-desktop.png)   | Một phần | Có tự đánh giá và đáp án đúng. Thiếu bước chọn đáp án, kiểm tra, đối chiếu lựa chọn và giải thích trước khi đánh giá, kể cả câu có dữ kiện. |
| [Lịch ôn kế tiếp](screenshots/06-on/lich-desktop.png)  | Thiếu    | Thiếu tổng kết phiên ôn, số đã nhớ, chưa nhớ và lịch từng câu. Hẹn lần sau cho một câu chưa đủ.                                             |
| [Chưa có dữ liệu](screenshots/06-on/trong-desktop.png) | Thiếu    | Thiếu màn chưa có câu để ôn và lối vào thư viện.                                                                                            |

### [07 · Đọc tiến độ và lịch sử](flows/07-tien-do.md)

| Cảnh                                                                      | V2       | Kết quả đối chiếu                                                                                                                                           |
| ------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Hoạt động theo ngày](screenshots/07-tien-do/bieu-do-desktop.png)         | Một phần | Có xu hướng, số lượt, thời gian và câu hay sai. Thiếu lịch ôn sắp tới, so sánh theo môn, tiến độ theo đề, lịch sử bài còn hoạt động và tổng lượt đúng, sai. |
| [Bảng từng ngày](screenshots/07-tien-do/chi-tiet-desktop.png)             | Đã có    | Có chi tiết từng ngày và phân biệt ngày nghỉ với 0% đúng.                                                                                                   |
| [Không có kết quả phù hợp](screenshots/07-tien-do/khong-khop-desktop.png) | Thiếu    | Thiếu khoảng lọc không có hoạt động. Ngày nghỉ riêng lẻ trên biểu đồ chưa thể hiện trường hợp này.                                                          |
| [Lọc dữ liệu](screenshots/07-tien-do/loc-desktop.png)                     | Một phần | Có lọc môn và đề, mốc 7/14/30 ngày. Thiếu chọn tùy ý ngày đầu và ngày cuối.                                                                                 |
| [Chưa có dữ liệu](screenshots/07-tien-do/trong-desktop.png)               | Thiếu    | Thiếu Tiến độ khi thư viện chưa có đề.                                                                                                                      |

### [08 · Kết nối và chuyển tài khoản](flows/08-tai-khoan.md)

| Cảnh                                                                  | V2       | Kết quả đối chiếu                                                                                                   |
| --------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| [Đã kết nối](screenshots/08-tai-khoan/ket-noi-desktop.png)            | Một phần | Có người dùng đã kết nối, ngắt, thu hồi và nhập khách. Thiếu kiểm tra kết nối, đổi tài khoản và phản hồi tương ứng. |
| [Hồ sơ khách](screenshots/08-tai-khoan/khach-desktop.png)             | Thiếu    | Thiếu hồ sơ khách chưa liên kết, kết nối Drive và bước chọn tài khoản từ ứng dụng.                                  |
| [Nhập dữ liệu khách](screenshots/08-tai-khoan/nhap-khach-desktop.png) | Một phần | Có nút nhập. Thiếu kết quả đã nhập, thông tin hồ sơ đích và tình trạng gửi lên Drive.                               |

### [09 · Kiểm tra đồng bộ và thử lại](flows/09-dong-bo.md)

| Cảnh                                                                   | V2       | Kết quả đối chiếu                                                                                                                           |
| ---------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [Cần cấp lại quyền](screenshots/09-dong-bo/cap-lai-desktop.png)        | Thiếu    | Thiếu trạng thái hết quyền, yêu cầu cấp lại và hành động kết nối lại.                                                                       |
| [Đã đồng bộ](screenshots/09-dong-bo/hoan-tat-desktop.png)              | Một phần | Có nhãn Đã đồng bộ, thiếu trạng thái nhất quán tại Cài đặt khi không còn thay đổi chờ. Desktop đồng thời báo đã đồng bộ và còn ba thay đổi. |
| [Ngoại tuyến, còn chờ](screenshots/09-dong-bo/ngoai-tuyen-desktop.png) | Một phần | Có số chờ. Thiếu mất mạng, lưu cục bộ, lần đồng bộ gần nhất và hành động tạm không khả dụng khi ngoại tuyến.                                |
| [Thiếu tệp đề](screenshots/09-dong-bo/thieu-tep-desktop.png)           | Thiếu    | Thiếu lỗi không đọc được đề hoặc thiếu quyền, hướng xử lý và thử lại. Không gộp với đặt lại toàn bộ Drive.                                  |

### [10 · Xử lý hai bản khác nhau](flows/10-xung-dot.md)

| Cảnh                                                               | V2       | Kết quả đối chiếu                                                                                                  |
| ------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------ |
| [Hai bản đề](screenshots/10-xung-dot/ban-de-desktop.png)           | Thiếu    | Thiếu so sánh các bản đề, tải từng bản và chọn bản dùng chung.                                                     |
| [Hai phiên khác nhau](screenshots/10-xung-dot/hai-bai-desktop.png) | Thiếu    | Thiếu so sánh hai lượt làm, giữ một hoặc giữ cả hai, bảo toàn bài đã nộp.                                          |
| [Sau khi giữ cả hai](screenshots/10-xung-dot/sau-tach-desktop.png) | Một phần | Dùng lại danh sách bài dở của 04. Thiếu cách nhận ra hai phiên vừa tách của cùng đề. Không cần thêm trang độc lập. |

### [11 · Bảo vệ dữ liệu trên máy](flows/11-du-phong.md)

| Cảnh                                                            | V2       | Kết quả đối chiếu                                                                                                               |
| --------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [Có bản cập nhật](screenshots/11-du-phong/cap-nhat-desktop.png) | Thiếu    | Thiếu thông báo web có bản mới, lưu và cập nhật an toàn. Nút kiểm tra cập nhật chưa thể hiện bước này. Không áp dụng cho APK.   |
| [Bản sao bị lỗi](screenshots/11-du-phong/loi-desktop.png)       | Thiếu    | Thiếu báo nhập bản sao thất bại và xác nhận dữ liệu cũ còn nguyên.                                                              |
| [Lưu trên thiết bị](screenshots/11-du-phong/luu-desktop.png)    | Một phần | Đã có dung lượng, xuất và nhập. Thiếu trạng thái sẵn sàng ngoại tuyến, lưu bền, hướng dẫn cài web và định dạng sao lưu thực tế. |

### [12 · Lấy phần giữ riêng sau đặt lại](flows/12-dat-lai.md)

| Cảnh                                                                | V2    | Kết quả đối chiếu                                                                                     |
| ------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------- |
| [Phần giữ riêng](screenshots/12-dat-lai/giu-rieng-desktop.png)      | Thiếu | Thiếu mốc đặt lại theo Drive, số chưa gửi, xuất phần giữ riêng và cảnh báo hậu quả khi nhập lại.      |
| [Thư viện sau đặt lại](screenshots/12-dat-lai/thu-vien-desktop.png) | Thiếu | Thiếu thư viện trống sau đặt lại. Dùng chung trạng thái chưa có đề, vẫn cần đường tới phần giữ riêng. |

### [13 · Bắt đầu từ trang chủ](flows/13-trang-chu.md)

| Cảnh                                                       | V2       | Kết quả đối chiếu                                                                                                                 |
| ---------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [Lần đầu mở](screenshots/13-trang-chu/bat-dau-desktop.png) | Thiếu    | Thiếu lần mở đầu chưa có đề, lối nhập và hướng dẫn. Câu chào trên bảng có dữ liệu không bao phủ trường hợp này.                   |
| [Có bài dở](screenshots/13-trang-chu/da-hoc-desktop.png)   | Một phần | Đã có học tiếp và đề gần đây. Thiếu kết quả từng lần nộp gần đây, danh sách bài dở và tổng quan toàn thư viện ngoài số liệu tuần. |

### [14 · Chọn giao diện sáng hoặc tối](flows/14-giao-dien.md)

| Cảnh                                                        | V2    | Kết quả đối chiếu                                                                                 |
| ----------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------- |
| [Giao diện sáng](screenshots/14-giao-dien/sang-desktop.png) | Đã có | Có lựa chọn sáng trong Cài đặt.                                                                   |
| [Giao diện tối](screenshots/14-giao-dien/toi-desktop.png)   | Đã có | HTML Cài đặt có điều khiển và quy tắc nền tối. Chưa có ảnh tối riêng, không tính là thiếu cả màn. |

### [15 · Quay lại sau lỗi mở trang](flows/15-phuc-hoi.md)

| Cảnh                                                                   | V2    | Kết quả đối chiếu                                                                  |
| ---------------------------------------------------------------------- | ----- | ---------------------------------------------------------------------------------- |
| [Đang tải](screenshots/15-phuc-hoi/dang-mo-desktop.png)                | Thiếu | Thiếu trạng thái đang mở màn hình chung.                                           |
| [Địa chỉ không tồn tại](screenshots/15-phuc-hoi/duong-dan-desktop.png) | Thiếu | Thiếu trang sai địa chỉ với lối về Trang chủ.                                      |
| [Lỗi tải trang](screenshots/15-phuc-hoi/tai-lai-desktop.png)           | Thiếu | Thiếu lỗi mở trang có thao tác tải lại.                                            |
| [Không tìm thấy đề](screenshots/15-phuc-hoi/thieu-de-desktop.png)      | Thiếu | Thiếu trạng thái đường dẫn hợp lệ nhưng không tìm thấy bộ đề trong hồ sơ hiện tại. |

### [16 · Tìm và mở bộ đề](flows/16-thu-vien.md)

| Cảnh                                                                       | V2    | Kết quả đối chiếu                                                                  |
| -------------------------------------------------------------------------- | ----- | ---------------------------------------------------------------------------------- |
| [Danh sách](screenshots/16-thu-vien/danh-sach-desktop.png)                 | Đã có | Có danh sách, tiến độ, tìm kiếm và tình trạng ảnh.                                 |
| [Không có kết quả phù hợp](screenshots/16-thu-vien/khong-khop-desktop.png) | Thiếu | Thiếu trạng thái không có đề khớp tìm kiếm và thư mục khi thư viện vẫn có dữ liệu. |
| [Lọc dữ liệu](screenshots/16-thu-vien/loc-desktop.png)                     | Đã có | Có lọc thư mục và sắp xếp, gồm bảng lọc trong HTML mobile.                         |

### [17 · Xem chi tiết một đề](flows/17-chi-tiet.md)

| Cảnh                                                       | V2       | Kết quả đối chiếu                                                                                                                                                             |
| ---------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Tổng quan](screenshots/17-chi-tiet/tong-quan-desktop.png) | Một phần | Có tổng câu, hoàn thành, chính xác và lịch sử. Thiếu tổng lượt đúng và sai. Số câu sai trong bộ lọc khác tổng lượt trả lời sai. Hai bản tablet chưa thể hiện rõ đường xóa đề. |

### [18 · Luyện và xem giải thích](flows/18-luyen.md)

| Cảnh                                                            | V2       | Kết quả đối chiếu                                                                                                                     |
| --------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [Chưa chọn](screenshots/18-luyen/chua-chon-desktop.png)         | Một phần | Có ký hiệu chưa chọn trên bản đồ. Thiếu câu hiện hành chưa chọn, Kiểm tra bị khóa và tình trạng tự lưu.                               |
| [Đã chọn và đánh dấu](screenshots/18-luyen/da-chon-desktop.png) | Một phần | Có chọn một đáp án và đánh dấu. Thiếu Bỏ chọn cho câu đơn và phân biệt đang lưu với đã lưu trên máy.                                  |
| [Phản hồi sai](screenshots/18-luyen/sai-desktop.png)            | Thiếu    | Mẫu có lời giải khi đúng và ký hiệu sai trên bản đồ. Thiếu phản hồi sai ngay trong câu với đáp án đã chọn, đáp án đúng và giải thích. |

### [19 · Xem kết quả và làm lại](flows/19-ket-qua.md)

| Cảnh                                                      | V2       | Kết quả đối chiếu                                                                                                        |
| --------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| [Điểm và đáp án](screenshots/19-ket-qua/diem-desktop.png) | Đã có    | Có tổng điểm trọng số, thời gian, đúng, sai, trống và xem lại từng câu.                                                  |
| [Đúng hết](screenshots/19-ket-qua/dung-desktop.png)       | Thiếu    | Thiếu kết quả không có câu sai, không mời làm lại câu sai.                                                               |
| [Luyện lại](screenshots/19-ket-qua/lam-lai-desktop.png)   | Một phần | Có nút làm lại và phản hồi đúng trong mẫu luyện. Chưa thể hiện lượt luyện giới hạn ở câu sai, có thể dùng lại màn luyện. |

### [20 · Đọc dữ kiện chung](flows/20-doc.md)

| Cảnh                                                      | V2    | Kết quả đối chiếu                                                     |
| --------------------------------------------------------- | ----- | --------------------------------------------------------------------- |
| [Đọc và chọn](screenshots/20-doc/cau-hoi-desktop.png)     | Đã có | Reading có chọn một và nhiều, gồm vùng câu hỏi trên mobile.           |
| [Xem dữ kiện](screenshots/20-doc/doan-van-desktop.png)    | Đã có | Có đoạn văn, bảng, chuyển vùng trên mobile và chia vùng trên màn lớn. |
| [Chọn nhiều đáp án](screenshots/20-doc/nhieu-android.png) | Đã có | Có nhiều đáp án trong nhóm. Vấn đề khi thi được tách ở 21.            |

### [21 · Thi thử có hoặc không giới hạn giờ](flows/21-thi.md)

| Cảnh                                                                | V2       | Kết quả đối chiếu                                                                                                                                  |
| ------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Danh sách câu](screenshots/21-thi/ban-do-desktop.png)              | Một phần | HTML làm bài thông thường có chuyển sang thi và ẩn đúng sai. Thiếu biến thể bản đồ khi thi trong nhóm đọc, bảo đảm không lộ kết quả.               |
| [Thi với nhiều đáp án](screenshots/21-thi/nhieu-dap-an-desktop.png) | Một phần | Có chọn nhiều trong Reading và thi trong Làm bài. Thiếu trạng thái kết hợp thi, đoạn đọc và nhiều đáp án, không kiểm tra hoặc lộ đáp án trước nộp. |

## Nhánh cần xác nhận thêm ngoài các cảnh đã chụp

Không cộng vào 65 cảnh. Đây là các nhánh của luồng hiện hành chưa có ảnh riêng, cần kiểm tra khi duyệt bổ sung.

- Nhập và sửa đề — trùng hoàn toàn có thể mở đề cũ, đề đã xóa chỉ lưu riêng, tên rỗng, lưu thất bại, nội dung thay đổi cần ôn lại. Mẫu lô desktop có diễn giải một số quy tắc nhưng chưa thể hiện đủ lựa chọn tương ứng.
- Học — tiếp quản tab, bài đã nộp, thiếu phiên hoặc kết quả, lỗi lưu, tự nộp khi hết giờ, đang nộp hoặc nộp lỗi. Ôn tập cần trạng thái bộ lọc không còn câu phù hợp.
- Tài khoản — chưa cấu hình, từ chối hoặc hủy, xác nhận thu hồi và sao chép khách, không có dữ liệu mới. Chỉ thiết kế phần thuộc ứng dụng.
- Drive — chưa từng đồng bộ, đang truyền, xác nhận giữ một bản, xung đột đã thay đổi, đặt lại khi không có phần chờ.
- Sao lưu — gần đầy, bị từ chối lưu bền, xác nhận gộp bản sao, sai hồ sơ, đang phục hồi, thành công hoặc không có dữ liệu mới, cập nhật web bị chặn bởi tab khác.

## Bản gốc v2

| Nhóm             | Desktop                                                                                                                                                                                               | Mobile                                                                                                                                                                                              | Tablet dọc                                                                                                                                                                                          | Tablet ngang                                                                                                                                                                                                    |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trang chủ        | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_desktop_quiz_studio/code.html)               | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_mobile_quiz_studio/code.html)               | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_tablet_quiz_studio/code.html)               | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/trang_ch_tablet_ngang_quiz_studio/code.html)               |
| Thư viện         | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_desktop_quiz_studio/code.html)                 | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_mobile_quiz_studio/code.html)                 | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_tablet_quiz_studio/code.html)                 | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/th_vi_n_tablet_ngang_quiz_studio/code.html)                 |
| Nhập và soạn đề  | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_desktop_quiz_studio/code.html)                   | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_mobile_quiz_studio/code.html)                   | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_tablet_quiz_studio/code.html)                   | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/so_n_b_tablet_ngang_quiz_studio/code.html)                   |
| Kiểm tra lô nhập | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/ki_m_tra_l_nh_p_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/ki_m_tra_l_nh_p_desktop_quiz_studio/code.html) | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/ki_m_tra_l_nh_p_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/ki_m_tra_l_nh_p_mobile_quiz_studio/code.html) | **Thiếu**                                                                                                                                                                                           | **Thiếu**                                                                                                                                                                                                       |
| Chi tiết đề      | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_desktop_quiz_studio/code.html)           | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_mobile_quiz_studio/code.html)           | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_tablet_quiz_studio/code.html)           | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/chi_ti_t_b_tablet_ngang_quiz_studio/code.html)           |
| Làm bài          | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_desktop_quiz_studio/code.html)                 | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_mobile_quiz_studio/code.html)                 | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_tablet_quiz_studio/code.html)                 | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_tablet_ngang_quiz_studio/code.html)                 |
| Reading          | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_desktop_quiz_studio/code.html) | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_mobile_quiz_studio/code.html) | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_tablet_quiz_studio/code.html) | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/l_m_b_i_reading_tablet_ngang_quiz_studio/code.html) |
| Kết quả          | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_desktop_quiz_studio/code.html)   | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_mobile_quiz_studio/code.html)   | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_tablet_quiz_studio/code.html)   | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/k_t_qu_b_i_l_m_tablet_ngang_quiz_studio/code.html)   |
| Ôn tập           | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_desktop_quiz_studio/code.html)                     | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_mobile_quiz_studio/code.html)                     | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_tablet_quiz_studio/code.html)                     | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/n_t_p_tablet_ngang_quiz_studio/code.html)                     |
| Tiến độ          | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_desktop_quiz_studio/code.html)                       | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_mobile_quiz_studio/code.html)                       | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_tablet_quiz_studio/code.html)                       | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/ti_n_tablet_ngang_quiz_studio/code.html)                       |
| Cài đặt          | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_desktop_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_desktop_quiz_studio/code.html)                     | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_mobile_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_mobile_quiz_studio/code.html)                     | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_tablet_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_tablet_quiz_studio/code.html)                     | [Ảnh](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_tablet_ngang_quiz_studio/screen.png) · [HTML](../tham-khao-v2/stitch_markdown_quiz_studio/c_i_t_tablet_ngang_quiz_studio/code.html)                     |
