/* Label check for the m / b play (ch.6 › הסבר): step to several lines and save the graph of each,
   to see that "1", m and (0, b) never sit on a line or on each other. Output: labels-<kind>.png */
import { phone, desktop, open, OUT } from './lib.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const kind = process.argv[2] || 'desktop';
const { b: br, page } = kind === 'phone' ? await phone() : await desktop();
await open(page, '6. משוואת y=mx+b');
await page.locator('.sub-tab', { hasText: 'הסבר' }).click(); await page.waitForTimeout(300);
const read = async () => { const t = (await page.locator('.lfp-eq').first().innerText()).replace(/\s+/g, ''); return t; };
const step = (i, plus) => page.locator('.lfp-step').nth(i).locator('.lfp-sb').nth(plus ? 1 : 0).click();
let m = 2, b = -3;
const targets = [[-1, -3], [1, 0], [-1, 4], [1, -6], [-2, 4], [3, -5]];
const files = [];
for (const [tm, tb] of targets) {
  while (b < tb) { await step(1, true); b++; } while (b > tb) { await step(1, false); b--; }
  while (m < tm) { await step(0, true); m++; } while (m > tm) { await step(0, false); m--; }
  await page.waitForTimeout(120);
  const g = page.locator('.lfp-graph').first(); await g.scrollIntoViewIfNeeded();
  const f = `${OUT}lbl-${kind}-${tm}_${tb}.png`; await g.screenshot({ path: f }); files.push(f);
  console.log(tm, tb, await read());
}
await br.close();
console.log(files.join('\n'));
