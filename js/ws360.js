/* ====================================================================
   THƯỢNG HÒA NEWS+ · KHÔNG GIAN LÀM VIỆC 360 (3.0) — phía cán bộ, điện thoại và máy tính
   Trung tâm dữ liệu sống · Chất lượng dữ liệu · Xác minh công dân · Nhập/xuất dữ liệu · Lịch sử, hoàn tác
   Quy trình khai báo 7 trạng thái · Khảo sát thực địa · Vai trò, phân quyền · Xác thực 2 lớp
   Bảng dữ liệu (máy tính) · Kiểm tra hệ thống · QR truy cập · Hướng dẫn cài đặt
   Tệp này nạp sau officer.js: một số hàm cùng tên ở officer.js được thay bằng bản 3.0.
   ==================================================================== */
let LD = null, QL = null;
const stat = (n, l, cls) => `<div class="stat ${cls || ''}"><b>${typeof n === 'number' ? n.toLocaleString('vi-VN') : esc(n)}</b><span>${esc(l)}</span></div>`;
const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;

/* ---------------- Menu "Thêm" theo quyền ---------------- */
function vThem() {
  const V = { tb: vTbQL, tt: vTtQL, bd: vBdQL, kh: vKichHoat, pin: vPin, bc: vBaoCao, tk: vTkQL, cd: vCaiDat, nky: vNhatKy, quy: vQuy, dd: vDdQL, ti: vTiQL, map: vMap,
    ld: vDuLieuSong, cl: vChatLuong, xm: vXacMinhCD, nhap: vNhapDL, bang: vBangDL, mfa: vMfa, kt: vKiemTra, qr: vQRTruyCap,
    hnql: vHnQL, tcql: vTcQL, gmql: vGmQL, skql: vSkQL, duyet: vDuyet,
    hop: typeof vHopThu === 'function' ? vHopThu : null, nv: typeof vNhiemVu === 'function' ? vNhiemVu : null, ai: typeof vAICenter === 'function' ? vAICenter : null };
  const V4 = typeof v4Sub === 'function' && v4Sub(S.sub); if (V4) V[S.sub] = V4;
  if (S.sub && V[S.sub]) return `<button class="chip" style="margin-bottom:10px" onclick="S.sub=null;render()">${ic('back', 16)} Quay lại</button>` + V[S.sub]();
  const nhom = [
    ['Dữ liệu sống 360', [['ld', 'Trung tâm dữ liệu sống', 'Tiến độ, số liệu thật', 'chart', 'bc.xem'], ['cl', 'Chất lượng dữ liệu', 'Thiếu, trùng, chưa rà soát', 'alert', 'dl.xem'],
      ['bd', 'Khai báo, cập nhật', `${(D.bd || []).filter(b => !['Đã cập nhật', 'Không chấp nhận'].includes(b.trangThai)).length} đang xử lý`, 'family', 'dl.xacminh'],
      ['xm', 'Tài khoản người dân', `${(D.yc || []).filter(y => ['Chờ xác minh', 'Cần bổ sung'].includes(y.trangThai)).length} đề nghị chờ`, 'shield', 'cd.xacminh'],
      ...(INFO.tachBiet ? [] : [['kh', 'Mã kích hoạt, QR', 'Cấp, in, thu hồi', 'key', 'cd.xacminh']]), ['nhap', 'Nhập, xuất dữ liệu', 'Excel/CSV, lô nhập, hoàn tác', 'upload', 'dl.nhap'],
      ['bang', 'Bảng dữ liệu dân cư', 'Tìm, lọc, sắp xếp (máy tính)', 'table', 'dl.xem'], ['map', 'Bản đồ số', 'Hộ dân, địa điểm, khảo sát', 'map', 'bd.xemho'], ['dd', 'Địa điểm công cộng', `${(D.dd || []).length} địa điểm`, 'pin', 'bd.sua']]],
    ['Thượng Hòa Copilot', [['hop', 'Hộp thư 360', 'Tiếp nhận, đọc văn bản, tạo nội dung', 'inbox', 'ht.dung'], ['nv', 'Giao việc', 'Nhiệm vụ, tiến độ, quá hạn', 'task', null], ['ai', 'Trung tâm AI', 'Bật/tắt, hạn mức, khóa API', 'bot', 'ai.quanly']]],
    ['Truyền thông, cộng đồng', [['tb', 'Thông báo', `${(D.tb || []).length} thông báo`, 'bell', 'nd.dang'], ['hnql', 'Hôm nay cần biết', 'Thông tin thiết thực', 'sun', 'nd.dang'],
      ['skql', 'Sự kiện, lịch', 'Lịch cộng đồng', 'calendar', 'nd.dang'], ['gmql', 'Giấy mời', 'Tạo, gửi, thống kê', 'mail', 'gm.gui'], ['duyet', 'Duyệt nội dung', 'Chờ duyệt, độ tươi', 'check', 'nd.dang'],
      ['tt', 'Tin tức xã', 'Đăng tin từ trang xã', 'news', 'nd.dang'], ['tcql', 'Tổ chức và nhân sự', 'Bộ máy, chức danh, nhiệm kỳ', 'users', 'tc.sua']]],
    ...(typeof NHOM4 !== 'undefined' ? NHOM4 : []),
    ['Nghiệp vụ', [['quy', 'Quỹ thôn', 'Thu, chi, đóng góp', 'wallet', 'quy.xem'], ['bc', 'Báo cáo', 'In, gửi xã', 'print', 'bc.xem'], ...(INFO.tachBiet ? [] : [['pin', 'PIN hộ (phiếu cũ)', 'Cách đăng nhập cũ', 'list', 'cd.xacminh']])]],
    ['Quản trị hệ thống', [['tk', 'Tài khoản, phân quyền', 'Vai trò, quyền, xóm, thời hạn', 'users', 'tk.quanly'], ['kt', 'Kiểm tra hệ thống', 'Kết nối, bảo mật, sao lưu', 'shield', null],
      ['nky', 'Nhật ký hệ thống', 'Truy cập, thao tác', 'clock', 'nky.xem'], ['ti', 'Tiện ích trang chủ', 'Bật, tắt, nổi bật', 'star', 'cfg.sua'], ['cd', 'Cấu hình', 'Địa phương, liên kết, tọa độ', 'cog', 'cfg.sua'], ['qr', 'QR truy cập, cài đặt', 'In poster, hướng dẫn', 'qr', null]]]
  ];
  // 4.1.4: đưa các mục cần duyệt, tài khoản, xem như người dân lên đầu cho dễ tìm
  const dem = { xm: (() => { const x = vcxDs(); return x.filter(y => /đăng ký|xác minh|PIN/.test(y[0])).reduce((a, y) => a + y[1], 0); })(), bd: ((vcxDs().find(y => /^Khai báo/.test(y[0])) || [])[1]) || 0, duyet: ((vcxDs().find(y => /duyệt/.test(y[0])) || [])[1]) || 0 };
  for (let i = 0; i < nhom.length; i++) nhom[i] = [nhom[i][0], nhom[i][1].slice()];
  const lay = k => { for (const g of nhom) { const i = g[1].findIndex(x => x[0] === k); if (i >= 0) return g[1].splice(i, 1)[0]; } return null; };
  const dau = [['Cần duyệt, xử lý', ['xm', 'bd', 'duyet']], ['Tài khoản', ['tk', 'kh', 'mfa']], ['Xem như người dân', ['_xemcd']]]
    .map(([t, ks]) => [t, ks.map(lay).filter(Boolean)]).filter(g => g[1].length);
  nhom.unshift(...dau); for (let i = nhom.length - 1; i >= 0; i--) if (!nhom[i][1].length) nhom.splice(i, 1);
  return nhom.map(([t, items]) => { const it = items.filter(x => !x[4] || can(x[4])); return it.length ? `<h2>${esc(t)}</h2><div class="menu">${it.map(([k, l, s, i]) => `<button onclick="S.sub=${A(k)};render()">${ic(i, 24)}<b>${l}</b><small>${esc(s)}</small>${dem[k] ? `<span class="mbadge">${dem[k]}</span>` : ''}</button>`).join('')}</div>` : ''; }).join('') +
  `<div class="card" style="margin-top:14px"><h3>Tài khoản của tôi</h3><div class="kv"><span>Họ tên</span><b>${esc(D.me.hoTen)}</b><span>Đăng nhập</span><b>${esc(D.me.user)}</b><span>Vai trò</span><b>${esc(D.me.vaiTro)}</b>${D.me.xom ? `<span>Phạm vi</span><b>${esc(D.me.xom)}</b>` : ''}<span>Xác thực 2 lớp</span><b>${D.me.mfa ? 'Đã bật' : 'Chưa bật'}</b></div>${thCtl()}${fsCtl()}
    <div class="btns"><button class="btn ghost" onclick="S.sub='mfa';render()">${ic('shield')} Xác thực 2 lớp</button><button class="btn ghost" onclick="formDoiMk()">${ic('key')} Đổi mật khẩu</button><button class="btn danger" onclick="logout()">${ic('logout')} Đăng xuất</button></div>
    <p class="muted">Phiên tự khóa sau ${esc((D.cfg && D.cfg.KhoaPhienCanBo) || 15)} phút không thao tác. Trên máy tính dùng chung, luôn đăng xuất khi rời máy.</p></div>${installCard()}`;
}

