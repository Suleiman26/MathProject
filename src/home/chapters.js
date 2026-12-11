/* The chapters of every topic, exactly as the chapter buttons read on the
   topic page (the answer tracker records the active button's text, so the
   names must match). Taken from each src/topics/<topic>/Topic.jsx on
   2026-10-31; update here when Sulaiman adds or renames a chapter.
   A topic with one flow and no chapter buttons has an empty list. */
export const CHAPTERS = {
  "angles-parallel": ["1. קודקודיות", "2. צמודות", "3. מתחלפות", "4. מתאימות", "5. חד-צדדיות", "6. הכל יחד"],
  "circle": ["1. היכרות", "2. רדיאנים", "3. היקף", "4. שטח", "5. קשת", "6. הכל יחד"],
  "directed-numbers": ["1. מספרים מכוונים", "2. שברים", "3. המרות", "4. תרגול מקיף"],
  "equation-solver": ["1. ביטוי אלגברי", "2. כינוס איברים דומים", "3. חוק הפילוג", "4. פתרון משוואות", "5. שאלות מילוליות"],
  "equations-advanced": ["1 — חוק הפילוג המורחב", "2 — פירוק לגורמים", "3 — שברים אלגבריים", "4 — לינארית עם מכנה", "5 — ריבועית עם מכנה", "6 — הכל יחד"],
  "inequalities": ["1. אי-שוויון פשוט", "2. ציר מספרים", "3. מערכת אי-שוויונות", "4. אי-שוויון ריבועי"],
  "intersection": ["1. ישר–ישר", "2. ישר–פרבולה", "3. פרבולה–פרבולה"],
  "linear-function": ["0. מערכת הצירים", "1. קריאת נקודות", "2. סימון נקודות", "3. מבוא לפונקציות", "4. קו ישר ושיפוע", "5. חישוב שיפוע", "6. משוואת y=mx+b", "7. סידור וזיהוי", "8. ישר מ-m ונקודה", "9. ישר מ-2 נקודות"],
  // the "חדש" module (board #84): built from src/topics/new/chapters/index.js; new.test.mjs checks this list
  // (since 2026-11-21 only the chapters still waiting for a place; src/topics/new/placed.js lists where the others went)
  "new": ["1. הזזה, שיקוף וסיבוב", "2. מנסרה משולשת", "3. קנה מידה", "4. זווית חיצונית למשולש", "5. צלעות וזוויות במשולש", "6. משולש 30°-60°-90° ותיכון ליתר", "7. יחס שטחים במשולשים דומים"],
  "parabola-practice": ["1. השפעת מקדמים", "2. הזזות של פרבולה", "3. ציר סימטריה", "4. קודקוד מגרף", "5. קודקוד ממשוואה", "6. שרטוט חופשי", "7. חיתוך ציר y", "8. שורשים", "9. עלייה/ירידה", "10. חיוביות/שליליות", "11. חקירה מלאה"],
  "powers-roots": ["1. הבנת חזקות", "2. חוקי חזקות", "3. פרמטרי", "4. שורשים", "5. הכל יחד"],
  "pythagoras": ["פרק 1 — משולשים", "פרק 2 — יישום"],
  "quadratic-solver": ["1. משוואה פשוטה", "2. גורם משותף", "3. בידוד x²", "4. נוסחת השורשים", "5. סיכום ותרגול", "6. שאלות מילוליות"],
  "quadrilaterals": ["0. מהו מרובע", "1. ריבוע", "2. מלבן", "3. מעוין", "4. מקבילית", "5. טרפז", "6. דלתון"],
  "ratio-percent": ["1. יחס", "2. פרופורציה", "3. עלייה/ירידה"],
  "similar-triangles": ["1. זיהוי דמיון", "2. יחס דמיון וצלע חסרה", "3. דמיון בתוך צורות"],
  "solids3d": ["1. קובייה", "2. תיבה", "3. גליל", "4. קונוס", "5. פירמידה", "6. כדור", "7. שאלות משולבות"],
  // board #84 (2026-11-21): two topics made from chapters of the "חדש" module; new.test.mjs checks these lists
  "statistics": ["1. שכיחות ושכיחות יחסית", "2. מדדים סטטיסטיים", "3. הסתברות", "4. הסתברות: מאורע משלים ודו-שלבי"],
  "systems": [],   // one chapter, no chapter buttons
  "proofs": ["1. קוראים את הנתון", "2. מחפיפה לשוויונות", "3. הוכחת חפיפה", "4. חפיפה ואז מסקנה", "5. חפיפה – כמו במבחן", "6. מדמיון לשוויונות ויחס", "7. מיחס לצלע חסרה", "8. הוכחת דמיון", "9. דמיון ואז חישוב", "10. דמיון – כמו במבחן"],
  "triangles": ["1. זוויות", "2. סוגי משולשים", "3. משולשים מיוחדים", "4. חפיפה"],
};

