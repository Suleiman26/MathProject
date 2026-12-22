'use client';
/* qtype tri-3-7-f "הגובה שבחוץ" (chapter 3, "הגובה לבסיס"): the graph step on dot paper (the foot of an altitude), then one choice about the
   altitude from another vertex; once it is answered, that altitude is drawn too. Logic: ./height-outside.js. Styles: src/styles/qt-tri-b2.css (tb2-) */
import React from 'react';
import '@/styles/qt-tri-b2.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { lastChoice } from './b2-kit';
import { TEXT, makeDeck, step1 } from './height-outside';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <p className="tb2-head"><Glued text={TEXT.head} /></p>,
  steps: [graphStep(step1(it, !!st[1])), lastChoice({ label: TEXT.label2, ...it.two }, st, 1)],
});
export default function HeightOutside() { return <StepRun makeDeck={makeDeck} view={view} cls="tb2 tb2-dots tb2-three" />; }
