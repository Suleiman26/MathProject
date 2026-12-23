'use client';
/* qtype tri-4-1-e "הצלע שמתנדנדת" (chapter "חפיפה"): the student turns BC around B with a slider until C meets the ray, finds one, two or no triangles,
   and says whether two sides and this angle are enough for a congruence. Logic: ./swing-side.js. Styles: src/styles/qt-tri-b7.css (tb7-) */
import React, { useLayoutEffect, useState } from 'react';
import '@/styles/qt-slide.css';
import '@/styles/qt-geo-tap.css';
import '@/styles/qt-tri-b7.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { FigStep } from '@/components/geo/steps';
import Slider from '@/components/geo/Slider';
import LivePic from '@/components/slide/LivePic';
import { TEXT, makeDeck } from './swing-side';

function Tell({ v, onLook }) {
  useLayoutEffect(() => { onLook(v); }, [v]);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
const keyOf = (x) => (x.none ? 'none' : String(x.v));
/** one search with the slider; the picture stands in the card's head. The button says "there is none" */
function TurnStep({ it, found, start, onLook, onFound, label, ask, none, solved, answer, onEnd }) {
  const ends = [{ v: 1, text: '1' }, { v: it.n, text: String(it.n) }];
  return (
    <FigStep
      label={label} ask={ask} init={{ v: start, none: false, moved: false }} answer={answer} check={(x) => it.check(x, found)} keyOf={keyOf} once clearNote="all"
      solved={solved} onValue={(x) => { if (!x.none) onFound(x.v); }} onEnd={onEnd}
      render={(s) => (
        <div className="qsl">
          <Tell v={s.value.v} onLook={onLook} />
          {!s.locked && (
            <>
              <Slider label={TEXT.slider} value={s.value.v + 1} min={1} max={it.n} ticks={ends} hold result={s.bad && !s.value.none ? 'bad' : undefined} onChange={(k) => s.set({ v: k - 1, none: false, moved: true })} onCheck={s.check} />
              <button type="button" aria-pressed={s.value.none} className={`gk-gt-none tb7-none${s.value.none ? (s.bad ? ' is-bad' : ' is-on') : ''}`} onClick={() => s.set({ ...s.value, none: !s.value.none })}>{none}</button>
            </>
          )}
        </div>
      )}
    />
  );
}

export default function SwingSide() {
  const [live, setLive] = useState({ key: null });
  const view = (it, st) => {
    const me = live.key === it.key ? live : { key: it.key, look: it.start, found: [] }, put = (x) => setLive((l) => ({ ...(l.key === it.key ? l : me), ...x }));
    const three = it.kind !== 'none', over = !!st[three ? 1 : 0], first = me.found.slice(0, 1);
    const turn = (props) => ({ kind: 'own', Comp: TurnStep, props: { it, onLook: (look) => put({ look }), onFound: (v) => setLive((l) => ({ ...l, found: [...l.found, v] })), ...props } });
    const pic = { found: st[0] ? me.found : [], over };
    return {
      title: TEXT.title, lesson: it.lesson,
      head: (
        <>
          <p className="srn-story tb7-story"><Glued text={it.text} /></p>
          <LivePic key={it.key} v={me.look} draw={(v) => it.draw(v, pic)} label={it.figLabel(me.look)} />
        </>
      ),
      steps: [
        turn({ label: TEXT.label1, none: TEXT.none1, found: [], start: it.start, answer: it.answer1, solved: it.solved1 }),
        ...(three ? [turn({ label: TEXT.label2, ask: TEXT.ask2, none: TEXT.none2, found: first, start: first[0] ?? it.closed[0], answer: it.answer2(first[0]), solved: it.solved2 })] : []),
        { kind: 'choice', ...it.last },
      ],
    };
  };
  return <StepRun makeDeck={makeDeck} view={view} cls="qlp-run tb7 tb7-swing" />;
}
