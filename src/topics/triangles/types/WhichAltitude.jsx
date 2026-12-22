'use client';
/* qtype tri-3-10-f "איזה גובה חוצה?" (chapter 3, "הגובה לבסיס"): MultiStep over six small figures, then half ↔ whole base in one of them.
   Logic: ./which-altitude.js. Styles: src/styles/qt-tri-b4.css */
import React from 'react';
import '@/styles/qt-tri-b4.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import { MultiStep } from '@/components/geo/steps';
import GeoFig from '@/components/geo/GeoFig';
import MiniFig from '@/components/geo/MiniFig';
import { TEXT, makeDeck, mini } from './which-altitude';

const FIGS = {};   // one object per drawing: MiniFig keeps its layout
const figOf = (x, over) => { const k = `${x.b}${x.to}${x.turn}${over}`; return FIGS[k] || (FIGS[k] = mini(x, over)); };
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [
    { kind: 'own', Comp: MultiStep, props: {
      label: TEXT.label1, ask: TEXT.ask, right: it.right, msg: it.msg, why: TEXT.why,
      opts: it.list.map((x, i) => ({ key: x.key, text: `משולש [[${i + 1}]]`, fig: <MiniFig fig={figOf(x, !!st[0] && x.to === 'base')} /> })),
    } },
    { kind: 'num', label: TEXT.label2, rows: it.rows, check: (v) => onceCheck(it, 'len', v, it.check), solved: <p><Glued text={it.solved} /></p>,
      intro: (
        <div className="tb4-two">
          <p className="srn-story tb4-story"><Glued text={it.text} /></p>
          <GeoFig fig={it.fig} h="snug" veil={it.given === 'whole' ? { [it.partId]: st[1] ? (st[1] === 'done' ? 'found' : 'shown') : 'ask' } : undefined} label={it.figLabel} />
        </div>
      ) },
  ],
});
export default function WhichAltitude() { return <StepRun makeDeck={makeDeck} view={view} cls="tb4 tb4-alt" />; }
