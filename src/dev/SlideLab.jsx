'use client';
/* /dev/slide: the shared slider step (src/components/slide) as a student sees it, one kind at a time, inside the page frame of
   a topic (top bar, StepRun card, stats runtime). ?t=graph | count | look | two | stops. The last two are samples of the tool
   (two sliders, one locked; uneven places), not exercises of the site. Local and preview links only. */
import React, { useEffect, useState } from 'react';
import { initRuntime } from '@/lib/mp-runtime';
import TopBar from '@/components/TopBar';
import StepRun from '@/topics/statistics/more-run';
import { slideStep } from '@/components/slide/SlideStep';
import SlideGraph from '@/components/slide/SlideGraph';
import { NW_CSS } from '@/topics/new/engine-css.js';
import { lazyType } from '@/components/geo/GeoHost';
import '@/styles/qt-circ-more.css';

let n = 0;
const sample = (title, step, lesson) => function Sample() {
  return <StepRun makeDeck={() => () => ({ key: `s${++n}` })} view={(it, st) => ({ title, steps: [slideStep({ ...step, free: !!st[0] })], lesson })} />;
};
const Two = sample('שני מחוונים', {
  label: 'שיפוע וגובה', ask: 'העבירו את הישר דרך [[(0, 3)]] ודרך [[(2, -1)]]', answer: { m: -2, b: 3 }, solved: '[[y = -2x + 3]]',
  sliders: [{ key: 'm', label: 'השיפוע ⁦m⁩', min: -4, max: 4, start: 1 }, { key: 'b', label: 'הגובה ⁦b⁩', min: -6, max: 6, start: 0 }],
  line: (v) => ({ a: 'y =', hot: `${v.m}x`, b: v.b < 0 ? `- ${-v.b}` : `+ ${v.b}` }),
  stage: ({ v, tested, over }) => (
    <SlideGraph
      mark={over ? null : v.b} alt="שתי נקודות על מערכת צירים" points={[{ x: 0, y: 3, ok: over }, { x: 2, y: -1, ok: over }]}
      curves={[tested && { tone: 'tested', f: (x) => tested.m * x + tested.b }, over && { tone: 'ok', f: (x) => v.m * x + v.b }].filter(Boolean)}
    />
  ),
  check: (v) => (v.m === -2 && v.b === 3 ? { ok: true } : { msg: v.b !== 3 ? `ב-[[x = 0]] הגובה הוא [[${v.b}]], והנקודה בגובה [[3]]` : `ב-[[x = 2]] הגובה הוא [[${2 * v.m + 3}]], והנקודה בגובה [[-1]]` }),
}, 'בודקים כל נקודה לבדה');
const Stops = sample('מקומות לא שווים', {
  label: 'בחירת המקום', ask: 'באיזה [[x]] הערך של [[{6|x - 2}]] הוא [[-12]]?', answer: 1.5, solved: '[[{6|1.5 - 2} = -12]]',
  sliders: [{ label: 'המספר ⁦x⁩', stops: [1, 1.5, 1.8, 1.9, 2.1, 2.2, 2.5, 3], start: 3 }], line: (x) => ({ a: 'x =', hot: `${x}` }),
  check: (x) => (x === 1.5 ? { ok: true } : { msg: `ב-[[x = ${x}]] הערך הוא [[${+(6 / (x - 2)).toFixed(2)}]]` }),
}, 'מציבים ובודקים');

const KINDS = [
  { id: 'graph', name: 'גרף', topic: 'violet', page: 'parabola-practice', Comp: lazyType(() => import('@/topics/parabola-practice/types/LiftToPoint')) },
  { id: 'count', name: 'מעגל', topic: 'sky', page: 'circle', Comp: lazyType(() => import('@/topics/circle/types/CutCircle')) },
  { id: 'look', name: 'צעדים', topic: 'blue', page: 'linear-function', Comp: lazyType(() => import('@/topics/linear-function/WalkToAxis')) },
  { id: 'two', name: 'שניים', topic: 'blue', Comp: Two },
  { id: 'stops', name: 'מקומות', topic: 'violet', Comp: Stops },
];

export default function SlideLab() {
  const [t, setT] = useState(null);
  useEffect(() => { initRuntime(); const q = new URLSearchParams(window.location.search).get('t'); setT(KINDS.some((k) => k.id === q) ? q : 'graph'); }, []);
  const kind = KINDS.find((k) => k.id === t);
  useEffect(() => { if (kind) { document.documentElement.dataset.page = kind.page || 'slide-lab'; document.documentElement.dataset.topic = kind.topic; } }, [kind]);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <TopBar title="שלב המחוון" />
      <div id="root">
        <div className="content" style={{ padding: '12px 16px 40px' }}>
          <div className="sub-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', margin: '0 0 12px' }}>
            {KINDS.map((k) => <button key={k.id} type="button" className={`sub-tab${k.id === t ? ' active' : ''}`} style={{ minHeight: 44, padding: '8px 12px' }} onClick={() => setT(k.id)}>{k.name}</button>)}
          </div>
          {kind && <kind.Comp key={kind.id} />}
        </div>
      </div>
    </>
  );
}
