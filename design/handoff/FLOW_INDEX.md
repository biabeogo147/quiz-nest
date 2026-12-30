# Bản đồ luồng · Quiz Studio 1.0.2

[Đối chiếu Stitch v2 và danh sách còn thiếu](STITCH_V2_GAPS.md) · Bảng bên dưới giữ kết quả đối chiếu bản gốc.

[Bối cảnh và nguyên tắc](APP_CONTEXT.md) · [Thư mục ảnh hiện trạng](screenshots/)

21 luồng theo mục tiêu. **Covered** có mẫu giải quyết mục tiêu chính, vẫn có thể thiếu trạng thái phụ. **Extended** đã có luồng nhưng ứng dụng có thêm thao tác hoặc quyết định. **Missing** thiếu thiết kế cho chính quyết định đó, kể cả khi đã có nút mở. Khác màu hoặc bố cục không làm thay đổi phân loại. Với Missing, mã mẫu chỉ vị trí liền kề.

## Hành trình và mức phủ

6 Covered · 11 Extended · 4 Missing

| Luồng và ảnh                                               | Phủ      | Mẫu    | Đối chiếu chức năng                                                                                                                     |
| ---------------------------------------------------------- | -------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| [13 · Bắt đầu từ trang chủ](flows/13-trang-chu.md)         | Covered  | S1     | Mẫu bao phủ quay lại học. Cần xác nhận màn chào, hướng dẫn gập mở và trường hợp có đề nhưng chưa làm.                                   |
| [01 · Nhập đề và kiểm tra nội dung](flows/01-nhap.md)      | Extended | S3, S2 | Mẫu soạn có nhập và xem trước. Thiếu lô hợp lệ xen lỗi, đang đọc, lỗi lưu và quyết định trùng mã.                                       |
| [16 · Tìm và mở bộ đề](flows/16-thu-vien.md)               | Extended | S2     | Mẫu có tìm và lọc. Thiếu kết hợp thư mục, sắp theo tiến độ và số ảnh sẵn sàng.                                                          |
| [17 · Xem chi tiết một đề](flows/17-chi-tiet.md)           | Covered  | S4     | Mẫu có tổng quan và tiếp tục. Kiểm tra bổ sung khi chưa có điểm, nhiều lượt dở hoặc không tải được đề.                                  |
| [02 · Quản lý và xuất đề](flows/02-quan-ly.md)             | Extended | S4, S2 | Mẫu có chi tiết đề. Thiếu biểu mẫu sửa, phản hồi lưu, xuất lỗi hoặc hủy và xác nhận xóa.                                                |
| [03 · Chọn phạm vi và chế độ](flows/03-pham-vi.md)         | Extended | S4     | Mẫu có chế độ và đảo. Thiếu chọn từng câu theo khoảng, tập rỗng bị khóa, giá trị sai, đang tạo và lỗi mở.                               |
| [18 · Luyện và xem giải thích](flows/18-luyen.md)          | Covered  | S5     | Mẫu có chọn, kiểm tra, đánh dấu và giải thích. Cần đối chiếu phản hồi lưu lỗi, thiếu ảnh, hết giờ và câu nhiều đáp án.                  |
| [20 · Đọc dữ kiện chung](flows/20-doc.md)                  | Covered  | S6     | Mẫu có đọc và trả lời. Cần xác nhận đoạn quá dài, chuyển nhóm và dữ kiện gập trong kết quả.                                             |
| [21 · Thi thử có hoặc không giới hạn giờ](flows/21-thi.md) | Extended | S4, S5 | Mẫu có lựa chọn thi và khung làm bài. Thiếu diễn biến không có Kiểm tra, gần hết giờ, hết giờ và nộp lỗi.                               |
| [04 · Tạm dừng và học tiếp](flows/04-hoc-tiep.md)          | Extended | S1, S4 | Mẫu có học tiếp. Thiếu danh sách nhiều phiên, trống, tạm dừng, tiếp quản, thiếu phiên và lỗi lưu.                                       |
| [05 · Xác nhận nộp bài](flows/05-nop.md)                   | Missing  | S5     | Mẫu chỉ có điểm vào Nộp bài. Thiếu hộp xác nhận, đang nộp, lỗi và hết giờ.                                                              |
| [19 · Xem kết quả và làm lại](flows/19-ket-qua.md)         | Covered  | S7     | Mẫu có điểm, xem lại và làm lại. Cần xác nhận toàn đúng, không có câu sai, thiếu kết quả và lỗi tạo lượt mới.                           |
| [06 · Ôn tập và tự đánh giá](flows/06-on.md)               | Extended | S8     | Mẫu có câu sai và dấu trang. Thiếu ôn trộn, không có câu phù hợp, tự đánh giá, dừng và lịch kế tiếp.                                    |
| [07 · Đọc tiến độ và lịch sử](flows/07-tien-do.md)         | Extended | S9     | Mẫu có xu hướng và lịch sử. Thiếu bảng ngày, lịch sử đã xóa, không có đề và khoảng không phát sinh hoạt động.                           |
| [14 · Chọn giao diện sáng hoặc tối](flows/14-giao-dien.md) | Covered  | S0     | Mẫu có lựa chọn sáng tối. Cần mẫu trạng thái tối của từng màn nếu chưa được duyệt.                                                      |
| [08 · Kết nối và chuyển tài khoản](flows/08-tai-khoan.md)  | Extended | S0     | Mẫu có kết nối và ngắt. Thiếu chưa cấu hình, đang mở, hủy, từ chối, đổi, cấp lại, kết quả kiểm tra, thu hồi, nhập hoặc không có gì mới. |
| [09 · Kiểm tra đồng bộ và thử lại](flows/09-dong-bo.md)    | Extended | S0     | Mẫu có thao tác đồng bộ. Thiếu chưa từng chạy, offline, đang gửi hoặc nhận, còn chờ, hết quyền, thiếu tệp, lỗi, xung đột và hoàn tất.   |
| [10 · Xử lý hai bản khác nhau](flows/10-xung-dot.md)       | Missing  | S0     | Không có mẫu chọn nhánh, xác nhận cho đề và phiên, lưu cục bộ rồi gửi, hay lỗi lựa chọn đã cũ.                                          |
| [12 · Lấy phần giữ riêng sau đặt lại](flows/12-dat-lai.md) | Missing  | S0     | Thiếu mẫu thư viện sau đặt lại, nhiều mốc, có hoặc không có phần chờ, cảnh báo nhập lại và lỗi xuất.                                    |
| [11 · Bảo vệ dữ liệu trên máy](flows/11-du-phong.md)       | Extended | S0     | Mẫu có sao lưu. Thiếu nhập lại, giới hạn bộ nhớ, lỗi và cập nhật bị chặn bởi tab khác hoặc bài đang làm.                                |
| [15 · Quay lại sau lỗi mở trang](flows/15-phuc-hoi.md)     | Missing  | —      | Không có mẫu phục hồi chung, lỗi tài nguyên hoặc thiếu đối tượng.                                                                       |

