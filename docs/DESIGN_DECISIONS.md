# Quyết định thiết kế · 00.5

[Phân tích](DESIGN_ANALYSIS.md) ghi bằng chứng. [Hệ thống](DESIGN_SYSTEM.md) quy định hình thức, [hướng dẫn UI](UI_GUIDELINES.md) quy định bố cục, [danh mục](SCREEN_INVENTORY.md) quy định hành vi và [hướng dẫn viết](UX_WRITING_GUIDELINES.md) quy định câu chữ.

## Bảo toàn

Giữ chất sổ tay hoạt hình tối giản, giấy kem, mực đậm, chữ tròn, nút có cạnh dưới, mảng pastel theo nghĩa, SVG chim gốc và vùng đọc yên tĩnh. Giữ Học tiếp nổi bật, cách đặt dữ kiện cạnh câu hỏi khi đủ chỗ và điểm tổng kết trước phần xem lại. Không thêm mascot, bộ màu tối, hiệu ứng ăn mừng hay phong cách dashboard mới.

## Điều chỉnh trong phạm vi

| Quyết định | Lý do và giới hạn |
|---|---|
| Dùng tên Quiz Studio bằng chữ, giữ SVG chim, không dùng monogram QN | Tên dự án đã xác định. Không tự thiết kế logo mới. |
| Dùng Lucide thay glyph Material, giữ nét tròn và tỷ lệ | Theo stack dự án, tránh hai bộ icon. So lại mật độ nét khi có bản UI. |
| Chỉ mô tả giao diện sáng | Nguồn có token tối và nút Tối nhưng chưa có bộ màn hình tối để duyệt. Không hiển thị công tắc chưa hỗ trợ. Giữ trường theme trong mô hình Phase 00. |
| Giảm số ô trên Trang chủ | Giữ bài dở, ôn tập và đề gần đây. Đưa phân tích về Tiến độ, bỏ mục tiêu, chuỗi ngày và thi nhanh chưa được đặc tả. |
| Hai chế độ học, Đọc hiểu là bố cục của nhóm | Một bài có thể xen kẽ câu độc lập và nhóm. Giữ được quy tắc kiểm tra của cả luyện tập và thi thử mà không thêm loại phiên. |
| Tách ôn câu sai và đánh dấu khỏi bộ chọn chế độ | Phase 00 định nghĩa phiên làm đủ đề. Danh sách ôn cho xem từng câu và tự đánh giá, không sinh kết quả thi một phần. |
| Bỏ đồng hồ đếm ngược, tô sáng passage và các tùy chọn chưa có dữ liệu | Không suy tính năng từ minh họa 45 phút hay nút công cụ. Vẫn theo dõi thời gian đã dùng và lưu dấu câu. |
| Dùng preview của mẫu soạn cho nhập đề | Cho xem lỗi và diff trước khi ghi, không sửa nội dung tác giả. |
| Điều chỉnh chiều rộng theo không gian đọc | Tránh chia đôi quá hẹp ở tablet dọc. Giữ vị trí khi đổi bố cục. |

## Hai điểm cần duyệt trước phần triển khai liên quan

1. **Cấu trúc điều hướng.** Đề xuất bốn điểm đến như mẫu là Trang chủ, Thư viện, Ôn tập, Tiến độ. Đang làm đặt ở Trang chủ và Thư viện, Lịch sử đặt trong Tiến độ và chi tiết đề. Cài đặt ở chân thanh bên hoặc góc trên mobile. Phương án này thay cấu trúc năm mục của UI_GUIDELINES Phase 00, thêm một bước để mở toàn bộ lịch sử nhưng giữ Học tiếp ngay trang đầu.
2. **Phạm vi trình soạn đề.** Đề xuất MVP chỉ nhập, xem trước, xuất và nhập lại Markdown. Mẫu Soạn bộ đề đầy đủ sẽ cần quy tắc lưu nháp, phục hồi và xử lý chỉnh sửa đồng thời. Chỉ bổ sung luồng soạn trực tiếp nếu được duyệt mở rộng phạm vi.

Các tài liệu 00.5 dùng hai đề xuất trên để thống nhất mô tả. Chưa thay đổi hợp đồng dữ liệu, quy tắc tính điểm, giao thức đồng bộ hoặc phê duyệt các mặc định đang mở trong [lộ trình](ROADMAP.md).
