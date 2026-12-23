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
    { id: 'pp-1-1-e', label: 'מהצרה לרחבה', Comp: lazyType(() => import('./types/NarrowWide.jsx')) },
    { id: 'pp-1-1-d', label: 'דרך שתי נקודות', Comp: lazyType(() => import('./types/TwoCoefs.jsx')) },
    { id: 'pp-1-1-f', label: 'השביל של הקודקוד', Comp: lazyType(() => import('./types/VertexTrail.jsx')) },
  ],
  // batch 2 (plan-parabola-practice-2.md): chapters 3, 4, 5 get their row by their key alone (no new patch)
  'ציר סימטריה': [
    { id: 'pp-3-1-c', label: 'ציר מטבלה', Comp: lazyType(() => import('./types/TableAxis.jsx')) },
    { id: 'pp-3-1-a', label: 'ציר משתי נקודות', Comp: lazyType(() => import('./types/TwoPointAxis.jsx')) },
    { id: 'pp-3-1-b', label: 'הנקודה במראה', Comp: lazyType(() => import('./types/MirrorPoint.jsx')) },
    // batch G2 (plan-graph.md): mark points on the graph, also in chapters 4, 5, 7
    { id: 'pp-3-1-e', label: 'החצי השני', Comp: lazyType(() => import('./types/OtherHalf.jsx')) },
  ],
  'קודקוד מגרף': [
    { id: 'pp-4-1-b', label: 'הערך הקטן ביותר', Comp: lazyType(() => import('./types/MinValue.jsx')) },
    { id: 'pp-4-1-e', label: 'איזה ערך יש לה?', Comp: lazyType(() => import('./types/MinOrMax.jsx')) },
    { id: 'pp-4-1-a', label: 'קודקוד לא מסומן', Comp: lazyType(() => import('./types/HiddenVertex.jsx')) },
    { id: 'pp-4-1-f', label: 'הנקודה הנמוכה של הכבל', Comp: lazyType(() => import('./types/BridgeCable.jsx')) },
  ],
  'קודקוד ממשוואה': [
    // batch 4 (plan-parabola-practice-4.md)
    { id: 'pp-5-1-a', label: 'קודקוד שאינו שלם', Comp: lazyType(() => import('./types/HalfVertex.jsx')) },
    { id: 'pp-5-1-c', label: 'מצאו את b', Comp: lazyType(() => import('./types/FindB.jsx')) },
    // batch T1 (plan-tapline.md): tap the wrong line
    { id: 'pp-5-1-b', label: 'איפה הטעות?', Comp: lazyType(() => import('./types/VertexSlip.jsx')) },
    { id: 'pp-5-1-f', label: 'קודקוד בלי נוסחה', Comp: lazyType(() => import('./types/NoFormula.jsx')) },
  ],
  // batch 5 (plan-parabola-practice-5.md): chapters 6 and 8 get their row by their key alone
  'שרטוט חופשי': [
    { id: 'pp-6-1-a', label: 'איזו סקיצה?', Comp: lazyType(() => import('./types/WhichSketch.jsx')) },
    { id: 'pp-6-1-b', label: 'טבלה ואז ציור', Comp: lazyType(() => import('./types/TableDraw.jsx')) },
    { id: 'pp-6-1-c', label: 'הגדר הכי גדולה', Comp: lazyType(() => import('./types/BigFence.jsx')) },
  ],
  // batch 3 (plan-parabola-practice-3.md): chapters 7, 9, 10, keys = SECTION_NAMES letter for letter (Latin y, slashes)
  'חיתוך ציר y': [
    { id: 'pp-7-1-c', label: 'מה היה בהתחלה?', Comp: lazyType(() => import('./types/StartValue.jsx')) },
    { id: 'pp-7-1-b', label: 'מצאו את b ואת c', Comp: lazyType(() => import('./types/FindBC.jsx')) },
    { id: 'pp-7-1-f', label: 'נקודה אחת נותנת שתיים', Comp: lazyType(() => import('./types/TwoForOne.jsx')) },
  ],
  'שורשים': [
    { id: 'pp-8-1-c', label: 'איזה זמן מתאים?', Comp: lazyType(() => import('./types/BallTime.jsx')) },
  ],
  'עלייה/ירידה': [
    { id: 'pp-9-1-g', label: 'עולה או יורדת כאן?', Comp: lazyType(() => import('./types/RiseHere.jsx')) },
    { id: 'pp-9-1-a', label: 'בלי גרף', Comp: lazyType(() => import('./types/MonoNoGraph.jsx')) },
    { id: 'pp-9-1-b', label: 'עד איזה מחיר?', Comp: lazyType(() => import('./types/BestPrice.jsx')) },
  ],
  'חיוביות/שליליות': [
    { id: 'pp-10-1-c', label: 'חיובי או שלילי כאן?', Comp: lazyType(() => import('./types/SignHere.jsx')) },
    { id: 'pp-10-1-a', label: 'בלי שורשים', Comp: lazyType(() => import('./types/NoRoots.jsx')) },
    { id: 'pp-10-1-d', label: 'פלוס ומינוס', Comp: lazyType(() => import('./types/SignStrip.jsx')) },
    { id: 'pp-10-1-f', label: 'כמה זמן?', Comp: lazyType(() => import('./types/HowLong.jsx')) },
  ],
};

