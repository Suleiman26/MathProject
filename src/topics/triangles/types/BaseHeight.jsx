'use client';
/* qtype tri-3-2-f "בסיס והגובה שלו" (chapter 3, right triangle): tap a base and its height, then the other pair, then the area from the lengths.
   Logic: ./base-height-pair.js. Styles: src/styles/qt-tri-b3.css (tb3-) */
import React, { useRef, useState } from 'react';
import '@/styles/qt-tri-b3.css';
import '@/styles/qt-geo-tap.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { GeoTapsStep } from '@/components/geo/GeoTap';
import { TEXT, makeDeck } from './base-height-pair';

/** round 2 asks for the pair that round 1 did not end with; keep(ids) = the pair round 1 ended with */
function Pairs({ it, keep, onEnd }) {
  const [first, setFirst] = useState(undefined);
  const rounds = it.rounds(first);
  rounds[0].onValue = (ids) => { keep(ids); setFirst(ids); };
  return <GeoTapsStep fig={it.fig} h={it.h} figLabel={it.figLabel} targets={it.targets} hint={TEXT.hint} empty={TEXT.empty} rounds={rounds} onEnd={onEnd} />;
}
export default function BaseHeight() {
  const firsts = useRef({});                                 // the pair of round 1, by exercise: step 3 draws both pairs in the colours they got
  const view = (it) => {
    const tones = it.tones(firsts.current[it.key]), states = Object.fromEntries(it.pairs.flatMap((ids, i) => ids.map((id) => [id, `tone-${tones[i]}`])));
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: <p className="tb3-note">{TEXT.note}</p>,
      steps: [
        { kind: 'own', Comp: Pairs, props: { it, keep: (ids) => { firsts.current[it.key] = ids; } } },
        {
          kind: 'num', label: it.area.label, rows: it.area.rows, check: (v) => onceCheck(it, 'area', v, it.area.check),
          intro: <div className="tb3-figure"><p className="tb3-ask"><Glued text={it.area.ask} /></p><GeoFig fig={it.numbered} h={it.h} states={states} label={it.numLabel} /></div>,
          solved: it.area.solved.map((s, i) => <p key={s} className={`tb3-toned is-tone-${tones[i]}`}><Glued text={s} /></p>),
        },
      ],
    };
  };
  return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-area" />;
}
