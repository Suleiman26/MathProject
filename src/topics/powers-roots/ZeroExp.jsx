'use client';
/* "איזה מעריך חסר?" (qtypes pr-2-5-h): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "5. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-5-h).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./zero-exp.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-2-typed.css (pq2-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import PowSteps from './PowSteps';
import * as mod from './zero-exp';

export default function ZeroExp() {
  return <PowSteps mod={mod} id="pr-2-5-h" />;
}
