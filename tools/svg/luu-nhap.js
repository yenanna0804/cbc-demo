// node luu-nhap.js -> ../../screens/svg/luu-nhap/*.svg + index.html (màn hình, biến thể cho SRS 4.2.3 Lưu nháp)
// Mở demo qua file://, không cần server.
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })(); const fs = require('fs'); const path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html'), OUT = path.join(__dirname, '../../screens/svg/luu-nhap');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const launchOpts = fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {};
  const b = await chromium.launch(launchOpts); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  let n = 0; const list = [];
  const open = async (hash = '#/messages/new') => { await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); }); await p.goto(BASE + '?v=' + (n++));
    await p.evaluate(() => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: 'U1', at: Date.now() })));
    await p.goto(BASE + '?v=' + (n++) + hash); await p.waitForTimeout(450); };
  const pickTpl = async (id = 'TMP-02') => { await p.click('#tplBtn'); await p.waitForTimeout(120); await p.click(`[data-act=cbxPick][data-id="${id}"]`); await p.waitForTimeout(200); };
  const draft = async () => { await p.click('[data-act=saveDraft]'); await p.waitForTimeout(350); };
  const SEL = { k2: '#secContent', k4: '[data-f=priority]' };
  async function shot(file, title, group, sel) {
    await p.mouse.move(1430, 890);
    await p.evaluate((sel) => {
      const el = document.querySelector(sel).closest('.card'); const w = el.getBoundingClientRect().width;
      const o = el.querySelectorAll('input,textarea,select'), c = el.cloneNode(true), k = c.querySelectorAll('input,textarea,select');
      o.forEach((x, i) => { const y = k[i]; if (x.tagName === 'TEXTAREA') y.textContent = x.value; else if (x.tagName === 'SELECT') [...y.options].forEach((op, j) => j === x.selectedIndex ? op.setAttribute('selected', '') : op.removeAttribute('selected'));
        else if (x.type === 'checkbox' || x.type === 'radio') x.checked ? y.setAttribute('checked', '') : y.removeAttribute('checked'); else y.setAttribute('value', x.value); });
      const cls = document.body.className; document.body.innerHTML = ''; document.body.className = cls;
      const wr = document.createElement('div'); wr.setAttribute('style', `width:${Math.ceil(w)}px;padding:16px;background:#f5f6f8`); c.classList.remove('mb'); wr.appendChild(c); document.body.appendChild(wr);
      document.documentElement.style.minWidth = '0'; document.body.style.minWidth = '0';
    }, SEL[sel]);
    await p.setViewportSize({ width: 820, height: 600 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.addScriptTag({ content: conv });
    const svg = await p.evaluate(() => { const r = document.body.firstElementChild.getBoundingClientRect(); window.scrollTo(0, 0);
      let s = dom2svg(); return s.replace(/<svg([^>]*?)width="[^"]*"([^>]*?)height="[^"]*"/, `<svg$1width="${Math.ceil(r.width)}"$2height="${Math.ceil(r.height)}"`).replace(/viewBox="[^"]*"/, `viewBox="0 0 ${Math.ceil(r.width)} ${Math.ceil(r.height)}"`); });
    fs.writeFileSync(path.join(OUT, file + '.svg'), svg); list.push({ file, title, group }); console.log(file);
    await p.setViewportSize({ width: 1440, height: 900 });
  }
  async function full(file, title, group) {
    await p.mouse.move(1430, 890);
    await p.evaluate(() => { document.querySelectorAll('.cbx-pan').forEach(x => x.hidden = true); window.scrollTo(0, 0); });
    await p.addScriptTag({ content: conv }); await p.evaluate(() => document.fonts.ready);
    fs.writeFileSync(path.join(OUT, file + '.svg'), await p.evaluate(() => dom2svg())); list.push({ file, title, group }); console.log(file); }
  const G1 = '1. Lưu nháp không thành công (điều kiện "Kiểm tra khi Lưu nháp" sai)', G2 = '2. Lưu nháp thành công', G3 = '3. Bản tin đã đổi trạng thái';
  // 1. Lỗi
  await open(); await draft(); await full('4.2.3-luu-nhap-loi-de-trong', 'Soạn bản tin – bấm Lưu nháp khi chưa nhập gì: báo lỗi Tên chiến dịch, Mẫu tin, Tiêu đề (không báo Số văn bản, Vùng phát)', G1);
  await open(); await p.fill('[data-f=campaign]', 'Bão số 3 (Yagi)'); await pickTpl(); await draft();
  await shot('4.2.3-luu-nhap-loi-chua-nhap-bien', 'Theo mẫu – đã chọn mẫu, chưa nhập giá trị biến', G1, 'k2');
  await open(); await p.fill('[data-f=campaign]', 'Diễn tập PCTT 2026'); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(200);
  await p.fill('[data-f=header]', '[BAN CHỈ ĐẠO QUỐC GIA PCTT]'); await p.fill('[data-f=body]', 'Bão {tên bão} đổ bộ vào {địa bàn}. Người dân sơ tán.'); await draft();
  await shot('4.2.3-luu-nhap-loi-con-bien', 'Soạn tự do – Nội dung còn biến {…} chưa thay giá trị', G1, 'k2');
  await open(); await p.fill('[data-f=campaign]', 'Diễn tập PCTT 2026'); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(200);
  await p.fill('[data-f=header]', '[CẢNH BÁO THIÊN TAI - UBND TỈNH QUẢNG NINH]'); await p.fill('[data-f=body]', 'Bão số 3 đổ bộ. '.repeat(50)); await draft();
  await shot('4.2.3-luu-nhap-loi-vuot-so-ky-tu', 'Soạn tự do – Nội dung vượt số ký tự tối đa', G1, 'k2');
  await open(); await p.fill('[data-f=campaign]', 'Diễn tập PCTT 2026'); await pickTpl(); { const vi = await p.$$('#secContent [data-var]'); for (const v of vi) await v.fill('x'); }
  await p.evaluate(() => document.querySelector('input[name=sendMode][value=schedule]').click()); await p.waitForTimeout(150); await draft();
  await shot('4.2.3-luu-nhap-loi-gio-hen', 'Hẹn giờ – chưa nhập Giờ hẹn', G1, 'k4');
  // 2. Thành công
  await open(); await p.fill('[data-f=campaign]', 'Bão số 3 (Yagi) – sơ tán ven biển Quảng Ninh'); await pickTpl();
  { const v = await p.$$('#secContent [data-var]'); const vv = ['Yagi', 'Quảng Ninh', '14h00 07/09', '13h00']; for (let i = 0; i < v.length; i++) await v[i].fill(vv[i] || 'x'); }
  await draft(); await full('4.2.3-luu-nhap-thanh-cong', 'Tạo bản tin → Lưu nháp thành công (chưa nhập Số văn bản, chưa chọn vùng phát): Chi tiết bản tin, trạng thái Nháp, thông báo "Đã lưu nháp {mã bản tin}."', G2);
  const mid = await p.evaluate(() => location.hash.split('/')[2]);
  await p.evaluate((id) => { const m = S.messages.find(x => x.id === id); m.status = 'rejected'; m.rejectReason = 'Sai địa bàn sơ tán.'; m.rejectedBy = 'U2'; m.rejectedAt = now(); save(); }, mid);
  await p.goto(BASE + '?v=' + (n++) + `#/messages/${mid}/edit`); await p.waitForTimeout(450);
  await full('4.2.4-sua-ban-tin-bi-tu-choi', 'Sửa bản tin Bị từ chối – trước khi Lưu nháp', G2);
  await p.fill('[data-f=campaign]', 'Bão số 3 (Yagi) – sơ tán ven biển Quảng Ninh, Hải Phòng'); await draft();
  await full('4.2.4-sua-ban-tin-bi-tu-choi-luu-thanh-cong', 'Sửa bản tin Bị từ chối → Lưu nháp thành công: bản tin về Nháp', G2);
  // 3. Đã đổi trạng thái
  await p.goto(BASE + '?v=' + (n++) + `#/messages/${mid}/edit`); await p.waitForTimeout(450);
  await p.evaluate((id) => { const m = S.messages.find(x => x.id === id); m.status = 'cancelled'; save(); }, mid); await draft();
  await full('4.2.3-luu-nhap-loi-ban-tin-da-doi-trang-thai', 'Sửa bản tin → Lưu nháp khi bản tin đã bị huỷ ở nơi khác: báo "Bản tin đã đổi trạng thái, không lưu được.", chuyển sang Chi tiết bản tin', G3);
  await b.close();
  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Lưu nháp (SRS 4.2.3)</title>
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px}h2{font-size:17px;margin-top:28px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:16px}.c{border:1px solid #d6dae1;border-radius:6px;padding:10px;background:#fff}.c img{width:100%;border:1px solid #eef0f3}.c p{margin:6px 0 0;font-size:14px}</style>
<h1>Lưu nháp – màn hình và biến thể (SRS 4.2.3)</h1><p><a href="../index.html">← Mục lục SVG</a></p>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
})();
