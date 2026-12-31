'use client';

import React, { useRef } from 'react';
import { useFitHeroName } from '../hooks/useFitHeroName';
import HeroCast from './HeroCast';

export default function HeroBrutalist() {
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitHeroName(nameRef);

  return (
    <section id="hero" className="br-hero">
      <div className="br-hero-copy">
        <p className="br-hero-bio">
          I’m a software engineer at Leidos. On my own time, I build apps that each solve one real problem.
        </p>
        <div className="br-hero-ctas">
          <button type="button" className="br-text-cta" onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}>
            View projects
          </button>
          <a className="br-text-cta" href="https://www.linkedin.com/in/mhashir03/" target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
        </div>
      </div>

      <HeroCast />

      <h1 ref={nameRef} className="br-hero-name">
        HASHIR<span className="br-hero-period">.</span>
      </h1>
    </section>
  );
}
