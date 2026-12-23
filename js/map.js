/* ====================================================================
   THƯỢNG HÒA NEWS+ · BẢN ĐỒ SỐ (Leaflet + OpenStreetMap, miễn phí, không cần khóa)
   - Bản đồ công cộng: chỉ địa điểm công cộng (DiaDiem.congKhai = Có). Không có nhà dân.
   - Người dân đăng nhập: thêm "Nhà tôi" (chỉ mình thấy).
   - Cán bộ: thêm lớp hộ dân theo phạm vi phân quyền; bảng thông tin tối thiểu.
   - Không theo dõi vị trí: nút "Vị trí của tôi" chỉ lấy một lần khi bấm.
   - Ảnh vệ tinh: chưa bật vì cần kiểm tra điều khoản cấp phép nguồn ảnh.
   - Không tải được Leaflet hoặc lớp nền: tự chuyển sang danh sách địa điểm.
   ==================================================================== */
let DD = null, LMAP = null, LLAY = {}, MAPOK = null, MAPF = { pub: true, nha: true, ho: true, pa: false };
const LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js', LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
const DD_STYLE = { 'Nhà văn hóa': ['#0B3B9E', 'home'], 'Trường học': ['#0057D9', 'book'], 'Cơ sở y tế': ['#087F68', 'heart'], 'Cơ quan': ['#071A3D', 'flag'], 'Công trình công cộng': ['#0891b2', 'star'], 'Điểm tập kết, sơ tán': ['#ea580c', 'shield'], 'Hộ kinh doanh (tự nguyện công khai)': ['#7c3aed', 'store'], 'Khác': ['#475569', 'pin'] };
const ddSt = l => DD_STYLE[l] || DD_STYLE['Khác'];
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  if (loadLeaflet.p) return loadLeaflet.p;
  return loadLeaflet.p = new Promise((ok, no) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = LEAFLET_CSS; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = LEAFLET_JS; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    setTimeout(() => no(new Error('timeout')), 12000);
  });
}
function loadDd() { if (role() === 'cb' && D && D.dd) { DD = D.dd; return Promise.resolve(); } return apiPublic('diaDiem').then(d => { DD = d || []; }).catch(() => { DD = DD || []; }); }
function center() { const a = toaDoSo(INFO.ViDoThon, 90), b = toaDoSo(INFO.KinhDoThon, 180); return isFinite(a) && isFinite(b) ? [a, b] : null; }

