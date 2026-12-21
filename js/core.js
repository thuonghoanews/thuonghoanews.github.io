/* ====================================================================
   THƯỢNG HÒA NEWS+ — LÕI: hằng số, biểu tượng, tiện ích, kết nối máy chủ,
   trạng thái chung, bảng trượt, biểu mẫu, vị trí, cỡ chữ, mạng yếu.
   ==================================================================== */
const CFG = window.APP_CONFIG || {};
const OPT = {
  dien: ['Bình thường', 'Hộ nghèo', 'Hộ cận nghèo'], trangThai: ['Đang ở', 'Đã chuyển đi'], gioiTinh: ['Nam', 'Nữ'],
  tinhTrang: ['Thường trú', 'Tạm trú', 'Tạm vắng', 'Đã chuyển đi', 'Đã mất'],
  quanHe: ['Chủ hộ', 'Vợ', 'Chồng', 'Con', 'Cha', 'Mẹ', 'Ông', 'Bà', 'Cháu', 'Anh', 'Chị', 'Em', 'Con dâu', 'Con rể', 'Khác'],
  doiTuong: ['Người có công với cách mạng', 'Thân nhân người có công', 'Bảo trợ xã hội', 'Người khuyết tật', 'Trẻ em có hoàn cảnh đặc biệt'],
  loaiTb: ['Tin chung', 'Họp thôn', 'Khẩn', 'Tuyên truyền', 'Lịch công tác'],
  loaiPa: ['Giao thông', 'Điện, nước', 'Vệ sinh môi trường', 'Rác thải', 'An ninh trật tự', 'Thiên tai', 'Hạ tầng', 'Kiến nghị cộng đồng', 'Nội dung khác'],
  loaiKb: ['Sinh con', 'Chuyển đến', 'Chuyển đi', 'Qua đời', 'Đề nghị sửa thông tin', 'Đề nghị cập nhật địa chỉ', 'Bổ sung thông tin', 'Biến động khác'],
  ttBd: ['Mới khai báo', 'Chờ xác minh', 'Đang kiểm tra', 'Cần bổ sung', 'Đã xác minh', 'Đã cập nhật', 'Không chấp nhận'],
  ttPa: ['Mới gửi', 'Đã tiếp nhận', 'Cần bổ sung thông tin', 'Đã tổng hợp', 'Đã chuyển cơ quan có thẩm quyền'],
  vaiTro: ['Super Admin', 'Quản trị nghiệp vụ thôn', 'Cán bộ thôn', 'Cán bộ phụ trách xóm'],
  nguonTt: ['Trang tin xã', 'Facebook', 'Zalo', 'Báo chí', 'Khác']
};

/* ---------- Bộ biểu tượng SVG đồng nhất (nét 1.8, bo tròn) ---------- */
const IC = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/>',
  family: '<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="7" r="2.5"/><circle cx="12" cy="13" r="2"/><path d="M3 20c0-3 1.8-5 4-5s4 2 4 5M13 20c0-3 1.8-5 4-5s4 2 4 5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5"/>',
  nav: '<path d="M3 11l18-8-8 18-2-8z"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  person: '<circle cx="12" cy="7" r="3.5"/><path d="M12 11v9M7 14h10M9 21l3-4 3 4"/>',
  news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h6M7 12h10M7 16h10"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l3 3"/>', logout: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h11"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  megaphone: '<path d="M3 10v4l13 5V5z"/><path d="M16 9a3 3 0 0 1 0 6M6 15l1 5h3l-1-4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>', wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', back: '<path d="M15 5l-7 7 7 7"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  vote: '<path d="M4 20h16M6 16V8h12v8"/><path d="M9 12l2 2 4-4"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>', cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.5"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  store: '<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>', job: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 13h18"/>',
  album: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>', bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13v1M15 13v1M9 17h6"/>',
  zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  storm: '<path d="M7 16a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 9a4 4 0 0 1 0 7"/><path d="M12 13l-2 4h4l-2 4"/>', plane: '<path d="M2 16l20-8-20-6 4 7z"/><path d="M6 9l4 11 3-6"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  task: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>', volume: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>', idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.5 1.6-2 3-2s2.5.5 3 2M14 10h4M14 13h3"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-5"/><circle cx="15" cy="14" r="2.5"/><path d="M6 13h4M6 16h4"/>', cloud: '<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 11a4 4 0 0 1 0 7z"/>'
};
const LOGO_URL = CFG.LOGO_URL || 'icons/logo-360.webp';
const ic = (n, sz) => `<svg class="i" viewBox="0 0 24 24" width="${sz || 20}" height="${sz || 20}" aria-hidden="true">${IC[n] || ''}</svg>`;
const LOGO_OLD = `<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#fff"/><circle cx="24" cy="24" r="17" fill="none" stroke="#15803d" stroke-width="3" stroke-dasharray="80 27" transform="rotate(-60 24 24)"/><path d="M13 32V24l11-7 11 7v8z" fill="#0B3B9E"/><rect x="21.5" y="26" width="5" height="6" fill="#fff"/><path d="M24 8.5l1.6 4.4h4.6l-3.7 2.7 1.4 4.4L24 17.3 20.1 20l1.4-4.4-3.7-2.7h4.6z" fill="#f2b705"/></svg>`;

