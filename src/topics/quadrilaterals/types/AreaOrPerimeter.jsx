'use client';
/* qtype qd-2-1-f "שטח או היקף?" (chapter "מלבן"). Logic: ./area-or-perimeter.js; step 1 = the shared sorting step */
import React from 'react';
import { sortStep } from '@/components/sort/SortStep';
import GeoFig from '@/components/geo/GeoFig';
import { M } from '../../new/rich';
import { QdRun } from './qd-ui';
import { heb, Tip } from './measures-ui';
import './w1-ui';
import { TEXT, spec, makeDeck } from './area-or-perimeter';

const Both = ({ list }) => <div className="qdw-both">{list.map((x) => <p key={x.cap}><span>{x.cap}</span><M s={x.line} /></p>)}</div>;
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [
    sortStep({ label: TEXT.label1, ask: TEXT.ask, ...spec(it) }),
    { kind: 'num', label: TEXT.label2, rows: it.rows.map((x) => heb(x.name, x.unit)), check: it.check, solved: <Both list={it.done} />,
      intro: <><Tip text={it.intro} /><GeoFig fig={it.fig} h={it.h0} label={it.figLabel} /></> },
  ],
});
export default function AreaOrPerimeter() { return <QdRun cls="qdw" makeDeck={makeDeck} view={view} />; }
