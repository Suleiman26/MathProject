'use client';
/* qtype tri-3-4-d "גוררים עד שוויון" (chapter 3, "הגדרות ותכונות"): the graph step on dot paper (three places for A), then one choice.
   Logic: ./drag-equal.js. Styles: src/styles/qt-tri-b2.css (tb2-) */
import React from 'react';
import '@/styles/qt-tri-b2.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { lastChoice } from './b2-kit';
import { TEXT, makeDeck, step1 } from './drag-equal';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <p className="tb2-head"><Glued text={it.head} /></p>,
  steps: [graphStep(step1(it, !!st[1])), lastChoice({ label: TEXT.label2, ...it.two }, st, 1)],
});
export default function DragEqual() { return <StepRun makeDeck={makeDeck} view={view} cls="tb2 tb2-dots tb2-four" />; }
