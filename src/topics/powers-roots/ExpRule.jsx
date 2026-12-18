'use client';
/* "כופלים, מחברים או מחסרים?" (qtypes pr-3-2-e): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group
   "ב. חזקה של חזקה + כפל" (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-2-e).
   The screen is the shared sprint round ./Sprint.jsx; the cards and messages are ./exp-rule.js. */
import React from 'react';
import Sprint from './Sprint';
import * as mod from './exp-rule';

export default function ExpRule() {
  return <Sprint mod={mod} id="pr-3-2-e" />;
}
