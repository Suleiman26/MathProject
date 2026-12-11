'use client';
/* Tab "תרגול נוסף" of chapter "1. הבנת חזקות" (qtypes): the chapter's extra question types, one chip each
   (shared chip row: src/components/MoreTab.jsx). Mounted from Topic.jsx (one display patch in the
   chapter-1 sub-tab row, tools/display-patches.json). A new type = one more entry in MORE. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import BaseSign from './BaseSign';
import StoryPower from './StoryPower';
import SpecialBases from './SpecialBases';

const MORE = [
  { id: 'pr-1-1-b', label: 'מי הבסיס? סוגריים ומינוס', Comp: BaseSign },
  { id: 'pr-1-1-g', label: 'בניין של ארבעות', Comp: StoryPower },
  { id: 'pr-1-2-a', label: 'בסיסים מיוחדים', Comp: SpecialBases },
];

let lastType = null; // the chip chosen last, kept while the page is open

export function Ch1More() {
  const [type, setType] = useState(() => lastType || MORE[0].id);
  const pick = (id) => { lastType = id; setType(id); };
  return <MoreTab types={MORE} active={type} onPick={pick} />;
}
