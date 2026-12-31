# whewbiks.com build

The repo root is the live site (GitHub Pages, branch `main`, custom domain from `CNAME`). Every push to `main` publishes.
`_build/` holds the sources. It's blocked in robots.txt and never linked.

| Command | When |
|---|---|
| `node _build/build-blog.js` | After adding or editing a post in `_build/posts/`. Rebuilds /blog/, the audience pages, feed.xml and sitemap.xml. |
| `node _build/build-site.js` | After changing the solver (`_build/solver.html`), topic pages (`content.js`), shared layout (`lib.js`) or CSS. Rebuilds the home page, topic pages, 404, robots, icons and sitemap. Run build-blog.js after it. |

The solver itself is developed elsewhere (project files `whewbiks/src`, built with `build.js`). To ship a new solver, copy its built `dist/index.html` to `_build/solver.html` and `dist/i18n/*.html` to `_build/solver-i18n/`, then run both builds.

The mobile fixes of Dec 24, 2026 (turn guide, camera check-and-fix) are now in `whewbiks/src`, so a normal build has them. `_build/solver-patches/2026-12-24-mobile/` is kept only as history: don't run it on a new build.

## Languages
The solver page exists in the 10 most spoken languages (Ethnologue 2025) plus German: English at `/`, and `/zh/ /hi/ /es/ /ar/ /fr/ /bn/ /pt/ /ru/ /id/ /de/`. Guides and the blog stay English.
- Solver texts: `whewbiks/src/i18n/<code>.js` in project files (one key per text, English in `en.js`). A missing key falls back to English and the build warns. German keeps color names capitalized mid-sentence (nouns), see `low()` in app.js. Arabic is right to left (`dir="rtl"`); the cube, grids and camera view stay left to right.
- The page around the solver (title, description, the "Whew" line, how it works, FAQ, footer): `_build/i18n-home.js`. English stays in `build-site.js`.
- Picker, flags, the "view in your language?" bar and hreflang links: `_build/i18n.js`. The picker is plain links, on every page (solver header and the site header). Picking a language on the solver carries the visitor's place (side, or turn while solving) to the new page. Nothing redirects automatically.
- Every language version carries hreflang links to every language plus x-default (`/`), and its canonical points at itself. The sitemap lists the same alternates (`xhtml:link`) on each language page's entry. The sitemap step stops the build if a language page is missing, lacks the full set, or has another canonical. Guides, gear pages and the blog are English only, so they carry no hreflang.
- Analytics: all languages report into the same GA4 property. `site_language` is pushed with the page facts and sent with every event; picking a language sends `language_select` (language_selected, link_location: picker or suggest_bar). The solver is read through language-free data attributes, so its events fire the same in every language.
- New language: add `src/i18n/<code>.js` in the solver, add it to `LANGS` and `UI` in `i18n.js` (with a flag in `FLAGS`), and add its home text to `i18n-home.js`.

Never delete `CNAME` (whewbiks.com) or `.nojekyll`.

## Analytics (Google Tag Manager + GA4)
Every page loads Google Tag Manager, and GTM sends to GA4. Nothing is tagged until `GTM_ID` is set in `lib.js`.
- `lib.js` `GTM_ID`: the container ID (GTM-...). Set it and run both builds. The snippet goes in every page's head and body, along with a page-facts push (`page_type`, `content_group`, and for blog posts `blog_audience`, `post_slug`, `post_date`).
- `analytics.js` (built to `/assets/analytics.js`): pushes the site's activity to the dataLayer. It watches the page from outside (clicks by element id, the solver's `body[data-screen]`, the `#paint-msg` messages and the `#move-card`), so a new solver build keeps working as long as those ids and texts stay. If you rename one, update `analytics.js`.
- `make-gtm-container.js G-XXXXXXXXXX` writes `gtm-container.json`, the GTM setup to import (Admin > Import container > Merge): the Google tag on every page and two GA4 event tags with all the parameters.
- Our own visits don't count. A small script in every page's head (`NO_TRACK` in `lib.js`) sets `window.whewbiksNoTrack` for automated browsers (`navigator.webdriver`, headless user agents: every Playwright/Puppeteer test and screenshot) and for browsers that opened any page with `?notrack` (remembered in localStorage and a cookie; `?track` undoes it, and both show a short confirmation note). Then GTM never loads, `analytics.js` sends nothing and the solver's public solve counter doesn't count. To test tracking itself with Playwright, the browser must look like a person (no webdriver flag, normal user agent).
- Privacy: never push cube colors, camera frames or anything a visitor types. The site promises those stay on the device.

