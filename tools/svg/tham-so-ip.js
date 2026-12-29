// node tham-so-ip.js -> ../../screens/svg/tham-so-ip/*.svg + index.html (khối Giới hạn IP đăng nhập, màn Tham số hệ thống)
// Cần: python3 -m http.server 8765 tại gốc repo.
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })(); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8765/index.html', OUT = path.join(__dirname, '../../screens/svg/tham-so-ip');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 1300 } }); let n = 0; const list = [];
  const open = async () => { await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: 'U5', at: Date.now() })); });
    await p.goto(BASE + '?v=' + (n++) + '#/settings'); await p.waitForTimeout(450); };
  async function shot(file, title, sel = '#ipBox', prep = '') {
    await p.mouse.move(1430, 1290);
    await p.evaluate(([sel, prep]) => {
      const el = document.querySelector(sel).closest('.card'); if (prep) (new Function(prep))(); const w = el.getBoundingClientRect().width;
      const o = el.querySelectorAll('input,textarea,select'), c = el.cloneNode(true), k = c.querySelectorAll('input,textarea,select');
      o.forEach((x, i) => { const y = k[i]; if (x.tagName === 'TEXTAREA') y.textContent = x.value; else if (x.tagName === 'SELECT') [...y.options].forEach((op, j) => j === x.selectedIndex ? op.setAttribute('selected', '') : op.removeAttribute('selected')); else if (x.type === 'radio') x.checked ? y.setAttribute('checked', '') : y.removeAttribute('checked'); });
      const cls = document.body.className; document.body.innerHTML = ''; document.body.className = cls;
      const wr = document.createElement('div'); wr.setAttribute('style', `width:${Math.ceil(w)}px;padding:16px;background:#f5f6f8`); c.classList.remove('mb'); wr.appendChild(c); document.body.appendChild(wr);
      document.documentElement.style.minWidth = '0'; document.body.style.minWidth = '0';
    }, [sel, prep]);
    await p.setViewportSize({ width: 1240, height: 500 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.addScriptTag({ content: conv });
    const svg = await p.evaluate(() => { const r = document.body.firstElementChild.getBoundingClientRect(); window.scrollTo(0, 0);
      return dom2svg().replace(/<svg([^>]*?)width="[^"]*"([^>]*?)height="[^"]*"/, `<svg$1width="${Math.ceil(r.width)}"$2height="${Math.ceil(r.height)}"`).replace(/viewBox="[^"]*"/, `viewBox="0 0 ${Math.ceil(r.width)} ${Math.ceil(r.height)}"`); });
    fs.writeFileSync(path.join(OUT, file + '.svg'), svg); list.push({ file, title }); console.log(file);
    await p.setViewportSize({ width: 1440, height: 1300 });
  }
  async function full(file, title) {
    await p.mouse.move(1430, 1290); await p.evaluate(() => window.scrollTo(0, 0));
    await p.addScriptTag({ content: conv }); await p.evaluate(() => document.fonts.ready);
    fs.writeFileSync(path.join(OUT, file + '.svg'), await p.evaluate(() => dom2svg())); list.push({ file, title }); console.log(file); }
const OPEN = "const s=document.querySelector('select[name=priority]'); const d=document.createElement('div'); d.className='cbx-pan'; d.setAttribute('style','position:static;margin-top:4px'); d.innerHTML='<div class=\"cbx-list\" style=\"max-height:none\">'+[...s.options].map((o,i)=>'<div class=\"cbx-it'+(i===s.selectedIndex?' sel':'')+'\">'+o.text+'</div>').join('')+'</div>'; s.after(d); s.style.borderColor='#4767a4';";
  const yes = async () => { await p.check('input[name=ipLimit][value="1"]'); await p.waitForTimeout(150); };
  await open(); await full('4.7.1-tham-so-he-thong-khong-gioi-han-ip', 'Nguyên màn – Giới hạn IP đăng nhập = Không (mặc định)');
  await open(); await yes(); await p.evaluate(() => document.querySelector('textarea[name=ipRange]').setAttribute('style', 'border:2px solid #4767a4')); await full('4.7.1-tham-so-he-thong-gioi-han-ip-dang-nhap', 'Nguyên màn – đang chọn Có, con trỏ ở ô Dải IP');
  await open(); await yes(); await p.fill('textarea[name=ipRange]', '10.10.0.0/16\n192.168.1.10'); await full('4.7.1-tham-so-he-thong-gioi-han-ip-da-nhap', 'Nguyên màn – chọn Có, đã nhập Dải IP');
  await open(); await shot('4.7.1-gioi-han-ip-khong', 'Giới hạn IP đăng nhập = Không (mặc định): ẩn Dải IP');
  await open(); await yes(); await p.evaluate(() => document.querySelector('textarea[name=ipRange]').setAttribute('style', 'border:2px solid #4767a4')); await shot('4.7.1-gioi-han-ip-co-dang-nhap', 'Chọn Có: hiện Dải IP ngay dưới, con trỏ đang ở ô Dải IP');
  await open(); await yes(); await p.click('form[data-form=settings] .btn.pri'); await p.waitForTimeout(300); await shot('4.7.1-gioi-han-ip-loi-de-trong', 'Chọn Có, để trống Dải IP rồi bấm Lưu: báo lỗi');
  await open(); await yes(); await p.fill('textarea[name=ipRange]', '10.10.0.0/16\n192.168.1.10'); await p.waitForTimeout(100); await shot('4.7.1-gioi-han-ip-co-da-nhap', 'Chọn Có, đã nhập Dải IP');
  await open(); await yes(); await p.fill('textarea[name=ipRange]', '10.10.0.0/16\n192.168.1.300'); await p.click('form[data-form=settings] .btn.pri'); await p.waitForTimeout(300); await shot('4.7.1-gioi-han-ip-loi-sai-dinh-dang', 'Dải IP có dòng sai định dạng rồi bấm Lưu: báo lỗi theo dòng');
  await open(); await yes(); await p.fill('textarea[name=ipRange]', '192.168.1.10'); await p.click('form[data-form=settings] .btn.pri'); await p.waitForTimeout(300); await shot('4.7.1-gioi-han-ip-loi-thieu-ip-dang-dung', 'Dải IP không chứa IP đang dùng rồi bấm Lưu: báo lỗi');
  await open(); await shot('4.7.1-muc-uu-tien-mac-dinh-mo-danh-sach', 'Mức ưu tiên mặc định – dropdown mở (Mức ưu tiên CMAS đang dùng)', 'select[name=priority]', OPEN);
  await open(); await p.selectOption('select[name=priority]', '4372'); await shot('4.7.1-muc-uu-tien-mac-dinh-da-doi', 'Mức ưu tiên mặc định – đã chọn mức khác', 'select[name=priority]');
  await open(); await shot('4.7.1-otp-bat', 'Tham số OTP – mặc định (OTP khi đăng nhập = Bật, OTP khi phát = Bật)', 'input[name=loginOtp]');
  await open(); await p.check('input[name=loginOtp][value="0"]'); await p.check('input[name=otpBroadcast][value="0"]'); await shot('4.7.1-otp-tat', 'Tham số OTP – OTP khi đăng nhập = Tắt, OTP khi phát = Tắt', 'input[name=loginOtp]');
  await open(); await p.fill('input[name=otpTtl]', '30'); await p.click('form[data-form=settings] .btn.pri'); await p.waitForTimeout(300); await shot('4.7.1-otp-bao-loi', 'Tham số OTP – lỗi giá trị ngoài khoảng (Thời hạn OTP = 30)', 'input[name=loginOtp]');
  fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Biến thể – Tham số hệ thống</title><style>body{font-family:system-ui;margin:24px;max-width:1300px}figure{margin:0 0 28px}img{border:1px solid #ddd;max-width:100%}</style><style>.dl{display:inline-block;background:#4767a4;color:#fff;padding:8px 14px;border-radius:4px;text-decoration:none;font-weight:600;margin:0 6px}</style><h1>Cấu hình tham số hệ thống – màn và biến thể</h1><p><a class="dl" href="svg-tham-so-ip.zip" download>⬇ Tải tất cả (.zip)</a></p>${list.map(x => `<figure><figcaption><b>${x.file}</b> – ${x.title} <a class="dl" href="${x.file}.svg" download>⬇ Tải SVG</a></figcaption><img src="${x.file}.svg"></figure>`).join('')}`);
  require('child_process').execSync('zip -qj svg-tham-so-ip.zip *.svg', { cwd: OUT });
  console.log('ok', list.length); await b.close(); })();
