"""Sample pictures of each Delhi 2027 booth size, 3D and 2D (the organiser, 9 Dec 2026: "create
sample booth photo of each both category so whne user buy they can visualise what they are buying
in 2d and 3d booth design").

    python -I scripts/delhi-floor/gen-booth-samples.py <renders dir> <repo dir>

<renders dir> holds one 1200 x 900 JPEG per kind (pod.jpg, sbo.jpg, ... mega.jpg), photographed
inside the 3D model: open /delhi-floor/?debug (or the built walkthrough) and call
window.__w.sample(kind, 1200, 900[, booth code, distance]) for each. Writes, into
public/images/booths/:
  <slug>-3d.webp      1200 x 900, for the pages
  <slug>-3d-600.webp  600 x 450, for cards and phones
  <slug>-3d-600.jpg   600 x 450, for emails (Outlook does not show WebP)
  <slug>-2d.svg       the booth from above and from the aisle, with every size
The sizes and furniture follow the 3D model (src/main.js) and the booth page
(src/routes/delhi-booths.ts, boothPanels): change them together.
"""
import os
import sys
from PIL import Image

RENDERS, REPO = sys.argv[1], sys.argv[2]
OUT = os.path.join(REPO, 'public', 'images', 'booths')
os.makedirs(OUT, exist_ok=True)

KINDS = [
    # key, slug, name, width, depth, build
    ('pod', 'startup-pod', 'Startup Pod', 1.5, 1.5, 'kiosk'),
    ('sbo', 'startup-booth', 'Startup Booth', 1.5, 1.5, 'shell'),
    ('exp', 'explorer-booth', 'Explorer Booth', 2, 2, 'shell'),
    ('inn', 'innovator-booth', 'Innovator Booth', 3, 2, 'shell'),
    ('ent', 'enterprise-booth', 'Enterprise Booth', 4, 2, 'shell'),
    ('acc', 'accelerator-booth', 'Accelerator Booth', 3, 3, 'shell'),
    ('flag', 'flagship-pavilion', 'Flagship Pavilion', 6, 2, 'shell'),
    ('mega', 'mega-pavilion', 'Mega Pavilion', 7.7, 7, 'space'),
]

NAVY, INK, MUTED, ACCENT, ART, FLOOR = '#12306e', '#1e2140', '#5b6178', '#c84f00', '#ffe1c7', '#fff6ee'
FONT = "font-family=\"Manrope, Arial, Helvetica, sans-serif\""


def fm(v):
    s = ('%.2f' % v).rstrip('0').rstrip('.')
    return s


# the organiser, 9 Dec 2026: "give dimensions in sq ft as well". Feet to one decimal, square feet whole
def ft(v):
    return ('%.1f' % (v * 3.28084)).rstrip('0').rstrip('.')


def mft(v):
    return f'{fm(v)} m ({ft(v)} ft)'


def sqft(v):
    return str(round(v * 10.7639))


def t(x, y, s, size=15, weight=600, fill=INK, anchor='middle', extra=''):
    return f'<text x="{x:.1f}" y="{y:.1f}" {FONT} font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>'


def dim_h(x1, x2, y, label):
    return (f'<line x1="{x1:.1f}" y1="{y:.1f}" x2="{x2:.1f}" y2="{y:.1f}" stroke="{MUTED}" stroke-width="1.5"/>'
            f'<line x1="{x1:.1f}" y1="{y - 6:.1f}" x2="{x1:.1f}" y2="{y + 6:.1f}" stroke="{MUTED}" stroke-width="1.5"/>'
            f'<line x1="{x2:.1f}" y1="{y - 6:.1f}" x2="{x2:.1f}" y2="{y + 6:.1f}" stroke="{MUTED}" stroke-width="1.5"/>'
            + t((x1 + x2) / 2, y - 9, label, 15, 800))


def dim_v(x, y1, y2, label, side=-1):
    tx = x + side * 12
    return (f'<line x1="{x:.1f}" y1="{y1:.1f}" x2="{x:.1f}" y2="{y2:.1f}" stroke="{MUTED}" stroke-width="1.5"/>'
            f'<line x1="{x - 6:.1f}" y1="{y1:.1f}" x2="{x + 6:.1f}" y2="{y1:.1f}" stroke="{MUTED}" stroke-width="1.5"/>'
            f'<line x1="{x - 6:.1f}" y1="{y2:.1f}" x2="{x + 6:.1f}" y2="{y2:.1f}" stroke="{MUTED}" stroke-width="1.5"/>'
            + t(tx, (y1 + y2) / 2, label, 15, 800, extra=f'transform="rotate(-90 {tx:.1f} {(y1 + y2) / 2:.1f})"'))


