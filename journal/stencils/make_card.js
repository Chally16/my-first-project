// A4 landscape, one side: fold in half to A5 and tuck in the back of the journal.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), prompts = require('../prompts');
const face = s => `@font-face{font-family:G;font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync(require.resolve(`@fontsource/eb-garamond/files/eb-garamond-latin-400-${s}.woff2`)).toString('base64')})}`;
const P = 'fill="none" stroke="#94452f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"';
const heart = 'M8 14C2 9 1.5 6.500 1.500 5A3.200 3.200 0 0 1 8 4.200A3.200 3.200 0 0 1 14.500 5C14.500 6.500 14 9 8 14Z', star = 'M8 1.500l1.900 4.300 4.600.4-3.500 3.100 1.100 4.600L8 11.500l-4.100 2.400L5 9.300 1.500 6.200l4.600-.4Z';
const icons = [[`<path d="${heart}"/>`, 'What mattered this week?'], ['<circle cx="8" cy="8" r="2.6"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.400 1.400M11.600 11.600L13 13M3 13l1.400-1.400M11.600 4.400L13 3"/>', 'What am I grateful for?'],
  ['<circle cx="8" cy="4.500" r="2.500"/><path d="M2.500 14.500a5.500 5.500 0 0 1 11 0Z"/>', 'When was I the person I want to be? When wasn’t I?'], ['<path d="M8 14.500V2M4 6l4-4 4 4"/>', 'Did I move towards my change?'],
  ['<path d="M1.500 8H14M10 4l4 4-4 4"/>', 'One thing I’ll do next week'], [`<path d="${star}"/>`, 'If I only remember one thing']];
const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const html = `<!doctype html><meta charset=utf-8><style>${face('normal')}${face('italic')}@page{size:297mm 210mm;margin:0}*{box-sizing:border-box}
body{margin:0;width:297mm;height:210mm;display:grid;grid-template-columns:1fr 1fr;font:10.5pt/1.3 G;color:#2b2522}section{padding:13mm 12mm;height:210mm;overflow:hidden}section+section{border-left:.2mm dashed #c4bab2}
h1{font-weight:400;font-size:21pt;margin:0 0 3mm;line-height:1}h2{font:italic 13pt G;color:#94452f;margin:4.500mm 0 1.200mm}p{margin:0}ul{margin:0;padding:0;list-style:none}
.i{display:flex;gap:3mm;align-items:center;margin:1.300mm 0}.i svg{width:6mm;height:6mm;flex:none}ol{columns:2;column-gap:7mm;margin:0;padding:0;list-style:none;font-size:9.400pt;line-height:1.180}ol li{break-inside:avoid;padding-left:5.500mm;text-indent:-5.500mm;margin-bottom:1.550mm}ol b{font-weight:400;color:#94452f;display:inline-block;width:5.500mm;text-indent:0}</style>
<section><h1>Journal key</h1><h2>Each day: two lines</h2><p>What’s worth remembering? Fill the circles for mood.</p>
<h2>Each week: Reflect</h2>${icons.map(([d, t]) => `<div class="i"><svg viewBox="0 0 16 16" ${P}>${d}</svg>${t}</div>`).join('')}
<h2>Quiet page</h2><p>Empty your head into the box. Then breathe, and write below it.</p>
<h2>Each month</h2>${list(['The one thing from last month', 'One change, and why it matters', 'After I ___, I will ___', 'On a bad day, the tiny version is ___', 'Month end: what went well, what was hard, what changed'])}
<h2>Every three months</h2>${list(['Reread. Keep, adjust or drop each change', 'How am I different from three months ago?'])}
<h2>Start of the year</h2>${list(['Who I want to be, and my three values', 'What I want to change, and what I’m done with'])}</section>
<section><h1>A question for each week</h1><ol>${prompts.map((p, i) => `<li><b>${i + 1}</b>${p}</li>`).join('')}</ol></section>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1123, height: 794 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => [...document.querySelectorAll('section')].map(s => [s.scrollHeight - s.clientHeight, s.scrollWidth - s.clientWidth])); if (over.flat().some(v => v > 0)) throw Error('overflow ' + over);
  await p.pdf({ path: path.join(__dirname, 'key-card-a4.pdf'), preferCSSPageSize: true, printBackground: true }); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
