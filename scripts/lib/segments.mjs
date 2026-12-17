// Segments of Bharat AI Innovation Delhi 2027 (8 Dec 2026). Plain JavaScript, shared by the
// worker (src/routes/segments.ts and the live /exhibition in src/routes/site-live.ts), the
// generator that writes the static copy of the page (scripts/gen-segments.mjs) and the tests.
//
// The organiser: "for delhi edition we need to add more segments which should include key
// industries and ministries and departments", "lets build generator inside the app, so we
// dont have to hard code it", and "each segment we should invite chair and co-chair: chair
// can be some retired secretary from govt and co-chair can be some top industry
// ceo/md/chairman or combination of both; they can organise roundtables and pre-event panel
// discussions on campuses or over zoom and on ground events like panels and roundtables
// during delhi edition".
//
// A segment is one area of the economy. Admin -> Segments keeps the list (app
// settings key 'segments'), its chair and co-chair (shortlisted, invited, confirmed) and its
// roundtables and panels. The website shows each segment's name and line, and a chair or
// co-chair only once confirmed and ticked "Show on the website".
//
// No public line names a ministry as taking part: the lines name areas of work. Which
// ministries and departments a segment is meant to reach is `covers` (keys of the Coverage
// tab's lists, public/static/conference-coverage.js), shown only in Admin.

// Two kinds. A sector segment is one area of the economy AND the ministries that govern it,
// so its chair (say, a former Secretary) and co-chair (an industry head) meet in the same
// room; it runs the roundtables and panels and has a zone on the floor. A pavilion is a
// part of the floor only (technology, startups, delegations from abroad): no chairs.
// (8 Dec 2026: a first draft had separate industry and government lists; that split each
// sector in two and doubled the people to recruit, so it was merged before it shipped.)
export const GROUPS = [
  { key: 'sector', title: 'Sector segments', chip: 'Booths available',
    note: 'Each sector brings its companies and the public bodies that govern it into one room, with its own roundtables and panel discussions, and its own zone on the floor.' },
  { key: 'pavilion', title: 'Pavilions', chip: 'Booths available',
    note: 'Parts of the floor for the technology itself, for startups and for companies from abroad.' },
]

