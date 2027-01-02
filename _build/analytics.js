/* whewbiks.com activity tracking. Built to /assets/analytics.js by build-site.js.
 * Pushes events to window.dataLayer for Google Tag Manager, which forwards them to GA4.
 * It watches the page from the outside (clicks, screen changes, messages), so the solver itself needs no edits
 * and a new solver build keeps working. Never send cube colors, camera frames or anything a visitor types:
 * the site promises those stay on the device. Only counts, labels and page paths go out.
 * Every language version of the site reports into the same GA4 property. The page's language goes out as
 * site_language with every event (pushed with the page facts by lib.js gtmHead), so reports can filter by it.
 * The solver is translated, so it is read through language-free data attributes (data-side, data-key, data-total,
 * data-i/data-n, data-turns/data-already), with the English texts as a fallback for older builds.
 */
(function () {
  'use strict';
  // Automated browsers (tests) and browsers opted out with ?notrack send nothing; see NO_TRACK in lib.js.
  if (window.whewbiksNoTrack) return;
  var dl = window.dataLayer = window.dataLayer || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var once = {};
  // Every event parameter used below. GTM's data layer remembers old values, so each push clears the ones it
  // doesn't set; otherwise a side number from one event would ride along on the next. Keep in sync with the
  // variables in gtm-container.json.
  var KEYS = ['cube_type', 'is_demo', 'start_mode', 'side_number', 'input_method', 'sides_scanned', 'sides_tapped',
    'check_source', 'issue_type', 'error_type', 'total_turns', 'turn_number', 'percent_complete', 'already_solved',
    'seconds_to_ready', 'seconds_turning', 'seconds_total', 'turn_reached', 'solver_screen', 'select_location',
    'help_topic', 'faq_question', 'cta_text', 'cta_location', 'link_text', 'link_location', 'link_url',
    'percent_scrolled', 'seconds_on_page', 'language_selected', 'affiliate_program', 'product_name'];
  function send(event, params) {
    var o = { event: event };
    KEYS.forEach(function (k) { o[k] = undefined; });
    for (var k in params) if (params[k] !== undefined && params[k] !== null && params[k] !== '') o[k] = params[k];
    dl.push(o);
  }
  function sendOnce(key, event, params) { if (once[key]) return; once[key] = 1; send(event, params); }
  var text = function (el) { return (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim().slice(0, 100); };
  var path = location.pathname;
  var isHome = /^\/([a-z]{2}\/)?(index\.html)?$/.test(path); // / and the language versions (/es/, /zh/...)

  // ---------- Site-wide: links and buttons ----------
  function linkArea(a) {
    if (a.closest('.site-head')) return a.closest('.topnav') ? 'top_nav' : 'header';
    if (a.closest('.foot-links')) return 'footer_nav';
    if (a.closest('.site-foot, footer')) return 'footer';
    if (a.closest('.crumbs')) return 'breadcrumb';
    if (a.closest('.tags')) return 'blog_filter';
    if (a.closest('.related')) return 'related_posts';
    if (a.closest('.post-list')) return 'post_list';
    if (a.closest('.seo-card, .seo-cards')) return 'audience_cards';
    if (a.closest('.cta-box')) {
      var boxes = Array.prototype.slice.call(document.querySelectorAll('article .cta-box'));
      var i = boxes.indexOf(a.closest('.cta-box'));
      return i < 0 ? 'cta_box' : (i === boxes.length - 1 ? 'cta_end_of_post' : 'cta_mid_post');
    }
    if (a.closest('article, .article, .seo')) return 'body';
    return 'other';
  }
  // Middle-clicks open a link in a new tab without a "click" event, so they go through the same handler.
  function onLink(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.closest('.lang-pick, .lang-suggest')) {
      send('language_select', { language_selected: a.getAttribute('data-lang') || undefined, link_location: a.closest('.lang-suggest') ? 'suggest_bar' : 'picker', link_url: a.getAttribute('href') });
      return;
    }
    var href = a.getAttribute('href') || '';
    var url;
    try { url = new URL(href, location.href); } catch (err) { return; }
    // Affiliate (store) links on gear pages, marked data-affiliate by gear.js. Only the program, product and
    // place on the page go out; GA4 enhanced measurement still logs the outbound click as well.
    if (a.hasAttribute('data-affiliate')) {
      send('affiliate_click', { affiliate_program: a.getAttribute('data-affiliate'), product_name: a.getAttribute('data-product') || undefined,
        link_location: a.getAttribute('data-location') || linkArea(a), link_text: text(a), link_url: url.hostname + url.pathname });
      return;
    }
    if (url.origin !== location.origin) return; // outbound links: GA4 enhanced measurement records these
    var area = linkArea(a);
    if (/^#(3x3|2x2)$/.test(url.hash) && url.pathname === '/') {
      send('solver_cta_click', { cta_text: text(a), cta_location: area, cube_type: url.hash.slice(1), link_url: url.pathname + url.hash });
    } else if (/\/feed\.xml$/.test(url.pathname)) {
      send('rss_click', { link_location: area });
    } else if (url.pathname !== location.pathname || !url.hash) {
      send('internal_link_click', { link_text: text(a.querySelector('h2, h3') || a), link_location: area, link_url: url.pathname });
    }
  }
  document.addEventListener('click', onLink, true);
  document.addEventListener('auxclick', onLink, true);

  // FAQ and help panels (<details>). "toggle" doesn't bubble, so listen in the capture phase.
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d || d.tagName !== 'DETAILS' || !d.open) return;
    var q = text(d.querySelector('summary'));
    if (d.closest('.faq')) send('faq_open', { faq_question: q });
    else if (d.classList.contains('help')) send('solver_help_open', { help_topic: q, cube_type: cubeType() });
  }, true);

  // ---------- Reading pages: scroll depth and finishing a post ----------
  if (!isHome) {
    var marks = [25, 50, 75, 90];
    var onScroll = function () {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      if (max <= 0) return;
      var pct = (h.scrollTop || document.body.scrollTop) / max * 100;
      marks.forEach(function (m) { if (pct >= m) sendOnce('scroll' + m, 'scroll_depth', { percent_scrolled: m }); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    var art = $('article');
    var endBox = art && art.querySelectorAll('.cta-box');
    endBox = endBox && endBox[endBox.length - 1];
    if (endBox && 'IntersectionObserver' in window) {
      var start = Date.now();
      new IntersectionObserver(function (es, ob) {
        if (es.some(function (x) { return x.isIntersecting; })) {
          send('article_complete', { seconds_on_page: Math.round((Date.now() - start) / 1000) });
          ob.disconnect();
        }
      }).observe(endBox);
    }
  }

  // ---------- The solver (home page only) ----------
  if (!document.getElementById('screen-start')) return;

  function cubeType() {
    try { if (window.__whew && window.__whew.type) return window.__whew.type() + 'x' + window.__whew.type(); } catch (err) {}
    var p = $('.pick-card.on');
    return p ? p.getAttribute('data-pick') + 'x' + p.getAttribute('data-pick') : undefined;
  }
  var run = { demo: false, mode: null, scannedSide: 0, sidesScanned: 0, sidesTapped: 0, total: 0, maxTurn: 0, t0: 0, solveT0: 0 };
  function base(extra) {
    var o = { cube_type: cubeType(), is_demo: run.demo ? 'yes' : 'no' };
    for (var k in extra) o[k] = extra[k];
    return o;
  }
  function sideNumber() {
    var sc = $('#side-count');
    if (sc && sc.getAttribute('data-side')) return +sc.getAttribute('data-side');
    var m = /Side (\d+) of (\d+)/.exec(text(sc)); return m ? +m[1] : undefined;
  }

  // Buttons, matched by id in the capture phase so this runs before the solver's own handlers change the page.
  var CLICK = {
    'go': function () { run.demo = false; run.mode = 'new'; run.t0 = Date.now(); send('solver_start', base({ start_mode: 'new' })); },
    'resume': function () { run.demo = false; run.mode = 'resume'; run.t0 = Date.now(); send('solver_start', base({ start_mode: 'resume' })); },
    'demo': function () { run.demo = true; run.mode = 'demo'; run.t0 = Date.now(); send('solver_start', base({ start_mode: 'demo' })); },
    'hold-std': function () { send('solver_hold_default', base()); },
    'hold-go': function () { send('solver_hold_confirmed', base()); },
    'scan-start': function () { send('scan_start', base({ side_number: sideNumber() })); },
    // A capture moves on to the next side by itself (no Next tap), so the side counts as done here.
    'scan-go': function () {
      var n = sideNumber();
      send('scan_capture', base({ side_number: n }));
      run.sidesScanned++; run.scannedSide = n;
      send('solver_side_complete', base({ side_number: n, input_method: 'camera' }));
    },
    // "Try the camera again" on the message shown when the camera didn't open.
    'scan-retry': function () { send('scan_start', base({ side_number: sideNumber() })); },
    'scan-stop': function () { send('scan_cancel', base({ side_number: sideNumber() })); },
    // A frozen camera reading thrown away to read the side again.
    'scan-again': function () { send('scan_retake', base({ side_number: sideNumber() })); },
    // "I turned it" on the guide between two sides (side_number: the side that comes next).
    'turn-done': function () { send('solver_side_turned', base({ side_number: sideNumber(), input_method: document.body.classList.contains('scanning') ? 'camera' : 'tap' })); },
    'scan-flip': function () { send('scan_switch_camera', base()); },
    'prev-side': function () { send('solver_previous_side', base({ side_number: sideNumber() })); },
    'undo': function () { send('solver_undo', base({ side_number: sideNumber() })); },
    'clear-side': function () { send('solver_clear_side', base({ side_number: sideNumber() })); },
    'next-side': function () {
      var n = sideNumber();
      // Side 6 scanned and then Next tapped: it was already counted as a camera side when it was captured.
      if (run.scannedSide !== n) { run.sidesTapped++; send('solver_side_complete', base({ side_number: n, input_method: 'tap' })); }
      run.scannedSide = 0;
      if (n === 6) {
        lastMsg = ''; // the same problem found again on a new check still counts
        send('solver_check_cube', base({ check_source: 'next_side', sides_scanned: run.sidesScanned, sides_tapped: run.sidesTapped }));
      }
    },
    'demo-solve': function () { lastMsg = ''; send('solver_check_cube', base({ check_source: 'demo_message' })); },
    'scan-solve': function () { lastMsg = ''; send('solver_check_cube', base({ check_source: 'scan_message' })); },
    // "Check again", offered on every side while a cube-check problem is open
    'recheck': function () { lastMsg = ''; send('solver_check_cube', base({ check_source: 'check_again', side_number: sideNumber() })); },
    // "Fix it for me" on a side that was copied with the cube held another way: turns it and checks again
    'turn-fix': function () { lastMsg = ''; send('solver_check_cube', base({ check_source: 'turned_side_fix', side_number: sideNumber() })); },
    // One corner of the real cube is twisted: the steps for twisting it back by hand, and "I twisted it"
    'twist-go': function () { lastMsg = ''; send('solver_help_open', base({ help_topic: 'twist_corner' })); },
    'twist-done': function () { lastMsg = ''; send('solver_check_cube', base({ check_source: 'twisted_corner_fix', side_number: sideNumber() })); },
    'r-go': function () { run.solveT0 = Date.now(); send('solve_turns_start', base({ total_turns: run.total })); },
    'm-back': function () { send('solve_turn_back', base()); },
    'm-again': function () { send('solve_turn_replay', base()); },
    'd-back': function () { send('solve_review_last_turn', base()); },
    'd-new': function () { run.demo = false; run.mode = 'again'; run.t0 = Date.now(); send('solver_start', base({ start_mode: 'solve_another' })); },
    're-enter': function () { send('solver_reenter_colors', base({ turn_reached: run.maxTurn, total_turns: run.total })); },
    'home': function () { send('solver_home', base()); },
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('button, a');
    if (!t) return;
    if (t.id && CLICK[t.id]) { if (!t.disabled) CLICK[t.id](); return; }
    // A color picked for a square while checking a camera reading (the color itself is not sent).
    if (t.closest('#scan-fix')) { send('scan_square_fixed', base({ side_number: sideNumber() })); return; }
    var pick = t.getAttribute('data-pick') || t.getAttribute('data-n');
    if (pick) send('solver_cube_select', { cube_type: pick + 'x' + pick, select_location: t.hasAttribute('data-pick') ? 'picker' : 'switch' });
  }, true);

  // Screen changes (the solver sets body[data-screen]).
  var lastScreen = document.body.getAttribute('data-screen');
  new MutationObserver(function () {
    var s = document.body.getAttribute('data-screen');
    if (s === lastScreen) return;
    lastScreen = s;
    send('solver_screen', base({ solver_screen: s }));
    if (s === 'solve') { run.maxTurn = 0; run.total = 0; }
  }).observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });

  // Messages under the color grid: what stopped someone, and camera problems.
  var KEYED = { missing_squares: ['solver_check_issue', 'missing_squares'], color_count: ['solver_check_issue', 'color_count'],
    impossible_piece: ['solver_check_issue', 'impossible_piece'], unsolvable_arrangement: ['solver_check_issue', 'unsolvable_arrangement'], side_turned: ['solver_check_issue', 'side_turned'], sides_swapped: ['solver_check_issue', 'sides_swapped'],
    camera_blocked: ['scan_error', 'camera_blocked'], no_camera: ['scan_error', 'no_camera'], camera_busy: ['scan_error', 'camera_busy'], scan_all_sides: ['scan_all_sides', null] };
  var MSG = [
    [/still gray/i, 'solver_check_issue', 'missing_squares'],
    [/color counts/i, 'solver_check_issue', 'color_count'],
    [/can.t all be right/i, 'solver_check_issue', 'impossible_piece'],
    [/so close/i, 'solver_check_issue', 'unsolvable_arrangement'],
    [/couldn.t use your camera/i, 'scan_error', 'camera_blocked'],
    [/couldn.t find a camera/i, 'scan_error', 'no_camera'],
    [/all 6 sides scanned/i, 'scan_all_sides', null],
  ];
  var pm = $('#paint-msg'), lastMsg = '', lastKey = '';
  if (pm) new MutationObserver(function () {
    if (pm.hidden) { lastMsg = ''; lastKey = ''; return; }
    var head = text(pm.querySelector('b')), key = pm.getAttribute('data-key');
    if (!head || head === lastMsg) return;
    // The color-count message updates live while someone fixes squares: going from "add up now" back to
    // "don't add up" isn't a new check, so it isn't counted again.
    var relive = key === 'color_count' && lastKey === 'count_fixed';
    lastMsg = head; lastKey = key || '';
    if (relive) return;
    if (key) {
      var k = KEYED[key];
      if (k) send(k[0], base(k[1] ? (k[0] === 'scan_error' ? { error_type: k[1] } : { issue_type: k[1] }) : {}));
      return;
    }
    for (var i = 0; i < MSG.length; i++) if (MSG[i][0].test(head)) {
      var p = MSG[i][2] ? (MSG[i][1] === 'scan_error' ? { error_type: MSG[i][2] } : { issue_type: MSG[i][2] }) : {};
      send(MSG[i][1], base(p));
      return;
    }
  }).observe(pm, { attributes: true, childList: true, subtree: true, characterData: true });

  // Camera problems have their own message, above the squares. Each showing counts (a retry can fail again).
  var cam = $('#cam-msg');
  if (cam) new MutationObserver(function () {
    var k = !cam.hidden && KEYED[cam.getAttribute('data-key')];
    if (k) send(k[0], base({ error_type: k[1] }));
  }).observe(cam, { attributes: true, attributeFilter: ['hidden'] });

  // The move card: solution ready, progress through the turns, solved.
  var mc = $('#move-card');
  if (mc) new MutationObserver(function () {
    var t = text(mc);
    var top = mc.querySelector('.move-top');
    var ready = top && top.getAttribute('data-total') ? [0, top.getAttribute('data-total')] : /(\d+) turns? to go/.exec(text(top));
    if (ready && !run.total) {
      run.total = +ready[1];
      send('solve_ready', base({ total_turns: run.total, seconds_to_ready: run.t0 ? Math.round((Date.now() - run.t0) / 1000) : undefined }));
      return;
    }
    var cm = mc.querySelector('.counter-main');
    var m = cm && cm.getAttribute('data-n') ? [0, cm.getAttribute('data-i'), cm.getAttribute('data-n')] : /Turn (\d+) of (\d+)/.exec(text(cm));
    if (m) {
      var i = +m[1], n = +m[2];
      run.total = n;
      if (!run.maxTurn) { if (!run.solveT0) run.solveT0 = Date.now(); }
      if (i > run.maxTurn) {
        [25, 50, 75].forEach(function (q) {
          if (run.maxTurn / n * 100 < q && i / n * 100 >= q) send('solve_progress', base({ percent_complete: q, turn_number: i, total_turns: n }));
        });
        run.maxTurn = i;
        // Reaching the last turn is not the same as finishing: the finish counts once "Done" is tapped, or (since 2026-12-16)
        // when the solver opens the finish screen by itself 7 seconds after the last turn has played.
        if (i === n) sendOnce('last' + (run.t0 || 0), 'solve_last_turn', base({ total_turns: n }));
      }
      return;
    }
    var cel = mc.querySelector('.celebrate');
    if (cel) {
      var key = 'done' + (run.t0 || 0);
      if (once[key]) return;
      once[key] = 1;
      var already = cel.getAttribute('data-already') ? cel.getAttribute('data-already') === 'yes' : /already a solved cube/i.test(t);
      var took = cel.getAttribute('data-turns') ? [0, cel.getAttribute('data-turns')] : /took (\d+) turns/.exec(t);
      send('solve_complete', base({
        total_turns: took ? +took[1] : (already ? 0 : run.total),
        already_solved: already ? 'yes' : 'no',
        seconds_turning: run.solveT0 ? Math.round((Date.now() - run.solveT0) / 1000) : undefined,
        seconds_total: run.t0 ? Math.round((Date.now() - run.t0) / 1000) : undefined,
        start_mode: run.mode || undefined,
      }));
      run.solveT0 = 0;
    }
  }).observe(mc, { childList: true, subtree: true });

  // A real finished solve: fired by the solver at the same moment it adds 1 to the public solve counter
  // (not the pretend cube, not a cube that was already solved). Mark solve_success as a key event in GA4.
  document.addEventListener('whewbiks:solved', function (e) {
    var d = e.detail || {};
    send('solve_success', { cube_type: d.cube || cubeType(), is_demo: 'no', already_solved: 'no', total_turns: d.turns,
      seconds_turning: run.solveT0 ? Math.round((Date.now() - run.solveT0) / 1000) : undefined,
      seconds_total: run.t0 ? Math.round((Date.now() - run.t0) / 1000) : undefined, start_mode: run.mode || undefined });
  });

  // The cube has its colors in another layout than usual (white opposite blue, say) and the solver adapted to it.
  document.addEventListener('whewbiks:layout', function () { send('solver_color_layout', base()); });

  // Back on the same turn after the phone reloaded the page mid-solve (since 2026-12-17 the solver remembers the turn).
  document.addEventListener('whewbiks:resumed', function (e) {
    var d = e.detail || {};
    run.maxTurn = d.turn || 0; run.total = d.turns || run.total; if (!run.solveT0) run.solveT0 = Date.now();
    send('solve_resumed', base({ turn_reached: d.turn, total_turns: d.turns }));
  });

  // Leaving mid-solve (phone locked, app switched, tab closed) before the finish screen: shows where people stop.
  // Once per solve run and turn, so locking the phone twice on the same turn counts once.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden' || lastScreen !== 'solve' || !run.maxTurn || !run.solveT0) return;
    sendOnce('left' + (run.t0 || 0) + '_' + run.maxTurn, 'solve_left_page', base({ turn_reached: run.maxTurn, total_turns: run.total }));
  });

  // Keyboard turns (arrow keys) count like the buttons.
  document.addEventListener('keydown', function (e) {
    if (lastScreen !== 'solve') return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') sendOnce('kbd', 'solve_keyboard_used', base());
  }, true);
})();
