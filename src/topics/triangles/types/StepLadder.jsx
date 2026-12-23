'use client';
/* qtype tri-3-8-f "סולם כפול" (chapter 3, "הגובה לבסיס"). Logic: ./step-ladder.js
   Each number step has its own drawing. The second ladder starts as the first one stood and moves to its new place; after a right answer in
   step 3 it moves once more. While it moves and after the last move no number is shown. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import { Glued, StageNum, StoryRun, choice, good } from './a6-kit';
import { H, PAD, TEXT, ladderFig, makeDeck, under } from './step-ladder';

const MOVE_MS = 900, WAIT_MS = 650;
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
/** the half angle now: from `a` it goes to `b` (after a moment, so the student sees it start), later to any new b */
function useMove(a, b) {
  const [at, setAt] = useState(a), from = useRef(a);
  useEffect(() => {
    const p = from.current;
    if (p === b) return undefined;
    if (still()) { from.current = b; setAt(b); return undefined; }
    let id, t0 = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / MOVE_MS), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2, v = k === 1 ? b : p + (b - p) * e;
      from.current = v; setAt(v);
      if (k < 1) id = requestAnimationFrame(tick);
    };
    const w = setTimeout(() => { id = requestAnimationFrame(tick); }, WAIT_MS);
    return () => { clearTimeout(w); cancelAnimationFrame(id); };
  }, [b]); // eslint-disable-line react-hooks/exhaustive-deps
  return at;
}
function Stand({ t, show, side, how, label }) {
  const fig = useMemo(() => ladderFig(t, show, side), [t, show, side]);
  return <GeoFig fig={fig} h={H} pad={PAD} under={under} label={label} veil={show ? { floor: how ? (how === 'done' ? 'found' : 'shown') : 'ask' } : undefined} />;
}
function Moving({ it, how, go }) {
  const goal = go ? it.to : it.u, at = useMove(it.t, goal);
  return <Stand t={at} show={at === it.u && !go ? 'whole' : null} side={it.side} how={how} label={it.figLabel2} />;
}
const rows = [{ name: TEXT.row, unit: '°' }];
const say = (t) => <p className="gst-say"><Glued text={t} /></p>;
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: null,
  steps: [
    { kind: 'own', Comp: StageNum, props: { text: it.text, label: TEXT.labels[0], rows, check: it.one.check, solved: say(it.one.solved), stage: (how) => <Stand t={it.t} show="half" side={it.side} how={how} label={it.figLabel} /> } },
    { kind: 'own', Comp: StageNum, props: { second: true, text: it.text2, label: TEXT.labels[1], rows, check: it.two.check, solved: say(it.two.solved), stage: (how) => <Moving it={it} how={how} go={good(st[2])} /> } },
    choice(it.three, { last: true, before: good(st[0]) && good(st[1]) }),
  ],
});
export default function StepLadder() { return <StoryRun makeDeck={makeDeck} view={view} cls="th-three th-deg" />; }
