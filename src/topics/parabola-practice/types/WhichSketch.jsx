'use client';
/* "איזו סקיצה?" (qtypes pp-6-1-a): chip of tab "תרגול נוסף" in chapter "6. שרטוט חופשי" (list ../more.jsx PP_MORE;
   link ?ch=6. שרטוט חופשי&sub=תרגול נוסף&type=pp-6-1-a). The sign of a and the vertex are given: how many common points with
   the x-axis, then which of four sketches. Frame: PPRun (./pp-ui.jsx). Logic: ./which-sketch.js; step 2: ./SketchStep.jsx */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { PPRun, Glued } from './pp-ui';
import SketchStep from './SketchStep';
import { makeDeck, TEXT, COUNT_OPTS, head, facts, wrongCount, whyCount, wrongSketch, whySketch } from './which-sketch';

export default function WhichSketch() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pp5"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={head} /></p>
            <ul className="pp5-facts">{facts(it).map((t, i) => <li key={i}><Glued text={t} /></li>)}</ul>
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: COUNT_OPTS, wide: true, right: it.count, why: whyCount(it), wrong: wrongCount(it) },
          {
            kind: 'own', Comp: SketchStep,
            props: {
              label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: it.right, why: whySketch(it),
              wrong: (said) => wrongSketch(it, said), clean: !!st[0] && st[0].ok,
            },
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
