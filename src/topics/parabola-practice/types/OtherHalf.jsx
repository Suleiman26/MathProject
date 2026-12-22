'use client';
/* "השלימו את החצי השני" (qtypes pp-3-1-e): chip of tab "תרגול נוסף" in chapter "3. ציר סימטריה" (list ../more.jsx PP_MORE).
   One shared graph step (@/components/graph) with three points. Frame: PPRun (./pp-ui.jsx). Logic: ./other-half.js */
import React from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Q } from './graph-parts';
import { makeDeck, TEXT, head, step } from './other-half';

export default function OtherHalf() {
  return <PPRun makeDeck={makeDeck} view={(it) => ({ title: TEXT.title, head: <Q t={head(it)} />, steps: [graphStep(step(it))], lesson: TEXT.lesson })} />;
}
