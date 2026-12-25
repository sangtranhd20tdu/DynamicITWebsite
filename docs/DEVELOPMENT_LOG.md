# Nhật ký phát triển — tái lập từ hội thoại

Không phải commit log. Thứ tự dưới đây là trình tự trao đổi, không gán ngày triển khai khi chưa có bằng chứng. Không có test thực tế nào được chạy trong lần bàn giao này.

| Mốc | Quan sát / yêu cầu | Hướng giải quyết đã trao đổi | Trạng thái |
|---|---|---|---|
| 01 | Tham khảo trang tuyển sinh, mong giao diện trang trọng hơn, có banner | HTML/CSS/JS, Bootstrap, banner + card hai cột | Đề xuất ban đầu; source sau đó đã đổi nhận diện TDU |
| 02 | Logo trong hero-tag có nguy cơ vượt khung | tag-icon cố định, flex-shrink:0, overflow:hidden, object-fit:contain hoặc cover theo mục đích | Đề xuất; chưa xem CSS hiện tại |
| 03 | Người dùng đưa HTML form tư vấn TDU: name, phone, email, address | Dùng Apps Script doPost để append Google Sheets và fetch client | Có HTML/snippet script; chưa xác minh hoạt động |
| 04 | Console POST tới AppSheet trả 404 | Phân biệt AppSheet với Apps Script; lấy URL /exec đúng deployment | Lỗi quan sát; chưa xác nhận URL đã sửa |
| 05 | response.json() báo Unexpected end of JSON input | Kiểm tra HTTP status, parse response an toàn; phân biệt CORS/redirect và lỗi server | Lỗi quan sát; hướng sửa cần kiểm chứng |
| 06 | GET localhost:5500/favicon.ico 404 | Thêm favicon hợp lệ, lỗi không liên quan submit | Lỗi quan sát; chưa xác minh đã sửa |
| 07 | Người dùng báo không tạo được AppSheet | Không cần AppSheet; deploy Apps Script Web App và cấp quyền phù hợp | Hướng dẫn đã cung cấp; chưa biết deployment thành công |
| 08 | Giải thích grid-template-columns: 1fr 420px | Cột trái linh hoạt, cột phải cố định, breakpoint về một cột | Đã giải thích; chưa kiểm thử giao diện |
| 09 | Người dùng cần giữ số 0 đầu phone | Gửi string, format cột text hoặc prefix apostrophe | Đề xuất; chưa quan sát Sheet |
| 10 | required không báo trống khi nhấn Gửi; user dán HTML mới | Dùng form#registerForm, type=submit, submit event; không chặn native validation bằng click handler | Nguyên nhân thấy từ HTML; chưa xác nhận sửa |
| 11 | Yêu cầu thông báo đăng ký mới | MailApp, cấu hình admin email, tách lỗi mail khỏi save, escape HTML | Đề xuất; chưa có xác nhận chạy/cấp quyền |
| 12 | Yêu cầu chuyển ngữ cảnh sang Codex | Tạo bộ docs, audit repository trước khi chỉnh | Bộ bàn giao này; không chuyển phiên hoặc sửa source |

## Bằng chứng lỗi được người dùng cung cấp
Đã rút gọn/rewrite URL định danh và thông tin cấu hình để không mang cấu hình thật sang repo:
```text
favicon.ico:1 GET http://localhost:5500/favicon.ico 404 (Not Found)
func.js:51 POST https://www.appsheet.com/start/<APP_ID> 404 (Not Found)
func.js:77 Lỗi khi gửi dữ liệu: SyntaxError:
  Failed to execute 'json' on 'Response': Unexpected end of JSON input
  at func.js:63:30
```
Lỗi 404 giải thích được việc response.json() không có JSON hợp lệ; chưa có response body, HTTP headers hoặc Apps Script execution log để xác định thêm.

