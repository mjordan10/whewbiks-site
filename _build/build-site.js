// Builds the non-blog part of whewbiks.com into the repo root: home page (solver + SEO), topic pages, 404,
// robots, manifest, icons, CNAME. Then the sitemap. Run after changing the solver (_build/solver.html) or content.js.
// Usage: node _build/build-site.js
const L = require('./lib.js');
const { fs, path, ROOT, ORIGIN, SOLVE3, SOLVE2, esc, strip, ld, ORG, WEBSITE, headCommon, LOGO, footerHtml, layout, today, gtmHead, gtmBody, analyticsScript, checkAnswer, answerHtml, faqList, faqLd, faqHtml, speakable } = L;
const { PAGES, FAQ_CORE, HOWTO_USE } = require('./content.js');
const I18N = require('./i18n.js'), HOMES = require('./i18n-home.js');
const GEAR = require('./gear.js');
const TODAY = today();

const APP = {
  '@type': 'WebApplication', '@id': ORIGIN + '/#app', name: "Whewbiks Rubik's Cube Solver", url: ORIGIN + '/',
  description: "A free, step-by-step Rubik's cube solver for 3x3 and 2x2 cubes. Copy your cube's colors and follow plain-English turns. No algorithms to memorize.",
  applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)', browserRequirements: 'Requires JavaScript',
  isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  featureList: ['3x3 cube solver', '2x2 cube solver', 'Camera scanning of each side (phone or webcam, on-device)', 'No algorithms to memorize', 'Plain-English turn instructions', 'Animated 3D cube', 'Mistake checking', 'Works offline'],
  audience: { '@type': 'Audience', audienceType: 'Beginners, kids and parents' },
  image: ORIGIN + '/og-image.png', publisher: { '@id': ORIGIN + '/#org' },
};
const howtoLd = (h, url) => ({
  '@type': 'HowTo', name: h.name, description: h.description, totalTime: h.totalTime,
  tool: [{ '@type': 'HowToTool', name: 'A scrambled 3x3 or 2x2 puzzle cube' }, { '@type': 'HowToTool', name: 'Whewbiks (free, in your web browser)' }],
  step: h.steps.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t, url: url + '#step-' + (i + 1) })),
});

// ---------- Topic pages ----------
function pageHtml(p) {
  const url = ORIGIN + p.path;
  checkAnswer(p.path, p.q, p.answer);
  const faq = faqList(p.q, p.answer, p.faq);
  if (faq.length > 1 && !p.body.includes('__FAQ__')) throw new Error(`${p.path}: has faq entries but no __FAQ__ spot in the body`);
  let body = p.body.replace('__FAQ__', faqHtml(faq.slice(1)));
  let n = 0;
  body = body.replace(/<ol class="steps-list">([\s\S]*?)<\/ol>/, (m, inner) => '<ol class="steps-list">' + inner.replace(/<li>/g, () => `<li id="step-${++n}">`) + '</ol>');
  const graph = [{ '@type': 'WebPage', '@id': url + '#page', url, name: p.title, description: p.desc, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORIGIN + '/#app' }, speakable }];
  graph.push(faqLd(faq));
  if (p.howto) graph.push(howtoLd(p.howto, url));
  return layout({ title: p.title, desc: p.desc, url, graph, active: p.path, crumbs: [[strip(p.nav), url]], page: { page_type: 'guide', content_group: 'Guides' },
    main: `<h1>${p.h1}</h1>\n  ${answerHtml(p.q, p.answer)}\n  <p class="lead">${p.lead}</p>\n  ${body}\n  <p class="more-blog">More tips for beginners, parents and improving solvers are on the <a href="/blog/">Whewbiks blog</a>.</p>` });
}

