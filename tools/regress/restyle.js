// Re-render saved DOM snapshots under two stylesheets and diff computed styles (timing-free).
// usage: node restyle.js <domDir> <styleA.html> <styleB.html> [basePath]
// basePath lets us emulate GitHub Pages subpath, e.g. /aetheria-chronicle/
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [dir, sa, sb, basePath = '/'] = process.argv.slice(2);
  const styleA = fs.readFileSync(sa, 'utf8'), styleB = fs.readFileSync(sb, 'utf8');
  const b = await chromium.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const bad = [];
  ctx.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) bad.push(r.status() + ' ' + r.url()); });
  ctx.on('requestfailed', r => { if (!/fonts\.g/.test(r.url())) bad.push('fail ' + r.url()); });
  const origin = 'http://localhost:8765';
  // emulate subpath: /aetheria-chronicle/x -> served from /x
  if (basePath !== '/') await ctx.route(origin + basePath + '**', r => r.continue({ url: origin + '/' + r.request().url().slice((origin + basePath).length) }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|cloudfront|supabase/, r => r.abort());
  const p = await ctx.newPage();
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.dom.json')).sort();
  let total = 0; const byProp = {};
  async function render(dom, style) {
    await p.goto(origin + basePath + '__blank__.html').catch(() => {});
    let html = dom.html.replace(/<link rel="stylesheet" href="css\/[a-z]+\.css(?:\?v=[0-9a-f]+)?">/g, '').replace(/<style>[\s\S]*?<\/style>/, '');
    html = html.replace('</head>', () => style + '<style id="__nofx">*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}</style></head>');
    await p.setContent('<!DOCTYPE html>' + html, { waitUntil: 'load' });
    await p.waitForFunction(() => [...document.querySelectorAll('link[rel=stylesheet][href^="css/"]')].every(l => l.sheet && l.sheet.cssRules.length), null, { timeout: 10000 }).catch(e => console.log('sheet wait timeout'));
    await p.evaluate(() => document.fonts.ready);
    return p.evaluate(() => {
      const res = {};
      const path = el => { const a = []; while (el && el.nodeType === 1) { let i = 0, s = el; while ((s = s.previousElementSibling)) i++; a.unshift(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ':' + i); el = el.parentElement; } return a.join('>'); };
      for (const el of document.querySelectorAll('body *')) {
        const o = {}; const cs = getComputedStyle(el);
        for (let i = 0; i < cs.length; i++) o[cs[i]] = cs.getPropertyValue(cs[i]);
        for (const pe of ['::before', '::after']) { const c2 = getComputedStyle(el, pe); if (c2.content && c2.content !== 'none') for (let i = 0; i < c2.length; i++) o[pe + c2[i]] = c2.getPropertyValue(c2[i]); }
        res[path(el)] = o;
      }
      return res;
    });
  }
  for (const f of files) {
    const dom = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'));
    const A = await render(dom, styleA), B = await render(dom, styleB);
    let n = 0;
    for (const k in A) { const va = A[k], vb = B[k] || {}; for (const q in va) if (va[q] !== vb[q]) {
      // custom-property raw text differs only by ../ prefix: compare later via resolved images
      if (q.startsWith('--') && va[q].replace(/url\(assets\//g, 'url(../assets/') === vb[q]) continue;
      n++; byProp[q] = (byProp[q] || 0) + 1; if (n <= 6) console.log('  ', f, k.slice(-70), q, String(va[q]).slice(0, 70), '->', String(vb[q]).slice(0, 70)); } }
    if (n) console.log(f, n); total += n;
  }
  console.log('TOTAL', total, JSON.stringify(byProp).slice(0, 400));
  console.log('bad requests', bad.length ? '\n' + [...new Set(bad)].join('\n') : 'none');
  await b.close();
})();
