"""Builds the data for the Delhi 2027 3D walkthrough from the Hall 2 floor plan.

Usage: python -I gen.py <plan work dir> <out json>
Reads layout.json, made by layout_h2.py from ITPO's "Standard stall layout, Exhibition Halls 2, 3, 4 & 5
(first floor)" (Downloads/delhi-2027-floor-plan-hall2). The plan is in metres on ITPO's 1 m grid: x from
the movable partition to Hall 3, y from the top wall down to the foyer wall at y 71.

Delhi 2027 is in Hall 2 (the organiser, 12 Dec 2026; the first plan, in Hall 1, was the wrong hall). Later the
same day the organiser asked for the halls apart, so no session hears another: the three theatres moved out of
the block beside the main hall, each into a block of its own.

The 3D page keeps the foyer on the left, at x < 0, so the plan is turned a quarter-turn (a rotation,
never a mirror): x3 = 71 - y, z3 = x. A side turns with it: the plan's top wall side (N) faces +x3 (E),
its foyer side (S) faces -x3 (W), the partition side (W) faces -z3 (N), the far side (E) faces +z3 (S).
"""
import sys, json

WORK, OUT = sys.argv[1], sys.argv[2]
L = json.load(open(WORK + '/layout.json'))
FY = 71.0                       # the foyer wall, in the plan's y
TURN = {'N': 'E', 'S': 'W', 'W': 'N', 'E': 'S'}
r3 = lambda v: round(v, 3)


def P(x, y):
    """A point of the plan in the 3D page's x, z."""
    return [r3(FY - y), r3(x)]


def R(x, y, w, h):
    """A rectangle of the plan (x, y, w, h) in the 3D page's (x, z, w, h)."""
    return [r3(FY - y - h), r3(x), r3(h), r3(w)]


def RA(x0, y0, x1, y1):
    """Corners of the plan (x0, y0, x1, y1) as the 3D page's [x0, z0, x1, z1]."""
    return [r3(FY - y1), r3(x0), r3(FY - y0), r3(x1)]


# ------------------------------------------------------------------ open sides, on the plan
HALL = L['hall']
# strips behind wall booths: inside a stall block, but nobody walks there (as on the plan page)
DEAD = [(66, 17, 68, 30), (66, 34, 68, 42), (66, 45, 68, 51), (61, 0, 68, 2), (67, 0, 68, 5), (63, 67, 68, 71),
        (65, 24, 68, 30), (50, 20, 51, 22), (57, 20, 58, 22)]


def hit(a, r, eps=1e-6):
    return not (a[2] <= r[0] + eps or a[0] >= r[2] - eps or a[3] <= r[1] + eps or a[1] >= r[3] - eps)


solid = [(b['x'], b['y'], b['x'] + b['w'], b['y'] + b['h'], b['c']) for b in L['booths']]
solid += [(z['x'], z['y'], z['x'] + z['w'], z['y'] + z['h'], z['id']) for z in L['zones'] if z['k'] not in ('plot', 'foyer')]


def open_side(b, side, d=0.5, trim=0.2):
    x0, y0, x1, y1 = b['x'], b['y'], b['x'] + b['w'], b['y'] + b['h']
    r = {'N': (x0 + trim, y0 - d, x1 - trim, y0), 'S': (x0 + trim, y1, x1 - trim, y1 + d),
         'W': (x0 - d, y0 + trim, x0, y1 - trim), 'E': (x1, y0 + trim, x1 + d, y1 - trim)}[side]
    if r[0] < HALL[0] - 1e-6 or r[1] < HALL[1] - 1e-6 or r[2] > HALL[2] + 1e-6 or r[3] > HALL[3] + 1e-6:
        return False
    if any(hit(r, q) for q in DEAD):
        return False
    return not any(hit(r, s[:4]) for s in solid if s[4] != b['c'])


# ------------------------------------------------------------------ booths
PK = L['pkg']
COLOR = {'pod': '#6ED3B3', 'sbo': '#F2B705', 'exp': '#D6E4FF', 'inn': '#A8C2F7', 'ent': '#7C9FEA', 'acc': '#4A72D1',
         'flag': '#2B48A8', 'mega': '#C84F00'}
LIGHT = {'pod', 'sbo', 'exp', 'inn', 'ent'}
for k, p in PK.items():
    p['color'] = COLOR[k]
    p['light'] = k in LIGHT