// [id, group, name, industry line, government line, industry keys, ministry keys]
const RAW = [
  ['health', 'sector', 'Health & Life Sciences', 'Hospitals, diagnostics, pharma, medical devices', 'Public health, health insurance schemes, traditional medicine', ['health', 'pharma'], ['health', 'ayush', 'chemicals']],
  // 17 Dec 2026, the organiser: "there are 22 sectors not 17". The 22 sector pages are the
  // 22 tracks: Insurance, Cybersecurity, Robotics and Sovereign AI each became their own
  // track (they had shared one), and Generative AI moved from the pavilions to the tracks.
  // Admin's saved list keeps its own copy: the team adds the new ids from "not on the list".
  ['banking-finance', 'sector', 'Banking & Finance', 'Banks, NBFCs, payments, capital markets', 'Financial services, revenue, corporate affairs', ['banking'], ['finance', 'corporate']],
  ['insurance', 'sector', 'Insurance', 'Life, health and general insurers, brokers, insurtech', 'Financial services, health insurance schemes', ['insurance'], ['finance', 'health']],
  ['agriculture-rural', 'sector', 'Agriculture, Food & Rural India', 'Agritech, dairy, fisheries, food processing', 'Farming, rural development, panchayats, cooperatives', ['agriculture'], ['agriculture', 'fisheries', 'foodproc', 'rural', 'panchayat', 'cooperation']],
  ['manufacturing', 'sector', 'Manufacturing & Industry 4.0', 'Factories, robotics, textiles, metals and chemicals', 'Commerce and industry, MSMEs, heavy industries, textiles', ['manufacturing', 'textiles'], ['commerce', 'msme', 'heavy', 'textiles']],
  ['robotics', 'sector', 'Robotics & Physical AI', 'Industrial robots, drones, autonomous machines, humanoids', 'Heavy industries, MSMEs, science and technology', ['manufacturing', 'auto'], ['heavy', 'msme', 'science']],
  ['energy-climate', 'sector', 'Energy, Mines & Climate', 'Power, renewables, oil and gas, mining', 'Power, renewable energy, petroleum, coal and mines, environment', ['energy', 'mining'], ['power', 'mnre', 'petroleum', 'coal', 'environment']],
  ['mobility-logistics', 'sector', 'Transport, Mobility & Logistics', 'Automotive, electric vehicles, logistics, airlines, ports', 'Railways, roads and highways, civil aviation, ports and shipping', ['auto', 'logistics'], ['railways', 'roads', 'aviation', 'shipping']],
  ['defence-security', 'sector', 'Defence, Aerospace & Security', 'Defence manufacturing, drones, aerospace', 'Defence, home affairs, policing, disaster management', ['defence'], ['defence', 'home']],
  ['education-skills', 'sector', 'Education, Skills & Jobs', 'Schools, universities, edtech, training', 'Education, skill development, labour and employment, youth', ['education'], ['education', 'skills', 'labour', 'youth']],
  ['digital-india', 'sector', 'Digital India & Telecom', 'Telecom, IT services, digital public infrastructure', 'Electronics and IT, telecom and posts, e-governance', ['telecom', 'itservices'], ['meity', 'telecom', 'personnel']],
  ['cybersecurity', 'sector', 'Cybersecurity', 'Security companies, SOCs, identity and fraud prevention', 'Electronics and IT, home affairs, policing, defence', ['itservices', 'banking'], ['meity', 'home', 'defence']],
  ['retail-consumer', 'sector', 'Retail, Consumer & E-commerce', 'Retail chains, FMCG, e-commerce, quick commerce', 'Consumer affairs, public distribution, trade', ['retail', 'fmcg'], ['food']],
  ['media-tourism', 'sector', 'Media, Tourism & Culture', 'Media, film, gaming, travel and hospitality', 'Broadcasting, tourism, culture', ['media', 'travel'], ['ib', 'tourism']],
  ['cities-infrastructure', 'sector', 'Cities, Infrastructure & Water', 'Real estate, construction, smart buildings, utilities', 'Urban development, housing, smart cities, water and sanitation', ['realestate'], ['housing', 'jal']],
  ['science-space', 'sector', 'Science, Space & Deep Tech', 'Space tech, research labs, deep-tech startups', 'Science and technology, space and atomic energy, weather, statistics', [], ['science', 'space', 'earth', 'statistics']],
  ['inclusion-justice', 'sector', 'Inclusion, Justice & Social Impact', 'NGOs, legal and professional services, accessibility', 'Women and children, social justice, tribal welfare, law and justice', ['social', 'professional'], ['wcd', 'social', 'tribal', 'law']],
  ['governance-states', 'sector', 'Governance, States & Policy', 'GovTech, public sector companies, consultancies', 'State governments, the North East, policy and planning, foreign affairs', ['public'], ['states', 'doner', 'niti', 'external']],
  // 12 Dec 2026, the organiser: "Intelligence Infra & Cloud" (cloud providers and data centre
  // companies as sponsors; its booths stay the Cloud, Compute & Chips pavilion) and "GCC".
  ['infra-cloud', 'sector', 'Intelligence Infrastructure & Cloud', 'Cloud providers, data centres, GPUs and chips, AI platforms', 'Electronics and IT, power, semiconductors, state data centre policies', ['itservices', 'energy'], ['meity', 'power']],
  ['gcc', 'sector', 'Global Capability Centres (GCCs)', 'Global companies’ India centres for technology, engineering and operations', 'Commerce and industry, state IT and industry policies, skills and jobs', ['itservices', 'banking', 'professional'], ['commerce', 'states', 'skills', 'labour']],
  ['sovereign-ai', 'sector', 'Sovereign AI & Indian Language Models', 'Indian foundation models, language AI, public AI compute', 'Electronics and IT, education, Indian languages in public services', ['itservices', 'education'], ['meity', 'education']],
  ['generative-ai', 'sector', 'Generative AI & Agents', 'LLMs, AI agents, image and code generation', 'Electronics and IT, public services using AI', ['itservices'], ['meity', 'personnel']],

  ['cloud-compute', 'pavilion', 'Cloud, Compute & Chips', 'AI cloud platforms, GPUs, semiconductors, MLOps', '', ['itservices', 'manufacturing'], []],
  ['startup-pavilion', 'pavilion', 'Startup Pavilion', "India's most promising AI startups", '', [], []],
  ['global-pavilion', 'pavilion', 'Global Pavilion', 'International AI companies & delegations', '', [], []],
]

