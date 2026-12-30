# Quiz Studio · Yêu cầu sản phẩm

Ứng dụng ôn trắc nghiệm cá nhân cho Windows, Android và iOS dưới dạng PWA. Người học có thể tự soạn Markdown bằng editor, nhận đề do AI soạn theo cùng chuẩn và học khi không có mạng. Không yêu cầu tài khoản để sử dụng local. MVP không có backend riêng, cộng tác thời gian thực, quản trị lớp học hay chống gian lận.

## Chức năng và điều kiện nghiệm thu

| ID | Người học cần | Kết quả quan sát được |
|---|---|---|
| P1 | Học với tư cách khách | Sau lần tải và cache thành công, mở lại offline, nhập đề và học không cần GIS. |
| P2 | Quản lý thư viện | Nhập Markdown cùng ảnh, xem trước và lỗi theo dòng, tìm theo tên hoặc tag, lưu trữ, xuất bản gốc cùng ảnh, xác nhận trước khi xóa hoặc tạo revision. |
| P3 | Luyện tập và thi thử | Hiển thị đúng nhóm, công thức, bảng và mã. Luyện tập cho xem lời giải sau khi kiểm tra, thi thử chỉ sau khi nộp. Cho quay lại và sửa trước khi nộp. |
| P4 | Tiếp tục bài | Lưu lựa chọn, vị trí, thứ tự và thời gian thực học. Reload, đổi thiết bị sau đồng bộ hoặc mất mạng không làm khởi tạo lại bài. |
| P5 | Xem kết quả | Cảnh báo câu trống, xác nhận nộp, xem điểm, lựa chọn, đáp án và lời giải theo đúng revision của lần làm đó. |
| P6 | Ôn tập | Đánh dấu theo câu, lọc câu sai và đến hạn, tự đánh giá để lên lịch ôn. |
| P7 | Đồng bộ tùy chọn | Hai thiết bị đều gửi và nhận được toàn bộ phạm vi bên dưới. Xem pending, retry, sai tài khoản và xử lý xung đột mà vẫn giữ các nhánh. |
| P8 | Kiểm soát riêng tư | Không tự upload guest, đổi tài khoản không lộ thư viện cũ trong UI, không gửi nội dung học vào telemetry. |

## Quy tắc học áp dụng từ Phase 04

- Một phiên ghim một revision. Mặc định dùng toàn đề. Nhập số lượng lấy các câu đầu theo nguồn, hoặc chọn từng câu, câu sai, chưa học hay đánh dấu. Lưu includedIds nếu dùng phạm vi tùy chọn. Shuffle theo khối, giữ thứ tự nội bộ và dữ kiện chung của các câu còn lại. Shuffle đáp án độc lập. Khôi phục từ mảng ID đã lưu. Làm lại câu sai mở phiên luyện tập mới trên revision của lần nộp.
- Một câu đúng khi tập lựa chọn bằng chính xác tập đúng. Sai, thừa, thiếu hoặc bỏ trống nhận 0. Không trừ điểm. Điểm tối đa bằng tổng points, nhóm không có điểm riêng. Hiển thị phần trăm làm tròn một chữ số thập phân, lưu điểm nguyên.
- Thời gian là tổng khoảng đang làm bài ở foreground. Có thể đặt giới hạn 1–1440 phút hoặc để trống. Lưu limitMs trên phiên. Hết giờ tự nộp, không nhận thêm lựa chọn. Phiên đã nộp chỉ đọc.
- Trong luyện tập, thao tác Kiểm tra ghi evaluation trên checkpoint. Kiểm tra lại cùng lựa chọn khi chưa chỉnh sửa không tạo lượt mới. Đổi lựa chọn xóa phản hồi của câu đó. Thống kê theo lần nộp cuối của mỗi phiên, không cộng thêm lượt kiểm tra. Thi thử chỉ cho xem đúng sai và giải thích sau khi nộp.
- Thư mục một cấp lưu trong library.patch. Đổi tên, môn, thẻ tạo revision Markdown mới. Dùng Quản lý bộ đề để tải bytes Markdown của revision hiện tại và ảnh theo đường dẫn riêng. Khi chọn ảnh bằng trình duyệt chỉ trả tên tệp, chỉ ánh xạ vào đường dẫn tương đối nếu tên khớp duy nhất. Mỗi đề trong đợt nhập cần xác nhận riêng sau khi xem trước.

## Phạm vi hai chiều

| Dữ liệu | Nguồn để tái tạo |
|---|---|
| 1. Markdown, 2. thư viện và metadata, 3. assets | publish, library patch, manifest và object |
| 4. phiên dở, 5. lựa chọn, 6. vị trí, 7. thứ tự câu và đáp án, 8. thời gian | start và checkpoint theo sessionId |
| 9. lịch sử và kết quả, 10. tiến độ từng câu | submit, attempt, tombstone và projection |
| 11. bookmarks, 12. spaced repetition, 13. cài đặt học chung | bookmark, review và settings |

Tiêu chí phát hành là kiểm chứng [ma trận test](TESTING_STRATEGY.md) trên các nền tảng mục tiêu. Đồng bộ chỉ có thể chuyển thay đổi đã upload thành công. Không cam kết khôi phục dữ liệu chỉ có trên máy bị mất.