/* batch 5: chapter 11 "חקירה מלאה" already has its own row "הסבר | תרגול" (Split in ./lessons.jsx), so it is NOT a PP_MORE key
   (GeoHost would add a second "תרגול"): Split adds a third tab "תרגול נוסף" with this list. */
export const FULL_MORE = [
  { id: 'pp-11-1-b', label: 'מהסיכום לפונקציה', Comp: lazyType(() => import('./types/FromSummary.jsx')) },
  { id: 'pp-11-1-c', label: 'גשר בצורת קשת', Comp: lazyType(() => import('./types/ArchBridge.jsx')) },
  { id: 'pp-11-1-a', label: 'לא תמיד יש שורשים', Comp: lazyType(() => import('./types/NotAlwaysRoots.jsx')) },
  { id: 'pp-11-1-f', label: 'הפרבולה הנסתרת', Comp: lazyType(() => import('./types/HiddenParabola.jsx')) },
  { id: 'pp-11-1-d', label: 'שתי פרבולות', Comp: lazyType(() => import('./types/TwoParabolas.jsx')) },
];

export const SHIFTS_MORE = [
  { id: 'pp-2-1-b', label: 'כמה פעמים פוגשת?', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/MeetAxis.jsx')) },
  { id: 'pp-2-1-c', label: 'טבלה שזזה', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/ShiftTable.jsx')) },
  { id: 'pp-2-1-d', label: 'הרימו עד הנקודה', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/LiftToPoint.jsx')) },
  { id: 'pp-2-1-f', label: 'חמש נקודות, פרבולה אחת', group: 'הזזה אנכית', Comp: lazyType(() => import('./types/FivePoints.jsx')) },
  { id: 'pp-2-2-a', label: 'מינוס זה שמאלה?', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/MinusLeft.jsx')) },
  { id: 'pp-2-2-b', label: 'הנקודה הנמוכה', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/LowPoint.jsx')) },
  // batch 4 (plan-parabola-practice-4.md): groups stay in the order אנכית → אופקית → משולבת
  { id: 'pp-2-2-c', label: 'שתי תשובות', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/TwoAnswers.jsx')) },
  { id: 'pp-2-2-e', label: 'לאן היא זזה?', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/WhereMoved.jsx')) },
  { id: 'pp-2-2-d', label: 'שתי נקודות באותו גובה', group: 'הזזה אופקית', Comp: lazyType(() => import('./types/SameHeight.jsx')) },
  { id: 'pp-2-3-a', label: 'פותחים את הסוגריים', group: 'הזזה משולבת', Comp: lazyType(() => import('./types/OpenBrackets.jsx')) },
  { id: 'pp-2-3-g', label: 'מנהרה ומזרקה', group: 'הזזה משולבת', Comp: lazyType(() => import('./types/HighPoint.jsx')) },
];

export const SHIFTS_EXTRA = SHIFTS_MORE.length ? [{ id: 'more', name: 'תרגול נוסף', render: () => <MorePanel list={SHIFTS_MORE} /> }] : [];
