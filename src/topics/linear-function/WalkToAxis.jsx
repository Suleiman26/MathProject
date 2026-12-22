'use client';
/* "צועדים אל ציר y" (qtypes lf-8-1-e): a chip of tab "תרגול נוסף" in chapter "8. ישר מ-m ונקודה" (list ./more.jsx).
   Head: the shared slider that only shows facts, and the table of the places passed (src/components/slide: SlideHead, Trail);
   then two number steps. The table comes again beside the boxes while the keypad is open. Frame: ../statistics/more-run.jsx
   (StepRun). Logic: ./walk-to-axis.js. Styles: src/styles/qt-slide.css, qt-lf-3.css. */
import React from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { SlideHead, Trail, useWalk } from '@/components/slide/SlideStep';
import { deck, TEXT, head, sliders, stops, trail, intro1, rows1, check1, solved1, intro2, rows2, check2, solved2 } from './walk-to-axis';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function WalkToAxis() {
  const walk = useWalk();
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf8e"
      view={(it, st) => {
        const open = !!st[1], { v, far } = walk.of(it.key, it.x0);
        const cols = trail(it, { v, far, known: !!st[0], open });
        const table = (again) => <Trail cols={cols} here={v} label={TEXT.table} again={again} />;
        return {
          title: TEXT.title,
          head: (
            <>
              <P t={head(it)} />
              <SlideHead sliders={sliders(it, open)} value={v} onChange={(x) => walk.go(it.key, stops(it, open), it.x0, x)}>{table()}</SlideHead>
            </>
          ),
          steps: [
            {
              kind: 'num', label: TEXT.label1, intro: <><P cls="srn-q lf-ltr" t={intro1} />{!st[0] && table(true)}</>, rows: rows1(),
              check: (x) => check1(it, x), solved: solved1(it).map((t) => <P key={t} cls="srn-solved-ln" t={t} />),
            },
            {
              kind: 'num', label: TEXT.label2, intro: <><P cls="srn-q lf-ltr" t={intro2(it)} />{!open && table(true)}</>, rows: rows2(),
              check: (x) => check2(it, x), solved: <P cls="srn-solved-ln" t={solved2(it)} />,
            },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
