// node extra2.js -> thêm khung lỗi đăng nhập / lỗi OTP vào frames.json (in ra chỉ số để đưa vào meta.json)
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = 'http://localhost:8765/index.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('dialog', d => d.dismiss());
  let n = 0;
  const fresh = async (hash = '#/') => { await p.goto(BASE); await p.evaluate(() => localStorage.clear()); await p.goto(BASE + '?x=' + (n++) + hash); await p.waitForTimeout(400); };
  const snap = () => p.evaluate(() => {
    const orig = document.body, clone = orig.cloneNode(true);
    const o = orig.querySelectorAll('input,textarea,select'), c = clone.querySelectorAll('input,textarea,select');
    o.forEach((el, i) => { const k = c[i]; if (!k) return; if (el.tagName === 'TEXTAREA') k.textContent = el.value; else if (el.type !== 'checkbox' && el.type !== 'radio' && el.tagName !== 'SELECT') k.setAttribute('value', el.value); });
    clone.querySelectorAll('script').forEach(e => e.remove()); const t = clone.querySelector('#toasts'); if (t) t.innerHTML = '';
    const md = document.querySelector('.modal');
    const h = md ? Math.max(900, md.getBoundingClientRect().height + 60) : Math.max(900, document.documentElement.scrollHeight);
    return { html: clone.innerHTML, cls: orig.className, h: Math.ceil(h), mt: md ? md.querySelector('.hd h2')?.textContent.trim() : '', h1: '', len: 0 };
  });
  const login = async (u, pw) => { await p.fill('[data-form=login] [name=username]', u); await p.fill('[data-form=login] [name=password]', pw); await p.click('[data-form=login] button.pri'); await p.waitForTimeout(400); };
  const setUser = async (fn) => { await p.evaluate(fn); await p.waitForTimeout(100); };
  const out = [];
  const add = async (route, act) => { out.push({ role: '-', route, kind: 'state', act, ...(await snap()) }); console.log(route, act); };
  // Màn hình 1
  await fresh(); await login('soanthao1', 'SaiMatKhau1'); await add('login-error', 'sai tên đăng nhập hoặc mật khẩu');
  await fresh(); await setUser(() => { const u = S.users.find(x => x.id === 'U1'); u.tmpLockUntil = now() + 15 * 60000; save(); }); await login('soanthao1', 'Demo@123'); await add('login-error', 'tạm khoá');
  await fresh(); await setUser(() => { const u = S.users.find(x => x.id === 'U1'); u.status = 'locked'; save(); }); await login('soanthao1', 'Demo@123'); await add('login-error', 'đã khoá');
  await fresh(); await setUser(() => { const u = S.users.find(x => x.id === 'U1'); u.role = ''; save(); }); await login('soanthao1', 'Demo@123'); await add('login-error', 'chưa phân quyền');
  await fresh(); await setUser(() => { otpSendLog['U1'] = Array(S.settings.otpSendMax).fill(now()); }); await login('soanthao1', 'Demo@123'); await add('login-error', 'gửi OTP quá số lần');
  // Màn hình 2
  const otp = async v => { await p.fill('[data-form=loginOtp] [name=otp]', v); await p.click('[data-form=loginOtp] button.pri'); await p.waitForTimeout(400); };
  await fresh(); await login('soanthao1', 'Demo@123'); await otp('000000'); await add('login-otp-error', 'OTP sai');
  await fresh(); await login('soanthao1', 'Demo@123'); await p.evaluate(() => { otpCtx.exp = 0; }); await otp('000000'); await add('login-otp-error', 'OTP hết hạn');
  await fresh(); await login('soanthao1', 'Demo@123'); for (let i = 0; i < 3; i++) await otp('000000'); await add('login-error', 'sai OTP quá số lần');
  const old = JSON.parse(fs.readFileSync('frames.json', 'utf8')); const start = old.length; old.push(...out);
  fs.writeFileSync('frames.json', JSON.stringify(old)); console.log('added', start, '..', old.length - 1); await b.close();
})();
