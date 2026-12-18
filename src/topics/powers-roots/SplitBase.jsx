'use client';
/* "מפרקים את הבסיס" (qtypes pr-2-4-e): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "4. חזקה של מכפלה"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-4-e).
   Five powers like 12² go onto the five products like 3² · 4² they equal. The board, input (drag / tap / keyboard),
   checking, stats (one step-card, text-only `fb err`, one win) and end card are the shared matching tool
   ./MatchExpr.jsx; this file only feeds it the card generator and texts of ./split-base.js.
   Styles: src/styles/qt-pr-3-7-d.css (pmx-) + src/styles/qt-pr-2-4-e.css (psb-). */
import React from 'react';
import '@/styles/qt-pr-2-4-e.css';
import MatchExpr from './MatchExpr';
import * as LOGIC from './split-base';

export default function SplitBase() {
  return <MatchExpr logic={LOGIC} cls="psb" />;
}
