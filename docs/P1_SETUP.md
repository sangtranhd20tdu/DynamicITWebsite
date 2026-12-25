# Tích hợp đăng ký TDU — P1, ngày 26/12/2026

Mã đang ở máy cục bộ. Các bước dưới đây dành cho chủ dự án hoặc người được ủy quyền. Dùng bảng thử và dự án Apps Script thử riêng trước, chỉ dùng dữ liệu giả. Không chuyển SHEET_ID của dự án đang phục vụ thí sinh sang bảng thử vì các phiên bản cùng dự án dùng chung Script Properties.

## 1. Kiểm tra quyền và cấu trúc

- Tại lần kiểm tra P0, bất kỳ ai có liên kết đều có quyền sửa bảng. Kiểm tra lại mục Chia sẻ, duy trì quyền chỉnh sửa cho tài khoản thực thi đã duyệt, chuyển Quyền truy cập chung sang Bị hạn chế. Kiểm tra riêng các tài khoản được chia sẻ đích danh. Không công khai Sheet để trang đăng ký sử dụng.
- Kiểm tra tài khoản thực thi tại Deploy → Manage deployments. Với Web App chạy dưới tài khoản người triển khai, chính tài khoản đó cần quyền ghi Sheet và gửi thư. Nếu dùng tài khoản khách truy cập, cần đánh giá lại mô hình này trước khi công khai.
- Tab cũ là DataSheet1. Giữ nguyên A–E. Chỉ điền TrainingSystem vào F1 khi đã xác nhận cột F trống và được phép. Nếu F đã dùng, dừng để thống nhất ánh xạ. Script không đổi tiêu đề. Nếu có cột nghiệp vụ ngoài F, kiểm tra ảnh hưởng công thức và getLastRow trước khi chạy.
- Hàng đầu tiên cần theo thứ tự sau, phân biệt chữ hoa và chữ thường.

| A | B | C | D | E | F |
|---|---|---|---|---|---|
| FullName | Phone | Email | Address | SubmitDate | TrainingSystem |

Cột B của dòng mới được định dạng văn bản. Cột E nhận ngày giờ server, kiểm tra múi giờ Việt Nam trong cài đặt bảng tính. Không cần đổi các số điện thoại cũ.

## 2. Cập nhật Apps Script

1. Lưu bản dự phòng mã cũ, ghi lại phiên bản hoạt động và thiết lập triển khai ở nơi riêng tư.
2. Mở dự án Apps Script tương ứng với Web App. Nếu dự án gắn với bảng, mở Tiện ích mở rộng → Apps Script. Đối chiếu deployment với URL trong config.js trên máy.
3. Nếu Code.gs chỉ chứa doPost đã gửi, thay nội dung bằng toàn bộ [Registration.gs](../apps-script/Registration.gs). Nếu còn hàm khác, chỉ thay doPost cũ và bổ sung các hàm phụ cùng hằng số. Giữ đúng một doPost trong dự án, dùng V8. Không dán đồng thời hai bản. Lưu.
4. Vào Project Settings → Script Properties, thêm hoặc cập nhật các thuộc tính dưới đây. Không đặt dấu nháy quanh giá trị.

| Thuộc tính | Giá trị |
|---|---|
| SHEET_ID | Phần giữa /d/ và /edit trong URL bảng đã duyệt, không dùng gid |
| SHEET_NAME | DataSheet1 cho bảng cũ, hoặc tên tab tương ứng trong bảng thử |
| NOTIFY_TO | Một địa chỉ email cán bộ hoặc nhóm thư đã duyệt. Staging dùng hộp thư thử được phép |
| DETAILS_TO | Tùy chọn. Chỉ đặt bằng đúng địa chỉ NOTIFY_TO sau khi xác nhận hộp thư được phép nhận thông tin cá nhân. Nếu là nhóm, xác nhận mọi thành viên được phép. Để trống hoặc xóa thuộc tính để dùng thư tóm tắt. |

5. Chọn hàm checkRegistrationSetup trên thanh công cụ và nhấn Run bằng tài khoản thực thi. Xem xét các quyền Google yêu cầu. Hàm này đọc tiêu đề, kiểm tra cấu hình và hạn mức MailApp. Hàm không ghi dòng hoặc gửi mail, cũng không chứng minh có quyền ghi hay nhận thư. Xem Execution log. Không chạy doPost trực tiếp bằng Run vì thiếu sự kiện POST.
6. Nếu thiếu NOTIFY_TO hay gửi thư lỗi, đăng ký vẫn được lưu khi bảng hợp lệ. Kết quả trả notificationSent bằng false. Chưa tự gửi lại thư. Không yêu cầu thí sinh đăng ký lại để nhận mail.

