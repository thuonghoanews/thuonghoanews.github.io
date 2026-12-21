/* ====================================================================
   THƯỢNG HÒA NEWS+ — PHÂN HỆ CÁN BỘ THÔN (quản trị)
   ==================================================================== */
/* ---- dữ liệu cán bộ ---- */
function setD(d){
  D = d; const c = D.cfg; c.MucDongQuy = +c.MucDongQuy || 0;
  D.xoms = String(c.DanhSachXom||'').split(',').map(s=>s.trim()).filter(Boolean);
  if (!S.nam) S.nam = +c.NamQuy || D.nam;
  INFO = Object.assign({}, INFO, { TenApp:c.TenApp, TenThon:c.TenThon, TenXa:c.TenXa, TruongThon:c.TruongThon, SdtLienHe:c.SdtLienHe, LinkZalo:c.LinkZalo, LinkFacebook:c.LinkFacebook, LinkWebXa:c.LinkWebXa, Slogan:c.Slogan, ViDoThon:c.ViDoThon, KinhDoThon:c.KinhDoThon, TienIchNoiBat:c.TienIchNoiBat, TienIchTat:c.TienIchTat, LinkDichVuCong:c.LinkDichVuCong, DuongDayNong:c.DuongDayNong });
  D.dd = D.dd || []; DD = null;
  const yNow = new Date().getFullYear();
  D.hoMap = {}; D.pinMap = {}; D.pin.forEach(p => D.pinMap[p.maHo] = p); D.mkMap = {}; (D.mk||[]).forEach(p => D.mkMap[p.maNK] = p); D.khMap = {}; (D.kh||[]).forEach(p => D.khMap[p.maNK] = p); D.bd = D.bd || [];
  D.ho.forEach(h => { h.members = []; h.all = []; D.hoMap[h.ma] = h; h.active = h.trangThai !== 'Đã chuyển đi'; if (h.xom && !D.xoms.includes(h.xom)) D.xoms.push(h.xom); });
  D.nk.forEach(p => {
    p.namSinh = yearOf(p.ngaySinh); p.tuoi = p.namSinh ? yNow - p.namSinh : null;
    p.active = !['Đã chuyển đi','Đã mất'].includes(p.tinhTrang);
    p.caoTuoi = p.tuoi != null && p.tuoi >= 60; p.treEm = p.tuoi != null && p.tuoi < 16;
    const h = D.hoMap[p.maHo]; p.ho = h || null;
    if (h) { h.all.push(p); if (p.active) h.members.push(p); }
    p._s = fold([p.hoTen, p.ma].join(' '));
  });
  D.ho.forEach(h => {
    h.all.sort((a,b) => (a.quanHe==='Chủ hộ'?0:1)-(b.quanHe==='Chủ hộ'?0:1) || (a.namSinh||9999)-(b.namSinh||9999));
    h.soKhau = h.members.length; h.coCaoTuoi = h.members.some(p=>p.caoTuoi); h.coTreEm = h.members.some(p=>p.treEm); h.coCS = h.members.some(p=>p.doiTuong);
    h._s = fold([h.ma,h.chuHo,h.sdt,h.diaChi,h.xom].concat(h.all.map(p=>p.hoTen)).join(' '));
  });
  D.paMoi = D.pa.filter(p => p.trangThai === 'Mới gửi').length;
  brand(); render();
}
function fund(nam){
  const mien = String(D.cfg.MienQuyHoNgheo).trim() === 'Có', muc = D.cfg.MucDongQuy;
  const da = {}; let thuNam = 0, thuAll = 0, chiNam = 0, chiAll = 0;
  D.thu.forEach(t => { const v = +t.soTien||0; thuAll += v; if (+t.nam === nam) { thuNam += v; da[t.maHo] = (da[t.maHo]||0) + v; } });
  D.chi.forEach(t => { const v = +t.soTien||0; chiAll += v; if (+t.nam === nam) chiNam += v; });
  const rows = D.ho.filter(h=>h.active).map(h => { const phai = (mien && h.dien==='Hộ nghèo') ? 0 : muc; const d = da[h.ma]||0; return {h, phai, da:d, thieu:Math.max(0,phai-d)}; });
  const can = rows.filter(r=>r.phai>0);
  return { rows, muc, mien, thuNam, chiNam, ton:thuAll-chiAll, soPhai:can.length, daDu:can.filter(r=>r.thieu===0).length,
    thieu:rows.filter(r=>r.thieu>0), tongThieu:rows.reduce((s,r)=>s+r.thieu,0), map:Object.fromEntries(rows.map(r=>[r.h.ma,r])) };
}
function counts(hos){
  const o = {ho:0,nk:0,nam:0,nu:0,ngheo:0,canNgheo:0,caoTuoi:0,treEm:0,doiTuong:0,tamVang:0,tamTru:0};
  hos.forEach(h => { o.ho++; if(h.dien==='Hộ nghèo')o.ngheo++; if(h.dien==='Hộ cận nghèo')o.canNgheo++;
    h.members.forEach(p => { o.nk++; if(p.gioiTinh==='Nam')o.nam++; if(p.gioiTinh==='Nữ')o.nu++; if(p.caoTuoi)o.caoTuoi++; if(p.treEm)o.treEm++; if(p.doiTuong)o.doiTuong++; if(p.tinhTrang==='Tạm vắng')o.tamVang++; if(p.tinhTrang==='Tạm trú')o.tamTru++; }); });
  return o;
}


