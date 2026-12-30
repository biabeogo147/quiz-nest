# Google Drive · Cấu hình và kiểm thử

**Bản cá nhân 1.0.0** — Người đã kết nối thành công trên 0.3.1 giữ nguyên project và các client. Khi tự build Android bằng khóa khác, đăng ký SHA-1 của đúng chứng thư mới. Web client dùng origin cố định http://127.0.0.1:4173. Bỏ qua cấu hình iOS trong đợt này.

## Chọn đối tượng trước khi tạo client

- **Một người** — Nếu Console cho phép Personal khi tạo ứng dụng mới, chỉ tài khoản tạo ứng dụng được cấp quyền. Bạn bè dùng tài khoản khác không đăng nhập được. Không có hạn 7 ngày của Testing. Không thể chuyển qua lại giữa Personal và External. Giữ nguyên project đang chứa dữ liệu.
- **Nhóm nhỏ** — Dùng External → Testing, thêm từng email vào Test users (tối đa 100). Với quyền Drive, sau 7 ngày cần cấp quyền lại. Đây là thời hạn ủy quyền thử nghiệm, access token có thể hết hạn sớm hơn. Mỗi người có Drive riêng. [Quy định Audience của Google](https://support.google.com/cloud/answer/15549945?hl=en).
- **Tự thiết lập** — Mỗi người có thể tạo project riêng, Web client riêng, tự build và ký mobile với client tương ứng. Chỉ tạo client trong cùng project cho tất cả thiết bị của một người. Không giả định APK của người khác truy cập được project mới. Không chuyển project để sửa lỗi đăng nhập. Xem [phục hồi](RECOVERY_GUIDE.md).
- **Kiểm tra** — Dùng một đề thử và phiên dở trên máy A, đợi hết thay đổi chờ. Trên B kiểm tra ảnh, đáp án và vị trí. Nộp ở B và kiểm tra đúng một kết quả trên A. Nếu thiếu dữ liệu, giữ máy nguồn và kiểm tra tài khoản, project, quyền và chữ ký.

## Cấu hình theo nền tảng

**iOS từ 10.4** — Tạo client iOS theo bundle ID và dùng [xcconfig cục bộ](IOS.md#oauth-tùy-chọn). Google Sign-In quản lý thông tin xác thực trong Keychain. Cần kiểm chứng bằng ứng dụng đã ký.

**Android từ 10.3** — [Đăng ký package và SHA-1 theo khóa ký](ANDROID.md#oauth-android) trong cùng project với web. Các bước GIS và Picker dưới đây chỉ áp dụng cho trình duyệt.

**Windows portable từ 10.2** — Đăng ký `http://127.0.0.1:4173` làm Authorized JavaScript origin của Web client. Không thay 127.0.0.1 bằng localhost khi chuyển bản. Đặt Client ID công khai theo [hướng dẫn Windows](WINDOWS.md). Bản ZIP không dùng .env.local. Không lưu client_secret trong thư mục phân phối. Nếu quyền hết hạn hoặc bị thu hồi, vào Cài đặt, chọn Kết nối lại hoặc Cấp lại quyền, chọn đúng tài khoản và kiểm tra hàng chờ. Token chỉ ở RAM. Việc tải được GIS chưa xác nhận quyền Drive.

Ứng dụng dùng Google Identity Services (GIS) cho trình duyệt và Drive REST v3. Chế độ khách hoạt động khi cả ba biến Google để trống. Từ Phase 06, kết nối sẽ tự đồng bộ dữ liệu của tài khoản. Dữ liệu khách chỉ được sao chép sau khi chọn Nhập dữ liệu khách và xác nhận. Không dùng tài khoản chính hoặc hồ sơ có dữ liệu riêng tư để thử. Kiểm tra kết nối chỉ đọc thông tin tài khoản.

## Cấu hình Google Cloud

1. Tạo hoặc chọn dự án riêng cho môi trường thử nghiệm trong [Google Cloud Console](https://console.cloud.google.com/). Bật **Google Drive API** trong APIs & Services. Nếu dùng Picker, bật thêm **Google Picker API** trong cùng dự án.
2. Trong Google Auth Platform, cấu hình Branding với tên Quiz Studio, email hỗ trợ và liên hệ. Trong Audience áp dụng lựa chọn ở trên. Trong Data Access khai báo đúng hai quyền theo [hướng dẫn scope Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
   - `https://www.googleapis.com/auth/drive.file` cho tệp do ứng dụng tạo hoặc người dùng cấp quyền cụ thể.
   - `https://www.googleapis.com/auth/drive.appdata` cho dữ liệu ẩn của ứng dụng.
3. Tạo OAuth client loại **Web application** theo [hướng dẫn GIS](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid). Thêm từng Authorized JavaScript origin thực dùng, gồm giao thức, máy chủ và cổng. Ví dụ `http://localhost:5173` cho dev, `http://127.0.0.1:4173` cho Windows portable. Không thêm đường dẫn. localhost và 127.0.0.1 là hai origin khác nhau. Luồng popup này không cần backend đổi mã hay client secret.
4. Sao chép [.env.example](../.env.example) thành `.env.local`. Đặt `VITE_GOOGLE_CLIENT_ID` bằng web client ID. Không sao chép JSON credential, client secret, access token hay refresh token. Các biến VITE được đóng gói công khai. Tệp môi trường riêng đã được loại khỏi Git.
5. Nếu dùng [Google Picker](https://developers.google.com/workspace/drive/picker/guides/web-picker-sample), tạo browser API key giới hạn theo website và Google Picker API. Điền đồng thời `VITE_GOOGLE_PICKER_API_KEY` và `VITE_GOOGLE_PROJECT_NUMBER` (số dự án, không dùng tên project). Nếu chưa có, để trống cả hai. Không giả định quyền đọc tệp chỉ vì tệp nằm trong thư mục Quiz Studio.
6. Khởi động lại `pnpm dev`. Kiểm tra origin khớp chính xác và cho phép popup GIS. Không cần website công khai. Không cache phản hồi Google trong service worker.

## Hành vi xác thực

- Tại Cài đặt, bấm Kết nối Google Drive để tải GIS rồi Chọn tài khoản Google để mở popup bằng thao tác người dùng. Không tải SDK khi chỉ dùng chế độ khách. [Token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model) giữ token trong bộ nhớ của tab. Sau khi cấp quyền, kiểm đủ hai scope và lấy permissionId qua about.get. Không dùng tên hoặc email làm khóa.
- sessionStorage chỉ giữ mã tài khoản đang dùng cho tab để mở đúng IndexedDB sau reload. Reload, hết hạn hoặc HTTP 401 cần tương tác cấp lại quyền. Nếu trình duyệt chặn lưu mã, lần mở lại bắt đầu ở chế độ khách. Không gian học cũ vẫn ở trên máy. Dùng Đổi tài khoản nếu người dùng muốn chuyển sang tài khoản khác. Ngắt kết nối hủy request, bỏ token và trở về khách trong tab hiện tại. Thu hồi quyền gọi GIS revoke. Cả hai đều không xóa tệp hoặc dữ liệu local.
- Khi kết nối gặp lỗi, kiểm tra origin, tài khoản thử nghiệm, popup, CSP và quyền đã chọn. Không đưa token, header Authorization hay ảnh chứa thông tin tài khoản vào báo cáo.

## Smoke test thật, chỉ dùng tài khoản thử nghiệm

**Chưa chạy trên tài khoản thật.** Dùng hồ sơ trình duyệt riêng. Chạy trên origin dev đã khai báo.

1. Tạo đề ở chế độ khách. Từ chối popup và thử từ chối một scope. Ứng dụng vẫn cho học cục bộ. Cấp đủ quyền cho A, bấm Kiểm tra kết nối. Xác nhận tên đúng, thư viện khách không bị nhập vào A và không có upload dữ liệu khách.
2. Nếu đã bật Picker, dùng Thư viện → Chọn tệp từ Drive. Chọn Markdown và ảnh đã chuẩn bị, xem trước và xác nhận nhập. Hủy Picker phải không tạo đề. Thử một tệp chưa chọn để xác minh ứng dụng không tự có quyền đọc.
3. Kiểm tra CRUD tùy chọn bằng đoạn dưới trong DevTools của chính trang dev đã kết nối. Đoạn này tạo cây Quiz Studio/decks và Quiz Studio/assets nếu thiếu, tạo hai tệp thử mới, đưa tệp thử nhìn thấy vào thùng rác và xóa vĩnh viễn đúng tệp thử ẩn. Các thư mục được giữ lại. Không thay ID bằng ID dữ liệu thật. Không chạy trên tài khoản chính.

```js
const { googleAuth } = await import('/src/app/google.ts')
const { DriveStorage } = await import('/src/services/drive/storage.ts')
const client = googleAuth.client()
const storage = new DriveStorage(client)
const layout = await storage.library()
const key = crypto.randomUUID()
const visible = await client.create(
  { name: key + '.md', mimeType: 'text/markdown', parents: [layout.decks.id] },
  new Blob(['smoke'])
)
await client.update(visible.id, { name: key + '-updated.md' }, new Blob(['verified']))
console.assert((await client.metadata(visible.id)).name === key + '-updated.md')
console.assert(new TextDecoder().decode(await client.download(visible.id)) === 'verified')
const hidden = await storage.put('metadata', key, key + '.json', new Blob(['{}']))
console.assert(new TextDecoder().decode(await storage.read('metadata', key)) === '{}')
await client.remove(visible.id)
await client.remove(hidden.id)
```

4. Kiểm tra không có tệp ẩn trong UI Drive. Thử reload, mất mạng, cấp lại quyền và thu hồi từ trang quản lý tài khoản Google. Sau khi token bị từ chối, ứng dụng phải yêu cầu kết nối lại. Đổi sang B và xác minh không thấy dữ liệu A. Ngắt kết nối để trở về đề của khách.
5. Ghi phiên bản trình duyệt, origin, ca đạt và lỗi đã loại thông tin cá nhân. Kiểm tra riêng trên Android Chrome, iOS Safari và PWA đã cài trước khi phát hành.

## Kiểm chứng đồng bộ thật trên nhiều thiết bị

Chưa chạy. Dùng cùng OAuth project, tài khoản thử nghiệm riêng và hai hồ sơ trình duyệt A, B có IndexedDB tách biệt. Dùng hồ sơ C trống để kiểm tra khôi phục. Không dùng biến TEST_GOOGLE_MOCK. Không xóa dữ liệu trình duyệt đang có thay đổi chưa gửi.

1. A kết nối, nhập đề thử kèm ảnh, bật cả hai tùy chọn xáo trộn, trả lời, đánh dấu và tạm dừng. Ghi ID phiên trên URL, vị trí, lựa chọn, thứ tự và thời gian. Bấm Đồng bộ ngay. Chờ hết thay đổi chờ và kiểm tra Quiz Studio/decks, assets trên Drive.
2. B kết nối cùng tài khoản. Mở Học tiếp và so toàn bộ thông tin bước 1. Nộp trên B. A đồng bộ lại hai lần. Kiểm tra đúng một kết quả và điểm không tăng thêm.
3. Tạo phiên thứ hai, đồng bộ cả hai hồ sơ rồi ngắt mạng. Chọn khác nhau cùng câu và tạm dừng. Nối mạng lần lượt, đồng bộ lại và chọn tách hai bản trong Cài đặt. Kiểm tra hai phiên với thời lượng riêng. Thử lại với hai câu độc lập và kiểm tra tự gộp.
4. Dùng hai bản đề thử cùng ID thay đổi đáp án khi offline. Chọn một bản sau đồng bộ, kiểm tra lịch sử cũ và thử xóa đề đồng thời với sửa trên máy khác. Chỉ thao tác trên bản thử. Không sửa hay xóa trực tiếp batch trên Drive.
5. C kết nối, đợi đồng bộ xong rồi so thư viện, ảnh, phiên, dấu trang, lịch sử và tiến độ. Với bản production đã sẵn sàng ngoại tuyến, ngắt mạng và mở lại. Thử hết quyền, kết nối lại và đổi sang tài khoản thử thứ hai. Kiểm tra dữ liệu tách biệt. Ghi hệ điều hành, trình duyệt, ngày, bước đạt và lỗi đã loại dữ liệu riêng tư.

## Kiểm thử tự động không cần credential

`pnpm test` chạy mock GIS và CRUD bằng fetch giả. Để chạy cả Picker giả trong Chrome, dùng một cửa sổ PowerShell riêng với các giá trị thử sau, rồi đóng cửa sổ đó trước khi build production.

```powershell
$env:TEST_DEV='1'
$env:TEST_GOOGLE_MOCK='1'
$env:VITE_GOOGLE_CLIENT_ID='123-test.apps.googleusercontent.com'
$env:VITE_GOOGLE_PICKER_API_KEY='mock-only'
$env:VITE_GOOGLE_PROJECT_NUMBER='123'
pnpm test:e2e tests/sync.spec.ts tests/google.spec.ts tests/local.spec.ts tests/markdown.spec.ts
```

Playwright chặn SDK và Drive bằng route mock trong ca Google. Các giá trị trên không cấp quyền truy cập thật.
