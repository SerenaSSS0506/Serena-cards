const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../site');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let scripts = 0;
for (const m of html.matchAll(/<script\b([^>]*)>([^]*?)<\/script>/g)) {
  const src = m[1].match(/\bsrc="([^"]+)"/);
  if (src) { new vm.Script(fs.readFileSync(path.join(root, src[1]), 'utf8'), {filename:src[1]}); }
  else if (!/type="application\//.test(m[1])) new vm.Script(m[2]);
  scripts++;
}
new vm.Script(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'));
assert(!/id="(?:applock-en|applock-qa-en|splash-cardlock)"/.test(html));
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const precache = JSON.parse(sw.match(/const PRECACHE = (\[[^\n]+\]);/)[1]);
for (const f of precache) assert(fs.existsSync(path.join(root, f === './' ? 'index.html' : f)), f);
const context = {window:{}, console};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'js/default-cards-data.js'), 'utf8'), context);
const count = Object.values(context.window.DEFAULT_CARD_DATA).reduce((total, groups) => total + groups.reduce((n, g) => n + g[1].length, 0), 0);
assert(count > 1000);
for (const f of ['default-cards-data.js','dict-ext-data.js','mood-followup-data.js','ta-mood-data.js','fav-reason-data.js']) {
  const crypto = require('node:crypto');
  const hash = b => crypto.createHash('sha256').update(b).digest('hex');
  const expected = JSON.parse(fs.readFileSync(path.join(__dirname, 'card-data-hashes.json'), 'utf8'));
  assert.equal(hash(fs.readFileSync(path.join(root,'js',f))), expected[f], f + ' 内容应完整保留');
}
console.log(JSON.stringify({scripts, precache:precache.length, builtInCards:count, dataFilesUnchanged:true}, null, 2));
