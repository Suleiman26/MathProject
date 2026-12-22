'use client';
/* qtype tri-3-4-g "מי הבסיס ומי הראש?" (chapter 3, "הגדרות ותכונות"): names → base → apex angle → the way back. Logic: ./who-is-base.js */
import React from 'react';
import '@/styles/qt-tri-a2.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { Pick } from './a2-kit.jsx';
import { TEXT, makeDeck } from './who-is-base';

const view = (it, st) => {
  const ok = (i) => !!(st[i] && st[i].ok);
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: (
      <div className="tt-claim">
        <span className="tt-tag">{TEXT.tag}</span>
        <p><Glued text={`במשולש [[${it.given.name}]] מתקיים [[${it.given.eq}]]`} /></p>
      </div>
    ),
    steps: [
      { kind: 'choice', label: TEXT.label1, ...it.one },
      { kind: 'own', Comp: Pick, props: { last: false, step: { label: TEXT.label2, ...it.two }, after: <GeoFig fig={it.A.fig} h="snug" states={{ [it.baseId1]: 'focus' }} label={it.fig1Label} className="tt-after" /> } },
      { kind: 'own', Comp: Pick, props: { before: ok(0) && ok(1), step: { label: TEXT.label3, ...it.three },
        // the marks of equal sides are laid out from the start and shown once it is answered (CSS), so nothing moves
        over: (res) => <><p className="srn-story tt-story tt-other"><Glued text={it.text3} /></p><GeoFig fig={it.B.fig} h="snug" states={{ [it.baseId2]: 'focus' }} label={it.fig2Label} className={res ? '' : 'tt-unmarked'} /></> } },
    ],
  };
};
export default function WhoIsBase() { return <StepRun makeDeck={makeDeck} view={view} cls="tt tt-three" />; }