export const READY_MADE = RAW.map(([id, group, name, line, gov, industries, ministries]) => ({ id, group, name, line, gov, industries, ministries }))

// The website's page for a segment (11 Dec 2026, scripts/gen-sector-pages.mjs): the card on
// /exhibition links to it. A segment added in Admin with another id simply has no link.
export const SECTOR_PAGES = {
  'health': { href: '/ai-in-healthcare', label: 'AI in Healthcare' },
  'banking-finance': { href: '/ai-in-banking', label: 'AI in Banking & Finance' },
  'insurance': { href: '/ai-in-insurance', label: 'AI in Insurance' },
  'robotics': { href: '/ai-in-robotics', label: 'Robotics & Physical AI' },
  'cybersecurity': { href: '/ai-in-cybersecurity', label: 'AI in Cybersecurity' },
  'sovereign-ai': { href: '/sovereign-ai', label: 'Sovereign AI & Indian Language Models' },
  'agriculture-rural': { href: '/ai-in-agriculture', label: 'AI in Agriculture' },
  'manufacturing': { href: '/ai-in-manufacturing', label: 'AI in Manufacturing' },
  'energy-climate': { href: '/ai-in-energy', label: 'AI in Energy & Climate' },
  'mobility-logistics': { href: '/ai-in-transport-and-logistics', label: 'AI in Transport & Logistics' },
  'defence-security': { href: '/ai-in-defence', label: 'AI in Defence & Security' },
  'education-skills': { href: '/ai-in-education', label: 'AI in Education' },
  'digital-india': { href: '/ai-in-telecom', label: 'AI in Telecom & Digital India' },
  'retail-consumer': { href: '/ai-in-retail', label: 'AI in Retail & E-commerce' },
  'media-tourism': { href: '/ai-in-media', label: 'AI in Media & Entertainment' },
  'cities-infrastructure': { href: '/ai-in-smart-cities', label: 'AI in Smart Cities' },
  'science-space': { href: '/ai-in-science-and-space', label: 'AI in Science & Space' },
  'inclusion-justice': { href: '/ai-for-social-good', label: 'AI for Social Good' },
  'governance-states': { href: '/ai-in-governance', label: 'AI in Governance' },
  'generative-ai': { href: '/generative-ai', label: 'Generative AI & AI Agents' },
  'infra-cloud': { href: '/ai-infrastructure-and-cloud', label: 'AI Infrastructure & Cloud' },
  'gcc': { href: '/ai-in-gccs', label: 'AI in GCCs' },
  // The pavilion where the infrastructure track's booths are (12 Dec 2026).
  'cloud-compute': { href: '/ai-infrastructure-and-cloud', label: 'AI Infrastructure & Cloud' },
}

// Partners (9 Dec 2026, the organiser: "we need to add skill partner as well as university
// partner, ai partner"). A partner is an organisation: a skill partner (a sector skill council
// or a training body), a university partner (hosts the sector's campus roundtables), an AI
// partner (shows AI at work in the sector). They sit in the same list as the chairs and take
// the same steps (shortlisted, invited, confirmed, shown); the organisation is what the website
// names, and the person typed with it is only the team's contact there.
export const ROLES = { chair: 'Chair', cochair: 'Co-chair', skill: 'Skill partner', university: 'University partner', ai: 'AI partner' }
export const PARTNER_ROLES = ['skill', 'university', 'ai']
export const isPartner = (role) => PARTNER_ROLES.includes(role)
export const SIDES = { government: 'Government (serving or retired)', industry: 'Industry leader' }
export const PERSON_STATUS = { shortlist: 'Shortlisted', invited: 'Invited', confirmed: 'Confirmed', declined: 'Declined' }
export const EVENT_KINDS = { roundtable: 'Roundtable', panel: 'Panel discussion' }
export const EVENT_WHERE = { campus: 'On a campus (before Delhi)', zoom: 'Over Zoom (before Delhi)', delhi: 'At Delhi 2027 (on the ground)' }
export const EVENT_STATUS = { idea: 'Idea', planned: 'Planned', confirmed: 'Confirmed', done: 'Done', cancelled: 'Cancelled' }

