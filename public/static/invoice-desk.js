/* The invoices of /admin (Payments) and /finance: one list and one form for both (28 Dec 2026,
 * asked for by the accounts team).
 *
 * The list keeps booth income and pass income apart, each with its own total, puts the company
 * first, and can be filtered by event, month, document, emailed or not, and a search.
 * The form asks for the billing and the shipping address and shows, before anything is issued,
 * what the server will print: GST No., place of supply and the tax. The three GST conditions
 * live on the server only (src/lib/gst-invoice.ts); this file never works out a tax.
 *
 * The page hands in how it talks to the server:
 *   InvoiceDesk.setup({ post: function (path, body) -> Promise, reload: fn, say: function (text, kind), item: 'text' })
 *   InvoiceDesk.list(element, rows)      rows as GET .../invoices returns them
 *   InvoiceDesk.open(person, paidOnline)  person: a row of payments-pending, or null */
(function (global) {
  'use strict';

  var cfg = { post: null, reload: function () {}, say: function () {}, item: '' };
  var rows = [], host = null;
  var KINDS = [['booth', 'Booth income'], ['pass', 'Pass income'], ['other', 'Other income']];
  var STEP = 25;
  var f = { kind: '', event: '', month: '', doc: '', mail: '', q: '' };
  var open = {};

  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function $(id) { return document.getElementById(id); }
  function rs(paise) { return '\u20B9' + (Number(paise || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function kindOf(v) { return v.income === 'booth' || v.income === 'pass' ? v.income : 'other'; }
  function monthName(m) {
    var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return names[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4);
  }
  function uniq(list) { return list.filter(function (x, i) { return x && list.indexOf(x) === i; }); }

  // ---------- the list ----------
  function matches(v, kind) {
    if (kind && kindOf(v) !== kind) return false;
    if (f.event && v.event !== f.event) return false;
    if (f.month && String(v.day || '').slice(0, 7) !== f.month) return false;
    if (f.doc && v.doc !== f.doc) return false;
    if (f.mail && (f.mail === 'yes') !== !!v.emailed_at) return false;
    if (f.q) {
      var hay = [v.company, v.buyer_name, v.buyer_email, v.invoice_no, v.item, v.buyer_gstin, v.order_ref, v.payment_ref, v.place_of_supply].join(' ').toLowerCase();
      if (!f.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return false;
    }
    return true;
  }
  // A payment can have two documents, its receipt and its tax invoice: it is counted once.
  function sums(list) {
    var seen = {}, out = { n: 0, total: 0, taxable: 0 };
    list.forEach(function (v) {
      var key = v.order_ref || v.payment_ref || 'id' + v.id;
      if (seen[key]) return;
      seen[key] = 1;
      out.n += 1; out.total += Number(v.total_paise || 0); out.taxable += Number(v.taxable_paise || 0);
    });
    return out;
  }
  function rowHTML(v) {
    var person = v.buyer_name || '';
    return '<div class="ivd-row">' +
      '<div class="ivd-c-buyer"><div class="ivd-co">' + (v.company ? esc(v.company) : esc(person) + ' <span class="ivd-none">(no company given)</span>') + '</div>' +
        '<div class="ivd-sub">' + (v.company ? esc(person) + '<br>' : '') + esc(v.buyer_email) + '</div></div>' +
      '<div class="ivd-c-for"><div>' + esc(v.item || 'Not said') + '</div><div class="ivd-sub">' + esc(v.event_label) + '</div></div>' +
      '<div class="ivd-c-doc"><div class="ivd-no">' + esc(v.invoice_no) + '</div><div class="ivd-sub">' + (v.doc === 'receipt' ? 'Receipt' : 'Tax invoice') + ', ' + esc(v.date) + '</div>' +
        '<div class="ivd-sub">' + (v.emailed_at ? 'Emailed' : '<span class="ivd-warn">Not emailed</span>') + '</div></div>' +
      '<div class="ivd-amt">' + rs(v.total_paise) + '<div class="ivd-sub">GST ' + rs(Number(v.total_paise || 0) - Number(v.taxable_paise || 0)) + '</div></div>' +
      '<div class="ivd-acts"><a href="' + esc(v.url) + '" target="_blank" rel="noopener">Open</a>' +
        '<button type="button" data-ivd-mail="' + Number(v.id) + '" aria-label="Email ' + esc(v.invoice_no) + ' again">' + (v.emailed_at ? 'Resend' : 'Email') + '</button></div>' +
      '</div>';
  }
  function sectionHTML(kind, label) {
    var list = rows.filter(function (v) { return matches(v, kind); });
    if (!list.length) return '';
    var s = sums(list), shown = open[kind] ? list : list.slice(0, STEP);
    return '<section class="ivd-sec" data-ivd-sec="' + kind + '" aria-label="' + label + '">' +
      '<div class="ivd-sec-head"><h4>' + label + '<span>' + s.n + (s.n === 1 ? ' payment' : ' payments') + '</span></h4>' +
        '<div class="ivd-sum"><strong>' + rs(s.total) + '</strong> with GST (' + rs(s.taxable) + ' + GST ' + rs(s.total - s.taxable) + ')</div></div>' +
      '<div class="ivd-cols" aria-hidden="true"><div>Company and buyer</div><div>For</div><div>Document</div><div style="text-align:right">Amount</div><div></div></div>' +
      shown.map(rowHTML).join('') +
      (shown.length < list.length ? '<div class="ivd-more"><button type="button" data-ivd-more="' + kind + '">Show all ' + list.length + '</button></div>' : '') +
      '</section>';
  }
  function filtered() { return !!(f.kind || f.event || f.month || f.doc || f.mail || f.q); }
  function draw() {
    if (!host) return;
    var body = host.querySelector('.ivd-body'), chips = host.querySelector('.ivd-kinds');
    chips.innerHTML = [['', 'All']].concat(KINDS).map(function (k) {
      var n = rows.filter(function (v) { return matches(v, k[0]); }).length;
      if (k[0] === 'other' && !rows.some(function (v) { return kindOf(v) === 'other'; })) return '';
      return '<button type="button" data-ivd-kind="' + k[0] + '" aria-pressed="' + (f.kind === k[0]) + '">' + k[1] + '<b>' + n + '</b></button>';
    }).join('');
    var html = KINDS.map(function (k) { return f.kind && f.kind !== k[0] ? '' : sectionHTML(k[0], k[1]); }).join('');
    var n = rows.filter(function (v) { return matches(v, f.kind); }).length;
    host.querySelector('.ivd-count').textContent = 'Showing ' + n + ' of ' + rows.length + (rows.length === 1 ? ' document.' : ' documents.') +
      ' A receipt and the tax invoice for the same payment are added up once.';
    host.querySelector('[data-ivd-clear]').hidden = !filtered();
    body.innerHTML = html || '<p class="ivd-empty">Nothing matches these filters.</p>';
  }
  function select(key, all, options) {
    if (options.length < 2 && !f[key]) return '';
    return '<select data-ivd-f="' + key + '" aria-label="' + all + '"><option value="">' + all + '</option>' + options.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (f[key] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  }
  function list(el, data) {
    rows = Array.isArray(data) ? data : [];
    host = el;
    el.classList.add('ivd');
    if (!rows.length) { el.innerHTML = '<p class="ivd-empty">No invoices issued yet.</p>'; host = null; return; }
    // A filter for something this list no longer holds (another event's tab) would hide it all.
    var events = uniq(rows.map(function (v) { return v.event; })), months = uniq(rows.map(function (v) { return String(v.day || '').slice(0, 7); })).sort().reverse();
    if (f.event && events.indexOf(f.event) < 0) f.event = '';
    if (f.month && months.indexOf(f.month) < 0) f.month = '';
    if (f.kind && !rows.some(function (v) { return kindOf(v) === f.kind; })) f.kind = '';
    var label = {}; rows.forEach(function (v) { label[v.event] = v.event_label; });
    el.innerHTML = '<div class="ivd-kinds" role="group" aria-label="Kind of income"></div>' +
      '<div class="ivd-filters">' +
        '<input type="search" data-ivd-f="q" value="' + esc(f.q) + '" placeholder="Company, name, email, invoice or order number" aria-label="Search the invoices">' +
        select('event', 'All events', events.map(function (e) { return [e, label[e]]; })) +
        select('month', 'All months', months.map(function (m) { return [m, monthName(m)]; })) +
        select('doc', 'All documents', [['receipt', 'Receipts only'], ['invoice', 'Tax invoices only']]) +
        select('mail', 'Emailed or not', [['yes', 'Emailed'], ['no', 'Not emailed']]) +
        '<button type="button" data-ivd-clear>Clear filters</button>' +
      '</div><p class="ivd-count" aria-live="polite"></p><div class="ivd-body"></div>';
    if (!el._ivd) {
      el._ivd = true;
      el.addEventListener('input', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-ivd-f'); if (k) { f[k] = e.target.value.trim(); draw(); } });
      el.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        if (b.hasAttribute('data-ivd-kind')) { f.kind = b.getAttribute('data-ivd-kind'); draw(); var again = el.querySelector('[data-ivd-kind="' + f.kind + '"]'); if (again) again.focus(); }
        else if (b.hasAttribute('data-ivd-more')) { open[b.getAttribute('data-ivd-more')] = true; draw(); }
        else if (b.hasAttribute('data-ivd-clear')) { f = { kind: '', event: '', month: '', doc: '', mail: '', q: '' }; list(el, rows); }
        else if (b.hasAttribute('data-ivd-mail')) resend(Number(b.getAttribute('data-ivd-mail')), b);
      });
    }
    draw();
  }
  async function resend(id, b) {
    var v = rows.find(function (x) { return Number(x.id) === id; }) || {};
    b.disabled = true;
    try {
      await cfg.post('/' + id + '/email', {});
      cfg.say(v.invoice_no + ' emailed to ' + v.buyer_email, 'success');
      cfg.reload();
    } catch (e) { cfg.say((e && e.message) || 'Could not send it again.', 'error'); b.disabled = false; }
  }

  // ---------- the form ----------
  function field(id, label, value, ph, extra) {
    return '<div class="ivd-f"><label for="' + id + '">' + label + '</label><input id="' + id + '" autocomplete="off" value="' + esc(value == null ? '' : value) + '" placeholder="' + esc(ph || '') + '"' + (extra || '') + '></div>';
  }
  function val(id) { var el = $(id); return el ? String(el.value || '').trim() : ''; }
  function payload() {
    var same = $('iv-same').checked;
    return {
      attendee_id: val('iv-attendee') ? Number(val('iv-attendee')) : null,
      buyer_name: val('iv-name'), buyer_email: val('iv-email'), buyer_company: val('iv-company'), buyer_phone: val('iv-phone'),
      buyer_reg: val('iv-reg'), buyer_gstin: val('iv-gstin'), buyer_address: val('iv-address'), shipping_address: same ? '' : val('iv-ship'),
      item_desc: val('iv-item'), order_ref: val('iv-order'), payment_ref: val('iv-payref'), paid_at: val('iv-paid'), total_amount: Number(val('iv-amount'))
    };
  }
  var timer = null, asked = 0;
  function check() {
    clearTimeout(timer);
    timer = setTimeout(async function () {
      var box = $('iv-check'); if (!box) return;
      var mine = ++asked, r;
      try { r = await cfg.post('/check', payload()); } catch (e) { r = { ok: false, problem: (e && e.message) || 'Could not check it just now.' }; }
      box = $('iv-check'); if (!box || mine !== asked) return;
      box.classList.toggle('ivd-wait', !r.ok);
      box.innerHTML = r.ok
        ? '<dl><dt>GST No.</dt><dd>' + esc(r.gst_no) + '</dd><dt>Place of supply</dt><dd>' + esc(r.place_of_supply) + '</dd><dt>Tax</dt><dd>' + esc(r.tax) + '</dd>' +
          '<dt>Amount</dt><dd>\u20B9' + esc(r.taxable) + ' + GST \u20B9' + esc(r.gst) + ' = \u20B9' + esc(r.total) + '</dd></dl>'
        : esc(r.problem || 'Something is missing.');
    }, 250);
  }
  function shipToggle() { $('iv-ship-box').hidden = $('iv-same').checked; }
  function close() { var m = $('iv-modal'); if (m) { m.remove(); document.removeEventListener('keydown', onKey); } }
  var typed = false;   // Escape closes the form only while nothing has been typed into it
  function onKey(e) { if (e.key === 'Escape' && !typed) close(); }

  function openForm(person, paidOnline) {
    close();
    var a = person || null, paid = paidOnline && a ? a : null, bill = paid && paid.billing ? paid.billing : null;
    var reg = bill && (bill.reg === 'sez' || bill.reg === 'overseas') ? bill.reg : 'india';
    var opt = function (v, t) { return '<option value="' + v + '"' + (reg === v ? ' selected' : '') + '>' + t + '</option>'; };
    var bank = paid && paid.payment_mode === 'Bank transfer';
    var d = document.createElement('div');
    d.id = 'iv-modal'; d.className = 'ivd ivd-back';
    d.innerHTML = '<div class="ivd-form" role="dialog" aria-modal="true" aria-labelledby="iv-title"><h3 id="iv-title">Confirm payment and issue tax invoice</h3>' +
      '<p class="ivd-lead">' + (paid
        ? (bill ? 'Already paid. Everything below came from the payment and from the billing details the buyer gave. Check it, then press Issue.' : 'Already paid. The order number and reference came from the payment. The buyer gave no billing details: ask them for the billing address, and the GSTIN if they have one.')
        : 'Copy the order number or the payment reference from the report it is in. A tax invoice has to point at a payment somebody can check.') + '</p>' +
      '<div class="ivd-grid">' +
        field('iv-company', 'Registered company name', bill && bill.legal_name ? bill.legal_name : (a ? a.company : ''), 'leave empty for a private person') +
        field('iv-name', 'Buyer name', a ? a.name : '') +
        field('iv-email', 'Email', a ? a.email : '', '', ' type="email"') +
        field('iv-phone', 'Mobile', a ? a.mobile : '') +
        '<div class="ivd-f"><label for="iv-reg">Company registered</label><select id="iv-reg">' + opt('india', 'In India') + opt('sez', 'In India, SEZ unit') + opt('overseas', 'Outside India') + '</select></div>' +
        field('iv-gstin', 'GSTIN', bill ? bill.gstin : '', 'leave empty if they have none') +
        '<div class="ivd-f ivd-wide"><label for="iv-address">Billing address</label><textarea id="iv-address" rows="2" placeholder="As it should print on the invoice">' + esc(bill ? bill.address : '') + '</textarea></div>' +
        '<div class="ivd-f ivd-wide"><label class="ivd-same"><input type="checkbox" id="iv-same"' + (bill && bill.shipping ? '' : ' checked') + '>The shipping address is the same</label>' +
          '<div id="iv-ship-box"><label for="iv-ship">Shipping address</label><textarea id="iv-ship" rows="2">' + esc(bill ? bill.shipping || '' : '') + '</textarea></div></div>' +
        '<div class="ivd-wide">' + field('iv-item', 'Description', a ? (a.item_desc || (a.badge_type + ' - Bharat AI Innovation Conference & Exhibition 2026')) : cfg.item) + '</div>' +
        field('iv-amount', 'Amount charged, GST included (INR)', paid ? paid.amount : (a ? a.expected : ''), '5898.82', ' inputmode="decimal"') +
        field('iv-paid', paid ? 'Paid on (UTC, leave as it is)' : 'Paid on', paid ? paid.paid_at : '', 'YYYY-MM-DD HH:MM') +
        field('iv-order', 'Order number', paid ? paid.order_id : '', 'BAI1432-MG3X0A1BK9ZQ') +
        field('iv-payref', 'Payment reference', paid ? (bank ? 'Bank transfer, UTR ' : 'CCAvenue ') + paid.tracking_id : '', 'CCAvenue 114772182155') +
      '</div><input type="hidden" id="iv-attendee" value="' + (a ? Number(a.id) : '') + '">' +
      '<div class="ivd-check" id="iv-check" aria-live="polite">Working out the GST.</div>' +
      '<p class="ivd-msg" id="iv-msg" role="alert"></p>' +
      '<div class="ivd-btns"><button type="button" id="iv-cancel">Cancel</button><button type="button" id="iv-go" class="ivd-go">Issue and email invoice</button></div></div>';
    document.body.appendChild(d);
    shipToggle();
    typed = false;
    d.addEventListener('input', function () { typed = true; $('iv-msg').textContent = ''; check(); });
    d.addEventListener('change', function () { shipToggle(); check(); });
    $('iv-cancel').addEventListener('click', close);
    $('iv-go').addEventListener('click', submit);
    document.addEventListener('keydown', onKey);
    $('iv-company').focus({ preventScroll: true });
    check();
  }
  async function submit() {
    var msg = $('iv-msg'), go = $('iv-go'), p = payload();
    msg.textContent = '';
    if (!$('iv-same').checked && !p.shipping_address) { msg.textContent = 'Add the shipping address, or tick that it is the same.'; $('iv-ship').focus(); return; }
    go.disabled = true; go.textContent = 'Issuing...';
    try {
      var r = await cfg.post('', p);
      close();
      cfg.say('Invoice ' + r.invoice_no + ' issued and emailed', 'success');
      global.open(r.url, '_blank');
      cfg.reload();
    } catch (e) {
      msg.textContent = (e && e.message) || 'Could not issue the invoice.';
      go.disabled = false; go.textContent = 'Issue and email invoice';
    }
  }

  global.InvoiceDesk = {
    setup: function (o) { Object.keys(o || {}).forEach(function (k) { cfg[k] = o[k]; }); },
    list: list, open: openForm, close: close
  };
})(window);
