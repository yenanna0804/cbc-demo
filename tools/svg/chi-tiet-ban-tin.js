// node chi-tiet-ban-tin.js -> ../../screens/svg/chi-tiet-ban-tin/*.svg + index.html + cập nhật SVG màn chi tiết chính (SRS 4.2.10)
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();
const fs = require('fs'), path = require('path');
const BASE = 'file://' + path.join(__dirname, '../../index.html');
const SVG_ROOT = path.join(__dirname, '../../screens/svg');
const OUT = path.join(SVG_ROOT, 'chi-tiet-ban-tin');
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
    let ids = await p.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
      return s.messages.map(m => ({ id: m.id, status: m.status, code: m.code }));
    });
    if (mutateFn) {
      ids = await p.evaluate(mutateFn);
    }
    return ids;
  };
  const goHash = async (hash) => {
    await p.goto(BASE + '?v=' + (n++) + hash);
    await p.waitForTimeout(450);
  };
  async function full(file, title, group, opts2 = {}) {
    const { keepOpen = false, alsoRoot = null, png = null } = opts2;
    await p.mouse.move(1430, 890);
    await p.evaluate((ko) => { if (!ko) document.querySelectorAll('.cbx-pan').forEach(x => x.hidden = true); window.scrollTo(0, 0); }, keepOpen);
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

  const G1 = '1. Các trạng thái bản tin chính (SRS 4.2.10)';
  const G2 = '2. Lọc kết quả theo cell, yêu cầu cập nhật & thông báo lỗi';

  const makeLive = () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'expired') || s.messages[0];
    const tNow = Date.now();
    m.status = 'broadcasting';
    m.sentAt = tNow - 15*60e3;
    m.startAt = m.sentAt;
    m.endAt = tNow + 165*60e3;
    m.endedAt = null;
    if (!m.cells || !m.cells.length) m.cells = s.cells.filter(c => c.tech === '4G' && m.areas.includes(c.xaId)).map(c => c.id);
    const res = {};
    m.cells.forEach((cid, i) => {
      res[cid] = i % 17 === 0 ? 'fail' : i % 23 === 0 ? 'pending' : i % 29 === 0 ? 'unknown' : 'ok';
    });
    m.results = res;
    m.rounds = [{ no: 1, type: 'initial', serial: m.serial || '0x4000', cells: m.cells, res, at: m.sentAt, doneAt: m.sentAt + 1800, by: m.approvedBy || 'U3', note: '' }];
    m.history = [
      { at: m.createdAt, by: m.createdBy, act: 'Tạo bản tin' },
      { at: m.submittedAt || m.createdAt + 60e3, by: m.createdBy, act: 'Gửi duyệt' },
      { at: m.approvedAt || m.sentAt - 1000, by: m.approvedBy || 'U3', act: 'Duyệt (OTP hợp lệ)' },
      { at: m.sentAt, by: 'SYS', act: 'Gửi lệnh phát', note: `${m.cells.length} cell` }
    ];
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  };

  // 1. Đang phát (đủ khung Lượt gửi lệnh + Kết quả theo cell 20/trang + Nhật ký xử lý)
  const liveId = await boot('U1', makeLive);
  await goHash('#/messages/' + liveId);
  await full('chi-tiet-dang-phat', 'Chi tiết bản tin Đang phát: đủ khung Thông tin, Vùng phát, Các lượt gửi lệnh & kết quả theo cell (phân trang 20/trang), Nhật ký xử lý và Xem trước hiển thị', G1, { alsoRoot: '30-dang-phat.svg', png: '/tmp/verify_4210_live.png' });

  // 2. Mở dropdown Lọc kết quả theo cell (4 trạng thái)
  await p.click('#detResBtn'); await p.waitForTimeout(150);
  await full('chi-tiet-loc-cell', 'Dropdown đa chọn Lọc kết quả theo cell mở (4 trạng thái: Thành công, Lỗi, Chờ phản hồi, Không xác định)', G2, { keepOpen: true, png: '/tmp/verify_4210_filter_open.png' });

  // 3. Lọc chỉ cell Lỗi
  await p.click('input[data-detres="fail"]'); await p.waitForTimeout(200);
  await full('chi-tiet-cell-loi', 'Đang phát lọc chỉ cell Lỗi trên bảng Kết quả theo cell', G2, { alsoRoot: '31-dang-phat-loc-chi-cell-loi.svg' });

  // 4. Bản tin Nháp (Người soạn thảo)
  let ids = await boot('U1');
  const mDraft = ids.find(x => x.status === 'draft');
  await goHash('#/messages/' + mDraft.id);
  await full('chi-tiet-nhap', 'Chi tiết bản tin Nháp (Người soạn thảo: nút Sửa, Gửi duyệt, Huỷ bản tin; không có khung Lượt gửi lệnh)', G1, { alsoRoot: '22-nhap.svg', png: '/tmp/verify_4210_draft.png' });

  // 5. Bản tin Chờ duyệt (Người phê duyệt U3)
  ids = await boot('U3');
  const mPend = ids.find(x => x.status === 'pending');
  await goHash('#/messages/' + mPend.id);
  await full('chi-tiet-cho-duyet', 'Chi tiết bản tin Chờ duyệt (màn hình Người phê duyệt: có nút Duyệt và phát, Từ chối)', G1, { alsoRoot: '25-cho-duyet-man-hinh-nguoi-phe-duyet.svg' });

  // 6. Bản tin Bị từ chối (Alert lý do từ chối, nút Sửa & Huỷ bản tin, không có nút Gửi duyệt)
  const rejId = await boot('U2', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'pending') || s.messages[0];
    m.status = 'rejected';
    m.rejectedBy = 'U3';
    m.rejectedAt = Date.now() - 1800000;
    m.rejectReason = 'Bổ sung thời gian kết thúc sơ tán và kiểm tra lại danh sách xã ven biển.';
    m.history.push({ at: m.rejectedAt, by: 'U3', act: 'Từ chối', note: m.rejectReason });
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + rejId);
  await full('chi-tiet-bi-tu-choi', 'Chi tiết bản tin Bị từ chối: Alert lý do từ chối, chỉ có nút Sửa và Huỷ bản tin (không có nút Gửi duyệt)', G1, { alsoRoot: '28-bi-tu-choi.svg', png: '/tmp/verify_4210_rejected.png' });

  // 7. Bản tin Chờ phát (hẹn giờ)
  const schedId = await boot('U1', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'draft') || s.messages[0];
    m.status = 'scheduled';
    m.schedAt = Date.now() + 3600000 * 3;
    m.approvedBy = 'U3';
    m.approvedAt = Date.now() - 600000;
    m.cells = s.cells.filter(c => c.tech === '4G' && m.areas.includes(c.xaId)).map(c => c.id);
    m.history.push({ at: m.approvedAt, by: 'U3', act: 'Duyệt (OTP hợp lệ)', note: 'Chờ phát theo lịch hẹn' });
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + schedId);
  await full('chi-tiet-cho-phat', 'Chi tiết bản tin Chờ phát (hẹn giờ): Alert dự kiến phát lúc, nút Thu hồi', G1, { alsoRoot: '29-cho-phat-hen-gio.svg' });

  // 7b. Ba trạng thái kết thúc: Đã dừng, Đã huỷ (thao tác thật trên màn hình), Hết hạn (dữ liệu mẫu)
  const clearToast = () => p.evaluate(() => { const t = document.getElementById('toasts'); if (t) t.innerHTML = ''; });
  const stopId = await boot('U1', makeLive);
  await goHash('#/messages/' + stopId);
  await p.click('[data-act=stopMsg]'); await p.waitForTimeout(200);
  await p.fill('.modal textarea', 'Tình huống đã được kiểm soát.'); await p.click('[data-act=reasonOk]'); await p.waitForTimeout(3000); await clearToast();
  await full('chi-tiet-da-dung', 'Chi tiết bản tin Đã dừng: có nút Cập nhật nội dung, Phát lại', G1, { alsoRoot: '43-da-dung.svg' });

  ids = await boot('U1');
  await goHash('#/messages/' + ids.find(x => x.status === 'expired').id);
  await full('chi-tiet-het-han', 'Chi tiết bản tin Hết hạn', G1, { alsoRoot: '45-het-han.svg' });

  ids = await boot('U1');
  await goHash('#/messages/' + ids.find(x => x.status === 'draft').id);
  await p.click('[data-act=cancelMsg]'); await p.waitForTimeout(200);
  await p.fill('.modal textarea', 'Không còn nhu cầu phát.'); await p.click('[data-act=reasonOk]'); await p.waitForTimeout(400); await clearToast();
  await full('chi-tiet-da-huy', 'Chi tiết bản tin Đã huỷ', G1, { alsoRoot: '46-da-huy.svg' });

  // 8. Đang phát có yêu cầu cập nhật nội dung chờ duyệt (Khung 4 + Khung 5 Lịch sử phiên bản)
  const updId = await boot('U3', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'expired') || s.messages[0];
    const tNow = Date.now();
    m.status = 'broadcasting';
    m.sentAt = tNow - 15*60e3;
    m.startAt = m.sentAt;
    m.endAt = tNow + 165*60e3;
    m.endedAt = null;
    if (!m.cells || !m.cells.length) m.cells = s.cells.filter(c => c.tech === '4G' && m.areas.includes(c.xaId)).map(c => c.id);
    const res = {};
    m.cells.forEach((cid, i) => { res[cid] = i % 17 === 0 ? 'fail' : 'ok'; });
    m.results = res;
    m.rounds = [{ no: 1, type: 'initial', serial: m.serial || '0x4000', cells: m.cells, res, at: m.sentAt, doneAt: m.sentAt + 1800, by: m.approvedBy || 'U3', note: '' }];
    m.versions = [{ at: m.sentAt, body: m.body }];
    m.pendingAction = {
      type: 'update',
      body: m.body + ' Cập nhật: di dời hoàn thành trước 17h00 hôm nay.',
      reason: 'Cập nhật mốc giờ hoàn thành sơ tán theo công điện mới',
      by: 'U1',
      at: tNow - 300000
    };
    m.history.push({ at: m.pendingAction.at, by: 'U1', act: 'Gửi duyệt yêu cầu cập nhật', note: m.pendingAction.reason });
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + updId);
  await full('chi-tiet-cap-nhat-cho-duyet', 'Đang phát có yêu cầu cập nhật nội dung chờ duyệt (Khung yêu cầu cập nhật + Khung Lịch sử phiên bản nội dung)', G2, { alsoRoot: '37-dang-phat-co-yeu-cau-cap-nhat-cho-duyet-nguoi-phe-duyet.svg', png: '/tmp/verify_4210_pending_upd.png' });

  // 8b. Bảng Lịch sử phiên bản nội dung đủ 10 cột (4 phiên bản, đủ trạng thái Đã duyệt, Bị từ chối, Chờ duyệt)
  const verId = await boot('U3', () => {
    const s = JSON.parse(localStorage.getItem('cbc_demo_data_v1'));
    const m = s.messages.find(x => x.status === 'expired'), t = Date.now(), M = 60e3, v = m.vers[0];
    m.status = 'broadcasting'; m.startAt = t - 180 * M; m.endAt = t + 165 * M; m.endedAt = null;
    Object.assign(v, { no: 1, st: 'approved', at: t - 240 * M, subAt: t - 230 * M, appBy: 'U3', appAt: t - 180 * M, reason: '' });
    const add = (no, st, txt, at, subAt, appAt, reason) => m.vers.push({ no, header: v.header, body: v.body + ' ' + txt, st, by: null, upBy: 'U1', at: t - at * M, subAt: t - subAt * M, appBy: appAt ? 'U3' : null, appAt: appAt ? t - appAt * M : null, reason: reason || '' });
    add(2, 'rejected', 'Di dời xong trước 17h00.', 150, 145, 130, 'Sai mốc giờ di dời, công điện ghi 16h00.');
    add(3, 'approved', 'Di dời xong trước 16h00.', 120, 118, 100);
    add(4, 'pending', 'Đã di dời xong, người dân không quay lại khu vực ven biển.', 20, 15, null);
    localStorage.setItem('cbc_demo_data_v1', JSON.stringify(s));
    return m.id;
  });
  await goHash('#/messages/' + verId);
  await wide('lich-su-phien-ban-du-cot', 'Khung Lịch sử phiên bản nội dung – hiện đủ 10 cột (kéo hết thanh cuộn ngang)', G2, 'Lịch sử phiên bản nội dung');

  // 9. Bấm Gửi duyệt trên màn Chi tiết khi thiếu thông tin -> ở lại màn Chi tiết báo Alert lỗi
  await boot('U1');
  await goHash('#/messages/new');
  await p.fill('[data-f=campaign]', 'Bản tin nháp thiếu vùng phát');
  await p.click('#tplBtn'); await p.waitForTimeout(120);
  await p.click('[data-act=cbxPick][data-id="TMP-02"]'); await p.waitForTimeout(150);
  const vi = await p.$$('#secContent [data-var]');
  for (const v of vi) await v.fill('x');
  await p.click('[data-act=saveDraft]'); await p.waitForTimeout(300);
  await p.evaluate(() => { const t = document.getElementById('toasts'); if (t) t.innerHTML = ''; });
  await p.click('[data-act=submitExisting]'); await p.waitForTimeout(300);
  await full('gui-duyet-loi-man-chi-tiet', 'Bấm Gửi duyệt trên màn Chi tiết khi thiếu thông tin bắt buộc: ở lại màn Chi tiết, hiện Alert lỗi', G2);

  await b.close();
  if (errs.length) { console.error('PAGE ERRORS:', errs); process.exit(1); }

  const groups = [...new Set(list.map(x => x.group))];
  const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>SVG – Chi tiết bản tin (SRS 4.2.10)</title><link rel="stylesheet" href="../../../fonts/public-sans.css">
