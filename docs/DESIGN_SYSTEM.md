# Hệ thống thiết kế Quiz Studio

**Gốc** là thông số ghi rõ trong [tài liệu nguồn](../tham-khao/quiz_studio_design_system.md) hoặc HTML được dẫn. **Đề xuất** là giá trị chuẩn hóa cho triển khai. Mọi kích thước dưới đây tính bằng CSS px ở cỡ chữ mặc định. Chỉ đặc tả giao diện sáng.

## Token gốc và vai trò

| Token | Giá trị | Dùng cho |
|---|---|---|
| paper / surface / subtle | #FBF9F3 / #FFFFFF / #F5F3EE | Nền trang, mặt đọc, vùng phụ |
| ink / muted / divider | #1B1C19 / #424654 / #C3C6D6 | Chữ và viền chính, chú thích, đường chia trang trí |
| primary / active / selected | #0047AF / #1D5FD6 / #DCE4FF | Nút chữ trắng, tương tác, nền lựa chọn chữ ink |
| success / soft / text | #15803D / #DCFCE7 / #14532D | Đúng, hoàn tất |
| warning / soft / text | #B45309 / #FEF3C7 / #78350F | Cần chú ý, đánh dấu |
| error / soft / text | #BA1A1A / #FFDAD6 / #93000A | Sai, lỗi, xác nhận xóa |

Dùng cặp text trên soft cùng hàng. Không dùng divider làm viền duy nhất để nhận diện input. Thanh tiến độ làm bài dùng cobalt, độ chính xác phải có nhãn và số riêng.

| Kiểu gốc | Font, độ đậm | Cỡ / cao dòng | Vai trò |
|---|---|---|---|
| display | Baloo 2 700 | 36/42, mobile 28/34 | Tên trang, điểm chính, tracking −0,25px |
| headline | Baloo 2 700 | 24/30, 20/26 | Tên phần và câu ngắn |
| title | Nunito 700 | 18/24, 15/20 | Tên đề, hàng danh sách |
| body | Nunito 600, 500 | 16/24, 14/20 | Đề, lựa chọn và thông tin phụ |
| label | Nunito 700 | 14/20, 12/16 | Nút và nhãn phụ |
| mono | Source Code Pro 500, 600 | 13/18, 12/16 | Mã nguồn và nhãn kỹ thuật |

Đề xuất passage dài dùng Nunito 16/26, mã nguồn trên mobile cho phép tăng đến 16/24. Dùng số cùng độ rộng cho thời gian và điểm. Tải font cục bộ đủ dấu tiếng Việt, fallback sans-serif hoặc monospace, công thức dùng KaTeX cục bộ. Không cắt dấu khi tăng chữ.

- Khoảng cách gốc 4, 8, 12, 16, 24, 32. Ghép icon với chữ 8, giữa đáp án 12, đệm khối 16 hoặc 24, cách phần 32.
- Bo gốc 8 cho trường và nhãn nhỏ, 16 cho khối, 20 cho khối nổi bật, 9999 cho nút và chip. Viền ink 2, cạnh dưới tổng 4 cho nút nổi và thẻ bấm được. Không bóng mờ, gradient hoặc viền lồng nhiều tầng.
- Motion gốc đổi trạng thái 120ms ease-out, mở bề mặt 200ms cubic-bezier(0.2,0,0,1), không trễ. Nhấn hạ mặt nút 2px trong khung cố định, cạnh dưới còn 2px. Không làm dịch hàng bên dưới. Với prefers-reduced-motion bỏ chuyển động và hiệu ứng chờ lặp, dùng biểu tượng và chữ tĩnh.

## Hợp đồng component đề xuất

Dùng shadcn/ui cho hành vi bàn phím, focus, portal và ngữ nghĩa. Thay toàn bộ màu, radius, bóng, kích thước và chuyển động mặc định bằng token trên.

