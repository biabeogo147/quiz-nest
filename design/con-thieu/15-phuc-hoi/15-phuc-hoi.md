# 15 · Quay lại sau lỗi mở trang

[Đối chiếu Stitch v2](../../handoff/STITCH_V2_GAPS.md) · [Bản đồ gốc](../../handoff/FLOW_INDEX.md) · **Missing**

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
| Đang tải              | [Edge](dang-mo-desktop.png)   | [Cảm ứng](dang-mo-mobile.png)   | —                | [Dọc](dang-mo-tablet-doc.png)   | [Ngang](dang-mo-tablet-ngang.png)   |
| Địa chỉ không tồn tại | [Edge](duong-dan-desktop.png) | [Cảm ứng](duong-dan-mobile.png) | —                | [Dọc](duong-dan-tablet-doc.png) | [Ngang](duong-dan-tablet-ngang.png) |
| Lỗi tải trang         | [Edge](tai-lai-desktop.png)   | [Cảm ứng](tai-lai-mobile.png)   | —                | [Dọc](tai-lai-tablet-doc.png)   | [Ngang](tai-lai-tablet-ngang.png)   |
| Không tìm thấy đề     | [Edge](thieu-de-desktop.png)  | [Cảm ứng](thieu-de-mobile.png)  | —                | [Dọc](thieu-de-tablet-doc.png)  | [Ngang](thieu-de-tablet-ngang.png)  |
