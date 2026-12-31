'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { zoomThroughWord } from './zoomThroughWord';

/* Newest first: add a new drawing at the top.
   Each drawing is public/art/{name}.webp, plus a 1000px wide {name}-1000.webp.
   `size` is the Strathmore sheet, height first. `inches` is how wide the pictured part is, so the wall is to scale. */
const DRAWINGS = [
  { name: 'shoulder', w: 1600, h: 2433, inches: 3.96, size: '6 × 4 in', date: 'December 13, 2026', alt: 'Charcoal portrait of a person with long dark hair looking back over one shoulder' },
  { name: 'light', w: 1600, h: 2476, inches: 3.96, size: '6 × 4 in', date: 'December 5, 2026', alt: 'Charcoal portrait of a face emerging from deep shadow, lit from the front' },
  { name: 'cat', w: 2400, h: 1521, inches: 5.5, size: '4 × 6 in', date: 'December 1, 2026', alt: 'Charcoal drawing of a sleeping person with a kitten curled against their face' },
  { name: 'shadow', w: 1600, h: 2245, inches: 2.65, size: '6 × 4 in', date: 'November 17, 2026', alt: 'Charcoal portrait of a person with half their face in shadow' },
  { name: 'gaze', w: 1600, h: 1702, inches: 2.87, size: '5 × 3.5 in', date: 'November 4, 2026', alt: 'Charcoal portrait of a person with long curly hair looking straight ahead' },
];

const HASH = '#drawings';
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Opens the gallery out of the given word. */
export const openDrawings = (word: HTMLElement) => window.dispatchEvent(new CustomEvent('open-drawings', { detail: word }));

function Caption({ d }: { d: (typeof DRAWINGS)[number] }) {
  return <><span>{d.date}</span><span>{d.size}</span></>;
}