## Những điều cần tránh kế thừa từ ví dụ cũ
- Một số ví dụ cũ dùng Content-Type: application/json trực tiếp khi fetch cross-origin. Điều đó có thể sinh OPTIONS preflight. Cần kiểm tra thật, ưu tiên body simple request phù hợp parser, không cho rằng quyền Anyone luôn giải quyết CORS.
- Một số ví dụ gọi alert thành công mô phỏng hoặc thiếu kiểm tra HTTP response. Không dùng như bằng chứng đã ghi dữ liệu.
- Regex cũ [3|5|7|8|9] vô tình chấp nhận ký tự |. Nếu phạm vi di động VN, dùng [35789] và kiểm tra đủ độ dài. Không áp đặt cho mọi số điện thoại.
- Một số ví dụ nói required chỉ hoạt động khi có form: chính xác hơn là browser tự kích hoạt constraint validation khi submit form hợp lệ; input riêng vẫn có checkValidity()/reportValidity().
- Code mail đã đề xuất gửi cả PII trong email. Cần giảm dữ liệu và chốt người nhận trước khi dùng thật. Không để lỗi mail làm báo lỗi lưu.
- Không xóa toàn bộ Apps Script sẵn có nếu chưa audit các chức năng khác và backup. Không tạo deployment mới nếu chủ dự án chưa duyệt.

## Mẫu sửa tham khảo, chưa thực thi
Đây là hướng kỹ thuật, không phải patch được áp dụng:

HTML: giữ cấu trúc CSS hiện tại, đổi wrapper và button.
```html
<form class="submit-box" id="registerForm">
  <!-- Giữ 4 trường hiện có, thêm label for/name phù hợp -->
  <button type="submit" class="primary-btn mt-4">Gửi</button>
  <small>(*) Thông tin bắt buộc.</small>
</form>
```

JS: chuyển listener từ click sang submit; kiểm tra whitespace và dữ liệu nghiệp vụ. Ví dụ transport dưới đây chỉ minh họa hợp đồng JSON (không hoàn chỉnh UI, không có URL thật):
```js
async function postRegistration(webAppUrl, payload) {
  const response = await fetch(webAppUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  const text = await response.text();
  let result;
  try { result = JSON.parse(text); }
  catch { throw new Error("Phản hồi không hợp lệ"); }
  if (!result || result.status !== "success") {
    throw new Error("Chưa nhận xác nhận lưu thành công");
  }
  return result;
}
```
Parser tương ứng: JSON.parse(e.postData.contents) trong doPost. Không coi snippet này là đầy đủ production; cần validate server, timeout/unknown-state handling, idempotency, CORS/redirect test và error UX. Không gọi từ test với URL thật theo mặc định.

## Từ lần làm việc tiếp theo
Codex bổ sung log với: task ID, môi trường, file thay đổi, lệnh test đã chạy, kết quả quan sát, vấn đề còn lại, commit nếu người dùng yêu cầu. Không đánh dấu PASS chỉ vì đọc code.

## 25/12/2026 — Cập nhật đăng ký theo phạm vi đã duyệt

- index.html, style.css, func.js và cấu hình riêng. Form tiếng Việt, địa chỉ tỉnh/thành, email tùy chọn, di động +84, hệ đào tạo, giữ trang sau khi gửi. Giới hạn tên 100, điện thoại 24, email 254, địa chỉ 120 ký tự.
- apps-script/Registration.gs là mã tích hợp cục bộ, chưa kiểm tra với dự án Apps Script thật.
- node --check func.js đạt. Chrome Playwright ngoại tuyến qua node với route mock, chặn CDN. 320/360/768/992/993/1440 px không tràn ngang, tên khoa trong banner. Chặn thiếu hệ, email sai. Enter gửi được với email trống, +84 chuyển về 0. JSON thiếu xác nhận, HTML và lỗi lưu giữ dữ liệu. Xác nhận saved kể cả notificationSent false xóa dữ liệu và radio.
- Node vm mô phỏng Apps Script bằng dữ liệu giả. Kiểm tra từ chối trường sai và lệch F, số 0, tiền tố công thức, gửi trùng, gửi thư sau lưu, lỗi thư không đổi kết quả lưu. Chưa kiểm thử staging, production, CDN thật hoặc quota.

- 25/12/2026 — func.js đặt lời nhắc tiếng Việt cho trường bắt buộc và email sai. node --check và Playwright Chrome en-US ngoại tuyến xác nhận cả 7 input hiện tiếng Việt, sửa lỗi và gửi mock được. Không gọi dịch vụ thật.

