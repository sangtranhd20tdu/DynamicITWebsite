# AGENTS.md — TDU Admission

## Phạm vi và mục tiêu
Dự án thuộc TDU, phục vụ Khoa Công nghệ thông tin, Trường Đại học Thành Đông: tiếp nhận đăng ký tư vấn tuyển sinh, lưu Google Sheets và thông báo cho cán bộ phụ trách. Đây là hướng dẫn dành cho Codex khi làm việc với repository thật, không phải bằng chứng rằng repository đã được audit.

## Trình tự bắt buộc
1. Đọc AGENTS.md, README.md, toàn bộ docs/ (đặc biệt PROJECT_CONTEXT.md và TODO.md).
2. Kiểm tra thư mục, git status, branch, hướng dẫn cục bộ, source và cấu hình thực tế. Không suy đoán rằng snippet trong tài liệu là bản đang chạy.
3. Báo cáo hiện trạng, bằng chứng theo file/dòng, rủi ro, điểm chưa xác minh và kế hoạch ưu tiên. **Chỉ audit ở lượt khởi động; chờ chủ dự án xác nhận trước khi chỉnh source.**
4. Sau khi được duyệt, làm từng nhiệm vụ nhỏ; không ghi đè thay đổi của người dùng.
5. Kiểm thử phù hợp; tách test cục bộ, test mock, test staging và test production. Cập nhật docs/DEVELOPMENT_LOG.md, docs/TODO.md theo kết quả thực tế.

## Quy tắc phát triển
- Giữ HTML5, CSS3, Bootstrap 5 và Vanilla JS; không tự ý chuyển framework, thêm backend hay thư viện.
- Giữ nhận diện riêng của TDU/Khoa CNTT và giao diện trang trọng, banner phía trên, bố cục ảnh giới thiệu và form. Không sao chép nguyên giao diện, logo, hình ảnh hoặc mã nguồn bên thứ ba. Chỉ sử dụng tài sản được phép.
- Ưu tiên semantic HTML, accessibility, responsive, Clean Code, DRY vừa đủ, KISS, tách trách nhiệm.
- Xác thực ở frontend và server. Không dùng việc bỏ CORS/response để chứng minh thành công. Chỉ báo thành công khi nhận xác nhận ghi dữ liệu; phân biệt trạng thái chưa xác định nếu phản hồi bị mất.
- Không tự ý đổi tên sheet, thứ tự cột, xóa dữ liệu, tạo deployment, thay đổi quyền truy cập hoặc gửi email thật. Không sửa production nếu chưa được phép.
- Số điện thoại là chuỗi, không parseInt/Number; bảo toàn số 0 đầu. Email bắt buộc hay tùy chọn cần chủ dự án xác nhận.
- Không lưu token, API key, mật khẩu, email quản trị thực, thông tin cá nhân, URL deployment thật vào tài liệu bàn giao/repository. Dùng cấu hình riêng hoặc Script Properties cho server. URL Web App được browser sử dụng không phải bí mật; không xem URL là cơ chế bảo mật.
- Các endpoint công khai cần validation, giới hạn dữ liệu/rate, cơ chế chống spam và chống ghi trùng phù hợp; không ghi PII vào log. Bảo vệ dữ liệu khỏi công thức bảng tính và HTML injection.
- Không commit/push, deploy, cấp quyền, gửi thông báo hoặc gọi endpoint thật nếu chưa được phép. Dùng dữ liệu tổng hợp khi thử nghiệm; không lấy dữ liệu thật từ Sheet.
- Đừng tuyên bố đã hoàn thành nếu chưa kiểm thử. Nêu rõ thiếu quyền, thiếu file hoặc giới hạn môi trường.

## Định nghĩa hoàn thành
Mỗi nhiệm vụ được coi là hoàn thành khi có yêu cầu được xác nhận, thay đổi tối thiểu phù hợp, test hoặc bằng chứng tương ứng, mô tả giới hạn và cập nhật tài liệu. Chỉ ghi PASS cho test thực sự chạy và quan sát được kết quả. Production readiness cần được đánh giá riêng.
