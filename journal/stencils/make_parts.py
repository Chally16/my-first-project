"""Writes the Partdown source of the stencils, and engraves the words on week.part. Units are mm, on the journal's 5 mm dots."""
import sys
from math import sin, cos, radians as R, pi
OUT = sys.argv[1]
f = lambda v: f"{round(v, 2)} mm"
pt = lambda p: f"[{f(p[0])}, {f(p[1])}]"
stroke = lambda ps: "stroke([" + ", ".join(map(pt, ps)) + "], width: slot_w)"
poly = lambda ps: "polygon([" + ", ".join(map(pt, ps)) + "])"
circ = lambda x, y, d: f"circle(d: {f(d)}, center: {pt((x, y))})"
rect = lambda x, y, w, h: f"rect({f(w)}, {f(h)}, center: {pt((x, y))})"
arc = lambda cx, cy, rx, ry, a, b, n=14: [(cx + rx * cos(R(a + (b - a) * i / n)), cy + ry * sin(R(a + (b - a) * i / n))) for i in range(n + 1)]
at = lambda ps, x, y, k=1: [(x + p[0] * k, y + p[1] * k) for p in ps]

heart = lambda x, y, k=1: poly(at([(16 * sin(t) ** 3 * .31, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * .31 + .6) for t in [2 * pi * i / 36 for i in range(36)]], x, y, k))
star = lambda x, y, k=1: poly(at([((5.4 if i % 2 == 0 else 2.5) * sin(pi * i / 5), (5.4 if i % 2 == 0 else 2.5) * cos(pi * i / 5)) for i in range(10)], x, y, k))
up = lambda x, y: stroke(at([(0, -5), (0, 4.6)], x, y)) + " + " + stroke(at([(-3.6, 1), (0, 4.6), (3.6, 1)], x, y))
right = lambda x, y, k=1: stroke(at([(-5, 0), (4.6, 0)], x, y, k)) + " + " + stroke(at([(1, 3.6), (4.6, 0), (1, -3.6)], x, y, k))
L = {'M': [[(-3, -3), (-3, 1.9), (0, -1.1), (3, 1.9), (3, -3)]], 'T': [[(-3, 3), (3, 3)], [(0, 3), (0, -3)]], 'W': [[(-3.25, 3), (-1.55, -1.4), (0, 1.4), (1.55, -1.4), (3.25, 3)]],
     'F': [[(2.4, 3), (-2.6, 3), (-2.6, -3)], [(-2.6, 0), (1.4, 0)]], 'S': [arc(0, 1.5, 2.1, 1.5, 30, 270, 10) + arc(0, -1.5, 2.2, 1.5, 90, -150, 10)[1:]]}
six = [(1.3, 4), (-.9, 2.2)] + arc(0, -1.7, 2.3, 2.3, 155, 435)
D = [[arc(0, 0, 2.4, 4, -62, 62), arc(0, 0, 2.4, 4, 118, 242)], [[(-1.3, 2.7), (.4, 4), (.4, -4)]], [arc(0, 1.6, 2.4, 2.4, 165, -30) + [(-2.4, -4), (2.4, -4)]],
     [arc(0, 2, 2, 2, 150, -90), arc(0, -2, 2.1, 2, 90, -150)], [[(-1.7, 4), (-2.3, -1.2), (2.6, -1.2)], [(1.2, 1.6), (1.2, -4)]],
     [[(2, 4), (-1.8, 4), (-1.9, .6)] + arc(-.1, -1.5, 2.5, 2.5, 128, -140)], [six], [[(-2.3, 4), (2.3, 4), (-.7, -4)]],
     [arc(0, 2.25, 2.25, 2.25, 121, 419), arc(0, -2.25, 2.25, 2.25, -59, 239)], [[(-a, -b) for a, b in six]]]
glyph = lambda g, x, y: " + ".join(stroke(at(s, x, y)) for s in g)

# words: (text, x, y of the letters' foot, height, align)
def engrave(ws):
    rows = "".join(f'    word_{i + 1} = text("{t}", height: {f(h)}, font: bold, at: {pt((x, y))}, align: {al})\n' for i, (t, x, y, h, al) in enumerate(ws))
    return f"\n  // Words to read, not trace. Sunk into the top so the pen slides over them\n  sketch words_plan on plate.top {{\n{rows}  }}\n  words = cut(words_plan, engrave_d)\n"
two = lambda ask, x, y, h=4: [(t, x, y - i * (h + 1.8), h, "left") for i, t in enumerate(ask.split("|"))]
DEPTH = '  param engrave_d = 0.5 mm in 0.3..0.6 mm "Depth of the words"\n'