function vMap() {
  if (!DD) { loadDd().then(() => S.tab === 'map' && render()); return skel(3); }
  if (S.mapList || MAPOK === false) return vMapList();
  setTimeout(veMap, 0);
  const cb = role() === 'cb';
  return `<div class="mapwrap"><div id="lmap"></div>
    <div class="mapbar"><div class="s">${ic('search')}<input id="mq" placeholder="Tìm địa điểm${cb ? ', mã hộ, chủ hộ' : ''}…" onkeydown="if(event.key==='Enter')timMap(this.value)" aria-label="Tìm trên bản đồ"></div>
      <button class="mbtn" onclick="S.layersOpen=!S.layersOpen;render()" aria-label="Lớp bản đồ">${ic('layers')}</button></div>
    ${S.layersOpen ? `<div class="layers"><b>Lớp hiển thị</b>
      <label><input type="checkbox" ${MAPF.pub ? 'checked' : ''} onchange="MAPF.pub=this.checked;veLop()"> Địa điểm công cộng</label>
      ${role() === 'dan' ? `<label><input type="checkbox" ${MAPF.nha ? 'checked' : ''} onchange="MAPF.nha=this.checked;veLop()"> Nhà tôi</label>` : ''}
      ${cb ? `<label><input type="checkbox" ${MAPF.ho ? 'checked' : ''} onchange="MAPF.ho=this.checked;veLop()"> Hộ dân (nội bộ)</label><label><input type="checkbox" ${MAPF.pa ? 'checked' : ''} onchange="MAPF.pa=this.checked;veLop()"> Vị trí phản ánh</label>` : ''}
      <p class="muted" style="margin:6px 0 0">Nền: OpenStreetMap. Ảnh vệ tinh chưa bật (đang kiểm tra cấp phép). Ranh giới xóm chỉ thêm khi có dữ liệu được xác nhận.</p>
      <button class="btn ghost sm" style="margin-top:8px;width:100%" onclick="S.mapList=1;S.layersOpen=0;render()">${ic('list')} Xem dạng danh sách</button></div>` : ''}
    <div class="mapbtns"><button class="mbtn" onclick="viTriToi()" aria-label="Vị trí của tôi">${ic('locate')}</button><button class="mbtn" onclick="veTam()" aria-label="Về trung tâm thôn">${ic('home')}</button></div>
    ${!center() ? `<div class="mapnote">Thôn chưa đặt tọa độ trung tâm. Cán bộ vào Thêm → Cài đặt để cập nhật.</div>` : ''}
  </div>`;
}
function vMapList() {
  const pub = (DD || []).filter(d => d.congKhai !== 'Không');
  const nha = role() === 'dan' && MY && MY.viTri;
  return `<div class="hero"><small>Bản đồ số Thượng Hòa</small><b>Địa điểm cộng đồng</b><span>${MAPOK === false ? 'Chưa tải được bản đồ nền (mạng yếu hoặc bị chặn). Đang hiển thị dạng danh sách.' : 'Dạng danh sách, chạm để chỉ đường.'}</span></div>
  <div class="btns"><button class="btn ghost" onclick="S.mapList=0;MAPOK=null;render()">${ic('map')} Mở bản đồ</button></div>
  ${nha ? `<button class="item" onclick="chiDuong(${MY.viTri.viDo},${MY.viTri.kinhDo})"><span class="av">${ic('home', 20)}</span><span class="t"><b>Nhà tôi</b><small>${esc(MY.ho.diaChi || MY.ho.xom || '')} · chỉ mình bạn thấy</small></span>${ic('nav', 20)}</button>` : ''}
  <div class="list" style="margin-top:8px">${pub.length ? pub.map(d => { const [c, i] = ddSt(d.loai); return `<button class="item" onclick="moDd(${A(d.ma)})"><span class="av" style="background:${c}">${ic(i, 20)}</span><span class="t"><b>${esc(d.ten)}</b><small>${esc(d.loai)}${d.diaChi ? ' · ' + esc(d.diaChi) : ''}</small></span>${ic('chev', 18)}</button>`; }).join('') : emptyArt('Chưa có địa điểm công cộng nào.')}</div>`;
}
function pinIcon(c, i) { return L.divIcon({ className: '', html: `<div class="mpin" style="background:${c}">${ic(i, 15)}</div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] }); }
function veMap() {
  const el = document.getElementById('lmap'); if (!el) return;
  loadLeaflet().then(() => {
    const moi = document.getElementById('lmap'); if (!moi) return;
    // 4.1.5: giữ nguyên bản đồ đã tải (ô bản đồ, vị trí đang xem) – chỉ gắn lại vào trang, đỡ giật, đỡ tải lại
    if (LMAP && LMAP.getContainer() !== moi && LLAY) { const cu = LMAP.getContainer(); moi.replaceWith(cu); setTimeout(() => { try { LMAP.invalidateSize(); } catch (e) { } }, 30); veLop(); return; }
    if (LMAP) { try { LMAP.remove(); } catch (e) { } LMAP = null; }
    const c = center() || [15.39, 108.79];
    LMAP = L.map('lmap', { zoomControl: false, attributionControl: true, preferCanvas: true }).setView(c, center() ? 16 : 13);
    let tileErr = 0, tileOk = 0;
    const t = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap', updateWhenIdle: true, keepBuffer: 1 }).addTo(LMAP);
    t.on('tileerror', () => { tileErr++; if (tileErr > 6 && !tileOk) { MAPOK = false; if (S.tab === 'map') render(); } });
    t.on('tileload', () => { tileOk++; MAPOK = true; });
    LLAY = { pub: L.layerGroup(), nha: L.layerGroup(), ho: L.layerGroup(), pa: L.layerGroup(), me: L.layerGroup().addTo(LMAP) };
    veLop();
  }).catch(() => { MAPOK = false; if (S.tab === 'map') render(); });
}
function veLop() {
  if (!LMAP || !window.L) return;
  Object.keys(LLAY).forEach(k => { if (k !== 'me') { LLAY[k].clearLayers(); LMAP.removeLayer(LLAY[k]); } });
  (DD || []).filter(d => d.congKhai !== 'Không' && isFinite(+d.viDo)).forEach(d => { const [c, i] = ddSt(d.loai);
    L.marker([+d.viDo, +d.kinhDo], { icon: pinIcon(c, i), title: d.ten }).on('click', () => moDd(d.ma)).addTo(LLAY.pub); });
  if (role() === 'dan' && MY && MY.viTri) L.marker([+MY.viTri.viDo, +MY.viTri.kinhDo], { icon: pinIcon('#2F7BFF', 'home'), title: 'Nhà tôi' }).on('click', () => chiDuong(MY.viTri.viDo, MY.viTri.kinhDo)).addTo(LLAY.nha);
  if (role() === 'cb' && D) {
    D.ho.filter(h => isFinite(parseFloat(h.viDo))).forEach(h => L.marker([+h.viDo, +h.kinhDo], { icon: pinIcon(h.xacMinhViTri === 'Đã xác minh' ? '#0057D9' : '#f59e0b', 'home'), title: h.ma }).on('click', () => openHo(h.ma)).addTo(LLAY.ho));
    (D.pa || []).filter(p => isFinite(parseFloat(p.viDo))).forEach(p => L.marker([+p.viDo, +p.kinhDo], { icon: pinIcon('#e11d48', 'chat'), title: p.tieuDe }).on('click', () => openPa(p.ma)).addTo(LLAY.pa));
  }
  Object.keys(MAPF).forEach(k => { if (MAPF[k] && LLAY[k]) LLAY[k].addTo(LMAP); });
}
function moDd(ma) {
  const d = (DD || []).find(x => x.ma === ma); if (!d) return; const [c, i] = ddSt(d.loai);
  openSheet(d.ten, `<div class="row"><span class="av" style="background:${c};flex:none">${ic(i, 20)}</span><span><b>${esc(d.loai)}</b>${d.nguon ? `<br><small class="muted">${esc(d.nguon)}</small>` : ''}</span></div>
    ${d.diaChi ? `<p>${ic('pin', 16)} ${esc(d.diaChi)}</p>` : ''}${d.moTa ? `<p class="pre">${esc(d.moTa)}</p>` : ''}
    <div class="btns">${isFinite(+d.viDo) ? `<button class="btn" onclick="chiDuong(${+d.viDo},${+d.kinhDo})">${ic('nav')} Chỉ đường</button>` : ''}${d.sdt ? `<a class="btn ghost" href="tel:${esc(d.sdt)}">${ic('phone')} Gọi</a>` : ''}</div>
    ${role() === 'cb' && SES.vaiTro !== 'Cán bộ phụ trách xóm' ? `<button class="btn ghost" onclick="formDd(${A(d.ma)})">${ic('edit')} Sửa địa điểm</button>` : ''}`);
}
function chiDuong(a, b) { window.open(`https://www.google.com/maps/dir/?api=1&destination=${a},${b}`, '_blank', 'noopener'); }
function veTam() { const c = center(); if (LMAP && c) LMAP.setView(c, 16); }
function viTriToi() {
  if (!navigator.geolocation) return toast('Thiết bị không hỗ trợ định vị.');
  navigator.geolocation.getCurrentPosition(p => {
    if (!LMAP) return; LLAY.me.clearLayers();
    L.circleMarker([p.coords.latitude, p.coords.longitude], { radius: 9, color: '#fff', weight: 3, fillColor: '#00C6FF', fillOpacity: 1 }).addTo(LLAY.me);
    LMAP.setView([p.coords.latitude, p.coords.longitude], 17);
  }, () => toast('Không lấy được vị trí. Hãy bật định vị và cho phép trình duyệt.'), { enableHighAccuracy: true, timeout: 12000 });
}
function timMap(q) {
  q = fold(q); if (!q) return;
  const d = (DD || []).find(x => x.congKhai !== 'Không' && fold(x.ten + ' ' + x.loai + ' ' + (x.diaChi || '')).includes(q));
  if (d && isFinite(+d.viDo)) { LMAP && LMAP.setView([+d.viDo, +d.kinhDo], 18); return moDd(d.ma); }
  if (role() === 'cb' && D) { const h = D.ho.find(x => fold(x.ma + ' ' + x.chuHo).includes(q) && isFinite(parseFloat(x.viDo))); if (h) { LMAP && LMAP.setView([+h.viDo, +h.kinhDo], 18); return openHo(h.ma); } }
  toast('Không tìm thấy trên bản đồ.');
}

/* ---------- Cán bộ: quản lý địa điểm công cộng ---------- */
function vDdQL() {
  const l = (D.dd || []);
  return `<div class="hero"><small>Bản đồ số</small><b>Địa điểm công cộng</b><span>${l.length} địa điểm. Chỉ địa điểm “Công khai: Có” hiện trên bản đồ người dân. Cơ sở kinh doanh chỉ đưa lên khi chủ cơ sở đồng ý.</span></div>
  <div class="btns"><button class="btn" onclick="formDd()">${ic('plus')} Thêm địa điểm</button><button class="btn ghost" onclick="go('map')">${ic('map')} Xem bản đồ</button></div>
  <div class="list">${l.length ? l.map(d => { const [c, i] = ddSt(d.loai); return `<button class="item" onclick="formDd(${A(d.ma)})"><span class="av" style="background:${c}">${ic(i, 20)}</span><span class="t"><b>${esc(d.ten)}</b><small>${esc(d.loai)} · ${isFinite(parseFloat(d.viDo)) ? 'đã có tọa độ' : 'chưa có tọa độ'}</small></span><span class="tag ${d.congKhai === 'Không' ? '' : 'g'}">${d.congKhai === 'Không' ? 'Nội bộ' : 'Công khai'}</span></button>`; }).join('') : emptyArt('Chưa có địa điểm.')}</div>`;
}
function formDd(ma) {
  const d = ma ? (D.dd || []).find(x => x.ma === ma) : null;
  openForm(d ? 'Sửa địa điểm' : 'Thêm địa điểm', [
    { k: 'ten', label: 'Tên địa điểm', req: 1 }, { k: 'loai', label: 'Loại', type: 'select', opts: OPT.loaiDd || Object.keys(DD_STYLE) },
    { k: 'viDo', label: 'Vĩ độ', req: 1, ph: 'VD 15.39xxxx', hint: 'Bấm “Lấy tọa độ tại chỗ” khi đứng tại địa điểm, hoặc dán từ Google Maps.' }, { k: 'kinhDo', label: 'Kinh độ', req: 1, ph: 'VD 108.79xxxx' },
    { k: 'diaChi', label: 'Địa chỉ' }, { k: 'moTa', label: 'Mô tả', type: 'textarea' },
    { k: 'sdt', label: 'Điện thoại của đơn vị (không ghi số cá nhân)' },
    { k: 'congKhai', label: 'Công khai trên bản đồ người dân', type: 'select', opts: ['Có', 'Không'] },
    { k: 'nguon', label: 'Nguồn tọa độ' }
  ], d ? Object.assign({}, d) : { loai: 'Nhà văn hóa', congKhai: 'Có', nguon: 'Cán bộ thôn khảo sát' },
    async o => { setD(await api('saveDd', o)); DD = null; closeSheet(); toast('Đã lưu địa điểm.'); render(); },
    d ? async () => { if (!ask('Xóa địa điểm ' + d.ten + '?')) return; setD(await api('deleteDd', { ma: d.ma })); DD = null; closeSheet(); toast('Đã xóa.'); render(); } : null);
  $('#sheetBody form').insertAdjacentHTML('afterbegin', `<div class="btns" style="margin-top:0"><button type="button" class="btn ghost" onclick="layToaDoForm()">${ic('locate')} Lấy tọa độ tại chỗ</button></div>`);
}
function layToaDoForm() {
  if (!navigator.geolocation) return toast('Thiết bị không hỗ trợ định vị.');
  navigator.geolocation.getCurrentPosition(p => { $('#f_viDo').value = p.coords.latitude.toFixed(6); $('#f_kinhDo').value = p.coords.longitude.toFixed(6); toast('Đã điền tọa độ (sai số khoảng ' + Math.round(p.coords.accuracy) + ' m).'); },
    () => toast('Không lấy được vị trí.'), { enableHighAccuracy: true, timeout: 12000 });
}
/* ---------- Quản trị: cấu hình tiện ích trang chủ ---------- */
function vTiQL() {
  const tat = String(INFO.TienIchTat || '').split(',').map(x => x.trim()).filter(Boolean), nb = String(INFO.TienIchNoiBat || '').split(',').map(x => x.trim()).filter(Boolean);
  S.tiTat = S.tiTat || tat; S.tiNb = S.tiNb || (nb.length ? nb : TI_DEFAULT.slice());
  return `<div class="hero"><small>Quản trị</small><b>Tiện ích trang chủ</b><span>Bật, tắt tiện ích; chọn và sắp xếp tối đa 7 tiện ích nổi bật. Người dân có thể ghim thêm tiện ích yêu thích của riêng mình.</span></div>
  <div class="card"><h3>${ic('star')} Nổi bật (theo thứ tự)</h3>${S.tiNb.map((k, n) => { const t = TI.find(x => x[0] === k); return t ? `<div class="mem"><span class="t"><b>${n + 1}. ${esc(t[1])}</b></span><button class="chip" onclick="tiMove(${n},-1)" aria-label="Lên">▲</button><button class="chip" onclick="tiMove(${n},1)" aria-label="Xuống">▼</button><button class="chip" onclick="S.tiNb.splice(${n},1);render()">Bỏ</button></div>` : ''; }).join('')}</div>
  <div class="card"><h3>${ic('grid')} Tất cả tiện ích</h3>${TI.map(t => `<div class="mem"><span class="t"><b>${esc(t[1])}</b><br><small>${t[4] === 'soon' ? 'Đang xây dựng (hiện nhãn “Sắp có”)' : t[4] === 'link' ? 'Liên kết nền tảng chính thức' : 'Đang hoạt động'}</small></span>
    <button class="chip ${S.tiTat.indexOf(t[0]) < 0 ? 'on' : ''}" onclick="tiBatTat(${A(t[0])})">${S.tiTat.indexOf(t[0]) < 0 ? 'Bật' : 'Tắt'}</button>
    <button class="chip ${S.tiNb.indexOf(t[0]) >= 0 ? 'on' : ''}" onclick="tiNoiBatTg(${A(t[0])})">${ic('star', 14)}</button></div>`).join('')}</div>
  <button class="btn" onclick="luuTi()">${ic('check')} Lưu cấu hình tiện ích</button>`;
}
function tiMove(n, d) { const a = S.tiNb, m = n + d; if (m < 0 || m >= a.length) return; [a[n], a[m]] = [a[m], a[n]]; render(); }
function tiBatTat(k) { const a = S.tiTat, i = a.indexOf(k); i >= 0 ? a.splice(i, 1) : a.push(k); render(); }
function tiNoiBatTg(k) { const a = S.tiNb, i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else if (a.length < 7) a.push(k); else return toast('Tối đa 7 tiện ích nổi bật.'); render(); }
function luuTi() {
  const cfg = { TienIchTat: S.tiTat.join(','), TienIchNoiBat: S.tiNb.join(',') };
  api('saveCfg', cfg).then(d => { setD(d); store.set('pub:info', null); toast('Đã lưu cấu hình tiện ích.'); S.tiTat = S.tiNb = null; render(); }).catch(() => { });
}
