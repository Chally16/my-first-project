// Concept pictures of the extra stencils: what each one draws, and the same page filled in. Units are mm.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const face = (s, w) => `@font-face{font-family:G;font-style:${s};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(require.resolve(`@fontsource/barlow-condensed/files/barlow-condensed-latin-${w}-${s}.woff2`)).toString('base64')})}`;
const [TE, OC, SA, SL, PL] = ['#b4532f', '#c8923a', '#6f7f56', '#48697f', '#4a4f55'], COL = [TE, OC, SA, SL, PL], TAU = Math.PI * 2, S = Math.sin, K = Math.cos;
const n = v => +v.toFixed(2), F = c => `fill="${c}" stroke="none"`, M = 'text-anchor="middle"', E = 'text-anchor="end"';
const P = (d, o = '') => `<path d="${d}" ${o}/>`, C = (x, y, r, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" ${o}/>`;
const B = (x, y, w, h, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${o}/>`, H = (x, y, w) => P(`M${x} ${y}h${w}`, 'stroke-width=".35"');
const G = (x, y, s, a = 0, k = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${k})">${s}</g>`;
const T = (x, y, s, z = 5, o = '') => s.split('|').map((l, i) => `<text x="${x}" y="${n(y + i * z * 1.1)}" font-size="${z}" ${o}>${l}</text>`).join('');
const title = (s, y = 27) => T(74, y, s, 9.5, M + ' class="r"');
const list = [];

const W = 'class="r" style="fill:#fffdf8"', paper = '#fffdf8', ink = '#2b2d2f', dotGrid = (x, y, w, h) => { let d = ''; for (let j = 5; j < 210; j += 5) for (let i = 4; i < 148; i += 5) if (i > x && i < x + w && j > y && j < y + h) d += C(i, j, .25, F('#c3bdb3')); return d; };
const mood = [[3, 4, 2, 3, 4, 5, 4], [2, 3, 2, 3, 3, 5, 4], [3, 3, 1, 4, 3, 4, 5], [2, 2, 1, 3, 4, 4, 5]], col = [TE, OC, SL, SA], name = ['MOOD', 'ENERGY', 'SLEEP', 'QUIET HEAD'];
const dy = (r, v) => 45 + 30 * r - 5 * (v - 1), dx = d => 14 + 10 * d;
{ const chart = k => mood.map((m, r) => P('M' + m.slice(0, k).map((v, d) => `${dx(d)} ${dy(r, v)}`).join('L'), `stroke="${col[r]}" stroke-width=".9"`) + m.slice(0, k).map((v, d) => C(dx(d), dy(r, v), 1.5, F(col[r]))).join('')).join('');
  const X = dx(3) - 5, tool = B(X, 17, 60, 128, 4, F('#48697f')) + name.map((q, r) => [1, 2, 3, 4, 5].map(v => C(X + 5, dy(r, v), 1.7, `fill="${v === mood[r][3] ? ink : paper}" stroke="none"`)).join('') + T(X + 12, dy(r, 3) + 2, q, 6.5, W) + T(X + 10, dy(r, 5) + 1.2, '+', 4, W) + T(X + 10, dy(r, 1) + 1.2, '–', 4, W)).join('');
  const L = ['Fixed the gate. Felt good.', 'Long talk with Sam', 'Rough night, short fuse', 'Walked at lunch, helped', 'Said no to overtime', 'Beach. Phone stayed home', 'Did nothing. Needed it'], lines = k => L.slice(0, k).map((x, d) => T(14, 155 + 7.500 * d, 'MTWTFSS'[d], 6, 'class="r"') + T(23, 155 + 7.500 * d, x, 6)).join('');
  list.push(['daily-dots', 'Daily: four dots, one line', chart(3) + lines(3) + tool, null, chart(7) + name.map((q, r) => T(83, dy(r, 3) + 2, q.toLowerCase(), 6)).join('') + lines(7)]); }

{ const q = ['BEST BIT', 'HARD BIT', 'WHAT I LEARNED', 'GRATEFUL FOR', 'NEXT WEEK'], a = ['Beach on Saturday. Phone stayed at home and I|didn’t miss it once.', 'Snapped at Sam on Wednesday. I was tired, not angry.', 'I sleep better when I walk at lunch.', 'Sam laughing it off. The gate finally closing.', 'Walk at lunch three times. Bed by ten on Tuesday.'], y = i => 26 + 33 * i;
  list.push(['sunday-frame', 'Sunday: five windows', B(9, 13, 130, 175, 5, F('#4a4f55')) + q.map((x, i) => B(15, y(i), 118, 22, 2, F(paper)) + dotGrid(15, y(i), 118, 22) + T(16, y(i) - 3, x, 7, W)).join('') + T(18, y(0) + 8, a[0], 6.2), null, a.map((x, i) => T(18, y(i) + 8, x, 6.2)).join('')]); }

{ const q = ['Today I noticed', 'I keep thinking about', 'It felt good when', 'I wish I’d said', 'I’m putting off', 'Right now I need', 'I’d like more of', 'One small win'];
  const say = 'I keep thinking about|the empty block on Hill Road.|What would I build there? A shed first.|Somewhere to make things with the door open|and the radio on.||Might ask who owns it.';
  list.push(['stuck-bookmark', 'Stuck? Finish a sentence', T(14, 34, 'I keep thinking about', 6.6) + B(84, 17, 54, 175, 4, F('#6f7f56')) + C(111, 25, 2.5, F(paper)) + q.map((x, i) => T(90, 45 + 19 * i, x, 5.8, W) + (i ? P(`M90 ${32.500 + 19 * i}H132`, 'stroke="#fffdf8" stroke-width=".3"') : '')).join(''), null, T(14, 34, say, 6.6)]); }

const page = (x, a, b, c) => { let d = ''; for (let j = 5; j < 210; j += 5) for (let i = 4; i < 148; i += 5) d += `<circle cx="${i}" cy="${j}" r=".25"/>`; return `<g transform="translate(${x} 18)">${B(0, 0, 148, 210, 1.5, 'fill="#fffdf8" stroke="none"')}<g fill="#c3bdb3" stroke="none">${d}</g>${a}${b}${c}</g>`; };
const css = `<style>${face('normal', 600)}${face('italic', 400)}body{margin:0}svg{display:block;width:100%}text{font-family:G;font-style:italic;fill:#2b2d2f;stroke:none}.r{font-style:normal;font-weight:600}</style>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1312, height: 960 }, deviceScaleFactor: 2 });
  for (const [i, [k, name, s, u, t]] of list.entries()) {
    await p.setContent(`${css}<svg viewBox="0 0 328 240" fill="none" stroke="#2b2d2f" stroke-width=".65" stroke-linecap="round" stroke-linejoin="round">${B(0, 0, 328, 240, 0, F('#c9ccc9'))}${T(12, 12.5, name, 8.5, 'class="r"')}${T(316, 12.5, 'what stays on the page', 6, E)}${page(12, '', s, '')}${page(168, u || '', u === null ? '' : s, t)}</svg>`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(__dirname, `${i + 1}-${k}.png`) }); }
  await b.close(); })();
