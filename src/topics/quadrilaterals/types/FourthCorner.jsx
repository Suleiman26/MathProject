'use client';
/* qtype qd-4-1-d "הקודקוד הרביעי" (chapter "מקבילית", angles): one point on dot paper, then two angles. Logic: ./fourth-corner.js */
import React from 'react';
import { G1Run, Glued, about, graphStep, laterNum } from './g1-ui';
import { TEXT, makeDeck, step1 } from './fourth-corner';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [graphStep(step1(it, st[1] ? 2 : st[0] ? 1 : 0)), laterNum({ label: TEXT.label2, ask: it.ask2, rows: [about('∢D'), about('∢A')], check: it.check2, solved: <p className="srn-solved-ln"><Glued text={it.solved2} /></p> })],
});
export default function FourthCorner() { return <G1Run makeDeck={makeDeck} view={view} />; }
