'use client';
/* "קודקוד שאינו שלם" (qtypes pp-5-1-a): chip of tab "תרגול נוסף" in chapter "5. קודקוד ממשוואה" (list ../more.jsx PP_MORE;
   link ?ch=5. קודקוד ממשוואה&sub=תרגול נוסף&type=pp-5-1-a). The vertex x is a half, y a quarter or a half: type x, then y.
   The answer keypad: NumStep boxes are digits-only (data-kp-mode="num"); this type's boxes also get a "/" chip
   (data-kp-extras, read by src/components/Keypad.jsx when a box is focused), set here without touching NumStep.
   Frame: PPRun (./pp-ui.jsx). Logic: ./half-vertex.js */
import React, { useEffect, useRef } from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, rows1, rows2, head, check1, check2, solved1, solved2 } from './half-vertex';

/** every number box inside `el`, now and later, asks the keypad for a "/" key (also used by NotAlwaysRoots.jsx) */
export function useSlashKey(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mark = () => el.querySelectorAll('input.stn-in:not([data-kp-extras])').forEach((b) => { b.dataset.kpExtras = '/'; });
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [ref]);
}

export default function HalfVertex() {
  const box = useRef(null);
  useSlashKey(box);
  return (
    <div ref={box}>
      <PPRun
        makeDeck={makeDeck}
        cls="ppv"
        view={(it) => ({
          title: TEXT.title,
          head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
          steps: [
            {
              kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v),
              intro: <p className="srn-ask"><Glued text={TEXT.ask1} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
            },
            {
              kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v),
              intro: <p className="srn-ask"><Glued text={TEXT.ask2} /></p>,
              solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            },
          ],
          lesson: TEXT.lesson,
        })}
      />
    </div>
  );
}
