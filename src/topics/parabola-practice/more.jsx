'use client';
/* Tab "תרגול נוסף" of the quadratic-function topic (qtypes parabola plan batch 1, design/qtypes-build/_night-build/
   plan-parabola-practice-1.md). Two one-line display patches in Topic.jsx (tools/display-patches.json):
     PP_MORE[<chapter name without its number>] → GeoHost row "תרגול · תרגול נוסף" above that chapter (App);
       an empty / missing list renders the chapter exactly as before.
     SHIFTS_EXTRA → a 4th SubFlow tab "תרגול נוסף" in "2. הזזות של פרבולה" (NewChapter extra=…), groups = its own
       tab names (הזזה אנכית / הזזה אופקית / הזזה משולבת).
   Entry: { id, label, group?, Comp: lazyType(() => import('./types/X.jsx')) }. Types: ./types/ (StepRun specs). */
import React from 'react';
import { lazyType, MorePanel } from '@/components/geo/GeoHost';

export const PP_MORE = {
  'השפעת מקדמים': [
    { id: 'pp-1-1-a', label: 'איזו נוסחה?', Comp: lazyType(() => import('./types/WhichFormula.jsx')) },
    { id: 'pp-1-1-b', label: 'סימנים מהגרף', Comp: lazyType(() => import('./types/GraphSigns.jsx')) },
    { id: 'pp-1-1-c', label: 'תמיד, לפעמים, אף פעם', Comp: lazyType(() => import('./types/SometimesClaim.jsx')) },
  ],
  // batch 2 (plan-parabola-practice-2.md): chapters 3, 4, 5 get their row by their key alone (no new patch)
  'ציר סימטריה': [
    { id: 'pp-3-1-c', label: 'ציר מטבלה', Comp: lazyType(() => import('./types/TableAxis.jsx')) },
    { id: 'pp-3-1-a', label: 'ציר משתי נקודות', Comp: lazyType(() => import('./types/TwoPointAxis.jsx')) },
    { id: 'pp-3-1-b', label: 'הנקודה במראה', Comp: lazyType(() => import('./types/MirrorPoint.jsx')) },
  ],
  'קודקוד מגרף': [
    { id: 'pp-4-1-b', label: 'הערך הקטן ביותר', Comp: lazyType(() => import('./types/MinValue.jsx')) },
  ],
  'קודקוד ממשוואה': [
    // batch 4 (plan-parabola-practice-4.md)
    { id: 'pp-5-1-a', label: 'קודקוד שאינו שלם', Comp: lazyType(() => import('./types/HalfVertex.jsx')) },
    { id: 'pp-5-1-c', label: 'מצאו את b', Comp: lazyType(() => import('./types/FindB.jsx')) },
  ],
  // batch 3 (plan-parabola-practice-3.md): chapters 7, 9, 10, keys = SECTION_NAMES letter for letter (Latin y, slashes)
  'חיתוך ציר y': [
    { id: 'pp-7-1-c', label: 'מה היה בהתחלה?', Comp: lazyType(() => import('./types/StartValue.jsx')) },
    { id: 'pp-7-1-b', label: 'מצאו את b ואת c', Comp: lazyType(() => import('./types/FindBC.jsx')) },
  ],
  'עלייה/ירידה': [
    { id: 'pp-9-1-g', label: 'עולה או יורדת כאן?', Comp: lazyType(() => import('./types/RiseHere.jsx')) },
    { id: 'pp-9-1-a', label: 'בלי גרף', Comp: lazyType(() => import('./types/MonoNoGraph.jsx')) },
  ],
  'חיוביות/שליליות': [
    { id: 'pp-10-1-c', label: 'חיובי או שלילי כאן?', Comp: lazyType(() => import('./types/SignHere.jsx')) },
    { id: 'pp-10-1-a', label: 'בלי שורשים', Comp: lazyType(() => import('./types/NoRoots.jsx')) },
  ],
};

export const SHIFTS_MORE = [
  { id: 'pp-2-1-b', label: 'כמה פעמים פוגשת?', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/MeetAxis.jsx')) },
  { id: 'pp-2-1-c', label: 'טבלה שזזה', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/ShiftTable.jsx')) },
  { id: 'pp-2-2-a', label: 'מינוס זה שמאלה?', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/MinusLeft.jsx')) },
  { id: 'pp-2-2-b', label: 'הנקודה הנמוכה', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/LowPoint.jsx')) },
  // batch 4 (plan-parabola-practice-4.md): groups stay in the order אנכית → אופקית → משולבת
  { id: 'pp-2-2-c', label: 'שתי תשובות', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/TwoAnswers.jsx')) },
  { id: 'pp-2-3-a', label: 'פותחים את הסוגריים', group: 'הזזה משולבת', Comp: lazyType(() => import('./types/OpenBrackets.jsx')) },
  { id: 'pp-2-3-g', label: 'מנהרה ומזרקה', group: 'הזזה משולבת', Comp: lazyType(() => import('./types/HighPoint.jsx')) },
];

export const SHIFTS_EXTRA = SHIFTS_MORE.length ? [{ id: 'more', name: 'תרגול נוסף', render: () => <MorePanel list={SHIFTS_MORE} /> }] : [];
