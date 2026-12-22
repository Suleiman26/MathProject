'use client';
/* Tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (qtypes): the chapter's extra question types, one chip each
   (shared chip row: src/components/MoreTab.jsx). This topic is built on the engine of the "חדש" module, so the tab
   is not a display patch: ./Topic.jsx passes `more={{ central: CentralMore }}` to ModuleApp, and the engine adds a
   "תרגול נוסף" step at the end of the chapter's sub-chapter track (src/topics/new/Engine.jsx).
   GROUPED by the chapter's own sub-chapters (`group` = the name on its track: הקדמה, שכיח, ממוצע, חציון, טווח).
   A new type = one more entry in MORE_CENTRAL, groups in the chapter's own order
   (batch stats-c added st-2-2-b, st-2-3-a, st-2-3-c, st-2-4-c, st-2-5-a on the frame ./more-run.jsx; batch stats-d
   added st-2-2-f, st-2-2-g, st-2-3-f, st-2-4-a; batch stats-e added st-2-5-c, st-2-5-e, st-3-1-f, st-4-1-b; batch stats-f added st-4-1-e, st-4-1-f; batch stats-L1 added st-2-3-d, st-2-5-f; dg-2 added st-2-3-e, st-2-5-d on src/components/data).
   Chapters 1, 3, 4 (qtypes batch stats-b): MORE_FREQ / MORE_PROB / MORE_PROB2, no `group` (those chapters have no
   sub-chapters); their types share the frame ./more-run.jsx. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import MeanTF from './MeanTF';
import BossPay from './BossPay';
import PlusAll from './PlusAll';
import PartWhole from './PartWhole';
import SurveyProb from './SurveyProb';
import BuildBag from './BuildBag';
import HalfHalf from './HalfHalf';
import DiceSums from './DiceSums';
import AddMode from './AddMode';
import GuessMean from './GuessMean';
import TwoClass from './TwoClass';
import GapMedian from './GapMedian';
import SameMean from './SameMean';
import LetterMode from './LetterMode';
import DotMode from './DotMode';
import OnePull from './OnePull';
import FreqMedian from './FreqMedian';
import BuildList from './BuildList';
import MulAll from './MulAll';
import ProbScale from './ProbScale';
import TreeFill from './TreeFill';
import AtLeastOne from './AtLeastOne';
import HowMany from './HowMany';
import Balance from './Balance';
import WhichMeasure from './WhichMeasure';
import { lazyType } from '@/components/geo/GeoHost';

const MORE_CENTRAL = [
  { id: 'st-2-2-b', label: 'כמה צריך להוסיף?', Comp: AddMode, group: 'שכיח' },
  { id: 'st-2-2-f', label: 'האות השכיחה', Comp: LetterMode, group: 'שכיח' },
  { id: 'st-2-2-g', label: 'שכיח מדיאגרמת נקודות', Comp: DotMode, group: 'שכיח' },
  { id: 'st-2-3-a', label: 'קודם מנחשים, אחר כך מחשבים', Comp: GuessMean, group: 'ממוצע' },
  { id: 'st-2-3-c', label: 'ממוצע של שתי כיתות', Comp: TwoClass, group: 'ממוצע' },
  { id: 'st-2-3-g', label: 'נכון או לא נכון על ממוצע', Comp: MeanTF, group: 'ממוצע' },
  { id: 'st-2-3-f', label: 'נתון אחד מושך', Comp: OnePull, group: 'ממוצע' },
  { id: 'st-2-3-d', label: 'נקודת האיזון', Comp: Balance, group: 'ממוצע' },
  { id: 'st-2-3-e', label: 'מיישרים עמודות', Comp: lazyType(() => import('./LevelBars')), group: 'ממוצע' },
  { id: 'st-2-4-b', label: 'המשכורת של המנהל', Comp: BossPay, group: 'חציון' },
  { id: 'st-2-4-c', label: 'הנתון החסר והחציון', Comp: GapMedian, group: 'חציון' },
  { id: 'st-2-4-a', label: 'חציון מטבלת שכיחויות', Comp: FreqMedian, group: 'חציון' },
  { id: 'st-2-4-f', label: 'מוסיפים שניים', Comp: lazyType(() => import('./AddTwo')), group: 'חציון' },
  { id: 'st-2-5-a', label: 'שתי כיתות, אותו ממוצע', Comp: SameMean, group: 'טווח' },
  { id: 'st-2-5-b', label: 'כולם קיבלו 5 נקודות', Comp: PlusAll, group: 'טווח' },
  { id: 'st-2-5-c', label: 'בנו רשימה לפי מדדים', Comp: BuildList, group: 'טווח' },
  { id: 'st-2-5-e', label: 'מכפילים את כולם', Comp: MulAll, group: 'טווח' },
  { id: 'st-2-5-f', label: 'איזה מדד עונה?', Comp: WhichMeasure, group: 'טווח' },
  { id: 'st-2-5-d', label: 'מותחים נתונים', Comp: lazyType(() => import('./StretchDots')), group: 'טווח' },
];

let lastType = null; // the chip chosen last, kept while the page is open

export function CentralMore() {
  const [type, setType] = useState(() => lastType || MORE_CENTRAL[0].id);
  const pick = (id) => { lastType = id; setType(id); };
  return <MoreTab types={MORE_CENTRAL} active={type} onPick={pick} />;
}

const MORE_FREQ = [
  { id: 'st-1-1-g', label: 'מהחלק לשלם', Comp: PartWhole },
  { id: 'st-1-1-d', label: 'מרימים עמודות', Comp: lazyType(() => import('./RaiseBars')) },
  { id: 'st-1-1-e', label: 'האחוזים זזים', Comp: lazyType(() => import('./MovingPercents')) },
];
const MORE_PROB = [
  { id: 'st-3-1-g', label: 'הסתברות מטבלת סקר', Comp: SurveyProb },
  { id: 'st-3-1-b', label: 'בנו את השקית', Comp: BuildBag },
  { id: 'st-3-1-c', label: 'חצי-חצי של יוסי', Comp: HalfHalf },
  { id: 'st-3-1-f', label: 'סולם הסיכויים', Comp: ProbScale },
  { id: 'st-3-1-d', label: 'אלף הטלות', Comp: lazyType(() => import('./ManyRolls')) },
];
const MORE_PROB2 = [
  { id: 'st-4-1-c', label: 'איזה סכום סביר יותר?', Comp: DiceSums },
  { id: 'st-4-1-b', label: 'השלימו את העץ', Comp: TreeFill },
  { id: 'st-4-1-e', label: 'לפחות 6 אחד', Comp: AtLeastOne },
  { id: 'st-4-1-f', label: 'כמה הטלות צריך?', Comp: HowMany },
];
/* one chapter's tab: the chip chosen last is kept while the page is open */
function moreOf(types) {
  let last = null;
  return function ChapterMore() {
    const [type, setType] = useState(() => last || types[0].id);
    const pick = (id) => { last = id; setType(id); };
    return <MoreTab types={types} active={type} onPick={pick} />;
  };
}
export const FreqMore = moreOf(MORE_FREQ);
export const ProbMore = moreOf(MORE_PROB);
export const Prob2More = moreOf(MORE_PROB2);
