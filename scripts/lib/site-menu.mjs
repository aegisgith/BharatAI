// The website's top menu (16 Dec 2026), one definition for every page.
//
// The organiser: "fix and organise the top menu bar and do benchmarking compare with top events
// like mwc, gitex", then on the mockup: "we dont have program now", "past edition is not
// significant", "should we add govt as tab on top menu", "go ahead". It replaced 15 flat links
// (0.78rem text to fit at 1280px) with five groups and one plain tab, after GITEX, Web Summit and
// CES (4 to 6 top items, grouped by what the visitor wants to do, one bright button on the right).
//
// Used by scripts/gen-site-menu.mjs (writes it into every public/*.html page that has the menu),
// scripts/gen-sector-pages.mjs (the sector pages' template) and scripts/gen-delhi-hi.mjs (the
// Hindi words). The dropdowns are opened by public/js/site-menu.js and styled in style.css
// ("Top menu, grouped"). Every link the old menu had is still in it.

// The 22 sector pages, in the order of /sectors (28 Dec 2026, the organiser: "put sector tab at
// bottom and top menu bar"): the Sectors group of the menu, and the "AI by sector" row at the foot
// of every page. The short names are those of the home page's strip. [name, href, Hindi name].
export const SECTOR_LINKS = [
  ['Healthcare', '/ai-in-healthcare', 'स्वास्थ्य सेवा'],
  ['Banking & Finance', '/ai-in-banking', 'बैंकिंग और वित्त'],
  ['Insurance', '/ai-in-insurance', 'बीमा'],
  ['Agriculture', '/ai-in-agriculture', 'कृषि'],
  ['Manufacturing', '/ai-in-manufacturing', 'विनिर्माण'],
  ['Robotics', '/ai-in-robotics', 'रोबोटिक्स'],
  ['Energy & Climate', '/ai-in-energy', 'ऊर्जा और जलवायु'],
  ['Transport & Logistics', '/ai-in-transport-and-logistics', 'परिवहन और लॉजिस्टिक्स'],
  ['Defence & Security', '/ai-in-defence', 'रक्षा और सुरक्षा'],
  ['Education', '/ai-in-education', 'शिक्षा'],
  ['Telecom', '/ai-in-telecom', 'टेलीकॉम'],
  ['Cybersecurity', '/ai-in-cybersecurity', 'साइबर सुरक्षा'],
  ['Retail', '/ai-in-retail', 'रिटेल'],
  ['Media & Tourism', '/ai-in-media', 'मीडिया और पर्यटन'],
  ['Smart Cities', '/ai-in-smart-cities', 'स्मार्ट सिटी'],
  ['Science & Space', '/ai-in-science-and-space', 'विज्ञान और अंतरिक्ष'],
  ['Social Good', '/ai-for-social-good', 'सामाजिक भलाई'],
  ['Governance', '/ai-in-governance', 'शासन'],
  ['Infrastructure & Cloud', '/ai-infrastructure-and-cloud', 'इंफ्रास्ट्रक्चर और क्लाउड'],
  ['GCCs', '/ai-in-gccs', 'जीसीसी'],
  ['Sovereign AI', '/sovereign-ai', 'संप्रभु एआई'],
  ['Generative AI', '/generative-ai', 'जनरेटिव एआई'],
];

