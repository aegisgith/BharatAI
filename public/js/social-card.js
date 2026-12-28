/* Bharat AI Innovation 2026 — shareable social card renderer.
 *
 * Sibling of /js/pass-render.js, and deliberately NOT the same picture. The pass
 * is a utility document: it carries a signed QR, a pass ID and the holder's tier,
 * and it exists to get one person through the badge desk. This is a promotional
 * one, posted publicly by the holder, so it carries none of that — a QR that
 * verifies a real identity has no business on a LinkedIn feed.
 *
 * Paid passes get a gold edition with the pass named on a ribbon (organiser, 29
 * Oct 2026): the card is the one thing a delegate shows the world, and it is
 * what makes paying visible. It still verifies nothing — the pass does that.
 * Free cards are drawn exactly as before and never say "free": they are most
 * of the posts, and most of the registrations come from them.
 *
 * What it does carry is the holder's face, their name, and a claim about the
 * event. The claim is derived from the attendee record rather than picked in the
 * UI: a visitor who could self-select "I'm speaking at" produces a post the event
 * would have to publicly disown.
 *
 * Two sizes, because one is useless. 1080x1080 is the LinkedIn/Instagram feed,
 * 1080x1920 is WhatsApp Status and Stories — and for an Indian B2B audience the
 * second is very likely the bigger channel of the two. Both come from the one
 * draw() below with a different metrics profile, so they cannot drift into two
 * different-looking cards the way the pass and the desk badge once did.
 *
 * Fonts are Montserrat and Manrope on purpose. The certificate renderer in the
 * app asks canvas for Inter, which this app has never loaded — every line of it
 * silently renders as Arial. These two are in the page's stylesheet.
 */