/* ---------- Tiện ích ---------- */
const $ = s => document.querySelector(s);
const $all = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const A = s => esc(JSON.stringify(String(s)));                     // tham số an toàn cho onclick
const money = n => (Math.round(+n || 0)).toLocaleString('vi-VN');
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const yearOf = s => { const m = String(s || '').match(/(\d{4})(?!.*\d{4})/); return m ? +m[1] : null; };
const p2 = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(); };
const dkey = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? +m[3] * 10000 + +m[2] * 100 + +m[1] : 0; };
const daysAgo = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? (Date.now() - new Date(+m[3], +m[2] - 1, +m[1]).getTime()) / 864e5 : 999; };
const initials = n => { const p = String(n || '?').trim().split(/\s+/); return (p[p.length - 1] || '?')[0].toUpperCase(); };
/* 4.1.2: tách bộ nhớ theo đường dẫn app – bản thử (/thuonghoanews-thu/) và bản chính thức (/) cùng tên miền không đọc lẫn dữ liệu lưu tạm, phiên của nhau */
const NSK = (() => { try { return 'th360@' + location.pathname.replace(/[^/]*$/, '') + ':'; } catch (e) { return 'th360:'; } })();
const store = { get(k) { try { return JSON.parse(localStorage.getItem(NSK + k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(NSK + k) : localStorage.setItem(NSK + k, JSON.stringify(v)); } catch (e) { } } };
function toast(m, ms) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', ms || 3200); }
function loading(on) { $('#loading').style.display = on ? 'grid' : 'none'; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ask = msg => { try { return window.confirm(msg); } catch (e) { return true; } };
function appUrl() { return CFG.APP_URL || (location.protocol.startsWith('http') ? location.origin + location.pathname : ''); }

/* ---------- Kết nối máy chủ: hết giờ chờ 25 giây, thử lại 1 lần với thao tác chỉ đọc ---------- */
/* Phiên đăng nhập: chỉ giữ trong sessionStorage (đóng app/tab là hết), máy chủ cấp phiên ngắn hạn (cán bộ 8 giờ, người dân 12 giờ).
   Không lưu mật khẩu, PIN. Xóa phiên cũ của bản 2.0 nếu còn trong localStorage. */
const sesGet = () => { try { return JSON.parse(sessionStorage.getItem(NSK + 'ses')); } catch (e) { return null; } };
const sesSet = v => { try { v == null ? sessionStorage.removeItem(NSK + 'ses') : sessionStorage.setItem(NSK + 'ses', JSON.stringify(v)); } catch (e) { } };
try { ['ses', 'pub:info', 'pub:thongBao', 'pub:tinTuc'].forEach(k => { sessionStorage.removeItem(k); localStorage.removeItem(k); }); } catch (e) { }   // dọn khóa cũ dùng chung
try { localStorage.removeItem('ses'); } catch (e) { }
let SES = sesGet();
const READ_ONLY = ['info', 'thongBao', 'tinTuc', 'thoiTiet', 'getData', 'hoCuaToi', 'phanAnhCuaToi', 'bienDongCuaToi', 'xemAnh'];
async function api(action, data, quiet) {
  if (!quiet) loading(true);
  try {
    const req = { action, data: data || {}, token: SES && SES.token };
    let res;
    if (CFG.API_URL) {
      let lastErr;
      for (let attempt = 0; attempt < (READ_ONLY.includes(action) ? 2 : 1); attempt++) {
        const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 25000);
        try { const r = await fetch(CFG.API_URL, { method: 'POST', body: JSON.stringify(req), signal: ctl.signal }); res = await r.json(); lastErr = null; break; }
        catch (e) { lastErr = e; await sleep(1200); }
        finally { clearTimeout(tm); }
      }
      if (lastErr) throw new Error(navigator.onLine === false ? 'Điện thoại đang mất mạng. Kiểm tra kết nối rồi thử lại.' : 'Mạng yếu, máy chủ chưa phản hồi. Vui lòng thử lại.');
    } else if (typeof window.handle_ === 'function') {
      await sleep(120); res = JSON.parse(JSON.stringify(window.handle_(JSON.parse(JSON.stringify(req)))));
    } else throw new Error('Chưa cấu hình API_URL trong file config.js.');
    if (!res.ok) {
      if (res.auth) logout(true);
      if (res.needPin && SES) { SES.needPin = true; sesSet(SES); render(); }
      if (res.needMfa && SES) { SES.needMfa = true; sesSet(SES); go('them', { sub: 'mfa' }); }
      throw new Error(res.error || 'Có lỗi xảy ra.');
    }
    return res.data;
  } catch (e) { if (!quiet) toast(e.message); throw e; }
  finally { if (!quiet) loading(false); }
}
/* Dữ liệu công khai (thông báo, tin, thông tin thôn) được lưu tạm trên máy để xem khi mạng yếu. Không lưu hồ sơ dân cư. */
async function apiPublic(action) {
  try { const d = await api(action, {}, true); store.set('pub:' + action, { t: Date.now(), d }); return d; }
  catch (e) { const c = store.get('pub:' + action); if (c) { S.offlineAt = c.t; return c.d; } throw e; }
}

/* ---------- Trạng thái chung ---------- */
let INFO = Object.assign({}, (store.get('pub:info') || {}).d || {}), TBL = null, TTL = null, MY = null, MYPA = null, D = null, DEFER = null;
const S = { tab: null, q: '', hoLoc: 'all', nkLoc: 'caotuoi', xom: '', nam: null, quyLoc: 'thieu', paLoc: 'Mới gửi', bdLoc: 'Chờ xác minh', sub: null, loginAs: 'dan', tbSeg: 'tb', offlineAt: 0 };
const role = () => SES ? SES.role : 'guest';
/** Quyền của cán bộ đang đăng nhập (giao diện chỉ ẩn/hiện; máy chủ mới là nơi kiểm tra quyền thật). */
const can = q => !!(SES && SES.role === 'cb' && ((D && D.me && D.me.quyen) || SES.quyen || []).indexOf(q) >= 0);

/* ---------- Khóa phiên khi không hoạt động (máy dùng chung) ---------- */
let LAST_ACT = Date.now();
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, () => LAST_ACT = Date.now(), { passive: true }));
setInterval(() => {
  if (!SES) return;
  const lim = (SES.role === 'cb' ? (+((D && D.cfg && D.cfg.KhoaPhienCanBo) || 15)) : 30) * 60000;
  if (Date.now() - LAST_ACT > lim) { logout(true); toast('Phiên đã khóa do không hoạt động. Vui lòng đăng nhập lại.'); }
}, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && SES && Date.now() - LAST_ACT > 15 * 60000 && SES.role === 'cb') LAST_ACT = 0; });

