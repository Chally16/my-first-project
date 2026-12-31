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

{ const f = t => [74 + 45 * S(TAU * 2.5 * t), 184 - 138 * t], pts = Array.from({ length: 3001 }, (_, i) => f(i / 3000)), L = [0];
  pts.forEach((p, i) => i && L.push(L[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])));
  const st = Array.from({ length: 52 }, (_, i) => pts[L.findIndex(l => l >= L.at(-1) * i / 51 - 1e-6)]);
  const ring = (R, a, c) => 'M' + Array.from({ length: 61 }, (_, i) => { const q = TAU * i / 72 + a, r = R * (1 + .1 * S(2 * q + c) + .07 * S(3 * q + 2 * c)); return `${n(1.15 * r * K(q))} ${n(.8 * r * S(q))}`; }).join('L');
  const spot = [0, 1, 2, 3, 4].map(k => [k % 2 ? 113 : 35, 184 - 138 * (k + .5) / 5]), hills = spot.map(([x, y], k) => G(x, y, [16, 13, 10].map((r, j) => P(ring(r, k * 1.3 + j * 1.9, k * 1.3), 'stroke-width=".4"')).join(''))).join('');
  const road = P('M' + pts.filter((_, i) => i % 10 === 0).map(p => p.map(n).join(' ')).join('L'), 'stroke-width=".5"'), dots = c => st.map((p, i) => C(...p, 2.3, `fill="${c(i)}"`)).join(''), paper = '#fffdf8';
  const words = ['the long|drive', 'new|job', 'cold|swims', '', ''];
  list.push(['trail', 'The year as a trail', hills + road + dots(() => paper), '', title('2027') + dots(i => i < 31 ? COL[[2, 1, 2, 3, 0, 2, 4, 1, 3, 2][(i * 7 + (i / 10 | 0)) % 10]] : paper) + spot.map(([x, y], i) => T(x, y + (words[i].includes('|') ? -.6 : 1.5), words[i], 4.6, M)).join('')]); }

{ const pip = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  const w = ['Fix the thing I keep stepping over', 'Ring a mate instead of texting', 'Phone in a drawer until morning', 'Cook dinner over a fire', 'Walk until I’m properly lost', 'Say yes to the next invitation']; let s = '', t = title('An empty evening? Roll.', 30);
  w.forEach((x, i) => { const y = 44 + 25 * i; s += B(18, y, 15, 15, 3) + pip[i].map(([a, b]) => C(25.5 + 4 * a, y + 7.5 + 4 * b, 1.1)).join('') + H(40, y + 13, 90); t += T(41, y + 10.8, x, 5.4); });
  list.push(['dice', 'Roll for it', s, [0, 2, 5].map(i => B(18, 44 + 25 * i, 15, 15, 3, F([OC, 0, SA, 0, 0, TE][i]) + ' opacity=".75"')).join(''), t]); }

{ const w = [['Body', 6], ['Work', 7], ['Money', 4], ['Mates', 3], ['Family', 8], ['Head', 5], ['Home', 6], ['Fun', 2]]; let s = '', u = '', t = title('Dashboard, January', 28);
  w.forEach(([q, v], i) => { const x = 43 + 62 * (i % 2), y = 66 + 40 * (i / 2 | 0), at = (r, k) => { const a = Math.PI * (1 - k / 10); return `${n(x + r * K(a))} ${n(y - r * S(a))}`; }, c = v < 4 ? TE : v < 6 ? OC : SA;
    s += P(`M${at(21, 0)}A21 21 0 0 1 ${at(21, 10)}`) + Array.from({ length: 11 }, (_, k) => P(`M${at(k % 5 ? 18.5 : 16.5, k)}L${at(21, k)}`)).join('') + C(x, y, 2.2) + H(x - 21, y + 11, 42);
    u += P(`M${at(21, 0)}A21 21 0 0 1 ${at(21, v)}L${at(15.5, v)}A15.5 15.5 0 0 0 ${at(15.5, 0)}Z`, F(c) + ' opacity=".7"'); t += P(`M${x} ${y}L${at(14.5, v)}`, 'stroke-width="1.1"') + C(x, y, 2.2, 'fill="#2b2d2f"') + T(x, y + 9.3, `${q}  ${v}`, 6, M); });
  list.push(['dashboard', 'Dashboard', s, u, t]); }

