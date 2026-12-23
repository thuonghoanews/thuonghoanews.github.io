/* ====================================================================
   THƯỢNG HÒA NEWS+ · THƯỢNG HÒA COPILOT (3.0) — AI hỗ trợ, con người kiểm soát
   Hộp thư 360: tải PDF/Word/ảnh, chụp văn bản, dán tin Zalo, dán văn bản, đường dẫn, giọng nói, nhập tay
   Đọc văn bản TRÊN MÁY: PDF.js, Mammoth (Word), Tesseract (OCR tiếng Việt) — tải khi cần, mã nguồn mở, miễn phí
   Trích xuất bằng quy tắc (không suy diễn; thiếu thì để trống, ghi "chưa chắc")
   Smart Publisher: 10 sản phẩm từ một văn bản, tạo BẢN NHÁP; phát hành theo quy trình duyệt sẵn có
   Giao việc · Trung tâm AI (mặc định tắt – Zero Cost)
   ==================================================================== */
let HT = null, HT1 = null, NV = null, AIS = null;
const LIB = {
  pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', pdfw: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  docx: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js', ocr: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
};
const napJS = (u, ok) => ok() ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = () => rej(new Error('Không tải được thư viện đọc tệp (cần mạng). Hãy dán nội dung văn bản vào ô nhập.')); document.head.appendChild(s); });
const MUC_DO = ['Công khai', 'Nội bộ', 'Dữ liệu cá nhân', 'Dữ liệu nhạy cảm', 'Hạn chế tiếp cận'];

/* ---------------- Đọc tệp trên máy ---------------- */
async function docTep(f, tien) {
  const ten = f.name || 'tep', ext = (ten.split('.').pop() || '').toLowerCase();
  if (f.size > 25e6) throw new Error('Tệp quá lớn (tối đa 25 MB).');
  if (ext === 'pdf' || f.type === 'application/pdf') {
    await napJS(LIB.pdf, () => window.pdfjsLib); pdfjsLib.GlobalWorkerOptions.workerSrc = LIB.pdfw;
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise; let out = '', trang = 0;
    for (let i = 1; i <= Math.min(pdf.numPages, 60); i++) { tien && tien('Đọc trang ' + i + '/' + pdf.numPages);
      const c = await (await pdf.getPage(i)).getTextContent(); let last = null, line = '';
      c.items.forEach(it => { const y = Math.round(it.transform[5]); if (last !== null && Math.abs(y - last) > 3) { out += line.trim() + '\n'; line = ''; } line += it.str + (it.hasEOL ? '\n' : ' '); last = y; });
      out += line.trim() + '\n\n'; if (c.items.length) trang++; }
    if (out.replace(/\s/g, '').length < 30) { tien && tien('PDF dạng ảnh: chuyển sang nhận dạng chữ…'); return { loai: 'PDF', text: await ocrPdf(pdf, tien), ocr: true }; }
    return { loai: 'PDF', text: out.trim(), trang: pdf.numPages };
  }
  if (ext === 'docx') { await napJS(LIB.docx, () => window.mammoth); const r = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() }); return { loai: 'Word', text: r.value.trim() }; }
  if (ext === 'doc') throw new Error('Tệp .doc (Word cũ): mở bằng Word, lưu lại thành .docx hoặc PDF rồi tải lên.');
  if (/^image\//.test(f.type) || /^(jpg|jpeg|png|webp|heic)$/.test(ext)) return { loai: 'Ảnh', text: await ocrAnh(f, tien), ocr: true };
  if (ext === 'txt' || /^text\//.test(f.type)) return { loai: 'Văn bản dán', text: await f.text() };
  throw new Error('Chưa hỗ trợ loại tệp này. Dùng PDF, Word (.docx), ảnh hoặc dán nội dung.');
}
async function ocrAnh(src, tien) {
  await napJS(LIB.ocr, () => window.Tesseract);
  const r = await Tesseract.recognize(src, 'vie', { logger: m => tien && m.status && tien('Nhận dạng chữ: ' + Math.round((m.progress || 0) * 100) + '%') });
  const t = r.data.text || '', conf = r.data.confidence || 0;
  return (conf < 70 ? '[NHẬN DẠNG CHƯA CHẮC CHẮN – độ tin cậy ' + Math.round(conf) + '%: đối chiếu kỹ với bản gốc]\n' : '') + t.trim();
}
async function ocrPdf(pdf, tien) {
  let out = '';
  for (let i = 1; i <= Math.min(pdf.numPages, 15); i++) { const pg = await pdf.getPage(i), vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; tien && tien('Nhận dạng trang ' + i); out += await ocrAnh(c, tien) + '\n\n'; }
  return out.trim();
}

/* ---------------- Trích xuất bằng quy tắc: chỉ lấy điều có trong văn bản ---------------- */
function trichXuat(t) {
  t = String(t || ''); const L = t.split(/\n+/).map(x => x.trim()).filter(Boolean), r = {}, chac = {};
  const m1 = t.match(/Số\s*[:.]?\s*([0-9]{1,5}\s*\/\s*[A-ZĐ0-9\-–\/.]+)/); if (m1) { r.soKyHieu = m1[1].replace(/\s/g, ''); chac.soKyHieu = true; }
  const m2 = t.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/i); if (m2) { r.ngayBanHanh = ('0' + m2[1]).slice(-2) + '/' + ('0' + m2[2]).slice(-2) + '/' + m2[3]; chac.ngayBanHanh = true; }
  const dv = L.slice(0, 8).filter(x => /^(ỦY BAN|UỶ BAN|UBND|ĐẢNG ỦY|ĐẢNG UỶ|BAN |CÔNG AN|TRƯỜNG|TRẠM|HỘI |MẶT TRẬN|BCH|CHI BỘ|THÔN |BAN CHỈ)/.test(x) && !/^(THÔNG BÁO|KẾ HOẠCH|GIẤY MỜI|QUYẾT ĐỊNH|CÔNG VĂN|CHỈ THỊ|HƯỚNG DẪN|BÁO CÁO|TỜ TRÌNH|CHƯƠNG TRÌNH)\b/.test(x) && x === x.toUpperCase());
  if (dv.length) { r.donVi = dv.slice(0, 2).join(' – '); chac.donVi = true; }
  const lv = L.findIndex(x => /^(THÔNG BÁO|KẾ HOẠCH|GIẤY MỜI|QUYẾT ĐỊNH|CÔNG VĂN|CHỈ THỊ|HƯỚNG DẪN|BÁO CÁO|TỜ TRÌNH|CHƯƠNG TRÌNH)\b/.test(x));
  if (lv >= 0) { r.loaiVB = L[lv].match(/^[A-ZĐÔƠƯÂÊĂÁÀẢÃẠ ]+/)[0].trim(); const nhan = /^(Thời gian|Địa điểm|Thành phần|Kính gửi|Căn cứ|Thực hiện|Số|Nội dung|[-–•+]|\d+\.)/i, l2 = L[lv + 2] || ''; const ty = L[lv + 1] + (l2 && !nhan.test(l2) && /^[a-zà-ỹđ]/.test(l2) ? ' ' + l2 : ''); const mv = ty.match(/^(V\/v|Về việc|Về)\s*(.+)/i); if (mv) { r.trichYeu = mv[2].trim(); chac.trichYeu = true; } }
  if (!r.trichYeu) { const mv = t.match(/V\/v[:.]?\s*([^\n]+)/i); if (mv) { r.trichYeu = mv[1].trim(); chac.trichYeu = true; } }
  const tg = t.match(/(?:vào lúc|lúc|thời gian\s*[:.]?)\s*([^\n.;]{0,20}\d{1,2}\s*(?:giờ|h|:)\s*\d{0,2}[^\n.;]{0,40}(?:\d{1,2}\/\d{1,2}\/\d{4}|ngày\s+\d{1,2}\s+tháng\s+\d{1,2}(?:\s+năm\s+\d{4})?))/i);
  if (tg) { r.thoiGian = tg[1].replace(/\s+/g, ' ').trim(); chac.thoiGian = /\d{4}/.test(r.thoiGian); }
  const dd = t.match(/(?:Địa điểm|tại)\s*[:.]?\s*([^\n.;]{4,90})/i); if (dd) { r.diaDiem = dd[1].trim(); chac.diaDiem = /Địa điểm/i.test(dd[0]); }
  const tp = t.match(/(?:Thành phần|Đối tượng)\s*(?:tham dự|mời)?\s*[:.]\s*([^\n]{4,200})/i); if (tp) { r.doiTuong = tp[1].trim(); chac.doiTuong = true; }
  const hn = t.match(/(?:trước ngày|chậm nhất (?:là )?(?:ngày)?|hạn chót|thời hạn)\s*[:.]?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i); if (hn) { r.thoiHan = hn[1]; chac.thoiHan = true; }
  const nv = L.filter(x => /^[-–•+]\s*/.test(x) && /(giao|chịu trách nhiệm|tổ chức|triển khai|báo cáo|thực hiện|phối hợp|chuẩn bị|tuyên truyền|vận động|kiểm tra|rà soát)/i.test(x)).map(x => x.replace(/^[-–•+]\s*/, '')).slice(0, 12);
  if (nv.length) { r.nhiemVu = nv; chac.nhiemVu = false; }
  const yc = L.filter(x => /(đề nghị|yêu cầu|kính đề nghị|đề nghị các)/i.test(x)).slice(0, 6); if (yc.length) r.yeuCau = yc;
  r.noiDungChinh = L.filter(x => x.length > 40 && !/^(Nơi nhận|-\s*Lưu|TM\.|KT\.|T\/M)/.test(x)).slice(0, 6).join('\n');
  r._chac = chac; return r;
}
/** Quét dữ liệu nhạy cảm trước khi dùng AI hoặc công khai (không thay cho kiểm tra của cán bộ). */
function quetNC(t) { const o = []; t = String(t || '');
  if (/\b\d{12}\b/.test(t)) o.push('số CCCD'); if (/\b0\d{9}\b/.test(t.replace(/[.\s-](?=\d)/g, ''))) o.push('số điện thoại'); if (/(sinh ngày|ngày sinh|năm sinh)\s*[:\-]?\s*\d/i.test(t)) o.push('ngày sinh');
  if (/\b1\d\.\d{4,}\s*,\s*10\d\.\d{4,}/.test(t)) o.push('tọa độ GPS'); if (/(hộ nghèo|cận nghèo|bệnh|chẩn đoán|nợ|thu nhập)/i.test(t)) o.push('hoàn cảnh, sức khỏe, tài chính'); return o; }

