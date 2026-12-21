'use client';
/* "מסגרת ושביל" (qtypes qs-6-1-g): tab "תרגול נוסף" of chapter "6. שאלות מילוליות" (list ../more.jsx; link …&type=qs-6-1-g).
   A story with a picture (./FramePic.jsx): step 1 how many times x is added to each side, step 2 the reduced quadratic,
   step 3 the width. Frame: ./qs-ui.jsx QsRun. Logic: ./frame-path.js. Styles: qt-qs-kit.css + src/styles/qt-qs-6-1-g.css. */
import React from 'react';
import '@/styles/qt-qs-6-1-g.css';
import { QsRun, StoryHead, Fill, Hint, Solved, SolvedEq } from './qs-ui';
import { PARTS_Q, SIGNED } from './qs-kit';
import FramePic from './FramePic';
import { makeDeck, TEXT, check1, check2, rows3, check3, solved3, lesson } from './frame-path';

const AB = [{ name: 'א' }, { name: 'ב' }];
export default function FramePath() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="q61g"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><StoryHead text={it.text} mark={it.mark} /><FramePic it={it} /><Hint text={TEXT.scale} /></>,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: AB, check: (v) => check1(it, v), solved: <SolvedEq eq={it.eq1} />,
            intro: !st[0] && <Fill line={TEXT.line1} parts={it.parts1} tail={it.tail1} /> },
          { kind: 'num', label: TEXT.label2, rows: AB, check: (v) => check2(it, v), solved: <SolvedEq eq={it.eq2} />,
            intro: !st[1] && <Fill line={it.line2} parts={PARTS_Q} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
