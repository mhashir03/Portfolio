'use client';

import React, { useRef } from 'react';
import { useFitHeroName } from '../hooks/useFitHeroName';

export default function HeroBrutalist() {
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitHeroName(nameRef);

  function goTo(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section
      id="hero"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'var(--br-bg)',
        color: 'var(--br-ink)',
        fontFamily: 'var(--font-archivo)',
      }}
    >
      <div className="br-hero-copy">
        <p className="br-hero-bio">
          swe @{' '}
          <a
            className="br-hero-leidos"
            href="https://www.leidos.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            leidos
          </a>
          . based in st. louis, mo, usa.
        </p>

        <div className="br-hero-ctas">
          <button type="button" className="br-text-cta" onClick={() => goTo('projects')}>
            View projects
          </button>
          <a
            className="br-text-cta"
            href="https://www.linkedin.com/in/mhashir03/"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn ↗
          </a>
        </div>
      </div>

      <h1 ref={nameRef} className="br-hero-name">
        HASHIR
        <span className="br-hero-period">.</span>
      </h1>
    </section>
  );
}
