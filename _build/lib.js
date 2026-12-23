// Shared helpers for building whewbiks.com (repo root = site root).
const fs = require('fs'), path = require('path');
const I18N = require('./i18n.js');
const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://whewbiks.com';
const SOLVE3 = '/#3x3', SOLVE2 = '/#2x2';
const today = () => new Date().toISOString().slice(0, 10);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const ORG = { '@type': 'Organization', '@id': ORIGIN + '/#org', name: 'Whewbiks', alternateName: ['Whew Cube', 'Phewbiks'], url: ORIGIN + '/', logo: ORIGIN + '/icon-512.png' };
const ALT = ['Whew Cube', 'WhewCube', 'Phewbiks', 'Reset My Cube', 'Cube Reset'];
const WEBSITE = { '@type': 'WebSite', '@id': ORIGIN + '/#website', name: 'Whewbiks', alternateName: ALT, url: ORIGIN + '/', publisher: { '@id': ORIGIN + '/#org' } };

// ---------- Answer-first blocks (for search engines and AI answer tools) ----------
// Every guide, solver page and blog post opens with its main question and a two-sentence direct answer
// (answerHtml, right under the H1), and the same pair leads the page's FAQPage structured data.
// sentences(): counts sentences in English and the site's other languages (. ! ? 。 ！ ？ ।).
const sentences = s => (strip(s).replace(/(\d)\.(\d)/g, '$1$2').replace(/\b(e\.g|i\.e|etc|vs|Mr|Mrs|Dr|St)\./gi, '$1').match(/[^.!?。！？।؟]+[.!?。！？।؟]+["”»)]*/g) || []).length;
// Throws unless a page has a question and a direct answer of exactly two sentences.
function checkAnswer(where, q, a) {
  if (!q || !a) throw new Error(`${where}: needs a main question (q) and a two-sentence answer (answer)`);
  if (!/[?？؟]\s*$/.test(strip(q))) throw new Error(`${where}: q must be a question ending in "?"`);
  const n = sentences(a);
  if (n !== 2) throw new Error(`${where}: answer must be exactly two sentences (found ${n}): ${strip(a)}`);
}
const answerHtml = (q, a, label = 'Quick answer') => `<div class="answer" id="quick-answer"><p class="answer-label">${esc(label)}</p><p class="answer-q">${q}</p><p class="answer-a">${a}</p></div>`;
// FAQ list = [[question, answer]...]; answers may hold simple HTML (links), which structured data gets as text.
// The page's main question comes first; a FAQ entry with the same question is dropped.
const faqList = (q, a, faq = []) => [[q, a], ...faq.filter(([fq]) => strip(fq).toLowerCase() !== strip(q).toLowerCase())];
const faqLd = (list, lang) => ({ '@type': 'FAQPage', ...(lang ? { inLanguage: lang } : {}), mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
// Visible FAQ. Pass faqList(...).slice(1): the main question is already shown in the answer box.
const faqHtml = (list, h = 'h2') => `<div class="faq">${list.map(([q, a]) => `<details><summary><${h}>${esc(strip(q))}</${h}></summary><p>${/<a\s/.test(a) ? a : esc(a)}</p></details>`).join('')}</div>`;
const speakable = { '@type': 'SpeakableSpecification', cssSelector: ['#quick-answer'] };

// Topic pages (order = nav order). Keep in sync with content.js PAGES paths. '/best-rubiks-cube-for-beginners/' is the
// gear page from gear.js, listed here so every page links to it.
const TOPICS = [
  ['/solve-scrambled-rubiks-cube/', 'Solve it now'],
  ['/how-to-solve-a-rubiks-cube/', 'How to solve'],
  ['/rubiks-cube-solver-no-algorithms/', 'No algorithms'],
  ['/2x2-solver/', '2×2 solver'],
  ['/reset-rubiks-cube/', 'Reset a cube'],
  ['/rubiks-cube-for-kids/', 'For kids'],
  ['/rubiks-cube-for-parents/', 'For parents'],
  ['/beginners/', 'Beginners'],
  ['/best-rubiks-cube-for-beginners/', 'Best cubes'],
  ['/faq/', 'FAQ'],
];
const NAV = [['/', 'Solver'], ...TOPICS, ['/blog/', 'Blog']];

// ---------- Analytics: Google Tag Manager, which sends to GA4 ----------
// Put the container ID here (GTM-XXXXXXX) and rebuild. Empty = no tags on any page.
const GTM_ID = 'GTM-W9ZNTX6B';
// Don't count our own visits. Sets window.whewbiksNoTrack, which keeps GTM (so GA4), analytics.js and the
// solve counter off, when either:
// - the browser is automated (Playwright, Puppeteer, Selenium set navigator.webdriver; headless Chrome, Lighthouse):
//   Claude's tests, screenshots and the daily funnel check never count;
// - this browser opted out: open any page with ?notrack once (stored in localStorage and a cookie, refreshed on
//   every visit since Safari drops script-set storage after 7 days without a visit). ?track turns counting back on.
// Either link shows a short note saying what happened, then the ?notrack/?track is taken out of the address bar.
const NO_TRACK = `<script>(function(w,d){var K='whewbiks_notrack',q=w.location.search,m=/[?&](no)?track(=[^&]*)?(&|$)/.exec(q),off=false,n=w.navigator||{};
function set(on){try{on?w.localStorage.setItem(K,'1'):w.localStorage.removeItem(K)}catch(e){}d.cookie=K+'='+(on?'1;max-age=34560000':';max-age=0')+';path=/;SameSite=Lax'+(w.location.protocol=='https:'?';Secure':'')}
if(m)set(!!m[1]);try{off=w.localStorage.getItem(K)=='1'}catch(e){}off=off||/(^|; )whewbiks_notrack=1/.test(d.cookie);if(off&&!m)set(true);
if(off||n.webdriver||/HeadlessChrome|Headless|Lighthouse|PhantomJS|Puppeteer|Playwright/i.test(n.userAgent||''))w.whewbiksNoTrack=true;
if(m){try{var u=new URL(w.location.href);u.searchParams.delete('notrack');u.searchParams.delete('track');w.history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}
d.addEventListener('DOMContentLoaded',function(){var b=d.createElement('div');b.setAttribute('role','status');b.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;max-width:92vw;background:#0E7C6B;color:#fff;font:600 15px/1.4 system-ui,sans-serif;padding:12px 18px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);text-align:center;cursor:pointer';
b.textContent=m[1]?'Done! Your visits on this browser won\\u2019t be counted in Whewbiks analytics.':'Done! Your visits on this browser are counted in Whewbiks analytics again.';b.onclick=function(){b.remove()};d.body.appendChild(b);setTimeout(function(){b.remove()},8000)})}})(window,document);</script>`;
// Page facts every event carries (sent to GTM before the container loads). No personal data.
// site_language: the page's language (en, es, zh...). Every language reports into the same GA4 property; this is
// what reports filter by. GTM sends it with every event (see make-gtm-container.js).
function gtmHead(page = {}) {
  if (!GTM_ID) return '';
  const ctx = Object.fromEntries(Object.entries({ site_language: 'en', ...page }).filter(([, v]) => v != null && v !== ''));
  return `<script>window.dataLayer=window.dataLayer||[];window.dataLayer.push(${JSON.stringify(ctx).replace(/</g, '\\u003c')});</script>
${NO_TRACK}
<!-- Google Tag Manager -->
<script>if(!window.whewbiksNoTrack)(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->
`;
}
const gtmBody = () => GTM_ID ? `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
` : '';
const analyticsScript = () => GTM_ID ? '<script src="/assets/analytics.js" defer></script>\n' : '';

function headCommon({ title, desc, url, type = 'website', image = ORIGIN + '/og-image.png', locale = 'en_US' }) {
  return `<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0E7C6B">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Whewbiks blog" href="/blog/feed.xml">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Whewbiks">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Whewbiks: the easiest Rubik's cube solver. No algorithms to memorize.">
<meta property="og:locale" content="${locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">`;
}

const LOGO = `<span class="logo-mark" aria-hidden="true"><i style="background:#009B48"></i><i style="background:#fff"></i><i style="background:#C8102E"></i><i style="background:#FFD500"></i><i style="background:#009B48"></i><i style="background:#0051BA"></i><i style="background:#FF6A13"></i><i style="background:#fff"></i><i style="background:#009B48"></i></span>`;

const footerHtml = () => `<footer class="site-foot">
  <nav aria-label="More guides" class="foot-links">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="/blog/feed.xml">RSS</a></nav>
  <p>Whewbiks is a free, independent puzzle cube solver. 3×3 solutions use Kociemba's two-phase algorithm (cube.js, MIT license), usually about 20 turns. 2×2 solutions are the shortest possible, 11 turns or fewer.</p>
  <p class="tm">Not affiliated with Rubik's Brand Ltd. Rubik's Cube® is a registered trademark of Rubik's Brand Ltd., used here only to describe the puzzle.</p>
  <p>© ${today().slice(0, 4)} Whewbiks</p>
</footer>`;

// Wraps static-page content in the shared layout. active = path for aria-current; crumbs = [[name, url]...] after home.
function layout({ title, desc, url, type, graph = [], active, crumbs = [], main, extraHead = '', page = {} }) {
  const bc = { '@type': 'BreadcrumbList', itemListElement: [['Whewbiks', ORIGIN + '/'], ...crumbs].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) };
  const full = [ORG, WEBSITE, ...graph, ...(crumbs.length ? [bc] : [])];
  const crumbHtml = crumbs.length ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Whewbiks</a>${crumbs.map(([n, u], i) => i === crumbs.length - 1 ? ` › <span>${n}</span>` : ` › <a href="${u.replace(ORIGIN, '')}">${n}</a>`).join('')}</nav>` : '';
  const isActive = h => h === active || (h === '/blog/' && active && active.startsWith('/blog/'));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${gtmHead(page)}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${headCommon({ title, desc, url, type })}
<link rel="stylesheet" href="/assets/site.css">
${extraHead}${analyticsScript()}${ld({ '@context': 'https://schema.org', '@graph': full })}
</head>
<body>
${gtmBody()}<header class="site-head"><div class="wrap">
  <a class="logo" href="/" aria-label="Whewbiks home">${LOGO}<span>whew<b>biks</b></span></a>
  <div class="head-right">${I18N.pickerHtml('en')}<a class="btn primary small" href="${SOLVE3}">Open the solver</a></div>
</div>
<nav class="wrap topnav" aria-label="Guides">${NAV.map(([h, t]) => `<a href="${h}"${isActive(h) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</header>
<main class="wrap article">
  ${crumbHtml}
  ${main}
</main>
<div class="wrap">${footerHtml()}</div>
${I18N.pickerScript('en')}
</body>
</html>
`;
}

// sitemap.xml from every index.html in the repo (except _build). lastmod only moves when a page's content changes
// (hashes kept in _build/lastmod.json, ignoring the footer year).
function writeSitemap() {
  const crypto = require('crypto');
  const store = path.join(__dirname, 'lastmod.json');
  const prev = fs.existsSync(store) ? JSON.parse(fs.readFileSync(store, 'utf8')) : {};
  const next = {}, urls = [];
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.') || e.name.startsWith('_') || e.name === 'assets' || e.name === 'node_modules') continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === 'index.html') {
        const rel = '/' + path.relative(ROOT, dir).split(path.sep).filter(Boolean).join('/');
        const u = rel === '/' ? '/' : rel + '/';
        const raw = fs.readFileSync(p, 'utf8');
        if (/<meta http-equiv="refresh"/.test(raw)) continue; // forwarding pages (old addresses) stay out of the sitemap
        const body = raw.replace(/© \d{4} Whewbiks/g, '').replace(/"dateModified":"[^"]*"/g, '');
        const h = crypto.createHash('sha1').update(body).digest('hex');
        next[u] = prev[u] && prev[u].hash === h ? prev[u] : { hash: h, date: today() };
        urls.push(u);
      }
    }
  };
  walk(ROOT);
  urls.sort((a, b) => a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b));
  const pri = u => u === '/' ? '1.0' : /^\/blog\/[^/]+\/$/.test(u) && !/^\/blog\/(beginners|parents|intermediate)\/$/.test(u) ? '0.7' : '0.8';
  // Language versions of the solver also list each other (and x-default) in the sitemap, matching the hreflang
  // links in their heads. Every language page must exist and carry the same set, or the build stops.
  const langPaths = I18N.LANGS.map(l => l.path);
  const alts = `${I18N.LANGS.map(l => `\n    <xhtml:link rel="alternate" hreflang="${l.tag}" href="${ORIGIN}${l.path}"/>`).join('')}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>\n  `;
  const wantHead = I18N.hreflangLinks(ORIGIN);
  for (const u of langPaths) {
    if (!urls.includes(u)) throw new Error(`hreflang: language page ${u} is missing`);
    const head = fs.readFileSync(path.join(ROOT, u, 'index.html'), 'utf8');
    if (!head.includes(wantHead)) throw new Error(`hreflang: ${u} doesn't carry the full set of hreflang links`);
    if (!head.includes(`<link rel="canonical" href="${ORIGIN}${u}">`)) throw new Error(`hreflang: ${u} canonical isn't itself`);
  }
  const entry = u => langPaths.includes(u)
    ? `  <url><loc>${ORIGIN}${u}</loc><lastmod>${next[u].date}</lastmod><priority>${pri(u)}</priority>${alts}</url>`
    : `  <url><loc>${ORIGIN}${u}</loc><lastmod>${next[u].date}</lastmod><priority>${pri(u)}</priority></url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(entry).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
  fs.writeFileSync(store, JSON.stringify(next, null, 1));
  return urls;
}

module.exports = { sentences, checkAnswer, answerHtml, faqList, faqLd, faqHtml, speakable, fs, path, ROOT, ORIGIN, SOLVE3, SOLVE2, today, esc, strip, ld, ORG, WEBSITE, TOPICS, NAV, headCommon, LOGO, footerHtml, layout, writeSitemap, GTM_ID, gtmHead, gtmBody, analyticsScript };
