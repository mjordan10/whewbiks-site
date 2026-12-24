// Applies the mobile fixes (Dec 24 2026) to a built solver page: _build/solver.html and _build/solver-i18n/*.html.
// Usage: node patch.js <file> <lang>
const fs = require('fs'), path = require('path');
const [file, lang] = process.argv.slice(2);
let h = fs.readFileSync(file, 'utf8');
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n-new.json'), 'utf8'));
function rep(from, to, label){
  const n = typeof from === 'string' ? h.split(from).length - 1 : (h.match(new RegExp(from.source, from.flags.includes('g') ? from.flags : from.flags + 'g')) || []).length;
  if(n !== 1) throw new Error(`${path.basename(file)}: ${label}: expected 1 match, found ${n}`);
  h = h.replace(from, to);
}

// ---------- CSS ----------
rep('.scan-grid i b{position:absolute;left:50%;top:50%;width:34%;height:34%;transform:translate(-50%,-50%);border-radius:50%;',
    '.scan-grid i b{position:absolute;left:50%;top:50%;width:50%;height:50%;transform:translate(-50%,-50%);border-radius:24%;', 'bigger live squares');
rep('/* ---------- Phones and small tablets ---------- */', `/* Camera: hold still, then check and fix the frozen reading */
.scan-hold{position:absolute;left:0;right:0;top:0;height:6px;background:rgba(255,255,255,.18);z-index:2;pointer-events:none}
.scan-hold i{display:block;height:100%;width:0;background:#8EE3D1;transition:width .11s linear}
.scan-view.review video{filter:brightness(.5) saturate(.6)}
.scan-view.review .scan-grid{pointer-events:auto}
.scan-view.review .scan-grid i{cursor:pointer;border-color:rgba(255,255,255,.55)}
.scan-view.review .scan-grid i b{width:84%;height:84%;border-radius:14%;box-shadow:0 0 0 2px rgba(0,0,0,.3), 0 2px 8px rgba(0,0,0,.45)}
.scan-view.review .scan-grid i.lock{cursor:default}
.scan-view.review .scan-grid i.sel{border:4px solid #FFD500;box-shadow:0 0 0 2px rgba(0,0,0,.5)}
.scan-view.review .scan-grid i.fixed b{box-shadow:0 0 0 3px #fff, 0 2px 8px rgba(0,0,0,.45)}
.scan-view.review .scan-hold, .scan-view.review .scan-face{display:none}
.scan-fix{display:flex;gap:6px;width:100%;max-width:420px}
.scan-fix button{flex:1 1 0;min-width:0;height:46px;border:0;border-radius:12px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.14);padding:0}
.scan-fix button.on{box-shadow:0 0 0 3px var(--ink)}
/* Between sides: which way to turn the whole cube (tapping and camera alike) */
.turn-card{width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:4px 4px 2px}
.turn-card .turn-saved{font-size:13px;font-weight:800;color:var(--accent);letter-spacing:.02em}
.turn-card .turn-steps{font-size:21px;line-height:1.3;color:var(--ink)}
.turn-card .turn-steps li{color:rgba(30,36,51,.32)}
.turn-card .turn-steps li.on{color:var(--ink)}
.turn-card .turn-stage{position:relative;width:100%;height:250px;flex:none;min-height:0}
.turn-card .turn-stage .scene{position:absolute;inset:0;height:auto;pointer-events:none}
.turn-card.mirror .turn-stage{transform:scaleX(-1)}
.turn-arrow{position:absolute;left:50%;top:50%;width:auto;height:100%;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;overflow:visible}
.turn-arrow g{opacity:0;transition:opacity .25s}
.turn-arrow g.on{opacity:1}
.turn-arrow path{fill:none;stroke:var(--accent);stroke-width:7;stroke-linecap:round}
.turn-arrow path.head{fill:var(--accent);stroke:none}
.turn-arrow text{fill:var(--accent);font-weight:800;font-size:22px;font-family:inherit}
.turn-card.mirror .turn-arrow text{transform:scaleX(-1);transform-box:fill-box;transform-origin:center}
.turn-card .turn-next{font-size:15px;line-height:1.45;color:var(--muted);max-width:30em}
.turn-card .turn-next .cname{color:var(--ink)}
.turn-card #turn-done{margin-top:6px}
body.turning #grid, body.turning .palette, body.turning .board-head, body.turning #scan-start, body.turning .paint-actions,
body.turning .scan-net, body.turning #scan-tip, body.turning .scan-actions, body.turning #scan-go, body.turning #scan-snap, body.turning .scan-fix{display:none!important}
/* ---------- Phones and small tablets ---------- */`, 'new css');
// phones: the turn button and the camera buttons sit in the bar at the bottom like Next; more room for the camera
rep('#hold-go, #next-side, #scan-go, #scan-turned, .solve-actions{position:fixed;', '#hold-go, #next-side, #scan-go, #scan-snap, #turn-done, .solve-actions{position:fixed;', 'pinned 1');
rep('#hold-go, #next-side, #scan-go, #scan-turned{left:12px;', '#hold-go, #next-side, #scan-go, #scan-snap, #turn-done{left:12px;', 'pinned 2');
rep('  body.scanning main{padding-bottom:84px!important}', `  body.scanning main, body.turning main{padding-bottom:84px!important}
  body.turning::after{height:calc(76px + env(safe-area-inset-bottom))!important}
  body.scanning .instr, body.turning .instr, body.scanning .workbench .thumbs, body.turning .workbench .thumbs{display:none}
  body.scanning .paint, body.turning .paint{padding-top:4px}
  .turn-card .turn-stage{height:clamp(170px, calc(100svh - 400px), 280px)}
  .turn-card .turn-steps{font-size:20px}
  /* the whole grid in view above the colors at the bottom, from the top of the page */
  .board-head{display:none}
  .instr{grid-template-columns:1fr 96px;padding:12px 14px}
  .instr .scene{height:100px}
  .instr h2{font-size:18px}
  .instr #instr-sub{font-size:13.5px;line-height:1.4}
  .scan-btn{padding:7px 12px;font-size:14.5px}`, 'phone scanning');
