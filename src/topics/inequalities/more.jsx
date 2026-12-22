'use client';
/* Tab "תרגול נוסף" of the inequalities topic (qtypes batch ineq-1; plan design/qtypes-build/_night-build/
   plan-inequalities-1.md). Chip row: src/components/MoreTab.jsx (max 5 types in a chapter: no `group`).
   IQ_MORE: chapter → its extra types [{ id, label, Comp }]; id = the qtype id, so the link is
   ?ch=<chapter>&sub=תרגול נוסף&type=<id>. Every Comp loads only when its chip is opened (lazyType), and only the lazy
   WhatsWrong.jsx may import from ./Topic (no import circle).
     1  "1. אי-שוויון פשוט"    Topic.jsx, through GeoHost (a row "תרגול · תרגול נוסף" above his exercise)
     2  "2. ציר מספרים"         Topic.jsx Ch2: MoreBtn at the end of his .sub-tabs row + MorePanel
     3  "3. מערכת אי-שוויונות"  Topic.jsx, through GeoHost, as chapter 1
     4  "4. אי-שוויון ריבועי"   an engine chapter: CH4_EXTRA is one more tab of ../new/Mount
   Shared parts: ./iq-ui.jsx, ./iq-kit.js, src/styles/qt-iq-kit.css */
import React from 'react';
import '@/styles/qt-iq-kit.css';
import { MorePanel, MORE_LABEL, lazyType } from '@/components/geo/GeoHost';

export const IQ_MORE = {
  1: [
    { id: 'ineq-1-1-c', label: 'סיפורים', Comp: lazyType(() => import('./Stories')) },
    { id: 'ineq-1-1-a', label: 'צעד אחר צעד', Comp: lazyType(() => import('./AllSteps')) },
  ],
  2: [
    { id: 'ineq-2-1-b', label: 'ממילים לסימן', Comp: lazyType(() => import('./WordsSign')) },
    { id: 'ineq-2-1-a', label: 'שני קצוות', Comp: lazyType(() => import('./TwoEnds')) },
    { id: 'ineq-2-1-c', label: 'מה לא נכון כאן?', Comp: lazyType(() => import('./WhatsWrong')) },
    { id: 'ineq-2-2-a', label: 'זה פתרון?', Comp: lazyType(() => import('./IsSolution')) },
    { id: 'ineq-2-3-c', label: 'מי מתאים?', Comp: lazyType(() => import('./WhoFits')) },
  ],
  3: [
    { id: 'ineq-3-1-d', label: 'שלושה חלקים', Comp: lazyType(() => import('./ThreeParts')) },
    { id: 'ineq-3-1-a', label: 'שני תנאים יחד', Comp: lazyType(() => import('./TwoTogether')) },
  ],
  4: [
    { id: 'ineq-4-1-b', label: 'כל מספר או אף מספר', Comp: lazyType(() => import('./AllNone')) },
    { id: 'ineq-4-1-a', label: 'קודם לסדר', Comp: lazyType(() => import('./TidyFirst')) },
  ],
};
export const CH4_EXTRA = IQ_MORE[4].length ? [{ id: 'more', name: MORE_LABEL, render: () => <MorePanel list={IQ_MORE[4]} /> }] : [];
