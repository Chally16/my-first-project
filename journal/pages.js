// Builds the journal as an array of A5 SVG pages. Units are mm.
// Runs in Node (PDF build) and in the browser (web/index.html).
(() => {
const NODE = typeof module !== 'undefined';
const PROMPTS = NODE ? require('./prompts') : self.JOURNAL_PROMPTS;
const YEAR = 2027, W = 148, H = 210, INNER = 19, OUTER = 14, CW = 115, BOTTOM = 185, RULE = 7;
const INK = '#2b2522', SOFT = '#776c65', LINE = '#c4bab2';
const DEFAULTS = { accent: '#94452f', dayLines: 2, mood: true, thoughts: 'lined', ideas: 'dotted', spacing: 7,
  think: true, monthEnd: true, quarter: true, lists: true, keepers: true, index: true, words: [] };
let ACCENT, cfg, words, kind, fields;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['M','T','W','T','F','S','S'];
const DAY = 864e5, utc = (m, d) => new Date(Date.UTC(YEAR, m, d));
const dow = d => (d.getUTCDay() + 6) % 7; // Monday = 0
const len = m => utc(m + 1, 0).getUTCDate();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Editable wording. The key is page kind + default text, so one edit changes every page of that kind.
const T = (tpl, vars = {}, k = `${kind}|${tpl}`) => {
  const raw = words.has(k) ? words.get(k) : tpl;
  if (!fields.some(f => f.k === k)) fields.push({ k, tpl, raw, vars: Object.keys(vars) });
  return { k, s: raw.replace(/\{(\w+)\}/g, (m, v) => vars[v] ?? m) };
};
const raw = s => ({ s: String(s) });
const word = s => typeof s === 'string' ? T(s) : s;

const text = (x, y, v, size, o = {}) => { const { s, k } = typeof v === 'object' ? v : raw(v);
  return s === '' ? '' : `<text${k ? ` data-k="${esc(k)}"` : ''} x="${x}" y="${y}" font-size="${size}" fill="${o.fill || INK}"${o.i ? ' font-style="italic"' : ''}${o.a ? ` text-anchor="${o.a}"` : ''}>${esc(s)}</text>`; };
const hline = (x1, x2, y, c = LINE, w = 0.2) => `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${w}"/>`;
const ring = (x, y, r = 1.45) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${SOFT}" stroke-width=".2"/>`;
const rules = (x, y1, y2) => { let s = ''; for (let y = y1; y <= y2 + .01; y += RULE) s += hline(x, x + CW, y); return s; };
const dots = (x, y1, y2) => { let s = ''; for (let y = y1; y <= y2 + .01; y += 5)
  s += `<line x1="${x}" x2="${x + CW + .01}" y1="${y}" y2="${y}" stroke="#a3978e" stroke-width=".42" stroke-linecap="round" stroke-dasharray="0 5"/>`; return s; };
const mood = (x, y) => !cfg.mood ? '' : [0, 1, 2, 3, 4].map(i => ring(+(x + i * 3.6).toFixed(2), y, 1.3)).join('');
const title = (x, s, sub) => text(x, 26, word(s), 9.5) + (sub ? text(x, 35, word(sub), 4.7, { i: 1, fill: ACCENT }) : '');
const small = (x, s) => text(x, 26, word(s), 6.2, { i: 1, fill: ACCENT });
const label = (x, y, s) => text(x, y, word(s), 4.7, { i: 1, fill: ACCENT });
// A whole page of writing space.
const lined = (x, y) => { let s = ''; for (; y <= BOTTOM + .01; y += cfg.spacing) s += hline(x, x + CW, y); return s; };
const space = (x, style) => style === 'lined' ? lined(x, 38) : style === 'dotted' ? dots(x, 35, BOTTOM) : '';
// Evenly stacked "heading + ruled lines" blocks that end on the bottom rule.
const blocks = (x, names, n, bottom = BOTTOM) => names.map((name, i) => {
  const last = bottom - (names.length - 1 - i) * (n + 1) * RULE;
  return label(x, last - n * RULE + 1.5, name) + rules(x, last - (n - 1) * RULE, last);
}).join('');

const SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// Monday-to-Sunday weeks touching the year. A week belongs to the month of its Thursday.
function weeks() {
  const out = [];
  for (let d = new Date(utc(0, 1) - dow(utc(0, 1)) * DAY); d <= utc(11, 31); d = new Date(+d + 7 * DAY)) {
    const days = SHORT.map((_, i) => new Date(+d + i * DAY)), end = days[6], thu = days[3];
    const a = d.getUTCDate(), b = end.getUTCDate(), ma = MONTHS[d.getUTCMonth()], mb = MONTHS[end.getUTCMonth()];
    out.push({ days, month: thu.getUTCFullYear() < YEAR ? 0 : thu.getUTCMonth(), name: ma === mb ? `${a}–${b} ${mb}` : `${a} ${ma} – ${b} ${mb}` });
  }
  return out;
}

function calendar(m, x, y, cw, rh, size, head) {
  let s = DAYS.map((d, i) => text(x + cw * (i + .5), y, d, head, { a: 'middle', fill: i > 4 ? ACCENT : SOFT })).join('');
  const off = dow(utc(m, 1));
  for (let d = 1; d <= len(m); d++) { const c = off + d - 1;
    s += text(x + cw * (c % 7 + .5), +(y + rh * (Math.floor(c / 7) + 1)).toFixed(2), d, size, { a: 'middle', fill: c % 7 > 4 ? ACCENT : INK }); }
  return s;
}

function build(settings = {}) {
  cfg = { ...DEFAULTS, ...settings };
  if (!/^#[0-9a-f]{6}$/i.test(cfg.accent)) cfg.accent = DEFAULTS.accent;
  if (![6, 7, 8].includes(cfg.spacing)) cfg.spacing = DEFAULTS.spacing;
  ACCENT = cfg.accent; words = new Map(cfg.words.map(([k, v]) => [String(k), String(v)]));
  const pages = [], seen = {};
  const add = (name, draw, foot = '', meta = {}) => {
    kind = name; fields = []; seen[kind] = (seen[kind] || 0) + 1;
    const n = pages.length + 1, recto = n % 2 === 1, x = recto ? INNER : OUTER;
    let s = draw(x);
    if (foot !== null) s += recto
      ? text(x + CW, 198, n, 3.9, { a: 'end', fill: SOFT }) + text(x, 198, foot, 3.9, { i: 1, fill: SOFT })
      : text(x, 198, n, 3.9, { fill: SOFT }) + text(x + CW, 198, foot, 3.9, { i: 1, a: 'end', fill: SOFT });
    pages.push({ n, kind, id: `${kind}-${seen[kind]}`, x, svg: s, fields, foot, ...meta });
  };

  add('cover', x => text(x - 2, 78, YEAR, 59, { fill: ACCENT }) + text(x, 95, T('Reflections, thoughts & ideas'), 7.4, { i: 1 })
    + label(x, 178, 'Belongs to') + hline(x, x + CW, BOTTOM), null);
  add('year', x => title(x, raw(YEAR)) + MONTHS.map((name, m) => {
    const cx = x + (m % 3) * 40, cy = 42 + Math.floor(m / 3) * 38;
    return text(cx + .9, cy, name, 4.7, { i: 1, fill: ACCENT }) + calendar(m, cx, cy + 6, 5, 4.1, 3.1, 2.8);
  }).join(''));
  add('lookback', x => title(x, 'Looking back at 2026') + blocks(x, ['Moments I want to remember', 'What I learned', 'What I’m leaving behind', 'What I’m bringing with me'], 4));
  add('vision', x => title(x, 'The life I want') + blocks(x, ['Who I want to be', 'What I want to change', 'What I’m done with', 'What a good ordinary day looks like'], 4));
  add('vision', x => title(x, 'Goals for the year') + [1, 2, 3].map(k => { const t = 45 + (k - 1) * 52.5;
    return text(x, t, k, 13, { fill: ACCENT }) + hline(x + 12, x + CW, t) + label(x, t + 12.5, 'Why it matters') + hline(x + 30, x + CW, t + 14) + hline(x, x + CW, t + 21)
      + label(x, t + 26.5, 'First step') + hline(x + 30, x + CW, t + 28) + hline(x, x + CW, t + 35); }).join(''));

  const wk = weeks();
  MONTHS.forEach((name, m) => {
    add('month', x => text(name[0] === 'J' ? x + 3 : x - 1, 42, name, 25, { fill: ACCENT }) + calendar(m, x, 60, CW / 7, 11, 6, 4.2)
      + label(x, 151.5, 'Looking forward to') + rules(x, 164, BOTTOM));
    add('change', x => {
      // Left: three daily habits. Right: the plan for the month's one change.
      let s = small(x, 'Habits');
      const rh = 4.7, y0 = 42, hw = 53;
      for (let i = 0; i < 4; i++) s += `<line x1="${x + 20 + 11 * i}" x2="${x + 20 + 11 * i}" y1="14" y2="40" stroke="${LINE}" stroke-width=".2"/>`;
      for (let d = 1; d <= len(m); d++) { const y = +(y0 + rh * (d - .5)).toFixed(2), w = dow(utc(m, d)), we = w > 4;
        s += text(x + 6, y + 1.2, d, 3.9, { a: 'end', fill: we ? ACCENT : INK }) + text(x + 11, y + 1.2, DAYS[w], 3.3, { a: 'middle', fill: we ? ACCENT : SOFT });
        for (let i = 0; i < 3; i++) s += ring(x + 25.5 + 11 * i, y);
        if (w === 6 && d < len(m)) s += hline(x, x + hw, +(y0 + rh * d).toFixed(2)); }
      const rx = x + 63;
      s += text(rx, 26, T('One change this month'), 5.6, { i: 1, fill: ACCENT });
      s += [38, 45, 52].map(y => hline(rx, x + CW, y)).join('');
      ['Why it matters', 'First step', 'When it gets hard, I’ll', 'I’ll know it’s working when'].forEach((l, i) => { const t = 66 + i * 31.5;
        s += label(rx, t - 1, l); for (let k = 1; k <= 3; k++) s += hline(rx, x + CW, t + k * 7); });
      return s;
    }, name);
    wk.filter(w => w.month === m).forEach(w => {
      const i = wk.indexOf(w), prompt = PROMPTS[i];
      add('week', x => title(x, raw(w.name), 'What’s worth remembering?')
        + (cfg.mood ? text(x + CW - 25.5, 35, T('Mood: low'), 3.6, { i: 1, a: 'end', fill: SOFT }) + mood(x + CW - 23, 34) + text(x + CW, 35, T('high'), 3.6, { i: 1, a: 'end', fill: SOFT }) : '')
        + w.days.map((d, i) => { const t = 45 + i * 21, c = i > 4 ? ACCENT : INK;
          return text(x, t + 5, d.getUTCDate(), 8.5, { fill: c }) + text(x + 10, t + 5, SHORT[i], 4.7, { i: 1, fill: i > 4 ? ACCENT : SOFT }) + mood(x + 1.3, t + 10.5)
            + ({ 1: [5], 3: [1, 7, 13] }[cfg.dayLines] || [5, 12]).map(y => hline(x + 24, x + CW, t + y)).join(''); }).join(''), name, { week: w });
      add('reflect', x => { let k = 0, s = small(x, 'The week in total');
        for (const [l, n] of [['What mattered', 4], ['What I learned', 2], ['Grateful for', 2], ['Did I move towards my change?', 2], ['One thing I’ll do next week', 1], [T(prompt, {}, `prompt|${i}`), 5]]) {
          s += label(x, 38 + 7 * k - 1, l); for (let i = 1; i <= n; i++) s += hline(x, x + CW, 38 + 7 * (k + i)); k += n + 1; }
        return s; }, name, { prompt });
      if (cfg.think) {
        add('thoughts', x => small(x, 'Thoughts') + space(x, cfg.thoughts), name);
        add('ideasopen', x => small(x, 'Ideas') + space(x, cfg.ideas), name);
      }
    });
    if (cfg.monthEnd) {
      add('moments', x => title(x, T('The best of {month}', { month: name })) + `<rect x="${x}" y="36" width="${CW}" height="78" fill="none" stroke="${LINE}" stroke-width=".2"/>`
        + label(x + 4, 109.5, 'Photo, ticket or sketch') + rules(x, 129, BOTTOM), name);
      add('review', x => title(x, T('{month} in review', { month: name })) + blocks(x, ['What went well', 'What was hard', 'What changed because of my one change', m < 11 ? T('What I’m taking into {next}', { next: MONTHS[m + 1] }) : 'What I’m taking into the new year'], 4), name);
    }
    if (cfg.quarter && m % 3 === 2) {
      const q = `${MONTHS[m - 2]} to ${name}`;
      add('quarter', x => title(x, raw(q), 'Reread the last three months. Did each change stick?') + [0, 1, 2].map(k => { const t = 52 + k * 49;
        return label(x, t, raw(MONTHS[m - 2 + k])) + hline(x + 24, x + CW, t)
          + ['Keep', 'Adjust', 'Drop'].map((l, i) => ring(x + 26 + i * 24, t + 7.7, 1.6) + text(x + 30 + i * 24, t + 9, T(l), 4.4)).join('') + rules(x, t + 18, t + 32); }).join(''), q);
      add('now', x => title(x, 'Where I am now') + blocks(x, ['How I’m different from three months ago', 'How the year’s goals are going', 'What I need to stop', m < 11 ? 'Focus for the next three months' : 'Focus for the start of 2028'], 4), q);
    }
  });
  add('yearreview', x => title(x, 'The year in review') + blocks(x, ['What I’ll remember', 'The hardest part', 'How my life has changed', 'People who mattered'], 4), 'Year in review');
  add('yearreview', x => label(x, 26, 'A letter to myself, to open at the end of 2028') + lined(x, 38), 'Year in review');
  if (cfg.lists) for (const l of ['Books', 'Films & shows', 'Places', 'People', 'Words worth keeping', 'Things to try']) add('list', x => title(x, l) + lined(x, 38), 'Lists');
  if (cfg.keepers) for (let g = 0; g < 4; g++) add('keepers', x => (g ? '' : title(x, 'Ideas worth keeping')) + [0, 1, 2].map(i => { const t = 45 + i * 49;
    return text(x, t, g * 3 + i + 1, 9.5, { fill: ACCENT }) + hline(x + 11, x + CW, t) + rules(x, t + 7, t + 28) + label(x, t + 34, 'Next step') + hline(x + 20, x + CW, t + 35); }).join(''), 'Ideas worth keeping');
  if (cfg.index) for (let i = 0; i < 2; i++) add('index', x => (i ? '' : title(x, 'Pages to return to')) + label(x, 37, 'Page') + label(x + 18, 37, 'What’s there') + rules(x, 45, BOTTOM)
    + `<line x1="${x + 14}" x2="${x + 14}" y1="33" y2="${BOTTOM}" stroke="${LINE}" stroke-width=".2"/>`);
  while (pages.length % 16 !== 15) add('notes', x => lined(x, 24));
  add('back', () => text(W / 2, 108, YEAR, 9.5, { a: 'middle', fill: ACCENT }), null);
  return pages;
}
const api = { build, weeks, DEFAULTS, W, H, INNER, OUTER, CW, YEAR, MONTHS };
if (NODE) module.exports = api; else self.Journal = api;
})();
