'use client';
/* qtype qd-1-1-b "ריצוף חדר" (chapter "ריבוע"). Logic: ./room-tiles.js */
import React from 'react';
import { CtxCuts } from '@/components/geo/CtxLegend';
import { StoryRun, Story, lines, numStep } from './story-ui';
import { TEXT, makeDeck, laid } from './room-tiles';

/* the tiles found so far, over the plan (after the layout: nothing moves) */
const Floor = ({ L, n, flip, k }) => {
  const f = laid(L, n, flip, k);
  return f && <><rect className="qst-floor" x={f.box[0]} y={f.box[1]} width={f.box[2]} height={f.box[3]} /><path className="qst-joints" d={f.d} /></>;
};
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Story it={it}>{(L) => <><CtxCuts L={L} under={it.under} /><Floor L={L} n={it.n} flip={it.flip} k={st[1] ? 2 : st[0] ? 1 : 0} /></>}</Story>,
  steps: [
    numStep(TEXT.label1, 'מספר', 'אריחים', it.check1, lines(it.solved[0])),
    numStep(TEXT.label2, 'מספר', 'אריחים', it.check2, lines(it.solved[1])),
  ],
});
export default function RoomTiles() { return <StoryRun makeDeck={makeDeck} view={view} />; }
