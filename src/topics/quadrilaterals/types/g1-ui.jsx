'use client';
/* Screen parts of batch G1 (dot paper: qd-4-1-d, qd-6-1-e, qd-2-1-e, qd-6-2-e). Logic: ./g1-kit.js. Styles: src/styles/qt-qd-g1.css (qg1-).
   The frame never scrolls the top of the card away, so a step under a tall plane would start below a phone's screen: useArrive brings it into view. */
import React from 'react';
import '@/styles/qt-qd-g1.css';
import GraphStep, { graphStep } from '@/components/graph/GraphStep';
import { NumStep } from '../../statistics/more-ui';
import { RUN_TEXT } from '../../statistics/more-run';
import { useArrive } from '../../triangles/types/a1-kit';
import { M } from '../../new/rich';
import { QdRun, Glued } from './qd-ui';

export { Glued, graphStep };
export const G1Run = (p) => <QdRun {...p} cls="qg1" />;
export const G1Head = ({ text }) => <p className="srn-story qdk-story"><Glued text={text} /></p>;

function LaterPlane(p) { const el = useArrive(); return <div ref={el}><GraphStep {...p} /></div>; }
export const laterPlane = (props) => ({ kind: 'own', Comp: LaterPlane, props });
function LaterNum({ ask, ...p }) { const el = useArrive(); return <div ref={el}><p className="qgp-ask"><Glued text={ask} /></p><NumStep {...p} texts={RUN_TEXT} /></div>; }
/** a question and its number boxes under a plane */
export const laterNum = (props) => ({ kind: 'own', Comp: LaterNum, props });

/** a box for a rounded angle: "∢D ≈ [ ] °" */
export function about(name) {
  const el = [<M key="n" className="qdk-nm" s={`${name}\u00a0≈`} />];
  el.toString = () => `${name.replace('∢', 'זווית ')} בערך`;
  return { name: el, unit: '°' };
}
