// Languages of whewbiks.com: the language picker (with a flag beside each language, so anyone can see what it
// does without reading the page), the "view this in your language?" bar, and hreflang links.
// English is the site's main language at /. Every other language has its own solver page at /<code>/, built from
// _build/solver-i18n/<code>.html (the solver build in project files makes those). Topic pages and the blog are English.
// Top 10 languages by total speakers (Ethnologue 2025), in that order, then German (Michael, 2026-12-27).
const LANGS = [
  { code: 'en', tag: 'en', path: '/', name: 'English', en: 'English', locale: 'en_US', flag: 'us' },
  { code: 'zh', tag: 'zh-Hans', path: '/zh/', name: '中文', en: 'Chinese', locale: 'zh_CN', flag: 'cn' },
  { code: 'hi', tag: 'hi', path: '/hi/', name: 'हिन्दी', en: 'Hindi', locale: 'hi_IN', flag: 'in' },
  { code: 'es', tag: 'es', path: '/es/', name: 'Español', en: 'Spanish', locale: 'es_ES', flag: 'es' },
  { code: 'ar', tag: 'ar', path: '/ar/', name: 'العربية', en: 'Arabic', locale: 'ar_AR', flag: 'sa', dir: 'rtl' },
  { code: 'fr', tag: 'fr', path: '/fr/', name: 'Français', en: 'French', locale: 'fr_FR', flag: 'fr' },
  { code: 'bn', tag: 'bn', path: '/bn/', name: 'বাংলা', en: 'Bengali', locale: 'bn_BD', flag: 'bd' },
  { code: 'pt', tag: 'pt', path: '/pt/', name: 'Português', en: 'Portuguese', locale: 'pt_BR', flag: 'br' },
  { code: 'ru', tag: 'ru', path: '/ru/', name: 'Русский', en: 'Russian', locale: 'ru_RU', flag: 'ru' },
  { code: 'id', tag: 'id', path: '/id/', name: 'Bahasa Indonesia', en: 'Indonesian', locale: 'id_ID', flag: 'id' },
  { code: 'de', tag: 'de', path: '/de/', name: 'Deutsch', en: 'German', locale: 'de_DE', flag: 'de' },
];
const byCode = Object.fromEntries(LANGS.map(l => [l.code, l]));

// The picker's own words, in each language: its label (for screen readers and the tooltip) and the
// "view this page in ...?" bar, which is written in the language it offers.
const UI = {
  en: { label: 'Language', suggest: 'View Whewbiks in English?', yes: 'Yes' },
  zh: { label: '语言', suggest: '用中文查看 Whewbiks？', yes: '好的' },
  hi: { label: 'भाषा', suggest: 'Whewbiks को हिन्दी में देखें?', yes: 'हाँ' },
  es: { label: 'Idioma', suggest: '¿Ver Whewbiks en español?', yes: 'Sí' },
  ar: { label: 'اللغة', suggest: 'هل تريد عرض Whewbiks بالعربية؟', yes: 'نعم' },
  fr: { label: 'Langue', suggest: 'Voir Whewbiks en français ?', yes: 'Oui' },
  bn: { label: 'ভাষা', suggest: 'Whewbiks বাংলায় দেখবেন?', yes: 'হ্যাঁ' },
  pt: { label: 'Idioma', suggest: 'Ver o Whewbiks em português?', yes: 'Sim' },
  ru: { label: 'Язык', suggest: 'Открыть Whewbiks на русском?', yes: 'Да' },
  id: { label: 'Bahasa', suggest: 'Lihat Whewbiks dalam Bahasa Indonesia?', yes: 'Ya' },
  de: { label: 'Sprache', suggest: 'Whewbiks auf Deutsch ansehen?', yes: 'Ja' },
};

