/* Walk every chapter as a student, at rest: full-page shots (phone WebKit 375 + desktop Chromium 1280),
   plus a phone viewport shot with the keypad open on the first answer box.
   node design/improve2/linear-function/e2e/walk.mjs [prefix] [phone|desktop|both] */
import { phone, desktop, open, shot } from './lib.mjs';
const PRE = process.argv[2] || 'before';
const which = process.argv[3] || 'both';
const CH = ['0. מערכת הצירים', '1. קריאת נקודות', '2. סימון נקודות', '3. מבוא לפונקציות', '4. קו ישר ושיפוע', '5. חישוב שיפוע',
  '6. משוואת y=mx+b', '7. סידור וזיהוי', '8. ישר מ-m ונקודה', '9. ישר מ-2 נקודות'];
for (const mk of [phone, desktop]) {
  const { b, page, kind } = await mk();
  if (which !== 'both' && which !== kind) { await b.close(); continue; }
  try {
    for (const ch of CH) {
      const n = ch.split('.')[0];
      await open(page, ch);
      if (n === '6') {
        for (const [k, t] of [['explain', 'הסבר'], ['practice', 'תרגול'], ['graph', 'משוואה וגרף']]) {
          await page.locator('.sub-tab', { hasText: t }).first().click(); await page.waitForTimeout(400);
          await shot(page, `${PRE}-${kind}-ch6-${k}`);
        }
        continue;
      }
      await shot(page, `${PRE}-${kind}-ch${n}`);
      if (kind === 'phone') {
        const inp = page.locator('.card input.math-input').first();
        if (await inp.count()) {
          await inp.scrollIntoViewIfNeeded(); await inp.click(); await page.waitForTimeout(500);
          await shot(page, `${PRE}-${kind}-ch${n}-keypad`, false);
        }
      }
    }
  } finally { await b.close(); }
}
