// node tham-so-ip.js -> ../../screens/svg/tham-so-ip/*.svg + index.html (khối Giới hạn IP đăng nhập, màn Tham số hệ thống)
// Cần: python3 -m http.server 8765 tại gốc repo.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8765/index.html', OUT = path.join(__dirname, '../../screens/svg/tham-so-ip');
const conv = fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1300 } }); let n = 0; const list = [];
  const open = async () => { await p.goto(BASE); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('cbc_demo_session_v1', JSON.stringify({ uid: 'U5', at: Date.now() })); });
    await p.goto(BASE + '?v=' + (n++) + '#/settings'); await p.waitForTimeout(450); };
  async function shot(file, title) {
    await p.mouse.move(1430, 1290);
    await p.evaluate(() => {
      const el = document.querySelector('#ipBox').closest('.card'); const w = el.getBoundingClientRect().width;
      const o = el.querySelectorAll('input,textarea'), c = el.cloneNode(true), k = c.querySelectorAll('input,textarea');
      o.forEach((x, i) => { const y = k[i]; if (x.tagName === 'TEXTAREA') y.textContent = x.value; else if (x.type === 'radio') x.checked ? y.setAttribute('checked', '') : y.removeAttribute('checked'); });
      const cls = document.body.className; document.body.innerHTML = ''; document.body.className = cls;
      const wr = document.createElement('div'); wr.setAttribute('style', `width:${Math.ceil(w)}px;padding:16px;background:#f5f6f8`); c.classList.remove('mb'); wr.appendChild(c); document.body.appendChild(wr);
      document.documentElement.style.minWidth = '0'; document.body.style.minWidth = '0';
    });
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
  const yes = async () => { await p.check('input[name=ipLimit][value="1"]'); await p.waitForTimeout(150); };
  await open(); await full('0-1-man-khong', 'Nguyên màn – Giới hạn IP đăng nhập = Không (mặc định)');
  await open(); await yes(); await p.evaluate(() => document.querySelector('textarea[name=ipRange]').setAttribute('style', 'border:2px solid #4767a4')); await full('0-2-man-co-dang-focus', 'Nguyên màn – đang chọn Có, con trỏ ở ô Dải IP');
  await open(); await yes(); await p.fill('textarea[name=ipRange]', '10.10.0.0/16\n192.168.1.10'); await full('0-3-man-co-da-nhap', 'Nguyên màn – chọn Có, đã nhập Dải IP');
  await open(); await shot('1-khong', 'Giới hạn IP đăng nhập = Không (mặc định): ẩn Dải IP');
  await open(); await yes(); await p.evaluate(() => document.querySelector('textarea[name=ipRange]').setAttribute('style', 'border:2px solid #4767a4')); await shot('2-co-dang-focus', 'Chọn Có: hiện Dải IP ngay dưới, con trỏ đang ở ô Dải IP');
  await open(); await yes(); await p.click('form[data-form=settings] .btn.pri'); await p.waitForTimeout(300); await shot('3-co-loi-de-trong', 'Chọn Có, để trống Dải IP rồi bấm Lưu: báo lỗi');
  await open(); await yes(); await p.fill('textarea[name=ipRange]', '10.10.0.0/16\n192.168.1.10'); await p.waitForTimeout(100); await shot('4-co-da-nhap', 'Chọn Có, đã nhập Dải IP');
  fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Biến thể – Giới hạn IP đăng nhập</title><style>body{font-family:system-ui;margin:24px;max-width:1300px}figure{margin:0 0 28px}img{border:1px solid #ddd;max-width:100%}</style><style>.dl{display:inline-block;background:#4767a4;color:#fff;padding:8px 14px;border-radius:4px;text-decoration:none;font-weight:600;margin:0 6px}</style><h1>Tham số hệ thống – khối Giới hạn IP đăng nhập</h1><p><a class="dl" href="svg-tham-so-ip.zip" download>⬇ Tải tất cả (.zip)</a></p>${list.map(x => `<figure><figcaption><b>${x.file}</b> – ${x.title} <a class="dl" href="${x.file}.svg" download>⬇ Tải SVG</a></figcaption><img src="${x.file}.svg"></figure>`).join('')}`);
  require('child_process').execSync('zip -qj svg-tham-so-ip.zip *.svg', { cwd: OUT });
  console.log('ok', list.length); await b.close(); })();