// Simple flags (3:2), drawn small. A flag stands for the language here, so: the US for English, Spain for Spanish,
// Brazil for Portuguese, Saudi Arabia for Arabic, India for Hindi, Bangladesh for Bengali.
function star(cx, cy, r, rot = 0) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (rot - 90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.382 : r;
    p.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2));
  }
  return `<polygon points="${p.join(' ')}" fill="#FFDE00"/>`;
}
const FLAGS = {
  us: '<rect width="30" height="20" fill="#fff"/>' + [0, 2, 4, 6, 8, 10, 12].map(i => `<rect y="${(i * 20 / 13).toFixed(2)}" width="30" height="${(20 / 13).toFixed(2)}" fill="#B22234"/>`).join('') + '<rect width="12" height="10.77" fill="#3C3B6E"/><g fill="#fff">' + [[2, 2], [5, 2], [8, 2], [3.5, 4.4], [6.5, 4.4], [2, 6.8], [5, 6.8], [8, 6.8], [3.5, 9]].map(([x, y]) => `<circle cx="${x + 1}" cy="${y}" r=".55"/>`).join('') + '</g>',
  cn: '<rect width="30" height="20" fill="#EE1C25"/>' + star(5, 5, 3) + star(10, 2, 1, 23) + star(12, 4, 1, 45) + star(12, 7, 1, 70) + star(10, 9, 1, 20),
  in: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#FF9933"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".7"/><circle cx="15" cy="10" r=".6" fill="#000080"/>',
  es: '<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>',
  sa: '<rect width="30" height="20" fill="#006C35"/><path d="M8 8.2c1.2-1.4 2.2.6 3.4-.6s2 .7 3.2-.5 2.1.6 3.3-.5 2 .6 3.3-.4" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><path d="M8 13.4h13.4l1.6-.9" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>',
  fr: '<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#002395"/><rect x="20" width="10" height="20" fill="#ED2939"/>',
  bd: '<rect width="30" height="20" fill="#006A4E"/><circle cx="13.5" cy="10" r="6" fill="#F42A41"/>',
  br: '<rect width="30" height="20" fill="#009C3B"/><polygon points="15,2.2 27.6,10 15,17.8 2.4,10" fill="#FFDF00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/><path d="M10.8 9.2c2.8-.6 5.8-.2 8.3 1.2" fill="none" stroke="#fff" stroke-width=".7"/>',
  ru: '<rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#0039A6"/><rect y="13.33" width="30" height="6.67" fill="#D52B1E"/>',
  id: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="10" fill="#CE1126"/>',
  de: '<rect width="30" height="20" fill="#FFCC00"/><rect width="30" height="13.33" fill="#DD0000"/><rect width="30" height="6.67" fill="#000"/>',
};
const flagSvg = code => `<svg class="flag" viewBox="0 0 30 20" width="24" height="16" aria-hidden="true" focusable="false">${FLAGS[byCode[code].flag]}</svg>`;
// The universal "language" icon (a globe), so the control reads as "language" in any language.
const GLOBE = '<svg class="globe" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8c2.6 2.6 3.9 5.7 3.9 9.2s-1.3 6.6-3.9 9.2M12 2.8C9.4 5.4 8.1 8.5 8.1 12s1.3 6.6 3.9 9.2"/></g></svg>';

// The picker: a globe + the current flag + the language's own name. The menu lists every language by its own
// name, each with its flag. Plain links, so it works without JavaScript and search engines can follow them.
function pickerHtml(current = 'en') {
  const cur = byCode[current], ui = UI[current];
  const items = LANGS.map(l => `<li><a href="${l.path}" hreflang="${l.tag}" lang="${l.tag}" data-lang="${l.code}"${l.code === current ? ' aria-current="true"' : ''}>${flagSvg(l.code)}<span>${l.name}</span></a></li>`).join('');
  return `<details class="lang-pick"><summary aria-label="${ui.label}: ${cur.name}" title="${ui.label}">${GLOBE}${flagSvg(current)}<span class="lang-cur">${cur.name}</span><svg class="caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></summary><ul class="lang-menu">${items}</ul></details>`;
}