// [key, label, Hindi label, items | href]. Each item: [title, description, href, Hindi title, Hindi description].
export const SITE_MENU = [
  ['attend', 'Attend', 'शामिल हों', [
    ['Passes', 'Delegate, VIP, Academic and the free Visitor Pass', '/delhi-register?source=nav', 'पास', 'डेलीगेट, वीआईपी, एकेडमिक और मुफ़्त विज़िटर पास'],
    ['Conference', 'Tracks and the call for speakers', '/conference', 'कॉन्फ़्रेंस', 'ट्रैक और वक्ताओं के लिए आमंत्रण'],
    ['Workshops', 'Hands-on AI training', '/training-workshop', 'वर्कशॉप', 'व्यावहारिक एआई प्रशिक्षण'],
    ['Networking', 'Meetings on the Bharat AI Connect app', '/networking', 'नेटवर्किंग', 'भारत एआई कनेक्ट ऐप पर मीटिंग'],
  ]],
  ['sectors', 'Sectors', 'सेक्टर', [
    ...SECTOR_LINKS.map(([name, href, hi]) => [name, '', href, hi, '']),
    ['All sectors', '', '/sectors', 'सभी सेक्टर', ''],
  ]],
  ['exhibit', 'Exhibit', 'प्रदर्शक बनें', [
    ['The exhibition', 'Booth types and sizes', '/exhibition', 'प्रदर्शनी', 'बूथ के प्रकार और आकार'],
    ['Apply for a booth', 'We reply within 2 working days', '/delhi-exhibit', 'बूथ के लिए आवेदन', 'हम 2 कार्यदिवसों में जवाब देते हैं'],
    ['AI Marketplace', 'Browse AI products', '/marketplace', 'एआई मार्केटप्लेस', 'एआई उत्पाद देखें'],
  ]],
  ['government', 'Government', 'सरकार', '/government'],
  ['take-part', 'Take part', 'भाग लें', [
    ['How to participate', 'Every way, step by step', '/#how-to-participate', 'कैसे भाग लें', 'हर तरीका, कदम दर कदम'],
    ['Speak', 'Send a talk proposal. Speaking is free.', '/conference#speak', 'मंच पर बोलें', 'टॉक का प्रस्ताव भेजें। बोलना मुफ़्त है।'],
    ['Host a panel', 'For AI companies: on stage or a round table', '/host-a-panel', 'पैनल होस्ट करें', 'एआई कंपनियों के लिए: मंच पर या राउंड टेबल'],
    ['Partner or sponsor', 'Partnerships and sponsorship', '/partner', 'पार्टनर या प्रायोजक', 'पार्टनरशिप और प्रायोजन'],
    ['Startups', 'Startup Pod and Pitch', '/delhi-exhibit?booth=Startup%20Pod', 'स्टार्टअप्स', 'स्टार्टअप पॉड और पिच'],
    ['Campus Series', 'AI panels at colleges and universities', '/campus-series', 'कैंपस सीरीज़', 'कॉलेजों और विश्वविद्यालयों में एआई पैनल'],
  ]],
  ['visit', 'Plan your visit', 'यात्रा की योजना', [
    ['Venue and travel', 'Bharat Mandapam, New Delhi', '/#venue', 'स्थल और यात्रा', 'भारत मंडपम, नई दिल्ली'],
    ['Hotels', 'Hotels near Bharat Mandapam', '/delhi-accommodation', 'होटल', 'भारत मंडपम के पास होटल'],
    ['Visa help', 'Coming from outside India', '/delhi-visa', 'वीज़ा सहायता', 'भारत के बाहर से आ रहे हैं'],
    ['Contact', 'Talk to our team', '/contact', 'संपर्क', 'हमारी टीम से बात करें'],
  ]],
  ['more', 'More', 'और', [
    ['AI Readiness', 'How AI-ready is your organisation?', '/ai-readiness', 'एआई रेडीनेस', 'आपका संगठन एआई के लिए कितना तैयार है?'],
    ['White papers', 'The Bharat AI Report and ten papers', '/white-papers', 'व्हाइट पेपर', 'भारत एआई रिपोर्ट और दस पेपर'],
    ['Gallery', 'Photos from our events', '/gallery', 'गैलरी', 'हमारे आयोजनों की तस्वीरें'],
    ['Mumbai 2026', 'The last edition, November 2026', '/mumbai', 'मुंबई 2026', 'पिछला संस्करण, नवंबर 2026'],
    ['Past speakers', 'Who has spoken at our events', '/past-speakers', 'पिछले वक्ता', 'हमारे आयोजनों में कौन बोल चुका है'],
    ['AGBA', 'Aegis Graham Bell Awards', 'https://bellaward.com', 'एजीबीए', 'एजिस ग्राहम बेल अवॉर्ड्स'],
  ]],
];

// Which group a page belongs to: by its file name, else by the link the old flat menu marked active.
const BY_PAGE = [
  [/^(sectors|generative-ai|sovereign-ai|ai-in-.*|ai-for-.*|ai-infrastructure-and-cloud)\.html$/, 'sectors'],
  [/^(conference|training-workshop|networking|hosted-buyers)\.html$/, 'attend'],
  [/^(exhibition|delhi-floor)\.html$/, 'exhibit'],
  [/^government\.html$/, 'government'],
  [/^(partner|host-a-panel|campus-series|campus-.*|insights)\.html$/, 'take-part'],
  [/^(accommodation|delhi-accommodation|delhi-visa)\.html$/, 'visit'],
  [/^(mumbai|gallery|ai-readiness|past-speakers|white-papers)\.html$/, 'more'],
];
export function siteMenuActiveFor(file) {
  const name = file.split(/[\\/]/).pop();
  for (const [re, key] of BY_PAGE) if (re.test(name)) return key;
  return '';
}

const esc = (s) => s.replace(/&/g, '&amp;');
const ext = (href) => href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';

// The menu's groups as HTML, without the opening <div class="nav-menu"> and without the page's own
// button (nav-cta), which stay as each page wrote them. `pad` is the indent of the nav-menu div.
export function siteMenuGroupsHTML({ active = '', path = '', pad = '            ' } = {}) {
  const p1 = pad + '    ', p2 = p1 + '    ', p3 = p2 + '    ';
  const out = [];
  for (const [key, label, , items] of SITE_MENU) {
    const on = key === active ? ' active' : '';
    if (typeof items === 'string') {
      out.push(`${p1}<a href="${items}" class="nav-top${on}"${items === path ? ' aria-current="page"' : ''}>${esc(label)}</a>`);
      continue;
    }
    out.push(`${p1}<div class="nav-group" data-group="${key}">`);
    out.push(`${p2}<button type="button" class="nav-top${on}" aria-expanded="false" aria-controls="nav-drop-${key}">${esc(label)}</button>`);
    out.push(`${p2}<div class="nav-drop${key === 'visit' || key === 'more' ? ' nav-drop-end' : ''}${key === 'sectors' ? ' nav-drop-wide' : ''}" id="nav-drop-${key}">`);
    for (const [title, desc, href] of items) {
      out.push(`${p3}<a href="${href}" class="nav-sub"${ext(href)}${href === path ? ' aria-current="page"' : ''}><b>${esc(title)}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</a>`);
    }
    out.push(`${p2}</div>`);
    out.push(`${p1}</div>`);
  }
  return out.join('\n');
}

