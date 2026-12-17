'use client';
/* "שלוש אותיות" (qtypes pr-3-7-g): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ז. ביטוי מעורב"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-7-g).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./three-letters.js. */
import React from 'react';
import PowSteps from './PowSteps';
import * as mod from './three-letters';

export default function ThreeLetters() {
  return <PowSteps mod={mod} id="pr-3-7-g" />;
}
