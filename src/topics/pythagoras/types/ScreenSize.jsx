'use client';
/* qtype py-2-1-f "מסך לפי האלכסון" (chapter 2): a screen that grows with a slider. Logic: ./screen-size.js */
import React from 'react';
import '@/styles/qt-geo-story.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import PythSteps from '@/components/eqbox/PythSteps';
import LivePic, { Scene, useLive } from '@/components/slide/LivePic';
import { TEXT, INCH, makeDeck, eqSpec } from './screen-size';

export default function ScreenSize() {
  const live = useLive();
  const view = (it, st) => {
    const now = live.of(it, 0, it.start);
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: (
        <>
          <p className="srn-story"><Glued text={it.text} /></p>
          <LivePic key={it.key} v={now.v} draw={(at) => it.draw({ ...now, at })} label={it.figLabel(now.v)} />
        </>
      ),
      steps: [
        live.step(it, 0, { ...it.slide, free: !!st[1] }),
        {
          kind: 'num', label: TEXT.label2, rows: [{ name: TEXT.row, unit: INCH }], check: it.check2,
          tool: (box) => <PythSteps spec={eqSpec(it)} {...box} />,
          intro: <><p className="srn-ask qlp-ask2"><Glued text={it.ask2} /></p><Scene s={it.still(!!st[1])} label={it.figLabel2} /></>,
          solved: <>{it.done2.map((s) => <p className="gst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>)}</>,
        },
      ],
    };
  };
  return <StepRun makeDeck={makeDeck} view={view} cls="gst qlp-run" />;
}
