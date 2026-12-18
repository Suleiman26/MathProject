'use client';
/* Tab "תרגול נוסף" of the triangles chapters (qtypes geometry plan v2 §5; kit: src/components/geo/). Wired in K0a and
   INVISIBLE until a list has its first type: an empty list renders exactly the chapter as it was.
   Only the LEAD edits this file (at merge); a builder hands over the entry line.
   Entry: { id, label, group?, Comp: lazyType(() => import('./types/X.jsx')) }  (lazyType from '@/components/geo/GeoHost')
   group = the row's own button text (e.g. 'שטח המשולש'). Where each list shows (Topic.jsx display patches):
     '1. זוויות', '2. סוגי משולשים', '4. חפיפה'  → GeoHost row "תרגול · תרגול נוסף" (App)
     'ישר זווית'        → a button after ChRightAngle's row (groups: ניצב או יתר? / שטח המשולש / משפט פיתגורס)
     'הגדרות ותכונות'   → a button after ChIsoBasics' row (groups: זיהוי / שוק חסר / זווית חסרה)
     'הגובה לבסיס'      → a button after ChIsoHeightTab's row (groups by its row; "זוויות עם הגובה" spans two, Q9)
     'שווה צלעות'        → GeoHost around ChEquilateral (ChSpecialTriangles) */
export const TRI_MORE = {
  '1. זוויות': [],
  '2. סוגי משולשים': [],
  '4. חפיפה': [],
  'ישר זווית': [],
  'הגדרות ותכונות': [],
  'הגובה לבסיס': [],
  'שווה צלעות': [],
};
