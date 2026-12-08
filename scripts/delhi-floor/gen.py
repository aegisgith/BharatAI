"""Builds the data for the Delhi 2027 3D walkthrough from the floor-plan layout.

Usage: python -I gen.py <pdfwork dir> <out json>
Reads layout.json (from scripts/layout.py) and grid.json (ITPO's 1 m map).
Metres on ITPO's grid: x across from the foyer wall, y down from the top wall.
The page draws x as x and y as z.
"""
import sys, json, math
from collections import deque

WORK, OUT = sys.argv[1], sys.argv[2]
L = json.load(open(WORK + '/layout.json'))
G = json.load(open(WORK + '/grid.json'))

# ------------------------------------------------------------------ hall outline
seen = {(40, 40)}
q = deque([(40, 40)])
while q:
    x, y = q.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x + dx, y + dy)
        if n in seen or n[0] < -1:
            continue
        c = G.get('%d,%d' % n)
        if c is None or c in '#k':
            continue
        seen.add(n)
        q.append(n)
rows = {}
for x, y in seen:
    rows.setdefault(y, []).append(x)
left, right = [], []
for y in range(2, 80):
    xs = rows.get(y)
    if not xs:
        continue
    lo, hi = max(0, min(xs)), max(xs) + 1
    left += [(lo, y), (lo, y + 1)]
    right += [(hi, y), (hi, y + 1)]
poly = left + right[::-1]


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy) or 1
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        p = pts[i]
        d = abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / n
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [a, b]


mid = len(left)
outline = rdp(poly[:mid], 0.7)[:-1] + rdp(poly[mid - 1:] + [poly[0]], 0.7)[:-1]
outline = [[round(p[0], 2), round(p[1], 2)] for p in outline]

# ------------------------------------------------------------------ booths
PK = L['pkg']
COLOR = {'pod': '#6ED3B3', 'sbo': '#F2B705', 'exp': '#D6E4FF', 'inn': '#A8C2F7', 'ent': '#7C9FEA', 'acc': '#4A72D1',
         'flag': '#2B48A8', 'mega': '#C84F00'}
LIGHT = {'pod', 'sbo', 'exp', 'inn', 'ent'}
for k, p in PK.items():
    p['color'] = COLOR[k]
    p['light'] = k in LIGHT

B = L['booths']
groups = {}
quads = {}
for b in B:
    if b['p'] == 'mega':
        continue
    if b['f'] == 'corner':
        quads.setdefault(b['b'], []).append(b)
    else:
        groups.setdefault((b['b'], b['y'], b['h'], b['f']), []).append(b)
for g in groups.values():
    g.sort(key=lambda b: b['x'])
    for i, b in enumerate(g):
        s = set(b['f'])
        if i == 0:
            s.add('W')
        if i == len(g) - 1:
            s.add('E')
        b['open'] = s
        b['front'] = b['f']
        b['o'] = 2 if i in (0, len(g) - 1) else 1
for qb in quads.values():
    x0 = min(b['x'] for b in qb); x1 = max(b['x'] + b['w'] for b in qb)
    y0 = min(b['y'] for b in qb); y1 = max(b['y'] + b['h'] for b in qb)
    for b in qb:
        s = set()
        if abs(b['y'] - y0) < 1e-6: s.add('N')
        if abs(b['y'] + b['h'] - y1) < 1e-6: s.add('S')
        if abs(b['x'] - x0) < 1e-6: s.add('W')
        if abs(b['x'] + b['w'] - x1) < 1e-6: s.add('E')
        b['open'] = s
        b['front'] = 'N' if 'N' in s else 'S'
        b['o'] = 2
for b in B:
    if b['p'] == 'mega':
        island = b['b'] in ('A2', 'A4')
        b['open'] = set('NSEW') if island else {'S', 'E', 'W'}
        b['front'] = 'S'
        b['o'] = 4 if island else 2
        b['island'] = island

blk = {k['id']: k for k in L['blocks']}
booths = []
for b in B:
    booths.append(dict(c=b['c'], p=b['p'], x=b['x'], y=b['y'], w=b['w'], h=b['h'], op=''.join(sorted(b['open'])),
                       fr=b['front'], o=b['o'], ph=b['ph'], pv=b['pv'], col=b['col'], isl=b.get('island', False)))

# ------------------------------------------------------------------ zones
Z = {z['id']: z for z in L['zones']}
DOORS = [[26, 33, 28, 33], [41, 33, 43, 33], [24, 19.6, 24, 21.4], [45, 19.6, 45, 21.4], [25.2, 15, 26.8, 15],
         [45, 15.2, 45, 16.4], [49, 15.6, 49, 17.4], [75, 33, 77, 33], [80, 33, 82, 33], [75, 50, 77, 50], [80, 50, 82, 50],
         [51.1, 47, 52.9, 47], [56.1, 47, 57.9, 47], [53, 33, 55, 33], [54.3, 15, 56.1, 15], [33.5, 12, 38.5, 12],
         [49.2, 12, 50.8, 12], [54, 12, 56, 12], [64, 12, 66, 12]]


def zone_doors(z):
    x0, y0, x1, y1 = z['x'], z['y'], z['x'] + z['w'], z['y'] + z['h']
    out = []
    for d in DOORS:
        if d[1] == d[3] and d[1] in (y0, y1) and x0 - .01 <= min(d[0], d[2]) and max(d[0], d[2]) <= x1 + .01:
            out.append(['N' if d[1] == y0 else 'S', min(d[0], d[2]), max(d[0], d[2])])
        if d[0] == d[2] and d[0] in (x0, x1) and y0 - .01 <= min(d[1], d[3]) and max(d[1], d[3]) <= y1 + .01:
            out.append(['W' if d[0] == x0 else 'E', min(d[1], d[3]), max(d[1], d[3])])
    return out


