// Bharti, the assistant (src/routes/bharti.ts), on the pages that do not load /js/main.js:
// /delhi-register, /delhi-exhibit and /delhi-visa. The same loader as main.js: her chat window
// is fetched at the version the server names, after the page has loaded.
(function () {
  if (!window.fetch || window.Bharti) return;
  var go = function () {
    fetch('/api/bharti/config', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.on || !/^[\w.-]{1,24}$/.test(String(j.v || ''))) return;
      var s = document.createElement('script');
      s.src = '/js/bharti.js?v=' + j.v;
      s.defer = true;
      document.body.appendChild(s);
    }).catch(function () {});
  };
  if (document.readyState === 'complete') setTimeout(go, 400);
  else window.addEventListener('load', function () { setTimeout(go, 400); });
})();
