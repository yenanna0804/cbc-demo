// node danh-sach-ban-tin.js -> ../../screens/svg/danh-sach-ban-tin/*.svg + index.html + cập nhật 15-danh-sach-ban-tin.svg (SRS 4.2.1)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT = path.join(SVG_ROOT, 'danh-sach-ban-tin');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const opts = fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {};
  const b = await chromium.launch(opts);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let n = 0; const list = [];
  const open = async (uid = 'U1', hash = '#/messages') => {
    await p.goto(BASE);
    await p.evaluate(() => { localStorage.clear(); });
    await p.goto(BASE + '?v=' + (n++));
    await p.evaluate((u) => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: u, at: Date.now() })), uid);
    await p.goto(BASE + '?v=' + (n++) + hash);
    await p.waitForTimeout(450);
  };
  async function full(file, title, group, keepOpen = false, alsoRoot = null) {
    await p.mouse.move(1430, 890);
    await p.evaluate((ko) => { if (!ko) document.querySelectorAll('.cbx-pan').forEach(x => x.hidden = true); window.scrollTo(0, 0); }, keepOpen);
    await p.addScriptTag({ content: conv });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    const svg = await p.evaluate(() => dom2svg());
    fs.writeFileSync(path.join(OUT, file + '.svg'), svg);
    if (alsoRoot) fs.writeFileSync(path.join(SVG_ROOT, alsoRoot), svg);
    list.push({ file, title, group });
    console.log(file, (svg.length / 1024).toFixed(0) + ' KB');
  }

  const G1 = '1. Màn hình chính & bộ lọc mặc định';
  const G2 = '2. Dropdown bộ lọc (Trạng thái, Vùng phát cây, Người soạn, Mức ưu tiên)';
  const G3 = '3. Lọc, lỗi ngày & trạng thái rỗng';

  // 1. Màn mặc định (mọi trạng thái trừ Hết hạn, Đã huỷ)
  await open('U1');
  await full('4.2.1-danh-sach-ban-tin', 'Màn hình Danh sách bản tin mặc định (Trạng thái chọn sẵn mọi trạng thái trừ Hết hạn, Đã huỷ; có nút Tạo bản tin, cột Thời điểm tạo, phân trang 20/trang)', G1, false, '15-danh-sach-ban-tin.svg');

  // 1b. Người phê duyệt: bản tin đang phát có phiên bản 2 chờ duyệt, bản tin hẹn giờ
  await open('U3');
  await p.evaluate(() => {
    const src = S.messages.find(m => m.status === 'pending'), copy = o => Object.assign(JSON.parse(JSON.stringify(src)), o);
    const live = copy({ id: 'SVG1', code: src.code.replace(/\d{3}$/, '003'), status: 'broadcasting', endAt: now() + 6 * 3600e3 });
    lastV(live).st = 'approved'; S.messages.push(live); putVer(live, '[BAN CHỈ ĐẠO QUỐC GIA PCTT]', lastV(live).body, 'pending'); lastV(live).upBy = 'U1';
    const wait = copy({ id: 'SVG2', code: src.code.replace(/\d{3}$/, '004'), status: 'scheduled', schedAt: now() + 3600e3, endAt: now() + 6 * 3600e3 });
    lastV(wait).st = 'approved'; S.messages.push(wait); render();
  });
  await full('4.2.1-danh-sach-ban-tin-nguoi-phe-duyet', 'Người phê duyệt: bản tin Chờ duyệt và bản tin Đang phát có nhãn Cập nhật chờ duyệt đều có nút Duyệt; bản tin Chờ phát hiện giờ hẹn', G1);

  // 2. Dropdown Trạng thái mở (8 trạng thái đúng thứ tự)
  await open('U1');
  await p.click('#mfStBtn'); await p.waitForTimeout(150);
  await full('4.2.1-danh-sach-ban-tin-mo-loc-trang-thai', 'Dropdown Trạng thái mở (8 trạng thái đúng thứ tự: Nháp, Bị từ chối, Chờ duyệt, Đang phát, Chờ phát, Đã dừng, Hết hạn, Đã huỷ)', G2, true);

  // 3. Dropdown Vùng phát dạng cây mở + chọn tỉnh
  await open('U1');
  await p.click('#mfVpBtn'); await p.waitForTimeout(150);
  await full('4.2.1-danh-sach-ban-tin-mo-loc-vung-phat', 'Dropdown Vùng phát dạng cây 2 cấp Tỉnh/Thành phố – Xã/Phường + Ô tìm kiếm', G2, true);

  // 4. Tìm kiếm trong dropdown Vùng phát
  await p.fill('#mfVpQ', 'Quảng Ninh'); await p.waitForTimeout(150);
  await full('4.2.1-danh-sach-ban-tin-mo-loc-vung-phat-tim-kiem', 'Tìm kiếm "Quảng Ninh" trong dropdown cây Vùng phát', G2, true);

  // 5. Dropdown Người soạn mở
  await open('U1');
  await p.click('#mfByBtn'); await p.waitForTimeout(150);
  await full('4.2.1-danh-sach-ban-tin-mo-loc-nguoi-soan', 'Dropdown Người soạn + Ô tìm kiếm (tài khoản từng soạn bản tin, sắp xếp A–Z)', G2, true);

  // 5b. Dropdown Mức ưu tiên mở
  await open('U1');
  await p.click('select[name=mi]'); await p.waitForTimeout(150);
  await full('4.2.1-danh-sach-ban-tin-mo-loc-muc-uu-tien', 'Dropdown Mức ưu tiên mở (các mức ưu tiên của bảng CMAS)', G2, true);

  // 6. Lỗi Từ ngày > Đến ngày
  await open('U1');
  await p.fill('input[name=from]', '20/12/2026');
  await p.fill('input[name=to]', '10/12/2026');
  await p.click('form[data-form=msgFilter] button[class*="pri"]');
  await p.waitForTimeout(200);
  await full('4.2.1-danh-sach-ban-tin-loi-tu-ngay-den-ngay', 'Bấm Lọc khi Từ ngày > Đến ngày: hiện Alert lỗi, giữ nguyên bảng dữ liệu', G3);

  // 7. Không có bản tin phù hợp
  await open('U1');
  await p.fill('input[name=q]', 'KHONG_CO_KET_QUA_XYZ');
  await p.click('form[data-form=msgFilter] button[class*="pri"]');
  await p.waitForTimeout(200);
  await full('4.2.1-danh-sach-ban-tin-khong-co-ket-qua', 'Tìm kiếm không khớp bản tin nào: hiển thị "Không có bản tin phù hợp."', G3);

  // 8. Kiểm tra nhanh 4.2.5: Gửi duyệt trên màn Chi tiết khi thiếu thông tin -> ở lại màn Chi tiết báo Alert lỗi
  await open('U1', '#/messages/new');
  await p.fill('[data-f=campaign]', 'Test gửi duyệt thiếu vùng');
  await p.click('#tplBtn'); await p.waitForTimeout(120);
  await p.click('[data-act=cbxPick][data-id="TMP-02"]'); await p.waitForTimeout(150);
  const vi = await p.$$('#secContent [data-var]');
  for (const v of vi) await v.fill('x');
  await p.click('[data-act=saveDraft]'); await p.waitForTimeout(300);
  await p.click('[data-act=submitExisting]'); await p.waitForTimeout(300);
  const errTxt = await p.textContent('.alert.err');
  console.log('4.2.5 detail submit check:', errTxt ? errTxt.slice(0, 80) : 'NONE');

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }

  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Danh sách bản tin (SRS 4.2.1)</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>Danh sách bản tin – màn hình và biến thể (SRS 4.2.1)</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="svg-danh-sach-ban-tin.zip" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('Exported', list.length, 'SVGs cleanly with 0 page errors.');
})();
