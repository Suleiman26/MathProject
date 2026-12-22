'use client';
/* qtype qd-6-2-a "עפיפון מנייר" (chapter "דלתון", measures). Logic: ./paper-kite.js */
import React from 'react';
import { StoryRun, Story, lines, numStep } from './story-ui';
import { TEXT, makeDeck } from './paper-kite';
import { CM2 } from './story-kit';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Story it={it} />,
  steps: [
    numStep(TEXT.label1, 'שטח', CM2, it.check1, lines(it.solved[0])),
    numStep(it.label2, it.kind === 'many' ? 'שטח' : 'מספר', it.unit2, it.check2, lines(it.solved[1], it.tail)),
  ],
});
export default function PaperKite() { return <StoryRun makeDeck={makeDeck} view={view} />; }