## Toàn bộ màn hình và lớp tương tác hiện tại

| Bề mặt         | Luồng              | Trạng thái hoặc cách mở                                                                                                                                |
| -------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Khung chung    | 13, 14, 15         | Đến nội dung, điều hướng bên hoặc đáy, tiêu đề, kết nối, đổi sáng tối, Cài đặt. Trong phiên ẩn điều hướng chính. Chờ, thông báo, lỗi và đường dẫn sai. |
| Trang chủ      | 13, 01, 04         | Chào, mở từng hướng dẫn, lối tắt, tiếp tục, gần đây.                                                                                                   |
| Thư viện       | 16, 01             | Tìm và lọc, mở hoặc đóng nhập, bung vùng dán, tệp, xem trước, khoảng câu, xử lý trùng ngay trong trang.                                                |
| Chi tiết bộ đề | 17, 03, 02         | Lịch sử, chế độ, mở chọn từng câu và quản lý đề.                                                                                                       |
| Bài đang làm   | 04                 | Danh sách riêng hoặc trống. Không phải mục thường trực trên thanh chính.                                                                               |
| Phiên làm bài  | 18, 20, 21, 04, 05 | Luyện, thi, đọc, bản đồ câu, lưu, tạm dừng toàn màn, đã nộp và hộp thoại nộp.                                                                          |
| Kết quả        | 19                 | Tổng điểm, từng khoảng, bung dữ kiện và làm lại.                                                                                                       |
| Ôn tập         | 06                 | Chọn nhóm, làm, phản hồi, tự đánh giá, kết thúc sớm và lịch tiếp theo.                                                                                 |
| Tiến độ        | 07, 02             | Lọc, biểu đồ, bung bảng ngày và lịch sử đề đã xóa.                                                                                                     |
| Cài đặt        | 14, 08–12          | Giao diện, ngoại tuyến, hướng dẫn cài web, cập nhật, bản sao, tài khoản, trạng thái Drive, lựa chọn xung đột và mở từng mốc đặt lại.                   |

### Hộp thoại và bề mặt hệ thống

- 05 là hộp thoại do ứng dụng trình bày. Tạm dừng, phản hồi ôn và chọn nhánh đồng bộ nằm trong trang.
- Xác nhận hệ thống có 7 tình huống. 02 xóa đề, 04 tiếp quản tab, 08 thu hồi quyền hoặc nhập khách, 10 chỉ giữ một phiên hoặc chọn một bản đề, 11 gộp bản sao. Mỗi tình huống có hủy và đồng ý. Hủy giữ nguyên dữ liệu.
- Không thấy bottom sheet riêng của ứng dụng. Android mở bảng chia sẻ cho tệp xuất, trình chọn tệp và tài khoản hệ thống. Windows dùng chọn tệp, tải xuống và cửa sổ Google. Bộ chọn ngày, danh sách chọn và bàn phím theo nền tảng. Giữ đường quay lại khi hủy.

