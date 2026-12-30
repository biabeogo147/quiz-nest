# Quiz Markdown Specification v1.0 (Bản dự thảo)

Tài liệu này đặc tả định dạng tệp Markdown chuẩn cho **Quiz Studio** theo triết lý **Markdown-first** và **Local-first**: dễ đọc, dễ viết bằng mọi trình soạn thảo (Obsidian, VS Code, ChatGPT, Notion...) và dễ phân tích nhất quán bởi chương trình mà không phụ thuộc vào nền tảng ứng dụng.

---

## 1. Nguyên tắc thiết kế

1. **Con người đọc được ngay (Human-readable):** Mở tệp `.md` bằng trình soạn thảo bất kỳ đều hiểu ngay câu hỏi, lựa chọn và đáp án đúng (qua ký hiệu `[x]`).
2. **Độc lập công nghệ (Tool-agnostic):** Không dùng cú pháp độc quyền khó nhớ; tận dụng chuẩn CommonMark + GFM (Task List, Table, Fenced Code) và YAML Front Matter.
3. **Tách biệt Đề thi & Lịch sử (ID-first):** Mọi câu hỏi đều có mã định danh (`ID`) ổn định để ứng dụng lưu lịch sử ôn tập, thống kê sai/đúng và phát hiện nội dung thay đổi khi người dùng cập nhật tệp `.md`.
4. **Mở rộng an toàn (Forward-compatible):** Cấu trúc `type:` cho phép bổ sung các dạng câu hỏi mới ở v1.1+ mà không làm hỏng bộ đề v1.0.

---

## 2. Cấu trúc tổng thể của tệp `.md`

- **Mã hóa:** UTF-8 (không BOM), hỗ trợ cả xuống dòng `LF` (`\n`) và `CRLF` (`\r\n`).
- **Phần mở rộng:** `.md` hoặc `.markdown`.
- **Bố cục tệp:**
  1. **YAML Front Matter** ở đầu tệp (bắt buộc).
  2. **Danh sách các khối câu hỏi / nhóm câu hỏi** phân tách bởi heading cấp 2 (`##`).

---

## 3. Thông tin bộ đề (YAML Front Matter)

Đặt ở đầu tệp, kẹp giữa hai dòng `---`.

```yaml
---
version: "1.0"
id: english-practice-01
title: Đề ôn tập số 01
subject: Tiếng Anh
description: Đề luyện tập tổng hợp ngữ pháp và đọc hiểu
duration: 45
tags: [english, practice, ielts]
shuffle_questions: false
shuffle_options: false
---
```

### Bảng thuộc tính Front Matter

| Trường | Bắt buộc | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :---: | :--- | :--- | :--- |
| `version` | Có | String (`"1.0"`) | `"1.0"` | Phiên bản đặc tả Markdown đang sử dụng. |
| `title` | Có | String | — | Tên hiển thị của bộ đề trong thư viện. |
| `id` | Không | String (slug) | Tự sinh từ tên tệp | Định danh ổn định của bộ đề (tránh trùng khi đổi tên tệp). |
| `subject` | Không | String | `"Chung"` | Môn học hoặc chủ đề chính để phân loại. |
| `description` | Không | String | `""` | Mô tả ngắn về mục tiêu hoặc phạm vi bộ đề. |
| `duration` | Không | Number (phút) | `0` | Thời gian gợi ý cho chế độ Thi thử (`0` = không giới hạn). |
| `tags` | Không | Array of String | `[]` | Thẻ phân loại để lọc và tìm kiếm. |
| `shuffle_questions` | Không | Boolean | `false` | Gợi ý mặc định có xáo trộn thứ tự câu hỏi hay không. |
| `shuffle_options` | Không | Boolean | `false` | Gợi ý mặc định có xáo trộn thứ tự đáp án hay không. |

---

## 4. Định danh & Phát hiện thay đổi (ID & Hashing)