// people: chairs and co-chairs; partners counted on their own.
export const LIMITS = { segments: 80, people: 12, partners: 15, events: 40 }

const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const oneOf = (v, map, dflt) => (Object.prototype.hasOwnProperty.call(map, v) ? v : dflt)
const keys = (v, n = 60) => (Array.isArray(v) ? [...new Set(v.map((k) => String(k || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30)).filter(Boolean))].slice(0, n) : [])
export const slugOf = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
const shortId = () => Math.random().toString(36).slice(2, 10)

// One person, or one partner, as the team typed them. Returns null when there is no name (for
// a partner: no organisation and no name).
export function cleanPerson(p) {
  if (!p || typeof p !== 'object') return null
  const role = oneOf(p.role, ROLES, 'chair')
  const name = str(p.name, 120)
  const org = str(p.org, 160)
  if (!(isPartner(role) ? org || name : name)) return null
  const email = str(p.email, 160).toLowerCase()
  return {
    id: str(p.id, 20) || shortId(),
    role,
    side: oneOf(p.side, SIDES, isPartner(role) ? 'industry' : 'government'),
    name,
    title: str(p.title, 160),
    org,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
    mobile: str(p.mobile, 30).replace(/[^\d+ ]/g, '').trim(),
    status: oneOf(p.status, PERSON_STATUS, 'shortlist'),
    show: !!p.show,
    note: str(p.note, 600),
  }
}

// One roundtable or panel. Returns null when there is no title.
export function cleanEvent(e) {
  if (!e || typeof e !== 'object') return null
  const title = str(e.title, 160)
  if (!title) return null
  const date = str(e.date, 10)
  return {
    id: str(e.id, 20) || shortId(),
    kind: oneOf(e.kind, EVENT_KINDS, 'roundtable'),
    where: oneOf(e.where, EVENT_WHERE, 'zoom'),
    title,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '',
    place: str(e.place, 200),
    status: oneOf(e.status, EVENT_STATUS, 'idea'),
    note: str(e.note, 600),
  }
}

// One segment. Throws an Error with a plain sentence when it cannot be kept.
export function cleanSegment(s, opts = {}) {
  if (!s || typeof s !== 'object') throw new Error('That segment came through empty. Reload and try again.')
  const name = str(s.name, 80)
  if (!name) throw new Error('A segment needs a name.')
  const people = (Array.isArray(s.people) ? s.people : []).map(cleanPerson).filter(Boolean)
  const events = (Array.isArray(s.events) ? s.events : []).map(cleanEvent).filter(Boolean)
  const partners = people.filter((p) => isPartner(p.role)).length
  if (people.length - partners > LIMITS.people) throw new Error('A segment can list at most ' + LIMITS.people + ' people as chair or co-chair. Remove some who declined.')
  if (partners > LIMITS.partners) throw new Error('A segment can list at most ' + LIMITS.partners + ' partners. Remove some that declined.')
  if (events.length > LIMITS.events) throw new Error('A segment can list at most ' + LIMITS.events + ' roundtables and panels.')
  const id = slugOf(s.id || '') || slugOf(name) || shortId()
  return {
    id: opts.keepId ? (str(s.id, 60) || id) : id,
    group: oneOf(s.group, Object.fromEntries(GROUPS.map((g) => [g.key, 1])), 'sector'),
    name,
    line: str(s.line, 200),
    gov: str(s.gov, 200),
    focus: !!s.focus,
    industries: keys(s.industries),
    ministries: keys(s.ministries),
    people,
    events,
    note: str(s.note, 1000),
    rev: Math.max(0, Math.floor(Number(s.rev) || 0)),
  }
}