// ---------- Home page ----------
const HOME = {
  title: "Rubik's Cube Solver: How to Solve a Rubik's Cube | Whewbiks",
  desc: "Free Rubik's Cube solver for 3x3 and 2x2. How to solve a Rubik's cube with no algorithms: copy the colors, follow easy turns. Made for beginners and parents.",
  q: "How do I solve a Rubik's cube without learning algorithms?",
  answer: "Use Whewbiks, a free online Rubik's cube solver for 3×3 and 2×2 cubes. Scan your cube with your phone or webcam camera, or tap its colors onto squares that start gray, then follow animated 3D turns written in plain English.",
  label: 'Quick answer',
};
const homeContent = `
    <section class="seo" aria-labelledby="seo-new">
      ${answerHtml(HOME.q, HOME.answer, HOME.label)}
      <p>A scrambled 3×3 is usually solved in about 20 moves, a 2×2 in 11 or fewer. No app, no sign-up and no algorithms to memorize. <a href="/solve-scrambled-rubiks-cube/">Solve a scrambled cube right now →</a></p>
      <h2 id="seo-new">A new way to solve a Rubik's cube: no algorithms to memorize</h2>
      <p>Most guides on <a href="/how-to-solve-a-rubiks-cube/">how to solve a Rubik's cube</a> ask you to learn notation and memorize move sequences called algorithms. Whewbiks doesn't. You show it your scrambled cube, and this free Rubik's cube solver tells you <b>one turn at a time</b>, in plain English, with an animated 3D cube. It's the easiest, most foolproof way for beginners, first-timers, kids and parents to get a cube back to solved, usually in about 20 turns on a 3×3 and 11 or fewer on a <a href="/2x2-solver/">2×2</a>.</p>

      <h2>How it works</h2>
      <ol class="seo-steps">
        <li id="step-1"><b>Pick your cube.</b> The classic 3×3 or the 2×2 mini cube.</li>
        <li id="step-2"><b>Hold it the way we show you.</b> On a 3×3, point the white center at you and tap the top and right center colors. On a 2×2, hold it however you like.</li>
        <li id="step-3"><b>Scan or copy each side.</b> Scan each side with your phone or webcam camera, or tap the colors in. Every square starts gray, so it's always clear what you've filled in. Tap a color right under the squares, then tap or drag across the matching squares. A 3D cube shows how to turn your cube to the next side.</li>
        <li id="step-4"><b>Follow one turn at a time.</b> Each turn is spelled out ("Turn the top layer to the left") and animated. Half turns are clearly marked as two quarter turns.</li>
        <li id="step-5"><b>Whew. Solved.</b> Every side is one solid color again, with confetti.</li>
      </ol>

      <h2>Why it's easier than other cube solvers</h2>
      <ul>
        <li><b>Scan with your camera.</b> Point your phone or webcam at each side and Whewbiks reads the colors. It double-checks them across the whole cube, and the images never leave your device.</li>
        <li><b>Gray squares, not white.</b> White is just one of the colors, so you can always see what's done.</li>
        <li><b>Colors sit right under the squares</b>, with live counts that catch mix-ups.</li>
        <li><b>Guided turning.</b> You're told exactly how to hold the cube for every side, so no guessing.</li>
        <li><b>Mistake checks</b> point to the exact squares that can't be right.</li>
        <li><b>Free and private.</b> No sign-up and no app, and it works offline. Nothing you enter leaves your device.</li>
      </ul>
      <p>More on this: <a href="/rubiks-cube-solver-no-algorithms/">a Rubik's cube solver with no algorithms</a>.</p>

      <h2>Who it's for</h2>
      <div class="seo-cards">
        <a class="seo-card" href="/beginners/"><b>Absolute beginners</b><span>Never solved a cube? Start here.</span></a>
        <a class="seo-card" href="/rubiks-cube-for-kids/"><b>Kids</b><span>Big buttons, friendly words, confetti.</span></a>
        <a class="seo-card" href="/rubiks-cube-for-parents/"><b>Moms, dads and grandparents</b><span>Reset your kid's cube in minutes.</span></a>
        <a class="seo-card" href="/reset-rubiks-cube/"><b>Anyone who needs to reset a cube</b><span>Reset my Rubik's cube: back to solved, fast.</span></a>
      </div>

      <h2>Frequently asked questions</h2>
      ${faqHtml(FAQ_CORE).replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>')}
      <p><a href="/faq/">See all questions →</a></p>
    </section>`;
