'use client';
/* qtype tri-4-1-a "מהחפיפה לערך חסר" (chapter 4): the matching corner, then a side or an angle of the second triangle. Logic: ./match-value.js */
import React, { useState } from 'react';
import StepRun from '../../statistics/more-run';
import { onceCheck } from '../../statistics/once-check';
import { FigNum, Given, Lines } from './a3-kit';
import { Drawn, named } from './a5-kit.jsx';
import { TEXT, makeDeck } from './match-value';

/* the number step; once it is over, the second triangle is drawn under it, turned */
function Second({ it, onEnd }) {
  const [how, setHow] = useState(null);
  return (
    <>
      <FigNum
        cls={it.kind === 'side' ? '' : 'tc-deg'} label={TEXT.label2} text={it.text} ask={it.ask} fig={it.fig} figLabel={it.figLabel} veil={it.veil} part={it.part} second
        rows={[{ name: named(it.name, it.say), unit: it.unit }]} check={(v) => onceCheck(it, 'n', v, it.check)} solved={<Lines lines={[it.solved]} />} onEnd={(x) => { setHow(x); onEnd(x); }}
      />
      {how && <Drawn fig={it.fig2} label={it.figLabel2} cap={it.cap} veil={{ [it.part2]: how === 'done' ? 'found' : 'shown' }} />}
    </>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Given tag="נתון" title={it.title} sub={TEXT.sub} />,
  steps: [{ kind: 'choice', ...it.one }, { kind: 'own', Comp: Second, props: { it } }],
});
export default function MatchValue() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-num tg tg-three" />; }
