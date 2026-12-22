/* Service worker Thượng Hòa News+ (3.0): CHỈ lưu danh sách tệp giao diện tĩnh khai báo dưới đây.
   Không lưu: API máy chủ (khác tên miền), hồ sơ dân cư, token, tệp nghiệp vụ, dữ liệu cá nhân, mọi đường dẫn ngoài danh sách.
   Đổi số phiên bản V khi phát hành bản mới: bản cũ bị xóa, người dùng được báo "Có phiên bản mới". */
const NS = '|' + new URL(self.registration.scope).pathname;   // 4.1.2: bộ nhớ đệm riêng cho từng bản (thử, chính thức) cùng tên miền
const V = 'thuonghoanews-v4.1.4b' + NS;
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'css/app.css', 'js/core.js', 'js/citizen.js', 'js/officer.js', 'js/map.js', 'js/qr.js', 'js/community.js',
  'js/ws360.js', 'js/copilot.js', 'js/modun.js', 'js/app.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/logo-360.webp', 'icons/banner-que.webp'];
const SHELL_URLS = new Set(SHELL.map(p => new URL(p, self.registration.scope).href));
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('thuonghoanews-') && k !== V && (k.endsWith(NS) || k.indexOf('|') < 0)).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('message', e => { if (e.data === 'kich-hoat-ban-moi') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); u.hash = ''; u.search = '';
  if (e.request.method !== 'GET' || !SHELL_URLS.has(u.href)) return;          // ngoài danh sách: đi thẳng ra mạng, không lưu
  // 4.1.2: luôn hỏi lại máy chủ (bỏ qua bộ đệm HTTP 10 phút của GitHub) để nhận bản mới ngay
  e.respondWith(fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(u.href, cp)); } return r; })
    .catch(() => caches.match(u.href).then(r => r || caches.match(new URL('index.html', self.registration.scope).href))));
});
/* 4.1.4: thông báo đẩy. Tín hiệu không mang nội dung; điện thoại hỏi máy chủ tiêu đề bản tin công khai mới nhất rồi hiện thông báo.
   Không lưu nội dung này vào bộ nhớ đệm. */
let API_URL_SW = '';
try { self.window = self; importScripts('config.js'); API_URL_SW = (self.APP_CONFIG && self.APP_CONFIG.API_URL) || ''; } catch (e) { }
self.addEventListener('push', e => {
  const ten = (self.APP_CONFIG && self.APP_CONFIG.APP_NAME) || 'Thông báo từ thôn';
  e.waitUntil((API_URL_SW ? fetch(API_URL_SW, { method: 'POST', body: JSON.stringify({ action: 'tinDay', data: {} }), cache: 'no-store' }).then(r => r.json()).then(r => r && r.ok ? r.data : null).catch(() => null) : Promise.resolve(null))
    .then(t => self.registration.showNotification(t && t.loai === 'Khẩn' ? '⚠️ ' + ten + ' – Tin khẩn' : ten, {
      body: t && t.tieuDe ? t.tieuDe : 'Có bản tin mới từ thôn. Chạm để xem.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
      tag: 'tb-' + (t && t.ma || 'moi'), renotify: true, data: { ma: t && t.ma || '' } })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const ma = (e.notification.data || {}).ma, url = new URL(ma ? './#tb-' + encodeURIComponent(ma) : './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope)); if (c) { c.postMessage({ moTb: ma }); return c.focus(); } return self.clients.openWindow(url); }));
});
