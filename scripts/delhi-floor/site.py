# Packs the built walkthrough (out/) into the website: public/delhi-floor.html and its files
# under public/delhi-floor/. Run after build.py:  python -I site.py <walk3d folder> <repo>
import hashlib, io, os, re, shutil, sys
W, REPO = sys.argv[1], sys.argv[2]
OUT, PUB = os.path.join(W, 'out'), os.path.join(REPO, 'public')
DIR = os.path.join(PUB, 'delhi-floor')
os.makedirs(DIR, exist_ok=True)
for f in os.listdir(DIR): os.remove(os.path.join(DIR, f))
files = [f for f in os.listdir(OUT) if f != 'index.html' and not f.startswith('booth-')]   # booth-*.jpg: the site has them under /images/booths
for f in files: shutil.copyfile(os.path.join(OUT, f), os.path.join(DIR, f))
ver = hashlib.sha256(open(os.path.join(OUT, 'walk.js'), 'rb').read()).hexdigest()[:10]
h = io.open(os.path.join(OUT, 'index.html'), encoding='utf-8').read()
def rep(a, b, n=1):
    global h
    assert h.count(a) == n, (h.count(a), a[:80]); h = h.replace(a, b)
h = re.sub(r'<meta name="claude:search"[^>]*>\n', '', h)
rep('<title>Delhi 2027 3D Walkthrough</title>', '''<title>Walk the Delhi 2027 exhibition floor in 3D | Bharat AI Innovation</title>
<meta name="description" content="A 3D walkthrough and 2D plan of the Bharat AI Innovation Delhi 2027 exhibition at Bharat Mandapam, New Delhi, 28–29 July 2027. See every booth, from a ₹25,000 Startup Pod to a Mega Pavilion, the four conference halls and the VIP Lounge, then apply for the booth size you want.">
<link rel="canonical" href="https://bharataiinnovation.com/delhi-floor">
<link rel="icon" href="/favicon.ico">
<meta name="theme-color" content="#1A237E">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bharat AI Innovation">
<meta property="og:title" content="Walk the Delhi 2027 exhibition floor in 3D">
<meta property="og:description" content="Booths of every size, four conference halls and a VIP Lounge at Bharat Mandapam, New Delhi, 28–29 July 2027. Choose your booth size and apply.">
<meta property="og:url" content="https://bharataiinnovation.com/delhi-floor">
<meta property="og:image" content="https://bharataiinnovation.com/images/og/delhi-floor.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Delhi 2027 exhibition floor at Bharat Mandapam in 3D: booth rows, people and the conference halls behind">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="index, follow, max-image-preview:large">''')
for f in files:
    if f.endswith('.webp'): h = h.replace('src="' + f + '"', 'src="/delhi-floor/' + f + '"')
rep('<script src="walk.js" defer></script>', '<script src="/delhi-floor/walk.js?v=' + ver + '" defer></script>')
# the cocktail evening (?evening and the Day / Cocktail evening switch) is on the website since 9 Dec 2026 (the organiser:
# "make it live"; Day 1 evening, drinks to be announced). To hide it again, add data-evening="off" to the stage.
rep('<div id="stage" data-price="1"', '<div id="stage" data-price="1" data-assets="/delhi-floor/"')
h = h.replace('href="https://bharataiinnovation.com/delhi-exhibit?source=3d#apply" target="_blank" rel="noopener"', 'href="/delhi-exhibit?source=3d#apply"')
h = h.replace('href="https://bharataiinnovation.com/"', 'href="/"')
rep('<div class="when">Delhi 2027 · 28–29 July 2027<br>Bharat Mandapam, New Delhi</div>',
    '<div class="when">Delhi 2027 · 28–29 July 2027<br>Bharat Mandapam, New Delhi<br><a href="/exhibition#delhi">Booth sizes and prices</a></div>')
# The site's top menu on the 3D page (the organiser, 9 Dec 2026: "we should have top menu bar on this page as
# well"). The menu is copied from /exhibition each time this runs, so it stays the site's own. Only the menu's
# rules are taken from css/style.css: the whole sheet's resets, button sizes and .btn/.bar rules would change
# the 3D page. A small script does for the menu what js/main.js does on the other pages.
def nav_css(src, page_vars):
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    want = re.compile(r'\.navbar|\.nav-|#navbar|#nav-|\.dark-nav|\.logo-main|\.bar(?![\w-])')
    def blocks(s):
        out, i = [], 0
        while True:
            j = s.find('{', i)
            if j < 0: return out
            pre = s[i:j].split(';')[-1].strip()
            d, k = 1, j + 1
            while k < len(s) and d:
                d += {'{': 1, '}': -1}.get(s[k], 0); k += 1
            out.append((pre, s[j + 1:k - 1])); i = k
    def keep(s):
        css = []
        for pre, body in blocks(s):
            if pre.startswith('@media'):
                inner = keep(body)
                if inner: css.append(pre + '{' + inner + '}')
            elif pre == ':root':
                props = [d.strip() for d in body.split(';') if d.strip().startswith('--') and d.split(':')[0].strip() not in page_vars]
                if props: css.append(':root{' + ';'.join(props) + '}')
            elif not pre.startswith('@'):
                sels = [x.strip() for x in pre.split(',') if want.search(x) and ':not(.bar)' not in x]
                sels = ['.nav-toggle ' + x if x.startswith('.bar') else x for x in sels]
                if sels: css.append(','.join(sels) + '{' + body.strip() + '}')
        return ''.join(css)
    return keep(src)

