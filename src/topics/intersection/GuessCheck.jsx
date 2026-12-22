'use client';
/* "קודם מנחשים, אחר כך בודקים" (qtypes ix-1-1-d; link ?ch=1. ישר–ישר&sub=תרגול נוסף&type=ix-1-1-d).
   The shared graph step (@/components/graph), then one choice. Logic: ./guess-check.js. Frame and look: ./more-ui.jsx. */
import React from 'react';
import { Glued } from '../statistics/more-ui';
import { graphStep } from '@/components/graph/GraphStep';
import { IxRun, P } from './more-ui';
import { makeDeck, TEXT, step1, proof, proofHead, eqs2, step2 } from './guess-check';

const deck = () => makeDeck();
/* the hidden equations, each beside a short piece of its own line, with the point put in */
const Proof = ({ it }) => (
  <div className="ixm-proof">
    <P cls="ixm-proof-h" t={proofHead(it)} />
    <ul>
      {proof(it).map((e) => <li key={e.eq} style={{ '--c': e.color }}><b><Glued text={`[[${e.eq}]]`} /></b><span><Glued text={`[[${e.sub}]]`} /></span></li>)}
    </ul>
    <P cls="ixm-proof-h" t={TEXT.same} />
  </div>
);
/* the two lines of step 2; once it is answered, each with the x of the point put in */
const Pair = ({ eqs, open }) => (
  <ol className="ixm-pair">
    {eqs.map((e, i) => <li key={i}><b>{i + 1}</b><span><Glued text={`[[${e.eq}]]`} /></span>{!open && <em className={e.on ? 'is-on' : ''}><Glued text={`[[${e.sub}]]`} /></em>}</li>)}
  </ol>
);

export default function GuessCheck() {
  return (
    <IxRun
      makeDeck={deck}
      view={(it, st) => ({
        title: TEXT.title,
        head: <P t={TEXT.head} />,
        steps: [
          graphStep({ ...step1(it), foot: () => <Proof it={it} /> }),
          { ...step2(it), intro: <Pair eqs={eqs2(it)} open={!st[1]} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
