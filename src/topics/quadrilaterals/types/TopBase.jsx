'use client';
/* qtype qd-5-1-e "מזיזים את הבסיס העליון" (chapter "טרפז", angles). Logic: ./top-base.js */
import React, { useRef } from 'react';
import LivePic, { useLive } from '@/components/slide/LivePic';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Done, Glued, box } from './qd-ui';
import { Tip } from './measures-ui';
import { TEXT, makeDeck } from './top-base';

export default function TopBase() {
  const live = useLive(), kept = useRef({ key: null });     // kept: the side the student chose, fixed once step 2 is over
  const view = (it, st) => {
    const goal = st[0] ? 2 : 1, now = goal === 1 ? live.of(it, 0, it.start) : live.of(it, 1, it.iso);
    if (st[1] && kept.current.key !== it.key) kept.current = { key: it.key, left: it.leftOf(live.of(it, 1, it.iso).v, st[1]) };
    const left = kept.current.key === it.key ? kept.current.left : it.leftOf(live.of(it, 1, it.iso).v), last = it.last[left];
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: (
        <>
          <p className="srn-story qdk-story"><Glued text={it.text} /></p>
          <LivePic key={it.key} v={now.v} draw={(x) => it.draw({ ...now, goal, at: x })} label={it.figLabel(now.v)}>
            <p className="qlp-key"><span><Glued text={TEXT.mark} /></span></p>
          </LivePic>
        </>
      ),
      steps: [
        live.step(it, 0, it.slide1),
        live.step(it, 1, { ...it.slide2(left), ask: it.ask2, free: !!st[2] }),
        {
          kind: 'num', label: TEXT.label3, rows: [box(`∢${last.q}`, '°')], check: last.check, solved: <Done text={last.done} />,
          intro: <><Tip text={last.ask} /><GeoFig fig={last.fig} h={last.h} veil={st[2] ? last.found : last.veil} label={last.label} className="qlp-second" /></>,
        },
      ],
    };
  };
  return <QdRun makeDeck={makeDeck} view={view} cls="qlp-run qlp-two qdk-long" />;
}
