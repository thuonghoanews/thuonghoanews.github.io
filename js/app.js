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
const EXTRA = { ti: vTienIch, hn: vHomNay, tc: vToChucCN, gm: vGiayMoiCN };
function soTbMoi() { const seen = store.get('tbSeen') || 0; return (TBL || []).filter(t => dkey(t.ngay) > seen).length; }
function brand() {
  document.title = INFO.TenApp || 'Thượng Hòa News+';
  $('#appName').textContent = (INFO.TenApp || CFG.APP_NAME || 'Thượng Hòa News+').toUpperCase();
  $('#appSub').textContent = [INFO.TenThon || 'Thôn Thượng Hòa', INFO.TenXa || 'Xã Vạn Tường'].join(' – ').replace(' (bản demo)', '');
  const r = role(), nm = SES ? (SES.role === 'cb' ? SES.hoTen : (SES.hoTen || SES.maHo)) : '';
  const n = r === 'cb' ? (D && D.paMoi) || 0 : soTbMoi();
  $('#hdBtns').innerHTML = `<button class="hib" onclick="toggleUi()" aria-label="Đổi giao diện sáng, tối">${ic(document.documentElement.dataset.ui === 'dark' ? 'sun' : 'moon', 20)}</button>
    <button class="hib" onclick="${r === 'cb' ? "go('pa')" : "go('tb',{tbSeg:'tb'})"}" aria-label="Thông báo${n ? ', ' + n + ' mới' : ''}">${ic('bell', 20)}${n ? `<span class="dotb">${n > 9 ? '9+' : n}</span>` : ''}</button>
    <button class="hib" onclick="go(${r === 'cb' ? "'them'" : "'cn'"})" aria-label="${SES ? 'Tài khoản ' + esc(nm) : 'Đăng nhập'}" style="${SES ? 'background:var(--gold);color:#3b2600;font-weight:800' : ''}">${SES ? esc(initials(nm)) : ic('user', 20)}</button>`;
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
    const badge = r === 'cb' && k === 'pa' && D && D.paMoi ? `<span class="dot">${D.paMoi}</span>` : r !== 'cb' && k === 'tb' && soTbMoi() ? `<span class="dot">${soTbMoi()}</span>` : '';
    if (mid) return `<button class="mid ${S.tab === k ? 'on' : ''}" onclick="go(${A(k)})" aria-label="${l}"><span class="ring">${ic(i, 28)}</span><span class="l">${l}</span></button>`;
    return `<button class="${S.tab === k ? 'on' : ''}" onclick="go(${A(k)})" aria-label="${l}">${ic(i, 24)}<span class="l">${l}</span>${badge}</button>`;
  }).join('');
  $('#fab').hidden = r === 'cb' ? !(S.tab === 'hodan' || (S.tab === 'them' && ['tb', 'tt', 'quy'].includes(S.sub))) : ['pa', 'cn', 'chat', 'hs'].includes(S.tab);
  $('#fab').classList.toggle('fabpa', r !== 'cb'); $('#fab').innerHTML = r === 'cb' ? '+' : ic('camera', 24); $('#fab').setAttribute('aria-label', r === 'cb' ? 'Thêm mới' : 'Gửi phản ánh, kiến nghị');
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