/* ======================= CÁN BỘ ======================= */
function loadCB(){ return api('getData',{},true).then(setD).catch(()=>{}); }
const st = (l,n,cls,on) => `<button class="stat ${cls||''}" onclick="${on}"><b>${n}</b><span>${l}</span></button>`;
const xomSel = () => `<select onchange="S.xom=this.value;render()" aria-label="Xóm"><option value="">Tất cả xóm</option>${D.xoms.map(x=>`<option ${S.xom===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
const HO_LOC = [['all','Tất cả'],['ngheo','Hộ nghèo'],['canngheo','Cận nghèo'],['caotuoi','Có người cao tuổi'],['treem','Có trẻ em'],['doituong','Có đối tượng CS'],['chuadong','Chưa đóng góp'],['chuapin','Chưa có PIN'],['chuavitri','Chưa có vị trí'],['vtchuaxm','Vị trí chưa xác minh'],['chuyendi','Đã chuyển đi']];
function vHoDan(){
  const f = fund(S.nam), q = fold(S.q);
  let list = D.ho.filter(h => {
    if (S.hoLoc==='chuyendi') return !h.active; if (!h.active) return false;
    switch (S.hoLoc) { case 'ngheo': return h.dien==='Hộ nghèo'; case 'canngheo': return h.dien==='Hộ cận nghèo'; case 'caotuoi': return h.coCaoTuoi;
      case 'treem': return h.coTreEm; case 'doituong': return h.coCS; case 'chuadong': return f.map[h.ma] && f.map[h.ma].thieu > 0; case 'chuapin': return !D.pinMap[h.ma]; case 'chuavitri': return !h.viDo; case 'vtchuaxm': return h.viDo && h.xacMinhViTri !== 'Đã xác minh'; }
    return true; });
  if (S.xom) list = list.filter(h=>h.xom===S.xom);
  if (q) list = list.filter(h=>h._s.includes(q));
  return `${searchBox('Tìm tên, mã hộ, xóm…')}<div class="chips">${HO_LOC.map(([k,l])=>`<button class="chip ${S.hoLoc===k?'on':''}" onclick="S.hoLoc=${A(k)};render()">${l}</button>`).join('')}</div>
  <div class="row">${xomSel()}</div><div class="count"><b>${list.length}</b> hộ · <b>${list.reduce((s,h)=>s+h.soKhau,0)}</b> nhân khẩu</div>
  <div class="list">${list.map(h => { const r = f.map[h.ma]; return `<button class="item" onclick="openHo(${A(h.ma)})"><span class="av ${h.dien==='Bình thường'?'':'g'}">${esc(initials(h.chuHo))}</span>
    <span class="t"><b>Hộ ${esc(h.chuHo)}</b><small>${esc(h.ma)} · ${esc(h.xom||'—')} · ${h.soKhau} nhân khẩu</small></span>
    ${h.dien==='Hộ nghèo'?'<span class="tag r">Nghèo</span>':h.dien==='Hộ cận nghèo'?'<span class="tag w">Cận nghèo</span>':''}${r&&r.phai>0&&r.thieu>0?'<span class="tag w">Chưa đóng góp</span>':''}</button>`; }).join('') || '<div class="empty">Không có hộ nào phù hợp.</div>'}</div>`;
}
const NK_LOC = [['caotuoi','Cao tuổi (≥60)'],['treem','Trẻ em (<16)'],['doituong','Đối tượng CS'],['tamvang','Tạm vắng'],['tamtru','Tạm trú'],['dilam','Độ tuổi 18–60'],['all','Tất cả']];
function vNhanKhau(){
  const q = fold(S.q);
  let list = D.nk.filter(p => {
    if (S.nkLoc!=='all' && (!p.ho || !p.ho.active)) return false;
    switch (S.nkLoc) { case 'caotuoi': return p.active&&p.caoTuoi; case 'treem': return p.active&&p.treEm; case 'doituong': return p.active&&!!p.doiTuong;
      case 'tamvang': return p.tinhTrang==='Tạm vắng'; case 'tamtru': return p.tinhTrang==='Tạm trú'; case 'dilam': return p.active&&p.tuoi>=18&&p.tuoi<60; }
    return true; });
  if (S.xom) list = list.filter(p=>p.ho&&p.ho.xom===S.xom);
  if (q) list = list.filter(p=>p._s.includes(q));
  list.sort((a,b)=> S.nkLoc==='treem' ? (b.namSinh||0)-(a.namSinh||0) : (a.namSinh||9999)-(b.namSinh||9999));
  return `${searchBox('Tìm họ tên, mã…')}<div class="chips">${NK_LOC.map(([k,l])=>`<button class="chip ${S.nkLoc===k?'on':''}" onclick="S.nkLoc=${A(k)};render()">${l}</button>`).join('')}</div>
  <div class="row">${xomSel()}</div><div class="count"><b>${list.length}</b> người</div>
  <div class="list">${list.slice(0,300).map(p=>`<button class="item" onclick="openNk(${A(p.ma)})"><span class="av n">${p.tuoi==null?'?':p.tuoi}</span>
    <span class="t"><b>${esc(p.hoTen)}</b><small>Năm sinh ${esc(p.ngaySinh||'?')} · Hộ ${esc(p.ho?p.ho.chuHo:p.maHo)} · ${esc(p.ho?p.ho.xom:'')}</small>${p.doiTuong?`<small style="color:var(--ok)">${esc(p.doiTuong)}</small>`:''}</span>
    ${p.tinhTrang!=='Thường trú'?`<span class="tag ${p.active?'w':''}">${esc(p.tinhTrang)}</span>`:''}</button>`).join('') || '<div class="empty">Không có ai phù hợp.</div>'}
  ${list.length>300?'<div class="empty">Hiển thị 300 người đầu, hãy tìm hoặc lọc để thu hẹp.</div>':''}</div>`;
}
function vQuy(){
  const f = fund(S.nam), q = fold(S.q);
  const years = [...new Set([D.nam, +D.cfg.NamQuy, ...D.thu.map(t=>+t.nam), ...D.chi.map(t=>+t.nam)].filter(Boolean))].sort((a,b)=>b-a);
  let rows = S.quyLoc==='thieu' ? f.thieu : S.quyLoc==='du' ? f.rows.filter(r=>r.phai>0&&r.thieu===0) : f.rows.filter(r=>r.phai===0);
  if (S.xom) rows = rows.filter(r=>r.h.xom===S.xom);
  if (q) rows = rows.filter(r=>r.h._s.includes(q));
  const pct = f.soPhai ? Math.round(f.daDu*100/f.soPhai) : 0, chis = D.chi.filter(c=>+c.nam===S.nam);
  return `<div class="row"><select onchange="S.nam=+this.value;render()" aria-label="Năm">${years.map(y=>`<option ${y===S.nam?'selected':''} value="${y}">Năm ${y}</option>`).join('')}</select>${xomSel()}</div>
  <div class="card"><h3>Sổ quỹ năm ${S.nam}</h3><div class="money"><div><span>Tổng thu</span><b>${money(f.thuNam)}</b></div><div><span>Đã chi</span><b>${money(f.chiNam)}</b></div><div><span>Tồn quỹ</span><b style="color:var(--red)">${money(f.ton)}</b></div></div>
    <div class="prog"><i style="width:${pct}%"></i></div><div class="muted" style="margin-top:6px">Mức đóng ${money(f.muc)}đ/hộ/năm${f.mien?' · hộ nghèo được miễn':''} · ${f.daDu}/${f.soPhai} hộ đã đủ (${pct}%)</div></div>
  ${searchBox('Tìm hộ…')}
  <div class="chips"><button class="chip ${S.quyLoc==='thieu'?'on':''}" onclick="S.quyLoc='thieu';render()">Chưa đóng (${f.thieu.length})</button><button class="chip ${S.quyLoc==='du'?'on':''}" onclick="S.quyLoc='du';render()">Đã đủ (${f.daDu})</button><button class="chip ${S.quyLoc==='mien'?'on':''}" onclick="S.quyLoc='mien';render()">Được miễn (${f.rows.filter(r=>r.phai===0).length})</button></div>
  ${S.quyLoc==='thieu'?`<div class="count">Mức chưa đóng <b>${money(rows.reduce((s,r)=>s+r.thieu,0))}đ</b>, chạm vào hộ để ghi thu</div>`:''}
  <div class="list">${rows.map(r=>`<button class="item" onclick="formThu(${A(r.h.ma)})"><span class="av ${r.thieu?'':'g'}">${esc(initials(r.h.chuHo))}</span><span class="t"><b>${esc(r.h.chuHo)}</b><small>${esc(r.h.ma)} · ${esc(r.h.xom||'')} · đã đóng ${money(r.da)}đ</small></span>
    ${r.phai===0?'<span class="tag">Miễn</span>':r.thieu?`<span class="tag w">Chưa đóng ${money(r.thieu)}</span>`:'<span class="tag g">Đã đóng</span>'}</button>`).join('') || '<div class="empty">Không có hộ nào.</div>'}</div>
  <div class="card" style="margin-top:12px"><h3>Các khoản chi năm ${S.nam}</h3>${chis.map(c=>`<button class="mem" onclick="formChi(${A(c.ma)})"><span class="t"><b>${esc(c.noiDung)}</b><br><small>${esc(c.ngay)} · ${esc(c.nguoi||'')}</small></span><b>${money(c.soTien)}</b></button>`).join('') || '<div class="muted">Chưa có khoản chi.</div>'}
    <div class="btns"><button class="btn ghost" onclick="formChi()">+ Ghi khoản chi</button></div></div>`;
}

/* ---- Thêm ---- */
function vTbQL(){
  const list = D.tb.slice().sort((a,b)=>(b.ghim==='Có')-(a.ghim==='Có') || dkey(b.ngay)-dkey(a.ngay));
  return `<div class="hero"><small>Tòa soạn số</small><b>Thông báo</b><span>Nháp → ${can('nd.duyet') ? 'Xuất bản' : 'Chờ duyệt → Xuất bản'} · hẹn giờ đăng · hết hiệu lực tự lưu trữ.</span></div><button class="btn" onclick="formTb()">${ic('plus')} Soạn thông báo</button><div class="list" style="margin-top:12px">${list.map(t=>`<button class="tb ${t.ghim==='Có'?'pin':''}" onclick="formTb(${A(t.ma)})">
    <div class="h">${tbTag(t.loai)}<span>${esc(t.ngay)}</span>${ndTag(t.trangThai)}${t.henDang?`<span class="tag w">Hẹn ${esc(t.henDang)}</span>`:''}${t.hetHan?`<span class="tag">Hết hạn ${esc(t.hetHan)}</span>`:''}${t.chuyenMuc?`<span class="tag">${esc(t.chuyenMuc)}</span>`:''}</div><b>${esc(t.tieuDe)}</b><p>${esc(t.noiDung)}</p></button>`).join('') || emptyArt('Chưa có thông báo.')}</div>`;
}
function formTb(ma, daTai){
  // 4.1.2: tải danh mục (chuyên mục, tổ chức) trước để các ô là danh sách chọn, không phải gõ mã
  if (!CD && !daTai) { toast('Đang tải danh mục…'); loadCD().then(() => formTb(ma, true)); return; }
  const t = ma ? D.tb.find(x=>x.ma===ma) : null, cm = (CD && CD.danhMuc && CD.danhMuc.chuyenMuc) || [];
  const tcs = (CD && CD.tc) || [], xoms = INFO.xoms || [];
  const cmOpts = [['', '— Không chọn —']].concat(cm.map(x => [x, x]));
  if (t && t.chuyenMuc && cm.indexOf(t.chuyenMuc) < 0) cmOpts.push([t.chuyenMuc, t.chuyenMuc]);
  const tcOpts = [['', 'Không – tin chung của thôn']].concat(tcs.map(x => [x.ma, x.ten]));
  if (t && t.toChuc && !tcs.some(x => x.ma === t.toChuc)) tcOpts.push([t.toChuc, t.toChuc]);
  const dtOpts = [['', 'Toàn thôn (công khai cho mọi người)']].concat(xoms.map(x => ['Xóm:' + x, 'Riêng xóm ' + x]), tcs.map(x => ['Tổ chức:' + x.ma, 'Riêng thành viên ' + x.ten]), [['__tay', 'Khác: gửi riêng hộ, người (nhập mã)…']]);
  if (t && t.doiTuong && t.doiTuong !== 'Toàn thôn' && !dtOpts.some(o => o[0] === t.doiTuong)) dtOpts.splice(dtOpts.length - 1, 0, [t.doiTuong, t.doiTuong]);
  openForm(t ? 'Sửa thông báo' : 'Soạn thông báo', [
    {k:'tieuDe',label:'Tiêu đề',req:1}, {k:'loai',label:'Loại',type:'select',opts:OPT.loaiTb},
    {k:'noiDung',label:'Nội dung',type:'textarea',rows:8,req:1},
    {k:'anh',label:'Ảnh minh họa (không bắt buộc)',hint:'Bấm "Chọn ảnh từ máy" bên dưới, hoặc dán link ảnh bắt đầu bằng https://. Ảnh hiện công khai trên Bản tin – không dùng ảnh có giấy tờ, biển số, thông tin cá nhân.'},
    {k:'video',label:'Video (không bắt buộc)',ph:'https://youtu.be/… hoặc link video Facebook, TikTok, Google Drive',hint:'Đăng video lên YouTube, fanpage Facebook, TikTok hoặc Google Drive (chia sẻ "Bất kỳ ai có đường liên kết") rồi dán link vào đây. Video phát ngay trong bài.'},
    {k:'chuyenMuc',label:'Chuyên mục',type:'select',opts:cmOpts}, {k:'toChuc',label:'Thuộc tổ chức (nếu là tin của đoàn thể)',type:'select',opts:tcOpts},
    {k:'doiTuong',label:'Gửi đến',type:'select',opts:dtOpts,hint:'Tin gửi riêng chỉ người đăng nhập thuộc đối tượng mới xem được.'},
    {k:'trangThai',label:'Trạng thái',type:'select',opts:can('nd.duyet')?['Nháp','Đã xuất bản','Lưu trữ']:[['Nháp','Nháp'],['Đã xuất bản','Gửi duyệt để xuất bản'],['Lưu trữ','Lưu trữ']]},
    {k:'henDang',label:'Hẹn giờ đăng (dd/mm/yyyy HH:mm, để trống = đăng ngay)'}, {k:'hetHan',label:'Hết hiệu lực (dd/mm/yyyy, để trống = không hết hạn)'},
    {k:'ghim',label:'Ghim lên đầu',type:'select',opts:[['','Không'],['Có','Có']]}
  ], t ? Object.assign({}, t) : {trangThai:'Đã xuất bản'},
  async o => { if (o.doiTuong === '__tay') { toast('Nhập mã hộ (HD-…) hoặc nhân khẩu (NK-…) vào ô bên dưới "Gửi đến".'); const x = $('#f_dtTay'); if (x) x.focus(); return; } if (o.doiTuong === '') o.doiTuong = 'Toàn thôn';
    const cbDay = $('#f_dayTb'); if (cbDay) o.dayTb = cbDay.checked;
    setD(await api('saveTb', o)); TBL = null; CD = null; closeSheet(); const x = D.tb.find(y=>y.tieuDe===o.tieuDe); toast(x && x.trangThai==='Chờ duyệt' ? 'Đã gửi chờ duyệt.' : 'Đã lưu thông báo.'); },
  t ? async () => { if (!ask('Xóa thông báo này?')) return; setD(await api('deleteTb',{ma:t.ma})); TBL = null; closeSheet(); toast('Đã xóa.'); } : null, 'Lưu');
  // 4.0.1: nút đăng rõ ràng – không phải tự chọn trạng thái
  { const sb = $('#sheetBody form button[type=submit]'); if (sb) { sb.textContent = 'Lưu (theo trạng thái đã chọn)'; sb.classList.add('ghost');
    sb.insertAdjacentHTML('beforebegin', `<button class="btn" type="button" onclick="$('#f_trangThai').value='Đã xuất bản';$('#sheetBody form').requestSubmit()">${ic('send')} ${can('nd.duyet') ? 'Đăng ngay lên app' : 'Gửi duyệt để đăng'}</button>`); } }
  { const sel = $('#f_doiTuong'); if (sel) { sel.closest('.f').insertAdjacentHTML('beforeend', `<input id="f_dtTay" placeholder="VD: Hộ:HD-0001; NK:NK-00001" style="margin-top:8px;display:none">`);
      const tay = $('#f_dtTay'), oTay = [...sel.options].find(o => o.textContent.startsWith('Khác:'));
      sel.onchange = () => { tay.style.display = sel.selectedIndex === sel.options.length - 1 ? '' : 'none'; if (tay.style.display === '') tay.focus(); };
      tay.oninput = () => { oTay.value = tay.value.trim() || '__tay'; }; } }
  { const fa = $('#f_anh'); if (fa) fa.closest('.f').insertAdjacentHTML('beforeend', `<div class="btns"><label class="btn ghost sm" style="cursor:pointer">${ic('image')} Chọn ảnh từ máy<input type="file" accept="image/*" hidden onchange="taiAnhTb(this.files[0])"></label><button type="button" class="btn ghost sm" onclick="$('#f_anh').value='';$('#tbAnhXem').innerHTML=''">Bỏ ảnh</button></div><div id="tbAnhXem">${t && tbAnh(t) ? `<img src="${esc(tbAnh(t))}" alt="" style="max-width:100%;border-radius:12px;margin-top:6px">` : ''}</div>`); }
  // 4.1.4: báo đến điện thoại người dân đã bật nhận thông báo (chỉ tin công khai toàn thôn, lần xuất bản đầu)
  if (!(t && t.trangThai === 'Đã xuất bản')) { const nut = [...document.querySelectorAll('#sheetBody form button[type=submit]')].pop(), sb = nut && (nut.closest('.btns') || nut);
    if (sb) { sb.insertAdjacentHTML('beforebegin', `<label class="mem" style="margin:4px 0 12px;align-items:flex-start"><input type="checkbox" id="f_dayTb" checked><span><b>Báo đến điện thoại người dân</b><br><small class="muted" id="soMayNhan">Chỉ áp dụng tin gửi toàn thôn khi xuất bản. Đừng bật cho tin nhỏ để bà con không bị làm phiền.</small></span></label>`);
      api('soMayNhan', {}, true).then(r => { const e = $('#soMayNhan'); if (e && r) e.textContent = (r.n ? r.n + ' điện thoại đang bật nhận thông báo. ' : 'Chưa có điện thoại nào bật nhận thông báo. ') + 'Chỉ báo tin gửi toàn thôn khi xuất bản.'; }).catch(() => { }); } }
  { const fv = $('#f_video'); if (fv) { fv.closest('.f').insertAdjacentHTML('beforeend', '<div id="tbVidXem"></div>');
      const xem = () => { const v = String(fv.value || '').trim(), x = videoNhung(v); $('#tbVidXem').innerHTML = !v ? '' : x ? `<small class="muted">✓ Nhận dạng video ${esc(x.nguon)}${x.src ? ' – sẽ phát ngay trong bài' : ' – hiện nút mở video'}</small>` : '<small style="color:var(--red)">Chưa nhận dạng được link. Dùng link YouTube, Facebook, TikTok hoặc Google Drive.</small>'; };
      fv.oninput = xem; xem(); } }
  if (t && t.lichSu) $('#sheetBody').insertAdjacentHTML('beforeend', `<div class="card"><h3>Lịch sử chỉnh sửa</h3><div class="pre muted" style="font-size:13px">${esc(t.lichSu)}</div></div>`);
}
async function taiAnhTb(file) {
  if (!file) return;
  try { toast('Đang tải ảnh…'); const anh = await nenAnh(file); const r = await api('mdTaiAnh', { anh, ten: 'ban-tin-' + file.name }); if (typeof ANHC !== 'undefined') ANHC[r.ma.replace('ck:', '')] = anh;
    $('#f_anh').value = r.ma; $('#tbAnhXem').innerHTML = `<img src="${anh}" alt="" style="max-width:100%;border-radius:12px;margin-top:6px">`; toast('Đã tải ảnh.'); } catch (e) { toast(e.message || 'Không tải được ảnh.'); }
}
function vTtQL(){
  const list = D.tt.slice().sort((a,b)=>dkey(b.ngay)-dkey(a.ngay));
  return `<h2>Tin tức xã</h2><button class="btn" onclick="formTt()">+ Đăng tin từ đường link</button>
  <p class="muted">Dán link bài viết trên trang tin xã, Facebook, báo… App tự lấy tiêu đề, ảnh. ${D.cfg.RssTinTuc?'Tin từ RSS trang xã được lấy tự động.':'Có thể cài link RSS của trang tin xã trong Cài đặt để tự lấy tin.'}</p>
  <div class="list">${list.map(t=>`<button class="item" onclick="formTt(${A(t.ma)})"><span class="av" style="background:${SRC_C[t.nguon]||'#78716c'}">${esc((t.nguon||'?')[0])}</span><span class="t"><b>${esc(t.tieuDe)}</b><small>${esc(t.nguon)} · ${esc(t.ngay)}</small></span>${t.hienThi==='Ẩn'?'<span class="tag">Ẩn</span>':''}</button>`).join('') || '<div class="empty">Chưa có tin.</div>'}</div>`;
}
function formTt(ma){
  const t = ma ? D.tt.find(x=>x.ma===ma) : null;
  openForm(t ? 'Sửa tin' : 'Đăng tin từ đường link', [
    {k:'link',label:'Đường link bài viết',req:1,ph:'https://…'},
    {k:'nguon',label:'Nguồn',type:'select',opts:OPT.nguonTt},
    {k:'tieuDe',label:'Tiêu đề',req:1,hint:'Bấm “Lấy thông tin từ link” để tự điền.'},
    {k:'moTa',label:'Tóm tắt',type:'textarea',rows:3},
    {k:'anh',label:'Ảnh đại diện (link ảnh)',ph:'Tự điền nếu bài viết có ảnh'},
    {k:'hienThi',label:'Hiển thị',type:'select',opts:['Hiện','Ẩn']}
  ], t ? Object.assign({}, t) : {nguon:'Trang tin xã', hienThi:'Hiện'},
  async o => { setD(await api('saveTt', o)); TTL = null; closeSheet(); toast('Đã đăng tin.'); },
  t ? async () => { if (!ask('Xóa tin này?')) return; setD(await api('deleteTt',{ma:t.ma})); TTL = null; closeSheet(); toast('Đã xóa.'); } : null, t ? 'Lưu' : 'Đăng tin');
  const f = $('#f_link').parentNode;
  f.insertAdjacentHTML('beforeend', '<div class="btns" style="margin:8px 0 0"><button class="btn ghost" type="button" onclick="layLink()">Lấy thông tin từ link</button></div>');
}
async function layLink(){
  const url = $('#f_link').value.trim(); if (!url) return toast('Dán đường link trước.');
  if (/facebook\.com|fb\.watch/i.test(url)) $('#f_nguon').value = 'Facebook'; else if (/zalo\.me/i.test(url)) $('#f_nguon').value = 'Zalo';
  try { const r = await api('docLink',{url});
    if (r.tieuDe) $('#f_tieuDe').value = r.tieuDe; if (r.moTa) $('#f_moTa').value = r.moTa; if (r.anh) $('#f_anh').value = r.anh;
    toast(r.tieuDe ? 'Đã lấy thông tin.' : 'Trang này không cho đọc tự động, vui lòng tự nhập tiêu đề.'); } catch(e){}
}

function vPin(){
  const hos = D.ho.filter(h=>h.active), chua = hos.filter(h=>!D.pinMap[h.ma]);
  return `<h2>Cấp mã PIN cho người dân</h2><div class="card"><div class="muted">${hos.length-chua.length}/${hos.length} hộ đã được cấp. Mỗi hộ một mã PIN 6 số. Người dân đăng nhập bằng <b>mã hộ</b> hoặc <b>số điện thoại</b> kèm mã PIN.</div>
    <div class="prog"><i style="width:${hos.length?(hos.length-chua.length)*100/hos.length:0}%"></i></div>
    <div class="btns"><button class="btn" ${chua.length?'':'disabled'} onclick="capLoat()">Cấp PIN cho ${chua.length} hộ chưa có</button></div>
    <p class="muted">Mã PIN chỉ hiện <b>một lần</b> ngay sau khi cấp để in phiếu. Máy chủ chỉ lưu mã băm, không ai xem lại được. Hộ quên mã thì vào chi tiết hộ, bấm “Cấp lại PIN”.</p></div>`;
}
async function capLoat(){ if (!ask('Cấp mã PIN cho tất cả hộ chưa có?')) return; const d = await api('capPinLoat'); setD(d); showPhieu(d.phieu); }
async function capPin(ma){ if (D.pinMap[ma] && !ask('Hộ đã có PIN. Cấp lại sẽ làm mã cũ hết hiệu lực. Tiếp tục?')) return; const d = await api('capPin',{maHo:ma}); setD(d); showPhieu(d.phieu); }
function phieuHtml(list){
  const url = CFG.APP_URL || (location.protocol.startsWith('http') ? location.origin + location.pathname : '');
  return `<div class="slips">${list.map(p=>`<div class="slip"><b>${esc(INFO.TenApp||'')}</b> · ${esc(INFO.TenThon||'')}<br>Hộ: <b>${esc(p.chuHo)}</b> (${esc(p.xom||'')})<br>Mã hộ: <b>${esc(p.maHo)}</b>
    <div class="pin">${esc(p.pin.slice(0,3))} ${esc(p.pin.slice(3))}</div>Mở app${url?': '+esc(url):''} → Đăng nhập → Người dân → nhập mã hộ (hoặc SĐT) và mã PIN. Giữ kín mã PIN.</div>`).join('')}</div>`;
}
function showPhieu(list){
  if (!list || !list.length) return toast('Không có hộ nào cần cấp.');
  window.__phieu = list;
  openSheet('Đã cấp ' + list.length + ' mã PIN', `<p class="muted">⚠ Hãy in hoặc ghi lại ngay. Đóng cửa sổ này sẽ không xem lại được mã PIN.</p>
    <div class="btns"><button class="btn gold" onclick="printHtml(phieuHtml(window.__phieu))">In phiếu</button></div>${phieuHtml(list)}`);
}

function vBaoCao(){
  return `<h2>Báo cáo</h2><div class="card"><div class="row"><select onchange="S.nam=+this.value" aria-label="Năm quỹ">${[D.nam, D.nam-1, D.nam-2].map(y=>`<option ${y===S.nam?'selected':''} value="${y}">Số liệu quỹ năm ${y}</option>`).join('')}</select></div>
    <div class="btns" style="flex-direction:column"><button class="btn gold" onclick="printHtml(baoCaoHtml())">In / lưu PDF báo cáo</button><button class="btn ghost" onclick="openSheet('Xem trước báo cáo', baoCaoHtml())">Xem trước</button><button class="btn ghost" onclick="copyTomTat()">Sao chép tóm tắt (gửi Zalo)</button></div>
    <p class="muted">Khi in, chọn máy in “Lưu dưới dạng PDF” để có file gửi xã.</p></div>`;
}
function baoCaoHtml(){
  const hos = D.ho.filter(h=>h.active), f = fund(S.nam), c = D.cfg, d = new Date();
  const rows = D.xoms.map(x=>[x, counts(hos.filter(h=>h.xom===x))]).concat([['Tổng cộng', counts(hos)]]);
  const cs = []; hos.forEach(h=>h.members.forEach(p=>{ if (p.doiTuong) cs.push([p,h]); }));
  const tot = rows[rows.length-1][1];
  return `<div style="display:flex;justify-content:space-between;gap:10px"><div style="text-align:center"><b>${esc(String(c.TenXa||'').toUpperCase())}</b><br><b>${esc(String(c.TenThon||'').toUpperCase())}</b></div><i>${esc(c.TenThon)}, ngày ${p2(d.getDate())} tháng ${p2(d.getMonth()+1)} năm ${d.getFullYear()}</i></div>
  <h3 style="text-align:center;margin:16px 0 2px">BÁO CÁO</h3><div style="text-align:center;font-weight:700;margin-bottom:12px">Tình hình dân cư và thu, chi quỹ thôn năm ${S.nam}</div>
  <p><b>I. TỔNG HỢP CHUNG</b><br>Toàn thôn có ${tot.ho} hộ, ${tot.nk} nhân khẩu (${tot.nam} nam, ${tot.nu} nữ); ${tot.ngheo} hộ nghèo, ${tot.canNgheo} hộ cận nghèo; ${tot.caoTuoi} người cao tuổi (từ 60 tuổi trở lên); ${tot.treEm} trẻ em (dưới 16 tuổi); ${tot.doiTuong} người thuộc đối tượng chính sách; ${tot.tamVang} người tạm vắng, ${tot.tamTru} người tạm trú.</p>
  <table class="rp"><tr><th>Xóm</th><th>Hộ</th><th>Khẩu</th><th>Nghèo</th><th>Cận nghèo</th><th>Cao tuổi</th><th>Trẻ em</th><th>ĐTCS</th></tr>${rows.map(([x,k],i)=>`<tr${i===rows.length-1?' style="font-weight:700"':''}><td>${esc(x)}</td><td>${k.ho}</td><td>${k.nk}</td><td>${k.ngheo}</td><td>${k.canNgheo}</td><td>${k.caoTuoi}</td><td>${k.treEm}</td><td>${k.doiTuong}</td></tr>`).join('')}</table>
  <p><b>II. HỘ NGHÈO, HỘ CẬN NGHÈO</b></p><table class="rp"><tr><th>TT</th><th>Chủ hộ</th><th>Xóm</th><th>Khẩu</th><th>Diện</th></tr>${hos.filter(h=>h.dien!=='Bình thường').map((h,i)=>`<tr><td>${i+1}</td><td>${esc(h.chuHo)}</td><td>${esc(h.xom)}</td><td>${h.soKhau}</td><td>${esc(h.dien)}</td></tr>`).join('')}</table>
  <p><b>III. ĐỐI TƯỢNG CHÍNH SÁCH (${cs.length} người)</b></p><table class="rp"><tr><th>TT</th><th>Họ tên</th><th>Năm sinh</th><th>Xóm</th><th>Diện</th></tr>${cs.map(([p,h],i)=>`<tr><td>${i+1}</td><td style="text-align:left">${esc(p.hoTen)}</td><td>${p.namSinh||''}</td><td>${esc(h.xom)}</td><td style="text-align:left">${esc(p.doiTuong)}</td></tr>`).join('')}</table>
  <p><b>IV. THU, CHI QUỸ THÔN NĂM ${S.nam}</b><br>Mức đóng ${money(f.muc)} đồng/hộ/năm${f.mien?' (hộ nghèo được miễn)':''}. Tổng thu ${money(f.thuNam)} đồng; tổng chi ${money(f.chiNam)} đồng; tồn quỹ lũy kế ${money(f.ton)} đồng. Đã đóng đủ ${f.daDu}/${f.soPhai} hộ; còn ${f.thieu.length} hộ chưa đủ, tổng còn thiếu ${money(f.tongThieu)} đồng.</p>
  <table class="rp"><tr><th>TT</th><th>Ngày</th><th>Nội dung chi</th><th>Số tiền (đ)</th></tr>${D.chi.filter(x=>+x.nam===S.nam).map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.ngay)}</td><td style="text-align:left">${esc(x.noiDung)}</td><td>${money(x.soTien)}</td></tr>`).join('')}</table>
  <div style="display:flex;justify-content:flex-end;margin-top:20px"><div style="text-align:center;min-width:200px"><b>TRƯỞNG THÔN</b><br><br><br><br><b>${esc(c.TruongThon||'')}</b></div></div>`;
}
function copyTomTat(){
  const hos = D.ho.filter(h=>h.active), c = counts(hos), f = fund(S.nam);
  const txt = `BÁO CÁO NHANH ${String(D.cfg.TenThon).toUpperCase()} (${today()})\n- Số hộ: ${c.ho}; nhân khẩu: ${c.nk} (nam ${c.nam}, nữ ${c.nu})\n- Hộ nghèo: ${c.ngheo}; hộ cận nghèo: ${c.canNgheo}\n- Người cao tuổi (≥60): ${c.caoTuoi}; trẻ em (<16): ${c.treEm}\n- Đối tượng chính sách: ${c.doiTuong}\n- Tạm vắng: ${c.tamVang}; tạm trú: ${c.tamTru}\n- Quỹ thôn năm ${S.nam}: thu ${money(f.thuNam)}đ, chi ${money(f.chiNam)}đ, tồn ${money(f.ton)}đ; ${f.daDu}/${f.soPhai} hộ đã đóng đủ, còn thiếu ${money(f.tongThieu)}đ.`;
  openSheet('Tóm tắt số liệu', `<textarea rows="10" readonly id="tt">${esc(txt)}</textarea><div class="btns"><button class="btn" onclick="copyText()">Sao chép</button></div>`);
}
function formHo(ma){
  const h = ma ? D.hoMap[ma] : null;
  const f = [{k:'chuHo',label:'Họ tên chủ hộ',req:1},{k:'xom',label:'Xóm',type:'select',opts:D.xoms,def:S.xom||D.xoms[0]},{k:'diaChi',label:'Địa chỉ / số nhà'},
    {k:'sdt',label:'Số điện thoại',hint:'Người dân có thể đăng nhập bằng số này.'},{k:'dien',label:'Diện hộ',type:'select',opts:OPT.dien},{k:'trangThai',label:'Trạng thái',type:'select',opts:OPT.trangThai},{k:'ghiChu',label:'Ghi chú',type:'textarea'}];
  if (!h) f.splice(1,0,{k:'ngaySinhChuHo',label:'Năm sinh chủ hộ',ph:'VD 1975',num:1});
  openForm(h ? 'Sửa hộ ' + h.ma : 'Thêm hộ mới', f, h ? {ma:h.ma,chuHo:h.chuHo,xom:h.xom,diaChi:h.diaChi,sdt:h.sdt,dien:h.dien,trangThai:h.trangThai,ghiChu:h.ghiChu,capNhat:h.capNhat} : {},
    async o => { const d = await api('saveHo', o); setD(d); toast('Đã lưu hộ.'); openHo(d.savedHo); },
    h ? async () => { if (!ask('Xóa hẳn hộ ' + h.chuHo + ' cùng nhân khẩu và mã PIN?\nHộ chuyển đi nơi khác thì nên đổi Trạng thái thành “Đã chuyển đi”.')) return; setD(await api('deleteHo',{ma:h.ma})); closeSheet(); toast('Đã xóa hộ.'); } : null);
}
function formNk(p, maHo){
  const h = D.hoMap[maHo];
  openForm(p ? 'Sửa nhân khẩu' : 'Thêm nhân khẩu · hộ ' + (h ? h.chuHo : maHo), [
    {k:'hoTen',label:'Họ và tên',req:1},{k:'ngaySinh',label:'Năm sinh',ph:'VD 1985',num:1,hint:'Chỉ ghi năm sinh. Không thu thập CCCD, ngày tháng sinh đầy đủ.'},
    {k:'quanHe',label:'Quan hệ với chủ hộ',type:'select',opts:OPT.quanHe,def:'Con'},
    {k:'tinhTrang',label:'Tình trạng',type:'select',opts:OPT.tinhTrang},{k:'ghiChu',label:'Ghi chú',type:'textarea'}
  ], p ? {ma:p.ma,maHo:p.maHo,hoTen:p.hoTen,ngaySinh:p.ngaySinh,quanHe:p.quanHe,tinhTrang:p.tinhTrang,ghiChu:p.ghiChu} : {maHo},
    async o => { if (o.ngaySinh && !/^(19|20)\d{2}$/.test(o.ngaySinh)) return toast('Năm sinh gồm 4 chữ số, ví dụ 1985.'); setD(await api('saveNk', o)); toast('Đã lưu nhân khẩu.'); openHo(maHo); },
    p ? async () => { if (!ask('Xóa ' + p.hoTen + ' khỏi sổ?\nNếu đã chuyển đi hoặc đã mất, nên đổi Tình trạng cư trú.')) return; setD(await api('deleteNk',{ma:p.ma})); toast('Đã xóa.'); openHo(maHo); } : null);
}
function formThu(maHo, maPhieu){
  const h = D.hoMap[maHo], t = maPhieu ? D.thu.find(x=>x.ma===maPhieu) : null, r = fund(S.nam).map[maHo];
  const ys = [D.nam+1, D.nam, D.nam-1, D.nam-2].map(String);
  openForm((t?'Sửa phiếu thu':'Ghi thu quỹ') + ' · ' + (h?h.chuHo:maHo), [
    {k:'nam',label:'Năm quỹ',type:'select',opts:ys},{k:'soTien',label:'Số tiền (đồng)',type:'number',req:1},{k:'ngay',label:'Ngày thu'},{k:'nguoi',label:'Người thu'},{k:'ghiChu',label:'Ghi chú'}
  ], t ? Object.assign({}, t, {nam:String(t.nam)}) : {maHo, nam:String(S.nam), soTien:(r&&r.thieu)||D.cfg.MucDongQuy, ngay:today(), nguoi:D.me.hoTen},
    async o => { setD(await api('saveThu', o)); toast('Đã ghi thu ' + money(o.soTien) + 'đ.'); if (S.sub==='quy') closeSheet(); else openHo(maHo); },
    t ? async () => { if (!ask('Xóa phiếu thu này?')) return; setD(await api('deleteThu',{ma:t.ma})); toast('Đã xóa.'); openHo(maHo); } : null);
}
function formChi(ma){
  const c = ma ? D.chi.find(x=>x.ma===ma) : null;
  openForm(c ? 'Sửa khoản chi' : 'Ghi khoản chi', [
    {k:'noiDung',label:'Nội dung chi',req:1},{k:'soTien',label:'Số tiền (đồng)',type:'number',req:1},{k:'nam',label:'Năm quỹ',type:'select',opts:[D.nam+1,D.nam,D.nam-1,D.nam-2].map(String)},
    {k:'ngay',label:'Ngày chi'},{k:'nguoi',label:'Người chi'},{k:'ghiChu',label:'Ghi chú'}
  ], c ? Object.assign({}, c, {nam:String(c.nam)}) : {nam:String(S.nam), ngay:today(), nguoi:D.me.hoTen},
    async o => { setD(await api('saveChi', o)); closeSheet(); toast('Đã lưu khoản chi.'); },
    c ? async () => { if (!ask('Xóa khoản chi này?')) return; setD(await api('deleteChi',{ma:c.ma})); closeSheet(); toast('Đã xóa.'); } : null);
}


/* ---------- 4.1.4: Việc cần xử lý của cán bộ (chuông, Tổng quan, mục Thêm) ---------- */
const tgKey = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\D+(\d{1,2}):(\d{2}))?/); return m ? ((+m[3] * 100 + +m[2]) * 100 + +m[1]) * 10000 + (+m[4] || 0) * 100 + (+m[5] || 0) : 0; };
function vcxDs() {
  if (!D) return [];
  const tv = (D.tv || []).filter(t => t.trangThai !== 'Khóa'), seen = store.get('tvSeen') || 0;
  const tvChua = tv.filter(t => !t.maNK), tvMoi = tvChua.filter(t => tgKey(t.ngayDangKy) > seen);
  const yc = (D.yc || []).filter(y => ['Chờ xác minh', 'Cần bổ sung'].includes(y.trangThai)).length, dl = tv.filter(t => t.dlYeuCau).length;
  const bd = (D.bd || []).filter(b => b.trangThai === 'Chờ xác minh' || b.trangThai === 'Cần bổ sung thông tin').length;
  const duyet = (D.tb || []).filter(t => t.trangThai === 'Chờ duyệt').length;
  return [
    can('cd.xacminh') && ['Người dân mới đăng ký', tvMoi.length, `S.tab='them';S.sub='xm';S.xmTab='tv';closeSheet();render()`, `${tvChua.length} tài khoản chưa xác minh`, 'person'],
    can('cd.xacminh') && ['Đề nghị xác minh công dân', yc, `S.tab='them';S.sub='xm';S.xmTab='yc';closeSheet();render()`, 'Đối chiếu, liên kết hồ sơ', 'shield'],
    can('cd.xacminh') && ['Xin đặt lại mã PIN', dl, `S.tab='them';S.sub='xm';S.xmTab='tv';closeSheet();render()`, 'Người dân quên PIN', 'key'],
    can('pa.xem') && ['Phản ánh mới', D.paMoi || 0, `closeSheet();go('pa',{paLoc:'Mới gửi'})`, 'Lắng nghe', 'chat'],
    can('dl.xacminh') && ['Khai báo, cập nhật chờ xử lý', bd, `S.tab='them';S.sub='bd';closeSheet();render()`, 'Biến động hộ, nhân khẩu', 'family'],
    can('nd.duyet') && ['Nội dung chờ duyệt', duyet, `S.tab='them';S.sub='duyet';closeSheet();render()`, 'Bản tin cán bộ gửi duyệt', 'check']
  ].filter(Boolean);
}
const vcxTong = () => vcxDs().reduce((s, x) => s + x[1], 0);
function vcxHtml(chiCo) {
  const ds = vcxDs().filter(x => !chiCo || x[1]);
  return ds.length ? `<div class="list vcx">${ds.map(([l, n, on, sub, i]) => `<button class="item" onclick="${on}"><span class="av">${ic(i, 20)}</span><span class="t"><b>${esc(l)}</b><small>${esc(sub)}</small></span><span class="n ${n ? '' : 'z'}">${n}</span></button>`).join('')}</div>` : '';
}
function moViecCanXuLy() {
  const h = vcxHtml(false);
  openSheet('Việc cần xử lý', (vcxTong() ? '' : `<p class="muted" style="margin:0 0 10px">Không có việc mới. Mọi thứ đã được xử lý.</p>`) + (h || '<p class="muted">Tài khoản của bạn không có việc cần duyệt.</p>'));
}
function vcxCard() { if (!vcxTong()) return ''; return `<div class="card"><h3>${ic('alert')} Việc cần xử lý</h3>${vcxHtml(true)}</div>`; }
/* 4.1.3: thẻ lượt truy cập app trên Tổng quan (tải riêng, không làm chậm trang) */
let LTC = null, LTC_T = 0;
function luotHtml(l) { if (!l) return '';
  const mx = Math.max(1, ...l.theoNgay.map(x => x.luot));
  return `<div class="card"><h3>${ic('chart')} Lượt truy cập app</h3><div class="stats">${st('Hôm nay', l.homNay, '', '')}${st('7 ngày', l.d7, '', '')}${st('30 ngày', l.d30, '', '')}</div>
    <div class="ltc">${l.theoNgay.map((x, i) => `<span title="${esc(x.ngay)}: ${x.luot} lượt"><i style="height:${Math.round(x.luot / mx * 100)}%"></i>${i % 5 === 4 || i === 29 ? `<small>${esc(x.ngay)}</small>` : ''}</span>`).join('')}</div>
    <p class="muted" style="font-size:12px">Mỗi điện thoại mở app (cài hoặc mở bằng link) tính 1 lượt mỗi ngày. Chỉ đếm số, không ghi thông tin người dùng. Tổng từ ngày bắt đầu đếm: ${l.tong} lượt.</p></div>`; }
function luotCard() {
  if (D.me && D.me.xom || !can('bc.xem')) return '';
  if (!LTC || Date.now() - LTC_T > 120000) { LTC_T = Date.now(); api('luotTruyCap', {}, true).then(l => { LTC = l || { theoNgay: [] , homNay: 0, d7: 0, d30: 0, tong: 0 }; if (l) render(); }).catch(() => { }); }
  return LTC && LTC.theoNgay && LTC.theoNgay.length ? luotHtml(LTC) : '';
}
/* ---------- Tổng quan (dashboard) ---------- */
function vTongQuan() {
  const hos = D.ho.filter(h => h.active), c = counts(hos), f = fund(S.nam);
  const byXom = D.xoms.map(x => { const hs = hos.filter(h => h.xom === x); return { x, n: hs.length, k: hs.reduce((s, h) => s + h.soKhau, 0), vt: hs.filter(h => h.viDo).length }; }).filter(b => b.n || !D.me.xom);
  const mx = Math.max(1, ...byXom.map(b => b.n));
  const coVT = hos.filter(h => h.viDo).length, vtXm = hos.filter(h => h.viDo && h.xacMinhViTri === 'Đã xác minh').length;
  const paN = k => D.pa.filter(p => p.trangThai === k).length, bdCho = D.bd.filter(b => b.trangThai === 'Chờ xác minh' || b.trangThai === 'Cần bổ sung thông tin').length;
  const kichHoat = D.mk.length, pct = hos.length ? Math.round(coVT * 100 / hos.length) : 0;
  return `${D.me.xom ? `<div class="demo">Phạm vi: ${esc(D.me.xom)}</div>` : ''}
  <div class="stats4">
    ${st('Hộ dân', c.ho, 'r', "go('hodan',{hoLoc:'all'})")}${st('Nhân khẩu', c.nk, 'r', "go('nk',{nkLoc:'all'})")}
    ${st('Phản ánh mới', paN('Mới gửi'), paN('Mới gửi') ? 'r' : '', "go('pa',{paLoc:'Mới gửi'})")}${st('Biến động chờ', bdCho, bdCho ? 'r' : '', "go('them',{sub:'bd'})")}
  </div>
  ${vcxCard()}${luotCard()}
  <div class="card"><h3>Lắng nghe: phản ánh</h3><div class="stats">
    ${['Mới gửi', 'Đã tiếp nhận', 'Cần bổ sung thông tin', 'Đã tổng hợp', 'Đã chuyển cơ quan có thẩm quyền'].map(k => st(k.replace(' có thẩm quyền', ''), paN(k), '', `go('pa',{paLoc:${A(k)}})`)).join('')}
  </div></div>
  <div class="card"><h3>Dân cư</h3><div class="stats">
    ${st('Hộ nghèo', c.ngheo, '', "go('hodan',{hoLoc:'ngheo'})")}${st('Cận nghèo', c.canNgheo, '', "go('hodan',{hoLoc:'canngheo'})")}${st('Cao tuổi', c.caoTuoi, '', "go('nk',{nkLoc:'caotuoi'})")}
    ${st('Trẻ em', c.treEm, '', "go('nk',{nkLoc:'treem'})")}${st('Đối tượng CS', c.doiTuong, '', "go('nk',{nkLoc:'doituong'})")}${st('Tạm vắng', c.tamVang, '', "go('nk',{nkLoc:'tamvang'})")}
  </div></div>
  <div class="card"><h3>Hộ theo xóm</h3><div class="bars">${byXom.map(b => `<div class="bar"><em>${b.n}</em><i style="height:${Math.max(4, b.n / mx * 80)}%"></i>${esc(b.x)}</div>`).join('')}</div></div>
  <div class="card" onclick="go('hodan',{hoLoc:'chuavitri'})" style="cursor:pointer"><h3>Số hóa vị trí nhà (${pct}%)</h3>
    <div class="muted">${coVT}/${hos.length} hộ có tọa độ · ${vtXm} đã xác minh · ${hos.length - coVT} chưa có. Bảng Nhà ở riêng (một nhà nhiều hộ) có ở Giai đoạn 2.</div><div class="prog"><i style="width:${pct}%"></i></div>
    <table class="rp" style="margin-top:10px"><tr><th>Xóm</th><th>Hộ</th><th>Có vị trí</th><th>Tỷ lệ</th></tr>${byXom.map(b => `<tr><td>${esc(b.x)}</td><td>${b.n}</td><td>${b.vt}</td><td>${b.n ? Math.round(b.vt * 100 / b.n) : 0}%</td></tr>`).join('')}</table></div>
  <div class="card" onclick="go('them',{sub:'quy'})" style="cursor:pointer"><h3>Quỹ thôn năm ${S.nam}</h3>
    <div class="money"><div><span>Thu</span><b>${money(f.thuNam)}</b></div><div><span>Chi</span><b>${money(f.chiNam)}</b></div><div><span>Tồn quỹ</span><b style="color:var(--red)">${money(f.ton)}</b></div></div></div>
  <div class="card" onclick="go('them',{sub:'kh'})" style="cursor:pointer"><h3>Tài khoản công dân đã kích hoạt</h3><div class="muted">${kichHoat} người đã tự tạo mã PIN · ${D.kh.filter(k => k.trangThai === 'Chưa dùng').length} mã kích hoạt đang chờ dùng</div></div>`;
}

/* ---------- Menu Thêm ---------- */
function vThem() {
  const isAdmin = !!D.me.laSuper;
  const V = { tb: vTbQL, tt: vTtQL, bd: vBdQL, kh: vKichHoat, pin: vPin, bc: vBaoCao, tk: vTkQL, cd: vCaiDat, nky: vNhatKy, quy: vQuy, dd: vDdQL, ti: vTiQL, map: vMap };
  if (S.sub) return `<button class="chip" style="margin-bottom:10px" onclick="S.sub=null;render()">${ic('back', 16)} Quay lại</button>` + V[S.sub]();
  const bdCho = D.bd.filter(b => b.trangThai === 'Chờ xác minh').length;
  const m = [['bd', 'Biến động dân cư', `${bdCho} khai báo chờ xác minh`, 'family'], ['quy', 'Quỹ thôn', 'Thu, chi, đóng góp', 'wallet'], ['tb', 'Thông báo', `${D.tb.length} thông báo`, 'bell'],
    ['tt', 'Tin tức xã', 'Đăng tin từ trang xã, Facebook', 'news'], ['kh', 'Kích hoạt công dân', 'Cấp mã kích hoạt, đặt lại', 'key'], ['bc', 'Báo cáo', 'In, gửi xã', 'print'], ['map', 'Bản đồ số', 'Hộ dân, địa điểm, phản ánh', 'map'], ['dd', 'Địa điểm công cộng', `${(D.dd || []).length} địa điểm trên bản đồ`, 'pin'], ['pin', 'PIN hộ (phiếu cũ)', 'Cách đăng nhập cũ', 'list']];
  if (isAdmin) m.push(['tk', 'Tài khoản, phân quyền', 'Cán bộ thôn, cán bộ xóm', 'users'], ['nky', 'Nhật ký hệ thống', 'Truy cập, thao tác', 'clock'], ['ti', 'Tiện ích trang chủ', 'Bật, tắt, chọn nổi bật', 'star'], ['cd', 'Cấu hình', 'Tên, liên kết, đăng nhập, tọa độ', 'cog']);
  return `<div class="menu">${m.map(([k, l, s, i]) => `<button onclick="S.sub=${A(k)};render()">${ic(i, 24)}<b>${l}</b><small>${esc(s)}</small>${k === 'bd' && bdCho ? `<span class="dot" style="left:auto;right:10px;top:10px">${bdCho}</span>` : ''}</button>`).join('')}</div>
  <div class="card" style="margin-top:12px"><h3>Tài khoản của tôi</h3><div class="kv"><span>Họ tên</span><b>${esc(D.me.hoTen)}</b><span>Đăng nhập</span><b>${esc(D.me.user)}</b><span>Vai trò</span><b>${esc(D.me.vaiTro)}</b>${D.me.xom ? `<span>Phụ trách</span><b>${esc(D.me.xom)}</b>` : ''}</div>${thCtl()}${fsCtl()}
    <div class="btns"><button class="btn ghost" onclick="formDoiMk()">${ic('key')} Đổi mật khẩu</button><button class="btn danger" onclick="logout()">${ic('logout')} Đăng xuất</button></div></div>${installCard()}`;
}

/* ---------- Lắng nghe: tiếp nhận, chuyển phản ánh ---------- */
function vPaQL() {
  const n = k => D.pa.filter(p => p.trangThai === k).length;
  let list = D.pa.filter(p => S.paLoc === 'all' || p.trangThai === S.paLoc).slice().reverse();
  const q = fold(S.q); if (q) list = list.filter(p => fold(p.noiDung + ' ' + p.nguoiGui + ' ' + p.loai + ' ' + p.maHo).includes(q));
  return `${searchBox('Tìm nội dung, người gửi, loại…')}<div class="chips">${OPT.ttPa.map(k => `<button class="chip ${S.paLoc === k ? 'on' : ''}" onclick="S.paLoc=${A(k)};render()">${esc(k.replace(' có thẩm quyền', ''))} (${n(k)})</button>`).join('')}<button class="chip ${S.paLoc === 'all' ? 'on' : ''}" onclick="S.paLoc='all';render()">Tất cả</button></div>
  <div class="list">${list.map(p => `<button class="item" onclick="openPa(${A(p.ma)})" style="align-items:flex-start"><span class="t"><small>${esc(p.ngayGui)} · ${esc(p.loai)}${p.anh ? ' · có ảnh' : ''}${p.viDo ? ' · có vị trí' : ''}</small><b style="white-space:normal">${esc(String(p.noiDung).slice(0, 90))}${String(p.noiDung).length > 90 ? '…' : ''}</b><small>${esc(p.nguoiGui)} · ${esc(p.maHo)}${D.hoMap[p.maHo] ? ' · ' + esc(D.hoMap[p.maHo].xom) : ''}</small></span>
    <span class="tag ${p.trangThai === 'Mới gửi' ? 'r' : p.trangThai === 'Đã chuyển cơ quan có thẩm quyền' ? 'g' : 'w'}">${esc(p.trangThai.replace(' có thẩm quyền', ''))}</span></button>`).join('') || emptyArt('Không có phản ánh ở trạng thái này.')}</div>`;
}
function openPa(ma) {
  const p = D.pa.find(x => x.ma === ma); if (!p) return;
  const h = D.hoMap[p.maHo], ids = String(p.anh || '').split(',').filter(Boolean);
  openSheet('Phản ánh ' + p.ma, `<div class="kv"><span>Ngày gửi</span><b>${esc(p.ngayGui)}</b><span>Loại</span><b>${esc(p.loai)}</b><span>Người gửi</span><b>${esc(p.nguoiGui)}</b>
    <span>Hộ</span><b>${h ? `<a href="#" onclick="event.preventDefault();openHo(${A(h.ma)})" style="color:var(--red)">${esc(h.ma)} · ${esc(h.xom)}</a>` : esc(p.maHo)}</b><span>Điện thoại</span><b>${esc(p.sdt || '—')}</b>
    ${p.viDo ? `<span>Vị trí</span><b><a href="${mapsLink({ lat: p.viDo, lng: p.kinhDo })}" target="_blank" rel="noopener" style="color:var(--red)">Mở bản đồ</a></b>` : ''}</div>
    <div class="card" style="background:var(--card2)"><div class="pre">${esc(p.noiDung)}</div></div>
    ${ids.length ? `<div class="thumbs" id="paAnh">${ids.map(id => `<button type="button" class="ph" onclick="xemAnhPa(${A(id)})">${ic('image')} Xem ảnh</button>`).join('')}</div>` : ''}
    ${paTimeline(p.trangThai)}
    <div class="f"><label for="paTt">Trạng thái tiếp nhận</label><select id="paTt">${OPT.ttPa.map(o => `<option ${o === p.trangThai ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="f"><label for="paCq">Cơ quan được chuyển đến</label><input id="paCq" value="${esc(p.coQuan || '')}" list="dlCq" placeholder="Bắt buộc khi chọn “Đã chuyển…”"><datalist id="dlCq">${['UBND xã', 'Công an xã', 'Ban Chỉ huy Quân sự xã', 'Trạm Y tế xã', 'Điện lực', 'Đơn vị cấp nước'].map(x => `<option value="${x}">`).join('')}</datalist>${p.ngayChuyen ? `<div class="hint">Đã chuyển lúc ${esc(p.ngayChuyen)}</div>` : ''}</div>
    <div class="f"><label for="paTl">Phản hồi cho người gửi</label><textarea id="paTl" rows="3" placeholder="VD: Thôn đã tiếp nhận, đã chuyển UBND xã xem xét.">${esc(p.traLoi)}</textarea></div>
    <div class="f"><label for="paGc">Ghi chú nội bộ (người dân không thấy)</label><textarea id="paGc" rows="2">${esc(p.ghiChuNoiBo || '')}</textarea></div>
    <div class="btns"><button class="btn" onclick="luuPa(${A(p.ma)})">Lưu</button></div>
    <p class="muted">Thôn tiếp nhận, tổng hợp và chuyển; không đánh dấu “đã giải quyết”.</p>
    ${can('pa.xoa') ? `<div class="btns"><button class="btn danger" onclick="xoaPa(${A(p.ma)})">${ic('trash')} Xóa phản ánh</button></div>` : ''}`);
}
async function xemAnhPa(id) { try { const u = await api('xemAnh', { id }); openSheet('Ảnh phản ánh', `<img src="${u}" alt="Ảnh phản ánh" style="width:100%;border-radius:12px">`); } catch (e) { } }
async function luuPa(ma) { try { setD(await api('tiepNhanPa', { ma, trangThai: $('#paTt').value, coQuan: $('#paCq').value, phanHoi: $('#paTl').value, ghiChuNoiBo: $('#paGc').value })); closeSheet(); toast('Đã lưu.'); } catch (e) { } }
async function xoaPa(ma) { if (!ask('Xóa phản ánh này?')) return; setD(await api('deletePa', { ma })); closeSheet(); toast('Đã xóa.'); }

