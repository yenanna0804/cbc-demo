// node danh-muc.js -> ../../screens/svg/danh-muc/*.svg + index.html + cập nhật SVG gốc 50–55, 57 (SRS 4.4 & 4.5)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT = path.join(SVG_ROOT, 'danh-muc');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const opts = fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {};
  const b = await chromium.launch(opts);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let n = 0; const list = [];

  const boot = async (uid = 'U5', mutateFn = null, arg = undefined) => {
    await p.goto(BASE);
    await p.evaluate(() => { localStorage.clear(); });
    await p.goto(BASE + '?v=' + (n++));
    await p.waitForTimeout(300);
    await p.evaluate((u) => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: u, at: Date.now() })), uid);
    if (mutateFn) await p.evaluate(mutateFn, arg);
  };
  const goHash = async (hash) => {
    await p.goto(BASE + '?v=' + (n++) + hash);
    await p.waitForTimeout(450);
  };
  async function full(file, title, group, opts2 = {}) {
    const { alsoRoot = null, png = null } = opts2;
    await p.mouse.move(1430, 890);
    await p.addScriptTag({ content: conv });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    if (png) await p.screenshot({ path: png, fullPage: true });
    const svg = await p.evaluate(() => dom2svg());
    fs.writeFileSync(path.join(OUT, file + '.svg'), svg);
    if (alsoRoot) fs.writeFileSync(path.join(SVG_ROOT, alsoRoot), svg);
    list.push({ file, title, group });
    console.log(file, (svg.length / 1024).toFixed(0) + ' KB');
  }

  async function wide(file, title, group, pick) {
    const svg = await require('./wide.js')(p, conv, pick);
    fs.writeFileSync(path.join(OUT, file + '.svg'), svg); list.push({ file, title, group }); console.log(file, (svg.length / 1024).toFixed(0) + ' KB');
  }

  const G1 = '1. Module 4.4 – Quản lý mẫu tin (SRS 4.4.1–4.4.5)';
  const G2 = '2. Module 4.5 – Mức ưu tiên CMAS (SRS 4.5.1–4.5.2)';
  const G3 = '3. Module 4.5 – Tra cứu danh sách Cell (SRS 4.5.3)';

  // 1-01: 4.4.1 Danh sách mẫu tin (chỉ xem - U1)
  await boot('U1');
  await goHash('#/templates');
  await full('ds-mau-tin-chi-xem', 'Danh sách thư viện mẫu tin (tài khoản chỉ có quyền Xem: ẩn lọc/cột Trạng thái và các nút Thêm/Sửa/Ngừng hoạt động)', G1, { alsoRoot: '50-thu-vien-mau-tin-nguoi-soan-thao-chi-xem.svg' });

  // 1-02: 4.4.1 Danh sách mẫu tin (quản trị - U5)
  await boot('U5');
  await goHash('#/templates');
  await full('ds-mau-tin', 'Danh sách thư viện mẫu tin (đủ quyền quản trị: lọc Trạng thái Hoạt động/Ngừng hoạt động, phân trang 20/trang, nút Xem/Sửa/Ngừng hoạt động)', G1, { alsoRoot: '51-thu-vien-mau-tin-quan-tri.svg', png: '/tmp/verify_441_templates.png' });

  // 1-03: 4.4.2 Xem chi tiết mẫu tin
  await p.click('[data-act=tplView]'); await p.waitForTimeout(200);
  await full('chi-tiet-mau-tin', 'Hộp thoại Xem chi tiết mẫu tin (hiển thị Trạng thái Hoạt động, Trường biến, Nội dung, nút Đóng)', G1, { alsoRoot: '52-popup-xem-mau-tin.svg', png: '/tmp/verify_442_tpl_view.png' });

  // 1-04: 4.4.3 Thêm mẫu tin
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=tplEdit]:not([data-id])'); await p.waitForTimeout(200);
  await full('them-mau-tin', 'Hộp thoại Thêm mẫu tin (Mã mẫu <= 20, Tiêu đề <= 60, Nội dung kèm biến {tên biến}, bộ đếm ký tự)', G1, { alsoRoot: '53-popup-them-sua-mau-tin.svg', png: '/tmp/verify_443_tpl_add.png' });

  // 1-07, 1-08: 4.4.3 đã nhập đủ, báo lỗi khi Lưu
  const tplFill = async (code, group, header, body) => { await p.fill('#tplF [name=code]', code); await p.selectOption('#tplF [name=group]', group); await p.fill('#tplF [name=header]', header); await p.fill('#tplF [name=body]', body); await p.waitForTimeout(150); };
  await tplFill('TMP-51', { index: 1 }, '[CẢNH BÁO GIÓ GIẬT MẠNH]', 'Gió giật cấp {Cấp gió} tại {Khu vực} từ {Time 1} đến {Time 2}. Người dân không ra ngoài khi không cần thiết.');
  await full('them-mau-tin-da-nhap', 'Hộp thoại Thêm mẫu tin (đã nhập đủ, bộ đếm ký tự cập nhật theo nội dung)', G1);
  await tplFill('TMP-01', { index: 0 }, '[BÃO {Ten_bao}]', 'Bão đổ bộ tại {Khu vực.');
  await p.click('[data-act=tplSave]'); await p.waitForTimeout(150);
  await full('them-mau-tin-loi', 'Hộp thoại Thêm mẫu tin (báo lỗi khi bấm Lưu)', G1);

  // 1-05: 4.4.4 Sửa mẫu tin
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=tplEdit][data-id]'); await p.waitForTimeout(200);
  await full('sua-mau-tin', 'Hộp thoại Sửa mẫu tin (Mã mẫu chỉ đọc, nạp sẵn dữ liệu hiện tại)', G1);

  // 1-06: 4.4.5 Cập nhật trạng thái mẫu tin
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=tplToggle]'); await p.waitForTimeout(200);
  await full('trang-thai-mau-tin', 'Hộp thoại xác nhận Ngừng hoạt động mẫu tin (bỏ xoá cứng, nút Xác nhận và Huỷ)', G1, { png: '/tmp/verify_445_tpl_toggle.png' });

  // 4.4.1, 4.4.5 mẫu tin đang Ngừng hoạt động: danh sách có nút Hoạt động, hộp thoại chuyển sang Hoạt động
  await boot('U5', () => { S.templates.slice(0, 2).forEach(t => { t.active = false; }); save(); });
  await goHash('#/templates');
  await p.evaluate(() => { tplFilter = { ...defaultTplFilter(), st: 'inactive' }; render(); }); await p.waitForTimeout(200);
  await full('ds-mau-tin-ngung-hoat-dong', 'Danh sách mẫu tin lọc Trạng thái Ngừng hoạt động (có nút Hoạt động)', G1);
  await p.click('[data-act=tplToggle][data-from=INACTIVE]'); await p.waitForTimeout(200);
  await full('trang-thai-mau-tin-hoat-dong', 'Hộp thoại xác nhận chuyển mẫu tin sang Hoạt động', G1);

  // 2-01: 4.5.1 Danh sách mức ưu tiên CMAS
  await boot('U5');
  await goHash('#/catalog/priorities');
  await full('ds-muc-uu-tien', 'Danh sách 9 mức ưu tiên CMAS cố định (chỉ xem tên & thuộc tính chuẩn, cột Trạng thái Hoạt động/Ngừng hoạt động, nút Ngừng hoạt động)', G2, { alsoRoot: '54-muc-do-uu-tien-cmas.svg', png: '/tmp/verify_451_cmas.png' });

  // 2-02: 4.5.2 Cập nhật trạng thái mức ưu tiên CMAS (chọn mức chưa có mẫu tin dùng, vd 4371)
  await p.click('[data-act=priToggle][data-id="4371"]'); await p.waitForTimeout(200);
  await full('trang-thai-muc-uu-tien', 'Hộp thoại xác nhận Ngừng hoạt động mức ưu tiên CMAS (chỉ cập nhật trạng thái, không sửa tên hiển thị)', G2, { alsoRoot: '55-popup-sua-muc-uu-tien.svg', png: '/tmp/verify_452_cmas_toggle.png' });

  // 2-03: 4.5.2 trạng thái đã bị người khác đổi khi đang mở hộp thoại
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('cbc_demo_data_v1')); d.priorities.find(x => x.mi == 4371).active = false; localStorage.setItem('cbc_demo_data_v1', JSON.stringify(d)); });
  await p.click('[data-act=priToggleOk]'); await p.waitForTimeout(200);
  await full('trang-thai-muc-uu-tien-loi', 'Báo lỗi khi mức ưu tiên vừa bị người khác đổi trạng thái', G2);

  // 4.5.2 mức ưu tiên đang Ngừng hoạt động: hộp thoại chuyển sang Hoạt động
  await boot('U5', () => { S.priorities.find(x => x.mi == 4371).active = false; save(); });
  await goHash('#/catalog/priorities');
  await p.click('[data-act=priToggle][data-id="4371"]'); await p.waitForTimeout(200);
  await full('trang-thai-muc-uu-tien-hoat-dong', 'Hộp thoại xác nhận chuyển mức ưu tiên sang Hoạt động', G2);

  // 2-04: 4.5.1 mức mặc định khác 4370: 4370 vẫn không có nút Ngừng hoạt động
  await boot('U5', () => { S.settings.priority = 4371; save(); });
  await goHash('#/catalog/priorities');
  await full('ds-muc-uu-tien-mac-dinh-4371', 'Danh sách mức ưu tiên CMAS khi mức mặc định là 4371 (4370 và mức mặc định đều không có nút Ngừng hoạt động)', G2);

  // 3-01: 4.5.3 Tra cứu danh sách Cell
  await boot('U5');
  await goHash('#/catalog/cells');
  await full('ds-cell', 'Màn hình Tra cứu danh sách Cell (bảng 16 cột theo sheet 4. Danh sách nodeB va CellID + Trạng thái, tổng số cell, bộ lọc Tỉnh/Xã/Loại mạng/MME/Trạng thái, phân trang 20/trang)', G3, { alsoRoot: '57-anh-xa-xa-cell-id.svg', png: '/tmp/verify_453_cells.png' });

  // 3-02: 4.5.3 Tra cứu danh sách Cell (lọc Tỉnh Đà Nẵng + 4G)
  await p.click('#cfProvBtn'); await p.click('#cfProvList [data-id=P05]'); await p.waitForTimeout(100);
  await p.selectOption('[data-form=cellFilter] [name=tech]', '4G'); await p.waitForTimeout(100);
  await p.click('[data-form=cellFilter] button.pri'); await p.waitForTimeout(300);
  await full('ds-cell-da-loc', 'Tra cứu danh sách Cell sau khi lọc Tỉnh Đà Nẵng và Loại mạng 4G', G3);

  // 3-03: 4.5.3 mở dropdown Xã, có ô tìm kiếm
  await p.click('#cfXaBtn'); await p.fill('#cfXaQ', 'hai'); await p.waitForTimeout(150);
  await full('ds-cell-loc-xa', 'Tra cứu danh sách Cell khi mở dropdown Xã và gõ tìm kiếm (chỉ có xã thuộc tỉnh đã chọn)', G3);

  // 3-04: 4.5.3 không có Cell phù hợp
  await p.click('[data-act=cellClear]'); await p.fill('[data-form=cellFilter] [name=q]', 'zzz');
  await p.click('[data-form=cellFilter] button.pri'); await p.waitForTimeout(300);
  await full('ds-cell-rong', 'Tra cứu danh sách Cell khi không có Cell phù hợp', G3);

  // 3-05: 4.5.3 bảng đủ 16 cột
  await boot('U5');
  await goHash('#/catalog/cells');
  await wide('ds-cell-du-cot', 'Bảng Danh sách Cell – hiện đủ các cột (kéo hết thanh cuộn ngang)', G3, 'Vendor MME');

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }

  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Quản lý mẫu tin & Danh mục (SRS 4.4–4.5)</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>Quản lý mẫu tin & Quản lý danh mục – biến thể màn hình (SRS 4.4–4.5)</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="svg-danh-muc.zip" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('Exported', list.length, 'SVGs cleanly with 0 page errors.');
})();
