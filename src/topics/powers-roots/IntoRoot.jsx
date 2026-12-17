'use client';
/* "מכניסים לשורש" (qtypes pr-4-2-g): a chip of tab "תרגול נוסף" in chapter "4. שורשים" (./more.jsx Ch4More;
   link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-2-g).
   The screen is the shared typed engine ./RootSteps.jsx; the cards, checks and messages are ./into-root.js. */
import React from 'react';
import RootSteps from './RootSteps';
import * as mod from './into-root';

export default function IntoRoot() {
  return <RootSteps mod={mod} id="pr-4-2-g" />;
}
