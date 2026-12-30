// Builds the journal as an array of A5 SVG pages. Units are mm.
const PROMPTS = require('./prompts');
const YEAR = 2027, W = 148, H = 210, INNER = 19, OUTER = 14, CW = 115, BOTTOM = 185, RULE = 7;
const INK = '#2b2522', SOFT = '#776c65', LINE = '#c4bab2', ACCENT = '#94452f';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['M','T','W','T','F','S','S'];
const DAY = 864e5, utc = (m, d) => new Date(Date.UTC(YEAR, m, d));
const dow = d => (d.getUTCDay() + 6) % 7; // Monday = 0
const len = m => utc(m + 1, 0).getUTCDate();
const esc = s => String(s).replace(/&/g, '&amp;');

const text = (x, y, s, size, o = {}) => s === '' ? '' :
  `<text x="${x}" y="${y}" font-size="${size}" fill="${o.fill || INK}"${o.i ? ' font-style="italic"' : ''}${o.a ? ` text-anchor="${o.a}"` : ''}>${esc(s)}</text>`;
const hline = (x1, x2, y, c = LINE, w = 0.2) => `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${w}"/>`;
const ring = (x, y, r = 1.45) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${SOFT}" stroke-width=".2"/>`;
const rules = (x, y1, y2) => { let s = ''; for (let y = y1; y <= y2 + .01; y += RULE) s += hline(x, x + CW, y); return s; };
const dots = (x, y1, y2) => { let s = ''; for (let y = y1; y <= y2 + .01; y += 5)
  s += `<line x1="${x}" x2="${x + CW + .01}" y1="${y}" y2="${y}" stroke="#a3978e" stroke-width=".42" stroke-linecap="round" stroke-dasharray="0 5"/>`; return s; };
const title = (x, s, sub) => text(x, 26, s, 9.5) + (sub ? text(x, 35, sub, 4.7, { i: 1, fill: ACCENT }) : '');
const label = (x, y, s) => text(x, y, s, 4.7, { i: 1, fill: ACCENT });
// Evenly stacked "heading + ruled lines" blocks that end on the bottom rule.
const blocks = (x, names, n, bottom = BOTTOM) => names.map((name, i) => {
  const last = bottom - (names.length - 1 - i) * (n + 1) * RULE;
  return label(x, last - n * RULE + 1.5, name) + rules(x, last - (n - 1) * RULE, last);
}).join('');

const WEEKDAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
// Sundays, plus the last day of the year, carry a reflection prompt.
const prompted = [];
for (let d = utc(0, 1); d <= utc(11, 31); d = new Date(+d + DAY)) if (dow(d) === 6 || +d === +utc(11, 31)) prompted.push(+d);
const promptFor = d => PROMPTS[prompted.indexOf(+d)] || '';

function calendar(m, x, y, cw, rh, size, head) {
  let s = DAYS.map((d, i) => text(x + cw * (i + .5), y, d, head, { a: 'middle', fill: i > 4 ? ACCENT : SOFT })).join('');
  const off = dow(utc(m, 1));
  for (let d = 1; d <= len(m); d++) { const c = off + d - 1;
    s += text(x + cw * (c % 7 + .5), +(y + rh * (Math.floor(c / 7) + 1)).toFixed(2), d, size, { a: 'middle', fill: c % 7 > 4 ? ACCENT : INK }); }
  return s;
}

