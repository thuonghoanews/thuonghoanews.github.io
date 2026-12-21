var TBR = [];
/* ====================================================================
   THƯỢNG HÒA NEWS+ · CỘNG ĐỒNG (3.0): Hôm nay cần biết · Lãnh đạo, tổ chức, đoàn thể · Giấy mời · Sự kiện
   Phía người dân và phía cán bộ. Dùng nguyên design system 2.0.
   ==================================================================== */
let HN = null, TCD = null, SKL = null, GMS = null, CD = null;
const fmtT = s => esc(s || '');
const MUC_TAG = m => m === 'Khẩn' ? 'r' : m === 'Quan trọng' ? 'w' : '';

/* ---------------- Người dân: Hôm nay cần biết ---------------- */
function vHomNay() {
  if (!HN) { apiPublic('homNayCanBiet').then(d => { HN = d || []; render(); }).catch(() => { HN = []; render(); }); return skel(3); }
  const nhoms = [...new Set(HN.map(x => x.nhom))], sel = S.hnNhom || '';
  const list = HN.filter(x => !sel || x.nhom === sel);
  return `<div class="hero"><small>Thượng Hòa News+</small><b>Hôm nay cần biết</b><span>Thông tin thiết thực có nguồn, thời gian hiệu lực. Hết hiệu lực tự ẩn.</span></div>
  <div class="chips"><button class="chip ${sel ? '' : 'on'}" onclick="S.hnNhom='';render()">Tất cả</button>${[...new Set(nhoms.concat(sel ? [sel] : []))].map(n => `<button class="chip ${sel === n ? 'on' : ''}" onclick="S.hnNhom=${A(n)};render()">${esc(n)}</button>`).join('')}</div>
  <div class="list">${list.length ? list.map(x => `<div class="tb"><div class="h"><span class="tag ${MUC_TAG(x.mucDo)}">${esc(x.nhom)}</span>${x.mucDo !== 'Thông thường' ? `<span class="tag ${MUC_TAG(x.mucDo)}">${esc(x.mucDo)}</span>` : ''}<span class="tag ${x.xacMinh === 'Đã xác minh' ? 'g' : ''}">${esc(x.xacMinh)}</span></div>
      <b>${esc(x.tieuDe)}</b>${x.noiDung ? `<div class="pre" style="font-size:14.5px;color:var(--mut)">${esc(x.noiDung)}</div>` : ''}
      <div class="kv" style="margin:8px 0 0;font-size:13.5px">${x.batDau || x.ketThuc ? `<span>Thời gian</span><b>${fmtT(x.batDau)}${x.ketThuc ? ' → ' + fmtT(x.ketThuc) : ''}</b>` : ''}${x.diaBan ? `<span>Địa bàn</span><b>${esc(x.diaBan)}</b>` : ''}${x.doiTuong ? `<span>Đối tượng</span><b>${esc(x.doiTuong)}</b>` : ''}
      <span>Nguồn</span><b>${x.linkNguon ? `<a href="${esc(x.linkNguon)}" target="_blank" rel="noopener" style="color:var(--blue)">${esc(x.nguon)}</a>` : esc(x.nguon)}</b><span>Cập nhật</span><b>${esc(x.capNhat)}</b></div>
      <div class="btns" style="margin-bottom:0"><button class="btn ghost sm" onclick="docTo(${A(x.tieuDe + '. ' + (x.noiDung || ''))})">${ic('volume')} Đọc to</button></div></div>`).join('')
    : emptyArt(sel ? 'Chưa có thông tin "' + sel + '" được cập nhật.' : 'Hôm nay chưa có thông tin cần biết được cập nhật.')}</div>`;
}

/* ---------------- Người dân: Lãnh đạo, cơ cấu tổ chức (Smart Organization) ---------------- */
const CHU_CHOT = ['Bí thư Chi bộ', 'Phó Bí thư Chi bộ', 'Trưởng thôn', 'Trưởng Ban công tác Mặt trận', 'Bí thư Chi đoàn', 'Chi hội trưởng'];
const ccIdx = c => { const i = CHU_CHOT.findIndex(x => fold(x) === fold(c || '')); return i < 0 ? 99 : i; };
/** Ảnh nhân sự: ảnh đã được phép công khai; vị trí trống hoặc chưa có ảnh dùng ảnh đại diện mặc định (không tự tạo chân dung). */
function nsAv(n, sz) {
  sz = sz || 56; const src = n.anh && typeof anhSrc === 'function' ? anhSrc(n.anh) : '';
  if (src) return `<img class="nsav" src="${esc(src)}" alt="" style="width:${sz}px;height:${sz}px">`;
  return `<span class="nsav d" style="width:${sz}px;height:${sz}px">${ic(n.trong || !n.hoTen ? 'user' : 'user', Math.round(sz * .5))}</span>`;
}
const nsTen = n => n.trong || !n.hoTen ? '<i class="muted">Chưa cập nhật nhân sự</i>' : esc(n.hoTen);
const QH_NHAN = { 'Lãnh đạo': 'chịu sự lãnh đạo', 'Điều hành': 'chịu sự quản lý, điều hành', 'Phối hợp': 'phối hợp' };
function tcCay(ds, nsAll, inAn) {
  const node = t => { const ns = nsAll.filter(n => n.maToChuc === t.ma).sort((a, b) => ccIdx(a.chucDanh) - ccIdx(b.chucDanh) || (+a.thuTu || 99) - (+b.thuTu || 99)), con = ds.filter(c => c.chaMa === t.ma);
    return `<li><div class="onode ${t.quanHe === 'Phối hợp' ? 'ph' : ''}" ${inAn ? '' : `onclick="S.tcSel=${A(t.ma)};render()"`}>${t.quanHe ? `<span class="oqh">${esc(QH_NHAN[t.quanHe] || t.quanHe)}</span>` : ''}<b>${esc(t.ten)}</b><small>${esc(t.loai)}</small>
      ${ns.slice(0, 3).map(n => `<div class="onv">${inAn ? '' : nsAv(n, 28)}<span><b>${nsTen(n)}</b><small>${esc(n.chucDanh)}</small></span></div>`).join('')}${ns.length > 3 ? `<small>+${ns.length - 3} nhân sự</small>` : ''}</div>
      ${con.length ? `<ul>${con.map(node).join('')}</ul>` : ''}</li>`; };
  const roots = ds.filter(t => !t.chaMa || !ds.some(x => x.ma === t.chaMa));
  return `<div class="otree"><ul>${roots.map(node).join('')}</ul></div><p class="muted" style="font-size:12px">Khung liền: lãnh đạo, quản lý · Khung nét đứt: phối hợp.</p>`;
}
function inSoDo(ds, ns, tieuDe) { printHtml(`<h2 style="text-align:center">${esc(tieuDe || 'SƠ ĐỒ TỔ CHỨC ' + String(INFO.TenThon || 'Thôn Thượng Hòa').toUpperCase())}</h2>${tcCay(ds, ns, true)}<p style="font-size:11px">In từ ứng dụng Thượng Hòa News+ ngày ${new Date().toLocaleDateString('vi-VN')}.</p>`); }
/* 4.1.2: sơ đồ khung cố định của thôn – luôn hiển thị; nhân sự đã xác nhận công khai thì điền tên, chưa có thì chỉ ghi chức danh */
const SDK_DUOI = [['Chi hội Phụ nữ', /phu nu/], ['Chi hội Nông dân', /nong dan/], ['Chi đoàn Thanh niên', /thanh nien|chi doan/], ['Chi hội Cựu chiến binh', /cuu chien binh/], ['Chi hội Người cao tuổi', /cao tuoi/], ['Tổ công nghệ số cộng đồng', /cong nghe so|chuyen doi so/], ['Tổ an ninh, trật tự', /an ninh|trat tu/], ['Các xóm và tổ tự quản', /xom|tu quan/]];
function soDoKhung(tc, ns) {
  tc = tc || []; ns = ns || [];
  const f = re => tc.find(t => re.test(t.ten || ''));
  const cb = f(/chi bộ/i), bt = f(/ban thôn|ban điều hành|ban quản lý thôn/i), mt = f(/mặt trận/i);
  const ten = (org, re) => { const n = org && ns.find(x => x.maToChuc === org.ma && re.test(x.chucDanh || '') && !x.trong && x.hoTen); return n ? ': ' + esc(n.hoTen) : ''; };
  const mo = (org, ten) => org ? `S.tcSel=${A(org.ma)};render()` : `sdkMo(${A(ten)})`;
  const hop = (org, cls, tieuDe, dong, khoa) => `<div class="sdk-box ${cls} bam" role="button" tabindex="0" onclick="${mo(org, khoa)}"><b>${esc(tieuDe)}</b><span>${dong.join('<br>')}</span></div>`;
  const thon = String(INFO.TenThon || 'Thôn Thượng Hòa').replace(/^thôn\s+/i, '');
  const daDung = [cb, bt, mt].filter(Boolean).map(t => t.ma);
  const duoi = SDK_DUOI.map(([n, re]) => ({ n, org: tc.find(t => daDung.indexOf(t.ma) < 0 && re.test(fold(t.ten))) }));
  duoi.forEach(d => { if (d.org) daDung.push(d.org.ma); });   // mỗi tổ chức chỉ khớp một ô
  tc.filter(t => daDung.indexOf(t.ma) < 0 && !t.chaMa).forEach(t => duoi.push({ n: t.ten, org: t }));
  return `<div class="sdk">
    ${hop(cb, 'do', 'CHI BỘ THÔN ' + thon.toUpperCase(), ['Bí thư Chi bộ' + ten(cb, /^bí thư/i)].concat(ten(cb, /phó bí thư/i) ? ['Phó Bí thư' + ten(cb, /phó bí thư/i)] : []), 'Chi bộ thôn')}
    <div class="sdk-mui">${ic('chev', 18)}</div>
    <div class="sdk-2">${hop(bt, 'xanh', 'BAN THÔN', ['Trưởng thôn' + ten(bt, /^trưởng thôn/i), 'Phó trưởng thôn' + (ten(bt, /phó trưởng thôn/i) || ' (nếu có)')], 'Ban thôn')}${hop(mt, 'la', 'BAN CÔNG TÁC MẶT TRẬN', ['Trưởng ban' + ten(mt, /trưởng ban/i), 'Các thành viên'], 'Ban Công tác Mặt trận')}</div>
    <div class="sdk-mui">${ic('chev', 18)}</div>
    <div class="sdk-cap">Các tổ chức, lực lượng và đơn vị phối hợp</div>
    <div class="sdk-2">${duoi.map(d => `<button class="sdk-o bam" onclick="${mo(d.org, d.n)}">${esc(d.n)}</button>`).join('')}</div>
    <p class="muted" style="font-size:12px;text-align:center;margin-top:10px">Nhân sự được cập nhật sau khi Chi bộ, Ban thôn xác nhận.</p></div>`;
}
/* Tổ chức chưa nhập vào hệ thống: mở trang giới thiệu khung, chức danh để trống */
const SDK_CD = { 'Chi bộ thôn': ['Bí thư Chi bộ', 'Phó Bí thư Chi bộ', 'Chi ủy viên'], 'Ban thôn': ['Trưởng thôn', 'Phó Trưởng thôn'],
  'Ban Công tác Mặt trận': ['Trưởng ban', 'Phó Trưởng ban', 'Thành viên'], 'Chi hội Phụ nữ': ['Chi hội trưởng', 'Chi hội phó'], 'Chi hội Nông dân': ['Chi hội trưởng', 'Chi hội phó'],
  'Chi đoàn Thanh niên': ['Bí thư Chi đoàn', 'Phó Bí thư Chi đoàn'], 'Chi hội Cựu chiến binh': ['Chi hội trưởng', 'Chi hội phó'], 'Chi hội Người cao tuổi': ['Chi hội trưởng', 'Chi hội phó'],
  'Tổ công nghệ số cộng đồng': ['Tổ trưởng', 'Tổ viên'], 'Tổ an ninh, trật tự': ['Tổ trưởng', 'Tổ phó', 'Tổ viên'] };
