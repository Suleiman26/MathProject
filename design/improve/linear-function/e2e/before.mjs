/* BEFORE screenshots of every chapter + reproduce the ch.8 "already sorted" case */
import { phone, desktop, open, shot } from './lib.mjs';
const CH = ['0. מערכת הצירים', '1. קריאת נקודות', '2. סימון נקודות', '3. מבוא לפונקציות', '4. קו ישר ושיפוע', '5. חישוב שיפוע',
  '6. משוואת y=mx+b', '7. זיהוי שיפוע וחיתוך', '8. סידור וזיהוי', '9. ישר מ-m ונקודה', '10. ישר מ-2 נקודות'];
for (const mk of [desktop]) {
  const { b, page, kind } = await mk();
  try {
    for (const ch of CH) {
      await open(page, ch);
      await shot(page, `before-${kind}-ch${ch.split('.')[0]}`);
    }
  } finally { await b.close(); }
}
