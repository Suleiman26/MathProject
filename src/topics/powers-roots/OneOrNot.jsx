'use client';
/* "אחד או לא אחד?" (qtypes pr-3-5-f): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ה. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-5-f).
   The screen is the shared sprint round ./Sprint.jsx; the cards and messages are ./one-or-not.js. */
import React from 'react';
import Sprint from './Sprint';
import * as mod from './one-or-not';

export default function OneOrNot() {
  return <Sprint mod={mod} id="pr-3-5-f" />;
}
