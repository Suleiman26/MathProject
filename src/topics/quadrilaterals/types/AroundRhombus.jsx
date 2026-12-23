'use client';
/* qtype qd-3-2-d "המלבן שסביב המעוין" (chapter "מעוין", measures). Logic: ./around-rhombus.js. The drawing belongs to the first step (moving the
   triangles: not counted) and stays through the others. */
import React, { useState } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Done, Glued } from './qd-ui';
import { heb } from './measures-ui';
import { CM2 } from './measures';
import { TEXT, PAD, into, makeDeck } from './around-rhombus';
import { HOME, boundPose, dropAt, slotOf } from './pieces-kit';
import { MovePiece, Spot, Bar } from './pieces-ui';

function Corners({ it, over, found, onEnd }) {
  const [pose, setPose] = useState(HOME), [missed, setMissed] = useState(false), [all, setAll] = useState(false);
  const me = it.corners[it.i], inside = slotOf(me.tri, pose, it.slots) !== null, order = [0, 1, 2, 3].filter((k) => k !== it.i);
  const text = inside ? TEXT.say3 : missed ? TEXT.say2 : pose.turn ? TEXT.say1 : TEXT.say0;
  const button = inside ? { text: TEXT.rest, main: true, go: () => { setAll(true); onEnd('done'); } }
    : pose.turn ? { text: TEXT.move, go: () => setPose(into(me, pose.turn)) } : { text: TEXT.turn, main: true, go: () => { setMissed(false); setPose((p) => ({ ...p, turn: 180 })); } };
  return (
    <>
      <GeoFig fig={it.fig} h={it.H} pad={PAD} veil={it.veil(found)} label={it.label}>
        {(L) => (
          <>
            {missed && !inside && <Spot L={L} pts={pose.turn ? me.near : me.far} />}
            {order.map((k) => <MovePiece key={k} L={L} pts={it.corners[k].tri} pose={all ? into(it.corners[k], pose.turn) : HOME} locked right={0} tone="calm" label="משולש בפינה של המלבן" />)}
            <MovePiece
              L={L} pts={me.tri} pose={pose} locked={over || inside} right={0} label="המשולש הכהה. מזיזים אותו בגרירה או בחצים"
              onPose={(p, how) => { if (how === 'drag') { setPose(p); return; } const d = dropAt(L, me.tri, boundPose(L, me.tri, p), it.slots); setMissed(!d.slot); setPose(d.pose); }}
            />
          </>
        )}
      </GeoFig>
      {!over && <Bar text={text} buttons={[button]} />}
    </>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story qdk-story"><Glued text={it.text} /></p>,
  steps: [
    { kind: 'own', Comp: Corners, props: { it, over: !!st[0], found: !!st[1] } },
    { kind: 'num', label: TEXT.label1, rows: [heb('שטח המלבן', CM2)], check: it.check1, solved: <Done text={it.done1} /> },
    { kind: 'num', label: TEXT.label2, rows: [heb('שטח המעוין', CM2)], check: it.check2, solved: <Done text={it.done2} /> },
  ],
});
export default function AroundRhombus() { return <QdRun makeDeck={makeDeck} view={view} />; }
