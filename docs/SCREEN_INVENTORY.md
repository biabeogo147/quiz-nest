# Danh mục màn hình và luồng

**Giữ** nghĩa là bảo toàn cấu trúc chính. **Chỉnh** dùng lại mẫu với thay đổi chức năng. **Bổ sung** là màn hình hoặc trạng thái còn thiếu. Mã P và S đối chiếu [yêu cầu](PRODUCT_REQUIREMENTS.md) và [kịch bản kiểm thử](TESTING_STRATEGY.md).

## Điểm vào và phạm vi

| Màn hình | Xử lý | Tác vụ chính và lối ra | Phạm vi |
|---|---|---|---|
| Trang chủ | Giữ | Học tiếp bài gần nhất, xem tất cả bài đang làm, mở đề gần đây hoặc ôn đến hạn. Lần đầu ưu tiên Nhập đề. | P1, P4 |
| Thư viện | Chỉnh | Tìm tên/tag, lọc trạng thái, môn và đề lưu trữ. Mở chi tiết, nhập, xuất cùng ảnh, lưu trữ hoặc xóa có xác nhận. | P2 |
| Nhập đề | Chỉnh từ Soạn bộ đề | Chọn Markdown và ảnh, xem nguồn chỉ đọc và preview, kiểm lỗi, xác nhận thêm hoặc cập nhật. | P2 |
| Chi tiết đề | Chỉnh | Học tiếp nếu có, hoặc Bắt đầu mới. Chọn Luyện tập/Thi thử, mở Tùy chọn để đảo câu hoặc đáp án. Liên kết lịch sử và ôn theo đề. | P3, P4 |
| Đang làm | Bổ sung | Danh sách phiên từ Trang chủ và lọc Thư viện. Mỗi hàng hiện tên, chế độ, số câu đã trả lời, thời lượng, lần lưu và trạng thái tải. | P4, S1–S3 |
| Làm bài | Giữ | Chọn một/nhiều, bỏ chọn, kiểm tra khi luyện tập, đánh dấu, bản đồ câu, trước/sau, tạm dừng và nộp. | P3–P5 |
| Đọc hiểu | Giữ | Dữ kiện và câu hỏi cùng nhóm, có thể xen kẽ radio/checkbox, quay lại passage và chuyển nhóm. | P3 |
| Tạm dừng, xác nhận nộp | Bổ sung | Dừng giờ, tiếp tục hoặc về Trang chủ. Khi nộp hiện số câu trống, cho quay lại câu trống đầu hoặc nộp. | P4, P5 |
| Kết quả và xem lại | Chỉnh | Điểm có trọng số, số đúng/sai/bỏ trống, thời gian, lọc từng loại và xem lời giải. Làm lại mở phiên mới. | P5, S4 |
| Ôn tập | Chỉnh | Đến hạn, Câu sai, Đã đánh dấu. Lọc theo đề, mở từng câu cùng dữ kiện, xem đáp án rồi tự đánh giá. | P6 |
| Danh sách đã đánh dấu | Bổ sung | Mở từ Ôn tập hoặc chi tiết. Bỏ đánh dấu có thể hoàn tác, giữ lịch học. Câu đã gỡ dẫn về bản cũ chỉ đọc. | P6 |
| Tiến độ | Chỉnh | Số lượt trả lời, độ chính xác theo thời gian và môn, lịch sử dễ thấy. Dữ liệu ít thì dùng số và danh sách. | P5, P6 |
| Lịch sử | Bổ sung | Từ Tiến độ hoặc từng đề, xem các lần nộp theo thời gian, mở kết quả cũ, xóa từng lần có xác nhận. | P5, S4 |
| Cài đặt | Chỉnh | Tách cỡ chữ trên máy, chế độ và xáo trộn dùng chung, Google Drive và quản lý dữ liệu. | P7, P8 |
| Chi tiết đồng bộ và tài khoản | Bổ sung | Xem tài khoản, lần đồng bộ, việc còn chờ, kết nối lại, đổi tài khoản, nhập dữ liệu khách, khôi phục. | P7, P8, S5–S7 |
| So sánh thay đổi | Bổ sung | Từ bài bị ảnh hưởng hoặc chi tiết đồng bộ. Xem khác biệt, giữ cả hai hoặc chọn bản dùng tiếp. | P7, S3, S4 |

