# Phân tích thiết kế · Phase 00.5

## Phạm vi và độ tin cậy

Đã xem 40 ảnh screen.png và đối chiếu 40 code.html trong [tham-khao](../tham-khao/). Mỗi hàng dưới đây có đủ bốn hậu tố desktop, tablet_ngang, tablet và mobile trước _quiznest. Liên kết trỏ tới một ảnh tiêu biểu mỗi hàng.

| Nhóm / thư mục nguồn | Quan sát qua bốn bố cục | Vấn đề cần giải quyết |
|---|---|---|
| [trang_ch](../tham-khao/trang_ch_desktop_quiznest/screen.png) | Khối xanh có chim và Học tiếp. Desktop có cột thống kê, ngang chuyển ô ôn sang phải, dọc và mobile xếp xuống dưới. | 15/40 câu và 65% dễ bị hiểu là cùng đại lượng. Mục tiêu, chuỗi ngày và tuần lặp với Tiến độ. |
| [th_vi_n](../tham-khao/th_vi_n_mobile_quiznest/screen.png) | Lưới 3/2/1 cột, ô môn học thu thành chip, tìm kiếm nổi bật. | Quá nhiều hàng lọc trước đề đầu tiên. Thêm đề và Nhập đề thiếu nhất quán. |
| [chi_ti_t_b](../tham-khao/chi_ti_t_b_tablet_ngang_quiznest/screen.png) | Desktop có tóm tắt phải, ngang đưa sang trái, dọc ghim nút dưới. | Bốn ô ngang cấp trộn chế độ làm bài với tập câu cần ôn. Không rõ bắt đầu mới có mất bài cũ hay không. |
| [so_n_b](../tham-khao/so_n_b_mobile_quiznest/screen.png) | Nguồn và preview cạnh nhau chuyển thành tab. Thanh chèn cú pháp đi xuống đáy. | Mẫu nguồn dùng version và thiếu id. Nút lưu, bàn phím và thanh công cụ tranh không gian. |
| [l_m_b_i](../tham-khao/l_m_b_i_desktop_quiznest/screen.png) | Một câu lớn, lựa chọn viền mực, bản đồ câu bên phải thu vào nút trên màn hẹp. | Màu ô số chưa đủ diễn đạt trạng thái. HTML có giải thích ngay khi ảnh thể hiện bước đang chọn. Cần tách trước và sau kiểm tra. |
| [l_m_b_i_reading](../tham-khao/l_m_b_i_reading_mobile_quiznest/screen.png) | Hai vùng đọc và trả lời, mobile chuyển tab. Có cả một và nhiều đáp án. | Bản dọc chia đôi chật. “Đánh dấu” vừa có nghĩa tô văn bản vừa có nghĩa lưu câu. |
| [k_t_qu_b_i_l_m](../tham-khao/k_t_qu_b_i_l_m_tablet_quiznest/screen.png) | Chim cười, điểm trên nền xanh, ba ô số và so sánh lựa chọn. Khối điểm chuyển từ trái lên đầu. | 34/40 có thể là số câu hoặc điểm. Nút xem lại lặp với danh sách ngay dưới. |
| [n_t_p](../tham-khao/n_t_p_tablet_ngang_quiznest/screen.png) | Đỏ nhạt cho câu sai, vàng cho dấu trang, danh sách theo đề. Mobile rút thành hàng. | Thiếu câu đến hạn và tự đánh giá. Các bài ngẫu nhiên hoặc thi nhanh chưa có quy tắc. |
| [ti_n](../tham-khao/ti_n_tablet_quiznest/screen.png) | Đường xu hướng, lịch ô màu, thanh theo môn. Lịch sử dễ thấy hơn ở bản dọc. | Khó đọc nếu chỉ dựa vào màu. Thiếu cách xem lịch sử nhất quán. |
| [c_i_t](../tham-khao/c_i_t_mobile_quiznest/screen.png) | Nhóm tùy chọn dạng hàng, mẫu cỡ chữ chuyển lên đầu trên mobile. | Mặc định minh họa đã kết nối. “Ngắt”, “Xóa lịch sử” chưa nói rõ phạm vi máy và tài khoản. |

[Design system gốc](../tham-khao/quiz_studio_design_system.md) cung cấp trị số chính xác. HTML xác nhận lớp, font, icon, văn bản và SVG. Ảnh cho biết thứ bậc và bố cục tương đối. Tỷ lệ hai vùng đọc gần 1:1 là ước lượng thị giác. Breakpoint, vùng chạm, focus và kích thước bố cục triển khai là đề xuất. Không coi chiều cao cố định trong bản HTML xuất, ví dụ 1024px ở thanh bên, là kích thước runtime.

[Bản nháp Markdown](../tham-khao/quiz_markdown_specification_v1.0.md) giúp hiểu ý đồ preview. Quy tắc nhập vẫn theo [Phase 00](MARKDOWN_SPEC.md), gồm schema_version, ID bắt buộc, heading Explanation, ảnh cục bộ và ít nhất hai lựa chọn. Không tự chuyển đổi nguồn.

## Điều tạo nên nhận diện

Cảm giác sổ tay đến từ nền giấy ấm, các mặt trắng phẳng, viền mực rõ, chữ tròn và cạnh dưới nút dày. Cobalt dẫn tới hành động, mảng pastel nhỏ phân biệt trạng thái. Khoảng trống rộng quanh đề và hàng đáp án tạo nhịp đọc. Chú chim xuất hiện khi trở lại học và khi hoàn thành, vắng mặt trong lúc suy nghĩ. Chữ dễ đọc và thao tác nhấn có phản hồi tạo sự thân thiện mà không cần lời cổ vũ liên tục.

Các bản HTML mang tên QuizNest và ký hiệu QN, dùng Material Symbols Outlined. Dự án mang tên Quiz Studio và dùng Lucide. Cách xử lý nhận diện, điều hướng và phạm vi sản phẩm được ghi ở [quyết định thiết kế](DESIGN_DECISIONS.md).
