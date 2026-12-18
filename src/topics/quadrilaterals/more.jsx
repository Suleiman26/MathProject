'use client';
/* Tab "תרגול נוסף" of the quadrilaterals chapters (qtypes geometry plan v2 §5; kit: src/components/geo/). Wired in K0a
   and INVISIBLE until a list has its first type: an empty list renders exactly the chapter as it was.
   Only the LEAD edits this file (at merge); a builder hands over the entry line.
   Entry: { id, label, group?, Comp: lazyType(() => import('./types/X.jsx')) }  (lazyType from '@/components/geo/GeoHost')
   Where each list shows (Topic.jsx display patches):
     'מהו מרובע'                         → GeoHost row "תרגול · תרגול נוסף" around Ch0Intro
     'ריבוע' 'מלבן' 'מעוין' 'מקבילית' 'דלתון' → a button after "סיכום נוסחאות" in that shape's SubChapters
                                          (key = its poster name; groups e.g. "זוויות המעוין" / "מידות המעוין")
     'טרפז'                              → a 4th button after כללי / שווה שוקיים / ישר זווית (Ch5Trapezoid;
                                          groups "זוויות בטרפז" / "מידות הטרפז") */
export const QD_MORE = {
  'מהו מרובע': [],
  'ריבוע': [],
  'מלבן': [],
  'מעוין': [],
  'מקבילית': [],
  'טרפז': [],
  'דלתון': [],
};
