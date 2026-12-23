'use client';
/* "הגדר הכי גדולה" (qtypes pp-6-1-c): chip of tab "תרגול נוסף" in chapter "6. שרטוט חופשי" (list ../more.jsx PP_MORE; link
   ?ch=6. שרטוט חופשי&sub=תרגול נוסף&type=pp-6-1-c). Three typed steps: the area function (the shared ExprStep), the x of the vertex, the
   largest area. FencePic: a still sketch (wall, garden, three fenced sides; k = 3: one more fence in the middle); its words fill in as the steps end, its frame never changes.
   Frame: PPRun (./pp-ui.jsx). Logic: ./big-fence.js. Styles: src/styles/qt-pp-6-1-c.css (ppf-) */
import React from 'react';
import '@/styles/qt-pp-6-1-c.css';
import ExprStep from '@/components/expr-step/ExprStep';
import { PPRun, Glued } from './pp-ui';
import { Ask, Done, Xy } from './graph-parts';
import { makeDeck, TEXT, story, mark, ask1, labels, once1, solved1, rows2, once2, solved2, rows3, once3, solved3 } from './big-fence';

const W = 288, X0 = 60, X1 = 228, Y0 = 26, Y1 = 98, MID = (X0 + X1) / 2;
const POSTS = [[X0, 50], [X0, 74], [X0, Y1], [102, Y1], [MID, Y1], [186, Y1], [X1, Y1], [X1, 74], [X1, 50]];
/** letters slanted, digits upright */
const Mixed = ({ t }) => t.split(/([xA])/).filter(Boolean).map((s, i) => (/[xA]/.test(s) ? <tspan key={i} fontStyle="italic">{s}</tspan> : <tspan key={i}>{s}</tspan>));
function FencePic({ it, over }) {
  const [side, far, inside] = labels(it, over);
  return (
    <figure className="ppf-fig" data-mp-keep="">
      <svg className="ppf-pic" viewBox={`0 0 ${W} 128`} direction="ltr" role="img" aria-label={`מלבן צמוד לקיר. ${it.k === 3 ? 'גדר מחלקת אותו לשני חלקים. שתי הצלעות והגדר שביניהן' : 'שתי הצלעות שיוצאות מהקיר'}: ${side}. הצלע שמול הקיר: ${far === '?' ? 'לא ידועה' : far}`}>
        <rect className="ppf-in" x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} />
        <path className="ppf-fence" d={`M${X0} ${Y0}V${Y1}H${X1}V${Y0}`} />
        {it.k === 3 && <path className="ppf-fence" d={`M${MID} ${Y0}V${Y1}`} />}
        {(it.k === 3 ? [...POSTS, [MID, 50], [MID, 74]] : POSTS).map(([x, y]) => <circle key={`${x}-${y}`} className="ppf-post" cx={x} cy={y} r="4" />)}
        <rect className="ppf-wall" x="28" y="4" width={W - 56} height={Y0 - 4} rx="3" />
        <text className="ppf-wt" x={MID} y="15">קיר</text>
        <text className="ppf-n" x={X0 - 22} y="63"><Mixed t={side} /></text>
        <text className="ppf-n" x={X1 + 22} y="63"><Mixed t={side} /></text>
        <text className="ppf-n" x={MID} y="117"><Mixed t={far} /></text>
        {it.k === 3 ? <text className="ppf-n" x={MID + 20} y="63"><Mixed t={side} /></text> : <text className="ppf-n is-area" x={MID} y="62"><Mixed t={inside} /></text>}
      </svg>
      <figcaption className="ppf-cap">{TEXT.scale}</figcaption>
    </figure>
  );
}

export default function BigFence() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pp5 ppf"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><p className="srn-story"><Glued text={story(it)} /></p><FencePic it={it} over={st.filter(Boolean).length} /><p className="ppf-mark"><Glued text={mark(it)} /></p></>,
        steps: [
          {
            kind: 'own', Comp: ExprStep,
            props: { label: TEXT.label1, prefix: 'A =', boxLabel: 'השטח: A =', ask: ask1(it), check: (s) => once1(it, s), solved: <>{solved1(it).map((t) => <Done key={t} t={t} />)}</> },
          },
          { kind: 'num', label: TEXT.label2, intro: <Xy t={TEXT.ask2} />, rows: rows2, check: (v) => once2(it, v), solved: <Done t={solved2(it)} /> },
          { kind: 'num', label: TEXT.label3, intro: <Ask t={TEXT.ask3} />, rows: rows3, check: (v) => once3(it, v), solved: <Done t={solved3(it)} /> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
