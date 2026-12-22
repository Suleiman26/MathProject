'use client';
/* "חוט אחד, שתי צורות" (qtypes cir-6-1-e): chip of tab "תרגול נוסף" in chapter "6. הכל יחד" (list ../more.jsx; link
   ?ch=6. הכל יחד&sub=תרגול נוסף&type=cir-6-1-e). Frame: CircRun. Logic: ./one-string.js. Styles: src/styles/qt-cir-6-1-e.css (qos-).
   The picture: the square and the circle of ONE string at one true scale. The second shape comes only after step 1 (its size is the answer);
   an area is written in once its step is over. */
import React from 'react';
import '@/styles/qt-cir-6-1-e.css';
import { CircRun, Head, Ask, Solved } from './circ-ui';
import { onceCheck } from '../../statistics/once-check';
import { dec } from './circ-kit';
import { makeDeck, TEXT, head, ask1, OPTS1, right1, why1, wrong1, order, rows, ask, check, solved, lesson } from './one-string';

const R = 52, A = (Math.PI * R) / 2, Y = 62;                     // equal lengths: 4 · A = 2π · R
function Shape({ kind, x, text }) {
  return (
    <g className="qos-shape">
      {kind === 'SQ' ? <rect x={x - A / 2} y={Y - A / 2} width={A} height={A} rx="1.5" /> : <circle cx={x} cy={Y} r={R} />}
      {text && <><text x={x} y={Y - 3} direction="rtl" className="qos-t">שטח</text><text x={x} y={Y + 16} direction="ltr" className="qos-n">{text}</text></>}
    </g>
  );
}
function Picture({ it, st }) {
  const [one, two] = order(it), area = { SQ: `≈ ${it.sq}`, CI: dec(it.S) };
  return (
    <svg className="qos-pic" viewBox="0 0 288 124" role="img" aria-label={`החוט בצורת ${one === 'SQ' ? 'ריבוע' : 'מעגל'}${st[0] ? ', ואותו חוט בצורה השנייה' : ''}`}>
      <Shape kind={one} x={216} text={st[1] && area[one]} />
      {st[0] ? <><path className="qos-arrow" d="M155 62H137M143 56l-6 6l6 6" /><Shape kind={two} x={72} text={st[2] && area[two]} /></> : <text className="qos-ask" x="72" y="74">?</text>}
    </svg>
  );
}
export default function OneString() {
  return (
    <CircRun
      makeDeck={makeDeck}
      cls="qos"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><Head text={head(it)} /><Picture it={it} st={st} /></>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: ask1(it), opts: OPTS1, right: right1(it), why: why1, wrong: wrong1 },
          ...order(it).map((k, i) => ({
            kind: 'num', label: `${i + 2}. ${TEXT[k]}`, intro: !st[i + 1] && <Ask text={ask(it, k)} />, rows: rows(k), check: (v) => onceCheck(it, k, v, (x) => check(it, k, x)),
            solved: <>{solved(it, k).map((t) => <Solved key={t} text={t} />)}</>,
          })),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
