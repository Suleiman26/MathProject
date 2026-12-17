'use client';
/* "שני סוגריים" (qtypes pr-3-2-g): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ב. חזקה של חזקה + כפל"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-2-g).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./two-brackets.js. */
import React from 'react';
import PowSteps from './PowSteps';
import * as mod from './two-brackets';

export default function TwoBrackets() {
  return <PowSteps mod={mod} id="pr-3-2-g" />;
}
