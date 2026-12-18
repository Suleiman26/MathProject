'use client';
/* The four new step kinds of the geometry kit, one sample each, for /dev/geokit (not exercises of the site):
   FigStep (a task on the figure: the read-out sits UNDER the figure, the answers below it), MultiStep (tick every true
   statement), SetStep (every possible value), EqStep (pick the equation, then the site's shared EqBox).
   Each is live: it checks, says what is wrong, and after 3 wrong tries offers the answer. */
import React from 'react';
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
  const states = value ? { [value]: ok || shown ? 'ok' : bad ? 'bad' : 'selected' } : {};
  return (
    <div className="gkd-stage">
      <GeoFig fig={FIG} h="auto" states={states} label="משולש ישר זווית ABC, הזווית הישרה ב-C" />
      <Readout items={[{ id: 'ac', name: 'AC', value: '6', tone: 'ink', ch: 3 }, { id: 'bc', name: 'BC', value: '8', tone: 'ink', ch: 3 }, { id: 'ab', name: 'AB', value: ok || shown ? '10' : '?', tone: 'a', ch: 3 }]} />
    </div>
  );
}
function PickPart({ value, set, locked }) {
  return (
    <div className="gkd-parts" role="group" aria-label="בחרו צלע">
      {PARTS.map((p) => (
        <button key={p.id} type="button" dir="ltr" disabled={locked} aria-pressed={value === p.id}
          className={`gkd-part${value === p.id ? ' is-on' : ''}`} onClick={() => set(p.id)}>{p.name}</button>
      ))}
    </div>
  );
}

const noop = () => {};
export const KINDS = [
  { key: 'fig', name: 'משימה על הציור', el: <FigStep label="מי היתר?" ask="לחצו על שם הצלע שהיא היתר במשולש." stage={(p) => <Stage {...p} />} render={(p) => <PickPart {...p} />}
    check={(v) => (!v ? { empty: true, note: 'בחרו צלע' } : v === 's:AB' ? { ok: true } : { ok: false, msg: 'היתר נמצא מול הזווית הישרה' })} answer="s:AB" onEnd={noop} /> },
  { key: 'multi', name: 'סימון כמה תשובות', el: <MultiStep label="מה נכון?" ask="סמנו את כל המשפטים הנכונים על משולש ישר זווית." opts={[
    { key: 'a', text: 'היתר הוא הצלע הארוכה ביותר' },
    { key: 'b', text: 'שתי הזוויות החדות משלימות ל-[[90°]]' },
    { key: 'c', text: 'הניצבים תמיד שווים' },
    { key: 'd', text: 'יש בו זווית קהה' },
  ]} right={['a', 'b']} why="הזווית הישרה היא הגדולה במשולש, והיתר מולה." onEnd={noop} /> },
  { key: 'set', name: 'כל הערכים האפשריים', el: <SetStep label="כל האפשרויות" ask="יש זווית של [[40°]] במשולש שווה שוקיים. כתבו את כל הערכים האפשריים לזווית אחרת שלו" right={[40, 70, 100]} unit="°" onEnd={noop} /> },
  { key: 'eq', name: 'בחירת משוואה ופתרון', el: <EqStep label="משוואה" ask="היקף משולש שווה שוקיים 30 והבסיס 8. בחרו משוואה שבה השוק היא [[x]] ופתרו אותה" pick={{ opts: ['2x + 8 = 30', 'x + 8 = 30', '2x = 30 + 8'], right: '2x + 8 = 30' }} equation="2x+8=30" answer={11} onEnd={noop} /> },
];

export default function GeoKitDemo() {
  return (
    <div className="gkd-kinds">
      {KINDS.map((k) => (
        <figure key={k.key} className="gkd-kind"><figcaption className="gkl-tname">{k.name}</figcaption>{k.el}</figure>
      ))}
    </div>
  );
}
