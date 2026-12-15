// Builds /blog/ (index, audience pages, one page per post, feed.xml) from _build/posts/*.html, then sitemap.xml.
// Usage: node _build/build-blog.js            (fails loudly if a post breaks the rules below)
//
// Post file = _build/posts/<slug>.html. It starts with an HTML comment holding JSON front matter:
// <!--
// {"title": "...(≤65 chars, keyword first)", "desc": "...(120-160 chars)", "h1": "...", "lead": "1-2 sentences",
//  "date": "YYYY-MM-DD", "audience": "beginners|parents|intermediate", "keywords": ["..."],
//  "related": ["other-slug"], "topics": ["/reset-rubiks-cube/"],
//  "q": "The post's main question?", "answer": "Exactly two sentences that answer it directly.",
//  "faq": [["Short follow-up question?", "1 to 3 sentence answer."], ...]}
// q + answer are required: they show in a "Quick answer" box under the H1 and lead the FAQPage structured data,
// which is what search engines and AI answer tools quote. Add 2 to 4 faq entries that the post itself answers
// (shown at the end as "Quick questions"). Plain text only, no links or algorithms that aren't in the post.
// -->
// then the body HTML: <h2>, <p>, <ol class="steps-list">, <ul>, <table>, <span class="alg">, <div class="note">.
// No <h1> in the body. Put <!--cta--> where the mid-post solver call to action should go (one is added at the end too).
const L = require('./lib.js');
const SHOP = require('./shop.js'); // Amazon affiliate links: <a amz="key"> and <!--shop:keys--> (see shop.js)
const { fs, path, ROOT, ORIGIN, SOLVE3, SOLVE2, esc, strip, layout, TOPICS, checkAnswer, answerHtml, faqList, faqLd, faqHtml, speakable } = L;
const POSTS_DIR = path.join(__dirname, 'posts');
const BLOG = path.join(ROOT, 'blog');

const AUD = {
  beginners: { label: 'Beginners', title: "Rubik's Cube Tips for Beginners and First-Timers | Whewbiks Blog", h1: "Rubik's cube tips for beginners", desc: "Beginner-friendly Rubik's cube guides: solve your first cube with no algorithms, read the colors right and understand how the puzzle works.", blurb: 'Solving a cube for the very first time. No algorithms, no stress.' },
  parents: { label: 'Parents', title: "Rubik's Cube Help for Parents and Moms | Whewbiks Blog", h1: "Rubik's cube help for parents", desc: "Quick fixes for parents: reset a scrambled Rubik's cube fast, help kids solve theirs, and pick the right cube. No cube skills needed.", blurb: 'Quick fixes for moms, dads and anyone handed a scrambled cube.' },
  intermediate: { label: 'Intermediate', title: "Rubik's Cube Last Layer Guides for Improving Solvers | Whewbiks Blog", h1: "Rubik's cube guides for improving solvers", desc: "For solvers who can do the first two layers: the quickest path to finishing the last layer, 2-look OLL and PLL, and finger tricks.", blurb: 'Can do the first two layers? Learn the quickest way to finish. Optional, because the solver never needs algorithms.' },
};
const TOPIC_NAME = Object.fromEntries(TOPICS);
const fmtDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const tagLink = (a, cur) => `<a class="tag t-${a}" href="/blog/${a}/"${cur ? ' aria-current="page"' : ''}>${AUD[a].label}</a>`;

