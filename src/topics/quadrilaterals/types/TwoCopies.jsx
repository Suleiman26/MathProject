'use client';
/* qtype qd-4-1-f "מקבילית משני משולשים" (chapter "מקבילית", angles). Logic: ./two-copies.js. Step 1 is the kit's FigStep (one "בדיקה") over a
   piece of ./pieces-ui.jsx; a snap says nothing about right or wrong. */
import React from 'react';
import GeoFig from '@/components/geo/GeoFig';
import { FigStep } from '@/components/geo/steps';
import { QdRun, Done, Glued } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { TEXT, H, PAD, ARCS, makeDeck } from './two-copies';
import { dropAt } from './pieces-kit';
import { MovePiece, TopTexts } from './pieces-ui';

const r1 = (n) => Math.round(n * 10) / 10;
const SIDES = [['_B', '_C'], ['_C', '_A'], ['_A', '_B']];
function Stage({ it, s }) {
  const { value, set, locked, ok, bad } = s;
  return (
    <GeoFig fig={it.fig} h={H} pad={PAD} label={it.label}>
      {(L) => {
        const line = (i) => { const [a, b] = SIDES[i].map((n) => L.pts[n]); return { x1: r1(a[0]), y1: r1(a[1]), x2: r1(b[0]), y2: r1(b[1]) }; };
        return (
          <>
            {!locked && !!value.turn && [0, 1, 2].map((i) => (
              <line
                key={i} className="qdp-side" {...line(i)} role="button" tabIndex={0} aria-label={`להצמיד את העותק לצלע ${i === it.k ? 'המסומנת' : `שמול הזווית ${it.t[i]} מעלות`}`}
                onClick={() => set(it.to(i))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(it.to(i)); } }}
              />
            ))}
            <MovePiece
              L={L} pts={it.home} pose={value} locked={locked} arcs={ARCS} tone={ok ? 'ok' : bad ? 'bad' : ''} step={0.1} label="העותק של המשולש. מזיזים אותו בגרירה או בחצים"
              onPose={(p, how) => set(how === 'drag' ? p : dropAt(L, it.home, p, it.slots).pose)}
            />
            <line className="qdp-mark" {...line(it.k)} />
            <TopTexts L={L} />
          </>
        );
      }}
    </GeoFig>
  );
}
const Turn = ({ s, it }) => (s.locked ? null : (
  <button type="button" className="btn qdp-btn qdp-turn" onClick={() => { const v = s.value; s.set(it.turned({ ...v, turn: v.turn ? 0 : 180 })); }}><Glued text={TEXT.turn} /></button>
));
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story qdk-story"><Glued text={TEXT.text} /></p>,
  steps: [
    { kind: 'own', Comp: FigStep, props: {
      label: TEXT.label1, ask: TEXT.ask1, init: it.home0, answer: it.to(it.k), check: it.check1, keyOf: it.keyOf, once: true, clearNote: 'all', slot: TEXT.hint, solved: TEXT.solved,
      stage: (s) => <Stage it={it} s={s} />, render: (s) => <Turn it={it} s={s} />,
    } },
    { kind: 'num', label: TEXT.label2, intro: <Tip text={it.intro} />, rows: [{ ...heb('הזווית החדה', ''), unit: '°' }, { ...heb('הזווית הקהה', ''), unit: '°' }], check: it.check2, solved: <Done text={it.done2} line={it.line} /> },
  ],
});
export default function TwoCopies() { return <QdRun makeDeck={makeDeck} view={view} cls="qdk-long qdp-two" />; }
