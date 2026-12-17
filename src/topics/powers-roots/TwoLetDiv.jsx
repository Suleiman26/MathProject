'use client';
/* "שתי אותיות ומעריך סמוי" (qtypes pr-3-4-c): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ד. חילוק"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-4-c).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./two-let-div.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-2-typed.css + src/styles/qt-pr-3-d.css (pq3d-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import '@/styles/qt-pr-3-d.css';
import PowSteps from './PowSteps';
import * as mod from './two-let-div';

export default function TwoLetDiv() {
  return <PowSteps mod={mod} id="pr-3-4-c" />;
}