booths = []
for b in L['booths']:
    op = [s for s in 'NSWE' if open_side(b, s)]
    isl = False
    if b['p'] == 'mega':          # islands, open all round, their LED wall towards the foyer doors
        op, front, isl = list('NSWE'), 'S', True
    elif b['f'] in ('N', 'S', 'W', 'E'):
        front = b['f']
    else:                          # a corner booth faces the long aisle beside it
        front = 'W' if 'W' in op else op[0]
    assert front in op, (b['c'], front, op)
    x, z, w, h = R(b['x'], b['y'], b['w'], b['h'])
    booths.append(dict(c=b['c'], p=b['p'], x=x, y=z, w=w, h=h, op=''.join(sorted(TURN[s] for s in op)), fr=TURN[front],
                       o=len(op), ph=b['ph'], pv=b['pv'], col=b['col'], isl=isl))

# ------------------------------------------------------------------ rooms
# doors on the plan: [x0, y0, x1, y1], a line on one side of a room (as on the plan page)
DOORS = [[32.5, 25.3, 32.5, 27.1], [45, 25.3, 45, 27.1], [33, 10, 34.4, 10],
         [6.4, 10, 7.8, 10], [6.4, 16, 7.8, 16], [6, 45.6, 6, 47], [6, 50, 6, 51.4], [60, 45.6, 60, 47], [60, 50, 60, 51.4],
         [51, 10, 52.8, 10], [60, 11.4, 60, 12.8], [53.2, 20, 54.8, 20],
         [19.8, 6, 21.2, 6], [28.4, 6, 29.8, 6], [33, 6, 34.4, 6], [39.2, 6, 40.8, 6], [49.2, 6, 50.6, 6], [53.8, 6, 55.2, 6],
         [16, 0.8, 16, 2.2]]


def zone_doors(z):
    """A room's doors as the 3D page draws them: [side, from, to], along x3 on N and S, along z3 on W and E."""
    x0, y0, x1, y1 = z['x'], z['y'], z['x'] + z['w'], z['y'] + z['h']
    out = []
    for d in DOORS:
        if d[1] == d[3] and d[1] in (y0, y1) and x0 - .01 <= min(d[0], d[2]) and max(d[0], d[2]) <= x1 + .01:
            out.append([TURN['N' if d[1] == y0 else 'S'], r3(min(d[0], d[2])), r3(max(d[0], d[2]))])
        if d[0] == d[2] and d[0] in (x0, x1) and y0 - .01 <= min(d[1], d[3]) and max(d[1], d[3]) <= y1 + .01:
            out.append([TURN['W' if d[0] == x0 else 'E'], r3(FY - max(d[1], d[3])), r3(FY - min(d[1], d[3]))])
    return out


# what the page says about each room. No seat counts and no booth count on public pages.
PUBLIC = {
    'HJB': ("Main conference hall", "Conference hall 1, the main hall, for the opening, the keynotes and the big panels. "
            "The stage is 8.5 × 3 m with an LED wall, with a backstage strip behind it. Doors on both sides open onto the side aisles, a few steps from the café."),
    'KAL': ("Conference theatre", "Conference hall 2: a walled theatre for track sessions and workshops, at the top of the hall, with doors onto the top aisle. "
            "Each conference hall has a block of its own, so no session hears another."),
    'RAM': ("Conference theatre", "Conference hall 3: a walled theatre for track sessions and workshops, among the Generative AI booths, with its doors on the far aisle."),
    'ARY': ("Conference theatre", "Conference hall 4: a walled theatre among the Global Pavilion's booths, between the two cross avenues. It can also host the Innovation Talks."),
    'VIP': ("Sofas, tea, coffee & snacks; meetings", "For VIP Pass holders, hosted buyers and speakers, and where they hold their own meetings. "
            "White sofa sets round low tables, a tea, coffee and snacks counter with attendants, and a host desk at the door, across the top aisle from the lift lobby."),
    'MZ': ("Tables of four", "The meeting room opens off the VIP Lounge: numbered tables of four for the meetings booked in the app. "
           "The lounge's host desk lets people in for their slot. It can also be set with one long table for a closed-door roundtable."),
    'GOV': ("Government pavilions", "Central and state government pavilions with live demonstrations, the first thing visitors see through the foyer doors."),
    'CAFE': ("Food, tea and networking", "The food and networking hall in the middle of the floor: breakfast, lunch in two shifts, tea and standing networking. "
             "Buffet counters on two sides and standing tables between them."),
    'REG': ("Registration & badges", "Registration and badges, in the foyer, facing the doors into the hall."),
    'STORE': ("", "Lockable stores for exhibitors' boxes and stock, behind the top-wall booths."),
    'AID': ("", "First aid, with a doctor on call, by the stairs."),
    'SPK': ("", "Green room for speakers, across the top aisle from the main hall's backstage door."),
    'OFF': ("", "The organisers' office: the control room, passes and help."),
    'BOH': ("", "The caterer's holding kitchen, next to the lift lobby."),
    'DIG': ("", "A holding room for ministers and senior officials, a few steps from the lift lobby and the VIP Lounge."),
    'MEDIA': ("", "Press desks and an interview corner."),
}
KIND = {'HJB': 'hall', 'KAL': 'hall', 'RAM': 'hall', 'ARY': 'hall', 'VIP': 'vip', 'MZ': 'meet', 'GOV': 'govt', 'CAFE': 'cafe',
        'REG': 'foyer', 'STORE': 'service', 'AID': 'service', 'SPK': 'service', 'OFF': 'service', 'BOH': 'service',
        'DIG': 'service', 'MEDIA': 'service'}
