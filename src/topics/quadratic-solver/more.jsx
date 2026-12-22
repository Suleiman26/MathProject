'use client';
/* Tab "תרגול נוסף" of chapters 2–6 (qtypes qs-*): each chapter's extra question types, one chip each (shared
   chip row: src/components/MoreTab.jsx). Types: ./types/. A new type = one more entry in MORE (a chapter without a list
   shows no button). Mounted by 3 one-line display patches inside Topic.jsx App (tools/display-patches.json): the button,
   the panel (chapters 2–5), and `extra={CH6_EXTRA}` at chapter 6's NewChapter.
   Lock (2026-12-21): the tab is locked like his "תרגול" until "הבנתי" is pressed (the button stays enabled, with 🔒, and
   the topic's own sentence shows instead of the exercises), except for a direct link to one type (?type=<id>, the admin
   links): moreLink(ch) remembers it for that chapter while the page is open (MoreTab removes type= from the address).
   Link: ?ch=<chapter button>&sub=תרגול נוסף&type=<id>. */
import React, { useState } from 'react';
import MoreTab from '@/components/MoreTab';
import { lazyType } from '@/components/geo/GeoHost';
import LostRoot from './types/LostRoot';
import ZeroProduct from './types/ZeroProduct';
import SquareBracket from './types/SquareBracket';
import ShortStory from './types/ShortStory';
import HowMany from './types/HowMany';
import CommonCoef from './types/CommonCoef';
import SpecialCases from './types/SpecialCases';
import FullFormula from './types/FullFormula';
import FormulaSlip from './types/FormulaSlip';
import OpenFirst from './types/OpenFirst';
import FirstEquation from './types/FirstEquation';
import RightTriangle from './types/RightTriangle';
import FramePath from './types/FramePath';
import WhoCoefs from './types/WhoCoefs';
import SameNumbers from './types/SameNumbers';
import LiveRect from './types/LiveRect';

export const MORE = {
  2: [
    { id: 'qs-2-1-c', label: 'מכפלה ואפס', Comp: ZeroProduct },
    { id: 'qs-2-1-b', label: 'פתרון שאבד', Comp: LostRoot },
    { id: 'qs-2-1-a', label: 'מקדם גדול מ-1', Comp: CommonCoef },
  ],
  3: [
    { id: 'qs-3-1-b', label: 'סוגריים בריבוע', Comp: SquareBracket },
    { id: 'qs-3-1-c', label: 'סיפור קצר', Comp: ShortStory },
    { id: 'qs-3-1-a', label: 'המקרים המיוחדים', Comp: SpecialCases },
    { id: 'qs-3-1-e', label: 'בלי לפתור', Comp: lazyType(() => import('./types/NoSolving')) },
  ],
  4: [
    { id: 'qs-4-1-b', label: 'כמה פתרונות?', Comp: HowMany },
    { id: 'qs-4-1-a', label: 'פתרון בנוסחה', Comp: FullFormula },
    { id: 'qs-4-1-c', label: 'טעות בנוסחה', Comp: FormulaSlip },
    { id: 'qs-4-1-d', label: 'מי המקדמים?', Comp: WhoCoefs },
  ],
  5: [
    { id: 'qs-5-1-a', label: 'קודם פותחים', Comp: OpenFirst },
  ],
  6: [
    { id: 'qs-6-1-b', label: 'קודם המשוואה', Comp: FirstEquation },
    { id: 'qs-6-1-d', label: 'המלבן שמשתנה', Comp: LiveRect },
    { id: 'qs-6-1-a', label: 'משולש ויתר', Comp: RightTriangle },
    { id: 'qs-6-1-g', label: 'מסגרת ושביל', Comp: FramePath },
    { id: 'qs-6-1-f', label: 'אותם מספרים', Comp: SameNumbers },
  ],
};
/** chapters 2–5 whose tab row gets the button (chapter 6 is drawn by the "חדש" engine: CH6_EXTRA) */
export const hasMore = (ch) => ch < 6 && !!MORE[ch];

const linked = {}; // chapters opened by a direct link to one of their types, while the page is open
export function moreLink(ch) {
  if (!linked[ch] && typeof window !== 'undefined') {
    const id = new URLSearchParams(window.location.search).get('type');
    if (id && (MORE[ch] || []).some((t) => t.id === id)) linked[ch] = true;
  }
  return !!linked[ch];
}

const last = {}; // chapter → the chip chosen last, kept while the page is open (the panel unmounts when left)
export function QsMore({ ch }) {
  const [type, setType] = useState(() => last[ch] || MORE[ch][0].id);
  const pick = (id) => { last[ch] = id; setType(id); };
  return <MoreTab types={MORE[ch]} active={type} onPick={pick} />;
}
export const CH6_EXTRA = [{ id: 'more', name: 'תרגול נוסף', render: () => <QsMore ch={6} /> }];
