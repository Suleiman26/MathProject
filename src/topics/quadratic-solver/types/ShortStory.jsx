'use client';
/* "סיפור קצר" (qtypes qs-3-1-c): tab "תרגול נוסף" of chapter "3. בידוד x²" (list ../more.jsx; link …&type=qs-3-1-c).
   Step 1 x², step 2 how many numbers fit the story (choice), step 3 the answer(s). Frame: ./qs-ui.jsx QsRun.
   Logic: ./short-story.js. Styles: qt-qs-kit.css + src/styles/qt-qs-3-1-c.css (q31c-: room for the unit). */
import React from 'react';
import '@/styles/qt-qs-3-1-c.css';
import { QsRun, StoryHead, Hint, Solved } from './qs-ui';
import { makeDeck, TEXT, OPTS2, rows1, check1, solved1, right2, why2, rows3, check3, solved3, lesson } from './short-story';

export default function ShortStory() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x q31c"
      view={(it, st) => ({
        title: TEXT.title,
        head: <StoryHead text={it.text} mark={it.mark} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <Hint text={TEXT.intro1} /> },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS2, right: right2(it), why: why2(it), wrong: why2(it) },
          { kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
