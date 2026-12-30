# Quiz Studio Markdown v1.0

Một tệp UTF-8 cho một deck. Các ảnh đi kèm có đường dẫn tương đối. Tác giả hoặc AI có thể sao chép [mẫu hỗn hợp](../fixtures/mixed-quiz.md) và giữ nguyên dấu phân cách, dòng trống và cấp heading.

Chấp nhận đuôi .md hoặc .markdown. Khi xuất mới dùng UTF-8 không BOM và LF. Mẫu yêu cầu dùng schema_version và id bắt buộc. Với bản nháp dùng version hoặc thiếu id, hướng dẫn tác giả đổi tên khóa và bổ sung ID một lần trước khi nhập. Không lấy tên tệp làm ID.

## Cú pháp tối thiểu

```markdown
---
schema_version: "1.0"
id: math-day
title: Toán mỗi ngày
---

## Q001
type: single

Số nào chia hết cho 3?

- [ ] A. 4
- [x] B. 6

### Explanation

Vì $6 = 3 \times 2$.
```

## Định danh

- Deck ID khớp `^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$`, duy nhất trong không gian dữ liệu. Heading câu và nhóm lần lượt dùng `^Q[A-Za-z0-9_-]{1,127}$` và `^G[A-Za-z0-9_-]{1,127}$`, duy nhất toàn deck kể cả giữa các nhóm. Option ID khớp `^[A-Za-z][A-Za-z0-9_-]{0,63}$`, duy nhất trong câu. Phân biệt hoa thường, không bỏ số 0 đầu.
- Q001 và A là khóa do tác giả đặt, không phải số câu hay nhãn đáp án. Khi đổi tên, đổi file, di chuyển giữa nhóm hoặc đảo thứ tự, mang nguyên ID theo nội dung. UI tính số câu 1…n và nhãn A, B… từ vị trí hiện tại. Ví dụ sau shuffle, đáp án B ở vị trí 1 hiện là A, lưu B. Không suy ID từ văn bản, hash hoặc vị trí.
- Khi tạo mới, có thể sinh UUID với tiền tố Q, G hoặc O tương ứng. Không tái sử dụng ID đã xóa cho nội dung khác. Đổi ID có nghĩa xóa và thêm mới, cần xem diff trước khi nhập. Không tự nối lịch sử bằng so khớp tiêu đề. Khi deck ID đã tồn tại, bytes giống thì bỏ qua nếu cùng manifest, còn lại yêu cầu chọn revision mới, bản sao với deck ID mới hoặc hủy.

## Phân tích theo thứ tự

