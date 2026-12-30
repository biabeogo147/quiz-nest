# 15 · Quay lại sau lỗi mở trang

[Bản đồ](../FLOW_INDEX.md) · **Missing**

**Mục tiêu** — Tìm đường về khi màn hình không mở được.

**Các bước** — Mở liên kết → chờ → nếu sai địa chỉ, về trang chủ. Nếu tải thất bại, tải lại. Nếu thiếu đề, phiên hoặc kết quả, kiểm tra hồ sơ và liên kết.

**Hành vi và trạng thái cần giữ** — Phân biệt đang mở, không tìm thấy trang, thiếu nội dung, lỗi toàn màn và thông báo tạm thời. Không xóa dữ liệu để thử lại.

**Đối chiếu Stitch** — Không có mẫu phục hồi chung, lỗi tài nguyên hoặc thiếu đối tượng.

**Điểm vướng hiện tại** — Địa chỉ sai có đường về rõ hơn trường hợp thiếu đề. Tải lại không khôi phục được đề đã xóa.

- Windows — Cho dùng bàn phím để về nhà hoặc tải lại.
- Android — Giữ lối quay lại khi màn hình lỗi thay thế điều hướng.
- Tablet — Dọc và ngang — kiểm tra đường về và nút tải lại khi điều hướng chính không còn hiển thị.

## Ảnh hiện trạng

| Cảnh                  | Windows                                                  | Edge mobile mô phỏng                                       | Emulator Android | Tablet dọc (Edge)                                          | Tablet ngang (Edge)                                            |
| --------------------- | -------------------------------------------------------- | ---------------------------------------------------------- | ---------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| Đang tải              | [Edge](../screenshots/15-phuc-hoi/dang-mo-desktop.png)   | [Cảm ứng](../screenshots/15-phuc-hoi/dang-mo-mobile.png)   | —                | [Dọc](../screenshots/15-phuc-hoi/dang-mo-tablet-doc.png)   | [Ngang](../screenshots/15-phuc-hoi/dang-mo-tablet-ngang.png)   |
| Địa chỉ không tồn tại | [Edge](../screenshots/15-phuc-hoi/duong-dan-desktop.png) | [Cảm ứng](../screenshots/15-phuc-hoi/duong-dan-mobile.png) | —                | [Dọc](../screenshots/15-phuc-hoi/duong-dan-tablet-doc.png) | [Ngang](../screenshots/15-phuc-hoi/duong-dan-tablet-ngang.png) |
| Lỗi tải trang         | [Edge](../screenshots/15-phuc-hoi/tai-lai-desktop.png)   | [Cảm ứng](../screenshots/15-phuc-hoi/tai-lai-mobile.png)   | —                | [Dọc](../screenshots/15-phuc-hoi/tai-lai-tablet-doc.png)   | [Ngang](../screenshots/15-phuc-hoi/tai-lai-tablet-ngang.png)   |
| Không tìm thấy đề     | [Edge](../screenshots/15-phuc-hoi/thieu-de-desktop.png)  | [Cảm ứng](../screenshots/15-phuc-hoi/thieu-de-mobile.png)  | —                | [Dọc](../screenshots/15-phuc-hoi/thieu-de-tablet-doc.png)  | [Ngang](../screenshots/15-phuc-hoi/thieu-de-tablet-ngang.png)  |
