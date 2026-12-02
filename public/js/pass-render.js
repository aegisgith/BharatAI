/* Bharat AI Innovation 2026 — event pass renderer.
 *
 * There were two of these. The app drew the design from the Claude Design export
 * (Bharat AI Passes.dc.html); the admin panel kept an older one that still said
 * "16th Bharat AI Innovation — Celebrating Innovation that Impacts", which is the
 * awards wording, and whose QR pointed at a subdomain that 301s to the homepage.
 * A pass issued at the desk therefore looked nothing like the one the same person
 * had already downloaded.
 *
 * One file, loaded by both pages, so they cannot drift apart again.
 *
 * Drawn on canvas rather than rendered as HTML so the download stays a PNG: a
 * delegate at the badge desk may have no signal, and an image in the camera roll
 * works where a web page does not.
 */
(function (global) {
  'use strict';

  var TIERS = {
    visitor:  { label: 'VISITOR PASS',  hi: '',                  c1: '#2B8CFF', c2: '#1f6fd6', edge: 'rgba(43,140,255,0.50)',  inner: 'rgba(43,140,255,0.28)', top: '#0b1c3d' },
    speaker:  { label: 'SPEAKER PASS',  hi: 'वक्ता पास',          c1: '#FF7A00', c2: '#e06400', edge: 'rgba(255,122,0,0.50)',   inner: 'rgba(255,122,0,0.28)',  top: '#2a1608' },
    delegate: { label: 'DELEGATE PASS', hi: 'प्रतिनिधि पास',      c1: '#00996C', c2: '#007352', edge: 'rgba(0,153,108,0.50)',   inner: 'rgba(0,153,108,0.28)',  top: '#052419' },
    premium:  { label: 'PREMIUM DELEGATE', hi: 'प्रीमियम प्रतिनिधि पास', c1: '#0B7A75', c2: '#075c58', edge: 'rgba(11,122,117,0.55)', inner: 'rgba(11,122,117,0.30)', top: '#04211f' },
    academic: { label: 'ACADEMIC PASS', hi: 'शैक्षणिक पास',       c1: '#7C5CFF', c2: '#5b3fd6', edge: 'rgba(124,92,255,0.50)',  inner: 'rgba(124,92,255,0.28)', top: '#170f33' },
    vip:      { label: 'V I P',         hi: 'विशिष्ट अतिथि पास',  c1: '#E9C356', c2: '#c79a2a', edge: '#D4A21A',               inner: 'rgba(233,195,86,0.60)', top: '#3a2c0a', gold: true },
    // Until 2 Nov 2026 every badge below fell through to 'visitor', so a person
    // moved to Exhibitor, Organiser, Jury and the rest in the admin panel still
    // downloaded a pass that said VISITOR PASS.
    exhibitor: { label: 'EXHIBITOR PASS', hi: 'प्रदर्शक पास',     c1: '#E4599C', c2: '#c23f80', edge: 'rgba(228,89,156,0.50)',  inner: 'rgba(228,89,156,0.28)', top: '#2e0a1d' },
    // Black and saffron (organiser, 12 Nov 2026): it was indigo, which read as the
    // blue Visitor or the violet Academic pass across a hall. No other pass is dark.
    organiser: { label: 'ORGANISER',     hi: 'आयोजक',            c1: '#2A2A30', c2: '#0B0B0D', edge: '#FF7A00',                inner: 'rgba(255,122,0,0.38)',  top: '#1c1c20', ink: true },
    jury:     { label: 'JURY',          hi: 'निर्णायक मंडल',      c1: '#D64545', c2: '#a83232', edge: 'rgba(214,69,69,0.50)',   inner: 'rgba(214,69,69,0.28)',  top: '#2e0c0c' },
    media:    { label: 'MEDIA PASS',    hi: 'मीडिया पास',         c1: '#00A3C4', c2: '#007f99', edge: 'rgba(0,163,196,0.50)',   inner: 'rgba(0,163,196,0.28)',  top: '#04232b' },
    // 12 Nov 2026: approved creators on /media-pass (Admin, Media & Influencer).
    influencer: { label: 'INFLUENCER PASS', hi: 'इन्फ्लुएंसर पास', c1: '#9C27B0', c2: '#7B1FA2', edge: 'rgba(156,39,176,0.50)', inner: 'rgba(156,39,176,0.28)', top: '#24082b' },
    // 12 Nov 2026: the paid Student Pass (Rs 999, one workshop), split from Academic.
    // Raspberry, not teal: the workshop desk must not take it for a Premium Delegate.
    student:  { label: 'STUDENT PASS',  hi: 'छात्र पास',          c1: '#AD1457', c2: '#880E4F', edge: 'rgba(173,20,87,0.55)',   inner: 'rgba(173,20,87,0.30)',  top: '#2a0716' },
    // 14 Nov 2026: the paid Expo Pass (Rs 999, the exhibition floor), in place of the free Visitor Pass.
    // Deep orange: not the blue Visitor, the gold VIP or the black-and-saffron Organiser.
    expo:     { label: 'EXPO PASS',     hi: 'एक्सपो पास',          c1: '#BF360C', c2: '#9A2B09', edge: 'rgba(216,67,21,0.55)',   inner: 'rgba(216,67,21,0.30)',  top: '#2b0d04' },
    // 27 Nov 2026: the AI Agent Summit's Buyer Pass, which printed VISITOR PASS.
    buyer:    { label: 'BUYER PASS',    hi: 'क्रेता पास',          c1: '#3E8E7E', c2: '#2c6b5e', edge: 'rgba(62,142,126,0.50)',  inner: 'rgba(62,142,126,0.28)', top: '#0a2420' },
    investor: { label: 'INVESTOR PASS', hi: 'निवेशक पास',         c1: '#C8803E', c2: '#9c5f27', edge: 'rgba(200,128,62,0.50)',  inner: 'rgba(200,128,62,0.28)', top: '#2b1a0a' },
    startup:  { label: 'STARTUP PASS',  hi: 'स्टार्टअप पास',       c1: '#7CB342', c2: '#5a8a2c', edge: 'rgba(124,179,66,0.50)',  inner: 'rgba(124,179,66,0.28)', top: '#142408' },
    staff:    { label: 'SUPPORT STAFF', hi: 'सहायक दल',           c1: '#78909C', c2: '#546E7A', edge: 'rgba(120,144,156,0.50)', inner: 'rgba(120,144,156,0.28)', top: '#141c21' }
  };

  // The pass must state the tier the holder actually has. An earlier version
  // hardcoded "DELEGATE PASS", so Visitor Pass holders were issued a badge claiming
  // a tier they had not bought.
  function tierFor(u) {
    var b = String((u && u.badge_type) || '').toLowerCase();
    var r = String((u && u.role) || '').toLowerCase();
    if (b.indexOf('vip') >= 0) return 'vip';
    // Before 'delegate': the workshop desk has to tell a Premium Delegate apart.
    if (b.indexOf('premium delegate') >= 0) return 'premium';
    if (b.indexOf('delegate') >= 0) return 'delegate';
    if (b.indexOf('academic') >= 0) return 'academic';
    // A paid Student Pass printed VISITOR PASS until this (12 Nov 2026).
    if (b.indexOf('student') >= 0) return 'student';
    if (b.indexOf('expo') >= 0) return 'expo';
    if (b.indexOf('speaker') >= 0 || r.indexOf('speaker') >= 0) return 'speaker';
    // Badge or role, the rule the social card uses, so the two agree.
    if (b.indexOf('exhibitor') >= 0 || r.indexOf('exhibitor') >= 0) return 'exhibitor';
    if (b.indexOf('organi') >= 0) return 'organiser';
    if (b.indexOf('jury') >= 0) return 'jury';
    // Before 'media': an Influencer Pass is its own pass, not a Media Pass.
    if (b.indexOf('influencer') >= 0) return 'influencer';
    if (b.indexOf('media') >= 0 || b.indexOf('press') >= 0) return 'media';
    if (b.indexOf('investor') >= 0) return 'investor';
    if (b.indexOf('buyer') >= 0) return 'buyer';
    if (b.indexOf('startup') >= 0) return 'startup';
    if (b.indexOf('staff') >= 0) return 'staff';
    return 'visitor';
  }

  // Canvas draws with whatever font is resolved at fillText time, so the faces must
  // be loaded before the first stroke or it silently falls back to a system serif.
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var faces = ['800 44px Montserrat', '700 32px Montserrat', '700 68px "Playfair Display"',
                 '600 30px Mukta', '600 28px Inter', '400 26px Inter'];
    return Promise.all(faces.map(function (f) {
      return document.fonts.load(f, 'Bharat भारत').catch(function () {});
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

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* Draws the pass and returns { dataUrl, filename, tier, label, photoFailed,
   * qrFailed, qrSource }.
   * opts.token — the signed pass token the QR should carry. Without one the QR
   * falls back to the app, which verifies nothing; callers must pass it, and
   * both pages now refuse to draw without one. */
  async function render(user, opts) {
    opts = opts || {};
    var tierKey = tierFor(user);
    var T = TIERS[tierKey];

    await ensureFonts();

    var S = 2, CW = 440, W = CW * S;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = 1500 * S;
    var ctx = canvas.getContext('2d');
    var proxy = function (u) { return '/api/image-proxy?url=' + encodeURIComponent(u); };
    function px(v) { return v * S; }

    // The AI Agent Summit 2027 (event 3, 27 Nov 2026) draws its own name, day, logo and
    // address on the same pass; the QR and the badge desk are the same.
    var summit = Number(user && user.event_id) === 3;
    // Bharat AI Innovation Delhi 2027 (event 2, 2 Dec 2026; the organiser: "delhi pass will
    // remain similar to mumbai"): Mumbai's pass, with Delhi's dates, venue and number.
    // BHAI-2027-0001: the badge desk's search reads any BHAI-<year>-<id>.
    var delhi = Number(user && user.event_id) === 2;
    var passId = (summit ? 'AAS-2027-' : delhi ? 'BHAI-2027-' : 'BHAI-2026-') + String(user.id == null ? '0' : user.id).padStart(4, '0');
    // Was networking.bharataiinnovation.com?email=<address> — a subdomain that 301s
    // to the homepage, and a code that handed the holder's email to anyone who
    // photographed the pass. It now points at the signed verification page.
    var site = summit ? 'https://aiagentssummit.org' : 'https://bharataiinnovation.com';
    var qrTarget = opts.token
      ? site + '/verify/' + encodeURIComponent(opts.token)
      : site + '/app';

    var logo = null, aegis = null, agba = null, assessfy = null, qr = null, photo = null, orgLogo = null;

    /* The employer mark, resolved by the social card's chain — what the delegate
     * uploaded, then a curated logo for a company we recognise, then a favicon
     * guess — so the pass and the card never disagree about someone's employer.
     * Absent if social-card.js is not on the page, which is fine: the pass has
     * drawn without it for months. */
    if (global.BhaiSocialCard && global.BhaiSocialCard.companyLogoCandidates) {
      var orgCands = global.BhaiSocialCard.companyLogoCandidates(user);
      for (var oi = 0; oi < orgCands.length; oi++) {
        try {
          var ol = await loadImage(orgCands[oi].src);
          if (ol.width >= orgCands[oi].min && ol.height >= orgCands[oi].min) { orgLogo = ol; break; }
        } catch (e) { /* next source */ }
      }
    }
    /* A photo that will not load used to be swallowed here, and the pass was
     * drawn with an initial in the circle and returned with no sign anything
     * had gone wrong - so the badge desk got a pass that looked deliberate and
     * the download was counted. Now it is retried once, as the social card
     * does, and reported, so the caller can refuse to issue it. */
    var photoFailed = false;
    if (user.avatar_url) {
      try { photo = await loadImage(user.avatar_url); }
      catch (e) {
        try { photo = await loadImage(user.avatar_url + (user.avatar_url.indexOf('?') >= 0 ? '&' : '?') + 'retry=' + Date.now()); }
        catch (e2) { photoFailed = true; }
      }
    }
    try { logo = await loadImage(summit ? '/ai-agent-summit/images/brand/logo-horizontal-dark.png' : '/images/Bharat%20AI%20Innovation%20Logo.png'); } catch (e) {}
    try { aegis = await loadImage('/images/passes/aegis.png'); } catch (e) {}
    if (!summit) {
      try { agba = await loadImage('/images/passes/agba.png'); } catch (e) {}
      try { assessfy = await loadImage('/images/passes/assessfy.jpg'); } catch (e) {}
    }
    /* The QR is drawn here, by the bundled encoder (/js/vendor/qrcode-generator.js),
     * so no third-party service sits in the path at the moment somebody asks for
     * their pass. Until 29 Oct 2026 every pass fetched its code from
     * api.qrserver.com, and an outage there issued a pass with no QR at all.
     * That service, through the same-origin proxy, is now only the fallback for
     * a page that loaded without the encoder. (Cross-origin images taint the
     * canvas and make toDataURL throw, hence the proxy.)
     * Error level M: a screen with glare or a thumb over a corner still reads.
     * One module is a whole number of pixels, chosen so the code lands near 170
     * CSS px wide, and it is drawn 1:1 below so no module blurs into the next. */
    var qrSource = '';
    if (typeof global.qrcode === 'function') {
      try {
        var code = global.qrcode(0, 'M');
        code.addData(qrTarget);
        code.make();
        var cell = Math.max(2, Math.round(px(170) / code.getModuleCount()));
        qr = await loadImage(code.createDataURL(cell, 0));
        qrSource = 'local';
      } catch (e) { qr = null; }
    }
    if (!qr) {
      try {
        qr = await loadImage(proxy('https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=0&data=' + encodeURIComponent(qrTarget)));
        qrSource = 'qrserver';
      } catch (e) { qr = null; }
    }
    // No QR is no pass: a document the desk cannot scan must not be handed out
    // looking finished. Reported like photoFailed; download() refuses to click.
    var qrFailed = !qr;

    var mid = W / 2;
    var f = function (weight, size, family) { ctx.font = weight + ' ' + (size * S) + 'px ' + family; };
    var MONT = '"Montserrat", Arial, sans-serif';
    var PLAY = '"Playfair Display", Georgia, serif';
    var MUKTA = '"Mukta", "Nirmala UI", "Noto Sans Devanagari", Arial, sans-serif';
    var INTER = '"Inter", Arial, sans-serif';
    var centre = function (txt, y, colour) { ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.fillText(txt, mid, y); };

    // Three words, three colours, centred as one group.
    function tricolour(words, y) {
      var widths = words.map(function (w) { return ctx.measureText(w.t).width; });
      var gap = ctx.measureText(' ').width;
      var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (words.length - 1);
      var x = mid - total / 2;
      ctx.textAlign = 'left';
      for (var i = 0; i < words.length; i++) {
        ctx.fillStyle = words[i].c;
        ctx.fillText(words[i].t, x, y);
        x += widths[i] + gap;
      }
      ctx.textAlign = 'center';
    }

    function divider(y, strong) {
      var g = ctx.createLinearGradient(px(30), 0, W - px(30), 0);
      var a = strong ? 0.5 : 0.3;
      g.addColorStop(0, 'rgba(212,162,26,0)');
      g.addColorStop(0.5, 'rgba(212,162,26,' + a + ')');
      g.addColorStop(1, 'rgba(212,162,26,0)');
      ctx.fillStyle = g; ctx.fillRect(px(30), y, W - px(60), Math.max(1, S));
    }

    // ---- card background ----
    var bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (T.gold) { bg.addColorStop(0, '#3a2c0a'); bg.addColorStop(0.4, '#1c1405'); bg.addColorStop(1, '#0b0803'); }
    else if (T.ink) { bg.addColorStop(0, T.top); bg.addColorStop(0.55, '#0d0d10'); bg.addColorStop(1, '#060607'); }
    else { bg.addColorStop(0, T.top); bg.addColorStop(0.55, '#0a0e2a'); bg.addColorStop(1, '#080b22'); }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, canvas.height);

    var y = px(30);

    // ---- VIP ribbon ----
    if (T.gold) {
      var rw = px(230), rh = px(30), rx = mid - rw / 2;
      var rg = ctx.createLinearGradient(rx, 0, rx + rw, 0);
      rg.addColorStop(0, '#c79a2a'); rg.addColorStop(0.5, '#f3d97a'); rg.addColorStop(1, '#c79a2a');
      ctx.fillStyle = rg; roundRect(ctx, rx, y, rw, rh, rh / 2); ctx.fill();
      f('800', 10, MONT); ctx.fillStyle = '#1a1206';
      ctx.textAlign = 'center'; ctx.fillText('✦ PREMIUM ALL-ACCESS ✦', mid, y + rh * 0.68);
      y += rh + px(18);
    }

    // ---- logo: the summit's is drawn for a dark ground, Bharat AI's on white ----
    if (logo && summit) {
      var sw = px(230), sh = sw * (logo.height / logo.width);
      ctx.drawImage(logo, mid - sw / 2, y + px(6), sw, sh);
      y += sh + px(10);
    } else if (logo) {
      var lw = px(120), lh = lw * (logo.height / logo.width);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, mid - lw / 2 - px(12), y, lw + px(24), lh + px(16), px(8)); ctx.fill();
      ctx.drawImage(logo, mid - lw / 2, y + px(8), lw, lh);
      y += lh + px(16);
    }

    // ---- wordmarks ----
    y += px(36);
    if (summit) {
      // The logo above already says AI Agent Summit.
      y -= px(14);
      f('700', 15, MONT); centre('Mumbai 2027', y, '#c6ff3d');
      y += px(21);
      f('400', 13, INTER); centre('Live demos of agents that do real work', y, T.gold ? '#9a8a5a' : '#8892b0');
    } else {
    f('800', 22, MONT);
    tricolour([{ t: 'Bharat', c: '#FF7A00' }, { t: 'AI', c: '#ffffff' }, { t: 'Innovation', c: '#00996C' }], y);
    y += px(21);
    f('600', 15, MUKTA);
    tricolour([{ t: 'भारत', c: '#FF7A00' }, { t: 'एआई', c: T.gold ? '#efe6c9' : '#e8edf5' }, { t: 'इनोवेशन', c: T.gold ? '#5fbf8f' : '#00b57f' }], y);
    y += px(20);
    f('400', 13, INTER);
    centre(delhi ? 'Conference & Exhibition · Delhi 2027' : 'Conference & Exhibition 2026', y, T.gold ? '#9a8a5a' : '#8892b0');
    }

    y += px(24); divider(y, T.gold); y += px(24);

    // ---- avatar ----
    var R = px(T.gold ? 64 : 60);
    var cy = y + R;
    var ag = ctx.createRadialGradient(mid - R * 0.3, cy - R * 0.35, R * 0.1, mid, cy, R);
    ag.addColorStop(0, T.gold ? '#fbeeb0' : T.c1); ag.addColorStop(1, T.gold ? '#b8871f' : T.c2);
    // The design gives the avatar a soft coloured glow (box-shadow 0 8px 26px in the
    // tier's own tint). Canvas has no box-shadow, so it is drawn as a shadow on the
    // fill and cleared immediately - anything drawn after would inherit it.
    ctx.save();
    ctx.shadowColor = T.inner; ctx.shadowBlur = px(26); ctx.shadowOffsetY = px(8);
    ctx.beginPath(); ctx.arc(mid, cy, R, 0, Math.PI * 2); ctx.fillStyle = ag; ctx.fill();
    ctx.restore();
    ctx.lineWidth = px(T.gold ? 4 : 3); ctx.strokeStyle = T.gold ? '#f3d97a' : T.edge; ctx.stroke();
    f('700', T.gold ? 54 : 56, PLAY);
    ctx.fillStyle = T.gold ? '#7a5510' : '#ffffff'; ctx.textAlign = 'center';
    if (photo) {
      // Cover-fit inside the circle so a non-square photo is cropped, not squashed.
      ctx.save();
      ctx.beginPath(); ctx.arc(mid, cy, R - px(2), 0, Math.PI * 2); ctx.clip();
      var sc = Math.max((R * 2) / photo.width, (R * 2) / photo.height);
      var pwd = photo.width * sc, phd = photo.height * sc;
      ctx.drawImage(photo, mid - pwd / 2, cy - phd / 2, pwd, phd);
      ctx.restore();
    } else {
      ctx.fillText(T.gold ? '♛' : String(user.name || '?').trim().charAt(0).toUpperCase(), mid, cy + px(T.gold ? 19 : 20));
    }

    /* The holder's employer, in a white disc on the portrait's top-left corner —
     * the same lockup the social card uses, so the two documents a delegate holds
     * agree with each other. Drawn last so it sits over the avatar's ring.
     *
     * Skipped silently when there is nothing to draw: a pass is a document that
     * has to work for every tier and every attendee, and most of them have no
     * logo resolvable at all. */
    if (orgLogo) {
      var cr = Math.round(R * 0.33);
      var ccx = mid - R * 0.70, ccy = cy - R * 0.70;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = px(10); ctx.shadowOffsetY = px(2);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ccx, ccy, cr, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      var lbox = (cr - cr * 0.30) * 2;
      var lsc = Math.min(lbox / orgLogo.width, lbox / orgLogo.height);
      var lw = orgLogo.width * lsc, lh = orgLogo.height * lsc;
      ctx.save();
      ctx.beginPath(); ctx.arc(ccx, ccy, cr - px(1), 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(orgLogo, ccx - lw / 2, ccy - lh / 2, lw, lh);
      ctx.restore();
    }
    y = cy + R + px(20);

    // ---- name / designation / organisation ----
    f('700', 34, PLAY);
    var name = String(user.name || 'Attendee');
    while (ctx.measureText(name).width > W - px(60) && name.length > 4) { name = name.slice(0, -2); }
    centre(name === String(user.name || '') ? name : name + '…', y + px(26), T.gold ? '#f3d97a' : '#ffffff');
    y += px(38);
    // A long designation or organisation ran off both edges (fillText does not
    // wrap; 2 Nov 2026). Smaller type first, down to 11px, then cut with an
    // ellipsis, as the name above is.
    function fitLine(txt) {
      var s = String(txt), max = W - px(60), size = 14;
      f('400', size, INTER);
      while (ctx.measureText(s).width > max && size > 11) { size -= 1; f('400', size, INTER); }
      if (ctx.measureText(s).width <= max) return s;
      while (s.length > 4 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1);
      return s.trim() + '…';
    }
    if (user.job_title) { var jt = fitLine(user.job_title); centre(jt, y + px(12), T.gold ? '#c8b98a' : '#c3ccdd'); y += px(20); }
    // Not uppercased: the design prints the organisation as written, and forcing caps
    // mangles the ones that carry their own casing (IIT, mUni, NETSCOUT).
    if (user.company) { var co = fitLine(user.company); centre(co, y + px(12), T.gold ? '#9a8a5a' : '#8892b0'); y += px(20); }

    y += px(24); divider(y, T.gold); y += px(24);

    // ---- tier pill ----
    f('800', T.gold ? 18 : 16, MONT);
    var pw = ctx.measureText(T.label).width + px(T.gold ? 88 : 68);
    var ph = px(T.hi ? 52 : 46);
    var pxx = mid - pw / 2;
    var pg = ctx.createLinearGradient(0, y, 0, y + ph);
    if (T.gold) { pg.addColorStop(0, '#fbeeb0'); pg.addColorStop(0.45, '#E9C356'); pg.addColorStop(1, '#c79a2a'); }
    else { pg.addColorStop(0, T.c1); pg.addColorStop(1, T.c2); }
    ctx.fillStyle = pg; roundRect(ctx, pxx, y, pw, ph, ph / 2); ctx.fill();
    if (T.gold) { ctx.lineWidth = S; ctx.strokeStyle = '#f3d97a'; ctx.stroke(); }
    // The black band needs its saffron edge to be seen on the dark card.
    if (T.ink) { ctx.lineWidth = px(2); ctx.strokeStyle = T.edge; ctx.stroke(); }
    ctx.fillStyle = T.gold ? '#5a3f08' : '#ffffff'; ctx.textAlign = 'center';
    if (T.hi) {
      ctx.fillText(T.label, mid, y + px(23));
      f('500', 12, MUKTA);
      ctx.fillStyle = T.gold ? '#5a3f08' : T.ink ? '#FFB066' : 'rgba(255,255,255,0.9)';
      ctx.fillText(T.hi, mid, y + px(41));
    } else {
      ctx.fillText(T.label, mid, y + ph * 0.66);
    }
    y += ph + px(24); divider(y, T.gold); y += px(24);

    // ---- when and where ----
    f('700', 17, MONT); centre(summit ? 'Friday 16 April 2027' : delhi ? '28–29 July 2027' : '20–21 Nov 2026', y + px(14), summit ? '#c6ff3d' : '#D4A21A'); y += px(24);
    f('400', 13, INTER); centre(delhi ? 'Bharat Mandapam, New Delhi' : 'WTC Mumbai, Cuffe Parade, Mumbai', y + px(11), '#c3ccdd'); y += px(19);
    // Delhi's hours are not decided yet, so its pass prints none.
    if (delhi) y += px(11);
    else { f('400', 13, INTER); centre(summit ? 'Doors open 8:30 AM' : '9:00 AM – 6:00 PM', y + px(11), T.gold ? '#9a8a5a' : '#8892b0'); y += px(30); }

    // ---- ticket id + QR ----
    f('400', 13, '"Courier New", monospace');
    ctx.letterSpacing = px(2) + 'px';
    centre(passId, y + px(11), '#c9a94a');
    ctx.letterSpacing = '0px';
    y += px(26);
    if (qr) {
      // The bundled code is drawn at its own size, whole pixels per module and
      // no resampling; the fallback bitmap is scaled into the same box. The white
      // pad is the quiet zone a reader needs around the code.
      var q = qrSource === 'local' ? qr.width : px(170), pad = px(12);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, mid - q / 2 - pad, y, q + pad * 2, q + pad * 2, px(6)); ctx.fill();
      var smooth = ctx.imageSmoothingEnabled;
      if (qrSource === 'local') ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qr, Math.round(mid - q / 2), Math.round(y + pad), q, q);
      ctx.imageSmoothingEnabled = smooth;
      y += q + pad * 2;
    }
    f('400', 12, INTER); centre('Scan at the badge desk to verify & check in', y + px(20), T.gold ? '#7a6a3a' : '#5a6a8a');
    y += px(30);
    // Terms clause 2 requires photo ID matching the registration name at the badge
    // desk. Printing it here is what makes identity checks work without the event
    // ever collecting or storing an identity document.
    f('600', 11, INTER);
    centre('Carry a government photo ID matching this name', y + px(14), T.gold ? '#9a8a5a' : '#7b88a6');
    y += px(28);

    // ---- partners ----
    divider(y, T.gold); y += px(22);
    var stripH = px(50);
    ctx.fillStyle = '#ffffff'; roundRect(ctx, px(30), y, W - px(60), stripH, px(8)); ctx.fill();
    var logos = [{ i: aegis, h: 30 }, { i: agba, h: 26 }, { i: assessfy, h: 22 }].filter(function (o) { return o.i; });
    if (logos.length) {
      var gapL = px(14), widths = logos.map(function (o) { return o.i.width * (px(o.h) / o.i.height); });
      var totalL = widths.reduce(function (a, b) { return a + b; }, 0) + gapL * (logos.length - 1);
      var lx = mid - totalL / 2;
      for (var k = 0; k < logos.length; k++) {
        var hh = px(logos[k].h);
        ctx.drawImage(logos[k].i, lx, y + (stripH - hh) / 2, widths[k], hh);
        lx += widths[k] + gapL;
      }
    }
    y += stripH + px(16);
    f('400', 11, INTER);
    // Was "bharataiinnovation.com • networking.bharataiinnovation.com", which read
    // as the same domain printed twice and was worse than that: the networking
    // subdomain 301s to the marketing homepage, so a holder who typed it off their
    // pass never reached the networking app at all. The QR was moved off that
    // subdomain for the same reason (see the note above), but the printed line was
    // left behind. /app is where the app actually lives and where this pass came
    // from, so it is the one address on here worth reading.
    centre(summit ? 'aiagentssummit.org/app' : 'bharataiinnovation.com/app', y + px(9), '#4a577a');
    y += px(30);

    // ---- borders, then crop to the height actually used ----
    var H = Math.ceil(y);
    ctx.lineWidth = px(T.gold ? 2 : 1); ctx.strokeStyle = T.edge;
    roundRect(ctx, px(7), px(7), W - px(14), H - px(14), px(20)); ctx.stroke();
    ctx.lineWidth = S; ctx.strokeStyle = T.inner;
    roundRect(ctx, px(16), px(16), W - px(32), H - px(32), px(14)); ctx.stroke();

    var out = document.createElement('canvas');
    out.width = W; out.height = H;
    out.getContext('2d').drawImage(canvas, 0, 0, W, H, 0, 0, W, H);

    return {
      dataUrl: out.toDataURL('image/png'),
      filename: (summit ? 'AAS-2027-' : delhi ? 'BHAI-Delhi-2027-' : 'BHAI-2026-') + T.label.replace(/ /g, '') + '-' + String(user.name || 'attendee').replace(/[^A-Za-z0-9]+/g, '-') + '.png',
      tier: tierKey,
      label: T.label,
      width: W,
      height: H,
      photoFailed: photoFailed,
      qrFailed: qrFailed,
      qrSource: qrSource
    };
  }

  async function download(user, opts) {
    var res = await render(user, opts);
    // Not issued. The caller decides what to say; this just must not click.
    if (res && (res.photoFailed || res.qrFailed)) return res;
    // On a phone the app shows the pass to share or press-and-hold save, because
    // a download link on an iPhone saves to Files, not Photos. The admin page has
    // no deliverImage and keeps the plain download.
    if (typeof global.deliverImage === 'function') {
      await global.deliverImage(res.dataUrl, res.filename, { title: 'Your event pass' });
      return res;
    }
    var link = document.createElement('a');
    link.download = res.filename;
    link.href = res.dataUrl;
    link.click();
    return res;
  }

  global.BhaiPass = { TIERS: TIERS, tierFor: tierFor, ensureFonts: ensureFonts, render: render, download: download };
})(window);
