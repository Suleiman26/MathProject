'use client';
/* Tab "תרגול נוסף" of chapters "1 — חוק הפילוג המורחב", "2 — פירוק לגורמים", "3 — שברים אלגבריים", "4 — לינארית עם מכנה",
   "5 — ריבועית עם מכנה" and "6 — הכל יחד" (qtypes ea-*):
   each chapter's extra question types, one chip each (shared chip row: src/components/MoreTab.jsx). Mounted from
   Topic.jsx through the chapters' `extra` lists (CH1_EXTRA / CH2_EXTRA after END ORIGINAL: no display patch; CH3_EXTRA
   needs the 1-line display patch `extra={CH3_EXTRA}` at ch. 3's NewChapter, tools/display-patches.json; ch. 6 has no
   `extra`: its tab is a SOLVE_TABS entry after END ORIGINAL, no display patch; ch. 4 and 5 have no tab row at all: the
   shared GeoHost (src/components/geo/GeoHost.jsx) puts "תרגול · תרגול נוסף" above them, 2 display patches in App).
   A new type = one more entry in MORE1 … MORE6. MORE1 and MORE3: no `group` (Fable 2026-12-19: a group row repeated the
   chapter's own tabs). MORE2 has 16 types (batches 2–3, M1, TL2a, TL2b), so 4 groups of 3–5, named by what the student does and checked against the chapter's own buttons
   (הוצאת גורם משותף, פירוק טרינום, פירוק בעזרת כפל מקוצר, איזו שיטה מתאימה?, מעורב: פירוק לגורמים): no group name repeats
   or nearly repeats one ("מוציאים גורם" would echo "הוצאת גורם משותף", so the first group is "לפני הסוגריים"). Every type runs in the statistics StepRun frame (../statistics/more-run.jsx).
   Link to one type: ?ch=<chapter button>&sub=תרגול נוסף&type=<id>. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import { lazyType } from '@/components/geo/GeoHost';
import CheckSub from './CheckSub';
import MentalSq from './MentalSq';
import AlwaysSome from './AlwaysSome';
import NegFactor from './NegFactor';
import OneLeft from './OneLeft';
import BiggestFactor from './BiggestFactor';
import ProductSum from './ProductSum';
import SolveEq from './SolveEq';
import MissingSq from './MissingSq';
import { CfFormula, CfTrinomial } from './TwoStage';
import WhichMethod from './WhichMethod';
import TwoFormulas from './TwoFormulas';
import TwoWays from './TwoWays';
import Garden from './Garden';
import UndefinedAt from './UndefinedAt';
import ReduceCheck from './ReduceCheck';
import AddFrac from './AddFrac';
import ZeroOut from './ZeroOut';
import MissingC from './MissingC';
import OneRoot from './OneRoot';
import FracRoots from './FracRoots';
import SumSquares from './SumSquares';
import Consecutive from './Consecutive';
import '@/styles/qt-ea-host.css';

export const MORE1 = [
  { id: 'ea-1-1-c', label: 'בדיקה בהצבה', Comp: CheckSub },
  { id: 'ea-6-2-a', label: 'חשבון בראש', Comp: MentalSq },
  { id: 'ea-6-2-b', label: 'תמיד, לפעמים, אף פעם', Comp: AlwaysSome },
  { id: 'ea-6-2-d', label: 'הפער בין הריבועים', Comp: lazyType(() => import('./SquareGap')) },
  { id: 'ea-6-2-f', label: 'ריבוע שמתכווץ', Comp: lazyType(() => import('./ShrinkSquare')) },
];
const G1 = 'לפני הסוגריים', G2 = 'משלימים מספרים', G3 = 'שני שלבים ובחירה', G4 = 'מפשטים ביטויים';
export const MORE2 = [
  { id: 'ea-2-1-a', label: 'גורם שלילי', Comp: NegFactor, group: G1 },
  { id: 'ea-2-1-g', label: 'נשאר 1', Comp: OneLeft, group: G1 },
  { id: 'ea-2-1-f', label: 'גורם אחרי גורם', Comp: lazyType(() => import('./FactorByFactor')), group: G1 },
  { id: 'ea-2-1-d', label: 'מלבן מאריחים', Comp: lazyType(() => import('./TileRect')), group: G1 },
  { id: 'ea-2-1-c', label: 'הגורם הגדול', Comp: BiggestFactor, group: G1 },
  { id: 'ea-2-2-a', label: 'מכפלה וסכום', Comp: ProductSum, group: G2 },
  { id: 'ea-2-2-c', label: 'פותרים משוואה', Comp: SolveEq, group: G2 },
  { id: 'ea-1-1-a', label: 'מה חסר בריבוע', Comp: MissingSq, group: G2 },
  { id: 'ea-2-2-f', label: 'איפה מתאפס?', Comp: lazyType(() => import('./ZeroBars')), group: G2 },
  { id: 'ea-6-1-g', label: 'גורם ואז נוסחה', Comp: CfFormula, group: G3 },
  { id: 'ea-2-3-c', label: 'פירוק בשני שלבים', Comp: CfTrinomial, group: G3 },
  { id: 'ea-2-3-a', label: 'מתפרק או לא?', Comp: WhichMethod, group: G3 }, // not "בוחרים שיטה": it read as the track button "איזו שיטה מתאימה?"
  { id: 'ea-6-3-d', label: 'מי שווה למי?', Comp: lazyType(() => import('./SameExpr')), group: G3 }, // with ea-2-3-f
  { id: 'ea-6-1-d', label: 'גזרו והזיזו', Comp: lazyType(() => import('./CutMove')), group: G3 },
  { id: 'ea-6-3-c', label: 'שתי נוסחאות', Comp: TwoFormulas, group: G4 },
  { id: 'ea-6-3-g', label: 'שתי דרכים', Comp: TwoWays, group: G4 },
  { id: 'ea-6-3-b', label: 'הגינה', Comp: Garden, group: G4 }, // last: a story, not a "simplify" task
];
/* ea-3-1-a is built and tested but NOT live (Fable 2026-12-19): adding fractions with different denominators may not
   be in the grade-9 plan; Sulaiman decides. To switch it on: add ADD_FRAC as the last entry of MORE3 (and its
   built.json entry). */
