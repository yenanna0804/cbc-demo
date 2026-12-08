const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname,'../../index.html'), 'utf8');
const style = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const mapSel = x => x.replace(/:hover/g, '.st-hover').replace(/:focus-visible/g, '.st-focus').replace(/:focus-within/g, '.st-focus').replace(/:focus/g, '.st-focus').replace(/:active/g, '.st-active');
const style2 = style.replace(/([^{}]+)\{/g, (m, sel) => { const t = sel.trim(); if (t.startsWith('@') || !/:(hover|focus|active)/.test(t)) return m;
  const extra = t.split(',').filter(x => /:(hover|focus|active)/.test(x)).map(mapSel).join(','); return sel + ',' + extra + '{'; });
const fr = JSON.parse(fs.readFileSync('patch-frames.json','utf8'));
const dir = path.join(__dirname,'../../screens');
// update style in ALL per-page files? only patched ones
for (const [no, f] of Object.entries(fr)) {
  const file = fs.readdirSync(dir).find(x => x.startsWith(no + '-') && x.endsWith('.html'));
  let s = fs.readFileSync(path.join(dir, file), 'utf8');
  const i = s.indexOf('<style>') + 7, j = s.indexOf('\n.vp.sboard', i);
  s = s.slice(0, i) + style2 + s.slice(j);
  const k = s.indexOf('</head>') + 7;
  s = s.slice(0, k) + `<body class="${f.cls}" style="min-height:${f.h}px">${f.html}</body></html>`;
  fs.writeFileSync(path.join(dir, file), s); console.log('wrote', file, f.h);
}
// screens.html sections
const sp = path.join(__dirname,'../../screens.html'); let h = fs.readFileSync(sp,'utf8');
const si = h.indexOf('<style>') + 7, sj = h.indexOf('\n/* ---- trạng thái ép sẵn', si); h = h.slice(0, si) + style2 + h.slice(sj);
for (const [no, f] of Object.entries(fr)) {
  const a = h.indexOf(`<section class="fr" id="f${no}">`); const v = h.indexOf('<div class="vp ', a); const e = h.indexOf('</div></section>', v);
  const end = h.lastIndexOf('</div></section>', h.indexOf('</section>', v));
  h = h.slice(0, v) + `<div class="vp ${f.cls}" style="height:${f.h}px">${f.html.replace(/ name="/g, ' name="f' + no + '_')}` + h.slice(end);
}
fs.writeFileSync(sp, h); console.log('screens.html ok');
