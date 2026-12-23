'use client';
/* qtype qd-5-2-f "מגרש ליד הכביש" (chapter "טרפז", measures): tap the corner of the height, then the area of each part, then the plot.
   Logic: ./plot-by-road.js */
import React from 'react';
import '@/styles/qt-geo-ctx.css';
import { geoTap } from '@/components/geo/GeoTap';
import { Done } from './qd-ui';
import { heb } from './measures-ui';
import { M2 } from './story-kit';
import { Stage, TapRun, Text } from './t1-ui';
import { TEXT, makeDeck } from './plot-by-road';

const roadOn = (it) => (L) => <g className="gk-under" aria-hidden="true">{it.road(L).map((u) => <path key={u.id} className={u.cls} d={u.d} />)}</g>;
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><Text text={it.text} />{st[0] && <Stage fig={it.cut} h={it.h} states={it.cutStates} label={it.figLabel}>{roadOn(it)}</Stage>}</>,
  steps: [
    geoTap({ ...it.tap, draw: roadOn(it), live: !st[0] }),
    { kind: 'num', label: TEXT.label2, rows: [heb('המלבן', M2, 'שטח המלבן'), heb('המשולש', M2, 'שטח המשולש')], check: it.check2, solved: <Done text={it.done2} /> },
    { kind: 'num', label: TEXT.label3, rows: [heb('המגרש', M2, 'שטח המגרש')], check: it.check3, solved: <Done text={it.done3} /> },
  ],
});
export default function PlotByRoad() { return <TapRun makeDeck={makeDeck} view={view} />; }
