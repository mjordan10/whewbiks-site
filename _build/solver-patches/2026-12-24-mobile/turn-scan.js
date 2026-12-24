// ---------- Between sides: which way to turn the whole cube ----------
// Shown after each side, tapped in or scanned: a cube that turns the way your hands should, an arrow, the
// steps in words and what faces you after. Nothing moves on until "I turned it", so the cube in your hands and
// the next side on screen can't get out of step.
const Turn = (() => {
  const card = $('#turn-card'), btn = $('#turn-done'), arrow = $('#turn-arrow');
  let tok = 0, cube = null, on = false, opts = {};
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function plan(from, to, mirror){
    const A = PAINT_ORDER[from], B = PAINT_ORDER[to], P0 = PAINT_ORDER[0].pose;
    // With a selfie camera or webcam the side being read points away from you, so moves are named by the camera.
    const left = t(mirror ? 'turnp.leftM' : 'turnp.left'), tip = t(mirror ? 'turnp.tipM' : 'turnp.tip');
    if(to === from + 1 && to <= 3) return { steps: [left], poses: [A.pose, B.pose], arrows: ['left'] };
    if(to === 4 && from === 3) return { steps: [t(mirror ? 'turnp.onceMoreM' : 'turnp.onceMore'), tip], poses: [A.pose, P0, B.pose], arrows: ['left', 'tip'] };
    if(to === 5 && from === 4) return { steps: [t(mirror ? 'turnp.twiceM' : 'turnp.twice')], poses: [A.pose, roundM(mul(rotM(0,180), P0)), B.pose], arrows: ['tip2'] };
    return { steps: [t('turnp.next')], poses: [A.pose, B.pose], arrows: [null] };
  }
  const setArrow = a => $$('g', arrow).forEach(g => g.classList.toggle('on', g.dataset.a === a));
  async function play(p, k){
    const lis = $$('li', $('#turn-steps')), multi = lis.length > 1;
    while(k === tok){
      cube.cube.style.transition = 'none'; cube.setView({pose: p.poses[0]});
      if(multi) lis.forEach(li => li.classList.remove('on'));
      setArrow(p.arrows[0]);
      await wait(900);
      for(let i = 1; i < p.poses.length; i++){
        if(k !== tok) return;
        if(multi) lis.forEach((li, j) => li.classList.toggle('on', j === Math.min(i - 1, lis.length - 1)));
        setArrow(p.arrows[Math.min(i - 1, p.arrows.length - 1)]);
        cube.cube.style.transition = ''; cube.setView({pose: p.poses[i]});
        await wait(1300);
      }
      if(k !== tok) return;
      if(multi) lis.forEach(li => li.classList.add('on'));
      setArrow(null);
      await wait(1300);
    }
  }
  // o.camera: the side was scanned (moves are named by the camera, the button says Scan); o.mirror: selfie camera.
  // o.onDone runs after "I turned it".
  function show(from, to, o){
    opts = o || {};
    const mirror = !!opts.mirror, p = plan(from, to, mirror), B = PAINT_ORDER[to];
    on = true; const k = ++tok;
    document.body.classList.add('turning');
    card.classList.toggle('mirror', mirror);
    $('#turn-saved').textContent = t('turnp.saved', {n: from + 1});
    const ol = $('#turn-steps');
    ol.classList.toggle('multi', p.steps.length > 1);
    ol.innerHTML = p.steps.map(x => `<li class="on">${x}</li>`).join('');
    let next;
    if(B.front){
      const v = {f: CHIP(B.front), t: CHIP(B.top), r: CHIP(colorAt(B.pose, [1,0,0]))};
      next = opts.camera ? t(mirror ? 'turnp.thenL' : 'turnp.thenR', v) : t('turnp.thenYou', v);
    } else next = opts.camera ? (to <= 3 ? t('scan.keepSame') : t('turnp.follow')) : B.sub;
    $('#turn-next').innerHTML = next;
    btn.textContent = t(opts.camera ? 'turnp.turnedBtn' : 'turnp.turnedBtnTap', {n: to + 1});
    card.hidden = false;
    if(!cube) cube = new Cube3D($('#cube-turn'), {pitch: 24, yaw: -34, n: N});
    else if(cube.n !== N) cube.build(N);
    cube.resize(); cube.state = colors.slice(); cube.paint();
    play(p, k);
  }
  function end(){
    if(!on) return;
    on = false; tok++; card.hidden = true; setArrow(null);
    document.body.classList.remove('turning');
  }
  btn.onclick = () => { const cb = opts.onDone; end(); opts = {}; turnedTo = sideIdx; renderPaint(); toTop(); if(cb) cb(); };
  return { show, end, get on(){ return on; } };
})();

