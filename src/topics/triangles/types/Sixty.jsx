'use client';
/* qtype tri-3-11-g "שתי צלעות שוות וזווית אחת" (chapter 3, equilateral): two equal sides and one angle → the other angles → the conclusion. Logic: ./sixty.js */
import React from 'react';
import '@/styles/qt-tri-a2.css';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { Parts, Pick } from './a2-kit.jsx';
import { Done, Glued, Run, Story, mathRow } from './a4-kit.jsx';
import { TEXT, makeDeck } from './sixty';

const view = (it, st) => {
  const parts = it.parts(st[0]);
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: (
      <>
        <Story text={it.text} />
        <div className={`te-cases${parts.length > 1 ? ' is-two' : ''}`}>
          {parts.map((p, i) => <div key={i}>{it.caps[i] && <p className="te-case"><Glued text={it.caps[i]} /></p>}<Parts corners={p} label={it.partsLabel} /></div>)}
        </div>
      </>
    ),
    steps: [
      { kind: 'num', label: TEXT.label1, rows: it.rows.map((w) => mathRow(w.s, w.say, '°')), check: (v) => onceCheck(it, 'angles', v, it.check), solved: <>{it.solved.map((t) => <Done key={t} text={t} />)}</> },
      { kind: 'own', Comp: Pick, props: { step: it.two, before: st[0] === 'done', after: it.figs.map((f, i) => <GeoFig key={i} fig={f} h="snug" label={it.figLabels[i]} className="te-after" />) } },
    ],
  };
};
export default function Sixty() { return <Run makeDeck={makeDeck} view={view} cls="te-deg te-long" />; }