export const ADD_FRAC = { id: 'ea-3-1-a', label: 'חיבור וחיסור', Comp: AddFrac };
export const MORE3 = [
  { id: 'ea-3-1-c', label: 'מתי לא מוגדר', Comp: UndefinedAt },
  { id: 'ea-3-1-b', label: 'מותר או אסור', Comp: ReduceCheck },
  { id: 'ea-3-1-d', label: 'גורם מול גורם', Comp: lazyType(() => import('./FactorVsFactor')) },
];

/* chapters 4 and 5 (batches 5, 7 and T1): drawn by GeoHost in Topic.jsx, loaded only when opened. Order = the chapter's own levels
   (4: שבר פשוט, ביטוי במונה, נעלם במכנה; 5: מכנה x, מכנה עם x ומספר, שני שברים). No `group`.
   ea-5-1-g is worded without הופכי / נגדי (not words of this topic): "[[1]] חלקי …" (plan-tapline.md, Fable 2026-12-22). */
export const MORE4 = [
  { id: 'ea-4-1-e', label: 'פס שמחולק', Comp: lazyType(() => import('./PartBar')) },
  { id: 'ea-4-1-b', label: 'המכנה הנוח', Comp: lazyType(() => import('./HandyLcd')) },
  { id: 'ea-4-1-a', label: 'שני מכנים', Comp: lazyType(() => import('./PairDens')) },
  { id: 'ea-4-1-c', label: 'סיפור ומשוואה', Comp: lazyType(() => import('./StoryEq')) },
  { id: 'ea-4-2-d', label: 'שני צעדים', Comp: lazyType(() => import('./TwoSteps')) },
  { id: 'ea-4-2-b', label: 'מינוס לפני שבר', Comp: lazyType(() => import('./MinusFrac')) },
  { id: 'ea-4-2-a', label: 'איפה השתבש?', Comp: lazyType(() => import('./FracSlip')) }, // after 4-2-b: judging comes after doing (Fable 2026-12-22)
  { id: 'ea-4-2-e', label: 'אותו פתרון?', Comp: lazyType(() => import('./SameSolution')) },
  { id: 'ea-4-3-a', label: 'מתי יוצא אפס?', Comp: lazyType(() => import('./ZeroFrac')) },
  { id: 'ea-4-3-e', label: 'ליד האסור', Comp: lazyType(() => import('./NearForbidden')) },
  { id: 'ea-4-3-c', label: 'שני ערכים אסורים', Comp: lazyType(() => import('./TwoForbidden')) },
];
export const MORE5 = [
  { id: 'ea-5-1-a', label: 'לפעמים אין', Comp: lazyType(() => import('./NoRoot')) },
  { id: 'ea-5-1-f', label: 'פתרון אחד בלבד', Comp: lazyType(() => import('./OneOnly')) },
  { id: 'ea-5-1-g', label: 'מספר ו-1 חלקיו', Comp: lazyType(() => import('./NumAndOver')) },
  { id: 'ea-5-1-e', label: 'לאיזו ריבועית?', Comp: lazyType(() => import('./ToQuadratic')) },
  { id: 'ea-5-2-g', label: 'כופלים כל איבר', Comp: lazyType(() => import('./EachTerm')) },
  { id: 'ea-5-2-b', label: 'פתרון שנפסל', Comp: lazyType(() => import('./OnlyRejected')) },
  { id: 'ea-5-2-c', label: 'כפולה חכמה', Comp: lazyType(() => import('./SmartLcd')) },
  { id: 'ea-5-3-f', label: 'מה המכנה המשותף?', Comp: lazyType(() => import('./WhichLcd')) },
  { id: 'ea-5-3-c', label: 'פתרון או לא?', Comp: lazyType(() => import('./IsRoot')) },
  { id: 'ea-5-3-b', label: 'הפרש ריבועים', Comp: lazyType(() => import('./SqDen')) },
];

