// Concept pictures of the extra stencils: what each one draws, and the same page filled in. Units are mm.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const face = s => `@font-face{font-family:G;font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(require.resolve(`@fontsource/eb-garamond/files/eb-garamond-latin-400-${s}.woff2`)).toString('base64')})}`;
const [TE, OC, SA, SL, PL] = ['#b9694d', '#cda257', '#8a9c7e', '#6d8a99', '#86606f'], COL = [TE, OC, SA, SL, PL], TAU = Math.PI * 2, S = Math.sin, K = Math.cos;
const n = v => +v.toFixed(2), F = c => `fill="${c}" stroke="none"`, M = 'text-anchor="middle"', E = 'text-anchor="end"';
const P = (d, o = '') => `<path d="${d}" ${o}/>`, C = (x, y, r, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" ${o}/>`;
const B = (x, y, w, h, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${o}/>`, H = (x, y, w) => P(`M${x} ${y}h${w}`, 'stroke-width=".35"');
const G = (x, y, s, a = 0, k = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${k})">${s}</g>`;
const T = (x, y, s, z = 5, o = '') => s.split('|').map((l, i) => `<text x="${x}" y="${n(y + i * z * 1.1)}" font-size="${z}" ${o}>${l}</text>`).join('');
const title = (s, y = 27) => T(74, y, s, 9.5, M + ' class="r"');
const list = [];

{ const f = t => [74 + 45 * S(TAU * 2.5 * t), 184 - 138 * t], pts = Array.from({ length: 3001 }, (_, i) => f(i / 3000)), L = [0];
  pts.forEach((p, i) => i && L.push(L[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])));
  const st = Array.from({ length: 52 }, (_, i) => pts[L.findIndex(l => l >= L.at(-1) * i / 51 - 1e-6)]);
  const ring = (R, a, c) => 'M' + Array.from({ length: 61 }, (_, i) => { const q = TAU * i / 72 + a, r = R * (1 + .1 * S(2 * q + c) + .07 * S(3 * q + 2 * c)); return `${n(1.15 * r * K(q))} ${n(.8 * r * S(q))}`; }).join('L');
  const spot = [0, 1, 2, 3, 4].map(k => [k % 2 ? 113 : 35, 184 - 138 * (k + .5) / 5]), hills = spot.map(([x, y], k) => G(x, y, [16, 13, 10].map((r, j) => P(ring(r, k * 1.3 + j * 1.9, k * 1.3), 'stroke-width=".4"')).join(''))).join('');
  const road = P('M' + pts.filter((_, i) => i % 10 === 0).map(p => p.map(n).join(' ')).join('L'), 'stroke-width=".5"'), dots = c => st.map((p, i) => C(...p, 2.3, `fill="${c(i)}"`)).join(''), paper = '#fffdf8';
  const words = ['the long|drive', 'new|job', 'winter|swims', '', ''];
  list.push(['trail', 'The year as a trail', hills + road + dots(() => paper), '', title('2027') + dots(i => i < 31 ? COL[[2, 1, 2, 3, 0, 2, 4, 1, 3, 2][(i * 7 + (i / 10 | 0)) % 10]] : paper) + spot.map(([x, y], i) => T(x, y + (words[i].includes('|') ? -.6 : 1.5), words[i], 4.6, M)).join('')]); }

{ const pip = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  const w = ['Dinner somewhere I can’t pronounce', 'Ring someone instead of texting', 'Phone in a drawer until morning', 'Cook from the oldest book I own', 'Walk until I’m properly lost', 'Say yes to the next invitation']; let s = '', t = title('An empty evening? Roll.', 30);
  w.forEach((x, i) => { const y = 44 + 25 * i; s += B(18, y, 15, 15, 3) + pip[i].map(([a, b]) => C(25.5 + 4 * a, y + 7.5 + 4 * b, 1.1)).join('') + H(40, y + 13, 90); t += T(41, y + 10.8, x, 5.4); });
  list.push(['dice', 'Roll for it', s, [0, 2, 5].map(i => B(18, 44 + 25 * i, 15, 15, 3, F([OC, 0, SA, 0, 0, TE][i]) + ' opacity=".75"')).join(''), t]); }

{ const w = ['Swim before|work', 'A gig, alone', 'Oysters', 'Sleep under|canvas', 'Finish the|big novel', 'Host a long|lunch', 'A day with|no plan', 'Last-minute|weekend away', 'Learn one|good cocktail', 'Watch the|sun come up', 'Fix the thing|I keep avoiding', 'Drive a road|I don’t know', 'Write a real|letter', 'Dance at|a wedding', 'See an old|film on a|big screen', 'Tell someone|what they|mean to me'], done = [0, 2, 5, 6, 9, 11, 14]; let s = '', u = '', t = title('Summer', 34);
  w.forEach((x, i) => { const X = 18 + 28 * (i % 4), Y = 48 + 28 * (i / 4 | 0), l = x.split('|').length; s += B(X, Y, 28, 28); if (done.includes(i)) u += B(X, Y, 28, 28, 0, F(COL[i % 5]) + ' opacity=".42"'); t += T(X + 14, Y + 15.4 - (l - 1) * 2.4, x, 4.4, M); });
  list.push(['season', 'Sixteen for the season', s, u, t]); }

{ const seat = [[74, 64], [61, 82], [61, 105], [61, 128], [74, 146], [87, 128], [87, 105], [87, 82]], pl = o => seat.map(([x, y]) => C(x, y, 7.2, o)).join('');
  const s = B(49, 53, 50, 104, 22) + pl('') + seat.map(([x, y]) => C(x, y, 4.6, 'stroke-width=".35"')).join('') + H(18, 178, 112) + H(18, 191, 112);
  const t = title('Long lunch, March') + T(74, 48, 'Mum', 5.2, M) + T(74, 165, 'me', 5.2, M) + T(45, 81, 'Sam|quit, finally', 4.9, E) + T(45, 104, 'Alex|brought the fig tart', 4.9, E) + T(45, 127, 'Jo|leaving in May', 4.9, E) + T(103, 81, 'Dad|the boat story, again', 4.9) + T(103, 104, 'Kit|six weeks sober', 4.9) + T(103, 127, 'empty chair', 4.9) + T(19, 176.3, 'We talked about: whether anyone ever feels ready', 5) + T(19, 189.3, 'Worth keeping: nobody looked at a phone for four hours', 5);
  list.push(['table', 'Who was at the table', s, B(49, 53, 50, 104, 22, F(OC) + ' opacity=".28"') + pl(F('#fffdf8')), t]); }

{ const wine = 'M-9-20C-10-6-7 2 0 2S10-6 9-20Z M0 2V17M-7 17H7', tum = 'M-10-13H10L8 16H-8Z', cup = 'M-11-7H9V4C9 11 4 15-1 15S-11 11-11 4Z M9-3H12A4 4 0 0 1 12 6H9 M-14 19H13';
  const liq = [P('M-9.300-10C-9-2-5 2 0 2S9-2 9.300-10Z', F(PL)), P('M-9.100 0H9.100L8 16H-8Z', F(OC)), P('M-11-3H9V4C9 11 4 15-1 15S-11 11-11 4Z', F(TE))], W = [['Pinot noir, Tasmania', 'cherry, smoke, wet leaves', 'the night the power went out', 4], ['Smoky whisky, one ice cube', 'salt and burnt orange', 'Dad’s birthday', 5], ['Flat white, corner café', 'good. The view was better', 'reading, for once', 3]]; let s = '', u = '', t = title('Tasting notes');
  [wine, tum, cup].forEach((d, i) => { const y = 62 + 50 * i; s += G(33, y, P(d)) + [0, 1, 2].map(j => H(58, y - 11 + 10 * j, 72)).join('') + [0, 1, 2, 3, 4].map(j => C(61 + 7 * j, y + 17, 2)).join(''); u += G(33, y, liq[i]) + [0, 1, 2, 3, 4].map(j => j < W[i][3] ? C(61 + 7 * j, y + 17, 2, F('#2f2b28')) : '').join(''); t += [0, 1, 2].map(j => T(59, y - 12.6 + 10 * j, W[i][j], 5.2)).join(''); });
  list.push(['tasting', 'Tasting notes', s, u, t]); }

{ const y = [37, 91, 145], s = y.map(v => B(24, v, 100, 42) + H(24, v + 49.5, 100)).join('');
  const u = B(24, 37, 100, 42, 0, F('#ecd9bd')) + C(88, 62, 9, F(TE)) + B(24, 62, 100, 17, 0, F(SL)) + P('M78 66h20M82 69.500h12M85 73h6', 'stroke="#ecd9bd" stroke-width=".8"') + P('M24 62L40 52L52 58L62 62Z', F('#4c5a60'))
    + B(24, 91, 100, 42, 0, F('#3e4a55')) + [[24, 14, 24], [38, 20, 33], [58, 12, 20], [84, 18, 30], [102, 22, 23]].map(([x, w, h]) => B(x, 133 - h, w, h, 0, F('#2b343c'))).join('') + [[43, 106], [50, 113], [89, 109], [95, 117], [108, 116], [28, 116]].map(([x, v]) => B(x, v, 3, 4, 0, F(OC))).join('') + P(Array.from({ length: 34 }, (_, i) => `M${n(27 + i * 37 % 95)} ${n(94 + i * 13 % 32)}l-1 4`).join(''), 'stroke="#8fa3b0" stroke-width=".3"')
    + B(24, 145, 100, 42, 0, F('#e6ddcf')) + B(24, 174, 100, 13, 0, F('#a98563')) + B(62, 149, 24, 17, 0, F('#cfdcd9')) + P('M74 149V166M62 157.500H86', 'stroke="#fffdf8" stroke-width="1"') + [[50, 1], [98, -1]].map(([x, d]) => G(x, 174, P('M-6-8H6V-4C6-1 3 0 0 0S-6-1-6-4Z', F(TE)) + P(`M${-6 * d}-7a2.500 2.500 0 0 ${d > 0 ? 0 : 1} 0 5`, `stroke="${TE}" stroke-width="1"`))).join('');
  list.push(['scenes', 'Three scenes', s, u, title('This week, as a film') + T(25, 84.8, 'Drove out for no reason. Best hour of the week.', 5) + T(25, 138.8, 'Missed the bus. Walked. Didn’t mind.', 5) + T(25, 192.8, 'Two cups again.', 5)]); }

{ const leaf = 'M0 0C10-8 28-8 42 0C28 8 10 8 0 0Z', X = y => 74 + 5 * S((y - 40) / 24), w = ['first swim', 'paid it off', 'slept in', 'Jo’s news', 'the garden', 'said no', 'long call', 'clear scan', 'new boots', 'finished it']; let s = P('M' + Array.from({ length: 80 }, (_, i) => { const y = 196 - 2 * i; return `${n(X(y))} ${y}`; }).join('L')), u = '', t = title('Good things', 24);
  for (let i = 0; i < 16; i++) { const R = i % 2, y = 186 - 8.6 * i, a = R ? -24 : 24, k = 1.12 - .02 * i; s += G(X(y), y, P(R ? leaf : leaf.replace(/-?[\d.]+(?=[ -][\d-])/g, v => v), 0 || '').replace('<path', R ? '<path' : '<path transform="scale(-1 1)"'), a, n(k)); if (i < 10) { u += G(X(y), y, P(leaf, F(COL[(i * 3) % 5]) + ' opacity=".5"').replace('<path', R ? '<path' : '<path transform="scale(-1 1)"'), a, n(k)); t += G(X(y), y, T(R ? 21 : -21, 1.5, w[i], 5, M), a, n(k)); } }
  list.push(['branch', 'A leaf for every good thing', s, u, t]); }

{ let s = [42, 36, 30, 24].map((r, i) => C(74, 82, r, i ? 'stroke-width=".35"' : '')).join('') + C(74, 82, 14) + C(74, 82, 1.5), t = title('Soundtrack') + T(74, 77, 'SIDE A', 4, M + ' class="r"') + T(74, 90, '2027', 4.6, M);
  const m = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), w = ['the road-trip one', 'first dance, their wedding', 'kitchen, too loud', 'what the busker played', 'rain on the tent', 'Dad’s old record', 'gig in the tiny pub'];
  m.forEach((q, i) => { const x = i < 6 ? 14 : 78, y = 144 + 10 * (i % 6); s += H(x, y, 56); t += T(x, y - 1.6, q, 4.2, `class="r" style="fill:${TE}"`); if (w[i]) t += T(x + 9, y - 1.6, w[i], 4.7); });
  list.push(['soundtrack', 'Soundtrack of the year', s, C(74, 82, 42, F('#33302e')) + C(74, 82, 14, F('#dba48c')), t + [36, 30, 24].map(r => C(74, 82, r, 'stroke="#77706b" stroke-width=".35"')).join('')]); }

