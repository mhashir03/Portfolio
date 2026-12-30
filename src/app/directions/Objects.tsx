'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ABOUT, ROLES, STACK } from './content';
import { Links, NowPlaying, useEmail, useSpotify } from './shared';

/** The object leans a little towards the pointer. */
function Tilt({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  function lean(e: React.PointerEvent) {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = ref.current!.getBoundingClientRect();
    ref.current!.style.setProperty('--rx', `${((e.clientY - b.top) / b.height - 0.5) * -9}deg`);
    ref.current!.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 13}deg`);
  }
  function rest() {
    ref.current!.style.setProperty('--rx', '0deg');
    ref.current!.style.setProperty('--ry', '0deg');
  }
  return <div ref={ref} className={`ob-stage ${className ?? ''}`} onPointerMove={lean} onPointerLeave={rest}>{children}</div>;
}

function Badges() {
  const [at, setAt] = useState(0);
  const r = ROLES[at];
  return (
    <section id="experience" className="dx-section ob-section">
      <div className="ob-body">
        <h2 className="ob-name">{r.org}</h2>
        <p className="ob-hook">{r.role}</p>
        <p className="dx-quiet">{r.when}</p>
        <p className="ob-text">{r.impact}</p>
      </div>
      <Tilt className="ob-badges">
        {ROLES.map((x, i) => {
          const depth = (i - at + ROLES.length) % ROLES.length;
          return (
            <button key={x.org} type="button" className={`ob-badge${depth ? ' ob-badge--behind' : ''}`} tabIndex={-1} aria-hidden="true" style={{ ['--d' as string]: depth, zIndex: ROLES.length - depth }} onClick={() => setAt(depth === 0 ? (at + 1) % ROLES.length : i)}>
              <span className="ob-slot" />
              <span className="ob-badge-org">{x.org}</span>
              <span className="ob-badge-foot"><b>Muhammad Hashir</b>{x.role}<br />{x.when}</span>
            </button>
          );
        })}
      </Tilt>
      <nav className="ob-nav" aria-label="Experience">
        {ROLES.map((x, i) => <button key={x.org} type="button" aria-current={at === i ? 'true' : undefined} onClick={() => setAt(i)}>{x.org}</button>)}
      </nav>
    </section>
  );
}

function Record() {
  const song = useSpotify();
  return (
    <section id="about" className="dx-section ob-section">
      <div className="ob-body">
        <h2 className="ob-name">About</h2>
        <p className="ob-hook">{ABOUT}</p>
        <NowPlaying song={song} />
      </div>
      <Tilt>
        <div className="ob-record">
          <div className={`ob-disc${song?.isPlaying ? ' ob-disc--on' : ''}`}>
            <div className="ob-label" style={song?.albumImageUrl ? { backgroundImage: `url(${song.albumImageUrl})` } : undefined} />
          </div>
          <div className="ob-sheen" />
          <i />
        </div>
      </Tilt>
    </section>
  );
}

function Keys() {
  const [down, setDown] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);

  // Typing on a real keyboard presses the keys that start with that letter
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const b = ref.current?.getBoundingClientRect();
      if (!b || b.top > window.innerHeight * 0.6 || b.bottom < window.innerHeight * 0.4) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      setDown(e.key.toLowerCase());
    };
    const lift = () => setDown(null);
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', lift);
    window.addEventListener('blur', lift);
    return () => { window.removeEventListener('keydown', press); window.removeEventListener('keyup', lift); window.removeEventListener('blur', lift); };
  }, []);

  return (
    <section id="stack" ref={ref} className="dx-section ob-stack">
      <h2 className="ob-name">Stack</h2>
      <div className="ob-board">
        {STACK.map(s => (
          <ul key={s.label} aria-label={s.label}>
            {s.items.map(i => (
              <li key={i} className={`ob-key${down && i.toLowerCase().startsWith(down) ? ' ob-key--down' : ''}`} style={{ flexGrow: Math.max(5, i.length) }}><span>{i}</span></li>
            ))}
          </ul>
        ))}
      </div>
      <p className="dx-quiet ob-try">Try typing.</p>
    </section>
  );
}

function Card() {
  const [flipped, setFlipped] = useState(false);
  const { email, copied, copy } = useEmail();
  return (
    <section id="contact" className="dx-section ob-section ob-contact">
      <div className="ob-body">
        <h2 className="ob-name">Contact</h2>
        <p className="ob-hook">Take a card.</p>
        <Links />
      </div>
      <Tilt>
        <div className={`ob-card${flipped ? ' ob-card--flip' : ''}`}>
          <button type="button" className="ob-face ob-front" onClick={() => setFlipped(true)} inert={flipped} aria-label="Turn the card over">
            <span>HASHIR<i>.</i></span>
          </button>
          <div className="ob-face ob-back" inert={!flipped} onClick={() => setFlipped(false)}>
            <p><b>Muhammad Hashir</b><br />Software Engineer<br />St. Louis, Missouri</p>
            <button type="button" onClick={e => { e.stopPropagation(); copy(); }}>{copied ? 'Copied' : email}</button>
          </div>
        </div>
      </Tilt>
    </section>
  );
}

export default function Objects() {
  return <><Badges /><Record /><Keys /><Card /></>;
}
