/* The booth page, /delhi-booth (9 Dec 2026): sends the logo and each wall's artwork.
 * Server: src/routes/delhi-booths.ts (POST /api/delhi-booth/upload?t=&panel=, the raw file
 * as the body). After a file lands the page reloads, so what it shows is what the server has. */
(function () {
  'use strict';
  var main = document.querySelector('main[data-t]');
  if (!main) return;
  var t = main.getAttribute('data-t');
  var LIMIT = { logo: 5 * 1024 * 1024 };
  var ART = 40 * 1024 * 1024;

  function msg(panel, text, kind) {
    var el = document.querySelector('[data-msg="' + panel + '"]');
    if (!el) return;
    el.textContent = text;
    el.className = 'msg' + (kind ? ' ' + kind : '');
  }

  function send(input) {
    var panel = input.getAttribute('data-panel');
    var file = input.files && input.files[0];
    if (!file) return;
    var max = LIMIT[panel] || ART;
    if (file.size > max) {
      msg(panel, panel === 'logo' ? 'That file is too big: a logo can be up to 5 MB.' : 'That file is too big: up to 40 MB a file. Write to register@bharataiinnovation.com for a bigger one.', 'err');
      input.value = '';
      return;
    }
    var label = input.parentNode;
    label.style.opacity = '0.6';
    input.disabled = true;
    msg(panel, 'Sending ' + file.name + '…', '');
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/delhi-booth/upload?t=' + encodeURIComponent(t) + '&panel=' + encodeURIComponent(panel));
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));
    xhr.upload.onprogress = function (e) {
      if (e.lengthComputable && e.total > 500000) msg(panel, 'Sending ' + file.name + '… ' + Math.round(e.loaded * 100 / e.total) + '%', '');
    };
    xhr.onload = function () {
      var body = {};
      try { body = JSON.parse(xhr.responseText || '{}'); } catch (err) { body = {}; }
      if (xhr.status >= 200 && xhr.status < 300 && body.ok) {
        msg(panel, panel === 'logo' ? 'Your logo is saved.' : 'Received. We will check it and tell you if anything needs a change.', 'ok');
        setTimeout(function () { location.reload(); }, 900);
        return;
      }
      msg(panel, body.error || 'That did not go through. Please try again.', 'err');
      label.style.opacity = '';
      input.disabled = false;
      input.value = '';
    };
    xhr.onerror = function () {
      msg(panel, 'Your connection dropped. Please try again.', 'err');
      label.style.opacity = '';
      input.disabled = false;
      input.value = '';
    };
    xhr.send(file);
  }

  var inputs = document.querySelectorAll('input[type=file][data-panel]');
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].addEventListener('change', function () { send(this); });
  }
})();
