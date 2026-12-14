// node thao-tac-ban-tin.js -> ../../screens/svg/thao-tac-ban-tin/*.svg + index.html + cập nhật SVG popup 23, 26 (SRS 4.2.6–4.2.8)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT = path.join(SVG_ROOT, 'thao-tac-ban-tin');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const opts = fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {};
  const b = await chromium.launch(opts);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let n = 0; const list = [];

  const boot = async (uid = 'U1', mutateFn = null) => {
    await p.goto(BASE);
    await p.evaluate(() => { localStorage.clear(); });
    await p.goto(BASE + '?v=' + (n++));
    await p.waitForTimeout(300);
    await p.evaluate((u) => localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: u, at: Date.now() })), uid);
    let res = await p.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
      return s.messages.map(m => ({ id: m.id, status: m.status, code: m.code }));
    });
    if (mutateFn) res = await p.evaluate(mutateFn);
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

  const G1 = '1. Thu hồi bản tin (SRS 4.2.6)';
  const G2 = '2. Huỷ bản tin (SRS 4.2.7)';
  const G3 = '3. Duyệt và phát bản tin (SRS 4.2.8)';

  // 1. 4.2.6 Thu hồi từ Chờ duyệt (U1 thu hồi bản tin của U2 – kiểm chứng không chặn theo createdBy)
  let ids = await boot('U1');
  const mPend = ids.find(x => x.status === 'pending');
  await goHash('#/messages/' + mPend.id);
  await p.click('[data-act=recallMsg]'); await p.waitForTimeout(200);
  await full('1-01-thu-hoi-cho-duyet', 'Hộp thoại Thu hồi bản tin đang Chờ duyệt (Alert info, Lý do thu hồi bắt buộc tối đa 500 ký tự)', G1, { png: '/tmp/verify_426_recall_pend.png' });

  // 2. 4.2.6 Lỗi bấm Thu hồi khi để trống Lý do
  await p.click('[data-act=reasonOk]'); await p.waitForTimeout(150);
  await full('1-02-thu-hoi-loi-trong-ly-do', 'Bấm Thu hồi khi để trống Lý do thu hồi: hiện lỗi ngay dưới ô', G1);

  // 3. 4.2.6 Thu hồi từ Chờ phát (Alert warn, nút Thu hồi, ở lại màn Chi tiết sau khi xác nhận)
  const schedId = await boot('U1', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'draft') || s.messages[0];
    m.status = 'scheduled';
    m.schedAt = Date.now() + 3600000 * 3;
    m.approvedBy = 'U3';
    m.approvedAt = Date.now() - 600000;
    m.cells = s.cells.filter(c => c.tech === '4G' && m.areas.includes(c.xaId)).map(c => c.id);
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + schedId);
  await p.click('[data-act=pauseMsg]'); await p.waitForTimeout(200);
  await full('1-03-thu-hoi-cho-phat', 'Hộp thoại Thu hồi bản tin đang Chờ phát (Alert warn về huỷ lịch hẹn, nút Thu hồi)', G1);

  // 4. 4.2.7 Huỷ bản tin (Nháp/Chờ duyệt) – có Alert warn, nút Đóng (không trùng Huỷ)
  ids = await boot('U1');
  const mDraft = ids.find(x => x.status === 'draft');
  await goHash('#/messages/' + mDraft.id);
  await p.click('[data-act=cancelMsg]'); await p.waitForTimeout(200);
  await full('2-01-huy-ban-tin-nhap', 'Hộp thoại Huỷ bản tin (Nháp/Chờ duyệt/Bị từ chối): Alert cảnh báo không thể khôi phục, nút Đóng và Huỷ bản tin', G2, { alsoRoot: '23-popup-huy-ban-tin.svg', png: '/tmp/verify_427_cancel.png' });

  // 5. 4.2.7 Huỷ bản tin đang Chờ phát
  const schedId2 = await boot('U1', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'draft') || s.messages[0];
    m.status = 'scheduled';
    m.schedAt = Date.now() + 3600000 * 3;
    m.approvedBy = 'U3';
    m.approvedAt = Date.now() - 600000;
    m.cells = s.cells.filter(c => c.tech === '4G' && m.areas.includes(c.xaId)).map(c => c.id);
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + schedId2);
  await p.click('[data-act=cancelMsg]'); await p.waitForTimeout(200);
  await full('2-02-huy-ban-tin-cho-phat', 'Hộp thoại Huỷ bản tin đang Chờ phát: Alert cảnh báo huỷ vĩnh viễn lịch hẹn', G2);

  // 6. 4.2.8 Duyệt và phát bản tin – Bật OTP (mặc định)
  ids = await boot('U3');
  const mPend2 = ids.find(x => x.status === 'pending');
  await goHash('#/messages/' + mPend2.id);
  await p.click('[data-act=approve]'); await p.waitForTimeout(250);
  await full('3-01-duyet-va-phat-bat-otp', 'Hộp thoại Duyệt và phát bản tin khi OTP khi phát = Bật (tóm tắt bản tin, Thời điểm hết hạn, SĐT che, ô Mã OTP, Gửi lại mã)', G3, { alsoRoot: '26-popup-duyet-va-phat-ban-tin-nhap-otp.svg', png: '/tmp/verify_428_approve_otp.png' });

  // 7. 4.2.8 Duyệt và phát bản tin – Tắt OTP (OTP khi phát = Tắt)
  const pendNoOtpId = await boot('U3', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    s.settings.otpBroadcast = false;
    const m = s.messages.find(x => x.status === 'pending');
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + pendNoOtpId);
  await p.click('[data-act=approve]'); await p.waitForTimeout(200);
  await full('3-02-duyet-va-phat-tat-otp', 'Hộp thoại Duyệt và phát bản tin khi OTP khi phát = Tắt (ẩn ô Mã OTP và nút Gửi lại mã)', G3, { png: '/tmp/verify_428_approve_no_otp.png' });

  // 8. 4.2.8 Duyệt bản tin hẹn giờ (Chờ phát)
  const pendSchedId = await boot('U3', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'pending');
    m.schedAt = Date.now() + 3600000 * 2;
    m.endAt = m.schedAt + 120 * 60e3;
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + pendSchedId);
  await p.click('[data-act=approve]'); await p.waitForTimeout(250);
  await full('3-03-duyet-ban-tin-hen-gio', 'Hộp thoại Duyệt bản tin hẹn giờ (hiển thị Thời điểm phát hẹn giờ và Alert chuyển sang Chờ phát)', G3);

  const G4 = '4. Từ chối bản tin (SRS 4.2.9)';
  // 9. 4.2.9 Từ chối bản tin
  ids = await boot('U3');
  const mPendRej = ids.find(x => x.status === 'pending');
  await goHash('#/messages/' + mPendRej.id);
  await p.click('[data-act=reject]'); await p.waitForTimeout(200);
  await full('4-01-tu-choi-ban-tin', 'Hộp thoại Từ chối bản tin (Lý do từ chối bắt buộc tối đa 500 ký tự, nút Từ chối và Huỷ)', G4, { alsoRoot: '27-popup-tu-choi-ban-tin.svg', png: '/tmp/verify_429_reject.png' });

  // 10. 4.2.9 Lỗi trống Lý do từ chối
  await p.click('[data-act=reasonOk]'); await p.waitForTimeout(150);
  await full('4-02-tu-choi-loi-trong-ly-do', 'Bấm Từ chối khi để trống Lý do từ chối: hiện lỗi ngay dưới ô', G4);

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }

  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Thao tác bản tin (SRS 4.2.6–4.2.9)</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>Thu hồi, Huỷ, Duyệt phát và Từ chối bản tin – biến thể hộp thoại (SRS 4.2.6–4.2.9)</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="svg-thao-tac-ban-tin.zip" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('Exported', list.length, 'SVGs cleanly with 0 page errors.');
})();
