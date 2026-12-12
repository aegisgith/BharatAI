"""Builds the Delhi 2027 3D walkthrough into out/.

Usage: python -I build.py <walk3d dir> <repo dir> <downloads dir>
"""
import sys, os, json, shutil, subprocess, hashlib
from PIL import Image

W, REPO, DL = sys.argv[1], sys.argv[2], sys.argv[3]
OUT = os.path.join(W, 'out')
os.makedirs(OUT, exist_ok=True)

# the venue from outside (the organiser's own photo): the view out of the glass in 3D. The section
# 'The venue today' with the hall and foyer photos left the page on 9 Dec 2026 (the organiser).
VENUE = {
    'venue-outside.webp': 'WhatsApp Image 2026-12-08 at 5.31.28 PM (1).jpeg',
}
sizes = {}
for out, src in VENUE.items():
    im = Image.open(os.path.join(DL, src)).convert('RGB')
    w = 1200
    h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, out), 'WEBP', quality=80, method=6)
    sizes[out] = (w, h)

# Mumbai 2026, as already shown on the public site
MUMBAI = {'mumbai-startups.webp': 'startup-pavilion-720.webp', 'mumbai-booth.webp': 'booth-crowd-720.webp',
          'mumbai-networking.webp': 'networking-720.webp'}
for out, src in MUMBAI.items():
    p = os.path.join(REPO, 'public', 'img', 'mumbai-2026', src)
    shutil.copyfile(p, os.path.join(OUT, out))
    sizes[out] = Image.open(p).size
for f in ('logo-nav.webp', 'logo-dark.webp'):
    shutil.copyfile(os.path.join(REPO, 'public', 'images', f), os.path.join(OUT, f))
# the Aegis group's logos, for their booths in the Bharat AI Innovation design (8 Dec 2026; in Hall 2 since 12 Dec)
HOUSE = {'house-d3-01.webp': 'aegis-school-of-data-science-and-ai.webp', 'house-d3-03.webp': 'assessfy.webp',
         'house-d3-04.webp': 'aegis-super-intelligence-lab.webp'}
for out, src in HOUSE.items():
    shutil.copyfile(os.path.join(REPO, 'public', 'images', 'exhibitors', src), os.path.join(OUT, out))

# the website's daytime booth samples, for the cocktail evening's booth cards (the evening is off the website)
for slug in ('startup-pod', 'startup-booth', 'explorer-booth', 'innovator-booth', 'enterprise-booth', 'accelerator-booth', 'flagship-pavilion', 'mega-pavilion'):
    shutil.copyfile(os.path.join(REPO, 'public', 'images', 'booths', slug + '-3d-600.jpg'), os.path.join(OUT, 'booth-' + slug + '.jpg'))
esb = os.path.join(REPO, 'node_modules', '.bin', 'esbuild.cmd' if os.name == 'nt' else 'esbuild')
r = subprocess.run([esb, os.path.join(W, 'src', 'main.js'), '--bundle', '--minify', '--format=iife', '--target=es2020',
                    '--legal-comments=eof', '--outfile=' + os.path.join(OUT, 'walk.js'), '--log-level=warning'],
                   cwd=W, capture_output=True, text=True)
print(r.stdout, r.stderr)
if r.returncode:
    sys.exit(r.returncode)
js = open(os.path.join(OUT, 'walk.js'), 'rb').read()
ver = hashlib.sha1(js).hexdigest()[:10]

data = open(os.path.join(W, 'data.json'), encoding='utf-8').read()
assert '</script' not in data.lower()
html = open(os.path.join(W, 'index.tpl.html'), encoding='utf-8').read()
for name, (w, h) in sizes.items():
    i = html.find('src="%s"' % name)
    if i < 0 and name in VENUE:
        continue   # loaded by the 3D code, not shown on the page
    assert i > 0, name
    j = html.find('width="', i)
    k = html.find('>', i)
    old = html[j:k]
    html = html[:j] + 'width="%d" height="%d"' % (w, h) + html[j + len(old):] if old.startswith('width=') else html
html = html.replace('%%DATA%%', data)
assert '%%' not in html
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
for f in sorted(os.listdir(OUT)):
    print('%-24s %8d' % (f, os.path.getsize(os.path.join(OUT, f))))
print('sizes', sizes)
