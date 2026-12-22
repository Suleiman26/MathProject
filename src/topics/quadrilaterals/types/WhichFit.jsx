'use client';
/* qtype qd-6-2-c "למי מתאימה הנוסחה?" (chapter "דלתון", measures). Logic: ./which-fit.js */
import React from 'react';
import '@/styles/qt-qd-trap.css';
import { MultiStep } from '@/components/geo/steps';
import MiniFig from '@/components/geo/MiniFig';
import GeoFig from '@/components/geo/GeoFig';
import { M } from '../../new/rich';
import { QdRun, Glued, Done } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM2 } from './measures';
import { TEXT, SHAPES, mini, makeDeck } from './which-fit';

const FIGS = {};   // one object per drawing: MiniFig keeps its layout
const figOf = (k, pose, mark) => { const id = `${k}${pose}${mark ? 1 : 0}`; return FIGS[id] || (FIGS[id] = mini(k, pose, mark)); };
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><p className="srn-story qdk-story"><Glued text={TEXT.text} /></p><p className="qdt-formula" dir="ltr"><M s={TEXT.formula} /></p></>,
  steps: [
    { kind: 'own', Comp: MultiStep, props: {
      label: TEXT.label1, ask: it.ask, right: it.right, msg: it.msg, why: it.why,
      opts: it.list.map((k, i) => ({ key: k, text: SHAPES[k].name, fig: <MiniFig fig={figOf(k, it.poses[i], !!st[0] && SHAPES[k].fit)} /> })),
    } },
    { kind: 'num', label: TEXT.label2, rows: [heb('השטח', CM2), heb('הנוסחה', CM2, 'לפי הנוסחה')], check: it.check2, solved: <Done text={it.done2} />,
      intro: <><Tip text={it.intro} /><GeoFig fig={it.fig} h={it.h0} label={it.figLabel} /></> },
  ],
});
export default function WhichFit() { return <QdRun cls="qdt-fit" makeDeck={makeDeck} view={view} />; }
