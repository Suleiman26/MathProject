'use client';
/* "בונים מערכת" (qtypes ineq-3-1-e): tab "תרגול נוסף" of chapter "3. מערכת אי-שוויונות" (list ./more.jsx).
   Frame: IQRun (./iq-ui.jsx); both steps: two rows on one axis (src/components/line/LanesStep.jsx), the second starts from the
   drawing of the first (keep). Logic: ./build-system.js */
import React, { useRef } from 'react';
import { lanesStep } from '@/components/line/LanesStep';
import { IQRun } from './iq-ui';
import { makeDeck, spec1, spec2, lesson, TEXT } from './build-system';

export default function BuildSystem() {
  const keep = useRef(null);
  return <IQRun makeDeck={makeDeck} view={(it, st) => ({ title: TEXT.title, head: <p className="srn-story iql-build">{TEXT.head}</p>, steps: [lanesStep({ ...spec1(it), keep }), lanesStep({ ...spec2(it), init: st[0] ? keep.current : undefined })], lesson: lesson(it) })} />;
}
