'use client';
/* "הפרבולה הנסתרת" (qtypes pp-11-1-f): chip of tab "תרגול נוסף" in chapter "11. חקירה מלאה" (list ../more.jsx FULL_MORE).
   A menu of five findings above the shared graph step in `parabola` mode (@/components/graph). Opening a finding is never a try; it takes away the note
   "more parabolas fit". The found values stay in the menu and are not drawn. Frame: PPRun (./pp-ui.jsx). Logic: ./hidden-parabola.js. Styles: ppg-find in
   src/styles/qt-pp-graph.css */
import React, { useState } from 'react';
import GraphStep, { Bend } from '@/components/graph/GraphStep';
import { Glued, PPRun } from './pp-ui';
import { Q } from './graph-parts';
import { KEYS, NAMES, TEXT, makeDeck, step, value } from './hidden-parabola';

function Finds({ it, open, all, onOpen }) {
  return (
    <div className="ppg-finds" role="group" aria-label={TEXT.menu}>
      {KEYS.map((k) => {
        const on = open.includes(k), see = on || all, v = value(it, k);
        return (
          <button key={k} type="button" className={`ppg-find${on ? ' is-on' : see ? ' is-end' : ''}`} aria-disabled={see || undefined} onClick={() => { if (!see) onOpen(k); }}>
            <span className="ppg-find-n">{NAMES[k]}</span>
            <span className="ppg-find-v">{!see ? <b aria-label="לחצו כדי לחשוף">?</b> : k === 'dir' ? <span role="img" aria-label={v ? 'למעלה' : 'למטה'}><Bend up={v} /></span> : <Glued text={`[[${v}]]`} />}</span>
          </button>
        );
      })}
    </div>
  );
}
function HiddenStep({ it, onEnd }) {
  const [open, setOpen] = useState([]);
  const [over, setOver] = useState(false);
  return (
    <GraphStep
      {...step(it, open)}
      above={(touch) => <Finds it={it} open={open} all={over} onOpen={(k) => { setOpen((o) => [...o, k]); touch(); }} />}
      onEnd={(st) => { setOver(true); onEnd(st); }}
    />
  );
}
export default function HiddenParabola() {
  return <PPRun makeDeck={makeDeck} view={(it) => ({ title: TEXT.title, head: <Q t={TEXT.head} />, steps: [{ kind: 'own', Comp: HiddenStep, props: { it } }], lesson: TEXT.lesson })} />;
}
