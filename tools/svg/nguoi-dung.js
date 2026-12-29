// node nguoi-dung.js -> ../../screens/svg/nguoi-dung/*.svg + index.html + cập nhật SVG gốc 60–63 (SRS 4.6 & 4.1.2)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT = path.join(SVG_ROOT, 'nguoi-dung');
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

  const G1 = '1. Quản lý tài khoản (SRS 4.6.1–4.6.6)';
  const G2 = '2. Quản lý vai trò & phân quyền (SRS 4.6.7–4.6.11)';
  const G3 = '3. Nhật ký hệ thống (SRS 4.6.12)';
  const G4 = '4. Đổi mật khẩu (SRS 4.1.2)';

  // Chuẩn bị dữ liệu mẫu phong phú cho danh sách tài khoản: 1 tài khoản tạm khoá, 1 tài khoản đã khoá, 1 tài khoản đa vai trò
  const seedRichUsers = () => {
    const d = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const t = Date.now();
    // U2 tạm khoá 12 phút
    const u2 = d.users.find(x => x.id === 'U2');
    if (u2) { u2.tmpLockUntil = t + 12 * 60000; u2.pwFails = 5; }
    // U4 đã khoá kèm lý do
    const u4 = d.users.find(x => x.id === 'U4');
    if (u4) { u4.status = 'locked'; u4.lockReason = 'Điều chuyển công tác sang đơn vị khác'; }
    // Thêm 1 tài khoản gán 2 vai trò + 1 vai trò tuỳ chỉnh để minh hoạ Sửa/Xoá
    d.users.push({
      id: 'U6', username: 'vanhanh1', name: 'Đặng Minh Khoa', unit: 'TT Điều hành mạng',
      phone: '0912345106', role: 'SO', roles: ['SO', 'PD'], status: 'active',
      password: 'Demo@123', failLogin: 0, createdAt: t - 2 * 864e5
    });
    d.roles.push({
      id: 'R_GIAMSAT', name: 'Giám sát vận hành',
      desc: 'Theo dõi danh sách bản tin, báo cáo chiến dịch và tra cứu danh sách cell.',
      system: false,
      perms: ['BT_XEM_DS', 'BT_XEM_CT', 'BC_XEM_DS', 'BC_XEM_CT', 'DM_CELL_TRA_CUU']
    });
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(d));
  };

  // 1-01: 4.6.1 Danh sách tài khoản
  await boot('U5', seedRichUsers);
  await goHash('#/users/accounts');
  await full('ds-tai-khoan', 'Danh sách tài khoản (hiển thị nhiều vai trò, trạng thái Hoạt động / Tạm khoá kèm hạn / Đã khoá kèm lý do, bộ lọc & nút Xoá lọc)', G1, { alsoRoot: '60-tai-khoan-va-phan-quyen.svg', png: '/tmp/verify_461_accounts.png' });

  // 1-01b: dropdown Vai trò ở khung lọc đang mở
  await p.click('#ufRoleBtn'); await p.waitForTimeout(150);
  await full('ds-tai-khoan-loc-vai-tro', 'Danh sách tài khoản khi mở dropdown Vai trò ở khung lọc (Chưa phân quyền và các vai trò)', G1);
  await p.click('#ufRoleBtn'); await p.waitForTimeout(100);

  // 1-02: 4.6.2 Thêm tài khoản
  await p.click('[data-act=userEdit]:not([data-id])'); await p.waitForTimeout(200);
  await full('them-tai-khoan', 'Hộp thoại Thêm tài khoản (Vai trò là danh sách chọn, chưa mở)', G1, { alsoRoot: '61-popup-them-sua-tai-khoan.svg', png: '/tmp/verify_462_user_add.png' });

  // 1-02b: danh sách Vai trò đang mở, đã chọn 2 vai trò
  await p.fill('#userF [name=username]', 'soanthao3'); await p.fill('#userF [name=name]', 'Nguyễn Thị Lan'); await p.fill('#userF [name=unit]', 'VNPT-VinaPhone'); await p.fill('#userF [name=phone]', '0912345201');
  await p.click('#roleBtn'); await p.click('#rolePan [value=SO]'); await p.click('#rolePan [value=PD]'); await p.waitForTimeout(150);
  await full('them-tai-khoan-chon-vai-tro', 'Hộp thoại Thêm tài khoản – danh sách Vai trò đang mở, đã chọn 2 vai trò', G1);
  await p.click('#modal [data-act=userSave]'); await p.waitForTimeout(250);
  await full('them-tai-khoan-thanh-cong', 'Thêm tài khoản thành công – thông báo kèm mật khẩu mặc định', G1);

  await boot('U5', seedRichUsers);
  await goHash('#/users/accounts');

  // 1-03: 4.6.3 Sửa tài khoản (tài khoản đa vai trò U6)
  await p.click('[data-act=userEdit][data-id="U6"]'); await p.waitForTimeout(200);
  await full('sua-tai-khoan', 'Hộp thoại Sửa tài khoản (Tên đăng nhập chỉ đọc, nạp sẵn nhiều vai trò)', G1);

  // 1-04: 4.6.4 Khoá tài khoản (U1)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=userToggle][data-id="U1"]'); await p.waitForTimeout(200);
  await full('khoa-tai-khoan', 'Hộp thoại Khoá tài khoản (nhập lý do khoá bắt buộc, nút Khoá tài khoản và Huỷ)', G1);

  // 1-05: 4.6.4 Mở khoá tài khoản (U4)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=userToggle][data-id="U4"]'); await p.waitForTimeout(200);
  await full('mo-khoa-tai-khoan', 'Hộp thoại Mở khoá tài khoản (hiển thị lý do khoá trước đó, nút Xác nhận và Huỷ)', G1);

  // 1-06: 4.6.4 Mở tạm khoá tài khoản (U2)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=userTmpUnlock][data-id="U2"]'); await p.waitForTimeout(200);
  await full('mo-tam-khoa-tai-khoan', 'Hộp thoại Mở tạm khoá tài khoản (đang tạm khoá do sai mật khẩu, nút Xác nhận và Huỷ)', G1);

  // 1-07: 4.6.5 Đặt lại mật khẩu (U1)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=userReset][data-id="U1"]'); await p.waitForTimeout(200);
  await full('dat-lai-mat-khau', 'Hộp thoại Đặt lại mật khẩu (đưa về mật khẩu mặc định 123456aA@)', G1);

  // 1-08: 4.6.6 Import tài khoản (có bảng xem trước kết quả kiểm tra)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=userImport]'); await p.waitForTimeout(200);
  const csvSample = [
    'ten_dang_nhap,ho_ten,don_vi,so_dien_thoai,vai_tro',
    'soanthao3,Nguyễn Thị Lan,VNPT-VinaPhone,0912345201,Người soạn thảo',
    'vanhanh2,Lê Văn Hùng,TT Điều hành mạng,0912345202,Người soạn thảo; Người phê duyệt',
    'soanthao1,Trần Thị Bích,VNPT-VinaPhone,0912345203,Người soạn thảo',
    'soanthao4,Phạm Thị Mai,,0912345204,Trực ban'
  ].join('\n');
  await p.setInputFiles('#userFile', { name: 'tai-khoan-import.csv', mimeType: 'text/csv', buffer: Buffer.from(csvSample, 'utf8') });
  await p.waitForTimeout(300);
  await full('import-tai-khoan', 'Hộp thoại Import tài khoản kèm bảng kết quả kiểm tra (dòng hợp lệ, dòng lỗi, hỗ trợ nhiều vai trò ngăn cách ";")', G1, { png: '/tmp/verify_466_import.png' });

  // 4.6.6 file mẫu và file lỗi thật tải từ demo
  const [dlLoi] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=userImportErr]')]);
  await p.click('[data-act=userImportSave]'); await p.waitForTimeout(250);
  await full('import-con-dong-loi', 'Sau khi Nhập tài khoản: hộp thoại giữ các dòng lỗi và nút Tải file lỗi', G1);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=userImportTpl]')]);
  fs.writeFileSync(path.join(OUT, 'file-excel-mau-import.svg'), await require('./excel.js')(p, await dl.path(), dl.suggestedFilename()));
  list.push({ file: 'file-excel-mau-import', title: 'File Excel mẫu để import tài khoản', group: G1 }); console.log('file-excel-mau-import');
  fs.writeFileSync(path.join(OUT, 'file-excel-loi-import.svg'), await require('./excel.js')(p, await dlLoi.path(), dlLoi.suggestedFilename()));
  list.push({ file: 'file-excel-loi-import', title: 'File Excel lỗi tải về để sửa và import lại', group: G1 }); console.log('file-excel-loi-import');

  // 2-01: 4.6.7 Danh sách vai trò & ma trận 38 quyền
  await boot('U5', seedRichUsers);
  await goHash('#/users/roles');
  await full('ds-vai-tro', 'Danh sách vai trò và Ma trận phân quyền (38 quyền, 6 nhóm module)', G2, { png: '/tmp/verify_467_roles.png' });

  // 2-02: 4.6.8 Thêm vai trò
  await p.click('[data-act=roleEdit]:not([data-id])'); await p.waitForTimeout(200);
  await full('them-vai-tro', 'Hộp thoại Thêm vai trò (Tên vai trò tối đa 50 ký tự, Mô tả tối đa 200 ký tự)', G2);

  // 2-03: 4.6.9 Sửa vai trò (R_GIAMSAT)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=roleEdit][data-id="R_GIAMSAT"]'); await p.waitForTimeout(200);
  await full('sua-vai-tro', 'Hộp thoại Sửa vai trò (nạp sẵn tên và mô tả hiện tại)', G2);

  // 2-04: 4.6.10 Xoá vai trò (R_GIAMSAT)
  await p.click('[data-act=closeModal]'); await p.waitForTimeout(150);
  await p.click('[data-act=roleDel][data-id="R_GIAMSAT"]'); await p.waitForTimeout(200);
  await full('xoa-vai-tro', 'Hộp thoại xác nhận Xoá vai trò khi không có tài khoản nào đang sử dụng', G2);
  await p.click('[data-act=closeModal]');
  await p.evaluate(() => { for (const id of ['U1', 'U6', 'U4']) { const u = S.users.find(x => x.id === id); if (!u) throw new Error('missing ' + id); u.roles = [...userRoles(u), 'R_GIAMSAT']; } save(); render(); });
  await p.waitForTimeout(150);
  await p.click('[data-act=roleDel][data-id="R_GIAMSAT"]'); await p.waitForTimeout(200);
  await full('xoa-vai-tro-dang-su-dung', 'Hộp thoại xác nhận Xoá vai trò khi có tài khoản đang sử dụng', G2);
  await p.click('[data-act=roleDelSave]'); await p.waitForTimeout(250);
  await full('xoa-vai-tro-thanh-cong', 'Xoá vai trò thành công', G2);

  // 2-05: 4.6.11 Gán quyền cho vai trò (SO, tick thêm BT_DUYET_PHAT để minh hoạ cảnh báo SoD + checkbox phụ thuộc bị khoá kèm tooltip ⓘ)
  await p.click('[data-act=rolePerm][data-id="SO"]'); await p.waitForTimeout(250);
  await p.click('#modal input[data-p="BT_DUYET_PHAT"]'); await p.waitForTimeout(200);
  await full('gan-quyen', 'Hộp thoại Gán quyền cho vai trò (38 quyền theo 5 module, tự chọn & khoá quyền phụ thuộc kèm biểu tượng ⓘ và cảnh báo tách quyền soạn/duyệt)', G2, { alsoRoot: '62-popup-phan-quyen.svg', png: '/tmp/verify_4611_perms.png' });

  // 3-01: 4.7.2 Xem nhật ký hệ thống
  await boot('U5', seedRichUsers);
  await goHash('#/logs');
  await full('nhat-ky', 'Màn hình Nhật ký hệ thống (bộ lọc Tìm kiếm, Người thực hiện, Nhóm chức năng, Mức độ, Kết quả, Từ ngày, Đến ngày, bảng 10 cột theo SRS 4.7.2)', G3, { alsoRoot: '63-nhat-ky-he-thong.svg', png: '/tmp/verify_4612_logs.png' });

  // 4-01: 4.1.2 Đổi mật khẩu
  await boot('U5');
  await goHash('#/messages');
  await p.click('[data-act=toggleMenu]'); await p.waitForTimeout(150);
  await p.click('[data-act=changePw]'); await p.waitForTimeout(200);
  await full('doi-mat-khau-quan-tri', 'Hộp thoại Đổi mật khẩu (quy tắc 8–64 ký tự gồm hoa/thường/số/đặc biệt, đăng xuất các phiên khác, nút Lưu bên trái và Huỷ)', G4, { png: '/tmp/verify_412_changepw.png' });

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }

  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Quản trị người dùng & Đổi mật khẩu (SRS 4.6 & 4.1.2)</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>Quản trị người dùng & Đổi mật khẩu – biến thể màn hình (SRS 4.6 & 4.1.2)</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="svg-nguoi-dung.zip" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('Exported', list.length, 'SVGs cleanly with 0 page errors.');
})();
