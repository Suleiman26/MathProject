'use client';
/* qtype qd-2-1-d "חוט באורך קבוע" (chapter "מלבן"). Logic: ./fixed-string.js */
import React from 'react';
import LivePic, { useLive } from '@/components/slide/LivePic';
import { QdRun, Done, Glued } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM2 } from './measures';
import { TEXT, makeDeck } from './fixed-string';

export default function FixedString() {
  const live = useLive();
  const view = (it, st) => {
    const now = live.of(it, 0, it.start), was = now.tested !== null && !now.over;
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: (
        <>
          <p className="srn-story qdk-story"><Glued text={it.text} /></p>
          <LivePic key={it.key} v={now.v} draw={(at) => it.draw({ ...now, at })} label={it.figLabel(now.v)}>
            <p className="qlp-key">{was ? <><i aria-hidden="true" /><span><Glued text={it.area(now.tested)} /></span></> : '\u00a0'}</p>
          </LivePic>
        </>
      ),
      steps: [
        live.step(it, 0, { ...it.slide, free: !!st[1] }),
        { kind: 'num', label: TEXT.label2, intro: <Tip text={it.ask2} />, rows: [heb('השטח', CM2)], check: it.check2, solved: <Done text={it.done2} /> },
      ],
    };
  };
  return <QdRun makeDeck={makeDeck} view={view} cls="qlp-run" />;
}
