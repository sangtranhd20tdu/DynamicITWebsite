const form = document.getElementById("registerForm");
const button = form.querySelector("button");
const feedback = document.getElementById("feedback");
const unknown = "Chưa xác nhận được kết quả. Vui lòng liên hệ Khoa trước khi gửi lại để tránh đăng ký trùng.";

function validEmail(email) {
  const parts = email.split("@");
  if (parts.length !== 2 || parts[0].length > 64) return false;
  const [local, domain] = parts;
  return /^[a-z0-9!#$%&'*+/=?^_{}|~\x60-]+(?:\.[a-z0-9!#$%&'*+/=?^_{}|~\x60-]+)*$/i.test(local)
    && domain.includes(".")
    && domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

const validationMessages = {
  name: "Vui lòng nhập họ và tên.",
  phone: "Vui lòng nhập số điện thoại di động.",
  email: "Vui lòng nhập đúng định dạng email.",
  address: "Vui lòng nhập tỉnh hoặc thành phố.",
  level: "Vui lòng chọn hệ đào tạo."
};

form.addEventListener("invalid", event => {
  const field = event.target;
  if (field.validity.valueMissing || field.validity.typeMismatch) {
    field.setCustomValidity(validationMessages[field.name]);
  }
}, true);

form.addEventListener("input", event => {
  if (event.target.name === "level") {
    for (const radio of form.elements.namedItem("level")) radio.setCustomValidity("");
  } else {
    event.target.setCustomValidity("");
  }
  feedback.textContent = "";
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (button.disabled) return;
  feedback.className = "";
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) data[key] = data[key].trim();
  data.phone = data.phone.replace(/[ .-]/g, "").replace(/^\+84/, "0");
  const invalid = (key, message) => {
    const field = form.elements.namedItem(key);
    field.setCustomValidity(message);
    field.reportValidity();
  };
  if (!data.name) return invalid("name", "Vui lòng nhập họ tên.");
  if (!/^0[35789]\d{8}$/.test(data.phone)) return invalid("phone", "Vui lòng nhập số di động Việt Nam hợp lệ.");
  if (data.email && !validEmail(data.email)) return invalid("email", "Vui lòng kiểm tra email.");
  if (!data.address) return invalid("address", "Vui lòng nhập tỉnh hoặc thành phố.");
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.TDU_WEBAPP_URL)) {
    feedback.textContent = "Trang chưa được cấu hình nhận đăng ký. Vui lòng liên hệ Khoa.";
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  for (const field of form.elements) field.disabled = true;
  button.textContent = "Đang gửi…";
  feedback.textContent = "";
  try {
    const response = await fetch(window.TDU_WEBAPP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(data),
      signal: controller.signal
    });
    if (!response.ok) throw new Error();
   const result = await response.json();

if (result.status === "success" && result.saved === true) {
  form.reset();
  alert("Đăng ký thành công! Chúng tôi sẽ liên hệ tư vấn trong thời gian ngắn nhất. Vui lòng kiểm tra email hoặc số điện thoại để nhận thông tin tư vấn.\n\nBạn sẽ được chuyển về trang chủ.");
  window.location.href = "https://khoacntt.thanhdong.edu.vn";
} else if (result.status === "error" && result.saved !== true) {
  const reason = result.message || result.error || result.reason || "Vui lòng kiểm tra lại thông tin hoặc liên hệ Khoa.";
  alert("Chưa lưu được đăng ký!\nLý do: " + reason);
} else {
  const reason = result.message || result.error || "Phản hồi không xác định từ máy chủ.";
  alert("Có lỗi xảy ra!\nLý do: " + reason);
}
} catch (err) {
  const reason =
    err?.name === "AbortError"
      ? "Quá thời gian chờ phản hồi từ máy chủ. Vui lòng thử lại."
      : err?.message || "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.";
  alert("Gửi đăng ký thất bại!\nLý do: " + reason);
} finally {
  clearTimeout(timer);
  for (const field of form.elements) field.disabled = false;
  button.textContent = "Gửi đăng ký";
}
});
button.disabled = false;