/* ---------------- Hộp thư 360 ---------------- */
function loadHT() { return api('dsHopThu', {}, true).then(d => { HT = d; render(); }).catch(() => { HT = []; render(); }); }
function vHopThu() {
  if (S.htMo) return vMotVanBan();
  if (!HT) { loadHT(); return skel(3); }
  const giong = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  return `<div class="hero"><small>Thượng Hòa Copilot</small><b>Hộp thư 360</b><span>Tiếp nhận văn bản trên điện thoại, biên tập tiếp trên máy tính. Đọc tệp ngay trên máy của bạn; máy chủ chỉ lưu nội dung chữ.</span></div>
  <div class="drop" ondragover="event.preventDefault();this.classList.add('on')" ondragleave="this.classList.remove('on')" ondrop="event.preventDefault();this.classList.remove('on');nhanTep(event.dataTransfer.files)">
    ${ic('inbox', 34)}<b>Kéo thả PDF, Word, ảnh văn bản vào đây</b><span class="muted">hoặc chọn cách tiếp nhận</span>
    <div class="btns" style="justify-content:center"><label class="btn sm" style="cursor:pointer">${ic('upload')} Chọn tệp<input type="file" accept=".pdf,.docx,.doc,.txt,image/*" multiple hidden onchange="nhanTep(this.files)"></label>
    <label class="btn ghost sm" style="cursor:pointer">${ic('camera')} Chụp văn bản<input type="file" accept="image/*" capture="environment" hidden onchange="nhanTep(this.files)"></label>
    <button class="btn ghost sm" onclick="formDan('Tin nhắn Zalo')">${ic('chat')} Dán tin Zalo</button><button class="btn ghost sm" onclick="formDan('Văn bản dán')">${ic('edit')} Dán văn bản</button>
    <button class="btn ghost sm" onclick="formDan('Đường dẫn')">${ic('globe')} Đường dẫn bài viết</button>${giong ? `<button class="btn ghost sm" onclick="nhapGiong()">${ic('mic')} Nói</button>` : ''}<button class="btn ghost sm" onclick="formDan('Nhập tay')">${ic('plus')} Nhập tay</button></div></div>
  <div id="htTien" class="muted"></div>
  <div class="list">${HT.length ? HT.map(h => `<button class="item" onclick="moHT(${A(h.ma)})"><span class="av ${h.mucDo === 'Công khai' ? '' : 'n'}">${ic(h.loai === 'PDF' ? 'news' : h.loai === 'Ảnh' ? 'image' : h.loai === 'Tin nhắn Zalo' ? 'chat' : 'edit', 20)}</span><span class="t"><b>${esc(h.tenTep || h.noiDung.slice(0, 60))}</b><small>${esc(h.thoiGian)} · ${esc(h.loai)} · ${esc(h.nguoiNhan)} · ${esc(h.mucDo)}</small></span><span class="tag ${h.trangThai === 'Đã tạo nội dung' ? 'g' : h.trangThai === 'Đã bị thay thế' ? 'r' : 'w'}">${esc(h.trangThai)}</span></button>`).join('') : emptyArt('Hộp thư trống.')}</div>`;
}
async function nhanTep(files) {
  for (const f of [...(files || [])]) {
    const t = $('#htTien'), tien = m => { if (t) t.textContent = f.name + ': ' + m; };
    try { tien('đang đọc…'); const r = await docTep(f, tien);
      const x = await api('luuHopThu', { loai: r.loai, tenTep: f.name, mucDo: 'Nội bộ', noiDung: r.text, trichXuat: trichXuat(r.text), ghiChu: r.ocr ? 'Nhận dạng chữ từ ảnh: cần đối chiếu bản gốc.' : '' });
      tien('đã tiếp nhận ' + x.hop.ma); HT = null; S.htMo = x.hop.ma; HT1 = x.hop; render();
    } catch (e) { tien(e.message); toast(e.message); }
  }
}
function formDan(loai) {
  openForm(loai, [{ k: 'tenTep', label: 'Tiêu đề, tên văn bản' }, { k: 'nguon', label: loai === 'Đường dẫn' ? 'Đường dẫn (https)' : 'Nguồn (VD: UBND xã, nhóm Zalo cán bộ)' },
    { k: 'mucDo', label: 'Mức độ công khai', type: 'select', opts: MUC_DO, def: 'Nội bộ' }, { k: 'noiDung', label: loai === 'Đường dẫn' ? 'Nội dung bài viết (dán vào; app không tự lấy trang web khác)' : 'Nội dung', type: 'textarea', rows: 10, req: 1 }], {},
    async o => { const x = await api('luuHopThu', Object.assign(o, { loai, trichXuat: trichXuat(o.noiDung) })); closeSheet(); HT = null; S.htMo = x.hop.ma; HT1 = x.hop; render(); });
}
function nhapGiong() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(); r.lang = 'vi-VN'; r.continuous = true; r.interimResults = true; let text = '';
  openSheet('Nói nội dung', `<p class="muted">Đang nghe… nói chậm, rõ. Bấm "Xong" khi kết thúc. (Tùy trình duyệt, âm thanh có thể được xử lý bởi dịch vụ nhận dạng của trình duyệt – không nói thông tin cá nhân.)</p><div id="gnKq" class="card pre" style="min-height:80px"></div><button class="btn" id="gnXong">Xong</button>`);
  r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(' '); $('#gnKq').textContent = text; };
  r.onerror = e => toast('Không nhận được giọng nói: ' + e.error); r.start();
  $('#gnXong').onclick = async () => { r.stop(); closeSheet(); if (!text.trim()) return; const x = await api('luuHopThu', { loai: 'Giọng nói', tenTep: 'Ghi âm ' + new Date().toLocaleString('vi-VN'), mucDo: 'Nội bộ', noiDung: text, trichXuat: trichXuat(text) }); HT = null; S.htMo = x.hop.ma; HT1 = x.hop; render(); };
}
async function moHT(ma) { try { HT1 = await api('xemHopThu', { ma }); S.htMo = ma; S.spSel = null; render(); } catch (e) { } }

