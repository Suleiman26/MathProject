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
};

export const SHIFTS_MORE = [
  { id: 'pp-2-1-b', label: 'כמה פעמים פוגשת?', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/MeetAxis.jsx')) },
  { id: 'pp-2-2-a', label: 'מינוס זה שמאלה?', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/MinusLeft.jsx')) },
  { id: 'pp-2-2-b', label: 'הנקודה הנמוכה', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/LowPoint.jsx')) },
];

export const SHIFTS_EXTRA = SHIFTS_MORE.length ? [{ id: 'more', name: 'תרגול נוסף', render: () => <MorePanel list={SHIFTS_MORE} /> }] : [];
