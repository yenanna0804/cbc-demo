// node variants.js -> ../../screens/svg/bien-the/*.svg + index.html (biến thể từng khung của màn Tạo bản tin)
// Cần: python3 -m http.server 8765 tại gốc repo.
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })(); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8765/index.html', OUT = path.join(__dirname, '../../screens/svg/bien-the');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  let n = 0; const list = [];
  const open = async () => { await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); }); await p.goto(BASE + '?v=' + (n++));
    await p.evaluate(() => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: 'U1', at: Date.now() })));
    await p.goto(BASE + '?v=' + (n++) + '#/messages/new'); await p.waitForTimeout(450); };
  const pickTpl = async (id = 'TMP-02') => { await p.click('#tplBtn'); await p.waitForTimeout(120); await p.click(`[data-act=cbxPick][data-id="${id}"]`); await p.waitForTimeout(200); };
  const SEL = { k1: '[data-f=campaign]', k2: '#secContent', k3: '#secArea', k4: '[data-f=priority]', xt: '#preview' };
  async function shot(file, title, group, sel, prep) {
    await p.mouse.move(1430, 890);
    await p.evaluate(([sel, prep]) => {
      const el = document.querySelector(sel).closest('.card');
      if (prep) (new Function(prep))();
      document.querySelectorAll('.cbx-pan:not([hidden])').forEach(x => { x.style.position = 'static'; x.style.marginTop = '4px'; const l = x.querySelector('.cbx-list'); if (l) l.style.maxHeight = 'none'; });
      document.querySelectorAll('input[type=checkbox]').forEach(c => { if (c.indeterminate) { const sp = document.createElement('span'); sp.textContent = '–';
        sp.setAttribute('style', 'display:inline-flex;width:18px;height:18px;background:#4767a4;border-radius:3px;color:#fff;align-items:center;justify-content:center;font-weight:700;font-size:14px;line-height:1;flex:none'); c.replaceWith(sp); } });
      const w = el.getBoundingClientRect().width;
      const o = el.querySelectorAll('input,textarea,select'), c = el.cloneNode(true), k = c.querySelectorAll('input,textarea,select');
      o.forEach((x, i) => { const y = k[i]; if (x.tagName === 'TEXTAREA') y.textContent = x.value; else if (x.tagName === 'SELECT') [...y.options].forEach((op, j) => j === x.selectedIndex ? op.setAttribute('selected', '') : op.removeAttribute('selected'));
        else if (x.type === 'checkbox' || x.type === 'radio') x.checked ? y.setAttribute('checked', '') : y.removeAttribute('checked'); else y.setAttribute('value', x.value); });
      const cls = document.body.className; document.body.innerHTML = ''; document.body.className = cls;
      const wr = document.createElement('div'); wr.setAttribute('style', `width:${Math.ceil(w)}px;padding:16px;background:#f5f6f8`); c.classList.remove('mb'); wr.appendChild(c); document.body.appendChild(wr);
      document.documentElement.style.minWidth = '0'; document.body.style.minWidth = '0';
    }, [SEL[sel], prep || '']);
    await p.setViewportSize({ width: 820, height: 600 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.addScriptTag({ content: conv });
    const svg = await p.evaluate(() => { const r = document.body.firstElementChild.getBoundingClientRect(); window.scrollTo(0, 0);
      let s = dom2svg(); return s.replace(/<svg([^>]*?)width="[^"]*"([^>]*?)height="[^"]*"/, `<svg$1width="${Math.ceil(r.width)}"$2height="${Math.ceil(r.height)}"`).replace(/viewBox="[^"]*"/, `viewBox="0 0 ${Math.ceil(r.width)} ${Math.ceil(r.height)}"`); });
    fs.writeFileSync(path.join(OUT, file + '.svg'), svg); list.push({ file, title, group }); console.log(file);
    await p.setViewportSize({ width: 1440, height: 900 });
  }
  async function full(file, title) {
    await p.mouse.move(1430, 890);
    await p.evaluate(() => { document.querySelectorAll('.cbx-pan').forEach(x => x.hidden = true); window.scrollTo(0, 0); });
    await p.addScriptTag({ content: conv }); await p.evaluate(() => document.fonts.ready);
    fs.writeFileSync(path.join(OUT, file + '.svg'), await p.evaluate(() => dom2svg())); list.push({ file, title, group: 'Màn đầy đủ' }); console.log(file); }
  const fillAll = async () => { await p.fill('[data-f=campaign]', 'Bão số 3 (Yagi) – sơ tán ven biển Quảng Ninh'); await p.fill('[data-f=docNo]', '125/BCĐ-PCTT');
    await pickTpl(); const v = await p.$$('#secContent [data-var]'); const vv = ['Yagi', 'Quảng Ninh', '14h00 07/09', '13h00']; for (let i = 0; i < v.length; i++) await v[i].fill(vv[i] || 'x');
    await p.click('#vpBtn'); await p.locator('[data-vprov]').nth(0).check(); await p.locator('[data-xa]').nth(5).check(); await p.mouse.click(1300, 120);
    await p.evaluate(() => document.querySelector('input[name=sendMode][value=schedule]').click()); await p.fill('[data-f=schedAt]', '25/12/2027 08:00'); await p.click('[data-act=setDur][data-v="360"]'); await p.waitForTimeout(300); };
  await open(); await full('4.2.2-tao-ban-tin-chua-nhap', 'Tạo bản tin – màn nguyên bản (chưa nhập gì)');
  await open(); await fillAll(); await full('4.2.2-tao-ban-tin-da-nhap-du-theo-mau', 'Tạo bản tin – đã điền đủ dữ liệu (theo mẫu, chọn cả tỉnh + 1 xã tỉnh khác, hẹn giờ)');
  await open(); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(200);
  await p.fill('[data-f=campaign]', 'Diễn tập PCTT 2026'); await p.fill('[data-f=docNo]', '88/UBND-PCTT'); await p.check('input[name=hdrOpt][value="[BAN CHỈ ĐẠO QUỐC GIA PCTT]"]'); await p.waitForTimeout(150);
  await p.fill('[data-f=body]', 'Bản tin diễn tập phòng chống thiên tai. Người dân không cần thực hiện hành động nào. Chi tiết: https://pctt.gov.vn/dt');
  await p.click('#vpBtn'); await p.locator('[data-xa]').nth(1).check(); await p.mouse.click(1300, 120); await p.waitForTimeout(300);
  await full('4.2.2-tao-ban-tin-da-nhap-du-soan-tu-do', 'Tạo bản tin – đã điền đủ dữ liệu (soạn tự do, phát ngay)');
  await open(); await p.evaluate(() => [...document.querySelectorAll('.main button')].find(x => x.textContent.trim() === 'Gửi duyệt').click()); await p.waitForTimeout(300);
  await full('4.2.5-gui-duyet-ban-tin-loi-thieu-thong-tin-tai-man-tao', 'Tạo bản tin – lỗi khi Gửi duyệt còn thiếu thông tin');
  await open(); await p.fill('[data-f=campaign]', 'Diễn tập PCTT 2026'); await p.click('[data-act=leaveCompose] >> nth=0'); await p.waitForTimeout(200);
  await full('4.2.2-tao-ban-tin-hoi-truoc-khi-roi', 'Tạo bản tin – bấm Quay lại/Huỷ khi có dữ liệu chưa lưu');
  const G2 = 'Khung 2. Nội dung bản tin', G3 = 'Khung 3. Vùng phát', G4 = 'Khung 4. Mức ưu tiên và tham số phát', GX = 'Xem trước';
  // Khung 2
  await open(); await shot('4.2.2-noi-dung-theo-mau-chua-chon', 'Theo mẫu – chưa chọn mẫu', G2, 'k2');
  await open(); await p.click('#tplBtn'); await p.waitForTimeout(150); await shot('4.2.2-noi-dung-mo-danh-sach-mau-tin', 'Theo mẫu – dropdown Mẫu tin mở (gom theo nhóm)', G2, 'k2',
    "const l=document.querySelector('#tplList'); l.innerHTML=l.innerHTML.split('<div class=\"cbx-grp\"').slice(0,3).join('<div class=\"cbx-grp\"');");
  await open(); await p.click('#tplBtn'); await p.fill('#tplQ', 'sat lo'); await p.waitForTimeout(200); await shot('4.2.2-noi-dung-mau-tin-tim-kiem', 'Theo mẫu – tìm kiếm Mẫu tin (VD "sat lo", khớp cả tên nhóm)', G2, 'k2');
  await open(); await p.click('#tplBtn'); await p.fill('#tplQ', 'xyz'); await p.waitForTimeout(200); await shot('4.2.2-noi-dung-mau-tin-khong-co-ket-qua', 'Theo mẫu – tìm kiếm không có kết quả', G2, 'k2');
  await open(); await pickTpl(); await shot('4.2.2-noi-dung-da-chon-mau', 'Theo mẫu – đã chọn mẫu (nạp Tiêu đề, Nội dung, biến)', G2, 'k2');
  await open(); await pickTpl(); const vi = await p.$$('#secContent [data-var]'); const vv = ['Yagi', 'Quảng Ninh', '14h00 07/09', '13h00'];
  for (let i = 0; i < vi.length; i++) await vi[i].fill(vv[i] || 'x'); await p.waitForTimeout(200); await shot('4.2.2-noi-dung-da-nhap-bien', 'Theo mẫu – đã nhập giá trị biến', G2, 'k2');
  await open(); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(250); await shot('4.2.2-noi-dung-soan-tu-do', 'Soạn tự do – chưa nhập', G2, 'k2');
  await open(); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(250); await p.fill('[data-f=header]', '[CẢNH BÁO THIÊN TAI - UBND TỈNH QUẢNG NINH]');
  await p.fill('[data-f=body]', 'Bão số 3 đổ bộ. '.repeat(50)); await p.waitForTimeout(250); await shot('4.2.2-noi-dung-loi-vuot-so-ky-tu', 'Soạn tự do – nội dung vượt số ký tự tối đa', G2, 'k2');
  const free = async () => { await open(); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(250); };
  await free(); await p.fill('[data-f=header]', '[CẢNH BÁO NẮNG NÓNG - UBND TỈNH NGHỆ AN]'); await p.waitForTimeout(150); await shot('4.2.2-noi-dung-tieu-de-tu-nhap', 'Soạn tự do – Tiêu đề chọn Tự nhập (mặc định), đã nhập (tối đa 60 ký tự)', G2, 'k2');
  await free(); await p.check('input[name=hdrOpt][value="[TÌM KIẾM CỨU NẠN KHẨN CẤP]"]'); await p.waitForTimeout(150); await shot('4.2.2-noi-dung-tieu-de-co-dinh', 'Soạn tự do – Tiêu đề chọn 1 tiêu đề cố định (ẩn ô nhập)', G2, 'k2');
  await open(); await pickTpl(); await p.fill('[data-f=body]', 'SIÊU BÃO {Ten_Bao dự kiến đổ bộ {Tinh} vào {Time 1}. Người dân không ra ngoài.'); await p.click('[data-act=saveDraft]'); await p.waitForTimeout(250); await shot('4.2.2-noi-dung-loi-bien-sai-dang', 'Theo mẫu – lỗi biến thiếu dấu đóng ngoặc', G2, 'k2');
  await open(); await pickTpl(); await p.fill('[data-f=header]', '[CẢNH BÁO SIÊU BÃO ĐỔ BỘ VÀO CÁC TỈNH VEN BIỂN TỪ QUẢNG NINH ĐẾN NGHỆ AN]'); await p.click('[data-act=saveDraft]'); await p.waitForTimeout(250); await shot('4.2.2-noi-dung-loi-tieu-de-qua-dai', 'Theo mẫu – lỗi tiêu đề dài hơn 60 ký tự', G2, 'k2');
  // Khung 3
  await open(); await shot('4.2.2-vung-phat-chua-chon', 'Vùng phát – chưa chọn xã/phường', G3, 'k3');
  await open(); await p.click('#vpBtn'); await p.waitForTimeout(150); await shot('4.2.2-vung-phat-mo-danh-sach-tinh-xa', 'Vùng phát – dropdown cây mở', G3, 'k3',
    "const ps=[...document.querySelectorAll('#vpList .vp-prov')]; if(ps[3]){let n=ps[3]; while(n){const x=n.nextElementSibling; n.remove(); n=x;}}");
  await open(); await p.click('#vpBtn'); await p.locator('[data-xa]').nth(1).check(); await p.locator('[data-xa]').nth(2).check(); await p.waitForTimeout(200);
  await shot('4.2.2-vung-phat-chon-mot-phan-tinh', 'Vùng phát – chọn một phần tỉnh (ô tỉnh hiện dấu –)', G3, 'k3', "const ps=[...document.querySelectorAll('#vpList .vp-prov')]; if(ps[2]){let n=ps[2]; while(n){const x=n.nextElementSibling; n.remove(); n=x;}}");
  await open(); await p.click('#vpBtn'); await p.locator('[data-vprov]').nth(0).check(); await p.waitForTimeout(200);
  await shot('4.2.2-vung-phat-chon-ca-tinh', 'Vùng phát – chọn cả tỉnh', G3, 'k3', "const ps=[...document.querySelectorAll('#vpList .vp-prov')]; if(ps[2]){let n=ps[2]; while(n){const x=n.nextElementSibling; n.remove(); n=x;}}");
  await open(); await p.click('#vpBtn'); await p.fill('#vpQ', 'hoa'); await p.waitForTimeout(200); await shot('4.2.2-vung-phat-tim-kiem', 'Vùng phát – tìm kiếm (VD "hoa")', G3, 'k3');
  await open(); await p.click('#vpBtn'); await p.fill('#vpQ', 'xyz'); await p.waitForTimeout(200); await shot('4.2.2-vung-phat-tim-khong-co-ket-qua', 'Vùng phát – tìm kiếm không có kết quả', G3, 'k3');
  await open(); await p.click('#vpBtn'); await p.locator('[data-vprov]').nth(0).check(); await p.waitForTimeout(150); await p.mouse.click(1300, 120); await p.waitForTimeout(200);
  await shot('4.2.2-vung-phat-da-chon-co-so-cell', 'Vùng phát – đã chọn, Vùng đã chọn + kết quả xác định cell', G3, 'k3');
  await open(); await p.evaluate(() => { const x = S.xas.find(y => !cells4G().some(c => c.xaId === y.id)); const o = S.xas.find(y => y.provinceId === x.provinceId && y.id !== x.id); F.areas = [o.id, x.id]; areaSoftRefresh(); }); await p.waitForTimeout(200);
  await shot('4.2.2-vung-phat-canh-bao-xa-chua-co-cell', 'Vùng phát – có xã chưa có dữ liệu cell (cảnh báo)', G3, 'k3');
  await open(); await p.evaluate(() => { const x = S.xas.find(y => !cells4G().some(c => c.xaId === y.id)); F.areas = [x.id]; areaSoftRefresh(); }); await p.waitForTimeout(200);
  await shot('4.2.2-vung-phat-khong-co-cell', 'Vùng phát – vùng đã chọn không có cell nào (lỗi)', G3, 'k3');
  await open(); await p.evaluate(() => [...document.querySelectorAll('.main button')].find(x => x.textContent.trim() === 'Gửi duyệt').click()); await p.waitForTimeout(300);
  await shot('4.2.2-vung-phat-loi-chua-chon', 'Vùng phát – lỗi khi Gửi duyệt chưa chọn xã', G3, 'k3');
  // Khung 4
  await open(); await shot('4.2.2-tham-so-phat-phat-ngay', 'Thời điểm phát = Phát ngay sau khi duyệt (mặc định)', G4, 'k4');
  await open(); await p.evaluate(() => document.querySelector('input[name=sendMode][value=schedule]').click()); await p.waitForTimeout(150); await shot('4.2.2-tham-so-phat-hen-gio', 'Thời điểm phát = Hẹn giờ (hiện ô nhập giờ hẹn)', G4, 'k4');
  await open(); await p.evaluate(() => document.querySelector('input[name=sendMode][value=schedule]').click()); await p.fill('[data-f=schedAt]', '25/12/2027 08:00'); await p.waitForTimeout(150); await shot('4.2.2-tham-so-phat-hen-gio-da-nhap', 'Hẹn giờ – đã nhập giờ hẹn', G4, 'k4');
  await open(); await p.evaluate(() => document.querySelector('input[name=sendMode][value=schedule]').click()); await p.fill('[data-f=schedAt]', '01/01/2020 08:00'); await p.fill('[data-f=repetition]', '2'); await p.fill('[data-f=endAt]', '01/01/2020 10:00');
  await p.evaluate(() => [...document.querySelectorAll('.main button')].find(x => x.textContent.trim() === 'Gửi duyệt').click()); await p.waitForTimeout(300);
  await shot('4.2.2-tham-so-phat-bao-loi', 'Lỗi: giờ hẹn và thời điểm hết hạn đã qua, chu kỳ lặp ngoài khoảng cho phép', G4, 'k4');
  await open(); await p.evaluate(() => document.querySelector('input[name=sendMode][value=schedule]').click()); await p.fill('[data-f=schedAt]', '25/12/2027 08:00'); await p.click('[data-act=setDur][data-v="120"]'); await p.waitForTimeout(150); await shot('4.2.2-tham-so-phat-chon-nhanh-het-han', 'Thời điểm hết hạn – bấm nút chọn nhanh 2 giờ (tính từ giờ hẹn)', G4, 'k4');
  await open(); await p.selectOption('[data-f=priority]', { index: 2 }).catch(() => {}); await p.waitForTimeout(150); await shot('4.2.2-tham-so-phat-doi-muc-uu-tien', 'Đổi mức ưu tiên (âm thanh, rung theo mức)', G4, 'k4');
  // Xem trước
  await open(); await shot('4.2.2-xem-truoc-chua-co-noi-dung', 'Xem trước – chưa có nội dung', GX, 'xt');
  await open(); await pickTpl(); await shot('4.2.2-xem-truoc-chua-nhap-bien', 'Xem trước – có nội dung, biến chưa nhập (tô đỏ)', GX, 'xt');
  await open(); await pickTpl(); const vj = await p.$$('#secContent [data-var]'); for (let i = 0; i < vj.length; i++) await vj[i].fill(vv[i] || 'x'); await p.waitForTimeout(200);
  await shot('4.2.2-xem-truoc-da-nhap-bien', 'Xem trước – đã nhập đủ biến', GX, 'xt');
  await b.close();
  const groups = [...new Set(list.map(x => x.group))];
  fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Biến thể – Tạo bản tin</title><link rel="stylesheet" href="../../../fonts/public-sans.css"><style>
body{font:16px/1.5 "Public Sans",Arial,sans-serif;color:#1b2330;background:#fff;margin:0;padding:24px 16px}main{max-width:1000px;margin:0 auto}h1{margin:0 0 8px}h2{margin:28px 0 8px;font-size:20px}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #d5d9df;padding:6px 10px;text-align:left;font-size:15px;vertical-align:top}th{background:#f5f6f8}a{color:#4767a4}.n{color:#555}
img{max-width:420px;border:1px solid #d5d9df;display:block;margin-top:6px}</style></head><body><main>
<h1>Biến thể từng khung – màn Tạo bản tin</h1><p class="n">Mỗi biến thể là 1 SVG chỉ chứa khung đó (không cả trang), kéo thẳng vào Figma. Màn đầy đủ: <a href="../index.html">Mục lục SVG</a>.</p>
${groups.map(g => `<h2>${g}</h2><table><tr><th>Mã</th><th>Biến thể</th><th>SVG</th></tr>${list.filter(x => x.group === g).map(x => `<tr><td>${x.file.slice(0, 4)}</td><td>${x.title}<img src="${x.file}.svg" loading="lazy" alt=""></td><td><a href="${x.file}.svg" download>Tải SVG</a></td></tr>`).join('')}</table>`).join('')}
</main></body></html>`);
  console.log('variants', list.length);
})();