/* chapter 6 "הכל יחד" (batches 4 and 6): its tab is a SOLVE_TABS entry after END ORIGINAL (Topic.jsx: SolveSM draws
   <Ch6More/> for 'more'), not an `extra` list. 17 types, so 5 groups named by what the student does; no group name repeats
   one of the chapter's own tabs (משוואות עם מכנה, פתרון עם פירוק, פתרון עם פיתוח) or levels (מכנה מספרי, מכנה x, גורם משותף).
   ea-7-3-a ("נשאר רק ריבוע") is not built: waits for Sulaiman (Fable 2026-12-21). */
const S1 = 'מבטלים שברים', S2 = 'בודקים פתרונות', S3 = 'ריבועים', S4 = 'סיפורים', S5 = 'לפני שפותרים';
export const MORE6 = [
  { id: 'ea-7-1-c', label: 'איזו שורה?', Comp: lazyType(() => import('./NextLine')), group: S1 },
  { id: 'ea-7-1-a', label: 'שני מכנים', Comp: lazyType(() => import('./TwoDens')), group: S1 },
  { id: 'ea-7-2-a', label: 'אפס נפסל', Comp: ZeroOut, group: S2 },
  { id: 'ea-7-2-b', label: 'המספר החסר', Comp: MissingC, group: S2 },
  { id: 'ea-6-4-b', label: 'כמה פתרונות?', Comp: OneRoot, group: S2 },
  { id: 'ea-6-4-e', label: 'משוואה ופתרונות', Comp: lazyType(() => import('./MatchRoots')), group: S2 },
  { id: 'ea-6-4-a', label: 'תשובה בשבר', Comp: FracRoots, group: S3 },
  { id: 'ea-6-5-g', label: 'סכום ריבועים', Comp: SumSquares, group: S3 },
  { id: 'ea-6-5-b', label: 'הדרך הקצרה', Comp: lazyType(() => import('./ShortWay')), group: S3 },
  { id: 'ea-6-4-f', label: 'אותו מרחק', Comp: lazyType(() => import('./SameDist')), group: S3 },
  { id: 'ea-7-3-d', label: 'בלי מספר חופשי', Comp: lazyType(() => import('./NoFree')), group: S3 },
  { id: 'ea-6-5-e', label: 'הפרש שגדל', Comp: lazyType(() => import('./GrowingGap')), group: S3 },
  { id: 'ea-6-5-f', label: 'מה יישאר?', Comp: lazyType(() => import('./WhatRemains')), group: S5 }, // not "לינארית או ריבועית?": the chapter's own level buttons are לינארית, ריבועית
  { id: 'ea-7-3-e', label: 'איך זה מתפרק?', Comp: lazyType(() => import('./HowFactors')), group: S5 },
  { id: 'ea-6-5-h', label: 'מספרים עוקבים', Comp: Consecutive, group: S4 },
  { id: 'ea-7-3-b', label: 'שני מלבנים', Comp: lazyType(() => import('./TwoRects')), group: S4 },
  { id: 'ea-6-4-c', label: 'ריבוע חדש', Comp: lazyType(() => import('./NewSquare')), group: S4 },
];

let lastType1 = null; // the chip chosen last, kept while the page is open (the extra tab unmounts when left)
let lastType2 = null;
let lastType3 = null;
let lastType6 = null;

export function Ch1More() {
  const [type, setType] = useState(() => lastType1 || MORE1[0].id);
  const pick = (id) => { lastType1 = id; setType(id); };
  return <MoreTab types={MORE1} active={type} onPick={pick} />;
}
export function Ch2More() {
  const [type, setType] = useState(() => lastType2 || MORE2[0].id);
  const pick = (id) => { lastType2 = id; setType(id); };
  return <MoreTab types={MORE2} active={type} onPick={pick} />;
}
export function Ch3More() {
  const [type, setType] = useState(() => lastType3 || MORE3[0].id);
  const pick = (id) => { lastType3 = id; setType(id); };
  return <MoreTab types={MORE3} active={type} onPick={pick} />;
}
export function Ch6More() {
  const [type, setType] = useState(() => lastType6 || MORE6[0].id);
  const pick = (id) => { lastType6 = id; setType(id); };
  return <MoreTab types={MORE6} active={type} onPick={pick} />;
}
