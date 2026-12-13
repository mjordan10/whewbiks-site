// Writes _build/gtm-container.json: a Google Tag Manager container to import (Admin > Import container, Merge).
// It sets up GA4 for whewbiks.com: the Google tag on every page, plus GA4 event tags for the events that
// _build/analytics.js pushes, with their parameters.
// Usage: node _build/make-gtm-container.js G-XXXXXXXXXX
const fs = require('fs'), path = require('path');
const GA4 = process.argv[2] || 'G-XXXXXXXXXX';
if (!/^G-[A-Z0-9]+$/.test(GA4)) throw new Error('Pass the GA4 measurement ID, like G-ABC123XYZ');

// Parameters come straight from analytics.js so the two never drift apart.
const src = fs.readFileSync(path.join(__dirname, 'analytics.js'), 'utf8');
const KEYS = JSON.parse(src.match(/var KEYS = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
// pushed before GTM loads (lib.js gtmHead). site_language (en, es, zh...) rides on every event, so one GA4 property
// covers every language and reports can filter by it.
const PAGE_KEYS = ['page_type', 'site_language', 'blog_audience', 'post_slug', 'post_date'];

// GA4 allows 25 parameters per event, so the events are split into two tags.
const GROUPS = [
  { name: 'GA4 event - solver', regex: '^(solver_.*|solve_.*|scan_.*)$',
    keys: ['cube_type', 'is_demo', 'start_mode', 'side_number', 'input_method', 'sides_scanned', 'sides_tapped', 'check_source',
      'issue_type', 'error_type', 'total_turns', 'turn_number', 'percent_complete', 'already_solved', 'seconds_to_ready',
      'seconds_turning', 'seconds_total', 'turn_reached', 'solver_screen', 'select_location', 'help_topic', 'cta_text',
      'cta_location', 'link_url', 'site_language'] },
  { name: 'GA4 event - reading and links', regex: '^(internal_link_click|rss_click|faq_open|scroll_depth|article_complete|language_select|affiliate_click)$',
    keys: ['link_text', 'link_location', 'link_url', 'faq_question', 'percent_scrolled', 'seconds_on_page', 'language_selected', 'site_language',
      'affiliate_program', 'product_name'] },
];
for (const k of KEYS) if (!GROUPS.some(g => g.keys.includes(k))) throw new Error('analytics.js parameter not sent by any tag: ' + k);
for (const g of GROUPS) if (g.keys.length > 25) throw new Error(g.name + ' has more than 25 parameters');

const ids = { account: '0', container: '0' };
const base = () => ({ accountId: ids.account, containerId: ids.container });
const T = (key, value) => ({ type: 'TEMPLATE', key, value });
const row = (p, v) => ({ type: 'MAP', map: [T('parameter', p), T('parameterValue', v)] });
const dlv = k => `{{DLV - ${k}}}`;

let n = 1;
const variable = [...new Set([...PAGE_KEYS, ...KEYS])].map(k => ({
  ...base(), variableId: String(n++), name: `DLV - ${k}`, type: 'v',
  parameter: [{ type: 'INTEGER', key: 'dataLayerVersion', value: '2' }, { type: 'BOOLEAN', key: 'setDefaultValue', value: 'false' }, T('name', k)],
}));
variable.push({ ...base(), variableId: String(n++), name: 'GA4 measurement ID', type: 'c', parameter: [T('value', GA4)] });

const trigger = GROUPS.map(g => ({
  ...base(), triggerId: String(n++), name: `Event - ${g.name.replace('GA4 event - ', '')}`, type: 'CUSTOM_EVENT',
  customEventFilter: [{ type: 'MATCH_REGEX', parameter: [T('arg0', '{{_event}}'), T('arg1', g.regex)] }],
}));

const INIT_ALL_PAGES = '2147479573'; // GTM's built-in "Initialization - All Pages" trigger
const tag = [{
  ...base(), tagId: String(n++), name: 'Google tag - GA4 (whewbiks.com)', type: 'googtag',
  parameter: [T('tagId', '{{GA4 measurement ID}}'),
    { type: 'LIST', key: 'configSettingsTable', list: [row('content_group', '{{DLV - content_group}}'), ...PAGE_KEYS.map(k => row(k, dlv(k)))] }],
  firingTriggerId: [INIT_ALL_PAGES], tagFiringOption: 'ONCE_PER_EVENT',
}, ...GROUPS.map((g, i) => ({
  ...base(), tagId: String(n++), name: g.name, type: 'gaawe',
  parameter: [T('eventName', '{{Event}}'), T('measurementIdOverride', '{{GA4 measurement ID}}'),
    { type: 'BOOLEAN', key: 'sendEcommerceData', value: 'false' },
    { type: 'LIST', key: 'eventSettingsTable', list: g.keys.map(k => row(k, dlv(k))) }],
  firingTriggerId: [trigger[i].triggerId], tagFiringOption: 'ONCE_PER_EVENT',
}))];
variable.push({ ...base(), variableId: String(n++), name: 'DLV - content_group', type: 'v',
  parameter: [{ type: 'INTEGER', key: 'dataLayerVersion', value: '2' }, { type: 'BOOLEAN', key: 'setDefaultValue', value: 'false' }, T('name', 'content_group')] });

const out = {
  exportFormatVersion: 2,
  exportTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
  containerVersion: {
    ...base(), containerVersionId: '0',
    container: { ...base(), name: 'whewbiks.com', usageContext: ['WEB'] },
    tag, trigger, variable,
    builtInVariable: ['EVENT', 'PAGE_URL', 'PAGE_HOSTNAME', 'PAGE_PATH', 'REFERRER'].map(type => ({ ...base(), type, name: { EVENT: 'Event', PAGE_URL: 'Page URL', PAGE_HOSTNAME: 'Page Hostname', PAGE_PATH: 'Page Path', REFERRER: 'Referrer' }[type] })),
  },
};
fs.writeFileSync(path.join(__dirname, 'gtm-container.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`gtm-container.json written for ${GA4}: ${tag.length} tags, ${trigger.length} triggers, ${variable.length} variables`);
