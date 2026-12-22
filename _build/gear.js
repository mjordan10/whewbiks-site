// Gear pages for whewbiks.com: buying guides with affiliate links. Built by build-site.js.
// Keep these pages written for adults (parents, gift buyers), never ads on the solver.
//
// AFFILIATE IDS: put them here and run `node _build/build-site.js && node _build/build-blog.js`.
// While an ID is empty, its links still work but go to the store without a tracking ID, and they carry
// data-affiliate-placeholder so they're easy to find. Every affiliate link gets rel="sponsored nofollow" and
// data-affiliate (the program) + data-product, which analytics.js sends as the affiliate_click event.
const AFFILIATE = {
  amazonTag: 'whewbiks-20', // Amazon Associates tracking ID, like whewbiks-20
};
// PRODUCT LINKS: give a product `asin` (the 10 characters after /dp/ in its Amazon address) and its links go to that
// exact page with the tag; without one they go to a tagged Amazon search. Both earn. Only add an ASIN that two
// independent sources tie to that exact product and variant, and note the sources beside it.
// Amazon's Operating Agreement doesn't allow showing Amazon prices that weren't fetched live from its API,
// so pages show typical prices from US cube shops, with the date they were checked, never Amazon's.

const L = require('./lib.js');
const { ORIGIN, SOLVE3, SOLVE2, esc } = L;

// A product with an asin links to its exact Amazon page; otherwise the link is an Amazon search for p.amazon.
const amazonLink = p => {
  const tag = AFFILIATE.amazonTag ? encodeURIComponent(AFFILIATE.amazonTag) : '';
  if (p.asin) return 'https://www.amazon.com/dp/' + p.asin + (tag ? '?tag=' + tag : '');
  return 'https://www.amazon.com/s?k=' + encodeURIComponent(p.amazon) + (tag ? '&tag=' + tag : '');
};
// One affiliate link. location says where on the page it sits (sent with the click event).
function buy(p, label, location, cls = 'btn primary', extra = '') {
  const placeholder = AFFILIATE.amazonTag ? '' : ' data-affiliate-placeholder="amazon"';
  return `<a class="${cls}"${extra} href="${esc(amazonLink(p))}" rel="sponsored nofollow noopener" target="_blank" data-affiliate="amazon" data-product="${p.id}" data-location="${location}"${placeholder}>${label}</a>`;
}
const disclosureHtml = () => `<p class="note disclosure"><b>How we keep Whewbiks free:</b> the store links on this page are affiliate links. If you buy through one, Whewbiks may earn a small commission, and you pay the same price.${AFFILIATE.amazonTag ? ' As an Amazon Associate, Whewbiks earns from qualifying purchases.' : ''} We pick cubes on how easy they are for beginners, not on what they pay.</p>`;

