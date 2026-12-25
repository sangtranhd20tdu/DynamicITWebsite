# Yêu cầu và tiêu chí nghiệm thu

## 1. Nghiệp vụ
| ID | Yêu cầu | Mức độ |
|---|---|---|
| FR-01 | Trang tư vấn tuyển sinh tiếng Việt nhận diện TDU/Khoa CNTT, banner trên, ảnh và form | Yêu cầu đã nêu |
| FR-02 | Thu họ tên, điện thoại, địa chỉ; thông báo thiếu/sai định dạng | Yêu cầu đã nêu |
| FR-03 | Thu email; chốt bắt buộc/tùy chọn (HTML đang mâu thuẫn) | Mở |
| FR-04 | Gửi 4 trường đến Google Sheets, thêm thời gian server | Yêu cầu đã nêu |
| FR-05 | Giữ số 0 đầu điện thoại; không lưu phone như number | Yêu cầu đã nêu |
| FR-06 | Thông báo thành công/thất bại; chỉ reset khi đã xác nhận ghi | Yêu cầu đã nêu |
| FR-07 | Có thông báo khi đăng ký mới, ưu tiên email cán bộ bằng MailApp | Yêu cầu thông báo đã nêu; kênh email là đề xuất |
| FR-08 | Responsive, rõ ràng, trang trọng, không dùng tài sản không được phép | Định hướng |
| FR-09 | Chống click liên tục khi đang gửi; tách lỗi mail và lỗi lưu | Đề xuất kỹ thuật |
| FR-10 | Chống spam và ghi trùng khi retry; bảo vệ dữ liệu cá nhân | Đề xuất cần trước public launch |

## 2. Quy tắc dữ liệu (đề xuất, cần xác nhận)
| Trường | Kiểu | Kiểm tra |
|---|---|---|
| name | string | trim, không rỗng sau trim; chấp nhận Unicode tiếng Việt, không giới hạn tên chỉ ASCII |
| phone | string | trim; nếu chỉ nhận di động VN: bỏ khoảng trắng/dấu chấm/gạch ngang hợp lý, +84 → 0, /^0[35789]\d{8}$/ |
| email | string | Có nhập thì đúng cú pháp cơ bản, không có khoảng trắng, type=email; nếu bắt buộc thì không rỗng |
| address | string | trim, không rỗng, hỗ trợ Unicode; thu đúng mức cần thiết |
| timestamp | Date | Sinh phía server, timezone hiển thị Asia/Ho_Chi_Minh |
Giới hạn độ dài từng trường và payload cần chốt khi audit; tránh regex quá khắt khe cho tên và địa chỉ. Kiểm tra cú pháp không xác minh danh tính, quyền sở hữu email hoặc số điện thoại.

## 3. API
- POST từ frontend tới deployment /exec hợp lệ; JSON body hoặc form-urlencoded phù hợp với parser đã thống nhất. Không dùng AppSheet URL.
- Thành công khi backend xác nhận lưu: status=success; message tiếng Việt; notificationSent (nếu đã triển khai mail đồng bộ) có thể false mà lưu vẫn thành công.
- Dữ liệu không hợp lệ hoặc lỗi lưu: status=error + message an toàn; không lộ stack trace, ID, email quản trị hay dữ liệu nội bộ.
- Với ContentService, không giả định tùy chỉnh được mọi HTTP status; kiểm tra cả HTTP response và trường status JSON.
- Khi không đọc được phản hồi hoặc timeout: trạng thái chưa xác nhận; giữ dữ liệu, thông báo phù hợp, tránh retry mù.
- Cột A–E giữ nguyên như PROJECT_CONTEXT.md. Mọi cột bổ sung, request ID hoặc queue cần thiết kế và xin duyệt.