## 26/12/2026 — P1 cục bộ

- Đối chiếu doPost do chủ dự án gửi với hàng tiêu đề DataSheet1 đã xác minh ở P0. A–E là FullName, Phone, Email, Address, SubmitDate. F1 chưa có tiêu đề lúc kiểm tra, chưa kiểm tra nội dung bên dưới.
- apps-script/Registration.gs kiểm tra đúng A–F gồm TrainingSystem, không đổi bảng. Có checkRegistrationSetup, kiểm tra email đồng bộ với func.js, lưu dấu băm và trạng thái ghi bằng Script Properties trong cửa sổ 5 phút. Lỗi thư tách khỏi kết quả lưu. Thêm tests/registration.test.cjs và hướng dẫn P1_SETUP.md.
- Local đạt node --check func.js và node --test tests/registration.test.cjs (8/8). Mock dịch vụ Google trong Node VM. Kiểm thử tiêu đề sai, thiếu trường, email, số 0, công thức, thứ tự ghi và gửi, gửi trùng, mất xác nhận ghi, khóa, lỗi thư, giới hạn phút.
- Chrome Playwright ngoại tuyến qua Node chặn CDN và Google. Đã thử 320, 360, 768, 992, 993, 1440 px. Mô phỏng lỗi JSON, backend lỗi, mail lỗi, giữ dữ liệu và reset. Kết nối form với doPost giả lập dịch vụ, bỏ phản hồi đầu, gửi lại hai lần liền trong lúc chờ. Quan sát 2 POST tổng cộng, 1 dòng và 1 thư mô phỏng.
- Chưa chạy Google Apps Script thật, staging, production, kiểm tra CORS thật hoặc gửi thư. Chưa đổi F1, quyền hay deployment. Cần kiểm thử quyền ghi, múi giờ, hạn mức, đồng thời và quyền riêng tư.

## 26/12/2026 — Một lần thử tích hợp được duyệt, khoảng 00 giờ 40 Việt Nam

- Form cục bộ trên 127.0.0.1, cấu hình Web App hiện có. Gửi một lượt dữ liệu giả ký hiệu K7Q4. Nút bị khóa khi chờ, sau đó mở lại. Form báo chưa xác nhận, giữ thông tin. Không gửi lại.
- Hai lần tìm chính xác theo nhãn thử trên DataSheet1 không có kết quả. Không thấy thư đúng tiêu đề trong Gmail kết nối ở thời điểm kiểm tra. Chưa xác minh hộp thư này có phải người nhận cấu hình hay không.
- URL trong config.js trùng phiên bản frontend trong HEAD. Chưa đối chiếu deployment đang hoạt động. Chưa đủ bằng chứng xác định nguyên nhân.

## 26/12/2026 — Kiểm tra lại cấu hình lúc 00 giờ 48 Việt Nam

- Một lượt gửi được duyệt qua trình duyệt từ máy chủ cục bộ, dữ liệu giả P1-R8M6. Đã quan sát khóa form, mở lại, giữ dữ liệu và báo chưa xác nhận. Không gửi lại.
- Hai lần tra cứu theo mã thử không có kết quả trên DataSheet1. Chưa thấy thư mới theo tiêu đề trong Gmail kết nối, chưa biết có trùng hộp thư đích không. URL cục bộ trùng URL trong HEAD. Chưa xác định nguyên nhân.

## 26/12/2026 — Lượt thử được duyệt P1-N4T9 lúc 00 giờ 52 Việt Nam

- Nhấn gửi một lần trên form cục bộ. Form khóa, sau đó mở lại và giữ dữ liệu, chưa nhận xác nhận lưu. Hai lần tìm mã thử trong DataSheet1 và thư mới theo tiêu đề trong Gmail kết nối đều không có kết quả. Chưa xác minh hộp thư đích hoặc việc doPost đã chạy. Không gửi lại.

## 26/12/2026 — Lượt thử thật được duyệt P1-V6Q2 lúc 01 giờ 05 phút 05 Việt Nam

