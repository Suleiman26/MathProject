'use client';
/* Tab "תרגול נוסף" of chapters "1 — חוק הפילוג המורחב" and "2 — פירוק לגורמים" (qtypes ea-*): each chapter's extra
   question types, one chip each (shared chip row: src/components/MoreTab.jsx). Mounted from Topic.jsx through the
   chapters' `extra` lists (CH1_EXTRA / CH2_EXTRA, after END ORIGINAL: no display patch). A new type = one more entry
   in MORE1 or MORE2. MORE1: no `group` (Fable 2026-12-19: a group row repeated the chapter's own tabs). MORE2 has 9
   types (batch 2), so 3 groups of 3, named by what the student does and checked against the chapter's own buttons
   (הוצאת גורם משותף, פירוק טרינום, פירוק בעזרת כפל מקוצר, איזו שיטה מתאימה?, מעורב: פירוק לגורמים): no group name repeats
   or nearly repeats one ("מוציאים גורם" would echo "הוצאת גורם משותף", so the first group is "לפני הסוגריים"). Every type runs in the statistics StepRun frame (../statistics/more-run.jsx).
   Link to one type: ?ch=<chapter button>&sub=תרגול נוסף&type=<id>. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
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

export const MORE1 = [
  { id: 'ea-1-1-c', label: 'בדיקה בהצבה', Comp: CheckSub },
  { id: 'ea-6-2-a', label: 'חשבון בראש', Comp: MentalSq },
  { id: 'ea-6-2-b', label: 'תמיד, לפעמים, אף פעם', Comp: AlwaysSome },
];
const G1 = 'לפני הסוגריים', G2 = 'משלימים מספרים', G3 = 'שני שלבים ובחירה';
export const MORE2 = [
  { id: 'ea-2-1-a', label: 'גורם שלילי', Comp: NegFactor, group: G1 },
  { id: 'ea-2-1-g', label: 'נשאר 1', Comp: OneLeft, group: G1 },
  { id: 'ea-2-1-c', label: 'הגורם הגדול', Comp: BiggestFactor, group: G1 },
  { id: 'ea-2-2-a', label: 'מכפלה וסכום', Comp: ProductSum, group: G2 },
  { id: 'ea-2-2-c', label: 'פותרים משוואה', Comp: SolveEq, group: G2 },
  { id: 'ea-1-1-a', label: 'מה חסר בריבוע', Comp: MissingSq, group: G2 },
  { id: 'ea-6-1-g', label: 'גורם ואז נוסחה', Comp: CfFormula, group: G3 },
  { id: 'ea-2-3-c', label: 'פירוק בשני שלבים', Comp: CfTrinomial, group: G3 },
  { id: 'ea-2-3-a', label: 'מתפרק או לא?', Comp: WhichMethod, group: G3 }, // not "בוחרים שיטה": it read as the track button "איזו שיטה מתאימה?"
];

let lastType1 = null; // the chip chosen last, kept while the page is open (the extra tab unmounts when left)
let lastType2 = null;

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
