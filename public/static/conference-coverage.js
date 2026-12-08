/* Admin -> Conference -> Coverage (8 Dec 2026). The organiser: "in programme coverage we
 * need to cover all functional areas and all industries and cover all major ministries
 * and departments".
 *
 * One global, ConfCoverage, used by ConfDesk (public/static/conference-admin.js), which
 * draws the tab and runs its buttons. Nothing here talks to the server: it reads the
 * programme ConfDesk already has (GET /api/admin/events/:id/conference).
 *
 * How a session counts, for each function, industry and ministry on the lists below:
 *  - covered (green): a published session's own words (title, description, track,
 *    topic) name it, or, for a ministry or department, someone on a published session
 *    works there (their role and organisation);
 *  - planned (amber): only a draft does, or a team note's "Covers:" line names it
 *    ("Covers: Healthcare and hospitals; Ministry of Health and Family Welfare");
 *  - missing (red): nothing does.
 * Breaks, networking and ceremonies never count.
 *
 * A team note is never shown to attendees, so a ministry the team still has to invite
 * goes there, never in a title: no session may say a ministry takes part before it does. */
(function (global) {
  'use strict';

  // [key, chip, regex]. A chip's own words always count too.
  var FUNCTIONS = [
    ['strategy', 'Leadership and strategy', /\b(leadership|strategy|strategic|boardrooms?|board of directors|cxos?|c-suite|ceos?)\b|business value|operating model/],
    ['finance', 'Finance and accounts', /\b(finance|cfos?|accounting|accountants?|accounts payable|audit|auditing|treasury|taxation|tax|invoic\w*|fp&a)\b/],
    ['sales', 'Sales', /\b(sales|selling|go-to-market|gtm|lead generation|crm)\b/],
    ['marketing', 'Marketing and brand', /\b(marketing|marketers?|brands?|branding|advertis\w*|cmos?|campaigns?)\b/],
    ['service', 'Customer service and experience', /\b(customer (service|support|experience|care)|cx|contact cent(re|er)s?|call cent(re|er)s?|chatbots?|voice ?bots?|help ?desks?)\b/],
    ['hr', 'HR and talent', /\b(hr|human resources?|talent|hiring|recruit\w*|workforce|chros?|future of work|jobs)\b/],
    ['skilling', 'Training and skilling', /\b(skill\w*|reskill\w*|upskill\w*|training (programmes?|programs?|for (staff|employees|teams|people))|teacher training|vocational|learning and development|l&d|capacity building)\b/],
    ['operations', 'Operations', /\b(operations|operational|process automation|back office|shared services|productivity)\b/],
    ['supply', 'Supply chain and procurement', /\b(supply chains?|procurement|purchasing|sourcing|inventory|warehous\w*|vendors?|demand planning|logistics)\b/],
    ['it', 'IT and engineering', /\b(it (services|teams?|departments?|leaders?)|cios?|ctos?|software|engineering|engineers?|developers?|devops|mlops|llmops|cloud|coding|llms?|fine-tun\w*|machine learning|agents?|agentic)\b/],
    ['data', 'Data and analytics', /\b(data|analytics|business intelligence|dashboards?|data science)\b/],
    ['security', 'Cybersecurity', /\b(cyber\w*|security|cisos?|fraud|threats?|zero trust)\b/],
    ['legal', 'Legal, risk and compliance', /\b(legal|lawyers?|compliance|regulat\w*|risks?|privacy|dpdp|contracts?|ethics|ethical|responsible ai|ai governance)\b/],
    ['product', 'Product and research', /\b(product (management|managers?|development|teams?)|r&d|research|prototyp\w*|design thinking|ux)\b/],
  ];
  var INDUSTRIES = [
    ['banking', 'Banking and financial services', /\b(bank\w*|bfsi|financial (services|inclusion)|lending|loans?|credit|nbfcs?|fintech|payments?|upi|wealth|capital markets?|mutual funds?|microfinance)\b/],
    ['insurance', 'Insurance', /\b(insur\w*|insurtech|underwrit\w*)\b/],
    ['health', 'Healthcare and hospitals', /\b(health\w*|hospitals?|medical|clinical|clinics?|patients?|doctors?|diagnos\w*|telemedicine)\b/],
    ['pharma', 'Pharma and life sciences', /\b(pharma\w*|drugs?|molecules?|life sciences|biotech\w*|genomics?|medicines)\b/],
    ['manufacturing', 'Manufacturing', /\b(manufactur\w*|factor(y|ies)|industry 4\.0|industrial|shop ?floor|predictive maintenance|quality control)\b/],
    ['auto', 'Automotive and mobility', /\b(automotive|automobiles?|cars?|vehicles?|evs?|electric vehicles?|mobility)\b/],
    ['retail', 'Retail and e-commerce', /\b(retail\w*|e-?commerce|shoppers?|stores?|d2c|ondc)\b/],
    ['fmcg', 'FMCG and consumer goods', /\b(fmcg|consumer goods|cpg|consumer products?|food and beverages?|beverages?)\b/],
    ['telecom', 'Telecom', /\b(telecom\w*|telcos?|5g|6g|connectivity|spectrum)\b/],
    ['itservices', 'IT services and software', /\b(it services|software (companies|industry|services|products?)|saas|gccs?|global capability cent(re|er)s?|outsourcing|bpo|bpm|technology services)\b/],
    ['media', 'Media, entertainment and gaming', /\b(media|entertainment|films?|cinema|ott|broadcast\w*|news|gaming|games|music|content creators?|animation|vfx)\b/],
    ['education', 'Education', /\b(education|edtech|schools?|universit(y|ies)|colleges?|students?|teachers?|learning outcomes|assessments?|exams?|examinations?)\b/],
    ['agriculture', 'Agriculture and food', /\b(agri\w*|farm\w*|crops?|kisan|food processing|dairy|fisher(y|ies)|irrigation|soil)\b/],
    ['energy', 'Energy, power and utilities', /\b(energy|power (sector|plants?|distribution|grids?|utilities)|electricity|utilit(y|ies)|grids?|renewables?|solar|wind energy|oil (and|&) gas|petroleum|discoms?)\b/],
    ['logistics', 'Logistics and transport', /\b(logistics|shipping|freight|ports?|rail\w*|airlines?|aviation|airports?|transport\w*|fleets?|last-mile)\b/],
    ['realestate', 'Real estate and infrastructure', /\b(real estate|construction|physical infrastructure|smart cit(y|ies)|urban (planning|development|local bodies)|cities|housing|land|land records|property|properties|cement|data cent(re|er)s?)\b/],
    ['travel', 'Travel, tourism and hospitality', /\b(travel|tourism|tourists?|hospitality|hotels?|restaurants?)\b/],
    ['defence', 'Defence, aerospace and space', /\b(defen[cs]e|military|armed forces|aerospace|space ?tech\w*|space (sector|technology|missions?)|satellites?|drones?)\b/],
    ['public', 'Government and public services', /\b(government|governance|public (services?|sector|infrastructure)|citizens?|e-governance|digital public infrastructure|dpi|psus?|municipal\w*)\b/],
    ['professional', 'Legal and professional services', /\b(legal (services|tech|industry)|legaltech|law firms?|courts?|judiciary|consulting|consultancy|chartered accountants?|audit firms?)\b/],
    ['textiles', 'Textiles and apparel', /\b(textiles?|apparel|garments?|fashion|handlooms?|handicrafts?)\b/],
    ['mining', 'Mining, metals and chemicals', /\b(mining|mines|minerals?|metals?|steel|aluminium|chemicals?|fertili[sz]ers?)\b/],
    ['social', 'Social sector and NGOs', /\b(ngos?|non-?profits?|social (sector|impact|good)|csr|philanthrop\w*|livelihoods?|tribal communities|self-help groups?)\b/],
  ];
  var STATES = 'andhra pradesh|arunachal pradesh|assam|bihar|chhattisgarh|goa|gujarat|haryana|himachal pradesh|jharkhand|karnataka|kerala|madhya pradesh|maharashtra|manipur|meghalaya|mizoram|nagaland|odisha|punjab|rajasthan|sikkim|tamil nadu|telangana|tripura|uttar pradesh|uttarakhand|west bengal|jammu and kashmir|ladakh|puducherry|chandigarh|delhi government|government of delhi|gnctd';
  // The Government of India's major ministries and departments, then NITI Aayog and the states.
  var MINISTRIES = [
    ['meity', 'MeitY (Electronics and IT)', /\bmeity\b|electronics (and|&) (information technology|it)\b|\bindiaai\b|india ?ai mission|\buidai\b|\baadhaar\b|national informatics|\bnic\b|cert-in|\bc-?dac\b|\bstpi\b|\bmygov\b|digital india corporation/, 'Ministry of Electronics and Information Technology'],
    ['health', 'Health and Family Welfare', /ministry of health|health (and|&) family welfare|\bmohfw\b|national health authority|\bnha\b|\bicmr\b|\babdm\b|ayushman bharat digital/, 'Ministry of Health and Family Welfare'],
    ['ayush', 'AYUSH', /\bayush\b/, 'Ministry of AYUSH'],
    ['education', 'Education (MoE)', /ministry of education|department of (school education|higher education)|\baicte\b|\bugc\b|\bncert\b|\bcbse\b/, 'Ministry of Education'],
    ['agriculture', 'Agriculture and Farmers Welfare', /ministry of agriculture|agriculture (and|&) farmers|farmers[’']? welfare|\bicar\b/, 'Ministry of Agriculture and Farmers Welfare'],
    ['fisheries', 'Fisheries, Animal Husbandry and Dairying', /(ministry|department) of fisheries|animal husbandry|dairying/, 'Ministry of Fisheries, Animal Husbandry and Dairying'],
    ['finance', 'Finance (incl. Financial Services, Revenue)', /ministry of finance|department of (financial services|revenue|economic affairs|expenditure)|\bcbdt\b|\bcbic\b|income tax department|\bgstn\b|gst network/, 'Ministry of Finance'],
    ['home', 'Home Affairs', /home affairs|\bmha\b|\bncrb\b|\bi4c\b|cyber ?crime coordination/, 'Ministry of Home Affairs'],
    ['defence', 'Defence', /ministry of defen[cs]e|department of (defen[cs]e|military affairs)|\bdrdo\b|indian (army|navy|air force)|\bdio\b|defen[cs]e innovation organi[sz]ation|\bidex\b/, 'Ministry of Defence'],
    ['railways', 'Railways', /ministry of railways|indian railways|railway board|\bcris\b/, 'Ministry of Railways'],
    ['roads', 'Road Transport and Highways', /road transport|highways|\bnhai\b|\bmorth\b/, 'Ministry of Road Transport and Highways'],
    ['aviation', 'Civil Aviation', /civil aviation|\bdgca\b|airports authority|digi ?yatra/, 'Ministry of Civil Aviation'],
    ['shipping', 'Ports, Shipping and Waterways', /ports,? shipping|shipping (and|&) waterways|inland waterways|\bmopsw\b/, 'Ministry of Ports, Shipping and Waterways'],
    ['power', 'Power', /ministry of power|power ministry|central electricity authority|power grid corporation|\bntpc\b/, 'Ministry of Power'],
    ['mnre', 'New and Renewable Energy', /new (and|&) renewable energy|\bmnre\b|solar energy corporation|\bseci\b/, 'Ministry of New and Renewable Energy'],
    ['petroleum', 'Petroleum and Natural Gas', /petroleum (and|&) natural gas|\bmopng\b|\bongc\b|indian oil|\biocl\b|\bbpcl\b|\bhpcl\b|\bgail\b/, 'Ministry of Petroleum and Natural Gas'],
    ['coal', 'Coal, Mines and Steel', /ministr(y|ies) of (coal|mines|steel)|coal india|\bnmdc\b|steel authority/, 'Ministries of Coal, Mines and Steel'],
    ['rural', 'Rural Development', /rural development|\bmord\b|\bm?nrega\b|\bnrlm\b|deendayal antyodaya/, 'Ministry of Rural Development'],
    ['panchayat', 'Panchayati Raj', /panchayati raj|gram panchayats?|\bsvamitva\b/, 'Ministry of Panchayati Raj'],
    ['housing', 'Housing and Urban Affairs', /housing (and|&) urban|urban affairs|\bmohua\b|smart cities mission/, 'Ministry of Housing and Urban Affairs'],
    ['jal', 'Jal Shakti (water)', /jal shakti|drinking water (and|&) sanitation|water resources|jal jeevan/, 'Ministry of Jal Shakti'],
    ['wcd', 'Women and Child Development', /women (and|&) child development|\bmwcd\b|anganwadi|poshan/, 'Ministry of Women and Child Development'],
    ['skills', 'Skill Development and Entrepreneurship', /skill development (and|&) entrepreneurship|\bmsde\b|\bnsdc\b|skill india/, 'Ministry of Skill Development and Entrepreneurship'],
    ['labour', 'Labour and Employment', /labour (and|&) employment|ministry of labour|\bepfo\b|\besic\b|e-shram|national career service/, 'Ministry of Labour and Employment'],
    ['commerce', 'Commerce and Industry (DPIIT)', /commerce (and|&) industry|ministry of commerce|\bdpiit\b|promotion of industry (and|&) internal trade|startup india|invest india|\bdgft\b|government e-?marketplace|\bgem\b|\bondc\b/, 'Ministry of Commerce and Industry'],
    ['msme', 'MSME', /ministry of (micro|msme)|msme ministry|development commissioner,? \(?msme|\bnsic\b|\bkvic\b/, 'Ministry of Micro, Small and Medium Enterprises'],
    ['telecom', 'Communications (Telecom, Posts)', /department of telecom\w*|\(dot\)|ministry of communications|department of posts|india post|\bc-dot\b|\btrai\b/, 'Ministry of Communications'],
    ['science', 'Science and Technology (DST, DBT, CSIR)', /science (and|&) technology|\bdst\b|department of biotechnology|\bcsir\b|\bdsir\b|anusandhan national research|\banrf\b/, 'Ministry of Science and Technology'],
    ['space', 'Space and Atomic Energy', /department of space|\bisro\b|\bin-?space\b|atomic energy|\bdae\b|\bbarc\b/, 'Department of Space and Department of Atomic Energy'],
    ['earth', 'Earth Sciences (IMD)', /earth sciences|\bimd\b|meteorolog\w*|\bmoes\b/, 'Ministry of Earth Sciences'],
    ['external', 'External Affairs', /external affairs|\bmea\b/, 'Ministry of External Affairs'],
    ['law', 'Law and Justice', /law (and|&) justice|ministry of law|department of justice|legislative department|e-?courts?|supreme court|high court/, 'Ministry of Law and Justice'],
    ['personnel', 'Personnel and Public Grievances (DoPT, DARPG)', /public grievances|\bdopt\b|\bdarpg\b|administrative reforms|karmayogi|\bcpgrams\b/, 'Ministry of Personnel, Public Grievances and Pensions'],
    ['tribal', 'Tribal Affairs', /tribal affairs/, 'Ministry of Tribal Affairs'],
    ['social', 'Social Justice and Empowerment', /social justice|persons with disabilities|\bdepwd\b|minority affairs/, 'Ministry of Social Justice and Empowerment'],
    ['environment', 'Environment, Forest and Climate Change', /environment,? forests?|climate change|\bmoefcc\b|ministry of environment/, 'Ministry of Environment, Forest and Climate Change'],
    ['textiles', 'Textiles', /ministry of textiles/, 'Ministry of Textiles'],
    ['tourism', 'Tourism and Culture', /ministr(y|ies) of (tourism|culture)|archaeological survey/, 'Ministries of Tourism and Culture'],
    ['food', 'Consumer Affairs, Food and Public Distribution', /consumer affairs|public distribution|food corporation of india|\bfci\b/, 'Ministry of Consumer Affairs, Food and Public Distribution'],
    ['foodproc', 'Food Processing Industries', /food processing industries|\bmofpi\b/, 'Ministry of Food Processing Industries'],
    ['cooperation', 'Cooperation', /ministry of co-?operation|co-?operatives?\b/, 'Ministry of Cooperation'],
    ['ib', 'Information and Broadcasting', /information (and|&) broadcasting|\bmib\b|prasar bharati|doordarshan|all india radio|\bpib\b/, 'Ministry of Information and Broadcasting'],
    ['corporate', 'Corporate Affairs', /corporate affairs/, 'Ministry of Corporate Affairs'],
    ['chemicals', 'Chemicals, Fertilizers and Pharmaceuticals', /chemicals (and|&) fertili[sz]ers|department of pharmaceuticals/, 'Ministry of Chemicals and Fertilizers'],
    ['heavy', 'Heavy Industries', /heavy industries/, 'Ministry of Heavy Industries'],
    ['youth', 'Youth Affairs and Sports', /youth affairs|sports authority of india|ministry of sports/, 'Ministry of Youth Affairs and Sports'],
    ['statistics', 'Statistics (MoSPI)', /statistics (and|&) programme implementation|\bmospi\b|national statistic/, 'Ministry of Statistics and Programme Implementation'],
    ['doner', 'North Eastern Region (DoNER)', /north eastern region|\bdoner\b/, 'Ministry of Development of North Eastern Region'],
    ['niti', 'NITI Aayog', /\bniti\b/, 'NITI Aayog'],
    ['states', 'State governments', new RegExp('state governments?|chief minister|\\b(' + STATES + ')\\b'), 'State governments'],
  ];
  var GROUPS = [
    { g: 'f', name: 'Business functions', items: FUNCTIONS, note: 'what a session is about' },
    { g: 'i', name: 'Industries', items: INDUSTRIES, note: 'what a session is about' },
    { g: 'm', name: 'Ministries and departments', items: MINISTRIES, note: 'a speaker who works there, or a session that names it' },
  ];

  // Sessions that fill the gaps: a starting programme for Delhi, written so every function,
  // industry and ministry above is covered at least once if all of them are added. The
  // words are what attendees would read. Ministries go in the team note as people to
  // invite, never in the title or the description.
  var PLAN = [
    { t: 'AI for Viksit Bharat: Governance That Reaches Every Citizen', type: 'panel', track: 'Government and public services', d: 'How ministries and states use AI to deliver services faster, settle grievances sooner and plan with better data.', f: ['strategy'], i: ['public'], m: ['personnel', 'niti', 'states', 'meity'] },
    { t: 'India’s AI Stack: Compute, Models and Data for Everyone', type: 'panel', track: 'IT and engineering', d: 'The compute, the Indian models and the shared datasets that let every company and department build with AI.', f: ['it', 'data'], i: ['itservices'], m: ['meity', 'science'] },
    { t: 'Health for All: AI from the Village Clinic to the City Hospital', type: 'panel', track: 'Healthcare and hospitals', d: 'Screening, diagnosis and hospital operations with AI, and what it takes to reach every district.', f: ['operations'], i: ['health'], m: ['health', 'ayush'] },
    { t: 'From Molecules to Medicines: AI in Pharma and Life Sciences', type: 'panel', track: 'Pharma and life sciences', d: 'Drug discovery, trials and quality with AI, from research labs to the factory.', f: ['product'], i: ['pharma'], m: ['chemicals', 'science'] },
    { t: 'Banking for Bharat: AI in Lending, Payments and Fraud', type: 'panel', track: 'Banking and financial services', d: 'Credit for the first-time borrower, safer payments and fraud caught before it happens.', f: ['security', 'legal'], i: ['banking'], m: ['finance'] },
    { t: 'Insurance for Every Indian: AI in Underwriting and Claims', type: 'panel', track: 'Insurance', d: 'Faster claims, fairer prices and cover for people insurance has never reached.', f: ['service'], i: ['insurance'], m: ['finance'] },
    { t: 'The AI Finance Team: Tax, Audit and Accounts', type: 'panel', track: 'Finance and accounts', d: 'What AI already does in tax filing, audit and the books, and what the CFO must still check.', f: ['finance'], i: ['professional'], m: ['finance', 'corporate'] },
    { t: 'Farmers First: AI for Crops, Weather, Water and Markets', type: 'panel', track: 'Agriculture and food', d: 'Advice in the farmer’s own language, weather a week ahead, water used well and fair prices at the market.', f: ['data'], i: ['agriculture'], m: ['agriculture', 'earth', 'jal', 'fisheries'] },
    { t: 'Food on Every Plate: AI from Farm to Fair-Price Shop', type: 'panel', track: 'FMCG and consumer goods', d: 'Forecasting, storage and distribution with AI, so less food is lost on the way.', f: ['supply'], i: ['fmcg', 'agriculture'], m: ['food', 'foodproc', 'cooperation'] },
    { t: 'Made in India, Made Smarter: AI on the Factory Floor', type: 'panel', track: 'Manufacturing', d: 'Quality checks, predictive maintenance and planning that small and large factories can afford.', f: ['operations'], i: ['manufacturing'], m: ['heavy', 'commerce', 'msme'] },
    { t: 'Moving India: AI for Rail, Road, Air and Ports', type: 'panel', track: 'Logistics and transport', d: 'Safer roads, punctual trains, smoother airports and faster ports with AI.', f: ['supply'], i: ['logistics', 'auto'], m: ['railways', 'roads', 'aviation', 'shipping'] },
    { t: 'Powering India: AI for the Grid, Renewables and Fuel', type: 'panel', track: 'Energy, power and utilities', d: 'Forecasting demand, balancing solar and wind, and running refineries and mines more safely.', f: ['operations'], i: ['energy', 'mining'], m: ['power', 'mnre', 'petroleum', 'coal'] },
    { t: 'Smart Cities, Smart Villages: AI for Housing, Water and Land', type: 'panel', track: 'Real estate and infrastructure', d: 'Planning, land records and city services with AI, from the municipal office to the gram panchayat.', f: ['data'], i: ['realestate', 'public'], m: ['housing', 'rural', 'panchayat', 'jal'] },
    { t: 'Learning That Works: AI in Schools, Colleges and Exams', type: 'panel', track: 'Education', d: 'Teaching in every language, fair assessment and measurable learning outcomes.', f: ['skilling'], i: ['education'], m: ['education'] },
    { t: 'Skilling a Billion: AI, Jobs and the Future of Work', type: 'panel', track: 'HR and talent', d: 'Which jobs change, how people reskill, and how young India gets ready for work with AI.', f: ['hr', 'skilling'], i: ['itservices'], m: ['skills', 'labour', 'youth'] },
    { t: 'Secure by Design: Cybersecurity and Trust in the Age of AI', type: 'panel', track: 'Cybersecurity', d: 'Deepfakes, fraud and attacks on AI systems, and how companies and government defend against them.', f: ['security'], i: ['itservices', 'banking'], m: ['home', 'meity'] },
    { t: 'AI for National Security: Defence and Space', type: 'panel', track: 'Defence, aerospace and space', d: 'Surveillance, logistics and satellites with AI, and how startups work with the armed forces.', f: ['product'], i: ['defence'], m: ['defence', 'space'] },
    { t: 'Connected India: AI in Telecom and Broadcasting', type: 'panel', track: 'Telecom', d: 'Self-running networks, 5G services and AI for public broadcasting.', f: ['it'], i: ['telecom', 'media'], m: ['telecom', 'ib'] },
    { t: 'Stories at Scale: AI in Media, Film and Gaming', type: 'panel', track: 'Media, entertainment and gaming', d: 'Dubbing into every Indian language, new kinds of content, and who owns what AI makes.', f: ['marketing'], i: ['media'], m: ['ib'] },
    { t: 'AI That Sells: Marketing, Sales and Customer Experience', type: 'panel', track: 'Sales', d: 'Better leads, campaigns that speak every language and customer service that answers at once.', f: ['marketing', 'sales', 'service'], i: ['retail', 'fmcg'], m: [] },
    { t: 'Retail and E-commerce: AI from Search to Doorstep', type: 'panel', track: 'Retail and e-commerce', d: 'Search in local languages, stock that is always right and deliveries that arrive on time.', f: ['supply', 'service'], i: ['retail'], m: ['commerce', 'food'] },
    { t: 'Law, Courts and Compliance: AI for Faster Justice', type: 'panel', track: 'Legal, risk and compliance', d: 'Translating judgments, clearing backlogs and staying compliant, with people still in charge.', f: ['legal'], i: ['professional'], m: ['law', 'corporate'] },
    { t: 'Responsible AI: Privacy, Rules and Trust', type: 'panel', track: 'Legal, risk and compliance', d: 'The data protection law, India’s AI rules and what every company must do to use AI safely.', f: ['legal'], i: ['public'], m: ['meity'] },
    { t: 'A Greener India: AI for Climate, Forests and Weather', type: 'panel', track: 'Energy, power and utilities', d: 'Early warnings, forest cover and cleaner air, measured and managed with AI.', f: ['data'], i: ['energy', 'social'], m: ['environment', 'earth'] },
    { t: 'No One Left Behind: AI for Women, Children and Communities', type: 'panel', track: 'Social sector and NGOs', d: 'Nutrition, safety, disability access and tribal welfare with AI, and how NGOs take it to the last mile.', f: ['operations'], i: ['social'], m: ['wcd', 'social', 'tribal'] },
    { t: 'India’s Makers: AI for Textiles, Handlooms and Crafts', type: 'panel', track: 'Textiles and apparel', d: 'Design, quality and selling to the world with AI, for mills and for weavers.', f: ['marketing'], i: ['textiles'], m: ['textiles', 'msme'] },
    { t: 'Visit India: AI for Tourism, Culture and Hospitality', type: 'panel', track: 'Travel, tourism and hospitality', d: 'Trip planning in every language, heritage brought to life and hotels that know their guests.', f: ['service'], i: ['travel'], m: ['tourism', 'aviation'] },
    { t: 'Counting What Matters: AI for Statistics and Data-Led Policy', type: 'panel', track: 'Data and analytics', d: 'Faster surveys, better numbers and policy that follows the evidence.', f: ['data'], i: ['public'], m: ['statistics', 'niti'] },
    { t: 'Beyond Pilots: Turning AI Spend into Business Value', type: 'panel', track: 'Leadership and strategy', d: 'CXOs on where AI paid for itself, where it did not, and how they decide what to fund next.', f: ['strategy', 'finance'], i: ['banking', 'manufacturing'], m: [] },
    { t: 'From Lab to Launch: Building AI Products India Needs', type: 'panel', track: 'Product and research', d: 'Research that becomes a product, and products that reach real users.', f: ['product'], i: ['itservices'], m: ['science'] },
    { t: 'Selling to Government: Startups, MSMEs and Public Procurement', type: 'panel', track: 'Supply chain and procurement', d: 'How a startup or an MSME sells AI to a ministry or a state: tenders, pilots and getting paid.', f: ['supply', 'sales'], i: ['public', 'itservices'], m: ['commerce', 'msme'] },
    { t: 'Cooperatives and Rural Livelihoods: AI for Bharat', type: 'panel', track: 'Agriculture and food', d: 'AI for self-help groups, cooperatives and village enterprises.', f: ['operations'], i: ['agriculture', 'social'], m: ['cooperation', 'rural', 'fisheries'] },
    { t: 'India and the World: AI Partnerships Across Borders', type: 'panel', track: 'Leadership and strategy', d: 'Trade, research and standards with other countries, and India’s place in the global AI economy.', f: ['strategy'], i: ['itservices'], m: ['external', 'commerce'] },
    { t: 'Every Region Counts: AI in the North-East and the States', type: 'panel', track: 'Government and public services', d: 'What states and the North-East are building with AI, and what they need next.', f: ['strategy'], i: ['public'], m: ['doner', 'states'] },
    { t: 'Hands-on: Build an AI Agent for Your Team', type: 'workshop', track: 'IT and engineering', d: 'Build a working assistant on your own laptop, step by step.', f: ['it', 'operations'], i: [], m: [] },
    { t: 'Hands-on: AI for HR, from Hiring to Learning', type: 'workshop', track: 'HR and talent', d: 'Job descriptions, screening and training plans with AI, done fairly.', f: ['hr', 'skilling'], i: [], m: [] },
  ];

  // ---------- reading the programme ----------
  var SKIP = { 'break': 1, networking: 1, ceremony: 1 };
  function low(v) { return String(v == null ? '' : v).toLowerCase().replace(/[’‘]/g, '\'').replace(/\s+/g, ' '); }
  function allItems() { var out = []; GROUPS.forEach(function (G) { G.items.forEach(function (it) { out.push({ g: G.g, k: it[0], name: it[1], re: it[2], full: it[3] || it[1] }); }); }); return out; }
  var ITEMS = allItems();
  var BY = {}; ITEMS.forEach(function (x) { BY[x.g + ':' + x.k] = x; });
  // A function or an industry also counts by its own name: "Insurance", "Telecom".
  function selfMatch(x, text) { var b = low(x.name); return x.g !== 'm' && b.length > 3 && text.indexOf(b) >= 0; }
  // A scheme or a court named in a session's words is a topic, not the ministry taking part:
  // those count only through a speaker who works there.
  var TOPIC_ONLY = /^(aadhaar|indiaai|india ?ai mission|abdm|ayushman bharat digital|gstn|gst network|digi ?yatra|startup india|invest india|gem|government e-?marketplace|ondc|skill india|jal jeevan|poshan|anganwadi|m?nrega|nrlm|deendayal antyodaya|svamitva|karmayogi|cpgrams|smart cities mission|e-?courts?|supreme court|high court|mygov|co-?operatives?|gram panchayats?|inland waterways|highways|water resources|climate change|meteorolog\w*|persons with disabilities|public distribution|national career service|e-shram)$/;
  function namedIn(x, text) {
    var re = new RegExp(x.re.source, 'g'), m;
    while ((m = re.exec(text))) { if (!TOPIC_ONLY.test(m[0])) return true; if (!m[0]) re.lastIndex++; }
    return false;
  }
  // "Covers: Healthcare and hospitals; Ministry of Health and Family Welfare" in a team note:
  // each name exactly as the chip or the ministry's full name, separated by semicolons.
  function coversLine(note) {
    var m = /(^|\n)\s*covers\s*:\s*([^\n]+)/i.exec(String(note || ''));
    return m ? m[2].split(';').map(function (v) { return low(v).replace(/[.\s]+$/, '').trim(); }).filter(Boolean) : [];
  }
  function speakerById(d) { var m = {}; ((d && d.speakers) || []).forEach(function (s) { m[Number(s.id)] = s; }); return m; }
  function textsOf(s, spBy) {
    // "Cyber Defence" in a company's name is security, not the defence industry.
    var words = low([s.title, s.description, s.track].concat((s.talks || []).map(function (t) { return t.topic || ''; })).join(' \n ')).replace(/cyber ?defen[cs]e/g, 'cybersecurity');
    // Each person on a line of their own, so the screen can say who made a ministry count.
    var lines = (s.links || []).map(function (l) { var p = spBy[Number(l.speaker_id)]; return p ? [p.name, p.role, p.organisation].filter(Boolean).join(', ') : ''; })
      .concat(String(s.speaker_title || '').split('|'), String(s.speaker_name || '').split(/,\s*(?![^()]*\))/), String(s.others || '').split(/,\s*(?![^()]*\))/))
      .concat((s.talks || []).map(function (t) { return [t.speaker_name, t.speaker_title, t.company].filter(Boolean).join(', '); }))
      .map(function (v) { return String(v || '').trim(); }).filter(Boolean);
    return { words: words, lines: lines, covers: coversLine(s.note) };
  }
  // How a session counts for an item: { w: 'speaker' | 'words' | 'note', who } or null.
  function why(x, t) {
    if (x.g === 'm') {
      for (var i = 0; i < t.lines.length; i++) if (x.re.test(low(t.lines[i]))) return { w: 'speaker', who: t.lines[i] };
      if (namedIn(x, t.words)) return { w: 'words' };
    } else if (x.re.test(t.words) || selfMatch(x, t.words)) return { w: 'words' };
    if (t.covers.indexOf(low(x.name)) >= 0 || t.covers.indexOf(low(x.full)) >= 0) return { w: 'note' };
    return null;
  }
  function analyse(d) {
    var spBy = speakerById(d);
    var res = {}; ITEMS.forEach(function (x) { res[x.g + ':' + x.k] = { item: x, hits: [], state: 'gap' }; });
    ((d && d.sessions) || []).forEach(function (s) {
      if (SKIP[s.session_type]) return;
      var t = textsOf(s, spBy), draft = s.status === 'draft';
      ITEMS.forEach(function (x) {
        var hit = why(x, t); if (!hit) return;
        var w = hit.w, r = res[x.g + ':' + x.k];
        r.hits.push({ id: s.id, title: s.title, start: s.start_time, room: s.room || '', draft: draft, why: w, who: hit.who || '' });
        if (!draft && w !== 'note') r.state = 'ok';
        else if (r.state !== 'ok') r.state = 'plan';
      });
    });
    var groups = GROUPS.map(function (G) {
      var rows = G.items.map(function (it) { return res[G.g + ':' + it[0]]; });
      var n = function (st) { return rows.filter(function (r) { return r.state === st; }).length; };
      return { g: G.g, name: G.name, note: G.note, rows: rows, ok: n('ok'), plan: n('plan'), gap: n('gap'), total: rows.length };
    });
    // The sessions still worth adding: those that fill a gap, most gaps first.
    var gaps = {}; groups.forEach(function (G) { G.rows.forEach(function (r) { if (r.state === 'gap') gaps[G.g + ':' + r.item.k] = 1; }); });
    var have = {}; ((d && d.sessions) || []).forEach(function (s) { have[low(s.title)] = 1; });
    var plan = PLAN.map(function (p, i) {
      var keys = keysOf(p), fills = keys.filter(function (k) { return gaps[k]; });
      return { i: i, p: p, keys: keys, fills: fills, added: !!have[low(p.t)] };
    }).filter(function (x) { return x.fills.length && !x.added; })
      .sort(function (a, b) { return b.fills.length - a.fills.length || a.i - b.i; });
    return { groups: groups, res: res, plan: plan, gaps: Object.keys(gaps).length };
  }
  function keysOf(p) {
    return p.f.map(function (k) { return 'f:' + k; }).concat(p.i.map(function (k) { return 'i:' + k; }), p.m.map(function (k) { return 'm:' + k; }));
  }
  // What "Add as a draft" puts in the session form.
  function preset(i) {
    var p = PLAN[Number(i)]; if (!p) return null;
    var name = function (k) { return BY[k] ? BY[k].full : k; };
    var f = p.f.map(function (k) { return name('f:' + k); }), ind = p.i.map(function (k) { return name('i:' + k); }), m = p.m.map(function (k) { return name('m:' + k); });
    var note = 'Covers: ' + f.concat(ind, m).join('; ') +
      (m.length ? '\nSpeakers to invite from: ' + m.join('; ') + '. Name them in the title only once they confirm.' : '');
    return { title: p.t, type: p.type, track: p.track, description: p.d, note: note, draft: true, duration: p.type === 'workshop' ? 90 : 45 };
  }

  // ---------- drawing ----------
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function when(t) {
    var x = new Date(String(t || '').slice(0, 10) + 'T00:00:00Z'); if (isNaN(x.getTime())) return '';
    var h = parseInt(String(t).slice(11, 13), 10), mm = String(t).slice(14, 16);
    return DAYS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MON[x.getUTCMonth()] + (isNaN(h) ? '' : ', ' + ((h % 12) || 12) + ':' + mm + (h < 12 ? ' am' : ' pm'));
  }
  var STATE_WORD = { ok: 'Covered', plan: 'Planned', gap: 'Missing' };
  var WHY_WORD = { words: 'the session’s words', speaker: 'a speaker who works there', note: 'the team note' };
  function css() {
    if (document.getElementById('cv-css')) return;
    var st = document.createElement('style'); st.id = 'cv-css';
    st.textContent =
      '.cv-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:12px}' +
      '.cv-sum div{background:var(--cm-card);border:1px solid var(--cm-line);border-radius:14px;padding:12px 14px}' +
      '.cv-sum b{display:block;font-size:22px;font-weight:800;line-height:1.1}.cv-sum span{display:block;font-size:12px;color:var(--cm-sub);margin-top:3px}' +
      '.cv-sum .is-gap b{color:var(--cm-bad)}.cv-sum .is-ok b{color:var(--cm-ok)}' +
      '.cv-group{background:var(--cm-card);border:1px solid var(--cm-line);border-radius:16px;padding:14px;margin-bottom:12px}' +
      '.cv-group h3{font-size:15px;font-weight:700;margin:0 0 2px}.cv-group h3 span{font-weight:600;color:var(--cm-sub);font-size:13px;margin-left:6px}' +
      '.cv-group>p{font-size:12px;color:var(--cm-faint);margin:0 0 10px}' +
      '.cv-chips{display:flex;flex-wrap:wrap;gap:6px}' +
      '.cv-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid;border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:600;cursor:pointer;min-height:32px;background:#fff;text-align:left}' +
      '.cv-chip.is-ok{border-color:#BFE5CB;background:#EEF9F1;color:#145C2E}.cv-chip.is-plan{border-color:#F6D9A8;background:#FFF8EB;color:#7A4A06}.cv-chip.is-gap{border-color:#F3C2C2;background:#FDF0F0;color:#8A1C12}' +
      '.cv-chip.is-open{box-shadow:0 0 0 2px var(--cm-ink)}.cv-chip small{font-weight:700;opacity:.75}' +
      '.cv-detail{margin-top:10px;border-top:1px dashed var(--cm-line);padding-top:10px;font-size:13px}' +
      '.cv-detail ul{margin:6px 0 0;padding:0;list-style:none}.cv-detail li{padding:6px 0;border-bottom:1px solid var(--cm-soft)}' +
      '.cv-detail li small{display:block;color:var(--cm-sub);font-size:11.5px}' +
      '.cv-plan{display:grid;gap:8px}.cv-sug{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;border:1px solid var(--cm-line);border-radius:12px;padding:10px 12px;background:#fff}' +
      '.cv-sug b{display:block;font-size:13.5px}.cv-sug p{margin:2px 0 6px;font-size:12px;color:var(--cm-sub)}' +
      '.cv-tags{display:flex;flex-wrap:wrap;gap:4px}.cv-tag{font-size:11px;font-weight:600;border-radius:999px;padding:2px 8px;background:#FDF0F0;color:#8A1C12;border:1px solid #F3C2C2}' +
      '@media (max-width:640px){.cv-sug{flex-direction:column}}';
    document.head.appendChild(st);
  }
  function chip(G, r, open) {
    var key = G.g + ':' + r.item.k;
    var n = r.hits.length;
    return '<button type="button" class="cv-chip is-' + r.state + (open === key ? ' is-open' : '') + '" data-cm="cov-open" data-k="' + esc(key) + '" aria-expanded="' + (open === key ? 'true' : 'false') + '" title="' + esc(STATE_WORD[r.state]) + '">' +
      '<i class="fas ' + (r.state === 'ok' ? 'fa-check' : r.state === 'plan' ? 'fa-pen' : 'fa-xmark') + '" aria-hidden="true"></i>' + esc(r.item.name) + (n ? ' <small>' + n + '</small>' : '') + '</button>';
  }
  function detail(a, key) {
    var r = a.res[key]; if (!r) return '';
    var head = '<b>' + esc(r.item.name) + '</b>: ' + esc(STATE_WORD[r.state].toLowerCase()) + '.';
    var hits = r.hits.length ? '<ul>' + r.hits.map(function (h) {
      return '<li><a href="#" data-cm="edit-session" data-id="' + esc(h.id) + '">' + esc(h.title) + '</a>' + (h.draft ? ' <span class="cm-muted">(draft)</span>' : '') +
        '<small>' + esc([when(h.start), h.room].filter(Boolean).join(' · ')) + ' · counted from ' + esc(WHY_WORD[h.why]) + (h.who ? ': ' + esc(h.who) : '') + '</small></li>';
    }).join('') + '</ul>' : '<p class="cm-muted" style="margin:6px 0 0">Nothing on the programme covers this yet.</p>';
    var sug = a.plan.filter(function (x) { return x.keys.indexOf(key) >= 0; });
    var more = r.state === 'ok' ? '' : sug.length ? '<p style="margin:10px 0 6px"><b>A session that would cover it:</b></p><div class="cv-plan">' + sug.map(sugRow).join('') + '</div>' : '';
    return '<div class="cv-detail">' + head + hits + more + '</div>';
  }
  function sugRow(x) {
    var tags = x.fills.map(function (k) { return '<span class="cv-tag">' + esc(BY[k].name) + '</span>'; }).join('');
    return '<div class="cv-sug"><div><b>' + esc(x.p.t) + '</b><p>' + esc((x.p.type === 'workshop' ? 'Workshop. ' : 'Panel. ') + x.p.d) + '</p>' +
      '<div class="cv-tags" aria-label="What it fills">' + tags + '</div></div>' +
      '<button type="button" class="cm-btn is-small is-primary" data-cm="cov-add" data-i="' + x.i + '"><i class="fas fa-plus"></i>Add as a draft</button></div>';
  }
  function view(d, o) {
    css();
    o = o || {};
    var a = analyse(d), open = o.open || '';
    var sum = a.groups.map(function (G) {
      return '<div class="' + (G.gap ? 'is-gap' : 'is-ok') + '"><b>' + G.ok + ' of ' + G.total + '</b><span>' + esc(G.name.toLowerCase()) + ' covered' +
        (G.plan ? ' · ' + G.plan + ' planned' : '') + (G.gap ? ' · ' + G.gap + ' missing' : '') + '</span></div>';
    }).join('');
    var intro = '<p class="cm-help" style="margin:0 0 12px">Green: a published session covers it. Amber: only a draft, or a team note’s <b>Covers:</b> line. Red: nothing yet. ' +
      'A ministry counts when someone who works there is on a session. Until they confirm, name it only in the team note, never in a title. Tap a name to see which sessions count.</p>';
    var groups = a.groups.map(function (G) {
      var openHere = open && open.indexOf(G.g + ':') === 0;
      return '<section class="cv-group"><h3>' + esc(G.name) + '<span>' + G.ok + ' of ' + G.total + ' covered</span></h3><p>Counted from ' + esc(G.note) + '.</p>' +
        '<div class="cv-chips">' + G.rows.map(function (r) { return chip(G, r, open); }).join('') + '</div>' + (openHere ? detail(a, open) : '') + '</section>';
    }).join('');
    var plan = '<section class="cv-group"><h3>Sessions that fill the gaps<span>' + a.plan.length + '</span></h3>' +
      (a.plan.length ? '<p>Most gaps first. Each goes in as a draft with a team note naming who to invite; choose its day, hall and time in the form.</p><div class="cv-plan">' + a.plan.map(sugRow).join('') + '</div>'
        : '<p>' + (a.gaps ? 'No ready-made session for what is left: add one with the words of what is missing.' : 'Every function, industry and ministry on the lists is on the programme.') + '</p>') + '</section>';
    var bar = '<div class="cm-bar cm-no-print"><span class="cm-spacer"></span><button type="button" class="cm-btn" data-cm="cov-csv"><i class="fas fa-file-csv"></i>Download the coverage</button></div>';
    return bar + '<div class="cv-sum">' + sum + '</div>' + intro + groups + plan;
  }
  function rows(d) {
    var a = analyse(d), out = [['Group', 'Name', 'Status', 'Sessions that count', 'How it counts']];
    a.groups.forEach(function (G) {
      G.rows.forEach(function (r) {
        out.push([G.name, r.item.name, STATE_WORD[r.state], r.hits.map(function (h) { return h.title + (h.draft ? ' (draft)' : ''); }).join(' | '),
          r.hits.map(function (h) { return WHY_WORD[h.why]; }).filter(function (v, i, all) { return all.indexOf(v) === i; }).join(', ')]);
      });
    });
    return out;
  }

  global.ConfCoverage = { view: view, analyse: analyse, preset: preset, rows: rows, gaps: function (d) { return analyse(d).gaps; },
    _lists: { functions: FUNCTIONS, industries: INDUSTRIES, ministries: MINISTRIES, plan: PLAN, keysOf: keysOf } };
})(window);
