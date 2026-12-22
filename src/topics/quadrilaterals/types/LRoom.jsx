'use client';
/* qtype qd-2-1-a "חדר בצורת ר׳" (chapter "מלבן"). Logic: ./l-room.js */
import React from 'react';
import { StoryRun, Story, lines, numStep } from './story-ui';
import { TEXT, makeDeck } from './l-room';
import { M2 } from './story-kit';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Story it={it} veil={it.veil(st[1] ? 2 : st[0] ? 1 : 0, st[1])} />,
  steps: [
    numStep(TEXT.label1, 'שטח', M2, it.check1, lines(it.solved[0])),
    numStep(TEXT.label2, 'היקף', 'מטר', it.check2, lines(it.solved[1])),
  ],
});
export default function LRoom() { return <StoryRun makeDeck={makeDeck} view={view} />; }