HALLNO = {'HJB': 1, 'KAL': 2, 'RAM': 3, 'ARY': 4}
Z = {z['id']: z for z in L['zones']}
zones = []
for zid in KIND:
    z = Z[zid]
    x, y, w, h = R(z['x'], z['y'], z['w'], z['h'])
    zones.append(dict(id=zid, k=KIND[zid], n=z['n'], x=x, y=y, w=w, h=h, cap=PUBLIC[zid][0], d=PUBLIC[zid][1],
                      no=HALLNO.get(zid), doors=zone_doors(z)))
for zid in ('G1', 'G2', 'G3', 'G4'):
    z = Z[zid]
    x, y, w, h = R(z['x'], z['y'], z['w'], z['h'])
    zones.append(dict(id=zid, k='plot', n=z['n'], x=x, y=y, w=w, h=h, cap=z['cap'], d='', doors=[]))

furn = {}
for f in L['furn']:
    furn.setdefault(f['z'], []).append(f)


def one(zid, t, l=None):
    for f in furn[zid]:
        if f['t'] == t and (l is None or f.get('l') == l):
            return f
    raise KeyError((zid, t, l))


def seats(zid):
    # the plan gives each chair's corner (0.44 x 0.4 m); the page wants its middle
    return [P(p[0] + .22, p[1] + .2) for p in one(zid, 'seats')['pts']]


halls = {}
st = one('HJB', 'stage')
bk = one('HJB', 'back')
led = one('HJB', 'led')
dk = one('HJB', 'desk')
# face: the side the stage is on; sign: the side whose doors carry the hall's name. The main hall's stage is on the
# top-wall side (+x3). Each theatre's stage is on its inner wall, so its speakers point at the hall's outer walls:
# Kalam's and Aryabhata's face the partition, Raman's the far wall.
halls['HJB'] = dict(stage=R(st['x'], st['y'], st['w'], st['h']), seats=seats('HJB'), face='E', sign='N', lw=led['w'],
                    led=[led['x'], led['w']], back=R(bk['x'], bk['y'], bk['w'], bk['h']), desk=R(dk['x'], dk['y'], dk['w'], dk['h']))
THEATRE = {'KAL': ('E', 'N', 3.6), 'ARY': ('E', 'W', 4.6), 'RAM': ('W', 'E', 4.6)}   # on the plan: stage side, sign side, LED width
for zid, (stg, sgn, lw) in THEATRE.items():
    st = one(zid, 'stage')
    halls[zid] = dict(stage=R(st['x'], st['y'], st['w'], st['h']), seats=seats(zid), face=TURN[stg], sign=TURN[sgn], lw=lw)

# VIP Lounge. Its counter and host desk stand a little off the wall in 3D, so the attendants have room behind them.
bar = R(**{k: one('VIP', 'desk', 'Tea counter')[k] for k in ('x', 'y', 'w', 'h')})
bar[0] = r3(bar[0] - .9)
host = R(**{k: one('VIP', 'desk', 'Host desk')[k] for k in ('x', 'y', 'w', 'h')})
host[0] = r3(host[0] - .3)
lo = [P(*p) for p in one('VIP', 'lounge')['pts']]
lo.sort(key=lambda p: (round(p[1]), -p[0]))         # two rows across the lounge, so the aisle runs between them
vip = dict(bar=bar, host=host, hostAt=[r3(host[0] - .45), r3(host[1] + host[3] / 2), 'E'], room=None, lounge=lo,
           gate='E', name='N', plants=[[51.6, 59.35], [51.6, 48.65]])
