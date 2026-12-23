'use client';
/* qtype tri-2-1-h "צלעות עם נעלם" (chapter 2): the perimeter → the equation, x, the three sides, the kind. Logic: ./sides-kind.js */
import React from 'react';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { Pick } from './a2-kit.jsx';
import { Done, Glued, Run, Story, eqStep, mathRow } from './a4-kit.jsx';
import { CM } from './a4-kit.js';
import { TEXT, makeDeck } from './sides-kind';

/* the three sides as three tiles: no drawing yet, the expressions large */
const Tiles = ({ tiles, label }) => (
  <div className="te-tiles" role="img" aria-label={label} data-mp-keep="">
    {tiles.map((t) => <div className={`te-tile${t.how ? ` is-${t.how}` : ''}`} key={t.name}><span className="te-tile-n"><Glued text={`[[${t.name}]]`} /></span><span className="te-tile-v"><Glued text={`[[${t.text}]]`} /></span></div>)}
  </div>
);
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><Story text={it.text} /><Tiles tiles={it.tiles(st[1])} label={it.tilesLabel(st[1])} /></>,
  steps: [
    eqStep(it),
    { kind: 'num', label: TEXT.label2, rows: it.rows.map((w) => mathRow(w.s, w.say, CM)), check: (v) => onceCheck(it, 'sides', v, it.check), solved: <Done text={it.solved} line={it.line} /> },
    { kind: 'own', Comp: Pick, props: { step: it.three, before: st[0] === 'done' && st[1] === 'done', after: <GeoFig fig={it.fig} h="snug" label={it.figLabel} className="te-after" /> } },
  ],
});
export default function SidesKind() { return <Run makeDeck={makeDeck} view={view} cls="te-rows" />; }