function sdkMo(ten) {
  const xom = ten === 'Các xóm và tổ tự quản' ? (INFO.xoms || []) : [];
  const cd = xom.length ? xom.map(x => 'Trưởng xóm ' + x) : (SDK_CD[ten] || ['Người phụ trách']);
  openSheet(ten, `<div class="list">${cd.map(c => `<div class="item"><span class="nsav d" style="width:40px;height:40px">${ic('user', 20)}</span><span class="t"><b><i class="muted">Chưa cập nhật nhân sự</i></b><small>${esc(c)}</small></span></div>`).join('')}</div>
    <p class="muted" style="margin-top:10px">Thông tin tổ chức, nhân sự sẽ được Chi bộ, Ban thôn cập nhật sau khi xác nhận.</p>`);
}
function vToChucCN() {
  if (!TCD) { apiPublic('toChuc').then(d => { TCD = d; render(); }).catch(() => { TCD = { toChuc: [], nhanSu: [], tin: [] }; render(); }); return skel(3); }
  if (S.tcSel) { const t = TCD.toChuc.find(x => x.ma === S.tcSel); if (t) return vMotToChuc(t); }
  const ns = TCD.nhanSu, tc = TCD.toChuc, v = S.tcView || 'cay', tcTen = m => (tc.find(t => t.ma === m) || {}).ten || '';
  const ld = ns.filter(n => ccIdx(n.chucDanh) < 99 && (ccIdx(n.chucDanh) < 5 || !n.trong)).sort((a, b) => ccIdx(a.chucDanh) - ccIdx(b.chucDanh)).slice(0, 6);
  const tab = (k, t) => `<button class="chip ${v === k ? 'on' : ''}" onclick="S.tcView='${k}';render()">${t}</button>`;
  let body = '';
  if (v === 'cay') body = soDoKhung(tc, ns) + (!tc.length ? '' : `<details class="card" style="margin-top:10px"><summary><b>Sơ đồ chi tiết theo quan hệ lãnh đạo, phối hợp</b></summary>${tcCay(tc, ns)}</details>`) + (!tc.length ? '' : `<div class="btns"><button class="btn ghost sm" onclick="inSoDo(TCD.toChuc,TCD.nhanSu)">${ic('print')} In sơ đồ</button><button class="btn ghost sm" onclick="taiCSV('so-do-to-chuc.csv',['Tổ chức','Chức danh','Họ tên','Nhiệm kỳ'],TCD.nhanSu.map(n=>[(TCD.toChuc.find(t=>t.ma===n.maToChuc)||{}).ten||'',n.chucDanh,n.trong?'Chưa cập nhật nhân sự':n.hoTen,n.nhiemKy||'']))">${ic('download')} Tải danh sách</button></div>`);
  else if (!tc.length) body = emptyArt('Thôn chưa cập nhật danh sách nhân sự công khai.');
  else if (v === 'ds') body = tc.map(t => `<div class="card"><h3 onclick="S.tcSel=${A(t.ma)};render()" style="cursor:pointer">${esc(t.ten)}</h3>${ns.filter(n => n.maToChuc === t.ma).map(n => `<button class="item" onclick="hoSoNS(${A(n.ma)})">${nsAv(n, 40)}<span class="t"><b>${nsTen(n)}</b><small>${esc(n.chucDanh)}${n.nhiemKy ? ' · ' + esc(n.nhiemKy) : ''}</small></span></button>`).join('') || '<p class="muted">Chưa cập nhật.</p>'}</div>`).join('');
  else body = `<div class="list">${tc.filter(t => t.lienHe).map(t => `<div class="item"><span class="t"><b>${esc(t.ten)}</b><small>${esc(t.lienHe)}</small></span></div>`).join('')}
    ${ns.filter(n => n.lienHe).map(n => `<div class="item">${nsAv(n, 40)}<span class="t"><b>${nsTen(n)}</b><small>${esc(n.chucDanh)} · ${esc(tcTen(n.maToChuc))}</small></span><a class="btn ghost sm" href="tel:${esc(n.lienHe)}">${ic('phone')} Gọi</a></div>`).join('')}</div>
    ${!tc.some(t => t.lienHe) && !ns.some(n => n.lienHe) ? emptyArt('Chưa có liên hệ công vụ được phép công khai.') : ''}`;
  return `<div class="hero"><small>Thượng Hòa quê hương tôi</small><b>Lãnh đạo và tổ chức</b><span>Chi bộ, Ban thôn, Mặt trận và các đoàn thể của thôn.</span></div>
  ${ld.length ? `<h2>Lãnh đạo thôn</h2><div class="ldg">${ld.map((n, i) => `<button class="ldc ${i === 0 ? 'top' : ''}" onclick="hoSoNS(${A(n.ma)})">${nsAv(n, i === 0 ? 84 : 60)}<b>${nsTen(n)}</b><small>${esc(n.chucDanh)}</small></button>`).join('')}</div>` : ''}
  <div class="chips" style="margin:12px 0">${tab('cay', 'Sơ đồ tổ chức')}${tab('ds', 'Danh sách')}${tab('lh', 'Liên hệ công vụ')}</div>${body}`;
}
function hoSoNS(ma) {
  const n = TCD.nhanSu.find(x => x.ma === ma); if (!n) return; const t = TCD.toChuc.find(x => x.ma === n.maToChuc) || {};
  openSheet(n.chucDanh, `<div style="text-align:center">${nsAv(n, 96)}<h3 style="margin:8px 0 2px">${nsTen(n)}</h3><div class="muted">${esc(n.chucDanh)} · ${esc(t.ten || '')}</div></div>
    <div class="kv" style="margin-top:12px">${n.nhiemKy ? `<span>Nhiệm kỳ</span><b>${esc(n.nhiemKy)}</b>` : ''}${n.linhVuc ? `<span>Lĩnh vực</span><b>${esc(n.linhVuc)}</b>` : ''}${n.diaBan ? `<span>Địa bàn</span><b>${esc(n.diaBan)}</b>` : ''}${n.nhiemVu ? `<span>Nhiệm vụ</span><b>${esc(n.nhiemVu)}</b>` : ''}</div>
    ${n.gioiThieu ? `<div class="pre" style="margin-top:10px">${esc(n.gioiThieu)}</div>` : ''}
    ${n.lienHe ? `<div class="btns"><a class="btn" href="tel:${esc(n.lienHe)}">${ic('phone')} Liên hệ công vụ</a></div>` : ''}
    ${n.trong ? '<p class="muted">Vị trí này chưa cập nhật nhân sự.</p>' : '<p class="muted" style="font-size:12px">Chỉ hiển thị thông tin đã được phép công khai.</p>'}`);
}
function vMotToChuc(t) {
  const ns = TCD.nhanSu.filter(n => n.maToChuc === t.ma).sort((a, b) => ccIdx(a.chucDanh) - ccIdx(b.chucDanh) || (+a.thuTu || 99) - (+b.thuTu || 99)), tin = TCD.tin.filter(x => x.toChuc === t.ma);
  const cha = TCD.toChuc.find(x => x.ma === t.chaMa), con = TCD.toChuc.filter(x => x.chaMa === t.ma);
  return `<button class="chip" style="margin-bottom:10px" onclick="S.tcSel=null;render()">${ic('back', 16)} Tổ chức</button>
  <div class="hero green"><small>${esc(t.loai)}</small><b>${esc(t.ten)}</b><span>${esc(t.moTa || '')}</span></div>
  ${t.xacNhan !== 'Đã xác nhận' ? '<p class="muted">Thông tin cơ cấu đang chờ xác nhận chính thức.</p>' : ''}
  ${cha || con.length ? `<div class="card"><h3>${ic('users')} Quan hệ tổ chức</h3>${cha ? `<p>${esc(QH_NHAN[t.quanHe] ? 'Chịu sự ' + QH_NHAN[t.quanHe].replace('chịu sự ', '') + ' của' : 'Thuộc')} <a href="#" onclick="S.tcSel=${A(cha.ma)};render();return false">${esc(cha.ten)}</a></p>` : ''}${con.map(c => `<p>${esc(c.quanHe === 'Phối hợp' ? 'Phối hợp với' : 'Lãnh đạo, quản lý')}: <a href="#" onclick="S.tcSel=${A(c.ma)};render();return false">${esc(c.ten)}</a></p>`).join('')}</div>` : ''}
  <div class="card"><h3>${ic('users')} Người phụ trách</h3><div class="mcards">${ns.length ? ns.map(n => `<button class="mcard" onclick="hoSoNS(${A(n.ma)})">${nsAv(n, 56)}<b>${nsTen(n)}</b><small>${esc(n.chucDanh)}${n.nhiemKy ? '<br>Nhiệm kỳ ' + esc(n.nhiemKy) : ''}</small></button>`).join('') : '<p class="muted">Chưa cập nhật.</p>'}</div></div>
  ${t.lichSinhHoat ? `<div class="card"><h3>${ic('calendar')} Lịch sinh hoạt</h3><div class="pre">${esc(t.lichSinhHoat)}</div></div>` : ''}
  ${t.lienHe ? `<div class="card"><h3>${ic('phone')} Liên hệ công vụ</h3><div class="pre">${esc(t.lienHe)}</div></div>` : ''}
  <h2>Hoạt động</h2><div class="list">${tin.length ? tin.map(tbCard).join('') : emptyArt('Chưa có tin hoạt động.')}</div>`;
}

