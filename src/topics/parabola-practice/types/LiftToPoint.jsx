'use client';
/* "הרימו עד הנקודה" (qtypes pp-2-1-d): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אנכית"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-1-d). Frame: PPRun (./pp-ui.jsx); step 1: the shared
   slider step (src/components/slide); step 2: a number box. Logic: ./lift-to-point.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { slideStep } from '@/components/slide/SlideStep';
import SlideGraph from '@/components/slide/SlideGraph';
import { makeDeck, TEXT, WIN, spec, ask1, ask2, rows2, check2, solved2, lesson } from './lift-to-point';

function Graph({ p }) {
  return (
    <SlideGraph
      x={WIN.x} y={WIN.y} mark={p.mark} keys={p.keys} alt={p.alt} points={[p.point]}
      curves={p.curves.map((c) => ({ tone: c.tone, f: (t) => p.a * t * t + c.c }))}
    />
  );
}

export default function LiftToPoint() {
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          steps: [
            slideStep({ ...set, label: TEXT.label1, ask: ask1(it), stage: (view) => <Graph p={pic(view)} />, free: !!st[1] }),
            {
              kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v),
              intro: <p className="srn-ask"><Glued text={ask2(it)} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