## Mẫu Stitch gốc

40 biến thể, mỗi ô liên kết ảnh và bản HTML đi kèm. Dọc và ngang là các tham chiếu cho màn hình lớn. Cùng một họ mẫu có thể phục vụ nhiều mục tiêu.

| Mã  | Mẫu        | Desktop                                                                                                                           | Mobile                                                                                                                          | Tablet dọc                                                                                                                      | Tablet ngang                                                                                                                                |
| --- | ---------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| S0  | Cài đặt    | [Ảnh](../tham-khao/c_i_t_desktop_quiznest/screen.png) · [HTML](../tham-khao/c_i_t_desktop_quiznest/code.html)                     | [Ảnh](../tham-khao/c_i_t_mobile_quiznest/screen.png) · [HTML](../tham-khao/c_i_t_mobile_quiznest/code.html)                     | [Ảnh](../tham-khao/c_i_t_tablet_quiznest/screen.png) · [HTML](../tham-khao/c_i_t_tablet_quiznest/code.html)                     | [Ảnh](../tham-khao/c_i_t_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/c_i_t_tablet_ngang_quiznest/code.html)                     |
| S1  | Trang chủ  | [Ảnh](../tham-khao/trang_ch_desktop_quiznest/screen.png) · [HTML](../tham-khao/trang_ch_desktop_quiznest/code.html)               | [Ảnh](../tham-khao/trang_ch_mobile_quiznest/screen.png) · [HTML](../tham-khao/trang_ch_mobile_quiznest/code.html)               | [Ảnh](../tham-khao/trang_ch_tablet_quiznest/screen.png) · [HTML](../tham-khao/trang_ch_tablet_quiznest/code.html)               | [Ảnh](../tham-khao/trang_ch_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/trang_ch_tablet_ngang_quiznest/code.html)               |
| S2  | Thư viện   | [Ảnh](../tham-khao/th_vi_n_desktop_quiznest/screen.png) · [HTML](../tham-khao/th_vi_n_desktop_quiznest/code.html)                 | [Ảnh](../tham-khao/th_vi_n_mobile_quiznest/screen.png) · [HTML](../tham-khao/th_vi_n_mobile_quiznest/code.html)                 | [Ảnh](../tham-khao/th_vi_n_tablet_quiznest/screen.png) · [HTML](../tham-khao/th_vi_n_tablet_quiznest/code.html)                 | [Ảnh](../tham-khao/th_vi_n_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/th_vi_n_tablet_ngang_quiznest/code.html)                 |
| S3  | Soạn bộ đề | [Ảnh](../tham-khao/so_n_b_desktop_quiznest/screen.png) · [HTML](../tham-khao/so_n_b_desktop_quiznest/code.html)                   | [Ảnh](../tham-khao/so_n_b_mobile_quiznest/screen.png) · [HTML](../tham-khao/so_n_b_mobile_quiznest/code.html)                   | [Ảnh](../tham-khao/so_n_b_tablet_quiznest/screen.png) · [HTML](../tham-khao/so_n_b_tablet_quiznest/code.html)                   | [Ảnh](../tham-khao/so_n_b_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/so_n_b_tablet_ngang_quiznest/code.html)                   |
| S4  | Chi tiết   | [Ảnh](../tham-khao/chi_ti_t_b_desktop_quiznest/screen.png) · [HTML](../tham-khao/chi_ti_t_b_desktop_quiznest/code.html)           | [Ảnh](../tham-khao/chi_ti_t_b_mobile_quiznest/screen.png) · [HTML](../tham-khao/chi_ti_t_b_mobile_quiznest/code.html)           | [Ảnh](../tham-khao/chi_ti_t_b_tablet_quiznest/screen.png) · [HTML](../tham-khao/chi_ti_t_b_tablet_quiznest/code.html)           | [Ảnh](../tham-khao/chi_ti_t_b_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/chi_ti_t_b_tablet_ngang_quiznest/code.html)           |
| S5  | Làm bài    | [Ảnh](../tham-khao/l_m_b_i_desktop_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_desktop_quiznest/code.html)                 | [Ảnh](../tham-khao/l_m_b_i_mobile_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_mobile_quiznest/code.html)                 | [Ảnh](../tham-khao/l_m_b_i_tablet_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_tablet_quiznest/code.html)                 | [Ảnh](../tham-khao/l_m_b_i_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_tablet_ngang_quiznest/code.html)                 |
| S6  | Đọc hiểu   | [Ảnh](../tham-khao/l_m_b_i_reading_desktop_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_reading_desktop_quiznest/code.html) | [Ảnh](../tham-khao/l_m_b_i_reading_mobile_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_reading_mobile_quiznest/code.html) | [Ảnh](../tham-khao/l_m_b_i_reading_tablet_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_reading_tablet_quiznest/code.html) | [Ảnh](../tham-khao/l_m_b_i_reading_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/l_m_b_i_reading_tablet_ngang_quiznest/code.html) |
| S7  | Kết quả    | [Ảnh](../tham-khao/k_t_qu_b_i_l_m_desktop_quiznest/screen.png) · [HTML](../tham-khao/k_t_qu_b_i_l_m_desktop_quiznest/code.html)   | [Ảnh](../tham-khao/k_t_qu_b_i_l_m_mobile_quiznest/screen.png) · [HTML](../tham-khao/k_t_qu_b_i_l_m_mobile_quiznest/code.html)   | [Ảnh](../tham-khao/k_t_qu_b_i_l_m_tablet_quiznest/screen.png) · [HTML](../tham-khao/k_t_qu_b_i_l_m_tablet_quiznest/code.html)   | [Ảnh](../tham-khao/k_t_qu_b_i_l_m_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/k_t_qu_b_i_l_m_tablet_ngang_quiznest/code.html)   |
| S8  | Ôn tập     | [Ảnh](../tham-khao/n_t_p_desktop_quiznest/screen.png) · [HTML](../tham-khao/n_t_p_desktop_quiznest/code.html)                     | [Ảnh](../tham-khao/n_t_p_mobile_quiznest/screen.png) · [HTML](../tham-khao/n_t_p_mobile_quiznest/code.html)                     | [Ảnh](../tham-khao/n_t_p_tablet_quiznest/screen.png) · [HTML](../tham-khao/n_t_p_tablet_quiznest/code.html)                     | [Ảnh](../tham-khao/n_t_p_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/n_t_p_tablet_ngang_quiznest/code.html)                     |
| S9  | Tiến độ    | [Ảnh](../tham-khao/ti_n_desktop_quiznest/screen.png) · [HTML](../tham-khao/ti_n_desktop_quiznest/code.html)                       | [Ảnh](../tham-khao/ti_n_mobile_quiznest/screen.png) · [HTML](../tham-khao/ti_n_mobile_quiznest/code.html)                       | [Ảnh](../tham-khao/ti_n_tablet_quiznest/screen.png) · [HTML](../tham-khao/ti_n_tablet_quiznest/code.html)                       | [Ảnh](../tham-khao/ti_n_tablet_ngang_quiznest/screen.png) · [HTML](../tham-khao/ti_n_tablet_ngang_quiznest/code.html)                       |

