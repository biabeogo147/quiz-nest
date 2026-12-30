# 09 · Kiểm tra đồng bộ và thử lại

[Bản đồ](../FLOW_INDEX.md) · **Extended** · [S0 · Cài đặt](../../tham-khao/c_i_t_desktop_quiznest/screen.png) / [mobile](../../tham-khao/c_i_t_mobile_quiznest/screen.png) / [tablet dọc](../../tham-khao/c_i_t_tablet_quiznest/screen.png) / [tablet ngang](../../tham-khao/c_i_t_tablet_ngang_quiznest/screen.png)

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
| Cần cấp lại quyền    | [Edge](../screenshots/09-dong-bo/cap-lai-desktop.png)     | [Cảm ứng](../screenshots/09-dong-bo/cap-lai-mobile.png)     | —                | [Dọc](../screenshots/09-dong-bo/cap-lai-tablet-doc.png)     | [Ngang](../screenshots/09-dong-bo/cap-lai-tablet-ngang.png)     |
| Đã đồng bộ           | [Edge](../screenshots/09-dong-bo/hoan-tat-desktop.png)    | [Cảm ứng](../screenshots/09-dong-bo/hoan-tat-mobile.png)    | —                | [Dọc](../screenshots/09-dong-bo/hoan-tat-tablet-doc.png)    | [Ngang](../screenshots/09-dong-bo/hoan-tat-tablet-ngang.png)    |
| Ngoại tuyến, còn chờ | [Edge](../screenshots/09-dong-bo/ngoai-tuyen-desktop.png) | [Cảm ứng](../screenshots/09-dong-bo/ngoai-tuyen-mobile.png) | —                | [Dọc](../screenshots/09-dong-bo/ngoai-tuyen-tablet-doc.png) | [Ngang](../screenshots/09-dong-bo/ngoai-tuyen-tablet-ngang.png) |
| Thiếu tệp đề         | [Edge](../screenshots/09-dong-bo/thieu-tep-desktop.png)   | [Cảm ứng](../screenshots/09-dong-bo/thieu-tep-mobile.png)   | —                | [Dọc](../screenshots/09-dong-bo/thieu-tep-tablet-doc.png)   | [Ngang](../screenshots/09-dong-bo/thieu-tep-tablet-ngang.png)   |
