'use client';
/* "פתרון שאבד" (qtypes qs-2-1-b): tab "תרגול נוסף" of chapter "2. גורם משותף" (list ../more.jsx; link …&type=qs-2-1-b).
   Dani's solution line by line; step 1 what is wrong with it (choice), step 2 the missing / corrected solution (none when
   all is right). Frame: ./qs-ui.jsx QsRun. Logic: ./lost-root.js. Styles: qt-qs-kit.css + src/styles/qt-qs-2-1-b.css (q21b-). */
import React from 'react';
import '@/styles/qt-qs-2-1-b.css';
import { QsRun, Hint, Solved, Glued } from './qs-ui';
import { makeDeck, TEXT, OPTS1, why1, wrong1, ask2, rows2, check2, solved2, lesson } from './lost-root';

export default function LostRoot() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x q21b"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <div className="q21b-sol">
            <p className="q21b-who">{TEXT.head}</p>
            {it.lines.map((l, i) => (l.m
              ? <p className="q21b-m" key={i}><Glued text={`[[${l.m}]]`} /></p>
              : <p className={/^\[\[/.test(l.t) ? 'q21b-m' : 'q21b-t'} key={i}><Glued text={l.t} /></p>))}
          </div>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS1, right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
          ...(it.right === 'FULL' ? [] : [{ kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <Hint text={ask2(it)} /> }]),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
