'use client';
/* "המעריך הפנימי" (qtypes pr-3-2-b): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ב. חזקה של חזקה + כפל"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-2-b).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./inner-exp.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-2-typed.css + src/styles/qt-pr-3-d.css (pq3d-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import '@/styles/qt-pr-3-d.css';
import PowSteps from './PowSteps';
import * as mod from './inner-exp';

export default function InnerExp() {
  return <PowSteps mod={mod} id="pr-3-2-b" />;
}
