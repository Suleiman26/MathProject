'use client';
/* The topic "מערכת משוואות" (fixes board #84): the chapter of the "חדש" module, as its own topic.
   Built on the engine of the "חדש" module (src/topics/new/: Module.jsx, Engine.jsx, core.js).
   Tab "תרגול נוסף" (qtypes): the chapter's extra question types, one chip each (src/components/MoreTab.jsx).
   Link to one type: /topics/systems?sub=תרגול נוסף&type=<id> (no ch=: the page has no chapter buttons). */
import React, { useState } from 'react';
import CHAPTERS from './chapters';
import ModuleApp from '../new/Module';
import MoreTab from '../../components/MoreTab';
import GuessTable from './GuessTable';
import MethodPick from './MethodPick';
import Multipliers from './Multipliers';
import Balances from './Balances';
import SumDiff from './SumDiff';

/* the chapter's extra question types, in the order of their chips (a new type = one more line) */
const MORE = [
  { id: 'sy-1-1-a', label: 'ניחוש בטבלה', Comp: GuessTable },
  { id: 'sy-1-1-c', label: 'איזו שיטה מתאימה?', Comp: MethodPick },
  { id: 'sy-1-2-e', label: 'מצאו את המכפילים', Comp: Multipliers },
  { id: 'sy-1-2-d', label: 'שני מאזניים', Comp: Balances },
  { id: 'sy-1-2-f', label: 'יחד ובהפרש בפסים', Comp: SumDiff },
];

function More() {
  const [type, setType] = useState(MORE[0].id);
  return <MoreTab types={MORE} active={type} onPick={setType} />;
}

const EXTRA = { systems: [{ id: 'more', name: 'תרגול נוסף', render: () => <More /> }] };

export default function App() {
  return <ModuleApp title="מערכת משוואות" sub="כיתה ח׳" chapters={CHAPTERS} extra={EXTRA} />;
}