{ const o = [74, 90], tick = Array.from({ length: 32 }, (_, i) => { const a = TAU * i / 32, r = i % 8 ? i % 4 ? 37 : 35 : 33; return P(`M${n(r * S(a))} ${n(r * K(a))}L${n(40 * S(a))} ${n(40 * K(a))}`); }).join('');
  const s = G(...o, C(0, 0, 40) + tick + [0, 90, 180, 270].map(a => G(0, 0, P('M0-31L6-6L0 0L-6-6Z M0-31V0'), a)).join('') + [45, 135, 225, 315].map(a => G(0, 0, P('M5.480-11.840L0-24L-5.480-11.840'), a)).join('')) + [164, 177, 190].map(y => H(18, y, 112)).join('');
  const u = G(...o, [0, 90, 180, 270].map(a => G(0, 0, P('M0-31L6-6L0 0Z', F(a ? SL : TE)), a)).join(''));
  list.push(['compass', 'Compass', s, u, title('What I steer by', 24) + T(74, 45, 'HONEST', 7, M) + T(74, 142, 'PRESENT', 7, M) + T(117, 92, 'STEADY', 7) + T(31, 92, 'BRAVE', 7, E) + T(19, 162, 'Off course when: I say yes to keep the peace', 5.6) + T(19, 175, 'Back on course: say it straight, say it early', 5.6) + T(19, 188, 'This month: the talk with Dad', 5.6)]); }

{ const w = ['Buy timber, 90 × 45 pine', 'Cut legs and rails', 'Glue and screw the frame', 'Fit the top and the vice', 'Oil it. Two coats']; let s = B(14, 34, 120, 78) + B(14, 118, 64, 14) + B(78, 118, 28, 14) + B(106, 118, 28, 14), t = title('Built, not bought', 26);
  w.forEach((x, i) => { const y = 146 + 11.500 * i; s += B(14, y - 6, 6, 6, 1) + H(25, y, 109); t += T(26, y - 1.500, x, 5.800) + (i < 3 ? P(`M15 ${y - 3.200}l1.800 2 3.800-5.500`, `stroke="${TE}" stroke-width=".9"`) : ''); });
  t += T(17, 127.500, 'Garage workbench', 7) + T(92, 127.300, '6 Feb', 6, M) + T(120, 127.300, '$140', 6, M);
  const u = B(14, 34, 120, 78, 0, F('#31475a')) + `<g stroke="#e8eef2" stroke-width=".6">` + B(36, 60, 76, 6) + B(41, 66, 6, 34) + B(101, 66, 6, 34) + B(47, 86, 54, 5) + P('M36 50V56M112 50V56M36 53H112M39 51.500L36 53L39 54.500M109 51.500L112 53L109 54.500M120 60V100M118 60H122M118 100H122', 'stroke-width=".35"') + `</g>`;
  list.push(['project', 'Project sheet', s, u, t + T(74, 48.500, '1500', 5, M + ' style="fill:#e8eef2"') + T(123, 82, '900', 5, 'style="fill:#e8eef2"')]); }

{ const w = [['5 km run', '31:40', '28:55', 1], ['Push-ups in one go', '12', '25', 1], ['Nights in a tent', '4', '3', 0], ['Books finished', '2', '6', 1], ['Weeks off the drink', '3', '9', 1], ['Things I built', '0', '2', 1], ['Times I rang Dad', '20', '', 0]]; let s = B(14, 42, 120, 128), u = '', t = title('Me v last year', 32) + T(89, 52.500, '2026', 7, M) + T(119, 52.500, '2027', 7, M);
  s += P('M74 42V170M104 42V170'); w.forEach(([q, a, b, x], i) => { const y = 58 + 16 * i; s += P(`M14 ${y}H134`); if (x) u += B(104, y, 30, 16, 0, F(SA) + ' opacity=".55"'); t += T(18, y + 10.200, q, 6) + T(89, y + 10.500, a, 7, M) + T(119, y + 10.500, b, 7, M); });
  list.push(['scoreboard', 'Me v last year', s, u, t]); }

{ const g = 'M-10-20H10L7.500 20H-7.500Z', w = [['Dan', 'fishing trip'], ['Matt', 'new baby'], ['Chris', 'call back'], ['Old boss', 'Tuesday'], ['Tom', ''], ['My brother', ''], ['Steve', ''], ['Next door', '']]; let s = '', u = '', t = title('Overdue a beer (or a coffee)', 34);
  w.forEach(([q, z], i) => { const x = 28 + 30.700 * (i % 4), y = 74 + 68 * (i / 4 | 0); s += G(x, y, P(g) + P('M-9.700-13H9.700')) + H(x - 12.500, y + 32, 25) + H(x - 12.500, y + 41, 25); if (i < 3) u += G(x, y, P('M-9.700-13H9.700L7.500 20H-7.500Z', F(OC)) + P('M-10-20H10L9.700-13H-9.700Z', F('#f3ead6'))); t += T(x, y + 30.300, q, 6, M) + T(x, y + 39.300, z, 5.200, M); });
  list.push(['mates', 'Overdue a beer', s, u, t]); }