## Luồng học và ngoại lệ

1. **Khách mới.** Mở thẳng Trang chủ → Nhập đề → chọn tệp → xem số câu và nội dung → Thêm vào thư viện → chi tiết. Không có màn đăng nhập chặn. Hủy chọn quay về nguyên trạng. Thiếu ảnh cho bổ sung đúng đường dẫn, lỗi nguồn liên kết dòng/cột và cho Chọn lại tệp. Nếu trùng nội dung, mở đề đã có. Trùng ID khác nội dung, hiển thị phần thêm, sửa, xóa và ảnh hưởng lịch sử trước khi Cập nhật đề, Lưu bản sao hoặc Hủy.
2. **Học tiếp.** Một chạm mở đúng bài gần nhất đã sẵn sàng. Nếu có nhiều bài, hiển thị thêm Xem tất cả với số lượng. Không tự gộp hai bài cùng tên. Trùng cả mốc lưu thì thêm mã bài ngắn. Bắt đầu mới không xóa bài cũ. Thao tác chuyển câu lưu cả lựa chọn lẫn vị trí. Tiến độ ghi “Đã trả lời 15/40”, độc lập với “Câu 18/40”.
3. **Luyện tập.** Chọn xong mới bật Kiểm tra. Hiện kết quả tại chỗ và giải thích nếu có. Sửa lựa chọn xóa phản hồi cũ, cho kiểm tra lại. Nộp chấm theo lựa chọn cuối. **Thi thử** dùng đồng hồ thời gian đã làm, không lộ đúng sai, lời giải hay nhãn truy cập tiết lộ đáp án trước khi nộp. Chống nộp lặp. Ghi thành công tại máy là đủ để xem kết quả.
4. **Ôn tập.** Đến hạn theo lịch, Câu sai theo lần nộp gần nhất của từng câu có nội dung tương ứng, bỏ trống lọc riêng trong kết quả. Đánh giá “Chưa nhớ” hoặc “Đã nhớ” sau khi xem đáp án cập nhật lịch ôn, không tự tạo lần thi. Khi hết câu, trở về danh sách. Tiến độ tính độ chính xác bằng số câu đúng chia số lượt đã trả lời trong các lần nộp còn hiệu lực, loại câu trống. Không có mẫu số thì hiện “Chưa có dữ liệu”. Không dùng phần trăm điểm thay độ chính xác.
5. **Lịch sử.** Mở đúng đề và ảnh tại lần nộp. Khi có bản mới, ghi “Bạn đang xem đề lúc làm bài”. Xóa đề khỏi thư viện vẫn giữ các bài cũ. Xóa một kết quả nêu rõ ảnh hưởng tới thống kê và thiết bị đồng bộ. Tách khỏi thao tác xóa dữ liệu trên máy.

## Phản hồi chung

| Tình huống | Hành vi |
|---|---|
| Đang đọc dữ liệu | Giữ bố cục, nhãn Đang mở…, không nháy màn trống. Đồng bộ nền không che dữ liệu đang dùng. |
| Thư viện trống / không khớp | Nhập đề / Xóa bộ lọc. Đang làm trống dẫn đến Thư viện. Hết câu ôn và chưa có lịch sử không hiện số mẫu. |
| Thiếu ảnh hoặc bản đề trên máy | Giữ các bài khác dùng được, báo phần thiếu, cho Tải lại khi có mạng. Không mở bài sai phiên bản. |
| Không lưu được | Giữ lựa chọn trong bộ nhớ, dừng rời bài tự động, cho Thử lưu lại. Nếu thiếu dung lượng, hướng dẫn giải phóng chỗ và cảnh báo trước khi thoát. |
| Không đọc được dữ liệu / cần phiên bản mới | Cho Thử lại hoặc Cập nhật sau khi lưu phần đang làm. Không tự xóa dữ liệu. |

<a id="dong-bo"></a>
## Đồng bộ Google Drive

