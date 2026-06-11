// 1. Tham chiếu đến các input theo id chuẩn xác từ index.html
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const addressInput = document.getElementById("address");
const submitBtn = document.querySelector(".primary-btn");

// 2. Điền URL Web App chính xác mà bạn đã deploy thành công
const GOOGLE_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxSOs7XPR-OyLQC3H_bZ46-1AHc7jhnE29sLPdsFcGgdbB9zNML_RvfVMeZFyYmfAk/exec"; 

// Hàm kiểm tra định dạng email
function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

// Sự kiện click nút Gửi
submitBtn.addEventListener("click", function(e) {
  e.preventDefault();

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const address = addressInput.value.trim();

  // || !email , email và
  // Xác thực dữ liệu phía Frontend trước khi gửi
  if (!name || !phone  || !address) {
    alert("Vui lòng điền đủ họ tên, SĐT,  địa chỉ.");
    return;
  }
// Hàm kiểm tra nghiêm ngặt số điện thoại Việt Nam (Đúng định dạng đầu số và đủ 10 chữ số)
function isValidVietnamesePhone(phone) {
  const phoneRegex = /^(03|05|07|08|09)\d{8}$/;
  return phoneRegex.test(phone);
}
  // if (!isValidEmail(email)) {
  //   alert("Định dạng email không hợp lệ.");
  //   return;
  // }
  if(!isValidVietnamesePhone(phone)){
    alert("Định dạng số điện thoại không đúng!\nSố điện thoại bắt đầu bằng 0 và có 10 chữ số.");
    return;
  }

  // UX OPTIMIZATION: Khóa nút bấm để tránh người dùng nhấn spam liên tục tạo trùng lặp dữ liệu
  submitBtn.disabled = true;
  submitBtn.innerText = "Đang gửi thông tin...";

  // Đóng gói dữ liệu dạng Object phẳng
  const payload = {
    name: name,
    phone: "'" +phone,
    email: email,
    address: address
  };

  // 3. Thực hiện FETCH tối ưu hóa vượt rào CORS
  fetch(GOOGLE_WEBAPP_URL, {
    method: "POST",
    mode: "no-cors", // Kỹ thuật cốt lõi: Bỏ qua việc kiểm tra CORS phản hồi từ Google
    headers: {
      "Content-Type": "text/plain;charset=utf-8" // Tránh kích hoạt request OPTIONS (Preflight)
    },
    body: JSON.stringify(payload)
  })
  .then(() => {
    // Với mode "no-cors", nếu fetch không rơi vào .catch nghĩa là request đã gửi đi thành công!
    alert("Đăng ký thành công! Chúng tôi sẽ liên hệ với bạn sớm nhất.");
    window.location.href = 'https://khoacntt.thanhdong.edu.vn';
    // Làm sạch Form sau khi nộp thành công
    nameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";
    addressInput.value = "";
  })
  .catch(error => {
    console.error("Lỗi khi gửi dữ liệu:", error);
    alert("Không thể kết nối đến server. Vui lòng kiểm tra lại mạng Internet!");
  })
  .finally(() => {
    // Trả nút bấm về trạng thái sẵn sàng ban đầu
    submitBtn.disabled = false;
    submitBtn.innerText = "Gửi";
  });
});