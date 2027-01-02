"""Checks tray.stl: solid, fits a 180 mm bed, and every stencil has room at its place in the stack."""
import os, trimesh
from shapely.geometry import box
from shapely.affinity import translate
from shapely.ops import unary_union
D = os.path.dirname(os.path.abspath(__file__)); m = trimesh.load(f'{D}/tray.stl'); m.merge_vertices(); b = m.bounds
def cut(z):
    p, T = m.section(plane_origin=[0, 0, b[0][2] + z], plane_normal=[0, 0, 1]).to_2D(); from shapely.affinity import affine_transform as A
    return unary_union([A(q, [T[0, 0], T[0, 1], T[1, 0], T[1, 1], T[0, 3] - b[0][0], T[1, 3] - b[0][1]]) for q in p.polygons_full])
W = (85, 175); bad = not (m.is_volume and len(m.split()) == 1 and max(m.extents[:2]) <= 179.5)
print('tray', m.extents.round(2), 'watertight', m.is_watertight, 'pieces', len(m.split()), 'volume cm3', round(m.volume / 1000, 1))
for n, (w, h), x, y, z in [('week_left', W, 2.1, 2, 2), ('week_right', W, 2.1, 2, 3.2), ('reflect', W, 2.1, 2, 4.4), ('week', W, 2.1, 2, 5.6), ('bookmark', (45, 160), 89.7, 2.1, 2), ('month', (115, 150), 10, 14, 6.8), ('quiet', (120, 70), 8, 54, 8)]:
    plate = box(x + 4, y + 4, x + w - 4, y + h - 4).buffer(4); gap = plate.distance(cut(z + .6)); bad |= gap < .3
    print(f'{n:11} gap to tray {gap:.2f} mm, top {z + 1.2:.1f} of {m.extents[2]:.1f}')
pen = box(138.3, 4, 148.3, 174).buffer(0); g = pen.distance(cut(6)); bad |= g < .5; print(f'pen 10 x 170 mm: gap {g:.2f} mm'); print('BAD' if bad else 'ok'); raise SystemExit(bad)
