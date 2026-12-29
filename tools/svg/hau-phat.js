// node hau-phat.js -> ../../screens/svg/hau-phat/*.svg + index.html + cập nhật SVG popup 32, 33, 36, 38, 39, 44 (SRS 4.2.11–4.2.15)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT = path.join(SVG_ROOT, 'hau-phat');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const opts = fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {};
  const b = await chromium.launch(opts);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let n = 0; const list = [];

  const boot = async (uid = 'U1', mutateFn = null, arg = undefined) => {
    await p.goto(BASE);
    await p.evaluate(() => { localStorage.clear(); });
    await p.goto(BASE + '?v=' + (n++));
    await p.waitForTimeout(300);
    await p.evaluate((u) => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: u, at: Date.now() })), uid);
    let res = await p.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
      return s.messages.map(m => ({ id: m.id, status: m.status, code: m.code }));
    });
    if (mutateFn) res = await p.evaluate(mutateFn, arg);
    return res;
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

  // Helper tạo bản tin Đang phát hoặc Đã dừng có đủ rounds/cells và chưa hết hạn
  const mutateLive = ({ status = 'broadcasting', pendingUpdate = false, otpBroadcast }) => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    if (otpBroadcast !== undefined) s.settings.otpBroadcast = otpBroadcast;
    const m = s.messages.find(x => x.status === 'expired') || s.messages[0];
    const now = Date.now();
    m.status = status;
    m.approvedBy = 'U3';
    m.approvedAt = now - 30 * 60e3;
    m.startAt = now - 25 * 60e3;
    m.endAt = now + 95 * 60e3;
    m.endedAt = status === 'stopped' ? now - 5 * 60e3 : null;
    m.cells = s.cells.filter(c => c.tech === '4G' && m.areas.includes(c.xaId)).map(c => c.id);
    if (!m.cells.length) m.cells = s.cells.slice(0, 6).map(c => c.id);
    const res = {};
    m.cells.forEach(c => { res[c] = 'ok'; });
    m.results = res;
    m.rounds = [{ no: 1, type: 'initial', at: m.startAt, by: 'SYS', serial: m.serial || '0x0010', updateNo: 0, cells: [...m.cells], res: { ...res }, doneAt: m.startAt + 4000, note: '' }];
    if (status === 'stopped') {
      m.rounds.push({ no: 2, type: 'kill', at: m.endedAt, by: 'U1', serial: m.serial || '0x0010', updateNo: 0, cells: [...m.cells], res: { ...res }, doneAt: m.endedAt + 3000, note: 'Tạm dừng theo yêu cầu trực ban' });
    }
    m.pendingAction = pendingUpdate ? {
      type: 'update',
      header: '[CẬP NHẬT] Cảnh báo lũ quét khẩn cấp',
      body: 'Mực nước sông tiếp tục dâng cao. Người dân khu vực ven sông khẩn trương sơ tán đến vị trí an toàn trước 18h00.',
      by: 'U1',
      at: now - 3 * 60e3,
      verNo: 2
    } : null;
    m.draftUpdate = null;
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  };

  const G1 = '1. Gửi duyệt cập nhật nội dung bản tin (SRS 4.2.11)';
  const G2 = '2. Dừng phát bản tin (SRS 4.2.12)';
  const G3 = '3. Duyệt / Từ chối cập nhật nội dung (SRS 4.2.13)';
  const G4 = '4. Thu hồi cập nhật nội dung (SRS 4.2.14)';
  const G5 = '5. Phát lại bản tin sau khi dừng (SRS 4.2.15)';

  // 1-01: 4.2.11 Hộp thoại Cập nhật nội dung
  let mid = await boot('U1', mutateLive, { status: 'broadcasting' });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=updateMsg]'); await p.waitForTimeout(250);
  await full('4.2.11-cap-nhat-noi-dung', 'Hộp thoại Cập nhật nội dung bản tin (Tiêu đề mới <= 60 ký tự, Nội dung mới theo trang CB, không có ô Lý do, nút Gửi duyệt)', G1, { alsoRoot: '32-popup-cap-nhat-ban-tin.svg', png: '/tmp/verify_4211_update.png' });

  // 1-02: 4.2.11 Lỗi bấm Gửi duyệt khi chưa thay đổi
  await p.click('[data-act=updateOk]'); await p.waitForTimeout(150);
  await full('4.2.11-cap-nhat-noi-dung-loi-chua-thay-doi', 'Bấm Gửi duyệt khi chưa thay đổi tiêu đề và nội dung: hiển thị cảnh báo lỗi', G1);

  // 1-03: 4.2.11 Màn Chi tiết có yêu cầu cập nhật chờ duyệt (Người soạn thảo)
  mid = await boot('U1', mutateLive, { status: 'broadcasting', pendingUpdate: true });
  await goHash('#/messages/' + mid);
  await full('4.2.11-cap-nhat-noi-dung-cho-duyet', 'Màn Chi tiết bản tin Đang phát có yêu cầu cập nhật chờ duyệt (góc nhìn Người soạn thảo, nút Thu hồi cập nhật)', G1, { alsoRoot: '36-dang-phat-co-yeu-cau-cap-nhat-cho-duyet-nguoi-soan-thao.svg' });

  // 2-01: 4.2.12 Dừng phát bản tin trực tiếp (không có cập nhật chờ duyệt)
  mid = await boot('U1', mutateLive, { status: 'broadcasting' });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=stopMsg]'); await p.waitForTimeout(200);
  await full('4.2.12-dung-phat-ban-tin', 'Hộp thoại Dừng phát bản tin trực tiếp (không cần duyệt, Lý do dừng bắt buộc <= 500 ký tự, nút Dừng phát)', G2, { alsoRoot: '33-popup-dung-phat.svg', png: '/tmp/verify_4212_stop.png' });

  // 2-03: 4.2.12 Lỗi để trống Lý do dừng
  await p.click('[data-act=reasonOk]'); await p.waitForTimeout(150);
  await full('4.2.12-dung-phat-ban-tin-loi-de-trong-ly-do', 'Bấm Dừng phát khi để trống Lý do dừng: hiện lỗi ngay dưới ô', G2);

  // 2-02: 4.2.12 Dừng phát khi đang có yêu cầu cập nhật chờ duyệt
  mid = await boot('U1', mutateLive, { status: 'broadcasting', pendingUpdate: true });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=stopMsg]'); await p.waitForTimeout(200);
  await full('4.2.12-dung-phat-ban-tin-co-cap-nhat-cho-duyet', 'Hộp thoại Dừng phát khi có nội dung cập nhật chưa được duyệt (Alert báo nội dung cập nhật sẽ tự động bị huỷ)', G2);

  // 3-01: 4.2.13 Duyệt cập nhật khi Đang phát (Bật OTP)
  mid = await boot('U3', mutateLive, { status: 'broadcasting', pendingUpdate: true, otpBroadcast: true });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=approveAction]'); await p.waitForTimeout(250);
  await full('4.2.13-duyet-cap-nhat-ban-tin-dang-phat-bat-otp', 'Hộp thoại Duyệt cập nhật nội dung khi bản tin Đang phát (OTP khi phát = Bật, gửi Serial mới + dừng Serial cũ)', G3, { alsoRoot: '38-popup-duyet-cap-nhat-ban-tin-nhap-otp.svg', png: '/tmp/verify_4213_approve_otp.png' });

  // 3-02: 4.2.13 Duyệt cập nhật khi Đã dừng (Tắt OTP)
  mid = await boot('U3', mutateLive, { status: 'stopped', pendingUpdate: true, otpBroadcast: false });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=approveAction]'); await p.waitForTimeout(200);
  await full('4.2.13-duyet-cap-nhat-ban-tin-da-dung-tat-otp', 'Hộp thoại Duyệt cập nhật nội dung khi bản tin Đã dừng (OTP khi phát = Tắt, Alert chuyển sang Đang phát)', G3);

  // 3-03: 4.2.13 Từ chối cập nhật nội dung
  mid = await boot('U3', mutateLive, { status: 'broadcasting', pendingUpdate: true });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=rejectAction]'); await p.waitForTimeout(200);
  await full('4.2.13-tu-choi-cap-nhat-noi-dung', 'Hộp thoại Từ chối cập nhật nội dung (Lý do từ chối bắt buộc <= 500 ký tự, nút Từ chối và Huỷ)', G3, { alsoRoot: '39-popup-tu-choi-yeu-cau.svg', png: '/tmp/verify_4213_reject.png' });

  // 4-01: 4.2.14 Thu hồi cập nhật nội dung
  mid = await boot('U1', mutateLive, { status: 'broadcasting', pendingUpdate: true });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=cancelAction]'); await p.waitForTimeout(200);
  await full('4.2.14-thu-hoi-cap-nhat-noi-dung', 'Hộp thoại xác nhận Thu hồi cập nhật nội dung (không có ô lý do, chuyển phiên bản về Nháp, nút Thu hồi cập nhật và Huỷ)', G4, { png: '/tmp/verify_4214_cancel_upd.png' });

  // 5-01: 4.2.15 Phát lại bản tin sau khi dừng (Bật OTP)
  mid = await boot('U1', mutateLive, { status: 'stopped', otpBroadcast: true });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=rebroadcastMsg]'); await p.waitForTimeout(250);
  await full('4.2.15-phat-lai-ban-tin-bat-otp', 'Hộp thoại Phát lại bản tin sau khi dừng khi OTP khi phát = Bật (Thời điểm hết hạn không đổi, không cần duyệt lại)', G5, { alsoRoot: '44-popup-phat-lai-ban-tin.svg', png: '/tmp/verify_4215_rebroadcast_otp.png' });

  // 5-02: 4.2.15 Phát lại bản tin sau khi dừng (Tắt OTP)
  mid = await boot('U1', mutateLive, { status: 'stopped', otpBroadcast: false });
  await goHash('#/messages/' + mid);
  await p.click('[data-act=rebroadcastMsg]'); await p.waitForTimeout(200);
  await full('4.2.15-phat-lai-ban-tin-tat-otp', 'Hộp thoại Phát lại bản tin sau khi dừng khi OTP khi phát = Tắt (ẩn ô Mã OTP và nút Gửi lại mã)', G5, { png: '/tmp/verify_4215_rebroadcast_no_otp.png' });

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }

  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Thao tác hậu phát (SRS 4.2.11–4.2.15)</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>Cập nhật nội dung, Dừng phát, Duyệt/Thu hồi cập nhật và Phát lại – biến thể hộp thoại (SRS 4.2.11–4.2.15)</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="svg-hau-phat.zip" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('Exported', list.length, 'SVGs cleanly with 0 page errors.');
})();
