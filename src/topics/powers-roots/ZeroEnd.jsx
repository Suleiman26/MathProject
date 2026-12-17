'use client';
/* "אפס שמתגלה בסוף" (qtypes pr-3-5-g): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ה. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-5-g).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./zero-end.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-2-typed.css + src/styles/qt-pr-3-d.css (pq3d-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import '@/styles/qt-pr-3-d.css';
import PowSteps from './PowSteps';
import * as mod from './zero-end';

export default function ZeroEnd() {
  return <PowSteps mod={mod} id="pr-3-5-g" />;
}
