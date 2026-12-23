'use client';
/* qtype qd-3-2-f "מה צריך בשביל זה?" (chapter "מעוין", measures): three questions on one drawing, tap the numbers. Logic: ./needed-numbers.js */
import React from 'react';
import { geoTaps } from '@/components/geo/GeoTap';
import { TapRun, Text } from './t1-ui';
import { TEXT, makeDeck } from './needed-numbers';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <Text text={TEXT.given} />,
  steps: [geoTaps({ h: it.h, pad: it.pad, figLabel: it.figLabel, hint: TEXT.hint, empty: TEXT.empty, rounds: it.rounds })],
});
export default function NeededNumbers() { return <TapRun cls="qdp-nums" makeDeck={makeDeck} view={view} />; }
