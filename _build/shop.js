// Amazon affiliate links (Amazon Associates, tag whewbiks-20). Used by build-blog.js.
//
// In a post body:
//   <a amz="lube">silicone cube lube</a>   inline link; the build adds the tagged URL, rel, target and an "(Amazon)" mark
//   <!--shop:speed3,mini2-->                a small "what to look for" box listing those picks
// A post with any Amazon link gets the required disclosure under its byline automatically.
//
// Rules (Amazon Associates Operating Agreement + Program Policies, checked 2026-12-13):
// - The disclosure "As an Amazon Associate I earn from qualifying purchases." must be clear and visible on any page
//   with a link. The build does this; never remove it.
// - Links go straight to amazon.com with our tag. No shorteners, redirects or cloaking.
// - Never type Amazon prices, star ratings or review counts into the site. They change, and showing them is only
//   allowed through Amazon's API. Say "compare current prices on Amazon" instead.
// - Links only on the web pages: not in the RSS feed, emails or anything printed.
// - Only suggest things that solve the reader's problem, in a sentence that is useful without the link.
//   Never in the solver, on the home page, on the translated solver pages or on the kids pages.
// - Most posts have 1 to 3 inline links where the text already talks about that item, plus at most one box.
//   A post where nothing for sale helps the reader (how a solver works, notation, piece types) gets none.
// - Google sets no limit on affiliate links, but it demotes pages that exist mainly to carry them (spam policy, "thin
//   affiliation") and wants paid links marked rel="sponsored", which the build does. Checked 2026-12-29.
// - Intermediate posts: one <!--shop:magnetic3,lube--> box, right after a sentence on why a freely turning cube helps
//   that skill. Its note links to /best-speed-cube/.
// Links open an Amazon search, not one product page: a product page can sell out or change, a search can't break,
// and Amazon credits purchases made after the click either way.
const TAG = 'whewbiks-20';
const amazonUrl = q => `https://www.amazon.com/s?k=${encodeURIComponent(q).replace(/%20/g, '+')}&tag=${TAG}`;

// key: [label in boxes, one-line why, Amazon search]
const PICKS = {
  speed3: ['Stickerless 3×3 speed cube', 'Turns smoothly for small hands, has nothing to peel and costs about the same as a toy cube. MoYu, QiYi and GAN all make good budget ones.', 'stickerless 3x3 speed cube'],
  mini2: ['Stickerless 2×2 mini cube', 'Only 8 pieces and easy to hold. A great first cube for kids under about 7.', '2x2 speed cube stickerless'],
  lube: ['Silicone cube lube', 'Made for cube plastic. One or two drops fix a scratchy cube, and a small bottle lasts years.', 'speed cube lube silicone'],
  classic: ["Classic stickered Rubik's Cube", 'The original look, if the cube is a gift and that matters.', "Rubik's Cube 3x3 original"],
  magnetic3: ['Magnetic 3×3 speed cube', 'If you still solve on a stiff or toy-store cube, a budget magnetic speed cube stops cleanly at each quarter turn, so fewer turns catch or overshoot.', 'magnetic 3x3 speed cube'],
  cube4: ['4×4 speed cube', 'The next size up from a 3×3. One that turns smoothly makes wide turns much easier to line up.', '4x4 speed cube magnetic'],
  timer: ['Touch-pad cube timer', 'Starts when your hands lift and stops when they come back down, much like the ones used at competitions.', 'speed cube timer stackmat'],
  stickers: ['Replacement cube stickers', 'For a stickered cube whose colors have faded, torn or been moved. Check your cube\'s size first.', '3x3 speed cube replacement stickers'],
  bag: ['Cube pouch', 'Keeps lunchbox crumbs and sandbox grit out of the gaps.', 'speed cube bag pouch'],
  sensory: ["Rubik's Sensory Cube", 'A 3×3 with a different raised shape for each color, so it can be read by touch as well as by sight.', "Rubik's Sensory Cube 3x3"],
  giftset: ['Speed cube gift set', 'A 2×2, 3×3 and a few fun shapes in one box. Good for siblings or a classroom.', 'speed cube set 2x2 3x3 4x4'],
};

// data-affiliate/data-product/data-location are what analytics.js sends as affiliate_click (same as gear.js links).
const ATTRS = (key, where) => `href="${amazonUrl(PICKS[key][2])}" rel="sponsored nofollow noopener" target="_blank" data-amz="${key}" data-affiliate="amazon" data-product="${key}" data-location="${where}"`;
const MARK = ' <small class="amz-mark">(Amazon)</small>';
const DISCLOSURE = '<p class="aff-note">This page has Amazon links. As an Amazon Associate I earn from qualifying purchases. It never changes what you pay, and the solver stays free.</p>';

function box(keys) {
  return `<aside class="shop-box" aria-label="Shopping suggestions">
  <p class="shop-h"><b>If you're shopping</b></p>
  <ul>${keys.map(k => `<li><a ${ATTRS(k, 'shop_box')}>${PICKS[k][0]}</a>${MARK}<br><span>${PICKS[k][1]}</span></li>`).join('')}</ul>
  <p class="shop-note">Each link opens an Amazon search, so you can compare current prices and reviews. For specific models, see ${keys.includes('magnetic3') ? '<a href="/best-speed-cube/">our speed cube picks for getting faster</a>' : '<a href="/best-rubiks-cube-for-beginners/">our beginner cube picks</a>'}.</p>
</aside>`;
}

// Returns { html, used, errors }. used = true when the page now has Amazon links (needs the disclosure).
function render(body) {
  const errors = [];
  let used = false;
  const check = k => { if (!PICKS[k]) errors.push(`unknown Amazon pick "${k}" (known: ${Object.keys(PICKS).join(', ')})`); return !!PICKS[k]; };
  let html = body.replace(/<!--shop:([a-z0-9,\s]+)-->/g, (m, list) => {
    const keys = list.split(',').map(s => s.trim()).filter(Boolean);
    if (!keys.every(check)) return '';
    used = true;
    return box(keys);
  });
  html = html.replace(/<a amz="([a-z0-9]+)">([\s\S]*?)<\/a>/g, (m, k, text) => {
    if (!check(k)) return text;
    used = true;
    return `<a ${ATTRS(k, 'inline')}>${text}</a>${MARK}`;
  });
  if (/href="[^"]*(amazon\.|amzn\.)/i.test(html.replace(/<a [^>]*data-amz="[^"]*"[^>]*>/g, '')))
    errors.push('raw Amazon link: use <a amz="key"> or <!--shop:key--> so it gets the tag, rel and disclosure');
  // Competition entry fees aren't product prices: wrap those in <span data-event-fee>. Never use it for anything on sale.
  const priced = html.replace(/<span data-event-fee>[^<]*<\/span>/g, '');
  if (/\$\s?\d|★|stars? rating/i.test(priced) && used) errors.push('looks like a price or star rating next to Amazon links; Amazon only allows those through its API');
  return { html, used, errors };
}

module.exports = { TAG, PICKS, amazonUrl, render, DISCLOSURE };
