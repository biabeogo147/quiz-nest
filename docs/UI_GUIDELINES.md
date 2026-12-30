# Bố cục và khả năng truy cập

Áp dụng [token và component](DESIGN_SYSTEM.md) cho [các màn hình](SCREEN_INVENTORY.md). Các mốc dưới đây là đề xuất theo chiều rộng khả dụng, không suy thiết bị từ hệ điều hành. Nguồn gốc lấy mốc mobile 390px đệm 16px và desktop 1280px max-w-7xl.

## Khung trang

| Viewport | Điều hướng | Vùng nội dung |
|---|---|---|
| 320–599 | Bốn mục dưới, Cài đặt ở đầu trang | Một cột, lề 16, giảm còn 12 dưới 360. Bộ lọc và danh sách câu mở sheet. |
| 600–899 | Thanh bên thu gọn 88 có nhãn nếu đủ chỗ, nếu thiếu giữ thanh dưới | Lề 20, thư viện tối đa hai cột. Chi tiết xếp dọc, hành động ở đáy. |
| 900–1199 | Thanh bên 88, Cài đặt ở chân | Lề 24, hai cột thư viện, cho chia đôi khi đủ rộng. |
| Từ 1200 | Thanh bên 224, lên 240 từ 1280 | Lề 32, nội dung tối đa 1280 căn giữa, thư viện tối đa ba cột. |

Thẻ đề cần tối thiểu 260px khi xếp nhiều cột, khoảng cách 16px. Nếu không đủ, giảm số cột. Tên đề và nội dung căn trái. Số điểm ngắn có thể căn giữa. Mỗi trang có một tiêu đề chính. Không lặp tên trang trong banner. Dành mặt xanh lớn cho tác vụ quan trọng nhất. Trạng thái phụ đặt trên cùng hàng khi còn chỗ.

## Khung học tập

- Ẩn điều hướng chính khi nhập đề, xem chi tiết, làm bài và xem kết quả. Quay lại giữ bộ lọc, vị trí cuộn và focus tại điểm vào. Thoát bài đang làm lưu trước khi rời. Khi ghi lỗi giữ nguyên màn hình và cho thử lại.
- Đầu trang gồm thoát, vị trí câu, đồng hồ và Nộp bài. Tên đề dài chuyển xuống dòng hoặc thu vào chi tiết. Dưới cùng dành cho đánh dấu, chuyển câu và kiểm tra. Khi thiếu chỗ đưa bản đồ câu vào nút vị trí, dùng icon có tên cho trước/sau. Nộp bài tách xa Câu sau. Không tự chuyển sau khi chọn.
- Desktop đặt vùng câu tối đa 76ch, bản đồ câu rộng 240px khi đủ chỗ. Với nhóm, ưu tiên hai pane thay cho bản đồ. Chia 1:1 khi vùng sau đệm đủ cho passage 400px, câu hỏi 360px và khe 24px. Mỗi pane có tiêu đề, cuộn riêng và điểm chuyển bằng bàn phím. Không bắt buộc kéo thanh chia.
- Dưới ngưỡng dùng hai tab Bài đọc và Câu hỏi hoặc Dữ kiện và Câu hỏi. Lần đầu vào nhóm mở dữ kiện, có nút Đến câu hỏi. Câu kế trong cùng nhóm giữ tab câu hỏi. Học tiếp mở đúng câu. Giữ vị trí đọc riêng từng nhóm trong phiên hiển thị. Xoay màn hình hoặc zoom giữ câu, lựa chọn và điểm đọc, không tạo phiên mới.
- Chỉ nội dung bảng, công thức và code dài được cuộn ngang trong vùng có tên, focus được. Ảnh giữ tỷ lệ trong khung, alt theo Markdown. Cho ngắt từ dài ở nhãn hoặc đường dẫn, không thay đổi chuỗi nguồn.

## Nền tảng và thao tác

Windows hỗ trợ Tab, Shift+Tab, Enter, Space, phím mũi tên theo chuẩn control và Escape đóng lớp trên cùng. Không chặn phím cuộn hoặc phím tắt trình duyệt. Không dùng hover làm cách duy nhất mở menu. Android Back đóng sheet hoặc dialog trước, sau đó mới rời màn. iOS cho phép quay lại và phóng to tự nhiên. Không phụ thuộc sự kiện đóng app để lưu.

Dùng chiều cao động của viewport, tính safe-area-inset ở mép trên, cạnh ngang khi xoay và đáy thanh thao tác. Nội dung có khoảng cuộn cuối bằng chiều cao thanh thực cộng safe area. Khi bàn phím mở, ẩn thanh điều hướng không cần thiết, giữ trường và lỗi trong vùng nhìn, cho nút xác nhận trở về luồng nếu không đủ chiều cao. Tránh hai thanh cố định chồng nhau. Không khóa chiều cao theo HTML tham chiếu.

## Tiêu chí kiểm tra giao diện

- Tương phản chữ thường ≥4,5:1, chữ lớn và dấu hiệu điều khiển ≥3:1. Focus-visible dùng vòng cobalt 3px cách 2px bằng mặt trắng, vẫn nhận ra trong chế độ tương phản cao. Vùng bấm tối thiểu 44×44px, ưu tiên 48px, cách nhau 8px. Không chỉ dựa vào màu, rung hoặc âm thanh.
- Có đường bỏ qua điều hướng, landmark, thứ tự DOM hợp lý, label cho nút icon và nhóm lựa chọn. Focus sang tiêu đề câu mới, không giật focus khi chọn đáp án hoặc đồng bộ. Dialog giữ focus, ưu tiên hành động an toàn và trả focus khi đóng. Thông báo trạng thái qua vùng polite khi có thay đổi ý nghĩa. Lỗi chặn dùng alert một lần. Không đọc đồng hồ từng giây.
- Kiểm ở 320, 390, 768, 1024, 1280px, xoay ngang, zoom 200%, phóng chữ và reduced motion. Thử tên đề dài, nhiều lựa chọn, ảnh lớn, bảng, math, code, mất mạng và bàn phím ảo. Không che nút, cắt chữ, mất đáp án hoặc cuộn ngang toàn trang.
- Kiểm bàn phím và NVDA trên Windows, TalkBack trên Android, VoiceOver trên iOS, cả trình duyệt và PWA đã cài. Kiểm biểu đồ bằng bảng số liệu, trạng thái sai khi bỏ màu và luồng nhập đề không cần kéo thả. Đây là yêu cầu nghiệm thu UI tương lai.