const homeCss = `
.h1-sub{display:block;font-size:.5em;font-weight:650;letter-spacing:-.3px;line-height:1.2;margin-top:12px;color:var(--ink)}
.hero h1.brand-h1{font-size:clamp(64px,11vw,112px);letter-spacing:-3px;line-height:.95}
.brand-h1 .h1-sub{font-size:clamp(20px,2.6vw,27px);line-height:1.25;letter-spacing:-.3px;margin-top:14px}
.seo{max-width:820px;margin:0 auto 40px;font-size:17px}
.seo h2{font-size:clamp(22px,3vw,28px);letter-spacing:-.5px;line-height:1.2;margin:36px 0 10px}
.seo p,.seo li{color:#363d4d}
.seo a{color:var(--accent);font-weight:600}
.answer{background:var(--card);border-radius:16px;box-shadow:var(--shadow);border-left:5px solid var(--accent);padding:14px 20px 16px;margin:4px 0 22px}\n.answer p{margin:0}\n.answer .answer-label{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}\n.answer .answer-q{font-weight:800;font-size:18px;color:var(--ink);margin:2px 0 6px;line-height:1.35}\n.answer .answer-a{font-size:17px;color:#363d4d}\n[dir="rtl"] .answer{border-left:0;border-right:5px solid var(--accent)}\n.seo-steps{padding-left:22px}.seo-steps li{margin:8px 0}
.seo ul{padding-left:20px}.seo ul li{margin:6px 0}
.seo-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.seo-card{display:flex;flex-direction:column;gap:4px;background:var(--card);border-radius:16px;box-shadow:var(--shadow);padding:16px 18px;text-decoration:none}
.seo-card b{color:var(--ink);font-size:17px}.seo-card span{color:var(--muted);font-weight:500;font-size:15px}
.faq details{background:var(--card);border-radius:14px;box-shadow:var(--shadow);margin:10px 0;padding:0 18px}
.faq summary{cursor:pointer;list-style:none;padding:14px 0;display:flex;justify-content:space-between;gap:12px;align-items:center}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-weight:800;font-size:22px;color:var(--accent)}
.faq details[open] summary::after{content:"–"}
.faq summary h2,.faq summary h3{font-size:17px;margin:0;letter-spacing:0}
.faq details p{margin:0 0 14px}
.site-foot{border-top:1.5px solid var(--line);margin-top:10px;padding:26px 0 40px;color:var(--muted);font-size:13px;text-align:center}
.site-foot p{margin:6px auto;max-width:720px}
.foot-label{font-weight:700;color:var(--ink);display:flex;align-items:center;justify-content:center;gap:6px}.foot-label .flag{border-radius:2px}
.foot-links{display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:center;margin-bottom:14px}
.foot-links a{color:var(--ink);font-weight:600;font-size:14px;text-decoration:none}
.foot-links a:hover{color:var(--accent)}
@media (max-width:860px){.seo-cards{grid-template-columns:1fr}.seo{font-size:16px}}
@media (max-width:860px){header.top .lang-pick{order:2}}
@media (max-width:600px){header.top .lang-pick .caret{display:none}header.top .lang-pick>summary{padding:5px 8px;gap:4px;min-height:34px}header.top .cube-switch button{padding:7px 11px}header.top{gap:8px}}
@media (max-width:400px){header.top .logo{font-size:20px;gap:6px}header.top .logo-mark{width:28px;height:28px}header.top{gap:6px}}
@media (max-width:860px){.hero{gap:0}.hero>div:first-child{display:contents}.hero h1.brand-h1{order:-2;margin-bottom:4px}.hero-scene{order:-1;margin-bottom:8px}}
`;

