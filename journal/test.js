const assert = require('assert'), fs = require('fs'), path = require('path');
const { PDFDocument } = require('pdf-lib');
const { build, weeks } = require('./pages'), { cutStack, signatures } = require('./build'), prompts = require('./prompts');
(async () => {
  const pages = build(), N = pages.length;
  assert.equal(N % 16, 0);
  // Every date of 2027 appears once, in order, in Monday-to-Sunday weeks.
  const wk = pages.filter(p => p.kind === 'week').map(p => p.week);
  assert.deepEqual(wk, weeks());
  assert(wk.every(w => w.days.length === 7 && w.days[0].getUTCDay() === 1));
  assert.deepEqual(wk.flatMap(w => w.days.map(d => d.toISOString().slice(0, 10))).filter(d => d.startsWith('2027')),
    Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)));
  assert.equal(new Set(prompts).size, prompts.length);
  assert.deepEqual(pages.filter(p => p.prompt).map(p => p.prompt), prompts);
  // Nothing is ruled below the footer line or above the top margin.
  for (const p of pages) for (const [, y] of p.svg.matchAll(/ y1="([\d.]+)"/g)) assert(y >= 14 && y <= 185.1, `p${p.n} y=${y}`);
  // Spreads open on a left-hand page.
  for (const p of pages) if (['month', 'week', 'thoughts', 'moments'].includes(p.kind)) assert.equal(p.n % 2, 0, `p${p.n}`);
  // Imposition: each page once, and each leaf has consecutive pages back to back.
  for (const f of [cutStack, signatures]) { const s = f(N);
    assert.deepEqual(s.flat().sort((a, b) => a - b), pages.map(p => p.n));
    for (let i = 0; i < s.length; i += 2) for (const [a, b] of [[s[i][0], s[i + 1][1]], [s[i][1], s[i + 1][0]]]) assert(Math.abs(a - b) === 1 && Math.min(a, b) % 2 === 1); }
  for (const [f, n, w] of [['a5', N, 148], ['a4-cut-and-stack', N / 2, 297], ['a4-folded-signatures', N / 2, 297]]) {
    const d = await PDFDocument.load(fs.readFileSync(path.join(__dirname, 'pdf', `journal-2027-${f}.pdf`)));
    assert.equal(d.getPageCount(), n, f);
    for (const p of d.getPages()) { assert(Math.abs(p.getWidth() / 72 * 25.4 - w) < .5, f); assert(Math.abs(p.getHeight() / 72 * 25.4 - 210) < .5, f); } }
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
