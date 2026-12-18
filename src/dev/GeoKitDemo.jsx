'use client';
/* A live sample "type" for /dev/geokit (not an exercise of the site): the statistics StepRun frame with the geometry
   kit's new step kinds — FigStep (tap a part name, the figure answers), MultiStep, SetStep, EqStep (pick the
   equation, then the shared EqBox). Loaded lazily through lazyType, like every real geometry type will be. */
import React from 'react';
import StepRun from '@/topics/statistics/more-run';
import GeoFig from '@/components/geo/GeoFig';
import Readout from '@/components/geo/Readout';
import { FigStep, MultiStep, SetStep, EqStep } from '@/components/geo/steps';

const FIG = {
  points: { A: [0, 3], B: [4, 0], C: [0, 0] },
  polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
  sides: [{ a: 'A', b: 'C', value: '6' }, { a: 'B', b: 'C', value: '8' }],
  angles: [{ v: 'C', a: 'B', b: 'A', right: true }],
};
const PARTS = [{ id: 's:AB', name: 'AB' }, { id: 's:BC', name: 'BC' }, { id: 's:AC', name: 'AC' }];

function Stage({ value, shown, bad, ok }) {
  const states = value ? { [value]: ok || shown ? 'ok' : bad ? 'bad' : 'focus' } : {};
  return <GeoFig fig={FIG} h={200} states={states} label="משולש ישר זווית ABC, הזווית הישרה ב-C" />;
}
function PickPart({ value, set, locked, shown, ok }) {
  return (
    <>
      <div className="gkd-parts" role="group" aria-label="בחרו צלע">
        {PARTS.map((p) => (
          <button key={p.id} type="button" dir="ltr" disabled={locked} aria-pressed={value === p.id}
            className={`gkd-part${value === p.id ? ' is-on' : ''}`} onClick={() => set(p.id)}>{p.name}</button>
        ))}
      </div>
      <Readout items={[{ id: 'ac', name: 'AC', value: '6', tone: 'ink', ch: 3 }, { id: 'bc', name: 'BC', value: '8', tone: 'ink', ch: 3 }, { id: 'ab', name: 'AB', value: ok || shown ? '10' : '?', tone: 'a', ch: 3 }]} />
    </>
  );
}

const deck = () => { let k = 0; return () => ({ key: ++k }); };
const view = () => ({
  title: 'דוגמה חיה',
  head: <p className="gkd-head">ארבעה צעדים, כל אחד מסוג חדש.</p>,
  steps: [
    { kind: 'own', Comp: FigStep, props: { label: 'מי היתר?', ask: 'לחצו על שם הצלע שהיא היתר במשולש.', stage: (p) => <Stage {...p} />, render: (p) => <PickPart {...p} />, check: (v) => (!v ? { empty: true, note: 'בחרו צלע' } : v === 's:AB' ? { ok: true } : { ok: false, msg: 'היתר נמצא מול הזווית הישרה' }), answer: 's:AB' } },
    { kind: 'own', Comp: MultiStep, props: { label: 'מה נכון?', ask: 'סמנו את כל המשפטים הנכונים על משולש ישר זווית.', opts: [
      { key: 'a', text: 'היתר הוא הצלע הארוכה ביותר' },
      { key: 'b', text: 'שתי הזוויות החדות משלימות ל-[[90°]]' },
      { key: 'c', text: 'הניצבים תמיד שווים' },
      { key: 'd', text: 'יש בו זווית קהה' },
    ], right: ['a', 'b'], why: 'הזווית הישרה היא הגדולה במשולש, והיתר מולה.' } },
    { kind: 'own', Comp: SetStep, props: { label: 'כל האפשרויות', ask: 'יש זווית של [[40°]] במשולש שווה שוקיים. כתבו את כל הערכים האפשריים לזווית אחרת שלו', right: [40, 70, 100], unit: '°' } },
    { kind: 'own', Comp: EqStep, props: { label: 'משוואה', ask: 'היקף משולש שווה שוקיים 30 והבסיס 8. בחרו משוואה שבה השוק היא [[x]] ופתרו אותה', pick: { opts: ['2x + 8 = 30', 'x + 8 = 30', '2x = 30 + 8'], right: '2x + 8 = 30' }, equation: '2x+8=30', answer: 11 } },
  ],
  lesson: 'כך ייראו הצעדים בכל סוגי הגאומטריה.',
});

export default function GeoKitDemo() {
  return <StepRun makeDeck={deck} view={view} cls="gkd" />;
}