/* ---------- Biến động dân cư (khai báo chờ xác minh) ---------- */
function vBdQL() {
  const n = k => D.bd.filter(b => b.trangThai === k).length;
  const list = D.bd.filter(b => S.bdLoc === 'all' || b.trangThai === S.bdLoc).slice().reverse();
  return `<h2>Biến động dân cư</h2><p class="muted">Khai báo của người dân chỉ ghi vào sổ khi cán bộ đã xác minh. Sau khi xác minh, mở hộ để cập nhật nhân khẩu.</p>
  <div class="chips">${OPT.ttBd.map(k => `<button class="chip ${S.bdLoc === k ? 'on' : ''}" onclick="S.bdLoc=${A(k)};render()">${esc(k)} (${n(k)})</button>`).join('')}<button class="chip ${S.bdLoc === 'all' ? 'on' : ''}" onclick="S.bdLoc='all';render()">Tất cả</button></div>
  <div class="list">${list.map(b => `<button class="item" onclick="openBd(${A(b.ma)})"><span class="t"><b>${esc(b.loai)}${b.hoTen ? ' · ' + esc(b.hoTen) : ''}</b><small>${esc(b.ngayGui)} · ${esc(b.nguoiGui)} · ${esc(b.maHo)}</small></span><span class="tag ${b.trangThai.indexOf('Đã xác minh') === 0 ? 'g' : 'w'}">${esc(b.trangThai)}</span></button>`).join('') || '<div class="empty">Không có khai báo.</div>'}</div>`;
}
function openBd(ma) {
  const b = D.bd.find(x => x.ma === ma); if (!b) return; const h = D.hoMap[b.maHo];
  openSheet('Khai báo ' + b.ma, `<div class="kv"><span>Loại</span><b>${esc(b.loai)}</b><span>Người gửi</span><b>${esc(b.nguoiGui)}</b><span>Hộ</span><b>${h ? esc(h.ma) + ' · ' + esc(h.chuHo) : esc(b.maHo)}</b>
    <span>Họ tên</span><b>${esc(b.hoTen || '—')}</b><span>Ngày sinh</span><b>${esc(b.ngaySinh || '—')}</b><span>Giới tính</span><b>${esc(b.gioiTinh || '—')}</b><span>SĐT</span><b>${esc(b.sdt || '—')}</b></div>
    ${b.noiDung ? `<div class="card" style="background:var(--card2)"><div class="pre">${esc(b.noiDung)}</div></div>` : ''}
    <div class="f"><label for="bdTt">Trạng thái xác minh</label><select id="bdTt">${OPT.ttBd.map(o => `<option ${o === b.trangThai ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
    <div class="f"><label for="bdGc">Ghi chú cho người dân</label><textarea id="bdGc" rows="3">${esc(b.ghiChuCanBo || '')}</textarea></div>
    <div class="btns"><button class="btn" onclick="luuBd(${A(b.ma)})">Lưu</button>${h ? `<button class="btn ghost" onclick="openHo(${A(h.ma)})">${ic('family')} Mở hộ để cập nhật sổ</button>` : ''}</div>`);
}
async function luuBd(ma) { try { setD(await api('xacMinhBd', { ma, trangThai: $('#bdTt').value, ghiChuCanBo: $('#bdGc').value })); closeSheet(); toast('Đã lưu.'); } catch (e) { } }

/* ---------- Kích hoạt tài khoản công dân ---------- */
function vKichHoat() {
  const hos = D.ho.filter(h => h.active), nk = D.nk.filter(p => p.active && p.ho && p.ho.active);
  const da = nk.filter(p => D.mkMap[p.ma]).length, cho = D.kh.filter(k => k.trangThai === 'Chưa dùng').length;
  return `<h2>Kích hoạt tài khoản công dân</h2><div class="card"><div class="kv"><span>Đã kích hoạt</span><b>${da}/${nk.length} người</b><span>Mã chờ dùng</span><b>${cho}</b><span>Chế độ</span><b>${esc(D.cfg.CheDoKichHoat || 'Mã kích hoạt')}</b></div>
    <div class="prog"><i style="width:${nk.length ? da * 100 / nk.length : 0}%"></i></div></div>
  <div class="card"><h3>Quy trình</h3><ol class="muted" style="padding-left:18px;margin:0">
    <li>Người dân đến gặp cán bộ (hoặc cán bộ đến hộ), cán bộ đối chiếu giấy tờ.</li>
    <li>Mở hộ → bấm <b>Cấp mã kích hoạt cho cả hộ</b> (hoặc từng người), in phiếu đưa tận tay.</li>
    <li>Người dân đăng nhập bằng họ tên, ngày sinh, mã kích hoạt, rồi tự tạo mã PIN. Mã dùng một lần, hết hạn sau 30 ngày.</li>
    <li>Quên PIN: mở nhân khẩu → <b>Đặt lại đăng nhập</b> → cấp mã mới.</li></ol></div>
  <button class="btn" onclick="go('hodan',{hoLoc:'all'})">${ic('users')} Chọn hộ để cấp mã</button>`;
}
async function capKh(maNK) { try { const d = await api('capMaKichHoat', { maNK }); setD(d); showPhieuKh(d.phieuKh); } catch (e) { } }
async function capKhHo(maHo) { if (!ask('Cấp mã kích hoạt cho các thành viên từ 14 tuổi chưa kích hoạt của hộ này? Mã cũ chưa dùng sẽ bị thay.')) return; try { const d = await api('capMaKichHoatHo', { maHo }); setD(d); showPhieuKh(d.phieuKh); } catch (e) { } }
function phieuKhHtml(list) {
  const url = appUrl();
  return `<div class="slips">${list.map(p => `<div class="slip"><b>THƯỢNG HÒA NEWS+</b> · ${esc(INFO.TenThon || '')}<br>Họ tên: <b>${esc(p.hoTen)}</b><br>Mã hộ: ${esc(p.maHo)} · ${esc(p.xom || '')}
    <div class="pin">${esc(p.ma)}</div>Mã kích hoạt dùng 1 lần, hết hạn ${esc(p.hetHan)}.<br>Mở app${url ? ': ' + esc(url) : ''} → Cá nhân → nhập họ tên, ngày sinh, mã này → tự tạo mã PIN. Giữ kín phiếu.</div>`).join('')}</div>`;
}
function showPhieuKh(list) {
  window.__phieu = list;
  openSheet('Đã cấp ' + list.length + ' mã kích hoạt', `<p class="muted">Mã chỉ hiện một lần. Hãy in hoặc chép lại ngay, đưa tận tay người được cấp.</p>
    <div class="btns"><button class="btn gold" onclick="printHtml(phieuKhHtml(window.__phieu))">${ic('print')} In phiếu</button></div>${phieuKhHtml(list)}`);
}

/* ---------- Tài khoản, phân quyền (Quản trị) ---------- */
function vTkQL() {
  return `<h2>Tài khoản, phân quyền</h2><button class="btn" onclick="formTk()">${ic('plus')} Thêm tài khoản</button><div class="list" style="margin-top:12px">${D.tk.map(t => `<button class="item" onclick="formTk(${A(t.ma)})"><span class="av ${t.vaiTro === 'Quản trị' ? '' : 'n'}">${esc(initials(t.hoTen))}</span>
    <span class="t"><b>${esc(t.hoTen)}</b><small>${esc(t.ma)} · ${esc(t.vaiTro)}${t.xom ? ' · ' + esc(t.xom) : ''}</small></span>${t.trangThai === 'Khóa' ? '<span class="tag r">Đã khóa</span>' : ''}</button>`).join('')}</div>
    <div class="card" style="margin-top:12px"><div class="muted"><b>Quản trị</b>: toàn quyền, tài khoản, cấu hình, nhật ký. <b>Cán bộ thôn</b>: toàn bộ dân cư, quỹ, thông báo, phản ánh. <b>Cán bộ phụ trách xóm</b>: chỉ hộ, nhân khẩu, phản ánh, biến động của xóm được giao.</div></div>`;
}
function formTk(ma) {
  const t = ma ? D.tk.find(x => x.ma === ma) : null;
  openForm(t ? 'Sửa tài khoản' : 'Thêm tài khoản', [
    { k: 'ma', label: 'Tên đăng nhập', req: 1, ro: !!t, hint: 'Chữ không dấu, số. Có thể dùng số điện thoại.' },
    { k: 'hoTen', label: 'Họ tên', req: 1 }, { k: 'vaiTro', label: 'Vai trò', type: 'select', opts: OPT.vaiTro },
    { k: 'xom', label: 'Xóm phụ trách (với Cán bộ phụ trách xóm)', list: D.xoms, hint: 'Nhiều xóm cách nhau dấu phẩy.' },
    { k: 'matKhau', label: t ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu (ít nhất 8 ký tự)', pw: 1, req: !t },
    { k: 'trangThai', label: 'Trạng thái', type: 'select', opts: ['Hoạt động', 'Khóa'] }
  ], t ? Object.assign({}, t) : { vaiTro: 'Cán bộ thôn' },
    async o => { setD(await api('saveTk', o)); closeSheet(); toast('Đã lưu tài khoản.'); },
    t && t.ma !== D.me.user ? async () => { if (!ask('Xóa tài khoản ' + t.ma + '?')) return; setD(await api('deleteTk', { ma: t.ma })); closeSheet(); toast('Đã xóa.'); } : null);
  if (t && t.ma !== D.me.user) $('#sheetBody').insertAdjacentHTML('beforeend', `<div class="btns"><button class="btn ghost" onclick="thuHoi(${A(t.ma)})">${ic('logout')} Thu hồi mọi phiên đăng nhập</button></div>`);
}
async function thuHoi(ma) { if (!ask('Đăng xuất tài khoản này trên mọi thiết bị?')) return; setD(await api('thuHoiPhien', { ma })); toast('Đã thu hồi phiên.'); }
function formDoiMk() {
  openForm('Đổi mật khẩu', [{ k: 'cu', label: 'Mật khẩu hiện tại', pw: 1, req: 1 }, { k: 'moi', label: 'Mật khẩu mới (ít nhất 8 ký tự)', pw: 1, req: 1 }, { k: 'moi2', label: 'Nhập lại mật khẩu mới', pw: 1, req: 1 }], {},
    async o => { if (o.moi !== o.moi2) return toast('Hai lần nhập không khớp.'); const r = await api('doiMatKhau', { cu: o.cu, moi: o.moi }); SES.token = r.token; sesSet(SES); closeSheet(); toast('Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.'); });
}

/* ---------- Nhật ký hệ thống (Quản trị) ---------- */
let NKY = null;
function vNhatKy() {
  if (!NKY) { api('xemNhatKy', { n: 300 }, true).then(d => { NKY = d; render(); }).catch(() => { NKY = []; render(); }); return '<div class="empty">Đang tải…</div>'; }
  return `<h2>Nhật ký hệ thống</h2><p class="muted">300 sự kiện gần nhất: đăng nhập, thao tác dữ liệu, cấp mã, lần bị từ chối. Không ghi nội dung cá nhân.</p>
  <div class="btns"><button class="btn ghost" onclick="NKY=null;render()">${ic('clock')} Tải lại</button></div>
  <div class="scroll"><table class="rp"><tr><th>Thời gian</th><th>Người</th><th>Hành động</th><th>Đối tượng</th><th>Kết quả</th></tr>${NKY.map(l => `<tr><td>${esc(l.thoiGian)}</td><td>${esc(l.nguoi)}<br><small class="muted">${esc(l.vaiTro)}</small></td><td>${esc(l.hanhDong)}</td><td>${esc(l.doiTuong)}</td><td>${esc(l.ketQua)}</td></tr>`).join('')}</table></div>`;
}

/* ---------- Cấu hình (Quản trị) ---------- */
function vCaiDat() {
  const c = D.cfg, K = [['TenApp', 'Tên app'], ['Slogan', 'Khẩu hiệu'], ['TenThon', 'Thôn'], ['TenXa', 'Xã'], ['TruongThon', 'Cán bộ liên hệ'], ['SdtLienHe', 'SĐT liên hệ'], ['DanhSachXom', 'Các xóm'],
    ['MucDongQuy', 'Mức đóng góp'], ['NamQuy', 'Năm quỹ'], ['DuongDayNong', 'Đường dây nóng'], ['LinkZalo', 'Nhóm Zalo'], ['LinkFacebook', 'Facebook'], ['LinkWebXa', 'Trang tin xã'], ['RssTinTuc', 'RSS tin xã'], ['LinkDichVuCong', 'Dịch vụ công']];
  return `<h2>Cấu hình</h2><div class="card"><div class="kv">${K.map(([k, l]) => `<span>${l}</span><b style="overflow-wrap:anywhere;font-weight:600">${esc(k === 'MucDongQuy' ? money(c[k]) + 'đ/hộ/năm' : c[k] || '—')}</b>`).join('')}</div>
    <button class="btn ghost" onclick="formCfg()">${ic('edit')} Sửa cấu hình</button></div>`;
}
function formCfg() {
  openForm('Cấu hình', [
    { k: 'TenApp', label: 'Tên app', req: 1 }, { k: 'Slogan', label: 'Khẩu hiệu' }, { k: 'TenThon', label: 'Tên thôn', req: 1 }, { k: 'TenXa', label: 'Tên xã' },
    { k: 'TruongThon', label: 'Cán bộ liên hệ' }, { k: 'SdtLienHe', label: 'Số điện thoại liên hệ' },
    { k: 'DanhSachXom', label: 'Các xóm (cách nhau dấu phẩy)', hint: 'Đổi tên xóm ở đây không tự đổi xóm của các hộ đã nhập.' },
    { k: 'MucDongQuy', label: 'Mức đóng góp quỹ (đồng/hộ/năm)', type: 'number' }, { k: 'NamQuy', label: 'Năm quỹ đang theo dõi' },
    { k: 'MienQuyHoNgheo', label: 'Hộ nghèo được miễn đóng góp', type: 'select', opts: ['Có', 'Không'] },
    { k: 'DuongDayNong', label: 'Danh bạ, đường dây nóng', type: 'textarea', rows: 3, hint: 'Mỗi mục “Tên|Số điện thoại”, cách nhau dấu chấm phẩy.' },
    { k: 'LinkZalo', label: 'Link nhóm Zalo thôn' }, { k: 'LinkFacebook', label: 'Link Facebook thôn' }, { k: 'LinkWebXa', label: 'Link trang thông tin xã' },
    { k: 'RssTinTuc', label: 'Link RSS trang tin xã (nếu có)' }, { k: 'LinkDichVuCong', label: 'Link Cổng Dịch vụ công quốc gia (Hướng dẫn dịch vụ công)' },
    { k: 'ViDoThon', label: 'Vĩ độ trung tâm thôn', hint: 'Dùng cho bản đồ và thời tiết. Trên Google Maps nhấn giữ vị trí nhà văn hóa thôn, sao chép số đầu.' }, { k: 'KinhDoThon', label: 'Kinh độ trung tâm thôn' }
  ], Object.assign({}, D.cfg), async o => { o.NamQuy = +o.NamQuy || D.nam; S.nam = o.NamQuy; setD(await api('saveCfg', o)); closeSheet(); toast('Đã lưu cấu hình.'); });
}

/* ---------- Hộ, nhân khẩu (cán bộ) ---------- */
function openHo(ma) {
  const h = D.hoMap[ma]; if (!h) return;
  const r = fund(S.nam).map[ma], pin = D.pinMap[ma];
  const thus = D.thu.filter(t => t.maHo === ma).sort((a, b) => (+b.nam) - (+a.nam) || dkey(b.ngay) - dkey(a.ngay));
  const khTag = p => D.mkMap[p.ma] ? '<span class="tag g">Đã kích hoạt</span>' : (D.khMap[p.ma] && D.khMap[p.ma].trangThai === 'Chưa dùng' ? '<span class="tag w">Có mã chờ</span>' : '');
  openSheet('Hộ ' + h.chuHo, `<div class="kv"><span>Mã hộ</span><b>${esc(h.ma)}</b><span>Xóm</span><b>${esc(h.xom || '—')}</b><span>Địa chỉ</span><b>${esc(h.diaChi || '—')}</b>
    <span>Điện thoại</span><b>${esc(h.sdt || '—')}</b><span>Diện hộ</span><b>${esc(h.dien)}</b><span>Trạng thái</span><b>${esc(h.trangThai)}</b>
    ${h.ghiChu ? `<span>Ghi chú</span><b>${esc(h.ghiChu)}</b>` : ''}${r ? `<span>Quỹ ${S.nam}</span><b>${r.phai === 0 ? 'Được miễn' : r.thieu ? 'Chưa đóng đủ (' + money(r.da) + 'đ)' : 'Đã đóng'}</b>` : ''}</div>
    <div class="sec">Vị trí nhà</div>${viTriHtml(h.viDo ? { lat: +h.viDo, lng: +h.kinhDo, nguon: h.nguonViTri, xacMinh: h.xacMinhViTri, acc: h.doChinhXac } : null, true)}
    <div class="btns"><button class="btn ghost" onclick="viTriSheet(${A(ma)})">${ic('pin')} ${h.viDo ? 'Cập nhật' : 'Thêm'} vị trí</button>${h.viDo && h.xacMinhViTri !== 'Đã xác minh' ? `<button class="btn ghost" onclick="xacMinhVT(${A(ma)})">${ic('check')} Xác minh vị trí</button>` : ''}</div>
    <div class="sec">Nhân khẩu (${h.soKhau}${h.all.length > h.soKhau ? ' / ' + h.all.length + ' người trong sổ' : ''})</div>
    ${h.all.map(p => `<button class="mem" onclick="openNk(${A(p.ma)})"><span class="av n" style="width:36px;height:36px">${p.tuoi == null ? '?' : p.tuoi}</span><span class="t"><b>${esc(p.hoTen)}</b> <small>· ${esc(p.quanHe || '')}</small><br>
      <small>Năm sinh ${esc(p.ngaySinh || '?')}</small>${p.doiTuong ? `<br><small style="color:var(--ok)">${esc(p.doiTuong)}</small>` : ''}</span>${khTag(p)}${p.tinhTrang !== 'Thường trú' ? `<span class="tag ${p.active ? 'w' : ''}">${esc(p.tinhTrang)}</span>` : ''}</button>`).join('')}
    <div class="btns"><button class="btn ghost" onclick="formNk(null,${A(ma)})">${ic('plus')} Thêm nhân khẩu</button>${INFO.tachBiet ? '' : `<button class="btn gold" onclick="capKhHo(${A(ma)})">${ic('key')} Cấp mã kích hoạt cho cả hộ</button>`}</div>
    <div class="btns"><button class="btn ghost" onclick="formThu(${A(ma)})">${ic('wallet')} Ghi đóng góp</button>${INFO.tachBiet ? '' : `<button class="btn ghost" onclick="capPin(${A(ma)})">${pin ? 'Cấp lại PIN hộ' : 'Cấp PIN hộ (phiếu cũ)'}</button>`}</div>
    ${thus.length ? `<div class="sec">Lịch sử đóng góp</div>${thus.map(t => `<button class="mem" onclick="formThu(${A(ma)},${A(t.ma)})"><span class="t">Năm ${esc(t.nam)} · ${esc(t.ngay)}<br><small>${esc(t.nguoi || '')} ${esc(t.ghiChu || '')}</small></span><b>${money(t.soTien)}</b></button>`).join('')}` : ''}
    <div class="btns"><button class="btn" onclick="formHo(${A(ma)})">${ic('edit')} Sửa thông tin hộ</button></div>`);
}
async function xacMinhVT(ma) { try { setD(await api('xacMinhViTri', { maHo: ma })); toast('Đã xác minh vị trí.'); openHo(ma); } catch (e) { } }
function openNk(ma) {
  const p = D.nk.find(x => x.ma === ma); if (!p) return; formNk(p, p.maHo); if (INFO.tachBiet) return;   // 4.1: người dân dùng tài khoản thành viên, không cấp mã từ hồ sơ nội bộ
  const mk = D.mkMap[ma], kh = D.khMap[ma];
  const tt = mk && mk.trangThai === 'Khóa' ? '<b style="color:var(--red)">đang tạm khóa</b>' : mk ? 'đã kích hoạt, tự tạo mã PIN ngày ' + esc(mk.ngayDat) + (mk.dangNhapCuoi ? ', đăng nhập gần nhất ' + esc(mk.dangNhapCuoi) : '') : kh && kh.trangThai === 'Chưa dùng' ? 'có mã kích hoạt chờ dùng (cấp ' + esc(kh.ngayCap) + ')' : 'chưa kích hoạt';
  $('#sheetBody').insertAdjacentHTML('afterbegin', `<div class="card" style="background:var(--card2)"><b>Tài khoản app:</b> ${tt}
    <div class="btns"><button class="btn gold" onclick="capKh(${A(ma)})">${ic('key')} Cấp mã kích hoạt</button>${mk || kh ? `<button class="btn ghost" onclick="datLaiDN(${A(ma)})">Đặt lại đăng nhập</button>` : ''}${mk && can('cd.xacminh') ? `<button class="btn ghost" onclick="khoaCD(${A(ma)},${mk.trangThai === 'Khóa' ? 0 : 1})">${mk.trangThai === 'Khóa' ? 'Mở khóa tài khoản' : 'Tạm khóa tài khoản'}</button>` : ''}${/•/.test(p.cccd || '') && can('dl.xemcccd') ? `<button class="btn ghost" onclick="xemCC(${A(ma)})">Xem đủ số CCCD</button>` : ''}</div></div>`);
}
async function khoaCD(ma, khoa) { const lyDo = khoa ? prompt('Lý do tạm khóa (ghi nhật ký):') : ''; if (khoa && !lyDo) return; setD(await api('khoaTaiKhoanCD', { maNK: ma, khoa: !!khoa, lyDo })); toast(khoa ? 'Đã tạm khóa, phiên đăng nhập bị thu hồi.' : 'Đã mở khóa.'); openNk(ma); }
async function datLaiDN(ma) { if (!ask('Xóa mã PIN và mã kích hoạt của người này? Mọi phiên đăng nhập của họ bị thu hồi. Sau đó cấp mã kích hoạt mới.')) return; setD(await api('datLaiDangNhap', { maNK: ma })); toast('Đã đặt lại. Hãy cấp mã kích hoạt mới.'); openNk(ma); }
