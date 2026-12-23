'use client';
/* qtype qd-4-2-e "מושכים את הצלע העליונה" (chapter "מקבילית", measures). Logic: ./top-side.js */
import React from 'react';
import LivePic, { useLive } from '@/components/slide/LivePic';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Done, Glued } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM2 } from './measures';
import { TEXT, makeDeck } from './top-side';

export default function TopSide() {
  const live = useLive();
  const view = (it, st) => {
    const now = live.of(it, 0, it.start);
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: (
        <>
          <p className="srn-story qdk-story"><Glued text={it.text} /></p>
          <LivePic key={it.key} v={now.v} draw={(at) => it.draw({ ...now, at })} label={it.figLabel(now.v)} />
        </>
      ),
      steps: [
        live.step(it, 0, { ...it.slide, free: !!st[2] }),
        { kind: 'choice', label: TEXT.label2, ask: it.ask2, opts: it.opts, right: it.right, why: it.why, wrong: it.wrong },
        {
          kind: 'num', label: TEXT.label3, rows: [heb('השטח', CM2)], check: it.check3, solved: <Done text={it.done3} />,
          intro: <><Tip text={it.ask3} /><GeoFig fig={it.push.fig} h={it.h3} label={it.figLabel3} className="qlp-second" /></>,
        },
      ],
    };
  };
  return <QdRun makeDeck={makeDeck} view={view} cls="qlp-run qdk-long" />;
}
