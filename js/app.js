/* ====================================================================
   THƯỢNG HÒA NEWS+ · ĐIỀU HƯỚNG, KHUNG HIỂN THỊ, KHỞI ĐỘNG (giao diện 2.0, chức năng 3.0)
   ==================================================================== */
const TABS = {
  /* 4.0: nút giữa là Trang chủ (thay Camera); phản ánh chuyển thành nút nổi; ô đầu là Tiện ích */
  guest: [['ti', 'Tiện ích', 'grid'], ['map', 'Bản đồ', 'map'], ['home', 'Trang chủ', 'home', 'mid'], ['tb', 'Thông báo', 'bell'], ['cn', 'Cá nhân', 'user']],
  dan: [['ti', 'Tiện ích', 'grid'], ['map', 'Bản đồ', 'map'], ['home', 'Trang chủ', 'home', 'mid'], ['tb', 'Thông báo', 'bell'], ['cn', 'Cá nhân', 'user']],
  cb: [['tq', 'Tổng quan', 'chart'], ['hodan', 'Hộ dân', 'users', 0, 'dl.xem'], ['nk', 'Nhân khẩu', 'person', 0, 'dl.xem'], ['pa', 'Lắng nghe', 'chat', 0, 'pa.xem'], ['them', 'Thêm', 'grid']]
};
TABS.tv = TABS.guest;
const tabsOf = r => TABS[r].filter(t => !t[4] || !D || can(t[4]));
/* Trang con không nằm trên thanh điều hướng */
const EXTRA = { ti: vTienIch, hn: vHomNay, tc: vToChucCN, gm: vGiayMoiCN, goc: vGocQue };
function soTbMoi() { const seen = store.get('tbSeen') || 0; return (TBL || []).filter(t => dkey(t.ngay) > seen).length; }
function brand() {
  document.title = INFO.TenApp || 'Thượng Hòa News+';
  $('#appName').textContent = (INFO.TenApp || CFG.APP_NAME || 'Thượng Hòa News+').toUpperCase();
  $('#appSub').textContent = [INFO.TenThon || 'Thôn Thượng Hòa', INFO.TenXa || 'Xã Vạn Tường'].join(' – ').replace(' (bản demo)', '');
  const r = role(), nm = SES ? (SES.role === 'cb' ? SES.hoTen : (SES.hoTen || SES.maHo)) : '';
  const n = r === 'cb' ? (typeof vcxTong === 'function' ? vcxTong() : (D && D.paMoi) || 0) : soTbMoi();
  // 4.1.5: nút có chữ ghi chú; người dân chỉ giữ nút Sáng/Tối (Thông báo, Cá nhân đã có ở thanh dưới)
  const toi = document.documentElement.dataset.ui === 'dark';
  $('#hdBtns').innerHTML = `<button class="hib lb" onclick="toggleUi()" aria-label="Đổi giao diện sáng, tối">${ic(toi ? 'sun' : 'moon', 18)}<small>${toi ? 'Sáng' : 'Tối'}</small></button>`
    + (r === 'cb' ? `<button class="hib lb" onclick="moViecCanXuLy()" aria-label="Việc cần xử lý${n ? ', ' + n + ' việc' : ''}">${ic('bell', 18)}<small>Việc</small>${n ? `<span class="dotb">${n > 99 ? '99+' : n}</span>` : ''}</button>
    <button class="hib lb" onclick="go('them')" aria-label="Tài khoản ${esc(nm)}" style="background:var(--gold);color:#3b2600;font-weight:800"><b>${esc(initials(nm))}</b><small>Tôi</small></button>` : '');
  $('#demoNote').innerHTML = window.DEMO ? '<div class="demo">Bản demo, toàn bộ là dữ liệu giả lập. Tải lại trang là mất thay đổi.</div>' : '';
  document.body.classList.toggle('cb', r === 'cb');
}
function render() {
  if (S.xemCD && role() !== 'cb') S.xemCD = false;
  const r = S.xemCD ? 'guest' : role(), tabs = tabsOf(r);   // 4.0: cán bộ xem app như người dân
  netBar(); brand(); document.body.classList.toggle('cb', r === 'cb');
  if ((r === 'dan' || r === 'tv') && SES.needPin) { $('#tabs').innerHTML = ''; $('#fab').hidden = true; $('#view').innerHTML = vTaoPin(); return; }
  if (!tabs.some(t => t[0] === S.tab) && !(r !== 'cb' && (EXTRA[S.tab] || S.tab === 'pa'))) S.tab = r === 'cb' ? tabs[0][0] : 'home';
  $('#tabs').innerHTML = tabs.map(([k, l, i, mid]) => {
    const badge = r === 'cb' && k === 'pa' && D && D.paMoi ? `<span class="dot">${D.paMoi}</span>` : r !== 'cb' && k === 'tb' && soTbMoi() ? `<span class="dot">${soTbMoi() > 99 ? '99+' : soTbMoi()}</span>` : '';
    if (mid) return `<button class="mid ${S.tab === k ? 'on' : ''}" onclick="go(${A(k)})" aria-label="${l}"><span class="ring">${ic(i, 28)}</span><span class="l">${l}</span></button>`;
    return `<button class="${S.tab === k ? 'on' : ''}" onclick="go(${A(k)})" aria-label="${l}">${ic(i, 24)}<span class="l">${l}</span>${badge}</button>`;
  }).join('');
  $('#fab').hidden = r === 'cb' ? !(S.tab === 'hodan' || (S.tab === 'them' && ['tb', 'tt', 'quy'].includes(S.sub))) : ['pa', 'cn', 'chat', 'hs', 'map', 'ti'].includes(S.tab);
  $('#fab').classList.toggle('fabpa', r !== 'cb'); $('#fab').innerHTML = r === 'cb' ? '+' : `${ic('camera', 22)}<span>Phản ánh</span>`; $('#fab').setAttribute('aria-label', r === 'cb' ? 'Thêm mới' : 'Gửi phản ánh, kiến nghị');
  const V = {
    guest: { home: vHome, map: vMap, pa: vPhanAnh, tb: vThongBao, cn: vCaNhan },
    dan: { home: vHome, map: vMap, pa: vPhanAnh, tb: vThongBao, cn: vCaNhan },
    tv: { home: vHome, map: vMap, pa: vPhanAnh, pa_cu: () => `<div class="hero"><small>Thượng Hòa lắng nghe</small><b>Gửi phản ánh, kiến nghị</b><span>Phản ánh gắn với hộ gia đình nên cần tài khoản đã xác minh công dân. Vào Cá nhân để gửi đề nghị xác minh.</span></div><button class="btn" onclick="go('cn')">${ic('shield')} Xác minh tài khoản</button>`, tb: vThongBao, cn: vCaNhan },
    cb: { tq: vTongQuan, hodan: vHoDan, nk: vNhanKhau, pa: vPaQL, them: vThem }
  }[r];
  if (S.xemCD) V.cn = () => '';
  const fn = V[S.tab] || EXTRA[S.tab];
  const xem = S.xemCD ? `<div class="alertb" style="background:linear-gradient(135deg,#0057D9,#071A3D);color:#fff">${ic('eye', 24)}<span><b>Đang xem app như người dân</b><small>Tài khoản cán bộ vẫn đăng nhập</small></span><button class="btn sm" style="margin-left:auto;background:#fff;color:#0057D9" onclick="S.xemCD=false;S.tab='them';S.sub=null;render()">${ic('back', 16)} Về quản trị</button></div>` : '';
  $('#view').innerHTML = (r === 'cb' && !D) ? skel(4) : xem + fn();
  if (S.tab === 'tb' && TBL && TBL.length) store.set('tbSeen', Math.max(...TBL.map(t => dkey(t.ngay))));
}
function go(tab, opt) {
  S.tab = tab; S.q = ''; S.cnSub = null; S.layersOpen = 0;
  if (opt) Object.assign(S, opt); else if (tab === 'them') S.sub = null;
  if (role() === 'dan' && (tab === 'cn' || tab === 'map' || tab === 'home') && !MY) loadMy();
  if (role() === 'tv' && tab === 'cn' && !TVI) loadTV();
  if (tab === 'gm') GMS = null; if (tab === 'hn') HN = null;
  render(); window.scrollTo(0, 0);
}
function loadCB() { return api('getData', {}, true).then(setD).then(render).catch(() => { }); }

