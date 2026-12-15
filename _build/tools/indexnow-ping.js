// Sends changed whewbiks.com pages to IndexNow (Bing, Yandex, Seznam, Naver, Yep share one endpoint).
// Run by .github/workflows/indexnow.yml after every GitHub Pages deploy. Can also be run by hand.
// Usage: node _build/tools/indexnow-ping.js --since <git sha> [--dry-run]   pages whose files changed since that commit
//        node _build/tools/indexnow-ping.js --all [--dry-run]               every page in sitemap.xml
// Only URLs listed in sitemap.xml are sent. If the key file itself changed (first run), every page is sent.
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const { KEY, ENDPOINT } = require('../indexnow.js');
const ROOT = path.join(__dirname, '..', '..');
const HOST = 'whewbiks.com', ORIGIN = 'https://' + HOST;

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const since = args.includes('--since') ? args[args.indexOf('--since') + 1] : null;
const all = args.includes('--all');
if (!all && !since) { console.error('usage: --all | --since <sha> [--dry-run]'); process.exit(2); }

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

// A changed file -> its page URL ("index.html" -> "/", "faq/index.html" -> "/faq/").
const fileToUrl = f => f === 'index.html' ? ORIGIN + '/' : /\/index\.html$/.test(f) ? ORIGIN + '/' + f.replace(/index\.html$/, '') : null;

function changedUrls() {
  const files = execFileSync('git', ['diff', '--name-only', since, 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  if (files.includes(KEY + '.txt')) { console.log('Key file is new or changed: sending every page.'); return listed; }
  const set = new Set(files.map(fileToUrl).filter(Boolean));
  return listed.filter(u => set.has(u));
}

async function keyIsLive() {
  // GitHub Pages can take a minute to serve a fresh deploy; IndexNow rejects pings whose key file isn't live.
  for (let i = 0; i < 10; i++) {
    try { const r = await fetch(`${ORIGIN}/${KEY}.txt`, { cache: 'no-store' }); if (r.ok && (await r.text()).trim() === KEY) return true; } catch (e) {}
    await new Promise(r => setTimeout(r, 30000));
  }
  return false;
}

(async () => {
  const urls = all ? listed : changedUrls();
  console.log(`${urls.length} page(s) to send${dry ? ' (dry run)' : ''}:\n  ` + urls.join('\n  '));
  if (!urls.length || dry) return;
  if (!(await keyIsLive())) { console.error(`Key file ${ORIGIN}/${KEY}.txt is not live; not pinging.`); process.exit(1); }
  for (let i = 0; i < urls.length; i += 10000) {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }) });
    console.log(`IndexNow answered ${res.status} ${res.statusText}`, (await res.text()).slice(0, 300));
    // 200 = sent, 202 = received (key check pending). 429 = slow down: not an error worth failing a deploy for.
    if (![200, 202, 429].includes(res.status)) process.exit(1);
  }
})();
