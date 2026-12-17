'use client';
/* Tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (qtypes): the chapter's extra question types, one chip each
   (shared chip row: src/components/MoreTab.jsx). This topic is built on the engine of the "חדש" module, so the tab
   is not a display patch: ./Topic.jsx passes `more={{ central: CentralMore }}` to ModuleApp, and the engine adds a
   "תרגול נוסף" step at the end of the chapter's sub-chapter track (src/topics/new/Engine.jsx).
   GROUPED by the chapter's own sub-chapters (`group` = the name on its track: הקדמה, שכיח, ממוצע, חציון, טווח).
   A new type = one more entry in MORE_CENTRAL. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import MeanTF from './MeanTF';
import BossPay from './BossPay';
import PlusAll from './PlusAll';

const MORE_CENTRAL = [
  { id: 'st-2-3-g', label: 'נכון או לא נכון על ממוצע', Comp: MeanTF, group: 'ממוצע' },
  { id: 'st-2-4-b', label: 'המשכורת של המנהל', Comp: BossPay, group: 'חציון' },
  { id: 'st-2-5-b', label: 'כולם קיבלו 5 נקודות', Comp: PlusAll, group: 'טווח' },
];

let lastType = null; // the chip chosen last, kept while the page is open

export function CentralMore() {
  const [type, setType] = useState(() => lastType || MORE_CENTRAL[0].id);
  const pick = (id) => { lastType = id; setType(id); };
  return <MoreTab types={MORE_CENTRAL} active={type} onPick={pick} />;
}
