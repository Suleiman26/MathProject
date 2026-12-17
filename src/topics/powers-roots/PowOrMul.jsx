'use client';
/* "כופלים או מחברים?" (qtypes pr-2-3-g): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "3. חזקה של חזקה"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-3-g).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./pow-or-mul.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + this batch's src/styles/qt-pr-2-typed.css (pq2-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import PowSteps from './PowSteps';
import * as mod from './pow-or-mul';

export default function PowOrMul() {
  return <PowSteps mod={mod} id="pr-2-3-g" />;
}
