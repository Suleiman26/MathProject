'use client';
/* "אפס בתוך תרגיל" (qtypes pr-2-5-g): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "5. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-5-g).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./zero-inside.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-2-typed.css (pq2-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import PowSteps from './PowSteps';
import * as mod from './zero-inside';

export default function ZeroInside() {
  return <PowSteps mod={mod} id="pr-2-5-g" />;
}
