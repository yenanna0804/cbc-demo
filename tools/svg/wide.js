// Khối có bảng rộng hơn màn hình: xuất riêng khối đó, kéo rộng để thấy đủ cột (anna 29/12). pick: chữ có trong khối.
module.exports = async (p, conv, pick) => {
  await p.evaluate((pick) => {
    const el = [...document.querySelectorAll('.card')].find(c => c.innerText.includes(pick)), c = el.cloneNode(true);
    document.body.innerHTML = ''; document.body.style.minWidth = document.documentElement.style.minWidth = '0';
    const w = document.createElement('div'); w.id = 'khoi'; w.setAttribute('style', 'display:inline-block;padding:16px;background:#f5f6f8'); c.classList.remove('mb'); w.appendChild(c); document.body.appendChild(w);
  }, pick);
  await p.setViewportSize({ width: 1900, height: 200 }); await p.addScriptTag({ content: conv }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const cut = await p.evaluate(() => [...document.querySelectorAll('#khoi *')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'auto').length);
  if (cut) throw new Error('Bảng vẫn bị cắt cột: ' + pick);
  const svg = await p.evaluate(() => { const r = document.getElementById('khoi').getBoundingClientRect(), W = Math.ceil(r.right), H = Math.ceil(r.bottom);
    return dom2svg().replace(/<svg([^>]*?)width="[^"]*"([^>]*?)height="[^"]*"/, `<svg$1width="${W}"$2height="${H}"`).replace(/viewBox="[^"]*"/, `viewBox="0 0 ${W} ${H}"`); });
  await p.setViewportSize({ width: 1440, height: 900 });
  return svg;
};
