'use client';
/* "מקדמים וריבוע" (qtypes pr-4-3-b): a chip of tab "תרגול נוסף" in chapter "4. שורשים" (./more.jsx Ch4More;
   link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-3-b).
   The screen is the shared typed engine ./RootSteps.jsx; the cards, checks and messages are ./coef-roots.js. */
import React from 'react';
import RootSteps from './RootSteps';
import * as mod from './coef-roots';

export default function CoefRoots() {
  return <RootSteps mod={mod} id="pr-4-3-b" />;
}