{ const gear = (r, k, o) => 'M' + Array.from({ length: k * 4 }, (_, i) => { const q = r + (i % 4 < 2 ? o : 0), a = TAU * i / (k * 4); return `${n(q * K(a))} ${n(q * S(a))}`; }).join('L') + 'Z', holes = (R, k) => Array.from({ length: k }, (_, i) => { const r = R * (.25 + .55 * i / (k - 1)); return C(r * K(i * 1.9), r * S(i * 1.9), 1.1); }).join(''), g = 'stroke-width=".45"';
  const s = G(74, 88, P(gear(49, 96, -1.6), g) + B(-58, -58, 116, 116, 7) + G(0, 19.2, P(gear(28, 56, 1.5), g) + holes(28, 9))) + G(42, 176, P(gear(17, 36, 1.5), g) + holes(17, 6)) + G(100, 176, P(gear(22, 45, 1.5), g) + holes(22, 7));
  const sp = (r, d, k, c) => { const gcd = (a, b) => b ? gcd(b, a % b) : a, R = 96, p = []; for (let i = 0; i <= r / gcd(R, r) * 180; i++) { const a = TAU * i / 180, q = (R - r) / r * a; p.push(`${n(k * ((R - r) * K(a) + d * K(q)))} ${n(k * ((R - r) * S(a) - d * S(q)))}`); } return P('M' + p.join('L') + 'Z', `stroke="${c}" stroke-width=".35"`); };
  list.push(['spinner', 'Slow patterns', s, null, title('Ten quiet minutes') + G(74, 92, sp(56, 48, .58, SL) + sp(56, 34, .58, SA) + sp(56, 20, .58, OC)) + G(42, 174, sp(36, 28, .27, PL) + sp(36, 14, .27, TE)) + G(106, 174, sp(45, 36, .27, '#4c5a60') + sp(45, 20, .27, OC))]); }

