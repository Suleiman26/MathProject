'use client';
/* qtype qd-3-1-f "למה נגדיות שוות?" (chapter "מעוין", angles): two taps on one drawing. Logic: ./why-opposite.js */
import React from 'react';
import { geoTaps } from '@/components/geo/GeoTap';
import { TapRun, Text } from './t1-ui';
import { TEXT, makeDeck } from './why-opposite';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <Text text={it.text} />,
  steps: [geoTaps({ h: it.h, pad: it.pad, figLabel: it.figLabel, hint: TEXT.hint, empty: TEXT.empty, rounds: it.rounds })],
});
export default function WhyOpposite() { return <TapRun makeDeck={makeDeck} view={view} />; }
