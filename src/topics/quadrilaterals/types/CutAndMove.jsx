'use client';
/* qtype qd-4-2-d "חותכים ומעבירים" (chapter "מקבילית", measures). Logic: ./cut-and-move.js. The drawing belongs to the first step (cut and
   move: not counted) and stays through the others. */
import React, { useState } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Done, Glued } from './qd-ui';
import { heb } from './measures-ui';
import { CM, CM2 } from './measures';
import { TEXT, PAD, makeDeck } from './cut-and-move';
import { HOME, dropAt, slotOf } from './pieces-kit';
import { MovePiece, Spot, Bar } from './pieces-ui';

function Cut({ it, over, found, onEnd }) {
  const [cut, setCut] = useState(false), [pose, setPose] = useState(HOME), [missed, setMissed] = useState(false);
  const slots = [{ id: 'side', pts: it.slot }];
  const end = (p) => { setPose(p); if (slotOf(it.tri, p, slots)) onEnd('done'); };
  return (
    <>
      <GeoFig fig={cut ? it.figs.rest : it.figs.whole} h={it.H} pad={PAD} veil={cut ? it.veil(found) : undefined} label={over ? 'מלבן שבנוי משני חלקי המקבילית, על נייר נקודות' : it.label}>
        {(L) => cut && (
          <>
            {missed && !over && <Spot L={L} pts={it.slot} />}
            <MovePiece
              L={L} pts={it.tri} pose={pose} locked={over} right={1} label="המשולש שנחתך. מזיזים אותו בגרירה או בחצים"
              onPose={(p, how) => { if (how === 'drag') { setPose(p); return; } const d = dropAt(L, it.tri, p, slots); if (!d.slot) setMissed(true); end(d.pose); }}
            />
          </>
        )}
      </GeoFig>
      {!over && <Bar text={!cut ? TEXT.say0 : missed ? TEXT.say2 : TEXT.say1} buttons={[!cut ? { text: TEXT.cut, main: true, go: () => setCut(true) } : { text: TEXT.move, go: () => end({ ...HOME, d: [it.lean * it.b, 0] }) }]} />}
    </>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story qdk-story"><Glued text={it.text} /></p>,
  steps: [
    { kind: 'own', Comp: Cut, props: { it, over: !!st[0], found: !!st[1] } },
    { kind: 'num', label: TEXT.label2, rows: [heb('האורך', CM), heb('הרוחב', CM)], check: it.check2, solved: <Done text={it.done2} /> },
    { kind: 'num', label: TEXT.label3, rows: [heb('השטח', CM2)], check: it.check3, solved: <Done text={it.done3} /> },
  ],
});
export default function CutAndMove() { return <QdRun makeDeck={makeDeck} view={view} />; }
