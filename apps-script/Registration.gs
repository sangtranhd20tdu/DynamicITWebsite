// Google Apps Script V8. Keep only one doPost in the project.
const TDU_HEADERS = ["FullName", "Phone", "Email", "Address", "SubmitDate", "TrainingSystem"];
const TDU_LIMIT = 30;
const TDU_WINDOW_MS = 5 * 60 * 1000;

function registrationResponse_(status, notificationSent) {
  const messages = {
    success: "Đã lưu đăng ký.",
    error: "Không thể lưu đăng ký.",
    unknown: "Chưa xác nhận được kết quả."
  };
  return ContentService.createTextOutput(JSON.stringify({
    status, saved: status === "success", message: messages[status], notificationSent
  })).setMimeType(ContentService.MimeType.JSON);
}

function validEmail_(email) {
  const parts = email.split("@");
  if (parts.length !== 2 || parts[0].length > 64) return false;
  const [local, domain] = parts;
  return /^[a-z0-9!#$%&'*+/=?^_{}|~\x60-]+(?:\.[a-z0-9!#$%&'*+/=?^_{}|~\x60-]+)*$/i.test(local)
    && domain.includes(".")
    && domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function parseRegistration_(body) {
  if (typeof body !== "string" || !body || body.length > 4096) return null;
  const data = JSON.parse(body);
  const limits = {name: 100, phone: 24, email: 254, address: 120, level: 20};
  if (!data || Object.keys(data).length !== 5) return null;
  for (const key of Object.keys(limits)) {
    const value = data[key];
    if (typeof value !== "string" || value.length > limits[key] || /[\u0000-\u001f]/.test(value)) return null;
    data[key] = value.trim();
  }
  data.phone = data.phone.replace(/[ .-]/g, "").replace(/^\+84/, "0");
  if (!data.name || !data.address || !/^0[35789]\d{8}$/.test(data.phone)) return null;
  if (data.email && !validEmail_(data.email)) return null;
  if (!["Đại học", "Liên thông", "Từ xa"].includes(data.level)) return null;
  return data;
}

function registrationSheet_(settings) {
  if (!settings.SHEET_ID || !settings.SHEET_NAME) throw new Error("Thiếu SHEET_ID hoặc SHEET_NAME.");
  const sheet = SpreadsheetApp.openById(settings.SHEET_ID).getSheetByName(settings.SHEET_NAME);
  if (!sheet) throw new Error("Không tìm thấy tab đã cấu hình.");
  const headers = sheet.getRange(1, 1, 1, TDU_HEADERS.length).getDisplayValues()[0];
  if (TDU_HEADERS.some((title, i) => title !== headers[i].trim())) {
    throw new Error("Kiểm tra A1:F1 theo thứ tự " + TDU_HEADERS.join(", "));
  }
  return sheet;
}

// Run manually in the editor. Reads headers and quota only. Does not send mail.
function checkRegistrationSetup() {
  const settings = PropertiesService.getScriptProperties().getProperties();
  registrationSheet_(settings);
  if (!settings.NOTIFY_TO || !validEmail_(settings.NOTIFY_TO)) {
    throw new Error("Đặt NOTIFY_TO thành một địa chỉ email hợp lệ.");
  }
  if (settings.DETAILS_TO && settings.DETAILS_TO !== settings.NOTIFY_TO) {
    throw new Error("DETAILS_TO phải trùng NOTIFY_TO hoặc để trống để dùng thư tóm tắt.");
  }
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error("Đã hết hạn mức gửi thư.");
  console.info("Đã đọc được tiêu đề A–F và còn hạn mức gửi thư. Chưa thử ghi hoặc gửi.");
}

// Six rotating minute slots, bounded to 30 fingerprints each. Called under ScriptLock.
// A pending record prevents a blind retry after an ambiguous write or interrupted flush.
function registrationWindow_(settings, key, now) {
  const minute = Math.floor(now / 60000);
  let current;
  for (let offset = 0; offset <= 5; offset++) {
    const at = minute - offset;
    const slot = "TDU_REG_V1_" + (at % 6);
    const bucket = JSON.parse(settings[slot] || "null");
    const entries = bucket && bucket.minute === at ? bucket.entries : {};
    const previous = entries[key];
    if (previous && now - previous.time < TDU_WINDOW_MS) {
      return {status: previous.saved ? "success" : "unknown"};
    }
    if (offset === 0) current = {slot, bucket: {minute, entries}};
  }
  if (Object.keys(current.bucket.entries).length >= TDU_LIMIT) return {status: "error"};
  return current;
}

function escapeMailHtml_(text) {
  const entities = {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"};
  return String(text).replace(/[&<>"']/g, ch => entities[ch]);
}

function registrationMail_(data, settings, sheet, row, submittedAt) {
  const time = Utilities.formatDate(submittedAt, "Asia/Ho_Chi_Minh", "HH:mm:ss 'ngày' dd/MM/yyyy");
  const link = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(settings.SHEET_ID)
    + "/edit#gid=" + sheet.getSheetId() + "&range=A" + row + ":F" + row;
  const fields = [["Hệ đào tạo", data.level], ["Thời gian", time]];
  // Only show personal details for the explicitly approved mailbox.
  if (settings.NOTIFY_TO && settings.DETAILS_TO === settings.NOTIFY_TO) {
    fields.push(["Họ và tên", data.name], ["Số điện thoại", data.phone],
      ["Email", data.email || "Không cung cấp"], ["Địa chỉ", data.address]);
  }
  const subject = "TDU – Đăng ký tư vấn mới";
  const note = "Thông tin nội bộ dành cho cán bộ tư vấn tuyển sinh.";
  const action = "Xem dòng " + row + " trên Google Sheets";
  const body = ["KHOA CÔNG NGHỆ THÔNG TIN – TRƯỜNG ĐẠI HỌC THÀNH ĐÔNG",
    "Đăng ký tư vấn mới", "", ...fields.map(([label, value]) => label + " — " + value),
    "", action, link, "", note].join("\n");
  const cells = fields.map(([label, value]) =>
    '<tr><th scope="row" align="left" valign="top" style="width:36%;padding:12px 8px;border-bottom:1px solid #dce5ef;color:#425773">'
    + label + '</th><td style="padding:12px 8px;border-bottom:1px solid #dce5ef;overflow-wrap:anywhere;word-break:break-word">'
    + escapeMailHtml_(value) + '</td></tr>').join("");
  const htmlBody = `<div lang="vi" style="background:#eef3fa;padding:16px 8px;font:15px/1.5 Arial,sans-serif;color:#132d4d">
    <div style="max-width:560px;background:white;margin:auto;border-radius:12px;overflow:hidden">
      <div style="background:#103e86;color:white;padding:20px;border-bottom:4px solid #f68b32">
        <div style="font-size:12px;letter-spacing:1px">TRƯỜNG ĐẠI HỌC THÀNH ĐÔNG</div>
        <strong>Khoa Công nghệ thông tin</strong>
      </div>
      <div style="padding:20px">
        <h1 style="font-size:22px;line-height:1.3;margin:0 0 8px;color:#103e86">Đăng ký tư vấn mới</h1>
        <table width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;font:15px/1.5 Arial,sans-serif;color:#132d4d">${cells}</table>
        <p style="margin:22px 0 16px"><a href="${escapeMailHtml_(link)}" style="display:inline-block;background:#103e86;color:white;font-weight:bold;text-decoration:none;padding:12px 16px;border-radius:7px">${action}</a></p>
        <div style="font-size:13px;color:#536781">${note}</div>
      </div>
    </div>
  </div>`;
  return {to: settings.NOTIFY_TO, subject, body, htmlBody, name: "Tuyển sinh Khoa CNTT – TDU"};
}

function doPost(e) {
  let writing = false;
  let saved = false;
  try {
    const data = parseRegistration_(e && e.postData && e.postData.contents);
    if (!data) return registrationResponse_("error");
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return registrationResponse_("unknown");
    let settings, sheet, row, submittedAt;
    try {
      const properties = PropertiesService.getScriptProperties();
      settings = properties.getProperties();
      const {name, phone, email, address, level} = data;

      const key = Utilities.base64EncodeWebSafe(Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        JSON.stringify([settings.SHEET_ID, settings.SHEET_NAME, name, phone, email, address, level]),
        Utilities.Charset.UTF_8
      ));
      const now = Date.now();
      const windowState = registrationWindow_(settings, key, now);
      if (windowState.status) return registrationResponse_(windowState.status);

      sheet = registrationSheet_(settings);
      row = sheet.getLastRow() + 1;
      if (row > sheet.getMaxRows()) sheet.insertRowsAfter(row - 1, 1);
      const literal = value => /^[=+\-@]/.test(value) ? "'" + value : value;
      sheet.getRange(row, 2).setNumberFormat("@");
      const {slot, bucket} = windowState;
      bucket.entries[key] = {time: now, saved: false};
      properties.setProperty(slot, JSON.stringify(bucket));
      submittedAt = new Date();
      writing = true;
      sheet.getRange(row, 1, 1, 6).setValues([[
        literal(name), phone, literal(email), literal(address), submittedAt, level
      ]]);
      SpreadsheetApp.flush();
      saved = true;
      bucket.entries[key].saved = true;
      try {
        properties.setProperty(slot, JSON.stringify(bucket));
      } catch (error) {
        console.warn("Không cập nhật được trạng thái chống ghi trùng sau khi lưu.");
      }
    } finally {
      lock.releaseLock();
    }

    if (!settings.NOTIFY_TO || !validEmail_(settings.NOTIFY_TO)) return registrationResponse_("success", false);
    MailApp.sendEmail(registrationMail_(data, settings, sheet, row, submittedAt));
    return registrationResponse_("success", true);
  } catch (error) {
    if (saved) {
      console.warn("Đã lưu đăng ký nhưng chưa xác nhận gửi thư.");
      return registrationResponse_("success", false);
    }
    return registrationResponse_(writing ? "unknown" : "error");
  }
}