- Gửi một lượt từ form trên 127.0.0.1. Nút khóa khi chờ, sau đó hiện thành công, reset trường nhập và hệ đào tạo, giữ nguyên trang.
- Đối chiếu riêng mã thử trong DataSheet1, đúng 1 dòng tại A6:F6, đúng sáu trường, chuyển +84 về 0, hệ Đại học. Gmail Đã gửi có 1 thông báo đúng tiêu đề và nội dung cùng giây ghi Sheet. Chưa xác nhận hộp thư người nhận.
- Không gửi lại, không xóa dòng thử. Kết quả chỉ áp dụng cho lượt này, chưa thử trên tên miền hosting.

## 26/12/2026 — Kiểm tra từng hệ đào tạo lúc 01 giờ 22 Việt Nam

- Từ form cục bộ gửi Web App thật một lượt mỗi hệ, dữ liệu giả nhóm H7K3. Đại học dùng số 10 chữ số, Liên thông dùng +84 có khoảng trắng, bỏ trống email và gửi bằng Enter, Từ xa dùng gạch nối và email có dấu cộng. Tất cả phản hồi thành công và xóa các ô cùng lựa chọn hệ.
- Tra đúng mã thử, xác nhận 3 dòng A7:F9 khi kiểm tra. Đúng hệ, cùng số chuẩn hóa giữ 0, email và địa chỉ có dấu đúng. Có 3 thư tương ứng ở mục Đã gửi. Chưa xác nhận nhận thư. Giữ nguyên dòng TEST.
- node --test tests/registration.test.cjs đạt 8/8. Chạy thêm Node vm với fixture trong bộ test. Mỗi hệ từ chối 6 trường hợp (tên trắng, địa chỉ trắng, số trống, số sai, email sai, hệ trống), không ghi hay gửi. Cùng nội dung với 3 định dạng điện thoại mỗi hệ chỉ tạo một dòng và một thư giả. Chỉ thay hệ trên cùng hồ sơ tạo 3 dòng riêng trong mock.

## 26/12/2026 — Thư thông báo đăng ký

- Registration.gs có HTML và văn bản, giữ tiêu đề cũ. Dùng thời gian của dòng vừa ghi, nút mở phạm vi A–F, chỉ đưa thông tin liên hệ vào thư khi DETAILS_TO trùng NOTIFY_TO. Xem email-preview.html với dữ liệu giả.
- node --test tests/registration.test.cjs đạt 10/10 với dịch vụ giả. Bao gồm thoát ký tự HTML, email trống, ba hệ, loại thông tin cá nhân khỏi bản tóm tắt và giữ kết quả ghi khi lỗi mail. Chưa gửi thật hoặc triển khai mẫu mới.

## 26/12/2026 — Kiểm tra mẫu thư chi tiết lúc 01 giờ 49 phút 39

- Một đăng ký Liên thông giả MAIL-Q7B2 từ giao diện cục bộ, Web App thật. Form báo thành công, xóa các trường và bỏ chọn hệ. Tìm đúng một dòng thử A12:F12 tại thời điểm kiểm tra.
- Gmail Đã gửi có một thư cùng giây. Cả HTML và văn bản thuần chứa đủ sáu giá trị khớp Sheet và URL trỏ đúng A12:F12. Chưa xác minh phân loại thư phía người nhận. Giữ nguyên dòng thử.

## 26/12/2026 — Tối ưu ảnh, dọn CSS và chốt hành vi sau khi gửi