/* ---------- Khởi động ---------- */
splash();
$('#sheetClose').onclick = closeSheet;
$('#sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
$('#fab').onclick = () => role() !== 'cb' ? go('pa') : S.tab === 'hodan' ? formHo() : S.sub === 'tt' ? formTt() : S.sub === 'quy' ? formChi() : formTb();
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); DEFER = e; if (['cn', 'them'].includes(S.tab)) render(); });
/* PWA: cập nhật có kiểm soát — có bản mới thì hỏi người dùng, không tự tải lại giữa lúc đang nhập liệu. */
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.DEMO && CFG.API_URL) navigator.serviceWorker.register('sw.js').then(reg => {
  const bao = w => { if (!w || !navigator.serviceWorker.controller) return; $('#net').innerHTML = `<div class="net warn">${ic('refresh')} Có phiên bản mới của Thượng Hòa News+. <button class="btn sm" style="width:auto;min-height:34px;padding:4px 12px" onclick="this.disabled=true;window.__swW.postMessage('kich-hoat-ban-moi')">Cập nhật</button></div>`; window.__swW = w; };
  if (reg.waiting) bao(reg.waiting);
  reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed') bao(w); }); });
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload());
  setInterval(() => reg.update().catch(() => { }), 3600e3);
}).catch(() => { });
$('#logoBox').innerHTML = LOGO;
render();
/* 4.1.3: đếm lượt truy cập ẩn danh – 1 lượt/điện thoại/ngày; không gửi thông tin cá nhân. Cán bộ đang đăng nhập không tính. */
setTimeout(() => { try { const h = today(); if (store.get('ltc') === h || (typeof role === 'function' && role() === 'cb')) return;
  api('ghiLuot', {}, true).then(() => store.set('ltc', h)).catch(() => { }); } catch (e) { } }, 2500);
