'use client';
/* "שבר וסימן מינוס" (qtypes pr-2-4-b): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "4. חזקה של מכפלה"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-4-b).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./frac-sign.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + this batch's src/styles/qt-pr-2-typed.css (pq2-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import PowSteps from './PowSteps';
import * as mod from './frac-sign';

export default function FracSign() {
  return <PowSteps mod={mod} id="pr-2-4-b" />;
}
