'use client';
/* "בסיס בתחפושת" (qtypes pr-2-3-e): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "3. חזקה של חזקה"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-3-e).
   Five powers with bases 4, 8, 16 go onto the five powers of 2 they equal. The board, input (drag / tap / keyboard),
   checking, stats (one step-card, text-only `fb err`, one win) and end card are the shared matching tool
   ./MatchExpr.jsx; this file only feeds it the card generator and texts of ./base-disguise.js.
   Styles: src/styles/qt-pr-3-7-d.css (pmx-) + src/styles/qt-pr-2-3-e.css (pbd-). */
import React from 'react';
import '@/styles/qt-pr-2-3-e.css';
import MatchExpr from './MatchExpr';
import * as LOGIC from './base-disguise';

export default function BaseDisguise() {
  return <MatchExpr logic={LOGIC} cls="pbd" />;
}