rep('  .grid{width:clamp(210px, calc(100svh - 480px), min(86vw, 340px));height:clamp(210px, calc(100svh - 480px), min(86vw, 340px));',
    '  .grid{width:clamp(180px, calc(100svh - 462px), min(86vw, 340px));height:clamp(180px, calc(100svh - 462px), min(86vw, 340px));', 'grid size');
rep('@media (max-width: 330px){', `@media (max-width: 860px) and (max-height: 600px){
  .instr #instr-sub{display:none}
  .instr .scene{height:84px}
  .chip .nm{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .chip{padding:6px 1px 4px}
  .grid{width:clamp(170px, calc(100svh - 400px), 300px);height:clamp(170px, calc(100svh - 400px), 300px)}
}
@media (max-width: 330px){`, 'short phones');
rep('  .scan-net{--v:clamp(200px, calc(100svh - 490px), min(calc(86vw - 42px), 320px));--e:30px;grid-template-rows:40px var(--v)}',
    '  .scan-net{--v:clamp(200px, calc(100svh - 340px), min(calc(100vw - 96px), 420px));--e:30px;grid-template-rows:40px var(--v)}', 'bigger camera');

// ---------- HTML (no text in these, so the same in every language) ----------
rep(/\n\s*<div class="scan-turn" id="scan-turn" hidden>[\s\S]*?<div class="turn-next" id="turn-next"><\/div>\n\s*<\/div>/, '', 'old turn overlay');
rep('<div class="scan-face" id="scan-face"></div>', '<div class="scan-face" id="scan-face"></div><div class="scan-hold" id="scan-hold" aria-hidden="true"><i></i></div>', 'hold bar');
rep(/(<p class="scan-tip" id="scan-tip">[\s\S]*?<\/p>)/, '$1\n            <div class="scan-fix" id="scan-fix" hidden></div>', 'fix row');
rep(/(<button class="btn small ghost" id="scan-stop">[\s\S]*?<\/button>)/, '<button class="btn small ghost" id="scan-again" hidden></button>\n              $1', 'scan again');
rep(/<button class="btn primary" id="scan-go" disabled>[\s\S]*?<\/button>/, '<button class="btn primary" id="scan-snap" disabled></button>\n            <button class="btn primary" id="scan-go" hidden></button>', 'scan buttons');
rep(/\n\s*<button class="btn primary" id="scan-turned" hidden>[\s\S]*?<\/button>/, '', 'old turned button');
const ARROW = `<svg class="turn-arrow" id="turn-arrow" viewBox="0 0 200 200" aria-hidden="true">`
  + `<g data-a="left"><path d="M152 166 Q100 192 56 170"/><path class="head" d="M40 160 L62 156 L54 178 Z"/></g>`
  + `<g data-a="tip"><path d="M168 46 Q198 96 172 140"/><path class="head" d="M164 158 L162 134 L182 144 Z"/></g>`
  + `<g data-a="tip2"><path d="M168 46 Q198 96 172 140"/><path class="head" d="M164 158 L162 134 L182 144 Z"/><text x="192" y="104">×2</text></g>`
  + `</svg>`;
