'use client';
/* "כפל עם מקדמים" (qtypes pr-3-1-a): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "א. כפל פשוט"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-1-a).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./coef-mul.js. */
import React from 'react';
import PowSteps from './PowSteps';
import * as mod from './coef-mul';

export default function CoefMul() {
  return <PowSteps mod={mod} id="pr-3-1-a" />;
}
