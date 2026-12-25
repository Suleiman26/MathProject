'use client';
/* qtype tri-4-1-c "מה חסר לחפיפה?" (chapter 4): two equalities stay, a third one changes: which theorem, or not enough? Logic: ./what-missing.js
   In every step the student may sketch the two triangles and mark what is equal (SketchPair.jsx, board #245). The sketch stands under the facts of the step
   that is open and goes along to the next one, so it is kept here */
import React, { useLayoutEffect, useRef, useState } from 'react';
import StepRun from '../../statistics/more-run';
import { ChoiceFig, Given } from './a3-kit';
import { Drawn, Facts } from './a5-kit.jsx';
import SketchPair from './SketchPair';
import { NO, TEXT, makeDeck } from './what-missing';

/* the sketch leaves the step that has just been answered: its options and its words stay where the finger was */
function Step({ onEnd, ...rest }) {
  const el = useRef(null), at = useRef(null), opts = () => el.current && el.current.querySelector('.srn-opts');
  useLayoutEffect(() => {
    if (at.current === null) return; const o = opts(), d = o ? o.getBoundingClientRect().top - at.current : 0; at.current = null;
    if (Math.abs(d) >= 1) window.scrollBy({ top: d, behavior: 'instant' });
  });
  return <div ref={el}><ChoiceFig {...rest} onEnd={(x) => { const o = opts(); at.current = o && o.getBoundingClientRect().top; onEnd(x); }} /></div>;
}
export default function WhatMissing() {
  const [mine, setMine] = useState({ key: null });
  const view = (it, st) => {
    const open = [0, 1, 2].find((i) => !st[i]), now = open ?? 2;
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: <Given tag="המטרה" title={it.title} sub={it.text} />,
      steps: it.steps.map((s, i) => ({
        kind: 'own', Comp: Step,
        props: {
          step: {
            ...s,
            intro: (
              <>
                <Facts facts={s.base} isNew={s.add} label="שלושת הנתונים" />
                {i === now && <SketchPair L={[it.L1, it.L2]} mem={mine.key === it.key ? mine.mem : undefined} onMem={(mem) => setMine({ key: it.key, mem })} step={i} answered={open === undefined} />}
              </>
            ),
          },
          second: i > 0, last: i === 2, before: [0, 1].every((k) => st[k] && st[k].ok),
          after: s.right === NO ? <Drawn fig={it.fig} h={it.h} label={it.figLabel} cap={it.cap} /> : null,
        },
      })),
    };
  };
  return <StepRun makeDeck={makeDeck} view={view} cls="tc tg tg-six" />;
}