Trạng thái lưu tại máy đứng riêng. “Đã lưu trên máy” chỉ sau khi ghi thành công. Hiển thị một trạng thái Drive gọn tại khung chính, chi tiết qua Cài đặt. Trong bài chỉ hiện cảnh báo cần xử lý. Luôn giữ số thay đổi chờ và lần thành công trước đó trong chi tiết.

| Trạng thái | Nhãn | Hành động hoặc điều kiện |
|---|---|---|
| Chưa kết nối | Chỉ lưu trên máy | Kết nối Google Drive trong Cài đặt. Không nhắc lặp lại. |
| Offline | Ngoại tuyến | Vẫn học được với dữ liệu đã có. Nếu còn chờ, thêm “3 thay đổi chưa gửi”. |
| Pending | 3 thay đổi chưa gửi | Gửi khi có mạng và đủ quyền. Cho Đồng bộ ngay. |
| Syncing | Đang đồng bộ… | Giữ số chờ ở chi tiết, không chặn học. Nếu chưa biết tổng số thì không hiện %. |
| Synced | Đã đồng bộ lúc 14:05 | Chỉ sau khi gửi và nhận hoàn tất, không còn phần chờ, dữ liệu thiếu, lỗi hoặc xung đột. Bỏ nhãn ngay khi có thay đổi mới. |
| Cần cấp quyền | Cần kết nối lại | Chỉ mở Google khi bấm Kết nối lại. Giữ dữ liệu trên máy. |
| Lỗi | Chưa đồng bộ được | Nêu nguyên nhân có thể xử lý, phần đã lưu và nút Thử lại. Nếu Drive hết chỗ, chỉ rõ nơi cần dọn. |
| Xung đột | Có hai bản khác nhau | Xem hai bản. Nếu nhiều hơn, hiện đúng số bản. Chỉ khóa phần đang tranh chấp. |

Nếu đồng thời nhiều trạng thái, ưu tiên rủi ro chưa lưu tại máy, rồi xung đột, yêu cầu quyền, lỗi, ngoại tuyến, đang chạy và còn chờ. Hiển thị các lý do còn lại trong chi tiết. Khách chưa kết nối luôn ở chế độ lưu trên máy. Không dùng thông báo nổi cho mỗi lần lưu.

- **Đổi thiết bị.** A tạm dừng, chờ đồng bộ thành công. B nhận đề, ảnh, tiến độ, câu hiện tại, đáp án, thứ tự và thời gian. Học tiếp bắt đầu đếm khi người học tiếp tục. Nếu B chưa kiểm tra được, ghi “Bản trên máy có thể chưa mới nhất”. Bài chưa từng gửi chỉ có ở A.
- **Hai bản cùng bài.** So sánh thời điểm, thời lượng, vị trí, lựa chọn khác nhau và tình trạng nộp. Không tiết lộ đáp án đúng của bài thi dở. Cho Giữ cả hai hoặc Dùng bản này sau khi xem hậu quả. Không cộng thời gian. Giữ riêng kết quả đã nộp. Nếu có thay đổi mới khi đang chọn, yêu cầu xem lại. Với đề, so nội dung và ảnh, cho chọn bản dùng tiếp hoặc lưu bản sao. Với đánh dấu hoặc cài đặt, so đúng trường khác nhau.
- **Máy mới.** Sau khi chọn tài khoản, hiện “Đang tải dữ liệu học…” và số đề sẵn sàng. Cho mở phần đã đủ, thử lại phần còn thiếu. Không trình bày thư viện đang tải như tài khoản trống.
- **Từ khách sang Google.** Giải thích phạm vi gồm đề, ảnh, bài đang làm, lựa chọn, kết quả, lịch sử, đánh dấu, lịch ôn và cài đặt học. Hiện tài khoản đích, số đề, dung lượng và mục trùng. Mặc định Giữ riêng. Chỉ Sao chép sang tài khoản sau xác nhận, giữ bản khách.
- **Đổi hoặc ngắt kết nối.** Nếu còn chờ, nêu số lượng và cách quay lại đúng tài khoản để gửi. Lưu trước, ẩn dữ liệu cũ trước khi mở tài khoản khác. Không chuyển dữ liệu giữa tài khoản. Xóa bản trên máy là hành động riêng, cảnh báo dữ liệu chưa gửi có thể mất vĩnh viễn.