{ const y = [37, 91, 145], s = y.map(v => B(24, v, 100, 42) + H(24, v + 49.5, 100)).join('');
  const u = B(24, 37, 100, 42, 0, F('#ecd9bd')) + C(88, 62, 9, F(TE)) + B(24, 62, 100, 17, 0, F(SL)) + P('M78 66h20M82 69.500h12M85 73h6', 'stroke="#ecd9bd" stroke-width=".8"') + P('M24 62L40 52L52 58L62 62Z', F('#4c5a60'))
    + B(24, 91, 100, 42, 0, F('#3e4a55')) + [[24, 14, 24], [38, 20, 33], [58, 12, 20], [84, 18, 30], [102, 22, 23]].map(([x, w, h]) => B(x, 133 - h, w, h, 0, F('#2b343c'))).join('') + [[43, 106], [50, 113], [89, 109], [95, 117], [108, 116], [28, 116]].map(([x, v]) => B(x, v, 3, 4, 0, F(OC))).join('') + P(Array.from({ length: 34 }, (_, i) => `M${n(27 + i * 37 % 95)} ${n(94 + i * 13 % 32)}l-1 4`).join(''), 'stroke="#8fa3b0" stroke-width=".3"')
    + B(24, 145, 100, 42, 0, F('#e6ddcf')) + B(24, 174, 100, 13, 0, F('#a98563')) + B(62, 149, 24, 17, 0, F('#cfdcd9')) + P('M74 149V166M62 157.500H86', 'stroke="#fffdf8" stroke-width="1"') + [[50, 1], [98, -1]].map(([x, d]) => G(x, 174, P('M-6-8H6V-4C6-1 3 0 0 0S-6-1-6-4Z', F(TE)) + P(`M${-6 * d}-7a2.500 2.500 0 0 ${d > 0 ? 0 : 1} 0 5`, `stroke="${TE}" stroke-width="1"`))).join('');
  list.push(['scenes', 'Three scenes', s, u, title('This week, as a film') + T(25, 84.8, 'Drove out for no reason. Best hour of the week.', 5) + T(25, 138.8, 'Missed the bus. Walked. Didn’t mind.', 5) + T(25, 192.8, 'Two cups again.', 5)]); }

{ let s = [42, 36, 30, 24].map((r, i) => C(74, 82, r, i ? 'stroke-width=".35"' : '')).join('') + C(74, 82, 14) + C(74, 82, 1.5), t = title('Soundtrack') + T(74, 77, 'SIDE A', 4, M + ' class="r"') + T(74, 90, '2027', 4.6, M);
  const m = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), w = ['the road-trip one', 'first dance, their wedding', 'kitchen, too loud', 'what the busker played', 'rain on the tent', 'Dad’s old record', 'gig in the tiny pub'];
  m.forEach((q, i) => { const x = i < 6 ? 14 : 78, y = 144 + 10 * (i % 6); s += H(x, y, 56); t += T(x, y - 1.6, q, 4.2, `class="r" style="fill:${TE}"`); if (w[i]) t += T(x + 9, y - 1.6, w[i], 4.7); });
  list.push(['soundtrack', 'Soundtrack of the year', s, C(74, 82, 42, F('#33302e')) + C(74, 82, 14, F('#dba48c')), t + [36, 30, 24].map(r => C(74, 82, r, 'stroke="#77706b" stroke-width=".35"')).join('')]); }

const page = (x, a, b, c) => { let d = ''; for (let j = 5; j < 210; j += 5) for (let i = 4; i < 148; i += 5) d += `<circle cx="${i}" cy="${j}" r=".25"/>`; return `<g transform="translate(${x} 18)">${B(0, 0, 148, 210, 1.5, 'fill="#fffdf8" stroke="none"')}<g fill="#c3bdb3" stroke="none">${d}</g>${a}${b}${c}</g>`; };
const css = `<style>${face('normal', 600)}${face('italic', 400)}body{margin:0}svg{display:block;width:100%}text{font-family:G;font-style:italic;fill:#2b2d2f;stroke:none}.r{font-style:normal;font-weight:600}</style>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1312, height: 960 }, deviceScaleFactor: 2 });
  for (const [i, [k, name, s, u, t]] of list.entries()) {
    await p.setContent(`${css}<svg viewBox="0 0 328 240" fill="none" stroke="#2b2d2f" stroke-width=".65" stroke-linecap="round" stroke-linejoin="round">${B(0, 0, 328, 240, 0, F('#c9ccc9'))}${T(12, 12.5, name, 8.5, 'class="r"')}${T(316, 12.5, 'filled in', 6, E)}${page(12, '', s, '')}${page(168, u || '', u === null ? '' : s, t)}</svg>`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(__dirname, `${i + 1}-${k}.png`) }); }
  await b.close(); })();