- Mỗi câu hỏi độc lập hoặc nhóm câu hỏi bắt đầu bằng **Heading 2 (`##`)** theo định dạng:
  - Câu hỏi đơn lẻ: `## Q001` (hoặc `## <ID>`, ví dụ `## IEL-R1-01`).
  - Nhóm câu hỏi: `## G001`.
- **Quy tắc ID:**
  - Chỉ chứa chữ cái, số, gạch ngang `-` hoặc gạch dưới `_` (không chứa khoảng trắng).
  - **Duy nhất trong phạm vi một tệp bộ đề.**
- **Tách dữ liệu làm bài:**
  - Ứng dụng lưu kết quả theo cặp `(deck_id, question_id)`.
  - Khi người dùng sửa tệp `.md` và nhập lại, parser tính mã băm (hash) cho nội dung câu hỏi + đáp án để giữ nguyên lịch sử ôn tập cho những câu không đổi, và đánh dấu cần ôn lại (hoặc thông báo) nếu câu hỏi/đáp án đã thay đổi.

---

## 5. Ba cấu trúc câu hỏi cốt lõi (v1.0)

Ngay dưới heading `## <ID>` là khối **metadata dạng `key: value`** (mỗi thuộc tính một dòng, kết thúc bằng một dòng trống trước nội dung câu hỏi).

### 5.1. Loại 1 — Trắc nghiệm một đáp án (`single`)

Người dùng chỉ được chọn **1 đáp án đúng duy nhất**.

```markdown
## Q001
type: single

What is the capital of France?

- [ ] A. London
- [x] B. Paris
- [ ] C. Rome
- [ ] D. Berlin

> explanation: Paris is the capital of France.
```

### 5.2. Loại 2 — Trắc nghiệm nhiều đáp án (`multiple`)

Người dùng phải chọn **tất cả các đáp án đúng** (có ít nhất 1 đáp án `[x]`).

```markdown
## Q002
type: multiple

Which of the following are prime numbers?

- [x] A. 2
- [ ] B. 4
- [x] C. 5
- [x] D. 7

> explanation: 2, 5 and 7 are prime numbers.
```

### 5.3. Loại 3 — Nhóm câu hỏi chung dữ kiện (`group`)

Dùng cho bài đọc hiểu (Reading), bài nghe, hoặc chùm câu hỏi dùng chung bảng biểu/hình ảnh.

- Nhóm bắt đầu bằng `## <GroupID>` với `type: group` (có thể kèm `title:`).
- Phần dữ kiện chung đặt dưới heading cấp 3: `### Passage` (hoặc `### Context`).
- Các câu hỏi con đặt dưới heading cấp 3: `### <QuestionID>`, có `type:` riêng (`single` hoặc `multiple`).
- **Quy tắc xáo trộn:** Khi bật chế độ xáo trộn câu hỏi, ứng dụng **giữ nguyên các câu hỏi con đi cùng khối `group`** (chỉ xáo trộn vị trí của cả khối `group` so với các câu/nhóm khác, hoặc xáo trộn nội bộ nếu cần).

```markdown
## G001
type: group
title: Reading Passage 1

### Passage

Bees play an important role in ecosystems.
They help pollinate many species of plants.

### Q003
type: single

What is the main topic of the passage?

- [x] A. The importance of bees
- [ ] B. The life of birds
- [ ] C. The growth of trees

### Q004
type: multiple

Which statements are supported by the passage?

- [x] A. Bees help with pollination.
- [x] B. Bees are important to ecosystems.
- [ ] C. Bees cannot fly.
```

---

## 6. Quy chuẩn Đáp án, Giải thích & Tùy chọn

