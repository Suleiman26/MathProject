'use client';
/* Screen parts of the "tap the drawing" types (qtypes batch T1). Logic: ./t1-kit.js and each type's own file. Styles: src/styles/qt-qd-t1.css (qdp-).
     Stage   the drawing of the number steps, in the very place where the tapped drawing (geoTap) stood
     Text    the exercise text over the drawing
     Back    after a typed step: the keypad had pushed the drawing up; when `on`, the page goes back so that all of it can be tapped
             (bringUp of the kit only scrolls down)
     TapRun  the frame. cls "qdp-late" = the number step comes before the tap: the tapped drawing takes the place of the head's drawing */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-qd-t1.css';
import GeoFig from '@/components/geo/GeoFig';
import { QdRun, Glued } from './qd-ui';

export const TapRun = ({ cls = '', ...p }) => <QdRun {...p} cls={`qdp ${cls}`} />;
export const Text = ({ text }) => <p className="srn-story qdk-story"><Glued text={text} /></p>;
export const Stage = (p) => <div className="gk-figstep-stage"><GeoFig {...p} /></div>;
export function Back({ on }) {
  const me = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    const t = setTimeout(() => {
      const card = me.current && me.current.closest('.srn-card'), st = card && card.querySelector('.gk-figstep-stage'), bar = document.querySelector('.mp-topbar');
      if (!st) return;
      const up = st.getBoundingClientRect().top - (bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0) - 4;
      if (up < 0) window.scrollBy({ top: up, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }, 480);
    return () => clearTimeout(t);
  }, [on]);
  return <i ref={me} hidden />;
}
