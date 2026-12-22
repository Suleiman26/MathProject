'use client';
/* Tab "תרגול נוסף" of the inequalities topic (qtypes batches ineq-1, sort-4 and numline-1; plans design/qtypes-build/
   _night-build/plan-inequalities-1.md, plan-numline.md). Chip row: src/components/MoreTab.jsx (chapter 2 has more than 6 types:
   three groups).
   IQ_MORE: chapter → its extra types [{ id, label, Comp }]; id = the qtype id, so the link is
   ?ch=<chapter>&sub=תרגול נוסף&type=<id>. Every Comp loads only when its chip is opened (lazyType), and only the lazy
   WhatsWrong.jsx and NearEnd.jsx may import from ./Topic (no import circle).
     1  "1. אי-שוויון פשוט"    Topic.jsx, through GeoHost (a row "תרגול · תרגול נוסף" above his exercise)
     2  "2. ציר מספרים"         Topic.jsx Ch2: MoreBtn at the end of his .sub-tabs row + MorePanel
     3  "3. מערכת אי-שוויונות"  Topic.jsx, through GeoHost, as chapter 1
     4  "4. אי-שוויון ריבועי"   an engine chapter: CH4_EXTRA is one more tab of ../new/Mount
   Shared parts: ./iq-ui.jsx, ./iq-kit.js, src/styles/qt-iq-kit.css */
import React from 'react';
import '@/styles/qt-iq-kit.css';
import { MorePanel, MORE_LABEL, lazyType } from '@/components/geo/GeoHost';

/* ineq-2-2-b "צובעים תחום" and ineq-3-1-c "וגם מול או" are built and tested but OFF: they use the word "או", which the topic
   teaches only in chapter 4, and wait for Sulaiman's yes. To switch them on: change false to true here, and add their two entries
   to src/admin/qtypes/built.json. (To look at them meanwhile: /dev/line?t=parts and ?t=andor.) */
const OR_TYPES_ON = false;

const LOOK = 'מתבוננים בציר', MARK = 'מסמנים', WORDS = 'מילים ומספרים';     // the groups of chapter 2
export const IQ_MORE = {
  1: [
    { id: 'ineq-1-1-c', label: 'סיפורים', Comp: lazyType(() => import('./Stories')) },
    { id: 'ineq-1-1-d', label: 'מתי הסימן מתהפך?', Comp: lazyType(() => import('./FlipOrder')) },
    { id: 'ineq-1-1-a', label: 'צעד אחר צעד', Comp: lazyType(() => import('./AllSteps')) },
    { id: 'ineq-1-1-f', label: 'מאזניים נוטים', Comp: lazyType(() => import('./TiltScale')) },
    { id: 'ineq-1-1-e', label: 'איפה הנורה נדלקת?', Comp: lazyType(() => import('./LampSwitch')) },
  ],
  2: [
    { id: 'ineq-2-1-a', group: LOOK, label: 'שני קצוות', Comp: lazyType(() => import('./TwoEnds')) },
    { id: 'ineq-2-1-e', group: LOOK, label: 'התחום הנסתר', Comp: lazyType(() => import('./HiddenRange')) },
    { id: 'ineq-2-1-c', group: LOOK, label: 'מה לא נכון כאן?', Comp: lazyType(() => import('./WhatsWrong')) },
    { id: 'ineq-2-1-d', group: LOOK, label: 'ארבעה ציורים', Comp: lazyType(() => import('./FourRays')) },
    { id: 'ineq-2-2-d', group: MARK, label: 'משפט על הציר', Comp: lazyType(() => import('./SayOnLine')) },
    { id: 'ineq-2-2-e', group: MARK, label: 'הקצה שנוסע', Comp: lazyType(() => import('./MovingRay')) },
    ...(OR_TYPES_ON ? [{ id: 'ineq-2-2-b', group: MARK, label: 'צובעים תחום', Comp: lazyType(() => import('./TwoParts')) }] : []),
    { id: 'ineq-2-1-b', group: WORDS, label: 'ממילים לסימן', Comp: lazyType(() => import('./WordsSign')) },
    { id: 'ineq-2-2-a', group: WORDS, label: 'זה פתרון?', Comp: lazyType(() => import('./IsSolution')) },
    { id: 'ineq-2-3-c', group: WORDS, label: 'מי מתאים?', Comp: lazyType(() => import('./WhoFits')) },
    { id: 'ineq-2-3-e', group: WORDS, label: 'ליד הקצה', Comp: lazyType(() => import('./NearEnd')) },
  ],
  3: [
    { id: 'ineq-3-1-d', label: 'שלושה חלקים', Comp: lazyType(() => import('./ThreeParts')) },
    { id: 'ineq-3-1-a', label: 'התחום המשותף', Comp: lazyType(() => import('./TwoTogether')) },
    { id: 'ineq-3-1-f', label: 'שני תנאים', Comp: lazyType(() => import('./TwoConditions')) },
    { id: 'ineq-3-1-e', label: 'בונים מערכת', Comp: lazyType(() => import('./BuildSystem')) },
    ...(OR_TYPES_ON ? [{ id: 'ineq-3-1-c', label: 'וגם מול או', Comp: lazyType(() => import('./AndOr')) }] : []),
  ],
  4: [
    { id: 'ineq-4-1-b', label: 'כל מספר או אף מספר', Comp: lazyType(() => import('./AllNone')) },
    { id: 'ineq-4-1-a', label: 'קודם לסדר', Comp: lazyType(() => import('./TidyFirst')) },
    { id: 'ineq-4-1-f', label: 'איזו תשובה תצא?', Comp: lazyType(() => import('./AnswerShape')) },
    { id: 'ineq-4-1-d', label: 'בנו את הפרבולה', Comp: lazyType(() => import('./BuildParabola')) },
  ],
};
export const CH4_EXTRA = IQ_MORE[4].length ? [{ id: 'more', name: MORE_LABEL, render: () => <MorePanel list={IQ_MORE[4]} /> }] : [];