/* ---------------- Người dân: Giấy mời ---------------- */
function vGiayMoiCN() {
  if (role() !== 'dan') return `<div class="hero"><small>Giấy mời điện tử</small><b>Giấy mời của tôi</b><span>Giấy mời đích danh dành cho công dân đã xác minh.</span></div>${role() === 'guest' ? vLogin() : '<p class="muted">Tài khoản của bạn chưa được xác minh hồ sơ dân cư.</p>'}`;
  if (!GMS) { Promise.all([api('giayMoiCuaToi', {}, true), api('thongBaoCuaToi', {}, true).catch(() => [])]).then(([d, t]) => { GMS = d; TBR = (t || []).filter(x => x.rieng); render(); }).catch(() => { GMS = []; render(); }); return skel(3); }
  return `<div class="hero"><small>Giấy mời điện tử</small><b>Giấy mời của tôi</b><span>Bổ trợ, không thay thế hình thức mời bắt buộc khác của thôn.</span></div>
  ${(window.TBR || []).length ? `<div class="sec">Thông báo gửi riêng cho xóm, hộ hoặc bạn</div><div class="list">${TBR.map(t => `<div class="tb"><div class="h"><span class="tag w">${esc(t.loai || 'Thông báo')}</span><small>${esc(t.ngay || '')}</small></div><b>${esc(t.tieuDe)}</b><p>${esc(t.noiDung || '').replace(/\n/g, '<br>')}</p></div>`).join('')}</div><div class="sec">Giấy mời</div>` : ''}
  <div class="list">${GMS.length ? GMS.map(g => `<button class="tb" onclick="moGiayMoi(${A(g.ma)})"><div class="h"><span class="tag ${g.daQua ? '' : 'w'}">${g.daQua ? 'Đã diễn ra' : 'Sắp diễn ra'}</span>${g.traLoi ? `<span class="tag ${g.traLoi === 'Tham dự' ? 'g' : 'r'}">${esc(g.traLoi)}</span>` : ''}</div>
      <b>${esc(g.tieuDe)}</b><p>${ic('clock', 14)} ${esc(g.thoiGian)} · ${esc(g.diaDiem || '')}</p></button>`).join('') : emptyArt('Bạn chưa có giấy mời nào.')}</div>`;
}
function giayMoiHtml(g) {
  return `<div class="gmoi"><div class="gm-h"><b>${esc((g.donViMoi || '').toUpperCase())}</b><span>GIẤY MỜI</span></div><h3>${esc(g.tieuDe)}</h3>
    ${g.noiDung ? `<div class="pre">${esc(g.noiDung)}</div>` : ''}<div class="kv"><span>Thời gian</span><b>${esc(g.thoiGian)}</b><span>Địa điểm</span><b>${esc(g.diaDiem || '')}</b>${g.thanhPhan ? `<span>Thành phần</span><b>${esc(g.thanhPhan)}</b>` : ''}${g.nguoiPhuTrach ? `<span>Liên hệ</span><b>${esc(g.nguoiPhuTrach)}</b>` : ''}</div>
    ${g.chuongTrinh ? `<div class="sec">Chương trình</div><div class="pre">${esc(g.chuongTrinh)}</div>` : ''}<p class="muted" style="font-size:12px">Giấy mời điện tử phát hành qua ứng dụng Thượng Hòa News+.</p></div>`;
}
function moGiayMoi(ma) {
  const g = GMS.find(x => x.ma === ma); if (!g) return;
  if (!g.traLoi) api('traLoiGiayMoi', { ma, traLoi: 'Đã xem' }, true).then(d => GMS = d).catch(() => { });
  openSheet('Giấy mời', giayMoiHtml(g) + gmTepHtml(g) + `${g.daQua ? '' : `<div class="f"><label for="gmGc">Ghi chú gửi Ban tổ chức (không bắt buộc)</label><input id="gmGc" value="${esc(g.ghiChu || '')}"></div>
    <div class="btns"><button class="btn" onclick="traLoiGM(${A(ma)},'Tham dự')">${ic('check')} Tôi sẽ tham dự</button><button class="btn ghost" onclick="traLoiGM(${A(ma)},'Không tham dự')">Không tham dự được</button></div>`}
    <div class="btns"><button class="btn ghost" onclick="luuLich(${A(ma)})">${ic('calendar')} Lưu vào lịch</button><button class="btn ghost" onclick="printHtml(giayMoiHtml(GMS.find(x=>x.ma===${A(ma)})))">${ic('print')} In</button></div>`);
}
async function traLoiGM(ma, tl) { try { GMS = await api('traLoiGiayMoi', { ma, traLoi: tl, ghiChu: $('#gmGc') ? $('#gmGc').value : '' }); closeSheet(); toast('Đã gửi xác nhận: ' + tl + '.'); render(); } catch (e) { } }
/** Tệp lịch .ics chuẩn (mở bằng Lịch Google, Lịch iPhone). Không chứa dữ liệu cá nhân. */
function icsTai(ten, tieuDe, bd, kt, dd, mo) {
  const p = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})\D+(\d{1,2}):(\d{2})/); return m ? m[3] + ('0' + m[2]).slice(-2) + ('0' + m[1]).slice(-2) + 'T' + ('0' + m[4]).slice(-2) + m[5] + '00' : ''; };
  const a = p(bd); if (!a) return toast('Thời gian chưa rõ, không tạo được lịch.');
  const b = p(kt) || a.slice(0, 9) + String(Math.min(23, +a.slice(9, 11) + 2)).padStart(2, '0') + a.slice(11);
  const t = x => String(x || '').replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thuong Hoa News//VI', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@thuonghoanews', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART;TZID=Asia/Ho_Chi_Minh:' + a, 'DTEND;TZID=Asia/Ho_Chi_Minh:' + b, 'SUMMARY:' + t(tieuDe), 'LOCATION:' + t(dd), 'DESCRIPTION:' + t(mo), 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + t(tieuDe), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); el.download = ten + '.ics'; document.body.appendChild(el); el.click(); setTimeout(() => el.remove(), 500);
}
function luuLich(ma) { const g = GMS.find(x => x.ma === ma); icsTai('giay-moi-' + ma, g.tieuDe, g.thoiGian, '', g.diaDiem, g.donViMoi); }

