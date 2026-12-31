'use client';

import React, { useEffect, useRef, useState } from 'react';
import KiraFigure from './demos/KiraFigure';
import TattleClock from './demos/TattleClock';
import VoiceLine from './demos/VoiceLine';
import { useOnScreen } from './demos/useOnScreen';

const NAMES = ['Tattle', 'Kira', 'Ozzy'];

function goToProject(i: number) {
  const target = document.querySelectorAll('.br-works-snap')[i] ?? document.querySelectorAll('.br-works-panel')[i];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
}

/** One piece of each project stands on the letters of the name. They notice the pointer, and lead to the project. */
export default function HeroCast() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root, 0.1);
  const [at, setAt] = useState({ x: 0.2, y: 0.3 });
  const [near, setNear] = useState<number | null>(null);

  useEffect(() => {
    if (!seen || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        setAt({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [seen]);

  const item = (i: number, className: string, child: React.ReactNode) => (
    <button
      type="button"
      className={`cast-item ${className}`}
      aria-label={`Go to ${NAMES[i]}`}
      onClick={() => goToProject(i)}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setNear(i); }}
      onPointerLeave={() => setNear(null)}
      onFocus={() => setNear(i)}
      onBlur={() => setNear(null)}
    >
      {child}
      <span className="cast-name" aria-hidden="true">{NAMES[i]}</span>
    </button>
  );

  return (
    <div ref={root} className="cast">
      {item(0, 'cast-clock', <TattleClock look={[Math.max(-1, Math.min(1, at.x * 2.4 - 0.4)), Math.max(-0.8, Math.min(0.8, at.y * 2 - 1.2))]} ringing={near === 0} mood={near === 0 ? 'happy' : 'sly'} />)}
      {item(2, 'cast-voice', <VoiceLine voice={near === 2 ? 'listening' : 'resting'} on={seen} />)}
      {item(1, 'cast-figure', <KiraFigure lit={near === 1 ? ['chest'] : []} back={false} turn={(0.5 - at.x) * -1.1} />)}
    </div>
  );
}