const SP = [['thongbao', 'Thông báo ngắn', 'bell'], ['tintuc', 'Bài tin tức', 'news'], ['zalo', 'Tin nhắn Zalo', 'chat'], ['facebook', 'Bài Facebook', 'globe'], ['truyenthanh', 'Bản tin truyền thanh', 'radio'],
  ['giaymoi', 'Giấy mời', 'mail'], ['sukien', 'Sự kiện lịch cộng đồng', 'calendar'], ['banner', 'Banner thông báo', 'image'], ['nhiemvu', 'Nhiệm vụ cán bộ', 'task'], ['homnay', 'Hôm nay cần biết', 'sun']];
function vMotVanBan() {
  const h = HT1; if (!h) { moHT(S.htMo); return skel(3); }
  const tx = (() => { try { return JSON.parse(h.trichXuat || '{}'); } catch (e) { return {}; } })(), c = tx._chac || {};
  const F = [['soKyHieu', 'Số, ký hiệu'], ['ngayBanHanh', 'Ngày ban hành'], ['donVi', 'Đơn vị ban hành'], ['loaiVB', 'Loại văn bản'], ['trichYeu', 'Trích yếu'], ['thoiGian', 'Thời gian thực hiện'], ['diaDiem', 'Địa điểm'], ['doiTuong', 'Đối tượng, thành phần'], ['thoiHan', 'Thời hạn']];
  const nc = quetNC(h.noiDung); if (!AIS) api('trangThaiAI', {}, true).then(d => AIS = d).catch(() => { });
  return `<button class="chip" style="margin-bottom:10px" onclick="S.htMo=null;HT1=null;HT=null;render()">${ic('back', 16)} Hộp thư</button>
  <div class="hero"><small>${esc(h.ma)} · ${esc(h.loai)} · tiếp nhận ${esc(h.thoiGian)} bởi ${esc(h.nguoiNhan)}</small><b>${esc(h.tenTep || 'Văn bản tiếp nhận')}</b><span>Nguồn: ${esc(h.nguon || 'chưa ghi')} · ${esc(h.trangThai)}${h.thayThe ? ' · đính chính cho ' + esc(h.thayThe) : ''}</span></div>
  ${h.trangThai === 'Đã bị thay thế' ? `<div class="alertb">${ic('alert', 24)}<span><b>Văn bản này đã bị đính chính/thay thế</b><small>Kiểm tra lại các nội dung đã tạo: ${esc(h.lienKet || 'không có')}</small></span></div>` : ''}
  <div class="row" style="flex-wrap:wrap"><select onchange="capNhatHT({mucDo:this.value})" aria-label="Mức độ công khai">${MUC_DO.map(m => `<option ${m === h.mucDo ? 'selected' : ''}>${m}</option>`).join('')}</select>
    <button class="btn ghost sm" onclick="formThayThe(${A(h.ma)})">Có văn bản đính chính</button><button class="btn ghost sm" onclick="capNhatHT({trangThai:'Lưu trữ'})">Lưu trữ</button></div>
  ${nc.length ? `<p class="tag r" style="display:inline-block">Có thể chứa: ${esc(nc.join(', '))} – không công khai, không gửi AI</p>` : ''}
  <div class="split"><div class="card"><h3>${ic('news')} Văn bản gốc (nội dung chữ)</h3><div class="pre goc">${esc(h.noiDung)}</div></div>
  <div class="card"><h3>${ic('list')} Trích xuất</h3><p class="muted">Ô có dấu ? là chưa chắc chắn, cần đối chiếu. Ô trống = văn bản không ghi rõ (không tự suy diễn).</p>
    ${F.map(([k, l]) => `<div class="f"><label for="tx_${k}">${l}${tx[k] && !c[k] ? ' <span class="tag w">?</span>' : ''}</label><input id="tx_${k}" value="${esc(tx[k] || '')}"></div>`).join('')}
    <div class="f"><label for="tx_nhiemVu">Nhiệm vụ, yêu cầu ${tx.nhiemVu ? '<span class="tag w">?</span>' : ''}</label><textarea id="tx_nhiemVu" rows="3">${esc((tx.nhiemVu || []).join('\n'))}</textarea></div>
    <button class="btn ghost" onclick="luuTX()">${ic('check')} Lưu trích xuất</button></div></div>
  <h2>Smart Publisher – chọn sản phẩm cần tạo</h2>
  <div class="ugrid">${SP.map(([k, l, i]) => `<button class="u" onclick="taoSP(${A(k)})"><i style="background:var(--gradbtn)">${ic(i, 22)}</i>${l}</button>`).join('')}</div>
  <p class="muted">Bản nháp tạo từ mẫu soạn sẵn ngay trên máy (không tốn phí). AI chỉ hỗ trợ biên tập khi Admin bật và văn bản ở mức "Công khai". Không có nội dung nào tự phát hành.</p>
  ${h.lienKet ? `<p class="muted">Nội dung đã tạo từ văn bản này: ${esc(h.lienKet)}</p>` : ''}`;
}
function txHienTai() { const o = {}; ['soKyHieu', 'ngayBanHanh', 'donVi', 'loaiVB', 'trichYeu', 'thoiGian', 'diaDiem', 'doiTuong', 'thoiHan'].forEach(k => { const e = $('#tx_' + k); if (e) o[k] = e.value.trim(); });
  const nv = $('#tx_nhiemVu'); o.nhiemVu = nv ? nv.value.split('\n').map(x => x.trim()).filter(Boolean) : []; const old = (() => { try { return JSON.parse(HT1.trichXuat || '{}'); } catch (e) { return {}; } })();
  o._chac = Object.assign({}, old._chac || {}); Object.keys(o).forEach(k => { if (k !== '_chac' && o[k] !== old[k] && (o[k] || '').length) o._chac[k] = true; }); o.noiDungChinh = old.noiDungChinh; o.sanPham = old.sanPham; return o; }
