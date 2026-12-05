/* Proofs v3: the chapter names per grade as "n. name" (the key the admin's בקרת תוכן uses to open a chapter with
   ?ch=…). Pure and tiny on purpose: the admin imports it without loading the chapters' content.
   content/content.test.mjs checks it matches content/index.js — update both when a chapter is added or renamed. */
export const CHAPTER_NAMES = {
  'proofs-8': ['1. מה זו הוכחה', '2. חפיפת משולשים', '3. זווית חיצונית למשולש', '4. משולש שווה שוקיים', '5. דמיון משולשים'],
  'proofs-9': ['0. חזרה: חפיפה מכיתה ח׳', '1. דלתון', '2. משולש שווה שוקיים — משפטים הפוכים', '3. יחסי צלעות וזוויות במשולש',
    '4. משולש ישר זווית 30°, 60°, 90°', '5. ישרים מקבילים וטרפז', '6. מקבילית', '7. מלבן', '8. מעוין', '9. ריבוע',
    '10. התיכון ליתר במשולש ישר זווית', '11. דמיון: יחס שטחים'],
};
/** the key of a chapter, as in CHAPTER_NAMES */
export const chapterKey = (c) => `${c.n}. ${c.name}`;
