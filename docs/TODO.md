# Backlog và kế hoạch tiếp tục với Codex

Ký hiệu checkbox là công việc chưa xác minh/hoàn thành. Mọi task đều cần đối chiếu repository; thứ tự ưu tiên là đề xuất, không phải cam kết triển khai.

## P0 — Audit & xác nhận phạm vi (lượt đầu, chỉ đọc)
- [ ] A01: Xác định repo, branch, working tree, cấu trúc source, các AGENTS.md cục bộ; bảo toàn thay đổi hiện có.
- [ ] A02: Đọc HTML/CSS/JS thật; kiểm tra selector, form submit, cấu hình endpoint, thư mục ảnh, hosting/subpath và favicon.
- [ ] A03: Kiểm tra Apps Script thật nếu chủ dự án cung cấp; xác định body parser, tên tab, schema, quyền, deployment, trạng thái gửi mail. Không truy cập hoặc chỉnh live Sheet khi chưa được phép.
- [ ] A04: Chốt email optional hay required, phone mobile VN hay phạm vi khác, trường địa chỉ cần mức chi tiết nào, mục đích thu dữ liệu.
- [ ] A05: Chốt người nhận, nội dung và kênh thông báo; xác nhận có cần gửi từng lượt hay gom; thống nhất cách xử lý mail thất bại.
- [ ] A06: Báo cáo known/unknown, kế hoạch và bằng chứng; chờ xác nhận trước khi thay đổi.

## P1 — Chức năng cốt lõi và bảo toàn dữ liệu
- [ ] B01: Sửa semantic form, label, lang=vi, validation native/JS; đồng bộ trạng thái email.
- [ ] B02: Chuẩn hóa phone vẫn là string; kiểm tra số 0 đầu trong sheet test. Giữ schema A–E.
- [ ] B03: Cấu hình URL /exec đúng; kiểm tra body parser, CORS, redirect, HTTP/error JSON; không dùng no-cors như xác nhận thành công.
- [ ] B04: Validation server, kiểm soát độ dài, chống formula injection, thông báo lỗi an toàn.
- [ ] B05: Loading state, khóa submit khi đang gửi, reset khi có xác nhận, giữ lại khi lỗi/unknown; thiết kế retry/idempotency trước khi triển khai.
- [ ] B06: Test mock và staging cho AT-01 đến AT-11, AT-13, AT-16; chỉ sử dụng dữ liệu giả.

## P2 — Thông báo và điều kiện trước công khai
- [ ] C01: Thêm MailApp sau khi lưu và cấu hình người nhận qua Script Properties. Xem xét chỉ gửi nội dung tối thiểu và link Sheet quyền hạn chế.
- [ ] C02: Tách kết quả lưu và thông báo; chuẩn bị quản lý quota, lỗi gửi, phương án retry nội bộ nếu cần; tránh gửi trùng.
- [ ] C03: Chống spam/rate limit và idempotency phía server; kiểm tra giới hạn đồng thời và quota. Không thay schema nếu chưa duyệt phương án.
- [ ] C04: Rà soát quyền Sheet, quyền Web App, thông báo về xử lý dữ liệu cá nhân, log redaction và chính sách lưu dữ liệu.
- [ ] C05: Kiểm thử lỗi gửi mail, injection, spam và idempotency (AT-09, AT-12, AT-14, AT-17, AT-18). Chỉ gửi mail test tới người nhận được phép.
- [ ] C06: Lập checklist deploy/rollback; xin phép trước mọi thao tác production; xác minh lại bằng một lượt test đã được đồng ý.

## P3 — UI và vận hành
- [ ] D01: Kiểm tra bố cục responsive, ảnh, logo object-fit, grid minmax, font fallback; không thay đổi nhận diện nếu chưa cần.
- [ ] D02: Kiểm tra bàn phím, focus/error message, tương phản, trạng thái loading và favicon; AT-15/AT-16.
- [ ] D03: Ghi hướng dẫn local/staging/deployment thật, cấu hình không bí mật, test log, lỗi phổ biến; cập nhật README và docs.

## Ngoài phạm vi hiện tại
Telegram/Google Chat/Zalo OA/Web Push, OTP, OAuth, upload hồ sơ, dashboard quản trị, database thay thế. Chỉ đề xuất nếu chủ dự án yêu cầu. Form tư vấn khác với hệ thống xét tuyển/đăng nhập đầy đủ.

## Tiêu chí báo cáo cuối mỗi task
- File và thay đổi; lý do; test case, lệnh và kết quả thực tế.
- Còn lỗi, giả định, chưa kiểm chứng; không đánh dấu hoàn thành các test chưa chạy.
- Ảnh hưởng triển khai và việc cần chủ dự án thao tác/phê duyệt.

## 25/12/2026 — Trạng thái mới thay cho các mục tương ứng ở trên

- [x] A04, B01 và phần frontend B02, B05. Chốt email tùy chọn, di động VN +84, tỉnh/thành, một trong ba hệ. MailApp sau từng đăng ký, không chuyển trang.
- [x] Tạo bản Apps Script cục bộ B04, C01–C03 và kiểm thử mock một phần. Xem DEVELOPMENT_LOG.md.
- [ ] A03, A05, B02–B06. So khớp doPost và tiêu đề A–F thật, xác nhận người nhận, quyền và cấu hình staging. Kiểm tra redirect/CORS, saved, định dạng số, thời gian, mail và ghi đồng thời với dữ liệu giả khi được phép.
- [ ] C02–C06, D01–D03. Đánh giá quota, giới hạn, chống trùng bền vững, xử lý mail lỗi, chính sách dữ liệu, kiểm tra giao diện đủ CDN và nghiệm thu trước khi triển khai.

