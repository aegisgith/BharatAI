// The grouped top menu (16 Dec 2026): opens and closes the groups that scripts/gen-site-menu.mjs
// writes into every page. A click or a tap opens a group and closes the others; on a laptop with
// a mouse, hovering opens it too, and a click on an open-by-hover group keeps it open. Escape,
// a click outside, or Tab leaving the group closes it. Choosing a link inside a group also closes
// the phone menu (main.js closes it only for .nav-link and .nav-cta, and /delhi-floor has its own).
(function () {
  var menu = document.getElementById('nav-menu');
  if (!menu) return;
  var groups = [].slice.call(menu.querySelectorAll('.nav-group'));
  if (!groups.length) return;
  var wide = window.matchMedia('(min-width: 1280px)');
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)');

  function set(g, open) {
    g.classList.toggle('open', open);
    var b = g.querySelector('.nav-top');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) g.removeAttribute('data-hover');
  }
  function closeAll(except) { groups.forEach(function (g) { if (g !== except) set(g, false); }); }

  groups.forEach(function (g) {
    var b = g.querySelector('.nav-top');
    var timer = 0;
    if (!b) return;
    b.addEventListener('click', function () {
      var open = g.classList.contains('open');
      if (open && g.hasAttribute('data-hover')) { g.removeAttribute('data-hover'); return; }
      closeAll(g);
      set(g, !open);
    });
    g.addEventListener('mouseenter', function () {
      if (!wide.matches || !mouse.matches) return;
      clearTimeout(timer);
      if (!g.classList.contains('open')) { closeAll(g); set(g, true); g.setAttribute('data-hover', ''); }
    });
    g.addEventListener('mouseleave', function () {
      if (!wide.matches || !mouse.matches || !g.hasAttribute('data-hover')) return;
      timer = setTimeout(function () { set(g, false); }, 180);
    });
    g.addEventListener('focusout', function (e) {
      if (wide.matches && e.relatedTarget && !g.contains(e.relatedTarget)) set(g, false);
    });
  });

  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var g = groups.filter(function (x) { return x.classList.contains('open'); })[0];
    if (!g) return;
    set(g, false);
    var b = g.querySelector('.nav-top');
    if (b) b.focus();
  });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.nav-sub') : null;
    if (!a) return;
    closeAll();
    var t = document.getElementById('nav-toggle');
    if (t && t.getAttribute('aria-expanded') === 'true') t.click();
  });
  var reset = function () { closeAll(); };
  if (wide.addEventListener) wide.addEventListener('change', reset); else if (wide.addListener) wide.addListener(reset);
})();