// The list as stored, or the ready-made list when nothing has been saved yet.
export function segmentsFrom(stored) {
  let list = null
  try { const v = typeof stored === 'string' ? JSON.parse(stored) : stored; if (v && Array.isArray(v.segments)) list = v.segments } catch { list = null }
  if (!list) return { segments: READY_MADE.map((r) => ({ ...r, people: [], events: [], note: '', rev: 0 })), stored: false }
  const out = []
  const seen = new Set()
  for (const s of list) {
    try { const c = cleanSegment(s, { keepId: true }); if (!seen.has(c.id)) { seen.add(c.id); out.push(c) } } catch { /* a broken row is skipped, never the page */ }
  }
  return { segments: out, stored: true }
}

// Chair first, then co-chair, then the skill, university and AI partners; only those confirmed
// and ticked for the website. A partner is named by its organisation alone, never its contact.
const ROLE_ORDER = Object.keys(ROLES)
export function publicChairs(seg) {
  return (seg.people || []).filter((p) => p.status === 'confirmed' && p.show)
    .sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role))
    .map((p) => (isPartner(p.role)
      ? { role: ROLES[p.role], name: p.org || p.name, title: '', org: '' }
      : { role: ROLES[p.role], name: p.name, title: p.title, org: p.org }))
}

// What anyone may see: no email, no mobile, no notes, no one unconfirmed.
export function publicSegments(segments) {
  return segments.map((s) => ({ id: s.id, group: s.group, name: s.name, line: s.line, gov: s.gov, chairs: publicChairs(s) }))
}

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))

// The block between <!-- segments:start --> and <!-- segments:end --> on /exhibition.
export function renderSegments(pub) {
  const delays = ['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3', 'reveal-delay-4']
  const out = []
  for (const g of GROUPS) {
    const list = pub.filter((s) => s.group === g.key)
    if (!list.length) continue
    out.push('                <div class="seg-group" id="segments-' + g.key + '">')
    out.push('                <h3 class="seg-group-title">' + esc(g.title) + '</h3>')
    out.push('                <p class="seg-group-note">' + esc(g.note) + '</p>')
    out.push('                <div class="zone-grid">')
    list.forEach((s, i) => {
      const chairs = (s.chairs || []).map((p) => '<li><b>' + esc(p.role) + ':</b> ' + esc(p.name) + (p.title || p.org ? ', ' + esc([p.title, p.org].filter(Boolean).join(', ')) : '') + '</li>').join('')
      out.push('                <div class="zone-card reveal ' + delays[i % 4] + '" id="segment-' + esc(s.id) + '"><h3>' + esc(s.name) + '</h3>' +
        (s.line && s.gov ? '<p class="seg-line"><b>Industry:</b> ' + esc(s.line) + '</p><p class="seg-line"><b>Government:</b> ' + esc(s.gov) + '</p>' : s.line ? '<p>' + esc(s.line) + '</p>' : '') +
        (chairs ? '<ul class="seg-chairs">' + chairs + '</ul>' : '') +
        (SECTOR_PAGES[s.id] ? '<a class="seg-more" href="' + SECTOR_PAGES[s.id].href + '">' + esc(SECTOR_PAGES[s.id].label) + ' <i class="fas fa-arrow-right" aria-hidden="true"></i></a>' : '') +
        '<div class="zone-count">' + esc(g.chip) + '</div></div>')
    })
    out.push('                </div>')
    out.push('                </div>')
  }
  return out.join('\n')
}

export function fillSegments(src, block) {
  const a = src.indexOf('<!-- segments:start -->')
  const b = src.indexOf('<!-- segments:end -->')
  if (a < 0 || b < a) return src
  const head = src.slice(0, a + '<!-- segments:start -->'.length)
  const lineStart = src.lastIndexOf('\n', b) + 1
  return head + '\n' + block + '\n' + src.slice(lineStart)
}