const CHECKED = 'December 13, 2026';
const PRODUCTS = [
  { id: 'moyu_rs3m_v5', name: 'MoYu RS3 M V5', badge: 'Best first cube', bestFor: 'Most beginners, older kids, teens and adults', price: 'about $9 to $16', type: '3×3, magnetic',
    amazon: 'MoYu RS3M V5 magnetic 3x3', asin: 'B0FHB4BCV7', // from Michael's own Associates link, Dec 13 2026
    why: "It turns smoothly, the magnets make each layer click into place, and it costs about the same as a toy-store cube. Cubers often call it the default first speed cube, and it's the one we'd hand a beginner first.",
    know: "It's stickerless (the colors are the plastic itself), so nothing peels off. Some versions come with a little tool for adjusting how tight it feels. You can ignore it, since the out-of-the-box setting is fine." },
  { id: 'rubiks_original_3x3', name: "The original Rubik's Cube 3×3", badge: 'Classic gift', bestFor: 'Gifts, nostalgia, a cube that looks like the one you grew up with', price: 'about $10 to $18', type: '3×3, no magnets',
    amazon: "Rubik's Cube 3x3 original", asin: 'B09FG5L5ZX', // Spin Master 6063968; amazon.com listing + desertcart, Dec 13 2026
    why: "It's the real thing, in the box people recognize, and it's sold almost everywhere. Perfect when the gift itself is part of the fun.",
    know: "It's slower and stiffer than a speed cube and has no magnets, so it's easier to overshoot a turn. For learning or practice, the MoYu above is easier on the hands." },
  { id: 'yj_mgc_2x2', name: 'YJ MGC 2×2', badge: 'Best for small hands', bestFor: 'Younger kids, first-timers who want a quick win', price: 'about $17 to $21', type: '2×2, magnetic',
    amazon: 'YJ MGC 2x2 magnetic', asin: 'B07QL8L3XF', // Michael opened this listing and confirmed it, Dec 13 2026
    why: 'A 2×2 has only corners, so it feels much less overwhelming, and it fits small hands. It turns light and smooth, and Whewbiks solves any 2×2 in 11 turns or fewer.',
    know: 'Cubers rate the YJ MGC as a solid 2×2 at a fair price. Once 2×2 feels easy, a 3×3 is the natural next step.' },
  { id: 'qiyi_m_pro', name: 'QiYi M Pro 3×3', badge: 'Also great', bestFor: 'A second choice if the MoYu is sold out', price: 'about $16', type: '3×3, magnetic',
    amazon: 'QiYi M Pro 3x3 magnetic', // no asin: the M Pro had no clear Amazon listing on Dec 13 2026, so Michael kept the tagged search
    why: 'Another smooth, magnetic beginner cube from one of the big speed cube brands, in the same price range as the MoYu.',
    know: 'For a total beginner, the difference between the two is small. Buy whichever is in stock.' },
  { id: 'gan_356_m', name: 'GAN 356 (magnetic)', badge: 'If they get hooked', bestFor: 'Someone who already solves and wants a smoother cube', price: 'about $30', type: '3×3, magnetic',
    amazon: 'GAN 356 magnetic 3x3', asin: 'B086PNKX2P', // GAN 356 M (Lite); amazon.com listing + desertcart, Dec 13 2026
    why: "GAN makes many of the cubes top speedcubers use. The 356 is its lower-priced line, and it feels noticeably more polished than a budget cube.",
    know: "You don't need it for a first cube. Spend the extra only once someone is solving often." },
];

