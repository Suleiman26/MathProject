'use client';
/* Proofs v3: the progress on this device (localStorage `pv3:progress`) and "today".
   Review override: `?now=2027-01-15` (any ISO date) makes the page live on that day — to test the master question
   ("2+ days after level 2") or "בכיתה עכשיו" today. It changes nothing else and is not saved. */
import { useCallback, useEffect, useState } from 'react';
import { load, save, empty } from './model/progress.js';

const store = () => { try { return window.localStorage; } catch { return null; } };

/** Today as an ISO string: the real clock, or `?now=` for a review. */
export function nowISO() {
  try {
    const q = new URLSearchParams(window.location.search).get('now');
    if (q && !Number.isNaN(Date.parse(q))) {
      const d = new Date(q), t = new Date();
      if (/^\d{4}-\d{2}-\d{2}$/.test(q)) d.setHours(t.getHours(), t.getMinutes(), t.getSeconds());
      return d.toISOString();
    }
  } catch { /* server */ }
  return new Date().toISOString();
}
export const nowOverridden = () => { try { return !!new URLSearchParams(window.location.search).get('now'); } catch { return false; } };

export function useProgress() {
  const [state, setState] = useState(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => { setState(load(store())); setReady(true); }, []);
  const update = useCallback((fn) => setState((s) => { const n = fn(s); save(store(), n); return n; }), []);
  return { state, update, ready };
}
