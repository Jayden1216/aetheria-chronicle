// Deterministic walkthrough that records computed styles + screenshots per state.
// usage: node snap.js <outDir> [port]
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const out = process.argv[2]; const port = process.argv[3] || 8765;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/cloudfront\.net|supabase\.co|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const BASE = process.env.BASE || '/';
  if (BASE !== '/') await ctx.route(`http://localhost:${port}${BASE}**`, r => r.continue({ url: `http://localhost:${port}/` + r.request().url().slice(`http://localhost:${port}${BASE}`.length) }));
  const seen = {}; ctx.on('response', r => { const u = r.url(); if (/frame_|\/fonts\/|\/css\/|intro\.webp|logo\.webp/.test(u)) seen[u.replace(/^.*localhost:\d+/, '')] = r.status(); });
  const outside = new Set(); ctx.on('request', r => { const u = r.url(); if (BASE !== '/' && u.startsWith(`http://localhost:${port}/`) && !u.startsWith(`http://localhost:${port}${BASE}`)) outside.add(u); });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  ctx.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errs.push(r.status() + ' ' + r.url()); });
  await p.addInitScript((SFXON) => {
    let s = 12345; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const t0 = 1764000000000; let k = 0; Date.now = () => t0 + (k++);
    try { localStorage.clear(); localStorage.setItem('aeth_coach', '{"v":1}'); localStorage.setItem('aeth_fb', '{"v":1}'); localStorage.setItem('aeth_opt', JSON.stringify({ bgm: 0, sfx: SFXON, vib: SFXON, track: 0 })); } catch (e) { }
    window.__tones = 0; const _AC = window.AudioContext; window.AudioContext = function () { const c = new _AC(); const o = c.createOscillator.bind(c); c.createOscillator = () => { window.__tones++; return o(); }; return c; };
    addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.id = '__nofx'; st.textContent = '*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;caret-color:transparent!important}'; document.head.appendChild(st); });
  }, process.env.SFX ? 1 : 0);
  await p.goto(`http://localhost:${port}${BASE}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  let n = 0;
  const SKIP = /^(animation|transition)/;
  async function snap(tag) {
    n++;
    const name = String(n).padStart(2, '0') + '_' + tag;
    const data = await p.evaluate((skip) => {
      const re = new RegExp(skip); const res = [];
      const path = el => { const a = []; while (el && el.nodeType === 1) { let i = 0, s = el; while ((s = s.previousElementSibling)) i++; a.unshift(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ':' + i); el = el.parentElement; } return a.join('>'); };
      for (const el of document.querySelectorAll('body *')) {
        if (el.id === '__nofx') continue;
        const cs = getComputedStyle(el); const o = {};
        for (let i = 0; i < cs.length; i++) { const k = cs[i]; if (!re.test(k)) o[k] = cs.getPropertyValue(k); }
        for (const pe of ['::before', '::after']) { const c2 = getComputedStyle(el, pe); if (c2.content && c2.content !== 'none') { for (let i = 0; i < c2.length; i++) { const k = c2[i]; if (!re.test(k)) o[pe + k] = c2.getPropertyValue(k); } } }
        res.push([path(el) + ' .' + [...el.classList].join('.'), o]);
      }
      return res;
    }, SKIP.source);
    fs.writeFileSync(`${out}/${name}.json`, JSON.stringify(data));
    const dom = await p.evaluate(() => { const d = document.documentElement.cloneNode(true); d.querySelectorAll('script,#__nofx').forEach(e => e.remove()); return { html: d.outerHTML, cls: document.documentElement.className, st: document.documentElement.getAttribute('style') || '' }; });
    fs.writeFileSync(`${out}/${name}.dom.json`, JSON.stringify(dom));
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  const key = async (k, times = 1, wait = 450) => { for (let i = 0; i < times; i++) { await p.keyboard.press(k); await p.waitForTimeout(wait); } };
  await snap('intro');
  await p.tap('#scrIntro'); await p.waitForTimeout(1200);
  await snap('adv_start');
  // generic driver: one sensible click per step inside a screen
  const step = (scr) => p.evaluate((scr) => {
    const $ = id => document.getElementById(id);
    const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('.hide') && !e.disabled; };
    const fire = e => { e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); e.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); e.click(); return (e.id || e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 16); };
    const S = $(scr);
    if (scr === 'scrAdv') {
      if (vis($('dlg'))) return fire($('dlg'));
      if (vis($('bigDie'))) { window.CARTS.adv.a(); return 'die'; }
      if (vis($('gauge'))) return fire($('gauge'));
      const cut = $('vCut'); if (vis(cut) && cut.classList.contains('on')) { window.CARTS.adv.a(); return 'cut'; }
      const node = [...S.querySelectorAll('.node.can')].find(vis); if (node) return fire(node);
      const cards = [...S.querySelectorAll('#hand .card')].filter(vis).filter(c => !c.classList.contains('off') && !c.classList.contains('dis'));
      const foe = [...S.querySelectorAll('#foes .foe')].find(f => vis(f) && !f.classList.contains('dead'));
      if (document.querySelector('#hand .card.tgt, #hand .card.sel') && foe) return fire(foe);
      if (cards.length && window.__k++ % 3 !== 2) { return fire(cards[0]); }
      if (vis($('endT'))) return fire($('endT'));
    }
    const bad = /월드|◀|나가|홈|그만|포기|초기화|리셋|삭제/;
    const btn = [...S.querySelectorAll('button, .btn, [onclick]')].filter(vis).find(b => !bad.test(b.textContent || ''));
    if (btn) return fire(btn);
    window.CARTS[window.CART] && window.CARTS[window.CART].a(); return 'A';
  }, scr);
  await p.evaluate(() => window.__k = 0);
  for (let i = 0; i < 70; i++) { const r = await step('scrAdv'); await p.waitForTimeout(r === 'die' ? 1600 : 700); if (i % 5 === 4) await snap('adv_' + i); }
  await p.evaluate(() => window.tryLeave && window.tryLeave()); await p.waitForTimeout(900);
  await p.evaluate(() => window.tryLeave && window.tryLeave()); await p.waitForTimeout(900);
  await snap('menu');
  await p.evaluate(() => { document.getElementById('wmSet').click(); }); await p.waitForTimeout(400); await snap('menu_settings');
  await p.evaluate(() => { document.getElementById('optClose').click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => window.openFeedback && window.openFeedback()); await p.waitForTimeout(400); await snap('menu_feedback');
  await p.evaluate(() => { document.getElementById('fbClose').click(); window.menuCoach && window.menuCoach(true); }); await p.waitForTimeout(400); await snap('menu_coach');
  await p.evaluate(() => document.getElementById('cSkip').click()); await p.waitForTimeout(300);
  for (const i of [1, 2, 4]) {
    await p.evaluate(i => { const b = document.querySelector('#wmap .pin[data-i="' + i + '"]'); b && b.click(); }, i); await p.waitForTimeout(1200);
    await snap('cart' + i + '_enter');
    const scr = await p.evaluate(() => document.querySelector('.screen.on').id);
    for (let j = 0; j < 18; j++) { await step(scr); await p.waitForTimeout(700); if (j % 4 === 3) await snap('cart' + i + '_' + j); }
    await p.evaluate(() => window.tryLeave && window.tryLeave()); await p.waitForTimeout(800);
    await p.evaluate(() => window.tryLeave && window.tryLeave()); await p.waitForTimeout(800);
  }
  await snap('end_menu');
  fs.writeFileSync(`${out}/errors.txt`, errs.join('\n'));
  console.log(JSON.stringify(seen, null, 1));
  console.log('requests outside BASE:', outside.size ? [...outside].join(' | ') : 'none');
  console.log('oscillators created:', await p.evaluate(() => window.__tones));
  console.log('snaps', n, 'errors', errs.length ? '\n' + errs.join('\n') : 'none');
  await b.close();
})();
