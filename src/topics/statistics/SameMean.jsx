'use client';
/* "שתי כיתות, אותו ממוצע" (qtypes st-2-5-a): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "טווח"
   (list ./more.jsx; link …&type=st-2-5-a). Two groups of scores (chips, unsorted), the same mean; step 1: the two
   ranges (two boxes, one check) → step 2: where are the scores closer together (three choices). Once step 1 is
   over, each group's highest and lowest score are marked. Frame: ./more-run.jsx. Logic: ./same-mean.js.
   Styles: src/styles/qt-st-2-5-a.css (ssm-*). */
import React from 'react';
import '@/styles/qt-st-2-5-a.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import Vals from './more-list';
import { makeDeck, TEXT, story, rows, check, solvedLines, ask2, why2, wrong2, lesson } from './same-mean';

const ends = (xs) => [xs.indexOf(Math.min(...xs)), xs.indexOf(Math.max(...xs))];

export default function SameMean() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="ssm"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <div className="ssm-groups">
              {it.lists.map((xs, g) => (
                <div className="ssm-group" key={g}>
                  <span className="ssm-name">{it.names[g]}</span>
                  <Vals vals={xs} mark={st[0] ? ends(xs) : []} small label={it.names[g]} />
                </div>
              ))}
            </div>
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: rows(it), check: (v) => check(it, v),
            solved: <>{solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>)}</>,
          },
          { kind: 'choice', label: TEXT.label2, ask: ask2, opts: it.opts, right: it.right, why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
