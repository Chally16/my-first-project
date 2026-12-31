"""Checks every stencil STL and draws preview.png. Needs trimesh, shapely, scipy, networkx, rtree, matplotlib."""
import sys, os, trimesh, numpy as np
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely.affinity import affine_transform, translate
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.path import Path; from matplotlib.patches import PathPatch, Rectangle
D = os.path.dirname(os.path.abspath(__file__)); bad = 0
# name: (openings expected, first dot on the page, size)
EXPECT = {'week_left': (4+4+4+4+20, (4, 15), (85, 175)), 'week_right': (4+4+4+4+15, (4, 15), (85, 175)),
  'week': (4+4+7+35+7, (4, 15), (85, 175)), 'reflect': (4+6+1+9+2+1+1+1, (4, 15), (85, 175)), 'quiet': (4+6+1+1, (14, 120), (120, 70)),
  'month': (4+7+42+62, (14, 30), (115, 150)), 'bookmark': (4+11+5+2+4+4+9, (4, 25), (45, 160))}
fig, ax = plt.subplots(2, 7, figsize=(36.4, 15), facecolor='#ececec')
gx, gy = np.meshgrid(np.arange(4, 148, 5), np.arange(5, 210, 5))
col = dict(week='#2f7f86', week_left='#2f7f86', week_right='#2f7f86', reflect='#a4553f', quiet='#4d5b8c', month='#c08a2b', bookmark='#4f7a57')
def patch(a, q, **k):
    v, c = [], []
    for r in [q.exterior, *q.interiors]: p = list(r.coords); v += p; c += [1] + [2] * (len(p) - 2) + [79]
    a.add_patch(PathPatch(Path(v, c), **k))
for j, (n, (want, (ox, oy), size)) in enumerate(EXPECT.items()):
    m = trimesh.load(f'{D}/{n}.stl'); m.merge_vertices(); b = m.bounds
    s = m.section(plane_origin=[0, 0, b[0][2] + .6], plane_normal=[0, 0, 1]); p, T = s.to_2D()
    g = [affine_transform(q, [T[0, 0], T[0, 1], T[1, 0], T[1, 1], T[0, 3] - b[0][0], T[1, 3] - b[0][1]]) for q in p.polygons_full]
    q = g[0]; h = [Polygon(i) for i in q.interiors]
    wall = min(min(a.distance(c) for i, a in enumerate(h) for c in h[i + 1:]), min(a.distance(q.exterior) for a in h))
    k = min(((a.distance(c), a.centroid.coords[0], c.centroid.coords[0]) for i, a in enumerate(h) for c in h[i + 1:]))
    # shaving 0.6 mm off every edge must not cut any piece loose, so every neck is over 1.2 mm
    core = q.buffer(-.6); neck = core.geom_type == 'Polygon' or [round(u.area, 2) for u in core.geoms if u.area > .02]
    if neck is not True: neck = len(neck) == 1 or [(round(u.area, 2), u.centroid.coords[0]) for u in core.geoms]
    # words are sunk 0.5 mm: they must be there, clear of the openings and the edge, and wide enough for a 0.4 mm nozzle
    s2, T2 = m.section(plane_origin=[0, 0, b[1][2] - .2], plane_normal=[0, 0, 1]).to_2D()
    top = unary_union([affine_transform(u, [T2[0, 0], T2[0, 1], T2[1, 0], T2[1, 1], T2[0, 3] - b[0][0], T2[1, 3] - b[0][1]]) for u in s2.polygons_full])
    text = [u for u in getattr(q.difference(top), 'geoms', []) if u.area > .05]
    gap = min((min(min(u.distance(a) for a in h), u.distance(q.exterior)) for u in text), default=0)
    pen = min((2 * u.area / u.length for u in text), default=0)
    # every sight hole on a 5 mm dot
    r = [a.centroid for a in h if abs(a.area - np.pi * 1.2 ** 2) < .1 and a.convex_hull.area - a.area < .05]
    sight = len(r) == 4 and all(abs(v / 5 - round(v / 5)) < .01 for c in r for v in (c.x, c.y))
    ok = m.is_volume and len(m.split()) == 1 and len(g) == 1 and len(h) == want and wall >= 1.2 and neck is True and gap >= 1 and pen >= .4 and sight and np.allclose(m.extents, [*size, 1.2], atol=.02)
    bad += not ok
    print(f"{n:10} {'ok ' if ok else 'BAD'} watertight={m.is_watertight} pieces={len(g)} openings={len(h)}/{want} thinnest wall={wall:.2f} mm necks={neck} letters={len(text)} clear={gap:.2f} stroke={pen:.2f} sights={sight} size={m.extents.round(2)}", '' if ok else k)
    for a in ax[:, j]:
        a.add_patch(Rectangle((0, 0), 148, 210, fc='#fffdf6', ec='#bbb')); a.scatter(gx, gy, s=.8, c='#aaa'); a.set(xlim=(-2, 150), ylim=(-2, 212)); a.set_aspect('equal'); a.axis('off')
    patch(ax[0, j], translate(q, ox, oy), fc=col[n], ec='none')
    for u in text: patch(ax[0, j], translate(u, ox, oy), fc='white', ec='none')
    ax[0, j].set_title(n.replace('_', ', ').capitalize(), fontsize=20)
    for c in h:
        if any(c.centroid.distance(k) < .01 for k in r): continue
        c = translate(c, ox, oy)
        if c.buffer(-.95).is_empty:
            for u in getattr(c.buffer(-.33), 'geoms', [c.buffer(-.33)]): ax[1, j].fill(*np.array(u.exterior.coords).T, c='#222')
        else: ax[1, j].plot(*np.array(c.buffer(-.3).exterior.coords).T, c='#222', lw=1.3)
plt.tight_layout(); plt.savefig(f'{D}/preview.png', dpi=60); sys.exit(bad)