// Second gear page: speed cubes for people who already solve on their own and want to get faster.
// Prices from SpeedCubeShop product and guide pages and the SpeedSolving community guide, checked Dec 22 2026.
const CHECKED_SPEED = 'December 22, 2026';
const SPEED_PRODUCTS = [
  { ...PRODUCTS.find(x => x.id === 'moyu_rs3m_v5'), badge: 'Best budget upgrade', bestFor: 'Anyone still solving on a toy-store or stiff cube', price: 'about $9 to $16',
    why: "It's the cube most cubers recommend when someone first gets serious. It turns fast, the magnets stop each turn cleanly, and many solvers keep using it well below a minute.",
    know: "If you already own one, a new cube in this price range won't make you much faster. Your next step is one of the cubes below." },
  { id: 'dayan_guhong_pro_plus_m', name: 'DaYan GuHong Pro+ M', badge: 'Quiet and soft', bestFor: 'Solvers who want a smooth, quieter cube on a budget', price: 'about $15 to $20', type: '3×3, magnetic',
    amazon: 'DaYan GuHong Pro+ M 3x3 magnetic',
    why: 'It has a soft, smooth feel and turns quietly, which many people like for long practice sessions. It uses magnets in the pieces and the core, so it stays stable when you turn fast.',
    know: 'It comes in more than one size and setup. The standard magnetic version is plenty for getting faster.' },
  { id: 'moyu_weilong_wrm', name: 'MoYu WeiLong WR M', badge: 'Best value MagLev', bestFor: 'Timed solvers who have outgrown a first cube', price: 'about $29', type: '3×3, magnetic, MagLev',
    amazon: 'MoYu WeiLong WRM magnetic 3x3',
    why: 'MoYu\'s WeiLong line is built for competition solving. MagLev uses magnets instead of springs inside the cube, which gives smooth, stable turns, and you can adjust how strong the magnets feel.',
    know: 'There are several versions with similar names. Any recent WR M is a big step up from a budget cube.' },
  { ...PRODUCTS.find(x => x.id === 'gan_356_m'), badge: 'All-around pick', bestFor: 'Solvers who want one polished cube for daily practice', price: 'about $30',
    why: "It's light, quick and adjustable, and GAN cubes are used by many top speedcubers. It suits timed solving and still feels friendly if you're still learning algorithms.",
    know: 'Pick this or the WeiLong above. Both are excellent at this price, and the difference is mostly how each one feels in your hands.' },
  { id: 'gan_11_pro', name: 'GAN 11 Pro', badge: 'Step up', bestFor: 'Experienced solvers who like to fine-tune their cube', price: 'about $40', type: '3×3, magnetic, core magnets',
    amazon: 'GAN 11 Pro magnetic 3x3',
    why: 'Core magnets help the layers line up again after a fast, sloppy turn, and you can adjust both magnet strength and tension.',
    know: "You don't need it to break one minute. It's worth it once you practice most days and know what feel you like." },
];
// PICTURES: Amazon only allows its product photos through its Creators API (needs 10 qualifying sales in 30 days),
// never downloaded, screenshotted or hot-linked. Until then each pick shows a drawn picture of its cube: inline SVG,
// no extra requests, about 1 KB each. `look`: n = cube size, stickers = black body with stickers (else stickerless),
// faces = [top, left, right] colors.
const LOOK = {
  moyu_rs3m_v5:        { n: 3, faces: ['W', 'G', 'R'] },
  rubiks_original_3x3: { n: 3, stickers: true, faces: ['W', 'R', 'B'] },
  yj_mgc_2x2:          { n: 2, faces: ['W', 'O', 'G'] },
  qiyi_m_pro:          { n: 3, faces: ['Y', 'B', 'O'] },
  gan_356_m:           { n: 3, faces: ['W', 'B', 'R'] },
  dayan_guhong_pro_plus_m: { n: 3, faces: ['W', 'R', 'G'] },
  moyu_weilong_wrm:    { n: 3, faces: ['Y', 'O', 'B'] },
  gan_11_pro:          { n: 3, faces: ['W', 'O', 'B'] },
};
[...PRODUCTS, ...SPEED_PRODUCTS].forEach(p => { p.look = LOOK[p.id]; });
const COLORS = { W: '#F5F5F2', Y: '#FFD500', R: '#D7262B', O: '#FF7A00', G: '#12A150', B: '#1B5FD6' };
// An isometric cube: top, left and right faces, each n×n. Left and right are shaded so the cube reads as 3D.
function cubeSymbol(id, look) {
  const n = look.n, f = v => +v.toFixed(1);
  const faces = [ // [origin, axis A, axis B, shade]
    [[11, 27.5], [39, -22.5], [39, 22.5], 0],
    [[11, 27.5], [39, 22.5], [0, 45], 0.14],
    [[50, 50], [39, -22.5], [0, 45], 0.28],
  ];
  const gap = look.stickers ? 0.09 : 0.035;
  let tiles = '';
  faces.forEach(([o, a, b, shade], k) => {
    const pts = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const q = [[i + gap, j + gap], [i + 1 - gap, j + gap], [i + 1 - gap, j + 1 - gap], [i + gap, j + 1 - gap]]
        .map(([u, v]) => f(o[0] + a[0] * u / n + b[0] * v / n) + ',' + f(o[1] + a[1] * u / n + b[1] * v / n));
      pts.push('M' + q.join('L') + 'Z');
    }
    const d = pts.join('');
    tiles += `<path d="${d}" fill="${COLORS[look.faces[k]]}"/>` + (shade ? `<path d="${d}" fill="#000" opacity="${shade}"/>` : '');
  });
  const body = look.stickers ? '#16181D' : '#2B2F38';
  return `<symbol id="cube-${id}" viewBox="0 0 100 100"><path d="M50 4L90 27V73L50 96L10 73V27Z" fill="${body}" stroke="${body}" stroke-width="3" stroke-linejoin="round"/>${tiles}</symbol>`;
}
// Each drawing is defined once per page and reused by the quick table and the pick card.
const cubeDefs = (list = PRODUCTS) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${list.map(p => cubeSymbol(p.id, p.look)).join('')}</svg>`;
const cubeSvg = p => `<svg viewBox="0 0 100 100"><use href="#cube-${p.id}"/></svg>`;

const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

const FAQ = [
  ["What's the easiest Rubik's cube for a beginner?", "A magnetic 3×3 speed cube, such as the MoYu RS3 M V5. It turns more easily than a classic cube, and the magnets help each layer stop in the right place, so fewer turns go wrong. For younger kids, a 2×2 is easier still."],
  ["Is a magnetic cube better for beginners?", "Usually, yes. The magnets give a gentle click at each quarter turn, which makes it easier to finish a turn cleanly. Magnetic cubes from MoYu and QiYi cost about $9 to $16 at US cube shops, so the upgrade costs little."],
  ["Is the original Rubik's Cube good for beginners?", "It works, and it makes a great gift, but it turns slower and stiffer than a speed cube. If the goal is learning to solve, a budget speed cube is easier on the hands."],
  ["Does Whewbiks work with speed cubes?", "Yes. Whewbiks works with any standard 3×3 or 2×2 cube with the usual six colors (white, yellow, red, orange, blue and green), including speed cubes, stickerless cubes and the classic Rubik's Cube."],
];

const SPEED_FAQ = [
  ['Does a more expensive cube make you faster?', 'A little, and mostly at the start. Going from a stiff cube to a budget magnetic cube helps the most. After that, practice and looking ahead matter far more than the cube.'],
  ['What is a MagLev cube?', 'A cube that uses magnets instead of springs inside, so the layers turn smoothly and steadily. The MoYu WeiLong WR M on this page is one.'],
  ['Should I lube a new speed cube?', 'Usually not. Most speed cubes come ready to use. If one feels scratchy later, one or two drops of silicone cube lube are enough.'],
  ['Does Whewbiks work with speed cubes?', 'Yes. Whewbiks works with any standard 3×3 or 2×2 cube with the usual six colors, including every cube on this page.'],
];

function card(p, n) {
  return `<section class="pick" id="${p.id.replace(/_/g, '-')}">
  <div class="pick-head"><div><p class="pick-badge">${n}. ${p.badge}</p>
  <h3>${p.name}</h3></div>
  ${buy(p, cubeSvg(p), 'pick_image', 'pick-img', ' tabindex="-1" aria-hidden="true"')}</div>
  <dl class="pick-facts"><div><dt>Best for</dt><dd>${p.bestFor}</dd></div><div><dt>Type</dt><dd>${p.type}</dd></div><div><dt>Typical price</dt><dd>${p.price}</dd></div></dl>
  <p><b>Why we like it:</b> ${p.why}</p>
  <p><b>Good to know:</b> ${p.know}</p>
  <div class="cta-row">${buy(p, 'See it on Amazon', 'pick_card')}</div>