/** Thao tác nhạy cảm: hỏi lại mật khẩu (và mã 2 lớp nếu đã bật) rồi gọi API kèm xác thực. Không lưu mật khẩu. */
function xacThucLai(tieuDe, chay) {
  const mfa = D && D.me && D.me.mfa;
  openSheet('Xác nhận: ' + tieuDe, `<p class="muted">Thao tác quan trọng. Nhập lại mật khẩu của bạn${mfa ? ' và mã xác thực 2 lớp' : ''} để tiếp tục.</p>
    <form onsubmit="event.preventDefault();XTL()"><div class="f"><label for="xtPw">Mật khẩu</label><input id="xtPw" type="password" autocomplete="off"></div>
    ${mfa ? '<div class="f"><label for="xtOtp">Mã 6 số trong ứng dụng xác thực</label><input id="xtOtp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>' : ''}
    <div class="btns"><button class="btn" type="submit">${ic('lock')} Xác nhận</button></div></form>`);
  window.XTL = async () => { const xacThuc = $('#xtPw').value, otp = $('#xtOtp') ? $('#xtOtp').value : ''; if (!xacThuc) return toast('Nhập mật khẩu.'); closeSheet(); try { await chay({ xacThuc, otp }); } catch (e) { } };
  setTimeout(() => $('#xtPw') && $('#xtPw').focus(), 50);
}
/** Tải tệp CSV (UTF-8 có BOM để Excel đọc đúng tiếng Việt). */
function taiCSV(ten, cot, dong) {
  const q = v => { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const csv = '\ufeff' + [cot].concat(dong).map(r => r.map(q).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = ten; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/** Bảng dữ liệu dùng chung: tìm, lọc, sắp xếp, phân trang (máy tính); trên điện thoại hiện dạng thẻ. */
function bangDL(id, cfg) {
  const st = S['bang_' + id] = S['bang_' + id] || { q: '', sort: cfg.sort || 0, dir: 1, page: 0, size: cfg.size || 25 };
  const q = fold(st.q); let rows = cfg.rows.filter(r => !q || fold(cfg.cols.map(c => c.v(r)).join(' ')).includes(q));
  const c0 = cfg.cols[st.sort]; if (c0) rows = rows.slice().sort((a, b) => { const x = c0.k ? c0.k(a) : c0.v(a), y = c0.k ? c0.k(b) : c0.v(b); return (x > y ? 1 : x < y ? -1 : 0) * st.dir; });
  const pages = Math.max(1, Math.ceil(rows.length / st.size)); if (st.page >= pages) st.page = pages - 1;
  const view = rows.slice(st.page * st.size, st.page * st.size + st.size);
  const B = (k, v) => `S['bang_${id}'].${k}=${v};render()`;
  return `<div class="tbar"><input type="search" placeholder="${esc(cfg.ph || 'Tìm trong bảng…')}" value="${esc(st.q)}" oninput="clearTimeout(window._bt);window._bt=setTimeout(()=>{S['bang_${id}'].q=this.value;S['bang_${id}'].page=0;render();document.querySelector('.tbar input').focus()},300)" aria-label="Tìm trong bảng">
    <span class="muted">${rows.length.toLocaleString('vi-VN')} dòng</span>${cfg.tools || ''}</div>
  <div class="dtable"><table><thead><tr>${cfg.cols.map((c, i) => `<th onclick="${B('dir', st.sort === i ? -st.dir : 1)};S['bang_${id}'].sort=${i};render()" aria-sort="${st.sort === i ? (st.dir > 0 ? 'ascending' : 'descending') : 'none'}">${esc(c.t)}${st.sort === i ? (st.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
  <tbody>${view.map(r => `<tr ${cfg.open ? `onclick="${cfg.open(r)}" style="cursor:pointer"` : ''}>${cfg.cols.map(c => `<td data-t="${esc(c.t)}">${c.h ? c.h(r) : esc(c.v(r))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cfg.cols.length}" class="muted" style="text-align:center;padding:20px">Không có dữ liệu.</td></tr>`}</tbody></table></div>
  <div class="pager"><button class="chip" ${st.page ? '' : 'disabled'} onclick="${B('page', st.page - 1)}">‹ Trước</button><span class="muted">Trang ${st.page + 1}/${pages}</span><button class="chip" ${st.page < pages - 1 ? '' : 'disabled'} onclick="${B('page', st.page + 1)}">Sau ›</button>
  <select onchange="S['bang_${id}'].size=+this.value;S['bang_${id}'].page=0;render()" style="width:auto;padding:6px 10px" aria-label="Số dòng mỗi trang">${[25, 50, 100].map(n => `<option ${n === st.size ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
}

/* ---------- Bảng trượt, biểu mẫu ---------- */
function openSheet(title, html) { $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = html; $('#sheet').classList.remove('hidden'); $('#sheetCard').scrollTop = 0; }
function closeSheet() { $('#sheet').classList.add('hidden'); }
let FORM = null;
function openForm(title, fields, vals, onSave, onDelete, saveLabel) {
  vals = vals || {}; FORM = { fields, onSave, onDelete, base: Object.assign({}, vals) };
  const html = fields.map(f => {
    const v = vals[f.k] == null ? (f.def == null ? '' : f.def) : vals[f.k];
    let inp;
    if (f.type === 'select') inp = `<select id="f_${f.k}">${f.opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
    else if (f.type === 'textarea') inp = `<textarea id="f_${f.k}" rows="${f.rows || 2}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
    else inp = `<input id="f_${f.k}" ${f.pw ? 'type="password" autocomplete="new-password"' : 'type="text"'} ${f.type === 'number' || f.num || f.k === 'sdt' || (f.pw && /pin/i.test(title)) ? 'inputmode="numeric"' : ''} ${f.ro ? 'readonly' : ''} ${f.list ? `list="dl_${f.k}"` : ''} value="${esc(f.type === 'number' && v !== '' ? money(v) : v)}" placeholder="${esc(f.ph || '')}">${f.list ? `<datalist id="dl_${f.k}">${f.list.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}`;
    return `<div class="f"><label for="f_${f.k}">${esc(f.label)}${f.req ? ' *' : ''}</label>${inp}${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ''}</div>`;
  }).join('');
  openSheet(title, `<form onsubmit="event.preventDefault();submitForm()">${html}<div class="btns"><button class="btn" type="submit">${saveLabel || 'Lưu'}</button></div></form>` + (onDelete ? `<div class="btns"><button class="btn danger" onclick="FORM.onDelete()">${ic('trash')} Xóa</button></div>` : ''));
}
function submitForm() {
  const o = Object.assign({}, FORM.base);
  for (const f of FORM.fields) {
    let v = $('#f_' + f.k).value.trim();
    if (f.type === 'number') v = +v.replace(/[^\d]/g, '') || 0;
    if (f.req && !v) { toast('Vui lòng nhập: ' + f.label); $('#f_' + f.k).focus(); return; }
    o[f.k] = v;
  }
  Promise.resolve(FORM.onSave(o)).catch(() => { });
}
const searchBox = ph => `<div class="row"><input type="search" placeholder="${esc(ph)}" value="${esc(S.q)}" oninput="onSearch(this.value)" id="q"></div>`;
let qt; function onSearch(v) { clearTimeout(qt); qt = setTimeout(() => { S.q = v.trim(); const pos = $('#q') && $('#q').selectionStart; render(); const q = $('#q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) { } } }, 250); }

/* ---------- Cỡ chữ: 3 mức, nhớ trên máy ---------- */
function setFs(n) { n = Math.max(0, Math.min(2, n)); store.set('fs', n); document.documentElement.dataset.fs = n; }
setFs(store.get('fs') || 0);
const fsCtl = () => `<div class="fsctl"><span>${ic('text')} Cỡ chữ</span><button onclick="setFs(0)" class="${(store.get('fs') || 0) == 0 ? 'on' : ''}" aria-label="Chữ thường">A</button><button onclick="setFs(1)" class="${store.get('fs') == 1 ? 'on' : ''}" style="font-size:19px" aria-label="Chữ lớn">A</button><button onclick="setFs(2)" class="${store.get('fs') == 2 ? 'on' : ''}" style="font-size:23px" aria-label="Chữ rất lớn">A</button></div>`;

/* ---------- Mạng ---------- */
function netBar() {
  const off = navigator.onLine === false;
  $('#net').innerHTML = off ? `<div class="net">${ic('wifi')} Đang mất mạng. Một số thông tin công khai hiển thị theo lần tải trước.</div>` :
    (S.offlineAt ? `<div class="net warn">${ic('clock')} Mạng yếu: đang hiển thị thông tin lưu lúc ${new Date(S.offlineAt).toLocaleString('vi-VN')}.</div>` : '');
}
window.addEventListener('online', () => { S.offlineAt = 0; netBar(); }); window.addEventListener('offline', netBar);

/* ---------- Vị trí (nhà ở, sự việc) ---------- */
const mapsLink = v => `https://www.google.com/maps/search/?api=1&query=${v.lat},${v.lng}`;
const dirLink = v => `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`;
function parseLL(t) {
  const pats = [/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /[?&](?:q|query|destination|ll|center)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i, /^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/];
  for (const re of pats) { const m = String(t).match(re); if (m) return { lat: +m[1], lng: +m[2] }; }
  return null;
}
function getGPS() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Điện thoại không hỗ trợ lấy vị trí.'));
    loading(true);
    navigator.geolocation.getCurrentPosition(p => { loading(false); res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }); },
      e => { loading(false); rej(new Error(e.code === 1 ? 'Bạn chưa cho phép lấy vị trí. Bật quyền vị trí cho trình duyệt rồi thử lại.' : 'Không lấy được vị trí, hãy thử lại ngoài trời.')); },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}
function viTriHtml(v, cb) {
  if (!v) return '<p class="muted" style="margin-top:0">Chưa có vị trí.</p>';
  const vm = v.xacMinh === 'Đã xác minh' ? '<span class="tag g">Đã xác minh</span>' : '<span class="tag w">Chưa xác minh</span>';
  return `<div class="kv"><span>Tọa độ</span><b>${(+v.lat).toFixed(5)}, ${(+v.lng).toFixed(5)}</b><span>Xác minh</span><b>${vm}${v.acc ? ` <small class="muted">GPS ±${esc(v.acc)} m</small>` : ''}</b><span>Cập nhật</span><b style="font-weight:500">${esc(v.nguon || '')}</b></div>
    <div class="btns">${cb ? `<a class="btn" href="${dirLink(v)}" target="_blank" rel="noopener">${ic('nav')} Chỉ đường đến nhà</a>` : ''}<a class="btn ghost" href="${mapsLink(v)}" target="_blank" rel="noopener">${ic('map')} Mở trong Google Maps</a></div>`;
}
let VT_HO = null;
function viTriSheet(maHo) {
  VT_HO = maHo;
  openSheet('Vị trí nhà', `<p class="muted">Cách 1: đứng tại nhà (ngoài sân càng tốt), bấm nút dưới để lấy vị trí điện thoại. App hiển thị độ chính xác trước khi lưu.</p>
    <button class="btn gold" onclick="layGPS()">${ic('pin')} Lấy vị trí hiện tại</button>
    <p class="muted" style="margin-top:16px">Cách 2: trong Google Maps, chạm giữ vào ngôi nhà, sao chép tọa độ hoặc link chia sẻ rồi dán vào đây.</p>
    <div class="f"><input id="vtLink" placeholder="Dán link Google Maps hoặc tọa độ (VD: 15.39123, 108.78234)"></div>
    <button class="btn ghost" onclick="dungLink()">${ic('link')} Dùng link này</button>
    ${role() === 'dan' ? '<p class="muted">Vị trí bạn gửi ở trạng thái "Chưa xác minh" cho đến khi cán bộ thôn kiểm tra.</p>' : ''}
    ${maHo && D && D.hoMap[maHo] && D.hoMap[maHo].viDo ? `<div class="btns"><button class="btn danger" onclick="xoaViTri()">${ic('trash')} Xóa vị trí</button></div>` : ''}`);
}
async function luuViTri(ll) {
  if (!ask(`Lưu vị trí nhà: ${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}${ll.acc ? ' (độ chính xác ±' + Math.round(ll.acc) + ' m)' : ''}?`)) return;
  try {
    if (VT_HO) { setD(await api('capNhatViTriHo', { maHo: VT_HO, lat: ll.lat, lng: ll.lng, acc: ll.acc })); toast('Đã lưu vị trí.'); openHo(VT_HO); }
    else { MY = await api('capNhatViTri', { lat: ll.lat, lng: ll.lng, acc: ll.acc }); closeSheet(); render(); toast('Đã gửi vị trí nhà, chờ cán bộ xác minh.'); }
  } catch (e) { }
}
async function layGPS() { try { const g = await getGPS(); if (g.acc > 100) toast('Độ chính xác thấp (±' + Math.round(g.acc) + ' m). Nên ra sân rồi thử lại.'); luuViTri(g); } catch (e) { toast(e.message); } }
async function dungLink() {
  const t = $('#vtLink').value.trim(); if (!t) return toast('Dán link trước.');
  let ll = parseLL(t);
  if (!ll) { try { ll = await api('docViTri', { url: t }); } catch (e) { return; } }
  luuViTri(ll);
}
async function xoaViTri() { if (!ask('Xóa vị trí nhà của hộ này?')) return; setD(await api('xoaViTriHo', { maHo: VT_HO })); openHo(VT_HO); }

/* ---------- Ảnh: nén trước khi gửi (cạnh dài tối đa 1280 px, JPEG) ---------- */
function nenAnh(file) {
  return new Promise((res, rej) => {
    if (!/^image\//.test(file.type)) return rej(new Error('Chỉ chọn tệp ảnh.'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
    img.onerror = () => rej(new Error('Không đọc được ảnh.')); img.src = url;
  });
}

/* ---------- Thông báo, tin: dùng chung ---------- */
const SRC_C = { 'Trang tin xã': '#0B3B9E', 'Facebook': '#1877f2', 'Zalo': '#0068ff', 'Báo chí': '#44403c', 'Khác': '#78716c' };
function tbTag(l) { return `<span class="tag ${l === 'Khẩn' ? 'r' : l === 'Họp thôn' ? 'w' : ''}">${esc(l || 'Tin chung')}</span>`; }
function tbCard(t) { return `<button class="tb ${t.ghim === 'Có' ? 'pin' : ''}" onclick="openTb(${A(t.ma)})"><div class="h">${t.ghim === 'Có' ? '<span class="tag w">Ghim</span>' : ''}${tbTag(t.loai)}<span>${esc(t.ngay)}</span>${videoNhung(t.video) ? '<span class="tag">▶ Video</span>' : ''}</div><b>${esc(t.tieuDe)}</b><p>${esc(t.noiDung)}</p></button>`; }
/* 4.1.2: Bản tin thôn trình bày kiểu trang báo – tin chính ảnh lớn, các tin sau có ảnh nhỏ bên phải */
function tbAnh(t) { const a = t && t.anh && typeof anhSrc === 'function' ? anhSrc(t.anh) : ''; if (a) return a; const v = t && videoNhung(t.video); return v && v.anh || ''; }
/* 4.1.3: video nhúng từ YouTube, Facebook, TikTok, Google Drive – phát ngay trong bài, không tải tệp lên máy chủ */
function videoNhung(u) {
  u = String(u || '').trim(); if (!/^https:\/\//i.test(u)) return null; let m;
  if ((m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})/i)))
    return { src: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0&playsinline=1', anh: 'https://i.ytimg.com/vi/' + m[1] + '/hqdefault.jpg', doc: /shorts\//i.test(u), nguon: 'YouTube', link: u };
  if ((m = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i))) return { src: 'https://www.tiktok.com/embed/v2/' + m[1], doc: true, nguon: 'TikTok', link: u };
  if ((m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/i))) return { src: 'https://drive.google.com/file/d/' + m[1] + '/preview', nguon: 'Google Drive', link: u };
  if (/^https:\/\/([\w-]+\.)?(facebook\.com|fb\.watch|fb\.com)\//i.test(u)) return { src: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false', doc: /\/reel\//i.test(u), nguon: 'Facebook', link: u };
  if (/^https:\/\/([\w-]+\.)?tiktok\.com\//i.test(u)) return { src: '', nguon: 'TikTok', link: u };
  return null;
}
function videoHtml(t) {
  const v = videoNhung(t && t.video); if (!v) return '';
  if (!v.src) return `<a class="btn ghost" href="${esc(v.link)}" target="_blank" rel="noopener">${ic('play')} Xem video trên ${esc(v.nguon)}</a>`;
  return `<div class="vnhung ${v.doc ? 'doc' : ''}"><iframe src="${esc(v.src)}" title="Video" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
    <a class="muted vlink" href="${esc(v.link)}" target="_blank" rel="noopener">Không xem được? Mở video trên ${esc(v.nguon)} ›</a>`;
}
function vTag(t) { return t && videoNhung(t.video) ? '<span class="vplay" aria-label="Có video">▶</span>' : ''; }
function tbSapo(t, n) { const x = String(t.noiDung || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n).replace(/\s\S*$/, '') + '…' : x; }
function tbIcon(t) { return ic(t.loai === 'Họp thôn' || t.loai === 'Lịch công tác' ? 'calendar' : t.loai === 'Khẩn' ? 'alert' : 'megaphone', 30); }
function baoLead(t) {
  const a = tbAnh(t);
  return `<button class="blead" onclick="openTb(${A(t.ma)})"><div class="bph ${a ? '' : 'noimg'} ${t.loai === 'Khẩn' ? 'khan' : ''}" style="${a ? `background-image:url('${a.replace(/'/g, '%27')}')` : ''}">${a ? vTag(t) : tbIcon(t)}</div>
    <div class="bd"><div class="h">${tbTag(t.loai)}<span>${esc(t.ngay)}</span></div><b>${esc(t.tieuDe)}</b><p>${esc(tbSapo(t, 170))}</p></div></button>`;
}
function baoRow(t) {
  const a = tbAnh(t);
  return `<button class="brow" onclick="openTb(${A(t.ma)})"><span class="bd"><small>${esc(t.loai || 'Tin chung')} · ${esc(t.ngay)}</small><b>${esc(t.tieuDe)}</b><span class="sp">${esc(tbSapo(t, 90))}</span></span>
    <span class="bph ${a ? '' : 'noimg'} ${t.loai === 'Khẩn' ? 'khan' : ''}" style="${a ? `background-image:url('${a.replace(/'/g, '%27')}')` : ''}">${a ? vTag(t) : tbIcon(t)}</span></button>`;
}
/* 4.1.2: tin khu vực (Google Tin tức, trang xã) – mở bài gốc ở tab mới */
function tinAnh(t) { return t.anh && /^https:\/\//.test(t.anh) ? t.anh : ''; }
function baoTin(t, lead) {
  const a = tinAnh(t), mau = SRC_C[t.nguon] || '#1e3a8a';
  const ph = `<span class="bph ${a ? '' : 'noimg'}" style="${a ? `background-image:url('${a.replace(/'/g, '%27')}')` : `background:linear-gradient(135deg,${mau},#0a2a7a)`}">${a ? '' : `<span class="bsrc">${esc(t.nguon || 'Tin')}</span>`}</span>`;
  const meta = `${esc(t.nguon || 'Tin')}${t.ngay ? ' · ' + esc(t.ngay) : ''}`;
  return lead ? `<a class="blead ${a ? '' : 'khonganh'}" href="${esc(t.link)}" target="_blank" rel="noopener">${a ? ph.replace('<span class="bph', '<div class="bph').replace(/<\/span>$/, '</div>') : ''}<div class="bd"><div class="h"><span class="tag">${esc(t.nguon || 'Tin')}</span><span>${esc(t.ngay || '')}</span></div><b>${esc(t.tieuDe)}</b>${t.moTa ? `<p>${esc(t.moTa)}</p>` : ''}</div></a>`
    : `<a class="brow" href="${esc(t.link)}" target="_blank" rel="noopener"><span class="bd"><small>${meta}</small><b>${esc(t.tieuDe)}</b>${t.moTa ? `<span class="sp">${esc(t.moTa)}</span>` : ''}</span>${ph}</a>`;
}
/* Bản tin gộp: tin thôn đăng (≤ 30 ngày) lên đầu, sau đó tin khu vực đã xếp ưu tiên ở máy chủ */
/* ---------- 4.1.4: Bản tin dạng lướt ngang ---------- */
let LUOT_T = null;
function banTinLuot(tb, tin, n) {
  const moi = (tb || []).filter(t => t.ghim === 'Có' || daysAgo(t.ngay) <= 45).slice(0, 6).map(t => ({ k: 'tb', t }));
  const ds = moi.concat((tin || []).map(t => ({ k: 'tin', t }))).slice(0, n || 10); if (!ds.length) return '';
  const the = ({ k, t }) => {
    const a = k === 'tb' ? tbAnh(t) : tinAnh(t), mau = k === 'tb' ? '' : (SRC_C[t.nguon] || '#1e3a8a');
    const ph = `<span class="lph ${a ? '' : 'noimg'}" style="${a ? `background-image:url('${a.replace(/'/g, '%27')}')` : `background:linear-gradient(135deg,${mau || 'var(--red)'},#0a2a7a)`}">${a ? (k === 'tb' ? vTag(t) : '') : (k === 'tb' ? tbIcon(t) : `<span class="bsrc">${esc(t.nguon || 'Tin')}</span>`)}</span>`;
    const meta = `<span class="lmeta">${k === 'tb' ? tbTag(t.loai) : `<span class="tag">${esc(t.nguon || 'Tin')}</span>`}<span>${esc(t.ngay || '')}</span></span>`;
    return k === 'tb' ? `<button class="lc" onclick="openTb(${A(t.ma)})">${ph}<span class="lbd">${meta}<b>${esc(t.tieuDe)}</b></span></button>`
      : `<a class="lc" href="${esc(t.link)}" target="_blank" rel="noopener">${ph}<span class="lbd">${meta}<b>${esc(t.tieuDe)}</b></span></a>`;
  };
  setTimeout(luotChay, 50);
  return `<div class="luot" id="luot" aria-label="Bản tin, lướt ngang để xem thêm">${ds.map(the).join('')}</div><div class="lchm" id="lchm">${ds.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`;
}
function luotChay() {
  const el = document.getElementById('luot'); clearInterval(LUOT_T); if (!el) return;
  const cham = () => { const w = el.firstElementChild ? el.firstElementChild.offsetWidth + 12 : 1, i = Math.round(el.scrollLeft / w); document.querySelectorAll('#lchm i').forEach((x, j) => x.classList.toggle('on', j === i)); return i; };
  let nghi = 0; el.addEventListener('scroll', () => { cham(); }, { passive: true }); ['touchstart', 'pointerdown', 'wheel'].forEach(ev => el.addEventListener(ev, () => nghi = Date.now(), { passive: true }));
  if (store.get('motion') === 'low' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  LUOT_T = setInterval(() => { if (!document.body.contains(el)) return clearInterval(LUOT_T); if (Date.now() - nghi < 8000 || document.hidden) return;
    const w = el.firstElementChild.offsetWidth + 12, i = cham(), n = el.children.length; el.scrollTo({ left: (i + 1 < n ? i + 1 : 0) * w, behavior: 'smooth' }); }, 5000);
}

/* ---------- 4.1.4: Góc quê hương – các chuyên mục đời sống, đăng như bản tin (chọn Chuyên mục khi soạn) ---------- */
const GOC = [
  { cm: 'Ảnh quê', ten: 'Ảnh quê', mo: 'Khoảnh khắc đẹp của quê hương', ic: 'camera', mau: '#F5C542,#d97706' },
  { cm: 'Câu chuyện làng', ten: 'Câu chuyện làng', mo: 'Chuyện đông, chuyện tây', ic: 'chat', mau: '#16a34a,#065f46' },
  { cm: 'Người cao niên kể', ten: 'Người cao niên kể', mo: 'Chia sẻ cuộc sống của các vị cao niên', ic: 'users', mau: '#0EA5E9,#1e40af' },
  { cm: 'Mẹo vặt', ten: 'Mẹo vặt', mo: 'Mẹo hay trong nhà, ngoài vườn', ic: 'zap', mau: '#db2777,#9d174d' },
  { cm: 'Tấm gương', ten: () => 'Tấm gương ' + ((INFO.TenThon || '').replace(/^Thôn\s+/i, '') || 'quê hương'), mo: 'Người tốt, việc tốt', ic: 'person', mau: '#ef4444,#991b1b' },
  { cm: 'Ẩm thực quê', ten: 'Ẩm thực quê', mo: 'Món ngon, đặc sản quê nhà', ic: 'store', mau: '#f97316,#9a3412' }
];
const GOC_CM = GOC.map(g => g.cm);
const laGoc = t => GOC_CM.indexOf(t && t.chuyenMuc) >= 0;
const gocTen = g => typeof g.ten === 'function' ? g.ten() : g.ten;
function gocTiles() {
  return `<div class="goc">${GOC.map(g => { const ds = (TBL || []).filter(t => t.chuyenMuc === g.cm), a = ds.map(tbAnh).find(Boolean);
    return `<button class="gt" onclick="go('goc',{gocCm:${A(g.cm)}})" style="--gm:linear-gradient(140deg,${g.mau})">
      <span class="gbg" style="${a ? `background-image:url('${a.replace(/'/g, '%27')}')` : ''}"></span><span class="gic">${ic(g.ic, 20)}</span>
      <span class="gtx"><b>${esc(gocTen(g))}</b><small>${ds.length ? ds.length + ' bài' : esc(g.mo)}</small></span></button>`; }).join('')}</div>`;
}
function vGocQue() {
  const g = GOC.find(x => x.cm === S.gocCm) || GOC[0], ds = (TBL || []).filter(t => t.chuyenMuc === g.cm);
  if (!TBL) apiPublic('thongBao').then(d => { TBL = d; render(); }).catch(() => { });
  const tab = `<div class="gtabs">${GOC.map(x => `<button class="chip ${x.cm === g.cm ? 'on' : ''}" onclick="S.gocCm=${A(x.cm)};render()">${esc(gocTen(x))}</button>`).join('')}</div>`;
  const rong = `<div class="card" style="text-align:center"><p class="muted">Chưa có bài trong mục này. Ban thôn sẽ cập nhật sớm.</p>${role() === 'cb' ? '<p class="muted" style="font-size:12.5px">Cán bộ: soạn thông báo, ở ô Chuyên mục chọn “' + esc(g.cm) + '”.</p>' : ''}</div>`;
  const noiDung = !TBL ? skel(2) : !ds.length ? rong : g.cm === 'Ảnh quê'
    ? `<div class="gal">${ds.map(t => { const a = tbAnh(t); return `<button class="gi" onclick="openTb(${A(t.ma)})" style="${a ? `background-image:url('${a.replace(/'/g, '%27')}')` : ''}">${a ? vTag(t) : tbIcon(t)}<span>${esc(t.tieuDe)}</span></button>`; }).join('')}</div>`
    : banTin(ds);
  return `<div class="hero gochero" style="background:linear-gradient(140deg,${g.mau})"><small>Góc quê hương</small><b>${esc(gocTen(g))}</b><span>${esc(g.mo)}</span></div>${tab}${noiDung}`;
}

function banTinGop(tb, tin, n) {
  const moi = (tb || []).filter(t => t.ghim === 'Có' || daysAgo(t.ngay) <= 30).slice(0, 3).map(t => ({ k: 'tb', t }));
  const ds = moi.concat((tin || []).map(t => ({ k: 'tin', t }))).slice(0, n || 6);
  if (!ds.length) return '';
  return `<div class="bao">${ds.map(({ k, t }, i) => k === 'tb' ? (i ? baoRow(t) : baoLead(t)) : baoTin(t, !i)).join('')}</div>`;
}
function banTin(list, nRow) { if (!list.length) return ''; const [l, ...r] = list; return `<div class="bao">${baoLead(l)}${r.slice(0, nRow == null ? 99 : nRow).map(baoRow).join('')}</div>`; }
function newsCard(t) {
  const th = t.anh ? `<img src="${esc(t.anh)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.textContent=${A(t.nguon || 'Tin')};">` : esc(t.nguon || 'Tin');
  return `<a class="news" href="${esc(t.link)}" target="_blank" rel="noopener"><span class="th" style="background:${SRC_C[t.nguon] || '#78716c'}">${th}</span>
    <span style="flex:1"><small><b style="display:inline;color:${SRC_C[t.nguon] || '#78716c'};font-size:12.5px">${esc(t.nguon || '')}</b> · ${esc(t.ngay)}</small><b>${esc(t.tieuDe)}</b><small>${esc(t.moTa || '')}</small></span></a>`;
}
function connLinks() {
  const L = [['LinkZalo', 'Nhóm Zalo thôn', 'chat', '#0068ff'], ['LinkFacebook', 'Facebook thôn', 'users', '#1877f2'], ['LinkWebXa', 'Trang tin xã', 'globe', '#0B3B9E']].filter(x => INFO[x[0]]);
  return L.length ? `<div class="conn">${L.map(([k, l, i, c]) => `<a href="${esc(INFO[k])}" target="_blank" rel="noopener"><i style="background:${c}">${ic(i, 22)}</i>${l}</a>`).join('')}</div>` : '';
}
function openTb(ma) {
  const t = (TBL || []).find(x => x.ma === ma) || (D && D.tb.find(x => x.ma === ma)); if (!t) return;
  const a = tbAnh(t);
  openSheet(t.loai || 'Thông báo', `<article class="bviet">${videoNhung(t.video) ? videoHtml(t) : a ? `<img class="bimg" src="${esc(a)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<h2>${esc(t.tieuDe)}</h2><div class="muted">${esc(t.ngay)}${t.nguoiDang ? ' · ' + esc(t.nguoiDang) : ''}</div><div class="pre">${esc(t.noiDung)}</div></article>
    <div class="btns"><button class="btn gold" onclick="shareTb(${A(t.ma)})">${ic('share')} Chia sẻ lên Zalo, Facebook</button>${'speechSynthesis' in window ? `<button class="btn ghost" onclick="docTo(${A(t.ma)})">${ic('megaphone')} Đọc to</button>` : ''}</div>
    ${role() === 'cb' ? `<div class="btns"><button class="btn ghost" onclick="formTb(${A(t.ma)})">${ic('edit')} Sửa thông báo</button></div>` : ''}`);
}
/* Đọc to bằng giọng tiếng Việt có sẵn trên điện thoại (miễn phí, không gửi dữ liệu ra ngoài) */
function docTo(ma) {
  const t = (TBL || []).find(x => x.ma === ma) || (D && (D.tb || []).find(x => x.ma === ma));
  const txt = t ? t.tieuDe + '. ' + t.noiDung : String(ma || ''); if (!txt.trim()) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'vi-VN'; const v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang)); if (v) u.voice = v; else toast('Máy chưa có giọng đọc tiếng Việt, có thể đọc chưa chuẩn.'); speechSynthesis.speak(u); } catch (e) { toast('Thiết bị không hỗ trợ đọc to.'); }
}
function shareTb(ma) {
  const t = (TBL || []).find(x => x.ma === ma) || (D && D.tb.find(x => x.ma === ma)); if (!t) return;
  const url = appUrl() ? appUrl() + '#tb-' + ma : '';
  const txt = `${INFO.TenThon || ''}: ${t.tieuDe}\n\n${t.noiDung}${url ? '\n\nXem trên Thượng Hòa News+: ' + url : ''}`;
  const sheet = () => openSheet('Chia sẻ thông báo', `<p class="muted">Sao chép rồi dán vào nhóm Zalo, hoặc chia sẻ lên Facebook.</p><textarea id="tt" rows="7" readonly>${esc(txt)}</textarea>
    <div class="btns"><button class="btn" onclick="copyText()">${ic('copy')} Sao chép nội dung</button></div>
    <div class="btns">${INFO.LinkZalo ? `<a class="btn ghost" href="${esc(INFO.LinkZalo)}" target="_blank" rel="noopener">Mở nhóm Zalo thôn</a>` : ''}${url ? `<a class="btn ghost" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Chia sẻ lên Facebook</a>` : ''}</div>`);
  if (navigator.share) navigator.share({ title: t.tieuDe, text: txt }).catch(e => { if (!e || e.name !== 'AbortError') sheet(); }); else sheet();
}
function copyText() {
  const ta = $('#tt'); const ok = () => toast('Đã sao chép.');
  const fb = () => { ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Hãy giữ tay lên chữ để sao chép.'); } };
  if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(ok, fb); else fb();
}
function printHtml(html) { $('#print').innerHTML = html; try { window.print(); } catch (e) { toast('Trình duyệt này không cho in. Hãy mở app bằng Chrome hoặc Safari.'); } }


/* ====================================================================
   2.0 · GIAO DIỆN SÁNG / TỐI, CHUYỂN ĐỘNG, MÀN HÌNH KHỞI ĐỘNG
   ==================================================================== */
const LOGO = `<img class="logo" src="${LOGO_URL}" alt="Thượng Hòa News+">`;
function applyUi() {
  const m = store.get('ui') || 'light';
  const dark = m === 'dark' || (m === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.ui = dark ? 'dark' : 'light';
  document.documentElement.dataset.motion = store.get('motion') || 'full';
  const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = dark ? '#071A3D' : '#0B3B9E';
}
function setUi(m) { store.set('ui', m); applyUi(); render(); }
function setMotion(m) { store.set('motion', m); applyUi(); render(); }
applyUi();
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyUi);
const thCtl = () => { const m = store.get('ui') || 'light'; return `<div class="thctl"><span>${ic('moon')} Giao diện</span>${[['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo máy']].map(([k, l]) => `<button class="${m === k ? 'on' : ''}" onclick="setUi(${A(k)})">${l}</button>`).join('')}</div>`; };
function toggleUi() { setUi(document.documentElement.dataset.ui === 'dark' ? 'light' : 'dark'); }

/* Màn hình khởi động ~1,8 giây (0,3 giây nếu giảm chuyển động); không có âm thanh. */
function splash() {
  if (store.get('motion') === 'low' || sessionStorage.getItem('splashed')) return;
  try { sessionStorage.setItem('splashed', '1'); } catch (e) { }
  const s = document.createElement('div'); s.className = 'splash'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<div class="beam r"></div><div class="beam bl"></div><div class="ring b"></div><div class="ring"></div><img src="${LOGO_URL}" alt=""><div class="sl"><span>KẾT NỐI THÔNG TIN</span><span>NÂNG TẦM TIỆN ÍCH</span></div>`;
  for (let k = 0; k < 24; k++) { const d = document.createElement('i'); d.className = 'pt'; const a = Math.random() * 6.28, r = 170 + Math.random() * 140;
    d.style.cssText = `left:calc(50% + ${Math.cos(a) * r}px);top:calc(45% + ${Math.sin(a) * r}px);--tx:${-Math.cos(a) * r}px;--ty:${-Math.sin(a) * r}px;animation-delay:${Math.random() * .5}s;background:${k % 3 ? '#00C6FF' : '#FFD34E'}`; s.appendChild(d); }
  document.body.appendChild(s);
  const quick = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => { s.classList.add('out'); setTimeout(() => s.remove(), 500); }, quick ? 300 : 1800);
}

/* ====================================================================
   ÂM LỊCH VIỆT NAM (thuật toán Hồ Ngọc Đức, múi giờ +7) — tính trên máy, không cần mạng
   ==================================================================== */
const LUNAR = (() => {
  const INT = Math.floor, PI = Math.PI;
  const jd = (d, m, y) => { const a = INT((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; let j = d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - INT(yy / 100) + INT(yy / 400) - 32045; if (j < 2299161) j = d + INT((153 * mm + 2) / 5) + 365 * yy + INT(yy / 4) - 32083; return j; };
  const nm = k => { const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180; let J = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3; J += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mp * dr) + 0.0161 * Math.sin(dr * 2 * Mp) - 0.0004 * Math.sin(dr * 3 * Mp) + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mp)) - 0.0074 * Math.sin(dr * (M - Mp)) + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mp)) + 0.0010 * Math.sin(dr * (2 * F - Mp)) + 0.0005 * Math.sin(dr * (2 * Mp + M));
    const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2; return J + C - dt; };
  const nmd = k => INT(nm(k) + 0.5 + 7 / 24);
  const sl = j => { const T = (j - 0.5 - 7 / 24 - 2451545) / 36525, T2 = T * T, dr = PI / 180, M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    const DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M); let L = (L0 + DL) * dr; L = L - PI * 2 * INT(L / (PI * 2)); return INT(L / PI * 6); };
  const m11 = y => { const off = jd(31, 12, y) - 2415021, k = INT(off / 29.530588853); let n = nmd(k); if (sl(n) >= 9) n = nmd(k - 1); return n; };
  const leapOff = a11 => { const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5); let last, i = 1, arc = sl(nmd(k + i)); do { last = arc; i++; arc = sl(nmd(k + i)); } while (arc != last && i < 14); return i - 1; };
  const conv = (d, m, y) => { const dn = jd(d, m, y), k = INT((dn - 2415021.076998695) / 29.530588853); let ms = nmd(k + 1); if (ms > dn) ms = nmd(k); let a11 = m11(y), b11 = a11, ly;
    if (a11 >= ms) { ly = y; a11 = m11(y - 1); } else { ly = y + 1; b11 = m11(y + 1); }
    const ld = dn - ms + 1, diff = INT((ms - a11) / 29); let lm = diff + 11, leap = false;
    if (b11 - a11 > 365) { const lo = leapOff(a11); if (diff >= lo) { lm = diff + 10; if (diff == lo) leap = true; } }
    if (lm > 12) lm -= 12; if (lm >= 11 && diff < 4) ly -= 1; return { d: ld, m: lm, y: ly, leap }; };
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'], CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  return { conv, canChi: y => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12] };
})();
function homNay() {
  const n = new Date(), h = n.getHours(), al = LUNAR.conv(n.getDate(), n.getMonth() + 1, n.getFullYear());
  return { chao: h < 11 ? 'Chào buổi sáng' : h < 13 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối',
    duong: ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][n.getDay()] + ', ' + n.getDate() + '/' + (n.getMonth() + 1),
    am: al.d + '/' + al.m + (al.leap ? ' nhuận' : '') + ' ' + LUNAR.canChi(al.y) };
}

/* ====================================================================
   THỜI TIẾT: Open-Meteo (miễn phí, không cần khóa, dùng phi thương mại). Lưu đệm 30 phút.
   Không có tọa độ thôn hoặc không kết nối được → hiển thị đúng trạng thái, không dùng số giả.
   ==================================================================== */
let WX = null;
const WMO = c => c === 0 ? 'Trời quang' : c <= 3 ? 'Nhiều mây' : c <= 48 ? 'Sương mù' : c <= 57 ? 'Mưa phùn' : c <= 67 ? 'Mưa' : c <= 77 ? 'Mưa đá' : c <= 82 ? 'Mưa rào' : c <= 99 ? 'Dông' : '';
/* 4.1.2: Sheet tiếng Việt coi dấu chấm là phân cách hàng nghìn (15.3715 → 153715) – tự đưa về đúng độ */
function toaDoSo(v, max) { let x = parseFloat(String(v == null ? '' : v).trim().replace(/\.(?=.*\.)/g, '').replace(',', '.')); if (!isFinite(x) || x === 0) return NaN; while (Math.abs(x) > max) x /= 10; return parseFloat(x.toPrecision(15)); }
function loadWeather() {
  const lat = toaDoSo(INFO.ViDoThon, 90), lng = toaDoSo(INFO.KinhDoThon, 180);
  if (!isFinite(lat) || !isFinite(lng)) { WX = { msg: 'Chưa đặt tọa độ thôn' }; return; }
  const c = store.get('pub:wx'); if (c && Date.now() - c.t < 18e5) { WX = c.d; return; }
  if (loadWeather.busy) return; loadWeather.busy = true;
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code&timezone=Asia%2FHo_Chi_Minh`)
    .then(r => r.json()).then(j => { WX = { t: Math.round(j.current.temperature_2m), mo: WMO(j.current.weather_code) }; store.set('pub:wx', { t: Date.now(), d: WX }); })
    .catch(() => api('thoiTiet', {}, true).then(o => { WX = o && o.nhiet != null ? { t: o.nhiet, mo: WMO(o.ma) } : { msg: (o && o.msg) || 'Chưa kết nối' }; if (WX.t != null) store.set('pub:wx', { t: Date.now(), d: WX }); }))   // 4.1.2: dự phòng qua máy chủ
    .catch(() => { WX = { msg: 'Chưa kết nối' }; }).finally(() => { loadWeather.busy = false; if (WX && WX.msg === 'Chưa kết nối') setTimeout(() => { if (WX && WX.msg === 'Chưa kết nối') WX = null; }, 120000); if (S.tab === 'home') render(); });
}

/* ====================================================================
   DANH MỤC TIỆN ÍCH — quản trị bật, tắt, chọn nổi bật; người dân ghim yêu thích.
   status: ok (hoạt động) · link (liên kết ngoài) · soon (đang xây dựng, ghi rõ)
   ==================================================================== */
const TI = [
  ['giadinh', 'Gia đình tôi', 'family', '#2F7BFF,#0B3B9E', 'ok', "go('cn')"],
  ['bando', 'Bản đồ số', 'map', '#00C6FF,#0057D9', 'ok', "go('map')"],
  ['phananh', 'Phản ánh, kiến nghị', 'camera', '#fb7185,#e11d48', 'ok', "go('pa')"],
  ['khaibao', 'Khai báo dân cư', 'idcard', '#10b981,#087F68', 'ok', "SES&&SES.role==='dan'?formKhaiBao():go('cn')"],
  ['quy', 'Quỹ thôn', 'wallet', '#f59e0b,#b45309', 'ok', "go('cn')"],
  ['thongbao', 'Thông báo', 'bell', '#fb923c,#ea580c', 'ok', "go('tb',{tbSeg:'tb'})"],
  ['tinxa', 'Tin tức địa phương', 'news', '#38bdf8,#0369a1', 'ok', "go('tb',{tbSeg:'tin'})"],
  ['lich', 'Lịch cộng đồng', 'calendar', '#818cf8,#4f46e5', 'ok', "go('tb',{tbSeg:'sk'})"],
  ['danhba', 'Danh bạ cộng đồng', 'phone', '#2dd4bf,#0f766e', 'ok', 'danhBa()'],
  ['dvc', 'Hướng dẫn dịch vụ công', 'globe', '#60a5fa,#1d4ed8', 'link', 'dvc'],
  ['homnay', 'Hôm nay cần biết', 'sun', '#2F7BFF,#0B3B9E', 'ok', "go('hn',{hnNhom:''})"],
  ['tochuc', 'Lãnh đạo, tổ chức', 'users', '#60a5fa,#0057D9', 'ok', "go('tc',{tcSel:null})"],
  ['giaymoi', 'Giấy mời của tôi', 'mail', '#f59e0b,#b45309', 'ok', "go('gm')"],
  ['anninh', 'An ninh trật tự', 'shield', '#94a3b8,#334155', 'ok', "go('hn',{hnNhom:'An ninh trật tự'})"],
  ['luadao', 'Cảnh giác lừa đảo', 'alert', '#f87171,#b91c1c', 'ok', "go('hn',{hnNhom:'Cảnh báo lừa đảo'})"],
  ['thoitiet', 'Thời tiết', 'sun', '#fcd34d,#f59e0b', 'ok', 'xemThoiTiet()'],
  ['truyenthanh', 'Truyền thanh số', 'radio', '#c084fc,#7c3aed', 'soon', ''],
  ['cho', 'Chợ quê Thượng Hòa', 'store', '#4ade80,#15803d', 'soon', ''],
  ['vieclam', 'Việc làm', 'job', '#a78bfa,#6d28d9', 'soon', ''],
  ['rac', 'Lịch thu gom rác', 'truck', '#86efac,#16a34a', 'ok', "go('hn',{hnNhom:'Lịch thu gom rác'})"],
  ['catdien', 'Lịch cắt điện', 'zap', '#fde047,#ca8a04', 'ok', "go('hn',{hnNhom:'Lịch cắt điện'})"],
  ['thientai', 'Cảnh báo thiên tai', 'storm', '#7dd3fc,#0284c7', 'ok', "go('hn',{hnNhom:'Cảnh báo bão'})"],
  ['xaque', 'Người Thượng Hòa xa quê', 'plane', '#f9a8d4,#db2777', 'soon', ''],
  ['album', 'Album quê hương', 'album', '#fda4af,#be123c', 'soon', ''],
  ['troly', 'Trợ lý Thượng Hòa', 'bot', '#67e8f9,#0891b2', 'soon', ''],
  ['ykien', 'Ý kiến nhân dân', 'vote', '#bef264,#4d7c0f', 'soon', '']
];
const TI_DEFAULT = ['homnay', 'giadinh', 'bando', 'phananh', 'thongbao', 'giaymoi', 'lich'];
function tiBat() { const tat = String(INFO.TienIchTat || '').split(',').map(x => x.trim()); return TI.filter(t => tat.indexOf(t[0]) < 0); }
function tiNoiBat() {
  const bat = tiBat(), m = {}; bat.forEach(t => m[t[0]] = t);
  const pins = (store.get('pins') || []).filter(k => m[k]);
  const cfg = String(INFO.TienIchNoiBat || '').split(',').map(x => x.trim()).filter(k => m[k]);
  const order = [...new Set([...pins, ...(cfg.length ? cfg : TI_DEFAULT.filter(k => m[k]))])].slice(0, 7);
  return order.map(k => m[k]);
}
function tiCell(t, opt) {
  const [k, l, i, g, st, act] = t, [a, b] = g.split(','), pinned = (store.get('pins') || []).indexOf(k) >= 0;
  const icon = `<i style="background:linear-gradient(140deg,${a},${b})">${ic(i, 24)}</i>`, pm = opt && opt.pin && pinned ? `<span class="pinmk">${ic('star', 14)}</span>` : '';
  if (opt && opt.pin) return `<button class="u" onclick="ghimTi(${A(k)})" aria-label="Ghim ${esc(l)}">${pm}${icon}${esc(l)}${st === 'soon' ? '<em>Sắp có</em>' : ''}</button>`;
  if (st === 'soon') return `<button class="u off" onclick="toast(${A(l + ': đang xây dựng, sẽ có ở giai đoạn sau.')})">${icon}${esc(l)}<em>Sắp có</em></button>`;
  if (st === 'link') return `<a class="u" href="${esc(INFO.LinkDichVuCong || 'https://dichvucong.gov.vn')}" target="_blank" rel="noopener">${icon}${esc(l)}</a>`;
  return `<button class="u" onclick="${act}">${icon}${esc(l)}</button>`;
}
function ghimTi(k) { let p = store.get('pins') || []; p = p.indexOf(k) >= 0 ? p.filter(x => x !== k) : [k, ...p].slice(0, 7); store.set('pins', p); render(); toast(p.indexOf(k) >= 0 ? 'Đã ghim lên trang chủ.' : 'Đã bỏ ghim.'); }
function xemThoiTiet() {
  loadWeather();
  openSheet('Thời tiết', `<p>${WX && WX.t != null ? `<b style="font-size:32px">${WX.t}°C</b><br>${esc(WX.mo)}` : esc((WX && WX.msg) || 'Đang tải…')}</p>
    <p class="muted">Nguồn: Open-Meteo (open-meteo.com), cập nhật 30 phút một lần theo tọa độ trung tâm thôn. Cảnh báo thiên tai chính thức xem tại mục Thông báo (loại Khẩn) và thông tin của cơ quan chức năng.</p>`);
}

/* Minh họa trạng thái trống */
const emptyArt = (msg) => `<div class="empty"><svg width="96" height="80" viewBox="0 0 96 80" aria-hidden="true"><rect x="8" y="14" width="80" height="56" rx="12" fill="var(--card2)" stroke="var(--line)" stroke-width="2"/><path d="M8 52l22-18 16 12 14-10 28 20" fill="none" stroke="var(--fieldb)" stroke-width="3" stroke-linejoin="round"/><circle cx="64" cy="30" r="6" fill="var(--gold)"/></svg>${esc(msg)}</div>`;
const skel = n => Array.from({ length: n || 3 }, () => '<div class="skel"></div>').join('');

/* Hướng dẫn sử dụng lần đầu (3 bước), xem lại được trong Cá nhân */
function onboarding(force) {
  if (!force && store.get('onb')) return;
  const SL = [['home', 'Chào mừng đến Thượng Hòa News+', 'Nền tảng công dân số của Thôn Thượng Hòa – Xã Vạn Tường. Xem thông báo, tin tức, tiện ích cộng đồng ngay cả khi chưa đăng nhập.'],
    ['camera', 'Phản ánh chỉ một chạm', 'Bấm nút tròn ở giữa để gửi phản ánh kèm ảnh, vị trí. Thôn tiếp nhận, tổng hợp và chuyển đến cơ quan có thẩm quyền.'],
    ['family', 'Gia đình tôi, an toàn riêng tư', 'Lần đầu đăng nhập bằng họ tên, ngày sinh và mã kích hoạt do cán bộ thôn cấp, sau đó tự tạo mã PIN. Chỉ bạn xem được thông tin gia đình mình.']];
  let k = 0; const o = document.createElement('div'); o.className = 'onb';
  const draw = () => { o.innerHTML = `<div class="sl"><div class="ill">${ic(SL[k][0], 72)}</div><h2>${SL[k][1]}</h2><p>${SL[k][2]}</p></div>
    <div class="ft"><div class="dots">${SL.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div><button class="btn ghost sm" data-a="skip">Bỏ qua</button><button class="btn sm" data-a="next">${k < SL.length - 1 ? 'Tiếp' : 'Bắt đầu'}</button></div>`; };
  o.addEventListener('click', e => { const a = e.target.closest('button'); if (!a) return; if (a.dataset.a === 'next' && k < SL.length - 1) { k++; draw(); return; } store.set('onb', 1); o.remove(); });
  draw(); document.body.appendChild(o);
}
