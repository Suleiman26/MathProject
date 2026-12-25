'use client';
/* "השלימו את העץ" (qtypes st-4-1-b): a chip of tab "תרגול נוסף" in chapter "4. הסתברות: מאורע משלים ודו-שלבי"
   (no groups; list ./more.jsx; link ?ch=4. הסתברות: מאורע משלים ודו-שלבי&sub=תרגול נוסף&type=st-4-1-b).
   Head: the story, the bag as a row of marbles and the tree (SVG lines + HTML labels in one box, LTR, ≤ 340px):
   root → 2 marbles → 4 marbles; each branch's stacked fraction sits beside its line (never on it); the 3 missing
   ones are dashed chips א / ב / ג until step 1 is over (then they fill in green). Step 1 (num): 3 fraction rows.
   Step 2 (num): one fraction row, the asked path drawn thick in the accent. Frame, double taps, banner:
   ./more-run.jsx. Logic: ./tree-fill.js. Styles: src/styles/qt-st-4-1-b.css (stt-*). */
import React from 'react';
import '@/styles/qt-st-4-1-b.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { onceCheck } from './once-check';
import { makeDeck, TEXT, story, rows1, check1, solved1, ask2, rows2, check2, solved2, lesson, branch, LETTERS } from './tree-fill';

/* the tree in a 100 × 110 box (x to the right, y down); labels are placed beside their line, outside the fork */
const H = 110;
const P = { R: [4, 55], A: [40, 26], B: [40, 84], AA: [80, 8], AB: [80, 44], BA: [80, 66], BB: [80, 102] };
const LAB = { A: [16, 31], B: [16, 79], AA: [54, 8], AB: [54, 44], BA: [54, 66], BB: [54, 102] };
const from = (id) => (id.length === 1 ? 'R' : id[0]);
const at = ([x, y]) => ({ left: `${x}%`, top: `${(y / H) * 100}%` });

function Frac({ n, d }) {
  return <span className="stt-fr" dir="ltr"><span>{n}</span><span>{d}</span></span>;
}

function Tree({ it, filled, path }) {
  const ids = ['A', 'B', 'AA', 'AB', 'BA', 'BB'];
  const onPath = (id) => !!path && (id === path[0] || id === path);
  const colour = (id) => (id[id.length - 1] === 'A' ? it.pair.ca : it.pair.cb);
  return (
    <figure className="stt-fig" aria-label="עץ הסתברות של שתי הוצאות">
      <div className="stt-tree" dir="ltr">
        <svg className="stt-svg" viewBox={`0 0 100 ${H}`} aria-hidden="true">
          {ids.map((id) => {
            const [x1, y1] = P[from(id)], [x2, y2] = P[id];
            return <line key={id} x1={x1} y1={y1} x2={x2} y2={y2} className={onPath(id) ? 'is-path' : ''} />;
          })}
          <circle cx={P.R[0]} cy={P.R[1]} r="2.2" className="stt-root" />
        </svg>
        {ids.map((id) => <span key={`m${id}`} className={`stt-ball is-${colour(id)}${onPath(id) ? ' is-path' : ''}`} style={at(P[id])} aria-hidden="true" />)}
        {ids.map((id) => {
          const k = it.miss.indexOf(id);
          const [n, d] = branch(it, id);
          if (k >= 0 && !filled) return <span key={`l${id}`} className="stt-lab is-gap" style={at(LAB[id])}>{LETTERS[k]}</span>;
          return <span key={`l${id}`} className={`stt-lab${k >= 0 ? ' is-new' : ''}${onPath(id) ? ' is-path' : ''}`} style={at(LAB[id])}><Frac n={n} d={d} /></span>;
        })}
      </div>
    </figure>
  );
}

function Bag({ it }) {
  const balls = [...Array(it.a).fill(it.pair.ca), ...Array(it.b).fill(it.pair.cb)];
  return (
    <div className="stt-bag" aria-label={`בשקית ${it.a} ${it.pair.As} ו-${it.b} ${it.pair.Bs}`}>
      {balls.map((c, i) => <span key={i} className={`stt-ball is-${c}`} aria-hidden="true" />)}
    </div>
  );
}

export default function TreeFill() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stt"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <Bag it={it} />
            <Tree it={it} filled={st[0] !== undefined} path={st[0] !== undefined ? it.path : null} />
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1(it), check: (v) => onceCheck(it, '1', v, (x) => check1(it, x)), solved: solved1(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>) },
          {
            kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => onceCheck(it, '2', v, (x) => check2(it, x)),
            intro: <p className="srn-q"><Glued text={ask2(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson,
      })}
    />
  );
}