### 6.1. Cú pháp lựa chọn (Options)
- Dùng GFM Task List: `- [ ]` (sai) và `- [x]` hoặc `- [X]` (đúng).
- **Nhãn đáp án (`A.`, `B.`, `C.`...):** Khuyến khích ghi rõ để dễ đọc trong tệp nguồn. Khi ứng dụng bật chế độ **xáo trộn đáp án**, parser sẽ tách phần tiền tố `A. ` / `B. ` và tự đánh lại nhãn `A, B, C, D` theo thứ tự mới hiển thị trên màn hình.

### 6.2. Giải thích & Gợi ý (Blockquote Metadata)
Đặt sau danh sách đáp án:
- `> explanation: ...` — Giải thích đáp án (hỗ trợ nhiều dòng bằng cách tiếp tục dấu `>` ở các dòng sau).
- `> hint: ...` — Gợi ý nhỏ cho người học trước khi kiểm tra đáp án (tùy chọn).

```markdown
> explanation: Dòng 1 của giải thích.
> Dòng 2 hỗ trợ **in đậm**, `code` hoặc công thức $E = mc^2$.
```

### 6.3. Thuộc tính câu hỏi tùy chọn
Ngoài `type:`, phần metadata dưới heading câu hỏi có thể chứa:
- `difficulty: easy | medium | hard`
- `tags: [grammar, tense]`
- `points: 1`

---

## 7. Nội dung phong phú (Rich Content)

Trong đề bài, dữ kiện `### Passage`, đáp án và `explanation` đều hỗ trợ:
1. **Công thức toán (LaTeX):** Inline `$...$` và block `$$...$$` (hiển thị qua KaTeX).
2. **Đoạn mã nguồn:** Fenced code blocks ```` ```language ```` có tô màu cú pháp.
3. **Bảng biểu:** Bảng Markdown chuẩn GFM.
4. **Hình ảnh:** `![alt](./assets/hinh-1.png)` hoặc URL `https://...`.
   - *Lưu ý triển khai:* Với PWA local-first, nếu người dùng nhập 1 tệp `.md` đơn lẻ, hình ảnh nên dùng URL hoặc đường dẫn tương đối khi nhập cả thư mục (File System Access / ZIP).

---

## 8. Quy tắc Kiểm tra hợp lệ (Parser Validation)

Khi nhập tệp Markdown, Parser phân loại lỗi thành 2 mức:

| Mức độ | Điều kiện phát hiện | Hành động của ứng dụng |
| :--- | :--- | :--- |
| **Error (Chặn nhập)** | Thiếu `title` trong Front Matter; trùng `ID` câu hỏi; `single` có `0` hoặc `> 1` đáp án `[x]`; `multiple` có `0` đáp án `[x]`; `group` không có câu hỏi con nào. | Báo rõ số dòng và lý do để người dùng sửa trước khi lưu. |
| **Warning (Cho phép nhập)** | Thiếu `explanation`; câu hỏi chỉ có `< 2` lựa chọn; nhãn `A, B, C` không liên tục. | Hiển thị cảnh báo nhẹ, vẫn cho phép nhập bộ đề. |

---

## 9. Lộ trình mở rộng (v1.1+)

Các dạng câu hỏi dự kiến bổ sung ở phiên bản sau (Parser v1.0 nhận diện `type` chưa hỗ trợ sẽ báo cảnh báo an toàn thay vì lỗi toàn bộ tệp):

| `type` | Dạng câu hỏi | Ghi chú cấu trúc dự kiến |
| :--- | :--- | :--- |
| `boolean` | Đúng / Sai | Tương tự `single` với 2 lựa chọn True / False |
| `classification` | True / False / Not Given | Phổ biến cho IELTS Reading |
| `matching` | Nối các cặp đáp án | Danh sách cặp `- A => 1` |
| `fill_blank` | Điền vào chỗ trống | Dùng placeholder `{{blank}}` trong đề bài |
| `short_answer` | Trả lời ngắn | Danh sách các đáp án chấp nhận được |
| `ordering` | Sắp xếp theo thứ tự | Danh sách đánh số `1.`, `2.`, `3.` |
