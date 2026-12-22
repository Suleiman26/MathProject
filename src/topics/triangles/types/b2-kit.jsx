'use client';
/* Shared screen parts of batch B2: a second plane of dot paper, and the choice that ends a card. The frame (StepRun) never scrolls the top of the
   card away, so both would start below a phone's screen: useArrive brings them into view, with the drawing above them as far as it fits. */
import React from 'react';
import GraphStep from '@/components/graph/GraphStep';
import { LastChoice, useArrive } from './a1-kit';

export function LaterPlane(p) { const el = useArrive(); return <div ref={el}><GraphStep {...p} /></div>; }
export const laterPlane = (props) => ({ kind: 'own', Comp: LaterPlane, props });
/** good = the steps before it were all right without "הצגת התשובה" */
export const lastChoice = (step, st, i) => ({ kind: 'own', Comp: LastChoice, props: { step, before: st.slice(0, i).every((x) => x === 'done') } });
