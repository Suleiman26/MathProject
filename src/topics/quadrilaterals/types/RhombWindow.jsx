'use client';
/* qtype qd-3-2-b "חלון בצורת מעוין" (chapter "מעוין", measures). Logic: ./rhomb-window.js */
import React from 'react';
import { StoryRun, Story, lines, numStep } from './story-ui';
import { TEXT, makeDeck } from './rhomb-window';
import { CM2, M2 } from './story-kit';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Story it={it} />,
  steps: [
    numStep(TEXT.label1, 'שטח', CM2, it.check1, lines(it.solved[0])),
    numStep(TEXT.label2, 'שטח', M2, it.check2, lines(it.solved[1])),
    numStep(TEXT.label3, 'מחיר', 'שקלים', it.check3, lines(it.solved[2])),
  ],
});
export default function RhombWindow() { return <StoryRun makeDeck={makeDeck} view={view} cls="qst-3" />; }
