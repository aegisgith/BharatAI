// Marketplace HTML pages for Bharat AI Innovation 2026
// Rebranded from AGBA AI Marketplace → Bharat AI Marketplace

// Autocomplete policy (mirrors the note in src/index.tsx). A personal token is
// only used where the value is a detail of the person filling the form in, or
// of their own company: the login/signup pair, the primary contact, the vendor's
// own company name and website, the inquirer's own details. The rest of the
// vendor form is a directory record about the product and about colleagues -
// founder, CTO, the sales desk - so those are autocomplete="off"; offering the
// filler's own name there would be wrong data, not a shortcut. Product copy,
// tags, tech stack and read-only fields are "off" too.

// Put in by vite.config.ts: a hash of the built public/css/tailwind.css (see TW_CSS).
declare const __TW_CSS_HASH__: string

// ── Shared head for marketplace pages ──
// `path` is the page's own canonical URL. Listing pages keep /marketplace: their
// slugs come from the URL and are never echoed into the head (see inlineJsString).
// The seller dashboard and marketplace admin are private screens: noindex.
const MP_OG_IMAGE = 'https://bharataiinnovation.com/images/og/marketplace.jpg'
function mpSharedHead(title: string, opts: { path?: string; noindex?: boolean; extraHead?: string } = {}): string {
  const url = `https://bharataiinnovation.com${opts.path || '/marketplace'}`
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Bharat AI Marketplace</title>
  <meta name="description" content="${title} - the AI Marketplace of Bharat AI Innovation Delhi 2027. Discover, compare, and connect with India's leading AI solutions.">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="${opts.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}">
  <meta name="theme-color" content="#F8F9FF">
  <link rel="icon" type="image/png" sizes="64x64" href="/images/favicon-64.png">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Bharat AI Innovation">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="Bharat AI Marketplace — Discover India's Leading AI Solutions">
  <meta property="og:description" content="Explore AI products and companies on the marketplace of Bharat AI Innovation Delhi 2027. Discover, compare, and connect with India's leading AI solutions. 28–29 July 2027, Bharat Mandapam, New Delhi.">
  <meta property="og:image" content="${MP_OG_IMAGE}">
  <meta property="og:image:secure_url" content="${MP_OG_IMAGE}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Discover India's AI solutions: the Bharat AI Marketplace">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Bharat AI Marketplace">
  <meta name="twitter:description" content="Discover India's leading AI solutions on the marketplace of Bharat AI Innovation Delhi 2027.">
  <meta name="twitter:image" content="${MP_OG_IMAGE}">
  <meta name="twitter:image:alt" content="Discover India's AI solutions: the Bharat AI Marketplace">
  <!-- The fa-subset.css literal is FA_CSS from src/index.tsx, duplicated rather
       than imported because index.tsx imports this module: bump both together.
       Tailwind's version is the build's hash of the file, as in TW_CSS. Load
       order is unchanged from the CDN days: Font Awesome first, marketplace.css
       last-but-one, Tailwind last. -->
  <link rel="stylesheet" href="/css/fa-subset.css?v=2">
  <link rel="stylesheet" href="/css/fonts-app.css?v=1">
  <link href="/static/marketplace.css?v=9" rel="stylesheet">
  <link rel="stylesheet" href="/css/tailwind.css?v=${__TW_CSS_HASH__}">${opts.extraHead ? '\n  ' + opts.extraHead : ''}
</head>`
}

// The footer of the browse and product pages. "Event App" is /app: / is the main website.
const mkFooter = () => `<footer class="mp-footer">
    <div class="mp-footer-inner">
      <div class="mp-footer-brand">
        <img src="/images/logo-nav.webp?v=20261208" alt="BHAI" class="mp-footer-logo">
        <div>
          <h3>Bharat AI Marketplace</h3>
          <p>Part of Bharat AI Innovation Delhi 2027</p>
        </div>
      </div>
      <div class="mp-footer-links">
        <a href="/">Main Site</a>
        <a href="/app">Event App</a>
        <a href="/marketplace/faq">FAQ</a>
        <a href="/marketplace/dashboard">Dashboard</a>
      </div>
      <p class="mp-footer-copy">&copy; 2026 Bharat AI Innovation. All rights reserved.</p>
      <p class="mp-footer-copy">Motion effects from Skiper UI and Vengeance UI.</p>
    </div>
  </footer>`

// ══════════════════════════════════════════
// MARKETPLACE MAIN PAGE
// ══════════════════════════════════════════
export function marketplacePageHTML(): string {
  const MASTER_INDUSTRIES = [
    'Industry Agnostic','Aerospace','Agriculture','Airline','Automotive','Banking',
    'Biotech','Chemicals','Construction','Consumer Goods','Cybersecurity','Defense',
    'Education','Energy','Entertainment','Financial Services','Food & Beverage',
    'Government','Healthcare','Hospitality','Insurance','Legal','Logistics',
    'Manufacturing','Media & Publishing','Mining','Non-Profit','Pharma',
    'Real Estate','Retail','Telecom','Transportation','Travel & Tourism',
    'Utilities','Other'
  ]

  const MASTER_AI_CATEGORIES = [
    'Sales Automation','Lead Generation Automation','CRM Automation',
    'Proposal / RFP Automation','Revenue Intelligence','Sales Forecasting','Inside Sales AI',
    'Social Media Automation','Content Generation','Performance Marketing Optimization',
    'SEO / SEM Automation','Personalization Engines','Campaign Automation','Brand Monitoring',
    'Customer Support Automation','AI Chatbots','Sentiment Analysis',
    'Customer Journey Analytics','Self-Service Portals',
    'Invoice Processing','Expense Management','Fraud Detection',
    'Financial Forecasting','Tax Automation','Audit Automation',
    'Recruitment Automation','Resume Screening','Employee Engagement',
    'Workforce Planning','Learning & Development AI','Compensation Intelligence',
    'Contract Analysis','Regulatory Monitoring','Legal Document Automation',
    'E-Discovery','Risk & Compliance Management',
    'Workflow Automation','Inventory Optimization','Procurement AI',
    'Demand Forecasting','Quality Control AI','Logistics / Route Optimization',
    'Code Generation / SDLC','DevOps Automation','Cybersecurity AI',
    'IT Service Management','Test Automation','Infrastructure Monitoring',
    'Product Analytics','Market Intelligence','Competitive Analysis',
    'Innovation Management','R&D Automation',
    'AI Agents','Agentic Automation','Generative AI','LLM-powered','Multimodal AI',
    'Computer Vision','Speech / Voice AI','Robotics','Edge AI','RAG','MLOps',
    'Model Training / Hosting','AI Safety / Guardrails','Observability / Monitoring'
  ]

  const industryCheckboxes = MASTER_INDUSTRIES.map(ind =>
    `<label class="checkbox-label"><input type="checkbox" name="target_industry" value="${ind}"> ${ind}</label>`
  ).join('\n')

  const categoryCheckboxes = MASTER_AI_CATEGORIES.map(cat =>
    `<label class="checkbox-label"><input type="checkbox" name="ai_category" value="${cat}"> ${cat}</label>`
  ).join('\n')

  // The browse page's design is css/marketplace-browse.css. Its motion is the second pair of
  // lines (marketplace-motion.css here, marketplace-motion.js at the foot): delete those two and
  // every word stays, the page simply stops moving.
  return `${mpSharedHead('AI Marketplace', { extraHead: `<link rel="stylesheet" href="/css/marketplace-browse.css?v=20261106c">
  <link rel="stylesheet" href="/css/marketplace-motion.css?v=20261106b">` })}
<body class="mp-body mk-page">
  <!-- Toast -->
  <div id="toast" class="mp-toast hidden"></div>

  <!-- Header -->
  <header class="mp-header">
    <div class="mp-header-inner">
      <a href="/marketplace" class="mp-logo-link">
        <img src="/images/logo-nav.webp?v=20261208" alt="Bharat AI Innovation" loading="eager" class="mp-brand-logo">
      </a>
      <nav class="mp-nav" aria-label="Main">
        <a href="/" class="mp-nav-link"><i class="fas fa-home mr-1"></i>Home</a>
        <a href="/delhi-register" class="mp-nav-link">Delhi Passes</a>
        <a href="/marketplace" class="mp-nav-link" aria-current="page">AI Market</a>
        <a href="/delhi-exhibit" class="mp-nav-link">Book Booth</a>
        <a href="/marketplace/faq" class="mp-nav-link">FAQ</a>
        <a id="dashboard-link" href="/marketplace/dashboard" class="mp-nav-link hidden"><i class="fas fa-chart-pie mr-1"></i>Dashboard</a>
      </nav>
      <div class="mk-auth">
        <button id="login-button" class="mp-nav-btn"><i class="fas fa-sign-in-alt mr-1"></i>Exhibitor Login</button>
        <button id="logout-button" class="mp-nav-btn hidden"><i class="fas fa-sign-out-alt mr-1"></i>Logout</button>
      </div>
    </div>
  </header>

  <!-- Hero. The title is split here, not by a script, so it moves from the first paint. -->
  <section class="mp-hero mk-hero">
    <div class="mk-aurora" aria-hidden="true"><i></i></div>
    <div class="mp-hero-inner">
      <h1 class="mp-hero-title"><span class="mk-w"><span style="--i:0">India's</span></span> <span class="mk-w"><span style="--i:1">Premier</span></span> <span class="mk-w"><span style="--i:2">AI</span></span> <span class="mk-w"><span style="--i:3">Solutions</span></span> <span class="mk-w"><span style="--i:4" class="mk-title-accent">Marketplace</span></span></h1>
      <div class="mk-hero-row">
        <p class="mp-hero-sub">Find AI products by industry or use case, see who each one is built for, and contact the team behind it directly. Part of Bharat AI Innovation Delhi 2027.</p>
        <div class="mp-hero-actions">
          <button id="open-listing-button" class="mp-hero-btn mp-hero-btn--primary" type="button"><i class="fas fa-plus" aria-hidden="true"></i> List your AI product</button>
        </div>
      </div>
    </div>
    <!-- Filled from the approved listings by marketplace-app.js. -->
    <div id="mk-logos" class="mk-logos" role="group" aria-label="Some of the AI products listed here"></div>
  </section>

  <!-- Auth Section -->
  <section id="auth-section" class="mp-auth-section hidden">
    <div class="mp-auth-container">
      <div class="mp-auth-card">
        <h3><i class="fas fa-sign-in-alt mr-2"></i>Login</h3>
        <form id="login-form" class="mp-form">
          <input name="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" type="email" placeholder="Email address" required>
          <input name="password" autocomplete="current-password" type="password" placeholder="Password" required>
          <button type="submit" class="mp-btn-primary">Login</button>
        </form>
        <form id="link-form" class="mp-form mt-3">
          <p class="text-xs text-slate-500 mb-1">Exhibiting with us, or forgotten your password? We will email you a sign-in link &mdash; no password needed.</p>
          <input name="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" type="email" placeholder="Email address" required>
          <button type="submit" class="mp-btn-secondary">Email me a sign-in link</button>
        </form>
      </div>
      <div class="mp-auth-card">
        <h3><i class="fas fa-user-plus mr-2"></i>Register</h3>
        <form id="register-form" class="mp-form">
          <input name="company_name" autocomplete="organization" placeholder="Company name" required>
          <input name="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" type="email" placeholder="Email address" required>
          <input name="password" autocomplete="new-password" type="password" placeholder="Password (min 6 chars)" required minlength="6">
          <button type="submit" class="mp-btn-secondary">Create Account</button>
          <p class="text-xs text-slate-500 mt-2">Exhibiting with us? Use the email from your booth booking, so your listing is linked to your booth.</p>
        </form>
      </div>
    </div>
  </section>

  <!-- Search, filters and products. The search bar stays on screen until the products end. -->
  <div class="mk-browse">
  <section class="mk-toolbar" aria-label="Search and filter AI products">
    <div class="mk-toolbar-row">
      <label class="mk-search">
        <i class="fas fa-search" aria-hidden="true"></i>
        <span class="mp-sr">Search AI products</span>
        <input id="mk-search" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Search AI products">
      </label>
      <button type="button" id="mk-filter-toggle" class="mk-filter-toggle" aria-expanded="false" aria-controls="mk-selects">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 6h9M16 6h1M3 14h1M8 14h9"/><circle cx="14" cy="6" r="2"/><circle cx="6" cy="14" r="2"/></svg>
        <span>Filters</span><span id="mk-filter-count" class="mk-filter-count" hidden></span>
      </button>
      <div id="mk-selects" class="mk-selects">
        <select id="filter-industry" class="mk-select" aria-label="Filter by industry"><option value="">Industry</option></select>
        <select id="filter-category" class="mk-select" aria-label="Filter by AI category"><option value="">Category</option></select>
        <select id="filter-tag" class="mk-select" aria-label="Filter by tag"><option value="">Tag</option></select>
      </div>
      <div class="mk-view-toggle" role="group" aria-label="Layout">
        <button type="button" data-view="grid" class="view-btn view-active" aria-label="Grid view" aria-pressed="true"><i class="fas fa-th-large" aria-hidden="true"></i></button>
        <button type="button" data-view="list" class="view-btn" aria-label="List view" aria-pressed="false"><i class="fas fa-list" aria-hidden="true"></i></button>
      </div>
    </div>
  </section>

  <!-- Listings -->
  <main class="mp-main">
    <!-- One row of shortcuts, built only from what approved listings use. -->
    <div id="mk-needs" class="mk-needs" role="group" aria-label="Popular filters"></div>
    <div id="mk-status" class="mk-status" aria-live="polite"></div>
    <div id="listings-container" class="listing-grid" aria-busy="true"><div class="listing-card listing-card--skeleton" aria-hidden="true"><div class="listing-body"><div class="listing-head"><div class="listing-logo sk"></div><div class="listing-names"><div class="sk sk-line sk-line--title"></div><div class="sk sk-line sk-line--short"></div></div></div><div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line sk-line--mid"></div></div></div></div><div class="listing-card listing-card--skeleton" aria-hidden="true"><div class="listing-body"><div class="listing-head"><div class="listing-logo sk"></div><div class="listing-names"><div class="sk sk-line sk-line--title"></div><div class="sk sk-line sk-line--short"></div></div></div><div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line sk-line--mid"></div></div></div></div><div class="listing-card listing-card--skeleton" aria-hidden="true"><div class="listing-body"><div class="listing-head"><div class="listing-logo sk"></div><div class="listing-names"><div class="sk sk-line sk-line--title"></div><div class="sk sk-line sk-line--short"></div></div></div><div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line sk-line--mid"></div></div></div></div><div class="listing-card listing-card--skeleton" aria-hidden="true"><div class="listing-body"><div class="listing-head"><div class="listing-logo sk"></div><div class="listing-names"><div class="sk sk-line sk-line--title"></div><div class="sk sk-line sk-line--short"></div></div></div><div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line sk-line--mid"></div></div></div></div><div class="listing-card listing-card--skeleton" aria-hidden="true"><div class="listing-body"><div class="listing-head"><div class="listing-logo sk"></div><div class="listing-names"><div class="sk sk-line sk-line--title"></div><div class="sk sk-line sk-line--short"></div></div></div><div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line sk-line--mid"></div></div></div></div><div class="listing-card listing-card--skeleton" aria-hidden="true"><div class="listing-body"><div class="listing-head"><div class="listing-logo sk"></div><div class="listing-names"><div class="sk sk-line sk-line--title"></div><div class="sk sk-line sk-line--short"></div></div></div><div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line sk-line--mid"></div></div></div></div></div>
  </main>
  </div>

  <!-- Submit Listing Form -->
  <section id="listing-form-section" class="mp-form-section hidden">
    <div class="mp-form-container">
      <div class="mp-form-header">
        <h3><i class="fas fa-plus-circle mr-2"></i>Submit Your AI Product</h3>
        <p>Fill out the details below to list your product on the Bharat AI Marketplace.</p>
      </div>
      <!-- novalidate: the browser's own check refused a web address typed without
           https:// (and any empty required box inside a collapsed section) without
           showing anything, so the button looked dead. marketplace-app.js checks the
           same rules the server does, opens the section and names the field. -->
      <form id="listing-form" class="mp-listing-form" novalidate>
        <!-- Basic Info -->
        <details class="form-section" open>
          <summary><i class="fas fa-info-circle mr-2"></i>Basic Information</summary>
          <div class="form-grid">
            <div class="form-field">
              <label>Company Name</label>
              <input id="company-name" autocomplete="off" name="company_name" readonly>
            </div>
            <div class="form-field">
              <label>Product Name *</label>
              <input name="product_name" autocomplete="off" required placeholder="e.g. SmartBot AI Assistant">
            </div>
            <div class="form-field full-width">
              <label>Description *</label>
              <textarea name="description" autocomplete="off" required rows="3" placeholder="Brief description of your AI product..."></textarea>
            </div>
            <div class="form-field">
              <label>Target Customer</label>
              <input name="target_customer" autocomplete="off" placeholder="e.g. Enterprise CIOs, SMB owners">
            </div>
            <div class="form-field">
              <label>Innovation / Differentiation</label>
              <textarea name="innovation" autocomplete="off" rows="2" placeholder="What makes this product unique?"></textarea>
            </div>
            <div class="form-field full-width">
              <label>Use Cases</label>
              <textarea name="use_cases" autocomplete="off" rows="3" placeholder="One use case per line"></textarea>
            </div>
          </div>
        </details>

        <!-- Categories -->
        <details class="form-section">
          <summary><i class="fas fa-layer-group mr-2"></i>Categories & Industries</summary>
          <div class="form-grid">
            <div class="form-field full-width">
              <label>Target Industry</label>
              <div class="checkbox-grid">${industryCheckboxes}</div>
            </div>
            <div class="form-field full-width">
              <label>AI Category</label>
              <div class="checkbox-grid">${categoryCheckboxes}</div>
            </div>
            <div id="ai-category-custom" class="form-field full-width">
              <label>Another AI category (if none above fits)</label>
              <input name="ai_category_custom" autocomplete="off" placeholder="e.g. Drone analytics">
            </div>
            <div class="form-field full-width">
              <label>Tags (comma-separated)</label>
              <input name="tags" autocomplete="off" placeholder="e.g. NLP, Healthcare, Automation">
            </div>
          </div>
        </details>

        <!-- Pricing -->
        <details class="form-section">
          <summary><i class="fas fa-tag mr-2"></i>Pricing & Access</summary>
          <div class="form-grid">
            <div class="form-field">
              <label>Pricing Model</label>
              <select name="pricing_type">
                <option value="">Select...</option>
                <option value="Free">Free</option>
                <option value="Freemium">Freemium</option>
                <option value="Paid">Paid</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Usage-based">Usage-based</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div class="form-field">
              <label>Pricing Details</label>
              <input name="pricing_details" autocomplete="off" placeholder="e.g. From $99/month">
            </div>
            <div class="form-field full-width">
              <label>Access Information</label>
              <input name="access_info" autocomplete="off" placeholder="e.g. Self-serve signup, Request demo">
            </div>
          </div>
        </details>

        <!-- Media -->
        <details class="form-section">
          <summary><i class="fas fa-image mr-2"></i>Media & Links</summary>
          <div class="form-grid">
            <div class="form-field">
              <label>Company Logo</label>
              <div id="logo-upload-label" class="file-upload-area">
                <input type="file" name="logo_file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg" class="hidden">
                <p><i class="fas fa-cloud-upload-alt mr-1"></i> Upload logo (PNG, JPG, WebP or SVG)</p>
              </div>
              <div id="logo-preview" class="file-preview hidden">
                <img id="logo-preview-img" src="" alt="Logo preview">
                <button type="button" id="logo-remove" class="file-remove"><i class="fas fa-times"></i></button>
              </div>
            </div>
            <div class="form-field">
              <label>Product Image</label>
              <div id="product-img-upload" class="file-upload-area">
                <div id="product-img-label">
                  <input type="file" name="product_image_file" accept="image/png,image/jpeg,image/webp,image/gif" class="hidden">
                  <p><i class="fas fa-cloud-upload-alt mr-1"></i> Upload product image (large photos are resized for you)</p>
                </div>
              </div>
              <div id="product-img-preview" class="file-preview hidden">
                <img id="product-img-preview-img" src="" alt="Product preview">
                <p id="product-img-size" class="text-xs text-slate-400 mt-1"></p>
                <button type="button" id="product-img-remove" class="file-remove"><i class="fas fa-times"></i></button>
              </div>
            </div>
            <div class="form-field full-width">
              <label>Screenshots (max 3)</label>
              <div id="screenshots-label" class="file-upload-area">
                <input type="file" name="screenshot_files" accept="image/png,image/jpeg,image/webp,image/gif" multiple class="hidden">
                <p><i class="fas fa-images mr-1"></i> Upload screenshots (up to 3, resized for you)</p>
              </div>
              <div id="screenshots-preview" class="screenshots-grid"></div>
            </div>
            <div class="form-field">
              <label>Website URL</label>
              <input name="website_url" autocomplete="url" inputmode="url" autocapitalize="none" spellcheck="false" type="text" placeholder="example.com or https://example.com">
            </div>
            <div class="form-field">
              <label>Product URL</label>
              <input name="product_url" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" type="text" placeholder="example.com/product">
            </div>
            <div class="form-field">
              <label>Demo URL</label>
              <input name="demo_url" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" type="text" placeholder="example.com/demo">
            </div>
            <div class="form-field">
              <label>Video URL</label>
              <input name="video_url" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" type="text" placeholder="YouTube or Vimeo link">
            </div>
          </div>
        </details>

        <!-- Contact -->
        <details class="form-section">
          <summary><i class="fas fa-address-book mr-2"></i>Contact Information</summary>
          <div class="form-grid">
            <div class="form-field"><label>CEO / Founder</label><input name="founder_name" autocomplete="off" placeholder="Full name"></div>
            <div class="form-field"><label>CTO / Tech Lead</label><input name="cto_name" autocomplete="off" placeholder="Full name"></div>
            <div class="form-field"><label>Primary Contact</label><input name="contact_name" autocomplete="name" autocapitalize="words" placeholder="Full name"></div>
            <div class="form-field"><label>Company Registration / CIN</label><input name="company_registration" autocomplete="off" placeholder="Registration number"></div>
            <div class="form-field"><label>Company Phone</label><input name="company_phone" autocomplete="off" inputmode="tel" placeholder="+91 ..."></div>
            <div class="form-field full-width"><label>Company Address</label><input name="company_address" autocomplete="off" placeholder="Full address"></div>
            <div class="form-field"><label>Sales Contact Name</label><input name="sales_contact_name" autocomplete="off" placeholder="Full name"></div>
            <div class="form-field"><label>Sales Email</label><input name="sales_contact_email" autocomplete="off" type="email" placeholder="sales@example.com"></div>
            <div class="form-field"><label>Sales Phone</label><input name="sales_contact_phone" autocomplete="off" inputmode="tel" placeholder="+91 ..."></div>
          </div>
        </details>

        <!-- Technical -->
        <details class="form-section">
          <summary><i class="fas fa-cog mr-2"></i>Technical Details</summary>
          <div class="form-grid">
            <div class="form-field full-width"><label>Current Customers</label><input name="current_customers" autocomplete="off" placeholder="e.g. Reliance, TCS, Infosys"></div>
            <div class="form-field full-width"><label>Integration Requirements</label><textarea name="integration_requirements" autocomplete="off" rows="2" placeholder="API details, data formats, etc."></textarea></div>
            <div class="form-field"><label>Supported Platforms</label><input name="supported_platforms" autocomplete="off" placeholder="Web, iOS, Android, Cloud"></div>
            <div class="form-field"><label>Tech Stack</label><input name="tech_stack" autocomplete="off" placeholder="Python, TensorFlow, GPT-4"></div>
            <div class="form-field full-width"><label>Security Protocols</label><textarea name="security_protocols" autocomplete="off" rows="2" placeholder="Encryption, compliance, etc."></textarea></div>
            <div class="form-field full-width"><label>Case Studies</label><textarea name="case_studies" autocomplete="off" rows="2" placeholder="Client results and outcomes"></textarea></div>
            <div class="form-field full-width"><label>Certifications & Compliance</label><input name="certifications_compliance" autocomplete="off" placeholder="SOC 2, GDPR, ISO 27001, etc."></div>
            <div class="form-field full-width"><label>Support Offering</label><textarea name="support_offering" autocomplete="off" rows="2" placeholder="24/7, dedicated CSM, etc."></textarea></div>
            <div class="form-field"><label>SLA Details</label><input name="sla_details" autocomplete="off" placeholder="99.9% uptime, 2hr response"></div>
            <div class="form-field"><label>Onboarding Process</label><input name="onboarding_process" autocomplete="off" placeholder="Self-serve, white-glove, etc."></div>
          </div>
        </details>

        <div class="form-actions">
          <button type="submit" class="mp-btn-primary"><i class="fas fa-paper-plane mr-2"></i>Submit Listing for Review</button>
        </div>
      </form>
    </div>
  </section>

  <!-- Admin Section -->
  <section id="admin-section" class="mp-admin-section hidden">
    <div class="mp-admin-container">
      <h3><i class="fas fa-shield-alt mr-2"></i>Admin: Pending Submissions</h3>
      <div id="admin-listings"></div>
    </div>
  </section>

  <!-- For buyers: a real sequence, so it is numbered. -->
  <section class="mk-how" aria-labelledby="mk-how-title">
    <div class="mk-wrap">
      <h2 id="mk-how-title" class="mk-h2">From a search to a conversation</h2>
      <ol class="mk-steps">
        <li class="mk-step">
          <span class="mk-step-n" aria-hidden="true">1</span>
          <h3>Find it</h3>
          <p>Search by product, company or use case, or filter by industry, AI category and tag.</p>
        </li>
        <li class="mk-step">
          <span class="mk-step-n" aria-hidden="true">2</span>
          <h3>See if it fits</h3>
          <p>Every product has its own page: what it does, who it is built for, its pricing and the company behind it.</p>
        </li>
        <li class="mk-step">
          <span class="mk-step-n" aria-hidden="true">3</span>
          <h3>Talk to the team</h3>
          <p>Send an inquiry from the product page and it goes to the company. You can also meet AI companies in person at Bharat AI Innovation Delhi 2027, on 28 and 29 July 2027 at Bharat Mandapam, New Delhi.</p>
        </li>
      </ol>
    </div>
  </section>

  <!-- For companies: every statement here comes from the marketplace FAQ. -->
  <section class="mk-sell" aria-labelledby="mk-sell-title">
    <div class="mk-wrap mk-sell-grid">
      <div class="mk-sell-intro">
        <h2 id="mk-sell-title" class="mk-h2 mk-sell-title">Put your AI product in front of buyers</h2>
        <p>Create a free account, add your product, and our team takes it from there.</p>
        <div class="mk-sell-actions">
          <button type="button" class="mp-hero-btn mp-hero-btn--primary mk-sell-btn" data-open-listing>List your AI product</button>
          <a class="mk-link mk-link--light" href="/delhi-exhibit">Book a booth for Delhi 2027</a>
        </div>
      </div>
      <ul class="mk-stack">
        <li class="mk-card">
          <div class="mk-card-text">
            <h3>Free for exhibitors</h3>
            <p>Listing is free for all exhibitors of Bharat AI Innovation. Other companies may also list for free, up to and during Delhi 2027 (28 and 29 July 2027).</p>
          </div>
          <div class="mk-mock" aria-hidden="true">
            <div class="mk-mock-row"><span class="mk-mock-logo"></span><div><b>Your AI product</b><small>Your company</small></div></div>
            <span class="mk-mock-line"></span><span class="mk-mock-line mk-mock-line--short"></span>
          </div>
        </li>
        <li class="mk-card">
          <div class="mk-card-text">
            <h3>Your booth on your listing</h3>
            <p>Register with the email from your booth booking and we link your listing to your booth, so buyers can find you at Bharat Mandapam.</p>
          </div>
          <div class="mk-mock" aria-hidden="true">
            <div class="mk-mock-row mk-mock-row--ends"><b>Your AI product</b><span class="listing-booth-badge"><i class="fas fa-location-dot"></i> Booth 12 · Delhi 2027</span></div>
            <span class="mk-mock-line"></span>
          </div>
        </li>
        <li class="mk-card">
          <div class="mk-card-text">
            <h3>Our team checks every listing</h3>
            <p>Every listing is reviewed before it appears on the public marketplace, and we email you when it is approved.</p>
          </div>
          <div class="mk-mock mk-mock-track" aria-hidden="true">
            <span class="is-done">Submitted</span><span class="is-done">Reviewed</span><span class="is-live">Live</span>
          </div>
        </li>
        <li class="mk-card">
          <div class="mk-card-text">
            <h3>Inquiries come straight to you</h3>
            <p>They are emailed to your account address and appear in your dashboard, next to your listing's views.</p>
          </div>
          <div class="mk-mock" aria-hidden="true">
            <div class="mk-mock-row"><span class="mk-mock-dot"></span><div><b>New inquiry</b><small>About Your AI product</small></div></div>
          </div>
        </li>
      </ul>
    </div>
  </section>

  <section class="mk-faq" aria-labelledby="mk-faq-title">
    <div class="mk-wrap mk-faq-grid">
      <div>
        <h2 id="mk-faq-title" class="mk-h2">Common questions</h2>
        <a class="mk-link" href="/marketplace/faq">Read all the questions</a>
      </div>
      <div class="mk-faq-list">
        <details class="mk-row">
          <summary>Who can list products?</summary>
          <p>Any company can create a free marketplace account and list its AI products. If you are exhibiting at Bharat AI Innovation Delhi 2027, register with the same email address you used for your booth booking, so we can link your listing to your booth.</p>
        </details>
        <details class="mk-row">
          <summary>How does the approval process work?</summary>
          <p>Every submitted listing is reviewed by our team before it appears on the public marketplace, and we email you when it is approved. Editing a listing sends it back for review. You can track each listing's status from your dashboard.</p>
        </details>
        <details class="mk-row">
          <summary>How can buyers find my product?</summary>
          <p>Buyers can filter by industry, AI category, and tags. Each listing has a detailed page and a contact form. Inquiries are emailed to your account address and also appear in your dashboard.</p>
        </details>
        <details class="mk-row">
          <summary>Is there a cost to list?</summary>
          <p>Listing on the Bharat AI Marketplace is free for all exhibitors of Bharat AI Innovation. Other companies may also list for free, up to and during Delhi 2027 (28 and 29 July 2027).</p>
        </details>
      </div>
    </div>
  </section>

  <!-- Footer -->
  ${mkFooter()}

  <script src="/static/marketplace-app.js?v=12"></script>
  <script src="/js/marketplace-motion.js?v=20261106b" defer></script>
</body>
</html>`
}

// ══════════════════════════════════════════
// LISTING DETAIL PAGE
// ══════════════════════════════════════════
// The slugs come straight from the URL path, already percent-decoded, and are
// written into an inline <script>. Interpolated inside quotes, a path like
// /marketplace/listing/x";alert(1)//y ran as script on this origin. JSON-encode,
// and escape "<" so a value can never close the script element either.
const inlineJsString = (v: string) => JSON.stringify(String(v)).replace(/</g, '\\u003c')

export function marketplaceListingPageHTML(companySlug?: string, productSlug?: string, legacyId?: string): string {
  // Design: marketplace-browse.css + marketplace-product.css. Motion: the marketplace-motion lines,
  // here and at the foot. Delete those two and every word stays.
  return `${mpSharedHead('AI Product Listing', { extraHead: `<link rel="stylesheet" href="/css/marketplace-browse.css?v=20261106c">
  <link rel="stylesheet" href="/css/marketplace-product.css?v=20261106b">
  <link rel="stylesheet" href="/css/marketplace-motion.css?v=20261106b">` })}
<body class="mp-body mk-page pd-page">
  <div id="detail-toast" class="mp-toast hidden" role="status" aria-live="polite"></div>

  <header class="mp-header">
    <div class="mp-header-inner">
      <a href="/marketplace" class="mp-logo-link">
        <img src="/images/logo-nav.webp?v=20261208" alt="Bharat AI Innovation" loading="eager" class="mp-brand-logo">
      </a>
      <nav class="mp-nav" aria-label="Marketplace">
        <a href="/" class="mp-nav-link"><i class="fas fa-home mr-1"></i>Home</a>
        <a href="/marketplace" class="mp-nav-link">All AI products</a>
        <a href="/marketplace/faq" class="mp-nav-link">FAQ</a>
      </nav>
      <div class="mk-auth"><a href="/marketplace?submit=true" class="mp-nav-btn">List your product</a></div>
    </div>
  </header>

  <!-- Filled by marketplace-listing.js; the placeholders hold the layout until then. -->
  <section class="pd-hero" data-detail-hero>
    <div class="mk-aurora" aria-hidden="true"><i></i></div>
    <div class="pd-hero-inner" aria-busy="true">
      <nav class="pd-crumbs" aria-label="Breadcrumb"><a href="/marketplace">AI Marketplace</a></nav>
      <div class="pd-hero-main">
        <div class="pd-logo sk" aria-hidden="true"></div>
        <div class="pd-title-block" aria-hidden="true">
          <div class="sk pd-sk-title"></div>
          <div class="sk pd-sk-line"></div>
          <div class="pd-sk-badges"><div class="sk"></div><div class="sk"></div></div>
        </div>
      </div>
    </div>
  </section>

  <main class="pd-layout" data-detail-layout>
    <div class="pd-main" data-detail-main>
      <section class="pd-section" aria-hidden="true">
        <div class="sk pd-sk-line pd-sk-heading"></div>
        <div class="sk pd-sk-block"></div><div class="sk pd-sk-block"></div><div class="sk pd-sk-block pd-sk-block--short"></div>
      </section>
    </div>
    <aside class="pd-aside" data-detail-aside aria-label="Product facts"></aside>

    <section class="pd-inquiry hidden" id="inquire" aria-labelledby="inquire-title">
      <h2 id="inquire-title" data-detail-inquiry-title>Send an inquiry</h2>
      <p class="pd-inquiry-sub" data-detail-inquiry-sub>Your message is emailed to the company with your contact details, so they can reply to you directly.</p>
      <div data-detail-sent></div>
      <form data-detail-form>
        <div class="pd-form-grid">
          <div class="pd-field">
            <label for="inq-name">Your name</label>
            <input id="inq-name" name="inquirer_name" autocomplete="name" autocapitalize="words" required>
          </div>
          <div class="pd-field">
            <label for="inq-email">Email</label>
            <input id="inq-email" name="inquirer_email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" type="email" required>
          </div>
          <div class="pd-field">
            <label for="inq-company">Company <span class="pd-optional">(optional)</span></label>
            <input id="inq-company" name="inquirer_company" autocomplete="organization">
          </div>
          <div class="pd-field">
            <label for="inq-phone">Phone <span class="pd-optional">(optional)</span></label>
            <input id="inq-phone" name="inquirer_phone" autocomplete="tel" inputmode="tel" type="tel">
          </div>
          <div class="pd-field is-wide">
            <label for="inq-message">What would you like to know? <span class="pd-optional">(optional)</span></label>
            <textarea id="inq-message" name="inquirer_message" autocomplete="off" rows="4" placeholder="For example: pricing for a team of 20, or a demo next week"></textarea>
          </div>
        </div>
        <div class="pd-form-foot">
          <button type="submit" class="pd-btn pd-btn--primary"><i class="fas fa-paper-plane" aria-hidden="true"></i> Send inquiry</button>
        </div>
      </form>
    </section>
  </main>

  <!-- Filled by marketplace-listing.js from the approved listings; stays hidden if there is no match. -->
  <section class="pd-related" id="pd-related" aria-labelledby="pd-related-title" hidden>
    <div class="mk-wrap">
      <div class="pd-related-head">
        <h2 id="pd-related-title" class="mk-h2">More AI products like this</h2>
        <a class="mk-link" href="/marketplace">See all AI products</a>
      </div>
      <div id="pd-related-grid" class="listing-grid"></div>
    </div>
  </section>

  ${mkFooter()}

  <!-- On a phone: keeps the inquiry in reach once the hero's buttons have scrolled away. -->
  <div class="pd-bar" id="pd-bar" role="group" aria-label="Contact this company" hidden></div>

  <script>
    ${companySlug && productSlug
      ? `window.__LISTING_COMPANY_SLUG = ${inlineJsString(companySlug)}; window.__LISTING_PRODUCT_SLUG = ${inlineJsString(productSlug)};`
      : legacyId
        ? `window.__LISTING_LEGACY_ID = ${inlineJsString(legacyId)};`
        : ''}
  </script>
  <script src="/static/marketplace-listing.js?v=6"></script>
  <script src="/js/marketplace-motion.js?v=20261106b" defer></script>
</body>
</html>`
}

// ══════════════════════════════════════════
// COMPANY DASHBOARD PAGE
// ══════════════════════════════════════════
export function marketplaceDashboardPageHTML(): string {
  return `${mpSharedHead('Dashboard', { path: '/marketplace/dashboard', noindex: true })}
<body class="mp-body mp-dashboard-body">
  <div id="dash-toast" class="mp-toast hidden"></div>

  <!-- Sidebar -->
  <aside id="dash-sidebar" class="dash-sidebar">
    <div class="dash-sidebar-header">
      <img src="/images/logo-nav.webp?v=20261208" alt="BHAI" class="dash-sidebar-logo">
      <div>
        <h2 class="text-sm font-bold">AI Marketplace</h2>
        <p class="text-[10px] text-slate-400">Company Dashboard</p>
      </div>
    </div>
    <nav class="dash-sidebar-nav">
      <button class="dash-sidebar-item dash-sidebar-active" data-section="overview"><i class="fas fa-chart-pie"></i> Overview</button>
      <button class="dash-sidebar-item" data-section="listings"><i class="fas fa-boxes"></i> My Listings</button>
      <button class="dash-sidebar-item hidden" data-section="team" id="dash-nav-team"><i class="fas fa-users"></i> Your Team</button>
      <button class="dash-sidebar-item hidden" data-section="guests" id="dash-nav-guests"><i class="fas fa-ticket-alt"></i> Visitor passes</button>
      <button class="dash-sidebar-item hidden" data-section="leads" id="dash-nav-leads"><i class="fas fa-qrcode"></i> Leads</button>
      <button class="dash-sidebar-item hidden" data-section="mail" id="dash-nav-mail"><i class="fas fa-paper-plane"></i> Email attendees</button>
      <button class="dash-sidebar-item hidden" data-section="photos" id="dash-nav-photos"><i class="fas fa-images"></i> Photos</button>
      <button class="dash-sidebar-item hidden" data-section="branding" id="dash-nav-branding"><i class="fas fa-store"></i> Booth Branding</button>
      <button class="dash-sidebar-item hidden" data-section="connect" id="dash-nav-connect"><i class="fas fa-handshake"></i> Bharat AI Connect</button>
      <button class="dash-sidebar-item hidden" data-section="report" id="dash-nav-report"><i class="fas fa-exclamation-circle"></i> Report a problem</button>
      <button class="dash-sidebar-item hidden" data-section="stage" id="dash-nav-stage"><i class="fas fa-microphone-alt"></i> Stage Talk</button>
      <button class="dash-sidebar-item" data-section="inquiries"><i class="fas fa-envelope"></i> Inquiries</button>
      <button class="dash-sidebar-item" data-section="reviews"><i class="fas fa-star"></i> Reviews</button>
      <button class="dash-sidebar-item" data-section="profile"><i class="fas fa-user"></i> Profile</button>
    </nav>
    <div class="dash-sidebar-footer">
      <a href="/marketplace" class="dash-sidebar-link"><i class="fas fa-store mr-1"></i> Marketplace</a>
      <a href="/app" class="dash-sidebar-link"><i class="fas fa-home mr-1"></i> Event App</a>
      <button id="dash-logout" class="dash-sidebar-link text-rose-400"><i class="fas fa-sign-out-alt mr-1"></i> Logout</button>
    </div>
  </aside>

  <!-- Main Content -->
  <div id="dash-main" class="dash-main">
    <!-- Topbar -->
    <div class="dash-topbar">
      <button id="dash-sidebar-toggle" class="dash-sidebar-toggle"><i class="fas fa-bars"></i></button>
      <div class="dash-topbar-info">
        <span class="text-sm font-medium" id="dash-topbar-name">Company</span>
      </div>
      <div class="dash-topbar-actions">
        <button id="dash-refresh-listings" class="mp-btn-sm"><i class="fas fa-sync mr-1"></i> Refresh</button>
        <a href="/marketplace?submit=true" class="mp-btn-sm mp-btn-sm--primary"><i class="fas fa-plus mr-1"></i> New Listing</a>
      </div>
    </div>

    <!-- Overview -->
    <section id="section-overview" class="dash-section">
      <div class="dash-welcome">
        <div id="dash-avatar" class="dash-avatar">C</div>
        <div>
          <h2 id="dash-company-name">Company</h2>
          <p class="text-sm text-slate-400">Welcome to your AI Marketplace Dashboard</p>
        </div>
      </div>
      <!-- Exhibitors only: the company's booth at a glance (event, booth, passes, stage, payment). -->
      <div id="dash-booth" class="dash-card booth-card hidden"></div>
      <!-- Exhibitors with a Delhi 2027 booth: its size, the 3D floor, the booth page for logo and artwork (9 Dec 2026). -->
      <div id="dash-delhi-booth" class="dash-card booth-card hidden"></div>
      <!-- Exhibitors only: the things their booth includes, and how far they have got. -->
      <div id="dash-todo" class="dash-card hidden"></div>
      <!-- Every account: the next edition, while the organisers keep it on. -->
      <div id="dash-delhi" class="dash-card hidden"></div>
      <div id="dash-partners" class="dash-card hidden"></div>
      <div class="dash-stats-grid">
        <div class="dash-stat-card"><div class="dash-stat-icon"><i class="fas fa-boxes"></i></div><div><p class="dash-stat-label">Total Listings</p><p class="dash-stat-value" id="stat-total">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-emerald-400"><i class="fas fa-check-circle"></i></div><div><p class="dash-stat-label">Approved</p><p class="dash-stat-value" id="stat-approved">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-amber-400"><i class="fas fa-clock"></i></div><div><p class="dash-stat-label">Pending</p><p class="dash-stat-value" id="stat-pending">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-blue-400"><i class="fas fa-eye"></i></div><div><p class="dash-stat-label">Total Views</p><p class="dash-stat-value" id="stat-views">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-purple-400"><i class="fas fa-envelope"></i></div><div><p class="dash-stat-label">Inquiries</p><p class="dash-stat-value" id="stat-inquiries">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-amber-400"><i class="fas fa-star"></i></div><div><p class="dash-stat-label">Avg Rating</p><p class="dash-stat-value" id="stat-rating">—</p></div></div>
      </div>
      <div id="dash-complete" class="dash-card hidden" style="border:1px solid #fed7aa;background:#fff7ed"></div>
      <div class="dash-quick-actions">
        <button data-goto="listings" class="dash-quick-btn"><i class="fas fa-boxes mr-1"></i> View Listings</button>
        <button data-goto="inquiries" class="dash-quick-btn"><i class="fas fa-envelope mr-1"></i> Check Inquiries</button>
        <a href="/marketplace?submit=true" class="dash-quick-btn"><i class="fas fa-plus mr-1"></i> Submit New Listing</a>
      </div>
      <div class="dash-card">
        <h3><i class="fas fa-envelope mr-2"></i>Recent Inquiries</h3>
        <div id="dash-recent-inquiries"></div>
      </div>
    </section>

    <!-- Listings -->
    <section id="section-listings" class="dash-section hidden">
      <div class="dash-section-header">
        <h2><i class="fas fa-boxes mr-2"></i>My Listings</h2>
      </div>
      <div id="dash-listings-table"></div>
    </section>

    <!-- Your team (exhibitors): who is coming, at the booth or on stage; passes come from this list -->
    <section id="section-team" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-users mr-2"></i>Your Team</h2></div>
      <div id="team-intro" class="dash-card"></div>
      <div id="team-list" class="team-list"></div>
      <div class="dash-card team-add-card">
        <button type="button" id="team-add-btn" class="mp-btn-primary"><i class="fas fa-user-plus mr-1"></i> Add a person</button>
        <div id="team-full" class="team-full" hidden></div>
      </div>
      <form id="team-form" class="dash-card mp-form team-form" novalidate hidden>
        <h3 id="team-form-title">Add a person</h3>
        <input type="hidden" id="team-id">
        <fieldset class="team-roles">
          <legend>Their role <span class="team-req">(choose one or both)</span></legend>
          <label class="team-role"><input type="checkbox" id="team-at-booth"> <span><strong>At the booth</strong><small>Exhibitor</small></span></label>
          <label class="team-role"><input type="checkbox" id="team-speaker"> <span><strong>On stage</strong><small>Speaker at your Innovation Talk</small></span></label>
        </fieldset>
        <div class="form-grid" style="padding:0">
          <div class="form-field"><label for="team-first">First name <span class="team-req">*</span></label><input id="team-first" maxlength="60" autocomplete="off" autocapitalize="words"></div>
          <div class="form-field"><label for="team-last">Last name</label><input id="team-last" maxlength="60" autocomplete="off" autocapitalize="words"></div>
          <div class="form-field"><label for="team-designation">Designation <span class="team-req">*</span></label><input id="team-designation" maxlength="120" autocomplete="off" placeholder="e.g. Sales Manager"></div>
          <div class="form-field"><label for="team-company">Company name <span class="team-req">*</span></label><input id="team-company" maxlength="150" autocomplete="off"></div>
          <div class="form-field"><label for="team-email">Email <span class="team-req">*</span></label><input id="team-email" type="email" maxlength="200" autocomplete="off" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="Their own work email"></div>
          <div class="form-field"><label for="team-mobile">Mobile number</label><input id="team-mobile" type="tel" maxlength="20" autocomplete="off" inputmode="tel" placeholder="e.g. 98200 12345"></div>
          <div class="form-field full-width"><label for="team-linkedin">LinkedIn profile</label><input id="team-linkedin" maxlength="300" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="linkedin.com/in/their-name"></div>
          <div class="form-field full-width">
            <label for="team-photo-file">Photo</label>
            <div class="team-photo-row">
              <img id="team-photo-preview" alt="" class="team-photo" hidden>
              <div>
                <input id="team-photo-file" type="file" accept="image/png,image/jpeg,image/webp">
                <p class="team-hint">A clear photo of their face, looking at the camera. It is printed on their pass.</p>
              </div>
            </div>
          </div>
        </div>
        <div id="team-form-error" class="team-error" role="alert" hidden></div>
        <div class="team-form-actions">
          <button type="submit" class="mp-btn-primary"><i class="fas fa-save mr-1"></i> Save</button>
          <button type="button" id="team-cancel" class="mp-btn-secondary">Cancel</button>
        </div>
      </form>
    </section>

    <!-- Visitor passes (19 Nov 2026): the exhibitor invites its own guests, one by one or from a CSV/Excel sheet;
         the sheet is public/static/team-guest.js, the server src/routes/team-guests.ts -->
    <section id="section-guests" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-ticket-alt mr-2"></i>Visitor passes</h2></div>
      <div id="guests-card" class="dash-card"></div>
      <div id="guests-list" class="dash-card hidden"></div>
    </section>

    <!-- Leads: visitors whose badge the team scanned at the booth, and those who tapped Visit Booth in the app -->
    <section id="section-leads" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-qrcode mr-2"></i>Leads</h2></div>
      <div class="dash-card">
        <p class="text-sm" style="line-height:1.6;margin:0 0 12px">At your booth, scan the QR on a visitor&rsquo;s pass to save them as a lead. Anyone on your team can do it: they open the event app, choose Lead Console and tap <strong>Scan a badge</strong>, or simply point their phone camera at the QR. Then mark the lead hot, warm or cold, tick what they want and add a note. With weak signal, Scan a badge keeps each scan on the phone and sends it when the signal returns.</p>
        <div class="team-form-actions">
          <a href="/exhibitor/scan" class="mp-btn-primary connect-open"><i class="fas fa-qrcode mr-1"></i> Scan a badge</a>
          <button type="button" id="leads-csv" class="mp-btn-secondary" style="min-height:44px"><i class="fas fa-download mr-1"></i> Download leads (CSV)</button>
        </div>
        <p id="leads-summary" class="team-pass-meter"></p>
        <div id="leads-tools" class="hidden" style="margin-top:12px">
          <div id="leads-filters" role="group" aria-label="Show leads" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px"></div>
          <input id="leads-q" type="search" autocomplete="off" aria-label="Search leads" placeholder="Search by name, organisation or note" style="width:100%;min-height:44px;padding:0 12px;border:1px solid #D6DAEA;border-radius:10px;font:inherit">
        </div>
      </div>
      <div id="leads-list" class="team-list"></div>
    </section>

    <!-- Email attendees (8 Dec 2026): choose people of the edition and send them one email from register@ with the
         writer's name; addresses never shown, replies go to an address they choose; 20 a day; read by the organisers first.
         public/static/exhibitor-mail.js, the server src/routes/exhibitor-mail.ts -->
    <section id="section-mail" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-paper-plane mr-2"></i>Email attendees</h2></div>
      <div id="xm-root"></div>
    </section>

    <!-- Booth photos (23 Nov 2026): the event photos their company's name or logo is in (booth, banner, screen, their talk slide),
         found by reading the text in every photo; since 24 Nov 2026 also its talk, its speakers and each of its team;
         public/static/booth-photos.js, the server src/routes/exhibitor-photos.ts -->
    <section id="section-photos" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-images mr-2"></i>Your photos</h2></div>
      <div id="booth-photos-card" class="dash-card"></div>
      <div id="booth-photos-grid" class="booth-photos-grid"></div>
    </section>

    <!-- Bharat AI Connect, the event's networking app: what the team gets there, and who has signed in -->
    <section id="section-connect" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-handshake mr-2"></i>Bharat AI Connect</h2></div>
      <div class="dash-card">
        <h3>The event's networking app</h3>
        <p class="text-sm" style="line-height:1.6;margin:0 0 10px">Everyone on your team has their own account in Bharat AI Connect. They sign in with their own email address. We email them a code, so there is nothing to register.</p>
        <ul class="connect-list">
          <li><i class="fas fa-id-badge"></i> Their pass, to show at the badge desk</li>
          <li><i class="fas fa-comments"></i> Find attendees and message them</li>
          <li><i class="fas fa-handshake"></i> Ask for meetings on 20 and 21 November</li>
          <li><i class="fas fa-mobile-alt"></i> Works on any phone, no download needed</li>
        </ul>
        <a href="/app" target="_blank" rel="noopener" class="mp-btn-primary connect-open">Open Bharat AI Connect <i class="fas fa-external-link-alt ml-1"></i></a>
        <p class="text-xs text-slate-500" style="margin:10px 0 0">Share this link with your team: <strong>bharataiinnovation.com/app</strong></p>
      </div>
      <div id="connect-team" class="dash-card"></div>
    </section>

    <!-- Report a problem: lands on Marketplace admin → Reports and with the exhibitor's contact -->
    <section id="section-report" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-exclamation-circle mr-2"></i>Report a problem</h2></div>
      <form id="report-form" class="dash-card mp-form team-form" novalidate>
        <p class="text-sm" style="line-height:1.6;margin:0">Is something on this page wrong, such as your booth, a payment, a pass or a name? Tell us here. It goes straight to the Bharat AI Innovation team, and you see its status below.</p>
        <div class="form-field"><label for="report-topic">What is it about? <span class="team-req">*</span></label>
          <select id="report-topic"><option value="">Choose one</option><option value="booth">Booth or stand</option><option value="payment">Payment or invoice</option><option value="passes">Passes or team</option><option value="stage">Stage talk</option><option value="branding">Branding sizes</option><option value="listing">AI Marketplace listing</option><option value="other">Something else</option></select></div>
        <div class="form-field"><label for="report-message">What is wrong? <span class="team-req">*</span></label>
          <textarea id="report-message" rows="5" maxlength="2000" autocomplete="off" placeholder="For example: our booth number should be 14, not 12."></textarea></div>
        <div id="report-error" class="team-error" role="alert" hidden></div>
        <div class="team-form-actions"><button type="submit" class="mp-btn-primary"><i class="fas fa-paper-plane mr-1"></i> Send report</button></div>
      </form>
      <div id="report-list" class="dash-card"></div>
    </section>

    <!-- Booth branding sizes for this exhibitor's booth type (revised 11 Nov 2026) -->
    <section id="section-branding" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-store mr-2"></i>Booth Branding</h2></div>
      <div id="branding-card" class="dash-card"></div>
    </section>

    <!-- Stage talk (exhibitors with a confirmed stand) -->
    <section id="section-stage" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-microphone-alt mr-2"></i>Stage Talk</h2></div>
      <div id="stage-slot" class="dash-card"></div>
      <form id="stage-form" class="dash-card mp-form">
        <h3>Your talk</h3>
        <div class="form-grid" style="padding:0">
          <div class="form-field full-width"><label for="stage-topic">Talk topic</label><input id="stage-topic" name="topic" maxlength="150" autocomplete="off" placeholder="e.g. Cutting loan approvals from days to minutes with AI"></div>
          <div class="form-field full-width"><label for="stage-showcase">What you will showcase</label><textarea id="stage-showcase" name="showcase" rows="3" maxlength="1000" autocomplete="off" placeholder="The product, demo or prototype you will show on stage"></textarea></div>
        </div>
        <h3 style="margin-top:20px">Speaker</h3>
        <div id="stage-from-team" class="team-from" hidden></div>
        <div class="form-grid" style="padding:0" id="stage-speaker-fields">
          <div class="form-field full-width">
            <label for="stage-photo-file">Photo</label>
            <div class="flex gap-3 items-center">
              <img id="stage-photo-preview" alt="" class="hidden" style="width:64px;height:64px;object-fit:cover;border-radius:50%;border:1px solid #e5e7eb">
              <input id="stage-photo-file" type="file" accept="image/png,image/jpeg,image/webp" class="text-xs">
            </div>
          </div>
          <div class="form-field"><label for="stage-speaker">Name</label><input id="stage-speaker" name="speaker_name" maxlength="120" autocomplete="off"></div>
          <div class="form-field"><label for="stage-speaker-title">Designation</label><input id="stage-speaker-title" name="speaker_title" maxlength="120" autocomplete="off" placeholder="e.g. Co-founder &amp; CTO"></div>
          <div class="form-field full-width"><label for="stage-bio">Short bio (optional)</label><textarea id="stage-bio" name="speaker_bio" rows="3" maxlength="800" autocomplete="off" placeholder="Two or three lines the host can read out before the talk"></textarea></div>
        </div>
        <button type="submit" class="mp-btn-primary mt-4"><i class="fas fa-save mr-1"></i> Save</button>
      </form>
    </section>

    <!-- Inquiries -->
    <section id="section-inquiries" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-envelope mr-2"></i>All Inquiries</h2></div>
      <div id="dash-inquiries"></div>
    </section>

    <!-- Reviews -->
    <section id="section-reviews" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-star mr-2"></i>Reviews</h2></div>
      <div id="dash-reviews"></div>
    </section>

    <!-- Profile -->
    <section id="section-profile" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-user mr-2"></i>Company Profile</h2></div>
      <div class="dash-card">
        <form id="dash-profile-form" class="mp-form">
          <div class="form-grid">
            <div class="form-field"><label>Company Name</label><input id="profile-company-name" autocomplete="organization" name="company_name" required></div>
            <div class="form-field"><label>Email</label><input id="profile-email" autocomplete="off" readonly></div>
            <div class="form-field"><label>Role</label><input id="profile-role" autocomplete="off" readonly></div>
            <div class="form-field"><label>Member Since</label><input id="profile-since" autocomplete="off" readonly></div>
          </div>
          <button type="submit" class="mp-btn-primary mt-4"><i class="fas fa-save mr-1"></i> Update Profile</button>
        </form>
      </div>
    </section>
  </div>

  <!-- Edit Listing Modal -->
  <div id="edit-listing-modal" class="mp-modal hidden">
    <div class="mp-modal-content">
      <div class="mp-modal-header">
        <h3>Edit Listing</h3>
        <button id="edit-modal-close" class="mp-modal-close"><i class="fas fa-times"></i></button>
      </div>
      <form id="edit-listing-form" class="mp-form">
        <input type="hidden" id="edit-listing-id" name="id">
        <div id="edit-missing" class="hidden" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;border:1px solid #fed7aa;background:#fff7ed;color:#9a3412;font-size:13px"></div>
        <p id="edit-review-note" class="text-xs text-slate-500 mb-2 hidden">Saving sends this listing back for a quick review. It is hidden from the marketplace until approved again.</p>
        <div class="form-grid">
          <div class="form-field">
            <label>Company Logo</label>
            <div class="flex gap-2 items-center">
              <img id="edit-logo-preview" alt="" class="hidden" style="width:48px;height:48px;object-fit:contain;border-radius:8px;background:#fff;border:1px solid #e5e7eb">
              <input id="edit-logo-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg" class="text-xs">
            </div>
          </div>
          <div class="form-field">
            <label>Product Image</label>
            <div class="flex gap-2 items-center">
              <img id="edit-image-preview" alt="" class="hidden" style="width:72px;height:48px;object-fit:cover;border-radius:8px;border:1px solid #e5e7eb">
              <input id="edit-image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="text-xs">
            </div>
          </div>
          <div class="form-field"><label>Product Name</label><input id="edit-product-name" autocomplete="off" name="product_name" required></div>
          <div class="form-field full-width"><label>Description</label><textarea id="edit-description" autocomplete="off" name="description" rows="3" required></textarea></div>
          <div class="form-field"><label>Target Customer</label><input id="edit-target-customer" autocomplete="off" name="target_customer"></div>
          <div class="form-field"><label>Pricing Type</label><input id="edit-pricing-type" autocomplete="off" name="pricing_type"></div>
          <div class="form-field"><label>Pricing Details</label><input id="edit-pricing-details" autocomplete="off" name="pricing_details"></div>
          <div class="form-field"><label>Tags</label><input id="edit-tags" autocomplete="off" name="tags"></div>
          <div class="form-field"><label>Target Industry</label><input id="edit-target-industry" autocomplete="off" name="target_industry"></div>
          <div class="form-field"><label>AI Category</label><input id="edit-ai-category" autocomplete="off" name="ai_category"></div>
          <div class="form-field"><label>Website URL</label><input id="edit-website-url" autocomplete="url" inputmode="url" autocapitalize="none" spellcheck="false" name="website_url"></div>
          <div class="form-field"><label>Product URL</label><input id="edit-product-url" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" name="product_url"></div>
          <div class="form-field"><label>Sales Contact</label><input id="edit-sales-name" autocomplete="off" name="sales_contact_name"></div>
          <div class="form-field"><label>Sales Email</label><input id="edit-sales-email" autocomplete="off" inputmode="email" autocapitalize="none" spellcheck="false" name="sales_contact_email"></div>
          <div class="form-field"><label>Sales Phone</label><input id="edit-sales-phone" autocomplete="off" inputmode="tel" name="sales_contact_phone"></div>
          <div class="form-field"><label>Demo URL</label><input id="edit-demo-url" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" name="demo_url" placeholder="https://"></div>
          <div class="form-field"><label>Video URL</label><input id="edit-video-url" autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" name="video_url" placeholder="YouTube or Vimeo link"></div>
          <div class="form-field"><label>Access Information</label><input id="edit-access-info" autocomplete="off" name="access_info" placeholder="e.g. Self-serve signup, Request demo"></div>
          <div class="form-field full-width"><label>Use Cases</label><textarea id="edit-use-cases" autocomplete="off" name="use_cases" rows="3" placeholder="One use case per line"></textarea></div>
          <div class="form-field full-width"><label>Innovation / Differentiation</label><textarea id="edit-innovation" autocomplete="off" name="innovation" rows="2"></textarea></div>
        </div>
        <div class="mp-modal-actions">
          <button type="button" id="edit-cancel" class="mp-btn-secondary">Cancel</button>
          <button type="submit" class="mp-btn-primary">Save Changes</button>
        </div>
      </form>
    </div>
  </div>

  <script src="/static/team-guest.js?v=20261119"></script>
  <script src="/static/marketplace-dashboard.js?v=17"></script>
  <script src="/static/booth-photos.js?v=20261124"></script>
  <script src="/static/exhibitor-mail.js?v=202612102"></script>
</body>
</html>`
}

// ══════════════════════════════════════════
// SUPER ADMIN DASHBOARD (reuses marketplace admin tab)
// ══════════════════════════════════════════
export function marketplaceAdminPageHTML(): string {
  return `${mpSharedHead('Admin Dashboard', { path: '/marketplace/admin', noindex: true })}
<body class="mp-body mp-dashboard-body">
  <div id="dash-toast" class="mp-toast hidden"></div>

  <aside id="dash-sidebar" class="dash-sidebar">
    <div class="dash-sidebar-header">
      <img src="/images/logo-nav.webp?v=20261208" alt="BHAI" class="dash-sidebar-logo">
      <div>
        <h2 class="text-sm font-bold">AI Marketplace</h2>
        <p class="text-[10px] text-slate-400">Super Admin</p>
      </div>
    </div>
    <nav class="dash-sidebar-nav">
      <button class="dash-sidebar-item dash-sidebar-active" data-section="overview"><i class="fas fa-chart-pie"></i> Overview</button>
      <button class="dash-sidebar-item" data-section="listings"><i class="fas fa-boxes"></i> All Listings</button>
      <button class="dash-sidebar-item" data-section="pending"><i class="fas fa-clock"></i> Pending Review</button>
      <button class="dash-sidebar-item" data-section="inquiries"><i class="fas fa-envelope"></i> Inquiries</button>
      <button class="dash-sidebar-item" data-section="exhibitors"><i class="fas fa-store"></i> Exhibitors</button>
      <button class="dash-sidebar-item" data-section="teams"><i class="fas fa-users"></i> Teams &amp; Passes</button>
      <button class="dash-sidebar-item" data-section="partners"><i class="fas fa-handshake"></i> Shown in the app</button>
      <button class="dash-sidebar-item" data-section="reports"><i class="fas fa-exclamation-circle"></i> Reports <span id="reports-count" class="dash-badge dash-badge--red hidden" style="margin-left:auto"></span></button>
      <button class="dash-sidebar-item" data-section="stage"><i class="fas fa-microphone-alt"></i> Stage Talks</button>
      <button class="dash-sidebar-item" data-section="bulk"><i class="fas fa-upload"></i> Bulk Upload</button>
    </nav>
    <div class="dash-sidebar-footer">
      <a href="/marketplace" class="dash-sidebar-link"><i class="fas fa-store mr-1"></i> Marketplace</a>
      <a href="/admin" class="dash-sidebar-link"><i class="fas fa-cog mr-1"></i> Event Admin</a>
      <button id="dash-logout" class="dash-sidebar-link text-rose-400"><i class="fas fa-sign-out-alt mr-1"></i> Logout</button>
    </div>
  </aside>

  <div id="dash-main" class="dash-main">
    <div class="dash-topbar">
      <button id="dash-sidebar-toggle" class="dash-sidebar-toggle"><i class="fas fa-bars"></i></button>
      <div class="dash-topbar-info"><span class="text-sm font-medium">Marketplace Admin</span></div>
      <div class="dash-topbar-actions">
        <button id="admin-refresh" class="mp-btn-sm"><i class="fas fa-sync mr-1"></i> Refresh</button>
      </div>
    </div>

    <!-- Overview -->
    <section id="section-overview" class="dash-section">
      <h2 class="text-xl font-bold mb-4">Admin Overview</h2>
      <div class="dash-stats-grid">
        <div class="dash-stat-card"><div class="dash-stat-icon"><i class="fas fa-boxes"></i></div><div><p class="dash-stat-label">Total Listings</p><p class="dash-stat-value" id="stat-total">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-emerald-400"><i class="fas fa-check-circle"></i></div><div><p class="dash-stat-label">Approved</p><p class="dash-stat-value" id="stat-approved">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-amber-400"><i class="fas fa-clock"></i></div><div><p class="dash-stat-label">Pending</p><p class="dash-stat-value" id="stat-pending">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-rose-400"><i class="fas fa-times-circle"></i></div><div><p class="dash-stat-label">Rejected</p><p class="dash-stat-value" id="stat-rejected">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-blue-400"><i class="fas fa-building"></i></div><div><p class="dash-stat-label">Companies</p><p class="dash-stat-value" id="stat-companies">0</p></div></div>
        <div class="dash-stat-card"><div class="dash-stat-icon text-purple-400"><i class="fas fa-envelope"></i></div><div><p class="dash-stat-label">Inquiries</p><p class="dash-stat-value" id="stat-inquiries">0</p></div></div>
      </div>
    </section>

    <!-- All Listings -->
    <section id="section-listings" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-boxes mr-2"></i>All Listings</h2></div>
      <div id="admin-all-listings"></div>
    </section>

    <!-- Pending -->
    <section id="section-pending" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-clock mr-2"></i>Pending Review</h2></div>
      <div id="admin-pending-listings"></div>
    </section>

    <!-- Inquiries -->
    <section id="section-inquiries" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-envelope mr-2"></i>All Inquiries</h2></div>
      <div id="admin-inquiries"></div>
    </section>

    <!-- Exhibitors -->
    <section id="section-exhibitors" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-store mr-2"></i>Exhibitors</h2></div>
      <div id="directory-card" class="dash-card"></div>
      <div class="dash-card">
        <p class="text-sm text-slate-400">A booth includes a free marketplace listing, and an account is made for each exhibitor from the booth record. <strong>Invite</strong> emails the full invitation with a one-click sign-in (once a week per exhibitor). <strong>Send sign-in links</strong> emails the short "your account is ready" note with the same one-click sign-in (once a day) &mdash; for anyone invited before accounts were made, or who has not got in. Anyone already listing or unsubscribed is skipped.</p>
        <div class="flex gap-3 items-center flex-wrap mt-3">
          <button id="invite-all" class="mp-btn-primary text-sm py-2 px-4"><i class="fas fa-paper-plane mr-1"></i> Invite everyone eligible</button>
          <button id="link-all" class="mp-btn-secondary text-sm py-2 px-4"><i class="fas fa-sign-in-alt mr-1"></i> Send sign-in links</button>
          <span id="invite-summary" class="text-sm text-slate-400"></span>
        </div>
      </div>
      <div id="admin-exhibitors" class="mt-3"></div>
    </section>

    <!-- Teams & passes -->
    <section id="section-teams" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-users mr-2"></i>Teams &amp; Passes</h2></div>
      <div class="dash-card">
        <p class="text-sm text-slate-400">Each exhibitor's contact person adds who is coming from their dashboard: at the booth, on stage, or both, with a photo. Passes are issued from that list, up to the number the booth includes (Startup Pod 1, Explorer 1, Innovator 2, Enterprise 3, Accelerator 5, Flagship 8, Mega 15). Past that, the exhibitor is asked to buy a Delegate Pass. To make an exception, change the number with <strong>Passes</strong>. <strong>Ask</strong> emails the contact a one-click sign-in to their team screen (once a day at most).</p>
        <div class="flex gap-3 items-center flex-wrap mt-3">
          <button id="team-ask-all" class="mp-btn-primary text-sm py-2 px-4"><i class="fas fa-paper-plane mr-1"></i> Ask everyone not asked yet</button>
          <button id="team-csv" class="mp-btn-secondary text-sm py-2 px-4"><i class="fas fa-download mr-1"></i> Download everyone (CSV)</button>
          <span id="team-summary" class="text-sm text-slate-400"></span>
        </div>
        <form id="team-deadline-form" class="flex gap-2 items-center flex-wrap mt-3">
          <label for="team-deadline" class="text-sm">Deadline the email gives</label>
          <input id="team-deadline" maxlength="60" autocomplete="off" placeholder="e.g. 15 November 2026" style="padding:8px 12px;border:1px solid #d6daea;border-radius:8px;font-size:13px;min-width:200px">
          <button type="submit" class="mp-btn-secondary text-sm py-2 px-4">Save date</button>
        </form>
      </div>
      <div id="admin-teams" class="mt-3"></div>
    </section>

    <!-- Partners and sponsors shown in the attendee app -->
    <section id="section-partners" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-handshake mr-2"></i>Shown in the app</h2></div>
      <div class="dash-card">
        <h3><i class="fas fa-handshake mr-2"></i>Partners and sponsors</h3>
        <p class="text-sm text-slate-400">Sponsors and partners listed here are shown on the Home tab of Bharat AI Connect, under &ldquo;Our partners&rdquo;, in this order. Nothing is shown until you add someone. For each one: the name, the label to print under the logo (for example Panel Host Partner), the logo, and a website if you want the logo to be a link.</p>
        <p class="text-sm text-slate-400 mt-2">The logo is a picture already on this site. Exhibitor logos are at <code>/images/exhibitors/company-name.webp</code>, for example <code>/images/exhibitors/jade-global.webp</code>. Leave the logo empty to show the name in text. For a logo that is not on the site yet, send us the file.</p>
        <div id="partners-rows" class="mp-form mt-3"></div>
        <div class="flex gap-3 items-center flex-wrap mt-3">
          <button type="button" id="partner-add" class="mp-btn-secondary text-sm py-2 px-4"><i class="fas fa-plus mr-1"></i> Add a partner</button>
          <button type="button" id="partners-save" class="mp-btn-primary text-sm py-2 px-4"><i class="fas fa-save mr-1"></i> Save</button>
          <span id="partners-msg" class="text-sm" role="status"></span>
        </div>
      </div>
      <div class="dash-card mt-3">
        <h3><i class="fas fa-map-marker-alt mr-2"></i>The Delhi edition</h3>
        <p class="text-sm text-slate-400">A card about Bharat AI Innovation Delhi 2027 is shown to every signed-in person on the Home tab of Bharat AI Connect, and to every exhibitor on the first screen of their dashboard. Pressing it opens the Delhi page. Leave a box empty to use the wording shown in grey. A change can take five minutes to appear.</p>
        <div class="mp-form mt-3">
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer"><input type="checkbox" id="delhi-on" style="width:auto;margin:0"> Show the Delhi card</label>
          <p class="text-sm font-semibold mt-3">For attendees, in the app. The button opens the Delhi page.</p>
          <label for="delhi-title" class="text-sm">Heading</label>
          <input id="delhi-title" maxlength="80" autocomplete="off">
          <label for="delhi-text" class="text-sm">Line under the heading</label>
          <input id="delhi-text" maxlength="220" autocomplete="off">
          <label for="delhi-cta" class="text-sm">Words on the button</label>
          <input id="delhi-cta" maxlength="40" autocomplete="off">
          <p class="text-sm font-semibold mt-3">For exhibitors, on their dashboard. The button opens the booths on the Delhi page.</p>
          <label for="delhi-ex-title" class="text-sm">Heading</label>
          <input id="delhi-ex-title" maxlength="80" autocomplete="off">
          <label for="delhi-ex-text" class="text-sm">Line under the heading</label>
          <input id="delhi-ex-text" maxlength="220" autocomplete="off">
          <label for="delhi-ex-cta" class="text-sm">Words on the button</label>
          <input id="delhi-ex-cta" maxlength="40" autocomplete="off">
        </div>
        <div class="flex gap-3 items-center flex-wrap mt-3">
          <button type="button" id="delhi-save" class="mp-btn-primary text-sm py-2 px-4"><i class="fas fa-save mr-1"></i> Save</button>
          <span id="delhi-msg" class="text-sm" role="status"></span>
        </div>
        <p id="delhi-opened" class="text-sm text-slate-400 mt-3"></p>
      </div>
    </section>

    <!-- Reports from exhibitors -->
    <section id="section-reports" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-exclamation-circle mr-2"></i>Reports from exhibitors</h2></div>
      <div class="dash-card"><p class="text-sm text-slate-400">What exhibitors report as wrong from their dashboard (booth, payment, passes, stage talk, branding, listing). Their contact on our side is emailed each one. Mark a report resolved once it is sorted, with a short reply if you like: the exhibitor sees the status and the reply. Open reports come first.</p></div>
      <div id="admin-reports" class="mt-3"></div>
    </section>

    <!-- Stage talks -->
    <section id="section-stage" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-microphone-alt mr-2"></i>Stage Talks</h2></div>
      <div class="dash-card">
        <p class="text-sm text-slate-400">Every confirmed stand includes an Innovation Talk slot. Exhibitors add their topic and speaker from their own dashboard; you set the day and time here. A talk appears in the event app's Innovation Talks programme once it has a time, a topic and a speaker.</p>
        <p id="stage-summary" class="text-sm text-slate-400 mt-2"></p>
      </div>
      <div id="admin-stage" class="mt-3"></div>
    </section>

    <!-- Bulk Upload -->
    <section id="section-bulk" class="dash-section hidden">
      <div class="dash-section-header"><h2><i class="fas fa-upload mr-2"></i>Bulk Upload</h2></div>
      <div class="dash-card">
        <p class="text-sm text-slate-400 mb-4">Upload a CSV file with listing data. Required columns: product_name, company_name, description.</p>
        <div class="file-upload-area" id="bulk-upload-zone">
          <input type="file" id="bulk-file-input" accept=".csv,.xlsx" class="hidden">
          <p><i class="fas fa-cloud-upload-alt mr-1"></i> Drop CSV/XLSX file here or click to upload</p>
        </div>
        <div id="bulk-preview" class="mt-4 hidden">
          <h4 class="font-medium mb-2">Preview (<span id="bulk-count">0</span> listings)</h4>
          <div id="bulk-preview-table" class="overflow-x-auto"></div>
          <div class="flex gap-3 mt-4">
            <button id="bulk-upload-btn" class="mp-btn-primary"><i class="fas fa-upload mr-1"></i> Upload All</button>
            <button id="bulk-cancel-btn" class="mp-btn-secondary">Cancel</button>
          </div>
        </div>
        <div id="bulk-result" class="mt-4 hidden"></div>
      </div>
    </section>
  </div>

  <script src="/static/marketplace-admin.js?v=14"></script>
</body>
</html>`
}

// ══════════════════════════════════════════
// FAQ PAGE
// ══════════════════════════════════════════
export function marketplaceFaqPageHTML(): string {
  return `${mpSharedHead('FAQ', { path: '/marketplace/faq' })}
<body class="mp-body">
  <header class="mp-header">
    <div class="mp-header-inner">
      <a href="/marketplace" class="mp-logo-link">
        <img src="/images/logo-nav.webp?v=20261208" alt="BHAI" class="mp-logo-img">
        <div>
          <h1 class="mp-logo-title">Bharat AI Marketplace</h1>
          <p class="mp-logo-sub">Frequently Asked Questions</p>
        </div>
      </a>
      <nav class="mp-nav">
        <a href="/marketplace" class="mp-nav-link"><i class="fas fa-arrow-left mr-1"></i>Back to Marketplace</a>
      </nav>
    </div>
  </header>

  <main class="mp-faq-main">
    <div class="mp-faq-container">
      <h2 class="mp-faq-title">Frequently Asked Questions</h2>

      <div class="faq-item">
        <h3><i class="fas fa-question-circle mr-2 text-primary-400"></i>What is the Bharat AI Marketplace?</h3>
        <p>The Bharat AI Marketplace is a curated directory of AI products and solutions, part of Bharat AI Innovation Delhi 2027 (28 and 29 July 2027, Bharat Mandapam, New Delhi). It allows exhibitors and AI companies to list their products, and visitors/buyers to browse, compare, and send inquiries.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-user-plus mr-2 text-primary-400"></i>Who can list products?</h3>
        <p>Any company can create a free marketplace account and list its AI products. If you are exhibiting at Bharat AI Innovation Delhi 2027, register with the same email address you used for your booth booking, so we can link your listing to your booth.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-check-circle mr-2 text-emerald-400"></i>How does the approval process work?</h3>
        <p>Every submitted listing is reviewed by our team before it appears on the public marketplace, and we email you when it is approved. Editing a listing sends it back for review. You can track each listing's status from your dashboard.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-search mr-2 text-blue-400"></i>How can buyers find my product?</h3>
        <p>Buyers can filter by industry, AI category, and tags. Each listing has a detailed page with overview, technical specs, case studies, and a contact form. Inquiries are emailed to your account address and also appear in your dashboard.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-link mr-2 text-amber-400"></i>How is the marketplace connected to the event?</h3>
        <p>The marketplace is part of the Bharat AI Innovation event app, now for Delhi 2027. Listings from companies that exhibited at Mumbai 2026 say so. Delhi 2027 booth numbers show on listings once stands are given out, so buyers can find you at Bharat Mandapam.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-chart-pie mr-2 text-purple-400"></i>What analytics are available?</h3>
        <p>Your company dashboard shows listing views, inquiry count, average ratings, and review history. You can track how your products are performing on the marketplace in real time.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-star mr-2 text-amber-400"></i>How does the rating system work?</h3>
        <p>Signed-in marketplace companies can rate and review approved listings on a 1-5 scale, one review per company per product. Companies cannot review their own listings.</p>
      </div>

      <div class="faq-item">
        <h3><i class="fas fa-money-bill mr-2 text-emerald-400"></i>Is there a cost to list?</h3>
        <p>Listing on the Bharat AI Marketplace is free for all exhibitors of Bharat AI Innovation. Other companies may also list for free, up to and during Delhi 2027 (28 and 29 July 2027).</p>
      </div>
    </div>
  </main>

  <footer class="mp-footer">
    <div class="mp-footer-inner">
      <p class="mp-footer-copy">&copy; 2026 Bharat AI Innovation. All rights reserved.</p>
    </div>
  </footer>
</body>
</html>`
}
