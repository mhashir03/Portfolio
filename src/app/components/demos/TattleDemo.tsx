'use client';

import React, { useEffect, useRef, useState } from 'react';
import TattleClock from './TattleClock';
import { useOnScreen } from './useOnScreen';

type Phase = 'ringing' | 'proving' | 'up' | 'told';

const LIMIT = 59; // seconds before the friend is told
const HOLD = 2600; // how long to hold, in milliseconds
const PROOF = ['My eyes are open.', 'I’m sitting up.', 'I’m awake.'];

const clock = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/** Tattle's wake-up flow, working, with sample names. */
export default function TattleDemo() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root);
  const [phase, setPhase] = useState<Phase>('ringing');
  const [now, setNow] = useState('6:30 AM');
  const [left, setLeft] = useState(LIMIT);
  const [lazy, setLazy] = useState(false); // chose to stay in bed, so the clock runs out fast
  const [holding, setHolding] = useState(false);
  const [proof, setProof] = useState(0);

  useEffect(() => { if (seen) setNow(clock(new Date())); }, [seen]);

  function go(next: Phase) {
    setPhase(next);
    setHolding(false);
    setProof(0);
    if (next === 'ringing') { setLeft(LIMIT); setLazy(false); setNow(clock(new Date())); }
    // Keep the keyboard on the main button of the new screen
    if (root.current?.contains(document.activeElement)) requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[data-main]')?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (!seen || (phase !== 'ringing' && phase !== 'proving')) return;
    const timer = window.setInterval(() => setLeft(s => Math.max(0, s - (lazy ? 3 : 1))), lazy ? 60 : 1000);
    return () => window.clearInterval(timer);
  }, [seen, phase, lazy]);

  useEffect(() => {
    if (left === 0 && (phase === 'ringing' || phase === 'proving')) go('told');
  }, [left, phase]);

  useEffect(() => {
    if (phase !== 'proving') return;
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      const dt = t - last;
      last = t;
      setProof(p => Math.max(0, Math.min(1, p + (holding ? dt / HOLD : -dt / 700))));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase, holding]);

  useEffect(() => { if (proof === 1) go('up'); }, [proof]);

  const asleep = phase === 'proving' && !holding && proof < 0.05;
  const bar = (part: number) => <div className="tt-bar"><i style={{ transform: `scaleX(${part})` }} /></div>;
  const press = (e: React.KeyboardEvent, on: boolean) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) setHolding(on);
  };

  return (
    <div ref={root} className="br-phone">
      <div className="demo tt" data-phase={asleep ? 'asleep' : phase} role="group" aria-label="Tattle, a working sample">
        <div className="tt-status" aria-hidden="true"><span>{now.replace(/ .*/, '')}</span></div>

        {phase === 'ringing' && (
          <>
            <p className="tt-sub">Wake up, Sam</p>
            <p className="tt-time">{now.replace(/ .*/, '')}</p>
          </>
        )}
        {phase === 'proving' && (
          <>
            <p className="tt-head">Are you really?</p>
            <ol className="tt-proof">{PROOF.map((line, i) => <li key={line} data-on={proof > (i + 0.6) / 3 || undefined}>{line}</li>)}</ol>
          </>
        )}
        {phase === 'up' && (
          <>
            <p className="tt-head" role="status">You’re awake.<br />You said so.</p>
            <p className="tt-sub">Maya never has to know.</p>
          </>
        )}
        {phase === 'told' && <p className="tt-head" role="status">Maya knows.</p>}

        <div className="tt-stage">
          <TattleClock
            mood={asleep ? 'asleep' : phase === 'up' ? 'happy' : phase === 'told' ? 'sad' : 'sly'}
            look={phase === 'up' ? [0, 0] : [0.7, 0.25]}
            ringing={phase === 'ringing' && seen}
          />
          {asleep && <span className="tt-z" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>}
        </div>

        {phase === 'ringing' && (
          <>
            <p className="tt-sub">Maya finds out in {left}s</p>
            {bar(left / LIMIT)}
            <button type="button" data-main className="tt-btn" onClick={() => go('proving')}>I’m up</button>
            <button type="button" className="tt-btn tt-btn--line" onClick={() => setLazy(true)}>Stay in bed</button>
          </>
        )}
        {phase === 'proving' && (
          <>
            <p className="tt-sub">Maya finds out in {left}s</p>
            {bar(proof)}
            <p className="tt-hint">{holding ? 'Keep holding' : 'Hold anywhere to say it'}</p>
            <button
              type="button"
              data-main
              className="tt-hold"
              aria-label="Hold to prove you’re awake"
              onPointerDown={e => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); setHolding(true); } }}
              onPointerUp={() => setHolding(false)}
              onPointerCancel={() => setHolding(false)}
              onContextMenu={e => e.preventDefault()}
              onKeyDown={e => press(e, true)}
              onKeyUp={e => press(e, false)}
              onBlur={() => setHolding(false)}
            />
          </>
        )}
        {phase === 'up' && <button type="button" data-main className="tt-btn" onClick={() => go('ringing')}>Ring again</button>}
        {phase === 'told' && (
          <>
            <p className="tt-small">On Maya’s phone</p>
            <p className="tt-bubble">It’s Tattle. Sam’s alarm went off at {now} and there’s no sign of life.</p>
            <button type="button" data-main className="tt-btn" onClick={() => go('ringing')}>Fine, I’m getting up</button>
          </>
        )}
      </div>
    </div>
  );
}