- Ghi nhận hành vi hiện hành sau commit 42f84f8 (update alert message): khi lưu thành công, form reset rồi hiện `alert` và chuyển hướng về https://khoacntt.thanhdong.edu.vn; khi lỗi hoặc phản hồi bất thường, hiện `alert` kèm lý do và giữ dữ liệu. Chủ dự án xác nhận giữ hành vi này. Mục 01 giờ 05 phút ở trên (thông báo inline, giữ nguyên trang) chỉ còn là lịch sử trước commit đó.
- Ảnh: tạo biến thể WebP từ ảnh gốc, giữ nguyên tệp nguồn và favicon 90x90.png. Logo: bigsizeLogo-128.webp (8.128 byte), bigsizeLogo-256.webp (19.864 byte), dùng `srcset`/`sizes` theo kích thước hiển thị 65px desktop, 48px mobile, `width`/`height`, `fetchpriority="high"`, `decoding="async"`. Poster: seeding1-480.webp (42.700 byte), seeding1-768.webp (79.078 byte), seeding1-1080.webp (119.982 byte), dùng `srcset`/`sizes` theo bề rộng cột thực tế, `width`/`height`, `loading="lazy"`, `decoding="async"`. Tổng ảnh tải ban đầu giảm từ khoảng 2,3 MB còn dưới 150 KB trên desktop và dưới 80 KB trên mobile.
- CSS: gộp các rule trùng lặp ở cuối tệp vào vị trí chính, xóa rule chết (.form-card, .form-card h3, .policy-box, .section-label, .hero-banner p, #feedback.success, màu/font-weight thừa của .tag-icon), sửa border-left của .seeding-section thành border-right và bỏ ở breakpoint 992px, scope `h2` thành `.register-section h2`, thêm `min-height: 100dvh` sau fallback `100vh`. Giữ nguyên nhận diện, màu, kích thước chữ và khoảng cách so với bản trước.
- Mobile: giữ thứ tự form trước, poster sau (grid-row: 1). Lý do: CTA đăng ký nằm trong màn hình đầu, poster là thông tin bổ trợ và được tải lười. Desktop giữ poster bên trái, form bên phải.
- Kiểm thử: Playwright 1.66 headless Chromium qua bản cache npx, máy chủ HTTP cục bộ, chặn CDN/font/texture ngoài như các lượt trước. Đạt 99/99 kiểm tra: 8 kích thước 320, 360, 390, 768, 992, 993, 1024, 1440 px không tràn ngang; đúng biến thể WebP được chọn (480/768/1080w cho poster, 128w cho logo); tỉ lệ ảnh 1:1; logo 48/65px; favicon giữ nguyên; thứ tự form/poster và border đúng; form thao tác được. Mock fetch xác nhận payload 5 trường, số +84 chuyển về 0, alert thành công rồi chuyển hướng, alert lỗi giữ dữ liệu và không chuyển trang. `node --check func.js` và `node --test tests/registration.test.cjs` vẫn đạt 10/10.
- Giới hạn: chưa đo trên CDN/font thật, thiết bị di động thật hoặc tên miền hosting; chưa đối chiếu lại với Web App thật trong lượt này. Các rủi ro audit chưa xử lý: wrangler.jsonc đang phục vụ toàn bộ thư mục gốc, config.js vẫn được Git theo dõi, thông báo trạng thái chưa xác nhận trong func.js.

## 26/12/2026 — Cân đối banner và vừa một màn hình 1920x1080

- Đo trước khi sửa (Playwright, viewport 1920x1080): trang cao 1181px, banner 277px, auth-card 816px do cột form cao hơn cột ảnh 720px.
- Chỉnh style.css: page-wrapper padding 30px → 20px; hero-banner padding 40/48px → 24/40px, h1 56px → 46px và bỏ margin-bottom, hero-tag margin-bottom 28px → 14px; auth-card margin-top 28px → 20px; register-section padding 20px → 16px, h2 48px → 40px, section-desc margin-bottom 30px → 16px; form-group margin-bottom 16px → 10px, label margin-bottom 10px → 6px; fieldset margin-bottom 12px → 8px; submit-box padding 14px → 12px; primary-btn margin-top 12px → 10px. Giữ nguyên màu, font, kích thước input 48px, nút 56px, vùng chạm radio 42px.
- Kết quả: banner 200px, auth-card 719px, nội dung kết thúc tại 979px; chiều cao tài liệu 1080px bằng viewport 1920x1080. Mobile 390px còn 1328px (trước 1447px), thứ tự form trước poster giữ nguyên.
- Kiểm thử: Playwright 112/112 PASS trên 9 kích thước 320, 360, 390, 768, 992, 993, 1024, 1440, 1920x1080, gồm kiểm tra vừa một màn hình, ảnh WebP, thứ tự cột, form và mock alert/redirect/lỗi. Chưa thử trên trình duyệt có thanh địa chỉ làm viewport thấp hơn 1080 hay CDN/font thật.