apiPublic('info').then(i => { INFO = Object.assign(INFO, i); if (i.loaiPa) OPT.loaiPa = i.loaiPa; if (i.loaiDd) OPT.loaiDd = i.loaiDd; WX = null; render(); }).catch(() => { });
if (SES && SES.role === 'cb') loadCB(); else if (SES && SES.role === 'dan' && !SES.needPin) loadMy(); else if (SES && SES.role === 'tv') loadTV();
/* QR kích hoạt: #kh=MÃ → mở sẵn màn hình kích hoạt (QR không chứa dữ liệu cá nhân) */
const khm = location.hash.match(/^#kh=([A-Z0-9-]{8,9})$/i);
if (khm && !SES) { S.loginAs = 'dan'; S.loginMode = 'ns'; S.askKh = true; S.khQR = khm[1].toUpperCase().replace(/^(.{4})-?(.{4})$/, '$1-$2'); S.tab = 'cn'; history.replaceState(null, '', location.pathname); render(); toast('Nhập họ tên, ngày sinh để kích hoạt bằng mã trên phiếu.'); }
const hm = location.hash.match(/^#tb-(.+)$/);
if (hm) apiPublic('thongBao').then(d => { TBL = d; if (role() !== 'cb') { S.tab = 'tb'; render(); } openTb(decodeURIComponent(hm[1])); }).catch(() => { });
else if (!window.DEMO_NO_ONB) setTimeout(() => onboarding(false), store.get('motion') === 'low' ? 50 : 1900);

/* ---------- 4.1.4: Nhận thông báo từ thôn (thông báo đẩy) – người dùng tự bật, tự tắt ---------- */
const NTB = {
  hoTro() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && location.protocol === 'https:' && !!CFG.API_URL; },
  laIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); },
  daCai() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; },
  async sub() { try { const r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); } catch (e) { return null; } },
  async trangThai() { if (!this.hoTro()) return this.laIOS() && !this.daCai() ? 'cancai' : 'khong'; if (Notification.permission === 'denied') return 'chan'; return (await this.sub()) ? 'bat' : 'tat'; }
};
function b64uToU8(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); const b = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function batNhanTb() {
  try {
    if (!NTB.hoTro()) { toast(NTB.laIOS() ? 'Trên iPhone: cài app về màn hình chính (Safari → Chia sẻ → Thêm vào MH chính), mở app rồi bật lại.' : 'Trình duyệt này chưa hỗ trợ nhận thông báo. Hãy dùng Chrome hoặc cài app.', 6000); return; }
    const q = await Notification.requestPermission(); if (q !== 'granted') { toast('Bạn chưa cho phép thông báo. Có thể bật lại trong Cài đặt của điện thoại.', 5000); veNtb(); return; }
    const k = await api('khoaDay', {}, true), reg = await navigator.serviceWorker.ready;
    let s = await reg.pushManager.getSubscription();
    if (s && s.options && s.options.applicationServerKey) { const cu = new Uint8Array(s.options.applicationServerKey), mo = b64uToU8(k.pub); if (cu.length !== mo.length || cu.some((v, i) => v !== mo[i])) { await s.unsubscribe(); s = null; } }
    if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToU8(k.pub) });
    await api('dangKyNhan', { endpoint: s.endpoint, origin: location.origin }, true);
    store.set('ntbBat', 1); toast('Đã bật nhận thông báo từ thôn.'); veNtb();
  } catch (e) { toast(e.message || 'Chưa bật được thông báo. Thử lại sau.', 5000); veNtb(); }
}
async function tatNhanTb() {
  try { const s = await NTB.sub(); if (s) { await api('huyNhan', { endpoint: s.endpoint }, true).catch(() => { }); await s.unsubscribe(); } store.set('ntbBat', null); toast('Đã tắt nhận thông báo.'); } catch (e) { toast('Chưa tắt được. Thử lại sau.'); }
  veNtb();
}
async function veNtb() {
  const el = document.getElementById('ntbCard'); if (!el) return; const tt = await NTB.trangThai();
  const msg = { bat: 'Đang bật. Điện thoại sẽ báo khi thôn đăng bản tin mới.', tat: 'Đang tắt. Bật để nhận tin mới, tin khẩn ngay trên điện thoại, kể cả khi không mở app.',
    chan: 'Điện thoại đang chặn thông báo của app. Vào Cài đặt điện thoại → Thông báo → cho phép, rồi bật lại.',
    cancai: 'Trên iPhone, cần cài app về màn hình chính (Safari → nút Chia sẻ → Thêm vào MH chính), mở app rồi bật tại đây.',
    khong: 'Trình duyệt này chưa hỗ trợ. Hãy mở bằng Chrome (Android) hoặc cài app về màn hình chính.' }[tt];
  el.innerHTML = `<div class="ntbrow"><span>${ic('bell', 22)}</span><div><b>Nhận thông báo từ thôn</b><small>${msg}</small></div>
    ${tt === 'bat' || tt === 'tat' ? `<button class="sw ${tt === 'bat' ? 'on' : ''}" role="switch" aria-checked="${tt === 'bat'}" aria-label="Bật tắt nhận thông báo" onclick="${tt === 'bat' ? 'tatNhanTb()' : 'batNhanTb()'}"><i></i></button>` : ''}</div>`;
}
function ntbCard() { setTimeout(veNtb, 0); return `<div class="card ntb" id="ntbCard"><div class="ntbrow"><span>${ic('bell', 22)}</span><div><b>Nhận thông báo từ thôn</b><small>Đang kiểm tra…</small></div></div></div>`; }
/* Gợi ý bật thông báo một lần trên trang chủ (người dân), bấm ✕ là ẩn hẳn */
async function goiYNtb() {
  const el = document.getElementById('ntbGoiY'); if (!el || store.get('ntbAn') || role() === 'cb') return;
  const tt = await NTB.trangThai(); if (tt !== 'tat') return;
  el.innerHTML = `<div class="ntbgy">${ic('bell', 20)}<span><b>Bật thông báo từ thôn?</b><small>Nhận tin mới, tin khẩn ngay trên điện thoại.</small></span><button class="btn sm" onclick="batNhanTb().then(()=>{const g=document.getElementById('ntbGoiY');if(g)g.innerHTML=''})">Bật</button><button class="x" aria-label="Ẩn" onclick="store.set('ntbAn',1);this.closest('.ntbgy').remove()">✕</button></div>`;
}
/* Gia hạn đăng ký khi trình duyệt tự đổi địa chỉ nhận */
setTimeout(async () => { try { if (!NTB.hoTro() || Notification.permission !== 'granted') return; const s = await NTB.sub(); if (s && store.get('ntbBat')) api('dangKyNhan', { endpoint: s.endpoint, origin: location.origin }, true).catch(() => { }); } catch (e) { } }, 6000);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => { const ma = ev.data && ev.data.moTb; if (ma) apiPublic('thongBao').then(d => { TBL = d; openTb(ma); }).catch(() => { }); });