def part(name, title, w, h, sights, cuts, why, color, words):
    s = f'''partdown 3
part "{title}" {{
  material "PETG"
  color "{color}"
  made by print(walls: 3, infill: 100)

  param slot_w = 1.2 mm in 0.8..1.4 mm "Slot width, to suit your pen"
  param thick = 1.2 mm in 0.8..2 mm "Thickness"
  param sight_d = 2.4 mm in 2..3 mm "Dot sight holes"
{DEPTH}
  // why: every position follows the 5 mm spacing of the journal's dots
  sketch plate_plan on xy {{ outline = rect({w} mm, {h} mm, center: [{w / 2} mm, {h / 2} mm], corner: 4 mm) }}
  plate = extrude(plate_plan, thick)

  // Put these over printed dots to line the stencil up
  sights = hole(plate.top, at: [{", ".join(map(pt, sights))}], d: sight_d)
'''
    for (n, items), y in zip(cuts.items(), why):
        s += f"\n  // {y}\n  sketch {n}_plan on plate.top {{\n" + "".join(f"    {n}_{i + 1} = {c}\n" for i, c in enumerate(items)) + f"  }}\n  {n} = cut({n}_plan)\n"
    s += engrave(words)
    open(f"{OUT}/{name}.part.txt", "w").write(s + "\n  frame print_bed = place(plate.bottom, at: [0, 0])\n  frame corner = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n}\n")

C = lambda w, h, x0=5: [(x0, 5), (w - 5, 5), (x0, h - 5), (w - 5, h - 5)]
ys = [165 - 25 * i for i in range(6)]; ix = 12.5
sun = [circ(ix, ys[1] - 12.5, 5)] + [stroke([(ix + r * cos(a), ys[1] - 12.5 + r * sin(a)) for r in (4.3, 6.4)]) for a in [pi * i / 4 for i in range(8)]]
yp = ys[2] - 12.5
part("reflect", "Reflect stencil", 85, 175, C(85, 175), {
    "lines": [stroke([(5, y), (35, y)]) for y in ys],
    "mattered": [heart(ix, ys[0] - 12.5)], "grateful": sun,
    "best_self": [circ(ix, yp + 3.4, 4.4), poly(arc(ix, yp - 5.2, 5, 4.7, 0, 180, 18))],
    "my_change": [up(ix, ys[3] - 12.5)], "next_step": [right(ix, ys[4] - 12.5)], "one_thing": [star(ix, ys[5] - 12.5)]},
    ["One line above each question", "Heart: what mattered", "Sun: grateful for", "Person: was I who I want to be?", "Up arrow: did I move towards my change?", "Right arrow: next step", "Star: if I only remember one thing"], "#a4553f",
    [w for i, q in enumerate(["WHAT|MATTERED?", "WHAT AM I|GRATEFUL FOR?", "WAS I WHO I|WANT TO BE?", "DID I MOVE MY|ONE CHANGE?", "ONE THING I'LL|DO NEXT WEEK", "IF I REMEMBER|ONE THING"]) for w in two(q, 38, ys[i] - 11.5)])
