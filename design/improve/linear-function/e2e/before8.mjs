/* BEFORE: reproduce the ch.8 "already in the form" case, + the remaining chapter shots */
import { phone, desktop, open, shot } from './lib.mjs';
for (const mk of [phone, desktop]) {
  const { b, page, kind } = await mk();
  try {
    let found = 0;
    for (let i = 0; i < 30 && !found; i++) {
      await open(page, '8. סידור וזיהוי');
      await page.waitForSelector('.eqb', { timeout: 20000 }).catch(() => {});
      const eq = await page.locator('.eqb').first().getAttribute('data-eq').catch(() => '?');
      if (await page.locator('.lf-fields').count()) { found = 1; console.log(kind, 'ch8 already sorted at start:', eq, 'load', i + 1); await shot(page, `before-${kind}-ch8-already-sorted`); }
    }
    if (!found) console.log(kind, 'not seen');
    for (const ch of ['4. קו ישר ושיפוע', '9. ישר מ-m ונקודה', '10. ישר מ-2 נקודות', '0. מערכת הצירים', '2. סימון נקודות']) { await open(page, ch); await shot(page, `before-${kind}-ch${ch.split('.')[0]}`); }
  } finally { await b.close(); }
}
