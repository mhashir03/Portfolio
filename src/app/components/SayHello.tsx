'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFitHeroName } from '../hooks/useFitHeroName';

const SUBJECT = 'Hey Hashir';

/* The address is put together in the browser and shown masked, so the real one is never on the page or in its source. */
function buildEmail() {
  const local = String.fromCharCode(109, 104, 97, 115, 104, 105, 114, 48, 51, 49, 56);
  const domain = String.fromCharCode(103, 109, 97, 105, 108, 46, 99, 111, 109);
  return `${local}${String.fromCharCode(64)}${domain}`;
}

export default function SayHello() {
  const helloRef = useRef<HTMLButtonElement>(null);
  useFitHeroName(helloRef, false);
  const [masked, setMasked] = useState('');
  const [time, setTime] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMasked(buildEmail().replace('@', ' [at] ').replace('.', ' [dot] '));
    const tick = () => setTime(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }).format(new Date()).toLowerCase());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const write = () => { window.location.href = `mailto:${buildEmail()}?subject=${encodeURIComponent(SUBJECT)}`; };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildEmail());
      setCopied(true);
    } catch {
      write();
    }
  };

  return (
    <section id="contact" className="ty-section ty-contact">
      <div className="ty-close">
        <p className="ty-now">{time ? `It’s ${time} here in St. Louis. Write any time.` : 'Write any time.'}</p>
        <div className="ty-reach">
          <button type="button" title="Copy email" onClick={copy}><span aria-live="polite">{copied ? 'Copied' : masked || '\u00a0'}</span></button>
          <a href="https://www.linkedin.com/in/mhashir03/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a href="https://github.com/mhashir03" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </div>
      <button ref={helloRef} type="button" className="ty-hello" onClick={write}>Say hello<span className="br-hero-period">.</span></button>
    </section>
  );
}
