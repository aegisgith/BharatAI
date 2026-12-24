// Records when a Campus Series recording starts playing on this site, through the
// YouTube player's own "playing" signal, so the organiser can see which videos
// people watch. Who is watching is known only when this phone asked for the
// reports on /insights (the form kept a signed link); otherwise the play is
// counted with nobody's name on it.
// The player itself (about 1.5 MB) is fetched only when someone presses play (24 Dec 2026):
// each iframe carries data-report, data-src (with enablejsapi=1) and data-cover, our own
// picture. This file draws the cover and the play button, then loads YouTube's IFrame API.
(function () {
  var frames = Array.prototype.slice.call(document.querySelectorAll('iframe[data-report]'));
  if (!frames.length) return;
  var KEY = 'bhai_insights_links';
  var sent = {};

  // The signed link this phone holds for that report, if it asked on /insights.
  function tokenFor(report) {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      var r = saved && saved.reports && saved.reports.filter(function (x) { return x.slug === report; })[0];
      var m = r && /[?&]t=([^&#]+)/.exec(r.url || '');
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }

  function record(report) {
    if (sent[report]) return;
    sent[report] = true;
    var body = JSON.stringify({ report: report, t: tokenFor(report), source: 'site', page: location.pathname });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/reports/watch', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/reports/watch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
      }
    } catch (e) { /* a play that cannot be recorded is still a play */ }
  }

  var waiting = [], asked = false;

  function listen(frame) {
    var report = frame.getAttribute('data-report');
    try {
      new YT.Player(frame, { events: {
        // Pressed play already: it may be running before we start to listen.
        onReady: function (e) { try { if (e.target.getPlayerState() === YT.PlayerState.PLAYING) record(report); } catch (err) {} },
        onStateChange: function (e) { if (e.data === YT.PlayerState.PLAYING) record(report); }
      } });
    } catch (e) { /* the player refused; nothing to record */ }
  }

  function start(frame) {
    var src = frame.getAttribute('data-src');
    if (src && !frame.getAttribute('src')) frame.setAttribute('src', src + '&autoplay=1');
    if (window.YT && window.YT.Player) return listen(frame);
    waiting.push(frame);
    if (asked) return;
    asked = true;
    var previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof previous === 'function') { try { previous(); } catch (e) {} }
      waiting.splice(0).forEach(listen);
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    document.head.appendChild(s);
  }

  var css = document.createElement('style');
  css.textContent = '.wt-cover{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;cursor:pointer;background:#1E2140 center/cover no-repeat;display:grid;place-items:center}' +
    '.wt-cover::before{content:"";position:absolute;inset:0;background:rgba(13,15,30,.28)}' +
    '.wt-cover span{position:relative;display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 22px;border-radius:999px;background:#C84F00;color:#fff;font:700 16px/1 Manrope,system-ui,sans-serif}' +
    '.wt-cover span::before{content:"";border-left:13px solid #fff;border-top:8px solid transparent;border-bottom:8px solid transparent}' +
    '.wt-cover:hover span{background:#A84200}.wt-cover:focus-visible{outline:3px solid #1A237E;outline-offset:3px}';
  document.head.appendChild(css);

  frames.forEach(function (frame) {
    if (!frame.getAttribute('data-src')) return start(frame);
    var box = frame.parentNode, b = document.createElement('button'), t = document.createElement('span');
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    b.type = 'button';
    b.className = 'wt-cover';
    b.setAttribute('aria-label', 'Play the recording: ' + (frame.getAttribute('title') || ''));
    b.style.backgroundImage = 'url("' + (frame.getAttribute('data-cover') || '') + '")';
    t.textContent = 'Play';
    b.appendChild(t);
    b.addEventListener('click', function () { b.parentNode.removeChild(b); start(frame); frame.focus(); });
    box.appendChild(b);
  });
})();