Events:
| Area | Events |
|---|---|
| Solver start | `solver_cube_select`, `solver_start` (start_mode: new, resume, demo, solve_another), `solver_screen`, `solver_hold_default`, `solver_hold_confirmed` |
| Entering colors | `solver_side_complete` (side_number, input_method: tap or camera), `solver_side_turned` ("I turned it" on the guide between sides; side_number is the next side, input_method), `solver_previous_side`, `solver_undo`, `solver_clear_side`, `solver_check_cube` (check_source: next_side, check_again, scan_message, demo_message, turned_side_fix when "Fix it for me" turned or swapped sides, or twisted_corner_fix when "I twisted it" was tapped after twisting a corner by hand), `solver_check_issue` (issue_type: missing_squares, color_count, impossible_piece, unsolvable_arrangement, side_turned for a side copied with the cube held another way, or sides_swapped for sides in each other's spots because the cube was turned the other way) |
| Camera | `scan_start` (also "Try the camera again"), `scan_capture` ("Looks right" on a checked reading: the side is saved), `scan_retake` ("Scan again" on a frozen reading), `scan_square_fixed` (a square's color changed while checking), `scan_cancel`, `scan_switch_camera`, `scan_error` (error_type: camera_blocked, no_camera, or camera_busy when another app holds it; read from `#cam-msg`), `scan_all_sides` |
| Solving | `solve_ready` (total_turns), `solve_turns_start`, `solve_progress` (25, 50, 75%), `solve_last_turn` (reached the final turn), `solve_left_page` (left or locked the phone mid-solve before finishing; turn_reached, total_turns), `solve_resumed` (the page reloaded mid-solve and the solver put the visitor back on the same turn; turn_reached, total_turns), `solve_turn_back`, `solve_turn_replay`, `solve_keyboard_used`, `solve_complete` (total_turns, seconds; also fires for demos and already-solved cubes), `solve_success` (real solves only, fired by the solver at the same moment as the public solve counter; total_turns, seconds), `solve_review_last_turn`, `solver_help_open` (help_topic; twist_corner is the "twist one corner by hand" steps), `solver_reenter_colors`, `solver_home` |
| Affiliate links | `affiliate_click` (affiliate_program, product_name, link_location: quick_table, pick_card or pick_image (the cube drawing) on gear pages, shop_box or inline in blog posts, link_text, link_url). Mark it as a key event in GA4. |
| Site and blog | `solver_cta_click` (cta_location: header, cta_mid_post, cta_end_of_post...), `internal_link_click` (link_location), `faq_open`, `scroll_depth` (25/50/75/90), `article_complete`, `rss_click`. GA4 enhanced measurement adds page views, outbound clicks and engagement time. |

Mark `solve_success` as the key event in GA4 (real solves). `solver_start` can be a second one.

## Gear pages (affiliate links)
Buying guides live in `_build/gear.js` (products, copy, pages) and are built by `build-site.js`. Two pages: `/best-rubiks-cube-for-beginners/` (first cubes, kids, gifts; in the top menu as "Best cubes") and `/best-speed-cube/` (for people who already solve and want to get faster; linked from the beginner page and from every `magnetic3` shop box). Put the Amazon Associates tracking ID in `AFFILIATE.amazonTag` and run both builds. While it's empty, links still go to Amazon without a tracking ID and carry `data-affiliate-placeholder`. Affiliate links are Amazon searches, so they never point at a sold-out listing. Never show Amazon prices (Amazon's rules allow only prices fetched live from its API); show typical cube-shop prices with the date checked. Keep the one-line disclosure at the top, gear links off kids pages, and the solver free of store links. The English solver's "All solved" screen has one line linking to the beginner gear page (our own page, not a store), added by `build-site.js` (search `done-gear`) so a new solver build keeps it; its clicks are `internal_link_click` with link_location `solver_done`.

## Answer-first pages (for search engines and AI answer tools)
Every guide, gear page, solver page (all languages) and blog post opens with a **Quick answer** box under the H1: the page's main question (`q`) and a direct answer (`answer`) of exactly two sentences. The same pair leads the page's FAQPage structured data, followed by the page's FAQ (`faq`), which is also shown on the page. The builds fail if `q` or `answer` is missing or the answer isn't two sentences. Helpers live in `lib.js` (`checkAnswer`, `answerHtml`, `faqList`, `faqLd`, `faqHtml`); the quick answers are also listed in `llms.txt`.
- Topic pages: `q`, `answer`, `faq` in `content.js`; put `__FAQ__` in the body where the questions go. Gear: `gear.js`. Solver pages: `HOME` in `build-site.js` and `q`, `label`, `answer`, `more` per language in `i18n-home.js`.
- Write the answer in the site's plain, friendly tone, and only state what the page itself says.

## IndexNow (instant pinging)
`indexnow.js` holds the IndexNow key; `build-site.js` publishes it as `/<key>.txt`. After every GitHub Pages deploy, `.github/workflows/indexnow.yml` runs `tools/indexnow-ping.js`, which sends the pages that changed since the previous deploy to `api.indexnow.org` (Bing, Yandex, Seznam, Naver, Yep). To resend everything: Actions > IndexNow ping > Run workflow, tick "all". Don't change the key unless it leaks into something it shouldn't; it is public by design.

## Writing a blog post
One file per post: `_build/posts/<slug>.html`. The format and rules are at the top of `build-blog.js`. The build fails loudly when a rule is broken.

- Audiences: `beginners` (first solve, no algorithms, use the solver), `parents` (reset a scrambled cube fast, kids' cubes, practical fixes), `intermediate` (can do the first two layers and wants a faster finish: last layer, 2-look OLL/PLL, finger tricks, look-ahead. Always say it's optional, because the solver needs no algorithms).
- 600 to 1,300 words, keyword-led title (70 characters or fewer), meta description of 110 to 165 characters, one H1 (from front matter, never in the body), short paragraphs, a step list where it fits, `<!--cta-->` mid-post, and links to 2 or 3 related posts and topic pages.
- One clear search intent per post. Before writing, read every existing post's title and keywords, and don't write a post that targets the same query or repeats the same advice. Pick a new angle or a new topic.
- Use "Rubik's" only descriptively. Never use "For Dummies".
- Accuracy matters. Any algorithm, recognition tip or cube fact must be correct. Check algorithms on a cube simulator before publishing (`_build/tools/cube_sim.py` has helpers).
- Every post needs `q` (its main question) and `answer` (exactly two sentences answering it directly) in the front matter, plus 2 to 4 `faq` entries the post itself answers. See the top of `build-blog.js`.
- Dates: `date` is the publish day (YYYY-MM-DD, America/Los_Angeles).

## Amazon affiliate links
Associate tag `whewbiks-20`. All of it lives in `shop.js`: the picks (each opens a tagged Amazon search), the box and inline link markup, and the rules. In a post, write `<a amz="lube">text</a>` for an inline link or `<!--shop:speed3,mini2-->` for a small box; the build adds the tag, `rel="sponsored nofollow"`, an "(Amazon)" mark and the required disclosure under the byline. The build fails on raw Amazon links, unknown picks, or prices and star ratings next to them. Never in the solver, on the home page, on the translated solver pages or on the kids pages.
- How many (raised Dec 29, 2026 at Michael's request): most posts should carry 1 to 3 inline links where the text already talks about something a reader could buy (a smoother cube, a 2×2, lube, a timer, stickers, a pouch), plus at most one box when shopping is part of the topic. The sentence has to be useful without the link. Look for a natural spot in every new post.
- Skip links when nothing for sale helps the reader. Today that's how a solver works, the almost-solved post, notation and piece types. Don't write a post just to carry links: Google sets no limit on affiliate links, but its spam policy targets thin affiliate pages with no original value.
- Competition entry fees go in `<span data-event-fee>`, because the build otherwise stops on any dollar amount near Amazon links.
- Intermediate posts get one `<!--shop:magnetic3,lube-->` box, placed right after a sentence on why a freely turning cube helps the skill in that post (for example, algorithms catching on a stiff cube). Its note links to the speed cube page, /best-speed-cube/. Parents posts keep using the kid picks where a purchase solves the problem.

## Topic ideas not yet covered
(Remove an idea once its post exists.)
(Dec 31, 2026: refilled. Compare each with the existing posts again before writing.)
- beginners: how to hold a cube (partly covered by the first-solve post, so it needs its own angle)
- beginners: 2×2, 3×3, 4×4 and up: how the sizes differ and which to try next
- parents: how long it takes a kid to learn to solve a cube from memory
- intermediate: one-handed solving, where to start
- intermediate: moving from a 3×3 to a 4×4 (centers, pairing edges, parity)
- beginners: mirror cubes and other odd shapes that solve like a 3×3 (what maps to what)
- beginners: picture and logo cubes, and why a center can end up turned after the colors are solved
- parents: a cube for a child who is color blind (telling squares apart; not the red and orange lighting mix-up post)
- parents: cubes for car trips, flights and waiting rooms (what to pack, quiet cubes, losing no pieces)
- intermediate: fewer cube rotations in the first two layers (inserting into back slots)
- intermediate: keyhole, the step between layer by layer and F2L
