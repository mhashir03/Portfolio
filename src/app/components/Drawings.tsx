'use client';

import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/* Each drawing is public/art/{name}.webp, plus a 1000px wide {name}-1000.webp. Order is the order on the page. */
const DRAWINGS = [
  { name: 'cat', w: 2400, h: 1521, alt: 'Charcoal drawing of a sleeping person with a kitten curled against their face', date: 'December 1, 2026' },
  { name: 'shoulder', w: 1600, h: 2433, alt: 'Charcoal portrait of a person with long dark hair looking back over one shoulder' },
  { name: 'light', w: 1600, h: 2476, alt: 'Charcoal portrait of a face emerging from deep shadow, lit from the front' },
  { name: 'shadow', w: 1600, h: 2245, alt: 'Charcoal portrait of a person with half their face in shadow', date: 'November 17, 2026' },
  { name: 'gaze', w: 1600, h: 1702, alt: 'Charcoal portrait of a person with long curly hair looking straight ahead', date: 'November 4, 2026' },
];

export default function Drawings() {
  const viewer = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  const d = DRAWINGS[at];

  const onWall = (i: number) => wall.current?.querySelectorAll('img')[i];
  const inViewer = () => stage.current?.querySelector('img');

  /* The drawing itself travels between the page and full screen */
  const travel = (from: () => HTMLElement | null | undefined, to: () => HTMLElement | null | undefined, change: () => void) => {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
    const a = from();
    if (a) a.style.viewTransitionName = 'drawing';
    const run = document.startViewTransition(() => {
      if (a) a.style.viewTransitionName = '';
      change();
      const b = to();
      if (b) b.style.viewTransitionName = 'drawing';
    });
    run.finished.finally(() => { const b = to(); if (b) b.style.viewTransitionName = ''; });
  };

  const open = (i: number) => travel(() => onWall(i), inViewer, () => {
    flushSync(() => { setAt(i); setNear(false); });
    viewer.current?.showModal();
  });
  const close = () => travel(inViewer, () => onWall(at), () => {
    flushSync(() => setNear(false));
    viewer.current?.close();
  });
  const go = (step: number) => { setNear(false); setAt(i => (i + step + DRAWINGS.length) % DRAWINGS.length); };

  /* Move in on the spot that was clicked */
  const toggleNear = (e: React.MouseEvent) => {
    const x = e.detail ? e.clientX / window.innerWidth : 0.5;
    const y = e.detail ? e.clientY / window.innerHeight : 0.5;
    flushSync(() => setNear(n => !n));
    look(x, y);
  };
  const look = (x: number, y: number) => {
    const s = stage.current;
    s?.scrollTo((s.scrollWidth - s.clientWidth) * x, (s.scrollHeight - s.clientHeight) * y);
  };

  useEffect(() => { if (!near) stage.current?.scrollTo(0, 0); }, [near]);

  return (
    <section id="art" className="ty-section">
      <h2 className="ty-title">Drawings in charcoal</h2>
      <ul ref={wall} className="ty-hang">
        {DRAWINGS.map((p, i) => (
          <li key={p.name}>
            <button type="button" onClick={() => open(i)}>
              <img
                src={`/art/${p.name}-1000.webp`}
                srcSet={`/art/${p.name}-1000.webp 1000w, /art/${p.name}.webp ${p.w}w`}
                sizes={i === 0 ? '(max-width: 767px) 100vw, 66vw' : '(max-width: 767px) 90vw, 45vw'}
                width={p.w}
                height={p.h}
                alt={p.alt}
                loading="lazy"
                draggable={false}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={viewer}
        className="ty-viewer"
        aria-label="Drawings in charcoal"
        onCancel={e => { e.preventDefault(); if (near) setNear(false); else close(); }}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
        }}
      >
        <div
          ref={stage}
          className={`ty-stage${near ? ' ty-stage--near' : ''}`}
          onPointerMove={e => { if (near && e.pointerType === 'mouse') look(e.clientX / window.innerWidth, e.clientY / window.innerHeight); }}
        >
          <button type="button" onClick={toggleNear} aria-label={near ? 'Step back' : 'Look closer'}>
            <img src={`/art/${d.name}.webp`} width={d.w} height={d.h} alt={d.alt} loading="lazy" draggable={false} />
          </button>
        </div>
        <nav aria-label="Drawings">
          <p aria-live="polite">{d.date}</p>
          <button type="button" onClick={() => go(-1)}>Previous</button>
          <button type="button" onClick={() => go(1)}>Next</button>
          <button type="button" onClick={close}>Close</button>
        </nav>
      </dialog>
    </section>
  );
}
