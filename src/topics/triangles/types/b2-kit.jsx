'use client';
/* Shared screen part of batch B2: the graph step on dot paper as a later step of a card. The frame (StepRun) never scrolls the top of the card
   away, so a second plane would start below a phone's screen: useArrive brings it into view. */
import React from 'react';
import GraphStep from '@/components/graph/GraphStep';
import { useArrive } from './a1-kit';

export function LaterPlane(p) { const el = useArrive(); return <div ref={el}><GraphStep {...p} /></div>; }
export const laterPlane = (props) => ({ kind: 'own', Comp: LaterPlane, props });
