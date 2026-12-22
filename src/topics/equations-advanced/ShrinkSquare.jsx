'use client';
/* "ריבוע שמתכווץ" (qtypes ea-6-2-f): a chip of tab "תרגול נוסף" in chapter "1 — חוק הפילוג המורחב" (list ./more.jsx, MORE1;
   link …&type=ea-6-2-f). One strip, what is missing (the corner lights up), then the same picture with x.
   Frame: ../statistics/more-run.jsx. Logic: ./shrink-square.js. Picture: ./AreaPic.jsx. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Solved, SlotIntro } from './b5-ui';
import { PRINTED } from './more-kit';
import { StripsPic } from './AreaPic';
import { makeDeck, TEXT, head, check1, solved1, ask2, check2, solved2, total, lead3, parts3, check3, solved3 } from './shrink-square';

const num = [{ name: 'השטח' }], miss = [{ name: 'חסר' }], letters = [{ name: 'א' }, { name: 'ב' }];
export default function ShrinkSquare() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line"><Glued text={head(it)} /></p>
            <StripsPic a={it.a} b={it.b} corner={!!st[1]} label={`ריבוע שצלעו ${it.a}, ועליו שתי רצועות ברוחב ${it.b}, מימין ומלמטה. הן עוברות זו על זו בפינה`} />
            {st[1] && <p className="qar-total"><Glued text={total(it)} /></p>}
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: num, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          { kind: 'num', label: TEXT.label2, rows: miss, check: (v) => check2(it, v), intro: !st[1] && <p className="srn-ask"><Glued text={ask2(it)} /></p>, solved: <Solved text={solved2(it)} /> },
          { kind: 'num', label: TEXT.label3, rows: letters, check: (v) => check3(it, v), solved: <Solved text={solved3(it)} />,
            intro: !st[2] && <SlotIntro line={TEXT.ask3} lead={lead3(it)} parts={parts3} hint={PRINTED} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