Các chi tiết như thanh công cụ soạn đề, mục tiêu tuần, chuỗi ngày học, tô sáng đoạn đọc, mật độ chữ hoặc xóa lịch sử trong mẫu cần đối chiếu phạm vi sản phẩm. Chúng không tự trở thành yêu cầu phát triển.

## Cách đọc ảnh

**265 ảnh hiện trạng** trên 21 luồng. Mỗi hồ sơ có liên kết tới mẫu Stitch dọc và ngang nếu có mẫu đối chiếu.

- 61 cặp ảnh tablet chụp riêng ở hai kích thước cảm ứng trong Edge. Dọc 800 × 1280 và ngang 1280 × 800. Cảnh cập nhật thuộc bản web. Các bảng chọn và xác nhận riêng của hệ điều hành chỉ có ảnh APK điện thoại. Hai hướng dùng hồ sơ độc lập, chưa kiểm tra xoay trực tiếp trên tablet thật.

- 61 ảnh Windows Edge 1440 × 960 và 60 ảnh Edge mô phỏng cảm ứng 390 × 844. Một số cảnh cài đặt và tài khoản mô phỏng cả môi trường Android. 22 ảnh APK debug chụp từ emulator Android 1080 × 2340. Dấu — là không có ảnh ở môi trường đó.
- 08–10 và 12 dùng tài khoản, mạng và Drive mô phỏng cho các tình huống kết nối. 11 mô phỏng cập nhật web. 15 chủ động làm chậm và ngắt tải trang trong hồ sơ thử. Ảnh là giao diện thực tế của ứng dụng, không xác minh Drive thật hay điện thoại thật.
- Mỗi luồng có ảnh desktop và mobile đại diện. Bảng ảnh liệt kê đúng những gì đã chụp. Các nhánh khác được kiểm kê theo hành vi ứng dụng, gồm các xác nhận hệ thống ngoài xóa đề, đăng nhập Google thật, hết giờ và một số lỗi lưu. Chưa có bộ ảnh ngang APK cho từng trạng thái.
