# Website đăng ký tư vấn tuyển sinh — Khoa CNTT, TDU

Bộ bàn giao kỹ thuật từ cuộc trò chuyện ChatGPT, phục vụ tiếp tục công việc trong Codex. Không phải bản source đầy đủ, không phải bản phát hành, không xác nhận website đã deploy.

## 1. Mục tiêu
Trang tiếp nhận họ tên, số điện thoại, email và địa chỉ của thí sinh, kiểm tra dữ liệu, gửi lên Google Sheets thông qua Google Apps Script và thông báo khi có đăng ký mới. Giao diện tiếng Việt, trang trọng, mang nhận diện Khoa CNTT – Trường Đại học Thành Đông.

## 2. Kiến trúc dự kiến

```text
Trình duyệt (HTML/CSS/JS)
  → Validation + POST
  → Google Apps Script Web App (doPost)
  → Google Sheets (DataSheet1: tên theo snippet, cần kiểm tra)
  → MailApp (thông báo nội bộ; giải pháp đề xuất)
  ← JSON: xác nhận lưu hoặc lỗi
```

## 3. Các tài liệu
| File | Nội dung |
|---|---|
| AGENTS.md | Quy tắc Codex làm việc và phạm vi an toàn |
| docs/PROJECT_CONTEXT.md | Ngữ cảnh, mã được chia sẻ, cấu trúc và quyết định |
| docs/REQUIREMENTS.md | Yêu cầu nghiệp vụ, kỹ thuật và tiêu chí nghiệm thu |
| docs/DEVELOPMENT_LOG.md | Lịch sử vấn đề, hướng khắc phục, bằng chứng |
| docs/TODO.md | Backlog ưu tiên, checklist và điều kiện xác nhận |
| CODEX_START_PROMPT.md | Prompt khởi động; audit trước, sửa sau |

## 4. Cách dùng
1. Giải nén ZIP vào thư mục tạm. Đối chiếu tài liệu với repository thật. Nếu đã có AGENTS.md/README.md hoặc docs cùng tên, hợp nhất có chủ đích, không ghi đè tự động.
2. Mở repository trong Codex. Sao chép nội dung CODEX_START_PROMPT.md và gửi.
3. Yêu cầu Codex audit source và lập kế hoạch trước khi bạn duyệt chỉnh sửa.
4. Sau khi có source thật: nếu vẫn là HTML tĩnh, có thể preview bằng VS Code Live Server (port 5500 từng được thấy trong log) hoặc máy chủ tĩnh cục bộ, ví dụ `python -m http.server 5500` từ thư mục chứa index.html. Không chạy test với endpoint production mặc định; cần mock, staging hoặc quyền kiểm thử rõ ràng.

## 5. Cấu hình cần xác minh
- Sheet ID: lấy từ bảng tính được chủ dự án cấp quyền; không ghi ID thật vào bộ bàn giao.
- Tên tab: DataSheet1 được dùng trong snippet, chưa xác minh tab thực tế.
- Web App URL: cần URL deployment /exec thật được chủ dự án cung cấp qua cấu hình phù hợp. Không dùng URL AppSheet.
- Email quản trị: xác nhận danh sách người nhận được phép; đặt ở Apps Script Properties.
- Quy tắc email thí sinh: có mâu thuẫn giữa nhãn không dấu sao và thuộc tính required; cần chốt trước khi sửa.
- Scope: thông báo email được đề xuất; Telegram/Zalo và các tính năng khác chưa được duyệt.

## 6. Mức độ xác minh
Chỉ xác nhận nội dung xuất hiện trong mã/log do người dùng dán hoặc giải pháp trong hội thoại. Không có checkout source, không kiểm thử trình duyệt, không ghi Sheet, không gửi mail, không xác minh deployment. Toàn bộ ZIP chỉ gồm Markdown, không chứa tài sản hình ảnh hoặc thông tin xác thực thật.

## Cập nhật 26/12/2026 — ưu tiên hơn mô tả bàn giao cũ

Email tùy chọn. Số di động Việt Nam chấp nhận +84 và chuyển về 0. Địa chỉ chỉ cần tỉnh hoặc thành phố. Hệ đào tạo bắt buộc chọn Đại học, Liên thông hoặc Từ xa.

- Khi dựng trang, cung cấp config.js riêng cạnh index.html với window.TDU_WEBAPP_URL gán URL /exec đã duyệt. Tệp này được Git bỏ qua. URL trình duyệt đọc được không dùng để xác thực.
- apps-script/Registration.gs là bản tích hợp chưa triển khai. Kiểm tra doPost hiện có trước khi hợp nhất. Xem [các bước tích hợp và kiểm tra P1](docs/P1_SETUP.md). Đặt SHEET_ID, SHEET_NAME, NOTIFY_TO trong Script Properties. Chỉ sử dụng người nhận đã duyệt. Đặt múi giờ hiển thị bảng tính Asia/Ho_Chi_Minh.
- A1:F1 cần đúng FullName | Phone | Email | Address | SubmitDate | TrainingSystem. Nếu khác, kiểm tra ánh xạ trước, không tự đổi Sheet thật. Cột B ghi văn bản. Script không tạo cột.
- POST JSON dạng text/plain gồm name, phone, email, address, level. Chỉ reset nếu HTTP thành công, status là success và saved là true. Backend cũ thiếu saved sẽ dẫn đến trạng thái chưa xác nhận. Kiểm tra trên staging trước khi bật trang công khai.
- Giới hạn tạm 30 yêu cầu hợp lệ/phút toàn script. Script Properties ghi nhận nội dung trùng qua mã băm trong cửa sổ 5 phút. Chưa bảo đảm chống trùng lâu dài. Thư tóm tắt có hệ, giờ và liên kết dòng. Để bật chi tiết cho người nhận được duyệt, xem [cấu hình DETAILS_TO](docs/P1_SETUP.md) và [thư mẫu](docs/email-preview.html). Chưa có hàng đợi gửi lại thư lỗi.