## 3. Kiểm thử và phát hành

- Dùng deployment thử được cấp phép, trang thử với config.js riêng trỏ đúng URL /exec thử. Không thử trên trang đang trỏ sản xuất. Không đưa URL thật, ID hay địa chỉ nhận vào Git.
- Từ trình duyệt tại tên miền thử, gửi dữ liệu giả được duyệt. Xác nhận một dòng A–F đúng vị trí, B giữ số 0, C có thể trống, E đúng giờ, F đúng hệ. Chỉ gửi mail kiểm thử khi được phép và kiểm tra hộp thư thử. Xác minh trang đọc được JSON sau chuyển hướng, không dùng no-cors. Chỉ reset khi HTTP thành công và JSON có status bằng success cùng saved bằng true.
- Nếu chưa xác nhận, giữ dữ liệu và kiểm tra nội bộ trước khi gửi lại. Phản hồi cũ chỉ có status không đủ. Khi test lỗi mạng, mail, ghi đồng thời và hạn mức, ưu tiên mock. Không tạo tải lên hệ thống thật.
- Sau khi nghiệm thu và được duyệt riêng cho production, kiểm tra lại cột F, người nhận và cấu hình thật. Tại Deploy → Manage deployments → chọn deployment cũ → Edit → New version → Deploy. Giữ URL /exec hiện có nếu cập nhật đúng deployment. Đối chiếu config.js trước khi phát hành frontend. Chỉ cập nhật URL nếu deployment thay đổi.
- Khi đưa trang lên hosting, có index.html, style.css, func.js, ba ảnh PNG và config.js do môi trường cung cấp. Không đưa thư mục .git, tài liệu, mã .gs hoặc test lên thư mục web công khai.
- Nếu phải quay lại, tạm ngừng nhận đăng ký, chọn lại phiên bản deployment cũ và bản frontend tương thích, kiểm tra cấu hình riêng. Không xóa cột F hay các lượt đăng ký đã ghi. Bản doPost cũ thiếu saved và không ghi hệ đào tạo nên không dùng cùng form mới.

## 4. Hành vi và giới hạn

- POST text/plain chứa JSON gồm name, phone, email, address, level. Email tùy chọn. Không trả nội dung lỗi nội bộ cho khách. Thư có HTML và văn bản thuần. Mặc định chỉ hiển thị hệ, giờ Việt Nam và liên kết đến dòng tại thời điểm ghi. Nếu sắp xếp lại bảng, số dòng có thể thay đổi. Quyền xem Sheet không tự cấp qua liên kết. Khi DETAILS_TO trùng NOTIFY_TO, thư có thêm họ tên, điện thoại, email và địa chỉ. Nếu hai địa chỉ khác nhau, thư chỉ gửi tóm tắt và checkRegistrationSetup cảnh báo. Giữ tiêu đề cũ để tương thích bộ lọc.
- ScriptLock bảo vệ ghi đồng thời trong cùng dự án. Giới hạn tối đa 30 lượt ghi mới mỗi phút cho toàn dự án. Sáu khóa TDU_REG_V1_0 đến TDU_REG_V1_5 trong Script Properties do mã tự quản lý, không cần tạo tay. Mỗi khóa giữ dấu vân tay băm, thời điểm và trạng thái ghi. Dữ liệu được ghi đè khi sử dụng lại ô thời gian tương ứng, có thể tồn tại lâu hơn năm phút khi không có lưu lượng. Giới hạn quyền xem dự án.
- Trong năm phút kể từ khi bắt đầu ghi, yêu cầu có cùng nội dung sau chuẩn hóa và cùng đích sẽ nhận kết quả lưu trước đó hoặc trạng thái chưa xác nhận nếu ghi dở. Không gửi lại mail. Đây không phải bảo đảm chống trùng vĩnh viễn. Nếu nội dung thay đổi, quá thời hạn, chuyển dự án hoặc xóa thuộc tính, yêu cầu có thể tạo dòng mới.
- Chạy node --check func.js và node --test tests/registration.test.cjs ở thư mục gốc để kiểm tra cục bộ. Không cần truy cập Google.

## Tài liệu Google

- [Script Properties](https://developers.google.com/apps-script/guides/properties)
- [Tài khoản thực thi Web App](https://developers.google.com/apps-script/guides/web)
- [Quản lý deployment và phiên bản](https://developers.google.com/apps-script/concepts/deployments)
- [Hạn mức Apps Script](https://developers.google.com/apps-script/guides/services/quotas)
