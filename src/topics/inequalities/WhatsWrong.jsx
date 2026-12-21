'use client';
/* "מה לא נכון כאן?" (qtypes ineq-2-1-c): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   Sulaiman's own small ray drawing (IqMiniLine, exported after END ORIGINAL; imported only here, a lazy file, so there is
   no import circle Topic → more → Topic) and a student's answer: what is wrong, then the right inequality.
   Frame: IQRun (./iq-ui.jsx). Logic: ./whats-wrong.js */
import React from 'react';
import { IqMiniLine } from './Topic';
import { IQRun, Ask, Glued } from './iq-ui';
import { makeDeck, TEXT, OPTS1, WHY1, given, wrong1, opts2, wrong2, why2 } from './whats-wrong';

export default function WhatsWrong() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <Ask text={TEXT.head} />
            <div className="iqk-fig"><IqMiniLine value={it.v} closed={it.closed} dir={it.left ? 'left' : 'right'} /></div>
            <p className="iqk-given"><Glued text={given(it)} /></p>
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS1, right: it.kind, why: WHY1[it.kind], wrong: (said) => wrong1(it, said) },
          ...(it.kind === 'OK' ? [] : [{ kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: opts2(it), right: it.rel, why: why2(it), wrong: (said) => wrong2(it, said) }]),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
