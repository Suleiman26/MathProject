'use client';
/* qtype tri-3-2-f "בסיס והגובה שלו" (chapter 3, right triangle): tap a base and its height, then the other pair, then the area from the lengths.
   Logic: ./base-height-pair.js. Styles: src/styles/qt-tri-b3.css (tb3-) */
import React, { useState } from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { GeoTapsStep } from '@/components/geo/GeoTap';
import { TEXT, makeDeck } from './base-height-pair';

/** round 2 asks for the pair that round 1 did not end with */
function Pairs({ it, onEnd }) {
  const [first, setFirst] = useState(undefined);
  const rounds = it.rounds(first);
  rounds[0].onValue = (ids) => setFirst(ids);
  return <GeoTapsStep fig={it.fig} h={it.h} figLabel={it.figLabel} targets={it.targets} hint={TEXT.hint} empty={TEXT.empty} rounds={rounds} onEnd={onEnd} />;
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="tb3-note">{TEXT.note}</p>,
  steps: [
    { kind: 'own', Comp: Pairs, props: { it } },
    {
      kind: 'num', label: it.area.label, rows: it.area.rows, check: (v) => onceCheck(it, 'area', v, it.area.check),
      intro: <div className="tb3-figure"><p className="tb3-ask">{TEXT.given}</p><GeoFig fig={it.numbered} h={it.h} label={it.numLabel} /></div>,
      solved: it.area.solved.map((s) => <p key={s}><Glued text={s} /></p>),
    },
  ],
});
export default function BaseHeight() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-area" />; }