/* ---------------- Người dân: Lịch sự kiện ---------------- */
function vSuKien() {
  if (!SKL) { apiPublic('suKien').then(d => { SKL = d || []; render(); }).catch(() => { SKL = []; render(); }); return skel(2); }
  const now = Date.now(), k = s => { const m = String(s).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\D+(\d{1,2}):(\d{2}))?/); return m ? new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime() : 0; };
  const sap = SKL.filter(x => k(x.ketThuc || x.batDau) >= now - 864e5), qua = SKL.filter(x => k(x.ketThuc || x.batDau) < now - 864e5).reverse().slice(0, 10);
  const card = x => { const d = Math.ceil((k(x.batDau) - now) / 864e5); return `<div class="tb"><div class="h"><span class="tag">${esc(x.nhom)}</span>${d > 0 ? `<span class="tag w">Còn ${d} ngày</span>` : d === 0 ? '<span class="tag r">Hôm nay</span>' : ''}</div>
    <b>${esc(x.tieuDe)}</b><p>${ic('clock', 14)} ${esc(x.batDau)}${x.ketThuc ? ' → ' + esc(x.ketThuc) : ''}${x.diaDiem ? ' · ' + esc(x.diaDiem) : ''}</p>${x.moTa ? `<p>${esc(x.moTa)}</p>` : ''}
    <div class="btns" style="margin-bottom:0"><button class="btn ghost sm" onclick="icsTai('su-kien-${esc(x.ma)}',${A(x.tieuDe)},${A(x.batDau)},${A(x.ketThuc || '')},${A(x.diaDiem || '')},${A(x.moTa || '')})">${ic('calendar')} Nhắc lịch</button></div></div>`; };
  return `<h2>Sắp diễn ra</h2><div class="list">${sap.length ? sap.map(card).join('') : emptyArt('Chưa có sự kiện sắp diễn ra.')}</div>${qua.length ? `<h2>Đã diễn ra</h2><div class="list">${qua.map(card).join('')}</div>` : ''}`;
}

/* ====================== CÁN BỘ ====================== */
function loadCD(force) { if (CD && !force) return Promise.resolve(CD); return api('duLieuCongDong', {}, true).then(d => { CD = d; render(); return d; }).catch(() => { }); }
const ndTag = t => `<span class="tag ${t === 'Đã xuất bản' ? 'g' : t === 'Chờ duyệt' ? 'w' : t === 'Lưu trữ' ? '' : 'r'}">${esc(t)}</span>`;

function vHnQL() {
  if (!CD) { loadCD(); return skel(3); }
  return `<div class="hero"><small>Thông tin thiết thực</small><b>Hôm nay cần biết</b><span>Mỗi mục phải có nguồn, thời gian hiệu lực. Không tự tạo thông tin để lấp chỗ trống. ${can('nd.duyet') ? '' : 'Bài của bạn sẽ vào hàng chờ duyệt.'}</span></div>
  <button class="btn" onclick="formTtt()">${ic('plus')} Thêm thông tin</button>
  <div class="list" style="margin-top:10px">${CD.ttt.length ? CD.ttt.map(x => `<button class="item" onclick="formTtt(${A(x.ma)})"><span class="t"><b>${esc(x.tieuDe)}</b><small>${esc(x.nhom)} · ${esc(x.batDau || '')}${x.ketThuc ? ' → ' + esc(x.ketThuc) : ''} · ${esc(x.nguon)}</small></span>${ndTag(x.trangThai)}</button>`).join('') : emptyArt('Chưa có thông tin.')}</div>`;
}
function formTtt(ma) {
  const x = ma ? CD.ttt.find(t => t.ma === ma) : null;
  openForm(x ? 'Sửa thông tin' : 'Thêm thông tin cần biết', [
    { k: 'nhom', label: 'Nhóm', type: 'select', opts: CD.danhMuc.nhomTtt }, { k: 'tieuDe', label: 'Tiêu đề', req: 1 }, { k: 'noiDung', label: 'Nội dung', type: 'textarea', rows: 4 },
    { k: 'nguon', label: 'Nguồn (cơ quan, văn bản)', req: 1 }, { k: 'linkNguon', label: 'Link nguồn (https, nếu có)' },
    { k: 'diaBan', label: 'Địa bàn áp dụng' }, { k: 'doiTuong', label: 'Đối tượng' },
    { k: 'batDau', label: 'Bắt đầu (dd/mm/yyyy HH:mm)', ph: '20/12/2026 07:00' }, { k: 'ketThuc', label: 'Kết thúc (dd/mm/yyyy HH:mm) – hết hạn tự ẩn' },
    { k: 'mucDo', label: 'Mức độ', type: 'select', opts: ['Thông thường', 'Quan trọng', 'Khẩn'] }, { k: 'xacMinh', label: 'Đã đối chiếu nguồn chính thức?', type: 'select', opts: ['Chưa xác minh', 'Đã xác minh'] },
    { k: 'trangThai', label: 'Trạng thái', type: 'select', opts: ['Nháp', 'Đã xuất bản', 'Lưu trữ'] }
  ], x ? Object.assign({}, x) : { trangThai: 'Đã xuất bản', mucDo: 'Thông thường' },
  async o => { CD = await api('saveTtt', o); HN = null; closeSheet(); toast(o.trangThai === 'Đã xuất bản' && !can('nd.duyet') ? 'Đã gửi chờ duyệt.' : 'Đã lưu.'); render(); },
  x ? async () => { if (!ask('Xóa thông tin này?')) return; CD = await api('deleteTtt', { ma }); HN = null; closeSheet(); render(); } : null);
}
function vDuyet() {
  if (!CD) { loadCD(); return skel(3); }
  return `<div class="hero"><small>Tòa soạn số</small><b>Duyệt nội dung, độ tươi</b><span>Nội dung chờ duyệt và các mục lâu chưa có tin mới.</span></div>
  <h2>Chờ duyệt (${CD.choDuyet.length})</h2><div class="list">${CD.choDuyet.length ? CD.choDuyet.map(x => `<div class="item"><span class="t"><b>${esc(x.tieuDe)}</b><small>${esc(x.loai)} · ${esc(x.nguoi || '')}</small></span>
    ${can('nd.duyet') ? `<button class="btn sm" onclick="duyet(${A(x.bang)},${A(x.ma)},'Đã xuất bản')">Duyệt</button><button class="btn ghost sm" onclick="duyet(${A(x.bang)},${A(x.ma)},'Nháp')">Trả lại</button>` : ''}</div>`).join('') : emptyArt('Không có nội dung chờ duyệt.')}</div>
  <h2>Độ tươi nội dung</h2><div class="card">${CD.doTuoi.length ? CD.doTuoi.map(x => `<div class="mem"><span class="t">${esc(x.loai)}</span><span class="tag ${x.ngay > 14 ? 'r' : x.ngay > 7 ? 'w' : 'g'}">${x.ngay} ngày trước</span></div>`).join('') : '<p class="muted">Chưa có nội dung.</p>'}
    <p class="muted">Mục quá 7 ngày chưa có tin mới hiện màu cam, quá 14 ngày màu đỏ.</p></div>`;
}
async function duyet(bang, ma, tt) { try { CD = await api('duyetNoiDung', { bang, ma, trangThai: tt }); TBL = HN = SKL = null; toast(tt === 'Đã xuất bản' ? 'Đã xuất bản.' : 'Đã trả lại.'); loadCB(); render(); } catch (e) { } }