function build() {
  const pages = [];
  const add = (kind, draw, foot = '', meta = {}) => {
    const n = pages.length + 1, recto = n % 2 === 1, x = recto ? INNER : OUTER;
    let s = draw(x);
    if (foot !== null) s += recto
      ? text(x + CW, 198, n, 3.9, { a: 'end', fill: SOFT }) + text(x, 198, foot, 3.9, { i: 1, fill: SOFT })
      : text(x, 198, n, 3.9, { fill: SOFT }) + text(x + CW, 198, foot, 3.9, { i: 1, a: 'end', fill: SOFT });
    pages.push({ n, kind, x, svg: s, ...meta });
  };

  add('cover', x => text(x - 2, 78, YEAR, 59, { fill: ACCENT }) + text(x, 95, 'Reflections, thoughts & ideas', 7.4, { i: 1 })
    + label(x, 178, 'Belongs to') + hline(x, x + CW, BOTTOM), null);
  add('year', x => title(x, YEAR) + MONTHS.map((name, m) => {
    const cx = x + (m % 3) * 40, cy = 42 + Math.floor(m / 3) * 38;
    return text(cx + .9, cy, name, 4.7, { i: 1, fill: ACCENT }) + calendar(m, cx, cy + 6, 5, 4.1, 3.1, 2.8);
  }).join(''));
  add('lookback', x => title(x, 'Looking back at 2026') + blocks(x, ['Moments I want to remember', 'What I learned', 'What I’m leaving behind', 'What I’m bringing with me'], 4));
  const goal = (x, k, top) => text(x, top, k, 15, { fill: ACCENT }) + hline(x + 12, x + CW, top)
    + ['Why it matters', 'First step', 'I’ll know it’s done when'].map((l, i) => label(x, top + 14 + i * 19, l) + hline(x + 45, x + CW, top + 14 + i * 19) + hline(x, x + CW, top + 21 + i * 19)).join('');
  add('goals', x => title(x, 'Goals for the year') + goal(x, 1, 45) + goal(x, 2, 126));
  add('goals', x => goal(x, 3, 45) + goal(x, 4, 126));

  MONTHS.forEach((name, m) => {
    add('month', x => text(name[0] === 'J' ? x + 3 : x - 1, 42, name, 25, { fill: ACCENT }) + calendar(m, x, 60, CW / 7, 11, 6, 4.2)
      + label(x, 151.5, 'This month I want to') + rules(x, 164, BOTTOM), '', { month: m });
    add('habits', x => {
      let s = text(x, 26, 'Habits', 6.2, { i: 1, fill: ACCENT }); const cx = i => x + 19 + 12 * (i + .5), rh = 4.7, y0 = 42;
      for (let i = 0; i <= 8; i++) s += `<line x1="${x + 19 + 12 * i}" x2="${x + 19 + 12 * i}" y1="14" y2="40" stroke="${LINE}" stroke-width=".2"/>`;
      for (let d = 1; d <= len(m); d++) { const y = +(y0 + rh * (d - .5)).toFixed(2), w = dow(utc(m, d)), f = w > 4 ? ACCENT : INK;
        s += text(x + 6, y + 1.2, d, 3.9, { a: 'end', fill: f }) + text(x + 11, y + 1.2, DAYS[w], 3.3, { a: 'middle', fill: w > 4 ? ACCENT : SOFT });
        for (let i = 0; i < 8; i++) s += ring(cx(i), y);
        if (w === 6 && d < len(m)) s += hline(x, x + CW, +(y0 + rh * d).toFixed(2)); }
      return s;
    }, name, { month: m });
    for (let k = 1; k <= len(m); k++) { const d = utc(m, k), w = dow(d), nx = x => x + (k > 9 ? 18 : 10.5);
      add('day', x => text(x - .5, 28, k, 17, { fill: ACCENT }) + text(nx(x), 28, WEEKDAYS[w], 7.4)
        + (promptFor(d) && label(x, 38, promptFor(d))) + rules(x, 45, 164)
        + label(x, 176.5, 'Grateful for') + hline(x + 25, x + CW, 178) + hline(x, x + CW, BOTTOM), name, { date: d.toISOString().slice(0, 10), prompt: promptFor(d) }); }
    // One or two dotted pages, so the ideas and review pages always face each other.
    for (let i = 0; i < (len(m) % 2 ? 1 : 2); i++)
      add('thoughts', x => text(x, 26, 'Thoughts & ideas', 6.2, { i: 1, fill: ACCENT }) + dots(x, 35, BOTTOM), name);
    add('ideas', x => title(x, 'Ideas worth keeping') + [0, 1, 2].map(i => { const t = 45 + i * 49;
      return text(x, t, i + 1, 9.5, { fill: ACCENT }) + hline(x + 8, x + CW, t) + rules(x, t + 7, t + 28) + label(x, t + 35, 'Next step') + hline(x + 20, x + CW, t + 35); }).join(''), name);
    add('review', x => title(x, `${name} in review`) + blocks(x, ['What went well', 'What was hard', 'What I learned', m < 11 ? `What I’m taking into ${MONTHS[m + 1]}` : 'What I’m taking into the new year'], 4), name);
    if (m % 3 === 2) {
      const q = `${MONTHS[m - 2]} to ${name}`;
      add('quarter', x => title(x, q, 'How the goals are going') + [1, 2, 3, 4].map(k => { const t = 52 + (k - 1) * 35;
        return text(x, t, k, 9.5, { fill: ACCENT }) + hline(x + 8, x + 76, t) + [0, 1, 2, 3, 4].map(i => ring(x + 86 + i * 6.8, t - 1.8, 1.9)).join('') + rules(x, t + 7, t + 21); }).join(''), q);
      add('quarter', x => blocks(x, ['Keep doing', 'Do differently', 'Stop', m < 11 ? 'Focus for the next three months' : 'Focus for the start of 2028'], 4), q);
    }
  });
  add('yearreview', x => title(x, 'The year in review') + blocks(x, ['The best of it', 'The hardest part', 'What changed in me', 'People who mattered'], 4), 'Year in review');
  add('yearreview', x => label(x, 26, 'A letter to myself, to open at the end of 2028') + rules(x, 38, BOTTOM), 'Year in review');
  for (let i = 0; i < 2; i++) add('index', x => (i ? '' : title(x, 'Pages to return to')) + label(x, 37, 'Page') + label(x + 18, 37, 'What’s there') + rules(x, 45, BOTTOM)
    + `<line x1="${x + 14}" x2="${x + 14}" y1="33" y2="${BOTTOM}" stroke="${LINE}" stroke-width=".2"/>`);
  while (pages.length % 16 !== 15) add('notes', x => rules(x, 24, BOTTOM));
  add('back', () => text(W / 2, 108, YEAR, 9.5, { a: 'middle', fill: ACCENT }), null);
  return pages;
}
module.exports = { build, W, H, INNER, OUTER, CW, YEAR, MONTHS };
