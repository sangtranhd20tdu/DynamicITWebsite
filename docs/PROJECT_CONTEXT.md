# Ngữ cảnh dự án

## 1. Nguồn và quy ước trạng thái
Nguồn: chính cuộc trò chuyện về website tuyển sinh TDU, bao gồm HTML, JavaScript, Apps Script, thông báo lỗi và các câu trả lời đề xuất. Không có repository được cung cấp để kiểm chứng. Không có lịch sử Git hay log triển khai thực tế ngoài log console đã dán.

| Nhãn | Ý nghĩa |
|---|---|
| Có trong snippet | Người dùng đã cung cấp mã có chức năng/cấu trúc đó, chưa chứng minh hoạt động |
| Lỗi quan sát | Người dùng báo lỗi hoặc cung cấp console log |
| Đề xuất | Giải pháp đã được tư vấn; chưa xác nhận đã áp dụng |
| Chưa xác minh | Không đủ bằng chứng để kết luận |
| Mở | Cần chủ dự án quyết định |

## 2. Bối cảnh và định hướng
Ban đầu tham khảo trang tuyển sinh của Đại học FPT; sau đó chủ dự án tự điều chỉnh giao diện cho Khoa Công nghệ thông tin – Trường Đại học Thành Đông. Yêu cầu từng nêu là giao diện trang trọng, banner phía trên và bố cục có ảnh giới thiệu/form. Mục tiêu là sản phẩm có nhận diện riêng TDU, không sao chép nguyên bản giao diện/hình ảnh nhận diện của đơn vị khác. Không cần chức năng đăng nhập, mật khẩu hoặc OAuth để đáp ứng trang đăng ký tư vấn được cung cấp gần nhất.

## 3. Cấu trúc source biết được
```text
<repository thật, chưa truy cập>
  index.html           # HTML được dán; filename suy ra từ trao đổi
  style.css            # được HTML tham chiếu; nội dung hiện tại chưa có
  func.js              # được HTML tham chiếu; snippet JS đã được dán
  img/
    bigsizeLogo.png    # được tham chiếu bằng /img/bigsizeLogo.png
    seeding1.png       # được tham chiếu bằng ./img/seeding1.png
  [Apps Script project] # doPost(e) đã chia sẻ; đường dẫn/filename trong repo chưa biết
```
Đường dẫn trên phản ánh cấu trúc được nhắc đến; chưa kiểm tra file tồn tại. Logo 90x90.png là tham chiếu cũ, sau đó đổi thành bigsizeLogo.png. Đường dẫn /img là tuyệt đối theo root, có thể lỗi khi deploy dưới subpath; cần kiểm tra.

## 4. Giao diện gần nhất do người dùng đưa
- Bootstrap 5.3.3, Bootstrap Icons 1.11.3, Google Fonts Inter; CSS custom.
- page-wrapper → main-container → hero-banner (hero-tag, tag-icon, logo, tên trường/khoa, tiêu đề “Đăng ký hồ sơ trực tuyến”).
- auth-card → seeding-section (seeding-card, ảnh seeding1.png) và register-section (tiêu đề “Đăng ký ngay”, mô tả tư vấn, submit-box).
- Bốn input: name (text), phone (tel), email (email), address (text); placeholder tiếng Việt; cả bốn có required trong HTML gần nhất.
- Email không có dấu sao (comment), nhưng vẫn required; đây là mâu thuẫn yêu cầu, chưa xác nhận tùy chọn hay bắt buộc.
- Nút .primary-btn.mt-4 có chữ “Gửi”; submit-box đang là div; không có form. Trang dùng lang="en" dù nội dung tiếng Việt.
- CSS Grid từng được dùng: grid-template-columns: 1fr 420px; cột trái linh hoạt, cột phải 420px. Đề xuất minmax(0, 1fr) 420px và xuống một cột ở breakpoint phù hợp.
- Logo nằm trong tag-icon: đề xuất flex-shrink:0, kích thước cố định, overflow:hidden, object-fit:contain để tránh cắt logo; chưa kiểm tra CSS hiện tại.

## 5. Dữ liệu và hợp đồng API
Payload phẳng được người dùng dán:
```js
const payload = { name, phone, email, address };
```
Tất cả cần là chuỗi, trim khoảng trắng; phone không chuyển kiểu số. Thứ tự cột theo code đã dán:
| A | B | C | D | E |
|---|---|---|---|---|
| Họ tên | SĐT | Email | Địa chỉ | Thời gian (new Date()) |