| Thành phần | Biến thể và hành vi |
|---|---|
| Button / IconButton | Primary cobalt, secondary trắng, quiet phẳng, destructive đỏ ở bước xác nhận. Một primary mỗi vùng quyết định. Cao tối thiểu 48, icon button 44×44. Busy giữ chiều rộng, đổi nhãn, ngăn gửi lặp. |
| Field / Search / Filter | Label luôn đọc được. Có xóa tìm kiếm, lỗi liên kết trường và lý do khi khóa. Chip chọn có dấu kiểm, bộ lọc nhiều điều kiện mở sheet. |
| Navigation / Tabs | Mục hiện tại nền selected, icon và chữ ink, aria-current. Tab chuyển nội dung có aria-selected, mũi tên đổi tab. Không trộn tab với nút thực thi. |
| DeckRow / ResumePanel | Dòng thường cho danh sách, khối xanh duy nhất cho bài gần nhất. Tiêu đề, số câu đã trả lời và hành động. Menu phụ là nút cùng cấp, không lồng trong liên kết. |
| Question / ChoiceRow | Legend nêu cách chọn. Tròn cho radio, vuông cho checkbox. Cả hàng bấm được, cao tối thiểu 48, tự tăng khi xuống dòng. Selected có dấu chọn và nền xanh. Đúng có Check và chữ Đúng, sai có X và chữ Sai, thiếu có nhãn Đáp án đúng. Vẫn nhận ra lựa chọn của mình. |
| QuestionMap / Progress | Số hiện tại có viền kép, đã trả lời có dấu kiểm trung tính, chưa trả lời để rỗng, bookmark có cờ riêng. Tên truy cập đọc đủ các chiều. Không suy đúng sai từ trạng thái đã chọn. |
| Passage / Explanation | Giữ định dạng Markdown, khối giải thích chỉ xuất hiện đúng thời điểm. Không có giải thích thì bỏ vùng trống. |
| ScoreSummary / HistoryRow | Điểm kèm đơn vị, đúng/sai/bỏ trống kèm số. Hàng lịch sử mở kết quả chỉ đọc. Biểu đồ có dữ liệu dạng bảng tương đương. |
| SaveStatus / SyncStatus | Hai nguồn trạng thái độc lập. Biểu tượng kèm nhãn, mở chi tiết khi cần theo [ma trận đồng bộ](SCREEN_INVENTORY.md#dong-bo). |
| Dialog / Sheet / Notice | Dialog cho quyết định có hậu quả, sheet cho danh sách trên mobile, thông báo nội tuyến cho lỗi cần sửa. Không tự đóng cảnh báo mất dữ liệu. |

Quy tắc chung cho control tương tác: mặc định → hover trên thiết bị có con trỏ → pressed → trở về trạng thái thực. Hover tăng tương phản nền, không làm đổi kích thước. Focus-visible là lớp riêng luôn thấy trên selected và error. Disabled giữ nhãn dễ đọc, không hiệu ứng nhấn và giải thích điều kiện mở khóa. Read-only cho phép đọc, cuộn và sao chép. Loading giữ khung, không giả số liệu.

## Tài sản có thể dùng lại

- Lấy SVG inline viewBox 0 0 80 80 từ [Trang chủ](../tham-khao/trang_ch_desktop_quiznest/code.html) cho chim mắt mở trên ổ vàng và [Kết quả](../tham-khao/k_t_qu_b_i_l_m_desktop_quiznest/code.html) cho chim mắt cười trên ổ xanh. Giữ hình, màu và nét. Đề xuất 56px mobile, 64px desktop, ẩn khi thiếu chỗ. Trang trí aria-hidden, không hoạt ảnh. Không vẽ mascot khác.
- SVG trong [Tiến độ](../tham-khao/ti_n_desktop_quiznest/code.html) là mẫu đường, điểm và lưới. Tạo hình từ dữ liệu thật, thay cả mô tả truy cập. Không dùng ảnh chụp làm UI.
- Lucide nét tròn 2px, khung 20 hoặc 24. Ánh xạ home → House, library_books → Library, style → Layers, bar_chart → ChartColumn, cloud_done → CloudCheck, bookmark → Bookmark. Dùng một họ icon, không tải font Material từ xa.
- Thư mục cung cấp không có font rời hay bộ components/*.html được nhắc trong bản mô tả. Cần kiểm tra tệp font và glyph trước khi phát hành offline.
