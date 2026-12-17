'use client';
/* "שורשים של שברים ועשרוניים" (qtypes pr-4-1-a): a chip of tab "תרגול נוסף" in chapter "4. שורשים" (./more.jsx Ch4More;
   link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-1-a).
   The screen is the shared typed engine ./RootSteps.jsx; the cards, checks and messages are ./exact-roots.js. */
import React from 'react';
import RootSteps from './RootSteps';
import * as mod from './exact-roots';

export default function ExactRoots() {
  return <RootSteps mod={mod} id="pr-4-1-a" />;
}