// /government's "Find your sector" (16 Dec 2026, the organiser: "on govt tab and page should we
// mention the sector/ departments/ ministery", then "mention some use cases of govt as
// example"). The same sector segments as /exhibition, government side first. The use cases
// are examples of what AI can do in that area of government, not work any Ministry has
// agreed to show: no Ministry is named (see the note at the top of this file). A segment
// added in Admin that has no examples here still shows, with its government line.
export const GOV_USES = {
  'health': ['Outbreak alerts from hospital and lab data', 'X-ray and TB screening at primary health centres', 'Faster claim checks in public health insurance'],
  'banking-finance': ['Spotting fake invoices and tax evasion', 'Fraud alerts in payments and public sector banks', 'Answering taxpayers’ questions in Indian languages'],
  'agriculture-rural': ['Crop advice and pest alerts on farmers’ phones, in their language', 'Crop loss estimates from satellite images', 'Tracking rural works and wage payments'],
  'manufacturing': ['Matching MSMEs with buyers and credit', 'Quality checks on factory lines', 'Faster clearances for new units'],
  'energy-climate': ['Forecasting power demand and solar and wind output', 'Finding power theft and line losses', 'Air quality and pollution forecasts'],
  'mobility-logistics': ['Predicting track, signal and engine faults', 'Finding road accident hotspots', 'Faster cargo clearance at ports'],
  'defence-security': ['Watching borders and coasts from drone and camera feeds', 'Crime pattern analysis for police', 'Early warnings for floods and cyclones'],
  'education-skills': ['Teaching help in every Indian language', 'Finding students at risk of dropping out', 'Matching job seekers with jobs and training'],
  'digital-india': ['Stopping cyber attacks on government systems', 'Blocking spam calls and phone fraud', 'Help desks that answer citizens day and night'],
  'retail-consumer': ['Watching stocks and supply in ration shops', 'Sorting and answering consumer complaints', 'Spotting misleading online ads'],
  'media-tourism': ['Public information in every Indian language', 'Spotting fake news and deepfakes', 'Help for tourists in their own language'],
  'cities-infrastructure': ['Finding water leaks and watching supply', 'Smarter traffic signals and waste collection', 'Faster checks of building plans'],
  'science-space': ['Monsoon and weather forecasts', 'Reading satellite images of land, water and crops', 'Faster, cleaner survey data'],
  'inclusion-justice': ['Getting welfare benefits to the right people', 'Searching judgments in Indian languages', 'Voice and sign language tools for people with disabilities'],
  'governance-states': ['Routing and answering public grievances', 'Drafting notes, letters and replies', 'Planning from district-level data'],
  'infra-cloud': ['AI compute for departments, on Indian soil', 'Keeping citizens’ data safe and in India', 'Shared datasets for Indian AI models'],
  'gcc': ['Bringing global capability centres to a state', 'Skills plans for the jobs they create', 'Single-window approvals for new centres'],
}

export function renderGovSectors(pub) {
  const delays = ['', ' reveal-delay-1', ' reveal-delay-2']
  const out = ['                <ul class="gv-find">']
  pub.filter((s) => s.group === 'sector').forEach((s, i) => {
    const uses = GOV_USES[s.id] || []
    const chairs = (s.chairs || []).map((p) => '<li><b>' + esc(p.role) + ':</b> ' + esc(p.name) + (p.title || p.org ? ', ' + esc([p.title, p.org].filter(Boolean).join(', ')) : '') + '</li>').join('')
    out.push('                <li class="reveal' + delays[i % 3] + '" id="gov-sector-' + esc(s.id) + '"><h3>' + esc(s.name) + '</h3>' +
      (s.gov ? '<p class="gv-find-gov">' + esc(s.gov) + '</p>' : '') +
      (uses.length ? '<p class="gv-find-eg">For example</p><ul class="gv-find-uses">' + uses.map((u) => '<li>' + esc(u) + '</li>').join('') + '</ul>' : '') +
      (chairs ? '<ul class="seg-chairs">' + chairs + '</ul>' : '') +
      '<div class="gv-find-links"><a href="#nominate" data-sector="' + esc(s.name) + '">Nominate an initiative <i class="fas fa-arrow-right" aria-hidden="true"></i></a>' +
      (SECTOR_PAGES[s.id] ? '<a class="gv-find-more" href="' + SECTOR_PAGES[s.id].href + '">' + esc(SECTOR_PAGES[s.id].label) + '</a>' : '') +
      '</div></li>')
  })
  out.push('                </ul>')
  return out.join('\n')
}