// The same solver page in another language: what the home page says around the solver, from i18n-home.js.
function homeContentFor(lang) {
  const H = HOMES[lang], en = I18N.byCode.en;
  return `
    <section class="seo" aria-labelledby="seo-how">
      ${answerHtml(H.q, H.answer, H.label)}
      <p>${H.more}</p>
      <h2 id="seo-how">${H.howH}</h2>
      <ol class="seo-steps">
        ${H.steps.map(([b, t], i) => `<li id="step-${i + 1}"><b>${b}</b> ${t}</li>`).join('\n        ')}
      </ol>
      <h2>${H.whyH}</h2>
      <ul>
        ${H.why.map(t => `<li>${t}</li>`).join('\n        ')}
      </ul>
      <h2>${H.faqH}</h2>
      ${faqHtml(H.faq).replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>')}
    </section>`;
}
function footerFor(lang) {
  const F = HOMES[lang].foot;
  return `<footer class="site-foot">
  <p class="foot-label">${F.guides} <span aria-hidden="true">${I18N.flagSvg('en')}</span></p>
  <nav aria-label="${esc(F.guides)}" class="foot-links" lang="en">${L.NAV.map(([h, t]) => `<a href="${h}" hreflang="en">${t}</a>`).join('')}<a href="/blog/feed.xml">RSS</a></nav>
  <p>${F.about}</p>
  <p class="tm" lang="en">Not affiliated with Rubik's Brand Ltd. Rubik's Cube® is a registered trademark of Rubik's Brand Ltd., used here only to describe the puzzle.</p>
  <p class="tm">${F.tm}</p>
  <p>© ${today().slice(0, 4)} Whewbiks</p>
</footer>`;
}