// ---------- Camera scan ----------
// Reads each side's colors from the phone or webcam camera. Frames are read on this device only and are
// never uploaded or stored. Works for any N×N cube: the overlay grid and the cells follow N.
// Live: the squares show the color most of the last few frames agree on, so they don't flicker. Once the reading
// has held still for about a second (or "Use these colors" is tapped), the picture freezes so the visitor can
// check it against the cube and tap any square to fix it. Only "Looks right" saves the side and moves on.
const Scan = (() => {
  const view = $('#scan-view'), video = $('#scan-video'), sgrid = $('#scan-grid'), tip = $('#scan-tip');
  const cv = document.createElement('canvas'), SZ = 192; cv.width = cv.height = SZ;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const can = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  let stream = null, timer = null, facing = 'environment', mirror = false, hist = [], live = null;
  const net = $('#scan-net'), snapBtn = $('#scan-snap'), goBtn = $('#scan-go'), againBtn = $('#scan-again'), fix = $('#scan-fix'), holdBar = $('#scan-hold i');
  // mode: 'live' reads the camera, 'review' holds a frozen reading for checking. offCenter: frames in a row whose
  // middle square reads as another color than this side's center. steady: frames in a row with the same reading.
  // cool: frames to wait before a reading can freeze again (after "Scan again").
  let mode = 'live', offCenter = 0, tipKey = '', steady = 0, lastKey = '', cool = 0, review = null, sel = -1, votes = [], shown = [];
  const STEADY = 9; // 9 frames, 110 ms apart: about a second
  // What we read for each scanned square (by facelet index): its camera color. Centers on a 3×3 are anchors.
  // pinned: squares the visitor fixed by hand while checking, which the final cross-check leaves alone.
  const data = {}, anchors = {}, pinned = new Set();
  let gain = null;
  // lg: the light correction in use. A 3×3 gets it from its white center. A 2×2 has no centers, so it is
  // worked out from the whitest squares read so far (this frame included), once any of them look white.
  let lg = null;
  const setLight = () => { lg = N === 3 ? gain : ColorScan.lightGain(Object.values(data).concat(live ? live.map(s => s.rgb) : [])); };
  // The camera image is the side as you see it; a mirrored preview shows column c at N-1-c (the same both ways).
  const flipK = k => mirror ? Math.floor(k / N) * N + (N - 1 - k % N) : k;

  function buildOverlay(){
    sgrid.style.gridTemplateColumns = sgrid.style.gridTemplateRows = `repeat(${N},1fr)`;
    sgrid.innerHTML = Array.from({length: E.NN}, (_, k) => `<i class="${k === CK() ? 'lock' : ''}" data-d="${k}"><b></b></i>`).join('');
    // the expected center shows right away, before the camera has read anything
    const side = PAINT_ORDER[sideIdx];
    if(N === 3 && side && side.front) $('b', sgrid.children[CK()]).style.background = COLORS[side.front].hex;
  }

  // ----- Around the camera view: the edge of the top side and the right side, as on the real cube -----
  const rnd = v => v.map(x => Math.round(x) || 0);
  // Facelets of the top side's row and the right side's column that touch the side facing the camera.
  function edgeCells(P){
    const Pt = tr(P), up = rnd(mulv(Pt, [0,1,0])), rt = rnd(mulv(Pt, [1,0,0])), top = [], right = [];
    for(let c = 0; c < N; c++) top.push(E.at(rnd(mulv(Pt, [coord(c), 1, 1])), up));
    for(let r = 0; r < N; r++) right.push(E.at(rnd(mulv(Pt, [1, -coord(r), 1])), rt));
    return {top, right};
  }
  const rightColor = s => N === 3 ? colorAt(s.pose, [1,0,0]) : null;
  const sideWord = () => mirror ? 'left' : 'right'; // a mirrored preview shows the cube's right side on the left (a key: scan.left / scan.right)
  function renderEdges(){
    const s = PAINT_ORDER[sideIdx]; if(!s) return;
    const {top, right} = edgeCells(s.pose);
    const st = i => { const c = colors[i]; return c ? `<i style="background:${COLORS[c].hex}"></i>` : '<i class="q"></i>'; };
    const tr_ = $('#scan-top-row'), rr = $('#scan-right-row');
    tr_.style.gridTemplateColumns = `repeat(${N},1fr)`; rr.style.gridTemplateRows = `repeat(${N},1fr)`;
    tr_.innerHTML = (mirror ? top.slice().reverse() : top).map(st).join('');
    rr.innerHTML = right.map(st).join('');
    const rc = rightColor(s);
    $('#scan-top-lab').innerHTML = s.top ? `${t('scan.top')}${chip(s.top)}` : t('scan.top');
    $('#scan-right-lab').innerHTML = rc ? `${t('scan.' + sideWord())}${chip(rc)}` : t('scan.' + sideWord());
    $('#scan-face').innerHTML = s.front ? t('scan.faces', {c: chip(s.front)}) : t('scan.facesN', {n: sideIdx + 1});
    net.classList.toggle('mirror', mirror);
    tipKey = '';
  }
  function setTip(key, html, warn){
    if(key === tipKey) return; tipKey = key;
    tip.innerHTML = html; tip.classList.toggle('warn', !!warn);
  }
  function normalTip(){
    const s = PAINT_ORDER[sideIdx], rc = rightColor(s);
    setTip('n' + sideIdx + mirror, (s.top && rc
      ? t(mirror ? 'scan.keepL' : 'scan.keepR', {t: chip(s.top), r: chip(rc)}) + SP_
      : t('scan.keepSame') + SP_) + t('scan.steadyTip'));
  }

  // Back to reading the camera: after a turn, "Scan again", or a new side.
  function relive(){
    mode = 'live'; review = null; sel = -1; fix.hidden = true; view.classList.remove('review');
    $$('i', sgrid).forEach(el => { el.removeAttribute('role'); el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); el.classList.remove('sel', 'fixed'); });
    hist = []; live = null; votes = []; shown = []; steady = 0; lastKey = ''; offCenter = 0; tipKey = '';
    holdBar.style.width = '0';
    snapBtn.hidden = false; snapBtn.disabled = true; goBtn.hidden = true; againBtn.hidden = true;
    if(stream){ const p = video.play(); if(p && p.catch) p.catch(() => {}); }
  }
  // Called whenever the side changes (Next, a side's picture, or after a scan).
  function sideChanged(){
    if(!document.body.classList.contains('scanning')) return;
    relive(); buildOverlay(); renderEdges(); normalTip();
  }
  async function start(){
    if(!can){ toast(t('scan.noBrowser')); return; }
    Turn.end();
    document.body.classList.add('scanning');
    $('#scan').hidden = false; $('#scan-wait').hidden = false; $('#scan-wait').textContent = t('scan.opening');
    relive(); buildOverlay(); renderEdges(); normalTip();
    toTop();
    try{
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    }catch(e){
      stop();
      const blocked = e && e.name === 'NotAllowedError';
      msg('warn', t(blocked ? 'scan.blocked' : 'scan.noCamera'), blocked ? 'camera_blocked' : 'no_camera');
      return;
    }
    if(!document.body.classList.contains('scanning')){ stream.getTracks().forEach(t => t.stop()); stream = null; return; }
    const st = stream.getVideoTracks()[0].getSettings ? stream.getVideoTracks()[0].getSettings() : {};
    mirror = st.facingMode ? st.facingMode === 'user' : !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    view.classList.toggle('mirror', mirror);
    renderEdges(); normalTip();
    video.srcObject = stream;
    try{ await video.play(); }catch(e){}
    $('#scan-wait').hidden = true;
    navigator.mediaDevices.enumerateDevices && navigator.mediaDevices.enumerateDevices().then(d => { $('#scan-flip').hidden = d.filter(x => x.kind === 'videoinput').length < 2; }).catch(() => {});
    clearInterval(timer); timer = setInterval(tick, 110);
  }
  function stop(){
    clearInterval(timer); timer = null; Turn.end();
    if(stream){ stream.getTracks().forEach(t => t.stop()); stream = null; }
    relive();
    video.srcObject = null;
    document.body.classList.remove('scanning');
    $('#scan').hidden = true;
    if(screen === 'paint') fitGrid();
  }
  function reset(){ for(const k in data) delete data[k]; for(const k in anchors) delete anchors[k]; pinned.clear(); gain = lg = null; }

  // Reference colors for this cube so far.
  function refs(){
    const a = {}, smp = [];
    Object.keys(anchors).forEach(c => a[c] = anchors[c].map(p => ColorScan.labG(p, lg)));
    for(const k in data) if(colors[k] && !isAnchor(+k)) smp.push({ lab: ColorScan.labG(data[k], lg), c: colors[k] });
    return ColorScan.refsFrom(a, smp);
  }
  const isAnchor = idx => N === 3 && PAINT_ORDER.some(s => s.cells[CK()] === idx);
  // the color most of the recent frames agree on
  const vote = v => { const n = {}; let best = v[v.length - 1]; for(const c of v){ n[c] = (n[c] || 0) + 1; if(n[c] > n[best]) best = c; } return best; };

  function tick(){
    if(!video.videoWidth || mode !== 'live' || Turn.on) return;
    const vw = video.videoWidth, vh = video.videoHeight, m = Math.min(vw, vh);
    ctx.drawImage(video, (vw - m) / 2, (vh - m) / 2, m, m, 0, 0, SZ, SZ);
    const img = ctx.getImageData(0, 0, SZ, SZ).data;
    // The overlay sits at 10% inset with 4% gaps (in units of the inner box). Read the middle 45% of each square.
    const inner = SZ * 0.8, gap = inner * 0.04, cell = (inner - gap * (N - 1)) / N, patch = cell * 0.45;
    const frame = [];
    for(let r = 0; r < N; r++) for(let c = 0; c < N; c++){
      const x = SZ * 0.1 + c * (cell + gap) + (cell - patch) / 2, y = SZ * 0.1 + r * (cell + gap) + (cell - patch) / 2;
      frame.push(ColorScan.samplePatch(img, SZ, x, y, patch));
    }
    hist.push(frame); if(hist.length > 5) hist.shift();
    // Average the last few frames so a shaky hand doesn't matter.
    live = frame.map((_, k) => {
      const rgb = [0,1,2].map(ch => hist.reduce((t, f) => t + f[k].rgb[ch], 0) / hist.length);
      return { rgb, glare: hist.reduce((t, f) => t + f[k].glare, 0) / hist.length };
    });
    setLight();
    const R = refs(), side = PAINT_ORDER[sideIdx];
    const cells = $$('i', sgrid);
    let glare = 0;
    live.forEach((s, k) => {
      const guess = k === CK() ? side.front : ColorScan.nearest(ColorScan.labG(s.rgb, lg), R);
      s.c = guess;
      const v = votes[k] = votes[k] || []; v.push(guess); if(v.length > 7) v.shift();
      shown[k] = k === CK() ? guess : vote(v);
      const el = cells[flipK(k)];
      $('b', el).style.background = COLORS[shown[k]].hex;
      const g = s.glare > 0.3 && shown[k] !== 'W';
      el.classList.toggle('glare', g); if(g) glare++;
    });
    // Is the right side facing the camera? Red/orange and white/yellow look alike to a camera, so those don't count.
    let seen = null;
    if(N === 3 && side.front){
      seen = ColorScan.nearest(ColorScan.labG(live[CK()].rgb, lg), R);
      const alike = {R:'O', O:'R', W:'Y', Y:'W'};
      offCenter = seen !== side.front && alike[side.front] !== seen ? offCenter + 1 : 0;
    }
    if(glare) setTip('g', t('scan.glare'), true);
    else if(offCenter >= 8) setTip('c' + seen + sideIdx, t('scan.offCenter', {seen: lc(seen), f: chip(side.front), t: chip(side.top)}), true);
    else normalTip();
    snapBtn.disabled = hist.length < 3; // a few steady frames first, so a snap right after turning isn't blurry
    // Held still: the same colors for about a second, most recent frames agreeing on every square, no glare, and
    // (on a 3×3) the right side facing the camera. Then freeze it for checking, so no hand has to leave the cube.
    const key = shown.join('');
    const agree = votes.every((v, k) => k === CK() || v.length >= 5 && v.filter(c => c === shown[k]).length >= v.length - 1);
    if(cool > 0) cool--;
    if(key === lastKey && agree && !glare && offCenter === 0 && hist.length >= 5 && !cool) steady++; else steady = 0;
    lastKey = key;
    holdBar.style.width = Math.min(100, steady / STEADY * 100) + '%';
    if(steady >= STEADY) freeze();
  }

  // ----- Checking a frozen reading -----
  function freeze(){
    if(!live || mode !== 'live') return;
    mode = 'review'; steady = 0; holdBar.style.width = '0';
    try{ video.pause(); }catch(e){}
    view.classList.add('review');
    const side = PAINT_ORDER[sideIdx];
    review = live.map((s, k) => ({ c: k === CK() ? side.front : (shown[k] || s.c), rgb: s.rgb.slice(), fixed: false }));
    sel = -1; fix.hidden = true; drawReview();
    snapBtn.hidden = true; goBtn.hidden = false; againBtn.hidden = false;
    setTip('r', t('scan.check'));
  }
  function drawReview(){
    const cells = $$('i', sgrid);
    review.forEach((s, k) => {
      const el = cells[flipK(k)];
      $('b', el).style.background = COLORS[s.c].hex;
      el.classList.remove('glare');
      el.classList.toggle('sel', k === sel);
      el.classList.toggle('fixed', s.fixed);
      if(k !== CK()){ el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', t('paint.ariaSquare', {n: k + 1, c: COLORS[s.c].name})); }
    });
  }
  function pickCell(k){
    if(mode !== 'review' || k === CK()) return;
    sel = sel === k ? -1 : k;
    if(sel < 0){ fix.hidden = true; setTip('r', t('scan.check')); drawReview(); return; }
    fix.innerHTML = ORDER.map(c => `<button type="button" data-c="${c}" class="${review[sel].c === c ? 'on' : ''}" style="background:${COLORS[c].hex}" aria-label="${COLORS[c].name}" title="${COLORS[c].name}"></button>`).join('');
    fix.hidden = false;
    setTip('p' + sel, t('scan.pick'));
    drawReview();
  }
  sgrid.addEventListener('click', e => { const el = e.target.closest('i'); if(el) pickCell(flipK(+el.dataset.d)); });
  sgrid.addEventListener('keydown', e => { const el = e.target.closest('i'); if(el && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); e.stopPropagation(); pickCell(flipK(+el.dataset.d)); } });
  fix.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b || sel < 0 || !review) return;
    if(review[sel].c !== b.dataset.c){ review[sel].c = b.dataset.c; review[sel].fixed = true; }
    sel = -1; fix.hidden = true; drawReview(); setTip('r', t('scan.check'));
  });

  // "Looks right": save the side as checked, then show how to turn to the next one.
  function capture(){
    if(mode !== 'review' || !review) return;
    const side = PAINT_ORDER[sideIdx], cells = side.cells;
    snapshot();
    if(N === 3){
      const cIdx = cells[CK()], cc = side.front, rgb = review[CK()].rgb;
      (anchors[cc] = anchors[cc] || []).push(rgb); data[cIdx] = rgb;
      if(cc === 'W') gain = ColorScan.whiteGain(rgb);
    }
    review.forEach((s, k) => {
      if(k === CK()) return;
      const i = cells[k];
      colors[i] = s.c; data[i] = s.rgb; bad.delete(i);
      if(s.fixed) pinned.add(i); else pinned.delete(i);
    });
    setLight();
    hideMsg(); renderPaint(); save();
    $$('.st', grid).forEach(el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
    const done = PAINT_ORDER.every(s => s.cells.every(i => colors[i]));
    if(done && allScanned()){ finish(); return; }
    if(sideIdx < 5){
      const from = sideIdx;
      goSide(from + 1);
      Turn.show(from, from + 1, { camera: true, mirror, onDone: () => { relive(); normalTip(); } });
      toTop();
    } else { stop(); toast(t('scan.saved')); }
  }
  const allScanned = () => PAINT_ORDER.every(s => s.cells.every((i, k) => k === CK() || data[i]));

  // All six sides read: use the fact that every color appears exactly N×N times to fix doubtful squares.
  // Squares the visitor fixed by hand stay as they set them.
  function finish(){
    stop();
    const idx = [];
    PAINT_ORDER.forEach(s => s.cells.forEach((i, k) => { if(k !== CK()) idx.push(i); }));
    const caps = {}; ColorScan.COLS.forEach(c => caps[c] = E.NN - (N === 3 ? 1 : 0));
    const fixed = ColorScan.balance(idx.map(i => ({ rgb: data[i], c: colors[i] })), anchors, caps);
    let changed = 0;
    idx.forEach((i, n) => { if(!pinned.has(i) && colors[i] !== fixed[n]){ colors[i] = fixed[n]; changed++; } });
    renderPaint(); save();
    msg('info', `<b>${t('scan.allH')}</b>${changed ? t('scan.fixed', {n: changed}) + SP_ : ''}${t('scan.allBody')}<br><button class="btn primary small" id="scan-solve">${t('paint.find')}</button>`, 'scan_all_sides');
    $('#scan-solve').onclick = checkAndSolve;
    toTop();
  }

  $('#scan-start').hidden = !can;
  snapBtn.textContent = t('scan.go'); goBtn.textContent = t('scan.ok'); againBtn.textContent = t('scan.again');
  $('#scan-start').onclick = start;
  $('#scan-stop').onclick = stop;
  snapBtn.onclick = freeze;
  goBtn.onclick = capture;
  againBtn.onclick = () => { relive(); cool = 18; normalTip(); };
  $('#scan-flip').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; stop(); start(); };
  document.addEventListener('visibilitychange', () => { if(document.hidden && stream) stop(); });
  return { data, start, stop, reset, sideChanged, get active(){ return !!stream; }, get reviewing(){ return mode === 'review'; }, get snap(){ return freeze; } };
})();