/* Old chapter names → today's, so earlier practice still counts after a
   chapter moves (circle, 2026-11-02: radians moved up to chapter 2). */
const RENAMED = {
  // 2026-11-21 (board #85): the topic became "יסודות החשבון"; the five directed-number chapters are the
  // sub-chapters of its chapter 1, fractions moved up, and conversions came from ratio-percent (practice
  // done there stays with ratio-percent: a row belongs to the page it was answered on)
  "directed-numbers": { "1. חיבור": "1. מספרים מכוונים", "2. חיסור": "1. מספרים מכוונים", "3. כפל": "1. מספרים מכוונים", "4. חילוק": "1. מספרים מכוונים", "5. סדר פעולות": "1. מספרים מכוונים", "6. תרגול מקיף": "4. תרגול מקיף", "7. שברים": "2. שברים" },
  // 2026-11-21 (board #86): percent calculations became a sub-chapter of the proportion ("יישום של פרופורציה - אחוזים")
  "ratio-percent": { "4. חישובי %": "2. פרופורציה", "5. עלייה/ירידה": "3. עלייה/ירידה" },
  // 2026-11-14 (board #70): the topic got chapters; earlier practice (no chapter name) was all equation solving.
  // 2026-11-21 (board #84): chapters from the "חדש" module were inserted, so the chapters after them moved down
  "equation-solver": { "": "4. פתרון משוואות", "2. פתרון משוואות": "4. פתרון משוואות" },
  // 2026-12-11 (board #169): "1 — חוק הפילוג המורחב וכפל מקוצר" became "1 — חוק הפילוג המורחב".
  // 2026-12-11 (board #176): "6 — כפל מקוצר" was split: its expansion went to ch. 1 ("מקרים מיוחדים"), its factoring and
  // mixed practice to ch. 2, its solving to "הכל יחד", which became ch. 6. A "chapter › sub-tab" key moves one sub-tab.
  "equations-advanced": {
    "1 — חוק הפילוג המורחב וכפל מקוצר": "1 — חוק הפילוג המורחב", "1 — לינארית עם מכנה": "4 — לינארית עם מכנה", "2 — ריבועית עם מכנה": "5 — ריבועית עם מכנה",
    "3 — כפל מקוצר": "1 — חוק הפילוג המורחב", "4 — הכל יחד": "6 — הכל יחד", "7 — הכל יחד": "6 — הכל יחד",
    "6 — כפל מקוצר": "1 — חוק הפילוג המורחב",
    "6 — כפל מקוצר › א — פירוק": "2 — פירוק לגורמים", "6 — כפל מקוצר › ג — מעורב": "2 — פירוק לגורמים",
    "6 — כפל מקוצר › ד — פתרון עם פירוק": "6 — הכל יחד", "6 — כפל מקוצר › ה — פתרון עם פיתוח": "6 — הכל יחד",
    "3 — כפל מקוצר › א — פירוק": "2 — פירוק לגורמים", "3 — כפל מקוצר › ג — מעורב": "2 — פירוק לגורמים",
    "3 — כפל מקוצר › ד — פתרון עם פירוק": "6 — הכל יחד", "3 — כפל מקוצר › ה — פתרון עם פיתוח": "6 — הכל יחד",
  },
  // 2026-12-11 (board #149): "6. משוואת y=mx+b" and "7. זיהוי שיפוע וחיתוך" became one chapter (הסבר / תרגול / משוואה וגרף),
  // so the chapters after it moved up one — back to the names they had before 2026-11-21, which therefore need no entry
  "linear-function": { "3. קו ישר ושיפוע": "4. קו ישר ושיפוע", "4. חישוב שיפוע": "5. חישוב שיפוע", "5. משוואת y=mx+b": "6. משוואת y=mx+b", "6. זיהוי שיפוע וחיתוך": "6. משוואת y=mx+b", "7. זיהוי שיפוע וחיתוך": "6. משוואת y=mx+b", "8. סידור וזיהוי": "7. סידור וזיהוי", "9. ישר מ-m ונקודה": "8. ישר מ-m ונקודה", "10. ישר מ-2 נקודות": "9. ישר מ-2 נקודות" },
  "parabola-practice": { "2. ציר סימטריה": "3. ציר סימטריה", "3. קודקוד מגרף": "4. קודקוד מגרף", "4. קודקוד ממשוואה": "5. קודקוד ממשוואה", "5. שרטוט חופשי": "6. שרטוט חופשי", "6. חיתוך ציר y": "7. חיתוך ציר y", "7. שורשים": "8. שורשים", "8. עלייה/ירידה": "9. עלייה/ירידה", "9. חיוביות/שליליות": "10. חיוביות/שליליות", "10. חקירה מלאה": "11. חקירה מלאה" },
  "circle": { "2. היקף": "3. היקף", "3. שטח": "4. שטח", "4. קשת": "5. קשת", "5. הכל יחד": "6. הכל יחד", "6. רדיאנים": "2. רדיאנים" },
  // 2026-11-13 (board #61): the four solving steps became one chapter per case; the old steps were the mixed practice
  // 2026-11-28 (board #105): chapter 2 holds the four statistical measures, practised one part at a time
  "statistics": { "2. ממוצע, חציון, שכיח וטווח": "2. מדדים סטטיסטיים" },
  "quadratic-solver": { "שלב 1: סידור": "5. סיכום ותרגול", "שלב 2: מקדמים": "5. סיכום ותרגול", "שלב 3: איזה מקרה?": "5. סיכום ותרגול", "שלב 4: פתרון": "5. סיכום ותרגול" },
};

