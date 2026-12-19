'use client';
/* "איזו רמפה תלולה יותר?" (qtypes lf-5-1-g): a chip of tab "תרגול נוסף" in chapter "5. חישוב שיפוע" (list ./more.jsx;
   link ?ch=5. חישוב שיפוע&sub=תרגול נוסף&type=lf-5-1-g). Two ramps: both slopes (a decimal or a fraction "3/12"),
   then the steeper one. The site keypad shows "/" for these boxes: data-kp-extras="/" is set on each new box (the
   shared NumStep has no prop for it; src/components/Keypad.jsx reads it on focus).
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./ramps.js. Styles: src/styles/qt-lf-5-1-g.css (lf5g-). */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-lf-5-1-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck } from './more-kit';
import { make, TEXT, rampLine, rows1, check1, solved1, opts2, msg2, why2 } from './ramps';

const deck = () => makeDeck(make);
const P = ({ t, cls }) => <p className={cls}><Glued text={t} /></p>;

export default function Ramps() {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const mark = () => el.querySelectorAll('.stn-in:not([data-kp-extras])').forEach((i) => { i.dataset.kpExtras = '/'; });
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return (
    <div ref={box}>
      <StepRun
        makeDeck={deck}
        cls="lf5g"
        view={(it) => ({
          title: TEXT.title,
          head: (
            <ul className="lf5g-ramps">
              {[0, 1].map((i) => <li key={i}><Glued text={rampLine(it, i)} /></li>)}
            </ul>
          ),
          steps: [
            {
              kind: 'num', label: TEXT.label1, intro: <P cls="srn-q lf5g-intro" t={TEXT.intro1} />, rows: rows1(), check: (v) => check1(it, v),
              solved: solved1(it).map((l, i) => <P key={i} cls="srn-solved-ln" t={l} />),
            },
            { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: opts2(), right: it.steep, wrong: (k) => msg2(it, k), why: why2(it), wide: true },
          ],
          lesson: TEXT.lesson,
        })}
      />
    </div>
  );
}