async function luuTX() { try { const x = await api('luuHopThu', { ma: HT1.ma, pb: HT1.pb, trichXuat: txHienTai() }); HT1 = x.hop; toast('Đã lưu. Mở trên máy khác sẽ thấy bản mới.'); render(); } catch (e) { } }
async function capNhatHT(o) { try { HT1 = await api('capNhatHopThu', Object.assign({ ma: HT1.ma }, o)); toast('Đã cập nhật.'); render(); } catch (e) { } }
function formThayThe(ma) {
  openForm('Văn bản đính chính / thay thế', [{ k: 'tenTep', label: 'Tên văn bản mới', req: 1 }, { k: 'nguon', label: 'Nguồn' }, { k: 'noiDung', label: 'Nội dung văn bản mới', type: 'textarea', rows: 8, req: 1 }], {},
    async o => { const x = await api('luuHopThu', Object.assign(o, { loai: 'Văn bản dán', mucDo: HT1.mucDo, thayThe: ma, trichXuat: trichXuat(o.noiDung) })); closeSheet();
      if (x.canhBaoCapNhat.length) alert('Cần cập nhật các nội dung đã tạo từ văn bản cũ: ' + x.canhBaoCapNhat.join(', ') + '. Mở Thông báo, Giấy mời, Sự kiện… để sửa hoặc lưu trữ.');
      HT = null; S.htMo = x.hop.ma; HT1 = x.hop; render(); });
}