/* Trung tâm tổ chức và nhân sự: mọi thay đổi bộ máy làm trên giao diện, không sửa mã nguồn. */
function vTcQL() {
  if (!CD) { loadCD(); return skel(3); }
  const tcName = m => (CD.tc.find(t => t.ma === m) || {}).ten || '', ns = CD.ns, dn = ns.filter(n => n.trangThai !== 'Đã thôi nhiệm vụ');
  const trong = n => !n.hoTen || n.trangThai === 'Chưa cập nhật nhân sự', kn = n => n.taiKhoan ? dn.filter(x => x.taiKhoan === n.taiKhoan && !trong(x)).length : 0;
  const thoi = ns.filter(n => n.trangThai === 'Đã thôi nhiệm vụ'), sorted = CD.tc.slice().sort((a, b) => (+a.thuTu || 99) - (+b.thuTu || 99));
  const row = n => `<button class="item" onclick="formNs(${A(n.ma)})">${nsAv(Object.assign({ trong: trong(n) }, n), 40)}<span class="t"><b>${trong(n) ? '<i class="muted">Chưa cập nhật nhân sự</i>' : esc(n.hoTen)}</b><small>${esc(n.chucDanh)}${n.nhiemKy ? ' · ' + esc(n.nhiemKy) : ''}${n.taiKhoan ? ' · TK ' + esc(n.taiKhoan) : ''}</small></span>${kn(n) > 1 ? `<span class="tag w">Kiêm nhiệm ${kn(n)}</span>` : ''}${n.congKhai === 'Không' ? '<span class="tag">Nội bộ</span>' : ''}</button>`;
  return `<div class="hero green"><small>Workspace 360</small><b>Tổ chức và nhân sự</b><span>Bộ máy, chức danh, nhiệm kỳ thay đổi ngay trên giao diện. Chỉ nhập nhân sự thật đã được xác nhận; chức danh chưa có người để "Chưa cập nhật nhân sự".</span></div>
  <div class="stats4"><div class="stat"><b>${CD.tc.length}</b><small>Tổ chức</small></div><div class="stat"><b>${dn.filter(n => !trong(n)).length}</b><small>Đang nhiệm</small></div><div class="stat"><b>${dn.filter(trong).length}</b><small>Vị trí trống</small></div><div class="stat"><b>${thoi.length}</b><small>Đã thôi</small></div></div>
  <div class="btns"><button class="btn" onclick="formNs()">${ic('user')} Thêm nhân sự</button><button class="btn ghost" onclick="formTc()">${ic('plus')} Thêm tổ chức</button></div>
  <div class="btns tcb"><button class="btn ghost sm" onclick="khoiTaoCoCau()">${ic('grid')} Khởi tạo cơ cấu</button><button class="btn ghost sm" onclick="S.dmLoai='ns';S.sub='nhapdm';render()">${ic('upload')} Nhập Excel</button>
    <button class="btn ghost sm" onclick="xuatNS()">${ic('download')} Xuất danh sách</button><button class="btn ghost sm" onclick="inSoDo(CD.tc.filter(t=>t.congKhai!=='Ẩn'),CD.ns.filter(n=>n.trangThai!=='Đã thôi nhiệm vụ').map(n=>Object.assign({trong:!n.hoTen||n.trangThai==='Chưa cập nhật nhân sự'},n)))">${ic('print')} In sơ đồ</button></div>
  ${sorted.length ? sorted.map(t => `<div class="card"><div class="h3r"><h3>${esc(t.ten)}</h3><button class="btn ghost sm" onclick="formTc(${A(t.ma)})">Sửa</button></div>
    <small class="muted">${esc(t.loai)}${t.chaMa ? ' · ' + esc(t.quanHe || 'thuộc') + ': ' + esc(tcName(t.chaMa)) : ''} · ${t.congKhai === 'Có' ? 'Công khai' : esc(t.congKhai === 'Ẩn' ? 'Đang ẩn' : 'Nội bộ')} · ${esc(t.xacNhan || 'Chưa xác nhận')}</small>
    <div class="list">${dn.filter(n => n.maToChuc === t.ma).sort((a, b) => ccIdx(a.chucDanh) - ccIdx(b.chucDanh) || (+a.thuTu || 99) - (+b.thuTu || 99)).map(row).join('') || '<p class="muted">Chưa có chức danh.</p>'}</div>
    <button class="btn ghost sm" onclick="formNs(null,${A(t.ma)})">${ic('plus')} Thêm chức danh, nhân sự</button></div>`).join('')
    : `${emptyArt('Chưa có tổ chức.')}<p class="muted">Bấm "Khởi tạo cơ cấu" để tạo khung Chi bộ, Ban thôn, Mặt trận, các chi hội với chức danh trống; sau đó sửa, ẩn hoặc thêm theo thực tế.</p>`}
  ${dn.some(n => !n.maToChuc) ? `<h2>Chưa gắn tổ chức</h2><div class="list">${dn.filter(n => !n.maToChuc).map(row).join('')}</div>` : ''}
  ${thoi.length ? `<details class="card"><summary>Đã thôi nhiệm vụ (${thoi.length}) – lưu lịch sử</summary><div class="list">${thoi.map(n => `<button class="item" onclick="formNs(${A(n.ma)})"><span class="t"><b>${esc(n.hoTen)}</b><small>${esc(n.chucDanh)} · ${esc(tcName(n.maToChuc))} · đến ${esc(n.ngayKetThuc || '')}</small></span></button>`).join('')}</div></details>` : ''}`;
}
async function khoiTaoCoCau() { if (!ask('Tạo khung cơ cấu tham khảo (Chi bộ, Ban thôn, Mặt trận, các chi hội) với chức danh trống? Tổ chức đã có cùng tên sẽ giữ nguyên.')) return; try { CD = await api('khoiTaoCoCau', {}); TCD = null; toast('Đã tạo ' + CD.daTao + ' tổ chức, ' + CD.viTri + ' vị trí trống.'); render(); } catch (e) { } }
function xuatNS() { const tn = m => (CD.tc.find(t => t.ma === m) || {}).ten || ''; taiCSV('nhan-su-to-chuc.csv', ['Mã', 'Tổ chức', 'Chức danh', 'Họ tên', 'Nhiệm kỳ', 'Ngày bắt đầu', 'Ngày kết thúc', 'Trạng thái', 'Địa bàn', 'Lĩnh vực', 'Liên hệ công khai', 'Công khai', 'Tài khoản'], CD.ns.map(n => [n.ma, tn(n.maToChuc), n.chucDanh, n.hoTen, n.nhiemKy, n.ngayBatDau, n.ngayKetThuc, n.trangThai, n.diaBan, n.linhVuc, n.sdtCongKhai, n.congKhai, n.taiKhoan])); }
function formTc(ma) {
  const t = ma ? CD.tc.find(x => x.ma === ma) : null;
  openForm(t ? 'Sửa tổ chức' : 'Thêm tổ chức', [
    { k: 'ten', label: 'Tên tổ chức', req: 1 }, { k: 'loai', label: 'Loại', type: 'select', opts: CD.danhMuc.loaiTc },
    { k: 'chaMa', label: 'Thuộc tổ chức', type: 'select', opts: [['', '— cấp cao nhất —']].concat(CD.tc.filter(x => x.ma !== ma).map(x => [x.ma, x.ten])) },
    { k: 'quanHe', label: 'Quan hệ với tổ chức cấp trên', type: 'select', opts: [['', '—'], ['Lãnh đạo', 'Lãnh đạo'], ['Điều hành', 'Quản lý, điều hành'], ['Phối hợp', 'Phối hợp']] },
    { k: 'moTa', label: 'Giới thiệu', type: 'textarea' }, { k: 'lichSinhHoat', label: 'Lịch sinh hoạt', type: 'textarea' }, { k: 'lienHe', label: 'Liên hệ công vụ công khai' },
    { k: 'thuTu', label: 'Thứ tự hiển thị' }, { k: 'congKhai', label: 'Hiển thị', type: 'select', opts: [['Có', 'Công khai'], ['Không', 'Chỉ nội bộ'], ['Ẩn', 'Tạm ẩn']] },
    { k: 'xacNhan', label: 'Cơ cấu đã được xác nhận chính thức?', type: 'select', opts: ['Chưa xác nhận', 'Đã xác nhận'] }
  ], t ? Object.assign({}, t) : { congKhai: 'Có', xacNhan: 'Chưa xác nhận' }, async o => { CD = await api('saveToChuc', o); TCD = null; closeSheet(); toast('Đã lưu.'); render(); },
  t ? async () => { if (!ask('Xóa tổ chức? (Chỉ xóa được khi không còn tổ chức con, nhân sự. Muốn giữ lịch sử hãy chọn "Tạm ẩn".)')) return; CD = await api('deleteToChuc', { ma }); TCD = null; closeSheet(); render(); } : null);
}
function formNs(ma, maTc) {
  if (!CD.tc.length) return toast('Tạo tổ chức trước (hoặc bấm "Khởi tạo cơ cấu").');
  const n = ma ? CD.ns.find(x => x.ma === ma) : null, tk = CD.tkLk || [];
  openForm(n ? (n.hoTen ? 'Hồ sơ nhân sự' : 'Cập nhật vị trí') : 'Thêm nhân sự', [
    { k: 'hoTen', label: 'Họ tên', hint: 'Để trống nếu chức danh chưa có người – sẽ hiển thị "Chưa cập nhật nhân sự".' },
    { k: 'chucDanh', label: 'Chức danh', req: 1, list: ['Bí thư Chi bộ', 'Phó Bí thư Chi bộ', 'Chi ủy viên', 'Trưởng thôn', 'Phó Trưởng thôn', 'Cán bộ phụ trách xóm', 'Trưởng Ban công tác Mặt trận', 'Phó Trưởng Ban công tác Mặt trận', 'Thành viên Ban công tác Mặt trận', 'Chi hội trưởng', 'Chi hội phó', 'Bí thư Chi đoàn', 'Phó Bí thư Chi đoàn', 'Tổ trưởng'] },
    { k: 'maToChuc', label: 'Tổ chức', type: 'select', opts: CD.tc.map(x => [x.ma, x.ten]) }, { k: 'nhiemKy', label: 'Nhiệm kỳ', ph: '2025 – 2030' },
    { k: 'ngayBatDau', label: 'Ngày bắt đầu nhiệm vụ (dd/mm/yyyy)' }, { k: 'linhVuc', label: 'Lĩnh vực phụ trách' }, { k: 'diaBan', label: 'Địa bàn phụ trách' },
    { k: 'nhiemVu', label: 'Nhiệm vụ', type: 'textarea' }, { k: 'gioiThieu', label: 'Giới thiệu (công khai nếu chọn công khai)', type: 'textarea' },
    { k: 'sdtCongKhai', label: 'Liên hệ công vụ được phép công khai (để trống nếu không)' },
    { k: 'anh', label: 'Ảnh đại diện (tải lên hoặc link https – ảnh do người đó đồng ý)' }, { k: 'thuTu', label: 'Thứ tự' },
    { k: 'congKhai', label: 'Phạm vi công khai', type: 'select', opts: [['Có', 'Công khai trên app'], ['Không', 'Chỉ nội bộ']] },
    { k: 'taiKhoan', label: 'Tài khoản liên kết (một người kiêm nhiệm dùng chung một tài khoản)', type: 'select', opts: [['', '— không liên kết —']].concat(tk.map(t => [t.ma, t.ma + ' · ' + (t.hoTen || '') + ' · ' + (t.vaiTro || '') + (t.trangThai === 'Khóa' ? ' (khóa)' : '')])).concat(n && n.taiKhoan && !tk.some(t => t.ma === n.taiKhoan) ? [[n.taiKhoan, n.taiKhoan]] : []) }
  ], n ? Object.assign({}, n) : { congKhai: 'Có', maToChuc: maTc || '' }, async o => { CD = await api('saveNhanSu', o); TCD = null; closeSheet(); toast('Đã lưu.'); render(); },
  n && !n.taiKhoan && n.trangThai !== 'Đã thôi nhiệm vụ' ? async () => { if (!ask('Xóa bản ghi này? (Chỉ dùng khi nhập nhầm. Người thôi nhiệm vụ hãy dùng "Kết thúc nhiệm vụ".)')) return; CD = await api('deleteNhanSu', { ma }); TCD = null; closeSheet(); render(); } : null);
  const a = $('#f_anh'); if (a) a.insertAdjacentHTML('afterend', `<label class="btn ghost sm" style="cursor:pointer;margin-top:6px">${ic('upload')} Tải ảnh<input type="file" accept="image/*" hidden onchange="taiAnhCK(this.files[0],'f_anh')"></label>`);
  if (n) $('#sheetBody').insertAdjacentHTML('beforeend', `${n.hoTen && n.trangThai === 'Đang nhiệm' ? `<div class="btns"><button class="btn ghost" onclick="ketThucNV(${A(n.ma)})">${ic('x')} Kết thúc nhiệm vụ</button></div>` : ''}
    ${n.trangThai === 'Đã thôi nhiệm vụ' ? `<p class="muted">Đã thôi nhiệm vụ từ ${esc(n.ngayKetThuc || '')}. Hồ sơ được giữ để tra cứu.</p>` : ''}
    ${n.lichSu ? `<details><summary>Lịch sử thay đổi</summary><div class="pre" style="font-size:12px">${esc(n.lichSu)}</div></details>` : ''}`);
}
async function ketThucNV(ma) {
  const n = CD.ns.find(x => x.ma === ma); if (!n) return;
  const ngay = prompt('Kết thúc nhiệm vụ "' + n.chucDanh + '" của ' + n.hoTen + '.\nNgày kết thúc (dd/mm/yyyy):', new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })); if (ngay == null) return;
  const thuHoi = n.taiKhoan ? ask('Thu hồi quyền (khóa tài khoản ' + n.taiKhoan + ')? Nếu người này còn kiêm nhiệm chức danh khác, tài khoản được giữ.') : false;
  try { CD = await api('ketThucNhiemVu', { ma, ngay, thuHoiQuyen: thuHoi }); TCD = null; closeSheet(); toast('Đã kết thúc nhiệm vụ, lưu lịch sử; vị trí chuyển sang "Chưa cập nhật nhân sự".'); render(); } catch (e) { }
}

