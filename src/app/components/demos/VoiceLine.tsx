'use client';

import { useEffect, useRef } from 'react';

export type Voice = 'resting' | 'listening' | 'working' | 'speaking';

const LOOK: Record<Voice, { rough: number; size: number }> = {
  resting: { rough: 0, size: 0.1 },
  listening: { rough: 1, size: 0.62 },
  working: { rough: 0, size: 0.42 },
  speaking: { rough: 0, size: 0.62 },
};

/** Uneven, like real speech: several fast waves that never quite line up. */
const jagged = (x: number, t: number, seed: number) =>
  Math.sin(x * 0.115 + t * 5.1 + seed) * 0.5 + Math.sin(x * 0.243 - t * 7.3 + seed * 2.1) * 0.34 + Math.sin(x * 0.071 + t * 3.2 - seed * 1.3) * 0.42;
const smooth = (x: number, t: number, seed: number) => Math.sin(x * 0.0215 - t * 2.1 + seed * 0.55);

function trace(width: number, height: number, t: number, rough: number, size: number, seed: number) {
  const mid = height / 2;
  let d = '';
  for (let x = 0; x <= width + 4; x += 4) {
    const hush = Math.sin(Math.min(1, x / width) * Math.PI) ** 1.6; // quiet at both ends
    const swell = 0.62 + 0.38 * Math.sin(x * 0.017 + t * 1.4 + seed);
    const y = (jagged(x, t, seed) * rough * swell + smooth(x, t, seed) * (1 - rough)) * size * hush * mid * 0.92;
    d += `${x ? 'L' : 'M'}${x} ${(mid + y).toFixed(1)}`;
  }
  return d;
}

/** Ozzy's line: rough while someone talks, smooth once their words are clear. At rest it settles after a few seconds. */
export default function VoiceLine({ voice, on = true, className = '' }: { voice: Voice; on?: boolean; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const state = useRef({ ...LOOK.resting, t: 0 });

  useEffect(() => {
    const el = svg.current!;
    const paths = Array.from(el.querySelectorAll('path'));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = state.current;
    const began = performance.now();
    let last = began;
    let raf = 0;

    const draw = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w) return;
      paths[0].setAttribute('d', trace(w, h, s.t * 0.8, s.rough, s.size * 0.72, 4));
      paths[1].setAttribute('d', trace(w, h, s.t * 0.9, s.rough, s.size * 0.88, 2));
      paths[2].setAttribute('d', trace(w, h, s.t, s.rough, s.size, 0));
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.rough += (LOOK[voice].rough - s.rough) * (voice === 'working' ? 0.05 : 0.12);
      s.size += (LOOK[voice].size - s.size) * 0.12;
      s.t += dt;
      draw();
      if (voice !== 'resting' || now - began < 4500) raf = requestAnimationFrame(tick);
    };
    if (still) { Object.assign(s, LOOK[voice]); draw(); }
    else if (on) raf = requestAnimationFrame(tick);
    else draw();
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => { cancelAnimationFrame(raf); watch.disconnect(); };
  }, [voice, on]);

  return (
    <svg ref={svg} className={`voice ${className}`} data-voice={voice} aria-hidden="true">
      <path /><path /><path />
    </svg>
  );
}