/* ---------------- Smart Publisher: mẫu soạn sẵn (không suy diễn) ---------------- */
const CB_ = '[cần bổ sung]';
function banNhapMau(loai, f, h) {
  const ty = f.trichYeu || h.tenTep || CB_, nguon = [f.loaiVB, f.soKyHieu ? 'số ' + f.soKyHieu : '', f.ngayBanHanh ? 'ngày ' + f.ngayBanHanh : '', f.donVi ? 'của ' + f.donVi : ''].filter(Boolean).join(' ');
  const tg = f.thoiGian || CB_, dd = f.diaDiem || CB_, dt = f.doiTuong || '', thon = INFO.TenThon || 'thôn', chinh = f.noiDungChinh || '';
  const tieuDe = ty.charAt(0).toUpperCase() + ty.slice(1);
  switch (loai) {
    case 'thongbao': return { tieuDe, noiDung: `${nguon ? 'Thực hiện ' + nguon + ', ' : ''}Ban Nhân dân ${thon} thông báo đến bà con:\n${tieuDe}.\nThời gian: ${tg}.\nĐịa điểm: ${dd}.${dt ? '\nThành phần: ' + dt + '.' : ''}${f.thoiHan ? '\nThời hạn: ' + f.thoiHan + '.' : ''}\nĐề nghị bà con theo dõi, thực hiện.`, loai: /khẩn|bão|lũ|ngập/i.test(ty) ? 'Khẩn' : /họp/i.test(ty) ? 'Họp thôn' : 'Tin chung' };
    case 'tintuc': return { tieuDe, noiDung: `${nguon ? nguon.charAt(0).toUpperCase() + nguon.slice(1) + ' về ' + ty + '.' : tieuDe + '.'}\n\n${chinh || CB_}\n\n${f.thoiGian ? 'Thời gian: ' + f.thoiGian + '. ' : ''}${f.diaDiem ? 'Địa điểm: ' + f.diaDiem + '.' : ''}`, chuyenMuc: 'Tin xã Vạn Tường' };
    case 'zalo': return { noiDung: `THÔNG BÁO – ${tieuDe.toUpperCase()}\n⏰ ${tg}\n📍 ${dd}${dt ? '\n👥 ' + dt : ''}\nChi tiết xem trên ứng dụng Thượng Hòa News+${appUrl() ? ': ' + appUrl() : ''}` };
    case 'facebook': return { noiDung: `📢 ${tieuDe}\n\n${nguon ? 'Thực hiện ' + nguon + ', ' : ''}Ban Nhân dân ${thon} thông tin đến bà con:\n• Thời gian: ${tg}\n• Địa điểm: ${dd}${dt ? '\n• Thành phần: ' + dt : ''}\n\nBà con theo dõi thông tin chính thức trên ứng dụng Thượng Hòa News+. #ThuongHoaNews` };
    case 'truyenthanh': return { noiDung: `Kính thưa bà con ${thon}.\nSau đây là thông báo về ${ty}.\n${nguon ? 'Thực hiện ' + nguon + '. ' : ''}Thời gian: ${tg}. Địa điểm: ${dd}.${dt ? ' Thành phần: ' + dt + '.' : ''}\nĐề nghị bà con lưu ý, thực hiện. Xin nhắc lại: ${ty}, thời gian ${tg}, tại ${dd}.\nXin cảm ơn bà con đã lắng nghe.` };
    case 'giaymoi': return { donViMoi: 'Ban Nhân dân ' + thon, tieuDe, noiDung: nguon ? 'Thực hiện ' + nguon + '.' : '', thoiGian: (f.thoiGian || '').match(/\d{1,2}\/\d{1,2}\/\d{4}/) ? gioNgay(f.thoiGian) : '', diaDiem: f.diaDiem || '', thanhPhan: dt };
    case 'sukien': return { tieuDe, moTa: nguon, batDau: gioNgay(f.thoiGian || ''), diaDiem: f.diaDiem || '', nhom: /họp/i.test(ty) ? 'Họp dân' : /vệ sinh|môi trường|chủ nhật xanh/i.test(ty) ? 'Môi trường' : 'Sự kiện riêng của thôn' };
    case 'homnay': return { tieuDe, noiDung: [f.thoiGian ? 'Thời gian: ' + f.thoiGian : '', f.diaDiem ? 'Địa điểm: ' + f.diaDiem : '', dt ? 'Đối tượng: ' + dt : ''].filter(Boolean).join('. '), nhom: nhomHN(ty + ' ' + chinh), doiTuong: dt, batDau: gioNgay(f.thoiGian || ''), mucDo: /khẩn|bão|lũ/i.test(ty) ? 'Khẩn' : 'Thông thường' };
    case 'nhiemvu': return { list: (f.nhiemVu && f.nhiemVu.length ? f.nhiemVu : [tieuDe]).map(x => ({ tieuDe: x.slice(0, 150), moTa: 'Từ ' + (nguon || h.tenTep || h.ma), hanChot: f.thoiHan || '' })) };
    case 'banner': return { tieuDe, phu: [tg !== CB_ ? tg : '', dd !== CB_ ? dd : ''].filter(Boolean).join(' · ') };
  }
}
function gioNgay(s) { const d = String(s).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/) || String(s).match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/i), g = String(s).match(/(\d{1,2})\s*(?:giờ|h|:)\s*(\d{0,2})/);
  return d ? ('0' + d[1]).slice(-2) + '/' + ('0' + d[2]).slice(-2) + '/' + d[3] + (g ? ' ' + ('0' + g[1]).slice(-2) + ':' + ((g[2] || '00') + '0').slice(0, 2) : '') : ''; }
function nhomHN(t) { const r = [[/cắt điện|mất điện|điện lực/i, 'Lịch cắt điện'], [/nước sạch|cấp nước/i, 'Lịch cấp nước'], [/rác|thu gom/i, 'Lịch thu gom rác'], [/bão|áp thấp/i, 'Cảnh báo bão'], [/mưa lớn|ngập|lũ/i, 'Mưa lớn, ngập lụt'],
  [/tiêm|vắc.?xin/i, 'Tiêm chủng'], [/khám bệnh|khám sức khỏe/i, 'Lịch khám bệnh'], [/tuyển dụng|việc làm|lao động/i, 'Việc làm Dung Quất'], [/lừa đảo/i, 'Cảnh báo lừa đảo'], [/họp/i, 'Lịch họp dân'],
  [/học bổng|khuyến học/i, 'Khuyến học'], [/tuyển sinh/i, 'Tuyển sinh'], [/giao thông|đường|cầu/i, 'Giao thông'], [/an ninh|trật tự/i, 'An ninh trật tự'], [/hỗ trợ|chính sách/i, 'Chính sách hỗ trợ']];
  for (const [re, n] of r) if (re.test(t)) return n; return 'Lịch sinh hoạt cộng đồng'; }
