'use client';

import React, { useEffect, useRef } from 'react';
import { openDrawings } from './Drawings';

export default function AboutMe() {
  const text = useRef<HTMLParagraphElement>(null);

  // Each word reaches full strength as the paragraph rises through the screen
  useEffect(() => {
    const p = text.current;
    if (!p || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = Array.from(p.querySelectorAll<HTMLElement>('[data-w]'));
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = p.getBoundingClientRect();
      const lit = (window.innerHeight * 0.92 - box.top) / (box.height + window.innerHeight * 0.1);
      words.forEach((w, i) => { w.style.opacity = String(Math.max(0.4, Math.min(1, lit * (words.length + 4) - i))); });
    };
    const onScroll = () => { raf ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const say = (s: string) => s.split(' ').map((w, i) => <React.Fragment key={i}><span data-w>{w}</span>{' '}</React.Fragment>);

  return (
    <section id="about" className="ty-section">
      <h2 className="ty-title">Hi, I’m Hashir</h2>
      <p ref={text} className="ty-statement">
        {say('I’m a software engineer and a part-time artist. I')}
        <button type="button" className="ty-draw" aria-haspopup="dialog" onClick={e => openDrawings(e.currentTarget)}><span data-w>draw</span></button>{' '}
        {say('portraits in charcoal, play tennis and go to the gym. I also love walking around new parks and trails, listening to music.')}
      </p>
    </section>
  );
}
