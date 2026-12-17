'use client';
/* "מכפלה כן, סכום לא" (qtypes pr-2-4-c): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "4. חזקה של מכפלה"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-4-c).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./prod-not-sum.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + this batch's src/styles/qt-pr-2-typed.css (pq2-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import PowSteps from './PowSteps';
import * as mod from './prod-not-sum';

export default function ProdNotSum() {
  return <PowSteps mod={mod} id="pr-2-4-c" />;
}
