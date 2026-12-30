const assert = require('assert'), fs = require('fs'), path = require('path');
const { PDFDocument } = require('pdf-lib');
const { build, weeks } = require('./pages'), { cutStack, signatures } = require('./build'), prompts = require('./prompts');
(async () => {
  const pages = build(), N = pages.length, wk = weeks();
  assert.equal(N % 16, 0);
  // Every date of 2027 is covered exactly once by consecutive Monday-to-Sunday weeks.
  const seen = new Set();
  for (const w of wk) { assert.equal(w.start.getUTCDay(), 1);
    for (let i = 0; i < 7; i++) { const d = new Date(+w.start + i * 864e5).toISOString().slice(0, 10); if (d.startsWith('2027')) { assert(!seen.has(d)); seen.add(d); } } }
  assert.equal(seen.size, 365);
  assert.equal(prompts.length, wk.length); assert.equal(new Set(prompts).size, prompts.length);
  assert.equal(pages.filter(p => p.kind === 'week').length, wk.length);
  // Spreads open on a left-hand page.
  for (const p of pages) if (['week', 'month', 'ideas'].includes(p.kind)) assert.equal(p.n % 2, 0, `p${p.n}`);
  // Known weekdays: 1 Jan 2027 is a Friday, 31 Dec 2027 a Friday.
  assert.equal(new Date('2027-01-01').getUTCDay(), 5); assert.equal(wk[0].name, '28 December – 3 January');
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
