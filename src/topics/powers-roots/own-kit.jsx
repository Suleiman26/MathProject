'use client';
/* Small shared pieces of the exercises that replaced parts of Topic.jsx (fixes board #195, #197, #202): ./Ch1Own.jsx, ./MixedSteps.jsx.
   Styles: src/styles/pr-own.css (oxk-, c1o-, msx-); math inside Hebrew comes from ./pow-kit.jsx (root class "pk"). */
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import '@/styles/pr-own.css';
import { Glued, fine, topLimit } from './pow-kit';

export const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, 'data-kp-mode': 'num' };

/** el's bottom on screen, above the open site keypad, never pushing `keep` under the top bar */
export function bringUp(el, keep) {
  if (!el || !el.isConnected) return;
  const html = document.documentElement, kp = html.classList.contains('kp-open') ? parseFloat(getComputedStyle(html).getPropertyValue('--kp-h')) || 0 : 0;
  let over = el.getBoundingClientRect().bottom - (window.innerHeight - kp - 12);
  if (keep && keep.isConnected) over = Math.min(over, keep.getBoundingClientRect().top - topLimit());
  if (over > 0) window.scrollBy({ top: over, behavior: fine() && !kp ? 'smooth' : 'instant' });
}

/** The line under the answer. err: red, counted once by mp-runtime (a NEW element each time); warn: yellow, never counted. */
export function useSay() {
  const [msg, setMsg] = useState(null), seq = useRef(0), ref = useRef(null);
  const say = useCallback((kind, text) => { seq.current += 1; setMsg(text ? { kind, text, seq: seq.current } : null); }, []);
  useLayoutEffect(() => {
    if (!msg || msg.kind !== 'warn') return undefined;   // the runtime keeps a red line in view itself
    const t = setTimeout(() => bringUp(ref.current), 60);
    return () => clearTimeout(t);
  }, [msg]);
  const line = msg && <div key={msg.seq} ref={ref} className={msg.kind === 'err' ? 'fb err oxk-fb' : 'feedback-warn oxk-fb'}><Glued text={msg.text} /></div>;
  return { msg, say, line };
}
