# whewbiks.com build

The repo root is the live site (GitHub Pages, branch `main`, custom domain from `CNAME`). Every push to `main` publishes.
`_build/` holds the sources. It's blocked in robots.txt and never linked.

| Command | When |
|---|---|
| `node _build/build-blog.js` | After adding or editing a post in `_build/posts/`. Rebuilds /blog/, the audience pages, feed.xml and sitemap.xml. |
| `node _build/build-site.js` | After changing the solver (`_build/solver.html`), topic pages (`content.js`), shared layout (`lib.js`) or CSS. Rebuilds the home page, topic pages, 404, robots, icons and sitemap. Run build-blog.js after it. |

The solver itself is developed elsewhere (project files `whewbiks/src`, built with `build.js`). To ship a new solver, copy its built index.html to `_build/solver.html` and run both builds.

Never delete `CNAME` (whewbiks.com) or `.nojekyll`.

## Writing a blog post
One file per post: `_build/posts/<slug>.html`. The format and rules are at the top of `build-blog.js`. The build fails loudly when a rule is broken.

- Audiences: `beginners` (first solve, no algorithms, use the solver), `parents` (reset a scrambled cube fast, kids' cubes, practical fixes), `intermediate` (can do the first two layers and wants a faster finish: last layer, 2-look OLL/PLL, finger tricks, look-ahead. Always say it's optional, because the solver needs no algorithms).
- 600 to 1,300 words, keyword-led title (70 characters or fewer), meta description of 110 to 165 characters, one H1 (from front matter, never in the body), short paragraphs, a step list where it fits, `<!--cta-->` mid-post, and links to 2 or 3 related posts and topic pages.
- One clear search intent per post. Before writing, read every existing post's title and keywords, and don't write a post that targets the same query or repeats the same advice. Pick a new angle or a new topic.
- Use "Rubik's" only descriptively. Never use "For Dummies".
- Accuracy matters. Any algorithm, recognition tip or cube fact must be correct. Check algorithms on a cube simulator before publishing (`_build/tools/cube_sim.py` has helpers).
- Dates: `date` is the publish day (YYYY-MM-DD, America/Los_Angeles).

## Topic ideas not yet covered
(Remove an idea once its post exists.)
- intermediate: finger tricks for R U R' U', look-ahead for F2L, intuitive F2L basics, cross on the bottom, full PLL vs 2-look, getting under 1 minute
- beginners: notation explained in plain words, how to hold a cube, solving a 2x2 for the first time, how a cube solver works, cube terms glossary
- parents: best first cube by age, cube care (lube, tension, cleaning), cube stuck or hard to turn, cubes as gifts, cube activities for classrooms and parties, what to do with a popped piece
