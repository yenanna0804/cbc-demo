// node truy-cap-bao-cao.js -> ../../screens/svg/truy-cap/ (4.1) & ../../screens/svg/bao-cao/ (4.3)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT_TC = path.join(SVG_ROOT, 'truy-cap');
const OUT_BC = path.join(SVG_ROOT, 'bao-cao');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');

function galleryHtml(title, heading, zipName, list) {
  const groups = [...new Set(list.map(x => x.group))];
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>${heading}</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="${zipName}" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
}

(async () => {
  fs.mkdirSync(OUT_TC, { recursive: true });
  fs.mkdirSync(OUT_BC, { recursive: true });
  const opts = fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {};
  const b = await chromium.launch(opts);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let n = 0;

  const boot = async (uid = 'U1', mutateFn = null) => {
    await p.goto(BASE);
    await p.evaluate(() => localStorage.clear());
    await p.goto(BASE + '?v=' + (n++));
    await p.waitForTimeout(300);
    await p.evaluate(u => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: u, at: Date.now() })), uid);
    if (mutateFn) await p.evaluate(mutateFn);
  };
  const goHash = async (hash) => {
    await p.goto(BASE + '?v=' + (n++) + hash);
    await p.waitForTimeout(450);
  };
  async function snap(outDir, list, file, title, group, opts2 = {}) {
    const { alsoRoot = null, png = null } = opts2;
    await p.mouse.move(1430, 890);
    await p.addScriptTag({ content: conv });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    if (png) await p.screenshot({ path: png, fullPage: true });
    const svg = await p.evaluate(() => dom2svg());
    fs.writeFileSync(path.join(outDir, file + '.svg'), svg);
    if (alsoRoot) fs.writeFileSync(path.join(SVG_ROOT, alsoRoot), svg);
    list.push({ file, title, group });
    console.log(path.basename(outDir) + '/' + file, (svg.length / 1024).toFixed(0) + ' KB');
  }

  // =========================================================================
  // 1. MODULE 4.1 – TRUY CẬP (4.1.1 – 4.1.3)
  // =========================================================================
  const tcList = [];
  const TC1 = '1. Đăng nhập & Xác thực OTP (SRS 4.1.1)';
  const TC2 = '2. Đổi mật khẩu (SRS 4.1.2)';
  const TC3 = '3. Đăng xuất (SRS 4.1.3)';

  // Mỗi ảnh chụp thẳng từ demo, không sao chép ảnh cũ. Ghi cả vào ảnh gốc screens/svg/NN-*.svg.
  const loginOpen = async (mutate = null) => {
    await boot('U1', () => localStorage.removeItem('cbc_demo_session_v1'));
    await goHash('');
    if (mutate) await p.evaluate(mutate);
  };
  const loginAs = async (user = null, pass = null) => {
    const acc = await p.evaluate(() => { const u = S.users.find(x => x.id === 'U1'); return [u.username, u.password]; });
    await p.fill('[name=username]', user ?? acc[0]); await p.fill('[name=password]', pass ?? acc[1]);
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  };
  const otpEnter = async code => { await p.fill('[name=otp]', code); await p.keyboard.press('Enter'); await p.waitForTimeout(150); };
  const WRONG_OTP = '000000';   // demo chỉ sinh mã từ 100000 trở lên
  const shotLogin = (dst, root, title) => snap(OUT_TC, tcList, dst, title, TC1, { alsoRoot: root });

  await loginOpen();
  await shotLogin('dang-nhap', '01-dang-nhap.svg', 'Màn hình Đăng nhập mặc định');
  await loginAs('', '');
  await shotLogin('dang-nhap-de-trong', '02-dang-nhap-loi-khi-bam-dang-nhap-de-trong.svg', 'Đăng nhập – lỗi khi để trống tên đăng nhập hoặc mật khẩu');
  await loginOpen(); await loginAs(null, 'SaiMK@123');
  await shotLogin('dang-nhap-sai-thong-tin', '03-dang-nhap-loi-sai-ten-dang-nhap-hoac-mat-khau.svg', 'Đăng nhập – lỗi sai tên đăng nhập hoặc mật khẩu');
  await loginOpen(() => { S.users.find(x => x.id === 'U1').tmpLockUntil = now() + 15 * 60000; }); await loginAs();
  await shotLogin('dang-nhap-tam-khoa', '04-dang-nhap-loi-tai-khoan-tam-khoa.svg', 'Đăng nhập – lỗi tài khoản đang tạm khoá do sai mật khẩu');
  await loginOpen(() => { S.users.find(x => x.id === 'U1').status = 'locked'; }); await loginAs();
  await shotLogin('dang-nhap-da-khoa', '05-dang-nhap-loi-tai-khoan-da-khoa.svg', 'Đăng nhập – lỗi tài khoản đã bị khoá');
  await loginOpen(() => { const u = S.users.find(x => x.id === 'U1'); u.roles = []; }); await loginAs();
  await shotLogin('dang-nhap-chua-phan-quyen', '06-dang-nhap-loi-tai-khoan-chua-phan-quyen.svg', 'Đăng nhập – lỗi tài khoản chưa được phân quyền');
  // Gửi OTP quá số lần: báo lỗi ngay tại màn Xác thực OTP (Màn hình 2)
  await loginOpen(() => { const u = S.users.find(x => x.id === 'U1'), t = now(); otpSendLog[u.id + '|dang nhap'] = Array.from({ length: S.settings.otpSendMax }, (_, i) => t - (S.settings.otpSendMax - i) * 60000 + 30000); }); await loginAs();
  await shotLogin('dang-nhap-qua-so-lan-gui-otp', '07-dang-nhap-loi-gui-otp-qua-so-lan.svg', 'Xác thực OTP – lỗi gửi mã quá số lần cho phép');
  await loginOpen(); await loginAs();
  await shotLogin('otp', '08-xac-thuc-otp-khi-dang-nhap-kem-sms-mo-phong.svg', 'Màn hình Xác thực OTP');
  await otpEnter(WRONG_OTP);
  await shotLogin('otp-sai', '09-xac-thuc-otp-loi-ma-otp-khong-dung.svg', 'Xác thực OTP – lỗi mã OTP không đúng');
  await loginOpen(); await loginAs(); await p.evaluate(() => { otpCtx.exp = 0; }); await otpEnter(WRONG_OTP);
  await shotLogin('otp-het-han', '10-xac-thuc-otp-loi-ma-otp-het-hieu-luc.svg', 'Xác thực OTP – lỗi mã OTP hết hiệu lực');
  await loginOpen(); await loginAs(); const tries = await p.evaluate(() => S.settings.otpMaxFail);
  for (let i = 0; i < tries; i++) await otpEnter(WRONG_OTP);
  await shotLogin('otp-sai-qua-so-lan', '11-dang-nhap-loi-nhap-sai-otp-qua-so-lan.svg', 'Xác thực OTP – lỗi nhập sai OTP quá số lần cho phép');
  // 1-12: Mã OTP thiếu chữ số
  await boot('U1', () => localStorage.removeItem('cbc_demo_session_v1'));
  await goHash('');
  const acc = await p.evaluate(() => { const u = S.users.find(x => x.id === 'U1'); return [u.username, u.password]; });
  await p.fill('[name=username]', acc[0]); await p.fill('[name=password]', acc[1]);
  await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  await p.fill('[name=otp]', '123'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  await snap(OUT_TC, tcList, 'otp-thieu-so', 'Xác thực OTP – lỗi mã OTP thiếu chữ số', TC1, { png: '/tmp/t/112.png' });
  // 4.1.2 Đổi mật khẩu (mặc định + 5 biến thể báo lỗi)
  await boot('U1');
  await goHash('#/messages');
  const openPw = async () => {
    await p.click('[data-act=toggleMenu]'); await p.waitForTimeout(150);
    await p.click('[data-act=changePw]'); await p.waitForTimeout(200);
  };
  await openPw();
  await snap(OUT_TC, tcList, 'doi-mat-khau', 'Hộp thoại Đổi mật khẩu mặc định', TC2);
  // 2-02: để trống
  await p.click('[data-act=pwSave]'); await p.waitForTimeout(150);
  await snap(OUT_TC, tcList, 'doi-mat-khau-de-trong', 'Đổi mật khẩu – lỗi để trống các trường bắt buộc', TC2, { png: '/tmp/verify_412_err1.png' });
  // 2-03: sai mật khẩu hiện tại
  await p.fill('#pwF [name=p0]', 'SaiMK@123');
  await p.fill('#pwF [name=p1]', 'Moi@2026');
  await p.fill('#pwF [name=p2]', 'Moi@2026');
  await p.click('[data-act=pwSave]'); await p.waitForTimeout(150);
  await snap(OUT_TC, tcList, 'doi-mat-khau-sai-hien-tai', 'Đổi mật khẩu – lỗi mật khẩu hiện tại không đúng', TC2);
  // 2-04: mật khẩu mới không đạt yêu cầu độ mạnh
  await p.fill('#pwF [name=p0]', 'Demo@123');
  await p.fill('#pwF [name=p1]', '123456');
  await p.fill('#pwF [name=p2]', '123456');
  await p.click('[data-act=pwSave]'); await p.waitForTimeout(150);
  await snap(OUT_TC, tcList, 'doi-mat-khau-yeu', 'Đổi mật khẩu – lỗi mật khẩu mới không đạt quy tắc độ mạnh', TC2, { png: '/tmp/verify_412_err2.png' });
  // 2-05: mật khẩu mới trùng mật khẩu cũ
  await p.fill('#pwF [name=p0]', 'Demo@123');
  await p.fill('#pwF [name=p1]', 'Demo@123');
  await p.fill('#pwF [name=p2]', 'Demo@123');
  await p.click('[data-act=pwSave]'); await p.waitForTimeout(150);
  await snap(OUT_TC, tcList, 'doi-mat-khau-trung-cu', 'Đổi mật khẩu – lỗi mật khẩu mới trùng mật khẩu hiện tại', TC2);
  // 2-06: mật khẩu nhập lại không khớp
  await p.fill('#pwF [name=p0]', 'Demo@123');
  await p.fill('#pwF [name=p1]', 'Moi@2026');
  await p.fill('#pwF [name=p2]', 'Khac@2026');
  await p.click('[data-act=pwSave]'); await p.waitForTimeout(150);
  await snap(OUT_TC, tcList, 'doi-mat-khau-khong-khop', 'Đổi mật khẩu – lỗi nhập lại mật khẩu mới không khớp', TC2);

  // 4.1.3 Đăng xuất (xuất mới từ dom2svg.js đã sửa z-index)
  await boot('U1');
  await goHash('#/messages');
  await p.click('[data-act=toggleMenu]'); await p.waitForTimeout(200);
  await snap(OUT_TC, tcList, 'dang-xuat-menu', 'Menu tài khoản góc phải trên đang mở (chọn Đăng xuất hoặc Đổi mật khẩu)', TC3, { alsoRoot: '14-menu-tai-khoan-goc-phai-tren-dang-mo.svg', png: '/tmp/verify_413_menu.png' });
  await goHash('#/messages/new');
  await p.fill('[data-f=campaign]', 'Cảnh báo bão số 5');
  await p.evaluate(() => A.logout()); await p.waitForTimeout(200);
  await snap(OUT_TC, tcList, 'dang-xuat-chua-luu', 'Đăng xuất khi đang soạn bản tin có dữ liệu chưa lưu – hộp xác nhận', TC3);
  await p.click('[data-act=logoutOk]');

  fs.writeFileSync(path.join(OUT_TC, 'index.html'), galleryHtml(
    'SVG – Module 4.1 Truy cập (SRS 4.1.1–4.1.3)',
    'Module 4.1 – Truy cập: Đăng nhập, Đổi mật khẩu, Đăng xuất (SRS 4.1.1–4.1.3)',
    'svg-truy-cap.zip',
    tcList
  ));

  // =========================================================================
  // 2. MODULE 4.3 – THEO DÕI VÀ BÁO CÁO (4.3.1 – 4.3.3)
  // =========================================================================
  const bcList = [];
  const BC1 = '1. Danh sách báo cáo chiến dịch (SRS 4.3.1)';
  const BC2 = '2. Báo cáo chi tiết chiến dịch (SRS 4.3.2)';
  const BC3 = '3. Xuất báo cáo (SRS 4.3.3)';

  // Tạo thêm 1 chiến dịch Đang phát có dữ liệu cell đầy đủ để minh hoạ đủ 2 trạng thái Đang phát & Hết hạn
  const seedLiveReport = () => {
    const d = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const t = Date.now();
    const expired = d.messages.find(m => m.status === 'expired');
    if (expired) {
      const live = JSON.parse(JSON.stringify(expired));
      live.id = 'M_LIVE_REP';
      live.code = 'CMP-20261222-009';
      live.campaign = 'Áp thấp nhiệt đới – mưa lớn miền Trung';
      live.docNo = '204/BCĐ-PCTT';
      live.status = 'broadcasting';
      live.createdAt = t - 45 * 60e3;
      live.endAt = t + 140 * 60e3;
      Object.assign(live.vers[0], { at: live.createdAt, subAt: t - 42 * 60e3, appAt: t - 39 * 60e3 });
      // Đủ 4 kết quả: ok, fail, pending, unknown. Cell ở late = MME chưa trả lời, giữ Chờ phản hồi tới hết cmdWait.
      const r1 = live.rounds[0], serial2 = '0x' + (parseInt(r1.serial, 16) + 1).toString(16).toUpperCase().padStart(4, '0');
      Object.assign(r1, { at: t - 39 * 60e3, resAt: Object.fromEntries(live.cells.map(c => [c, t - 39 * 60e3 + 1500])) });
      const r2 = { ...JSON.parse(JSON.stringify(r1)), no: 2, type: 'update', at: t - 500, serial: serial2, res: {}, resAt: {}, late: [live.cells[3], live.cells[4]] };
      live.cells.forEach((c, i) => { r2.res[c] = i < 3 ? 'fail' : i < 5 ? 'pending' : i === 5 ? 'unknown' : 'ok'; r2.resAt[c] = i > 2 && i < 6 ? null : t; });
      live.rounds.push(r2);
      d.settings.cmdWait = 60;
      d.messages.unshift(live);
    }
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(d));
  };

  // 1-01: 4.3.1 Danh sách báo cáo chiến dịch
  await boot('U1', seedLiveReport);
  await goHash('#/reports');
  await snap(OUT_BC, bcList, 'ds-bao-cao', 'Danh sách báo cáo chiến dịch (bộ lọc tìm kiếm, trạng thái, vùng phát, từ/đến ngày, tỷ lệ kích hoạt trạm)', BC1, { alsoRoot: '47-danh-sach-bao-cao-chien-dich.svg', png: '/tmp/verify_431_list.png' });

  // 1-02: 4.3.1 Lọc theo trạng thái Đang phát
  await p.click('#repStBtn'); await p.waitForTimeout(150);
  await p.check('input[data-repst="broadcasting"]'); await p.waitForTimeout(120);
  await p.click('[data-form=repFilter] button.pri'); await p.waitForTimeout(300);
  await snap(OUT_BC, bcList, 'ds-bao-cao-dang-phat', 'Danh sách báo cáo chiến dịch sau khi lọc trạng thái Đang phát', BC1);

  // 2-01: 4.3.2 Báo cáo chi tiết chiến dịch đang phát
  await goHash('#/reports?id=M_LIVE_REP');
  await snap(OUT_BC, bcList, 'bao-cao-dang-phat', 'Báo cáo chi tiết chiến dịch đang phát (tỷ lệ kích hoạt, 12 thông tin chiến dịch, bảng 7 cột, nút Làm mới & Xuất báo cáo)', BC2, { alsoRoot: '48-bao-cao-chien-dich-dang-phat.svg', png: '/tmp/verify_432_live.png' });

  // 2-03: 4.3.2 Lọc danh sách cell lỗi
  await p.click('#repResBtn'); await p.waitForTimeout(150);
  await p.check('input[data-repres="fail"]'); await p.waitForTimeout(200);
  await p.click('#repResBtn'); await p.waitForTimeout(150);
  await snap(OUT_BC, bcList, 'bao-cao-cell-loi', 'Báo cáo chi tiết chiến dịch – lọc danh sách cell theo kết quả Lỗi', BC2);

  // 3-01: 4.3.3 Xuất báo cáo thành công
  await p.click('#repResBtn'); await p.waitForTimeout(150);
  await p.uncheck('input[data-repres="fail"]'); await p.waitForTimeout(150);
  await p.click('#repResBtn'); await p.waitForTimeout(150);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=exportOne]')]); await p.waitForTimeout(250);
  await snap(OUT_BC, bcList, 'xuat-bao-cao', 'Xuất báo cáo chiến dịch ra file .xlsx (hiển thị thông báo "Đã xuất báo cáo.")', BC3, { png: '/tmp/verify_433_export.png' });

  // 3-02: 4.3.3 Nội dung file .xlsx vừa tải về
  fs.writeFileSync(path.join(OUT_BC, 'file-excel-bao-cao.svg'), await require('./excel.js')(p, await dl.path(), dl.suggestedFilename()));
  bcList.push({ file: 'file-excel-bao-cao', title: 'File Excel báo cáo sau khi xuất', group: BC3 }); console.log('bao-cao/file-excel-bao-cao');
  await goHash('#/reports');

  // 2-02: 4.3.2 Báo cáo chi tiết chiến dịch đã kết thúc (hết hạn)
  const expId = await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = d.messages.find(x => x.status === 'expired');
    return m ? m.id : '';
  });
  if (expId) {
    await goHash('#/reports?id=' + expId);
    await snap(OUT_BC, bcList, 'bao-cao-da-ket-thuc', 'Báo cáo chi tiết chiến dịch đã kết thúc (số liệu chốt khi hết hạn phát)', BC2, { alsoRoot: '49-bao-cao-chien-dich-da-ket-thuc.svg' });
  }

  fs.writeFileSync(path.join(OUT_BC, 'index.html'), galleryHtml(
    'SVG – Module 4.3 Theo dõi và báo cáo (SRS 4.3.1–4.3.3)',
    'Module 4.3 – Theo dõi và báo cáo chiến dịch (SRS 4.3.1–4.3.3)',
    'svg-bao-cao.zip',
    bcList
  ));

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }
  console.log('Exported truy-cap:', tcList.length, '| bao-cao:', bcList.length, 'with 0 page errors.');
})();
