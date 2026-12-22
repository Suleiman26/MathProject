'use client';
/* Tab "תרגול נוסף" of chapters "1. הבנת חזקות", "2. חוקי חזקות", "3. פרמטרי", "4. שורשים" and "5. הכל יחד" (qtypes): each chapter's
   extra question types, one chip each (shared chip row: src/components/MoreTab.jsx). Mounted from Topic.jsx
   (display patches in the chapter-1 sub-tab row, the chapter-2 law row, the chapter-3 and chapter-4 sub rows,
   the chapter-5 difficulty row, tools/display-patches.json). A new type = one more entry in MORE (ch. 1), MORE2,
   MORE3, MORE4 or MORE5. Chapter 5 has no sub-units (its buttons are difficulty levels): no `group`.
   Chapters 2–4 are GROUPED by their own sub-units (`group` = the chapter's button text: id pr-2-N-x →
   law N "N. <law>"; pr-3-N-x / pr-4-N-x → the N-th letter button "א. כפל פשוט" …): a row of group pills above the chips. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import BaseSign from './BaseSign';
import StoryPower from './StoryPower';
import SpecialBases from './SpecialBases';
import WhichRight from './WhichRight';
import HiddenBase from './HiddenBase';
import KiloMega from './KiloMega';
import OpenClose from './OpenClose';
import SplitTiles from './SplitTiles';
import CanAdd from './CanAdd';
import MissingExp from './MissingExp';
import MulDiv from './MulDiv';
import GrowStory from './GrowStory';
import PassThousand from './PassThousand';
import TreeSplit from './TreeSplit';
import GroupClose from './GroupClose';
import PowerForms from './PowerForms';
import MulOrAdd from './MulOrAdd';
import LostCoef from './LostCoef';
import BetweenRoots from './BetweenRoots';
import RootOut from './RootOut';
import RootSum from './RootSum';
import BackCheck from './BackCheck';
import MakeOne from './MakeOne';
import WhoBigger from './WhoBigger';
import RootPower from './RootPower';
import NegCoef from './NegCoef';
import CoefMul from './CoefMul';
import TwoBrackets from './TwoBrackets';
import SignCoef from './SignCoef';
import ZeroSub from './ZeroSub';
import ThreeLetters from './ThreeLetters';
import ExactRoots from './ExactRoots';
import IntoRoot from './IntoRoot';
import SimplestRoot from './SimplestRoot';
import CoefRoots from './CoefRoots';
import BiggerPower from './BiggerPower';
import PowOrMul from './PowOrMul';
import QuickJoin from './QuickJoin';
import FracSign from './FracSign';
import ProdNotSum from './ProdNotSum';
import ZeroInside from './ZeroInside';
import ZeroExp from './ZeroExp';
import FracNeg from './FracNeg';
import MinusWhere from './MinusWhere';
import DecTen from './DecTen';
import InnerExp from './InnerExp';
import AreaSide from './AreaSide';
import TwoLetDiv from './TwoLetDiv';
import ZeroEnd from './ZeroEnd';
import WhichWrite from './WhichWrite';
import ThreeSubs from './ThreeSubs';
import SameQuot from './SameQuot';
import FactorGrid from './FactorGrid';
import TenZeros from './TenZeros';
import PowLine from './PowLine';
import MulPyramid from './MulPyramid';
import WhereWrong from './WhereWrong';
import GardenFence from './GardenFence';
import NumCheck from './NumCheck';
import CrossZero from './CrossZero';
import ZeroBreak from './ZeroBreak';
import GrowShrink from './GrowShrink';
import RootLine from './RootLine';
import MatchExpr from './MatchExpr';
import TwoWays from './TwoWays';
import SortRoots from './SortRoots';
import ExpRule from './ExpRule';
import OneOrNot from './OneOrNot';
import BracketWays from './BracketWays';
import RootFill from './RootFill';
import BaseDisguise from './BaseDisguise';
import SplitBase from './SplitBase';
import { lazyType } from '@/components/geo/GeoHost';
import TwoPans from './TwoPans';
import WeightsBalloons from './WeightsBalloons';

const MORE = [
  { id: 'pr-1-1-b', label: 'מי הבסיס? סוגריים ומינוס', Comp: BaseSign },
  { id: 'pr-1-1-g', label: 'בניין של ארבעות', Comp: StoryPower },
  { id: 'pr-1-2-a', label: 'בסיסים מיוחדים', Comp: SpecialBases },
  { id: 'pr-1-2-c', label: 'חיידקים שמכפילים את עצמם', Comp: GrowStory },
  { id: 'pr-1-2-e', label: 'מתי עוברים את האלף?', Comp: PassThousand },
  { id: 'pr-1-1-e', label: 'עץ מתפצל', Comp: TreeSplit },
  { id: 'pr-1-1-d', label: 'מקבצים וסוגרים', Comp: GroupClose },
  { id: 'pr-1-1-f', label: 'חזקה, כפל ומילים', Comp: PowerForms },
];

let lastType = null; // the chip chosen last, kept while the page is open

export function Ch1More() {
  const [type, setType] = useState(() => lastType || MORE[0].id);
  const pick = (id) => { lastType = id; setType(id); };
  return <MoreTab types={MORE} active={type} onPick={pick} />;
}

const MORE2 = [
  { id: 'pr-2-1-a', label: 'איזו תשובה נכונה?', Comp: WhichRight, group: '1. כפל חזקות' },
  { id: 'pr-2-1-b', label: 'בסיס מוסתר', Comp: HiddenBase, group: '1. כפל חזקות' },
  { id: 'pr-2-1-g', label: 'קילו, מגה, גיגה', Comp: KiloMega, group: '1. כפל חזקות' },
  { id: 'pr-2-1-d', label: 'פותחים ובודקים', Comp: OpenClose, group: '1. כפל חזקות' },
  { id: 'pr-2-1-e', label: 'מפרקים לשני גורמים', Comp: SplitTiles, group: '1. כפל חזקות' },
  { id: 'pr-2-1-f', label: 'אפשר לחבר מעריכים?', Comp: CanAdd, group: '1. כפל חזקות' },
  { id: 'pr-2-2-b', label: 'המעריך החסר', Comp: MissingExp, group: '2. חילוק חזקות' },
  { id: 'pr-2-2-g', label: 'כפל וחילוק יחד', Comp: MulDiv, group: '2. חילוק חזקות' },
  { id: 'pr-2-2-e', label: 'אותה מנה, שלוש דרכים', Comp: SameQuot, group: '2. חילוק חזקות' },
  { id: 'pr-2-3-a', label: 'מי גדולה יותר?', Comp: BiggerPower, group: '3. חזקה של חזקה' },
  { id: 'pr-2-3-g', label: 'כופלים או מחברים?', Comp: PowOrMul, group: '3. חזקה של חזקה' },
  { id: 'pr-2-3-d', label: 'מלבן של גורמים', Comp: FactorGrid, group: '3. חזקה של חזקה' },
  { id: 'pr-2-3-e', label: 'בסיס בתחפושת', Comp: BaseDisguise, group: '3. חזקה של חזקה' },
  { id: 'pr-2-4-a', label: 'חשבון מהיר הפוך', Comp: QuickJoin, group: '4. חזקה של מכפלה' },
  { id: 'pr-2-4-b', label: 'שבר וסימן מינוס', Comp: FracSign, group: '4. חזקה של מכפלה' },
  { id: 'pr-2-4-c', label: 'מכפלה כן, סכום לא', Comp: ProdNotSum, group: '4. חזקה של מכפלה' },
  { id: 'pr-2-4-f', label: 'כמה אפסים בסוף?', Comp: TenZeros, group: '4. חזקה של מכפלה' },
  { id: 'pr-2-4-e', label: 'מפרקים את הבסיס', Comp: SplitBase, group: '4. חזקה של מכפלה' },
  { id: 'pr-2-5-g', label: 'אפס בתוך תרגיל', Comp: ZeroInside, group: '5. חזקה אפס' },
  { id: 'pr-2-5-h', label: 'איזה מעריך חסר?', Comp: ZeroExp, group: '5. חזקה אפס' },
  { id: 'pr-2-6-b', label: 'שבר בחזקה שלילית', Comp: FracNeg, group: '6. חזקה שלילית' },
  { id: 'pr-2-6-c', label: 'מינוס במעריך או בבסיס?', Comp: MinusWhere, group: '6. חזקה שלילית' },
  { id: 'pr-2-6-g', label: 'עשרוני כחזקה של 10', Comp: DecTen, group: '6. חזקה שלילית' },
  { id: 'pr-2-6-d', label: 'חזקות על הציר', Comp: PowLine, group: '6. חזקה שלילית' },
  { id: 'pr-2-6-f', label: 'חוצים את האפס', Comp: CrossZero, group: '6. חזקה שלילית' },
];

let lastType2 = null; // chapter 2: the chip chosen last, kept while the page is open

export function Ch2More() {
  const [type, setType] = useState(() => lastType2 || MORE2[0].id);
  const pick = (id) => { lastType2 = id; setType(id); };
  return <MoreTab types={MORE2} active={type} onPick={pick} />;
}

const MORE3 = [
  { id: 'pr-3-1-a', label: 'כפל עם מקדמים', Comp: CoefMul, group: 'א. כפל פשוט' },
  { id: 'pr-3-1-b', label: 'כפל או חיבור?', Comp: MulOrAdd, group: 'א. כפל פשוט' },
  { id: 'pr-3-1-c', label: 'פירמידת כפל', Comp: MulPyramid, group: 'א. כפל פשוט' },
  { id: 'pr-3-1-d', label: 'שלושה אריחים', Comp: lazyType(() => import('./ThreeTiles')), group: 'א. כפל פשוט' },
  { id: 'pr-3-2-g', label: 'שני סוגריים', Comp: TwoBrackets, group: 'ב. חזקה של חזקה + כפל' },
  { id: 'pr-3-2-b', label: 'המעריך הפנימי', Comp: InnerExp, group: 'ב. חזקה של חזקה + כפל' },
  { id: 'pr-3-2-e', label: 'כופלים, מחברים או מחסרים?', Comp: ExpRule, group: 'ב. חזקה של חזקה + כפל' },
  { id: 'pr-3-3-a', label: 'מקדם שלילי', Comp: SignCoef, group: 'ג. חזקה עם מקדם' },
  { id: 'pr-3-3-b', label: 'המקדם שנשכח', Comp: LostCoef, group: 'ג. חזקה עם מקדם' },
  { id: 'pr-3-3-f', label: 'מה היה בסוגריים?', Comp: BracketWays, group: 'ג. חזקה עם מקדם' },
  { id: 'pr-3-4-g', label: 'בודקים בכפל', Comp: BackCheck, group: 'ד. חילוק' },
  { id: 'pr-3-4-b', label: 'מהשטח לצלע', Comp: AreaSide, group: 'ד. חילוק' },
  { id: 'pr-3-4-c', label: 'שתי אותיות ומעריך סמוי', Comp: TwoLetDiv, group: 'ד. חילוק' },
  { id: 'pr-3-4-e', label: 'מאזניים של שני צדדים', Comp: TwoPans, group: 'ד. חילוק' },
  { id: 'pr-3-5-b', label: 'השלימו כך שייצא 1', Comp: MakeOne, group: 'ה. חזקה אפס' },
  { id: 'pr-3-5-c', label: 'פשטו ואז הציבו', Comp: ZeroSub, group: 'ה. חזקה אפס' },
  { id: 'pr-3-5-g', label: 'אפס שמתגלה בסוף', Comp: ZeroEnd, group: 'ה. חזקה אפס' },
  { id: 'pr-3-5-d', label: 'ה-x שמקלקל', Comp: ZeroBreak, group: 'ה. חזקה אפס' },
  { id: 'pr-3-5-f', label: 'אחד או לא אחד?', Comp: OneOrNot, group: 'ה. חזקה אפס' },
  { id: 'pr-3-6-h', label: 'מי גדול יותר?', Comp: WhoBigger, group: 'ו. חזקה שלילית' },
  { id: 'pr-3-6-a', label: 'איזו כתיבה נכונה?', Comp: WhichWrite, group: 'ו. חזקה שלילית' },
  { id: 'pr-3-6-g', label: 'מציבים שלושה מספרים', Comp: ThreeSubs, group: 'ו. חזקה שלילית' },
  { id: 'pr-3-6-e', label: 'ככל ש-x גדל', Comp: GrowShrink, group: 'ו. חזקה שלילית' },
  { id: 'pr-3-6-d', label: 'משקולות ובלונים', Comp: WeightsBalloons, group: 'ו. חזקה שלילית' },
  { id: 'pr-3-7-g', label: 'שלוש אותיות', Comp: ThreeLetters, group: 'ז. ביטוי מעורב' },
  { id: 'pr-3-7-b', label: 'איפה השתבש?', Comp: WhereWrong, group: 'ז. ביטוי מעורב' },
  { id: 'pr-3-7-d', label: 'התאמת ביטויים', Comp: MatchExpr, group: 'ז. ביטוי מעורב' },
  { id: 'pr-3-7-e', label: 'שתי דרכים', Comp: TwoWays, group: 'ז. ביטוי מעורב' },
  { id: 'pr-3-7-f', label: 'ממציאים תרגיל', Comp: lazyType(() => import('./MakeExercise')), group: 'ז. ביטוי מעורב' },
];

let lastType3 = null; // chapter 3: the chip chosen last, kept while the page is open

export function Ch3More() {
  const [type, setType] = useState(() => lastType3 || MORE3[0].id);
  const pick = (id) => { lastType3 = id; setType(id); };
  return <MoreTab types={MORE3} active={type} onPick={pick} />;
}

const MORE4 = [
  { id: 'pr-4-1-a', label: 'שורשים של שברים ועשרוניים', Comp: ExactRoots, group: 'א. שורשים מדויקים' },
  { id: 'pr-4-1-b', label: 'בין אילו מספרים?', Comp: BetweenRoots, group: 'א. שורשים מדויקים' },
  { id: 'pr-4-1-d', label: 'שורש על הציר', Comp: RootLine, group: 'א. שורשים מדויקים' },
  { id: 'pr-4-1-e', label: 'ריבועים נטויים', Comp: lazyType(() => import('./TiltedSquare')), group: 'א. שורשים מדויקים' },
  { id: 'pr-4-2-b', label: 'מה יצא מהשורש?', Comp: RootOut, group: 'ב. פישוט שורשים' },
  { id: 'pr-4-2-f', label: 'זוגות יוצאים', Comp: lazyType(() => import('./RootPairs')), group: 'ב. פישוט שורשים' },
  { id: 'pr-4-2-g', label: 'מכניסים לשורש', Comp: IntoRoot, group: 'ב. פישוט שורשים' },
  { id: 'pr-4-2-h', label: 'מפושט עד הסוף?', Comp: SimplestRoot, group: 'ב. פישוט שורשים' },
  { id: 'pr-4-2-d', label: 'סדרו שורשים בלי מחשבון', Comp: SortRoots, group: 'ב. פישוט שורשים' },
  { id: 'pr-4-3-a', label: 'שורש של סכום', Comp: RootSum, group: 'ג. פעולות עם שורשים' },
  { id: 'pr-4-3-b', label: 'מקדמים וריבוע', Comp: CoefRoots, group: 'ג. פעולות עם שורשים' },
  { id: 'pr-4-3-c', label: 'גדר לגינה ריבועית', Comp: GardenFence, group: 'ג. פעולות עם שורשים' },
  { id: 'pr-4-3-f', label: 'מכפלות שלמות', Comp: lazyType(() => import('./WholeProducts')), group: 'ג. פעולות עם שורשים' },
];

let lastType4 = null; // chapter 4: the chip chosen last, kept while the page is open

export function Ch4More() {
  const [type, setType] = useState(() => lastType4 || MORE4[0].id);
  const pick = (id) => { lastType4 = id; setType(id); };
  return <MoreTab types={MORE4} active={type} onPick={pick} />;
}

const MORE5 = [
  { id: 'pr-5-2-a', label: 'שורש של חזקה: מה נכון?', Comp: RootPower },
  { id: 'pr-5-3-a', label: 'מקדם בחזקה שלילית', Comp: NegCoef },
  { id: 'pr-5-1-d', label: 'בודקים עם מספר', Comp: NumCheck },
  { id: 'pr-5-1-e', label: 'מה היה בפנים?', Comp: RootFill },
];

let lastType5 = null; // chapter 5: the chip chosen last, kept while the page is open

export function Ch5More() {
  const [type, setType] = useState(() => lastType5 || MORE5[0].id);
  const pick = (id) => { lastType5 = id; setType(id); };
  return <MoreTab types={MORE5} active={type} onPick={pick} />;
}
