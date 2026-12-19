'use client';
/* Tab "תרגול נוסף" of chapters "1 — חוק הפילוג המורחב" and "2 — פירוק לגורמים" (qtypes ea-*): each chapter's extra
   question types, one chip each (shared chip row: src/components/MoreTab.jsx). Mounted from Topic.jsx through the
   chapters' `extra` lists (CH1_EXTRA / CH2_EXTRA, after END ORIGINAL: no display patch). A new type = one more entry
   in MORE1 or MORE2. `group` = the chapter's own sub-tab / sub-chapter name (ch. 1: "תרגול", "מקרים מיוחדים";
   ch. 2: "הוצאת גורם משותף"). Every type runs in the statistics StepRun frame (../statistics/more-run.jsx).
   Link to one type: ?ch=<chapter button>&sub=תרגול נוסף&type=<id>. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import CheckSub from './CheckSub';
import MentalSq from './MentalSq';
import AlwaysSome from './AlwaysSome';
import NegFactor from './NegFactor';
import OneLeft from './OneLeft';
import BiggestFactor from './BiggestFactor';

export const MORE1 = [
  { id: 'ea-1-1-c', label: 'בדיקה בהצבה', group: 'תרגול', Comp: CheckSub },
  { id: 'ea-6-2-a', label: 'חשבון בראש', group: 'מקרים מיוחדים', Comp: MentalSq },
  { id: 'ea-6-2-b', label: 'תמיד, לפעמים, אף פעם', group: 'מקרים מיוחדים', Comp: AlwaysSome },
];
export const MORE2 = [
  { id: 'ea-2-1-a', label: 'גורם משותף שלילי', group: 'הוצאת גורם משותף', Comp: NegFactor },
  { id: 'ea-2-1-g', label: 'נשאר 1', group: 'הוצאת גורם משותף', Comp: OneLeft },
  { id: 'ea-2-1-c', label: 'הגורם הגדול ביותר', group: 'הוצאת גורם משותף', Comp: BiggestFactor },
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
