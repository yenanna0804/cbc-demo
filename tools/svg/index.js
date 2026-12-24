// node index.js -> ../../screens/svg/index.html (mục lục SVG tổng hợp theo thứ tự SRS)
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '../../screens'), OUT = path.join(SRC, 'svg');
const items = fs.readdirSync(SRC).filter(f => /^\d\d-.*\.html$/.test(f)).sort().map(f => {
  const t = (fs.readFileSync(path.join(SRC, f), 'utf8').match(/<title>([^<]*)<\/title>/) || [, f])[1];
  const svg = f.replace('.html', '.svg'); const ok = fs.existsSync(path.join(OUT, svg));
  return { no: t.slice(0, 2), title: t.slice(3), svg, html: f, ok, kb: ok ? Math.round(fs.statSync(path.join(OUT, svg)).size / 1024) : 0 }; });
const done = items.filter(i => i.ok).length;
const galleries = [
  ['4.1.1 – 4.1.3', 'Module Truy cập: Đăng nhập & OTP, Đổi mật khẩu, Đăng xuất', 'truy-cap/index.html', 'truy-cap/svg-truy-cap.zip', '20 SVG'],
  ['4.2.1', 'Danh sách bản tin', 'danh-sach-ban-tin/index.html', 'danh-sach-ban-tin/svg-danh-sach-ban-tin.zip', '7 SVG'],
  ['4.2.2', 'Tạo bản tin (từng khung, dropdown, hẹn giờ, lỗi…)', 'bien-the/index.html', 'bien-the/svg-bien-the.zip', '35 SVG'],
  ['4.2.3 – 4.2.5', 'Lưu nháp, Sửa bản tin & Gửi duyệt', 'luu-nhap/index.html', 'luu-nhap/svg-luu-nhap.zip', '9 SVG'],
  ['4.2.6 – 4.2.9', 'Thu hồi / Huỷ / Duyệt & phát / Từ chối bản tin', 'thao-tac-ban-tin/index.html', 'thao-tac-ban-tin/svg-thao-tac-ban-tin.zip', '10 SVG'],
  ['4.2.10', 'Xem chi tiết bản tin', 'chi-tiet-ban-tin/index.html', 'chi-tiet-ban-tin/svg-chi-tiet-ban-tin.zip', '9 SVG'],
  ['4.2.11 – 4.2.15', 'Cập nhật / Dừng phát / Duyệt & thu hồi cập nhật / Phát lại', 'hau-phat/index.html', 'hau-phat/svg-hau-phat.zip', '12 SVG'],
  ['4.3.1 – 4.3.3', 'Module Theo dõi và báo cáo: Danh sách, Báo cáo chi tiết, Xuất báo cáo', 'bao-cao/index.html', 'bao-cao/svg-bao-cao.zip', '6 SVG'],
  ['4.4.1 – 4.5.3', 'Module Quản lý mẫu tin (4.4) & CMAS 6 cột, Tra cứu Cell (4.5.1–4.5.3)', 'danh-muc/index.html', 'danh-muc/svg-danh-muc.zip', '10 SVG'],
  ['4.5.4', 'Cấu hình tham số hệ thống (IP, Mức ưu tiên, OTP)', 'tham-so-ip/index.html', 'tham-so-ip/svg-tham-so-ip.zip', '14 SVG'],
  ['4.6.1 – 4.6.12', 'Module Quản trị người dùng: Tài khoản, Vai trò & 38 quyền, Nhật ký hệ thống', 'nguoi-dung/index.html', 'nguoi-dung/svg-nguoi-dung.zip', '15 SVG']
];
const gRows = galleries.map(g => `<tr><td><b>${g[0]}</b></td><td>${g[1]} <span class="n">(${g[4]})</span></td><td><a href="${g[2]}">Xem gallery</a></td><td><a class="dl sm" href="${g[3]}" download>⬇ Tải .zip</a></td></tr>`).join('');
const rows = items.map(i => `<tr class="${i.ok ? '' : 'no'}"><td>${i.no}</td><td>${i.title}</td><td>${i.ok ? `<a class="dl sm" href="${i.svg}" download>⬇ Tải SVG</a> <span class="n">(${i.kb} KB)</span>` : '<span class="n">Chưa tạo</span>'}</td><td><a href="../${i.html}">Xem trang</a></td></tr>`).join('');
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mục lục SVG – CMS Cell Broadcast</title><link rel="stylesheet" href="../../fonts/public-sans.css"><style>
body{font:16px/1.5 "Public Sans",Arial,sans-serif;color:#1b2330;background:#fff;margin:0;padding:24px 16px}main{max-width:1040px;margin:0 auto}h1{margin:0 0 10px}h2{margin:24px 0 8px}
table{border-collapse:collapse;width:100%;margin:10px 0 24px}td,th{border:1px solid #d5d9df;padding:7px 10px;text-align:left;font-size:15px;vertical-align:middle}th{background:#f5f6f8}a{color:#4767a4}
.n{color:#555}tr.no td{color:#767676}ol{padding-left:20px}
.top-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0 18px}
.dl{display:inline-block;background:#4767a4;color:#fff;padding:7px 14px;border-radius:2px;text-decoration:none;font-weight:600;font-size:14px}.dl:hover{background:#3a5791}
.dl.sm{padding:4px 10px;font-size:13px}</style></head><body><main>
<h1>Mục lục SVG – màn hình CMS Cell Broadcast</h1>
<div class="top-bar"><a class="dl" href="svg-tat-ca-man-hinh.zip" download>⬇ Tải toàn bộ màn hình &amp; biến thể theo thứ tự SRS (.zip)</a><span class="n">Đã tạo ${done}/${items.length} màn hình gốc + 11 bộ gallery phủ đủ 6 module / 42 chức năng (134 SVG).</span></div>
<h2>1. Các bộ biến thể theo thứ tự SRS (4.1 – 4.6)</h2>
<table><tr><th>Mục SRS</th><th>Nội dung</th><th>Xem</th><th>Tải xuống</th></tr>${gRows}</table>
<h2>2. Cách đưa vào Figma (không cần plugin)</h2>
<ol><li>Bấm <b>⬇ Tải SVG</b> ở màn hình cần dùng (hoặc tải file <b>.zip</b> và giải nén).</li><li>Kéo file .svg vào Figma (hoặc Ctrl/Cmd + Shift + K để nhập).</li><li>Figma tạo 1 khung gồm các khối, viền và <b>chữ sửa được</b>; lớp được đặt tên theo thành phần (vd. <code>div-card</code>, <code>button-btn-pri</code>).</li><li>Phông chữ Public Sans có sẵn trong Figma (Google Fonts), nếu báo thiếu phông thì chọn Public Sans.</li></ol>
<h2>3. Toàn bộ ${items.length} màn hình gốc (01 – 64)</h2>
<table><tr><th>STT</th><th>Màn hình</th><th>Tải SVG</th><th>Trang gốc</th></tr>${rows}</table>
</main></body></html>`);
console.log('index', done, '/', items.length);
