'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ABOUT, ROLES, STACK } from './content';
import { Links, NowPlaying, useEmail, useSpotify } from './shared';

/** Words darken one after another as the paragraph rises through the screen. */
function LitText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(1);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const b = ref.current?.getBoundingClientRect();
      if (b) setLit(Math.max(0, Math.min(1, (window.innerHeight * 0.85 - b.top) / (b.height + window.innerHeight * 0.3))));
    };
    const onScroll = () => { raf ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const words = text.split(' ');
  return (
    <p ref={ref} className="ty-statement">
      {words.map((w, i) => <span key={i} style={{ opacity: Math.max(0.16, Math.min(1, lit * (words.length + 4) - i)) }}>{w} </span>)}
    </p>
  );
}

export default function Type() {
  const [open, setOpen] = useState(0);
  const [group, setGroup] = useState<string | null>(null);
  const song = useSpotify();
  const { copied, copy } = useEmail();

  return (
    <>
      <section id="experience" className="dx-section ty-experience">
        <h2 className="dx-hidden">Experience</h2>
        {ROLES.map((r, i) => (
          <div key={r.org} className={`ty-role${open === i ? ' ty-role--on' : ''}`} onPointerEnter={e => { if (e.pointerType === 'mouse') setOpen(i); }}>
            <h3><button type="button" aria-expanded={open === i} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>{r.org}</button></h3>
            <div className="ty-detail" inert={open !== i}>
              <div>
                <p>{r.role}<br /><span className="dx-quiet">{r.when}</span></p>
                <p>{r.impact}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section id="about" className="dx-section">
        <h2 className="dx-hidden">About</h2>
        <LitText text={ABOUT} />
        <NowPlaying song={song} />
      </section>

      <section id="stack" className="dx-section">
        <h2 className="dx-hidden">Stack</h2>
        <div className="ty-groups" onPointerLeave={() => setGroup(null)}>
          {STACK.map(s => (
            <button key={s.label} type="button" aria-pressed={group === s.label} onPointerEnter={e => { if (e.pointerType === 'mouse') setGroup(s.label); }} onClick={e => { if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') setGroup(g => (g === s.label ? null : s.label)); }}>{s.label}</button>
          ))}
        </div>
        <p className="ty-words">
          {STACK.flatMap(s => s.items.map(i => <span key={i} className={group && group !== s.label ? 'ty-off' : ''}>{i}</span>))}
        </p>
      </section>

      <section id="contact" className="dx-section ty-contact">
        <Links />
        <button type="button" className="ty-hello" onClick={copy}>
          <span aria-live="polite">{copied ? 'Copied' : 'Say hello'}</span>
        </button>
        <p className="dx-quiet">Click to copy my email address.</p>
      </section>
    </>
  );
}