// ---------- load + validate ----------
const errors = [];
const posts = fs.readdirSync(POSTS_DIR).filter(f => f.endsWith('.html')).map(f => {
  const slug = f.replace(/\.html$/, '');
  const raw = fs.readFileSync(path.join(POSTS_DIR, f), 'utf8');
  const m = raw.match(/^\s*<!--([\s\S]*?)-->\s*([\s\S]*)$/);
  if (!m) { errors.push(`${slug}: missing front matter comment`); return null; }
  let meta; try { meta = JSON.parse(m[1]); } catch (e) { errors.push(`${slug}: bad JSON front matter: ${e.message}`); return null; }
  const body = m[2].trim();
  const words = strip(body.replace(/<!--[\s\S]*?-->/g, '')).split(' ').length + strip(meta.lead || '').split(' ').length;
  const p = { slug, ...meta, body, words, url: `${ORIGIN}/blog/${slug}/`, path: `/blog/${slug}/` };
  const err = s => errors.push(`${slug}: ${s}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err('slug must be lowercase-with-dashes');
  if (AUD[slug]) err('slug collides with an audience page');
  for (const k of ['title', 'desc', 'h1', 'lead', 'date', 'audience']) if (!p[k]) err('missing ' + k);
  if (!AUD[p.audience]) err('audience must be one of ' + Object.keys(AUD).join(', '));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) err('date must be YYYY-MM-DD');
  if ((p.title || '').length > 70) err(`title too long (${p.title.length} > 70)`);
  if ((p.desc || '').length < 110 || (p.desc || '').length > 165) err(`desc should be 110-165 chars (is ${(p.desc || '').length})`);
  if (/<h1[\s>]/i.test(body)) err('body must not contain <h1>');
  if (words < 600 || words > 1300) err(`word count ${words} outside 600-1300`);
  for (const t of p.topics || []) if (!TOPIC_NAME[t]) err('unknown topic page ' + t);
  try { checkAnswer('q/answer', p.q, p.answer); } catch (e) { err(e.message); }
  if (p.faq && (!Array.isArray(p.faq) || p.faq.some(x => !Array.isArray(x) || x.length !== 2 || !/\?\s*$/.test(x[0])))) err('faq must be [["question?", "answer"], ...]');
  if ((p.faq || []).length > 5) err('faq: at most 5 questions');
  p.shop = SHOP.render(body);
  p.shop.errors.forEach(err);
  return p;
}).filter(Boolean);
const bySlug = Object.fromEntries(posts.map(p => [p.slug, p]));
for (const p of posts) for (const r of p.related || []) if (!bySlug[r]) errors.push(`${p.slug}: related post "${r}" not found`);
const seenTitles = {};
for (const p of posts) { const k = p.title.toLowerCase(); if (seenTitles[k]) errors.push(`${p.slug}: same title as ${seenTitles[k]}`); seenTitles[k] = p.slug; }
if (errors.length) { console.error('Blog build failed:\n - ' + errors.join('\n - ')); process.exit(1); }
posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

// ---------- pieces ----------
const card = (p, h = 'h2') => `<a class="post-card" href="${p.path}"><div class="post-meta"><span class="tag t-${p.audience}">${AUD[p.audience].label}</span><time datetime="${p.date}">${fmtDate(p.date)}</time></div><${h}>${esc(p.title.replace(/\s*\|\s*Whewbiks.*$/, ''))}</${h}><p>${esc(p.desc)}</p></a>`;
const ctaBox = (aud) => `<div class="cta-box">
  <p><b>${aud === 'intermediate' ? 'Stuck mid-solve, or just want it fixed?' : 'Try it in the solver.'}</b> ${aud === 'intermediate' ? 'Whewbiks finishes any cube for you in about 20 turns, with no algorithms needed.' : 'Copy your cube\'s colors and follow one plain-English turn at a time. Free, with no algorithms.'}</p>
  <div class="cta-row"><a class="btn primary" href="${SOLVE3}">Solve my 3×3</a><a class="btn" href="${SOLVE2}">Solve my 2×2</a></div>
</div>`;
// related: explicit first, then older posts of the same audience (stable, so old pages don't change daily), then any older post
function relatedOf(p) {
  const out = [...(p.related || [])].map(s => bySlug[s]);
  const older = posts.filter(q => q !== p && !out.includes(q) && (q.date < p.date || (q.date === p.date && q.slug < p.slug)));
  for (const q of older.filter(q => q.audience === p.audience)) if (out.length < 3) out.push(q);
  for (const q of older) if (out.length < 3 && !out.includes(q)) out.push(q);
  return out.slice(0, 3);
}

function postPage(p) {
  let body = p.shop.html.includes('<!--cta-->') ? p.shop.html.replace('<!--cta-->', ctaBox(p.audience)) : p.shop.html;
  let n = 0;
  body = body.replace(/<ol class="steps-list">([\s\S]*?)<\/ol>/g, (m, inner) => '<ol class="steps-list">' + inner.replace(/<li>/g, () => `<li id="step-${++n}">`) + '</ol>');
  const rel = relatedOf(p);
  const topics = (p.topics || []).map(t => `<a href="${t}">${TOPIC_NAME[t]}</a>`).join(' · ');
  const article = {
    '@type': 'BlogPosting', '@id': p.url + '#article', headline: p.h1.slice(0, 110), name: p.title, description: p.desc,
    datePublished: p.date, dateModified: p.updated || p.date, author: { '@type': 'Organization', name: 'Whewbiks', url: ORIGIN + '/' },
    publisher: { '@id': ORIGIN + '/#org' }, mainEntityOfPage: p.url, image: ORIGIN + '/og-image.png', inLanguage: 'en-US',
    articleSection: AUD[p.audience].label, keywords: (p.keywords || []).join(', '), wordCount: p.words, isPartOf: { '@id': ORIGIN + '/blog/#blog' },
  };
  const mins = Math.max(3, Math.round(p.words / 220));
  const faq = faqList(p.q, p.answer, p.faq);
  return layout({
    title: p.title, desc: p.desc, url: p.url, type: 'article', graph: [{ ...article, speakable }, faqLd(faq)], active: p.path,
    page: { page_type: 'blog_post', content_group: 'Blog', blog_audience: p.audience, post_slug: p.slug, post_date: p.date },
    crumbs: [['Blog', ORIGIN + '/blog/'], [AUD[p.audience].label, ORIGIN + `/blog/${p.audience}/`], [strip(p.h1), p.url]],
    extraHead: `<meta property="article:published_time" content="${p.date}">\n<meta property="article:modified_time" content="${p.updated || p.date}">\n<meta property="article:author" content="Whewbiks">\n<meta property="article:section" content="${AUD[p.audience].label}">\n`,
    main: `<article>
  <h1>${p.h1}</h1>
  <div class="post-meta">${tagLink(p.audience)}<span>By Whewbiks</span><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.updated ? `<span>Updated <time datetime="${p.updated}">${fmtDate(p.updated)}</time></span>` : ''}<span>${mins} min read</span></div>${p.shop.used ? '\n  ' + SHOP.DISCLOSURE : ''}
  ${answerHtml(p.q, p.answer)}
  <p class="lead">${p.lead}</p>
  ${body}
  ${faq.length > 1 ? `<h2>Quick questions</h2>\n  ${faqHtml(faq.slice(1))}` : ''}
  ${ctaBox(p.audience)}
  ${topics ? `<p><b>Related guides:</b> ${topics}</p>` : ''}
</article>
<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">Keep reading</h2><div class="post-list">${rel.map(q => card(q, 'h3')).join('')}</div>
<p style="margin-top:16px"><a href="/blog/${p.audience}/">More for ${AUD[p.audience].label.toLowerCase()} →</a></p></section>`,
  });
}

function listPage(aud) {
  const list = aud ? posts.filter(p => p.audience === aud) : posts;
  const url = ORIGIN + (aud ? `/blog/${aud}/` : '/blog/');
  const title = aud ? AUD[aud].title : "Whewbiks Blog: Rubik's Cube Tips for Beginners and Parents";
  const desc = aud ? AUD[aud].desc : "Easy Rubik's cube help: solve your first cube with no algorithms, reset a kid's scrambled cube fast, and finish the last layer quicker.";
  const h1 = aud ? AUD[aud].h1 : "The Whewbiks blog: Rubik's cube help, the easy way";
  const lead = aud ? AUD[aud].blurb : "Plain-English guides for three kinds of people: beginners solving their first cube, parents who just want a cube reset, and improving solvers who want a faster finish. Pick yours:";
  const graph = [{ '@type': aud ? 'CollectionPage' : 'Blog', '@id': aud ? url + '#page' : ORIGIN + '/blog/#blog', url, name: title, description: desc, publisher: { '@id': ORIGIN + '/#org' },
    ...(aud ? { isPartOf: { '@id': ORIGIN + '/blog/#blog' } } : {}),
    [aud ? 'hasPart' : 'blogPost']: list.map(p => ({ '@type': 'BlogPosting', headline: p.h1.slice(0, 110), url: p.url, datePublished: p.date })) }];
  return layout({
    title, desc, url, graph, active: aud ? `/blog/${aud}/` : '/blog/',
    page: { page_type: aud ? 'blog_audience' : 'blog_index', content_group: 'Blog', blog_audience: aud || undefined },
    crumbs: aud ? [['Blog', ORIGIN + '/blog/'], [AUD[aud].label, url]] : [['Blog', url]],
    main: `<h1>${h1}</h1>
  <p class="lead">${lead}</p>
  <nav class="tags" aria-label="Filter posts by reader"><a class="tag" href="/blog/"${aud ? '' : ' aria-current="page"'}>All posts</a>${Object.keys(AUD).map(a => tagLink(a, a === aud)).join('')}</nav>
  ${aud ? '' : `<div class="cta-box"><p><b>Just need a cube solved right now?</b> Skip the reading. The solver walks you through it, with no algorithms.</p><div class="cta-row"><a class="btn primary" href="${SOLVE3}">Solve my 3×3</a><a class="btn" href="${SOLVE2}">Solve my 2×2</a></div></div>`}
  <div class="post-list">${list.map(p => card(p)).join('')}</div>
  <p style="margin-top:24px"><a href="/blog/feed.xml">Subscribe with RSS</a></p>`,
  });
}

function feed() {
  const items = posts.slice(0, 30).map(p => `  <item>
    <title>${esc(p.h1)}</title>
    <link>${p.url}</link>
    <guid isPermaLink="true">${p.url}</guid>
    <pubDate>${new Date(p.date + 'T15:00:00Z').toUTCString()}</pubDate>
    <category>${AUD[p.audience].label}</category>
    <description>${esc(p.desc)}</description>
  </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Whewbiks blog</title>
  <link>${ORIGIN}/blog/</link>
  <atom:link href="${ORIGIN}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Easy Rubik's cube help for beginners, parents and improving solvers.</description>
  <language>en-us</language>
  <lastBuildDate>${new Date((posts[0] ? posts[0].date : L.today()) + 'T15:00:00Z').toUTCString()}</lastBuildDate>
${items}
</channel>
</rss>
`;
}

// ---------- write ----------
// remove generated post folders that no longer have a source file
if (fs.existsSync(BLOG)) for (const e of fs.readdirSync(BLOG, { withFileTypes: true })) {
  if (e.isDirectory() && !bySlug[e.name] && !AUD[e.name]) fs.rmSync(path.join(BLOG, e.name), { recursive: true });
}
const w = (rel, data) => { const f = path.join(BLOG, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
w('index.html', listPage(null));
for (const a of Object.keys(AUD)) w(`${a}/index.html`, listPage(a));
for (const p of posts) w(`${p.slug}/index.html`, postPage(p));
w('feed.xml', feed());
L.writeSitemap();
console.log(`blog built: ${posts.length} posts (${Object.keys(AUD).map(a => a + ' ' + posts.filter(p => p.audience === a).length).join(', ')})`);
for (const p of posts) console.log(`  ${p.date}  ${p.audience.padEnd(12)} ${String(p.words).padStart(5)}w  ${p.slug}`);
