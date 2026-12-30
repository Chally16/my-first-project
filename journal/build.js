const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');
const { build, W, H, INNER, OUTER, CW } = require('./pages');
// Edits made in the web version, saved here as settings.json.
const SETTINGS = path.join(__dirname, 'settings.json');
const settings = fs.existsSync(SETTINGS) ? JSON.parse(fs.readFileSync(SETTINGS)) : {};
const OUT = path.join(__dirname, 'pdf'), MM = 72 / 25.4;

const face = style => { const f = fs.readFileSync(require.resolve(`@fontsource/eb-garamond/files/eb-garamond-latin-400-${style}.woff2`));
  return `@font-face{font-family:G;font-style:${style};src:url(data:font/woff2;base64,${f.toString('base64')})}`; };

// Two A5 pages on each side of landscape A4. Print double-sided, flip on short edge.
const cutStack = n => Array.from({ length: n / 4 }, (_, i) => { const a = 2 * i + 1, b = n / 2 + a; return [[a, b], [b + 1, a + 1]]; }).flat();
const signatures = (n, size = 16) => { const out = [];
  for (let s = 0; s < n; s += size) for (let i = 0; i < size / 4; i++) { const lo = s + 2 * i + 1, hi = s + size - 2 * i; out.push([hi, lo], [lo + 1, hi - 1]); }
  return out; };

async function impose(bytes, sides, file) {
  const src = await PDFDocument.load(bytes), doc = await PDFDocument.create();
  const emb = await doc.embedPages(src.getPages());
  for (const [l, r] of sides) { const p = doc.addPage([297 * MM, 210 * MM]);
    [l, r].forEach((n, i) => p.drawPage(emb[n - 1], { x: (i * 148.5 + .25) * MM, y: 0, width: W * MM, height: H * MM })); }
  fs.writeFileSync(path.join(OUT, file), await doc.save());
}

async function main() {
  const pages = build(settings);
  const html = `<!doctype html><meta charset=utf-8><title>2027 journal</title><style>${face('normal')}${face('italic')}
    @page{size:${W}mm ${H}mm;margin:0}body{margin:0}svg{display:block;width:${W}mm;height:${H}mm;break-after:page;break-inside:avoid}svg:last-child{break-after:auto}
    text{font-family:G;font-variant-numeric:oldstyle-nums}</style>` + pages.map(p => `<svg data-n="${p.n}" data-x="${p.x}" viewBox="0 0 ${W} ${H}">${p.svg}</svg>`).join('');
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.setContent(html); await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(cw => [...document.querySelectorAll('svg')].flatMap(s => { const x = +s.dataset.x;
    return [...s.querySelectorAll('text')].filter(t => { const b = t.getBBox(); return b.x < x - 2.5 || b.x + b.width > x + cw + .5; }).map(t => `p${s.dataset.n}: ${t.textContent}`); }), CW);
  if (over.length) throw new Error('Text outside margins:\n' + over.join('\n'));
  const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: false });
  await browser.close();
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'journal-2027-a5.pdf'), bytes);
  await impose(bytes, cutStack(pages.length), 'journal-2027-a4-cut-and-stack.pdf');
  await impose(bytes, signatures(pages.length), 'journal-2027-a4-folded-signatures.pdf');
  console.log(pages.length, 'pages');
}
module.exports = { settings, cutStack, signatures };
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