function vGmQL() {
  if (!CD) { loadCD(); return skel(3); }
  return `<div class="hero"><small>Giấy mời điện tử</small><b>Giấy mời</b><span>Danh sách người nhận do máy chủ xác định theo phạm vi của bạn. Không tạo chữ ký, con dấu.</span></div>
  <button class="btn" onclick="formGm()">${ic('plus')} Tạo giấy mời</button>
  <div class="list" style="margin-top:10px">${CD.gm.length ? CD.gm.map(g => `<button class="item" onclick="moGmQL(${A(g.ma)})"><span class="t"><b>${esc(g.tieuDe)}</b><small>${esc(g.thoiGian)} · ${esc(g.doiTuong || 'chưa chọn người nhận')}${gmDsTep(g).length ? ' · 📎 ' + gmDsTep(g).length + ' tệp' : ''}</small>
    ${g.trangThai === 'Đã gửi' ? `<small>${g.thongKe.hoNhan} hộ nhận · ${g.thongKe.daXem} đã xem · ${g.thongKe.thamDu} tham dự · ${g.thongKe.khongThamDu} vắng</small>` : ''}</span><span class="tag ${g.trangThai === 'Đã gửi' ? 'g' : g.trangThai === 'Đã hủy' ? 'r' : 'w'}">${esc(g.trangThai)}</span></button>`).join('') : emptyArt('Chưa có giấy mời.')}</div>`;
}
/* 4.1.3: Tạo giấy mời – chọn thành phần, người nhận bằng nút bấm; đính kèm tệp; "Gửi ngay" */
const GM_TP = ['Toàn thể đảng viên Chi bộ', 'Ban Nhân dân thôn', 'Ban Công tác Mặt trận thôn', 'Trưởng các chi hội, đoàn thể', 'Đại diện các hộ gia đình', 'Toàn thể nhân dân trong thôn'];
let GM_DK = [], GM_GUI = false;
function gmDsTep(g) { if (!g || !g.dinhKem) return []; if (Array.isArray(g.dinhKem)) return g.dinhKem; try { const a = JSON.parse(g.dinhKem); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function gmTepIc(loai) { return /pdf/.test(loai) ? '📕' : /word|msword/.test(loai) ? '📘' : /sheet|excel/.test(loai) ? '📗' : /image/.test(loai) ? '🖼️' : '📎'; }
function gmKb(kb) { return kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : (kb || 0) + ' KB'; }
function formGm(ma) {
  const g = ma ? CD.gm.find(x => x.ma === ma) : null;
  GM_DK = gmDsTep(g).slice(); GM_GUI = false;
  openForm(g ? 'Sửa giấy mời' : 'Tạo giấy mời', [
    { k: 'donViMoi', label: 'Đơn vị mời', req: 1, def: 'Ban Nhân dân ' + (INFO.TenThon || 'thôn') }, { k: 'nguoiPhuTrach', label: 'Người phụ trách, liên hệ', list: (CD.ns || []).filter(n => n.hoTen && n.trangThai !== 'Đã thôi nhiệm vụ').map(n => n.hoTen + ' – ' + n.chucDanh) },
    { k: 'tieuDe', label: 'Tên cuộc họp, sự kiện', req: 1 }, { k: 'noiDung', label: 'Nội dung', type: 'textarea', rows: 3 },
    { k: 'thoiGian', label: 'Thời gian (dd/mm/yyyy HH:mm)', req: 1, ph: 'VD: 25/12/2026 19:30' }, { k: 'diaDiem', label: 'Địa điểm', list: ['Nhà văn hóa thôn ' + (INFO.TenThon || '')] },
    { k: 'thanhPhan', label: 'Thành phần', hint: 'Bấm chọn bên dưới (chọn được nhiều), hoặc gõ thêm.' },
    { k: 'chuongTrinh', label: 'Chương trình', type: 'textarea', rows: 3 },
    { k: 'doiTuong', label: 'Gửi đến', req: 1, hint: 'Bấm chọn bên dưới. Gửi riêng hộ, người: gõ thêm Hộ:HD-0001 hoặc NK:NK-00001, cách nhau dấu chấm phẩy.' }
  ], g ? Object.assign({}, g) : { doiTuong: 'Toàn thôn' }, async o => {
    o.dinhKem = JSON.stringify(GM_DK); o.guiNgay = GM_GUI;
    if (GM_GUI && !ask('Gửi giấy mời "' + o.tieuDe + '" đến: ' + o.doiTuong + '?\nNgười nhận sẽ thấy ngay trên app.')) { GM_GUI = false; return; }
    try { CD = await api('saveGiayMoi', o); } finally { GM_GUI = false; }
    closeSheet(); toast(o.guiNgay ? 'Đã gửi giấy mời.' : 'Đã lưu bản nháp. Mở giấy mời để gửi.'); render(); },
  g && g.trangThai !== 'Đã gửi' ? async () => { if (!ask('Xóa giấy mời nháp?')) return; CD = await api('deleteGiayMoi', { ma }); closeSheet(); render(); } : null);
  // Thời gian: chọn bằng lịch của điện thoại
  { const tg = $('#f_thoiGian'); if (tg) { tg.closest('.f').insertAdjacentHTML('beforeend', `<div class="btns" style="margin-top:6px"><label class="btn ghost sm" style="cursor:pointer;position:relative">${ic('calendar')} Chọn ngày giờ<input type="datetime-local" style="position:absolute;inset:0;opacity:0;cursor:pointer" onchange="gmChonGio(this.value)"></label></div>`); } }
  // Thành phần
  { const tp = $('#f_thanhPhan'); if (tp) { const ds = GM_TP.concat((CD.tc || []).filter(t => t.ten).map(t => t.ten));
      tp.closest('.f').insertAdjacentHTML('beforeend', `<div class="gmchips" id="gmTp">${ds.map(x => `<button type="button" class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`);
      const dong = () => { const cur = tp.value.split(/\s*;\s*/).filter(Boolean); $all('#gmTp .chip').forEach(b => b.classList.toggle('on', cur.indexOf(b.dataset.v) >= 0)); };
      $all('#gmTp .chip').forEach(b => b.onclick = () => { let cur = tp.value.split(/\s*;\s*/).filter(Boolean); const v = b.dataset.v; cur = cur.indexOf(v) >= 0 ? cur.filter(x => x !== v) : cur.concat(v); tp.value = cur.join('; '); dong(); });
      tp.oninput = dong; dong(); } }
  // Gửi đến
  { const dt = $('#f_doiTuong'); if (dt) { const ds = [['Toàn thôn', 'Toàn thôn']].concat((D && D.xoms || []).map(x => ['Xóm:' + x, /^xóm/i.test(x) ? x : 'Xóm ' + x]), (CD.tc || []).map(t => ['Tổ chức:' + t.ma, t.ten]));
      dt.closest('.f').insertAdjacentHTML('beforeend', `<div class="gmchips" id="gmDt">${ds.map(([v, l]) => `<button type="button" class="chip" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`);
      const dong = () => { const cur = dt.value.split(/\s*;\s*/).filter(Boolean); $all('#gmDt .chip').forEach(b => b.classList.toggle('on', cur.indexOf(b.dataset.v) >= 0)); };
      $all('#gmDt .chip').forEach(b => b.onclick = () => { let cur = dt.value.split(/\s*;\s*/).filter(Boolean); const v = b.dataset.v;
        if (cur.indexOf(v) >= 0) cur = cur.filter(x => x !== v); else cur = v === 'Toàn thôn' ? ['Toàn thôn'] : cur.filter(x => x !== 'Toàn thôn').concat(v);
        dt.value = cur.join('; '); dong(); });
      dt.oninput = dong; dong(); } }
  // Tệp đính kèm
  { const f = $('#f_chuongTrinh'); if (f) f.closest('.f').insertAdjacentHTML('afterend', `<div class="f"><label>Tệp đính kèm (không bắt buộc)</label><div id="gmTep"></div>
      <div class="btns"><label class="btn ghost sm" style="cursor:pointer">${ic('plus')} Đính kèm tệp, ảnh<input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" hidden onchange="gmTaiTep(this.files);this.value=''"></label></div>
      <div class="hint">PDF, Word, Excel hoặc ảnh; tối đa 5 tệp, mỗi tệp dưới 7 MB. Tệp lưu riêng tư, chỉ người nhận giấy mời mở được. Không đính kèm giấy tờ có thông tin cá nhân.</div></div>`); gmVeTep(); }
  // Nút: Gửi ngay + Lưu nháp
  { const sb = $('#sheetBody form button[type=submit]'); if (sb && !(g && g.trangThai === 'Đã gửi')) { sb.textContent = 'Lưu nháp'; sb.classList.add('ghost');
      sb.insertAdjacentHTML('beforebegin', `<button class="btn" type="button" onclick="GM_GUI=true;$('#sheetBody form').requestSubmit()">${ic('send')} Gửi ngay</button>`); } }
}
function gmChonGio(v) { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/); if (m) $('#f_thoiGian').value = `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`; }
function gmVeTep() { const el = $('#gmTep'); if (!el) return;
  el.innerHTML = GM_DK.map((x, i) => `<div class="gmtep"><span>${gmTepIc(x.loai)}</span><b>${esc(x.ten)}</b><small>${gmKb(x.kb)}</small><button type="button" class="chip" onclick="GM_DK.splice(${i},1);gmVeTep()" aria-label="Bỏ tệp">✕</button></div>`).join(''); }
const docDataUrl = f => new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => loi(new Error('Không đọc được tệp.')); r.readAsDataURL(f); });
async function gmTaiTep(files) {
  for (const f of [...(files || [])]) {
    if (GM_DK.length >= 5) { toast('Tối đa 5 tệp đính kèm.'); break; }
    if (f.size > 7 * 1024 * 1024) { toast(f.name + ': tệp quá lớn (tối đa 7 MB).'); continue; }
    try { toast('Đang tải ' + f.name + '…');
      let data = /^image\//.test(f.type) && typeof nenAnh === 'function' ? await nenAnh(f) : await docDataUrl(f);
      if (/^data:;base64,|^data:application\/octet-stream;/.test(data)) { const ext = (f.name.split('.').pop() || '').toLowerCase(), mt = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }[ext]; if (mt) data = data.replace(/^data:[^;]*;/, 'data:' + mt + ';'); }
      const r = await api('taiTepGM', { data, ten: /^image\//.test(f.type) ? f.name.replace(/\.\w+$/, '') + '.jpg' : f.name }); GM_DK.push(r); gmVeTep(); toast('Đã đính kèm ' + r.ten + '.');
    } catch (e) { toast(e.message || 'Không tải được tệp.'); }
  }
}
async function moTepGM(ma, i, cb) {
  try { toast('Đang mở tệp…'); const r = await api(cb ? 'xemTepGMCB' : 'xemTepGM', { ma, i }, true);
    const bin = atob(r.data), u8 = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
    const url = URL.createObjectURL(new Blob([u8], { type: r.loai })), a = document.createElement('a'); a.href = url;
    if (/pdf|image/.test(r.loai)) a.target = '_blank'; else a.download = r.ten;
    a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { toast(e.message || 'Không mở được tệp.'); }
}
function gmTepHtml(g, cb) { const ds = gmDsTep(g); if (!ds.length) return '';
  return `<div class="sec">Tệp đính kèm</div><div class="gmteps">${ds.map((x, i) => `<button class="gmtep" onclick="moTepGM(${A(g.ma)},${x.i != null ? x.i : i},${cb ? 1 : 0})"><span>${gmTepIc(x.loai)}</span><b>${esc(x.ten)}</b><small>${gmKb(x.kb)}</small></button>`).join('')}</div>`; }
function moGmQL(ma) {
  const g = CD.gm.find(x => x.ma === ma); if (!g) return;
  openSheet('Giấy mời ' + ma, giayMoiHtml(g) + gmTepHtml(g, 1) + `<div class="kv"><span>Gửi đến</span><b>${esc(g.doiTuong)}</b><span>Trạng thái</span><b>${esc(g.trangThai)}</b>
    ${g.trangThai === 'Đã gửi' ? `<span>Phản hồi</span><b>${g.thongKe.hoNhan} hộ nhận · ${g.thongKe.daXem} đã xem · ${g.thongKe.thamDu} tham dự · ${g.thongKe.khongThamDu} vắng</b>` : ''}</div>
    <p class="muted">"Đã xem" chỉ tính khi người dân thực sự mở giấy mời trong app. Người không dùng app không được tính.</p>
    <div class="btns">${g.trangThai === 'Nháp' ? `<button class="btn" onclick="guiGM(${A(ma)})">${ic('send')} Gửi giấy mời</button><button class="btn ghost" onclick="formGm(${A(ma)})">${ic('edit')} Sửa</button>` : ''}
    ${g.trangThai === 'Đã gửi' ? `<button class="btn danger" onclick="guiGM(${A(ma)},1)">Hủy giấy mời</button>` : ''}
    <button class="btn ghost" onclick="printHtml(giayMoiHtml(CD.gm.find(x=>x.ma===${A(ma)})))">${ic('print')} In A4</button>
    <button class="btn ghost" onclick="copyText(${A(g.tieuDe + '\n' + g.thoiGian + ' tại ' + (g.diaDiem || '') + '\n' + (g.noiDung || '') + '\nXem và xác nhận tham dự trên ứng dụng Thượng Hòa News+.')})">${ic('copy')} Chép tin Zalo</button></div>`);
}
async function guiGM(ma, huy) { if (huy && !ask('Hủy giấy mời đã gửi?')) return; try { CD = await api('guiGiayMoi', { ma, huy: !!huy }); closeSheet(); toast(huy ? 'Đã hủy giấy mời.' : 'Đã gửi giấy mời.'); render(); } catch (e) { } }

function vSkQL() {
  if (!CD) { loadCD(); return skel(3); }
  return `<div class="hero"><small>Lịch cộng đồng</small><b>Sự kiện</b><span>Sự kiện công khai hiện trong lịch của người dân sau khi xuất bản.</span></div>
  <button class="btn" onclick="formSk()">${ic('plus')} Thêm sự kiện</button>
  <div class="list" style="margin-top:10px">${CD.sk.length ? CD.sk.map(x => `<button class="item" onclick="formSk(${A(x.ma)})"><span class="t"><b>${esc(x.tieuDe)}</b><small>${esc(x.nhom)} · ${esc(x.batDau)} · ${esc(x.diaDiem || '')}${x.congKhai === 'Không' ? ' · nội bộ' : ''}</small></span>${ndTag(x.trangThai)}</button>`).join('') : emptyArt('Chưa có sự kiện.')}</div>`;
}
function formSk(ma) {
  const x = ma ? CD.sk.find(t => t.ma === ma) : null;
  openForm(x ? 'Sửa sự kiện' : 'Thêm sự kiện', [
    { k: 'tieuDe', label: 'Tên sự kiện', req: 1 }, { k: 'nhom', label: 'Nhóm', type: 'select', opts: CD.danhMuc.nhomSk }, { k: 'moTa', label: 'Mô tả', type: 'textarea' },
    { k: 'batDau', label: 'Bắt đầu (dd/mm/yyyy HH:mm)', req: 1 }, { k: 'ketThuc', label: 'Kết thúc' }, { k: 'diaDiem', label: 'Địa điểm' },
    { k: 'congKhai', label: 'Công khai', type: 'select', opts: ['Có', 'Không'] }, { k: 'trangThai', label: 'Trạng thái', type: 'select', opts: ['Nháp', 'Đã xuất bản', 'Lưu trữ'] }
  ], x ? Object.assign({}, x) : { congKhai: 'Có', trangThai: 'Đã xuất bản' }, async o => { CD = await api('saveSuKien', o); SKL = null; closeSheet(); toast('Đã lưu.'); render(); },
  x ? async () => { if (!ask('Xóa sự kiện?')) return; CD = await api('deleteSuKien', { ma }); SKL = null; closeSheet(); render(); } : null);
}
