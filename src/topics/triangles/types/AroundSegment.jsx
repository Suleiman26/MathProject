'use client';
/* qtype tri-3-1-f "בונים סביב קטע נתון" (chapter 3, "ישר זווית"): two planes of dot paper (the segment as hypotenuse, as leg), then one choice.
   Logic: ./around-segment.js. Styles: src/styles/qt-tri-b2.css (tb2-) */
import React from 'react';
import '@/styles/qt-tri-b2.css';
import StepRun from '../../statistics/more-run';
import { graphStep } from '@/components/graph/GraphStep';
import { lastChoice, laterPlane } from './b2-kit';
import { TEXT, makeDeck, step1, step2 } from './around-segment';

const view = (it, st) => ({ title: TEXT.title, lesson: TEXT.lesson, steps: [graphStep(step1(it)), laterPlane(step2(it)), lastChoice(it.three, st, 2)] });
export default function AroundSegment() { return <StepRun makeDeck={makeDeck} view={view} cls="tb2 tb2-dots" />; }
