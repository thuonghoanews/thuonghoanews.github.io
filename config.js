/*
 * CẤU HÌNH THƯỢNG HÒA NEWS+. Không đưa khóa bí mật, mật khẩu hay dữ liệu dân cư vào file này (file công khai trên GitHub).
 *
 * API_URL : dán "URL ứng dụng web" lấy ở Apps Script (Triển khai → Quản lý các bản triển khai),
 *           dạng https://script.google.com/macros/s/..../exec
 * APP_NAME: tên app hiển thị khi chưa tải xong (tên chính thức lấy từ trang CauHinh của Google Sheet).
 *           Nhớ sửa cả "name" và "short_name" trong file manifest.webmanifest cho khớp.
 * APP_URL : đường link app trên GitHub Pages (in lên phiếu cấp mã PIN cho người dân).
 */
window.APP_CONFIG = {
  API_URL: '',
  APP_NAME: 'Thượng Hòa News+',
  APP_URL: ''
};