mz = dict(tables=[[t['n']] + P(t['x'], t['y']) for t in one('MZ', 'tables')['pts']], alongZ=True, desk=None)

# Café: two buffet counters, the staff side towards the room's edge; standing tables between them
b1, b2 = [f for f in furn['CAFE'] if f['t'] == 'desk']
c1 = R(b1['x'], b1['y'], b1['w'], b1['h'])
c1[0] = r3(c1[0] - .6)
c2 = R(b2['x'], b2['y'], b2['w'], b2['h'])
c2[1] = r3(c2[1] - .6)
cafe = dict(counters=[c1 + ['E'], c2 + ['S']], tables=[P(*p) for p in one('CAFE', 'hightables')['pts']])

rc = one('REG', 'counters')
rx, rz, rw, rh = R(rc['x'], rc['y'], rc['w'], rc['h'])
reg = dict(x=rx, y=rz, w=rw, h=rh, n=rc['n'],
           hoods=[[1, 6, 'Visitors · 1–6'], [7, 8, 'Delegates · 7–8'], [9, 10, 'VIP & speakers · 9–10'], [11, 11, 'Exhibitors · 11'],
                  [12, 12, 'Media · 12']])
assert reg['n'] == 12

# Government AI Showcase: a printed spine wall between the two pairs of plots
gv = Z['GOV']
gov = dict(axis='z', at=r3(FY - (gv['y'] + gv['h'] / 2)), neg=['G3', 'G4'], pos=['G1', 'G2'])

banners = [[t, *P(x, y)] for t, x, y in [
    ['Sector booths', 11, 61], ['Global Pavilion', 11, 44], ['Startup Pavilion', 23.5, 44], ['Generative AI & Agents', 54, 44],
    ['Cloud, Compute & Chips', 11, 20.5], ['Government AI Showcase', 38, 61], ['Café', 38, 41.5], ['VIP Lounge', 54, 15],
    ['Meeting room', 54, 24], ['Sector booths', 1.5, 42], ['Sector booths', 65.5, 42], ['Speaker room', 29.2, 3],
    ['Media centre', 54.5, 3], ['Exhibitor stores', 10, 1.5]]]

# ------------------------------------------------------------------ the shell and the foyer, measured on ITPO's drawing
FAR = 69.75                       # the far wall's inside face (the plan's buildable edge is x 68; a passage runs behind)
outline = [[0, 0], [FY, 0], [FY, FAR], [0, FAR]]
columns = [RA(*c) for c in L['columns'] + L['pilasters']]
# doors drawn on the walls: [x0, z0, x1, z1] (stairs, exits, the lift lobby, the bridge to Hall 1, the corridors)
wallDoors = [[70.92, 22.8, 71, 25.2], [70.92, 36, 71, 37.4], [70.92, 43, 71, 45], [70.92, 57, 71, 59],
             [37.6, FAR - .08, 41.4, FAR], [0, 4, .08, 6], [0, 54, .08, 56]]