## 4. Phi chức năng và bảo vệ dữ liệu
- HTML lang=vi, label for trùng id, native form submit hỗ trợ bàn phím/Enter, focus hợp lý, thông báo có thể đọc bằng công nghệ hỗ trợ và không chỉ dựa vào màu.
- Không tràn ngang ở desktop/mobile. Logo không méo; banner và form không che nhau.
- Disable nút gửi/đổi text khi đang chờ, bật lại trong finally; tránh cho phép click lặp nhưng vẫn cần biện pháp server.
- Xác thực server, chống formula injection khi ghi Sheets, escape HTML nếu gửi mail, không render dữ liệu thô.
- Chỉ người có nhiệm vụ được xem sheet hoặc nhận mail. Hiển thị thông báo rõ về mục đích thu thập, người tiếp nhận và cách liên hệ/quản lý dữ liệu; chốt cơ chế đồng ý phù hợp trước khi public. Không công khai bảng dữ liệu thí sinh.
- Không lưu dữ liệu cá nhân vào console hoặc log, không ghi thông tin xác thực vào Git; cấu hình mail trong Script Properties, quyền tối thiểu; không gửi mail thật khi kiểm thử không được phép.
- Giới hạn request, chống spam/rate limit và chiến lược idempotency; kiểm tra quota Apps Script/MailApp, thiết kế xử lý lỗi và thông báo bị bỏ sót.
- Đề xuất email thông báo chỉ chứa thông tin tối thiểu cần thiết và link Sheet giới hạn quyền; nếu cần gửi đủ chi tiết thì xác nhận người nhận.
- Không tự ý thêm OTP, OAuth, dashboard, Telegram, Zalo, upload hoặc đổi framework.

## 5. Ma trận nghiệm thu (chưa chạy)
| ID | Kịch bản | Kỳ vọng |
|---|---|---|
| AT-01 | Bỏ trống name/phone/address | Native/JS báo rõ, backend từ chối nếu gọi trực tiếp; không ghi |
| AT-02 | Email trống | Theo quy tắc chủ dự án đã xác nhận |
| AT-03 | Email sai cú pháp | Không ghi |
| AT-04 | SĐT sai format | Không ghi |
| AT-05 | Nhập số di động bắt đầu 0 | Sheet giữ đúng toàn bộ số |
| AT-06 | Nhập +84 hợp lệ (nếu hỗ trợ) | Chuẩn hóa về 0 và không mất số |
| AT-07 | Gửi hợp lệ | Một dòng đúng cột, timestamp, phản hồi thành công, clear form |
| AT-08 | Click hai lần nhanh | Không tạo hai request từ UI |
| AT-09 | Gửi lại cùng request sau mất phản hồi | Không tạo trùng nếu cơ chế idempotency được duyệt và triển khai |
| AT-10 | HTTP 404/response rỗng/HTML/CORS | Không báo thành công giả, không mất form |
| AT-11 | Backend parse lỗi, thiếu tab hoặc lỗi quyền | Trả lỗi an toàn, không mail |
| AT-12 | Ghi thành công nhưng MailApp lỗi | Lưu thành công, ghi nhận lỗi thông báo, không mời đăng ký lại |
| AT-13 | Giá trị bắt đầu = hoặc công thức | Không thực thi công thức |
| AT-14 | Nội dung HTML độc hại trong trường | Không render/thực thi mã khi tạo mail hoặc UI |
| AT-15 | Mobile 320–768px và desktop | Không tràn, logo rõ, thao tác được |
| AT-16 | Gửi bằng Enter, bàn phím | Validation và gửi đúng hành vi |
| AT-17 | Dữ liệu hợp lệ với notification đã bật | Chỉ sau ghi mới gửi mail đến người nhận được duyệt |
| AT-18 | Spam, vượt giới hạn payload | Chặn theo thiết kế và không lộ dữ liệu |

Không dùng dữ liệu cá nhân thật cho test. Lập dữ liệu tổng hợp và dùng sheet/endpoint test được cấp phép; ghi môi trường, kết quả quan sát được và bằng chứng test.
