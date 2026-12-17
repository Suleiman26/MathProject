'use client';
/* "מינוס במעריך או בבסיס?" (qtypes pr-2-6-c): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group "6. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-6-c).
   The screen is the shared typed engine ./PowSteps.jsx (choice steps); the cards, checks and messages are ./minus-where.js.
   Styles: the engine's src/styles/qt-pr-3-typed.css + src/styles/qt-pr-2-typed.css (pq2-*). */
import React from 'react';
import '@/styles/qt-pr-2-typed.css';
import PowSteps from './PowSteps';
import * as mod from './minus-where';

export default function MinusWhere() {
  return <PowSteps mod={mod} id="pr-2-6-c" />;
}
