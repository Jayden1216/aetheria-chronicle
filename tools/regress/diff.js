// usage: node diff.js <dirA> <dirB> [noiseDirA noiseDirB]
const fs = require('fs');
const [A, B, NA, NB] = process.argv.slice(2);
const load = (d, f) => new Map(JSON.parse(fs.readFileSync(d + '/' + f)).map(([k, v]) => [k, v]));
function cmp(a, b, f, cb) {
  for (const [k, va] of a) { const vb = b.get(k); if (!vb) { cb(f + '|' + k + '|<missing>', '- only in A: ' + k); continue; }
    for (const p of new Set([...Object.keys(va), ...Object.keys(vb)])) if (va[p] !== vb[p] && !(p === 'transform' && k.includes('.pi.art'))) cb(f + '|' + k + '|' + p, `${k} | ${p}: ${String(va[p]).slice(0, 90)} -> ${String(vb[p]).slice(0, 90)}`); }
  for (const k of b.keys()) if (!a.has(k)) cb(f + '|' + k + '|<missing>', '+ only in B: ' + k);
}
const files = fs.readdirSync(A).filter(f => f.endsWith('.json') && !f.endsWith('.dom.json')).sort();
const noise = new Set();
if (NA) for (const f of files) cmp(load(NA, f), load(NB, f), f, id => noise.add(id));
let total = 0;
for (const f of files) {
  if (!fs.existsSync(B + '/' + f)) { console.log('MISSING in B', f); total++; continue; }
  const out = []; cmp(load(A, f), load(B, f), f, (id, msg) => { if (!noise.has(id)) out.push('  ' + msg); });
  if (out.length) { console.log(f, out.length); console.log(out.slice(0, 15).join('\n')); }
  total += out.length;
}
console.log('TOTAL diffs', total, '(noise ignored:', noise.size + ')');
