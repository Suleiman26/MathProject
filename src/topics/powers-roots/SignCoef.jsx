'use client';
/* "מקדם שלילי" (qtypes pr-3-3-a): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ג. חזקה עם מקדם"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-3-a).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./sign-coef.js. */
import React from 'react';
import PowSteps from './PowSteps';
import * as mod from './sign-coef';

export default function SignCoef() {
  return <PowSteps mod={mod} id="pr-3-3-a" />;
}
