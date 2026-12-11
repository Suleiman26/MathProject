/* Real-finger checks of every drag / tap part on a 375 px phone (Chromium + CDP touch events):
   the value changes, the page does NOT scroll while dragging a handle, and DOES scroll when the finger starts
   on an empty part of the graph. Also measures, in CSS px on the phone: handle hit size, axis-number size,
   label sizes, mini-graph number size, and lists labels that overlap a line / an axis number.
   node design/improve2/linear-function/e2e/touch.mjs [prefix] */
import { touchPhone, fingerDrag, open, shot } from './lib.mjs';
const PRE = process.argv[2] || 'before';
const { b, page, cdp } = await touchPhone();
const CELL = 21.25, PAD = 30;
const toSvg = (x, y) => [PAD + (x + 8) * CELL, PAD + (8 - y) * CELL];
const out = {}; const log = (...a) => console.log(...a);
const T = (k, ok, info = '') => { out[k] = ok; log(ok ? '  ✓' : '  ✗', k, info); };
async function at(svgLoc, x, y) { const r = await svgLoc.boundingBox(); const [sx, sy] = toSvg(x, y); return [r.x + sx * r.width / 400, r.y + sy * r.height / 400, r.width / 400]; }
async function center(svgLoc) { await svgLoc.evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(250); }
const sy = () => page.evaluate(() => Math.round(window.scrollY));
/** font sizes (CSS px, as drawn) of the texts inside an svg */
const sizes = (svgLoc) => svgLoc.evaluate((svg) => { const k = svg.getBoundingClientRect().width / 400; const f = {}; svg.querySelectorAll('text').forEach((t) => { const s = +(parseFloat(t.getAttribute('font-size')) * k).toFixed(1); f[s] = (f[s] || 0) + 1; }); return { scale: +k.toFixed(3), fonts: f }; });
/** labels (text with a halo) that overlap an axis-number text or cross a drawn line */
const clashes = (svgLoc) => svgLoc.evaluate((svg) => {
  const R = (e) => e.getBoundingClientRect();
  const texts = [...svg.querySelectorAll('text')];
  const nums = texts.filter((t) => /^[−-]?\d$/.test(t.textContent) && t.getAttribute('fill') === '#475569');
  const lbls = texts.filter((t) => !nums.includes(t) && /[A-Za-zΔ(]/.test(t.textContent) && t.textContent.length > 1);
  const ov = (a, c) => !(a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top);
  const res = [];
  for (const l of lbls) { const a = R(l); for (const n of nums) if (ov(a, R(n))) res.push(`"${l.textContent}" on axis number "${n.textContent}"`); }
  for (let i = 0; i < lbls.length; i++) for (let j = i + 1; j < lbls.length; j++) if (ov(R(lbls[i]), R(lbls[j]))) res.push(`"${lbls[i].textContent}" on "${lbls[j].textContent}"`);
  // axis lines: the two thick #134e4a lines
  const axes = [...svg.querySelectorAll('line')].filter((l) => l.getAttribute('stroke') === '#134e4a' && +l.getAttribute('stroke-width') >= 2);
  for (const l of lbls) { const a = R(l); for (const ax of axes) { const c = R(ax); const pad = 1; if (ov({ left: a.left + pad, right: a.right - pad, top: a.top + pad, bottom: a.bottom - pad }, c)) res.push(`"${l.textContent}" on an axis`); } }
  return res;
});

try {
  /* ch.0 — drag the point */
  await open(page, '0. מערכת הצירים');
  let svg = page.locator('.lf-drag svg').first(); await center(svg);
  let s0 = await sy(); let [x0, y0] = await at(svg, 4, 3); let [x1, y1] = await at(svg, -3, -2);
  await fingerDrag(cdp, x0, y0, x1, y1);
  let rd = (await page.locator('.lf-readout .lf-eq').innerText()).replace(/\s+/g, '');
  T('ch0 finger drags the point to (−3, −2)', rd.includes('(−3,−2)'), rd);
  T('ch0 page still while dragging', (await sy()) === s0, `${s0} → ${await sy()}`);
  s0 = await sy(); [x0, y0] = await at(svg, 6, -6);
  await fingerDrag(cdp, x0, y0, x0, y0 + 120);
  T('ch0 finger on empty grid scrolls the page', (await sy()) < s0 - 40, `${s0} → ${await sy()}`);
  log('  ch0 sizes', JSON.stringify(await sizes(svg)));
  const hit0 = await page.locator('.lf-handle circle').first().evaluate((c) => c.getBoundingClientRect().width);
  log('  ch0 handle hit diameter (css px)', hit0.toFixed(1));

  /* ch.4 — the "try it" graph */
  await open(page, '4. קו ישר ושיפוע');
  for (const [i, n] of [[1, 'demo2'], [0, 'demo1']]) { const g = page.locator('.svg-wrap svg').nth(i); const c = await clashes(g); log(`  ch4 ${n} clashes:`, c.length ? c.join(' | ') : 'none'); }
  svg = page.locator('.lfp-graph svg').first(); await center(svg);
  log('  ch4 play clashes at start:', (await clashes(svg)).join(' | ') || 'none');
  log('  ch4 sizes', JSON.stringify(await sizes(svg)));
  const hitA = await page.locator('.lfp-h').first().locator('circle').first().evaluate((c) => c.getBoundingClientRect().width);
  log('  ch4 handle hit diameter (css px)', hitA.toFixed(1));
  await page.locator('.lfp').first().screenshot({ path: new URL(`../${PRE}-touch-ch4-start.png`, import.meta.url).pathname });
  s0 = await sy(); [x0, y0] = await at(svg, 2, 5); [x1, y1] = await at(svg, 5, -1);
  await fingerDrag(cdp, x0, y0, x1, y1);
  let eq = await page.locator('.lfp-eq').first().getAttribute('data-eq');
  T('ch4 finger drags B to (5, −1)', eq === '0/1,-1/1', eq);
  T('ch4 page still while dragging B', (await sy()) === s0, `${s0} → ${await sy()}`);
  // drag the line itself 2 up: (finger on the line at x = −4: y = −1 + 0·… ) — the line is now y = −1 (A(−2,−1), B(5,−1))
  s0 = await sy(); [x0, y0] = await at(svg, -5, -1); [x1, y1] = await at(svg, -5, 1);
  await fingerDrag(cdp, x0, y0, x1, y1);
  eq = await page.locator('.lfp-eq').first().getAttribute('data-eq');
  T('ch4 finger drags the whole line 2 up', eq === '0/1,1/1', eq);
  T('ch4 page still while dragging the line', (await sy()) === s0);
  s0 = await sy(); [x0, y0] = await at(svg, 6, -6);
  await fingerDrag(cdp, x0, y0, x0, y0 + 120);
  T('ch4 finger on empty grid scrolls the page', (await sy()) < s0 - 40, `${s0} → ${await sy()}`);

  /* ch.6 › הסבר — m and b */
  await open(page, '6. משוואת y=mx+b');
  await page.locator('.sub-tab', { hasText: 'הסבר' }).click(); await page.waitForTimeout(300);
  svg = page.locator('.lfp-graph svg').first(); await center(svg);
  log('  ch6 demo clashes:', (await clashes(page.locator('.svg-wrap svg').nth(0))).join(' | ') || 'none');
  log('  ch6 play clashes at start:', (await clashes(svg)).join(' | ') || 'none');
  await page.locator('.lfp').first().screenshot({ path: new URL(`../${PRE}-touch-ch6-start.png`, import.meta.url).pathname });
  const eq6 = async () => (await page.locator('.lfp-eq').first().innerText()).replace(/\s+/g, '');
  s0 = await sy(); [x0, y0] = await at(svg, 0, -3); [x1, y1] = await at(svg, 0, 2);
  await fingerDrag(cdp, x0, y0, x1, y1);
  T('ch6 finger drags b to 2', (await eq6()) === 'y=2x+2', await eq6());
  T('ch6 page still while dragging b', (await sy()) === s0);
  [x0, y0] = await at(svg, 2, 6); [x1, y1] = await at(svg, 2, 0);
  await fingerDrag(cdp, x0, y0, x1, y1);
  T('ch6 finger drags the slope point: m = −1', (await eq6()) === 'y=−x+2', await eq6());
  // the slope point at (2, b + 2m): can a finger hit it when it sits on the y-axis numbers' row? try m = 0
  await page.locator('.lfp').first().screenshot({ path: new URL(`../${PRE}-touch-ch6-after.png`, import.meta.url).pathname });

  /* ch.6 › משוואה וגרף — the small graphs */
  await open(page, '6. משוואת y=mx+b');
  await page.locator('.sub-tab', { hasText: 'משוואה וגרף' }).click(); await page.waitForTimeout(300);
  const mini = await page.locator('.lgp-mini').first().evaluate((svg) => { const k = svg.getBoundingClientRect().width / 170; const t = [...svg.querySelectorAll('text')]; return { width: +svg.getBoundingClientRect().width.toFixed(0), number: +(9 * k).toFixed(1), axisLetter: +(10 * k).toFixed(1), cell: +(15 * k).toFixed(1) }; });
  log('  mini graph (css px):', JSON.stringify(mini));
  await page.locator('.lgp-grid').screenshot({ path: new URL(`../${PRE}-touch-pick.png`, import.meta.url).pathname });
} catch (e) { log('ERROR', e.message.slice(0, 300)); await shot(page, `${PRE}-touch-error`); }
finally { await b.close(); }
log(JSON.stringify(out));