/* ---------------- Trung tâm dữ liệu sống ---------------- */
function vDuLieuSong() {
  if (!LD) { api('trungTamDuLieu', {}, true).then(d => { LD = d; render(); }).catch(() => { }); return skel(4); }
  const L = LD;
  return `<div class="hero"><small>Dữ liệu sống 360</small><b>Trung tâm dữ liệu sống</b><span>Mọi số liệu tính trực tiếp từ hệ thống lúc ${esc(L.tinhLuc)}${D.me.xom ? ', trong phạm vi ' + esc(D.me.xom) : ''}.</span></div>
  <div class="btns"><button class="btn ghost sm" onclick="LD=null;render()">${ic('refresh')} Tính lại</button></div>
  <div class="stats4">${stat(L.tongNha, 'Nhà')}${stat(L.tongHo, 'Hộ')}${stat(L.tongNK, 'Nhân khẩu')}${stat(L.capNhatHomNay, 'Cập nhật hôm nay', 'r')}</div>
  <div class="card"><h3>${ic('chart')} Tiến độ số hóa</h3>
    ${[['Nhà có GPS', L.nhaGPS, L.tongNha], ['Hộ đã rà soát (' + L.chuKy + ' ngày)', L.hoRaSoat, L.tongHo], ['Hộ có người đã kích hoạt', L.hoKichHoat, L.tongHo], ['Công dân đã xác minh tài khoản', L.cdXacMinh, L.tongNK]]
      .map(([t, a, b]) => `<div class="mem"><span class="t">${t}<div class="prog"><i style="width:${pct(a, b)}%"></i></div></span><b>${a}/${b} · ${pct(a, b)}%</b></div>`).join('')}</div>
  <div class="stats4">${stat(L.soTV, 'Tài khoản thành viên')}${stat(L.ycXacMinh, 'Chờ xác minh', L.ycXacMinh ? 'r' : '')}${stat(L.ycCapNhat, 'Yêu cầu cập nhật', L.ycCapNhat ? 'r' : '')}${stat(L.bienDong30, 'Biến động 30 ngày')}</div>
  ${L.luot ? `<div class="card"><h3>${ic('chart')} Lượt truy cập app</h3><div class="stats">${stat(L.luot.homNay, 'Hôm nay')}${stat(L.luot.d7, '7 ngày')}${stat(L.luot.d30, '30 ngày')}</div>
    <div class="ltc">${(() => { const mx = Math.max(1, ...L.luot.theoNgay.map(x => x.luot)); return L.luot.theoNgay.map((x, i) => `<span title="${esc(x.ngay)}: ${x.luot} lượt"><i style="height:${Math.round(x.luot / mx * 100)}%"></i>${i % 5 === 4 || i === 29 ? `<small>${esc(x.ngay)}</small>` : ''}</span>`).join(''); })()}</div>
    <p class="muted" style="font-size:12px">Mỗi điện thoại mở app được tính 1 lượt mỗi ngày, kể cả người không đăng nhập. Chỉ đếm số, không ghi tên, số điện thoại hay địa chỉ IP. Tính từ ngày cài bản 4.1.3; tổng cộng ${L.luot.tong} lượt.</p></div>` : ''}
  ${L.taiKhoan ? `<div class="card"><h3>${ic('key')} Tài khoản công dân</h3><div class="stats">${stat(L.taiKhoan.chuaKichHoat, 'Chưa kích hoạt')}${stat(L.taiKhoan.choXacMinh, 'Chờ xác minh', L.taiKhoan.choXacMinh ? 'r' : '')}${stat(L.taiKhoan.daXacMinh, 'Đã xác minh')}</div><div class="stats">${stat(L.taiKhoan.hoatDong30, 'Hoạt động (30 ngày)')}${stat(L.taiKhoan.canCapNhat, 'Cần cập nhật')}${stat(L.taiKhoan.tamKhoa, 'Tạm khóa')}</div></div>` : ''}
  <div class="card"><h3>${ic('alert')} Cần xử lý</h3><div class="stats">${stat(L.hsThieu, 'Hồ sơ thiếu')}${stat(L.nghiTrung, 'Nghi trùng')}${stat(L.hsCanRaSoat, 'Cần rà soát')}</div>
    <div class="btns"><button class="btn ghost" onclick="S.sub='cl';render()">${ic('alert')} Mở danh sách chất lượng dữ liệu</button></div></div>
  <div class="card"><h3>${ic('users')} Tiến độ từng xóm</h3><div class="scroll"><table class="rp"><tr><th>Xóm</th><th>Hộ</th><th>GPS</th><th>Rà soát</th><th>Kích hoạt</th></tr>
    ${L.perXom.map(x => `<tr><td>${esc(x.xom)}</td><td>${x.ho}</td><td>${pct(x.gps, x.ho)}%</td><td>${pct(x.raSoat, x.ho)}%</td><td>${pct(x.kichHoat, x.ho)}%</td></tr>`).join('')}</table></div></div>
  <div class="card"><h3>${ic('person')} Tiến độ từng cán bộ (30 ngày)</h3>${L.perCb.length ? L.perCb.map(x => `<div class="mem"><span class="t">${esc(x.nguoi)}</span><b>${x.capNhat30} cập nhật${x.homNay ? ' · ' + x.homNay + ' hôm nay' : ''}</b></div>`).join('') : '<p class="muted">Chưa có cập nhật trong 30 ngày.</p>'}
    <p class="muted">Số liệu chỉ để theo dõi tiến độ nội bộ, không phải kết quả đánh giá cán bộ chính thức.</p></div>
  <p class="muted">Cập nhật gần nhất: ${esc(L.ganNhat || 'chưa có')}.</p>`;
}

/* ---------------- Chất lượng dữ liệu ---------------- */
const QL_NHOM = [['thieu', 'Thiếu thông tin'], ['nghiTrung', 'Nghi trùng'], ['chuaGPS', 'Nhà chưa có GPS'], ['lauChuaRaSoat', 'Chưa rà soát'], ['chuaXacMinh', 'Chưa có tài khoản xác minh'], ['khongNhatQuan', 'Không nhất quán'], ['tonDong', 'Tồn đọng']];
function vChatLuong() {
  if (!QL) { api('chatLuongDuLieu', {}, true).then(d => { QL = d; render(); }).catch(() => { }); return skel(4); }
  const k = S.qlNhom || 'thieu', list = QL[k] || [];
  return `<div class="hero"><small>Bộ kiểm tra quy tắc nội bộ</small><b>Chất lượng dữ liệu</b><span>Chỉ đề xuất. Hệ thống không tự xóa, không tự hợp nhất hồ sơ. Chu kỳ rà soát: hộ ${QL.chuKy.ho} ngày, nhân khẩu ${QL.chuKy.nk} ngày.</span></div>
  <div class="chips">${QL_NHOM.map(([x, l]) => `<button class="chip ${k === x ? 'on' : ''}" onclick="S.qlNhom='${x}';render()">${l} (${(QL[x] || []).length})</button>`).join('')}</div>
  <div class="btns">${can('nv.giao') && list.length ? `<button class="btn ghost sm" onclick="taoNvTuQL()">${ic('task')} Giao việc rà soát danh sách này</button>` : ''}<button class="btn ghost sm" onclick="QL=null;render()">${ic('refresh')} Kiểm tra lại</button></div>
  <div class="list">${list.length ? list.slice(0, 200).map(x => `<button class="item" onclick="${D.hoMap && D.hoMap[x.maHo] ? `openHo(${A(x.maHo)})` : ''}"><span class="t"><b>${esc(x.ten || x.ma)}</b><small>${esc(x.moTa)} · ${esc(x.ma)}</small></span>${ic('chev', 18)}</button>`).join('') + (list.length > 200 ? `<p class="muted">Hiển thị 200/${list.length}.</p>` : '') : emptyArt('Không có mục nào. Tốt!')}</div>`;
}
async function taoNvTuQL() {
  const k = S.qlNhom || 'thieu', l = (QL_NHOM.find(x => x[0] === k) || [0, ''])[1], list = QL[k] || [];
  try { await api('saveNhiemVu', { tieuDe: 'Rà soát: ' + l + ' (' + list.length + ' mục)', nhom: k === 'chuaGPS' ? 'Khảo sát GPS' : k === 'chuaXacMinh' ? 'Xác minh công dân' : 'Rà soát dữ liệu',
    moTa: 'Từ bộ kiểm tra chất lượng dữ liệu ' + now() + '. Mã: ' + list.slice(0, 60).map(x => x.ma).join(', ') + (list.length > 60 ? '…' : '') }); toast('Đã tạo nhiệm vụ (chưa phân công). Mở Giao việc để giao người.'); } catch (e) { }
}
const now = () => new Date().toLocaleString('vi-VN');

