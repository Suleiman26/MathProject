'use client';
/* "גזרו והזיזו" (qtypes ea-6-1-d): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx, MORE2; link
   …&type=ea-6-1-d). The sides of the strip, one tap moves it, the sides of the new rectangle, then the same with big
   numbers. Frame: ../statistics/more-run.jsx. Logic: ./cut-move.js. Picture: ./AreaPic.jsx. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import StepRun from '../statistics/more-run';
import TapStep from '../statistics/TapStep';
import { Glued } from '../statistics/more-ui';
import { Eq, Solved } from './b5-ui';
import { CutPic } from './AreaPic';
import { makeDeck, TEXT, ROWS, head, check1, solved1, check2, solved2, expr3, check3, solved3 } from './cut-move';

export default function CutMove() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qar-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line"><Glued text={head(it)} /></p>
            <CutPic a={it.a} b={it.b} moved={!!st[1]} sides={!!st[2]} label={st[1] ? `הרצועה הסתובבה ונצמדה לחלק הגדול: מלבן אחד${st[2] ? `, הצלעות ${it.a + it.b} ו-${it.a - it.b}` : ''}` : `ריבוע שצלעו ${it.a}, ובפינה חסר ריבוע שצלעו ${it.b}. הרצועה שמעל החלק הגדול צבועה`} />
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: ROWS, check: (v) => check1(it, v), intro: !st[0] && <p className="srn-ask">{TEXT.ask1}</p>, solved: <Solved text={solved1(it)} /> },
          { kind: 'own', Comp: TapStep, props: { text: TEXT.move, done: !!st[1] } },
          { kind: 'num', label: TEXT.label2, rows: ROWS, check: (v) => check2(it, v), intro: !st[2] && <p className="srn-ask">{TEXT.ask2}</p>, solved: solved2(it).map((t, i) => <Solved key={i} text={t} />) },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'התוצאה' }], check: (v) => check3(it, v), intro: <Eq line={TEXT.ask3} eq={expr3(it)} />, solved: <Solved text={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