Tab do người dùng nêu trong script: DataSheet1. Sheet ID thực và URL Web App không lưu ở tài liệu. Không thay đổi schema mà chưa xác nhận. Apps Script đã được chia sẻ với doPost(e), JSON.parse(e.postData.contents), SpreadsheetApp.openById(...).getSheetByName(...), appendRow(...), ContentService trả JSON status success. Chưa xác minh deployment, quyền hoặc dữ liệu thực tế.

Frontend đã chia sẻ: lấy input bằng ID, bắt click trên .primary-btn, preventDefault, trim, kiểm tra rỗng, số điện thoại gồm chữ số, email regex; fetch POST, response.json(), alert, clear input nếu success, catch báo lỗi. Một snippet khác chỉ hiển thị payload; không suy ra toàn bộ JS đã đổi.

## 6. Các vấn đề đã ghi nhận và hướng sửa
- HTTP 404 khi POST tới www.appsheet.com/start/...; đây không phải endpoint doPost. Dùng URL Apps Script Web App /exec do owner triển khai.
- Unexpected end of JSON input khi parse phản hồi rỗng; kiểm tra HTTP status và nội dung trước khi parse. Không đưa response chứa PII vào log.
- Với fetch cross-origin, Content-Type application/json thường kích hoạt preflight; Apps Script không nên được giả định hỗ trợ preflight tùy chỉnh. Đề xuất simple POST text/plain;charset=UTF-8 chứa JSON hoặc URLSearchParams với server đọc đúng định dạng. Cần xác minh khả năng đọc JSON response với redirect/CORS từ môi trường thật; không dùng no-cors rồi báo thành công.
- favicon.ico 404: không liên quan đến lưu dữ liệu; thêm favicon hợp lệ hoặc data URI.
- Số 0 đầu điện thoại: dùng string và thiết lập cột B Plain text kiểu phù hợp trước khi ghi hoặc prefix apostrophe theo cách đã đề xuất; kiểm tra giá trị thực được lưu.
- required không hiển thị cảnh báo khi click: input nằm ngoài form và JS bắt click/preventDefault. Đổi div.submit-box thành form#registerForm, button type=submit, bắt submit và preventDefault trong handler đó; native validation xảy ra trước sự kiện submit. Có thể dùng reportValidity() khi chủ động kích hoạt kiểm tra. Không dùng novalidate nếu cần tooltip native.
- Đã đề xuất backend validation, chuẩn hóa +84 thành 0, giới hạn điện thoại di động bằng /^0[35789]\d{8}$/ và email regex khi có nhập. Phạm vi chấp nhận số cố định/số quốc tế cần xác nhận.
- Thông báo email sau khi lưu: MailApp.sendEmail, nội dung HTML escape, trạng thái notificationSent tách khỏi status lưu. Chưa xác minh quyền gửi, quota, có email thực tế hay chưa.

## 7. Kiến trúc mục tiêu và ranh giới
Trình duyệt chỉ gửi trường cần thiết; Apps Script quyết định dữ liệu hợp lệ, lưu Sheet, rồi gửi thông báo cho cán bộ. Nếu ghi sheet thành công nhưng mail lỗi, không yêu cầu thí sinh đăng ký lại. Nếu phản hồi bị mất, khách không thể biết chắc đã lưu hay chưa: cần idempotency/dedup theo thiết kế được duyệt. Không lấy URL endpoint làm bí mật hay bảo vệ API.
Mọi đề xuất ngoài phạm vi (Telegram, Google Chat, Zalo OA, Web Push, OTP, upload, dashboard) là ý tưởng, không phải yêu cầu đã chốt.

## 8. Những gì chưa có để bàn giao
Source HTML/CSS/JS đầy đủ mới nhất, các file ảnh, Apps Script deployment/config thật, quyền truy cập bảng tính, quy tắc email cuối cùng, người nhận thông báo, tình trạng chống spam, log test và thông tin hosting. Không chứa các dữ liệu cá nhân hoặc thông tin xác thực thật. Hình tham khảo giao diện từng được gửi nhưng không đóng gói vì tài liệu này chỉ bàn giao ngữ cảnh, không bàn giao tài sản thiết kế.
