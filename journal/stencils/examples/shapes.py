"""Reads the STLs and writes shapes.json: each plate, its words, and the pen line each opening leaves. Page mm, y down."""
import json, os, trimesh
from shapely.geometry import Polygon
from shapely.affinity import affine_transform
from shapely.ops import unary_union
D = os.path.dirname(os.path.abspath(__file__)); out = {}
PAGE = {'week_left': (4, 15), 'week_right': (4, 15), 'week': (4, 15), 'reflect': (4, 15), 'quiet': (14, 120), 'month': (14, 30), 'bookmark': (0, 0)}
ring = lambda r: 'M' + 'L'.join(f'{x:.2f} {210 - y:.2f}' for x, y in r.coords) + 'Z'
path = lambda p: ''.join(ring(r) for g in getattr(p, 'geoms', [p]) if not g.is_empty for r in [g.exterior, *g.interiors])
for n, (ox, oy) in PAGE.items():
    m = trimesh.load(f'{D}/../{n}.stl'); m.merge_vertices(); b = m.bounds
    def cut(z):
        p, T = m.section(plane_origin=[0, 0, b[0][2] + z], plane_normal=[0, 0, 1]).to_2D()
        return unary_union([affine_transform(q, [T[0, 0], T[0, 1], T[1, 0], T[1, 1], T[0, 3] - b[0][0] + ox, T[1, 3] - b[0][1] + oy]) for q in p.polygons_full])
    low, top = cut(.6), cut(1); pens = []
    for h in low.interiors:
        h = Polygon(h); c = h.centroid
        if abs(h.area - 4.52) < .1 and h.convex_hull.area - h.area < .05: continue  # sight holes
        slot = h.buffer(-.95).is_empty
        pens.append(dict(x=round(c.x, 2), y=round(210 - c.y, 2), slot=slot, d=path(h.buffer(-.33 if slot else -.3))))
    out[n] = dict(plate=path(low), words=path(low.difference(top).buffer(0)), pens=pens)
json.dump(out, open(f'{D}/shapes.json', 'w'))