def plan(w, d, build):
    """From above, the aisle at the bottom. Left half of the drawing."""
    ax, ay, aw, ah = 70, 175, 440, 320
    s = min(aw / w, ah / d)
    bw, bd = w * s, d * s
    x0, y0 = ax + (aw - bw) / 2, ay + (ah - bd) / 2
    o = [f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{bw:.1f}" height="{bd:.1f}" fill="{FLOOR}"/>']
    if build == 'shell':
        for x1, y1, x2, y2 in ((x0, y0, x0 + bw, y0), (x0, y0, x0, y0 + bd), (x0 + bw, y0, x0 + bw, y0 + bd)):
            o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{NAVY}" stroke-width="8" stroke-linecap="square"/>')
        # the counter at the front, a chair behind it, a screen on a stand by the back wall
        cl = min(1.1, w - .5) * s
        cx, cy = x0 + bw * .38 - cl / 2, y0 + bd - (.4 + .5) * s
        o.append(f'<rect x="{cx:.1f}" y="{cy:.1f}" width="{cl:.1f}" height="{.5 * s:.1f}" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        o.append(t(cx + cl / 2, cy + .25 * s + 5, 'Counter', 12, 700, MUTED))
        o.append(f'<rect x="{cx + cl / 2 - .22 * s:.1f}" y="{cy - .6 * s:.1f}" width="{.44 * s:.1f}" height="{.4 * s:.1f}" rx="4" fill="#3a3f57"/>')
        if w >= 2:
            sx = x0 + bw * .72
            o.append(f'<rect x="{sx - .5 * s:.1f}" y="{y0 + .15 * s:.1f}" width="{1.0 * s:.1f}" height="{.12 * s:.1f}" fill="#111317"/>')
            o.append(t(sx, y0 + .15 * s + .12 * s + 16, 'Screen', 12, 700, MUTED))
        # label the wall clear of the chair (a narrow booth) and of the screen (on the right)
        o.append(t(x0 + bw * (.78 if w < 2 else .25), y0 + 20, 'Back wall', 13, 700, NAVY))
    elif build == 'kiosk':
        pw = 1.35 * s
        o.append(f'<line x1="{x0 + (bw - pw) / 2:.1f}" y1="{y0 + .1 * s:.1f}" x2="{x0 + (bw + pw) / 2:.1f}" y2="{y0 + .1 * s:.1f}" stroke="{NAVY}" stroke-width="8"/>')
        o.append(t(x0 + bw / 2, y0 + .1 * s + 22, 'Branded panel and screen', 12, 700, NAVY))
        dx, dy, dw_, dd = x0 + bw / 2 - .48 * s, y0 + .62 * s - .24 * s + .1 * s, .96 * s, .48 * s
        o.append(f'<rect x="{dx:.1f}" y="{dy:.1f}" width="{dw_:.1f}" height="{dd:.1f}" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        o.append(t(dx + dw_ / 2, dy + dd / 2 + 5, 'Desk', 12, 700, MUTED))
        # two stools in front of the desk, inside the 1.5 m square
        for k in (-1, 1):
            o.append(f'<circle cx="{x0 + bw / 2 + k * .27 * s:.1f}" cy="{dy + dd + .22 * s:.1f}" r="{.15 * s:.1f}" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        o.append(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{bw:.1f}" height="{bd:.1f}" fill="none" stroke="#9aa3b8" stroke-width="2" stroke-dasharray="6 6"/>')
    else:
        o.append(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{bw:.1f}" height="{bd:.1f}" fill="none" stroke="{ACCENT}" stroke-width="3" stroke-dasharray="10 8"/>')
        o.append(t(x0 + bw / 2, y0 + bd / 2 - 8, 'Bare space,', 17, 800, ACCENT))
        o.append(t(x0 + bw / 2, y0 + bd / 2 + 16, 'built to your own design', 15, 700, INK))
    if build != 'space':
        o.append(f'<line x1="{x0:.1f}" y1="{y0 + bd:.1f}" x2="{x0 + bw:.1f}" y2="{y0 + bd:.1f}" stroke="#9aa3b8" stroke-width="2" stroke-dasharray="6 6"/>')
    o.append(dim_h(x0, x0 + bw, y0 - 22, mft(w)))
    o.append(dim_v(x0 - 22, y0, y0 + bd, mft(d)))
    o.append(t(x0 + bw / 2, y0 + bd + 30, 'Aisle: visitors come from here', 14, 600, MUTED))
    o.append(f'<path d="M {x0 + bw / 2 - 8:.1f} {y0 + bd + 54:.1f} L {x0 + bw / 2:.1f} {y0 + bd + 42:.1f} L {x0 + bw / 2 + 8:.1f} {y0 + bd + 54:.1f}" fill="none" stroke="{ACCENT}" stroke-width="3"/>')
    return ''.join(o)


def elevation(w, build):
    """From the aisle, looking in. Right half of the drawing."""
    ax, ay, aw, ah = 650, 195, 470, 335
    H = 4.2 if build == 'space' else 3.05
    s = min(aw / w, ah / H)
    bw = w * s
    x0 = ax + (aw - bw) / 2
    gy = ay + ah  # the floor
    y = lambda m: gy - m * s
    o = [f'<line x1="{x0 - 30:.1f}" y1="{gy:.1f}" x2="{x0 + bw + 30:.1f}" y2="{gy:.1f}" stroke="{INK}" stroke-width="3"/>']
    if build == 'shell':
        o.append(f'<rect x="{x0:.1f}" y="{y(2.5):.1f}" width="{bw:.1f}" height="{2.5 * s:.1f}" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        o.append(f'<rect x="{x0 + .05 * s:.1f}" y="{y(2.42):.1f}" width="{bw - .1 * s:.1f}" height="{2.37 * s:.1f}" fill="{ART}"/>')
        o.append(t(x0 + bw / 2, y(1.75), 'Your artwork', 17, 800, ACCENT))
        o.append(t(x0 + bw / 2, y(1.75) + 22, fm(w) + ' m wide &#215; 2.4 m high', 14, 700, INK))
        o.append(t(x0 + bw / 2, y(1.75) + 42, '(' + ft(w) + ' ft &#215; ' + ft(2.4) + ' ft)', 13, 600, MUTED))
        for xx in (x0, x0 + bw):
            o.append(f'<rect x="{xx - 3:.1f}" y="{y(3.05):.1f}" width="6" height="{3.05 * s:.1f}" fill="#d9dce4"/>')
        o.append(f'<rect x="{x0:.1f}" y="{y(3.05):.1f}" width="{bw:.1f}" height="{.07 * s:.1f}" fill="#d9dce4"/>')
        nb = max(.9, min(w * .6, 2.4, w - .3)) * s
        o.append(f'<rect x="{x0 + (bw - nb) / 2:.1f}" y="{y(2.92):.1f}" width="{nb:.1f}" height="{.42 * s:.1f}" fill="#fff" stroke="{NAVY}" stroke-width="2"/>')
        o.append(f'<rect x="{x0 + (bw - nb) / 2:.1f}" y="{y(2.55):.1f}" width="{nb:.1f}" height="{.05 * s:.1f}" fill="{ACCENT}"/>')
        o.append(t(x0 + bw / 2, y(2.71), 'YOUR LOGO + NAME', max(10, min(15, nb / 9)), 800, NAVY))
        cl = min(1.1, w - .5) * s
        cx = x0 + bw * .38 - cl / 2
        o.append(f'<rect x="{cx:.1f}" y="{y(1.0):.1f}" width="{cl:.1f}" height="{1.0 * s:.1f}" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        o.append(f'<rect x="{cx + .04 * s:.1f}" y="{y(.95):.1f}" width="{cl - .08 * s:.1f}" height="{.87 * s:.1f}" fill="{ART}"/>')
        o.append(t(cx + cl / 2, y(.5), 'Counter', 12, 700, INK))
        o.append(t(cx + cl / 2, y(.5) + 15, '1 m &#215; 0.9 m', 11, 600, MUTED))
        o.append(dim_v(x0 + bw + 26, y(2.5), gy, mft(2.5), 1))
        o.append(t(x0 + bw / 2, y(3.05) - 14, 'The name board hangs over the front: we print it', 13, 600, MUTED))
    elif build == 'kiosk':
        pw = 1.35 * s
        px = x0 + (bw - pw) / 2
        o.append(f'<path d="M {px:.1f} {y(2.6):.1f} L {px + pw * .7:.1f} {y(2.75):.1f} L {px + pw:.1f} {y(1.5):.1f} L {px + pw * .7:.1f} {gy:.1f} L {px:.1f} {gy:.1f} Z" fill="{ART}" stroke="{NAVY}" stroke-width="3"/>')
        o.append(t(px + pw * .45, y(2.25), 'Your name', 14, 800, NAVY))
        o.append(f'<rect x="{px + pw * .45 - .42 * s:.1f}" y="{y(1.95):.1f}" width="{.84 * s:.1f}" height="{.52 * s:.1f}" fill="#111317"/>')
        o.append(t(px + pw * .45, y(1.69) + 4, 'Screen', 11, 700, '#ffffff'))
        o.append(f'<rect x="{x0 + bw / 2 - .48 * s:.1f}" y="{y(.95):.1f}" width="{.96 * s:.1f}" height="{.95 * s:.1f}" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        o.append(t(x0 + bw / 2, y(.5), 'Desk', 12, 700, INK))
        o.append(t(x0 + bw / 2, y(.5) + 15, '1 m &#215; 0.9 m', 11, 600, MUTED))
        o.append(dim_v(px + pw + 26, y(2.75), gy, mft(2.75), 1))
        o.append(t(x0 + bw / 2, y(2.75) - 16, 'An arrow-shaped panel: we send you its outline', 13, 600, MUTED))
    else:
        o.append(f'<rect x="{x0:.1f}" y="{y(4):.1f}" width="{bw:.1f}" height="{4 * s:.1f}" fill="none" stroke="{ACCENT}" stroke-width="3" stroke-dasharray="10 8"/>')
        o.append(t(x0 + bw / 2, y(2.2), 'Your stand, up to 4 m (13 ft) high', 17, 800, ACCENT))
        o.append(t(x0 + bw / 2, y(2.2) + 24, 'We check your design with the venue', 14, 600, INK))
        o.append(dim_v(x0 + bw + 26, y(4), gy, mft(4), 1))
    o.append(dim_h(x0, x0 + bw, gy + 28, mft(w)))
    return ''.join(o)


def svg(name, w, d, build):
    sqm = fm(w * d)
    sub = {'shell': 'Walls on three sides, open to the aisle at the front. Corner booths are open on two sides.',
           'kiosk': 'An open kiosk: a branded panel with a screen, a desk and two stools.',
           'space': 'Bare floor space for a stand your builder designs. Every side open.'}[build]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640" role="img" aria-label="{name}, {fm(w)} by {fm(d)} metres, from above and from the aisle">'
            f'<rect width="1200" height="640" fill="#ffffff"/>'
            + t(40, 52, f'{name} &#183; {fm(w)} m &#215; {fm(d)} m &#183; {sqm} sq m ({sqft(w * d)} sq ft)', 26, 800, INK, 'start')
            + t(40, 82, sub, 15, 500, MUTED, 'start')
            + t(290, 112, 'FROM ABOVE', 13, 800, ACCENT, extra='letter-spacing="2"')
            + t(885, 112, 'FROM THE AISLE', 13, 800, ACCENT, extra='letter-spacing="2"')
            + f'<line x1="600" y1="100" x2="600" y2="600" stroke="#e3e6ef" stroke-width="2"/>'
            + plan(w, d, build) + elevation(w, build)
            + t(1160, 625, 'Bharat AI Innovation Delhi 2027 &#183; Bharat Mandapam, New Delhi', 12, 600, MUTED, 'end')
            + '</svg>\n')


for key, slug, name, w, d, build in KINDS:
    src = os.path.join(RENDERS, key + '.jpg')
    im = Image.open(src).convert('RGB')
    if im.size != (1200, 900):
        im = im.resize((1200, 900), Image.LANCZOS)
    im.save(os.path.join(OUT, slug + '-3d.webp'), 'WEBP', quality=80, method=6)
    sm = im.resize((600, 450), Image.LANCZOS)
    sm.save(os.path.join(OUT, slug + '-3d-600.webp'), 'WEBP', quality=80, method=6)
    sm.save(os.path.join(OUT, slug + '-3d-600.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
    with open(os.path.join(OUT, slug + '-2d.svg'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(svg(name, w, d, build))
    print(slug, 'ok')