/* ---------------- Quy trình khai báo 7 trạng thái ---------------- */
const BD_DONG = ['Đã cập nhật', 'Không chấp nhận'];
function vBdQL() {
  const loc = S.bdLoc2 || 'dang', list = (D.bd || []).filter(b => loc === 'all' || (loc === 'dang' ? !BD_DONG.includes(b.trangThai) : b.trangThai === loc)).slice().reverse();
  return `<div class="hero"><small>Khai báo → Tiếp nhận → Phân công → Kiểm tra → Xác minh → Cập nhật → Thông báo</small><b>Khai báo, cập nhật dữ liệu</b><span>Quy trình cập nhật dữ liệu nội bộ của thôn; không thay thế thủ tục cư trú.</span></div>
  <div class="chips"><button class="chip ${loc === 'dang' ? 'on' : ''}" onclick="S.bdLoc2='dang';render()">Đang xử lý</button>${OPT.ttBd.map(t => `<button class="chip ${loc === t ? 'on' : ''}" onclick="S.bdLoc2=${A(t)};render()">${esc(t)} (${(D.bd || []).filter(b => b.trangThai === t).length})</button>`).join('')}<button class="chip ${loc === 'all' ? 'on' : ''}" onclick="S.bdLoc2='all';render()">Tất cả</button></div>
  <div class="list">${list.length ? list.map(b => `<button class="item" onclick="openBd(${A(b.ma)})"><span class="t"><b>${esc(b.loai)}${b.hoTen ? ' · ' + esc(b.hoTen) : ''}</b><small>${esc(b.ngayGui)} · ${esc(b.maHo)}${b.canBoPhuTrach ? ' · giao ' + esc(b.canBoPhuTrach) : ''}</small></span><span class="tag ${b.trangThai === 'Đã cập nhật' ? 'g' : b.trangThai === 'Không chấp nhận' ? 'r' : 'w'}">${esc(b.trangThai)}</span></button>`).join('') : emptyArt('Không có khai báo.')}</div>`;
}
function openBd(ma) {
  const b = D.bd.find(x => x.ma === ma); if (!b) return; const h = D.hoMap[b.maHo] || {};
  const mem = (h.members || []).map(p => [p.ma, p.hoTen + ' (' + (p.quanHe || '') + ')']);
  const them = ['Sinh con', 'Chuyển đến'].includes(b.loai), bot = ['Chuyển đi', 'Qua đời'].includes(b.loai), dc = b.loai === 'Đề nghị cập nhật địa chỉ';
  openSheet('Khai báo ' + b.ma, `<div class="kv"><span>Loại</span><b>${esc(b.loai)}</b><span>Hộ</span><b><a href="#" onclick="event.preventDefault();openHo(${A(b.maHo)})" style="color:var(--red)">${esc(b.maHo)} · ${esc(h.chuHo || '')}</a></b><span>Người gửi</span><b>${esc(b.nguoiGui || '')}</b><span>Ngày gửi</span><b>${esc(b.ngayGui)}</b>
    ${b.hoTen ? `<span>Người được khai báo</span><b>${esc(b.hoTen)} ${esc(b.ngaySinh || '')} ${esc(b.gioiTinh || '')}</b>` : ''}${b.sdt ? `<span>Liên hệ</span><b>${esc(b.sdt)}</b>` : ''}${b.ketQua ? `<span>Kết quả</span><b>${esc(b.ketQua)}</b>` : ''}</div>
    ${b.noiDung ? `<div class="card" style="background:var(--card2)"><div class="pre">${esc(b.noiDung)}</div></div>` : ''}
    <div class="steps">${OPT.ttBd.filter(t => t !== 'Không chấp nhận').map(t => `<span class="${OPT.ttBd.indexOf(t) <= OPT.ttBd.indexOf(b.trangThai) && b.trangThai !== 'Không chấp nhận' ? 'on' : ''}">${esc(t)}</span>`).join('')}</div>
    ${BD_DONG.includes(b.trangThai) ? '' : `<div class="btns"><button class="btn ghost sm" onclick="api('phanCongBd',{ma:${A(ma)}}).then(d=>{setD(d);closeSheet();toast('Đã nhận xử lý.');render()}).catch(()=>{})">${ic('user')} Tôi nhận xử lý</button></div>
    <div class="f"><label for="bdTt">Trạng thái mới</label><select id="bdTt" onchange="document.getElementById('apd').style.display=this.value==='Đã cập nhật'?'block':'none'">${OPT.ttBd.map(t => `<option ${t === b.trangThai ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
    <div id="apd" style="display:none" class="card"><b>Áp dụng vào hồ sơ (có lưu lịch sử, hoàn tác được)</b>
      ${them ? `<div class="f"><label for="apQh">Quan hệ với chủ hộ</label><input id="apQh" value="${b.loai === 'Sinh con' ? 'Con' : ''}"></div><div class="f"><label for="apTt">Tình trạng cư trú</label><select id="apTt"><option>Thường trú</option><option ${b.loai === 'Chuyển đến' ? 'selected' : ''}>Tạm trú</option></select></div>` : ''}
      ${bot ? `<div class="f"><label for="apNk">Người trong hộ</label><select id="apNk">${mem.map(([m, t]) => `<option value="${esc(m)}" ${m === b.maNKDoiTuong ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>` : ''}
      ${dc ? `<div class="f"><label for="apDc">Địa chỉ mới đã xác minh</label><input id="apDc" value="${esc(h.diaChi || '')}"></div>` : ''}
      ${!them && !bot && !dc ? '<p class="muted">Loại khai báo này: sửa trực tiếp trong hồ sơ hộ/nhân khẩu, sau đó chọn "Đã cập nhật".</p>' : `<label style="display:flex;gap:8px;align-items:center"><input id="apOk" type="checkbox" checked style="width:20px;height:20px"> Cập nhật vào hồ sơ ngay</label>`}</div>
    <div class="f"><label for="bdGc">Ghi chú gửi người khai báo (bắt buộc khi Cần bổ sung, Không chấp nhận)</label><textarea id="bdGc" rows="2">${esc(b.ghiChuCanBo || '')}</textarea></div>
    <div class="btns"><button class="btn" onclick="luuBd(${A(ma)})">Lưu</button></div>`}`);
}
async function luuBd(ma) {
  const o = { ma, trangThai: $('#bdTt').value, ghiChuCanBo: $('#bdGc').value };
  if (o.trangThai === 'Đã cập nhật' && $('#apOk') && $('#apOk').checked) Object.assign(o, { apDung: true, quanHe: $('#apQh') && $('#apQh').value, tinhTrang: $('#apTt') && $('#apTt').value, maNKDoiTuong: $('#apNk') && $('#apNk').value, diaChiMoi: $('#apDc') && $('#apDc').value });
  try { setD(await api('xacMinhBd', o)); LD = QL = null; closeSheet(); toast('Đã lưu.'); render(); } catch (e) { }
}

/* ---------------- Xác minh công dân (quy trình A và B) ---------------- */
function vXacMinhCD() {
  const tab = S.xmTab || 'yc', yc = D.yc || [], tv = D.tv || [];
  if (tab === 'tv') { const mx = Math.max(0, ...tv.map(t => tgKey(t.ngayDangKy))); if (mx > (store.get('tvSeen') || 0)) { store.set('tvSeen', mx); setTimeout(brand, 0); } }
  return `<div class="hero"><small>Tài khoản người dân</small><b>Tài khoản, quên PIN, xác minh</b><span>Không liên kết chỉ dựa vào họ tên, năm sinh. Cán bộ đối chiếu trực tiếp rồi mới liên kết.</span></div>
  <div class="seg"><button class="${tab === 'yc' ? 'on' : ''}" onclick="S.xmTab='yc';render()">Đề nghị (${yc.filter(y => ['Chờ xác minh', 'Cần bổ sung'].includes(y.trangThai)).length})</button><button class="${tab === 'tv' ? 'on' : ''}" onclick="S.xmTab='tv';render()">Tài khoản (${tv.length})${tv.some(t => t.dlYeuCau) ? ' · ' + tv.filter(t => t.dlYeuCau).length + ' xin đặt lại' : ''}</button></div>
  ${tab === 'yc' ? `<div class="list">${yc.length ? yc.map(y => `<button class="item" onclick="openYc(${A(y.ma)})"><span class="t"><b>${esc(y.hoTen)}</b><small>${esc(y.ngayGui)} · ${esc(y.xom || '')} · ${esc(y.maTV)}</small></span><span class="tag ${y.trangThai === 'Đã xác minh' ? 'g' : y.trangThai === 'Không chấp nhận' ? 'r' : 'w'}">${esc(y.trangThai)}</span></button>`).join('') : emptyArt('Chưa có đề nghị.')}</div>`
  : `<div class="list">${tv.length ? tv.map(t => `<button class="item" onclick="openTv(${A(t.ma)})"><span class="av ${t.maNK ? '' : 'n'}">${esc(initials(t.hoTen))}</span><span class="t"><b>${esc(t.hoTen)}</b><small>${esc(t.loai)} · ${esc(t.sdt)} · ${t.maNK ? 'đã liên kết ' + esc(t.maNK) : 'chưa xác minh'}</small><span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${t.dlYeuCau ? '<span class="tag r">Xin đặt lại PIN</span>' : ''}${t.trangThai === 'Khóa' ? '<span class="tag">Khóa</span>' : t.sdtXacThuc ? '<span class="tag g">SĐT đã xác thực</span>' : '<span class="tag w">SĐT chưa xác thực</span>'}</span></span></button>`).join('') : emptyArt('Chưa có thành viên.')}</div>`}`;
}
function openYc(ma) {
  const y = D.yc.find(x => x.ma === ma); if (!y) return; const mo = ['Chờ xác minh', 'Cần bổ sung'].includes(y.trangThai);
  openSheet('Đề nghị ' + ma, `<div class="kv"><span>Thành viên</span><b>${esc(y.maTV)}</b><span>Họ tên khai</span><b>${esc(y.hoTen)}</b><span>Năm sinh khai</span><b>${esc(y.ngaySinh)}</b><span>Xóm</span><b>${esc(y.xom || '')}</b><span>Địa chỉ</span><b>${esc(y.diaChi || '')}</b>${y.ghiChu ? `<span>Ghi chú</span><b>${esc(y.ghiChu)}</b>` : ''}<span>Trạng thái</span><b>${esc(y.trangThai)}</b>${y.ketQua ? `<span>Kết quả</span><b>${esc(y.ketQua)}</b>` : ''}</div>
    ${mo ? `<div class="card"><b>1. Tìm hồ sơ trong phạm vi của bạn</b><div class="row" style="margin-top:8px"><input id="tsTen" value="${esc(y.hoTen)}" aria-label="Họ tên"><input id="tsNs" value="${esc(y.ngaySinh)}" aria-label="Năm sinh" style="max-width:110px" inputmode="numeric"></div>
      <button class="btn ghost" onclick="timHs(${A(y.maTV)})">${ic('search')} Tìm hồ sơ</button><div id="tsKq" class="list" style="margin-top:8px"></div></div>
    <div class="card"><b>Hoặc trả lời người đề nghị</b><div class="f"><textarea id="ycKq" rows="2" placeholder="Lý do hoặc nội dung cần bổ sung"></textarea></div>
      <div class="btns"><button class="btn ghost" onclick="xlYc(${A(ma)},'Cần bổ sung')">Yêu cầu bổ sung</button><button class="btn danger" onclick="xlYc(${A(ma)},'Không chấp nhận')">Không chấp nhận</button></div></div>` : ''}`);
}
async function timHs(maTV) {
  try { const r = await api('timHoSo', { hoTen: $('#tsTen').value, ngaySinh: $('#tsNs').value });
    $('#tsKq').innerHTML = r.length ? r.map(p => `<div class="item" style="align-items:flex-start"><span class="t"><b>${esc(p.hoTen)}</b><small>${esc(p.ngaySinh)} · ${esc(p.quanHe || '')} · hộ ${esc(p.maHo)} (${esc(p.chuHo)}) · ${esc(p.xom)}</small>${p.daLienKet ? `<small>Đã liên kết ${esc(p.daLienKet)}</small>` : ''}</span>
      ${p.daLienKet ? '' : `<button class="btn sm" onclick="lienKet(${A(maTV)},${A(p.ma)},${A(p.hoTen)})">Chọn</button>`}</div>`).join('') : '<p class="muted">Không tìm thấy trong phạm vi của bạn. Muốn <b>chấp nhận</b>, hồ sơ người này phải có sẵn trong Hộ dân: thêm vào hộ (hoặc nhập Excel) sau khi đối chiếu sổ hộ khẩu, rồi bấm Tìm hồ sơ lại → nút <b>Chọn</b> → <b>Liên kết</b>. Hệ thống không tự tạo hồ sơ từ lời khai.</p>'; } catch (e) { }
}
function lienKet(maTV, maNK, ten) {
  openSheet('Liên kết hồ sơ', `<p>Liên kết tài khoản <b>${esc(maTV)}</b> với hồ sơ <b>${esc(ten)} (${esc(maNK)})</b>.</p>
    <label style="display:flex;gap:10px;align-items:flex-start;margin:10px 0"><input id="dc" type="checkbox" style="width:22px;height:22px;flex:none"><span>Tôi đã đối chiếu trực tiếp với người đề nghị (gặp mặt, giấy tờ hoặc người thân xác nhận), đúng là người này.</span></label>
    <div class="btns"><button class="btn" onclick="if(!$('#dc').checked)return toast('Cần xác nhận đã đối chiếu.');api('lienKetHoSo',{maTV:${A(maTV)},maNK:${A(maNK)},daDoiChieu:true}).then(d=>{setD(d);closeSheet();toast('Đã liên kết. Người dùng đăng nhập lại để dùng đầy đủ.');render()}).catch(()=>{})">${ic('check')} Liên kết</button></div>`);
}
async function xlYc(ma, tt) { try { setD(await api('xuLyYeuCau', { ma, trangThai: tt, ketQua: $('#ycKq').value })); closeSheet(); toast('Đã cập nhật.'); render(); } catch (e) { } }
function openTv(ma) {
  const t = D.tv.find(x => x.ma === ma); if (!t) return;
  openSheet('Thành viên ' + ma, `<div class="kv"><span>Họ tên</span><b>${esc(t.hoTen)}</b><span>Loại</span><b>${esc(t.loai)}</b><span>Điện thoại</span><b>${esc(t.sdt)}</b><span>Đăng ký</span><b>${esc(t.ngayDangKy)}</b><span>Hồ sơ</span><b>${esc(t.maNK || 'Chưa liên kết')}</b><span>Số điện thoại</span><b>${esc(t.sdtXacThuc || 'Chưa xác thực')}</b><span>Trạng thái</span><b>${esc(t.trangThai || 'Hoạt động')}</b>${t.dlYeuCau ? `<span>Xin đặt lại PIN</span><b style="color:var(--red)">${esc(t.dlYeuCau)}</b>` : ''}</div>
    ${t.dlYeuCau ? '<p class="muted">Gọi lại đúng số điện thoại đã đăng ký (hoặc gặp trực tiếp) để xác nhận chính chủ, rồi mới cấp mã đặt lại.</p>' : ''}
    <div class="btns"><button class="btn ghost" onclick="datLaiTv(${A(ma)})">${ic('key')} Cấp mã đặt lại (khôi phục tài khoản)</button>
    <button class="btn ghost" onclick="api('xacThucSdt',{maTV:${A(ma)},huy:${t.sdtXacThuc ? 'true' : 'false'}}).then(d=>{setD(d);closeSheet();toast('Đã cập nhật.');render()}).catch(()=>{})">${t.sdtXacThuc ? 'Bỏ xác thực SĐT' : 'Đã gọi lại: xác thực SĐT'}</button>
    <button class="btn ${t.trangThai === 'Khóa' ? 'ghost' : 'danger'}" onclick="khoaTV(${A(ma)},${t.trangThai === 'Khóa' ? 'false' : 'true'})">${t.trangThai === 'Khóa' ? 'Mở khóa' : 'Tạm khóa'}</button>
    ${t.maNK ? `<button class="btn danger" onclick="huyLK(${A(ma)})">Hủy liên kết nhầm</button>` : ''}</div>`);
}
async function datLaiTv(ma) { try { const r = await api('capMaDatLaiTV', { maTV: ma }); setD(r); const x = r.maDatLai;
  openSheet('Mã đặt lại', `<div class="slip"><b>THƯỢNG HÒA NEWS+</b> · Khôi phục tài khoản<br>${esc(x.hoTen)}<div class="pin">${esc(x.ma)}</div>Dùng 1 lần, hết hạn ${esc(x.hetHan)}. Đăng nhập: Người dân → Quên mã PIN? → Tôi đã có mã đặt lại → nhập số điện thoại và mã này.</div><p class="muted">Mã chỉ hiện một lần. Đưa tận tay hoặc đọc trực tiếp cho người dùng.</p>`); } catch (e) { } }
async function khoaTV(ma, k) { const lyDo = k ? prompt('Lý do tạm khóa (ghi nhật ký):') : ''; if (k && !lyDo) return; try { setD(await api('khoaThanhVien', { maTV: ma, khoa: k, lyDo })); closeSheet(); toast(k ? 'Đã khóa, phiên đăng nhập bị thu hồi.' : 'Đã mở khóa.'); render(); } catch (e) { } }
function huyLK(ma) { const l = prompt('Lý do hủy liên kết:'); if (!l) return; api('huyLienKet', { maTV: ma, lyDo: l }).then(d => { setD(d); closeSheet(); toast('Đã hủy liên kết.'); render(); }).catch(() => { }); }

/* ---------------- Phiếu kích hoạt có QR (QR chỉ chứa đường dẫn + mã ngẫu nhiên, không có dữ liệu cá nhân) ---------------- */
function phieuKhHtml(list) {
  const url = appUrl();
  return `<div class="slips">${list.map(p => { const code = String(p.ma).replace(/-/g, ''), q = url ? url.split('#')[0] + '#kh=' + code : code;
    return `<div class="slip" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>THƯỢNG HÒA NEWS+</b> · ${esc(INFO.TenThon || '')}<br>Họ tên: <b>${esc(p.hoTen)}</b><br>Mã hộ: ${esc(p.maHo)} · ${esc(p.xom || '')}
    <div class="pin">${esc(p.ma)}</div>Dùng 1 lần, hết hạn ${esc(p.hetHan)}. Quét QR hoặc mở app → Cá nhân → họ tên, ngày sinh, mã này → tự tạo mã PIN. Giữ kín phiếu.</div><div style="flex:none">${QR.svg(q, 96)}</div></div>`; }).join('')}</div>`;
}

/* ---------------- Nhập, xuất dữ liệu ---------------- */
/** 4.1 – Mẫu nhập tối giản: họ tên, năm sinh, xóm, địa chỉ (+ mã hộ tạm để gom người cùng hộ, quan hệ với chủ hộ). Không có cột CCCD, ngày tháng sinh đầy đủ. */
const COT_MAU = [['maHoTam', 'Mã hộ tạm', 'ma ho|mã hộ|ho so|hộ số|stt ho'], ['xom', 'Xóm', 'xom|xóm|to|tổ'], ['diaChi', 'Địa chỉ', 'dia chi|địa chỉ|noi o'], ['hoTen', 'Họ và tên', 'ho ten|họ tên|họ và tên|ten'],
  ['ngaySinh', 'Năm sinh', 'nam sinh|năm sinh|ngay sinh|ngày sinh|sinh'], ['quanHe', 'Quan hệ với chủ hộ', 'quan he|quan hệ|qh'], ['ghiChu', 'Ghi chú', 'ghi chu|ghi chú'], ['maNK', 'Mã NK (chế độ bổ sung)', 'ma nk|mã nk']];
let NHAP = null;
function vNhapDL() {
  const n = NHAP;
  return `<div class="hero"><small>Nhập dữ liệu theo lô</small><b>Nhập, xuất dữ liệu</b><span>Không ghi đè, không tự xóa hay hợp nhất hồ sơ nghi trùng. Trước khi nhập, máy chủ tự sao lưu. Chỉ nhập dữ liệu thật khi đã được phép.</span></div>
  ${!n ? `<div class="drop" id="dropNhap" ondragover="event.preventDefault();this.classList.add('on')" ondragleave="this.classList.remove('on')" ondrop="event.preventDefault();this.classList.remove('on');docTepNhap(event.dataTransfer.files[0])">
      ${ic('upload', 34)}<b>Kéo thả tệp CSV hoặc Excel vào đây</b><span class="muted">hoặc</span><label class="btn sm" style="cursor:pointer">${ic('upload')} Chọn tệp<input type="file" accept=".csv,.xlsx,.xls,text/csv" hidden onchange="docTepNhap(this.files[0])"></label></div>
    <div class="btns"><button class="btn ghost" onclick="taiMau()">${ic('download')} Tải mẫu CSV chuẩn</button>${can('dl.xuat') ? `<button class="btn ghost" onclick="xuatDL('nk')">${ic('download')} Xuất nhân khẩu</button><button class="btn ghost" onclick="xuatDL('ho')">${ic('download')} Xuất hộ</button>` : ''}</div>
    <h2>Các lô đã nhập</h2><div id="dsLo" class="list">${S.dsLo ? S.dsLo.map(l => `<div class="item"><span class="t"><b>${esc(l.ma)} · ${esc(l.tenTep)}</b><small>${esc(l.thoiGian)} · ${esc(l.nguoi)} · +${l.soHo} hộ, +${l.soNK} NK, bổ sung ${l.soBoSung || 0}, bỏ qua ${l.soBoQua}${l.ghiChu ? '<br>' + esc(l.ghiChu) : ''}</small></span>
      <span class="tag ${l.trangThai === 'Đã hoàn tác' ? 'r' : 'g'}">${esc(l.trangThai)}</span>${l.trangThai !== 'Đã hoàn tác' && can('dl.hoantac') ? `<button class="btn ghost sm" onclick="hoanTacLo(${A(l.ma)})">Hoàn tác</button>` : ''}</div>`).join('') || '<p class="muted">Chưa có lô nào.</p>' : skel(1)}</div>`
  : n.buoc === 'map' ? `<div class="card"><h3>${ic('table')} Bước 2/3 – Ghép cột · ${esc(n.ten)} (${n.rows.length} dòng)</h3><p class="muted">Đã tự nhận diện cột theo tiêu đề. Kiểm tra lại, cột không cần thì để "— bỏ qua —".</p>
      <div class="f"><label for="nhCheDo">Chế độ</label><select id="nhCheDo" onchange="NHAP.cheDo=this.value"><option value="moi" ${n.cheDo !== 'bo-sung' ? 'selected' : ''}>Thêm hồ sơ mới (bỏ qua người đã có)</option><option value="bo-sung" ${n.cheDo === 'bo-sung' ? 'selected' : ''}>Bổ sung ô còn trống cho hồ sơ đã có (cần cột Mã NK)</option></select></div>
      ${COT_MAU.map(([k, l]) => `<div class="row"><span style="flex:0 0 42%">${esc(l)}</span><select onchange="NHAP.map['${k}']=this.value===''?null:+this.value"><option value="">— bỏ qua —</option>${n.head.map((h, i) => `<option value="${i}" ${n.map[k] === i ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></div>`).join('')}
      <div class="btns"><button class="btn ghost" onclick="NHAP=null;render()">Hủy</button><button class="btn ghost" onclick="luuAnhXaNK()">${ic('check')} Lưu ánh xạ này cho lần sau</button><button class="btn" onclick="kiemTraNhap()">Kiểm tra dữ liệu ›</button></div>${n.daLuuAnhXa ? '<p class="muted">Đã áp ánh xạ cột lưu trước đó.</p>' : ''}</div>`
  : `<div class="card"><h3>${ic('check')} Bước 3/3 – Xem trước, kiểm tra · ${esc(n.ten)}</h3>
      <div class="stats">${stat(n.ok.length, 'Dòng hợp lệ')}${stat(n.trung.length, 'Nghi trùng', n.trung.length ? 'r' : '')}${stat(n.loi.length, 'Dòng lỗi', n.loi.length ? 'r' : '')}</div>
      ${(n.canhBao || []).length ? `<div class="sec">Cảnh báo – đã tự sửa, cần đối chiếu bản gốc (${n.canhBao.length})</div>${n.canhBao.slice(0, 30).map(x => `<div class="mem"><span class="t">Dòng ${x.dong}: ${esc(x.loi)}</span></div>`).join('')}` : ''}
      ${n.loi.length ? `<div class="sec">Dòng lỗi (sẽ bỏ qua)</div>${n.loi.slice(0, 50).map(x => `<div class="mem"><span class="t">Dòng ${x.dong}: ${esc(x.loi)}</span></div>`).join('')}` : ''}
      ${n.trung.length ? `<div class="sec">Nghi trùng với hồ sơ đã có — mặc định bỏ qua. Chỉ đánh dấu khi đã đối chiếu chắc chắn là người khác.</div>${n.trung.slice(0, 100).map(x => `<label class="mem"><input type="checkbox" style="width:20px;height:20px;flex:none" onchange="NHAP.rows[${x.i}].khongPhaiTrung=this.checked"><span class="t">Dòng ${x.dong}: ${esc(x.ten)} — ${esc(x.lyDo)}${x.ma ? ' (' + esc(x.ma) + ')' : ''}</span></label>`).join('')}` : ''}
      <div class="sec">Xem trước 10 dòng</div><div class="dtable"><table><tr>${['Xóm', 'Họ tên', 'Năm sinh', 'Địa chỉ', 'Quan hệ', 'Mã hộ tạm'].map(h => `<th>${h}</th>`).join('')}</tr>${n.ok.slice(0, 10).map(r => `<tr><td>${esc(r.xom)}</td><td>${esc(r.hoTen)}</td><td>${esc(r.ngaySinh)}</td><td>${esc(r.diaChi || '')}</td><td>${esc(r.quanHe)}</td><td>${esc(r.maHoTam)}</td></tr>`).join('')}</table></div>
      <div class="btns"><button class="btn ghost" onclick="NHAP.buoc='map';render()">‹ Ghép cột</button><button class="btn" onclick="xacNhanNhap()">${ic('upload')} Nhập ${n.ok.length} dòng</button></div></div>`}`;
}
function taiMau() { taiCSV('mau-nhap-du-lieu-thuong-hoa.csv', COT_MAU.slice(0, 14).map(c => c[1]), [['H001', 'Xóm 1', 'Số 1 đường A', 'Nguyễn Văn Mẫu', '01/01/1970', 'Nam', 'Chủ hộ', '', '', 'Thường trú', '', 'Nông dân', 'Bình thường', 'DÒNG MẪU – xóa trước khi nhập']]); }
function parseCSV(t) {
  const rows = []; let row = [], cur = '', q = false; t = t.replace(/^﻿/, '');
  const sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x.trim())) rows.push(row); row = []; } else cur += c; }
  row.push(cur); if (row.some(x => x.trim())) rows.push(row); return rows;
}
function napSheetJS() { return window.XLSX ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = () => no(new Error('Không tải được bộ đọc Excel. Lưu tệp thành CSV (UTF-8) rồi nhập lại.')); document.head.appendChild(s); }); }
async function docTepNhap(f, si) {
  if (!f) return; window._fNhap = f; if (f.size > 8e6) return toast('Tệp quá lớn (tối đa 8 MB).');
  try {
    let rows;
    if (/\.xlsx?$/i.test(f.name)) { await napSheetJS(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: false });
      // 4.0: tệp nhiều sheet → chọn một sheet (một xóm, một nhóm) hoặc ghép tất cả sheet cùng mẫu
      if (wb.SheetNames.length > 1 && si == null) return openSheet('Tệp có ' + wb.SheetNames.length + ' sheet', `<p class="muted">Chọn sheet cần nhập (mỗi xóm/nhóm một sheet), hoặc ghép tất cả sheet có cùng tiêu đề cột.</p><div class="list">${wb.SheetNames.map((n, i) => `<button class="item" onclick="closeSheet();docTepNhap(window._fNhap,${i})"><span class="t"><b>${esc(n)}</b></span>${ic('chev')}</button>`).join('')}<button class="item" onclick="closeSheet();docTepNhap(window._fNhap,-1)"><span class="t"><b>Ghép tất cả sheet</b><small>Dòng tiêu đề của các sheet sau được bỏ qua</small></span>${ic('chev')}</button></div>`);
      const doc1 = ws => { const tx = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }), rw = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }); return { tx, rw }; };
      const ds = (si === -1 ? wb.SheetNames : [wb.SheetNames[si || 0]]).map(n => doc1(wb.Sheets[n]));
      const tx = [].concat(...ds.map((d, i) => i ? d.tx.slice(1) : d.tx)), rw = [].concat(...ds.map((d, i) => i ? d.rw.slice(1) : d.rw));
      // Ô số dài (CCCD, SĐT) Excel hiển thị dạng 3,01E+11 → lấy lại giá trị số gốc để không mất chữ số; số 0 đầu bị mất được máy chủ bù lại
      rows = tx.map((r, i) => r.map((x, j) => typeof (rw[i] || [])[j] === 'number' && /e\+/i.test(String(x)) ? String(Math.round(rw[i][j])) : x)).filter(r => r.some(x => String(x).trim())); }
    else rows = parseCSV(await f.text());
    if (rows.length < 2) return toast('Tệp không có dữ liệu.');
    const hi = rows.findIndex(r => r.some(x => /họ.*tên|ho.*ten/i.test(fold(String(x))) || /ho ten|ho va ten/.test(fold(String(x)))));
    const head = rows[hi >= 0 ? hi : 0].map(x => String(x).trim()), body = rows.slice((hi >= 0 ? hi : 0) + 1);
    const map = {}; COT_MAU.forEach(([k, , syn]) => { const i = head.findIndex(h => syn.split('|').some(sy => fold(h) === fold(sy) || fold(h).includes(fold(sy)))); if (i >= 0 && !Object.values(map).includes(i)) map[k] = i; });
    // 4.0: áp ánh xạ cột đã lưu (dùng chung mọi máy) nếu tiêu đề trùng khớp
    let luu = {}; try { luu = JSON.parse((D.cfg && D.cfg.AnhXaNhap) || '{}').nk || {}; } catch (e) { }
    Object.keys(luu).forEach(k => { const i = head.indexOf(luu[k]); if (i >= 0) map[k] = i; });
    NHAP = { ten: f.name, head, rows: body.map((r, i) => ({ _raw: r, _dong: i + (hi >= 0 ? hi : 0) + 2 })), map, buoc: 'map', cheDo: 'moi', daLuuAnhXa: Object.keys(luu).length > 0 };
    render();
  } catch (e) { toast(e.message); }
}
function chuanDong(r) {
  const o = {}; Object.keys(NHAP.map).forEach(k => { if (NHAP.map[k] != null) o[k] = String(r._raw[NHAP.map[k]] == null ? '' : r._raw[NHAP.map[k]]).trim(); });
  const loi = [];
  if (NHAP.cheDo !== 'bo-sung' && !o.hoTen) loi.push('thiếu họ tên');
  if (NHAP.cheDo !== 'bo-sung' && !o.xom) loi.push('thiếu xóm');
  if (o.ngaySinh) { const y = (String(o.ngaySinh).match(/(19|20)\d{2}/) || [''])[0]; if (!y) loi.push('năm sinh "' + o.ngaySinh + '" không đúng dạng'); else o.ngaySinh = y; }   // 4.1: chỉ giữ năm sinh
  delete o.cccd;   // 4.1: không nhận CCCD
  if (o.sdt) { let d = o.sdt.replace(/\D/g, ''); if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2); if (d.length === 9) { d = '0' + d; loi.push('cảnh báo: SĐT 9 số, đã tự thêm số 0 đầu'); } o.sdt = d; if (!/^0\d{9}$/.test(d)) loi.push('SĐT không đúng 10 số'); }
  if (NHAP.cheDo === 'bo-sung' && !o.maNK) loi.push('thiếu Mã NK');
  if (D.xoms && D.xoms.length && o.xom && NHAP.cheDo !== 'bo-sung' && !D.xoms.includes(o.xom)) loi.push('xóm "' + o.xom + '" chưa có trong Cấu hình');
  return { o, loi };
}
async function kiemTraNhap() {
  const ok = [], loi = [], canh = []; NHAP.rows.forEach((r, i) => { const x = chuanDong(r), e = x.loi.filter(l => !l.startsWith('cảnh báo')), w = x.loi.filter(l => l.startsWith('cảnh báo'));
    if (w.length) canh.push({ dong: r._dong, loi: w.join(', ') }); if (e.length) loi.push({ dong: r._dong, loi: e.join(', ') }); else { Object.assign(r, x.o); ok.push(r); } });
  NHAP.canhBao = canh; if (canh.length) toast(canh.length + ' dòng được tự thêm số 0 đầu (SĐT/CCCD). Xem danh sách cảnh báo trước khi nhập.');
  let trung = [];
  if (NHAP.cheDo !== 'bo-sung') for (let i = 0; i < ok.length; i += 500) {
    try { const part = ok.slice(i, i + 500), d = await api('kiemTraTrung', { rows: part.map(r => ({ hoTen: r.hoTen, ngaySinh: r.ngaySinh })) });
      trung = trung.concat(d.map(x => { const r = part[x.i]; return { i: NHAP.rows.indexOf(r), dong: r._dong, ten: r.hoTen, lyDo: x.lyDo, ma: x.ma }; })); } catch (e) { return; } }
  Object.assign(NHAP, { ok, loi, trung, buoc: 'xem' }); render();
}
function xacNhanNhap() {
  xacThucLai('Nhập ' + NHAP.ok.length + ' dòng dữ liệu', async xt => {
    let loId = null, tong = { soHo: 0, soNK: 0, soBoSung: 0, soBoQua: 0, loi: [] };
    for (let i = 0; i < NHAP.ok.length; i += 300) {
      const part = NHAP.ok.slice(i, i + 300).map(r => { const o = Object.assign({}, r); delete o._raw; return o; });
      const r = await api('nhapLo', Object.assign({ rows: part, tenTep: NHAP.ten, loId, cheDo: NHAP.cheDo, cuoi: i + 300 >= NHAP.ok.length }, xt));
      loId = r.loId; ['soHo', 'soNK', 'soBoSung', 'soBoQua'].forEach(k => tong[k] += r[k]); tong.loi = tong.loi.concat(r.loi);
    }
    const loiAll = NHAP.loi.map(x => [x.dong, x.loi]).concat(tong.loi.map(x => [x.i, x.loi]));
    NHAP = null; S.dsLo = null; LD = QL = null; loadCB();
    openSheet('Kết quả nhập lô ' + loId, `<div class="stats">${stat(tong.soHo, 'Hộ thêm mới')}${stat(tong.soNK, 'Nhân khẩu thêm')}${stat(tong.soBoSung, 'Hồ sơ bổ sung')}</div><p>Bỏ qua: ${tong.soBoQua + 0} dòng (trùng hoặc lỗi).</p>
      ${loiAll.length ? `<div class="btns"><button class="btn ghost" onclick='taiCSV("loi-nhap-${esc(loId)}.csv",["Dòng","Lý do"],${JSON.stringify(loiAll).replace(/'/g, '&#39;')})'>${ic('download')} Tải danh sách dòng bị bỏ qua</button></div>` : ''}
      <p class="muted">Nhập sai: mở Nhập, xuất dữ liệu → Hoàn tác lô ${esc(loId)}. Hồ sơ đã được sửa sau khi nhập sẽ được giữ lại.</p>`);
    render();
  });
}
function hoanTacLo(ma) { xacThucLai('Hoàn tác lô ' + ma, async xt => { const r = await api('hoanTacLo', Object.assign({ ma }, xt)); setD(r); S.dsLo = null; toast(`Đã hoàn tác: xóa ${r.hoanTac.xoaHo} hộ, ${r.hoanTac.xoaNK} NK; giữ ${r.hoanTac.giuNK} NK đã sửa.`); render(); }); }
function xuatDL(loai) { xacThucLai('Xuất dữ liệu ' + (loai === 'ho' ? 'hộ' : 'nhân khẩu'), async xt => { const r = await api('xuatDuLieu', Object.assign({ loai }, xt)); taiCSV((loai === 'ho' ? 'ho-dan' : 'nhan-khau') + '-' + new Date().toISOString().slice(0, 10) + '.csv', r.cot, r.dong); toast('Đã xuất ' + r.dong.length + ' dòng. Bảo quản tệp cẩn thận, xóa khi không cần.'); }); }

/* ---------------- Lịch sử hồ sơ, hoàn tác, khảo sát, rà soát (gắn vào chi tiết hộ) ---------------- */
async function xemLichSu(ma) {
  try { const l = await api('lichSuBanGhi', { ma });
    openSheet('Lịch sử ' + ma, l.length ? l.map(x => { const tr = x.truoc ? JSON.parse(x.truoc) : {}, sa = x.sau ? JSON.parse(x.sau) : {};
      const keys = [...new Set(Object.keys(tr).concat(Object.keys(sa)))].filter(k => k !== 'pb');
      return `<div class="card"><div class="h" style="display:flex;gap:8px;flex-wrap:wrap;font-size:13px;color:var(--mut)"><b style="color:var(--ink)">${esc(x.hanhDong)}</b>${esc(x.thoiGian)} · ${esc(x.nguoi)} · ${esc(x.nguon)}${x.hoanTac ? ' · <span class="tag r">Đã hoàn tác</span>' : ''}</div>
        ${x.hanhDong === 'Xóa' ? '<p class="muted">Đã xóa bản ghi (lưu toàn bộ dữ liệu trước khi xóa).</p>' : `<table class="rp"><tr><th>Trường</th><th>Trước</th><th>Sau</th></tr>${keys.map(k => `<tr><td>${esc(k)}</td><td>${esc(tr[k] || '')}</td><td>${esc(sa[k] || '')}</td></tr>`).join('')}</table>`}
        ${can('dl.hoantac') && !x.hoanTac ? `<button class="btn ghost sm" onclick="hoanTacTD(${A(x.ma)})">Hoàn tác thay đổi này</button>` : ''}</div>`; }).join('') : emptyArt('Chưa có lịch sử thay đổi.')); } catch (e) { }
}
function hoanTacTD(ma) { xacThucLai('Hoàn tác thay đổi ' + ma, async xt => { setD(await api('hoanTacThayDoi', Object.assign({ ma }, xt))); LD = QL = null; toast('Đã hoàn tác.'); render(); }); }
async function khaoSat(maHo) {
  try { const g = await getGPS(); if (g.acc > 30 && !ask('Độ chính xác GPS khoảng ' + Math.round(g.acc) + ' m (chưa tốt). Vẫn lưu?')) return;
    const gc = prompt('Ghi chú khảo sát (VD: cổng sơn xanh, đầu hẻm). Có thể để trống:') || '';
    const r = await api('khaoSatNha', { maHo, lat: g.lat, lng: g.lng, acc: g.acc, ghiChu: gc }); setD(r); LD = QL = null;
    toast('Đã lưu vị trí nhà (sai số ~' + Math.round(g.acc) + ' m).' + (r.canhBaoGan && r.canhBaoGan.length ? ' Lưu ý: rất gần nhà ' + r.canhBaoGan.join(', ') + ' – kiểm tra có trùng nhà không.' : ''));
    closeSheet(); openHo(maHo); } catch (e) { toast(e.message); }
}
async function raSoat(maHo) { try { setD(await api('danhDauRaSoat', { maHo })); LD = QL = null; toast('Đã ghi nhận rà soát hồ sơ hộ.'); closeSheet(); openHo(maHo); } catch (e) { } }
/* Bổ sung nút 3.0 vào bảng chi tiết hộ (giữ nguyên giao diện 2.0) */
const _openHo2 = openHo;
openHo = function (ma) {
  _openHo2(ma); const h = D.hoMap[ma]; if (!h) return;
  $('#sheetBody').insertAdjacentHTML('afterbegin', `<div class="btns" style="margin-top:0">${can('dl.sua') ? `<button class="btn ghost sm" onclick="khaoSat(${A(ma)})">${ic('locate')} Khảo sát GPS tại nhà</button><button class="btn ghost sm" onclick="raSoat(${A(ma)})">${ic('check')} Đã rà soát</button>` : ''}<button class="btn ghost sm" onclick="xemLichSu(${A(ma)})">${ic('clock')} Lịch sử</button></div>
    <p class="muted" style="margin:0 0 8px">Phiên bản ${esc(h.pb || 1)} · cập nhật ${esc(h.capNhat || '')} ${h.nguoiCapNhat ? 'bởi ' + esc(h.nguoiCapNhat) : ''}${h.ngayRaSoat ? ' · rà soát ' + esc(h.ngayRaSoat) : ' · chưa rà soát'}${h.maNha ? ' · nhà ' + esc(h.maNha) : ''}</p>`);
};

/* ---------------- Bảng dữ liệu dân cư (tối ưu máy tính) ---------------- */
function vBangDL() {
  const loai = S.bangLoai || 'nk';
  const tools = `<div class="seg" style="margin:0;padding:3px"><button class="${loai === 'nk' ? 'on' : ''}" onclick="S.bangLoai='nk';render()">Nhân khẩu</button><button class="${loai === 'ho' ? 'on' : ''}" onclick="S.bangLoai='ho';render()">Hộ</button></div>${can('dl.xuat') ? `<button class="btn ghost sm" onclick="xuatDL(${A(loai)})">${ic('download')} Xuất CSV</button>` : ''}`;
  return `<div class="hero"><small>Không gian làm việc trên máy tính</small><b>Bảng dữ liệu dân cư</b><span>Bấm tiêu đề cột để sắp xếp. Bấm dòng để mở hồ sơ.</span></div>` + (loai === 'nk'
    ? bangDL('nk', { rows: D.nk.filter(p => p.active), ph: 'Tìm họ tên, mã, xóm…', tools, open: p => `openNk(${A(p.ma)})`, cols: [
      { t: 'Mã NK', v: p => p.ma }, { t: 'Họ tên', v: p => p.hoTen }, { t: 'Năm sinh', v: p => p.ngaySinh, k: p => dkey(p.ngaySinh) || p.namSinh * 1e4 || 0 }, { t: 'Tuổi', v: p => p.tuoi == null ? '' : p.tuoi, k: p => p.tuoi || 0 },
      { t: 'Giới tính', v: p => p.gioiTinh }, { t: 'Quan hệ', v: p => p.quanHe }, { t: 'Hộ', v: p => p.maHo }, { t: 'Xóm', v: p => p.ho ? p.ho.xom : '' }, { t: 'Tình trạng', v: p => p.tinhTrang },
      { t: 'Tài khoản', v: p => D.mkMap[p.ma] || (D.tv || []).some(t => t.maNK === p.ma) ? 'Đã xác minh' : '' }, { t: 'Rà soát', v: p => p.ngayRaSoat || '' }] })
    : bangDL('ho', { rows: D.ho, ph: 'Tìm chủ hộ, mã hộ, địa chỉ…', tools, open: h => `openHo(${A(h.ma)})`, cols: [
      { t: 'Mã hộ', v: h => h.ma }, { t: 'Chủ hộ', v: h => h.chuHo }, { t: 'Xóm', v: h => h.xom }, { t: 'Địa chỉ', v: h => h.diaChi }, { t: 'Số khẩu', v: h => h.members.length, k: h => h.members.length },
      { t: 'Diện', v: h => h.dien }, { t: 'GPS', v: h => h.viDo ? (h.xacMinhViTri === 'Đã xác minh' ? 'Đã xác minh' : 'Chưa xác minh') : '' }, { t: 'Rà soát', v: h => h.ngayRaSoat || '' }, { t: 'Cập nhật', v: h => h.capNhat || '', k: h => dkey(h.capNhat) }] }));
}

/* ---------------- Tài khoản, vai trò, phân quyền động ---------------- */
function vTkQL() {
  const tab = S.tkTab || 'tk';
  return `<div class="hero"><small>Quản trị</small><b>Tài khoản, vai trò, phân quyền</b><span>Quyền được kiểm tra ở máy chủ trên mọi chức năng. Đổi quyền → người đó phải đăng nhập lại. Cấp quyền cần nhập lại mật khẩu.</span></div>
  <div class="seg"><button class="${tab === 'tk' ? 'on' : ''}" onclick="S.tkTab='tk';render()">Tài khoản (${D.tk.length})</button><button class="${tab === 'vt' ? 'on' : ''}" onclick="S.tkTab='vt';render()">Vai trò (${D.vt.length})</button></div>
  <div class="card" style="margin:10px 0"><b>${D.me.laSuper ? 'Bạn là Super Admin' : D.me.laQtnv ? 'Bạn là Quản trị nghiệp vụ thôn' : 'Quyền của bạn'}</b><div class="muted">${D.me.laSuper ? 'Toàn quyền hệ thống: tài khoản, vai trò, bảo mật, AI, nhật ký, sao lưu.' : 'Chỉ cấp được quyền cấp dưới trong giới hạn được ủy quyền; không sửa, khóa tài khoản Super Admin, Quản trị nghiệp vụ thôn; không tự đổi quyền của mình.'}</div></div>
  ${tab === 'tk' ? `<button class="btn" onclick="formTk()">${ic('plus')} Thêm tài khoản cán bộ</button><div class="list" style="margin-top:10px">${D.tk.map(t => `<button class="item" onclick="formTk(${A(t.ma)})"><span class="av ${t.trangThai === 'Khóa' ? 'n' : ''}">${esc(initials(t.hoTen))}</span><span class="t"><b>${esc(t.hoTen)} · ${esc(t.ma)}${t.laSuper ? ' <span class="tag r">Super Admin</span>' : t.laQtnv ? ' <span class="tag g">Quản trị nghiệp vụ</span>' : ''}</b><small>${esc(t.vaiTro)}${t.xom ? ' · ' + esc(t.xom) : ''}${t.hetHan ? ' · hạn ' + esc(t.hetHan) : ''}${t.quyenThem ? ' · +' + esc(t.quyenThem) : ''}</small></span>${t.mfa ? '<span class="tag g">2 lớp</span>' : ''}${t.trangThai === 'Khóa' ? '<span class="tag r">Khóa</span>' : ''}</button>`).join('')}</div>`
  : `${D.me.laSuper ? `<button class="btn" onclick="formVt()">${ic('plus')} Thêm vai trò</button>` : '<p class="muted">Chỉ Super Admin sửa được định nghĩa vai trò.</p>'}
    <div class="dtable" style="margin-top:10px"><table><thead><tr><th>Quyền</th>${D.vt.map(v => `<th style="writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;cursor:pointer" onclick="formVt(${A(v.ma)})">${esc(v.ma)}</th>`).join('')}</tr></thead>
    <tbody>${D.perms.map(([q, l]) => `<tr><td>${esc(l)}<br><small class="muted">${q}</small></td>${D.vt.map(v => `<td style="text-align:center">${String(v.quyen).split(',').includes(q) ? '●' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="muted">Vai trò Super Admin luôn đủ quyền. "Quản trị nghiệp vụ thôn" dành cho Bí thư Chi bộ, không có quyền bảo mật lõi, AI. Đây là vai trò phân quyền trên ứng dụng, khác với chức vụ trong sơ đồ tổ chức.</p>`}`;
}
function formTk(ma) {
  const t = ma ? D.tk.find(x => x.ma === ma) : null, vts = t ? String(t.vaiTro).split(',').map(x => x.trim()) : ['Cán bộ thôn'], xs = t ? String(t.xom || '').split(',').map(x => x.trim()) : [];
  const qt = t ? String(t.quyenThem || '').split(',') : [], su = D.me.laSuper, uq = D.me.uyQuyen || [], tcs = t ? String(t.toChuc || '').split(',').map(x => x.trim()) : [];
  if (t && !su && (t.laSuper || (t.laQtnv && t.ma !== D.me.user))) return openSheet('Tài khoản ' + t.ma, `<p>${t.laSuper ? 'Đây là tài khoản <b>Super Admin</b>.' : 'Đây là tài khoản <b>Quản trị nghiệp vụ thôn</b>.'} Chỉ Super Admin được sửa, khóa, thu hồi quyền tài khoản này.</p>`);
  if (t && !su && t.ma === D.me.user) return openSheet('Tài khoản của tôi', `<p>Bạn không tự thay đổi vai trò, phạm vi, trạng thái của chính mình. Đổi mật khẩu, bật 2 lớp ở <b>Thêm → Tài khoản của tôi</b>.</p><p class="muted">Vai trò: ${esc(t.vaiTro)}</p>`);
  const vtDs = D.vt.filter(v => su || (v.ma !== 'Super Admin' && v.ma !== 'Quản trị nghiệp vụ thôn' && String(v.quyen).split(',').filter(Boolean).every(q => uq.includes(q))));
  openSheet(t ? 'Sửa tài khoản ' + t.ma : 'Thêm tài khoản cán bộ', `<form onsubmit="event.preventDefault();luuTk(${A(ma || '')})">
    <div class="f"><label for="tkMa">Tên đăng nhập</label><input id="tkMa" value="${esc(t ? t.ma : '')}" ${t ? 'readonly' : ''} autocapitalize="none"><div class="hint">Mỗi cán bộ một tài khoản riêng, không dùng chung.</div></div>
    <div class="f"><label for="tkTen">Họ tên</label><input id="tkTen" value="${esc(t ? t.hoTen : '')}"></div>
    <div class="f"><label>Vai trò (chọn nhiều)</label>${vtDs.map(v => `<label class="mem"><input type="checkbox" name="tkVt" value="${esc(v.ma)}" ${vts.includes(v.ma) ? 'checked' : ''} style="width:20px;height:20px;flex:none"><span class="t">${esc(v.ma)}<br><small>${esc(v.moTa || '')}</small></span></label>`).join('')}</div>
    <div class="f"><label>Giới hạn xóm (để trống = toàn thôn)</label><div class="chips" style="flex-wrap:wrap">${(D.xoms || []).map(x => `<label class="chip"><input type="checkbox" name="tkXom" value="${esc(x)}" ${xs.includes(x) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</div></div>
    <div class="f"><label>Cấp thêm quyền riêng</label><div class="chips" style="flex-wrap:wrap">${D.perms.filter(([q]) => uq.includes(q)).map(([q, l]) => `<label class="chip" title="${esc(l)}"><input type="checkbox" name="tkQ" value="${q}" ${qt.includes(q) ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div></div>
    <div class="f"><label>Tổ chức phụ trách (bắt buộc với tài khoản đoàn thể; gồm cả tổ chức trực thuộc)</label>${(D.tcDs || []).length ? `<div class="chips" style="flex-wrap:wrap">${D.tcDs.map(o => `<label class="chip"><input type="checkbox" name="tkTc" value="${esc(o.ma)}" ${tcs.includes(o.ma) ? 'checked' : ''}> ${esc(o.ten)}</label>`).join('')}</div>` : '<div class="hint">Chưa có tổ chức: tạo ở Thêm → Tổ chức và nhân sự.</div>'}</div>
    <div class="f"><label for="tkHh">Quyền hết hạn (dd/mm/yyyy, để trống = không thời hạn)</label><input id="tkHh" value="${esc(t ? t.hetHan || '' : '')}"></div>
    <div class="f"><label for="tkPw">${t ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu ban đầu (ít nhất 8 ký tự)'}</label><input id="tkPw" type="password" autocomplete="new-password"></div>
    <div class="f"><label for="tkTt">Trạng thái</label><select id="tkTt"><option ${t && t.trangThai === 'Khóa' ? '' : 'selected'}>Hoạt động</option><option ${t && t.trangThai === 'Khóa' ? 'selected' : ''}>Khóa</option></select></div>
    <div class="btns"><button class="btn" type="submit">Lưu</button>${t && t.ma !== D.me.user ? `<button type="button" class="btn ghost" onclick="thuHoi(${A(t.ma)})">${ic('logout')} Thu hồi phiên</button><button type="button" class="btn danger" onclick="xoaTk(${A(t.ma)})">Xóa</button>` : ''}</div></form>`);
}
function luuTk(ma) {
  const g = n => [...document.querySelectorAll(`input[name=${n}]:checked`)].map(x => x.value).join(',');
  const o = { ma: ma || $('#tkMa').value.trim(), hoTen: $('#tkTen').value.trim(), vaiTro: g('tkVt'), xom: g('tkXom'), quyenThem: g('tkQ'), toChuc: g('tkTc'), hetHan: $('#tkHh').value.trim(), matKhau: $('#tkPw').value, trangThai: $('#tkTt').value };
  if (!o.vaiTro) return toast('Chọn ít nhất một vai trò.');
  xacThucLai('Lưu tài khoản, quyền', async xt => { setD(await api('saveTk', Object.assign(o, xt))); toast('Đã lưu. Nếu quyền thay đổi, người đó phải đăng nhập lại.'); render(); });
}
function xoaTk(ma) { if (!ask('Xóa tài khoản ' + ma + '?')) return; xacThucLai('Xóa tài khoản', async xt => { setD(await api('deleteTk', Object.assign({ ma }, xt))); toast('Đã xóa.'); render(); }); }
function formVt(ma) {
  const v = ma ? D.vt.find(x => x.ma === ma) : null, q = v ? String(v.quyen).split(',') : [];
  openSheet(v ? 'Vai trò: ' + v.ma : 'Thêm vai trò', `<form onsubmit="event.preventDefault();luuVt(${A(ma || '')})"><div class="f"><label for="vtMa">Tên vai trò</label><input id="vtMa" value="${esc(v ? v.ma : '')}" ${v ? 'readonly' : ''}></div>
    <div class="f"><label for="vtMt">Mô tả</label><input id="vtMt" value="${esc(v ? v.moTa || '' : '')}"></div>
    <div class="f"><label>Quyền</label>${D.perms.map(([k, l]) => `<label class="mem"><input type="checkbox" name="vtQ" value="${k}" ${q.includes(k) ? 'checked' : ''} ${ma === 'Super Admin' || !D.me.laSuper ? 'disabled' : ''} style="width:20px;height:20px;flex:none"><span class="t">${esc(l)}<br><small class="muted">${k}</small></span></label>`).join('')}</div>
    ${ma === 'Super Admin' || !D.me.laSuper ? '<p class="muted">' + (ma === 'Super Admin' ? 'Vai trò Super Admin luôn có toàn quyền.' : 'Chỉ Super Admin sửa được vai trò.') + '</p>' : `<div class="btns"><button class="btn" type="submit">Lưu vai trò</button>${v && v.heThong !== 'Có' ? `<button type="button" class="btn danger" onclick="xacThucLai('Xóa vai trò',async xt=>{setD(await api('deleteVaiTro',Object.assign({ma:${A(ma)}},xt)));render()})">Xóa</button>` : ''}</div>`}</form>`);
}
function luuVt(ma) { const o = { ma: ma || $('#vtMa').value.trim(), moTa: $('#vtMt').value.trim(), quyen: [...document.querySelectorAll('input[name=vtQ]:checked')].map(x => x.value).join(',') };
  xacThucLai('Lưu vai trò ' + o.ma, async xt => { setD(await api('saveVaiTro', Object.assign(o, xt))); toast('Đã lưu. Người có vai trò này phải đăng nhập lại.'); render(); }); }

/* ---------------- Xác thực 2 lớp ---------------- */
let MFA_TAM = null;
function vMfa() {
  const bat = D.me.mfa;
  return `<div class="hero"><small>Bảo mật tài khoản</small><b>Xác thực 2 lớp</b><span>Khi đăng nhập, ngoài mật khẩu cần nhập mã 6 số đổi mỗi 30 giây trong ứng dụng xác thực miễn phí (Google Authenticator, Microsoft Authenticator…).</span></div>
  ${D.me.needMfa ? '<div class="alertb">' + ic('alert', 24) + '<span><b>Tài khoản của bạn bắt buộc bật xác thực 2 lớp</b><small>Hoàn tất bước dưới đây để tiếp tục làm việc.</small></span></div>' : ''}
  ${bat ? `<div class="card"><h3>${ic('check')} Đã bật xác thực 2 lớp</h3><p class="muted">Mất điện thoại: nhờ Admin khác thu hồi phiên và đặt lại.</p><button class="btn danger" onclick="xacThucLai('Tắt xác thực 2 lớp',async xt=>{const r=await api('mfaTat',xt);SES.token=r.token;sesSet(SES);loadCB();toast('Đã tắt.')})">Tắt xác thực 2 lớp</button></div>`
  : !MFA_TAM ? `<div class="card"><ol class="muted" style="padding-left:20px"><li>Cài ứng dụng xác thực trên điện thoại.</li><li>Bấm "Bắt đầu", quét QR hoặc nhập khóa.</li><li>Nhập mã 6 số đang hiện trong ứng dụng.</li></ol><button class="btn" onclick="api('mfaBatDau',{}).then(r=>{MFA_TAM=r;render()}).catch(()=>{})">${ic('shield')} Bắt đầu</button></div>`
  : `<div class="card" style="text-align:center"><div style="display:inline-block;background:#fff;padding:8px;border-radius:12px">${QR.svg(MFA_TAM.uri, 200)}</div><p>Khóa nhập tay:<br><b style="font-family:monospace;font-size:17px;letter-spacing:.05em">${esc(MFA_TAM.khoa)}</b></p>
    <a class="btn ghost" href="${esc(MFA_TAM.uri)}">Mở bằng ứng dụng xác thực trên máy này</a>
    <div class="f" style="text-align:left;margin-top:12px"><label for="mfaOtp">Mã 6 số trong ứng dụng</label><input id="mfaOtp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
    <button class="btn" onclick="api('mfaXacNhan',{otp:$('#mfaOtp').value}).then(r=>{MFA_TAM=null;SES.token=r.token;SES.needMfa=false;sesSet(SES);loadCB();toast('Đã bật xác thực 2 lớp.')}).catch(()=>{})">${ic('check')} Xác nhận</button><p class="muted">Không chụp màn hình, không gửi khóa này cho ai.</p></div>`}`;
}

/* ---------------- Kiểm tra hệ thống (Smart Setup) ---------------- */
let KT = null;
function vKiemTra() {
  if (!KT) { const t = Date.now(); Promise.all([api('ping', {}, true), api('kiemTraHeThong', {}, true)]).then(([p, k]) => { KT = Object.assign(k, { ping: p, ms: Date.now() - t }); render(); }).catch(e => { KT = { loi: e.message }; render(); }); return skel(4); }
  if (KT.loi) return `<div class="alertb">${ic('alert', 24)}<span><b>Không kết nối được máy chủ</b><small>${esc(KT.loi)}. Kiểm tra API_URL trong config.js và quyền truy cập Web App.</small></span></div>`;
  const nhom = [...new Set(KT.kiemTra.map(x => x.nhom))], can_ = KT.kiemTra.filter(x => !x.ok);
  return `<div class="hero ${can_.some(x => x.muc === 'Khẩn' || x.muc === 'Cần làm') ? '' : 'green'}"><small>Smart Setup · phiên bản ${esc(KT.phienBan)} · dữ liệu ${esc(KT.schema)}</small><b>Kiểm tra tình trạng hệ thống</b><span>Máy chủ phản hồi trong ${KT.ms} ms lúc ${esc(KT.luc)}. ${can_.length ? can_.length + ' mục cần xử lý.' : 'Mọi mục đều ổn.'}</span></div>
  <div class="btns"><button class="btn ghost sm" onclick="KT=null;render()">${ic('refresh')} Kiểm tra lại</button></div>
  ${nhom.map(n => `<div class="card"><h3>${esc(n)}</h3>${KT.kiemTra.filter(x => x.nhom === n).map(x => `<div class="mem"><span class="t"><b>${esc(x.ten)}</b>${x.goiY ? `<br><small>${esc(x.goiY)}</small>` : ''}</span><span class="tag ${x.ok ? 'g' : x.muc === 'Theo dõi' ? '' : x.muc === 'Nên làm' ? 'w' : 'r'}">${esc(x.muc)}</span></div>`).join('')}</div>`).join('')}
  <p class="muted">Việc Admin làm thủ công (không tự động được): triển khai Web App, dán URL vào config.js, bật GitHub Pages, bật 2 lớp, cho phép nhập dữ liệu thật. Xem docs/HUONG_DAN_TRIEN_KHAI.md.</p>`;
}

/* ---------------- QR truy cập, poster, hướng dẫn cài đặt ---------------- */
function vQRTruyCap() {
  const url = S.qrUrl || appUrl() || '';
  return `<div class="hero"><small>Lan tỏa ứng dụng</small><b>QR truy cập, hướng dẫn cài đặt</b><span>Chỉ dùng URL chính thức của thôn. QR không chứa dữ liệu cá nhân.</span></div>
  <div class="card"><div class="f"><label for="qrU">URL chính thức của ứng dụng</label><input id="qrU" value="${esc(url)}" placeholder="https://…github.io/…" onchange="S.qrUrl=this.value.trim();render()"></div>
    ${/^https:\/\//.test(url) ? `<div style="text-align:center"><div id="qrBox" style="display:inline-block;background:#fff;padding:10px;border-radius:16px">${QR.svg(url, 240)}</div></div>
    <div class="btns"><button class="btn" onclick="printHtml(posterQR(${A(url)}))">${ic('print')} In poster A4</button><button class="btn ghost" onclick="taiQR(${A(url)})">${ic('download')} Tải ảnh QR</button></div>`
    : '<p class="muted">Nhập URL bắt đầu bằng https:// (địa chỉ GitHub Pages sau khi triển khai). Bản demo chưa có URL chính thức.</p>'}</div>
  ${huongDanCaiHtml()}`;
}
function huongDanCaiHtml() {
  return `<div class="card"><h3>${ic('download')} Cài Thượng Hòa News+ (miễn phí, không qua kho ứng dụng)</h3>
    <div class="sec">Android (Chrome)</div><p>Mở đường link → menu ⋮ → <b>Cài đặt ứng dụng</b> (hoặc Thêm vào màn hình chính).</p>
    <div class="sec">iPhone (Safari)</div><p>Mở bằng <b>Safari</b> → nút Chia sẻ → <b>Thêm vào MH chính</b>.</p>
    <div class="sec">Máy tính Windows (Chrome, Edge)</div><p>Mở đường link → biểu tượng <b>Cài đặt</b> ở cuối thanh địa chỉ (hoặc menu → Ứng dụng → Cài đặt Thượng Hòa News+) → app mở cửa sổ riêng; bấm chuột phải biểu tượng trên Taskbar → <b>Ghim vào thanh tác vụ</b>.</p>
    <div class="sec">Mở từ Zalo, Facebook</div><p>Trình duyệt bên trong Zalo/Facebook không cài được app. Bấm ⋯ (góc trên) → <b>Mở bằng trình duyệt</b> rồi cài như trên.</p>
    <p class="muted">Không cài vẫn dùng được trực tiếp trên trình duyệt. Ứng dụng tự cập nhật khi có phiên bản mới.</p></div>`;
}
function posterQR(url) {
  return `<div style="text-align:center;font-family:Arial,sans-serif;padding:20mm 10mm"><div style="font-size:30pt;font-weight:900;color:#0B3B9E">THƯỢNG HÒA NEWS+</div><div style="font-size:15pt;font-weight:700">NỀN TẢNG CÔNG DÂN SỐ · ${esc((INFO.TenThon || 'Thôn Thượng Hòa') + ' – ' + (INFO.TenXa || 'Xã Vạn Tường'))}</div>
    <div style="font-size:14pt;color:#a16207;margin:4mm 0 10mm">Kết nối thông tin – Nâng tầm tiện ích</div><div style="display:inline-block;border:3px solid #071A3D;border-radius:8mm;padding:6mm">${QR.svg(url, 300)}</div>
    <div style="font-size:16pt;font-weight:700;margin-top:8mm">Quét mã để mở ứng dụng</div><div style="font-size:12pt;margin-top:2mm">${esc(url)}</div>
    <div style="text-align:left;font-size:12pt;margin:10mm auto 0;max-width:150mm;line-height:1.5"><b>Cài vào điện thoại:</b> Android: menu ⋮ → Cài đặt ứng dụng. iPhone: Safari → Chia sẻ → Thêm vào MH chính. Mở từ Zalo: ⋯ → Mở bằng trình duyệt.<br><b>Miễn phí</b> · xem tin, thông báo không cần đăng nhập.</div></div>`;
}
function taiQR(url) { const svg = QR.svg(url, 600), img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 600; c.getContext('2d').drawImage(img, 0, 0); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'qr-thuong-hoa-news.png'; a.click(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
function huongDanCai() { if (DEFER) return doInstall(); openSheet('Cài Thượng Hòa News+', huongDanCaiHtml()); }

async function luuAnhXaNK() { const o = {}; Object.keys(NHAP.map).forEach(k => { if (NHAP.map[k] != null) o[k] = NHAP.head[NHAP.map[k]]; });
  try { const r = await api('luuAnhXa', { ten: 'nk', anhXa: o }); D.cfg = Object.assign({}, D.cfg, { AnhXaNhap: JSON.stringify(r) }); toast('Đã lưu ánh xạ cột, dùng chung mọi máy.'); } catch (e) { } }