const pickerCss = `
.lang-pick{position:relative;flex:none}
.lang-pick>summary{list-style:none;display:flex;align-items:center;gap:6px;cursor:pointer;background:var(--card,#fff);border-radius:999px;padding:6px 12px 6px 9px;box-shadow:var(--shadow);font-weight:700;font-size:14px;color:var(--ink);user-select:none;min-height:36px}
.lang-pick>summary::-webkit-details-marker{display:none}
.lang-pick>summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.lang-pick .globe{color:var(--accent);flex:none}
.lang-pick .flag{flex:none;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
.lang-pick .caret{color:var(--muted);flex:none}
.lang-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:60;margin:0;padding:6px;list-style:none;background:var(--card,#fff);border-radius:14px;box-shadow:0 10px 30px rgba(30,36,51,.18),0 0 0 1px rgba(30,36,51,.06);min-width:200px;max-height:70vh;overflow:auto}
[dir=rtl] .lang-menu{right:auto;left:0}
.lang-menu a{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;color:var(--ink);text-decoration:none;font-weight:600;font-size:15px}
.lang-menu a:hover,.lang-menu a:focus-visible{background:var(--bg,#FBF7F0)}
.lang-menu a[aria-current]{background:var(--accent-soft,#E2F3EF);color:var(--accent)}
.lang-suggest{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;background:var(--ink);color:#fff;padding:8px 44px 8px 14px;font-size:15px;font-weight:600;position:relative}
.lang-suggest a{color:#fff;background:var(--accent);border-radius:999px;padding:5px 14px;text-decoration:none;font-weight:800}
.lang-suggest button{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:#fff;font-size:20px;line-height:1;padding:6px 10px;cursor:pointer}
.lang-suggest[dir=rtl]{padding:8px 14px 8px 44px}.lang-suggest[dir=rtl] button{right:auto;left:8px}
.lang-suggest .flag{box-shadow:0 0 0 1px rgba(255,255,255,.4)}
@media (max-width:600px){.lang-pick .lang-cur{display:none}.lang-pick>summary{padding:6px 9px;gap:5px}}
@media (max-width:360px){.lang-pick .caret{display:none}}
`;

// Closes the menu on an outside click or Escape. When a language is picked on the solver, hands the visitor's
// place over to the new page (the solver reads it at start), and remembers the choice.
// On every page, offers the visitor's own language (their earlier choice, else the browser's) when the page is in
// another one. Never redirects: search engines and people who chose a language keep the page they asked for.
const pickerScript = page => `<script>(function(){
var L=${JSON.stringify(LANGS.map(l => ({ c: l.code, p: l.path })))},U=${JSON.stringify(Object.fromEntries(LANGS.map(l => [l.code, { s: UI[l.code].suggest, y: UI[l.code].yes }])))},F=${JSON.stringify(Object.fromEntries(LANGS.map(l => [l.code, flagSvg(l.code)])))};
var here=${JSON.stringify(page)};
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
document.addEventListener('click',function(e){
  document.querySelectorAll('details.lang-pick[open]').forEach(function(d){if(!d.contains(e.target))d.open=false});
  var a=e.target.closest&&e.target.closest('.lang-menu a[data-lang], .lang-suggest a[data-lang]');
  if(!a)return;
  set('whewbiks-lang',a.getAttribute('data-lang'));
  try{if(window.__whew&&window.__whew.state)sessionStorage.setItem('whewbiks-handoff',JSON.stringify(window.__whew.state()))}catch(err){}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('details.lang-pick[open]').forEach(function(d){d.open=false})});
var want=get('whewbiks-lang');
if(!want){var nl=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']);for(var i=0;i<nl.length&&!want;i++){var c=String(nl[i]).toLowerCase().split('-')[0];if(U[c])want=c}}
if(!want||want===here||!U[want]||get('whewbiks-suggest-off')===want+'>'+here)return;
var t=L.filter(function(x){return x.c===want})[0];
var rtl=want==='ar',bar=document.createElement('div');bar.className='lang-suggest';bar.setAttribute('lang',want);bar.setAttribute('dir',rtl?'rtl':'ltr');
bar.innerHTML=F[want]+'<span></span><a data-lang="'+want+'" href="'+t.p+'"></a><button type="button" aria-label="\\u2715">\\u2715</button>';
bar.querySelector('span').textContent=U[want].s;bar.querySelector('a').textContent=U[want].y+(rtl?' \\u2190':' \\u2192');
bar.querySelector('button').onclick=function(){set('whewbiks-suggest-off',want+'>'+here);bar.remove()};
document.body.insertBefore(bar,document.body.firstChild);
})();</script>`;

// hreflang links for the solver pages (every language version lists all of them, itself included, plus x-default).
const hreflangLinks = origin => LANGS.map(l => `<link rel="alternate" hreflang="${l.tag}" href="${origin}${l.path}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${origin}/">`;

module.exports = { LANGS, byCode, UI, flagSvg, pickerHtml, pickerCss, pickerScript, hreflangLinks, GLOBE };