rep('<div class="grid" id="grid"></div>', `<div class="turn-card" id="turn-card" hidden aria-live="polite">
            <div class="turn-saved" id="turn-saved"></div>
            <ol class="turn-steps" id="turn-steps"></ol>
            <div class="turn-stage"><div class="scene" id="cube-turn" aria-hidden="true"></div>${ARROW}</div>
            <div class="turn-next" id="turn-next"></div>
            <button class="btn primary" id="turn-done"></button>
          </div>
          <div class="grid" id="grid"></div>`, 'turn card');

// ---------- JS ----------
// 1. Every screen starts at the top, instantly.
rep("  window.scrollTo({top:0, behavior:'smooth'});\n  if(name === 'start') heroLoop();", "  toTop();\n  if(name === 'start') heroLoop();", 'show toTop');
rep('// While solving, both hands are on the cube:', `// Every new screen (and each new step of a side) starts at the top of the page. Instant, not smooth: on iPhones a
// smooth scroll that starts while the page changes height, or while a flick is still coasting, stops partway and left
// people mid-page, below the squares they had to fill in. iOS also ignores a scroll while the page is still coasting,
// so it's tried again for a moment after, unless the visitor touches the screen to scroll themselves.
function toTop(){
  const k = ++toTop.k, go = () => { if(k === toTop.k && (scrollX || scrollY)) window.scrollTo(0, 0); };
  go(); let f = 0;
  const again = () => { if(k !== toTop.k || ++f > 24) return; go(); requestAnimationFrame(again); };
  requestAnimationFrame(again); setTimeout(go, 400);
}
toTop.k = 0;
['touchstart', 'wheel'].forEach(ev => addEventListener(ev, () => { toTop.k++; }, {passive: true}));
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
// While solving, both hands are on the cube:`, 'toTop fn');
// 2. Hand-entered sides get the same turn guide as scanned ones.
rep("function goSide(i){\n  sideIdx = Math.max(0, Math.min(5, i));", "function goSide(i){\n  if(typeof Turn !== 'undefined') Turn.end();\n  turnedTo = -1;\n  sideIdx = Math.max(0, Math.min(5, i));", 'goSide ends turn');
rep("  $('#instr-title').innerHTML = s.title;\n  $('#instr-sub').textContent = s.sub;",
    "  // Once the turn guide has been followed, the title says what to do now, not the turn again.\n  $('#instr-title').innerHTML = turnedTo === sideIdx ? (s.front ? t('side3.4.t', {F: CHIP(s.front), T: CHIP(s.top)}) : t('side2.now.t')) : s.title;\n  $('#instr-sub').textContent = s.sub;", 'title after turn');
