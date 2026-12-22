'use client';
/* "שתי דרכים, אותה תשובה" (qtypes pr-3-7-e): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ז. ביטוי מעורב"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-7-e).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./two-ways.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-3-7-e.css */
import React from 'react';
import '@/styles/qt-pr-3-7-e.css';
import PowSteps from './PowSteps';
import * as mod from './two-ways';

export default function TwoWays() {
  return <PowSteps mod={mod} id="pr-3-7-e" />;
}
