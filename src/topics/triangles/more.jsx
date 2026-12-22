'use client';
/* Tab "תרגול נוסף" of the triangles chapters (qtypes geometry plan v2 §5; kit: src/components/geo/). Wired in K0a and
   INVISIBLE until a list has its first type: an empty list renders exactly the chapter as it was.
   Only the LEAD edits this file (at merge); a builder hands over the entry line.
   Up to 6 types in a list: no `group` (one row of types, 2 equal columns); from 7 on every entry gets its group (P0a).
   Entry: { id, label, group?, Comp: lazyType(() => import('./types/X.jsx')) }  (lazyType from '@/components/geo/GeoHost')
   group = the row's own button text (e.g. 'שטח המשולש'). Where each list shows (Topic.jsx display patches):
     '1. זוויות', '2. סוגי משולשים', '4. חפיפה'  → GeoHost row "תרגול · תרגול נוסף" (App)
     'ישר זווית'        → a button after ChRightAngle's row (groups: ניצב או יתר? / שטח המשולש / משפט פיתגורס)
     'הגדרות ותכונות'   → a button after ChIsoBasics' row (groups: זיהוי / שוק חסר / זווית חסרה)
     'הגובה לבסיס'      → a button after ChIsoHeightTab's row (groups by its row; "זוויות עם הגובה" spans two, Q9)
     'שווה צלעות'        → GeoHost around ChEquilateral (ChSpecialTriangles) */
import { lazyType } from '@/components/geo/GeoHost';

export const TRI_MORE = {
  '1. זוויות': [
    { id: 'tri-1-1-c', label: 'תמיד, לפעמים או אף פעם', Comp: lazyType(() => import('./types/Always.jsx')) },
    { id: 'tri-1-1-e', label: 'ההוכחה בשלוש לחיצות', Comp: lazyType(() => import('./types/ProofTaps.jsx')) },
  ],
  '2. סוגי משולשים': [],
  '4. חפיפה': [
    { id: 'tri-4-1-f', label: 'הנתון שמקבלים בחינם', Comp: lazyType(() => import('./types/FreePart.jsx')) },
  ],
  'ישר זווית': [
    { id: 'tri-3-1-a', group: 'ניצב או יתר?', label: 'איפה הזווית הישרה?', Comp: lazyType(() => import('./types/WhereRight.jsx')) },
    { id: 'tri-3-1-g', group: 'ניצב או יתר?', label: 'איזה אורך לא ייתכן?', Comp: lazyType(() => import('./types/NotPossible.jsx')) },
    { id: 'tri-3-1-d', group: 'ניצב או יתר?', label: 'קטע אחד, שני תפקידים', Comp: lazyType(() => import('./types/TwoRoles.jsx')) },
    { id: 'tri-3-2-a', group: 'שטח המשולש', label: 'הגובה ליתר', Comp: lazyType(() => import('./types/HypHeight.jsx')) },
    { id: 'tri-3-2-f', group: 'שטח המשולש', label: 'בסיס והגובה שלו', Comp: lazyType(() => import('./types/BaseHeight.jsx')) },
    { id: 'tri-3-3-g', group: 'משפט פיתגורס', label: 'המשפט באותיות אחרות', Comp: lazyType(() => import('./types/OtherLetters.jsx')) },
    { id: 'tri-3-3-i', group: 'משפט פיתגורס', label: 'צלע, היקף ושטח', Comp: lazyType(() => import('./types/SidePerArea.jsx')) },
  ],
  'הגדרות ותכונות': [
    { id: 'tri-3-5-b', label: 'שוק מתוך היקף', Comp: lazyType(() => import('./types/LegPerimeter.jsx')) },
    { id: 'tri-3-6-c', label: 'זווית הבסיס שנשכחה', Comp: lazyType(() => import('./types/ForgotBase.jsx')) },
    { id: 'tri-3-4-f', label: 'בטוח או לא בטוח?', Comp: lazyType(() => import('./types/SureOrNot.jsx')) },
    { id: 'tri-3-5-e', label: 'לחצו על הצלע השווה', Comp: lazyType(() => import('./types/EqualSide.jsx')) },
  ],
  'הגובה לבסיס': [
    { id: 'tri-3-9-a', label: 'ממלאים את כל הציור', Comp: lazyType(() => import('./types/FillFigure.jsx')) },
    { id: 'tri-3-7-d', label: 'לחצו על הקטע הנכון', Comp: lazyType(() => import('./types/ThreeSegments.jsx')) },
  ],
  'שווה צלעות': [
    { id: 'tri-3-11-e', label: 'זוויות בתוך ריצוף', Comp: lazyType(() => import('./types/TilingAngles.jsx')) },
  ],
};
