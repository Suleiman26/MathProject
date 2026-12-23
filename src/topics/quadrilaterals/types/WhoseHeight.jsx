'use client';
/* qtype qd-4-2-f "הגובה של איזו צלע?" (chapter "מקבילית", measures): tap the side of the marked height, then the area. Logic: ./whose-height.js */
import React from 'react';
import { geoTap } from '@/components/geo/GeoTap';
import { Done } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM2 } from './measures';
import { Stage, TapRun, Text } from './t1-ui';
import { TEXT, makeDeck } from './whose-height';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><Text text={it.text} />{st[0] && <Stage fig={it.fig} h={it.h} states={it.states} label={it.label2} />}</>,
  steps: [
    geoTap({ ...it.tap, live: !st[0] }),
    { kind: 'num', label: TEXT.label2, intro: <Tip text={it.intro} />, rows: [heb('השטח', CM2)], check: it.check2, solved: <Done text={it.done2} /> },
  ],
});
export default function WhoseHeight() { return <TapRun makeDeck={makeDeck} view={view} />; }
