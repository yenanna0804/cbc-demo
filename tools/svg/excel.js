// Vẽ nội dung file .xlsx thật (đã tải từ demo) thành màn hình bảng tính, để xuất SVG (anna 29/12, SRS 4.3.3, 4.6.6).
const fs = require('fs'), path = require('path');
const LIB = path.join(__dirname, '../../lib/xlsx-js-style-1.2.0.min.js');
module.exports = async (p, file, name) => {
  await p.goto('about:blank');
  await p.addScriptTag({ content: fs.readFileSync(LIB, 'utf8') });
  await p.evaluate(({ b64, name }) => {
    const wb = XLSX.read(b64, { type: 'base64', cellStyles: true }), sn = wb.SheetNames[0], ws = wb.Sheets[sn], R = XLSX.utils.decode_range(ws['!ref']), all = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', blankrows: true });
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), n = R.e.c + 1, iStt = all.findIndex(r => r[0] === 'STT'), bang = iStt < 0; // bang: file chỉ có 1 bảng từ dòng 1, vẽ 10 dòng đầu
    const hd = bang ? 0 : iStt, rows = bang ? all.slice(0, 10) : all;
    let end = hd; while (rows[end + 1] && rows[end + 1][0] !== '') end++;
    const body = rows.map((r, i) => {
      const tb = i >= hd && i <= end, last = r.reduce((a, v, c) => v !== '' ? c : a, 0), cls = i === hd ? 'hd' : tb ? 'tb' : last === 0 && i < hd && r[0] !== '' ? 'sec' : i < hd ? 'inf' : '';
      const cells = tb ? r.map((v, c) => `<td${bang && c === 5 && i > hd ? ' style="color:#c00000"' : ''}>${esc(v)}</td>`).join('') : r[0] === '' ? '<td></td>'.repeat(n) : r.slice(0, last + 1).map((v, c) => `<td${c === last ? ` colspan="${n - c}"` : ''}>${esc(v)}</td>`).join('');
      return `<tr class="${cls}"><th>${i + 1}</th>${cells}</tr>`; }).join('');
    document.body.innerHTML = `<style>body{margin:0;background:#fff;font:13px/18px Arial,sans-serif;color:#000}.t{background:#1d6f42;color:#fff;font-size:14px;font-weight:700;padding:10px 14px}table{border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #e1e1e1;padding:2px 5px;text-align:left;vertical-align:top;font-weight:400}th{background:#f3f3f3;color:#555;text-align:center}.sec td{font-weight:700;font-size:17px;line-height:22px}.inf td:nth-child(2),.hd td{font-weight:700}.tb td,.hd td{border-color:#bfbfbf}.hd td{background:#e3e9f4}.tb td,.hd td,.inf td:nth-child(2){white-space:nowrap}${bang ? '' : '.tb td:nth-child(2),.hd td:nth-child(2){text-align:center}'}.s{background:#f3f3f3;border-top:1px solid #d0d0d0;padding:0 44px}.s span{display:inline-block;background:#fff;color:#1d6f42;font-weight:700;padding:7px 16px;border-bottom:3px solid #1d6f42}</style>
<div id="khoi" style="display:inline-block"><div class="t">${esc(name)}</div><table style="width:${44 + ws['!cols'].reduce((a, c) => a + Math.round(c.wch * 7 + 5), 0)}px"><colgroup><col style="width:44px">${ws['!cols'].map(c => `<col style="width:${Math.round(c.wch * 7 + 5)}px">`).join('')}</colgroup><tr><th></th>${[...Array(n).keys()].map(c => `<th>${XLSX.utils.encode_col(c)}</th>`).join('')}</tr>${body}</table><div class="s"><span>${esc(sn)}</span></div></div>`;
  }, { b64: fs.readFileSync(file).toString('base64'), name });
  const s = await p.evaluate(() => { const r = document.getElementById('khoi').getBoundingClientRect(); return { width: Math.ceil(r.width), height: Math.ceil(r.height) }; });
  await p.setViewportSize(s); await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'dom2svg.js'), 'utf8') });
  const svg = await p.evaluate(() => dom2svg());
  await p.setViewportSize({ width: 1440, height: 900 });
  return svg;
};