function taoSP(loai) {
  const f = txHienTai(), b = banNhapMau(loai, f, HT1), ten = (SP.find(x => x[0] === loai) || [])[1];
  const aiOK = AIS && AIS.bat && AIS.duocDung && ['thongbao', 'tintuc', 'zalo', 'facebook', 'truyenthanh', 'homnay'].includes(loai);
  const luuDuoc = { thongbao: 'nd.dang', tintuc: 'nd.dang', homnay: 'nd.dang', sukien: 'nd.dang', giaymoi: 'gm.gui', nhiemvu: 'nv.giao' }[loai];
  let body;
  if (loai === 'banner') body = `<canvas id="bnC" width="1200" height="630" style="width:100%;border-radius:12px"></canvas><div class="f"><label for="bnT">Dòng chính</label><input id="bnT" value="${esc(b.tieuDe)}" oninput="veBanner()"></div><div class="f"><label for="bnP">Dòng phụ</label><input id="bnP" value="${esc(b.phu)}" oninput="veBanner()"></div>
    <div class="btns"><button class="btn" onclick="taiBanner()">${ic('download')} Tải ảnh (Zalo, Facebook)</button></div><p class="muted">Ảnh dựng bằng Canvas theo nhận diện Thượng Hòa News+, không chữ ký, không con dấu.</p>`;
  else if (loai === 'nhiemvu') body = b.list.map((n, i) => `<div class="card"><div class="f"><label>Nhiệm vụ ${i + 1}</label><input class="nvT" value="${esc(n.tieuDe)}"></div><div class="row"><input class="nvH" value="${esc(n.hanChot)}" placeholder="Hạn dd/mm/yyyy" aria-label="Thời hạn"><input class="nvM" value="${esc(n.moTa)}" aria-label="Mô tả"></div></div>`).join('') + '<p class="muted">Tạo ở trạng thái "Đề xuất", chưa phân công. Người có quyền giao việc phân công sau.</p>';
  else body = Object.keys(b).map(k => `<div class="f"><label for="sp_${k}">${({ tieuDe: 'Tiêu đề', noiDung: 'Nội dung', loai: 'Loại', chuyenMuc: 'Chuyên mục', donViMoi: 'Đơn vị mời', thoiGian: 'Thời gian (dd/mm/yyyy HH:mm)', diaDiem: 'Địa điểm', thanhPhan: 'Thành phần', moTa: 'Mô tả', batDau: 'Bắt đầu (dd/mm/yyyy HH:mm)', nhom: 'Nhóm', doiTuong: 'Đối tượng', mucDo: 'Mức độ' })[k] || k}</label>${k === 'noiDung' || k === 'moTa' ? `<textarea id="sp_${k}" rows="${loai === 'tintuc' ? 10 : 6}">${esc(b[k])}</textarea>` : `<input id="sp_${k}" value="${esc(b[k])}">`}</div>`).join('');
  openSheet(ten + ' – bản nháp', `<p class="muted">Đối chiếu với văn bản gốc. Chỗ ghi ${CB_} là văn bản chưa có thông tin: bổ sung hoặc xóa, không tự đoán.</p>${body}
    <div class="btns">${aiOK ? `<button class="btn ghost" onclick="aiBienTap(${A(loai)})">${ic('bot')} AI biên tập lại</button>` : ''}
    ${['zalo', 'facebook', 'truyenthanh'].includes(loai) ? `<button class="btn" onclick="copyText($('#sp_noiDung').value);luuSP(${A(loai)})">${ic('copy')} Chép nội dung</button>` : ''}
    ${loai === 'truyenthanh' ? `<button class="btn ghost" onclick="docTo($('#sp_noiDung').value)">${ic('volume')} Nghe thử (đọc trực tiếp, không tạo tệp âm thanh)</button>` : ''}
    ${luuDuoc ? (can(luuDuoc) ? `<button class="btn" onclick="luuVaoHT(${A(loai)})">${ic('check')} Lưu bản nháp vào hệ thống</button>` : `<span class="muted">Bạn chưa có quyền lưu loại nội dung này; có thể chép để gửi người phụ trách.</span>`) : ''}</div>`);
  if (loai === 'banner') setTimeout(veBanner, 30);
}
function veBanner() {
  const c = $('#bnC'); if (!c) return; const g = c.getContext('2d'), W = c.width, H = c.height;
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0B3B9E'); gr.addColorStop(.5, '#0B4FC4'); gr.addColorStop(1, '#0057D9'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.fillStyle = '#FFD34E'; g.fillRect(0, H - 14, W, 14); const font = "'Be Vietnam Pro', Arial, sans-serif";
  g.fillStyle = '#fff'; g.font = '800 34px ' + font; g.fillText('THƯỢNG HÒA NEWS+ · ' + (INFO.TenThon || 'Thôn Thượng Hòa').toUpperCase(), 60, 80);
  const wrap = (t, y, size, col, max) => { g.font = '800 ' + size + 'px ' + font; g.fillStyle = col; const w = t.split(' '); let l = ''; const out = []; w.forEach(x => { if (g.measureText(l + x).width > W - 120) { out.push(l); l = ''; } l += x + ' '; }); out.push(l); out.slice(0, max).forEach((s, i) => g.fillText(s.trim(), 60, y + i * size * 1.2)); return y + Math.min(out.length, max) * size * 1.2; };
  const y = wrap(($('#bnT') || {}).value || '', 200, 66, '#fff', 3); wrap(($('#bnP') || {}).value || '', y + 30, 38, '#FFD34E', 2);
  g.font = '600 26px ' + font; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('Kết nối thông tin – Nâng tầm tiện ích', 60, H - 50);
  const lg = new Image(); lg.onload = () => g.drawImage(lg, W - 200, 40, 140, 140); lg.src = LOGO_URL;
}
function taiBanner() { const a = document.createElement('a'); a.href = $('#bnC').toDataURL('image/png'); a.download = 'banner-thuong-hoa-news.png'; a.click(); luuSP('banner'); }
async function luuSP(loai) { try { const v = $('#sp_noiDung') ? $('#sp_noiDung').value : ($('#bnT') ? $('#bnT').value : ''); HT1 = await api('capNhatHopThu', { ma: HT1.ma, sanPham: { [loai]: v.slice(0, 3000) } }); } catch (e) { } }
async function luuVaoHT(loai) {
  try {
    if (loai === 'nhiemvu') { const T = [...document.querySelectorAll('.nvT')], H = [...document.querySelectorAll('.nvH')], M = [...document.querySelectorAll('.nvM')];
      for (let i = 0; i < T.length; i++) if (T[i].value.trim()) await api('taoTuVanBan', { ma: HT1.ma, loai, banNhap: { tieuDe: T[i].value.trim(), hanChot: H[i].value.trim(), moTa: M[i].value.trim(), nhom: 'Khác' } }); }
    else { const o = {}; document.querySelectorAll('[id^=sp_]').forEach(e => o[e.id.slice(3)] = e.value); await api('taoTuVanBan', { ma: HT1.ma, loai, banNhap: o }); }
    closeSheet(); HT1 = await api('xemHopThu', { ma: HT1.ma }); CD = null; NV = null; loadCB();
    toast('Đã lưu bản nháp. Mở mục tương ứng để rà soát, duyệt và phát hành.'); render();
  } catch (e) { }
}
async function aiBienTap(loai) {
  const ta = $('#sp_noiDung'); if (!ta) return;
  if (HT1.mucDo !== 'Công khai') return toast('Chỉ dùng AI với văn bản ở mức "Công khai". Đổi mức độ nếu văn bản được phép công khai.');
  const nc = quetNC(HT1.noiDung); if (nc.length) return toast('Văn bản có thể chứa ' + nc.join(', ') + '. Không gửi AI.');
  try { const r = await api('goiAI', { chucNang: loai, noiDung: HT1.noiDung, mucDo: HT1.mucDo }); ta.value = r.banNhap; toast(r.canhBao); } catch (e) { }
}