1. Giữ bytes gốc cho đồng bộ. Bỏ một BOM đầu và quy CRLF/CR về LF khi đọc, giữ ánh xạ vị trí. Dòng đầu và dòng kết front matter là `---` ở cột 1. YAML 1.2 an toàn, đúng một mapping, không key trùng, tag tùy biến, alias hay merge. Bắt buộc schema_version chuỗi "1.0", id và title chuỗi không rỗng. Tùy chọn subject chuỗi không rỗng, tags mảng chuỗi. Trim rồi loại tags trùng chính xác, không nhận tag rỗng. Khóa ngoài schema chỉ được phép nếu bắt đầu bằng x-, giữ nguyên nhưng bỏ qua về ngữ nghĩa.
2. Dùng Unified/Remark với front matter, GFM (task list, table) và math. Chỉ xét node con trực tiếp của root cho cấu trúc. Dùng offset nguồn để kiểm tra heading ATX nguyên dòng không markup, không dấu # đóng. Không tách toàn văn bằng regex. Sau YAML phải có ít nhất một khối H2. Không cho văn bản tự do trước H2 đầu tiên.
3. H2 là `## Qid` hoặc `## Gid` theo quy tắc ID. Mỗi khối kết thúc trước H2 tiếp hoặc EOF. Ngay dòng sau heading ID là một đoạn metadata bắt đầu bằng `type: single`, `type: multiple` hoặc `type: group` phù hợp ID. Đọc nguồn đoạn cho tới dòng trống bắt buộc, dạng YAML mapping phẳng mỗi dòng một khóa. Câu cho phép thêm tags dạng mảng inline, difficulty thuộc easy/medium/hard và points là số nguyên 1…1000 mặc định 1. Nhóm chỉ có type. Áp dụng quy tắc YAML và x- như trên.
4. Nhóm phải có `### Passage` ngay sau metadata, nội dung chung không rỗng rồi một hay nhiều H3 ID câu. H3 câu kết thúc trước H3 câu kế hoặc khi hết nhóm. Không lồng nhóm. Mỗi câu tự khai báo single hoặc multiple. Passage không tính điểm. Xem [nhóm đọc hiểu](../fixtures/reading-group.md).
5. Câu gồm metadata, đề không rỗng, đúng một danh sách lựa chọn, rồi tùy chọn phần Explanation không rỗng. Dùng `### Explanation` cho câu H2, `#### Explanation` cho câu trong nhóm. Mọi heading root H1–H4 ngoài cấu trúc trên là lỗi. H5–H6 dùng cho nội dung. Tách các khối nội dung bằng dòng trống.
6. Danh sách lựa chọn là unordered list root có task item, chỉ dùng dòng đầu dạng `- [ ] ID. nội dung` hoặc `- [x] ID. nội dung` ở cột 1, chấp nhận X. Mỗi item có đúng một paragraph, ID và dấu chấm cách nội dung bằng một dấu cách ASCII. Đọc checked từ AST, kiểm tra prefix nguồn và bỏ prefix ID trước khi render. Cho phép inline Markdown và ảnh. Ít nhất hai lựa chọn không rỗng, không trộn bullet thường. Single đúng một, multiple đúng ít nhất một. Không có nội dung sau list trước Explanation hoặc ranh giới câu. Cấm task list root ở các phần khác.
7. Đề, passage và giải thích hỗ trợ Markdown, bảng GFM, fenced code đóng cùng loại dấu với độ dài ít nhất bằng dấu mở, toán inline $…$ và block $$ trên dòng riêng. Nội dung code là literal, kể cả heading mẫu. Chặn fence chưa đóng, toán không đóng hoặc KaTeX không hợp lệ. Dấu đô tiền tệ viết `\$`. Không cho raw HTML hoặc URL thực thi. Ảnh dùng inline `![mô tả](images/chart.png)`, alt không rỗng, chỉ PNG/JPEG/WebP theo bytes và đuôi file, không URL ngoài, query, fragment, backslash, đường dẫn tuyệt đối hoặc segment . hay .. kể cả sau giải mã percent một lần. Tra đường dẫn UTF-8 đã giải mã, chuẩn NFC, phân biệt hoa thường từ thư mục deck. Từ chối trùng đường dẫn chuẩn hóa. Không tự tải tài nguyên mạng.
8. Validate schema và tham chiếu trước khi ghi. Markdown thông thường có thể được parser coi là text, chỉ báo lỗi với vi phạm grammar trên. Không suy đoán checkbox hoặc sửa đáp án.

## Chẩn đoán

Trả danh sách theo dòng, cột (bắt đầu 1), mã, ID liên quan, thông báo và gợi ý. Lỗi chặn nhập toàn deck, cho phép xem trước. Nếu header/version sai dừng đọc thân. Nếu sai một khối, tiếp tục tại heading hợp lệ tiếp theo. Không báo số đáp án đúng khi chưa có list hợp lệ.

| Mã | Điều kiện và vị trí |
|---|---|
| E_HEADER / E_VERSION | UTF-8, YAML hoặc trường bắt buộc sai / schema_version không được hỗ trợ |
| E_ID / E_DUP_ID | ID sai mẫu / lặp trong phạm vi, trỏ lần sau kèm dòng gốc |
| E_STRUCTURE | Sai cấp, thứ tự, metadata, nội dung rỗng, fence, math, list hoặc thiếu câu toàn deck |
| E_OPTIONS | Thiếu list hoặc dưới hai lựa chọn, trỏ heading câu |
| E_NO_CORRECT | Không đánh dấu đúng ở single hay multiple, trỏ heading câu |
| E_SINGLE_MANY | Single có hơn một lựa chọn đúng, trỏ heading câu |
| E_EMPTY_GROUP | Không có câu con, trỏ heading nhóm |
| E_UNSAFE / E_ASSET_MISSING | Cú pháp không an toàn hoặc ảnh không tìm thấy, trỏ node nguồn |

Ví dụ riêng cho [single](../fixtures/single-choice.md), [multiple](../fixtures/multiple-choice.md), [tiếng Việt](../fixtures/vietnamese-quiz.md) và [lỗi](../fixtures/invalid-quiz.md). Ma trận kỳ vọng nằm trong [chiến lược kiểm thử](TESTING_STRATEGY.md). Thay đổi ngữ nghĩa phải tăng version và có bộ đọc hoặc migration rõ ràng.
