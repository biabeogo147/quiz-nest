# 09 · Kiểm tra đồng bộ và thử lại

[Đối chiếu Stitch v2](../../handoff/STITCH_V2_GAPS.md) · [Bản đồ gốc](../../handoff/FLOW_INDEX.md) · **Extended** · [S0 · Cài đặt](../../tham-khao/c_i_t_desktop_quiznest/screen.png) / [mobile](../../tham-khao/c_i_t_mobile_quiznest/screen.png) / [tablet dọc](../../tham-khao/c_i_t_tablet_quiznest/screen.png) / [tablet ngang](../../tham-khao/c_i_t_tablet_ngang_quiznest/screen.png)

**Mục tiêu** — Biết khi nào có thể đổi máy an toàn.

**Các bước** — Lưu trên máy → mở Đồng bộ trong Cài đặt → xem số chờ và lần gần nhất → đồng bộ ngay, thử lại hoặc cấp lại quyền → đối chiếu trên máy kia.

**Hành vi và trạng thái cần giữ** — Đồng bộ đề, ảnh, bài dở, đáp án, thứ tự, thời gian, kết quả, dấu, lịch ôn và cài đặt chung. Trên máy mới cần chờ tải đủ trước khi học offline.

**Đối chiếu Stitch** — Mẫu có thao tác đồng bộ. Thiếu chưa từng chạy, offline, đang gửi hoặc nhận, còn chờ, hết quyền, thiếu tệp, lỗi, xung đột và hoàn tất.

**Điểm vướng hiện tại** — 0 chờ vẫn có thể thiếu tệp. Đã lưu trên máy không đảm bảo thiết bị khác đã nhận.

- Windows — Đọc trạng thái sau khi đổi tab. Tránh chạy lại khi đang bận.
- Android — Kiểm tra lại khi trở về ứng dụng hoặc có mạng, không hứa đồng bộ liên tục khi chạy nền.
- Tablet — Dọc — đọc trọn thông báo lỗi và số thay đổi chờ. Ngang — kiểm tra thao tác thử lại trong vùng cuộn.

## Ảnh hiện trạng · kết nối Google mô phỏng

| Cảnh                 | Windows                                                   | Edge mobile mô phỏng                                        | Emulator Android | Tablet dọc (Edge)                                           | Tablet ngang (Edge)                                             |
| -------------------- | --------------------------------------------------------- | ----------------------------------------------------------- | ---------------- | ----------------------------------------------------------- | --------------------------------------------------------------- |
| Cần cấp lại quyền    | [Edge](cap-lai-desktop.png)     | [Cảm ứng](cap-lai-mobile.png)     | —                | [Dọc](cap-lai-tablet-doc.png)     | [Ngang](cap-lai-tablet-ngang.png)     |
| Đã đồng bộ           | [Edge](thieu-mot-phan/hoan-tat-desktop.png)    | [Cảm ứng](thieu-mot-phan/hoan-tat-mobile.png)    | —                | [Dọc](thieu-mot-phan/hoan-tat-tablet-doc.png)    | [Ngang](thieu-mot-phan/hoan-tat-tablet-ngang.png)    |
| Ngoại tuyến, còn chờ | [Edge](thieu-mot-phan/ngoai-tuyen-desktop.png) | [Cảm ứng](thieu-mot-phan/ngoai-tuyen-mobile.png) | —                | [Dọc](thieu-mot-phan/ngoai-tuyen-tablet-doc.png) | [Ngang](thieu-mot-phan/ngoai-tuyen-tablet-ngang.png) |
| Thiếu tệp đề         | [Edge](thieu-tep-desktop.png)   | [Cảm ứng](thieu-tep-mobile.png)   | —                | [Dọc](thieu-tep-tablet-doc.png)   | [Ngang](thieu-tep-tablet-ngang.png)   |