PUBLIC = {
    'HJB': "Conference hall 1, the main hall. Keynotes and panels on a 14 m stage with an LED wall.",
    'KAL': "Conference hall 2, at the curved end of the hall.",
    'RAM': "Conference hall 3, at the curved end of the hall.",
    'ARY': "Conference hall 4, in the middle of the exhibition floor beside the café, so visitors pass it all day.",
    'VIP': "For VIP Pass holders, hosted buyers and speakers. One aisle from the main hall's backstage.",
    'MZ': "Ten tables of four for one-to-one meetings booked ahead, on the quiet top wall beside the main hall.",
    'GOV': "Six government plots between the two entrances, on the path of everyone who walks in.",
    'CAFE': "Café and networking lounge in the centre of the hall. Tea breaks from the main hall spill straight in here.",
    'REG': "Registration and badges, in the foyer, facing the doors into the hall.",
    'SPK': "Green room for speakers, close to every stage.",
    'MEDIA': "Press desks and an interview corner.",
    'BOH': "Exhibitor stores and the exhibitor service desk, near the cargo lifts.",
}
KIND = {'HJB': 'hall', 'KAL': 'hall', 'RAM': 'hall', 'ARY': 'hall', 'VIP': 'vip', 'MZ': 'meet', 'GOV': 'govt',
        'CAFE': 'cafe', 'REG': 'foyer', 'SPK': 'service', 'MEDIA': 'service', 'BOH': 'service'}
HALLNO = {'HJB': 1, 'KAL': 2, 'RAM': 3, 'ARY': 4}
zones = []
for zid in KIND:
    z = Z[zid]
    zones.append(dict(id=zid, k=KIND[zid], n=z['n'], x=z['x'], y=z['y'], w=z['w'], h=z['h'], cap=z['cap'],
                      d=PUBLIC[zid], no=HALLNO.get(zid), doors=zone_doors(z)))
for zid in ('G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'F1', 'F2', 'F3', 'F4'):
    z = Z[zid]
    zones.append(dict(id=zid, k=z['k'], n=z['n'], x=z['x'], y=z['y'], w=z['w'], h=z['h'], cap=z['cap'], d='', doors=[]))

# furniture, by zone
furn = {}
for f in L['furn']:
    furn.setdefault(f['z'], []).append(f)


def seats(zid):
    out = []
    for f in furn[zid]:
        if f['t'] == 'seats':
            out += [[round(p[0] + .22, 2), round(p[1] + .2, 2)] for p in f['pts']]
    return out


def one(zid, t):
    for f in furn[zid]:
        if f['t'] == t:
            return f
    return None


halls = {}
for zid, face in (('HJB', 'N'), ('KAL', 'N'), ('RAM', 'S'), ('ARY', 'N')):
    st = one(zid, 'stage')
    halls[zid] = dict(stage=[st['x'], st['y'], st['w'], st['h']], seats=seats(zid), face=face)
back = one('HJB', 'back')
halls['HJB']['back'] = [back['x'], back['y'], back['w'], back['h']]
led = one('HJB', 'led')
halls['HJB']['led'] = [led['x'], led['w']]
desk = [f for f in furn['HJB'] if f['t'] == 'desk'][0]
halls['HJB']['desk'] = [desk['x'], desk['y'], desk['w'], desk['h']]

vip = dict(bar=None, host=None, room=None, lounge=[])
for f in furn['VIP']:
    if f['t'] == 'desk' and f['l'] == 'Tea, coffee & snacks': vip['bar'] = [f['x'], f['y'], f['w'], f['h']]
    if f['t'] == 'desk' and f['l'] == 'Host desk': vip['host'] = [f['x'], f['y'], f['w'], f['h']]
    if f['t'] == 'room': vip['room'] = [f['x'], f['y'], f['w'], f['h']]
    if f['t'] == 'lounge': vip['lounge'] = f['pts']
mz = dict(tables=[[t['n'], t['x'], t['y']] for t in one('MZ', 'tables')['pts']],
          desk=[one('MZ', 'desk')['x'], one('MZ', 'desk')['y'], one('MZ', 'desk')['w'], one('MZ', 'desk')['h']])
cd = one('CAFE', 'desk')
cafe = dict(counter=[cd['x'], cd['y'], cd['w'], cd['h']], tables=one('CAFE', 'hightables')['pts'])
rc = one('REG', 'counters')
reg = dict(x=rc['x'], y=rc['y'], w=rc['w'], h=rc['h'], n=rc['n'])

banners = [
    ['Sector booths', 12.5, 22], ['Sector booths', 12.5, 60.5], ['Large stands', 13, 8.5],
    ['Global Pavilion', 34.5, 59], ['Startup Pavilion', 60.5, 59], ['Generative AI & Agents', 66.5, 24],
    ['Cloud, Compute & Chips', 72.9, 41.5], ['Government AI Showcase', 12.5, 41.5], ['Café', 33.5, 41.5],
    ['VIP Lounge', 54, 24], ['Meeting Zone', 36, 8], ['Speaker room', 50, 8], ['Media centre', 55, 8],
]

data = dict(outline=outline, columns=L['columns'], pk=PK, booths=booths, zones=zones, halls=halls, vip=vip, mz=mz,
            cafe=cafe, reg=reg, banners=banners,
            foyerDoors=[[17.8, 20.2], [22.8, 25.2], [27.8, 30.2], [49.8, 52.2], [54.8, 57.2], [59.8, 62.2]])
s = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
assert '</script' not in s.lower()
open(OUT, 'w', encoding='utf-8').write(s)
print('outline points', len(outline), 'booths', len(booths), 'bytes', len(s))
print(outline)
