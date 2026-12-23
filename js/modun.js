/* THƯỢNG HÒA NEWS+ – 4.0 Final Master Release: giao diện mô-đun nghiệp vụ.
   Dựng biểu mẫu, danh sách từ định nghĩa mô-đun do máy chủ trả về → Admin thêm chương trình, sự kiện, gian hàng… không cần sửa mã.
   Phân biệt: đang tải · chưa có dữ liệu · mất kết nối · lỗi hệ thống · không có quyền · chức năng tạm ngừng. */
let MDS = null, CH4 = null, HOSO = null, VI = null, KSDA = null, VTXM = null, KBCD = null, BCCV = null, DMLO = null;
const MDC = {}, MDQ = {}, ANHC = {}, MDE = {};
IC.gift = '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/><path d="M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>';
IC.ticket = '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z"/><path d="M14 6v14" stroke-dasharray="2 2"/>';
IC.eye = '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
IC.palette = '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>';
const MD_UI = {
  ud: ['gift', '#fb7185,#be123c', 'Hiện chưa có chương trình ưu đãi. Các chương trình mới sẽ được cập nhật tại đây.'],
  gh: ['store', '#4ade80,#15803d', 'Chưa có gian hàng. Hộ kinh doanh có thể đăng ký gian hàng để Ban thôn duyệt.'],
  vl: ['job', '#a78bfa,#6d28d9', 'Chưa có thông tin tuyển dụng.'],
  tr: ['heart', '#f472b6,#be185d', 'Chưa có chương trình tài trợ.'],
  qb: ['megaphone', '#fb923c,#c2410c', 'Chưa có nội dung quảng bá.'],
  ks: ['vote', '#bef264,#4d7c0f', 'Chưa có khảo sát.'],
  pt: ['radio', '#c084fc,#7c3aed', 'Chưa có bản tin mới.'],
  cd: ['star', '#facc15,#b45309', 'Chưa có chủ đề, lễ hội nào.'],
  lc: ['heart', '#f87171,#b91c1c', 'Ban thôn chưa đăng lời chúc.'],
  qh: ['album', '#fda4af,#be123c', 'Nội dung đang được Ban thôn biên tập, sẽ cập nhật tại đây.'],
  kpi: ['chart', '#60a5fa,#1d4ed8', 'Chưa có chỉ tiêu. Bấm "Thêm mới" để tạo nhóm chỉ tiêu, trọng số, kỳ đánh giá.'],
  hv: ['users', '#2dd4bf,#0f766e', 'Chưa có hội viên. Thêm từng người hoặc nhập Excel ở "Nhập danh mục".']
};
const tvOn = () => SES && (SES.role === 'tv' || (SES.role === 'dan' && SES.tv));
function loadSchema() { if (MDS || loadSchema.p) return loadSchema.p; return loadSchema.p = api('mdSchema', {}, true).then(d => { MDS = d; loadSchema.p = null; render(); }).catch(() => { loadSchema.p = null; }); }
function loadCH4() {
  if (loadCH4.p) return; loadCH4.p = 1;
  api('cauHinh4', {}, true).then(d => { CH4 = d; store.set('pub:ch4', d); ap4(); render(); }).catch(() => { CH4 = store.get('pub:ch4') || { quangBa: [], tienIch: {} }; ap4(); render(); });
}
function ap4() {
  if (!CH4) return;
  if (CH4.banner) anhSrc(CH4.banner, src => { HERO_IMG = src; });
  const th = CH4.chuDe; document.documentElement.style.setProperty('--th', th && /^#[0-9a-f]{6}$/i.test(th.mau || '') ? th.mau : '');
}
/* Ảnh: link https dùng thẳng; ảnh đã tải lên (ck:CK-…) lấy từ máy chủ một lần rồi giữ trong bộ nhớ. */
function anhSrc(v, cb) {
  v = String(v || ''); if (!v) return '';
  if (/^https:\/\//i.test(v)) { if (cb) cb(v); return v; }
  const m = v.replace(/^ck:/, ''); if (ANHC[m]) { if (cb) cb(ANHC[m]); return ANHC[m]; }
  if (!ANHC['_' + m]) { ANHC['_' + m] = 1; api('anhCK', { ma: m }, true).then(r => { ANHC[m] = r.src; if (cb) cb(r.src); render(); }).catch(() => { }); }
  return '';
}
const bg = v => { const s = anhSrc(v); return s ? `background-image:url('${s.replace(/'/g, '%27')}')` : ''; };
/* Danh mục công khai: tải, lưu tạm để xem khi mạng yếu, phân biệt lỗi với trống */
function mdLoad(b, force) {
  if (MDC[b] && !force) return MDC[b];
  if (!MDC['_' + b]) { MDC['_' + b] = 1; delete MDE[b];
    api('mdCongKhai', { bang: b }, true).then(d => { MDC[b] = d; store.set('pub:md' + b, { t: Date.now(), d }); }).catch(e => { const c = store.get('pub:md' + b); if (c) { MDC[b] = c.d; S.offlineAt = c.t; } else MDE[b] = navigator.onLine === false ? 'net' : (e.message || 'err'); })
      .finally(() => { MDC['_' + b] = 0; render(); }); }
  return null;
}
function trangLoi(b, retry) {
  const e = MDE[b], net = e === 'net';
  return `<div class="empty">${ic(net ? 'wifi' : 'alert', 40)}<b>${net ? 'Mất kết nối mạng' : 'Máy chủ chưa phản hồi'}</b><p class="muted">${net ? 'Kiểm tra mạng rồi thử lại. Nội dung chưa từng tải sẽ không xem được khi ngoại tuyến.' : 'Đây là lỗi kết nối hoặc lỗi hệ thống, không phải "chưa có dữ liệu". ' + esc(e && e !== 'err' ? e : '')}</p><button class="btn ghost" onclick="${retry}">${ic('refresh')} Thử lại</button></div>`;
}
function tamNgung(k) { const c = (CH4 && CH4.tienIch && CH4.tienIch[k]) || {}; return c.tt === 'Tắt' || c.tt === 'Tạm ẩn'; }

/* ================= TIỆN ÍCH: thay các mục "Sắp có" bằng chức năng thật ================= */
(function () {
  const set = (k, act, l, i, g) => { const t = TI.find(x => x[0] === k); if (t) { t[4] = 'ok'; t[5] = act; if (l) t[1] = l; } else TI.push([k, l, i, g, 'ok', act]); };
  set('truyenthanh', "go('md',{mdB:'pt',mdLoai:''})", 'Phát thanh số'); set('cho', "go('md',{mdB:'gh',mdLoai:''})"); set('vieclam', "go('md',{mdB:'vl',mdLoai:''})");
  set('xaque', "go('md',{mdB:'qh',mdLoai:'Người Thượng Hòa xa quê'})"); set('album', "go('md',{mdB:'qh',mdLoai:'Album ảnh'})"); set('troly', "go('trl')", 'Trợ lý Thượng Hòa');
  set('ykien', "go('md',{mdB:'ks',mdLoai:''})", 'Khảo sát, ý kiến');
  set('uudai', "go('md',{mdB:'ud',mdLoai:''})", 'Ưu đãi, quà tặng', 'gift', '#fb7185,#be123c');
  set('vi', "go('vi')", 'Ví quyền lợi', 'ticket', '#f59e0b,#b45309');
  set('quehuong', "go('md',{mdB:'qh',mdLoai:''})", 'Thượng Hòa quê hương tôi', 'flag', '#ef4444,#991b1b');
  set('thiep', "go('thiep')", 'Thiệp, lì xì lời chúc', 'heart', '#f43f5e,#9f1239');
  set('taitro', "go('md',{mdB:'tr',mdLoai:''})", 'Nhà tài trợ', 'heart', '#f472b6,#be185d');
  set('hoso', "go('hs')", 'Hồ sơ, định vị nhà', 'locate', '#10b981,#087F68');
  set('nhantin', "go('chat')", 'Nhắn tin Ban thôn', 'chat', '#0ea5e9,#0369a1');
  set('khaibao', "SES&&SES.role==='dan'?formKhaiBao():go('hs')"); set('quy', "go('cn')");
  const old = tiBat;
  tiBat = function () {
    const c = (CH4 && CH4.tienIch) || {}, now = Date.now(), tk = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : 0; };
    return old().filter(t => { const x = c[t[0]] || {}; if (INFO.tachBiet && t[0] === 'quy') return false;   // quỹ theo hộ: không hiện ở chế độ tách biệt
 if (x.tt === 'Tắt' || x.tt === 'Tạm ẩn') return false; if (x.tu && tk(x.tu) > now) return false; if (x.den && tk(x.den) + 864e5 < now) return false; return true; })
      .map(t => { const x = c[t[0]] || {}; const r = t.slice(); if (x.ten) r[1] = x.ten; if (x.dangNhap && !SES) r[5] = "toast('Đăng nhập để dùng tiện ích này');go('cn')"; return r; })
      .sort((a, b) => ((c[a[0]] || {}).thuTu || 999) - ((c[b[0]] || {}).thuTu || 999));
  };
})();

/* ================= TRANG CHỦ: chủ đề mùa, quảng bá, ưu đãi (không đổi bố cục 2.0) ================= */
(function () {
  const old = vHome;
  vHome = function () {
    if (!CH4) loadCH4();
    let h = old();
    const th = CH4 && CH4.chuDe;
    if (th) {
      h = h.replace('<div class="slg">KẾT NỐI THÔNG TIN – NÂNG TẦM TIỆN ÍCH</div>', `<div class="slg">${esc(th.loiChao)}</div>${th.phuDe ? `<div class="slg" style="opacity:.9;font-size:12px">${esc(th.phuDe)}</div>` : ''}`)
        .replace('<div class="homehero ', `<div data-th="${esc(th.loai)}" onclick="if(event.target===this)openChuDe()" class="homehero themed `);
      if (th.anh) { const s = anhSrc(th.anh); if (s) h = h.replace(/background-image:url\([^)]*\)/, `background-image:url('${s.replace(/'/g, '%27')}')`); }
    }
    const qb = ((CH4 && CH4.quangBa) || []).filter(q => q.viTri === 'Trang chủ' || !q.viTri);
    const extra = (CH4 && CH4.coUuDai ? `<button class="alertb" style="background:linear-gradient(135deg,#be123c,#f59e0b)" onclick="go('md',{mdB:'ud',mdLoai:''})">${ic('gift', 28)}<span><b>Ưu đãi, quà tặng đang diễn ra</b><small>Chạm để xem và nhận vào Ví quyền lợi</small></span></button>` : '')
      + (th ? `<button class="chip" style="margin:6px 0" onclick="openChuDe()">${ic('star', 16)} ${esc(th.ten)} – xem chương trình</button>` : '')
      + (qb.length ? `<div class="secx"><h2>Quảng bá</h2></div><div class="hscroll">${qb.map(q => `<button class="ncard" onclick="${q.link ? `window.open(${A(q.link)},'_blank','noopener')` : ''}"><div class="th" style="${bg(q.anh) || 'background:linear-gradient(135deg,#fb923c,#c2410c)'}"></div><div class="bd"><span class="tag">Quảng bá</span><b>${esc(q.tieuDe)}</b><small class="muted">${esc(q.nhaTaiTro || '')}</small></div></button>`).join('')}</div>` : '');
    if (tvOn() && INFO.tachBiet) h = h.replace(`<button class="hbtn xanh" onclick="go('cn')">`, `<button class="hbtn xanh" onclick="go('hs')">`).replace('Cần xác minh công dân', 'Thông tin gia đình tự khai báo, vị trí nhà');
    return extra ? h.replace('<div class="secx"><h2>Tiện ích</h2>', extra + '<div class="secx"><h2>Tiện ích</h2>') : h;
  };
})();
function openChuDe() { const th = CH4 && CH4.chuDe; if (!th) return; openSheet(th.ten, `${th.anh ? `<div class="banner4" style="${bg(th.anh)}"></div>` : ''}<p><b>${esc(th.loiChao)}</b></p>${th.phuDe ? `<p class="muted">${esc(th.phuDe)}</p>` : ''}<div class="pre">${esc(th.noiDung || 'Ban thôn sẽ cập nhật lịch hoạt động.')}</div><div class="btns"><button class="btn" onclick="closeSheet();go('thiep')">${ic('heart')} Gửi thiệp, lì xì lời chúc</button><button class="btn ghost" onclick="closeSheet();go('md',{mdB:'ud',mdLoai:''})">${ic('gift')} Ưu đãi, quà tặng</button></div>`); }