</section>`;
}

const CSS = `<style>
.quick td:last-child{white-space:nowrap}
.quick .btn{padding:7px 12px;font-size:14px;border-radius:10px}
.pick{background:var(--card);border-radius:18px;box-shadow:var(--shadow);padding:18px 20px;margin:16px 0}
.pick h3{font-size:22px;letter-spacing:-.3px;margin:2px 0 10px}
.pick-head{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:6px}
.pick-img{flex:none;width:96px;height:96px;display:block;transition:transform .15s}
.pick-img:hover{transform:scale(1.05) rotate(-2deg)}
.pick-img svg,.qimg svg{width:100%;height:100%;display:block}
.qimg{float:left;width:44px;height:44px;margin:2px 10px 2px 0}
.qtxt{display:block;overflow:hidden}
.quick td:first-child{min-width:150px}
.pick-badge{margin:0;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.6px;color:var(--accent)}
.pick-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 12px}
.pick-facts div{background:var(--bg);border-radius:12px;padding:8px 12px}
.pick-facts dt{font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.4px}
.pick-facts dd{margin:2px 0 0;font-weight:600;font-size:15px}
.disclosure{font-size:15px}
.price-note{font-size:14px;color:var(--muted)}
@media (max-width:600px){.pick-img{width:76px;height:76px}.pick-facts{grid-template-columns:1fr 1fr}.pick-facts div:first-child{grid-column:1/-1}.quick th:nth-child(2),.quick td:nth-child(2){display:none}}
</style>
`;

const cta = `<div class="cta-box">
  <p><b>Already have a scrambled cube?</b> Whewbiks walks you back to solved, one turn at a time. Free, and no algorithms.</p>
  <div class="cta-row"><a class="btn primary" href="${SOLVE3}">Solve my 3×3 cube</a><a class="btn" href="${SOLVE2}">Solve my 2×2 cube</a></div>
</div>`;

const quickTable = list => `<h2>Quick picks</h2>
<table class="quick">
  <thead><tr><th>Cube</th><th>Best for</th><th>Typical price</th><th></th></tr></thead>
  <tbody>
