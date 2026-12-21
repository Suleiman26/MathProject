'use client';
/* "מי מעל מי?" (qtypes ix-3-2-a; link ?ch=3. פרבולה–פרבולה&sub=תרגול נוסף&type=ix-3-2-a).
   Step 3 is the shared ChoiceStep with the graph under it once it is answered (the asked region lit).
   Logic: ./who-above.js. Frame and look: ./more-ui.jsx. */
import React, { useState } from 'react';
import { ChoiceStep } from '../statistics/more-run';
import { IxRun, P, Ltr, Solved, EndGraph } from './more-ui';
import { BLUE, RED } from './lessons';
import { at } from './more-kit';
import {
  makeDeck, TEXT, heads, rows1, check1, solved1, intro2, rows2, check2, solved2, ask3, opts3, msg3, why3, graphOf, caption,
} from './who-above';

const deck = () => makeDeck();
const graph = (it) => {
  const { bands, ...g } = graphOf(it);
  return {
    ...g, bands,
    funcs: [{ f: (x) => at(it.f, x), color: BLUE, label: 'f(x)' }, { f: (x) => at(it.g, x), color: RED, label: 'g(x)' }],
    points: [it.p, it.q].map((x) => ({ x, y: at(it.f, x) })),
    alt: `שתי הפרבולות נפגשות ב-x = ${it.p} וב-x = ${it.q}`,
  };
};

function Region({ it, before, onEnd }) {
  const [res, setRes] = useState(null);
  const step = { label: TEXT.label3, ask: ask3(it), opts: opts3(it), right: it.kind, wrong: (k) => msg3(it, k), why: why3(it) };
  return (
    <>
      <ChoiceStep step={step} res={res} last allGood={before && !!res && res.ok} onEnd={(x) => { if (!res) { setRes(x); onEnd(x); } }} />
      {res && <EndGraph graph={graph(it)} caption={caption(it)} />}
    </>
  );
}

export default function WhoAbove() {
  return (
    <IxRun
      makeDeck={deck}
      cls="ixm-who"
      view={(it, st) => ({
        title: TEXT.title,
        head: <>{heads(it).map((t) => <P key={t} cls="srn-q ixm-fn" t={t} />)}</>,
        steps: [
          { kind: 'num', label: TEXT.label1, intro: <Ltr t={TEXT.intro1} />, rows: rows1(), check: (v) => check1(it, v), solved: <Solved t={solved1(it)} /> },
          { kind: 'num', label: TEXT.label2, intro: <Ltr t={intro2(it)} />, rows: rows2(it), check: (v) => check2(it, v), solved: <Solved t={solved2(it)} /> },
          { kind: 'own', Comp: Region, props: { it, before: st[0] === 'done' && st[1] === 'done' } },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
