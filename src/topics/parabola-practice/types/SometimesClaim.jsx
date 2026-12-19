'use client';
/* "תמיד, לפעמים, אף פעם" (qtypes pp-1-1-c): chip of tab "תרגול נוסף" in chapter "1. השפעת מקדמים" (list ../more.jsx;
   link ?ch=1. השפעת מקדמים&sub=תרגול נוסף&type=pp-1-1-c). Only the signs of a and c are known; the claim
   "חותכת את ציר x": תמיד / לפעמים / אף פעם, then the reason. Frame: PPRun (./pp-kit.jsx). Logic: ./sometimes-claim.js */
import React from 'react';
import { PPRun, Claim, Glued } from './pp-kit';
import { makeDeck, TEXT, VERDICTS, head, wrong1, why2, wrong2 } from './sometimes-claim';

export default function SometimesClaim() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppc"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={head(it)} /></p>
            <Claim text={TEXT.claim} />
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: VERDICTS, wide: true, right: it.verdict, wrong: (said) => wrong1(it, said) },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: it.right2, why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