// The Hindi page's swaps for the menu: [English, Hindi] exact strings as siteMenuGroupsHTML writes them.
export function siteMenuHindiPairs() {
  const pairs = [];
  for (const [key, label, hi, items] of SITE_MENU) {
    if (typeof items === 'string') { pairs.push([`class="nav-top">${esc(label)}</a>`, `class="nav-top">${hi}</a>`]); continue; }
    pairs.push([`aria-controls="nav-drop-${key}">${esc(label)}</button>`, `aria-controls="nav-drop-${key}">${hi}</button>`]);
    for (const [title, desc, href, tHi, dHi] of items) {
      if (desc) pairs.push([`<b>${esc(title)}</b><span>${esc(desc)}</span>`, `<b>${tHi}</b><span>${dHi}</span>`]);
      else pairs.push([`<a href="${href}" class="nav-sub"><b>${esc(title)}</b></a>`, `<a href="${href}" class="nav-sub"><b>${tHi}</b></a>`]);
    }
  }
  return pairs;
}

export const SITE_MENU_SCRIPT = '<script src="/js/site-menu.js?v=20261216" defer></script>';
export const STYLE_V = '20261228b';

// The row at the foot of every page that has the site's footer: all sectors. Not on the sector
// pages, /sectors and /host-a-panel, which show every sector themselves just above the footer.
const FOOT = '            <div class="footer-bottom">';
const HAS_TABS = new Set([...SECTOR_LINKS.map(([, href]) => href.slice(1) + '.html'), 'sectors.html', 'host-a-panel.html']);
export function footerSectorsHTML() {
  return `            <nav class="footer-sectors" aria-label="AI by sector at Delhi 2027">
                <h4>AI by sector</h4>
                <ul>
${SECTOR_LINKS.map(([name, href]) => `                    <li><a href="${href}">${esc(name)}</a></li>`).join('\n')}
                </ul>
            </nav>
`;
}
function withFooterSectors(s, name) {
  s = s.replace(/ *<nav class="footer-sectors"[\s\S]*?<\/nav>\n/, '');
  const at = s.indexOf(FOOT);
  return at < 0 || HAS_TABS.has(name) ? s : s.slice(0, at) + footerSectorsHTML() + s.slice(at);
}

// A whole page with the current menu: the groups between <div class="nav-menu" id="nav-menu"> and
// the page's own button (nav-cta, kept as the page wrote it), site-menu.js once after the bar, and
// the current style.css version. null when the page has no menu.
const OPEN = '<div class="nav-menu" id="nav-menu">';
export function withSiteMenu(src, file) {
  const crlf = src.includes('\r\n');
  let s = src.replace(/\r\n/g, '\n');
  const a = s.indexOf(OPEN);
  if (a < 0) return null;
  const lineStart = s.lastIndexOf('\n', a) + 1;
  const pad = s.slice(lineStart, a);
  const bodyStart = s.indexOf('\n', a) + 1;
  const cta = s.indexOf('class="nav-cta"', bodyStart);
  const close = s.indexOf('\n' + pad + '</div>', bodyStart);
  if (cta < 0 || (close >= 0 && close < cta)) throw new Error(`${file}: no nav-cta inside the menu`);
  const ctaLine = s.lastIndexOf('\n', cta) + 1;
  const name = file.split(/[\\/]/).pop();
  const path = name === 'index.html' ? '/' : '/' + name.replace(/\.html$/, '');
  s = s.slice(0, bodyStart) + siteMenuGroupsHTML({ active: siteMenuActiveFor(name), path, pad }) + '\n' + s.slice(ctaLine);
  if (!s.includes('/js/site-menu.js?')) {
    const nav = s.indexOf('<nav class="navbar');
    const end = s.indexOf('</nav>', nav);
    if (nav < 0 || end < 0) throw new Error(`${file}: no navbar`);
    s = s.slice(0, end + 6) + '\n    ' + SITE_MENU_SCRIPT + s.slice(end + 6);
  } else {
    s = s.replace(/<script src="\/js\/site-menu\.js\?v=[^"]+" defer><\/script>/, SITE_MENU_SCRIPT);
  }
  s = s.replace(/css\/style\.css\?v=[0-9a-z]+/g, 'css/style.css?v=' + STYLE_V);
  s = withFooterSectors(s, name);
  return crlf ? s.replace(/\n/g, '\r\n') : s;
}