const page = (x, a, b, c) => { let d = ''; for (let j = 5; j < 210; j += 5) for (let i = 4; i < 148; i += 5) d += `<circle cx="${i}" cy="${j}" r=".25"/>`; return `<g transform="translate(${x} 18)">${B(0, 0, 148, 210, 1.5, 'fill="#fffdf8" stroke="none"')}<g fill="#c3bdb3" stroke="none">${d}</g>${a}${b}${c}</g>`; };
const css = `<style>${face('normal')}${face('italic')}body{margin:0}svg{display:block;width:100%}text{font-family:G;font-style:italic;fill:#2f2b28;stroke:none}.r{font-style:normal}</style>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1312, height: 960 }, deviceScaleFactor: 2 });
  for (const [i, [k, name, s, u, t]] of list.entries()) {
    await p.setContent(`${css}<svg viewBox="0 0 328 240" fill="none" stroke="#2f2b28" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round">${B(0, 0, 328, 240, 0, F('#d9d3c9'))}${T(12, 12.5, name, 8.5, 'class="r"')}${T(316, 12.5, 'filled in', 6, E)}${page(12, '', s, '')}${page(168, u || '', u === null ? '' : s, t)}</svg>`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(__dirname, `${i + 1}-${k}.png`) }); }
  await b.close(); })();
