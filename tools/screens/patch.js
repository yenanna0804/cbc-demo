const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:8765/index.html';
const SKIP = new Set(['closeModal','smsClose','toggleNav','logout','resetDemo','switchUser','toggleMenu']);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('dialog', d => d.dismiss());
  await p.goto(BASE); await p.waitForTimeout(500);
  await p.evaluate(() => {
    const U3 = S.users.find(u => u.id === 'U3'); const b = S.messages.find(m => m.status === 'pending');
    const mk = (camp, by) => { const m = newMsg({campaign: camp, docNo: '90/UBND-PCTT', mode: b.mode, templateId: b.templateId, vars: b.vars, areas: b.areas, priority: 4370, repetition: 15, duration: 240}, by);
      m.submittedAt = now(); m.history.push({at: now(), by, act: 'Gửi duyệt'}); S.messages.push(m); return m; };
    window.__m = {};
    for (const [k, c] of [['live', 'Lũ quét – Quảng Nam'], ['upd', 'Sạt lở đất – Nam Trà My'], ['stp', 'Mưa lớn – Tây Giang'], ['stopped', 'Triều cường – Hội An']]) { const m = mk(c, 'U1'); m.status = 'pending'; broadcast(m, U3); __m[k] = m; }
    const sc = mk('Diễn tập sơ tán – Hòa Vang', 'U1'); sc.schedAt = now() + 3 * 3600e3; sc.status = 'scheduled'; sc.approvedBy = 'U3'; sc.approverUnit = U3.unit; sc.approvedAt = now();
    const rj = mk('Cảnh báo lốc – Đại Lộc', 'U1'); rj.status = 'rejected'; rj.rejectReason = 'Thiếu số văn bản yêu cầu'; rj.rejectedBy = 'U3'; rj.rejectedAt = now();
    const cc = mk('Cảnh báo nắng nóng – Điện Bàn', 'U1'); cc.status = 'cancelled';
    save();
  });
  await p.waitForTimeout(6000);
  await p.evaluate(() => {
    const m = __m.live; const c = m.cells[0]; m.results[c] = 'fail'; const r = m.rounds[m.rounds.length - 1]; if (r) r.res[c] = 'fail';
    __m.upd.pendingAction = {type: 'update', body: __m.upd.body + ' Đã cập nhật giờ sơ tán.', reason: 'Đính chính giờ sơ tán', by: 'U1', at: now()};
    __m.stp.pendingAction = {type: 'stop', reason: 'Hết nguy cơ', by: 'U1', at: now()};
    applyStop(__m.stopped, {type: 'stop', reason: 'Hết nguy cơ', by: 'U1', at: now()}, S.users.find(u => u.id === 'U3'));
    save();
  });
  await p.waitForTimeout(3000);
  const baseLS = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
  const S0 = await p.evaluate(() => JSON.parse(localStorage.getItem('cbc_demo_data_v1')));
  const users = { SO: 'U1', PD: 'U3', QT: 'U5' };
  let n = 0;
  async function load(uid, hash) {
    await p.evaluate(([ls, uid]) => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(ls))) localStorage.setItem(k, v);
      if (uid) localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid, at: Date.now() })); else localStorage.removeItem('cbc_demo_session_v1'); }, [baseLS, uid]);
    await p.goto(BASE + '?r=' + (n++) + hash); await p.waitForTimeout(350);
  }
  async function snap(kind) {
    return p.evaluate((kind) => {
      const orig = document.body, clone = orig.cloneNode(true);
      const o = orig.querySelectorAll('input,textarea,select'), c = clone.querySelectorAll('input,textarea,select');
      o.forEach((el, i) => { const k = c[i]; if (!k) return;
        if (el.tagName === 'TEXTAREA') k.textContent = el.value;
        else if (el.tagName === 'SELECT') [...k.options].forEach((op, j) => j === el.selectedIndex ? op.setAttribute('selected', '') : op.removeAttribute('selected'));
        else if (el.type === 'checkbox' || el.type === 'radio') el.checked ? k.setAttribute('checked', '') : k.removeAttribute('checked');
        else k.setAttribute('value', el.value); });
      clone.querySelectorAll('script').forEach(e => e.remove());
      const t = clone.querySelector('#toasts'); if (t) t.innerHTML = '';
      const md = document.querySelector('.modal');
      let h = kind === 'modal' ? Math.max(900, md ? md.getBoundingClientRect().height + 60 : 900) : Math.max(900, document.documentElement.scrollHeight);
      const mt = md ? md.querySelector('.hd h2')?.textContent.trim() : '';
      const h1 = document.querySelector('.ph h1, .content h1, h1')?.textContent.trim() || '';
      return { html: clone.innerHTML, cls: orig.className, h: Math.ceil(h), mt, h1, len: (document.querySelector('.main')||document.body).innerHTML.length };
    }, kind);
  }
  const msgById = id => S0.messages.find(m => m.id === id);
  const out = {};
  const pickTpl = async () => { await p.click('#tplBtn'); await p.waitForTimeout(150); await p.click('[data-act=cbxPick][data-id="TMP-02"]'); await p.waitForTimeout(250); };
  // 17: chọn mẫu, mở dropdown Mẫu tin
  await load('U1', '#/messages/new'); await pickTpl(); await p.click('#tplBtn'); await p.waitForTimeout(250); await p.evaluate(() => { const x = document.querySelector('#tplPan'); x.style.position = 'static'; x.style.marginTop = '4px'; x.querySelector('.cbx-list').style.maxHeight = 'none'; x.querySelector('.cbx-list').innerHTML = x.querySelector('.cbx-list').innerHTML.split('<div class="cbx-grp"').slice(0,3).join('<div class="cbx-grp"'); });
  out[17] = { kind: 'page', ...(await snap('page')) };
  // 18: soạn tự do
  await load('U1', '#/messages/new'); await p.evaluate(() => document.querySelector('input[name=mode][value=free]').click()); await p.waitForTimeout(400);
  out[18] = { kind: 'state', ...(await snap('page')) };
  // 19: chọn cả tỉnh + 1 xã tỉnh khác, mở dropdown cây
  await load('U1', '#/messages/new'); await pickTpl(); await p.click('#vpBtn'); await p.waitForTimeout(150);
  await p.locator('[data-vprov]').nth(0).check(); await p.waitForTimeout(150);
  const hx = await p.evaluate(() => { const pv = S.provinces[1].id; return S.xas.find(x => x.provinceId === pv).id; });
  await p.check(`[data-xa="${hx}"]`); await p.waitForTimeout(300); await p.evaluate(() => { const x = document.querySelector('#vpPan'); x.style.position = 'static'; x.style.marginTop = '4px'; const l = x.querySelector('.cbx-list'); l.style.maxHeight = 'none'; l.querySelectorAll('input[data-ind]').forEach(c => { const sp = document.createElement('span'); sp.textContent = '–'; sp.setAttribute('style', 'display:inline-flex;width:18px;height:18px;background:#4767a4;border-radius:3px;color:#fff;align-items:center;justify-content:center;font-weight:700;font-size:14px;line-height:1;flex:none'); c.replaceWith(sp); }); const ps = [...l.querySelectorAll('.vp-prov')]; if (ps[2]) { let n = ps[2]; while (n) { const nx = n.nextElementSibling; n.remove(); n = nx; } } });
  out[19] = { kind: 'state', ...(await snap('page')) };
  // 20: lỗi khi gửi duyệt
  await load('U1', '#/messages/new'); await pickTpl();
  await p.evaluate(() => { const b = [...document.querySelectorAll('.main button')].find(x => x.textContent.trim() === 'Gửi duyệt'); b.click(); }); await p.waitForTimeout(400);
  out[20] = { kind: 'state', ...(await snap('page')) };
  // 21: sửa bản tin bị từ chối
  const rj = S0.messages.find(m => m.status === 'rejected');
  await load('U1', '#/messages/' + rj.id + '/edit'); await p.waitForTimeout(200);
  out[21] = { kind: 'page', ...(await snap('page')) };
  // 59: tham số hệ thống (có Giới hạn IP đăng nhập, Dải IP được phép đăng nhập)
  await load('U5', '#/settings'); await p.waitForTimeout(200); await p.check('input[name=ipLimit][value="1"]'); await p.fill('textarea[name=ipRange]', '10.10.0.0/16\n192.168.1.10'); await p.mouse.click(1300, 80);
  out[59] = { kind: 'page', ...(await snap('page')) };
  fs.writeFileSync('patch-frames.json', JSON.stringify(out)); console.log(Object.keys(out), rj.id);
  await b.close();
})();