part("quiet", "Quiet page stencil", 120, 70, C(120, 70), {
    "box": [stroke(s) for s in ([(8, 50), (57, 50)], [(63, 50), (112, 50)], [(8, 15), (57, 15)], [(63, 15), (112, 15)], [(5, 18), (5, 47)], [(115, 18), (115, 47)])],
    "loud": [stroke([(12.5 + 2.5 * i, 57.5 + (2.4 if i % 2 else -2.4)) for i in range(8)])],
    "calm": [stroke([(45 + i, 7.5 + 1.3 * sin(2 * pi * i / 15)) for i in range(31)])]},
    ["Box to empty your head into. Its gaps hold the middle in place", "Jagged line: what's loud in my head", "Calm wave: quiet thinking starts here"], "#4d5b8c",
    [("LOUD: EMPTY YOUR HEAD", 34, 55.5, 4, "left"), ("THEN QUIET", 80, 5.7, 3.6, "left"), ("STUCK? START WITH", 60, 41, 4, "center")]
    + [(t, 11 + 51 * (i % 2), 33.5 - 6.5 * (i // 2), 3.6, "left") for i, t in enumerate(["I KEEP THINKING", "I'M PUTTING OFF", "TODAY I NOTICED", "I WISH I'D SAID", "RIGHT NOW I NEED", "I'D LIKE MORE OF"])])
cells = [rect(12.5 + 15 * c, 47.5 + 15 * r, 13, 13) for r in range(6) for c in range(7)]
habits = [circ(32.5 + 5 * i, y, 3.4) for y, n in ((32.5, 16), (27.5, 15), (17.5, 16), (12.5, 15)) for i in range(n)]
part("month", "Month stencil", 115, 150, C(115, 150), {
    "letters": [glyph(L[c], 12.5 + 15 * i, 136) for i, c in enumerate("MTWTFSS")], "days": cells, "habits": habits},
    ["Monday to Sunday", "Trace inside each window. Skip the ones that the month doesn't use", "Two habits, 31 circles each"], "#c08a2b",
    [("TRACE ONLY THE DAYS YOU NEED", 57.5, 143, 3.6, "center"), ("HABIT 1", 6, 28.2, 4, "left"), ("HABIT 2", 6, 13.2, 4, "left"), ("BAD DAY? DO THE TINY VERSION", 57.5, 4, 3.6, "center")])
moon = arc(0, 0, 3.8, 3.8, 60, 300, 20) + arc(2.6, 0, 3.36, 3.36, 258, 102, 14)[1:-1]
part("bookmark", "Bookmark stencil", 45, 160, C(45, 160, 10), {
    "numbers": [glyph(D[i], 12 if i < 5 else 22, 140 - 12 * (i % 5)) for i in range(10)],
    "icons": [heart(34, 140, .75), star(34, 128, .75), right(34, 116, .75), poly(at(moon, 34.5, 104)), stroke([(30.6, 92), (33, 89.4), (37.4, 95)])],
    "ruler": [rect(l / 2, y, l, 1) for y in range(10, 151, 5) for l in [3 if y % 10 == 0 else 1.8]],
    "line_tools": [stroke([(10, 80), (40, 80)]), stroke([(10, 40), (30, 40)])] + [stroke(s) for s in ([(12.5, 35), (27.5, 35)], [(12.5, 15), (27.5, 15)], [(10, 17.5), (10, 32.5)], [(30, 17.5), (30, 32.5)])],
    "circles": [circ(17.5, 67.5, 15), circ(32.5, 70, 10), circ(15, 50, 8), circ(26, 50, 5)],
    "boxes": [rect(37.5, 17.5 + 5 * i, 3.4, 3.4) for i in range(9)]},
    ["Numbers for dates. The gaps in 0, 6, 8 and 9 keep their middles in", "Heart, star, arrow, moon and tick", "Ruler edge: a notch every 5 mm, longer every 10", "Lines and a small box", "Circles of 15, 10, 8 and 5 mm", "Tick boxes for lists"], "#4f7a57",
    [("2027", 25, 151.5, 5.5, "center"), ("15", 17.5, 55.8, 3, "center"), ("10", 32.5, 60.5, 3, "center"), ("8", 15, 41.9, 2.8, "center"), ("5", 26, 43, 3, "center")])

# Two-page week: four 40 mm slots a page. The last slot on the right is for the whole week
big = lambda g, x, y: " + ".join(stroke(at(p, x, y, 1.5)) for p in g)
frame = [stroke(p) for p in ([(8, 165), (32, 165)], [(8, 155), (32, 155)], [(5, 157.5), (5, 162.5)], [(35, 157.5), (35, 162.5)])]
for name, title, days, head, ask in [
    ("week_left", "Week stencil, left page", "MTWT", "WEEK OF", ["WHAT AM I|KEEN FOR?", "WHAT WOULD|HELP TODAY?", "WHAT DID I|NOTICE?", "WHAT'S ON|MY MIND?", "WHO HELPED,|OR DID I HELP?", "WHAT CAN I|DROP?", "WHAT MADE|ME LAUGH?", "WHAT DID I|LEARN?"]),
    ("week_right", "Week stencil, right page", "FSS*", "IN A WORD", ["WHAT WENT|RIGHT?", "WHAT CAN I|LET GO OF?", "A MOMENT|TO KEEP", "WHO WAS I|WITH?", "HOW AM I,|REALLY?", "WHAT AM I|GRATEFUL FOR?", "IF I REMEMBER|ONE THING", "NEXT WEEK'S|ONE THING"])]:
    rule = [150 - 40 * i for i in range(4)]
    part(name, title, 85, 175, C(85, 175), {"date_frame": frame, "day_rules": [stroke([(5, y), (35, y)]) for y in rule],
        "day_letters": [star(11, y - 9) if d == "*" else big(L[d], 11, y - 8) for d, y in zip(days, rule)],
        "mood_scale": [circ(7.5 + 5 * i, y - 17.5, 3.4) for d, y in zip(days, rule) if d != "*" for i in range(5)]},
        ["Frame for the dates, or one word for the week", "One line above each day, 40 mm apart", "Day letters. The star is for the whole week", "Five mood circles a day"], "#2f7f86",
        [(head, 38, 158, 4, "left")] + [w for i, y in enumerate(rule) for j in (0, 1) for w in two(ask[2 * i + j], 38, y - 5.6 - 13.4 * j, 3.6)])

# Week: a different question each day
wk = open(f"{OUT}/week.part.txt").read()
if "engrave_d" not in wk:
    wk = wk.replace("rect(40 mm, 175 mm, center: [20 mm,", "rect(85 mm, 175 mm, center: [42.5 mm,").replace("[35 mm, 5 mm]", "[80 mm, 5 mm]").replace("[35 mm, 170 mm]", "[80 mm, 170 mm]").replace('"Dot sight holes"\n', '"Dot sight holes"\n' + DEPTH)
    ask = ["WHAT AM I|KEEN FOR?", "WHAT DID I|NOTICE?", "WHO HELPED,|OR DID I HELP?", "WHAT MADE|ME LAUGH?", "WHAT WENT|RIGHT?", "A MOMENT|TO KEEP", "HOW AM I,|REALLY?"]
    ws = [("WEEK OF", 38, 158, 4, "left")] + [w for i, q in enumerate(ask) for w in two(q, 38, 137 - 20 * i)]
    wk = wk.replace("\n  frame print_bed", engrave(ws) + "\n  frame print_bed")
    open(f"{OUT}/week.part.txt", "w").write(wk)
