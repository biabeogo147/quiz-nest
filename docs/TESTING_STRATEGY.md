# Chiến lược kiểm thử

Xem [ma trận A–H và bằng chứng Phase 10.5](CROSS_DEVICE_VALIDATION.md) để chạy lại kiểm thử đồng bộ và phân biệt mô phỏng với Drive thật.

Đây là kế hoạch test cho các phase triển khai. Kiểm tra tài liệu và fixture ở Phase 00 không thay thế việc chạy parser, trình duyệt hoặc Drive thật.

## Hợp đồng fixture

| File | Kỳ vọng theo thứ tự nguồn |
|---|---|
| [single-choice](../fixtures/single-choice.md) | 1 câu, Q001=B, tối đa 1 |
| [multiple-choice](../fixtures/multiple-choice.md) | 1 câu, QFilter={zero,two,four}, tối đa 2, bỏ qua Q999 trong code |
| [reading-group](../fixtures/reading-group.md) | G001 chứa Q003=B, Q004={A,B}, tối đa 2 |
| [mixed-quiz](../fixtures/mixed-quiz.md) | Q009=A, GSales gồm Q002={tue,wed} và Q007=A, rồi Q001={A,C}, tối đa 5 |
| [vietnamese-quiz](../fixtures/vietnamese-quiz.md) | QVuon=dung, tối đa 3, giữ dấu và cả hai kiểu math |
| [invalid-quiz](../fixtures/invalid-quiz.md) | Chặn nhập. Q001 E_SINGLE_MANY, Q002 E_NO_CORRECT, Q003 E_OPTIONS, Q004 E_ASSET_MISSING và E_DUP_ID cho A thứ hai, G001 E_EMPTY_GROUP |

Vitest tạo biến thể trong bộ nhớ. Đổi version thành "2.0" phải chỉ ra E_VERSION. Đổi H3 câu con thành H4 gây E_STRUCTURE. Thử lặp Q giữa hai nhóm, G trùng, ID sai, single không đánh đúng, YAML trùng khóa, option trống, fence chưa đóng, ảnh ../, HTML script, BOM, CRLF, dấu tiếng Việt tổ hợp. Thêm PNG hợp lệ trong test import để kiểm tra manifest, offline và xuất lại đúng bytes. Thử đổi tên, đổi nhóm và hoán vị vẫn giữ ID. Kiểm dòng/cột chẩn đoán.

## Theo lớp

- Vitest domain (P3–P6) dùng clock và random xác định. Kiểm đúng tập, thiếu/thừa/trống, điểm trọng số, thứ tự nhóm, click nộp hai lần, pause/ẩn tab, tính delta sau resume, thay đổi giờ hệ thống và các mốc lịch ôn 1, 3, 6, 180, reset.
- Integration Dexie trong browser (P1–P8) kiểm rollback khi hết quota, migration lỗi và mở tab cũ, transaction ghi log cùng outbox, crash sau commit, lease hết hạn, staging thiếu ảnh, khôi phục từ log, không trộn account.
- Sync mock (P4–P8) dùng RemoteStore giả, ít nhất hai DB độc lập. Hoán vị batch, lặp ba lần, làm mất ACK, trả 401/403/429/5xx, ngắt giữa trang, thiếu cha, corrupt digest, schema lạ, delete đối đầu edit, resolve đồng thời. So projection chuẩn hóa sau khi cả hai nhận cùng tập event, bỏ qua state thiết bị. Không tăng số attempt, elapsedMs hay streak do retry. Không có event phản hồi vô hạn.
- Playwright (P1–P8) chạy production preview có service worker qua Chromium và WebKit. Cache online, tắt mạng, reload, nhập đề, làm dở, đóng/mở lại, nộp, xem lịch sử và ôn tập. Dùng context riêng cho hai máy. Kiểm keyboard, zoom, responsive, offline không gọi GIS và token không xuất hiện trong storage, cache hay log.

## Ma trận đồng bộ bắt buộc

Chạy từng dòng với mock và chạy lại trên Drive thật trước khi nghiệm thu tích hợp. Đổi vai thiết bị để kiểm hai chiều.

| Ca | Thao tác và điều kiện đạt |
|---|---|
| S1 | A shuffle, trả lời, chuyển câu, pause rồi gửi. B tiếp tục đúng revision, vị trí, thời gian và hai mảng thứ tự, gửi tiếp để A thấy thay đổi. |
| S2 | A và B offline mở hai phiên cùng đề và nộp. Hai attempt còn nguyên, đếm đúng hai lần. |
| S3 | Cùng head 40 giây, hai nhánh 48/52 giây. Cả hai máy thấy conflict, giữ cả hai không nhân đôi thời gian. Thử thêm submit/submit và submit/edit. |
| S4 | Sửa đáp án, thay ảnh, đảo thứ tự rồi xóa đề. Lịch sử và phiên cũ vẫn đọc revision cũ, không tự chấm lại. |
| S5 | Cài mới, ngắt giữa restore rồi retry. Kiểm đủ 13 nhóm trong [yêu cầu](PRODUCT_REQUIREMENTS.md), tombstone không hồi sinh, deviceId mới. |
| S6 | Guest có đề trùng ID. Từ chối nhập không upload. Nhập hai lần sau xác nhận không nhân đôi. |
| S7 | Đổi A sang B lúc upload, callback cũ về muộn. B không có event của A, quay lại A gửi tiếp được. |

## Kiểm chứng thật và báo cáo

Dùng tài khoản thử nghiệm được cấp phép, dữ liệu tự tạo, hai tài khoản cho S7. Xác nhận OAuth chỉ xin drive.file và drive.appdata theo [quy trình thử Drive](GOOGLE_DRIVE_SETUP.md), đọc đúng định danh, phân trang, kiểm file Markdown/JSON/ảnh, mất mạng, hết hạn, thu hồi quyền và reconnect. Kiểm cài đặt và chạy offline trên Windows Edge/Chrome, Android Chrome, iOS Safari thêm vào màn hình chính. WebKit giả lập không thay điện thoại thật. Báo riêng version trình duyệt, thiết bị, ca đạt, lỗi và ca chưa chạy, không lưu bí mật trong bằng chứng. Lint, typecheck strict, unit, integration/E2E liên quan và build phải có kết quả trước khi kết luận phần tương ứng đã hoàn thành.