${list.map(p => `    <tr><td><span class="qimg" aria-hidden="true">${cubeSvg(p)}</span><span class="qtxt"><a href="#${p.id.replace(/_/g, '-')}">${p.name}</a><br><small>${p.badge}</small></span></td><td>${p.bestFor}</td><td>${p.price}</td><td>${buy(p, 'Amazon', 'quick_table', 'btn')}</td></tr>`).join('\n')}
  </tbody>
</table>
`;

const PAGES = [{
  path: '/best-rubiks-cube-for-beginners/', nav: 'Best beginner cube', products: PRODUCTS, faq: FAQ,
  title: "Best Rubik's Cube for Beginners (2026): 5 Easy Picks | Whewbiks",
  desc: "The best Rubik's cube for beginners, kids and gifts: 5 easy-turning picks with typical prices, who each one suits, and what to skip. Picked by Whewbiks.",
  h1: "The best Rubik's cube for beginners",
  q: "Which Rubik's cube should a beginner buy?",
  answer: "For most beginners, the MoYu RS3 M V5: a smooth magnetic 3×3 that costs about $9 to $16 at US cube shops. For younger kids the YJ MGC 2×2 is an easier first win, and the original Rubik's Cube is the classic gift.",
  lead: "The right cube makes a first solve much easier. Here are five cubes that turn smoothly, cost little, and suit beginners, kids and gift buyers, plus the one thing that matters most when you choose.",
  body: () => `
${cubeDefs()}
${disclosureHtml()}
${quickTable(PRODUCTS)}
<p class="price-note">Typical prices are from US cube shops, checked ${CHECKED}. Prices change, so check the store for today's price.</p>

<h2>What matters in a first cube</h2>
<ul>
  <li><b>Smooth turning.</b> A stiff cube makes every turn a fight and turns get stuck halfway. This matters more than anything else.</li>
  <li><b>Magnets.</b> They help each layer stop in the right place. Nearly every good beginner cube has them now, and they don't cost much extra.</li>
  <li><b>Size.</b> A standard 3×3 speed cube is about 56 mm. Younger kids may find a 2×2 easier to hold.</li>
  <li><b>Price.</b> A great first cube costs about $10 to $16. The pricier flagship cubes are for people chasing seconds, not first solves.</li>
</ul>

<h2>Our picks</h2>
${PRODUCTS.map((p, i) => card(p, i + 1)).join('\n')}

${cta}

<h2>Which one should I get?</h2>
<ul>
  <li><b>Buying for a beginner of any age:</b> the ${P.moyu_rs3m_v5.name}.</li>
  <li><b>Buying a gift for someone who remembers the original:</b> the classic Rubik's Cube.</li>
  <li><b>Buying for a young child:</b> start with the ${P.yj_mgc_2x2.name}, then add a 3×3 later.</li>
  <li><b>They already solve and want something nicer:</b> the ${P.gan_356_m.name}, or see <a href="/best-speed-cube/">our speed cube picks for getting faster</a>.</li>
</ul>
<p>Whichever you pick, you don't need to memorize anything to solve it. When it gets scrambled, <a href="/reset-rubiks-cube/">Whewbiks resets it</a> in about 20 turns on a 3×3, or 11 or fewer on a <a href="/2x2-solver/">2×2</a>.</p>

<h2>Common questions</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/best-speed-cube/">Best speed cubes for getting faster</a> · <a href="/beginners/">Beginner's guide</a> · <a href="/rubiks-cube-for-parents/">For parents</a> · <a href="/rubiks-cube-for-kids/">For kids</a> · <a href="/how-to-solve-a-rubiks-cube/">How to solve a Rubik's cube</a></p>
`,
}, {
  path: '/best-speed-cube/', nav: 'Best speed cube', products: SPEED_PRODUCTS, faq: SPEED_FAQ,
  title: 'Best Speed Cube for Getting Faster (2026): 5 Picks | Whewbiks',
  desc: 'The best speed cube for getting faster at the Rubik\'s cube: 5 magnetic 3×3 picks from budget to step-up, with typical prices and who each one suits.',
  h1: 'The best speed cube for getting faster',
  q: 'Which speed cube should I buy to get faster?',
  answer: 'If you still use a stiff or toy-store cube, get a budget magnetic cube like the MoYu RS3 M V5, which costs about $9 to $16 at US cube shops. If you already have one and practice often, the MoYu WeiLong WR M or GAN 356 M at about $30 is the next real step up.',
  lead: 'You can already solve a cube and want your times to drop. A better cube helps most when turning, not looking, is what slows you down. Here are five magnetic 3×3 cubes, from a $10 upgrade to a cube for daily practice.',
  body: () => `