/* ================= CÔNG DÂN: danh mục mô-đun ================= */
function vMd() {
  const b = S.mdB || 'ud', ui = MD_UI[b] || ['grid', '#64748b,#334155', 'Chưa có dữ liệu.'];
  if (!MDS) loadSchema();
  const ten = { ud: 'Ưu đãi, quà tặng', gh: 'Chợ quê Thượng Hòa', vl: 'Việc làm', tr: 'Nhà tài trợ, chương trình tài trợ', ks: 'Khảo sát, ý kiến nhân dân', pt: 'Phát thanh số', qh: 'Thượng Hòa quê hương tôi', lc: 'Lời chúc' }[b] || (MDS && MDS[b] ? MDS[b].ten : '');
  const tiK = { ud: 'uudai', gh: 'cho', vl: 'vieclam', tr: 'taitro', ks: 'ykien', pt: 'truyenthanh', qh: 'quehuong' }[b];
  const hero = `<div class="hero"><small>Thượng Hòa News+</small><b>${esc(S.mdLoai || ten)}</b><span>${esc({ ud: 'Quyền lợi phi tài chính từ Ban thôn, nhà tài trợ, hộ kinh doanh. Không thu tiền, không thanh toán trong ứng dụng.', gh: 'Gian hàng do hộ kinh doanh tự đăng ký, Ban thôn duyệt trước khi hiện. Giá chỉ để tham khảo.', ks: 'Ý kiến của bạn được tổng hợp ẩn danh.', pt: 'Nghe bản tin của thôn.', vl: 'Thông tin tuyển dụng do Ban thôn kiểm duyệt.' }[b] || '')}</span></div>`;
  if (tiK && tamNgung(tiK)) return hero + `<div class="empty">${ic('lock', 40)}<b>Chức năng tạm ngừng</b><p class="muted">Ban thôn đang tạm ngừng mục này.</p></div>`;
  const ds = mdLoad(b);
  const tools = (b === 'gh' ? `<div class="btns"><button class="btn ghost" onclick="${tvOn() ? 'formGianHangCN()' : "toast('Đăng nhập tài khoản thành viên để đăng ký gian hàng');go('cn')"}">${ic('plus')} Đăng ký gian hàng của tôi</button></div>` : '')
    + (b === 'ud' ? `<div class="btns"><button class="btn ghost" onclick="go('vi')">${ic('ticket')} Ví quyền lợi của tôi</button></div>` : '')
    + (b === 'qh' ? `<div class="chips">${['', 'Lịch sử', 'Truyền thống', 'Văn hóa', 'Lễ hội', 'Album ảnh', 'Video', 'Người Thượng Hòa xa quê'].map(x => `<button class="chip ${S.mdLoai === x ? 'on' : ''}" onclick="S.mdLoai=${A(x)};render()">${esc(x || 'Tất cả')}</button>`).join('')}</div>${CH4 && CH4.gioiThieu && !S.mdLoai ? `<div class="card"><p class="pre">${esc(CH4.gioiThieu)}</p></div>` : ''}` : '');
  if (!ds) return hero + tools + (MDE[b] ? trangLoi(b, `MDC['_${b}']=0;mdLoad('${b}',1)`) : skel(3));
  const rows = ds.filter(r => !S.mdLoai || r.loai === S.mdLoai);
  return hero + tools + (rows.length ? `<div class="list">${rows.map(r => mdCard(b, r)).join('')}</div>` : emptyArt(S.mdLoai && b === 'qh' ? 'Mục này chưa có nội dung.' : ui[2]));
}
function mdCard(b, r) {
  const ui = MD_UI[b] || ['grid', '#64748b,#334155'], [g1, g2] = ui[1].split(','), t = r.ten || r.tieuDe || r.noiDung || '';
  const img = r.anh || r.logo, sub = { ud: [r.loai, r.giaTri, r.conLai != null ? 'Còn ' + r.conLai : '', r.hienTrang], gh: [r.loai, r.gioMo, r.diaChi], vl: [r.donVi, r.luong, r.ketThuc ? 'Hạn ' + r.ketThuc : ''], tr: [r.loai, r.hinhThuc],
    ks: [r.ketThuc ? 'Đóng ' + r.ketThuc : '', r.cauHoi ? r.cauHoi.length + ' câu' : ''], pt: [r.chuyenMuc, r.batDau], qh: [r.loai], lc: [r.chuDe] }[b] || [];
  return `<button class="card mdc" onclick="openMd(${A(b)},${A(r.ma)})"><div class="mdi" style="${img ? bg(img) : `background:linear-gradient(140deg,${g1},${g2})`}">${img ? '' : ic(ui[0], 30)}</div>
    <div class="mdt"><b>${esc(b === 'lc' ? t.slice(0, 90) : t)}</b><small class="muted">${esc(sub.filter(Boolean).join(' · '))}</small>${r.hienTrang === 'Sắp diễn ra' ? '<span class="tag w">Sắp diễn ra</span>' : r.hienTrang === 'Hết hạn' ? '<span class="tag r">Hết hạn</span>' : ''}</div></button>`;
}
function openMd(b, ma) {
  const r = (MDC[b] || []).find(x => x.ma === ma); if (!r) return;
  const img = r.anh || r.logo, row = (l, v) => v ? `<span>${esc(l)}</span><b>${esc(v)}</b>` : '';
  let body = `${img ? `<div class="banner4" style="${bg(img)}"></div>` : ''}`;
  if (b === 'ud') body += `<div class="kv">${row('Loại', r.loai)}${row('Giá trị', r.giaTri)}${row('Nhà tài trợ', r.nhaTaiTro)}${row('Đối tượng', r.doiTuong || 'Tất cả thành viên')}${row('Thời gian', [r.batDau, r.ketThuc].filter(Boolean).join(' – '))}${row('Còn lại', r.conLai != null ? String(r.conLai) : '')}${row('Địa điểm', r.diaDiem)}</div>
    ${r.noiDung ? `<div class="pre">${esc(r.noiDung)}</div>` : ''}${r.dieuKien ? `<h3>Điều kiện</h3><div class="pre">${esc(r.dieuKien)}</div>` : ''}${r.huongDan ? `<h3>Hướng dẫn nhận, sử dụng</h3><div class="pre">${esc(r.huongDan)}</div>` : ''}
    <div class="btns">${r.hienTrang === 'Đang diễn ra' && r.conLai !== 0 ? `<button class="btn" onclick="nhanUD(${A(r.ma)})">${ic('gift')} Nhận vào Ví quyền lợi</button>` : `<span class="tag ${r.hienTrang === 'Hết hạn' || r.conLai === 0 ? 'r' : 'w'}">${r.conLai === 0 ? 'Đã hết số lượng' : esc(r.hienTrang)}</span>`}</div>
    <p class="muted">Quyền lợi phi tài chính, không đổi thành tiền. Không liên quan đến chế độ an sinh của Nhà nước.</p>`;
  else if (b === 'gh') body += `<div class="kv">${row('Ngành hàng', r.loai)}${row('Địa chỉ', r.diaChi)}${row('Giờ hoạt động', r.gioMo)}${row('Liên hệ', r.lienHe)}</div>${r.gioiThieu ? `<div class="pre">${esc(r.gioiThieu)}</div>` : ''}
    ${r.sanPham ? `<h3>Sản phẩm, giá tham khảo</h3><div class="list">${String(r.sanPham).split('\n').filter(Boolean).map(x => { const [n, g] = x.split('|'); return `<div class="mem"><span class="t">${esc(n)}</span><b>${esc((g || '').trim())}</b></div>`; }).join('')}</div>` : ''}
    <div class="btns">${r.lienHe ? `<a class="btn" href="tel:${esc(String(r.lienHe).replace(/[^\d+]/g, ''))}">${ic('phone')} Gọi</a>` : ''}${r.viDo ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${esc(r.viDo)},${esc(r.kinhDo)}">${ic('nav')} Chỉ đường</a>` : ''}</div><p class="muted">Vị trí chỉ hiện khi chủ gian hàng đồng ý công khai.</p>`;
  else if (b === 'vl') body += `<div class="kv">${row('Đơn vị', r.donVi)}${row('Số lượng', r.soLuong)}${row('Thu nhập', r.luong)}${row('Địa điểm', r.diaDiem)}${row('Hạn nộp', r.ketThuc)}${row('Liên hệ', r.lienHe)}</div><div class="pre">${esc(r.moTa || '')}</div>`;
  else if (b === 'tr') body += `<div class="kv">${row('Loại', r.loai)}${row('Hình thức', r.hinhThuc)}${row('Giá trị đã xác nhận', r.giaTriXacNhan)}${row('Thời gian', [r.batDau, r.ketThuc].filter(Boolean).join(' – '))}</div><div class="pre">${esc(r.noiDung || '')}</div>`;
  else if (b === 'ks') body += `<p class="pre">${esc(r.moTa || '')}</p><p class="muted">${r.cauHoi.length} câu hỏi · ${r.ketThuc ? 'đóng lúc ' + esc(r.ketThuc) : 'không giới hạn'}. Trả lời được tổng hợp ẩn danh.</p>
    <div class="btns"><button class="btn" onclick="formKS(${A(r.ma)})">${ic('vote')} Tham gia khảo sát</button>${r.congKhaiKetQua === 'Có' ? `<button class="btn ghost" onclick="xemKQKS(${A(r.ma)})">${ic('chart')} Kết quả tổng hợp</button>` : ''}</div>`;
  else if (b === 'pt') body += `<div class="muted">${esc(r.chuyenMuc || '')} · ${esc(r.batDau || '')}</div>${r.audio ? `<audio controls preload="none" src="${esc(r.audio)}" style="width:100%;margin:10px 0"></audio>` : ''}
    <div class="btns"><button class="btn ${r.audio ? 'ghost' : ''}" onclick="docTo(${A(r.tieuDe + '. ' + r.noiDung)})">${ic('volume')} Nghe bằng giọng đọc của máy</button><button class="btn ghost" onclick="speechSynthesis&&speechSynthesis.cancel()">Dừng</button></div><div class="pre">${esc(r.noiDung)}</div>`;
  else if (b === 'qh') body += `${r.noiDung ? `<div class="pre">${esc(r.noiDung)}</div>` : ''}${r.album ? `<div class="gal">${String(r.album).split('\n').map(x => x.trim()).filter(Boolean).map(x => `<div class="gi" style="${bg(x)}" onclick="xemAnhLon(${A(x)})"></div>`).join('')}</div>` : ''}${r.video ? `<div class="btns"><a class="btn" href="${esc(r.video)}" target="_blank" rel="noopener">${ic('link')} Xem video</a></div>` : ''}`;
  else if (b === 'lc') body += `<div class="pre" style="font-size:18px">${esc(r.noiDung)}</div><div class="btns"><button class="btn" onclick="closeSheet();S.thiepLoi=${A(r.noiDung)};go('thiep')">${ic('heart')} Làm thiệp với lời chúc này</button></div>`;
  openSheet(r.ten || r.tieuDe || 'Lời chúc', body);
}
function xemAnhLon(v) { const s = anhSrc(v); if (s) openSheet('Ảnh', `<img src="${esc(s)}" style="width:100%;border-radius:12px" alt="">`); }
async function nhanUD(ma) {
  if (!tvOn()) { closeSheet(); toast('Đăng nhập tài khoản thành viên để nhận ưu đãi.'); return go('cn'); }
  try { VI = await api('nhanUuDai', { ma }); MDC.ud = null; closeSheet(); toast('Đã nhận. Mở Ví quyền lợi để dùng.'); go('vi'); } catch (e) { }
}
/* Khảo sát */
function formKS(ma) {
  if (!tvOn()) { closeSheet(); toast('Đăng nhập tài khoản thành viên để tham gia khảo sát.'); return go('cn'); }
  const r = (MDC.ks || []).find(x => x.ma === ma); if (!r) return;
  openSheet(r.tieuDe, `<form onsubmit="event.preventDefault();guiKS(${A(ma)})">${r.cauHoi.map((c, i) => `<div class="f"><label>${i + 1}. ${esc(c.hoi)}</label>${c.luaChon.length ? c.luaChon.map(o => `<label class="opt"><input type="${c.nhieu ? 'checkbox' : 'radio'}" name="q${i}" value="${esc(o)}"> ${esc(o)}</label>`).join('') : `<textarea id="q${i}" rows="2" maxlength="500"></textarea>`}</div>`).join('')}
    <div class="btns"><button class="btn" type="submit">${ic('send')} Gửi trả lời</button></div><p class="muted">Mỗi tài khoản trả lời một lần. Ban thôn chỉ xem kết quả tổng hợp, không gắn với tên bạn.</p></form>`);
}
async function guiKS(ma) {
  const r = (MDC.ks || []).find(x => x.ma === ma);
  const a = r.cauHoi.map((c, i) => c.luaChon.length ? (c.nhieu ? [...document.querySelectorAll(`input[name=q${i}]:checked`)].map(x => x.value) : ((document.querySelector(`input[name=q${i}]:checked`) || {}).value || '')) : $('#q' + i).value.trim());
  if (a.every(x => !x || (Array.isArray(x) && !x.length))) return toast('Bạn chưa trả lời câu nào.');
  try { await api('traLoiKhaoSat', { ma, traLoi: a }); closeSheet(); toast('Cảm ơn bạn đã góp ý!'); } catch (e) { }
}
async function xemKQKS(ma) { try { const r = await api('ketQuaKS', { ma }); openSheet('Kết quả: ' + r.tieuDe, ksKQHtml(r)); } catch (e) { } }
function ksKQHtml(r) {
  return `<p class="muted">${r.soNguoi} người trả lời.</p>${r.cau.map((c, i) => `<div class="card"><b>${i + 1}. ${esc(c.hoi)}</b>${c.luaChon.length ? c.luaChon.map((o, j) => { const p = r.soNguoi ? Math.round(c.dem[j] / r.soNguoi * 100) : 0;
    return `<div class="bar4"><span>${esc(o)}</span><i style="width:${p}%"></i><b>${c.dem[j]} (${p}%)</b></div>`; }).join('') : (c.tuDo && c.tuDo.length ? `<div class="list">${c.tuDo.slice(0, 100).map(x => `<div class="mem"><span class="t">${esc(x)}</span></div>`).join('')}</div>` : '<p class="muted">Câu trả lời tự do chỉ cán bộ quản lý khảo sát xem.</p>')}</div>`).join('')}`;
}
/* Gian hàng của tôi (thành viên) */
async function formGianHangCN(ma) {
  let ds = []; try { ds = await api('gianHangCuaToi', {}); } catch (e) { return; }
  const g = ma ? ds.find(x => x.ma === ma) : null;
  if (!ma && ds.length) return openSheet('Gian hàng của tôi', `<div class="list">${ds.map(x => `<button class="item" onclick="formGianHangCN(${A(x.ma)})"><span class="t"><b>${esc(x.ten)}</b><small>${esc(x.trangThai)}${x.ghiChuDuyet ? ' · ' + esc(x.ghiChuDuyet) : ''}</small></span>${ic('chev')}</button>`).join('')}</div><div class="btns"><button class="btn ghost" onclick="formGianHangCN('moi')">${ic('plus')} Đăng ký gian hàng khác</button></div>`);
  openForm(g ? 'Cập nhật gian hàng' : 'Đăng ký gian hàng', [{ k: 'ten', label: 'Tên cửa hàng', req: 1 }, { k: 'loai', label: 'Ngành hàng', type: 'select', opts: ['Nông sản', 'Hải sản', 'Ăn uống', 'Tạp hóa', 'Dịch vụ', 'Thủ công', 'Khác'] },
    { k: 'diaChi', label: 'Địa chỉ kinh doanh' }, { k: 'gioMo', label: 'Giờ hoạt động' }, { k: 'lienHe', label: 'Điện thoại/Zalo công khai' }, { k: 'sanPham', label: 'Sản phẩm, giá tham khảo (mỗi dòng: Tên | Giá)', type: 'textarea', rows: 4 },
    { k: 'gioiThieu', label: 'Giới thiệu', type: 'textarea', rows: 3 }, { k: 'anh', label: 'Ảnh (link https, tùy chọn)' }, { k: 'logo', label: 'Logo (link https, tùy chọn)' },
    { k: 'congKhaiViTri', label: 'Công khai vị trí cửa hàng trên bản đồ', type: 'select', opts: [['', 'Không'], ['Có', 'Có, dùng vị trí hiện tại của tôi']] }],
    g || {}, async o => { const d = Object.assign({}, o, { ma: g && g.ma, congKhaiViTri: o.congKhaiViTri === 'Có' });
      if (d.congKhaiViTri) { try { const p = await viTriHienTai(); d.viDo = p.lat; d.kinhDo = p.lng; } catch (e) { return toast('Không lấy được vị trí: ' + e.message); } }
      try { await api('luuGianHang', d); closeSheet(); toast('Đã gửi, chờ Ban thôn duyệt.'); } catch (e) { } }, null, 'Gửi duyệt');
}
function viTriHienTai() { return new Promise((ok, no) => { if (!navigator.geolocation) return no(new Error('Thiết bị không hỗ trợ định vị.')); navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), e => no(new Error(e.code === 1 ? 'Bạn chưa cho phép truy cập vị trí.' : 'Không xác định được vị trí, thử ra chỗ thoáng.')), { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }); }); }

/* ================= VÍ QUYỀN LỢI ================= */
function vVi() {
  const hero = `<div class="hero"><small>Quyền lợi số</small><b>Ví quyền lợi</b><span>Chỉ lưu voucher, quà tặng phi tài chính. Không có tiền, không thanh toán, không liên kết ngân hàng.</span></div>`;
  if (!tvOn()) return hero + `<div class="empty">${ic('lock', 40)}<b>Cần đăng nhập</b><p class="muted">Đăng nhập tài khoản thành viên để xem quyền lợi của bạn.</p><button class="btn" onclick="go('cn')">Đăng nhập</button></div>`;
  if (!VI) { api('viQuyenLoi', {}, true).then(d => { VI = d; render(); }).catch(e => { VI = { loi: e.message }; render(); }); return hero + skel(2); }
  if (VI.loi) return hero + `<div class="empty">${ic('alert', 40)}<b>Không tải được</b><p class="muted">${esc(VI.loi)}</p><button class="btn ghost" onclick="VI=null;render()">Thử lại</button></div>`;
  return hero + `<div class="btns"><button class="btn ghost" onclick="go('md',{mdB:'ud',mdLoai:''})">${ic('gift')} Xem chương trình đang có</button></div>` + (VI.length ? `<div class="list">${VI.map((v, i) => `<button class="card mdc" onclick="moVoucher(${i})"><div class="mdi" style="background:linear-gradient(140deg,${v.trangThai === 'Đã nhận' ? '#f59e0b,#b45309' : '#94a3b8,#475569'})">${ic('ticket', 30)}</div><div class="mdt"><b>${esc(v.chuongTrinh || '')}</b><small class="muted">${esc([v.giaTri, v.diaDiem].filter(Boolean).join(' · '))}</small><span class="tag ${v.trangThai === 'Đã nhận' ? 'g' : 'r'}">${esc(v.trangThai)}</span></div></button>`).join('')}</div>` : emptyArt('Ví chưa có quyền lợi nào.'));
}
function moVoucher(i) {
  const v = VI[i]; openSheet(v.chuongTrinh || 'Voucher', `<div style="text-align:center">${v.trangThai === 'Đã nhận' ? `<div style="display:inline-block;background:#fff;padding:10px;border-radius:14px">${QR.svg(v.qr, 220)}</div>` : ''}<div class="pin" style="letter-spacing:3px">${esc(v.code)}</div><span class="tag ${v.trangThai === 'Đã nhận' ? 'g' : 'r'}">${esc(v.trangThai)}${v.ngaySD ? ' ' + esc(v.ngaySD) : ''}</span></div>
    <div class="kv"><span>Giá trị</span><b>${esc(v.giaTri || '')}</b><span>Nơi dùng</span><b>${esc(v.diaDiem || '')}</b><span>Hạn</span><b>${esc(v.ketThuc || 'Theo chương trình')}</b><span>Ngày nhận</span><b>${esc(v.ngayNhan)}</b></div>${v.huongDan ? `<div class="pre">${esc(v.huongDan)}</div>` : ''}<p class="muted">Đưa mã QR cho người phụ trách quét để xác nhận. Mỗi mã dùng một lần.</p>`);
}

/* ================= HỒ SƠ TỰ KHAI BÁO, ĐỊNH VỊ NHÀ ================= */
let DV = null;
function vHoSo() {
  const hero = `<div class="hero"><small>Công dân số</small><b>Hồ sơ, định vị nhà</b><span>Bạn tự khai thông tin và vị trí nhà. Ban thôn tiếp nhận, đối chiếu rồi mới cập nhật vào dữ liệu quản lý. Bạn chỉ thấy những gì mình đã khai và trạng thái xử lý.</span></div>`;
  if (!tvOn()) return hero + `<div class="empty">${ic('lock', 40)}<b>Cần tài khoản thành viên</b><p class="muted">Đăng ký miễn phí bằng số điện thoại và mã PIN.</p><button class="btn" onclick="go('cn')">Đăng nhập, đăng ký</button></div>`;
  if (!HOSO) { api('hoSoCuaToi', {}, true).then(d => { HOSO = d; render(); }).catch(e => { HOSO = { loi: e.message }; render(); }); return hero + skel(3); }
  if (HOSO.loi) return hero + `<div class="empty">${ic('alert', 40)}<b>Không tải được hồ sơ</b><p class="muted">${esc(HOSO.loi)}</p><button class="btn ghost" onclick="HOSO=null;render()">Thử lại</button></div>`;
  const k = HOSO.khaiBao || {}, v = HOSO.viTri, tt = HOSO.khaiBaoTT, cls = /Cần bổ sung|Không phù hợp/.test(tt) ? 'r' : /cập nhật|tiếp nhận/.test(tt) ? 'g' : 'w';
  return hero + `<div class="card"><h3>${ic('idcard')} Thông tin tự khai báo <span class="tag ${cls}">${esc(tt)}</span></h3>
    ${tt === 'Chưa khai báo' ? '<p class="muted">Bạn chưa khai báo. Chỉ khai những thông tin cần thiết; có thể bổ sung sau.</p>' : `<div class="kv">${[['Họ tên', k.hoTen || HOSO.hoTen], ['Năm sinh', k.namSinh], ['Xóm', k.xom], ['Địa chỉ', k.diaChi], ['Chủ hộ', k.chuHo], ['Quan hệ với chủ hộ', k.quanHeChuHo], ['Gửi lúc', HOSO.khaiBaoNgay]].filter(x => x[1]).map(x => `<span>${x[0]}</span><b>${esc(x[1])}</b>`).join('')}</div>${k.giaDinh ? `<div class="pre muted">${esc(k.giaDinh)}</div>` : ''}${k.phanHoi ? `<div class="reply"><b>Ban thôn phản hồi:</b> ${esc(k.phanHoi)}</div>` : ''}`}
    <div class="btns"><button class="btn" onclick="formKhaiBao4()">${ic('edit')} ${tt === 'Chưa khai báo' ? 'Khai báo' : 'Cập nhật, bổ sung'}</button></div></div>
  <div class="card"><h3>${ic('locate')} Vị trí nhà ở ${v ? `<span class="tag ${v.trangThai === 'Đã xác minh' ? 'g' : v.trangThai === 'Chờ xác minh' ? 'w' : 'r'}">${esc(v.trangThai)}</span>` : ''}</h3>
    <p class="muted">Mục đích: giúp Ban thôn hoàn thiện bản đồ dân cư nội bộ, tìm nhà khi phát giấy mời, cứu hộ khi thiên tai. Vị trí <b>không công khai</b>, chỉ cán bộ được phân quyền xem. Ứng dụng chỉ lấy vị trí khi bạn bấm nút, không theo dõi liên tục. Bạn có thể từ chối hoặc làm sau.</p>
    ${v ? `<div class="kv"><span>Tọa độ</span><b>${esc(v.viDo)}, ${esc(v.kinhDo)}</b><span>Độ chính xác</span><b>±${esc(v.doChinhXac)} m</b><span>Gửi lúc</span><b>${esc(v.ngay)}</b></div>${v.ghiChu ? `<div class="reply">${esc(v.ghiChu)}</div>` : ''}` : ''}
    <div class="btns"><button class="btn" onclick="batDauDinhVi()">${ic('locate')} ${v ? 'Định vị lại' : 'Định vị nhà tôi'}</button>${v ? `<button class="btn ghost" onclick="xoaViTriCD()">Xóa vị trí đã gửi</button>` : ''}</div></div>`;
}
function formKhaiBao4() {
  const k = (HOSO && HOSO.khaiBao) || {}, xoms = INFO.xoms || String(INFO.DanhSachXom || '').split(',').map(x => x.trim()).filter(Boolean);
  openForm('Khai báo thông tin', [{ k: 'hoTen', label: 'Họ và tên', req: 1 }, { k: 'namSinh', label: 'Năm sinh (4 chữ số)', num: 1 },
    { k: 'xom', label: 'Xóm', type: 'select', opts: [''].concat(xoms) }, { k: 'diaChi', label: 'Địa chỉ' }, { k: 'chuHo', label: 'Họ tên chủ hộ' }, { k: 'quanHeChuHo', label: 'Quan hệ với chủ hộ' },
    { k: 'giaDinh', label: 'Thành viên gia đình (mỗi dòng: Họ tên | Quan hệ | Năm sinh) – không bắt buộc', type: 'textarea', rows: 4 },
    { k: 'nhanChucMung', label: 'Nhận lời chúc dịp lễ, Tết từ Ban thôn', type: 'select', opts: [['', 'Không'], ['Có', 'Có']] }, { k: 'ghiChu', label: 'Ghi chú cho cán bộ', type: 'textarea', rows: 2, hint: 'Không cần và không nên ghi số CCCD, ngày tháng sinh đầy đủ.' }],
    Object.assign({ hoTen: (HOSO && HOSO.hoTen) || '' }, k), async o => { const d = Object.assign({}, o);
      try { HOSO = await api('luuKhaiBao', d); closeSheet(); toast('Đã gửi. Ban thôn sẽ tiếp nhận, đối chiếu.'); render(); } catch (e) { } }, null, 'Gửi khai báo');
}
async function batDauDinhVi() {
  openSheet('Định vị nhà tôi', `<div id="dvTT" class="muted">Đang lấy vị trí… Hãy đứng trong hoặc trước cửa nhà, bật GPS.</div><div id="dvMap" style="height:300px;border-radius:14px;margin:10px 0;display:none"></div>
    <div class="row"><input id="dvLa" inputmode="decimal" placeholder="Vĩ độ"><input id="dvLo" inputmode="decimal" placeholder="Kinh độ"></div>
    <label class="opt"><input type="checkbox" id="dvOk"> Tôi xác nhận đây là vị trí nhà ở của tôi</label><div class="btns"><button class="btn" onclick="guiViTri()">${ic('send')} Gửi cho Ban thôn</button><button class="btn ghost" onclick="batDauDinhVi()">${ic('refresh')} Lấy lại GPS</button></div><p class="muted">Có thể kéo điểm ghim trên bản đồ để chỉnh cho đúng nóc nhà.</p>`);
  try {
    const p = await viTriHienTai(); DV = p; $('#dvLa').value = p.lat.toFixed(6); $('#dvLo').value = p.lng.toFixed(6);
    $('#dvTT').innerHTML = `Độ chính xác khoảng <b>±${Math.round(p.acc)} m</b>${p.acc > 50 ? ' – thấp, hãy ra chỗ thoáng rồi bấm Lấy lại GPS, hoặc kéo điểm ghim.' : '.'}`;
    loadLeaflet().then(() => { const el = $('#dvMap'); if (!el) return; el.style.display = 'block'; const m = L.map(el).setView([p.lat, p.lng], 18);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m); L.circle([p.lat, p.lng], { radius: p.acc, weight: 1 }).addTo(m);
      const mk = L.marker([p.lat, p.lng], { draggable: true }).addTo(m); mk.on('dragend', () => { const q = mk.getLatLng(); $('#dvLa').value = q.lat.toFixed(6); $('#dvLo').value = q.lng.toFixed(6); }); }).catch(() => { $('#dvTT').innerHTML += '<br>Không tải được bản đồ (mạng yếu): vẫn gửi được tọa độ GPS.'; });
  } catch (e) { $('#dvTT').innerHTML = esc(e.message) + ' Bạn có thể nhập tọa độ tay hoặc làm sau.'; }
}
async function guiViTri() {
  const la = +String($('#dvLa').value).replace(',', '.'), lo = +String($('#dvLo').value).replace(',', '.');
  if (!$('#dvOk').checked) return toast('Hãy xác nhận đây là vị trí nhà bạn.');
  try { const r = await api('dinhViNha', { viDo: la, kinhDo: lo, doChinhXac: DV ? DV.acc : 0, xacNhan: true }); HOSO = r; closeSheet(); render();
    toast(r.canhBaoTrung ? 'Đã gửi. Lưu ý: có vị trí khác rất gần, Ban thôn sẽ kiểm tra.' : 'Đã gửi vị trí, chờ Ban thôn xác minh.', 6000); } catch (e) { }
}
async function xoaViTriCD() { if (!ask('Xóa vị trí đã gửi?')) return; try { HOSO = await api('dinhViNha', { xoa: true }); render(); } catch (e) { } }

/* ================= THIỆP, LÌ XÌ LỜI CHÚC ================= */
function vThiep() {
  const ds = mdLoad('lc'), th = CH4 && CH4.chuDe;
  const hero = `<div class="hero"><small>Văn hóa số</small><b>Thiệp, lì xì lời chúc</b><span>Lì xì bằng lời chúc – không có tiền, không cá cược.</span></div>`;
  return hero + `<div class="card" style="text-align:center"><button class="lixi" onclick="moLiXi()" aria-label="Mở lì xì lời chúc">${ic('gift', 46)}<b>Mở lì xì lời chúc</b></button><div id="lxKQ" class="pre" style="margin-top:10px"></div></div>
  <div class="card"><h3>${ic('heart')} Làm thiệp chúc mừng</h3>
    <div class="f"><label for="tpLoi">Lời chúc</label><textarea id="tpLoi" rows="4" oninput="veThiep()">${esc(S.thiepLoi || '')}</textarea></div>
    ${ds && ds.length ? `<div class="chips">${ds.slice(0, 12).map(x => `<button class="chip" onclick="$('#tpLoi').value=${A(x.noiDung)};veThiep()">${esc(String(x.noiDung).slice(0, 28))}…</button>`).join('')}</div>` : MDE.lc ? trangLoi('lc', "MDC._lc=0;mdLoad('lc',1)") : ds ? '<p class="muted">Ban thôn chưa đăng lời chúc mẫu – bạn tự viết lời chúc của mình.</p>' : skel(1)}
    <div class="row"><input id="tpGui" placeholder="Gửi đến" oninput="veThiep()"><input id="tpTu" placeholder="Từ" oninput="veThiep()" value="${esc((SES && SES.hoTen) || '')}"></div>
    <div class="f"><label for="tpMau">Mẫu thiệp</label><select id="tpMau" onchange="veThiep()"><option value="tet">Tết – đỏ vàng</option><option value="le">Ngày lễ – xanh</option><option value="sn">Sinh nhật – hồng</option></select></div>
    <canvas id="tpCv" width="1080" height="1350" style="width:100%;border-radius:14px;margin-top:8px"></canvas>
    <div class="btns"><button class="btn" onclick="luuCanvas('tpCv','thiep-chuc-mung.png')">${ic('download')} Lưu, chia sẻ thiệp</button></div>
    <p class="muted">${th ? 'Chủ đề đang diễn ra: ' + esc(th.ten) : ''}</p></div>`;
}
function moLiXi() {
  const ds = (MDC.lc || []).filter(x => /Tết|Chung/.test(x.chuDe || 'Chung'));
  const el = $('#lxKQ'); if (!el) return;
  el.textContent = ds.length ? ds[Math.floor(Math.random() * ds.length)].noiDung : 'Ban thôn chưa đăng lời chúc. Chúc bạn và gia đình luôn bình an, vui vẻ!';
  el.animate && el.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 400 });
}
function wrapText(c, text, x, y, maxW, lh, maxLines) {
  const words = String(text || '').split(/\s+/); let line = '', n = 0;
  for (let i = 0; i < words.length; i++) { const t = line ? line + ' ' + words[i] : words[i]; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); y += lh; line = words[i]; if (++n >= maxLines - 1) { line = words.slice(i).join(' '); if (c.measureText(line).width > maxW) { while (c.measureText(line + '…').width > maxW) line = line.slice(0, -1); line += '…'; } break; } } else line = t; }
  c.fillText(line, x, y); return y;
}
function veThiep() {
  const cv = $('#tpCv'); if (!cv) return; const c = cv.getContext('2d'), W = cv.width, H = cv.height, m = $('#tpMau').value;
  const pal = { tet: ['#b91c1c', '#7f1d1d', '#fcd34d'], le: ['#0057D9', '#071A3D', '#bae6fd'], sn: ['#db2777', '#831843', '#fde68a'] }[m];
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = pal[2]; c.lineWidth = 8; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 2; c.strokeRect(60, 60, W - 120, H - 120);
  c.fillStyle = pal[2]; c.textAlign = 'center'; c.font = 'bold 84px "Be Vietnam Pro", sans-serif';
  const th = CH4 && CH4.chuDe; c.fillText(m === 'sn' ? 'Chúc mừng sinh nhật' : (th && th.loai === 'Tết' ? 'Chúc mừng năm mới' : 'Thân gửi'), W / 2, 240);
  c.fillStyle = '#fff'; c.font = '44px "Be Vietnam Pro", sans-serif'; const gui = $('#tpGui').value.trim(); if (gui) c.fillText('Gửi: ' + gui, W / 2, 340);
  c.font = 'italic 52px "Be Vietnam Pro", sans-serif'; wrapText(c, $('#tpLoi').value.trim() || 'Chúc bạn và gia đình an khang, hạnh phúc!', W / 2, 520, W - 220, 74, 9);
  c.font = '42px "Be Vietnam Pro", sans-serif'; const tu = $('#tpTu').value.trim(); if (tu) c.fillText('— ' + tu + ' —', W / 2, H - 230);
  c.fillStyle = pal[2]; c.font = 'bold 34px "Be Vietnam Pro", sans-serif'; c.fillText('THƯỢNG HÒA NEWS+ · KẾT NỐI THÔNG TIN – NÂNG TẦM TIỆN ÍCH', W / 2, H - 120);
}
async function luuCanvas(id, ten) {
  const cv = $('#' + id); const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const f = new File([blob], ten, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: ten }); return; } catch (e) { } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.appendChild(a); a.click(); a.remove(); toast('Đã lưu ảnh ' + ten);
}

/* ================= TRỢ LÝ THƯỢNG HÒA (tra cứu trong app, không dùng AI bên ngoài) ================= */
const HOI_DAP = [['đăng ký tài khoản', 'Vào Cá nhân → Đăng ký: nhập số điện thoại, họ tên, tạo mã PIN 6 số. Miễn phí.'], ['quên pin|quên mã', 'Nhờ cán bộ thôn cấp mã đặt lại, rồi đăng nhập bằng số điện thoại + mã đó để tạo PIN mới.'],
  ['phản ánh|kiến nghị', 'Bấm nút Phản ánh nổi ở góc màn hình. Thôn tiếp nhận, tổng hợp và chuyển cơ quan có thẩm quyền; thôn không giải quyết thủ tục hành chính.'],
  ['định vị|vị trí nhà', 'Tiện ích → Hồ sơ, định vị nhà. Vị trí không công khai, chờ cán bộ xác minh.'], ['ưu đãi|voucher|quà', 'Tiện ích → Ưu đãi, quà tặng. Nhận vào Ví quyền lợi, đưa mã QR khi sử dụng.'],
  ['dịch vụ công|thủ tục', 'Thủ tục hành chính làm tại Cổng Dịch vụ công quốc gia hoặc UBND xã. Tiện ích → Hướng dẫn dịch vụ công.'], ['cài app|cài đặt', 'Cá nhân → Cài app vào điện thoại, máy tính.']];
function vTroLy() {
  const q = fold(S.trlQ || ''), kq = [];
  if (q) {
    HOI_DAP.forEach(([k, a]) => { if (k.split('|').some(x => q.includes(fold(x)) || fold(x).includes(q))) kq.push(`<div class="card"><b>Hướng dẫn</b><p>${esc(a)}</p></div>`); });
    tiBat().filter(t => fold(t[1]).includes(q)).forEach(t => kq.push(`<button class="item" onclick="${esc(t[5])}"><span class="t"><b>${esc(t[1])}</b><small>Tiện ích</small></span>${ic('chev')}</button>`));
    (TBL || []).filter(t => fold(t.tieuDe + ' ' + t.noiDung).includes(q)).slice(0, 5).forEach(t => kq.push(`<button class="item" onclick="openTb(${A(t.ma)})"><span class="t"><b>${esc(t.tieuDe)}</b><small>Thông báo · ${esc(t.ngay)}</small></span>${ic('chev')}</button>`));
    (INFO.danhBa || []).filter(x => fold(x.ten).includes(q)).forEach(x => kq.push(`<div class="item"><span class="t"><b>${esc(x.ten)}</b><small>${esc(x.sdt)}</small></span><a class="btn sm" href="tel:${esc(String(x.sdt).replace(/[^\d+]/g, ''))}">Gọi</a></div>`));
    ['qh', 'pt', 'gh', 'vl'].forEach(b => (MDC[b] || []).filter(r => fold((r.ten || r.tieuDe || '') + ' ' + (r.noiDung || r.moTa || r.gioiThieu || '')).includes(q)).slice(0, 3).forEach(r => kq.push(`<button class="item" onclick="S.mdB='${b}';openMd('${b}',${A(r.ma)})"><span class="t"><b>${esc(r.ten || r.tieuDe)}</b><small>${esc((MD_UI[b] && { qh: 'Quê hương', pt: 'Phát thanh', gh: 'Chợ quê', vl: 'Việc làm' }[b]) || '')}</small></span>${ic('chev')}</button>`)));
  }
  ['qh', 'pt', 'gh', 'vl'].forEach(b => mdLoad(b));
  return `<div class="hero"><small>Thượng Hòa News+</small><b>Trợ lý Thượng Hòa</b><span>Tra cứu nhanh tiện ích, thông báo, danh bạ, hướng dẫn trong ứng dụng. Không gửi câu hỏi ra dịch vụ bên ngoài.</span></div>
  <div class="search2">${ic('search')}<input id="trlQ" type="search" placeholder="Bạn cần gì? VD: quên PIN, phản ánh, ưu đãi…" value="${esc(S.trlQ || '')}" onkeydown="if(event.key==='Enter'){S.trlQ=this.value;render()}"></div>
  <div class="btns"><button class="btn" onclick="S.trlQ=$('#trlQ').value;render()">${ic('search')} Tra cứu</button></div>${q ? (kq.length ? `<div class="list">${kq.join('')}</div>` : emptyArt('Chưa tìm thấy. Thử từ khóa khác hoặc gọi Ban thôn trong Danh bạ.')) : ''}`;
}

/* ================= QUẢN TRỊ: mô-đun dùng chung ================= */
function loadMdQ(b) { api('mdDanhSach', { bang: b }, true).then(d => { MDQ[b] = d; render(); }).catch(e => { MDQ[b] = { loi: e.message }; render(); }); }
function vMdQL(b) {
  if (!MDS) { loadSchema(); return skel(3); }
  const m = MDS[b]; if (!m) return emptyArt('Mô-đun không tồn tại.');
  if (!can(m.perm) && !(m.xem && can(m.xem))) return `<div class="empty">${ic('lock', 40)}<b>Không có quyền</b><p class="muted">Cần quyền quản lý mô-đun này. Liên hệ Admin.</p></div>`;
  const q = MDQ[b]; if (!q) { loadMdQ(b); return skel(4); }
  if (q.loi) return `<div class="empty">${ic('alert', 40)}<b>Lỗi tải dữ liệu</b><p class="muted">${esc(q.loi)}</p><button class="btn ghost" onclick="MDQ['${b}']=null;render()">Thử lại</button></div>`;
  const loc = S['mdTT_' + b] || '', rows = q.rows.filter(r => !loc || r.hienTrang === loc || r.trangThai === loc);
  const tts = [...new Set(q.rows.map(r => r.hienTrang))];
  const tieu = f => f.find(x => x[3] === 1) || f[0];
  const cols = [{ t: 'Mã', v: r => r.ma }, { t: (tieu(m.f) || [])[1] || 'Tên', v: r => r[(tieu(m.f) || [])[0]] || r.ten || r.tieuDe || '' }];
  if (b === 'ud') cols.push({ t: 'Đã nhận/SL', v: r => (r.daNhan || 0) + '/' + (r.soLuong || '∞') }, { t: 'Đã dùng', v: r => r.daSD || 0 });
  if (b === 'ks') cols.push({ t: 'Trả lời', v: r => r.soTraLoi || 0 });
  if (b === 'kpi') cols.push({ t: 'Kỳ', v: r => r.ky }, { t: 'KQ/Mục tiêu', v: r => (r.ketQua || '–') + '/' + (r.mucTieu || '–') });
  if (b === 'hv') cols.push({ t: 'Tổ chức', v: r => r.maToChuc });
  cols.push({ t: 'Hiện trạng', v: r => r.hienTrang, h: r => `<span class="tag ${/Đang|Đã công bố|Đang sinh hoạt|Đang theo dõi/.test(r.hienTrang) ? 'g' : /Chờ/.test(r.hienTrang) ? 'w' : /Hết|Thu hồi|Tạm/.test(r.hienTrang) ? 'r' : ''}">${esc(r.hienTrang)}</span>` }, { t: 'Cập nhật', v: r => r.capNhat || r.ngayTao || '' });
  return `<div class="hero"><small>Trung tâm quản trị</small><b>${esc(m.ten)}</b><span>${m.cong ? 'Nháp → Chờ duyệt → Đã công bố → Đang diễn ra → Hết hạn → Lưu trữ. Công bố cần quyền duyệt nội dung; nội dung hiện ngay trên app, không cần triển khai lại.' : 'Dữ liệu nội bộ, không hiện cho công dân.'}</span></div>
  ${b === 'kpi' && q.tongHop && q.tongHop.length ? `<div class="card"><h3>${ic('chart')} Tổng hợp theo trọng số</h3>${q.tongHop.map(x => `<div class="bar4"><span>${esc(x.ky)} · ${esc(x.nhom)} (${x.soChiTieu})</span><i style="width:${Math.min(100, x.tyLe)}%"></i><b>${x.tyLe}%</b></div>`).join('')}<p class="muted">Tỷ lệ = Σ trọng số × min(kết quả/mục tiêu, 1) ÷ Σ trọng số. Công thức tham khảo, không thay đánh giá cán bộ.</p></div>` : ''}
  <div class="btns">${can(m.perm) ? `<button class="btn" onclick="formMd('${b}')">${ic('plus')} Thêm mới</button>` : ''}<button class="btn ghost" onclick="MDQ['${b}']=null;render()">${ic('refresh')} Tải lại</button>${b === 'ud' && can('uu.xacnhan') ? `<button class="btn ghost" onclick="S.sub='vcxn';render()">${ic('qr')} Xác nhận voucher</button>` : ''}${b === 'hv' ? `<button class="btn ghost" onclick="S.sub='nhapdm';S.dmLoai='hv';render()">${ic('upload')} Nhập Excel</button>` : ''}${b === 'cd' && can(m.perm) ? `<button class="btn ghost" onclick="mauTet2027()">${ic('star')} Mẫu: Đón xuân Đinh Mùi 2027</button>` : ''}</div>
  <div class="chips"><button class="chip ${!loc ? 'on' : ''}" onclick="S['mdTT_${b}']='';render()">Tất cả (${q.rows.length})</button>${tts.map(x => `<button class="chip ${loc === x ? 'on' : ''}" onclick="S['mdTT_${b}']=${A(x)};render()">${esc(x)}</button>`).join('')}</div>
  ${q.rows.length ? bangDL('md' + b, { rows, cols, open: r => `formMd('${b}',${A(r.ma)})`, ph: 'Tìm…' }) : emptyArt((MD_UI[b] || [])[2] || 'Chưa có dữ liệu. Bấm Thêm mới.')}`;
}
function formMd(b, ma) {
  const m = MDS[b], q = MDQ[b], r = ma ? q.rows.find(x => x.ma === ma) : null, duyet = can('nd.duyet');
  const typ = f => f[2] === 'ta' ? { type: 'textarea', rows: f[0] === 'cauHoi' ? 6 : 4 } : f[2] === 'ch' ? { type: 'select', opts: [''].concat(f[3]) } : {};
  const fields = m.f.concat(m.noiBo || []).map(f => Object.assign({ k: f[0], label: f[1] + (f[2] === 'anh' ? ' – dán link https hoặc bấm "Tải ảnh"' : ''), req: f[3] === 1 }, typ(f)));
  fields.push({ k: 'trangThai', label: 'Trạng thái', type: 'select', opts: m.tt.map(t => m.cong && t === 'Đã công bố' && !duyet ? [t, 'Gửi duyệt để công bố'] : t) });
  openForm((r ? 'Sửa: ' : 'Thêm: ') + m.ten, fields, r ? Object.assign({}, r) : { trangThai: m.tt[0], moiNguoi: b === 'ud' ? '1' : '' },
    async o => { try { MDQ[b] = await api('mdLuu', { bang: b, rec: Object.assign(o, { ma: r && r.ma }) }); MDC[b] = null; if (b === 'cd' || b === 'qb') { CH4 = null; loadCH4.p = 0; } closeSheet(); toast('Đã lưu.'); render(); } catch (e) { } },
    r && can(m.perm) ? async () => { if (!ask('Xóa hẳn bản ghi này?')) return; try { MDQ[b] = await api('mdXoa', { bang: b, ma: r.ma }); MDC[b] = null; closeSheet(); render(); } catch (e) { } } : null, 'Lưu');
  m.f.filter(f => f[2] === 'anh').forEach(f => { const el = $('#f_' + f[0]); if (el) el.insertAdjacentHTML('afterend', `<label class="btn ghost sm" style="cursor:pointer;margin-top:6px">${ic('upload')} Tải ảnh<input type="file" accept="image/*" hidden onchange="taiAnhCK(this.files[0],'f_${f[0]}')"></label>`); });
  const tail = [];
  if (r && r.lichSu) tail.push(`<div class="card"><h3>Lịch sử</h3><div class="pre muted" style="font-size:13px">${esc(r.lichSu)}</div></div>`);
  if (r && b === 'ks') tail.push(`<div class="btns"><button class="btn ghost" onclick="kqKSQL('${r.ma}')">${ic('chart')} Xem kết quả tổng hợp</button></div>`);
  if (m.cong) tail.push(`<div class="btns"><button class="btn ghost" onclick="xemTruocMd('${b}')">${ic('image')} Xem trước như công dân thấy</button></div>`);
  $('#sheetBody').insertAdjacentHTML('beforeend', tail.join(''));
}
/* Mẫu chủ đề Tết 2027: chỉ điền sẵn biểu mẫu (Nháp); Admin kiểm tra ngày, nội dung rồi tự lưu, công bố. Không kèm cam kết quà tặng. */
function mauTet2027() { formMd('cd'); const v = { ten: 'Thượng Hòa News+ – Đón xuân Đinh Mùi 2027', loai: 'Tết', loiChao: 'Giao thừa sum vầy – Lộc xuân trao tay', phuDe: 'Kết nối thông tin – Nâng tầm tiện ích', mau: '#b91c1c', batDau: '25/01/2027', ketThuc: '20/02/2027', hangNam: 'Không', trangThai: 'Nháp', noiDung: 'Lịch hoạt động: Ban thôn cập nhật khi có kế hoạch chính thức.' };
  Object.keys(v).forEach(k => { const el = $('#f_' + k); if (el) el.value = v[k]; }); toast('Đã điền mẫu (Nháp). Kiểm tra ngày, nội dung trước khi lưu.'); }
function xemTruocMd(b) { const o = {}; FORM.fields.forEach(f => o[f.k] = $('#f_' + f.k).value); o.ma = 'xem-truoc'; o.hienTrang = 'Đang diễn ra'; if (b === 'ks') o.cauHoi = String(o.cauHoi || '').split('\n').filter(Boolean).map(x => ({ hoi: x.split('|')[0], luaChon: (x.split('|')[1] || '').split(';').filter(Boolean) }));
  const w = document.createElement('div'); w.innerHTML = mdCard(b, o); toast('Xem trước (chưa lưu)'); $('#sheetBody').insertAdjacentElement('afterbegin', w); }
async function kqKSQL(ma) { try { const r = await api('ketQuaKhaoSat', { ma }); openSheet('Kết quả: ' + r.tieuDe, ksKQHtml(r) + `<div class="btns"><button class="btn ghost" onclick="window.print()">${ic('print')} In</button></div>`); } catch (e) { } }
async function taiAnhCK(file, id) { if (!file) return; try { const anh = await nenAnh(file); const r = await api('mdTaiAnh', { anh, ten: file.name }); $('#' + id).value = r.ma; ANHC[r.ma.replace('ck:', '')] = anh; toast('Đã tải ảnh: ' + r.ma); } catch (e) { toast(e.message); } }

/* Xác nhận voucher tại gian hàng */
function vVoucherXN() {
  const k = S.vcKQ;
  return `<div class="hero"><small>Quyền lợi số</small><b>Xác nhận voucher</b><span>Chỉ thấy tên chương trình và trạng thái mã. Không xem được thông tin người nhận hay dữ liệu dân cư.</span></div>
  <div class="card"><div class="row"><input id="vcMa" placeholder="Nhập mã voucher hoặc quét QR" value="${esc(S.vcMa || '')}" autocapitalize="characters"></div>
    <div class="btns"><button class="btn" onclick="ktVC()">${ic('search')} Kiểm tra</button>${'BarcodeDetector' in window ? `<button class="btn ghost" onclick="quetQR()">${ic('camera')} Quét QR</button>` : ''}</div><video id="qrv" playsinline style="width:100%;display:none;border-radius:12px"></video></div>
  ${k ? `<div class="card"><h3>${esc(k.chuongTrinh)}</h3><div class="kv"><span>Mã</span><b>${esc(k.code)}</b><span>Giá trị</span><b>${esc(k.giaTri || '')}</b><span>Nơi dùng</span><b>${esc(k.diaDiem || '')}</b><span>Trạng thái</span><b>${esc(k.trangThai)}${k.ngaySD ? ' ' + esc(k.ngaySD) : ''}</b></div>
    ${k.trangThai === 'Đã nhận' && !k.hetHan ? `<div class="btns"><button class="btn" onclick="xnVC()">${ic('check')} Xác nhận đã sử dụng</button></div>` : `<span class="tag r">${k.hetHan ? 'Chương trình đã hết hạn' : 'Không dùng được'}</span>`}</div>` : ''}`;
}
async function ktVC() { S.vcMa = $('#vcMa').value.trim(); try { S.vcKQ = await api('kiemTraVoucher', { code: S.vcMa }); } catch (e) { S.vcKQ = null; } render(); }
async function xnVC() { if (!ask('Xác nhận voucher này đã được sử dụng? Không hoàn tác được.')) return; try { S.vcKQ = await api('xacNhanVoucher', { code: S.vcKQ.code }); toast('Đã xác nhận.'); render(); } catch (e) { } }
async function quetQR() {
  try { const v = $('#qrv'), st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); v.srcObject = st; v.style.display = 'block'; await v.play();
    const bd = new BarcodeDetector({ formats: ['qr_code'] }), stop = () => { st.getTracks().forEach(t => t.stop()); v.style.display = 'none'; };
    const tick = async () => { if (!document.body.contains(v)) return stop(); const r = await bd.detect(v).catch(() => []); if (r[0]) { stop(); $('#vcMa').value = r[0].rawValue; ktVC(); } else requestAnimationFrame(tick); }; tick();
  } catch (e) { toast('Không mở được camera: ' + e.message); }
}

/* Vị trí nhà chờ xác minh */
function vViTriXM() {
  if (!VTXM) { api('viTriChoXacMinh', {}, true).then(d => { VTXM = d; render(); }).catch(e => { VTXM = { loi: e.message }; render(); }); return skel(3); }
  if (VTXM.loi) return `<div class="empty">${ic('alert', 40)}<b>${esc(VTXM.loi)}</b></div>`;
  return `<div class="hero"><small>Dữ liệu số</small><b>Vị trí nhà chờ xác minh</b><span>Công dân tự định vị – chưa phải dữ liệu đã xác minh. Đối chiếu thực địa hoặc với hồ sơ, chọn đúng nhà rồi mới đồng ý. Không công khai tọa độ.</span></div>
  <div class="btns"><button class="btn ghost" onclick="VTXM=null;render()">${ic('refresh')} Tải lại</button></div>
  ${VTXM.length ? `<div class="list">${VTXM.map((x, i) => `<div class="card"><b>${esc(x.hoTen)}</b> <span class="tag ${x.daLienKet ? 'g' : 'w'}">${x.daLienKet ? 'Đã liên kết hồ sơ' : 'Chưa liên kết'}</span>
    <div class="muted">${esc(x.xom || 'Chưa khai xóm')} · ${esc(x.diaChi || '')} · gửi ${esc(x.ngay)}</div><div class="kv"><span>Tọa độ</span><b>${esc(x.viDo)}, ${esc(x.kinhDo)} (±${esc(x.doChinhXac)} m)</b></div>
    ${x.gan.length ? `<div class="muted">Nhà gần (≤40 m): ${x.gan.map(n => `<button class="chip" onclick="$('#vtN${i}').value='${n.ma}'">${esc(n.ma)} · ${n.m} m</button>`).join('')}</div>` : '<div class="muted">Không có nhà nào đã có tọa độ trong 40 m.</div>'}
    <div class="row"><input id="vtN${i}" placeholder="Mã nhà NH-…"><select id="vtK${i}"><option>Đồng ý</option><option>Cần bổ sung</option><option>Từ chối</option></select></div>
    <div class="row"><input id="vtG${i}" placeholder="Ghi chú (bắt buộc khi không đồng ý)"></div><label class="opt"><input type="checkbox" id="vtD${i}"> Ghi đè nếu nhà đã có tọa độ</label>
    <div class="btns"><button class="btn sm" onclick="xmVT(${i})">${ic('check')} Ghi kết quả</button>${typeof vMap === 'function' ? `<button class="btn ghost sm" onclick="S.sub='map';S.mapFocus=[${+x.viDo},${+x.kinhDo}];render()">${ic('map')} Xem bản đồ nội bộ</button>` : ''}</div></div>`).join('')}</div>` : emptyArt('Không có vị trí nào chờ xác minh.')}`;
}
async function xmVT(i) { const x = VTXM[i]; try { VTXM = await api('xacMinhViTri', { tv: x.tv, maNha: $('#vtN' + i).value.trim(), ketQua: $('#vtK' + i).value, ghiChu: $('#vtG' + i).value.trim(), ghiDe: $('#vtD' + i).checked }); LD = null; toast('Đã ghi kết quả.'); render(); } catch (e) { } }

/* Khai báo công dân */
function vKhaiBaoCD() {
  if (!KBCD) { api('khaiBaoCongDan', {}, true).then(d => { KBCD = d; render(); }).catch(e => { KBCD = { loi: e.message }; render(); }); return skel(3); }
  if (KBCD.loi) return `<div class="empty">${ic('alert', 40)}<b>${esc(KBCD.loi)}</b></div>`;
  const loc = S.kbLoc || 'Mới khai báo', rows = KBCD.filter(x => !loc || x.trangThai === loc);
  return `<div class="hero"><small>Công dân số</small><b>Khai báo của công dân</b><span>Thông tin tự khai chỉ để đối chiếu. Không tự ghi vào hồ sơ gốc, không tự tạo hộ, nhân khẩu. Sau khi đối chiếu, cán bộ cập nhật hồ sơ ở mục Hộ dân và ghi kết quả tại đây.</span></div>
  <div class="chips">${['Mới khai báo', 'Đã tiếp nhận', 'Cần bổ sung', 'Đã đối chiếu, cập nhật', 'Không phù hợp', ''].map(x => `<button class="chip ${loc === x ? 'on' : ''}" onclick="S.kbLoc=${A(x)};render()">${esc(x || 'Tất cả')} (${KBCD.filter(y => !x || y.trangThai === x).length})</button>`).join('')}</div>
  ${rows.length ? `<div class="list">${rows.map(x => `<button class="item" onclick="moKB(${A(x.tv)})"><span class="t"><b>${esc(x.hoTen)}</b><small>${esc(x.khaiBao.xom || '')} · ${esc(x.ngay)} · vị trí: ${esc(x.viTriTT)}</small></span><span class="tag ${x.daLienKet ? 'g' : 'w'}">${x.daLienKet ? 'Đã liên kết' : 'Chưa liên kết'}</span></button>`).join('')}</div>` : emptyArt('Không có khai báo ở trạng thái này.')}`;
}
function moKB(tv) {
  const x = KBCD.find(y => y.tv === tv), k = x.khaiBao;
  openSheet('Khai báo: ' + x.hoTen, `<div class="kv">${[['Tài khoản', x.tv + ' · ' + x.sdt], ['Họ tên', k.hoTen], ['Năm sinh', k.namSinh], ['Xóm', k.xom], ['Địa chỉ', k.diaChi], ['Chủ hộ', k.chuHo], ['Quan hệ', k.quanHeChuHo], ['Ghi chú', k.ghiChu]].filter(r => r[1]).map(r => `<span>${r[0]}</span><b>${esc(r[1])}</b>`).join('')}</div>${k.giaDinh ? `<h3>Gia đình (tự khai)</h3><div class="pre">${esc(k.giaDinh)}</div>` : ''}
    <div class="f"><label for="kbK">Kết quả</label><select id="kbK">${['Đã tiếp nhận', 'Cần bổ sung', 'Đã đối chiếu, cập nhật', 'Không phù hợp'].map(o => `<option>${o}</option>`).join('')}</select></div><div class="f"><label for="kbG">Phản hồi cho công dân</label><textarea id="kbG" rows="2"></textarea></div>
    <div class="btns"><button class="btn" onclick="xlKB(${A(tv)})">${ic('check')} Ghi kết quả</button><button class="btn ghost" onclick="closeSheet();go('hodan');S.q=${A(k.chuHo || k.hoTen || '')};render()">${ic('search')} Tìm hồ sơ để đối chiếu</button>${!x.daLienKet && can('cd.xacminh') ? `<button class="btn ghost" onclick="closeSheet();S.sub='xm';render()">${ic('shield')} Liên kết tài khoản</button>` : ''}</div>`);
}
async function xlKB(tv) { try { KBCD = await api('xuLyKhaiBao', { tv, ketQua: $('#kbK').value, ghiChu: $('#kbG').value.trim() }); closeSheet(); toast('Đã ghi.'); render(); } catch (e) { } }

/* Nhập danh mục: tổ chức, nhân sự, hội viên, địa điểm, tọa độ nhà */
const DM_LOAI = { tc: ['Tổ chức', 'tc.sua', [['ten', 'Tên tổ chức', 'ten|tên tổ chức|tổ chức'], ['loai', 'Loại', 'loại'], ['moTa', 'Giới thiệu', 'giới thiệu|mô tả'], ['chaMa', 'Thuộc tổ chức (mã)', 'thuộc|cấp trên'], ['lienHe', 'Liên hệ', 'liên hệ|điện thoại'], ['lichSinhHoat', 'Lịch sinh hoạt', 'lịch'], ['congKhai', 'Công khai', 'công khai']]],
  ns: ['Cán bộ, nhân sự', 'tc.sua', [['hoTen', 'Họ tên', 'họ tên|họ và tên'], ['chucDanh', 'Chức danh', 'chức danh|chức vụ'], ['maToChuc', 'Mã tổ chức', 'mã tổ chức|tổ chức'], ['nhiemKy', 'Nhiệm kỳ', 'nhiệm kỳ'], ['linhVuc', 'Lĩnh vực phụ trách', 'lĩnh vực'], ['sdtCongKhai', 'Liên hệ công khai', 'điện thoại|liên hệ'], ['congKhai', 'Công khai', 'công khai'], ['ngayBatDau', 'Ngày bắt đầu nhiệm vụ', 'ngày bắt đầu|bắt đầu'], ['diaBan', 'Địa bàn phụ trách', 'địa bàn'], ['nhiemVu', 'Nhiệm vụ', 'nhiệm vụ'], ['gioiThieu', 'Giới thiệu', 'giới thiệu']]],
  hv: ['Hội viên', 'tc.sua', [['maToChuc', 'Mã tổ chức', 'mã tổ chức|tổ chức'], ['hoTen', 'Họ tên', 'họ tên|họ và tên'], ['chucVu', 'Chức vụ', 'chức vụ'], ['tv', 'Mã thành viên', 'mã thành viên|tv'], ['maNK', 'Mã nhân khẩu', 'mã nk|mã nhân khẩu'], ['ngayVao', 'Ngày vào', 'ngày vào'], ['ghiChu', 'Ghi chú', 'ghi chú']]],
  dd: ['Địa điểm công cộng', 'bd.sua', [['ten', 'Tên địa điểm', 'tên|địa điểm'], ['loai', 'Loại', 'loại'], ['diaChi', 'Địa chỉ', 'địa chỉ'], ['viDo', 'Vĩ độ', 'vĩ độ|lat'], ['kinhDo', 'Kinh độ', 'kinh độ|lng|lon'], ['sdt', 'Điện thoại', 'điện thoại|sđt'], ['moTa', 'Mô tả', 'mô tả'], ['congKhai', 'Công khai', 'công khai']]],
  gps: ['Tọa độ nhà (điền nhà chưa có tọa độ)', 'bd.sua', [['ma', 'Mã nhà', 'mã nhà|nh-'], ['maDiaChiSo', 'Mã địa chỉ số', 'địa chỉ số|th-'], ['viDo', 'Vĩ độ', 'vĩ độ|lat'], ['kinhDo', 'Kinh độ', 'kinh độ|lng|lon']]] };
let DMN = null;
function vNhapDM() {
  const l = S.dmLoai || 'tc', d = DM_LOAI[l];
  if (!DMLO) { api('loDanhMuc', {}, true).then(x => { DMLO = x; render(); }).catch(() => { DMLO = []; render(); }); }
  return `<div class="hero"><small>Smart Import</small><b>Nhập danh mục</b><span>Chỉ thêm mới, không ghi đè. Dòng trùng hoặc thiếu tên bị bỏ qua và báo lỗi. Sao lưu trước khi nhập, hoàn tác được theo lô. Nhân khẩu, hộ gia đình: dùng mục "Nhập, xuất dữ liệu".</span></div>
  <div class="f"><label for="dmL">Loại dữ liệu</label><select id="dmL" onchange="S.dmLoai=this.value;DMN=null;render()">${Object.keys(DM_LOAI).filter(k => can(DM_LOAI[k][1])).map(k => `<option value="${k}" ${k === l ? 'selected' : ''}>${DM_LOAI[k][0]}</option>`).join('')}</select></div>
  ${!DMN ? `<label class="drop" style="cursor:pointer">${ic('upload', 34)}<b>Chọn tệp Excel (.xlsx) hoặc CSV</b><span class="muted">Cột: ${esc(d[2].map(x => x[1]).join(', '))}</span><input type="file" accept=".xlsx,.xls,.csv" hidden onchange="docTepDM(this.files[0])"></label>
    <h2>Các lô đã nhập</h2>${DMLO ? (DMLO.length ? `<div class="list">${DMLO.map(x => `<div class="item"><span class="t"><b>${esc(x.lo)} · ${esc((DM_LOAI[x.loai] || [x.loai])[0])}</b><small>${esc(x.luc)} · ${x.so} bản ghi · ${esc(x.nguoi)}</small></span><button class="btn ghost sm" onclick="htDM(${A(x.lo)},${x.so})">Hoàn tác</button></div>`).join('')}</div>` : '<p class="muted">Chưa có lô nào.</p>') : skel(1)}`
  : `<div class="card"><h3>${esc(DMN.ten)} · ${DMN.rows.length} dòng</h3><p class="muted">Ghép cột (tự nhận theo tiêu đề, chỉnh lại nếu cần):</p>
    ${d[2].map(([k, lab]) => `<div class="row"><span style="flex:0 0 40%">${esc(lab)}</span><select onchange="DMN.map['${k}']=this.value===''?null:+this.value"><option value="">— bỏ qua —</option>${DMN.head.map((h, i) => `<option value="${i}" ${DMN.map[k] === i ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></div>`).join('')}
    <div class="sec">Xem trước 5 dòng</div><div class="dtable"><table><tr>${d[2].map(x => `<th>${esc(x[1])}</th>`).join('')}</tr>${DMN.rows.slice(0, 5).map(r => `<tr>${d[2].map(([k]) => `<td>${esc(DMN.map[k] != null ? r[DMN.map[k]] : '')}</td>`).join('')}</tr>`).join('')}</table></div>
    ${DMN.kq ? `<div class="reply"><b>Kết quả:</b> ${DMN.kq.them != null ? 'thêm ' + DMN.kq.them : 'cập nhật ' + DMN.kq.capNhat} · bỏ qua ${DMN.kq.boQua.length}</div>${DMN.kq.boQua.length ? `<button class="btn ghost sm" onclick="taiCSV('loi-nhap-${l}.csv',['Dòng','Lý do'],DMN.kq.boQua.map(x=>[x.dong,x.loi]))">${ic('download')} Tải báo cáo lỗi</button>` : ''}` : ''}
    <div class="btns"><button class="btn ghost" onclick="DMN=null;render()">Hủy</button>${!DMN.kq ? `<button class="btn" onclick="guiDM()">${ic('upload')} Nhập</button>` : `<button class="btn" onclick="DMN=null;DMLO=null;render()">Xong</button>`}</div></div>`}`;
}
async function docTepDM(f, si) {
  if (!f) return; window._fDM = f;
  try {
    let sheets;
    if (/\.xlsx?$/i.test(f.name)) { await napSheetJS(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      if (wb.SheetNames.length > 1 && si == null) return openSheet('Chọn sheet', `<div class="list">${wb.SheetNames.map((n, i) => `<button class="item" onclick="closeSheet();docTepDM(window._fDM,${i})"><span class="t"><b>${esc(n)}</b></span>${ic('chev')}</button>`).join('')}</div>`);
      sheets = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[si || 0]], { header: 1, raw: false, defval: '' }); }
    else sheets = parseCSV(await f.text());
    const rows = sheets.filter(r => r.some(x => String(x).trim())); if (rows.length < 2) return toast('Tệp không có dữ liệu.');
    const head = rows[0].map(x => String(x).trim()), map = {};
    // Ghép cột: ưu tiên tiêu đề trùng khớp hoàn toàn, sau đó mới tới tiêu đề có chứa từ khóa; mỗi cột chỉ dùng một lần
    const used = new Set(), defs = DM_LOAI[S.dmLoai || 'tc'][2];
    [true, false].forEach(exact => defs.forEach(([k, lab, syn]) => { if (map[k] != null) return; const ss = syn.split('|').concat(lab);
      const i = head.findIndex((h, j) => !used.has(j) && ss.some(s => exact ? fold(h) === fold(s) : fold(h).includes(fold(s)))); if (i >= 0) { map[k] = i; used.add(i); } }));
    DMN = { ten: f.name, head, rows: rows.slice(1), map }; render();
  } catch (e) { toast('Không đọc được tệp: ' + e.message); }
}
async function guiDM() {
  const l = S.dmLoai || 'tc', ds = DMN.rows.map((r, i) => { const o = { _dong: i + 2 }; Object.keys(DMN.map).forEach(k => { if (DMN.map[k] != null) o[k] = r[DMN.map[k]]; }); return o; });
  let loId = '', tong = { them: 0, capNhat: 0, boQua: [] };
  try { for (let k = 0; k < ds.length; k += 300) { const r = await api('nhapDanhMuc', { loai: l, rows: ds.slice(k, k + 300), loId, dau: k === 0 }); loId = r.loId; tong.them += r.them || 0; tong.capNhat += r.capNhat || 0; tong.boQua = tong.boQua.concat(r.boQua || []); }
    if (l === 'gps') delete tong.them; DMN.kq = tong; DMLO = null; render(); } catch (e) { }
}
async function htDM(lo, n) { if (!ask(`Hoàn tác lô ${lo}: xóa ${n} bản ghi đã nhập (kể cả nếu đã sửa sau đó). Tiếp tục?`)) return; try { await api('hoanTacDanhMuc', { loId: lo }); DMLO = null; toast('Đã hoàn tác.'); render(); } catch (e) { } }