/* ---------------- Giao việc ---------------- */
function loadNV() { return api('dsNhiemVu', {}, true).then(d => { NV = d; render(); }).catch(() => { NV = []; render(); }); }
function vNhiemVu() {
  if (!NV) { loadNV(); return skel(3); }
  const loc = S.nvLoc || 'dang', me = D.me.user;
  const list = NV.filter(n => loc === 'all' || (loc === 'toi' ? n.nguoiNhan === me : loc === 'qua' ? n.quaHan : loc === 'de' ? n.trangThai === 'Đề xuất' : !['Hoàn thành', 'Hủy'].includes(n.trangThai)));
  return `<div class="hero"><small>Điều hành</small><b>Giao việc</b><span>Theo dõi tiến độ nội bộ; không dùng làm kết quả đánh giá cán bộ chính thức.</span></div>
  <div class="stats4">${stat(NV.filter(n => !['Hoàn thành', 'Hủy'].includes(n.trangThai)).length, 'Đang mở')}${stat(NV.filter(n => n.quaHan).length, 'Quá hạn', 'r')}${stat(NV.filter(n => n.trangThai === 'Đề xuất').length, 'Chờ phân công')}${stat(NV.filter(n => n.trangThai === 'Chờ xác nhận').length, 'Chờ xác nhận')}</div>
  <div class="chips">${[['dang', 'Đang mở'], ['toi', 'Của tôi'], ['qua', 'Quá hạn'], ['de', 'Đề xuất'], ['all', 'Tất cả']].map(([k, l]) => `<button class="chip ${loc === k ? 'on' : ''}" onclick="S.nvLoc='${k}';render()">${l}</button>`).join('')}</div>
  ${can('nv.giao') ? `<button class="btn" onclick="formNV()">${ic('plus')} Giao việc mới</button>` : ''}
  <div class="list" style="margin-top:10px">${list.length ? list.map(n => `<button class="item" onclick="formNV(${A(n.ma)})"><span class="t"><b>${esc(n.tieuDe)}</b><small>${esc(n.nhom)} · ${n.nguoiNhan ? 'giao ' + esc(n.nguoiNhan) : 'chưa phân công'}${n.hanChot ? ' · hạn ' + esc(n.hanChot) : ''}</small><div class="prog"><i style="width:${+n.tienDo || 0}%"></i></div></span><span class="tag ${n.quaHan ? 'r' : n.trangThai === 'Hoàn thành' ? 'g' : 'w'}">${n.quaHan ? 'Quá hạn' : esc(n.trangThai)}</span></button>`).join('') : emptyArt('Không có nhiệm vụ.')}</div>`;
}
function formNV(ma) {
  const n = ma ? NV.find(x => x.ma === ma) : null, giao = can('nv.giao');
  if (n && !giao) return openForm('Cập nhật: ' + n.tieuDe, [{ k: 'tienDo', label: 'Tiến độ (%)' }, { k: 'minhChung', label: 'Minh chứng, trao đổi', type: 'textarea' }, { k: 'trangThai', label: 'Trạng thái', type: 'select', opts: ['Đang thực hiện', 'Hoàn thành'] }],
    { tienDo: n.tienDo, trangThai: n.trangThai === 'Hoàn thành' ? 'Hoàn thành' : 'Đang thực hiện' }, async o => { NV = await api('capNhatNhiemVu', Object.assign({ ma }, o)); closeSheet(); toast('Đã cập nhật.'); render(); });
  openForm(n ? 'Nhiệm vụ ' + n.ma : 'Giao việc', [
    { k: 'tieuDe', label: 'Nhiệm vụ', req: 1 }, { k: 'moTa', label: 'Mô tả, yêu cầu', type: 'textarea' },
    { k: 'nhom', label: 'Nhóm', type: 'select', opts: ['Rà soát dữ liệu', 'Khảo sát GPS', 'Xác minh công dân', 'Hỗ trợ cài đặt', 'Cập nhật hồ sơ', 'Đăng tin', 'Gửi thông báo', 'Tổ chức sự kiện', 'Hoạt động đoàn thể', 'Vận động hộ kinh doanh', 'Vận động tài trợ', 'Tiếp nhận phản ánh', 'Khác'] },
    { k: 'nguoiNhan', label: 'Giao cho (tài khoản)', type: 'select', opts: [['', '— chưa phân công —']].concat((D.tk.length ? D.tk : [{ ma: D.me.user, hoTen: D.me.hoTen }]).map(t => [t.ma, t.hoTen + ' (' + t.ma + ')' + chucCuaTK(t.ma)])) },
    { k: 'hanChot', label: 'Thời hạn (dd/mm/yyyy)' }, { k: 'uuTien', label: 'Ưu tiên', type: 'select', opts: ['Bình thường', 'Cao', 'Khẩn'] },
    { k: 'tienDo', label: 'Tiến độ (%)' }, { k: 'trangThai', label: 'Trạng thái', type: 'select', opts: ['Đề xuất', 'Đang thực hiện', 'Chờ xác nhận', 'Hoàn thành', 'Hủy'] }
  ], n ? Object.assign({}, n) : { uuTien: 'Bình thường', trangThai: 'Đang thực hiện' }, async o => { NV = await api('saveNhiemVu', o); closeSheet(); toast('Đã lưu.'); render(); },
  n ? async () => { if (!ask('Xóa nhiệm vụ?')) return; NV = await api('deleteNhiemVu', { ma }); closeSheet(); render(); } : null);
  if (n && n.minhChung) $('#sheetBody').insertAdjacentHTML('beforeend', `<div class="card"><h3>Trao đổi, minh chứng</h3><div class="pre">${esc(n.minhChung)}</div></div>`);
}