rep('let painting = false;', 'let painting = false;\nlet turnedTo = -1; // the side reached by following the turn guide (its title then says what to do now)', 'turnedTo');
rep("$('#next-side').onclick = () => { if(sideIdx < 5) { if(!issueOpen()) hideMsg(); goSide(sideIdx+1); } else checkAndSolve(); };",
`// The first time through, Next shows how to turn the whole cube to the next side before its squares come up.
$('#next-side').onclick = () => {
  if(sideIdx >= 5){ checkAndSolve(); return; }
  if(!issueOpen()) hideMsg();
  const from = sideIdx; goSide(from + 1);
  if(!isDemo && !Scan.active && PAINT_ORDER[from + 1].cells.some(i => !colors[i])){ Turn.show(from, from + 1); toTop(); }
};`, 'next side turn');
rep("  if(screen === 'paint'){\n    const k = e.key.toUpperCase();", "  if(screen === 'paint'){\n    if(Turn.on){ if(e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) $('#turn-done').click(); return; }\n    const k = e.key.toUpperCase();", 'enter on turn');
rep("(mqPhone.addEventListener ? mqPhone.addEventListener('change', placeThumbs) : mqPhone.addListener(placeThumbs)); placeThumbs();",
`(mqPhone.addEventListener ? mqPhone.addEventListener('change', placeThumbs) : mqPhone.addListener(placeThumbs)); placeThumbs();
// Phones: the colors and Next are pinned at the bottom of the screen. Size the squares so all of them fit above that,
// seen from the top of the page, whatever the phone and however long the side's instructions are.
function fitGrid(){
  const g = $('#grid');
  if(!mqPhone.matches || screen !== 'paint' || !g.offsetParent || getComputedStyle(palette).position !== 'fixed' || getComputedStyle(palette).display === 'none'){ g.style.width = g.style.height = ''; return; }
  const room = palette.getBoundingClientRect().top - (g.getBoundingClientRect().top + scrollY) - 12;
  const s = Math.round(Math.max(innerHeight < 600 ? 140 : 150, Math.min(room, innerWidth * 0.86, 340)));
  g.style.width = g.style.height = s + 'px';
}
addEventListener('resize', () => { if(screen === 'paint') fitGrid(); });`, 'fitGrid');
rep("  paintCube.state = colors.slice(); paintCube.paint();\n}", "  paintCube.state = colors.slice(); paintCube.paint();\n  fitGrid();\n}", 'renderPaint fits grid');
// 3. The new turn guide and camera flow replace the old camera module.
const start = h.indexOf('// ---------- Camera scan ----------'), end = h.indexOf('// ---------- Cubes-solved counter ----------');
if(start < 0 || end < start) throw new Error('camera module not found');
h = h.slice(0, start) + fs.readFileSync(path.join(__dirname, 'turn-scan.js'), 'utf8') + '\n' + h.slice(end);

// ---------- Texts ----------
function addKeys(prefix, dict){
  const re = new RegExp('^' + prefix.replace(/\./g, '\\.') + '(\\{.*\\});$', 'm');
  const m = h.match(re); if(!m) throw new Error('no ' + prefix);
  const D = JSON.parse(m[1]);
  Object.assign(D, dict);
  h = h.replace(re, () => prefix + JSON.stringify(D).replace(/</g, '\\u003c') + ';');
}
addKeys('window.WHEW_I18N_EN=', NEW.en);
if(lang !== 'en') addKeys('window.WHEW_I18N=', NEW[lang]);
fs.writeFileSync(file, h);
console.log('patched', file, h.length);
