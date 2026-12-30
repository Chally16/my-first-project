const assert = require('assert'), fs = require('fs'), path = require('path');
const { PDFDocument } = require('pdf-lib');
const { build } = require('./pages'), { cutStack, signatures } = require('./build'), prompts = require('./prompts');
(async () => {
  const pages = build(), N = pages.length;
  assert.equal(N % 16, 0);
  // Every date of 2027 has one page, in order.
  const days = pages.filter(p => p.kind === 'day');
  assert.deepEqual(days.map(p => p.date), Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)));
  for (const p of days) assert(p.svg.includes(`>${new Date(p.date).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })}<`), p.date);
  // Every prompt is used once, in order.
  assert.equal(new Set(prompts).size, prompts.length);
  assert.deepEqual(days.map(p => p.prompt).filter(Boolean), prompts);
  // Spreads open on a left-hand page.
  for (const p of pages) if (['month', 'ideas'].includes(p.kind)) assert.equal(p.n % 2, 0, `p${p.n}`);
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