/** A chapter name without its number: "3. מתחלפות" → "מתחלפות" */
export const chapterTitle = (c) => (c || "").replace(/^(פרק\s*)?[0-9]{1,2}\s*[.):—–-]\s*/, "").replace(/^שלב\s*[0-9]+:\s*/, "");

/**
 * Progress per chapter of one topic, from account_progress().chapters (or
 * account_topic().chapters). The tracker records "chapter › sub-tab", so
 * rows are grouped by the part before " › ". Chapters not in the list
 * (renamed, or an old name) come last.
 */
export function chapterStats(slug, rows) {
  const list = CHAPTERS[slug] || [];
  const by = {};
  (rows || []).forEach((r) => {
    if (r.page && r.page.replace(/\.html$/, "") !== slug) return;
    const path = (r.chapter || "").split(" › ").map((t) => t.trim());
    const raw = path[0], ren = RENAMED[slug] || {};
    // a moved sub-tab ("chapter › sub-tab", board #176) first, then the whole chapter
    const main = (path.length > 1 && ren[`${raw} › ${path[1]}`]) || ren[raw] || raw;
    if (!main) return;
    const s = by[main] || (by[main] = { name: main, ok: 0, bad: 0, win: 0, last: null });
    s.ok += r.ok || 0; s.bad += r.bad || 0; s.win += r.win || 0;
    if (r.last && (!s.last || r.last > s.last)) s.last = r.last;
  });
  const known = list.map((name, i) => ({ ...(by[name] || { name, ok: 0, bad: 0, win: 0, last: null }), i, known: true }));
  const extra = Object.values(by).filter((s) => !list.includes(s.name)).map((s, k) => ({ ...s, i: list.length + k, known: false }));
  return [...known, ...extra].map((s) => {
    const n = s.ok + s.bad;
    return { ...s, n, acc: n >= 4 ? Math.round((s.ok / n) * 100) : null, state: s.win > 0 ? "solved" : n > 0 ? "tried" : "off" };
  });
}