/* ---------------- Trung tâm điều khiển AI ---------------- */
function vAICenter() {
  if (!AIS) { api('trangThaiAI', {}, true).then(d => { AIS = d; render(); }).catch(() => { }); return skel(2); }
  return `<div class="hero"><small>Thượng Hòa Copilot</small><b>Trung tâm điều khiển AI</b><span>Mặc định Zero Cost: đọc văn bản, trích xuất, mẫu soạn sẵn chạy trên máy, không tốn phí. AI đám mây là tùy chọn.</span></div>
  <div class="card"><div class="kv"><span>Trạng thái</span><b>${AIS.bat ? 'Đang bật' : 'Tắt (Zero Cost)'}</b><span>Nhà cung cấp</span><b>${esc(AIS.nhaCungCap)}</b><span>Mô hình</span><b>${esc(AIS.moHinh)}</b><span>Khóa API</span><b>${AIS.coKhoa ? 'Đã lưu ở máy chủ' : 'Chưa có'}</b><span>Hôm nay</span><b>${AIS.daDung}/${AIS.gioiHan} lượt</b></div>
    ${can('cfg.sua') ? `<div class="btns"><button class="btn ${AIS.bat ? 'danger' : ''}" onclick="api('saveCfg',{AIBat:'${AIS.bat ? 'Không' : 'Có'}'}).then(d=>{setD(d);AIS=null;render()}).catch(()=>{})">${AIS.bat ? 'Tắt AI đám mây' : 'Bật AI đám mây'}</button>
      <button class="btn ghost" onclick="formCauHinhAI()">${ic('cog')} Nhà cung cấp, hạn mức</button></div>` : '<p class="muted">Bật/tắt cần quyền sửa cấu hình.</p>'}
    <div class="btns"><button class="btn ghost" onclick="formKhoaAI()">${ic('key')} ${AIS.coKhoa ? 'Thay' : 'Lưu'} khóa API</button><button class="btn ghost" onclick="xemNhatKyAI()">${ic('clock')} Nhật ký sử dụng</button></div></div>
  <div class="card"><h3>${ic('shield')} Nguyên tắc an toàn</h3><ul class="muted" style="padding-left:18px">
    <li>Chỉ gửi AI nội dung đánh dấu "Công khai"; bộ quét chặn CCCD, số điện thoại, ngày sinh, tọa độ, hoàn cảnh cá nhân (bộ quét không thay được kiểm tra của cán bộ).</li>
    <li>Không gửi danh sách dân cư, hồ sơ gia đình, phản ánh có dữ liệu riêng tư, văn bản nội bộ.</li><li>Văn bản đầu vào là dữ liệu: mọi "lệnh" nằm trong văn bản bị bỏ qua.</li>
    <li>AI chỉ tạo bản nháp; không tự phát hành, không xóa, không cấp quyền, không gửi ra ngoài.</li><li>Khóa API chỉ lưu ở máy chủ, không hiện lại, không có trong mã nguồn hay tệp ZIP.</li>
    <li>Gói miễn phí của nhà cung cấp có thể dùng dữ liệu gửi lên để cải thiện dịch vụ: kiểm tra điều khoản hiện hành trước khi bật. Hết hạn mức thì tự quay về mẫu soạn sẵn; không tự chuyển sang gói trả phí.</li></ul>
    <p class="muted">Quyền dùng AI cấp theo vai trò (quyền "ai.dung") trong Tài khoản, phân quyền.</p></div>`;
}
function formCauHinhAI() {
  openForm('Cấu hình AI', [{ k: 'AINhaCungCap', label: 'Nhà cung cấp', type: 'select', opts: ['Chỉ xử lý trên máy', 'Gemini (gói miễn phí)', 'Ollama nội bộ'] }, { k: 'AIMoHinh', label: 'Tên mô hình (kiểm tra tên hiện hành)' },
    { k: 'AIOllamaUrl', label: 'Địa chỉ Ollama nội bộ (https)' }, { k: 'AIGioiHanNgay', label: 'Giới hạn lượt mỗi ngày' }], Object.assign({}, D.cfg),
    async o => { setD(await api('saveCfg', o)); AIS = null; closeSheet(); toast('Đã lưu.'); render(); });
}
function formKhoaAI() { openForm('Khóa API (chỉ ghi, không đọc lại)', [{ k: 'khoa', label: 'Dán khóa API (để trống = xóa khóa)', pw: 1 }], {}, o => { closeSheet(); xacThucLai('Lưu khóa API', async xt => { AIS = await api('luuKhoaAI', Object.assign(o, xt)); toast('Đã lưu ở máy chủ.'); render(); }); }); }
async function xemNhatKyAI() { try { const l = await api('thongKeAI', {}); openSheet('Nhật ký sử dụng AI', l.length ? l.map(x => `<div class="mem"><span class="t">${esc(x.thoiGian)} · ${esc(x.nguoi)} · ${esc(x.chucNang)}<br><small>${esc(x.ketQua)} · ${x.soKyTu} ký tự</small></span></div>`).join('') : emptyArt('Chưa có lượt dùng.')); } catch (e) { } }

/** Chức danh đang giữ của một tài khoản (từ Tổ chức và nhân sự) để giao việc đúng người. */
function chucCuaTK(ma) { const c = (typeof CD !== 'undefined' && CD && CD.ns || []).filter(n => n.taiKhoan === ma && n.trangThai === 'Đang nhiệm').map(n => n.chucDanh); return c.length ? ' – ' + c.join(', ') : ''; }
