'use client';
/* qtype tri-3-3-i "צלע, היקף ושטח" (chapter 3, right triangle): the third side, then the perimeter, then the area. Logic: ./side-per-area.js */
import React from 'react';
import '@/styles/qt-tri-a1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import PythSteps from '@/components/eqbox/PythSteps';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, makeDeck } from './side-per-area';

const Lines = ({ lines }) => lines.map((t, i) => <p key={i}><Glued text={t} /></p>);
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tr-story"><Glued text={it.text} /></p>
      <GeoFig fig={it.fig} h="snug" veil={{ [it.missId]: st[0] ? (st[0] === 'done' ? 'found' : 'shown') : 'ask' }} label={it.figLabel} />
    </>
  ),
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.rows1, check: (v) => onceCheck(it, 'side', v, it.check1), tool: (box) => <PythSteps spec={it.eqSpec} {...box} />, solved: <Lines lines={it.solved1} /> },
    { kind: 'num', label: TEXT.label2, intro: <p className="tr-ask2"><Glued text={it.ask2} /></p>, rows: it.rows2, check: (v) => onceCheck(it, 'per', v, it.check2), solved: <Lines lines={it.solved2} /> },
    { kind: 'num', label: TEXT.label3, intro: <p className="tr-ask2"><Glued text={it.ask3} /></p>, rows: it.rows3, check: (v) => onceCheck(it, 'area', v, it.check3), solved: <Lines lines={it.solved3} /> },
  ],
});
export default function SidePerArea() { return <StepRun makeDeck={makeDeck} view={view} cls="tr" />; }
