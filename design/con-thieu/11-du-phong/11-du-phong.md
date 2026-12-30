# 11 · Bảo vệ dữ liệu trên máy

[Đối chiếu Stitch v2](../../handoff/STITCH_V2_GAPS.md) · [Bản đồ gốc](../../handoff/FLOW_INDEX.md) · **Extended** · [S0 · Cài đặt](../../tham-khao/c_i_t_desktop_quiznest/screen.png) / [mobile](../../tham-khao/c_i_t_mobile_quiznest/screen.png) / [tablet dọc](../../tham-khao/c_i_t_tablet_quiznest/screen.png) / [tablet ngang](../../tham-khao/c_i_t_tablet_ngang_quiznest/screen.png)

**Mục tiêu** — Sao lưu, phục hồi và cập nhật mà vẫn giữ được bài.

**Các bước** — Cài đặt → xem dung lượng và lưu bền → xuất hoặc chọn bản sao đáng tin → xác nhận nhập → kiểm tra kết quả. Trên web có hướng dẫn cài và cập nhật khi an toàn.

**Hành vi và trạng thái cần giữ** — Bản sao không mã hóa. Giữ cảnh báo gần đầy, quyền lưu bị từ chối, không hỗ trợ, đang xử lý, sai hồ sơ, tệp hỏng và thay đổi xóa trong bản nhập. Bảo vệ phiên khi cập nhật.

**Đối chiếu Stitch** — Mẫu có sao lưu. Thiếu nhập lại, giới hạn bộ nhớ, lỗi và cập nhật bị chặn bởi tab khác hoặc bài đang làm.

**Điểm vướng hiện tại** — Tệp xuất chưa chắc đã được người dùng lưu. Nhập lại có thể ảnh hưởng dữ liệu trên Drive.

- Windows — Tải hoặc chọn tệp, kiểm tra tab khác trước khi lưu và cập nhật.
- Android — Chọn tệp và chia sẻ qua hệ thống, không dùng hướng dẫn cài web cho APK.
- Tablet — Dọc — đọc cảnh báo trước khi nhập. Ngang — kiểm tra vùng chọn tệp và phản hồi phục hồi khi chiều cao hạn chế.

## Ảnh hiện trạng

| Cảnh              | Windows                                                 | Edge mobile mô phỏng                                 | Emulator Android                                  | Tablet dọc (Edge)                                         | Tablet ngang (Edge)                                           |
| ----------------- | ------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| Có bản cập nhật   | [Edge](cap-nhat-desktop.png) | —                                                    | —                                                 | [Dọc](cap-nhat-tablet-doc.png) | [Ngang](cap-nhat-tablet-ngang.png) |
| Bản sao bị lỗi    | [Edge](loi-desktop.png)      | [Cảm ứng](loi-mobile.png) | —                                                 | [Dọc](loi-tablet-doc.png)      | [Ngang](loi-tablet-ngang.png)      |
| Lưu trên thiết bị | [Edge](thieu-mot-phan/luu-desktop.png)      | [Cảm ứng](thieu-mot-phan/luu-mobile.png) | [APK](thieu-mot-phan/luu-android.png) | [Dọc](thieu-mot-phan/luu-tablet-doc.png)      | [Ngang](thieu-mot-phan/luu-tablet-ngang.png)      |
