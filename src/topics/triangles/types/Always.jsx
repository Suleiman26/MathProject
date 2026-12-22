'use client';
/* qtype tri-1-1-c "תמיד, לפעמים או אף פעם" (chapter "1. זוויות"): the claim, then the reason. Logic: ./always.js */
import React, { useMemo, useState } from 'react';
import '@/styles/qt-tri-more.css';
import StepRun, { ChoiceStep } from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { snugH } from '@/components/geo/geo-core';
import { TEXT, SAY, makeDeck, tripleFig, trip } from './always';

/* step 2 of a "sometimes" claim: a choice step; once answered, the two triangles of the right pair are drawn under it */
function PairStep({ step, good, before, onEnd }) {
  const [res, setRes] = useState(null);
  const figs = useMemo(() => good.map(tripleFig), [good]);
  const h = useMemo(() => Math.max(...figs.map((f) => snugH(f))), [figs]);   // side by side: one height, the larger
  return (
    <>
      <ChoiceStep step={step} res={res} last allGood={before} onEnd={(x) => { setRes(x); onEnd(x); }} />
      {res && (
        <div className="tm-two">
          {good.map((t, i) => (
            <figure className="tm-tri" key={i}>
              <figcaption className={`tm-cap ${i ? 'is-no' : 'is-yes'}`}>{i ? TEXT.no : TEXT.yes}</figcaption>
              <GeoFig fig={figs[i]} h={h} label={`משולש עם הזוויות ${trip(t)}`} />
            </figure>
          ))}
        </div>
      )}
    </>
  );
}

const view = (it, st) => {
  const two = { kind: 'choice', label: TEXT.label2, ask: it.t === 'sometimes' ? TEXT.askPair : TEXT.askWhy, opts: it.opts, right: 'r', why: it.why, wrong: it.wrong2 };
  return {
    title: TEXT.title, lesson: it.lesson,
    head: <blockquote className="tm-claim"><span className="tm-claim-tag">הטענה</span><p><Glued text={it.text} /></p></blockquote>,
    steps: [
      { kind: 'choice', wide: true, label: TEXT.label1, opts: Object.keys(SAY).map((k) => ({ key: k, text: SAY[k] })), right: it.t, wrong: it.wrong1 },
      it.t === 'sometimes' ? { kind: 'own', Comp: PairStep, props: { step: two, good: it.good, before: !!(st[0] && st[0].ok) } } : two,
    ],
  };
};
export default function Always() { return <StepRun makeDeck={makeDeck} view={view} cls="tm tm-anf" />; }