/* Báo cáo công việc */
function vBaoCaoCV() {
  const ky = S.bcKy || 'Tháng';
  if (!BCCV || BCCV.ky !== ky) { api('baoCaoCongViec', { ky }, true).then(d => { BCCV = d; render(); }).catch(e => { BCCV = { ky, loi: e.message }; render(); }); return skel(3); }
  if (BCCV.loi) return `<div class="empty">${ic('alert', 40)}<b>${esc(BCCV.loi)}</b></div>`;
  const b = BCCV;
  return `<div class="hero"><small>Điều hành số</small><b>Báo cáo công việc</b><span>Tính từ bảng Giao việc. Kỳ: ${esc(ky)}.</span></div>
  <div class="chips">${['Tuần', 'Tháng', 'Quý', 'Năm'].map(x => `<button class="chip ${ky === x ? 'on' : ''}" onclick="S.bcKy='${x}';render()">${x}</button>`).join('')}</div>
  ${b.tong ? `<div class="stats">${stat(b.tong, 'Nhiệm vụ')}${stat(b.xong, 'Hoàn thành')}${stat(b.quaHan, 'Quá hạn', b.quaHan ? 'r' : '')}</div>
  <div class="dtable"><table><tr><th>Người nhận</th><th>Tổng</th><th>Xong</th><th>Quá hạn</th></tr>${Object.entries(b.theoNguoi).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.tong}</td><td>${v.xong}</td><td>${v.quaHan}</td></tr>`).join('')}</table></div>
  ${b.dsQuaHan.length ? `<h2>Quá hạn</h2><div class="list">${b.dsQuaHan.map(x => `<div class="item"><span class="t"><b>${esc(x.tieuDe)}</b><small>${esc(x.nguoiNhan || '')} · hạn ${esc(x.hanChot)}</small></span></div>`).join('')}</div>` : ''}
  <div class="btns"><button class="btn ghost" onclick="window.print()">${ic('print')} In báo cáo</button></div>` : emptyArt('Chưa có nhiệm vụ trong kỳ này.')}`;
}

/* Thiết kế: banner, poster, giấy mời, thiệp, thông báo, ưu đãi – mẫu chỉnh sửa trực tiếp */
const MAU_TK = { banner: ['Banner trang chủ', 1600, 600], poster: ['Poster', 1080, 1350], giaymoi: ['Giấy mời', 1240, 1754], thiep: ['Thiệp', 1080, 1350], thongbao: ['Thông báo', 1080, 1080], uudai: ['Chương trình ưu đãi', 1080, 1080] };
let TK_ANH = null;
function vStudio() {
  const m = S.tkMau || 'poster';
  setTimeout(veTK, 30);
  return `<div class="hero"><small>Thượng Hòa Copilot</small><b>Thiết kế</b><span>Mẫu chỉnh trực tiếp, xuất ảnh PNG. Lưu thành ảnh công khai để dùng làm banner, ảnh chương trình, ảnh chủ đề.</span></div>
  <div class="split"><div><div class="chips">${Object.keys(MAU_TK).map(k => `<button class="chip ${m === k ? 'on' : ''}" onclick="S.tkMau='${k}';render()">${MAU_TK[k][0]}</button>`).join('')}</div>
    ${[['tkTieu', 'Tiêu đề', 'THÔN THƯỢNG HÒA'], ['tkPhu', 'Dòng phụ', ''], ['tkNoi', 'Nội dung', ''], ['tkTG', 'Thời gian, địa điểm', '']].map(([id, l, d]) => `<div class="f"><label for="${id}">${l}</label>${id === 'tkNoi' ? `<textarea id="${id}" rows="4" oninput="veTK()">${esc(S[id] != null ? S[id] : d)}</textarea>` : `<input id="${id}" value="${esc(S[id] != null ? S[id] : d)}" oninput="veTK()">`}</div>`).join('')}
    <div class="row"><label>Màu <input type="color" id="tkMau" value="${esc(S.tkMauSac || '#b91c1c')}" oninput="S.tkMauSac=this.value;veTK()"></label><label class="btn ghost sm" style="cursor:pointer">${ic('image')} Ảnh nền<input type="file" accept="image/*" hidden onchange="nenAnh(this.files[0]).then(u=>{const i=new Image();i.onload=()=>{TK_ANH=i;veTK()};i.src=u})"></label></div>
    <div class="btns"><button class="btn" onclick="luuCanvas('tkCv','thiet-ke-${m}.png')">${ic('download')} Tải PNG</button><button class="btn ghost" onclick="luuTKCK()">${ic('upload')} Lưu thành ảnh công khai</button></div><div id="tkCK" class="muted"></div></div>
    <div><canvas id="tkCv" width="${MAU_TK[m][1]}" height="${MAU_TK[m][2]}" style="width:100%;border-radius:12px;background:#eee"></canvas></div></div>`;
}
function veTK() {
  const cv = $('#tkCv'); if (!cv) return; const c = cv.getContext('2d'), W = cv.width, H = cv.height, col = ($('#tkMau') || {}).value || '#b91c1c', m = S.tkMau || 'poster';
  ['tkTieu', 'tkPhu', 'tkNoi', 'tkTG'].forEach(id => { if ($('#' + id)) S[id] = $('#' + id).value; });
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, col); g.addColorStop(1, '#071A3D'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (TK_ANH) { const k = Math.max(W / TK_ANH.width, H / TK_ANH.height); c.globalAlpha = .45; c.drawImage(TK_ANH, (W - TK_ANH.width * k) / 2, (H - TK_ANH.height * k) / 2, TK_ANH.width * k, TK_ANH.height * k); c.globalAlpha = 1; }
  const u = Math.min(W, H) / 1080, wide = W / H > 2;
  c.fillStyle = '#fcd34d'; c.textAlign = wide ? 'left' : 'center'; const x = wide ? 90 * u : W / 2;
  c.font = `bold ${30 * u}px "Be Vietnam Pro", sans-serif`; c.fillText(m === 'giaymoi' ? 'GIẤY MỜI' : m === 'uudai' ? 'ƯU ĐÃI' : 'THƯỢNG HÒA NEWS+', x, (wide ? 120 : 140) * u);
  c.fillStyle = '#fff'; c.font = `bold ${(wide ? 110 : 84) * u}px "Be Vietnam Pro", sans-serif`; let y = wrapText(c, S.tkTieu, x, (wide ? 260 : 300) * u, W - 180 * u, 96 * u, 3);
  c.font = `${44 * u}px "Be Vietnam Pro", sans-serif`; c.fillStyle = '#fde68a'; if (S.tkPhu) y = wrapText(c, S.tkPhu, x, y + 80 * u, W - 180 * u, 56 * u, 2);
  c.fillStyle = '#fff'; c.font = `${38 * u}px "Be Vietnam Pro", sans-serif`; if (S.tkNoi && !wide) y = wrapText(c, S.tkNoi, x, y + 90 * u, W - 200 * u, 54 * u, m === 'giaymoi' ? 18 : 8);
  c.font = `bold ${36 * u}px "Be Vietnam Pro", sans-serif`; c.fillStyle = '#fcd34d'; if (S.tkTG) c.fillText(S.tkTG, x, H - (wide ? 90 : 170) * u);
  c.font = `${26 * u}px "Be Vietnam Pro", sans-serif`; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('Thôn Thượng Hòa – Xã Vạn Tường · Kết nối thông tin – Nâng tầm tiện ích', wide ? x : W / 2, H - 50 * u);
}
async function luuTKCK() { const cv = $('#tkCv'); const k = Math.min(1, 1600 / Math.max(cv.width, cv.height)); const t = document.createElement('canvas'); t.width = cv.width * k; t.height = cv.height * k; t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height);
  try { const r = await api('mdTaiAnh', { anh: t.toDataURL('image/jpeg', 0.85), ten: 'thiet-ke-' + (S.tkMau || '') }); $('#tkCK').innerHTML = `Mã ảnh: <b>${esc(r.ma)}</b> – dán mã này vào ô Ảnh của chương trình, chủ đề, banner. <button class="chip" onclick="navigator.clipboard&&navigator.clipboard.writeText('${r.ma}');toast('Đã chép')">Chép</button>`; } catch (e) { } }

/* Trung tâm quản trị: chức năng (bật/tắt/ẩn/thứ tự/tên/thời gian/đăng nhập) – lưu ở máy chủ, đồng bộ mọi thiết bị */
function vChucNang() {
  let c = {}; try { c = JSON.parse((D.cfg && D.cfg.TienIchCauHinh) || '{}'); } catch (e) { }
  const noiBat = String((D.cfg && D.cfg.TienIchNoiBat) || '').split(',').map(x => x.trim());
  return `<div class="hero"><small>Trung tâm quản trị ứng dụng</small><b>Chức năng, tiện ích</b><span>Bật, tắt, tạm ẩn, đổi tên hiển thị, sắp xếp, chọn nổi bật trên trang chủ, giới hạn thời gian và yêu cầu đăng nhập. Lưu ở máy chủ, mọi thiết bị cập nhật khi mở lại app.</span></div>
  <div class="dtable"><table><tr><th>Tiện ích</th><th>Tên hiển thị</th><th>Trạng thái</th><th>Thứ tự</th><th>Nổi bật</th><th>Cần đăng nhập</th><th>Từ ngày</th><th>Đến ngày</th></tr>
  ${TI.map(t => { const x = c[t[0]] || {}; return `<tr data-k="${t[0]}"><td>${esc(t[1])}</td><td><input class="cnTen" value="${esc(x.ten || '')}" placeholder="${esc(t[1])}"></td><td><select class="cnTT">${['Bật', 'Tạm ẩn', 'Tắt'].map(o => `<option ${(x.tt || 'Bật') === o ? 'selected' : ''}>${o}</option>`).join('')}</select></td>
    <td><input class="cnTu2" inputmode="numeric" style="width:60px" value="${esc(x.thuTu || '')}"></td><td><input type="checkbox" class="cnNB" ${noiBat.includes(t[0]) ? 'checked' : ''}></td><td><input type="checkbox" class="cnDN" ${x.dangNhap ? 'checked' : ''}></td>
    <td><input class="cnTu" placeholder="dd/mm/yyyy" style="width:110px" value="${esc(x.tu || '')}"></td><td><input class="cnDen" placeholder="dd/mm/yyyy" style="width:110px" value="${esc(x.den || '')}"></td></tr>`; }).join('')}</table></div>
  <div class="btns"><button class="btn" onclick="luuChucNang()">${ic('check')} Lưu cấu hình</button></div><p class="muted">Tối đa 7 tiện ích nổi bật. "Tạm ẩn" giữ dữ liệu, chỉ ẩn khỏi app; "Tắt" hiển thị "Chức năng tạm ngừng" khi có người mở từ liên kết cũ.</p>`;
}
async function luuChucNang() {
  const c = {}, nb = []; document.querySelectorAll('tr[data-k]').forEach(tr => { const k = tr.dataset.k, g = s => tr.querySelector(s); const o = {};
    if (g('.cnTen').value.trim()) o.ten = g('.cnTen').value.trim().slice(0, 40); if (g('.cnTT').value !== 'Bật') o.tt = g('.cnTT').value; if (+g('.cnTu2').value) o.thuTu = +g('.cnTu2').value;
    if (g('.cnDN').checked) o.dangNhap = 1; if (g('.cnTu').value.trim()) o.tu = g('.cnTu').value.trim(); if (g('.cnDen').value.trim()) o.den = g('.cnDen').value.trim(); if (g('.cnNB').checked) nb.push(k); if (Object.keys(o).length) c[k] = o; });
  if (nb.length > 7) return toast('Chọn tối đa 7 tiện ích nổi bật.');
  try { setD(await api('saveCfg', { TienIchCauHinh: JSON.stringify(c), TienIchNoiBat: nb.join(','), TienIchTat: Object.keys(c).filter(k => c[k].tt === 'Tắt').join(',') })); CH4 = null; loadCH4.p = 0; toast('Đã lưu. Áp dụng trên mọi thiết bị.'); render(); } catch (e) { }
}
/* Thông tin địa phương: logo, banner, giới thiệu (tên thôn, xã, xóm, liên hệ ở Cấu hình) */
function vDiaPhuong() {
  const c = D.cfg || {};
  return `<div class="hero"><small>Trung tâm quản trị ứng dụng</small><b>Thông tin địa phương</b><span>Thay ảnh banner, logo, giới thiệu thôn ngay trên app. Tên thôn, xã, xóm, liên hệ, liên kết chính thức: mục Cấu hình.</span></div>
  <div class="card"><h3>${ic('image')} Ảnh banner trang chủ</h3>${c.BannerAnh ? `<div class="banner4" style="${bg(c.BannerAnh)}"></div>` : '<p class="muted">Đang dùng banner mặc định.</p>'}<div class="btns"><label class="btn ghost" style="cursor:pointer">${ic('upload')} Tải ảnh banner<input type="file" accept="image/*" hidden onchange="luuAnhDP(this.files[0],'BannerAnh')"></label>${c.BannerAnh ? `<button class="btn ghost" onclick="luuCfgDP({BannerAnh:''})">Về mặc định</button>` : ''}</div></div>
  <div class="card"><h3>${ic('star')} Logo</h3>${c.LogoAnh ? `<div class="banner4" style="${bg(c.LogoAnh)};height:90px;background-size:contain;background-repeat:no-repeat"></div>` : '<p class="muted">Đang dùng logo chính thức mặc định.</p>'}<div class="btns"><label class="btn ghost" style="cursor:pointer">${ic('upload')} Tải logo<input type="file" accept="image/*" hidden onchange="luuAnhDP(this.files[0],'LogoAnh')"></label>${c.LogoAnh ? `<button class="btn ghost" onclick="luuCfgDP({LogoAnh:''})">Về mặc định</button>` : ''}</div><p class="muted">Logo, slogan chính thức chỉ thay khi có quyết định của Ban thôn.</p></div>
  <div class="card"><h3>${ic('book')} Giới thiệu thôn</h3><textarea id="dpGT" rows="5">${esc(c.GioiThieuThon || '')}</textarea><div class="btns"><button class="btn" onclick="luuCfgDP({GioiThieuThon:$('#dpGT').value})">Lưu</button><button class="btn ghost" onclick="formCfg()">${ic('cog')} Mở Cấu hình (tên, xóm, liên hệ)</button></div></div>`;
}
async function luuAnhDP(f, k) { if (!f) return; try { const anh = await nenAnh(f); const r = await api('mdTaiAnh', { anh, ten: k }); ANHC[r.ma.replace('ck:', '')] = anh; luuCfgDP({ [k]: r.ma }); } catch (e) { toast(e.message); } }
async function luuCfgDP(o) { try { setD(await api('saveCfg', o)); CH4 = null; loadCH4.p = 0; toast('Đã lưu.'); render(); } catch (e) { } }

/* Bổ sung vào Trung tâm dữ liệu sống: GPS theo nguồn, khai báo, nhóm tuổi (chỉ số có dữ liệu thật) */
(function () {
  if (typeof vDuLieuSong !== 'function') return; const old = vDuLieuSong;
  vDuLieuSong = function () {
    const h = old(); if (!LD || !LD.gps4) return h; const g = LD.gps4, nt = LD.nhomTuoi;
    const card = `<div class="card"><h3>${ic('locate')} Vị trí nhà theo nguồn</h3><div class="stats">${stat(g.canBo, 'Cán bộ khảo sát')}${stat(g.congDan, 'Công dân tự định vị (đã xác minh)')}${stat(g.tuTep, 'Nhập từ tệp')}</div><div class="stats">${stat(g.daXacMinh, 'Đã xác minh')}${stat(g.choXacMinh, 'Chờ xác minh', g.choXacMinh ? 'r' : '')}${stat(LD.tongNha - LD.nhaGPS, 'Nhà chưa có GPS')}</div>${g.choXacMinh ? `<div class="btns"><button class="btn sm" onclick="S.sub='vtxm';render()">Xác minh vị trí</button></div>` : ''}</div>
      <div class="card"><h3>${ic('idcard')} Công dân khai báo</h3><div class="stats">${stat(LD.daKhaiBao, 'Đã khai báo')}${stat(LD.khaiBaoMoi, 'Mới, chờ tiếp nhận', LD.khaiBaoMoi ? 'r' : '')}${stat(LD.soTV, 'Tài khoản công dân')}</div>${LD.khaiBaoMoi ? `<div class="btns"><button class="btn sm" onclick="S.sub='kbcd';render()">Tiếp nhận khai báo</button></div>` : ''}</div>
      ${nt && LD.tongNK ? `<div class="card"><h3>${ic('users')} Nhóm tuổi</h3>${Object.entries(nt).filter(x => x[1]).map(([k, v]) => `<div class="bar4"><span>${esc(k)}</span><i style="width:${Math.round(v / LD.tongNK * 100)}%"></i><b>${v}</b></div>`).join('')}</div>` : ''}`;
    const xom = (g.theoXom || []).length ? `<div class="card"><h3>${ic('map')} Định vị nhà theo xóm: ${g.daDinhVi}/${g.nha} nhà (${g.nha ? Math.round(g.daDinhVi * 100 / g.nha) : 0}%)</h3>${g.theoXom.map(x => `<div class="bar4"><span>${esc(x.xom)}</span><i style="width:${x.nha ? Math.round(x.daDinhVi * 100 / x.nha) : 0}%"></i><b>${x.daDinhVi}/${x.nha}</b></div>`).join('')}<p class="muted">Chưa định vị: ${g.nha - g.daDinhVi} nhà. Tọa độ nhà dân không công khai.</p></div>` : '';
    return h + xom + card;
  };
})();

/* Trang con 4.0 trong "Thêm" (Trung tâm quản trị) */
function v4Sub(k) {
  if (!k) return null;
  if (k.indexOf('mdql:') === 0) return () => vMdQL(k.slice(5));
  return { hopthu: vHopThuCD, vcxn: vVoucherXN, vtxm: vViTriXM, kbcd: vKhaiBaoCD, nhapdm: vNhapDM, studio: vStudio, chucnang: vChucNang, dpg: vDiaPhuong, bccv: vBaoCaoCV }[k] || null;
}
const NHOM4 = [
  ['Chương trình, cộng đồng', [['mdql:ud', 'Ưu đãi, quà tặng', 'Chương trình, voucher, số lượng', 'gift', 'ct.quanly'], ['mdql:cd', 'Chúc mừng, lễ hội, chủ đề', 'Smart Greeting, Smart Festival, Tết', 'star', 'ct.quanly'],
    ['mdql:lc', 'Lời chúc, thiệp', 'Lì xì lời chúc', 'heart', 'ct.quanly'], ['mdql:tr', 'Tài trợ', 'Nhà tài trợ, chương trình', 'heart', 'ct.quanly'], ['mdql:qb', 'Quảng bá, banner', 'Gắn nhãn, kiểm duyệt', 'megaphone', 'ct.quanly'],
    ['mdql:ks', 'Khảo sát', 'Câu hỏi, kết quả', 'vote', 'ks.quanly'], ['mdql:gh', 'Chợ quê, gian hàng', 'Duyệt, tạm ngừng, ẩn', 'store', 'kt.quanly'], ['mdql:vl', 'Việc làm', 'Tin tuyển dụng', 'job', 'kt.quanly'],
    ['mdql:qh', 'Quê hương, văn hóa', 'Lịch sử, album, video', 'album', 'vh.quanly'], ['mdql:pt', 'Phát thanh số', 'Bản tin, lịch phát', 'radio', 'vh.quanly'], ['vcxn', 'Xác nhận voucher', 'Quét QR tại điểm sử dụng', 'qr', 'uu.xacnhan'],
    ['studio', 'Thiết kế', 'Banner, poster, giấy mời, thiệp', 'palette', 'nd.dang']]],
  ['Công dân số', [['hopthu', 'Tin nhắn công dân', 'Trả lời câu hỏi của công dân', 'chat', 'pa.xem'], ['kbcd', 'Khai báo của công dân', 'Tiếp nhận, đối chiếu', 'idcard', 'cd.xacminh'], ['vtxm', 'Vị trí nhà chờ xác minh', 'Công dân tự định vị', 'locate', 'cd.xacminh'],
    ['nhapdm', 'Nhập danh mục', 'Tổ chức, cán bộ, hội viên, địa điểm, GPS', 'upload', null]]],
  ['Điều hành', [['mdql:kpi', 'KPI, chỉ tiêu', 'Nhóm, trọng số, kỳ', 'chart', 'bc.xem'], ['bccv', 'Báo cáo công việc', 'Tuần, tháng, quý, năm', 'print', 'bc.xem'], ['mdql:hv', 'Hội viên tổ chức', 'Thành viên, chức vụ', 'users', 'tc.sua']]],
  ['Trung tâm quản trị ứng dụng', [['chucnang', 'Chức năng, tiện ích', 'Bật, tắt, thứ tự, tên', 'grid', 'cfg.sua'], ['dpg', 'Thông tin địa phương', 'Logo, banner, giới thiệu', 'flag', 'cfg.sua']]]
];
/* ================= NHẮN TIN BAN THÔN (4.0.1) ================= */
let CHL = null, CHV = null, HTL = null, HTV = null;
const bubbles = (tin, ben) => `<div class="chatw">${tin.map(m => `<div class="bub ${m.ben === ben ? 'me' : ''}"><small>${esc(m.ben === 'Ban thôn' ? 'Ban thôn' + (m.nguoi ? ' · ' + m.nguoi : '') : m.nguoi)} · ${esc(m.thoiGian)}</small><div>${esc(m.noiDung).replace(/\n/g, '<br>')}</div></div>`).join('')}</div>`;
function vChat() {
  const hero = `<div class="hero"><small>Công dân số</small><b>Nhắn tin Ban thôn</b><span>Hỏi đáp trực tiếp với Ban thôn. Ban thôn trả lời trong giờ làm việc. Việc khẩn cấp: gọi điện trong Danh bạ.</span></div>`;
  if (!tvOn()) return hero + `<div class="empty">${ic('lock', 40)}<b>Cần tài khoản thành viên</b><p class="muted">Đăng ký miễn phí bằng số điện thoại và mã PIN để nhắn tin với Ban thôn.</p><button class="btn" onclick="go('cn')">Đăng nhập, đăng ký</button></div>`;
  if (S.chatMa) {
    if (!CHV || CHV.ma !== S.chatMa) { api('chatXem', { ma: S.chatMa }, true).then(d => { CHV = d; render(); setTimeout(() => { const w = $('.chatw'); if (w) w.scrollTop = 1e6; }, 30); }).catch(e => { S.chatMa = null; toast(e.message); render(); }); return skel(3); }
    return `<button class="chip" onclick="S.chatMa=null;CHL=null;render()">${ic('back', 16)} Các cuộc trò chuyện</button><h2>${esc(CHV.tieuDe)}</h2>${bubbles(CHV.tin, 'Công dân')}
      ${CHV.trangThai === 'Đã đóng' ? '<p class="muted">Cuộc trò chuyện đã đóng. Mở cuộc mới nếu cần hỏi thêm.</p>' : `<div class="chatin"><textarea id="chIn" rows="2" maxlength="1000" placeholder="Nhập tin nhắn…"></textarea><button class="btn" onclick="guiChat()">${ic('send')}</button></div>`}`;
  }
  if (!CHL) { api('chatCuaToi', {}, true).then(d => { CHL = d; render(); }).catch(e => { CHL = { loi: e.message }; render(); }); return hero + skel(2); }
  if (CHL.loi) return hero + `<div class="empty">${ic('alert', 40)}<b>Không tải được</b><p class="muted">${esc(CHL.loi)}</p><button class="btn ghost" onclick="CHL=null;render()">Thử lại</button></div>`;
  return hero + `<div class="btns"><button class="btn" onclick="formChatMoi()">${ic('plus')} Nhắn Ban thôn</button></div>` + (CHL.length ? `<div class="list">${CHL.map(h => `<button class="item" onclick="S.chatMa=${A(h.ma)};CHV=null;render()"><span class="t"><b>${esc(h.tieuDe)}</b><small>${esc(h.trangThai)} · ${esc(h.capNhat)}</small></span>${h.moi ? `<span class="tag g">${h.moi} mới</span>` : ic('chev')}</button>`).join('')}</div>` : emptyArt('Bạn chưa nhắn tin với Ban thôn.'));
}
function formChatMoi() { openForm('Nhắn Ban thôn', [{ k: 'tieuDe', label: 'Chủ đề (VD: Hỏi lịch họp, thủ tục giấy tờ…)' }, { k: 'noiDung', label: 'Nội dung', type: 'textarea', rows: 4, req: 1 }], {},
  async o => { try { CHV = await api('chatMoi', o); S.chatMa = CHV.ma; CHL = null; closeSheet(); render(); } catch (e) { } }, null, 'Gửi'); }
async function guiChat() { const v = $('#chIn').value.trim(); if (!v) return; try { CHV = await api('chatGui', { ma: S.chatMa, noiDung: v }); render(); setTimeout(() => { const w = $('.chatw'); if (w) w.scrollTop = 1e6; }, 30); } catch (e) { } }
function vHopThuCD() {
  if (S.htMa) {
    if (!HTV || HTV.ma !== S.htMa) { api('chatXemCB', { ma: S.htMa }, true).then(d => { HTV = d; render(); setTimeout(() => { const w = $('.chatw'); if (w) w.scrollTop = 1e6; }, 30); }).catch(e => { S.htMa = null; toast(e.message); render(); }); return skel(3); }
    return `<button class="chip" onclick="S.htMa=null;HTL=null;render()">${ic('back', 16)} Hộp thư</button><h2>${esc(HTV.tieuDe)}</h2><p class="muted">${esc(HTV.ten)} · ${esc(HTV.trangThai)}</p>${bubbles(HTV.tin, 'Ban thôn')}
      ${HTV.trangThai === 'Đã đóng' ? `<div class="btns"><button class="btn ghost" onclick="dongHT(1)">Mở lại</button></div>` : `<div class="chatin"><textarea id="htIn" rows="2" maxlength="1000" placeholder="Trả lời công dân…"></textarea><button class="btn" onclick="traLoiHT()">${ic('send')}</button></div><div class="btns"><button class="btn ghost sm" onclick="dongHT(0)">${ic('check')} Đóng cuộc trò chuyện</button></div>`}
      <p class="muted">Không gửi CCCD, số điện thoại, thông tin của người khác qua tin nhắn. Việc thuộc thẩm quyền cơ quan khác: hướng dẫn công dân liên hệ đúng nơi.</p>`;
  }
  if (!HTL) { api('chatHopThu', {}, true).then(d => { HTL = d; render(); }).catch(e => { HTL = { loi: e.message }; render(); }); return skel(3); }
  if (HTL.loi) return `<div class="empty">${ic('alert', 40)}<b>${esc(HTL.loi)}</b></div>`;
  const loc = S.htLoc || 'Đang mở', rows = HTL.filter(h => !loc || h.trangThai === loc);
  return `<div class="hero"><small>Công dân số</small><b>Tin nhắn công dân</b><span>Công dân đã đăng ký tài khoản nhắn hỏi Ban thôn. Tự cập nhật mỗi 20 giây khi đang mở.</span></div>
  <div class="chips">${['Đang mở', 'Đã đóng', ''].map(x => `<button class="chip ${loc === x ? 'on' : ''}" onclick="S.htLoc=${A(x)};render()">${x || 'Tất cả'} (${HTL.filter(h => !x || h.trangThai === x).length})</button>`).join('')}<button class="chip" onclick="HTL=null;render()">${ic('refresh', 14)} Tải lại</button></div>
  ${rows.length ? `<div class="list">${rows.map(h => `<button class="item" onclick="S.htMa=${A(h.ma)};HTV=null;render()"><span class="t"><b>${esc(h.ten)} – ${esc(h.tieuDe)}</b><small>${esc(h.capNhat)}${h.nguoiPhuTrach ? ' · ' + esc(h.nguoiPhuTrach) : ''}</small></span>${h.moi ? `<span class="tag r">${h.moi} mới</span>` : ic('chev')}</button>`).join('')}</div>` : emptyArt('Không có tin nhắn.')}`;
}
async function traLoiHT() { const v = $('#htIn').value.trim(); if (!v) return; try { HTV = await api('chatTraLoi', { ma: S.htMa, noiDung: v }); render(); setTimeout(() => { const w = $('.chatw'); if (w) w.scrollTop = 1e6; }, 30); } catch (e) { } }
async function dongHT(mo) { try { HTL = await api('chatDong', { ma: S.htMa, moLai: !!mo }); S.htMa = null; HTV = null; render(); } catch (e) { } }
/* Tự tải tin mới khi đang mở cuộc trò chuyện (không gõ dở) */
setInterval(() => {
  if (document.hidden || ($('#chIn') && $('#chIn').value) || ($('#htIn') && $('#htIn').value)) return;
  if (S.tab === 'chat' && S.chatMa && CHV) api('chatXem', { ma: S.chatMa }, true).then(d => { if (d.tin.length !== CHV.tin.length) { CHV = d; render(); } }).catch(() => { });
  if (S.sub === 'hopthu') { if (S.htMa && HTV) api('chatXemCB', { ma: S.htMa }, true).then(d => { if (d.tin.length !== HTV.tin.length) { HTV = d; render(); } }).catch(() => { }); else if (!S.htMa) api('chatHopThu', {}, true).then(d => { HTL = d; render(); }).catch(() => { }); }
}, 20000);
Object.assign(EXTRA, { md: vMd, vi: vVi, hs: vHoSo, thiep: vThiep, trl: vTroLy, chat: vChat });
NHOM4.unshift(['Ứng dụng công dân', [['_xemcd', 'Xem app như người dân', 'Trang chủ, Tiện ích, Bản đồ – không cần đăng xuất', 'eye', null]]]);
/* Nút Quay lại của điện thoại, trình duyệt: lùi về màn trước trong app thay vì thoát app; đang mở bảng thì đóng bảng trước */
(function () {
  let last = '', tuPop = false;
  // 4.1.5: ghi thêm mục con (chuyên mục, nhóm, tổ chức…) và đổi đường dẫn (#/trang) để nút Quay lại đi lùi đúng từng bước
  const key = () => JSON.stringify({ t: S.tab, s: S.sub || null, b: S.mdB || null, l: S.mdLoai || null, x: !!S.xemCD, g: S.tbSeg || null, c: S.gocCm || null, h: S.hnNhom || null, o: S.tcSel || null, m: S.xmTab || null });
  const url = () => location.pathname + location.search + '#/' + encodeURIComponent(S.tab || 'home') + (S.sub ? '/' + encodeURIComponent(S.sub) : '');
  const old = render;
  render = function () {
    if (S.sub === '_xemcd') { S.sub = null; S.xemCD = true; S.tab = 'home'; }
    old(); const k = key();
    if (k !== last) { try { if (last && !tuPop) history.pushState({ k }, '', url()); else history.replaceState({ k }, '', /^#tb-/.test(location.hash) ? undefined : url()); } catch (e) { } last = k; }
    tuPop = false;
  };
  try { const h = decodeURIComponent((location.hash.match(/^#\/([\w-]+)/) || [])[1] || ''); if (h && ['home', 'ti', 'map', 'tb', 'cn', 'goc', 'tc', 'gm', 'hn', 'pa'].indexOf(h) >= 0) S.tab = h; } catch (e) { }
  addEventListener('popstate', e => {
    const sh = $('#sheet');
    if (sh && !sh.classList.contains('hidden')) { closeSheet(); try { history.pushState({ k: last }, ''); } catch (x) { } return; }
    const k = e.state && e.state.k; if (!k) return;
    const o = JSON.parse(k); S.tab = o.t; S.sub = o.s; S.mdB = o.b; S.mdLoai = o.l; S.xemCD = o.x; S.tbSeg = o.g || S.tbSeg; S.gocCm = o.c; S.hnNhom = o.h; S.tcSel = o.o; S.xmTab = o.m || S.xmTab; tuPop = true; render(); scrollTo(0, 0);
  });
})();
render();