(function (global) {
  'use strict';

  var EVENT = {
    name: 'Bharat AI Innovation',
    // Split because each word takes a different colour. Kept as words rather than
    // one string so the tricolour cannot drift out of step with the wording.
    words: ['Bharat', 'AI', 'Innovation'],
    wordsHi: ['भारत', 'एआई', 'इनोवेशन'],
    year: '2026',
    sub: 'Conference & Exhibition 2026',
    tagline: "India's B2B AI Conference & Exhibition",
    when: '20–21 Nov 2026',
    where: 'WTC Mumbai',
    site: 'bharataiinnovation.com'
  };

  var INK = {
    bg1: '#0A0C1B',
    bg2: '#161B3A',
    saffronLo: '#FF9E4D',
    white: '#FFFFFF',
    mute: '#9AA3BF',
    faint: '#6B7597'
  };

  // Saffron, white, green - the flag, in the order the words are read. Values are
  // lifted verbatim from pass-render.js so the two documents cannot drift apart.
  // The gold edition's foil. Deep and light ends, so a flat fill never reads as
  // mustard on a phone screen.
  var GOLD = {
    deep: '#B8862B', light: '#F7DD8A', mid: '#C99A2E',
    text: '#EBC66B', ink: '#1B1405', glow: 'rgba(232,184,74,0.50)'
  };

  var TIRANGA_EN = ['#FF7A00', '#ffffff', '#00996C'];
  var TIRANGA_HI = ['#FF7A00', '#e8edf5', '#00b57f'];

  /* The AI Agent Summit 2027 edition (event 3, 30 Nov 2026; the organiser: the summit app
   * must have every feature Bharat AI Innovation's has, the share creative among them).
   * The same layout, its own look: lime on near-black, the summit's wordmark and day, no
   * Hindi line and no Mumbai partner plate. theme() picks it for an event-3 person, or on
   * the summit app's page (html[data-event="3"]); a Bharat AI card is drawn as before. */
  var BHAI = { EVENT: EVENT, INK: INK, TIRANGA_EN: TIRANGA_EN };
  var SUMMIT = {
    EVENT: { name: 'AI Agent Summit', words: ['AI', 'Agent', 'Summit'], wordsHi: [], year: '2027',
      sub: 'Live AI agent demos on the main stage', tagline: 'A day of AI agents working live, on the main stage',
      when: 'Friday 16 April 2027', where: 'WTC Mumbai', site: 'aiagentssummit.org' },
    INK: { bg1: '#08090c', bg2: '#12161d', saffronLo: '#c6ff3d', white: '#FFFFFF', mute: '#a4aeb9', faint: '#6f7a87' },
    TIRANGA_EN: ['#c6ff3d', '#ffffff', '#ffffff']
  };
  var BHAI_ACC = { ring0: '#FF6B00', ring1: '#FFC46B', glow: 'rgba(255,122,24,0.45)', pill0: '#FF6B00', pill1: '#FF8C38',
    pillShadow: 'rgba(255,107,0,0.35)', pillText: '#FFFFFF', sub: '#8892b0', warm0: 'rgba(255,122,24,0.26)', warm1: 'rgba(255,122,24,0)',
    cool0: 'rgba(232,64,108,0.16)', cool1: 'rgba(232,64,108,0)', bar: ['#FF6B00', '#FF9E4D', '#E8406C'],
    tags: '#BharatAIInnovation #BharatAI2026 #ArtificialIntelligence #AI #Mumbai', prefix: 'BharatAI2026-', logo: '/images/Bharat%20AI%20Innovation%20Logo.png' };
  var SUMMIT_ACC = { ring0: '#c6ff3d', ring1: '#7fd400', glow: 'rgba(198,255,61,0.32)', pill0: '#c6ff3d', pill1: '#a8e62a',
    pillShadow: 'rgba(198,255,61,0.22)', pillText: '#07080a', sub: '#a4aeb9', warm0: 'rgba(198,255,61,0.13)', warm1: 'rgba(198,255,61,0)',
    cool0: 'rgba(70,130,255,0.12)', cool1: 'rgba(70,130,255,0)', bar: ['#c6ff3d', '#a8e62a', '#c6ff3d'],
    tags: '#AIAgentSummit #AIAgents #AgenticAI #ArtificialIntelligence #Mumbai', prefix: 'AIAgentSummit2027-', logo: '/ai-agent-summit/images/brand/logo-horizontal-dark.png' };
  // Bharat AI Innovation Delhi 2027 (event 2, 2 Dec 2026): Mumbai's card, with Delhi's
  // dates and venue, its page in the caption and its own hashtags.
  var DELHI = { EVENT: {}, INK: INK, TIRANGA_EN: TIRANGA_EN }, DELHI_ACC = {};
  for (var dk in EVENT) DELHI.EVENT[dk] = EVENT[dk];
  DELHI.EVENT.name = 'Bharat AI Innovation Delhi'; DELHI.EVENT.year = '2027';
  DELHI.EVENT.sub = 'Conference & Exhibition · Delhi 2027';
  DELHI.EVENT.when = '28–29 July 2027'; DELHI.EVENT.where = 'Bharat Mandapam, New Delhi'; DELHI.EVENT.page = '/delhi';
  for (var da in BHAI_ACC) DELHI_ACC[da] = BHAI_ACC[da];
  DELHI_ACC.tags = '#BharatAIInnovation #BharatAIDelhi #ArtificialIntelligence #AI #Delhi'; DELHI_ACC.prefix = 'BharatAIDelhi2027-';
  var SUM = false, ACC = BHAI_ACC;
  function theme(user, opts) {
    var ev = Number((opts && opts.event) || (user && user.event_id) || 0);
    if (!ev) { try { ev = Number(document.documentElement.getAttribute('data-event')) || 1; } catch (e) { ev = 1; } }
    SUM = ev === 3;
    var t = SUM ? SUMMIT : ev === 2 ? DELHI : BHAI;
    EVENT = t.EVENT; INK = t.INK; TIRANGA_EN = t.TIRANGA_EN; ACC = SUM ? SUMMIT_ACC : ev === 2 ? DELHI_ACC : BHAI_ACC;
  }
  var MUKTA = '"Mukta", "Nirmala UI", "Noto Sans Devanagari", Arial, sans-serif';
  var MONT = '"Montserrat", Arial, sans-serif';
  var MANR = '"Manrope", Arial, sans-serif';

  var VARIANTS = {
    speaker:   { eyebrow: "I'M SPEAKING AT",     slug: 'Speaking'   },
    exhibitor: { eyebrow: "WE'RE EXHIBITING AT", slug: 'Exhibiting' },
    attending: { eyebrow: "I'M ATTENDING",       slug: 'Attending'  },
    /* Campus Series. The claim is about a panel on somebody's campus, not the
     * conference, so these two are drawn by drawPanel() below with the host
     * college's mark next to ours. Chosen by the caller, never derived from the
     * attendee record: the record says where a person came from, not which
     * card they are posting today. */
    panel:          { eyebrow: "I'M ATTENDING", slug: 'Panel',         panel: true },
    panel_attended: { eyebrow: "I ATTENDED",    slug: 'PanelAttended', panel: true }
  };

  /* The panel card carries more words than the conference one - a title, a
   * subtitle and five panellists - so on the square the portrait gives up some
   * radius and the gaps start tighter. The story has the room and keeps most of
   * its profile. Everything not named here is inherited from SIZES. */
  var PANEL_ADJ = {
    square: { photoR: 118, heroSize: 54, heroMin: 36, gapEb: 36, gapPhoto: 24, gapRole: 24, subSize: 27, lineSize: 21 },
    story:  { photoR: 200, heroSize: 80, heroMin: 44, gapEb: 60, gapPhoto: 44, gapRole: 40, subSize: 33, lineSize: 26 }
  };

  /* Speakers and exhibitors have both the largest networks and a professional
   * reason to post, so they get the line that is actually about them. Everyone
   * else — visitor, delegate, academic, VIP — attends. VIP is deliberately not
   * its own line: the tier goes on the ribbon (tierFor), the claim stays the same. */
  function variantFor(u) {
    var hay = (String((u && u.role) || '') + ' ' + String((u && u.badge_type) || '')).toLowerCase();
    if (hay.indexOf('speaker') >= 0) return 'speaker';
    if (hay.indexOf('exhibitor') >= 0) return 'exhibitor';
    return 'attending';
  }

  /* The ribbon on the gold edition. null is the ordinary card. A paid tier that
   * is not paid for is a Visitor until the money lands (the app's own rule), so
   * it gets the ordinary card too: a ribbon that says DELEGATE before payment
   * is a public claim the badge desk would then refuse. */
  var PAID_TIERS = ['delegate pass', 'premium delegate pass', 'vip pass', 'academic pass'];
  var TIER_LABELS = {
    'vip pass': 'VIP', 'vip guest': 'VIP',
    'premium delegate pass': 'PREMIUM DELEGATE',
    'delegate pass': 'DELEGATE', 'delegate': 'DELEGATE', 'felicitation delegate': 'DELEGATE',
    'academic pass': 'ACADEMIC DELEGATE',
    'speaker': 'SPEAKER', 'exhibition speaker': 'SPEAKER',
    'exhibitor': 'EXHIBITOR', 'jury': 'JURY', 'media': 'MEDIA', 'media pass': 'MEDIA',
    'investor': 'INVESTOR', 'startup pitcher': 'STARTUP PITCH', 'organiser': 'ORGANISER'
  };

  function tierFor(u) {
    // The ribbon agrees with the claim above the photo: a speaker's card says
    // SPEAKER whatever pass they were issued.
    var v = variantFor(u);
    if (v === 'speaker') return 'SPEAKER';
    if (v === 'exhibitor') return 'EXHIBITOR';
    var b = String((u && u.badge_type) || '').trim().toLowerCase();
    if (PAID_TIERS.indexOf(b) >= 0) {
      var ps = String((u && u.payment_status) || '').trim().toLowerCase();
      if (ps === 'pending' || ps === 'refunded') return null;
    }
    return TIER_LABELS[b] || null;
  }

  // opts.tier overrides the record: a label, or '' for the ordinary card.
  function resolveTier(user, opts) {
    if (opts && typeof opts.tier === 'string') return opts.tier ? opts.tier.trim().toUpperCase() : null;
    return tierFor(user);
  }

  // 'PREMIUM DELEGATE' -> 'Premium Delegate'; VIP stays VIP.
  function tierWords(tier) {
    return String(tier || '').split(/\s+/).map(function (w) {
      return w === 'VIP' ? w : w.charAt(0) + w.slice(1).toLowerCase();
    }).join(' ');
  }

  var SIZES = {
    square: {
      key: 'square', w: 1080, h: 1080,
      padX: 84, padTop: 54,
      logoH: 76, logoPad: 15, gapLogo: 30,
      ebSize: 27, ebTrack: 6, ebRule: 66, gapEb: 54,
      photoR: 140, ring: 7, gapPhoto: 30,
      nameSize: 50, nameMin: 30, gapName: 13,
      roleSize: 24, gapRole: 34,
      heroSize: 70, heroMin: 40, heroLead: 14, hiSize: 42, subLead: 16, subSize: 25,
      stripH: 98, stripGap: 22, stripPad: 30,
      pillH: 62, pillSize: 25, pillGap: 22, gapAbovePill: 30,
      urlSize: 22, urlBottom: 46,
      ribbonH: 50, ribbonSize: 21, ribbonTrack: 4.5, ribbonPad: 34, frameInset: 22
    },
    story: {
      key: 'story', w: 1080, h: 1920,
      padX: 84, padTop: 140,
      logoH: 96, logoPad: 18, gapLogo: 52,
      ebSize: 33, ebTrack: 7, ebRule: 82, gapEb: 72,
      photoR: 218, ring: 9, gapPhoto: 54,
      nameSize: 68, nameMin: 36, gapName: 18,
      roleSize: 30, gapRole: 52,
      heroSize: 88, heroMin: 46, heroLead: 18, hiSize: 52, subLead: 20, subSize: 30,
      stripH: 116, stripGap: 28, stripPad: 34,
      pillH: 78, pillSize: 29, pillGap: 28, gapAbovePill: 52,
      urlSize: 25, urlBottom: 120,
      ribbonH: 64, ribbonSize: 27, ribbonTrack: 6, ribbonPad: 44, frameInset: 26
    }
  };

  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var faces = ['800 76px Montserrat', '700 52px Montserrat', '600 26px Montserrat',
                 '700 26px Manrope', '500 26px Manrope', '400 23px Manrope'];
    return Promise.all(faces.map(function (f) {
      return document.fonts.load(f, 'Bharat AI 2026').catch(function () {});
    })).then(function () {
      return document.fonts.ready.catch(function () {});
    }).catch(function () {});
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  /* An avatar_url may be an inline data URL, an /api/uploads/ key, or — for rows
   * imported from elsewhere — an external https URL. The last kind taints the
   * canvas and makes toDataURL throw, which would fail the download with no
   * visible cause, so it goes through the proxy the passes already use. */
  function photoSrc(u) {
    var s = String(u || '');
    if (!s) return '';
    if (s.indexOf('data:') === 0 || s.charAt(0) === '/') return s;
    return '/api/image-proxy?url=' + encodeURIComponent(s);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* Shrinks the face until the line fits, then truncates if it still does not.
   * Long Indian names and long company names are the normal case here, not the
   * edge case, and a name running off the side of a public post is worse than a
   * name set two points smaller. */
  function fitText(ctx, text, maxW, weight, size, minSize, family) {
    var s = size;
    ctx.font = weight + ' ' + s + 'px ' + family;
    while (ctx.measureText(text).width > maxW && s > minSize) {
      s -= 1;
      ctx.font = weight + ' ' + s + 'px ' + family;
    }
    var out = text;
    if (ctx.measureText(out).width > maxW) {
      while (out.length > 1 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
      out += '…';
    }
    return { text: out, size: s };
  }

  /* Greedy word wrap into at most maxLines; the last line is ellipsised if the
   * text still does not fit. Used for the panel subtitle and the panellist
   * line, both of which are sentences rather than names. */
  function wrapLines(ctx, text, maxW, font, maxLines) {
    ctx.font = font;
    var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width <= maxW || !cur) cur = t;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + '…';
    }
    return lines;
  }

  // Canvas letterSpacing is not reliable across the browsers delegates actually
  // use, so the tracked eyebrow is drawn a glyph at a time.
  function trackedWidth(ctx, text, track) {
    var w = 0;
    for (var i = 0; i < text.length; i++) {
      w += ctx.measureText(text.charAt(i)).width + (i < text.length - 1 ? track : 0);
    }
    return w;
  }

  function trackedText(ctx, text, cx, y, track, colour) {
    var total = trackedWidth(ctx, text, track);
    var x = cx - total / 2;
    ctx.fillStyle = colour;
    ctx.textAlign = 'left';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + track;
    }
    return total;
  }

  /* Three words, three colours, centred as one group rather than three separate
     centred strings - which is what makes it read as one title instead of a stack. */
  function drawWords(ctx, words, colours, cx, y, spaceW) {
    var widths = words.map(function (w) { return ctx.measureText(w).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + spaceW * (words.length - 1);
    var x = cx - total / 2;
    ctx.textAlign = 'left';
    for (var i = 0; i < words.length; i++) {
      ctx.fillStyle = colours[i % colours.length];
      ctx.fillText(words[i], x, y);
      x += widths[i] + spaceW;
    }
    return total;
  }

  // Shrinks a whole multi-word line until the group fits the width.
  function fitWords(ctx, words, maxW, weight, size, minSize, family, spaceRatio) {
    var s = size;
    for (;;) {
      ctx.font = weight + ' ' + s + 'px ' + family;
      var sp = s * spaceRatio;
      var w = words.reduce(function (a, t) { return a + ctx.measureText(t).width; }, 0) + sp * (words.length - 1);
      if (w <= maxW || s <= minSize) return { size: s, space: sp };
      s -= 1;
    }
  }

  /* Centre-cropping a headshot at the true centre reliably cuts the top of the
   * head off, because faces sit in the upper third of a portrait. Tall images are
   * therefore cropped from above centre. */
  function drawAvatar(ctx, img, cx, cy, r) {
    var side = Math.min(img.width, img.height);
    var sx = (img.width - side) / 2;
    var sy = img.height > img.width ? (img.height - side) * 0.3 : (img.height - side) / 2;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(img, sx, sy, side, side, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }

  /* The employer's mark, set in a white disc over the top-left of the portrait —
   * the same lockup the speaker cards on bharataiinnovation.com use. It is the
   * cheapest credibility the card can carry: "a person" becomes "a CTO at a
   * company you have heard of" without another line of type. */
  function drawCompanyChip(ctx, img, mid, cy, photoR) {
    var r = Math.round(photoR * 0.33);
    var cx = mid - photoR * 0.70;
    var ccy = cy - photoR * 0.70;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(cx, ccy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Contained, never cropped: a logo is a wordmark as often as it is a glyph,
    // and half a wordmark is worse than none.
    var box = (r - r * 0.30) * 2;
    var scale = Math.min(box / img.width, box / img.height);
    var w = img.width * scale, h = img.height * scale;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, ccy, r - 2, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(img, cx - w / 2, ccy - h / 2, w, h);
    ctx.restore();
  }

  /* Free mailboxes are not employers. A Gmail favicon sitting on a card that
   * names somebody's company is worse than leaving the disc off entirely. */
  var FREE_MAIL = ['gmail.', 'googlemail.', 'yahoo.', 'ymail.', 'outlook.', 'hotmail.', 'live.',
                   'msn.', 'rediffmail.', 'icloud.', 'me.com', 'proton.', 'protonmail.', 'aol.', 'zoho.'];

  function companyDomain(user) {
    var site = String((user && user.website_url) || '').trim();
    if (site) {
      var host = site.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[\/?#]/)[0];
      if (host && host.indexOf('.') > 0) return host.toLowerCase();
    }
    var email = String((user && user.email) || '');
    var at = email.lastIndexOf('@');
    if (at < 0) return '';
    var d = email.slice(at + 1).toLowerCase();
    for (var i = 0; i < FREE_MAIL.length; i++) { if (d.indexOf(FREE_MAIL[i]) === 0) return ''; }
    return d.indexOf('.') > 0 ? d : '';
  }

  /* A curated set, checked before the favicon guess. It exists because the guess
   * is close to useless: Google's favicon service ignores the size you ask for
   * when it has nothing bigger, so most employer domains come back 16x16 (too
   * small to draw at all) or 48x48 (drawn at roughly twice its resolution, and
   * visibly soft). Only some domains hold a large icon.
   *
   * Keyed on the company NAME, not the domain, and that is the whole point: 753
   * of 1,371 delegates registered with a gmail address, so their employer is
   * knowable only from the free-text field they typed. Accenture's registrations
   * do not appear in the domain list at all for exactly that reason. */
  var ORG_LOGOS = {
    'accenture': 'accenture',
    'adani': 'adani', 'adani group': 'adani',
    'aegis': 'aegis', 'aegis school of data science': 'aegis',
    'agba': 'agba', 'aegis graham bell awards': 'agba',
    'amazon': 'amazon', 'aws': 'amazon', 'amazon web services': 'amazon',
    'capgemini': 'capgemini',
    'cognizant': 'cognizant', 'cognizant technology solutions': 'cognizant',
    'deloitte': 'deloitte',
    'ey': 'ey', 'ernst young': 'ey', 'ernst and young': 'ey',
    'google': 'google',
    'hcl': 'hcl', 'hcltech': 'hcl', 'hcl technologies': 'hcl',
    'hsbc': 'hsbc',
    'ibm': 'ibm',
    'icici bank': 'icici-bank', 'icici': 'icici-bank',
    'infosys': 'infosys',
    'kpmg': 'kpmg',
    'microsoft': 'microsoft',
    'oracle': 'oracle',
    'pwc': 'pwc', 'pricewaterhousecoopers': 'pwc',
    'tcs': 'tcs', 'tata consultancy services': 'tcs', 'tata consultancy': 'tcs',
    'tech mahindra': 'tech-mahindra', 'techmahindra': 'tech-mahindra',
    'wipro': 'wipro'
  };

  /* Strips punctuation and the legal form only. Words like "technologies" or
   * "solutions" are deliberately kept: dropping them collapses genuinely
   * different companies onto one another. */
  function normaliseOrg(name) {
    return String(name || '')
      .toLowerCase()
      .replace(/[.,'"`()&]/g, ' ')
      .replace(/\b(pvt|private|ltd|limited|inc|incorporated|llp|llc|corp|corporation|plc)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function curatedLogoUrl(user) {
    var slug = ORG_LOGOS[normaliseOrg(user && user.company)];
    return slug ? '/images/org-logos/' + slug + '.png' : '';
  }

  function faviconUrl(user) {
    var d = companyDomain(user);
    if (!d) return '';
    return '/api/image-proxy?url=' + encodeURIComponent('https://www.google.com/s2/favicons?sz=128&domain=' + d);
  }

  /* In order of how much we trust it: what the delegate uploaded, then the
   * curated mark for a company we recognise, then the favicon guess. Each entry
   * carries the smallest source it is worth drawing - a favicon under 64px blown
   * up to fill the disc looks worse than no disc, whereas an uploaded file is
   * whatever its owner chose and is not second-guessed. */
  function companyLogoCandidates(user) {
    var list = [];
    var own = String((user && user.company_logo_url) || '').trim();
    if (own) list.push({ src: photoSrc(own), min: 0 });
    var curated = curatedLogoUrl(user);
    if (curated) list.push({ src: curated, min: 0 });
    var fav = faviconUrl(user);
    if (fav) list.push({ src: fav, min: 64 });
    return list;
  }

  // Kept for callers that only want to know whether anything at all is available.
  function companyLogoUrl(user) {
    var c = companyLogoCandidates(user);
    return c.length ? c[0].src : '';
  }

  function drawInitial(ctx, name, cx, cy, r) {
    var g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, '#2A3157'); g.addColorStop(1, '#151A34');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '700 ' + Math.round(r * 0.9) + 'px ' + MONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(name || '?').trim().charAt(0).toUpperCase() || '?', cx, cy + 2);
    ctx.textBaseline = 'alphabetic';
  }

  function background(ctx, S, gold) {
    var W = S.w, H = S.h;

    var base = ctx.createLinearGradient(0, 0, W * 0.5, H);
    base.addColorStop(0, INK.bg1); base.addColorStop(1, INK.bg2);
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);

    var warm = ctx.createRadialGradient(W * 0.84, H * 0.10, 30, W * 0.84, H * 0.10, W * 0.78);
    warm.addColorStop(0, ACC.warm0); warm.addColorStop(1, ACC.warm1);
    ctx.fillStyle = warm; ctx.fillRect(0, 0, W, H);

    var cool = ctx.createRadialGradient(W * 0.12, H * 0.92, 30, W * 0.12, H * 0.92, W * 0.72);
    cool.addColorStop(0, ACC.cool0); cool.addColorStop(1, ACC.cool1);
    ctx.fillStyle = cool; ctx.fillRect(0, 0, W, H);

    // A faint dot grid. Invisible as a pattern at thumbnail size, but it stops the
    // large flat areas reading as an unfinished export.
    ctx.fillStyle = 'rgba(255,255,255,0.028)';
    for (var gy = 40; gy < H; gy += 38) {
      for (var gx = 40; gx < W; gx += 38) { ctx.fillRect(gx, gy, 2, 2); }
    }

    var bar = ctx.createLinearGradient(0, 0, W, 0);
    if (gold) { bar.addColorStop(0, GOLD.deep); bar.addColorStop(0.5, GOLD.light); bar.addColorStop(1, GOLD.mid); }
    else { bar.addColorStop(0, ACC.bar[0]); bar.addColorStop(0.55, ACC.bar[1]); bar.addColorStop(1, ACC.bar[2]); }
    ctx.fillStyle = bar; ctx.fillRect(0, 0, W, 7);

    // A thin foil frame inside the edge: the certificate cue, read at a glance
    // in a feed before any of the words are.
    if (gold) {
      var i = S.frameInset;
      var fg = ctx.createLinearGradient(i, i, W - i, H - i);
      fg.addColorStop(0, 'rgba(247,221,138,0.75)');
      fg.addColorStop(0.5, 'rgba(201,154,46,0.35)');
      fg.addColorStop(1, 'rgba(247,221,138,0.75)');
      ctx.strokeStyle = fg; ctx.lineWidth = 2;
      roundRect(ctx, i, i + 7, W - i * 2, H - i * 2 - 7, 26); ctx.stroke();
    }
  }

  function hairline(ctx, x1, x2, y, fadeLeft, rgb) {
    rgb = rgb || '255,122,24';
    var g = ctx.createLinearGradient(x1, y, x2, y);
    if (fadeLeft) { g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',0.85)'); }
    else { g.addColorStop(0, 'rgba(' + rgb + ',0.85)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); }
    ctx.fillStyle = g; ctx.fillRect(x1, y, x2 - x1, 2);
  }

  /* The pass, named on a foil banner across the foot of the portrait, the way a
   * printed badge carries its tier. Centred on the photo's bottom edge, so half
   * of it hangs below the ring; ribbonDrop() is that half, for the layout. */
  function ribbonDrop(S) {
    return Math.max(0, S.ribbonH / 2 - S.ring + 6);
  }

  function drawRibbon(ctx, S, label, mid, y) {
    ctx.font = '700 ' + S.ribbonSize + 'px ' + MONT;
    var tw = trackedWidth(ctx, label, S.ribbonTrack);
    var dia = S.ribbonSize * 0.22, gapD = S.ribbonSize * 0.8;
    var w = tw + S.ribbonPad * 2 + (dia * 2 + gapD) * 2;
    var h = S.ribbonH, x = mid - w / 2, top = y - h / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.50)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
    var foil = ctx.createLinearGradient(x, top, x + w, top + h);
    foil.addColorStop(0, GOLD.deep); foil.addColorStop(0.28, '#E9C46A');
    foil.addColorStop(0.5, '#F9E6A6'); foil.addColorStop(0.74, '#E2B857');
    foil.addColorStop(1, '#AE7A1F');
    ctx.fillStyle = foil;
    roundRect(ctx, x, top, w, h, h / 2); ctx.fill();
    ctx.restore();

    // An engraved inner line and a lit top edge: what makes it foil, not paint.
    ctx.strokeStyle = 'rgba(27,20,5,0.30)'; ctx.lineWidth = 1.5;
    roundRect(ctx, x + 5, top + 5, w - 10, h - 10, (h - 10) / 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,214,0.70)'; ctx.lineWidth = 1;
    roundRect(ctx, x + 0.5, top + 0.5, w - 1, h - 1, h / 2); ctx.stroke();

    ctx.font = '700 ' + S.ribbonSize + 'px ' + MONT;
    trackedText(ctx, label, mid, y + S.ribbonSize * 0.36, S.ribbonTrack, GOLD.ink);

    ctx.fillStyle = 'rgba(27,20,5,0.75)';
    [mid - tw / 2 - gapD - dia, mid + tw / 2 + gapD + dia].forEach(function (dx) {
      ctx.beginPath();
      ctx.moveTo(dx, y - dia); ctx.lineTo(dx + dia, y); ctx.lineTo(dx, y + dia); ctx.lineTo(dx - dia, y);
      ctx.closePath(); ctx.fill();
    });
  }

  function identityLine(user) {
    var bits = [];
    if (user && user.job_title) bits.push(String(user.job_title).trim());
    if (user && user.company) bits.push(String(user.company).trim());
    return bits.filter(Boolean).join(' · ');
  }

  /* Sizes every line before a single one is drawn, and splits the result into the
   * height that cannot shrink and the height that can. draw() needs both to know
   * where the block starts. */
  function measure(ctx, S, user, tier) {
    var maxW = S.w - S.padX * 2;
    var roleText = identityLine(user);
    var m = {
      name: fitText(ctx, String((user && user.name) || 'Attendee').trim(), maxW, '700', S.nameSize, S.nameMin, MONT),
      role: roleText ? fitText(ctx, roleText, maxW, '500', S.roleSize, 18, MANR) : null,
      hero: fitWords(ctx, EVENT.words, maxW, '800', S.heroSize, S.heroMin, MONT, 0.30),
      hi: EVENT.wordsHi.length ? fitWords(ctx, EVENT.wordsHi, maxW, '600', S.hiSize, 24, MUKTA, 0.34) : { size: 0, space: 0 },
      sub: fitText(ctx, EVENT.sub, maxW, '400', S.subSize, 16, MANR)
    };
    m.fixed = S.ebSize + S.photoR * 2 + S.ring + m.name.size +
              (m.role ? m.role.size : 0) +
              m.hero.size + (EVENT.wordsHi.length ? S.heroLead + m.hi.size : 0) + S.subLead + m.sub.size +
              (tier ? ribbonDrop(S) : 0);
    m.gaps = S.gapEb + S.gapPhoto + (m.role ? S.gapName : 0) + S.gapRole;
    return m;
  }

  /* The partner lockup from the pass, on a white plate. It is the one element that
     makes the card read as issued by the event rather than made by the person in
     it, which is exactly what an "I'm attending" post needs to borrow. */
  function drawPartnerStrip(ctx, S, assets, y) {
    var W = S.w, mid = W / 2, x = S.padX, w = W - S.padX * 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.30)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, x, y, w, S.stripH, 14); ctx.fill();
    ctx.restore();

    var scale = S.stripH / 98;
    var logos = [{ i: assets.aegis, h: 54 }, { i: assets.agba, h: 46 }, { i: assets.assessfy, h: 38 }]
      .filter(function (o) { return o.i; });
    if (!logos.length) return;
    var gap = 40 * scale;
    var widths = logos.map(function (o) { return o.i.width * ((o.h * scale) / o.i.height); });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (logos.length - 1);
    // Long partner names before a short one can outgrow the plate on the square
    // card, so the whole lockup shrinks together rather than one logo clipping.
    var fit = Math.min(1, (w - S.stripPad * 2) / total);
    var lx = mid - (total * fit) / 2;
    for (var k = 0; k < logos.length; k++) {
      var hh = logos[k].h * scale * fit, ww = widths[k] * fit;
      ctx.drawImage(logos[k].i, lx, y + (S.stripH - hh) / 2, ww, hh);
      lx += ww + gap * fit;
    }
  }

  /* Draws the whole card. One function for both sizes: everything that decides
   * what the card SAYS lives here, and the size profile only decides how much
   * room each part gets. */
  function draw(ctx, S, user, V, assets, opts, tier) {
    // The ribbon hangs below the portrait, so the portrait gives up that much: the
    // square card has no slack, and the type below it must not move.
    if (tier) {
      var G = {}; for (var gk in S) G[gk] = S[gk];
      G.photoR = S.photoR - Math.ceil(ribbonDrop(S) / 2);
      S = G;
    }
    var W = S.w, mid = W / 2;

    background(ctx, S, !!tier);

    var m = measure(ctx, S, user, tier);

    // ---- the two fixed anchors: the logo at the top, and the bottom stack of
    // partner strip, date pill and address. Everything else is centred between. ----
    var logoBoxH = 0, logoW = 0;
    if (assets.logo) {
      logoW = assets.logo.width * (S.logoH / assets.logo.height);
      logoBoxH = S.logoH + S.logoPad * 2;
      // The logo file has a white background baked in, so on a dark card it lands
      // as a stray white rectangle. Set in a white chip it reads as a lockup.
      if (!SUM) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, mid - logoW / 2 - S.logoPad * 1.4, S.padTop, logoW + S.logoPad * 2.8, logoBoxH, 18);
      ctx.fill();
      ctx.restore();
      }
      ctx.drawImage(assets.logo, mid - logoW / 2, S.padTop + S.logoPad, logoW, S.logoH);
    }

    var urlY = S.h - S.urlBottom;
    var stripY = urlY - S.urlSize - S.stripGap - S.stripH;
    var when = EVENT.when + '  ·  ' + EVENT.where;
    if (opts.booth) when = 'Booth ' + opts.booth + '  ·  ' + when;
    ctx.font = '700 ' + S.pillSize + 'px ' + MANR;
    var pillW = ctx.measureText(when).width + 68;
    var pillY = stripY - S.pillGap - S.pillH;

    /* Flowing from a fixed top put content underneath the bottom stack on the
     * square card and left a hole in the middle of the story one, and it would
     * have broken again the first time a name wrapped. The block is therefore
     * centred in the gap, and the gaps inside it are squeezed - never the type -
     * if a long name has left less room than it wants. */
    var topLimit = S.padTop + logoBoxH + S.gapLogo;
    var botLimit = pillY - S.gapAbovePill;
    var avail = botLimit - topLimit;
    var k = m.gaps > 0 ? Math.max(0.3, Math.min(1, (avail - m.fixed) / m.gaps)) : 1;
    var flowH = m.fixed + m.gaps * k;
    var y = topLimit + Math.max(0, (avail - flowH) / 2);

    // ---- the claim, above the portrait: it is the first thing the post says ----
    ctx.font = '600 ' + S.ebSize + 'px ' + MONT;
    y += S.ebSize;
    var ebW = trackedText(ctx, V.eyebrow, mid, y, S.ebTrack, tier ? GOLD.text : INK.saffronLo);
    var ruleY = y - Math.round(S.ebSize * 0.32);
    var gapToRule = 26;
    var ruleRgb = tier ? '235,198,107' : undefined;
    hairline(ctx, mid - ebW / 2 - gapToRule - S.ebRule, mid - ebW / 2 - gapToRule, ruleY, true, ruleRgb);
    hairline(ctx, mid + ebW / 2 + gapToRule, mid + ebW / 2 + gapToRule + S.ebRule, ruleY, false, ruleRgb);
    y += S.gapEb * k;

    // ---- photo ----
    var cy = y + S.photoR;
    ctx.save();
    ctx.shadowColor = tier ? GOLD.glow : ACC.glow; ctx.shadowBlur = 46;
    var ring = ctx.createLinearGradient(mid - S.photoR, cy - S.photoR, mid + S.photoR, cy + S.photoR);
    if (tier) { ring.addColorStop(0, GOLD.deep); ring.addColorStop(0.5, GOLD.light); ring.addColorStop(1, GOLD.mid); }
    else { ring.addColorStop(0, ACC.ring0); ring.addColorStop(1, ACC.ring1); }
    ctx.strokeStyle = ring; ctx.lineWidth = S.ring;
    ctx.beginPath(); ctx.arc(mid, cy, S.photoR + S.ring / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (assets.photo) drawAvatar(ctx, assets.photo, mid, cy, S.photoR);
    else drawInitial(ctx, user && user.name, mid, cy, S.photoR);
    // The employer disc sits top-left and the ribbon across the foot, so the two
    // never meet at either size.
    if (assets.companyLogo) drawCompanyChip(ctx, assets.companyLogo, mid, cy, S.photoR);
    if (tier) drawRibbon(ctx, S, tier, mid, cy + S.photoR);
    y = cy + S.photoR + S.ring + (tier ? ribbonDrop(S) : 0) + S.gapPhoto * k;

    // ---- name ----
    ctx.font = '700 ' + m.name.size + 'px ' + MONT;
    ctx.textAlign = 'center'; ctx.fillStyle = INK.white;
    y += m.name.size;
    ctx.fillText(m.name.text, mid, y);

    // ---- title · company ----
    if (m.role) {
      y += S.gapName * k + m.role.size;
      ctx.font = '500 ' + m.role.size + 'px ' + MANR;
      ctx.textAlign = 'center'; ctx.fillStyle = INK.mute;
      ctx.fillText(m.role.text, mid, y);
    }
    y += S.gapRole * k;

    // ---- the wordmark, exactly as the pass sets it: the name in the tricolour,
    // the same name in Devanagari beneath it, then what the event is ----
    ctx.font = '800 ' + m.hero.size + 'px ' + MONT;
    y += m.hero.size;
    drawWords(ctx, EVENT.words, TIRANGA_EN, mid, y, m.hero.space);

    if (EVENT.wordsHi.length) {
    ctx.font = '600 ' + m.hi.size + 'px ' + MUKTA;
    y += S.heroLead + m.hi.size;
    drawWords(ctx, EVENT.wordsHi, TIRANGA_HI, mid, y, m.hi.space);
    }

    ctx.font = '400 ' + m.sub.size + 'px ' + MANR;
    ctx.textAlign = 'center'; ctx.fillStyle = ACC.sub;
    y += S.subLead + m.sub.size;
    ctx.fillText(m.sub.text, mid, y);

    // ---- bottom stack ----
    ctx.save();
    ctx.shadowColor = ACC.pillShadow; ctx.shadowBlur = 30; ctx.shadowOffsetY = 6;
    var pg = ctx.createLinearGradient(mid - pillW / 2, pillY, mid + pillW / 2, pillY + S.pillH);
    pg.addColorStop(0, ACC.pill0); pg.addColorStop(1, ACC.pill1);
    ctx.fillStyle = pg;
    roundRect(ctx, mid - pillW / 2, pillY, pillW, S.pillH, S.pillH / 2); ctx.fill();
    ctx.restore();
    ctx.font = '700 ' + S.pillSize + 'px ' + MANR;
    ctx.fillStyle = ACC.pillText;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(when, mid, pillY + S.pillH / 2 + 1);
    ctx.textBaseline = 'alphabetic';

    if (!SUM) drawPartnerStrip(ctx, S, assets, stripY);

    ctx.font = '400 ' + S.urlSize + 'px ' + MANR;
    ctx.textAlign = 'center'; ctx.fillStyle = INK.faint;
    ctx.fillText(EVENT.site, mid, urlY);
  }

  function measurePanel(ctx, P, user, panel) {
    var maxW = P.w - P.padX * 2;
    var roleText = identityLine(user);
    var titleText = String(panel.titleShort || panel.title || '').trim();
    if (panel.subtitle && titleText && !/[:?!]$/.test(titleText)) titleText += ':';
    var hero = fitText(ctx, titleText, maxW, '800', P.heroSize, P.heroMin, MONT);
    var subFont = '500 ' + P.subSize + 'px ' + MANR;
    var sub = wrapLines(ctx, panel.subtitle || '', maxW, subFont, 2);
    var brand = fitWords(ctx, EVENT.words, maxW * 0.7, '800', Math.round(P.heroSize * 0.62), 26, MONT, 0.30);
    var brandSubSize = Math.round(P.lineSize * 0.95);
    var names = (panel.speakers || []).map(function (sp) { return sp && sp.name; }).filter(Boolean);
    var spFont = '500 ' + P.lineSize + 'px ' + MANR;
    var speakers = names.length ? wrapLines(ctx, 'With ' + names.join('  ·  '), maxW, spFont, 2) : [];
    var m = {
      name: fitText(ctx, String((user && user.name) || 'Attendee').trim(), maxW, '700', P.nameSize, P.nameMin, MONT),
      role: roleText ? fitText(ctx, roleText, maxW, '500', P.roleSize, 18, MANR) : null,
      hero: hero, sub: sub, subFont: subFont, brand: brand, brandSubSize: brandSubSize,
      speakers: speakers, spFont: spFont,
      subLine: Math.round(P.subSize * 1.25), spLine: Math.round(P.lineSize * 1.3),
      venue: fitText(ctx, [panel.host, panel.city].filter(Boolean).join(', '), maxW, '500', P.lineSize, 16, MANR)
    };
    m.fixed = P.ebSize + P.photoR * 2 + P.ring + m.name.size + (m.role ? m.role.size : 0)
            + hero.size + sub.length * m.subLine + brand.size + brandSubSize + speakers.length * m.spLine;
    m.gaps = P.gapEb + P.gapPhoto + (m.role ? P.gapName : 0) + P.gapRole
           + (sub.length ? 14 : 0) + 22 + 10 + (speakers.length ? 22 : 0);
    return m;
  }

  /* The Campus Series card. Same bones as draw() - claim, portrait, name, then
   * what the event is, then the bottom stack - but the middle names the panel
   * and who is on it, and the top carries the host college's mark next to ours.
   * A separate function rather than a mode inside draw(): the conference card
   * is what 1,300 delegates post and must not move when this one changes. */
  function drawPanel(ctx, S, user, V, assets, opts) {
    var panel = opts.panel || {};
    var P = {}; for (var kk in S) P[kk] = S[kk];
    var adj = PANEL_ADJ[S.key] || {}; for (var ak in adj) P[ak] = adj[ak];
    var W = P.w, mid = W / 2;

    background(ctx, P);
    var m = measurePanel(ctx, P, user, panel);

    // ---- top: our logo and the host's, two white chips that read as one lockup ----
    var chips = [];
    if (assets.logo) chips.push(assets.logo);
    if (assets.hostLogo) chips.push(assets.hostLogo);
    var logoBoxH = 0;
    if (chips.length) {
      logoBoxH = P.logoH + P.logoPad * 2;
      var cgap = 22, widths = chips.map(function (im) { return im.width * (P.logoH / im.height); });
      var chipWs = widths.map(function (w) { return w + P.logoPad * 2.8; });
      var total = chipWs.reduce(function (a, b) { return a + b; }, 0) + cgap * (chips.length - 1);
      var cx = mid - total / 2;
      for (var i = 0; i < chips.length; i++) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, cx, P.padTop, chipWs[i], logoBoxH, 18); ctx.fill();
        ctx.restore();
        ctx.drawImage(chips[i], cx + P.logoPad * 1.4, P.padTop + P.logoPad, widths[i], P.logoH);
        cx += chipWs[i] + cgap;
      }
    }

    // ---- bottom stack, sized first so the middle can centre in what is left ----
    var urlY = P.h - P.urlBottom;
    var stripY = urlY - P.urlSize - P.stripGap - P.stripH;
    var attended = V === VARIANTS.panel_attended;
    var startTime = String(panel.timeLabel || '').split(/\s*[–-]\s*/)[0].trim();
    var when = attended
      ? String(panel.dateShort || '')
      : [panel.dateShort, startTime].filter(Boolean).join('  ·  ');
    ctx.font = '700 ' + P.pillSize + 'px ' + MANR;
    var pillW = Math.min(W - P.padX * 2, ctx.measureText(when).width + 68);
    // The venue, in full, on its own line between the pill and the partner strip.
    var venueH = m.venue.text ? m.venue.size + 16 : 0;
    var pillY = stripY - P.pillGap - venueH - P.pillH;

    var topLimit = P.padTop + logoBoxH + P.gapLogo;
    var botLimit = pillY - P.gapAbovePill;
    var avail = botLimit - topLimit;
    var k = m.gaps > 0 ? Math.max(0.3, Math.min(1, (avail - m.fixed) / m.gaps)) : 1;
    var flowH = m.fixed + m.gaps * k;
    var y = topLimit + Math.max(0, (avail - flowH) / 2);

    // ---- the claim ----
    ctx.font = '600 ' + P.ebSize + 'px ' + MONT;
    y += P.ebSize;
    var ebW = trackedText(ctx, V.eyebrow, mid, y, P.ebTrack, INK.saffronLo);
    var ruleY = y - Math.round(P.ebSize * 0.32), gapToRule = 26;
    hairline(ctx, mid - ebW / 2 - gapToRule - P.ebRule, mid - ebW / 2 - gapToRule, ruleY, true);
    hairline(ctx, mid + ebW / 2 + gapToRule, mid + ebW / 2 + gapToRule + P.ebRule, ruleY, false);
    y += P.gapEb * k;

    // ---- portrait ----
    var cy = y + P.photoR;
    ctx.save();
    ctx.shadowColor = 'rgba(255,122,24,0.45)'; ctx.shadowBlur = 46;
    var ring = ctx.createLinearGradient(mid - P.photoR, cy - P.photoR, mid + P.photoR, cy + P.photoR);
    ring.addColorStop(0, '#FF6B00'); ring.addColorStop(1, '#FFC46B');
    ctx.strokeStyle = ring; ctx.lineWidth = P.ring;
    ctx.beginPath(); ctx.arc(mid, cy, P.photoR + P.ring / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (assets.photo) drawAvatar(ctx, assets.photo, mid, cy, P.photoR);
    else drawInitial(ctx, user && user.name, mid, cy, P.photoR);
    if (assets.companyLogo) drawCompanyChip(ctx, assets.companyLogo, mid, cy, P.photoR);
    y = cy + P.photoR + P.ring + P.gapPhoto * k;

    // ---- name, then course · college ----
    ctx.font = '700 ' + m.name.size + 'px ' + MONT;
    ctx.textAlign = 'center'; ctx.fillStyle = INK.white;
    y += m.name.size; ctx.fillText(m.name.text, mid, y);
    if (m.role) {
      y += P.gapName * k + m.role.size;
      ctx.font = '500 ' + m.role.size + 'px ' + MANR; ctx.textAlign = 'center'; ctx.fillStyle = INK.mute;
      ctx.fillText(m.role.text, mid, y);
    }
    y += P.gapRole * k;

    // ---- whose panel it is: the wordmark in the tricolour, then what it is ----
    ctx.font = '800 ' + m.brand.size + 'px ' + MONT;
    y += m.brand.size;
    drawWords(ctx, EVENT.words, TIRANGA_EN, mid, y, m.brand.space);
    y += 10 * k + m.brandSubSize;
    ctx.font = '600 ' + m.brandSubSize + 'px ' + MANR; ctx.textAlign = 'center'; ctx.fillStyle = INK.saffronLo;
    ctx.fillText('PRE-EVENT PANEL DISCUSSION', mid, y);

    // ---- the topic ----
    y += 22 * k;
    ctx.font = '800 ' + m.hero.size + 'px ' + MONT; ctx.textAlign = 'center'; ctx.fillStyle = INK.white;
    y += m.hero.size; ctx.fillText(m.hero.text, mid, y);
    if (m.sub.length) {
      y += 14 * k;
      ctx.font = m.subFont; ctx.fillStyle = '#C9CFE6';
      for (var si = 0; si < m.sub.length; si++) { y += m.subLine; ctx.fillText(m.sub[si], mid, y); }
    }

    // ---- who is on it ----
    if (m.speakers.length) {
      y += 22 * k;
      ctx.font = m.spFont; ctx.textAlign = 'center'; ctx.fillStyle = INK.mute;
      for (var pi = 0; pi < m.speakers.length; pi++) { y += m.spLine; ctx.fillText(m.speakers[pi], mid, y); }
    }

    // ---- bottom stack ----
    ctx.save();
    ctx.shadowColor = 'rgba(255,107,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 6;
    var pg = ctx.createLinearGradient(mid - pillW / 2, pillY, mid + pillW / 2, pillY + P.pillH);
    pg.addColorStop(0, '#FF6B00'); pg.addColorStop(1, '#FF8C38');
    ctx.fillStyle = pg;
    roundRect(ctx, mid - pillW / 2, pillY, pillW, P.pillH, P.pillH / 2); ctx.fill();
    ctx.restore();
    ctx.font = '700 ' + P.pillSize + 'px ' + MANR;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, when, pillW - 40, '700', P.pillSize, 16, MANR).text, mid, pillY + P.pillH / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    if (m.venue.text) {
      ctx.font = '500 ' + m.venue.size + 'px ' + MANR; ctx.textAlign = 'center'; ctx.fillStyle = '#DDE2F3';
      ctx.fillText(m.venue.text, mid, pillY + P.pillH + 16 + m.venue.size * 0.8);
    }

    drawPartnerStrip(ctx, P, assets, stripY);

    ctx.font = '400 ' + P.urlSize + 'px ' + MANR;
    ctx.textAlign = 'center'; ctx.fillStyle = INK.faint;
    ctx.fillText(EVENT.site, mid, urlY);
  }

  /* opts.size — 'square' (default) or 'story'.
   * opts.variant — one of VARIANTS; the panel ones also need opts.panel, the
   *   panel record from /api/attendees/:id/panels (title, host, dates, hostLogo,
   *   speakers). Without it they fall back to the conference card.
   * opts.tier — the ribbon's label, or '' for the ordinary card. Left out, it is
   *   read off the record by tierFor() (badge_type, payment_status, role).
   * opts.booth — printed only when the caller has an allocation it trusts. It is
   *   deliberately not read off attendees/exhibitors here: booth_number there is
   *   free text that a paid request never writes to, and a wrong stand number on
   *   a public post sends people to somebody else's booth. */
  async function render(user, opts) {
    opts = opts || {};
    theme(user, opts);
    var S = SIZES[opts.size] || SIZES.square;
    var V = VARIANTS[opts.variant || variantFor(user)] || VARIANTS.attending;

    await ensureFonts();

    /* A card of somebody's face that quietly renders their first initial instead
     * is worse than no card: they post it before noticing. One retry covers the
     * dropped request, and a photo that still will not load is reported rather
     * than papered over, so the caller can say so instead of handing over a
     * letter in a circle. */
    var assets = { logo: null, photo: null, companyLogo: null, aegis: null, agba: null, assessfy: null, hostLogo: null };
    var panelCard = !!(V.panel && opts.panel);
    var photoFailed = false;
    var src = photoSrc(user && user.avatar_url);
    if (src) {
      try {
        assets.photo = await loadImage(src);
      } catch (e) {
        try {
          assets.photo = await loadImage(src + (src.indexOf('?') >= 0 ? '&' : '?') + 'retry=' + Date.now());
        } catch (e2) { photoFailed = true; }
      }
    }
    try { assets.logo = await loadImage(ACC.logo); } catch (e) {}
    // The same three files the pass puts on its white strip.
    try { assets.aegis = await loadImage('/images/passes/aegis.png'); } catch (e) {}
    try { assets.agba = await loadImage('/images/passes/agba.png'); } catch (e) {}
    try { assets.assessfy = await loadImage('/images/passes/assessfy.jpg'); } catch (e) {}
    // The host college's mark, drawn beside ours on a panel card. Optional: a
    // panel whose host has not sent a logo gets our chip alone, not a hole.
    if (panelCard && opts.panel.hostLogo) {
      try { assets.hostLogo = await loadImage(opts.panel.hostLogo); } catch (e) {}
    }

    /* The employer disc is opt-out, not opt-in: pass companyLogo:'' to suppress
     * it. A favicon lookup can come back as a generic globe for a domain the
     * service does not know, so the caller is expected to show the delegate the
     * result before they post it. Anything under 32px is that placeholder or a
     * 16px favicon that would smear at this size — better dropped than drawn. */
    var candidates = opts.companyLogo === '' ? []
      : opts.companyLogo ? [{ src: opts.companyLogo, min: 0 }]
      : companyLogoCandidates(user);
    for (var ci = 0; ci < candidates.length; ci++) {
      try {
        var cl = await loadImage(candidates[ci].src);
        if (cl.width >= candidates[ci].min && cl.height >= candidates[ci].min) {
          assets.companyLogo = cl;
          break;
        }
      } catch (e) { /* try the next source down */ }
    }

    var canvas = document.createElement('canvas');
    canvas.width = S.w; canvas.height = S.h;
    var ctx = canvas.getContext('2d');
    // Campus panel cards are the panel's, not the pass's: no ribbon there.
    var tier = panelCard ? null : resolveTier(user, opts);
    if (panelCard) drawPanel(ctx, S, user, V, assets, opts);
    else draw(ctx, S, user, V, assets, opts, tier);

    var safeName = String((user && user.name) || 'attendee').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var prefix = panelCard
      ? 'BharatAI-CampusSeries-' + String(opts.panel.hostShort || 'Panel').replace(/[^A-Za-z0-9]+/g, '') + '-'
      : ACC.prefix;
    var slug = V.slug + (tier ? '-' + tierWords(tier).replace(/[^A-Za-z0-9]+/g, '') : '');
    return {
      dataUrl: canvas.toDataURL('image/png'),
      filename: prefix + slug + '-' + safeName + '-' + S.key + '.png',
      variant: V.eyebrow,
      tier: tier,
      size: S.key,
      width: S.w,
      height: S.h,
      photoFailed: photoFailed,
      // Drawn, not merely present: an empty avatar_url never sets photoFailed.
      hasPhoto: !!assets.photo
    };
  }

  /* The caption is half the feature. A card with no words next to it is a card
   * most people do not post, and the tagged link is the only reason any of this
   * is worth building — it is what makes the reach measurable at all. */
  /* The panel caption names the panellists. On LinkedIn that is what carries a
   * student's post into the panellists' networks, which is most of the reach a
   * campus card can have. */
  function panelCaption(v, p) {
    var attended = v === 'panel_attended';
    var names = (p.speakers || []).map(function (sp) { return sp && sp.name; }).filter(Boolean);
    var tag = 'campus-' + (p.slug || 'panel') + (attended ? '-attended' : '');
    var utm = '?utm_source=social_card&utm_medium=attendee&utm_campaign=' + encodeURIComponent(tag);
    var title = p.titleShort || p.title || 'AI and Employability';
    if (p.subtitle) title += ': ' + p.subtitle;
    var where = [p.host || p.hostShort, p.city].filter(Boolean).join(', ');
    var lines = [];
    if (attended) {
      lines.push('I attended the ' + EVENT.name + ' Pre-Event Panel Discussion at ' + where + '.');
    } else {
      lines.push("I'm attending the " + EVENT.name + ' Pre-Event Panel Discussion at ' + where + (p.dateLabel ? ' on ' + p.dateLabel : '') + '.');
    }
    lines.push('');
    lines.push('Topic: ' + title);
    if (names.length) lines.push((attended ? 'Thank you to the panellists: ' : 'Panellists: ') + names.join(', ') + '.');
    lines.push('');
    if (attended) {
      lines.push('The main event is ' + EVENT.name + ' ' + EVENT.year + ', ' + EVENT.when.replace('–', ' and ') + ', ' + EVENT.where + '. Free registration:');
      lines.push('https://' + EVENT.site + '/' + utm);
    } else {
      lines.push('Free for students and faculty. Details and registration:');
      lines.push((p.pageUrl || 'https://' + EVENT.site + '/campus-series') + utm);
    }
    lines.push('');
    lines.push(p.hashtags || '#BharatAIInnovation #CampusSeries #AI');
    return lines.join('\n');
  }

  function caption(user, opts) {
    opts = opts || {};
    theme(user, opts);
    var v = opts.variant || variantFor(user);
    if ((VARIANTS[v] || {}).panel && opts.panel) return panelCaption(v, opts.panel);
    var tier = resolveTier(user, opts);
    // Only the bought passes are said in words; "as a Jury" is not a sentence.
    var asTier = v === 'attending' && ['DELEGATE', 'PREMIUM DELEGATE', 'VIP', 'ACADEMIC DELEGATE'].indexOf(tier) >= 0;
    // Per tier in the tag, so the reach of a paid post can be told from a free one.
    var tag = v + (v === 'attending' && tier ? '-' + tierWords(tier).toLowerCase().replace(/[^a-z0-9]+/g, '-') : '');
    var link = 'https://' + EVENT.site + (EVENT.page || '/') + '?utm_source=social_card&utm_medium=attendee&utm_campaign=' + tag;
    var lead;
    if (v === 'speaker') lead = "I'm speaking at " + EVENT.name + ' ' + EVENT.year + '.';
    else if (v === 'exhibitor') lead = "We're exhibiting at " + EVENT.name + ' ' + EVENT.year + '.';
    else if (asTier) {
      var words = tierWords(tier);
      lead = "I'll be at " + EVENT.name + ' ' + EVENT.year + ' as ' + (/^[AEIOU]/.test(words) ? 'an ' : 'a ') + words + '.';
    }
    else lead = "I'm attending " + EVENT.name + ' ' + EVENT.year + '.';

    // An attendee's post is an invitation as much as an announcement: the line
    // asks the reader to come, and the link is where they register.
    if (v === 'attending') {
      return [
        lead,
        '',
        EVENT.tagline + ', ' + EVENT.when.replace('–', ' and ') + ', ' + EVENT.where + '.',
        "Going too? Let's meet there. Registration is open:",
        link,
        '',
        ACC.tags
      ].join('\n');
    }
    return [
      lead,
      '',
      EVENT.tagline + ', ' + EVENT.when.replace('–', ' and ') + ', ' + EVENT.where + '.',
      'Come and find us. I would be glad to talk.',
      '',
      link,
      '',
      ACC.tags
    ].join('\n');
  }

  async function download(user, opts) {
    var res = await render(user, opts);
    // The renderer refuses to hand over a card with a letter where the face should
    // be, whoever calls it - the page, the admin panel, or a console.
    if (!res || res.photoFailed || !res.hasPhoto) return res;
    var link = document.createElement('a');
    link.download = res.filename;
    link.href = res.dataUrl;
    link.click();
    return res;
  }

  global.BhaiSocialCard = {
    EVENT: EVENT,
    SIZES: SIZES,
    VARIANTS: VARIANTS,
    variantFor: variantFor,
    tierFor: tierFor,
    companyDomain: companyDomain,
    companyLogoUrl: companyLogoUrl,
    curatedLogoUrl: curatedLogoUrl,
    companyLogoCandidates: companyLogoCandidates,
    normaliseOrg: normaliseOrg,
    ensureFonts: ensureFonts,
    render: render,
    caption: caption,
    download: download
  };
})(window);
