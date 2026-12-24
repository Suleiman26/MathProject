'use client';
/* The chapter engine (../new/Mount.jsx) as the equation-solver topic mounts it, plus the topic's own
   "תרגול נוסף" tab for chapters that have extra question types (qtypes). Topic.jsx imports this file
   instead of ../new/Mount, so nothing between its BEGIN / END ORIGINAL markers changes.
   The tab goes into the engine's existing `extra` slot (a .sub-tab after "תרגול", so ?sub= links and the
   answer stats work); its chips come from src/components/MoreTab.jsx.
   MORE: chapter id → its extra types [{ id, label, Comp }]. A new type = one more entry.
   A chapter without an entry is mounted exactly as before. */
import React, { useState } from 'react';
import NewChapter from '../new/Mount';
import { MOUNT_CSS } from '../new/engine-css.js';
import MoreTab from '../../components/MoreTab';
import TwoLettersTab from './TwoLettersTab';
import CoefTab from './CoefTab';
import RightOrNotTab from './RightOrNotTab';
import SortCollectTab from './SortCollectTab';
import FactorTab from './FactorTab';
import MentalTab from './MentalTab';
import RectTab from './RectTab';
import SwapMachinesTab from './SwapMachinesTab';
import NegMulTab from './NegMulTab';
import NoSolutionTab from './NoSolutionTab';
import BackwardTab from './BackwardTab';
import SenseTab from './SenseTab';
import AgesTab from './AgesTab';
import BracketsTab from './BracketsTab';
import SidesTab from './SidesTab';
import DataTab from './DataTab';
import RoadTab from './RoadTab';
import WrongLineTab from './WrongLineTab';
import BarModelTab from './BarModelTab';
import BalanceTab from './BalanceTab';
import WhereFromTab from './WhereFromTab';

const MORE = {
  // "2. כינוס איברים דומים" (link: ?ch=2. כינוס איברים דומים&sub=תרגול נוסף&type=two-letters)
  'like-terms': [
    { id: 'two-letters', label: 'שתי אותיות', Comp: TwoLettersTab },
    { id: 'coef', label: 'מה המקדם?', Comp: CoefTab },
    { id: 'right-or-not', label: 'כינוס נכון או לא?', Comp: RightOrNotTab },
    { id: 'sort', label: 'ממיינים ומכנסים', Comp: SortCollectTab },
    // 'tiles' (אריחים, ./TilesTab.jsx) was taken off at Sulaiman's request (board #180); its files stay, not loaded
  ],
  // "3. חוק הפילוג" (link: ?ch=3. חוק הפילוג&sub=תרגול נוסף&type=factor)
  distributive: [
    { id: 'factor', label: 'הוציאו גורם משותף', Comp: FactorTab },
    { id: 'mental', label: 'חשבון בראש', Comp: MentalTab },
    { id: 'rectangle', label: 'מלבן מחולק', Comp: RectTab },
    { id: 'machines', label: 'מכונות מתחלפות', Comp: SwapMachinesTab },
    { id: 'multiplier', label: 'המכפיל נכנס פנימה', Comp: NegMulTab },
  ],
  // "4. פתרון משוואות": Topic.jsx's own chapter (not an engine chapter), shown by ChapterMore below
  // (link: ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=no-solution)
  solve: [
    { id: 'no-solution', label: 'אין פתרון או כל מספר', Comp: NoSolutionTab },
    { id: 'backward', label: 'מהסוף להתחלה', Comp: BackwardTab },
    { id: 'brackets', label: 'משוואה עם סוגריים', Comp: BracketsTab },
    { id: 'sides', label: 'איפה האגפים נפגשים?', Comp: SidesTab },
    { id: 'mistake', label: 'מצאו את הטעות בפתרון', Comp: WrongLineTab },
    { id: 'balance', label: 'מאזניים חיים', Comp: BalanceTab },
  ],
  // "5. שאלות מילוליות" (engine chapter wordsLinear; link: ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=sense)
  'word-problems': [
    { id: 'sense', label: 'התשובה הגיונית?', Comp: SenseTab },
    { id: 'ages', label: 'גילים: עכשיו ובעוד כמה שנים', Comp: AgesTab },
    { id: 'data', label: 'חבילת הגלישה', Comp: DataTab },
    { id: 'road', label: 'המפגש על הכביש', Comp: RoadTab },
    { id: 'bar-model', label: 'מודל פסים לסיפור', Comp: BarModelTab },
    { id: 'where-from', label: 'מאיפה הגיע כל חלק?', Comp: WhereFromTab },
  ],
};

const lastType = {}; // the chip chosen last in each chapter, kept while the page is open

function More({ chId, types }) {
  const [type, setType] = useState(() => lastType[chId] || types[0].id);
  const pick = (id) => { lastType[chId] = id; setType(id); };
  return <MoreTab types={types} active={type} onPick={pick} />;
}

export default function ChapterHost({ ch, extra = [] }) {
  const types = MORE[ch.id];
  if (!types) return <NewChapter ch={ch} extra={extra} />;
  const tab = { id: 'more', name: 'תרגול נוסף', render: () => <More chId={ch.id} types={types} /> };
  return <NewChapter ch={ch} extra={[...extra, tab]} />;
}

/* The "תרגול נוסף" tab of a chapter Topic.jsx draws itself (chapter 4): the same chips and look as the engine
   chapters' tab. MOUNT_CSS = the engine's nw-* styles (a non-engine chapter does not load them; Mount.jsx does the same). */
export function ChapterMore({ chId }) {
  return (
    <div className="nw">
      <style dangerouslySetInnerHTML={{ __html: MOUNT_CSS }} />
      <More chId={chId} types={MORE[chId]} />
    </div>
  );
}