// lang: 'en' for the main home page at /, or a language code for /<code>/ (solver built in that language).
function buildHome(html, lang = 'en') {
  const L1 = I18N.byCode[lang], H = lang === 'en' ? HOME : HOMES[lang];
  const url = ORIGIN + L1.path;
  const must = (re, what) => { if (!re.test(html)) throw new Error(`home (${lang}): ${what} not found`); };
  // The inlined cube.js has a Node fallback, `this.Cube || require('./cube')`. In the browser
  // this.Cube is always set, but Googlebot reads './cube' as a link and reports /cube as a 404.
  html = html.replace(/this\.Cube \|\| require\('\.\/cube'\)/g, 'this.Cube');
  if (/require\(\s*['"]\.{1,2}\//.test(html)) throw new Error(`home (${lang}): a relative require('./...') is left in the solver; Google crawls it as a link`);
  // The solve counter calls its service with call('/get/') and call('/hit/'). Googlebot reads those strings as
  // links and reported /get/ and /hit/ as 404s, so the slashes are added at run time instead. Same request as before.
  must(/fetch\(API \+ path \+ KEY/, 'solve counter fetch');
  html = html.replace('fetch(API + path + KEY', "fetch(API + '/' + path + '/' + KEY").replace("call('/get/')", "call('get')").replace("call('/hit/')", "call('hit')");
  if (/['"]\/(get|hit)\/['"]/.test(html)) throw new Error(`home (${lang}): a '/get/' or '/hit/' string is left in the solver; Google crawls it as a link`);
  must(/<title>[^<]*<\/title>/, 'title'); html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(H.title)}</title>`);
  html = html.replace(/<meta name="claude:search"[^>]*>\n?/, '');
  must(/<meta name="description"[^>]*>/, 'description');
  const page = { '@type': 'WebPage', '@id': url + '#page', url, name: H.title, description: H.desc, inLanguage: L1.tag, speakable, isPartOf: { '@id': ORIGIN + '/#website' }, about: { '@id': ORIGIN + '/#app' }, dateModified: TODAY };
  const graph = lang === 'en'
    ? [ORG, WEBSITE, { ...APP, availableLanguage: I18N.LANGS.map(l => l.tag) }, page, faqLd(faqList(H.q, H.answer, FAQ_CORE)), howtoLd(HOWTO_USE, ORIGIN + '/')]
    : [ORG, WEBSITE, page, faqLd(faqList(H.q, H.answer, H.faq), L1.tag)];
  checkAnswer(`home (${lang})`, H.q, H.answer);
  html = html.replace(/<meta name="description"[^>]*>/, () => headCommon({ title: H.title, desc: H.desc, url, locale: L1.locale }) + '\n' + I18N.hreflangLinks(ORIGIN) + '\n' + ld({ '@context': 'https://schema.org', '@graph': graph }));
  must(/<\/style>/, 'style'); html = html.replace('</style>', () => homeCss + I18N.pickerCss + '</style>');
  must(/<meta charset="utf-8">\n?/, 'charset'); html = html.replace(/<meta charset="utf-8">\n?/, () => '<meta charset="utf-8">\n' + gtmHead({ page_type: 'solver', content_group: 'Solver', site_language: lang }));
  must(/<\/head>/, '/head'); html = html.replace('</head>', () => analyticsScript() + '</head>');
  must(/<body[^>]*>\n?/, 'body'); html = html.replace(/<body[^>]*>\n?/, m => m.replace(/\n?$/, '\n') + gtmBody());
  // The language picker sits in the solver's header, after the 3x3 / 2x2 switch.
  must(/(<div class="cube-switch"[\s\S]*?<\/div>)/, 'cube switch');
  html = html.replace(/(<div class="cube-switch"[\s\S]*?<\/div>)/, m => m + '\n    ' + I18N.pickerHtml(lang));
  must(/<h1>[\s\S]*?<\/h1>/, 'h1');
  html = html.replace(/<h1>[\s\S]*?<\/h1>/, () => `<h1 class="brand-h1"><em>Whew</em><span class="h1-sub">${lang === 'en' ? "Your place to quickly solve a Rubik's Cube without algorithms." : H.h1sub}</span></h1>`);
  // English only: one quiet line on the "All solved" screen pointing to the beginner gear page (our own page, no store
  // links in the solver). Real solves only, not demos or already-solved cubes. Injected here so a new solver build keeps it.
  if (lang === 'en') {
    const doneRe = /(<button class="btn primary" id="d-new">\$\{t\('done\.again'\)\}<\/button>\s*<\/div>)(<\/div>`;)/;
    if (!doneRe.test(html)) throw new Error('home (en): the solver done screen changed; move the cube picks line in build-site.js (search "done-gear")');
    html = html.replace(doneRe, (m, a, b) => a + "${!already && !isDemo ? '<p class=\"done-gear\">Want a cube that turns more easily next time? <a href=\"/best-rubiks-cube-for-beginners/\">See our cube picks</a>.</p>' : ''}" + b);
    html = html.replace('</style>', '.done-gear{margin:14px 0 0;font-size:15px;color:var(--muted)}.done-gear a{font-weight:600}\n</style>');
  }
  must(/(<section class="how">[\s\S]*?<\/section>)/, 'how section');
  html = html.replace(/(<section class="how">[\s\S]*?<\/section>)/, (m) => m + (lang === 'en' ? homeContent : homeContentFor(lang)));
  must(/<footer>[\s\S]*?<\/footer>/, 'footer');
  html = html.replace(/<footer>[\s\S]*?<\/footer>/, () => lang === 'en' ? footerHtml() : footerFor(lang));
  must(/<\/body>/, '/body'); html = html.replace('</body>', () => I18N.pickerScript(lang) + '\n</body>');
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) throw new Error(`home (${lang}) must have exactly one h1`);
  const want = `<html lang="${L1.tag}"`;
  if (!html.startsWith('<!DOCTYPE html>\n' + want)) throw new Error(`home (${lang}): expected ${want}`);
  return html;
}

// ---------- 404 ----------
const page404 = layout({ title: 'Page not found | Whewbiks', desc: "We couldn't find that page.", url: ORIGIN + '/404.html', active: null, page: { page_type: 'not_found', content_group: 'Not found' },
  main: `<div class="center"><h1>This page got scrambled.</h1>
<p class="lead">We couldn't find that page, but your cube can still be solved.</p>
<div class="cta-row" style="justify-content:center"><a class="btn primary" href="${SOLVE3}">Solve a 3×3</a><a class="btn" href="${SOLVE2}">Solve a 2×2</a></div>
<p style="margin-top:28px">Or try: ${PAGES.map(p => `<a href="${p.path}">${p.nav}</a>`).join(' · ')} · <a href="/blog/">Blog</a></p></div>` })
  .replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex">').replace(/<link rel="canonical"[^>]*>\n/, '');

// ---------- old addresses Google found ----------
// Search Console listed these as 404s (Dec 2026): /cube came from the solver's old require('./cube') (fixed above),
// /get/ and /hit/ from the solve counter's strings (fixed above). Each now forwards to the matching solver page.
// No Tag Manager here on purpose: the visitor lands on a tracked page straight away, so tagging these too
// would count one visit twice. noindex + canonical tell Google where the page lives; the sitemap skips them.
const REDIRECTS = [['cube.html', '/'], ['ru/cube.html', '/ru/'], ['zh/cube.html', '/zh/'], ['get/index.html', '/'], ['hit/index.html', '/']];
const redirectHtml = to => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Whewbiks</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${ORIGIN}${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>
</head>
<body><p>This page moved. <a href="${to}">Go to the Whewbiks solver</a>.</p></body>
</html>
`;

// ---------- write ----------
const w = (rel, data) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
w('index.html', buildHome(fs.readFileSync(path.join(__dirname, 'solver.html'), 'utf8')));
for (const l of I18N.LANGS) if (l.code !== 'en') w(l.code + '/index.html', buildHome(fs.readFileSync(path.join(__dirname, 'solver-i18n', l.code + '.html'), 'utf8'), l.code));
for (const p of PAGES) w(p.path.replace(/^\//, '') + 'index.html', pageHtml(p));
for (const [rel, html] of GEAR.buildGear()) w(rel, html);
w('404.html', page404);
for (const [rel, to] of REDIRECTS) w(rel, redirectHtml(to));
w('llms.txt', `# Whewbiks

> Whewbiks (whewbiks.com) is a free, browser-based Rubik's cube solver for 3x3 and 2x2 puzzle cubes, made for beginners, kids and parents. Users scan each side with a phone or webcam camera (processed on-device, never uploaded) or tap their cube's colors onto squares that start gray, in a guided order with a 3D preview of how to hold the cube. Whewbiks checks for mistakes (color counts, impossible pieces, twisted corners, flipped edges), then shows each move as a plain-English instruction, an arrow icon and an animated 3D cube. A 3x3 takes about 20 moves (Kociemba two-phase), a 2x2 takes 11 or fewer (optimal). No app, account or algorithms are needed. It works offline, and nothing is uploaded. Not affiliated with Rubik's Brand Ltd.

## Solver
- [Rubik's cube solver (3x3)](${ORIGIN}/#3x3)
- [2x2 solver](${ORIGIN}/2x2-solver/)

## Guides
${PAGES.map(p => `- [${strip(p.h1)}](${ORIGIN}${p.path}): ${p.desc}`).join('\n')}

## Quick answers
${[...PAGES, ...GEAR.PAGES].map(p => `- [${strip(p.q)}](${ORIGIN}${p.path}): ${strip(p.answer)}`).join('\n')}

## Buying guides
${GEAR.PAGES.map(p => `- [${strip(p.h1)}](${ORIGIN}${p.path}): ${p.desc}`).join('\n')}

## Blog
- [Whewbiks blog](${ORIGIN}/blog/): guides for beginners, parents and intermediate solvers

## Languages
The solver is available in ${I18N.LANGS.length} languages (guides and blog are in English):
${I18N.LANGS.map(l => `- [${l.en} (${l.name})](${ORIGIN}${l.path})`).join('\n')}
`);

w('assets/site.css', fs.readFileSync(path.join(__dirname, 'site.css'), 'utf8') + I18N.pickerCss);
w('assets/analytics.js', fs.readFileSync(path.join(__dirname, 'analytics.js'), 'utf8'));
w('CNAME', 'whewbiks.com\n');
const INDEXNOW = require('./indexnow.js');
w(INDEXNOW.KEY + '.txt', INDEXNOW.KEY);
w('.nojekyll', '');
w('robots.txt', `User-agent: *\nAllow: /\nDisallow: /_build/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
w('site.webmanifest', JSON.stringify({ name: "Whewbiks Rubik's Cube Solver", short_name: 'Whewbiks', start_url: '/', display: 'standalone', background_color: '#FBF7F0', theme_color: '#0E7C6B', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
for (const f of ['favicon.svg', 'favicon.ico', 'favicon-48x48.png', 'favicon-96x96.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-image.png']) fs.copyFileSync(path.join(__dirname, 'assets', f), path.join(ROOT, f));
L.writeSitemap();
console.log('site built');