ex = io.open(os.path.join(PUB, 'exhibition.html'), encoding='utf-8').read()
a = ex.index('<nav class="navbar dark-nav" id="navbar">')
nav = ex[a:ex.index('</nav>', a) + len('</nav>')]            # Exhibition stays marked: the floor is part of it
fa = re.search(r'href="(/css/fa-subset\.css[^"]*)"', ex).group(1)
page_vars = set(re.findall(r'(--[a-z0-9-]+):', h[:h.index('</style>')]))
menu_css = (':where(#navbar),:where(#navbar *){box-sizing:border-box}:where(#navbar) a{text-decoration:none;color:inherit}'
            'body{padding-top:var(--nav-h)}html{scroll-padding-top:var(--nav-h)}.top{justify-content:flex-end}'
            + nav_css(io.open(os.path.join(PUB, 'css', 'style.css'), encoding='utf-8').read(), page_vars))
assert '.navbar{' in menu_css and '.nav-menu{' in menu_css and 'button:not' not in menu_css
# its own file, not a <style> in the head: the verify suite reads a page's menu from class="nav-menu" to the
# first "nav-toggle", and the rules spelled in the head came first (9 Dec 2026)
io.open(os.path.join(DIR, 'site-menu.css'), 'w', encoding='utf-8', newline='\n').write(menu_css)
mver = hashlib.sha256(menu_css.encode('utf-8')).hexdigest()[:10]
rep('</head>', '<link rel="stylesheet" href="' + fa + '">\n<link rel="stylesheet" href="/delhi-floor/site-menu.css?v=' + mver + '">\n</head>')
h, n = re.subn(r'(<header class="wrap top">\n)\s*<a href="/" aria-label="Bharat AI Innovation home">.*?</a>\n', r'\1', h, flags=re.S)
assert n == 1, 'the header logo (the menu has the logo now)'
# 16 Dec 2026: the menu's groups open with the site's own js/site-menu.js (loaded right after the bar, as on /exhibition)
menu_js = re.search(r'<script src="/js/site-menu\.js\?v=[^"]+" defer></script>', ex).group(0)
rep('<body>\n', '<body>\n' + nav + '\n' + menu_js + '\n')
rep('</body>', '''<script>
(function () {
  var t = document.getElementById('nav-toggle'), m = document.getElementById('nav-menu'), n = document.getElementById('navbar');
  if (!t || !m || !n) return;
  t.setAttribute('role', 'button'); t.setAttribute('tabindex', '0'); t.setAttribute('aria-label', 'Toggle navigation');
  t.setAttribute('aria-expanded', 'false'); t.setAttribute('aria-controls', 'nav-menu');
  function shut() { m.classList.remove('active'); t.classList.remove('active'); t.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  t.addEventListener('click', function () {
    var o = m.classList.toggle('active'); t.classList.toggle('active', o);
    t.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.style.overflow = o ? 'hidden' : '';
  });
  t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } });
  document.addEventListener('click', function (e) { if (!t.contains(e.target) && !m.contains(e.target)) shut(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('active')) { shut(); t.focus(); } });
  m.querySelectorAll('.nav-link, .nav-cta').forEach(function (l) { l.addEventListener('click', shut); });
  var last = 0;
  addEventListener('scroll', function () {
    var y = scrollY; n.classList.toggle('scrolled', y > 60);
    if (innerWidth <= 900) { if (y > last + 5 && y > 120) n.style.transform = 'translateY(-110%)'; else if (y < last - 5 || y < 60) n.style.transform = ''; }
    else n.style.transform = '';
    last = y;
  }, { passive: true });
})();
</script>
</body>''')
assert 'bharataiinnovation.com/delhi-exhibit' not in h and 'src="logo' not in h
assert h.index('class="nav-menu"') < h.index('nav-toggle'), 'nothing may spell nav-toggle before the menu'
io.open(os.path.join(PUB, 'delhi-floor.html'), 'w', encoding='utf-8', newline='\n').write(h)
print('wrote public/delhi-floor.html', len(h), 'and', len(files), 'files; walk.js v', ver)
