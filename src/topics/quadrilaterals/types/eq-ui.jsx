'use client';
/* Screen parts of the quadrilaterals "equation" types (qtypes batch E1). Logic: ./eq-kit.js, ./qd-kit.js.
     eqStep(it, label)   step 1: the kit's EqStep with the card's own options; the options are drawn as maths (italic x, a real minus, fractions).
                         When the right equation is picked the tool comes up whole (EqStep itself does not scroll)
     known(it)           the line over step 2 (its intro): it.known, the expressions or the numbers of the drawing
     EqHead              the exercise head; over = the expressions gave way to the numbers that were found (green)
     degBox(name, say)   a row with a Hebrew name and ° on the right of its box */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-qd-eq.css';
import { EqStep } from '@/components/geo/steps';
import { bringUp } from '../../statistics/more-ui';
import { M } from '../../new/rich';
import { Glued, Head } from './qd-ui';
import { ASK } from './eq-kit';

/* EqStep draws an option as it is and knows it by identity: each option becomes one array (its maths) that still reads as its text */
const drawn = new WeakMap();
const aloud = (s) => s.replace(/\{(.*)\|(.*)\}/, (_, a, b) => (/\+/.test(a) ? `(${a}) : ${b}` : `${a} : ${b}`));
function pickView(pick) {
  if (!drawn.has(pick)) {
    const nodes = pick.opts.map((s) => { const el = [s.includes('{') ? <span key="m" role="img" aria-label={aloud(s)}><M s={s} /></span> : <M key="m" s={s} />]; el.toString = () => s; return el; });
    drawn.set(pick, { opts: nodes, right: nodes[pick.opts.indexOf(pick.right)], msg: (el) => pick.msg(String(el)) });
  }
  return drawn.get(pick);
}
function PickAndSolve(props) {
  const box = useRef(null);
  useEffect(() => {
    let t = 0;
    const mo = new MutationObserver(() => {
      const act = box.current && box.current.querySelector('.eqb-actions');
      if (!act) return;
      mo.disconnect();
      t = setTimeout(() => bringUp(act, box.current), 120);
    });
    mo.observe(box.current, { childList: true, subtree: true });
    return () => { mo.disconnect(); clearTimeout(t); };
  }, []);
  return <div ref={box}><EqStep {...props} /></div>;
}
export const eqStep = (it, label) => ({
  kind: 'own', Comp: PickAndSolve,
  props: {
    label, ask: it.ask || ASK, pick: pickView(it.pick), equation: it.equation, answer: it.x, solvedText: it.solved, shownText: it.solved,
    box: { hint: it.hint ? <Glued text={it.hint} /> : false, showGoal: false },
  },
});
/** over the boxes of step 2: what stands in the drawing, for a phone where the drawing is out of sight (it goes when the step is solved) */
export const known = (it) => <p className="qde-known" dir="ltr">{it.known.map((s) => <span key={s}><M s={s} /></span>)}</p>;
export const EqHead = ({ over, ...p }) => <div className={over ? 'qde-over' : undefined}><Head {...p} /></div>;
export function degBox(name, say) {
  const el = [<span key="n" className="qdk-nm" dir="rtl">{name}</span>];
  el.toString = () => say || name;
  return { name: el, unit: '°' };
}
