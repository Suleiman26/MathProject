'use client';
/* What the two circle-only figure steps share (PickLines.jsx, TurnStep.jsx): the frame around the shared FigStep
   (src/components/geo/steps.jsx) and the question above the picture. Styles: src/styles/qt-circ-fig.css (prefix qcl-).
   FigFrame: "בדיקה" pressed again on the very same marks: mp-runtime would count the message that still stands as one more wrong
   try, so the click stops here (window, before its document listener) and only the ✕ comes back (as in the number line step). */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-circ-fig.css';
import { FigStep } from '@/components/geo/steps';
import { Glued } from './circ-ui';

export function FigFrame({ ask, stage, keyOf = JSON.stringify, ...rest }) {
  const wrap = useRef(null), now = useRef(null);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check'), s = now.current;
      if (!t || !s || s.locked || !s.tested || !wrap.current.contains(t) || keyOf(s.tested) !== keyOf(s.value)) return;
      e.stopPropagation(); e.preventDefault(); s.check();
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, [keyOf]);
  return (
    <div className="qcl" ref={wrap}>
      <FigStep {...rest} keyOf={keyOf} stage={(s) => { now.current = s; return <><p className="qcl-ask"><Glued text={ask} /></p>{stage(s)}</>; }} />
    </div>
  );
}