${cubeDefs(SPEED_PRODUCTS)}
${disclosureHtml()}
${quickTable(SPEED_PRODUCTS)}
<p class="price-note">Typical prices are from US cube shops, checked ${CHECKED_SPEED}. Prices change, so check the store for today's price.</p>

<h2>Will a better cube make me faster?</h2>
<p>Only up to a point. Most of the time in a slow solve goes to looking for the next piece, not to turning. A good magnetic cube removes the catches, lockups and overshot turns that cost you a second here and there. That's why the first upgrade, from a stiff cube to a budget speed cube, makes the biggest difference. After that, practice matters far more than price.</p>
<ul>
  <li><b>Still on a toy-store cube?</b> Any budget magnetic cube is a huge step up.</li>
  <li><b>Already have a budget speed cube?</b> Upgrade when you practice most days and know what feel you like.</li>
  <li><b>Breaking one minute?</b> You don't need a pricey cube. Our <a href="/blog/solve-rubiks-cube-under-a-minute/">one-minute time budget</a> shows where your seconds really go.</li>
</ul>

<h2>Our picks</h2>
${SPEED_PRODUCTS.map((p, i) => card(p, i + 1)).join('\n')}

<h2>What the words mean</h2>
<ul>
  <li><b>Magnetic (M).</b> Small magnets inside the pieces give a soft click at each quarter turn, so turns stop where they should.</li>
  <li><b>MagLev.</b> Magnets replace the springs inside the cube, for smoother, steadier turning.</li>
  <li><b>Core magnets.</b> Magnets in the center help the layers line up again after a fast turn.</li>
  <li><b>Tension and compression.</b> Settings that make a cube feel looser or tighter. Most cubes feel fine out of the box.</li>
</ul>

<h2>Keep it turning well</h2>
<p>A new speed cube usually comes ready to use. If it starts to feel scratchy after a few weeks, one or two drops of silicone cube lube fixes it. Our guide to <a href="/blog/rubiks-cube-stuck-hard-to-turn/">fixing a cube that's hard to turn</a> shows how.</p>

${cta}

<h2>Common questions</h2>
__FAQ__

<h2>Related</h2>
<p><a href="/best-rubiks-cube-for-beginners/">Best cube for beginners</a> · <a href="/blog/rubiks-cube-finger-tricks-r-u-r-u/">Finger tricks</a> · <a href="/blog/intuitive-f2l-for-beginners/">Intuitive F2L</a> · <a href="/blog/2-look-oll-for-beginners/">2-look OLL</a> · <a href="/blog/2-look-pll-last-layer-faster/">2-look PLL</a></p>
`,
}];


// Returns [[relativePath, html]] for every gear page.
function buildGear() {
  return PAGES.map(p => {
    const url = ORIGIN + p.path;
    L.checkAnswer(p.path, p.q, p.answer);
    const graph = [
      { '@type': 'WebPage', '@id': url + '#page', url, name: p.title, description: p.desc, isPartOf: { '@id': ORIGIN + '/#website' }, speakable: L.speakable },
      { '@type': 'ItemList', name: p.h1, itemListElement: p.products.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, url: url + '#' + x.id.replace(/_/g, '-') })) },
      L.faqLd(L.faqList(p.q, p.answer, p.faq)),
    ];
    const html = L.layout({ title: p.title, desc: p.desc, url, graph, active: p.path, crumbs: [[p.nav, url]],
      page: { page_type: 'gear', content_group: 'Gear' }, extraHead: CSS,
      main: `<h1>${p.h1}</h1>\n  ${L.answerHtml(p.q, p.answer)}\n  <p class="lead">${p.lead}</p>\n  ${p.body().replace('__FAQ__', L.faqHtml(p.faq, 'h3'))}` });
    return [p.path.replace(/^\//, '') + 'index.html', html];
  });
}

module.exports = { AFFILIATE, PRODUCTS, PAGES, buildGear };
