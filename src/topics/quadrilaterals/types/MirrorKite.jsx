'use client';
/* qtype qd-6-1-e "משקפים חצי דלתון" (chapter "דלתון", angles): one point on dot paper, as in a mirror, then two angles. Logic: ./mirror-kite.js */
import React from 'react';
import { G1Run, about, graphStep, laterNum } from './g1-ui';
import { Done } from './qd-ui';
import { TEXT, makeDeck, step1 } from './mirror-kite';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [graphStep(step1(it, st[1] ? 2 : st[0] ? 1 : 0)), laterNum({ label: TEXT.label2, ask: it.ask2, rows: [about('∢L'), about('∢B')], check: it.check2, solved: <Done text={it.solved2} line={it.line} /> })],
});
export default function MirrorKite() { return <G1Run makeDeck={makeDeck} view={view} />; }