export function fillGovSectors(src, block) {
  const a = src.indexOf('<!-- gov-sectors:start -->')
  const b = src.indexOf('<!-- gov-sectors:end -->')
  if (a < 0 || b < a) return src
  const head = src.slice(0, a + '<!-- gov-sectors:start -->'.length)
  const lineStart = src.lastIndexOf('\n', b) + 1
  return head + '\n' + block + '\n' + src.slice(lineStart)
}

// The invitation, as words a team member copies into an email from their own address on
// our domain (not from register@, which stays in BCC: the organiser, 9 Dec 2026). Nothing here claims anyone has agreed or that any body backs it.
// What each kind of partner is asked to do (9 Dec 2026).
const PARTNER_ASKS = {
  skill: [
    'help shape the segment’s sessions on jobs and skills: the work AI is changing in this sector, and the training people need for it;',
    'run a short skilling session or workshop for the segment, before the event (on a campus or over Zoom) or in Delhi;',
    'bring trainers, employers and learners from the sector into the segment’s discussions.',
  ],
  university: [
    'host one of the segment’s roundtables or panel discussions on your campus before the event;',
    'bring faculty and students whose work is in this sector, and research worth showing;',
    'take part in the segment’s panel or roundtable on the ground at Bharat Mandapam in July.',
  ],
  ai: [
    'show AI at work in this sector at the segment’s panel or roundtable: a live demonstration or a case study;',
    'bring a technical leader into the segment’s discussions, before the event and in Delhi;',
    'help the people in the room see what is ready to use today and what it takes to adopt it.',
  ],
}
const PARTNER_WORDS = { skill: 'skill partner', university: 'university partner', ai: 'AI partner' }

export function invitationText(seg, person) {
  const dear = person.name ? 'Dear ' + person.name + ',' : 'Dear Sir or Madam,'
  const about = 'Bharat AI Innovation comes to Delhi on 28 and 29 July 2027, at Bharat Mandapam. This edition is organised in sector segments. Each brings the companies in one area of the economy together with the public bodies that govern it, through roundtables and panel discussions.'
  const close = [
    'Our team looks after the invitations, the venues, the Zoom calls and the logistics, and will agree the time it needs with you in advance.',
    '',
    'May we call you to talk it over?',
    '',
    'Warm regards,',
  ]
  if (isPartner(person.role)) {
    const words = PARTNER_WORDS[person.role]
    const Words = words.charAt(0).toUpperCase() + words.slice(1)
    const who = person.org || 'your organisation'
    return [
      'Subject: Invitation to be the ' + words + ' of the ' + seg.name + ' segment at Bharat AI Innovation, Delhi 2027',
      '',
      dear,
      '',
      about,
      '',
      'We would be glad to have ' + who + ' as the ' + words + ' of the ' + seg.name + ' segment.',
      '',
      'As ' + words + ', ' + who + ' would:',
      ...PARTNER_ASKS[person.role].map((x) => '- ' + x),
      '',
      'Once you agree, we would name ' + who + ' as the segment’s ' + Words + ' on our website and in the programme.',
      '',
      ...close,
    ].join('\n')
  }
  const role = person.role === 'cochair' ? 'Co-chair' : 'Chair'
  const lower = role === 'Chair' ? 'chair' : 'co-chair'
  return [
    'Subject: Invitation to ' + lower + ' the ' + seg.name + ' segment at Bharat AI Innovation, Delhi 2027',
    '',
    dear,
    '',
    about,
    '',
    'We would be honoured if you would ' + lower + ' the ' + seg.name + ' segment.',
    '',
    'As ' + role + ', you would:',
    '- shape the segment: the questions it takes up and who should be in the room;',
    '- lead a roundtable or panel discussion before the event, on a university campus or over Zoom;',
    '- chair the segment’s panel or roundtable on the ground at Bharat Mandapam in July.',
    '',
    ...close,
  ].join('\n')
}
