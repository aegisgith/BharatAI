// The form on /host-a-panel: a company proposes a panel or a round table it would host (28 Dec 2026).
// It goes to POST /api/inquiries as a sponsorship enquiry, like the partner form, with every answer in
// the message, so the team's enquiry desk and its email show it with no change there.
// ?sector=<page>  ?theme=<1 to 6>  ?format=panel|round-table|advise   fill the first questions.
(function () {
  'use strict';
  var byId = function (id) { return document.getElementById(id); };
  var form = byId('hp-form');
  if (!form) return;
  var themes = {};
  try { themes = JSON.parse(byId('hp-themes').textContent); } catch (e) { themes = {}; }
  var err = byId('hp-error'), btn = byId('hp-submit'), errHome = err.parentNode, idle = btn.innerHTML;
  var sector = byId('hp-sector'), title = byId('hp-title'), ideas = byId('hp-ideas'), list = byId('hp-idea-list');
  var params = new URLSearchParams(location.search);
  var val = function (id) { return byId(id).value.trim(); };
  var FORMATS = {
    panel: { name: 'Leadership panel, on stage', interest: 'AI Leadership Panel' },
    'round-table': { name: 'Leaders round table, behind closed doors', interest: 'Leaders Round Table' },
    advise: { name: 'Not sure yet: advise me', interest: 'Host a panel or a round table' }
  };
  function setFormat(id) {
    var r = FORMATS[id] && form.querySelector('input[name="format"][value="' + id + '"]');
    if (r) r.checked = true;
  }
  function formatNow() {
    var r = form.querySelector('input[name="format"]:checked');
    return r ? r.value : 'advise';
  }

  // The chosen sector's own questions, as suggestions. A press puts one into the title.
  function mark() {
    Array.prototype.forEach.call(list.children, function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-t') === title.value.trim() ? 'true' : 'false');
    });
  }
  function showIdeas() {
    var own = themes[sector.value] || [];
    list.textContent = '';
    own.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-t', t);
      var s = document.createElement('span');
      s.textContent = t;
      var i = document.createElement('i');
      i.className = 'fas fa-check';
      i.setAttribute('aria-hidden', 'true');
      b.appendChild(s);
      b.appendChild(i);
      list.appendChild(b);
    });
    ideas.hidden = !own.length;
    mark();
  }
  list.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) return;
    title.value = b.getAttribute('aria-pressed') === 'true' ? '' : b.getAttribute('data-t');
    if (title.value) clearMarks();
    mark();
  });
  title.addEventListener('input', mark);
  sector.addEventListener('change', function () {
    // A suggestion of the sector left behind does not stay as the title.
    var old = Object.keys(themes).some(function (k) { return k !== sector.value && themes[k].indexOf(title.value.trim()) >= 0; });
    if (old) title.value = '';
    showIdeas();
  });

  setFormat(params.get('format'));
  if (themes[params.get('sector')]) {
    sector.value = params.get('sector');
    var n = parseInt(params.get('theme'), 10);
    if (n >= 1 && themes[sector.value][n - 1]) title.value = themes[sector.value][n - 1];
  }
  showIdeas();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-format]');
    if (a) setFormat(a.getAttribute('data-format'));
  });

  function clearMarks() {
    err.hidden = true;
    errHome.appendChild(err);
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
  }
  function fail(msg, field) {
    err.textContent = msg;
    err.hidden = false;
    if (field) {
      field.parentNode.insertBefore(err, field.nextSibling);
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', 'hp-error');
      field.focus();
    }
  }
  function done(name, email) {
    form.hidden = true;
    byId('hp-done-text').textContent = 'Thank you, ' + name + '. We will come back to you at ' + email + ' within 2 working days.';
    var box = byId('hp-done');
    box.hidden = false;
    box.scrollIntoView({ block: 'center' });
    box.focus({ preventScroll: true });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearMarks();
    var name = val('hp-name'), role = val('hp-role'), company = val('hp-company'), email = val('hp-email'), mobile = val('hp-mobile'), theme = title.value.trim();
    if (!theme) return fail('Please enter a theme or a working title. It can change later.', title);
    if (!company) return fail('Please enter your company.', byId('hp-company'));
    if (!name) return fail('Please enter your name.', byId('hp-name'));
    if (!role) return fail('Please enter your job title.', byId('hp-role'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter your work email, like name@company.com.', byId('hp-email'));
    if (mobile.replace(/[^0-9]/g, '').length < 10) return fail('Please enter your mobile number with at least 10 digits.', byId('hp-mobile'));
    if (byId('hp-fax').value) return done(name, email);

    var id = formatNow(), format = FORMATS[id];
    var sectorName = sector.value ? sector.options[sector.selectedIndex].text : 'Across sectors';
    var lines = [
      'Would like to host, at Delhi 2027 (28–29 July 2027, Bharat Mandapam): ' + format.name,
      'Sector: ' + sectorName,
      'Theme: ' + theme
    ];
    [['What the session should answer', val('hp-about')], ['Moderator', val('hp-moderator')], ['People they would like at the table', val('hp-guests')], ['Day', val('hp-day') || 'Either day'], ['Job title', role], ['Website', val('hp-site')]]
      .forEach(function (x) { if (x[1]) lines.push(x[0] + ': ' + x[1]); });
    var meta = { interest: format.interest, source_page: '/host-a-panel', edition: 'delhi-2027', format: id, sector: sector.value || 'across', theme: theme, designation: role };
    ['utm_source', 'utm_medium', 'utm_campaign', 'source'].forEach(function (k) { if (params.get(k)) meta[k] = params.get(k); });
    btn.disabled = true;
    btn.textContent = 'Sending...';
    fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiry_type: 'sponsorship',
        name: name,
        email: email,
        phone: mobile,
        whatsapp_yes: byId('hp-whatsapp').checked,
        organization: company,
        subject: 'Delhi 2027 · ' + (id === 'panel' ? 'Host a leadership panel' : id === 'round-table' ? 'Host a round table' : 'Host a session') + ' · ' + sectorName,
        message: lines.join('\n'),
        metadata: meta
      })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
        done(name, email);
      });
    }).catch(function (x) {
      btn.disabled = false;
      btn.innerHTML = idle;
      fail(x && x.message && x.message !== 'Failed to fetch' ? x.message : 'Could not send. Please check your internet and try again, or call +91 89765 80367.');
    });
  });
})();
