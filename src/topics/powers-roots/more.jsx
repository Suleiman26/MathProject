'use client';
/* Tab "תרגול נוסף" of chapters "1. הבנת חזקות", "2. חוקי חזקות", "3. פרמטרי" and "4. שורשים" (qtypes): each chapter's
   extra question types, one chip each (shared chip row: src/components/MoreTab.jsx). Mounted from Topic.jsx
   (display patches in the chapter-1 sub-tab row, the chapter-2 law row, the chapter-3 and chapter-4 sub rows,
   tools/display-patches.json). A new type = one more entry in MORE (ch. 1), MORE2, MORE3 or MORE4.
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
];

let lastType2 = null; // chapter 2: the chip chosen last, kept while the page is open

export function Ch2More() {
  const [type, setType] = useState(() => lastType2 || MORE2[0].id);
  const pick = (id) => { lastType2 = id; setType(id); };
  return <MoreTab types={MORE2} active={type} onPick={pick} />;
}

const MORE3 = [
  { id: 'pr-3-1-b', label: 'כפל או חיבור?', Comp: MulOrAdd, group: 'א. כפל פשוט' },
  { id: 'pr-3-3-b', label: 'המקדם שנשכח', Comp: LostCoef, group: 'ג. חזקה עם מקדם' },
];

let lastType3 = null; // chapter 3: the chip chosen last, kept while the page is open

export function Ch3More() {
  const [type, setType] = useState(() => lastType3 || MORE3[0].id);
  const pick = (id) => { lastType3 = id; setType(id); };
  return <MoreTab types={MORE3} active={type} onPick={pick} />;
}

const MORE4 = [
  { id: 'pr-4-1-b', label: 'בין אילו מספרים?', Comp: BetweenRoots, group: 'א. שורשים מדויקים' },
  { id: 'pr-4-2-b', label: 'מה יצא מהשורש?', Comp: RootOut, group: 'ב. פישוט שורשים' },
  { id: 'pr-4-3-a', label: 'שורש של סכום', Comp: RootSum, group: 'ג. פעולות עם שורשים' },
];

let lastType4 = null; // chapter 4: the chip chosen last, kept while the page is open

export function Ch4More() {
  const [type, setType] = useState(() => lastType4 || MORE4[0].id);
  const pick = (id) => { lastType4 = id; setType(id); };
  return <MoreTab types={MORE4} active={type} onPick={pick} />;
}
