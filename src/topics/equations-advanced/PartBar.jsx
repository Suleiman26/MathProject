'use client';
/* "פס שמחולק" (qtypes ea-4-1-e): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4; link
   …&type=ea-4-1-e). Three typed numbers, and the bar follows each one. Frame: ../statistics/more-run.jsx.
   Logic: ./part-bar.js. Styles: src/styles/qt-ea-4-1-e.css (eab-) + qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import '@/styles/qt-ea-4-1-e.css';
import StepRun from '../statistics/more-run';
import { M } from '../new/rich';
import { Glued } from '../statistics/more-ui';
import { Eq, Solved } from './b5-ui';
import { makeDeck, TEXT, ask2, check1, check2, check3, solved1, solved2, solved3, lesson, picLabel } from './part-bar';

const Len = ({ t, low }) => <div className={`eab-len${low ? ' is-low' : ''}`}><b key={t}><M s={t} /></b><i /></div>;
/** done = the steps that are over. The parts are drawn equal, not to scale: every length is written in it.
    again = the small copy above the open step, only while the keypad covers the lower half of a short screen (css .is-again) */
function Bar({ it, done, again }) {
  const face = done > 1 ? String(it.part) : it.frac;
  return (
    <div className={`eab${again ? ' is-again' : ''}`} dir="ltr" {...(again ? { 'aria-hidden': true } : { role: 'img', 'aria-label': picLabel(it, done) })} style={{ '--n': done ? it.a : 1 }}>
      <Len t={done > 2 ? `x = ${it.x}` : 'x'} />
      <div className="eab-bar">
        {done === 0 ? <span className="eab-part is-whole" /> : Array.from({ length: it.a }, (_, i) => (
          <span key={i} className={`eab-part${i === 0 ? ' is-one' : ''}`} style={{ '--i': i }}><span key={face} className="eab-face"><M s={face} /></span></span>
        ))}
      </div>
      {done > 0 && (
        <div className="eab-sum">
          <div className="eab-row">
            <span className="eab-part is-one"><span key={face} className="eab-face"><M s={face} /></span></span>
            <span className="eab-part is-add"><M s={`+ ${it.b}`} /></span>
          </div>
          <Len t={String(it.c)} low />
        </div>
      )}
    </div>
  );
}
const Ask = ({ t }) => <p className="srn-ask eab-ask"><Glued text={t} /></p>;

export default function PartBar() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-words"
      view={(it, st) => {
        const done = [0, 1, 2].filter((i) => st[i]).length;
        const num = (i, label, row, ask, check, solved) => ({
          kind: 'num', label, rows: [{ name: row }], check: (v) => check(it, v), solved: <Solved text={solved(it)} />, intro: !st[i] && <>{i > 0 && <Bar it={it} done={done} again />}<Ask t={ask} /></>,
        });
        return {
          title: TEXT.title,
          head: <><Eq eq={it.eq} /><Bar it={it} done={done} /></>,
          steps: [
            num(0, TEXT.label1, TEXT.row1, TEXT.ask1, check1, solved1),
            num(1, TEXT.label2, TEXT.row2, ask2(it), check2, solved2),
            num(2, TEXT.label3, TEXT.row3, TEXT.ask3, check3, solved3),
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
