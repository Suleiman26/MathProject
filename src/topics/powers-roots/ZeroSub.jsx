'use client';
/* "פשטו ואז הציבו" (qtypes pr-3-5-c): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ה. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-5-c).
   The screen is the shared typed engine ./PowSteps.jsx; the cards, checks and messages are ./zero-sub.js. */
import React from 'react';
import PowSteps from './PowSteps';
import * as mod from './zero-sub';

export default function ZeroSub() {
  return <PowSteps mod={mod} id="pr-3-5-c" />;
}
