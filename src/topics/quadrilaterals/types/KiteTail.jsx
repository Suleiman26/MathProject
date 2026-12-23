'use client';
/* qtype qd-6-1-d "מושכים את הזנב" (chapter "דלתון", angles). Logic: ./kite-tail.js */
import React from 'react';
import LivePic, { useLive } from '@/components/slide/LivePic';
import { QdRun, Glued } from './qd-ui';
import { TEXT, makeDeck } from './kite-tail';

export default function KiteTail() {
  const live = useLive();
  const view = (it, st) => {
    const goal = st[0] ? 2 : 1, now = goal === 1 ? live.of(it, 0, it.start) : live.of(it, 1, it.B), pic = it.see(now, goal);
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: (
        <>
          <p className="srn-story qdk-story"><Glued text={it.text} /></p>
          <LivePic key={it.key} v={now.v} draw={(at) => it.draw({ ...pic, at })} label={it.figLabel(now.v)} />
        </>
      ),
      steps: [live.step(it, 0, it.slide1), live.step(it, 1, { ...it.slide2, ask: it.ask2, free: !!st[1] })],
    };
  };
  return <QdRun makeDeck={makeDeck} view={view} cls="qlp-run qlp-two qlp-deg" />;
}