foyerDoors = [[18.0, 20.1], [20.85, 23.0], [24.7, 26.9], [28.1, 30.1], [33.4, 35.4], [36.6, 38.6], [40.9, 42.9], [43.7, 45.8]]
foy = dict(
    wall=-1.3,                                      # the door wall's foyer face (its hall face is x 0)
    span=[17.6, 46.0],                              # the foyer's width along the door wall
    floor=[P(17.6, 72.3), P(46.0, 72.3), P(46.0, 79.2), P(48.4, 81.6), P(50.6, 84.2), P(43.4, 91.2), P(41, 92.6), P(22, 92.6),
           P(19.8, 91.3), P(12.4, 83.2), P(17.6, 79.2)],
    walls=[[P(17.6, 72.3), P(17.6, 79.2)], [P(17.6, 79.2), P(12.4, 83.2)], [P(46.0, 72.3), P(46.0, 79.2)], [P(46.0, 79.2), P(48.4, 81.6)],
           [P(48.4, 81.6), P(50.6, 84.2)]],
    glass=[P(50.6, 84.2), P(43.4, 91.2), P(41, 92.6), P(22, 92.6), P(19.8, 91.3), P(12.4, 83.2)],
    glassCols=[P(23.5, 92.6), P(31.8, 92.6), P(40, 92.6)],
    led=[[17.6, 30.9], [32.6, 46.0]],               # the LED band above the doors
    pil=[[23.85, 1.5], [31.75, 1.9], [39.75, 1.9]], # LED panels between the doors: [z, width]
    run=[[-8.6, 25.2, -1.3, 28.4], [-8.6, 34.8, -1.3, 38.0]],
    tubes=[[-5, 24], [-5, 39.5], [-9.5, 31.75], [-19, 27], [-19, 36.5]],
    rings=[[-6.5, 31.75]],
    stand=[[-6, 18.6], [-6, 44.9], [-17.4, 21.2], [-17.4, 42.4]],
    plants=[[-4.4, 18.35], [-4.4, 45.25]],
    crowd=[-8.2, 19, -3, 45],
    entry=[[-17.6, 13.4]],                          # where visitors come in from the circulation area (2D plan)
    label=[-19.9, 31.5],
    back=[-60, 31.5],                               # the photo of the venue seen through the glass
    view=[[-3.2, 1.65, 19.2], [-13, 2.2, 33]],      # the Foyer button: camera, target
)

# where visitors walk: [0, z, x from, x to] along x3, or [1, x, z from, z to] along z3
lanes = [[1, 3.0, 3.5, 62], [1, 15.5, 3.5, 62.5], [1, 38.5, 3.5, 66], [1, 63, 3, 66], [0, 29.6, 1.5, 59], [0, 46.5, 1.5, 60],
         [0, 17.5, 1.5, 64], [0, 61.5, 1.5, 60], [0, 4.5, 6, 60]]
plants = [[22.6, 31.6, 1.2], [22.6, 44.4, 1.2]]
# saffron runners on the entrance avenue and the two cross avenues, charcoal on the long aisles: [x0, z0, x1, z1]
runs = [[1.75, .5, 4.25, 62.5], [14.25, .5, 16.75, 62.5], [37.25, .5, 39.75, 67.5]]
aisles = []
for zc in (4.5, 17.5, 29.6, 46.5, 61.5):
    for x0, x1 in ((6, 14), (17, 37), (40, 61)):
        aisles.append([x0, r3(zc - 1.2), x1, r3(zc + 1.2)])

# the cocktail evening in the café (off on the website until the organiser says)
cf = Z['CAFE']
eve = dict(riser=[34.3, 36.5, 2.5, 5.2], floor=[28.8, 36.0, 5.0, 6.2], truss=33.9, bar=[23.0, 36.6, 3.6, 4.0],
           tables=[[23.6, 33.6], [26.2, 33.6], [28.8, 33.6], [31.3, 33.8], [23.6, 43.6], [26.2, 43.6], [28.8, 43.6], [31.3, 43.6],
                   [34.0, 44.0], [27.6, 38.6]],
           lanes=[35.0, 42.6], poles=[23.2, 25.6, 28.0, 30.4], warm=[[26.7, 3.4, 33.6], [31, 3.4, 43.6]],
           centre=[29.5, 2, 38], walk=[[22.5, 1.65, 44.2], [30, 1.6, 38]])

views = dict(hall=[[2.2, 1.65, 29.6], [40, 4, 29.6]], foyer=foy['view'], walk=[[1.2, 1.65, 29.6], [14, 1.7, 29.6]],
             centre=[30, 0, 35], over=[[10, 72, 100], [30, 0, 35]])
plan = dict(vb=[-24, -1.5, 97, 73])

data = dict(outline=outline, columns=columns, pk=PK, booths=booths, zones=zones, halls=halls, vip=vip, mz=mz, cafe=cafe, reg=reg,
            banners=banners, foyerDoors=foyerDoors, foy=foy, gov=gov, lanes=lanes, plants=plants, runs=runs, aisles=aisles,
            wallDoors=wallDoors, eve=eve, views=views, plan=plan, hall='Hall 2')
s = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
assert '</script' not in s.lower()
open(OUT, 'w', encoding='utf-8').write(s)
print('booths', len(booths), 'zones', len(zones), 'bytes', len(s))
print('open sides', {k: sum(1 for b in booths if b['o'] == k) for k in (1, 2, 3, 4)})
print('house', [(b['c'], b['p'], b['fr'], b['op']) for b in booths if b['c'] in ('D3-01', 'D3-03', 'D3-04')])
