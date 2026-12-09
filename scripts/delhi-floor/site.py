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
<meta name="description" content="A 3D walkthrough and 2D plan of the Bharat AI Innovation Delhi 2027 exhibition at Bharat Mandapam, New Delhi, 28–29 July 2027. See every booth, from a ₹25,000 Startup Pod to a Mega Pavilion, the four conference halls and the VIP Lounge, then apply for the booth you want.">
<link rel="canonical" href="https://bharataiinnovation.com/delhi-floor">
<link rel="icon" href="/favicon.ico">
<meta name="theme-color" content="#1A237E">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bharat AI Innovation">
<meta property="og:title" content="Walk the Delhi 2027 exhibition floor in 3D">
<meta property="og:description" content="Booths of every size, four conference halls and a VIP Lounge at Bharat Mandapam, New Delhi, 28–29 July 2027. Pick your booth and apply.">
<meta property="og:url" content="https://bharataiinnovation.com/delhi-floor">
<meta property="og:image" content="https://bharataiinnovation.com/images/og/exhibition.jpg">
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
assert 'bharataiinnovation.com/delhi-exhibit' not in h and 'src="logo' not in h
io.open(os.path.join(PUB, 'delhi-floor.html'), 'w', encoding='utf-8', newline='\n').write(h)
print('wrote public/delhi-floor.html', len(h), 'and', len(files), 'files; walk.js v', ver)
