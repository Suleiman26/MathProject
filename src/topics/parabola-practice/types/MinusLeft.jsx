'use client';
/* "מינוס זה שמאלה?" (qtypes pp-2-2-a): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אופקית"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-2-a). A student's sentence about a
   horizontal shift: נכון / לא נכון, then the reason. Frame: PPRun (./pp-ui.jsx). Logic: ./minus-left.js */
import React from 'react';
import { PPRun, Say } from './pp-ui';
import { makeDeck, TEXT, TF, sayWho, claim, right1, wrong1, wrong2 } from './minus-left';

export default function MinusLeft() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppe"
      view={(it) => ({
        title: TEXT.title,
        head: <Say who={sayWho(it)} text={claim(it)} />,
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: TF, right: right1(it), wrong: wrong1(it) },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: it.right2, why: TEXT.why2, wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
