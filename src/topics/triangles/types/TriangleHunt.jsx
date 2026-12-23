'use client';
/* qtype tri-2-1-f "ציד משולשים" (chapter 2): geoTaps, three questions on one strip of triangles. Logic: ./triangle-hunt.js.
   Styles: src/styles/qt-tri-b4.css */
import React from 'react';
import '@/styles/qt-tri-b4.css';
import StepRun from '../../statistics/more-run';
import { geoTaps } from '@/components/geo/GeoTap';
import { TEXT, PAD, makeDeck } from './triangle-hunt';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <p className="tb4-note">{TEXT.note}</p>,
  steps: [geoTaps({ fig: it.fig, h: 'snug', pad: PAD, figLabel: it.figLabel, targets: it.targets, hint: TEXT.hint, empty: TEXT.empty, rounds: it.rounds })],
});
export default function TriangleHunt() { return <StepRun makeDeck={makeDeck} view={view} cls="tb4 tb4-hunt" />; }