<style>body{font-family:'Public Sans',system-ui,sans-serif;margin:24px;color:#1b1f24}h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin-top:28px}.top-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}.c{border:1px solid #d5d9df;border-radius:3px;padding:12px;background:#fff;display:flex;flex-direction:column;gap:8px}.c img{width:100%;border:1px solid #e8eaee}.c p{margin:0;font-size:14px;flex:1}.c .acts{display:flex;gap:8px;align-items:center}.dl{display:inline-block;background:#4767a4;color:#fff;padding:6px 12px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}.dl.sec{background:#fff;color:#333;border:1px solid #d5d9df}.dl.sec:hover{background:#f5f6f8}a{color:#4767a4}</style>
<h1>Chi tiết bản tin – màn hình và biến thể (SRS 4.2.10)</h1>
<div class="top-bar"><a href="../index.html">← Mục lục SVG</a><a class="dl" href="svg-chi-tiet-ban-tin.zip" download>⬇ Tải tất cả (.zip)</a></div>
${groups.map(g => `<h2>${g}</h2><div class="g">${list.filter(x => x.group === g).map(x => `<div class="c"><a href="${x.file}.svg" target="_blank"><img src="${x.file}.svg" loading="lazy"></a><p><b>${x.file}</b> – ${x.title}</p><div class="acts"><a class="dl" href="${x.file}.svg" download>⬇ Tải xuống (.svg)</a><a class="dl sec" href="${x.file}.svg" target="_blank">Xem ảnh</a></div></div>`).join('')}</div>`).join('')}</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('Exported', list.length, 'SVGs cleanly with 0 page errors.');
})();
