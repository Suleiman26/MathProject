'use client';
/* qtype tri-4-1-g "סדר הקודקודים" (chapter 4): write the congruence with its letters in the matching order, then read from it. Logic: ./letter-order.js */
import React from 'react';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { ChoiceFig } from './a3-kit';
import { Drawn, Facts } from './a5-kit.jsx';
import { TEXT, makeDeck } from './letter-order';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tc-story"><Glued text={it.text} /></p>
      {it.marked ? <GeoFig fig={it.fig} h={it.h} label={it.figLabel} /> : <Facts facts={it.eqs.map((e) => ({ eq: `[[${e}]]` }))} label="הנתונים" />}
    </>
  ),
  steps: [
    { kind: 'choice', ...it.one },
    { kind: 'own', Comp: ChoiceFig, props: { step: it.two, last: true, second: true, before: !!st[0] && st[0].ok, after: it.marked ? null : <Drawn fig={it.fig} h={it.h} label={it.figLabel} /> } },
  ],
});
export default function LetterOrder() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-two tg tg-order" />; }
