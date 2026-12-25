'use client';
/* qtype py-1-1-f "הסולם והחלון" (chapter 1): one number; after a wrong distance the ladder goes and stands there. Logic: ./ladder-window.js */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@/styles/qt-geo-ctx.css';
import '@/styles/qt-py-story.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { readNum } from '../../statistics/num-check';
import PythSteps from '@/components/eqbox/PythSteps';
import GeoFig from '@/components/geo/GeoFig';
import { TEXT, PAD, makeDeck, check, canStand, standing, eqSpec } from './ladder-window';

const MOVE_MS = 520;
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };

/* the ladder walks from where it stands to x (its length never changes, so its top slides along the wall) */
function useWalk(x) {
  const [at, setAt] = useState(x);
  const from = useRef(x);
  useEffect(() => {
    const a = from.current;
    if (a === x || still()) { from.current = x; setAt(x); return undefined; }
    let id, t0 = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / MOVE_MS), e = 1 - (1 - p) ** 3, v = p === 1 ? x : a + (x - a) * e;
      from.current = v; setAt(v);
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [x]);
  return at;
}
function Scene({ it, x, st }) {          // x = the wrong distance the ladder stands at, or null
  const goal = x === null ? it.w : x, at = useWalk(goal), home = at === it.w;
  const away = useMemo(() => (home ? null : standing(it, at)), [home, at, it]);
  const moving = at !== goal;
  if (away) return <GeoFig fig={away.fig} h={240} pad={PAD} under={away.under} label={it.figLabel} states={moving ? undefined : { 's:BC': 'bad' }} veil={moving ? { 's:BC': 'hide', 's:BW': 'hide' } : undefined} className="pst-stage" />;
  return <GeoFig fig={it.fig} h={it.stage} pad={it.pad} under={it.under} label={it.figLabel} states={st === 'done' ? { [it.asked]: 'ok' } : undefined} veil={{ [it.asked]: st === 'done' ? 'found' : st ? 'shown' : 'ask' }} className="pst-stage" />;
}

export default function LadderWindow() {
  const [stand, setStand] = useState({ key: '', x: null });
  const view = (it, st) => {
    const over = !!st[0];
    return {
      title: TEXT.title, lesson: TEXT.lesson,
      head: (
        <>
          <p className="srn-story pst-story"><Glued text={it.text} /></p>
          <div className="pst-fig"><Scene key={it.key} it={it} st={st[0]} x={!over && stand.key === it.key ? stand.x : null} /></div>
        </>
      ),
      steps: [{
        kind: 'num', label: TEXT.label[it.kind], rows: [{ name: TEXT.row[it.kind], unit: 'מטר' }],
        tool: (box) => <PythSteps spec={eqSpec(it)} {...box} />,
        check: (v) => {
          const res = check(it, v), x = readNum(v[0]);
          if (x !== null) setStand({ key: it.key, x: canStand(it, x) ? x : null });
          return res;
        },
        solved: <><p className="pst-eq" dir="ltr"><Glued text={`[[${it.solved[0]}]]`} /></p><p className="pst-eq" dir="ltr"><Glued text={`[[${it.solved[1]}]]`} /></p><p><Glued text={it.end} /></p></>,
      }],
    };
  };
  return <StepRun makeDeck={makeDeck} view={view} cls="pst" />;
}
