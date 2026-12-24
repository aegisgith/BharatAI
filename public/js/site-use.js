// Which buttons of the website people press (24 Dec 2026): pass, booth, 3D floor, speak, partner,
// hosted buyer, contact, phone, email, WhatsApp, and how often the pass and booth forms are opened.
// Added up by day in the same table as the 3D floor's counts (POST /api/floor3d/use), shown in
// Admin -> Delhi booths. Counts only: no name, no address, no cookie, nothing about the person.
(function () {
  var KINDS = [
    [/^tel:/i, 'site_phone'], [/^mailto:/i, 'site_email'], [/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i, 'site_whatsapp'],
    [/^\/delhi-register(\.html)?$/, 'site_pass'], [/^\/delhi-exhibit(\.html)?$/, 'site_booth'], [/^\/delhi-floor(\.html)?$/, 'site_floor'],
    [/^\/partner(\.html)?$/, 'site_partner'], [/^\/hosted-buyers(\.html)?$/, 'site_buyer'], [/^\/contact$/, 'site_contact']
  ];
  function send(key) {
    var o = {}; o[key] = 1;
    try {
      var body = JSON.stringify(o);
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/floor3d/use', body))) {
        fetch('/api/floor3d/use', { method: 'POST', body: body, keepalive: true }).catch(function () {});
      }
    } catch (e) { /* a press that cannot be counted still works */ }
  }
  function kindOf(a) {
    var raw = a.getAttribute('href') || '', i;
    for (i = 0; i < 3; i++) if (KINDS[i][0].test(raw)) return KINDS[i][1];
    if (a.hash === '#speak') return 'site_speak';
    if (a.host !== location.host || a.pathname === location.pathname) return '';
    for (i = 3; i < KINDS.length; i++) if (KINDS[i][0].test(a.pathname)) return KINDS[i][1];
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    var k = a && kindOf(a);
    if (k) send(k);
  }, true);
  if (/^\/delhi-register/.test(location.pathname)) send('site_pg_register');
  if (/^\/delhi-exhibit/.test(location.pathname)) send('site_pg_exhibit');
})();