export default function Drawings() {
  const gallery = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLElement | null>(null);
  const busy = useRef(false);
  const [shown, setShown] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [near, setNear] = useState(false);
  const [fresh, setFresh] = useState(true); // the drawings settle in only when the gallery opens
  const d = at === null ? null : DRAWINGS[at];

  const open = useCallback(async (from: HTMLElement | null) => {
    const g = gallery.current;
    if (!g || g.open || busy.current) return;
    busy.current = true;
    word.current = from;
    document.documentElement.style.overflow = 'hidden';
    g.showModal();
    if (from && !still()) await zoomThroughWord(from, g, 'in');
    setFresh(true);
    setShown(true);
    busy.current = false;
  }, []);

  const shut = useCallback(async () => {
    const g = gallery.current;
    if (!g?.open || busy.current) return;
    busy.current = true;
    flushSync(() => { setShown(false); setAt(null); setNear(false); });
    if (word.current && !still()) await zoomThroughWord(word.current, g, 'out');
    if (word.current) word.current.style.visibility = '';
    g.close();
    document.documentElement.style.overflow = '';
    word.current?.focus({ preventScroll: true });
    busy.current = false;
  }, []);

  /* The browser's Back button leaves the gallery too */
  useEffect(() => {
    const onOpen = (e: Event) => {
      if (gallery.current?.open || busy.current) return;
      try { window.history.pushState(null, '', HASH); } catch { /* the gallery works without it */ }
      open((e as CustomEvent<HTMLElement>).detail);
    };
    const onPop = () => { if (window.location.hash === HASH) open(null); else shut(); };
    window.addEventListener('open-drawings', onOpen);
    window.addEventListener('popstate', onPop);
    if (window.location.hash === HASH) open(null);
    return () => { window.removeEventListener('open-drawings', onOpen); window.removeEventListener('popstate', onPop); };
  }, [open, shut]);

  const leave = () => {
    if (busy.current) return;
    shut();
    try { if (window.location.hash === HASH) window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* nothing to undo */ }
  };

  /* The drawing itself travels between the wall and its large view */
  const picture = (i: number) => gallery.current?.querySelector<HTMLElement>(`[data-drawing="${i}"]`);
  const travel = (i: number, change: () => void) => {
    if (!document.startViewTransition || still()) return change();
    const a = picture(i);
    if (a) a.style.viewTransitionName = 'drawing';
    const run = document.startViewTransition(() => {
      if (a) a.style.viewTransitionName = '';
      change();
      const b = picture(i);
      if (b) b.style.viewTransitionName = 'drawing';
    });
    run.finished.finally(() => { const b = picture(i); if (b) b.style.viewTransitionName = ''; });
  };
  const enlarge = (i: number) => travel(i, () => {
    flushSync(() => { setFresh(false); setNear(false); setAt(i); });
    gallery.current?.focus({ preventScroll: true });
  });
  const backToWall = () => {
    if (at === null) return;
    const i = at;
    travel(i, () => {
      flushSync(() => { setNear(false); setAt(null); });
      gallery.current?.querySelectorAll<HTMLElement>('.ty-wall button')[i]?.focus({ preventScroll: true });
    });
  };
  const stepBack = () => { if (near) setNear(false); else if (d) backToWall(); else leave(); };
  const go = (step: number) => { setNear(false); setAt(i => (i === null ? i : (i + step + DRAWINGS.length) % DRAWINGS.length)); };

  /* Move in on the spot that was clicked */
  const look = (x: number, y: number) => {
    const s = stage.current;
    s?.scrollTo((s.scrollWidth - s.clientWidth) * x, (s.scrollHeight - s.clientHeight) * y);
  };
  const toggleNear = (e: React.MouseEvent) => {
    const [x, y] = e.detail ? [e.clientX / window.innerWidth, e.clientY / window.innerHeight] : [0.5, 0.5];
    flushSync(() => setNear(n => !n));
    look(x, y);
  };
  useEffect(() => { if (!near) stage.current?.scrollTo(0, 0); }, [near]);

  return (
    <dialog
      ref={gallery}
      tabIndex={-1}
      className={`ty-gallery${shown ? ' ty-gallery--shown' : ''}`}
      aria-label="Drawings in charcoal"
      onCancel={e => { e.preventDefault(); stepBack(); }}
      onKeyDown={e => {
        // Taken here because browsers force a dialog shut on repeated Escapes
        if (e.key === 'Escape') { e.preventDefault(); return stepBack(); }
        if (at === null || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
        e.preventDefault();
        go(e.key === 'ArrowRight' ? 1 : -1);
      }}
    >
      <header className={near ? 'ty-hush' : undefined}>
        {d ? <button type="button" onClick={backToWall}>All drawings</button> : <h2>Drawings in charcoal</h2>}
        <button type="button" onClick={leave}>Close</button>
      </header>

      {!d ? (
        <ul className={`ty-wall${fresh ? ' ty-wall--fresh' : ''}`}>
          {DRAWINGS.map((p, i) => (
            <li key={p.name} style={{ '--in': p.inches } as React.CSSProperties}>
              <button type="button" onClick={() => enlarge(i)}>
                <img data-drawing={i} src={`/art/${p.name}-1000.webp`} width={p.w} height={p.h} alt={p.alt} loading="lazy" draggable={false} />
              </button>
              <p><Caption d={p} /></p>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div
            ref={stage}
            className={`ty-stage${near ? ' ty-stage--near' : ''}`}
            onPointerMove={e => { if (near && e.pointerType === 'mouse') look(e.clientX / window.innerWidth, e.clientY / window.innerHeight); }}
          >
            <button type="button" onClick={toggleNear} aria-label={near ? 'Step back' : 'Look closer'}>
              <img data-drawing={at} src={`/art/${d.name}.webp`} width={d.w} height={d.h} alt={d.alt} draggable={false} />
            </button>
          </div>
          <footer className={near ? 'ty-hush' : undefined}>
            <p aria-live="polite"><Caption d={d} /></p>
            <button type="button" onClick={() => go(-1)}>Previous</button>
            <button type="button" onClick={() => go(1)}>Next</button>
          </footer>
        </>
      )}
    </dialog>
  );
}
