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
    { id: 'tri-1-1-g', label: 'משולש בין מקבילים', Comp: lazyType(() => import('./types/BetweenParallels.jsx')) },
    { id: 'tri-1-1-f', label: 'שלישיות שנסגרות למשולש', Comp: lazyType(() => import('./types/CloseTriples.jsx')) },
    { id: 'tri-1-1-d', label: 'אפשר או אי אפשר?', Comp: lazyType(() => import('./types/CanBuild.jsx')) },
  ],
  '2. סוגי משולשים': [
    { id: 'tri-2-1-f', label: 'ציד משולשים', Comp: lazyType(() => import('./types/TriangleHunt.jsx')) },
    { id: 'tri-2-1-h', label: 'צלעות עם נעלם', Comp: lazyType(() => import('./types/SidesKind.jsx')) },
    { id: 'tri-2-1-d', label: 'טבלת תשעת הצירופים', Comp: lazyType(() => import('./types/NineTypes.jsx')) },
    { id: 'tri-2-1-g', label: 'שלושה משולשים בשרטוט', Comp: lazyType(() => import('./types/ThreeInOne.jsx')) },
    { id: 'tri-2-1-e', label: 'הגבול בין הסוגים', Comp: lazyType(() => import('./types/KindEdge.jsx')) },
  ],
  '4. חפיפה': [
    { id: 'tri-4-1-a', label: 'מהחפיפה לערך חסר', Comp: lazyType(() => import('./types/MatchValue.jsx')) },
    { id: 'tri-4-1-g', label: 'סדר הקודקודים', Comp: lazyType(() => import('./types/LetterOrder.jsx')) },
    { id: 'tri-4-1-f', label: 'הנתון שמקבלים בחינם', Comp: lazyType(() => import('./types/FreePart.jsx')) },
    { id: 'tri-4-1-c', label: 'מה חסר לחפיפה?', Comp: lazyType(() => import('./types/WhatMissing.jsx')) },
    { id: 'tri-4-1-e', label: 'הצלע שמתנדנדת', Comp: lazyType(() => import('./types/SwingSide.jsx')) },
    { id: 'tri-4-1-d', label: 'מניחים משולש על משולש', Comp: lazyType(() => import('./types/LayOver.jsx')) },
  ],
  'ישר זווית': [
    { id: 'tri-3-1-a', group: 'ניצב או יתר?', label: 'איפה הזווית הישרה?', Comp: lazyType(() => import('./types/WhereRight.jsx')) },
    { id: 'tri-3-1-g', group: 'ניצב או יתר?', label: 'איזה אורך לא ייתכן?', Comp: lazyType(() => import('./types/NotPossible.jsx')) },
    { id: 'tri-3-1-d', group: 'ניצב או יתר?', label: 'קטע אחד, שני תפקידים', Comp: lazyType(() => import('./types/TwoRoles.jsx')) },
    { id: 'tri-3-1-f', group: 'ניצב או יתר?', label: 'בונים סביב קטע נתון', Comp: lazyType(() => import('./types/AroundSegment.jsx')) },
    { id: 'tri-3-1-c', group: 'ניצב או יתר?', label: 'מי היתר בסיפור?', Comp: lazyType(() => import('./types/WhoIsHyp.jsx')) },
    { id: 'tri-3-2-a', group: 'שטח המשולש', label: 'הגובה ליתר', Comp: lazyType(() => import('./types/HypHeight.jsx')) },
    { id: 'tri-3-2-f', group: 'שטח המשולש', label: 'בסיס והגובה שלו', Comp: lazyType(() => import('./types/BaseHeight.jsx')) },
    { id: 'tri-3-2-d', group: 'שטח המשולש', label: 'משלימים למלבן', Comp: lazyType(() => import('./types/CompleteRect.jsx')) },
    { id: 'tri-3-2-c', group: 'שטח המשולש', label: 'כמה שקיות דשן?', Comp: lazyType(() => import('./types/GardenBags.jsx')) },
    { id: 'tri-3-2-e', group: 'שטח המשולש', label: 'שלושה באותו שטח', Comp: lazyType(() => import('./types/ThreeAreas.jsx')) },
    { id: 'tri-3-3-g', group: 'משפט פיתגורס', label: 'המשפט באותיות אחרות', Comp: lazyType(() => import('./types/OtherLetters.jsx')) },
    { id: 'tri-3-3-i', group: 'משפט פיתגורס', label: 'צלע, היקף ושטח', Comp: lazyType(() => import('./types/SidePerArea.jsx')) },
    { id: 'tri-3-3-e', group: 'משפט פיתגורס', label: 'שלשות בזוגות', Comp: lazyType(() => import('./types/TriplePairs.jsx')) },
    { id: 'tri-3-3-d', group: 'משפט פיתגורס', label: 'מנחשים על הציר', Comp: lazyType(() => import('./types/GuessLength.jsx')) },
  ],
  'הגדרות ותכונות': [
    { id: 'tri-3-4-a', label: 'זיהוי מהזוויות', group: 'זיהוי', Comp: lazyType(() => import('./types/FromAngles.jsx')) },
    { id: 'tri-3-4-b', label: 'נכון או לא נכון', group: 'זיהוי', Comp: lazyType(() => import('./types/IsoClaims.jsx')) },
    { id: 'tri-3-4-g', label: 'מי הבסיס ומי הראש?', group: 'זיהוי', Comp: lazyType(() => import('./types/WhoIsBase.jsx')) },
    { id: 'tri-3-4-f', label: 'בטוח או לא בטוח?', group: 'זיהוי', Comp: lazyType(() => import('./types/SureOrNot.jsx')) },
    { id: 'tri-3-4-d', label: 'גוררים עד שוויון', group: 'זיהוי', Comp: lazyType(() => import('./types/DragEqual.jsx')) },
    { id: 'tri-3-5-b', label: 'שוק מתוך היקף', group: 'שוק חסר', Comp: lazyType(() => import('./types/LegPerimeter.jsx')) },
    { id: 'tri-3-5-g', label: 'היקף מזוויות שוות', group: 'שוק חסר', Comp: lazyType(() => import('./types/ArcsPerimeter.jsx')) },
    { id: 'tri-3-5-h', label: 'קודם מחשבים זווית', group: 'שוק חסר', Comp: lazyType(() => import('./types/AngleToSide.jsx')) },
    { id: 'tri-3-5-e', label: 'לחצו על הצלע השווה', group: 'שוק חסר', Comp: lazyType(() => import('./types/EqualSide.jsx')) },
    { id: 'tri-3-6-c', label: 'זווית הבסיס שנשכחה', group: 'זווית חסרה', Comp: lazyType(() => import('./types/ForgotBase.jsx')) },
    { id: 'tri-2-1-c', label: 'כל האפשרויות', group: 'זווית חסרה', Comp: lazyType(() => import('./types/AllValues.jsx')) },
    { id: 'tri-3-6-a', label: 'שרשרת שווי שוקיים', group: 'זווית חסרה', Comp: lazyType(() => import('./types/IsoChain.jsx')) },
    { id: 'tri-3-6-f', label: 'איזו זווית נתונה?', group: 'זווית חסרה', Comp: lazyType(() => import('./types/WhichAngle.jsx')) },
  ],
  'הגובה לבסיס': [
    { id: 'tri-3-7-d', group: 'גובה/תיכון/חוצה זווית', label: 'לחצו על הקטע הנכון', Comp: lazyType(() => import('./types/ThreeSegments.jsx')) },
    { id: 'tri-3-7-e', group: 'גובה/תיכון/חוצה זווית', label: 'נקודה אחת, שלושה תפקידים', Comp: lazyType(() => import('./types/OnePoint.jsx')) },
    { id: 'tri-3-7-g', group: 'גובה/תיכון/חוצה זווית', label: 'מהשם אל הסימון', Comp: lazyType(() => import('./types/NameToMark.jsx')) },
    { id: 'tri-3-7-h', group: 'גובה/תיכון/חוצה זווית', label: 'מהשם אל המספר', Comp: lazyType(() => import('./types/NameToNumber.jsx')) },
    { id: 'tri-3-7-a', group: 'גובה/תיכון/חוצה זווית', label: 'תכונה אחת נותנת שלוש', Comp: lazyType(() => import('./types/OneGivesThree.jsx')) },
    { id: 'tri-3-7-f', group: 'גובה/תיכון/חוצה זווית', label: 'הגובה שבחוץ', Comp: lazyType(() => import('./types/HeightOutside.jsx')) },
    { id: 'tri-3-9-a', group: 'זוויות עם הגובה', label: 'ממלאים את כל הציור', Comp: lazyType(() => import('./types/FillFigure.jsx')) },
    { id: 'tri-3-9-c', group: 'זוויות עם הגובה', label: 'חוצה זווית שאינו גובה', Comp: lazyType(() => import('./types/BisectorAltitude.jsx')) },
    { id: 'tri-3-8-g', group: 'זוויות עם הגובה', label: 'סכום של 90', Comp: lazyType(() => import('./types/SumNinety.jsx')) },
    { id: 'tri-3-8-e', group: 'זוויות עם הגובה', label: 'מקפלים לאורך הגובה', Comp: lazyType(() => import('./types/FoldAltitude.jsx')) },
    { id: 'tri-3-8-f', group: 'זוויות עם הגובה', label: 'סולם כפול', Comp: lazyType(() => import('./types/StepLadder.jsx')) },
    { id: 'tri-3-10-f', group: 'אורך הבסיס', label: 'איזה גובה חוצה?', Comp: lazyType(() => import('./types/WhichAltitude.jsx')) },
    { id: 'tri-3-10-g', group: 'אורך הבסיס', label: 'היקף מחצי בסיס', Comp: lazyType(() => import('./types/HalfBase.jsx')) },
    { id: 'tri-3-10-h', group: 'אורך הבסיס', label: 'שטח משני חצאים', Comp: lazyType(() => import('./types/TwoHalves.jsx')) },
    { id: 'tri-3-10-i', group: 'אורך הבסיס', label: 'שני חצאים עם נעלם', Comp: lazyType(() => import('./types/HalvesX.jsx')) },
    { id: 'tri-3-10-e', group: 'אורך הבסיס', label: 'הבסיס על סרגל', Comp: lazyType(() => import('./types/BaseRuler.jsx')) },
  ],
  'שווה צלעות': [
    { id: 'tri-3-11-h', label: 'היקף נתון', Comp: lazyType(() => import('./types/SidePerimeter.jsx')) },
    { id: 'tri-3-11-g', label: 'שתי צלעות שוות וזווית אחת', Comp: lazyType(() => import('./types/Sixty.jsx')) },
    { id: 'tri-3-11-e', label: 'זוויות בתוך ריצוף', Comp: lazyType(() => import('./types/TilingAngles.jsx')) },
    { id: 'tri-3-11-c', label: 'משולשים צמודים', Comp: lazyType(() => import('./types/Joined.jsx')) },
    { id: 'tri-3-11-d', label: 'שישה סביב נקודה', Comp: lazyType(() => import('./types/SixAround.jsx')) },
  ],
};
