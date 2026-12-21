/* Service worker Thượng Hòa News+ (3.0): CHỈ lưu danh sách tệp giao diện tĩnh khai báo dưới đây.
   Không lưu: API máy chủ (khác tên miền), hồ sơ dân cư, token, tệp nghiệp vụ, dữ liệu cá nhân, mọi đường dẫn ngoài danh sách.
   Đổi số phiên bản V khi phát hành bản mới: bản cũ bị xóa, người dùng được báo "Có phiên bản mới". */
const NS = '|' + new URL(self.registration.scope).pathname;   // 4.1.2: bộ nhớ đệm riêng cho từng bản (thử, chính thức) cùng tên miền
const V = 'thuonghoanews-v4.1.2-th3' + NS;
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'css/app.css', 'js/core.js', 'js/citizen.js', 'js/officer.js', 'js/map.js', 'js/qr.js', 'js/community.js',
  'js/ws360.js', 'js/copilot.js', 'js/modun.js', 'js/app.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/logo-360.webp', 'icons/banner-que.webp'];
const SHELL_URLS = new Set(SHELL.map(p => new URL(p, self.registration.scope).href));
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('thuonghoanews-') && k !== V && (k.endsWith(NS) || k.indexOf('|') < 0)).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('message', e => { if (e.data === 'kich-hoat-ban-moi') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); u.hash = ''; u.search = '';
  if (e.request.method !== 'GET' || !SHELL_URLS.has(u.href)) return;          // ngoài danh sách: đi thẳng ra mạng, không lưu
  e.respondWith(fetch(u.href, { cache: 'no-cache' }).then(   // 4.1.2: luôn hỏi lại máy chủ (bỏ qua bộ đệm HTTP 10 phút của GitHub) → nhận bản mới ngayr => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(u.href, cp)); } return r; })
    .catch(() => caches.match(u.href).then(r => r || caches.match(new URL('index.html', self.registration.scope).href))));
});