- [x] D02 — Kiểm tra lời nhắc tiếng Việt trên Chrome en-US và xóa lỗi khi đổi lựa chọn hệ đào tạo.

## 26/12/2026 — P1 (ưu tiên hơn danh sách trước)

- [x] Đối chiếu mã doPost cũ và tiêu đề A–E. P1 cục bộ đã đồng bộ tên cột, email, xử lý kết quả ghi, chống lặp ngắn hạn, thông báo và test mock. Xem P1_SETUP.md.
- [ ] Xác minh tài khoản thực thi, giới hạn quyền chia sẻ, người nhận và quyền Sheet. Xác nhận F trống trước khi chủ dự án duyệt đặt TrainingSystem ở F1. Không ghi đè cột đang dùng.
- [ ] Cài mã và thuộc tính trên staging riêng. Chạy checkRegistrationSetup và nghiệm thu AT-01 đến AT-18 theo phạm vi được cấp phép. Kiểm tra kỹ CORS, số 0, thời gian, giữ dữ liệu, mail và phản hồi khi gửi đồng thời.
- [ ] Sau nghiệm thu, xin duyệt phát hành, kiểm tra URL, phiên bản và phương án quay lại. P2 tiếp tục xử lý thư bỏ sót, giới hạn và chính sách lưu dữ liệu.

- [ ] 26/12/2026 — Trước khi thử lại, đối chiếu Executions khoảng 00 giờ 40 Việt Nam, phiên bản doPost, URL /exec đang dùng, quyền thực thi và cấu hình đích. Kết quả K7Q4 chưa xác nhận. Chỉ gửi lượt mới khi được duyệt.

- [ ] P1-R8M6 ngày 26/12 lúc 00 giờ 48 Việt Nam. Đối chiếu doPost trong Lượt thực thi của đúng deployment, trạng thái, thời gian và lỗi đã che dữ liệu. Chưa gửi lại.

- [ ] Kiểm tra Lượt thực thi của Web App lúc 00 giờ 52 ngày 26/12/2026 cho P1-N4T9 trước khi thử thêm. URL trong config.js không đổi so với lượt 00 giờ 48.

- [x] 26/12/2026 — P1-V6Q2 xác nhận gửi từ web cục bộ sang Web App thật, ghi đúng A–F, reset form và có thư trong Đã gửi. Các lượt trước chưa xác định nguyên nhân lỗi.
- [ ] Xác nhận thư đến hộp thư cán bộ và kiểm tra trên tên miền chính thức khi được phép.

- [x] 26/12/2026 — Đăng ký thật từ form cục bộ cho cả 3 hệ, đối chiếu A–F và mục Đã gửi. Kiểm tra thêm validation và chống trùng từng hệ bằng mock. Xác minh hộp thư người nhận và hosting vẫn còn mở.

- [x] Mẫu thông báo tóm tắt và chi tiết, có liên kết dòng, kiểm thử cục bộ.
- [ ] Xác nhận người nhận được phép xem chi tiết, cấu hình DETAILS_TO nếu cần, kiểm tra mẫu trên Gmail khi được phép. Chưa thay đổi deployment.

- [x] Mẫu thư chi tiết MAIL-Q7B2 ngày 26/12/2026 đã xác nhận trong Gmail Đã gửi, đủ 6 trường và liên kết đúng dòng. Còn kiểm tra hiển thị và phân loại thư tại hộp thư nhận.

## 26/12/2026 — Tối ưu ảnh, dọn CSS và responsive

- [x] Ảnh WebP responsive (logo 128/256w, poster 480/768/1080w), `srcset`/`sizes`, `width`/`height`, `loading="lazy"` cho poster, `fetchpriority="high"` cho logo, giữ nguyên favicon. Xem DEVELOPMENT_LOG.md.
- [x] Dọn style.css: gộp rule trùng, xóa rule chết, sửa border-left thành border-right, scope selector, thêm `min-height: 100dvh`.
- [x] Chốt thứ tự mobile: form trước, poster sau; desktop poster trái, form phải.
- [x] Chốt hành vi sau khi gửi: giữ alert + chuyển hướng về https://khoacntt.thanhdong.edu.vn khi thành công; alert lý do và giữ dữ liệu khi lỗi.
- [x] Test responsive tự động 8 kích thước 320–1440px và mock hành vi form: 99/99 đạt; test Apps Script 10/10.
- [ ] Đo lại trên CDN/font thật, thiết bị thật và tên miền hosting trước khi phát hành.
- [ ] Còn tồn đọng từ audit, chưa được duyệt xử lý: chặn lộ docs/mã nguồn khi serve bằng wrangler.jsonc, đưa config.js ra khỏi Git hoặc sửa README, bổ sung thông báo xử lý dữ liệu cá nhân, rà lại câu chữ trạng thái chưa xác nhận trong func.js.

## 26/12/2026 — Cân đối banner, vừa một màn hình 1920x1080

- [x] Giảm banner 277px → 200px, thu gọn nhịp dọc form; trang vừa 1920x1080 (nội dung kết thúc 979px).
- [x] Test responsive 9 kích thước và mock hành vi: 112/112 PASS.
- [ ] Đo lại trên trình duyệt thật có thanh địa chỉ (viewport thấp hơn 1080px) và CDN/font thật trước khi phát hành.
