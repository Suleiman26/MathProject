'use client';
/* "משפט על הציר" (qtypes ineq-2-2-d): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   Frame: IQRun (./iq-ui.jsx); step: the shared number line (src/components/line). Logic: ./say-on-line.js */
import React from 'react';
import { lineStep } from '@/components/line/LineStep';
import { IQRun, Glued } from './iq-ui';
import { makeDeck, spec, lesson, TEXT } from './say-on-line';

export default function SayOnLine() {
  return <IQRun makeDeck={makeDeck} view={(it) => ({ title: TEXT.title, head: <p className="iqk-given iql-say"><Glued text={it.text} /></p>, steps: [lineStep(spec(it))], lesson: lesson(it) })} />;
}
